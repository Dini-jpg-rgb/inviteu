package handlers

import (
	"context"
	"encoding/json"
	"errors"
	"log"
	"net/http"
	"strings"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

type PublicInvitationDetail struct {
	Title                string     `json:"title"`
	Slug                 string     `json:"slug"`
	PublishedAt          *time.Time `json:"published_at"`
	VideoGreetingEnabled bool       `json:"video_greeting_enabled"`
}

type PublicTemplateDetail struct {
	ID     int64                   `json:"id"`
	Name   string                  `json:"name"`
	Slug   string                  `json:"slug"`
	Assets []TemplateAssetResponse `json:"assets,omitempty"`
}

type PublicEventDetail struct {
	Name        string  `json:"name"`
	Date        string  `json:"date"`
	StartTime   *string `json:"start_time"`
	EndTime     *string `json:"end_time"`
	Location    *string `json:"location"`
	Address     *string `json:"address"`
	MapsURL     *string `json:"maps_url"`
	Description *string `json:"description"`
}

type PublicFieldDetail struct {
	ID        int64   `json:"id"`
	FieldKey  string  `json:"field_key"`
	Label     string  `json:"label"`
	FieldType string  `json:"field_type"`
	Value     *string `json:"value"`
	SortOrder int     `json:"sort_order"`
}

type PublicSectionDetail struct {
	ID        int64               `json:"id"`
	Name      string              `json:"name"`
	Type      string              `json:"type"`
	SortOrder int                 `json:"sort_order"`
	Settings  json.RawMessage     `json:"settings"`
	Fields    []PublicFieldDetail `json:"fields"`
}

type PublicInvitationData struct {
	Invitation   PublicInvitationDetail `json:"invitation"`
	Template     PublicTemplateDetail   `json:"template"`
	Event        PublicEventDetail      `json:"event"`
	Sections     []PublicSectionDetail  `json:"sections"`
	BuilderState json.RawMessage        `json:"builder_state,omitempty"`
}

func sendPublicInvitationNotFound(c *gin.Context) {
	c.Header("Cache-Control", "no-store")
	c.JSON(http.StatusNotFound, gin.H{
		"success": false,
		"message": "Invitation not found",
	})
}

func sendPublicInvitationExpired(c *gin.Context, title string, slug string, publishedAt *time.Time, expiredAt *time.Time) {
	c.Header("Cache-Control", "no-store")
	c.JSON(http.StatusGone, gin.H{
		"success": false,
		"message": "Masa aktif undangan telah berakhir",
		"errors": gin.H{
			"status": "invitation_expired",
		},
		"data": gin.H{
			"invitation": gin.H{
				"title":        title,
				"slug":         slug,
				"status":       "expired",
				"published_at": publishedAt,
				"expired_at":   expiredAt,
			},
		},
	})
}

// GetPublicInvitation retrieves the published invitation content by slug without authentication.
func GetPublicInvitation(pool *pgxpool.Pool) gin.HandlerFunc {
	return func(c *gin.Context) {
		slug := strings.TrimSpace(c.Param("slug"))
		if slug == "" || len([]rune(slug)) > 255 {
			sendPublicInvitationNotFound(c)
			return
		}

		ctx := c.Request.Context()
		ensureInvitationBuilderStateColumn(ctx, pool)
		tx, err := pool.BeginTx(ctx, pgx.TxOptions{
			IsoLevel:   pgx.RepeatableRead,
			AccessMode: pgx.ReadOnly,
		})
		if err != nil {
			log.Printf("GetPublicInvitation: begin transaction: %v", err)
			c.Header("Cache-Control", "no-store")
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Could not start transaction",
			})
			return
		}
		defer func() {
			_ = tx.Rollback(context.Background())
		}()

		var (
			invitationID       int64
			title              string
			invStatus          string
			publishedAt        *time.Time
			expiredAt          *time.Time
			isTimeExpired      bool
			publishedVersionID *int64
			templateID         int64
			templateName       string
			templateSlug       string
		)

		err = tx.QueryRow(ctx, `
			SELECT
				i.id, i.title, i.status, i.published_at, i.expired_at,
				(i.expired_at IS NOT NULL AND i.expired_at <= CURRENT_TIMESTAMP) AS is_time_expired,
				i.published_version_id,
				t.id, t.name, t.slug
			FROM invitations i
			INNER JOIN templates t ON t.id = i.template_id
			WHERE i.slug = $1
		`, slug).Scan(
			&invitationID,
			&title,
			&invStatus,
			&publishedAt,
			&expiredAt,
			&isTimeExpired,
			&publishedVersionID,
			&templateID,
			&templateName,
			&templateSlug,
		)
		if err != nil {
			if errors.Is(err, pgx.ErrNoRows) {
				sendPublicInvitationNotFound(c)
				return
			}
			log.Printf("GetPublicInvitation: query invitation: %v", err)
			c.Header("Cache-Control", "no-store")
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Internal server error",
			})
			return
		}

		if invStatus == "expired" || (invStatus == "published" && isTimeExpired) {
			sendPublicInvitationExpired(c, title, slug, publishedAt, expiredAt)
			return
		}

		if invStatus != "published" {
			sendPublicInvitationNotFound(c)
			return
		}

		if publishedVersionID == nil {
			log.Printf("GetPublicInvitation: invitation %d has null published_version_id", invitationID)
			sendPublicInvitationNotFound(c)
			return
		}

		var (
			versionStatus string
			builderState  json.RawMessage
		)
		err = tx.QueryRow(ctx, `
			SELECT status, COALESCE(builder_state, '{}'::jsonb)
			FROM invitation_versions
			WHERE id = $1 AND invitation_id = $2
		`, *publishedVersionID, invitationID).Scan(&versionStatus, &builderState)
		if err != nil {
			if errors.Is(err, pgx.ErrNoRows) {
				log.Printf("GetPublicInvitation: invitation %d has invalid published version %d", invitationID, *publishedVersionID)
				sendPublicInvitationNotFound(c)
				return
			}
			log.Printf("GetPublicInvitation: query version: %v", err)
			c.Header("Cache-Control", "no-store")
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Internal server error",
			})
			return
		}
		if versionStatus != "published" {
			log.Printf("GetPublicInvitation: invitation %d version %d status is not published", invitationID, *publishedVersionID)
			sendPublicInvitationNotFound(c)
			return
		}

		var (
			eventName        string
			eventDate        string
			eventStartTime   *string
			eventEndTime     *string
			eventLocation    *string
			eventAddress     *string
			eventMapsURL     *string
			eventDescription *string
		)

		err = tx.QueryRow(ctx, `
			SELECT
				e.name,
				e.date::text,
				e.start_time::text,
				e.end_time::text,
				e.location,
				e.address,
				e.maps_url,
				e.description
			FROM invitation_events ie
			INNER JOIN events e ON e.id = ie.event_id
			WHERE ie.invitation_id = $1
			ORDER BY ie.sort_order ASC, ie.id ASC
			LIMIT 1
		`, invitationID).Scan(
			&eventName,
			&eventDate,
			&eventStartTime,
			&eventEndTime,
			&eventLocation,
			&eventAddress,
			&eventMapsURL,
			&eventDescription,
		)
		if err != nil {
			if errors.Is(err, pgx.ErrNoRows) {
				log.Printf("GetPublicInvitation: invitation %d has no associated event", invitationID)
				sendPublicInvitationNotFound(c)
				return
			}
			log.Printf("GetPublicInvitation: query event: %v", err)
			c.Header("Cache-Control", "no-store")
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Internal server error",
			})
			return
		}

		sectionRows, err := tx.Query(ctx, `
			SELECT id, name, type, sort_order, settings
			FROM template_sections
			WHERE template_id = $1
			ORDER BY sort_order ASC, id ASC
		`, templateID)
		if err != nil {
			log.Printf("GetPublicInvitation: fetch sections: %v", err)
			c.Header("Cache-Control", "no-store")
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Internal server error",
			})
			return
		}
		defer sectionRows.Close()

		sections := make([]PublicSectionDetail, 0)
		sectionIndexMap := make(map[int64]int)
		for sectionRows.Next() {
			var sec PublicSectionDetail
			sec.Fields = make([]PublicFieldDetail, 0)
			if err := sectionRows.Scan(
				&sec.ID,
				&sec.Name,
				&sec.Type,
				&sec.SortOrder,
				&sec.Settings,
			); err != nil {
				log.Printf("GetPublicInvitation: scan section: %v", err)
				c.Header("Cache-Control", "no-store")
				c.JSON(http.StatusInternalServerError, gin.H{
					"success": false,
					"message": "Internal server error",
				})
				return
			}
			sectionIndexMap[sec.ID] = len(sections)
			sections = append(sections, sec)
		}
		if err := sectionRows.Err(); err != nil {
			log.Printf("GetPublicInvitation: section rows: %v", err)
			c.Header("Cache-Control", "no-store")
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Internal server error",
			})
			return
		}
		sectionRows.Close()

		fieldRows, err := tx.Query(ctx, `
			SELECT
				s.id AS section_id,
				f.id,
				f.field_key,
				f.label,
				f.field_type,
				COALESCE(NULLIF(TRIM(ic.value), ''), NULLIF(TRIM(f.default_value), '')) AS value,
				f.sort_order
			FROM template_fields f
			INNER JOIN template_sections s ON s.id = f.template_section_id
			LEFT JOIN invitation_contents ic ON ic.template_field_id = f.id AND ic.invitation_version_id = $2
			WHERE s.template_id = $1
			ORDER BY s.sort_order ASC, s.id ASC, f.sort_order ASC, f.id ASC
		`, templateID, *publishedVersionID)
		if err != nil {
			log.Printf("GetPublicInvitation: fetch fields: %v", err)
			c.Header("Cache-Control", "no-store")
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Internal server error",
			})
			return
		}
		defer fieldRows.Close()

		for fieldRows.Next() {
			var sectionID int64
			var fld PublicFieldDetail
			if err := fieldRows.Scan(
				&sectionID,
				&fld.ID,
				&fld.FieldKey,
				&fld.Label,
				&fld.FieldType,
				&fld.Value,
				&fld.SortOrder,
			); err != nil {
				log.Printf("GetPublicInvitation: scan field: %v", err)
				c.Header("Cache-Control", "no-store")
				c.JSON(http.StatusInternalServerError, gin.H{
					"success": false,
					"message": "Internal server error",
				})
				return
			}

			if idx, exists := sectionIndexMap[sectionID]; exists {
				sections[idx].Fields = append(sections[idx].Fields, fld)
			}
		}
		if err := fieldRows.Err(); err != nil {
			log.Printf("GetPublicInvitation: field rows: %v", err)
			c.Header("Cache-Control", "no-store")
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Internal server error",
			})
			return
		}
		fieldRows.Close()

		for i := range sections {
			fieldMap := make(map[string]string, len(sections[i].Fields))
			for _, f := range sections[i].Fields {
				if f.Value != nil {
					fieldMap[f.FieldKey] = *f.Value
				}
			}
			sections[i].Settings = RenderSectionSettingsWithFields(sections[i].Settings, fieldMap)
		}

		videoGreetingEnabled, err := hasActiveVideoGreetingAddon(ctx, tx, invitationID)
		if err != nil {
			log.Printf("GetPublicInvitation: check video-greeting addon for invitation %d: %v", invitationID, err)
			c.Header("Cache-Control", "no-store")
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Internal server error",
			})
			return
		}

		// Load template assets (audio, photos, background media) if table exists
		var templateAssets []TemplateAssetResponse
		if assetRows, aErr := tx.Query(ctx, `
			SELECT
				ta.id,
				ta.template_id,
				ta.storage_file_id,
				ta.asset_type,
				ta.asset_key,
				ta.sort_order,
				sf.original_name,
				sf.mime_type,
				sf.size
			FROM template_assets ta
			INNER JOIN storage_files sf ON sf.id = ta.storage_file_id
			WHERE ta.template_id = $1 AND sf.deleted_at IS NULL
			ORDER BY ta.sort_order ASC, ta.id ASC
		`, templateID); aErr == nil {
			for assetRows.Next() {
				var a TemplateAssetResponse
				if scanErr := assetRows.Scan(
					&a.ID,
					&a.TemplateID,
					&a.StorageFileID,
					&a.AssetType,
					&a.AssetKey,
					&a.SortOrder,
					&a.OriginalName,
					&a.MimeType,
					&a.Size,
				); scanErr == nil {
					a.URL = templateAssetPublicPath(a.TemplateID, a.ID)
					templateAssets = append(templateAssets, a)
				}
			}
			assetRows.Close()
		}

		c.Header("Cache-Control", "no-store")
		c.JSON(http.StatusOK, gin.H{
			"success": true,
			"message": "Invitation retrieved successfully",
			"data": PublicInvitationData{
				Invitation: PublicInvitationDetail{
					Title:                title,
					Slug:                 slug,
					PublishedAt:          publishedAt,
					VideoGreetingEnabled: videoGreetingEnabled,
				},
				Template: PublicTemplateDetail{
					ID:     templateID,
					Name:   templateName,
					Slug:   templateSlug,
					Assets: templateAssets,
				},
				Event: PublicEventDetail{
					Name:        eventName,
					Date:        eventDate,
					StartTime:   eventStartTime,
					EndTime:     eventEndTime,
					Location:    eventLocation,
					Address:     eventAddress,
					MapsURL:     eventMapsURL,
					Description: eventDescription,
				},
				Sections:     sections,
				BuilderState: builderState,
			},
		})
	}
}
