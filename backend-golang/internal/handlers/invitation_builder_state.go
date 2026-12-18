package handlers

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"log"
	"net/http"
	"os"
	"path/filepath"
	"strconv"
	"strings"
	"sync"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

var builderStateSchemaOnce sync.Once

func ensureInvitationBuilderStateColumn(ctx context.Context, pool *pgxpool.Pool) {
	builderStateSchemaOnce.Do(func() {
		ddlCtx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
		defer cancel()
		if ctx != nil && ctx.Err() == nil {
			ddlCtx = ctx
		}
		if _, err := pool.Exec(ddlCtx, `
			ALTER TABLE invitation_versions
			ADD COLUMN IF NOT EXISTS builder_state JSONB NOT NULL DEFAULT '{}'::jsonb
		`); err != nil {
			log.Printf("ensureInvitationBuilderStateColumn: %v", err)
		}
	})
}

type UpdateInvitationBuilderStateRequest struct {
	Title        *string                       `json:"title"`
	BuilderState json.RawMessage               `json:"builder_state"`
	Event        *UpdateInvitationEventRequest `json:"event"`
}

func invitationLocalMediaPublicPath(invitationID, storageFileID int64) string {
	return fmt.Sprintf("/api/v1/invitations/%d/local-media/%d", invitationID, storageFileID)
}

func saveLocalInvitationFile(invitationID int64, ext string, data []byte) (relPath string, folderID string, err error) {
	folderID = filepath.ToSlash(filepath.Join("invitations", strconv.FormatInt(invitationID, 10)))
	dirPath := filepath.Join(localUploadsRootDir, "invitations", strconv.FormatInt(invitationID, 10))
	if err := os.MkdirAll(dirPath, 0o755); err != nil {
		return "", "", fmt.Errorf("create invitation upload dir: %w", err)
	}
	fileName := fmt.Sprintf("media-%d-%s%s", time.Now().UTC().Unix(), randomAssetToken(), ext)
	fullPath := filepath.Join(dirPath, fileName)
	if err := os.WriteFile(fullPath, data, 0o644); err != nil {
		return "", "", fmt.Errorf("write local invitation file: %w", err)
	}
	relPath = filepath.ToSlash(filepath.Join("invitations", strconv.FormatInt(invitationID, 10), fileName))
	return relPath, folderID, nil
}

// GetInvitationBuilderState retrieves the saved builder_state JSON for a partner's invitation.
func GetInvitationBuilderState(pool *pgxpool.Pool) gin.HandlerFunc {
	return func(c *gin.Context) {
		userID, ok := invitationUserID(c)
		if !ok {
			return
		}

		idParam := strings.TrimSpace(c.Param("invitation_id"))
		if idParam == "" {
			idParam = strings.TrimSpace(c.Param("id"))
		}
		invitationID, err := strconv.ParseInt(idParam, 10, 64)
		if err != nil || invitationID <= 0 {
			c.JSON(http.StatusBadRequest, gin.H{
				"success": false,
				"message": "Invalid invitation ID",
			})
			return
		}

		ctx := c.Request.Context()
		ensureInvitationBuilderStateColumn(ctx, pool)

		var (
			title              string
			slug               string
			status             string
			templateID         int64
			templateSlug       string
			publishedVersionID *int64
		)
		err = pool.QueryRow(ctx, `
			SELECT i.title, i.slug, i.status, i.template_id, t.slug, i.published_version_id
			FROM invitations i
			INNER JOIN templates t ON t.id = i.template_id
			WHERE i.id = $1 AND i.user_id = $2
		`, invitationID, userID).Scan(
			&title,
			&slug,
			&status,
			&templateID,
			&templateSlug,
			&publishedVersionID,
		)
		if err != nil {
			if errors.Is(err, pgx.ErrNoRows) {
				c.JSON(http.StatusNotFound, gin.H{
					"success": false,
					"message": "Invitation not found",
				})
				return
			}
			log.Printf("GetInvitationBuilderState: fetch invitation %d: %v", invitationID, err)
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Could not retrieve invitation builder state",
			})
			return
		}

		var (
			versionID     int64
			versionNumber int
			versionStatus string
			builderState  json.RawMessage
		)
		err = pool.QueryRow(ctx, `
			SELECT id, version_number, status, COALESCE(builder_state, '{}'::jsonb)
			FROM invitation_versions
			WHERE invitation_id = $1 AND status = 'draft'
			ORDER BY version_number DESC
			LIMIT 1
		`, invitationID).Scan(&versionID, &versionNumber, &versionStatus, &builderState)

		if errors.Is(err, pgx.ErrNoRows) {
			if publishedVersionID != nil {
				err = pool.QueryRow(ctx, `
					SELECT id, version_number, status, COALESCE(builder_state, '{}'::jsonb)
					FROM invitation_versions
					WHERE id = $1 AND invitation_id = $2
				`, *publishedVersionID, invitationID).Scan(&versionID, &versionNumber, &versionStatus, &builderState)
			}
			if err != nil {
				err = pool.QueryRow(ctx, `
					SELECT id, version_number, status, COALESCE(builder_state, '{}'::jsonb)
					FROM invitation_versions
					WHERE invitation_id = $1
					ORDER BY version_number DESC
					LIMIT 1
				`, invitationID).Scan(&versionID, &versionNumber, &versionStatus, &builderState)
			}
		}

		if err != nil && !errors.Is(err, pgx.ErrNoRows) {
			log.Printf("GetInvitationBuilderState: fetch version for %d: %v", invitationID, err)
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Could not retrieve invitation version",
			})
			return
		}

		if len(builderState) == 0 {
			builderState = json.RawMessage(`{}`)
		}

		videoGreetingActive, _ := hasActiveVideoGreetingAddon(ctx, pool, invitationID)

		c.Header("Cache-Control", "no-store")
		c.JSON(http.StatusOK, gin.H{
			"success": true,
			"message": "Invitation builder state retrieved successfully",
			"data": gin.H{
				"invitation_id":         invitationID,
				"title":                 title,
				"slug":                  slug,
				"status":                status,
				"template_id":           templateID,
				"template_slug":         templateSlug,
				"video_greeting_active": videoGreetingActive,
				"version": gin.H{
					"id":             versionID,
					"version_number": versionNumber,
					"status":         versionStatus,
				},
				"builder_state": builderState,
			},
		})
	}
}

// UpdateInvitationBuilderState saves partner builder edits (texts, photos, maps, addons) to PostgreSQL.
func UpdateInvitationBuilderState(pool *pgxpool.Pool) gin.HandlerFunc {
	return func(c *gin.Context) {
		userID, ok := invitationUserID(c)
		if !ok {
			return
		}

		idParam := strings.TrimSpace(c.Param("invitation_id"))
		if idParam == "" {
			idParam = strings.TrimSpace(c.Param("id"))
		}
		invitationID, err := strconv.ParseInt(idParam, 10, 64)
		if err != nil || invitationID <= 0 {
			c.JSON(http.StatusBadRequest, gin.H{
				"success": false,
				"message": "Invalid invitation ID",
			})
			return
		}

		c.Request.Body = http.MaxBytesReader(c.Writer, c.Request.Body, maxTemplateContentBodyBytes)
		var req UpdateInvitationBuilderStateRequest
		if err := c.ShouldBindJSON(&req); err != nil {
			c.JSON(http.StatusBadRequest, gin.H{
				"success": false,
				"message": "Invalid request body",
			})
			return
		}

		trimmedState := strings.TrimSpace(string(req.BuilderState))
		if trimmedState == "" {
			trimmedState = "{}"
		}
		var stateMap map[string]any
		if err := json.Unmarshal([]byte(trimmedState), &stateMap); err != nil {
			c.JSON(http.StatusBadRequest, gin.H{
				"success": false,
				"message": "builder_state must be a valid JSON object",
			})
			return
		}

		ctx := c.Request.Context()
		ensureInvitationBuilderStateColumn(ctx, pool)

		tx, err := pool.BeginTx(ctx, pgx.TxOptions{})
		if err != nil {
			log.Printf("UpdateInvitationBuilderState: begin tx: %v", err)
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Could not begin transaction",
			})
			return
		}
		defer func() {
			_ = tx.Rollback(context.Background())
		}()

		var (
			templateID         int64
			status             string
			title              string
			slug               string
			publishedVersionID *int64
			isTimeExpired      bool
		)
		err = tx.QueryRow(ctx, `
			SELECT
				template_id,
				status,
				title,
				slug,
				published_version_id,
				(expired_at IS NOT NULL AND expired_at <= CURRENT_TIMESTAMP) AS is_time_expired
			FROM invitations
			WHERE id = $1 AND user_id = $2
			FOR UPDATE
		`, invitationID, userID).Scan(&templateID, &status, &title, &slug, &publishedVersionID, &isTimeExpired)
		if err != nil {
			if errors.Is(err, pgx.ErrNoRows) {
				c.JSON(http.StatusNotFound, gin.H{
					"success": false,
					"message": "Invitation not found",
				})
				return
			}
			log.Printf("UpdateInvitationBuilderState: lock invitation %d: %v", invitationID, err)
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Could not lock invitation",
			})
			return
		}

		if status == "expired" || isTimeExpired || (status != "draft" && status != "published") {
			c.JSON(http.StatusConflict, gin.H{
				"success": false,
				"message": "Expired invitations cannot be edited",
			})
			return
		}

		// Resolve working version (draft if exists, else published version, else create draft v1)
		var workingVersionID int64
		err = tx.QueryRow(ctx, `
			SELECT id
			FROM invitation_versions
			WHERE invitation_id = $1 AND status = 'draft'
			ORDER BY version_number DESC
			LIMIT 1
			FOR UPDATE
		`, invitationID).Scan(&workingVersionID)

		if errors.Is(err, pgx.ErrNoRows) && status == "published" {
			if publishedVersionID != nil {
				err = tx.QueryRow(ctx, `
					SELECT id
					FROM invitation_versions
					WHERE id = $1 AND invitation_id = $2
					FOR UPDATE
				`, *publishedVersionID, invitationID).Scan(&workingVersionID)
			}
			if err != nil {
				err = tx.QueryRow(ctx, `
					SELECT id
					FROM invitation_versions
					WHERE invitation_id = $1 AND status = 'published'
					ORDER BY version_number DESC
					LIMIT 1
					FOR UPDATE
				`, invitationID).Scan(&workingVersionID)
			}
		}

		if errors.Is(err, pgx.ErrNoRows) {
			err = tx.QueryRow(ctx, `
				INSERT INTO invitation_versions (invitation_id, version_number, status, builder_state)
				VALUES ($1, 1, 'draft', $2::jsonb)
				RETURNING id
			`, invitationID, trimmedState).Scan(&workingVersionID)
		} else if err == nil {
			_, err = tx.Exec(ctx, `
				UPDATE invitation_versions
				SET builder_state = $1::jsonb,
				    updated_at = CURRENT_TIMESTAMP
				WHERE id = $2
			`, trimmedState, workingVersionID)
		}
		if err != nil {
			log.Printf("UpdateInvitationBuilderState: save version state for %d: %v", invitationID, err)
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Could not save invitation builder state",
			})
			return
		}

		// Optional title update
		if req.Title != nil {
			cleanTitle := strings.TrimSpace(*req.Title)
			if cleanTitle != "" && len(cleanTitle) <= 255 {
				title = cleanTitle
				if _, err := tx.Exec(ctx, `
					UPDATE invitations
					SET title = $1, updated_at = CURRENT_TIMESTAMP
					WHERE id = $2
				`, title, invitationID); err != nil {
					log.Printf("UpdateInvitationBuilderState: update title for %d: %v", invitationID, err)
				}
			}
		} else {
			_, _ = tx.Exec(ctx, `UPDATE invitations SET updated_at = CURRENT_TIMESTAMP WHERE id = $1`, invitationID)
		}

		// Also sync any matching template_fields from simulation_data into invitation_contents
		if simRaw, ok := stateMap["simulation_data"].(map[string]any); ok && len(simRaw) > 0 {
			rows, qErr := tx.Query(ctx, `
				SELECT f.id, f.field_key
				FROM template_fields f
				INNER JOIN template_sections s ON s.id = f.template_section_id
				WHERE s.template_id = $1 AND f.is_editable = true
			`, templateID)
			if qErr == nil {
				type fieldPair struct {
					id  int64
					key string
				}
				var pairs []fieldPair
				for rows.Next() {
					var p fieldPair
					if scanErr := rows.Scan(&p.id, &p.key); scanErr == nil {
						pairs = append(pairs, p)
					}
				}
				rows.Close()

				for _, p := range pairs {
					if rawVal, exists := simRaw[p.key]; exists {
						if strVal, ok := rawVal.(string); ok {
							_, _ = tx.Exec(ctx, `
								INSERT INTO invitation_contents (invitation_version_id, template_field_id, value)
								VALUES ($1, $2, $3)
								ON CONFLICT (invitation_version_id, template_field_id)
								DO UPDATE SET value = EXCLUDED.value, updated_at = CURRENT_TIMESTAMP
							`, workingVersionID, p.id, strVal)
						}
					}
				}
			}
		}

		if err := tx.Commit(ctx); err != nil {
			log.Printf("UpdateInvitationBuilderState: commit tx: %v", err)
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Could not commit builder state",
			})
			return
		}

		c.JSON(http.StatusOK, gin.H{
			"success": true,
			"message": "Invitation builder state saved successfully",
			"data": gin.H{
				"invitation_id": invitationID,
				"version_id":    workingVersionID,
				"title":         title,
				"slug":          slug,
				"status":        status,
				"builder_state": json.RawMessage(trimmedState),
				"saved_at":      time.Now().UTC(),
			},
		})
	}
}

// UploadInvitationLocalMedia uploads a partner invitation photo/audio file to local storage
// and returns a persistent URL that works in both editor preview and published public invitations.
func UploadInvitationLocalMedia(pool *pgxpool.Pool) gin.HandlerFunc {
	return func(c *gin.Context) {
		userID, ok := invitationUserID(c)
		if !ok {
			return
		}

		idParam := strings.TrimSpace(c.Param("invitation_id"))
		if idParam == "" {
			idParam = strings.TrimSpace(c.Param("id"))
		}
		invitationID, err := strconv.ParseInt(idParam, 10, 64)
		if err != nil || invitationID <= 0 {
			c.JSON(http.StatusBadRequest, gin.H{
				"success": false,
				"message": "Invalid invitation ID",
			})
			return
		}

		ctx := c.Request.Context()
		var status string
		err = pool.QueryRow(ctx, `
			SELECT status
			FROM invitations
			WHERE id = $1 AND user_id = $2
		`, invitationID, userID).Scan(&status)
		if err != nil {
			if errors.Is(err, pgx.ErrNoRows) {
				c.JSON(http.StatusNotFound, gin.H{
					"success": false,
					"message": "Invitation not found",
				})
				return
			}
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Could not verify invitation ownership",
			})
			return
		}
		if status == "expired" {
			c.JSON(http.StatusConflict, gin.H{
				"success": false,
				"message": "Expired invitations cannot be edited",
			})
			return
		}

		c.Request.Body = http.MaxBytesReader(c.Writer, c.Request.Body, maxTemplateAudioAssetBytes+64*1024)
		fileHeader, err := c.FormFile("file")
		if err != nil || fileHeader == nil {
			c.JSON(http.StatusBadRequest, gin.H{
				"success": false,
				"message": "File is required",
			})
			return
		}

		src, err := fileHeader.Open()
		if err != nil {
			c.JSON(http.StatusBadRequest, gin.H{
				"success": false,
				"message": "Could not read uploaded file",
			})
			return
		}
		defer src.Close()

		data, err := io.ReadAll(io.LimitReader(src, maxTemplateAudioAssetBytes+1))
		if err != nil {
			c.JSON(http.StatusBadRequest, gin.H{
				"success": false,
				"message": "Could not read uploaded file bytes",
			})
			return
		}
		if len(data) == 0 {
			c.JSON(http.StatusBadRequest, gin.H{
				"success": false,
				"message": "Uploaded file is empty",
			})
			return
		}

		sniff := data
		if len(sniff) > 512 {
			sniff = sniff[:512]
		}
		requestedType := strings.TrimSpace(c.PostForm("asset_type"))
		slotKey := strings.TrimSpace(c.PostForm("slot_key"))
		assetType, mimeType, ext, vErr := validateTemplateAssetFile(fileHeader.Filename, sniff, int64(len(data)), requestedType)
		if vErr != nil {
			c.JSON(http.StatusBadRequest, gin.H{
				"success": false,
				"message": vErr.Error(),
			})
			return
		}

		relPath, folderID, err := saveLocalInvitationFile(invitationID, ext, data)
		if err != nil {
			log.Printf("UploadInvitationLocalMedia: save file for invitation %d: %v", invitationID, err)
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Could not store uploaded media file",
			})
			return
		}

		originalName := sanitizeUploadedFilename(fileHeader.Filename)
		size := int64(len(data))

		var storageFileID int64
		err = pool.QueryRow(ctx, `
			INSERT INTO storage_files (
				provider, file_id, folder_id, original_name, mime_type, size, uploaded_by
			)
			VALUES ($1, $2, $3, $4, $5, $6, $7)
			RETURNING id
		`, localStorageProvider, relPath, folderID, originalName, mimeType, size, userID).Scan(&storageFileID)
		if err != nil {
			if abs, pErr := resolveLocalStorageAbsPath(relPath); pErr == nil {
				_ = os.Remove(abs)
			}
			log.Printf("UploadInvitationLocalMedia: insert storage_files for invitation %d: %v", invitationID, err)
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Could not save media metadata",
			})
			return
		}

		publicURL := fmt.Sprintf("%s?v=%d", invitationLocalMediaPublicPath(invitationID, storageFileID), time.Now().UTC().UnixMilli())
		c.JSON(http.StatusCreated, gin.H{
			"success": true,
			"message": "Media uploaded successfully",
			"data": gin.H{
				"id":            storageFileID,
				"invitation_id": invitationID,
				"slot_key":      slotKey,
				"asset_type":    assetType,
				"original_name": originalName,
				"mime_type":     mimeType,
				"size":          size,
				"url":           publicURL,
			},
		})
	}
}

// ServeInvitationLocalMedia streams a locally stored partner invitation media file.
func ServeInvitationLocalMedia(pool *pgxpool.Pool) gin.HandlerFunc {
	return func(c *gin.Context) {
		idParam := strings.TrimSpace(c.Param("invitation_id"))
		if idParam == "" {
			idParam = strings.TrimSpace(c.Param("id"))
		}
		invitationID, err := strconv.ParseInt(idParam, 10, 64)
		if err != nil || invitationID <= 0 {
			c.Status(http.StatusNotFound)
			return
		}
		fileID, err := strconv.ParseInt(strings.TrimSpace(c.Param("file_id")), 10, 64)
		if err != nil || fileID <= 0 {
			c.Status(http.StatusNotFound)
			return
		}

		expectedFolder := filepath.ToSlash(filepath.Join("invitations", strconv.FormatInt(invitationID, 10)))
		var (
			relPath  string
			mimeType *string
		)
		err = pool.QueryRow(c.Request.Context(), `
			SELECT file_id, mime_type
			FROM storage_files
			WHERE id = $1
			  AND provider = $2
			  AND folder_id = $3
			  AND deleted_at IS NULL
		`, fileID, localStorageProvider, expectedFolder).Scan(&relPath, &mimeType)
		if err != nil {
			c.Status(http.StatusNotFound)
			return
		}

		absPath, err := resolveLocalStorageAbsPath(relPath)
		if err != nil {
			c.Status(http.StatusNotFound)
			return
		}

		if _, err := os.Stat(absPath); err != nil {
			c.Status(http.StatusNotFound)
			return
		}

		if mimeType != nil && strings.TrimSpace(*mimeType) != "" {
			c.Header("Content-Type", *mimeType)
		}
		c.Header("Cache-Control", "public, max-age=31536000, immutable")
		c.File(absPath)
	}
}
