package handlers

import (
	"bytes"
	"context"
	"crypto/rand"
	"encoding/hex"
	"errors"
	"fmt"
	"io"
	"log"
	"math"
	"net/http"
	"path/filepath"
	"strconv"
	"strings"
	"time"
	"unicode/utf8"

	"backend-golang/internal/crypto"
	"backend-golang/internal/drive"
	"backend-golang/internal/middleware"

	"github.com/gin-gonic/gin"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgconn"
	"github.com/jackc/pgx/v5/pgxpool"
)

const (
	maxGuestMediaUploadBytes   = 15 << 20 // 15 MB per PRD v7.0 Bab 6
	maxGuestMediaRequestBytes  = maxGuestMediaUploadBytes + maxMultipartOverheadBytes
	maxGuestMediaDurationSec   = 20.0 // 20 seconds per PRD v7.0 Bab 6
	maxGuestMediaPerInvitation = 50   // 50 videos/audios per invitation per PRD v7.0 Bab 6
	guestMediaRetentionDays    = 14   // 14 days post-expiration retention per PRD v7.0 Bab 6
	guestMediaTypeVideo        = "video"
	guestMediaTypeAudio        = "audio"
	guestMediaStreamTimeout    = 30 * time.Second
)

type GuestMediaItem struct {
	ID            int64     `json:"id"`
	InvitationID  int64     `json:"invitation_id"`
	GuestID       int64     `json:"guest_id"`
	GuestName     string    `json:"guest_name"`
	RSVPID        *int64    `json:"rsvp_id,omitempty"`
	StorageFileID int64     `json:"storage_file_id"`
	FileID        string    `json:"file_id"`
	MediaType     string    `json:"media_type"`
	MimeType      string    `json:"mime_type"`
	OriginalName  string    `json:"original_name"`
	Size          int64     `json:"size"`
	Duration      *float64  `json:"duration,omitempty"`
	SortOrder     int       `json:"sort_order"`
	StreamURL     string    `json:"stream_url"`
	DownloadURL   string    `json:"download_url,omitempty"`
	CreatedAt     time.Time `json:"created_at"`
}

type GuestMediaSummary struct {
	TotalItems     int64 `json:"total_items"`
	VideoCount     int64 `json:"video_count"`
	AudioCount     int64 `json:"audio_count"`
	MaxQuota       int   `json:"max_quota"`
	RemainingQuota int64 `json:"remaining_quota"`
}

// MountGuestMediaRoutes registers public and partner Guest Media (Video Greeting)
// routes as well as Partner RSVP CSV export on the provided Gin engine.
func MountGuestMediaRoutes(
	engine *gin.Engine,
	pool *pgxpool.Pool,
	cfg DriveAuthConfig,
) {
	api := engine.Group("/api/v1")
	{
		// Public Guest Media / Video Greeting endpoints
		api.POST("/public/invitations/:slug/guest-media", UploadPublicGuestMedia(pool, cfg))
		api.POST("/public/invitations/:slug/video-greetings", UploadPublicGuestMedia(pool, cfg))
		api.GET("/public/invitations/:slug/guest-media", GetPublicGuestMedia(pool))
		api.GET("/public/invitations/:slug/video-greetings", GetPublicGuestMedia(pool))
		api.GET("/public/invitations/:slug/guest-media/:media_id/stream", StreamPublicGuestMedia(pool, cfg))
		api.GET("/public/invitations/:slug/video-greetings/:media_id/stream", StreamPublicGuestMedia(pool, cfg))

		// Partner Guest Media / Video Greeting management endpoints
		api.GET(
			"/invitations/:id/guest-media",
			middleware.AuthRequired(pool, cfg.JWTSecret),
			middleware.RequireRole("partner"),
			GetPartnerGuestMedia(pool),
		)
		api.GET(
			"/invitations/:id/video-greetings",
			middleware.AuthRequired(pool, cfg.JWTSecret),
			middleware.RequireRole("partner"),
			GetPartnerGuestMedia(pool),
		)
		api.GET(
			"/invitations/:id/guest-media/:media_id/stream",
			middleware.AuthRequired(pool, cfg.JWTSecret),
			middleware.RequireRole("partner"),
			StreamPartnerGuestMedia(pool, cfg),
		)
		api.GET(
			"/invitations/:id/video-greetings/:media_id/stream",
			middleware.AuthRequired(pool, cfg.JWTSecret),
			middleware.RequireRole("partner"),
			StreamPartnerGuestMedia(pool, cfg),
		)
		api.DELETE(
			"/invitations/:id/guest-media/:media_id",
			middleware.AuthRequired(pool, cfg.JWTSecret),
			middleware.RequireRole("partner"),
			DeletePartnerGuestMedia(pool, cfg),
		)
		api.DELETE(
			"/invitations/:id/video-greetings/:media_id",
			middleware.AuthRequired(pool, cfg.JWTSecret),
			middleware.RequireRole("partner"),
			DeletePartnerGuestMedia(pool, cfg),
		)

		// Partner RSVP CSV Export (PRD v7.0 Bab 7.2)
		api.GET(
			"/invitations/:id/rsvps/export",
			middleware.AuthRequired(pool, cfg.JWTSecret),
			middleware.RequireRole("partner"),
			ExportInvitationRSVPs(pool),
		)
	}
}

func hasActiveVideoGreetingAddon(ctx context.Context, q mediaQueryer, invitationID int64) (bool, error) {
	var hasAddon bool
	err := q.QueryRow(ctx, `
		SELECT EXISTS (
			SELECT 1
			FROM invitation_addon_entitlements e
			JOIN addons a ON a.id = e.addon_id
			WHERE e.invitation_id = $1
			  AND a.slug = $2
			  AND e.status = 'active'
			  AND (
				  e.expires_at IS NULL
				  OR e.expires_at > CURRENT_TIMESTAMP
			  )
		)
	`, invitationID, VideoGreetingAddonSlug).Scan(&hasAddon)
	return hasAddon, err
}

func detectGuestMediaContentType(sniff []byte, clientFilename string) (mimeType string, mediaType string, ext string, ok bool) {
	lowerExt := strings.ToLower(strings.TrimSpace(filepath.Ext(clientFilename)))

	// 1. ISO Base Media File Format (MP4 / MOV) via "ftyp" box
	if len(sniff) >= 12 && string(sniff[4:8]) == "ftyp" {
		brand := string(sniff[8:12])
		if brand == "qt  " {
			return "video/quicktime", guestMediaTypeVideo, ".mov", true
		}
		switch brand {
		case "isom", "iso2", "iso3", "iso4", "iso5", "iso6",
			"mp41", "mp42", "avc1", "M4V ", "M4VH", "M4VP", "MSNV", "dash", "f4v ":
			return "video/mp4", guestMediaTypeVideo, ".mp4", true
		}
		if lowerExt == ".mov" {
			return "video/quicktime", guestMediaTypeVideo, ".mov", true
		}
		if lowerExt == ".mp4" {
			return "video/mp4", guestMediaTypeVideo, ".mp4", true
		}
	}

	// 2. Legacy QuickTime MOV without ftyp box (moov/mdat/wide/free atoms)
	if len(sniff) >= 8 && lowerExt == ".mov" {
		atom := string(sniff[4:8])
		if atom == "moov" || atom == "mdat" || atom == "wide" || atom == "free" {
			return "video/quicktime", guestMediaTypeVideo, ".mov", true
		}
	}

	// 3. WebM (EBML header 0x1A 0x45 0xDF 0xA3)
	if len(sniff) >= 4 &&
		sniff[0] == 0x1A && sniff[1] == 0x45 && sniff[2] == 0xDF && sniff[3] == 0xA3 {
		if bytes.Contains(bytes.ToLower(sniff), []byte("webm")) || lowerExt == ".webm" {
			return "video/webm", guestMediaTypeVideo, ".webm", true
		}
	}

	// 4. MP3 (ID3 tag or MPEG Layer III frame sync)
	if (len(sniff) >= 3 && string(sniff[:3]) == "ID3") || hasMP3FrameSync(sniff) {
		return "audio/mpeg", guestMediaTypeAudio, ".mp3", true
	}

	// 5. Fallback to net/http content sniffing
	detected := http.DetectContentType(sniff)
	switch detected {
	case "video/mp4":
		return "video/mp4", guestMediaTypeVideo, ".mp4", true
	case "video/webm":
		return "video/webm", guestMediaTypeVideo, ".webm", true
	case "audio/mpeg":
		return "audio/mpeg", guestMediaTypeAudio, ".mp3", true
	default:
		return detected, "", "", false
	}
}

func generateGuestUniqueToken() (string, error) {
	b := make([]byte, 16)
	if _, err := rand.Read(b); err != nil {
		return "", err
	}
	return hex.EncodeToString(b), nil
}

func isGuestMediaRetentionExpired(expiredAt *time.Time, now time.Time) (bool, *time.Time) {
	if expiredAt == nil {
		return false, nil
	}
	retentionDeadline := expiredAt.Add(time.Duration(guestMediaRetentionDays) * 24 * time.Hour)
	return now.After(retentionDeadline), &retentionDeadline
}

func queryGuestMediaSummary(ctx context.Context, q mediaQueryer, invitationID int64) (GuestMediaSummary, error) {
	var summary GuestMediaSummary
	summary.MaxQuota = maxGuestMediaPerInvitation
	err := q.QueryRow(ctx, `
		SELECT
			COUNT(gm.id) AS total_items,
			COUNT(gm.id) FILTER (WHERE gm.media_type = 'video') AS video_count,
			COUNT(gm.id) FILTER (WHERE gm.media_type = 'audio') AS audio_count
		FROM guest_media gm
		INNER JOIN guests g ON g.id = gm.guest_id
		INNER JOIN storage_files sf ON sf.id = gm.storage_file_id
		WHERE g.invitation_id = $1
		  AND sf.deleted_at IS NULL
	`, invitationID).Scan(&summary.TotalItems, &summary.VideoCount, &summary.AudioCount)
	if err != nil {
		return summary, err
	}
	remaining := int64(maxGuestMediaPerInvitation) - summary.TotalItems
	if remaining < 0 {
		remaining = 0
	}
	summary.RemainingQuota = remaining
	return summary, nil
}

// UploadPublicGuestMedia handles POST /api/v1/public/invitations/:slug/guest-media
// (and alias /video-greetings). Guests upload video/audio greetings directly into
// the owning Partner's connected Google Drive.
func UploadPublicGuestMedia(
	pool *pgxpool.Pool,
	cfg DriveAuthConfig,
) gin.HandlerFunc {
	return func(c *gin.Context) {
		if pool == nil {
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Database is not configured",
			})
			return
		}

		if len(cfg.TokenEncryptionKey) != crypto.KeySize ||
			(cfg.Storage == nil && (strings.TrimSpace(cfg.ClientID) == "" || strings.TrimSpace(cfg.ClientSecret) == "")) {
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Google Drive integration is not configured",
			})
			return
		}

		slug := strings.TrimSpace(c.Param("slug"))
		if slug == "" || utf8.RuneCountInString(slug) > 255 {
			sendPublicInvitationNotFound(c)
			return
		}

		ctx := c.Request.Context()

		// Step 1: Resolve invitation & enforce published + non-expired status
		var (
			invitationID  int64
			partnerUserID int64
			title         string
			invStatus     string
			publishedAt   *time.Time
			expiredAt     *time.Time
			isTimeExpired bool
		)
		err := pool.QueryRow(ctx, `
			SELECT
				id,
				user_id,
				title,
				status,
				published_at,
				expired_at,
				(expired_at IS NOT NULL AND expired_at <= CURRENT_TIMESTAMP) AS is_time_expired
			FROM invitations
			WHERE slug = $1
		`, slug).Scan(
			&invitationID,
			&partnerUserID,
			&title,
			&invStatus,
			&publishedAt,
			&expiredAt,
			&isTimeExpired,
		)
		if err != nil {
			if errors.Is(err, pgx.ErrNoRows) {
				sendPublicInvitationNotFound(c)
				return
			}
			log.Printf("UploadPublicGuestMedia: lookup invitation slug=%s: %v", slug, err)
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Could not verify invitation",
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

		// Step 2: Strict PRD add-on gate — invitation must have active video-greeting entitlement
		hasAddon, err := hasActiveVideoGreetingAddon(ctx, pool, invitationID)
		if err != nil {
			log.Printf("UploadPublicGuestMedia: check video-greeting addon for invitation %d: %v", invitationID, err)
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Could not verify Video Greeting add-on entitlement",
			})
			return
		}
		if !hasAddon {
			c.JSON(http.StatusForbidden, gin.H{
				"success": false,
				"message": "Video Greeting add-on is not active for this invitation",
				"errors": gin.H{
					"addon": "video_greeting_addon_required",
				},
			})
			return
		}

		// Step 3: Pre-check quota (max 50 media per invitation) before reading upload body
		summaryBefore, err := queryGuestMediaSummary(ctx, pool, invitationID)
		if err != nil {
			log.Printf("UploadPublicGuestMedia: check quota for invitation %d: %v", invitationID, err)
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Could not verify Video Greeting quota",
			})
			return
		}
		if summaryBefore.TotalItems >= maxGuestMediaPerInvitation {
			c.JSON(http.StatusConflict, gin.H{
				"success": false,
				"message": "Video Greeting quota (50 items) for this invitation has been reached",
				"errors": gin.H{
					"quota": "guest_media_quota_exceeded",
				},
			})
			return
		}

		// Step 4: Verify partner's Google Drive credentials are connected and decryptable
		var (
			encryptedRefreshToken []byte
			driveFolderID         *string
			driveStatus           string
		)
		err = pool.QueryRow(ctx, `
			SELECT encrypted_refresh_token, drive_folder_id, status
			FROM user_drive_credentials
			WHERE user_id = $1
		`, partnerUserID).Scan(&encryptedRefreshToken, &driveFolderID, &driveStatus)
		if err != nil {
			if errors.Is(err, pgx.ErrNoRows) {
				c.JSON(http.StatusServiceUnavailable, gin.H{
					"success": false,
					"message": "Partner Google Drive storage is not connected",
					"errors": gin.H{
						"drive": "partner_drive_not_connected",
					},
				})
				return
			}
			log.Printf("UploadPublicGuestMedia: fetch drive credentials for partner %d: %v", partnerUserID, err)
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Could not verify Google Drive storage",
			})
			return
		}

		if driveStatus == "revoked" {
			c.JSON(http.StatusServiceUnavailable, gin.H{
				"success": false,
				"message": "Partner Google Drive access has been revoked",
				"errors": gin.H{
					"drive": "partner_drive_revoked",
				},
			})
			return
		}
		if driveStatus != "connected" || len(encryptedRefreshToken) == 0 {
			c.JSON(http.StatusServiceUnavailable, gin.H{
				"success": false,
				"message": "Partner Google Drive storage is not connected",
				"errors": gin.H{
					"drive": "partner_drive_not_connected",
				},
			})
			return
		}

		plaintextToken, err := crypto.Decrypt(cfg.TokenEncryptionKey, encryptedRefreshToken)
		if err != nil || len(plaintextToken) == 0 {
			zeroBytes(plaintextToken)
			log.Printf("UploadPublicGuestMedia: decrypt refresh token for partner %d failed", partnerUserID)
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Could not access partner Google Drive credentials",
			})
			return
		}
		refreshTokenStr := string(plaintextToken)
		zeroBytes(plaintextToken)

		// Step 5: Parse and validate multipart/form-data
		c.Request.Body = http.MaxBytesReader(c.Writer, c.Request.Body, maxGuestMediaRequestBytes)
		mr, err := c.Request.MultipartReader()
		if err != nil {
			c.JSON(http.StatusBadRequest, gin.H{
				"success": false,
				"message": "Request must be multipart/form-data",
				"errors": gin.H{
					"body": "invalid_multipart",
				},
			})
			return
		}

		var (
			guestName         string
			rawPhone          string
			rawEmail          string
			rawDuration       string
			rawRSVPID         string
			textFieldTooLarge string

			filePartSeen    bool
			fileEmpty       bool
			fileTooLarge    bool
			unsupportedType bool
			clientFileName  string
			detectedMime    string
			mediaType       string
			extFromMime     string
			fileBytes       []byte
		)

		for {
			part, partErr := mr.NextPart()
			if errors.Is(partErr, io.EOF) {
				break
			}
			if partErr != nil {
				var maxBytesErr *http.MaxBytesError
				if errors.As(partErr, &maxBytesErr) {
					c.JSON(http.StatusBadRequest, gin.H{
						"success": false,
						"message": "File size exceeds maximum limit of 15MB",
						"errors": gin.H{
							"file": "file_too_large",
						},
					})
					return
				}
				c.JSON(http.StatusBadRequest, gin.H{
					"success": false,
					"message": "Could not read multipart request",
					"errors": gin.H{
						"body": "invalid_multipart",
					},
				})
				return
			}

			formName := strings.TrimSpace(part.FormName())
			switch formName {
			case "name", "guest_name", "phone", "email", "duration", "rsvp_id":
				buf, readErr := io.ReadAll(io.LimitReader(part, maxMultipartTextFieldBytes+1))
				_ = part.Close()
				if readErr != nil {
					c.JSON(http.StatusBadRequest, gin.H{
						"success": false,
						"message": "Invalid form field value",
						"errors": gin.H{
							formName: "invalid_" + formName,
						},
					})
					return
				}
				if len(buf) > maxMultipartTextFieldBytes {
					textFieldTooLarge = formName
					continue
				}
				val := strings.TrimSpace(string(buf))
				switch formName {
				case "name", "guest_name":
					if guestName == "" || formName == "name" {
						guestName = val
					}
				case "phone":
					rawPhone = val
				case "email":
					rawEmail = val
				case "duration":
					rawDuration = val
				case "rsvp_id":
					rawRSVPID = val
				}

			case "file":
				if filePartSeen {
					_ = part.Close()
					c.JSON(http.StatusBadRequest, gin.H{
						"success": false,
						"message": "Only one file may be uploaded per request",
						"errors": gin.H{
							"file": "multiple_files_not_allowed",
						},
					})
					return
				}
				filePartSeen = true
				clientFileName = part.FileName()

				sniffBuf := make([]byte, sniffBufferSize)
				n, sniffErr := io.ReadFull(part, sniffBuf)
				if sniffErr != nil && !errors.Is(sniffErr, io.EOF) && !errors.Is(sniffErr, io.ErrUnexpectedEOF) {
					_ = part.Close()
					var maxBytesErr *http.MaxBytesError
					if errors.As(sniffErr, &maxBytesErr) {
						c.JSON(http.StatusBadRequest, gin.H{
							"success": false,
							"message": "File size exceeds maximum limit of 15MB",
							"errors": gin.H{
								"file": "file_too_large",
							},
						})
						return
					}
					c.JSON(http.StatusBadRequest, gin.H{
						"success": false,
						"message": "Could not read uploaded file",
						"errors": gin.H{
							"file": "file_required",
						},
					})
					return
				}

				if n == 0 {
					fileEmpty = true
					_ = part.Close()
					continue
				}

				var validMime bool
				detectedMime, mediaType, extFromMime, validMime = detectGuestMediaContentType(sniffBuf[:n], clientFileName)
				if !validMime {
					unsupportedType = true
					_ = part.Close()
					continue
				}

				restLimit := int64(maxGuestMediaUploadBytes) - int64(n) + 1
				restBytes, readErr := io.ReadAll(io.LimitReader(part, restLimit))
				_ = part.Close()
				if readErr != nil {
					var maxBytesErr *http.MaxBytesError
					if errors.As(readErr, &maxBytesErr) {
						c.JSON(http.StatusBadRequest, gin.H{
							"success": false,
							"message": "File size exceeds maximum limit of 15MB",
							"errors": gin.H{
								"file": "file_too_large",
							},
						})
						return
					}
					c.JSON(http.StatusBadRequest, gin.H{
						"success": false,
						"message": "Could not read uploaded file",
						"errors": gin.H{
							"file": "file_required",
						},
					})
					return
				}

				if int64(n)+int64(len(restBytes)) > maxGuestMediaUploadBytes {
					fileTooLarge = true
					continue
				}

				fileBytes = make([]byte, 0, n+len(restBytes))
				fileBytes = append(fileBytes, sniffBuf[:n]...)
				fileBytes = append(fileBytes, restBytes...)

			default:
				_, readErr := io.Copy(io.Discard, io.LimitReader(part, maxMultipartTextFieldBytes+1))
				_ = part.Close()
				if readErr != nil {
					var maxBytesErr *http.MaxBytesError
					if errors.As(readErr, &maxBytesErr) {
						c.JSON(http.StatusBadRequest, gin.H{
							"success": false,
							"message": "File size exceeds maximum limit of 15MB",
							"errors": gin.H{
								"file": "file_too_large",
							},
						})
						return
					}
				}
			}
		}

		if textFieldTooLarge != "" {
			c.JSON(http.StatusBadRequest, gin.H{
				"success": false,
				"message": "Form field is too large",
				"errors": gin.H{
					textFieldTooLarge: "invalid_" + textFieldTooLarge,
				},
			})
			return
		}

		fieldErrors := make(map[string]string)

		if guestName == "" {
			fieldErrors["name"] = "name is required"
		} else if utf8.RuneCountInString(guestName) > 255 {
			fieldErrors["name"] = "name must not exceed 255 characters"
		}

		var phonePtr *string
		if rawPhone != "" {
			if utf8.RuneCountInString(rawPhone) > 50 {
				fieldErrors["phone"] = "phone must not exceed 50 characters"
			} else {
				p := rawPhone
				phonePtr = &p
			}
		}

		var emailPtr *string
		if rawEmail != "" {
			if utf8.RuneCountInString(rawEmail) > 255 {
				fieldErrors["email"] = "email must not exceed 255 characters"
			} else {
				e := rawEmail
				emailPtr = &e
			}
		}

		var durationPtr *float64
		if rawDuration != "" {
			parsedDuration, convErr := strconv.ParseFloat(rawDuration, 64)
			if convErr != nil || math.IsNaN(parsedDuration) || math.IsInf(parsedDuration, 0) || parsedDuration <= 0 {
				fieldErrors["duration"] = "duration must be a positive number of seconds"
			} else if parsedDuration > maxGuestMediaDurationSec {
				fieldErrors["duration"] = "duration must not exceed 20 seconds"
			} else {
				rounded := math.Round(parsedDuration*100) / 100
				durationPtr = &rounded
			}
		}

		var rsvpIDPtr *int64
		if rawRSVPID != "" {
			parsedID, convErr := strconv.ParseInt(rawRSVPID, 10, 64)
			if convErr != nil || parsedID <= 0 {
				fieldErrors["rsvp_id"] = "rsvp_id must be a positive integer"
			} else {
				rsvpIDPtr = &parsedID
			}
		}

		if !filePartSeen || fileEmpty {
			fieldErrors["file"] = "file_required"
		} else if fileTooLarge {
			fieldErrors["file"] = "file_too_large"
		} else if unsupportedType {
			fieldErrors["file"] = "unsupported_file_type"
		}

		if len(fieldErrors) > 0 {
			msg := "Validation failed"
			if fieldErrors["file"] == "file_too_large" {
				msg = "File size exceeds maximum limit of 15MB"
			} else if fieldErrors["file"] == "unsupported_file_type" {
				msg = "Unsupported file type; only MP4, MOV, WebM, and MP3 are allowed"
			} else if fieldErrors["duration"] != "" {
				msg = "Duration must not exceed 20 seconds"
			}
			c.JSON(http.StatusBadRequest, gin.H{
				"success": false,
				"message": msg,
				"errors":  fieldErrors,
			})
			return
		}

		// Validate optional rsvp_id belongs to this invitation before touching Drive
		var existingGuestID *int64
		if rsvpIDPtr != nil {
			var linkedGuestID int64
			err = pool.QueryRow(ctx, `
				SELECT g.id
				FROM rsvps r
				INNER JOIN guests g ON g.id = r.guest_id
				WHERE r.id = $1 AND g.invitation_id = $2
			`, *rsvpIDPtr, invitationID).Scan(&linkedGuestID)
			if err != nil {
				if errors.Is(err, pgx.ErrNoRows) {
					c.JSON(http.StatusBadRequest, gin.H{
						"success": false,
						"message": "Invalid rsvp_id for this invitation",
						"errors": gin.H{
							"rsvp_id": "rsvp_not_found",
						},
					})
					return
				}
				log.Printf("UploadPublicGuestMedia: verify rsvp_id %d: %v", *rsvpIDPtr, err)
				c.JSON(http.StatusInternalServerError, gin.H{
					"success": false,
					"message": "Could not verify RSVP reference",
				})
				return
			}
			existingGuestID = &linkedGuestID
		}

		originalName := sanitizeOriginalFilename(clientFileName, "guest-greeting"+extFromMime)
		driveFileName := fmt.Sprintf("guest-%d-%d%s", invitationID, cfg.now().UnixNano(), extFromMime)

		// Step 6: Upload file to partner's Google Drive
		storageClient := cfg.storageClient()
		activeFolderID, err := ensurePartnerDriveFolder(
			ctx,
			pool,
			storageClient,
			partnerUserID,
			refreshTokenStr,
			driveFolderID,
		)
		if err != nil {
			if errors.Is(err, drive.ErrTokenRevoked) {
				markDriveCredentialsRevoked(ctx, pool, partnerUserID)
				c.JSON(http.StatusServiceUnavailable, gin.H{
					"success": false,
					"message": "Partner Google Drive access has been revoked",
					"errors": gin.H{
						"drive": "partner_drive_revoked",
					},
				})
				return
			}
			log.Printf("UploadPublicGuestMedia: ensure drive folder for partner %d failed: %v", partnerUserID, err)
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Could not upload video greeting to Google Drive",
				"errors": gin.H{
					"drive": "drive_upload_failed",
				},
			})
			return
		}

		uploaded, err := storageClient.UploadFile(ctx, refreshTokenStr, drive.UploadFileParams{
			FolderID: activeFolderID,
			FileName: driveFileName,
			MimeType: detectedMime,
			Content:  fileBytes,
		})
		if errors.Is(err, drive.ErrFolderNotFound) {
			newFolderID, folderErr := storageClient.CreateFolder(ctx, refreshTokenStr, driveDefaultFolderName)
			if folderErr != nil {
				if errors.Is(folderErr, drive.ErrTokenRevoked) {
					markDriveCredentialsRevoked(ctx, pool, partnerUserID)
					c.JSON(http.StatusServiceUnavailable, gin.H{
						"success": false,
						"message": "Partner Google Drive access has been revoked",
						"errors": gin.H{
							"drive": "partner_drive_revoked",
						},
					})
					return
				}
				log.Printf("UploadPublicGuestMedia: recreate drive folder for partner %d failed: %v", partnerUserID, folderErr)
				c.JSON(http.StatusInternalServerError, gin.H{
					"success": false,
					"message": "Could not upload video greeting to Google Drive",
					"errors": gin.H{
						"drive": "drive_upload_failed",
					},
				})
				return
			}

			if _, updateErr := pool.Exec(ctx, `
				UPDATE user_drive_credentials
				SET drive_folder_id = $1,
				    updated_at = CURRENT_TIMESTAMP
				WHERE user_id = $2
			`, newFolderID, partnerUserID); updateErr != nil {
				log.Printf("UploadPublicGuestMedia: save recreated folder for partner %d failed: %v", partnerUserID, updateErr)
				c.JSON(http.StatusInternalServerError, gin.H{
					"success": false,
					"message": "Could not save Google Drive folder",
				})
				return
			}

			activeFolderID = newFolderID
			uploaded, err = storageClient.UploadFile(ctx, refreshTokenStr, drive.UploadFileParams{
				FolderID: activeFolderID,
				FileName: driveFileName,
				MimeType: detectedMime,
				Content:  fileBytes,
			})
		}

		if err != nil {
			if errors.Is(err, drive.ErrTokenRevoked) {
				markDriveCredentialsRevoked(ctx, pool, partnerUserID)
				c.JSON(http.StatusServiceUnavailable, gin.H{
					"success": false,
					"message": "Partner Google Drive access has been revoked",
					"errors": gin.H{
						"drive": "partner_drive_revoked",
					},
				})
				return
			}
			log.Printf("UploadPublicGuestMedia: drive upload for invitation %d failed: %v", invitationID, err)
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Could not upload video greeting to Google Drive",
				"errors": gin.H{
					"drive": "drive_upload_failed",
				},
			})
			return
		}

		if uploaded == nil || strings.TrimSpace(uploaded.ID) == "" {
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Could not upload video greeting to Google Drive",
				"errors": gin.H{
					"drive": "drive_upload_failed",
				},
			})
			return
		}

		// Step 7: Atomic DB transaction with FOR UPDATE lock + quota/addon re-check + compensating Drive delete
		tx, err := pool.BeginTx(ctx, pgx.TxOptions{})
		if err != nil {
			log.Printf("UploadPublicGuestMedia: begin tx: %v", err)
			compensateDriveFileDelete(storageClient, refreshTokenStr, uploaded.ID, partnerUserID, invitationID)
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Could not save video greeting",
			})
			return
		}
		defer func() {
			_ = tx.Rollback(context.Background())
		}()

		var (
			lockedStatus      string
			lockedTimeExpired bool
			lockedPublishedAt *time.Time
			lockedExpiredAt   *time.Time
		)
		err = tx.QueryRow(ctx, `
			SELECT
				status,
				published_at,
				expired_at,
				(expired_at IS NOT NULL AND expired_at <= CURRENT_TIMESTAMP) AS is_time_expired
			FROM invitations
			WHERE id = $1
			FOR UPDATE
		`, invitationID).Scan(&lockedStatus, &lockedPublishedAt, &lockedExpiredAt, &lockedTimeExpired)
		if err != nil {
			compensateDriveFileDelete(storageClient, refreshTokenStr, uploaded.ID, partnerUserID, invitationID)
			if errors.Is(err, pgx.ErrNoRows) {
				sendPublicInvitationNotFound(c)
				return
			}
			log.Printf("UploadPublicGuestMedia: lock invitation %d: %v", invitationID, err)
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Could not save video greeting",
			})
			return
		}

		if lockedStatus == "expired" || (lockedStatus == "published" && lockedTimeExpired) {
			compensateDriveFileDelete(storageClient, refreshTokenStr, uploaded.ID, partnerUserID, invitationID)
			sendPublicInvitationExpired(c, title, slug, lockedPublishedAt, lockedExpiredAt)
			return
		}
		if lockedStatus != "published" {
			compensateDriveFileDelete(storageClient, refreshTokenStr, uploaded.ID, partnerUserID, invitationID)
			sendPublicInvitationNotFound(c)
			return
		}

		recheckAddon, err := hasActiveVideoGreetingAddon(ctx, tx, invitationID)
		if err != nil {
			log.Printf("UploadPublicGuestMedia: recheck addon in tx: %v", err)
			compensateDriveFileDelete(storageClient, refreshTokenStr, uploaded.ID, partnerUserID, invitationID)
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Could not save video greeting",
			})
			return
		}
		if !recheckAddon {
			compensateDriveFileDelete(storageClient, refreshTokenStr, uploaded.ID, partnerUserID, invitationID)
			c.JSON(http.StatusForbidden, gin.H{
				"success": false,
				"message": "Video Greeting add-on is not active for this invitation",
				"errors": gin.H{
					"addon": "video_greeting_addon_required",
				},
			})
			return
		}

		summaryLocked, err := queryGuestMediaSummary(ctx, tx, invitationID)
		if err != nil {
			log.Printf("UploadPublicGuestMedia: recheck quota in tx: %v", err)
			compensateDriveFileDelete(storageClient, refreshTokenStr, uploaded.ID, partnerUserID, invitationID)
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Could not save video greeting",
			})
			return
		}
		if summaryLocked.TotalItems >= maxGuestMediaPerInvitation {
			compensateDriveFileDelete(storageClient, refreshTokenStr, uploaded.ID, partnerUserID, invitationID)
			c.JSON(http.StatusConflict, gin.H{
				"success": false,
				"message": "Video Greeting quota (50 items) for this invitation has been reached",
				"errors": gin.H{
					"quota": "guest_media_quota_exceeded",
				},
			})
			return
		}

		var guestID int64
		if existingGuestID != nil {
			guestID = *existingGuestID
		} else {
			inserted := false
			for attempt := 0; attempt < 3; attempt++ {
				token, tokErr := generateGuestUniqueToken()
				if tokErr != nil {
					log.Printf("UploadPublicGuestMedia: generate guest token: %v", tokErr)
					compensateDriveFileDelete(storageClient, refreshTokenStr, uploaded.ID, partnerUserID, invitationID)
					c.JSON(http.StatusInternalServerError, gin.H{
						"success": false,
						"message": "Could not save video greeting",
					})
					return
				}

				err = tx.QueryRow(ctx, `
					INSERT INTO guests (invitation_id, name, phone, email, unique_token)
					VALUES ($1, $2, $3, $4, $5)
					RETURNING id
				`, invitationID, guestName, phonePtr, emailPtr, token).Scan(&guestID)
				if err == nil {
					inserted = true
					break
				}
				var pgErr *pgconn.PgError
				if errors.As(err, &pgErr) && pgErr.Code == "23505" && strings.Contains(pgErr.ConstraintName, "unique_token") {
					continue
				}
				log.Printf("UploadPublicGuestMedia: insert guest: %v", err)
				compensateDriveFileDelete(storageClient, refreshTokenStr, uploaded.ID, partnerUserID, invitationID)
				c.JSON(http.StatusInternalServerError, gin.H{
					"success": false,
					"message": "Could not save video greeting",
				})
				return
			}
			if !inserted {
				compensateDriveFileDelete(storageClient, refreshTokenStr, uploaded.ID, partnerUserID, invitationID)
				c.JSON(http.StatusInternalServerError, gin.H{
					"success": false,
					"message": "Could not save video greeting",
				})
				return
			}
		}

		fileSize := int64(len(fileBytes))
		var folderIDPtr *string
		if strings.TrimSpace(activeFolderID) != "" {
			f := strings.TrimSpace(activeFolderID)
			folderIDPtr = &f
		}

		var storageFileID int64
		err = tx.QueryRow(ctx, `
			INSERT INTO storage_files (
				provider,
				file_id,
				folder_id,
				original_name,
				mime_type,
				size,
				duration,
				uploaded_by
			)
			VALUES ($1, $2, $3, $4, $5, $6, $7, NULL)
			RETURNING id
		`,
			storageProviderGoogleDrive,
			uploaded.ID,
			folderIDPtr,
			originalName,
			detectedMime,
			fileSize,
			durationPtr,
		).Scan(&storageFileID)
		if err != nil {
			log.Printf("UploadPublicGuestMedia: insert storage_files: %v", err)
			compensateDriveFileDelete(storageClient, refreshTokenStr, uploaded.ID, partnerUserID, invitationID)
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Could not save video greeting",
			})
			return
		}

		sortOrder := int(summaryLocked.TotalItems)
		var (
			mediaID   int64
			createdAt time.Time
		)
		err = tx.QueryRow(ctx, `
			INSERT INTO guest_media (
				guest_id,
				rsvp_id,
				storage_file_id,
				media_type,
				sort_order
			)
			VALUES ($1, $2, $3, $4, $5)
			RETURNING id, created_at
		`,
			guestID,
			rsvpIDPtr,
			storageFileID,
			mediaType,
			sortOrder,
		).Scan(&mediaID, &createdAt)
		if err != nil {
			log.Printf("UploadPublicGuestMedia: insert guest_media: %v", err)
			compensateDriveFileDelete(storageClient, refreshTokenStr, uploaded.ID, partnerUserID, invitationID)
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Could not save video greeting",
			})
			return
		}

		if err := tx.Commit(ctx); err != nil {
			log.Printf("UploadPublicGuestMedia: commit tx: %v", err)
			compensateDriveFileDelete(storageClient, refreshTokenStr, uploaded.ID, partnerUserID, invitationID)
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Could not save video greeting",
			})
			return
		}

		newTotal := summaryLocked.TotalItems + 1
		newVideo := summaryLocked.VideoCount
		newAudio := summaryLocked.AudioCount
		if mediaType == guestMediaTypeVideo {
			newVideo++
		} else {
			newAudio++
		}
		newRemaining := int64(maxGuestMediaPerInvitation) - newTotal
		if newRemaining < 0 {
			newRemaining = 0
		}

		c.JSON(http.StatusCreated, gin.H{
			"success": true,
			"message": "Guest video greeting uploaded successfully",
			"data": gin.H{
				"media": GuestMediaItem{
					ID:            mediaID,
					InvitationID:  invitationID,
					GuestID:       guestID,
					GuestName:     guestName,
					RSVPID:        rsvpIDPtr,
					StorageFileID: storageFileID,
					FileID:        uploaded.ID,
					MediaType:     mediaType,
					MimeType:      detectedMime,
					OriginalName:  originalName,
					Size:          fileSize,
					Duration:      durationPtr,
					SortOrder:     sortOrder,
					StreamURL:     fmt.Sprintf("/api/v1/public/invitations/%s/guest-media/%d/stream", slug, mediaID),
					CreatedAt:     createdAt,
				},
				"summary": GuestMediaSummary{
					TotalItems:     newTotal,
					VideoCount:     newVideo,
					AudioCount:     newAudio,
					MaxQuota:       maxGuestMediaPerInvitation,
					RemainingQuota: newRemaining,
				},
			},
		})
	}
}

// GetPublicGuestMedia handles GET /api/v1/public/invitations/:slug/guest-media
// (and alias /video-greetings).
func GetPublicGuestMedia(pool *pgxpool.Pool) gin.HandlerFunc {
	return func(c *gin.Context) {
		if pool == nil {
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Database is not configured",
			})
			return
		}

		slug := strings.TrimSpace(c.Param("slug"))
		if slug == "" || utf8.RuneCountInString(slug) > 255 {
			sendPublicInvitationNotFound(c)
			return
		}

		page := 1
		limit := 20
		if rawPage := strings.TrimSpace(c.Query("page")); rawPage != "" {
			parsed, err := strconv.Atoi(rawPage)
			if err != nil || parsed < 1 {
				c.JSON(http.StatusBadRequest, gin.H{
					"success": false,
					"message": "Invalid pagination parameter",
					"errors":  gin.H{"page": "page must be a positive integer"},
				})
				return
			}
			page = parsed
		}
		if rawLimit := strings.TrimSpace(c.Query("limit")); rawLimit != "" {
			parsed, err := strconv.Atoi(rawLimit)
			if err != nil || parsed < 1 || parsed > 50 {
				c.JSON(http.StatusBadRequest, gin.H{
					"success": false,
					"message": "Invalid pagination parameter",
					"errors":  gin.H{"limit": "limit must be between 1 and 50"},
				})
				return
			}
			limit = parsed
		}

		mediaTypeFilter := strings.TrimSpace(c.Query("media_type"))
		if mediaTypeFilter != "" && mediaTypeFilter != guestMediaTypeVideo && mediaTypeFilter != guestMediaTypeAudio {
			c.JSON(http.StatusBadRequest, gin.H{
				"success": false,
				"message": "Invalid media_type filter",
				"errors":  gin.H{"media_type": "media_type must be 'video' or 'audio'"},
			})
			return
		}

		ctx := c.Request.Context()

		var (
			invitationID  int64
			title         string
			invStatus     string
			publishedAt   *time.Time
			expiredAt     *time.Time
			isTimeExpired bool
		)
		err := pool.QueryRow(ctx, `
			SELECT
				id, title, status, published_at, expired_at,
				(expired_at IS NOT NULL AND expired_at <= CURRENT_TIMESTAMP) AS is_time_expired
			FROM invitations
			WHERE slug = $1
		`, slug).Scan(&invitationID, &title, &invStatus, &publishedAt, &expiredAt, &isTimeExpired)
		if err != nil {
			if errors.Is(err, pgx.ErrNoRows) {
				sendPublicInvitationNotFound(c)
				return
			}
			log.Printf("GetPublicGuestMedia: lookup slug=%s: %v", slug, err)
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Could not retrieve guest media",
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

		videoGreetingEnabled, err := hasActiveVideoGreetingAddon(ctx, pool, invitationID)
		if err != nil {
			log.Printf("GetPublicGuestMedia: check addon for invitation %d: %v", invitationID, err)
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Could not retrieve guest media",
			})
			return
		}

		summary, err := queryGuestMediaSummary(ctx, pool, invitationID)
		if err != nil {
			log.Printf("GetPublicGuestMedia: query summary for invitation %d: %v", invitationID, err)
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Could not retrieve guest media",
			})
			return
		}

		var total int64
		err = pool.QueryRow(ctx, `
			SELECT COUNT(gm.id)
			FROM guest_media gm
			INNER JOIN guests g ON g.id = gm.guest_id
			INNER JOIN storage_files sf ON sf.id = gm.storage_file_id
			WHERE g.invitation_id = $1
			  AND sf.deleted_at IS NULL
			  AND ($2 = '' OR gm.media_type = $2)
		`, invitationID, mediaTypeFilter).Scan(&total)
		if err != nil {
			log.Printf("GetPublicGuestMedia: count rows for invitation %d: %v", invitationID, err)
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Could not retrieve guest media",
			})
			return
		}

		offset := (page - 1) * limit
		rows, err := pool.Query(ctx, `
			SELECT
				gm.id,
				gm.guest_id,
				g.name,
				gm.rsvp_id,
				gm.storage_file_id,
				sf.file_id,
				gm.media_type,
				COALESCE(sf.mime_type, ''),
				sf.original_name,
				COALESCE(sf.size, 0),
				sf.duration::double precision,
				gm.sort_order,
				gm.created_at
			FROM guest_media gm
			INNER JOIN guests g ON g.id = gm.guest_id
			INNER JOIN storage_files sf ON sf.id = gm.storage_file_id
			WHERE g.invitation_id = $1
			  AND sf.deleted_at IS NULL
			  AND ($2 = '' OR gm.media_type = $2)
			ORDER BY gm.created_at DESC, gm.id DESC
			LIMIT $3 OFFSET $4
		`, invitationID, mediaTypeFilter, limit, offset)
		if err != nil {
			log.Printf("GetPublicGuestMedia: query list for invitation %d: %v", invitationID, err)
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Could not retrieve guest media",
			})
			return
		}
		defer rows.Close()

		items := make([]GuestMediaItem, 0)
		for rows.Next() {
			var item GuestMediaItem
			item.InvitationID = invitationID
			if err := rows.Scan(
				&item.ID,
				&item.GuestID,
				&item.GuestName,
				&item.RSVPID,
				&item.StorageFileID,
				&item.FileID,
				&item.MediaType,
				&item.MimeType,
				&item.OriginalName,
				&item.Size,
				&item.Duration,
				&item.SortOrder,
				&item.CreatedAt,
			); err != nil {
				log.Printf("GetPublicGuestMedia: scan row: %v", err)
				c.JSON(http.StatusInternalServerError, gin.H{
					"success": false,
					"message": "Could not retrieve guest media",
				})
				return
			}
			item.StreamURL = fmt.Sprintf("/api/v1/public/invitations/%s/guest-media/%d/stream", slug, item.ID)
			items = append(items, item)
		}
		if err := rows.Err(); err != nil {
			log.Printf("GetPublicGuestMedia: iterate rows: %v", err)
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Could not retrieve guest media",
			})
			return
		}

		totalPages := int64(0)
		if total > 0 {
			totalPages = int64(math.Ceil(float64(total) / float64(limit)))
		}

		c.JSON(http.StatusOK, gin.H{
			"success": true,
			"message": "Guest media list retrieved successfully",
			"data": gin.H{
				"video_greeting_enabled": videoGreetingEnabled,
				"summary":                summary,
				"items":                  items,
				"pagination": gin.H{
					"page":        page,
					"limit":       limit,
					"total":       total,
					"total_pages": totalPages,
				},
			},
		})
	}
}

// GetPartnerGuestMedia handles GET /api/v1/invitations/:id/guest-media
// (and alias /video-greetings) for the owning Partner, enforcing the PRD 14-day
// post-expiration retention window.
func GetPartnerGuestMedia(pool *pgxpool.Pool) gin.HandlerFunc {
	return func(c *gin.Context) {
		if pool == nil {
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Database is not configured",
			})
			return
		}

		userID, ok := invitationUserID(c)
		if !ok {
			return
		}

		invitationID, err := strconv.ParseInt(strings.TrimSpace(c.Param("id")), 10, 64)
		if err != nil || invitationID <= 0 {
			c.JSON(http.StatusBadRequest, gin.H{
				"success": false,
				"message": "Invalid invitation ID",
				"errors":  gin.H{"id": "invitation id must be a positive integer"},
			})
			return
		}

		page := 1
		limit := 20
		if rawPage := strings.TrimSpace(c.Query("page")); rawPage != "" {
			parsed, err := strconv.Atoi(rawPage)
			if err != nil || parsed < 1 {
				c.JSON(http.StatusBadRequest, gin.H{
					"success": false,
					"message": "Invalid pagination parameter",
					"errors":  gin.H{"page": "page must be a positive integer"},
				})
				return
			}
			page = parsed
		}
		if rawLimit := strings.TrimSpace(c.Query("limit")); rawLimit != "" {
			parsed, err := strconv.Atoi(rawLimit)
			if err != nil || parsed < 1 || parsed > 50 {
				c.JSON(http.StatusBadRequest, gin.H{
					"success": false,
					"message": "Invalid pagination parameter",
					"errors":  gin.H{"limit": "limit must be between 1 and 50"},
				})
				return
			}
			limit = parsed
		}

		mediaTypeFilter := strings.TrimSpace(c.Query("media_type"))
		if mediaTypeFilter != "" && mediaTypeFilter != guestMediaTypeVideo && mediaTypeFilter != guestMediaTypeAudio {
			c.JSON(http.StatusBadRequest, gin.H{
				"success": false,
				"message": "Invalid media_type filter",
				"errors":  gin.H{"media_type": "media_type must be 'video' or 'audio'"},
			})
			return
		}

		searchFilter := strings.TrimSpace(c.Query("search"))
		ctx := c.Request.Context()

		var (
			invStatus        string
			expiredAt        *time.Time
			retentionExpired bool
		)
		err = pool.QueryRow(ctx, `
			SELECT
				status,
				expired_at,
				(expired_at IS NOT NULL AND CURRENT_TIMESTAMP > expired_at + INTERVAL '14 days') AS retention_expired
			FROM invitations
			WHERE id = $1 AND user_id = $2
		`, invitationID, userID).Scan(&invStatus, &expiredAt, &retentionExpired)
		if err != nil {
			if errors.Is(err, pgx.ErrNoRows) {
				c.JSON(http.StatusNotFound, gin.H{
					"success": false,
					"message": "Invitation not found",
				})
				return
			}
			log.Printf("GetPartnerGuestMedia: lookup invitation %d: %v", invitationID, err)
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Could not retrieve guest media",
			})
			return
		}

		_, retentionExpiresAt := isGuestMediaRetentionExpired(expiredAt, time.Now())
		if retentionExpired {
			c.JSON(http.StatusGone, gin.H{
				"success": false,
				"message": "Masa retensi 14 hari pasca-expired untuk video ucapan telah berakhir",
				"errors": gin.H{
					"retention": "guest_media_retention_expired",
				},
				"data": gin.H{
					"invitation_id":        invitationID,
					"expired_at":           expiredAt,
					"retention_expires_at": retentionExpiresAt,
				},
			})
			return
		}

		videoGreetingEnabled, err := hasActiveVideoGreetingAddon(ctx, pool, invitationID)
		if err != nil {
			log.Printf("GetPartnerGuestMedia: check addon for invitation %d: %v", invitationID, err)
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Could not retrieve guest media",
			})
			return
		}

		summary, err := queryGuestMediaSummary(ctx, pool, invitationID)
		if err != nil {
			log.Printf("GetPartnerGuestMedia: query summary for invitation %d: %v", invitationID, err)
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Could not retrieve guest media",
			})
			return
		}

		whereClauses := []string{"g.invitation_id = $1", "sf.deleted_at IS NULL"}
		args := []any{invitationID}
		argIdx := 2

		if mediaTypeFilter != "" {
			whereClauses = append(whereClauses, fmt.Sprintf("gm.media_type = $%d", argIdx))
			args = append(args, mediaTypeFilter)
			argIdx++
		}
		if searchFilter != "" {
			whereClauses = append(whereClauses, fmt.Sprintf("g.name ILIKE $%d ESCAPE '\\'", argIdx))
			args = append(args, "%"+escapeLikePattern(searchFilter)+"%")
			argIdx++
		}
		whereSQL := strings.Join(whereClauses, " AND ")

		var total int64
		countSQL := fmt.Sprintf(`
			SELECT COUNT(gm.id)
			FROM guest_media gm
			INNER JOIN guests g ON g.id = gm.guest_id
			INNER JOIN storage_files sf ON sf.id = gm.storage_file_id
			WHERE %s
		`, whereSQL)
		if err := pool.QueryRow(ctx, countSQL, args...).Scan(&total); err != nil {
			log.Printf("GetPartnerGuestMedia: count for invitation %d: %v", invitationID, err)
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Could not retrieve guest media",
			})
			return
		}

		offset := (page - 1) * limit
		listArgs := append(args, limit, offset)
		listSQL := fmt.Sprintf(`
			SELECT
				gm.id,
				gm.guest_id,
				g.name,
				gm.rsvp_id,
				gm.storage_file_id,
				sf.file_id,
				gm.media_type,
				COALESCE(sf.mime_type, ''),
				sf.original_name,
				COALESCE(sf.size, 0),
				sf.duration::double precision,
				gm.sort_order,
				gm.created_at
			FROM guest_media gm
			INNER JOIN guests g ON g.id = gm.guest_id
			INNER JOIN storage_files sf ON sf.id = gm.storage_file_id
			WHERE %s
			ORDER BY gm.created_at DESC, gm.id DESC
			LIMIT $%d OFFSET $%d
		`, whereSQL, argIdx, argIdx+1)

		rows, err := pool.Query(ctx, listSQL, listArgs...)
		if err != nil {
			log.Printf("GetPartnerGuestMedia: query list for invitation %d: %v", invitationID, err)
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Could not retrieve guest media",
			})
			return
		}
		defer rows.Close()

		items := make([]GuestMediaItem, 0)
		for rows.Next() {
			var item GuestMediaItem
			item.InvitationID = invitationID
			if err := rows.Scan(
				&item.ID,
				&item.GuestID,
				&item.GuestName,
				&item.RSVPID,
				&item.StorageFileID,
				&item.FileID,
				&item.MediaType,
				&item.MimeType,
				&item.OriginalName,
				&item.Size,
				&item.Duration,
				&item.SortOrder,
				&item.CreatedAt,
			); err != nil {
				log.Printf("GetPartnerGuestMedia: scan row: %v", err)
				c.JSON(http.StatusInternalServerError, gin.H{
					"success": false,
					"message": "Could not retrieve guest media",
				})
				return
			}
			item.StreamURL = fmt.Sprintf("/api/v1/invitations/%d/guest-media/%d/stream", invitationID, item.ID)
			item.DownloadURL = fmt.Sprintf("/api/v1/invitations/%d/guest-media/%d/stream?download=true", invitationID, item.ID)
			items = append(items, item)
		}
		if err := rows.Err(); err != nil {
			log.Printf("GetPartnerGuestMedia: rows err: %v", err)
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Could not retrieve guest media",
			})
			return
		}

		totalPages := int64(0)
		if total > 0 {
			totalPages = int64(math.Ceil(float64(total) / float64(limit)))
		}

		c.JSON(http.StatusOK, gin.H{
			"success": true,
			"message": "Guest media list retrieved successfully",
			"data": gin.H{
				"invitation_id":          invitationID,
				"invitation_status":      invStatus,
				"video_greeting_enabled": videoGreetingEnabled,
				"expired_at":             expiredAt,
				"retention_expires_at":   retentionExpiresAt,
				"summary":                summary,
				"items":                  items,
				"pagination": gin.H{
					"page":        page,
					"limit":       limit,
					"total":       total,
					"total_pages": totalPages,
				},
			},
		})
	}
}

func streamGuestMediaFromDrive(
	c *gin.Context,
	pool *pgxpool.Pool,
	cfg DriveAuthConfig,
	partnerUserID int64,
	driveFileID string,
	mimeType string,
	originalName string,
	asAttachment bool,
) {
	if len(cfg.TokenEncryptionKey) != crypto.KeySize {
		c.JSON(http.StatusInternalServerError, gin.H{
			"success": false,
			"message": "Google Drive integration is not configured",
		})
		return
	}

	downloader, ok := cfg.storageClient().(drive.FileDownloader)
	if !ok {
		c.JSON(http.StatusInternalServerError, gin.H{
			"success": false,
			"message": "Google Drive download is not supported by storage client",
		})
		return
	}

	ctx, cancel := context.WithTimeout(c.Request.Context(), guestMediaStreamTimeout)
	defer cancel()

	var (
		encryptedRefreshToken []byte
		credStatus            string
	)
	err := pool.QueryRow(ctx, `
		SELECT encrypted_refresh_token, status
		FROM user_drive_credentials
		WHERE user_id = $1
	`, partnerUserID).Scan(&encryptedRefreshToken, &credStatus)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			c.JSON(http.StatusServiceUnavailable, gin.H{
				"success": false,
				"message": "Partner Google Drive storage is not connected",
				"errors":  gin.H{"drive": "partner_drive_not_connected"},
			})
			return
		}
		log.Printf("streamGuestMediaFromDrive: fetch drive creds for partner %d: %v", partnerUserID, err)
		c.JSON(http.StatusInternalServerError, gin.H{
			"success": false,
			"message": "Could not stream guest media",
		})
		return
	}

	if credStatus == "revoked" {
		c.JSON(http.StatusServiceUnavailable, gin.H{
			"success": false,
			"message": "Partner Google Drive access has been revoked",
			"errors":  gin.H{"drive": "partner_drive_revoked"},
		})
		return
	}
	if credStatus != "connected" || len(encryptedRefreshToken) == 0 {
		c.JSON(http.StatusServiceUnavailable, gin.H{
			"success": false,
			"message": "Partner Google Drive storage is not connected",
			"errors":  gin.H{"drive": "partner_drive_not_connected"},
		})
		return
	}

	plaintextToken, err := crypto.Decrypt(cfg.TokenEncryptionKey, encryptedRefreshToken)
	if err != nil || len(plaintextToken) == 0 {
		zeroBytes(plaintextToken)
		log.Printf("streamGuestMediaFromDrive: decrypt token for partner %d failed", partnerUserID)
		c.JSON(http.StatusInternalServerError, gin.H{
			"success": false,
			"message": "Could not stream guest media",
		})
		return
	}
	refreshTokenStr := string(plaintextToken)
	zeroBytes(plaintextToken)

	downloaded, err := downloader.DownloadFile(ctx, refreshTokenStr, driveFileID)
	if err != nil {
		if errors.Is(err, drive.ErrTokenRevoked) {
			markDriveCredentialsRevoked(ctx, pool, partnerUserID)
			c.JSON(http.StatusServiceUnavailable, gin.H{
				"success": false,
				"message": "Partner Google Drive access has been revoked",
				"errors":  gin.H{"drive": "partner_drive_revoked"},
			})
			return
		}
		if errors.Is(err, drive.ErrFileNotFound) {
			c.JSON(http.StatusNotFound, gin.H{
				"success": false,
				"message": "Media file not found in Google Drive",
			})
			return
		}
		log.Printf("streamGuestMediaFromDrive: download file %s for partner %d failed: %v", driveFileID, partnerUserID, err)
		c.JSON(http.StatusBadGateway, gin.H{
			"success": false,
			"message": "Could not stream media from Google Drive",
		})
		return
	}
	defer downloaded.Body.Close()

	contentType := strings.TrimSpace(mimeType)
	if contentType == "" {
		contentType = strings.TrimSpace(downloaded.ContentType)
	}
	if contentType == "" {
		contentType = "application/octet-stream"
	}

	safeFilename := strings.ReplaceAll(sanitizeOriginalFilename(originalName, "guest-greeting"), `"`, "")
	disposition := "inline"
	if asAttachment {
		disposition = "attachment"
	}

	c.Header("Content-Type", contentType)
	c.Header("Content-Disposition", fmt.Sprintf(`%s; filename="%s"`, disposition, safeFilename))
	c.Header("X-Content-Type-Options", "nosniff")
	c.Header("Cache-Control", "private, max-age=300")
	if downloaded.ContentLength >= 0 {
		c.Header("Content-Length", strconv.FormatInt(downloaded.ContentLength, 10))
	}

	c.Status(http.StatusOK)
	_, _ = io.Copy(c.Writer, downloaded.Body)
}

// StreamPublicGuestMedia handles GET /api/v1/public/invitations/:slug/guest-media/:media_id/stream.
func StreamPublicGuestMedia(
	pool *pgxpool.Pool,
	cfg DriveAuthConfig,
) gin.HandlerFunc {
	return func(c *gin.Context) {
		if pool == nil {
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Database is not configured",
			})
			return
		}

		slug := strings.TrimSpace(c.Param("slug"))
		if slug == "" || utf8.RuneCountInString(slug) > 255 {
			sendPublicInvitationNotFound(c)
			return
		}

		mediaID, err := strconv.ParseInt(strings.TrimSpace(c.Param("media_id")), 10, 64)
		if err != nil || mediaID <= 0 {
			c.JSON(http.StatusBadRequest, gin.H{
				"success": false,
				"message": "Invalid media ID",
				"errors":  gin.H{"media_id": "invalid_media_id"},
			})
			return
		}

		ctx := c.Request.Context()

		var (
			invitationID  int64
			partnerUserID int64
			title         string
			invStatus     string
			publishedAt   *time.Time
			expiredAt     *time.Time
			isTimeExpired bool
		)
		err = pool.QueryRow(ctx, `
			SELECT
				id, user_id, title, status, published_at, expired_at,
				(expired_at IS NOT NULL AND expired_at <= CURRENT_TIMESTAMP) AS is_time_expired
			FROM invitations
			WHERE slug = $1
		`, slug).Scan(&invitationID, &partnerUserID, &title, &invStatus, &publishedAt, &expiredAt, &isTimeExpired)
		if err != nil {
			if errors.Is(err, pgx.ErrNoRows) {
				sendPublicInvitationNotFound(c)
				return
			}
			log.Printf("StreamPublicGuestMedia: lookup slug=%s: %v", slug, err)
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Could not retrieve guest media",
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

		var (
			driveFileID  string
			mimeType     string
			originalName string
		)
		err = pool.QueryRow(ctx, `
			SELECT sf.file_id, COALESCE(sf.mime_type, ''), sf.original_name
			FROM guest_media gm
			INNER JOIN guests g ON g.id = gm.guest_id
			INNER JOIN storage_files sf ON sf.id = gm.storage_file_id
			WHERE gm.id = $1
			  AND g.invitation_id = $2
			  AND sf.deleted_at IS NULL
		`, mediaID, invitationID).Scan(&driveFileID, &mimeType, &originalName)
		if err != nil {
			if errors.Is(err, pgx.ErrNoRows) {
				c.JSON(http.StatusNotFound, gin.H{
					"success": false,
					"message": "Guest media not found",
				})
				return
			}
			log.Printf("StreamPublicGuestMedia: lookup media %d: %v", mediaID, err)
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Could not retrieve guest media",
			})
			return
		}

		streamGuestMediaFromDrive(c, pool, cfg, partnerUserID, driveFileID, mimeType, originalName, false)
	}
}

// StreamPartnerGuestMedia handles GET /api/v1/invitations/:id/guest-media/:media_id/stream
// with optional ?download=true and 14-day post-expiration retention check.
func StreamPartnerGuestMedia(
	pool *pgxpool.Pool,
	cfg DriveAuthConfig,
) gin.HandlerFunc {
	return func(c *gin.Context) {
		if pool == nil {
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Database is not configured",
			})
			return
		}

		userID, ok := invitationUserID(c)
		if !ok {
			return
		}

		invitationID, err := strconv.ParseInt(strings.TrimSpace(c.Param("id")), 10, 64)
		if err != nil || invitationID <= 0 {
			c.JSON(http.StatusBadRequest, gin.H{
				"success": false,
				"message": "Invalid invitation ID",
				"errors":  gin.H{"id": "invitation id must be a positive integer"},
			})
			return
		}

		mediaID, err := strconv.ParseInt(strings.TrimSpace(c.Param("media_id")), 10, 64)
		if err != nil || mediaID <= 0 {
			c.JSON(http.StatusBadRequest, gin.H{
				"success": false,
				"message": "Invalid media ID",
				"errors":  gin.H{"media_id": "invalid_media_id"},
			})
			return
		}

		ctx := c.Request.Context()

		var (
			expiredAt        *time.Time
			retentionExpired bool
		)
		err = pool.QueryRow(ctx, `
			SELECT
				expired_at,
				(expired_at IS NOT NULL AND CURRENT_TIMESTAMP > expired_at + INTERVAL '14 days') AS retention_expired
			FROM invitations
			WHERE id = $1 AND user_id = $2
		`, invitationID, userID).Scan(&expiredAt, &retentionExpired)
		if err != nil {
			if errors.Is(err, pgx.ErrNoRows) {
				c.JSON(http.StatusNotFound, gin.H{
					"success": false,
					"message": "Invitation not found",
				})
				return
			}
			log.Printf("StreamPartnerGuestMedia: lookup invitation %d: %v", invitationID, err)
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Could not retrieve guest media",
			})
			return
		}

		_, retentionExpiresAt := isGuestMediaRetentionExpired(expiredAt, time.Now())
		if retentionExpired {
			c.JSON(http.StatusGone, gin.H{
				"success": false,
				"message": "Masa retensi 14 hari pasca-expired untuk video ucapan telah berakhir",
				"errors":  gin.H{"retention": "guest_media_retention_expired"},
				"data": gin.H{
					"invitation_id":        invitationID,
					"expired_at":           expiredAt,
					"retention_expires_at": retentionExpiresAt,
				},
			})
			return
		}

		var (
			driveFileID  string
			mimeType     string
			originalName string
		)
		err = pool.QueryRow(ctx, `
			SELECT sf.file_id, COALESCE(sf.mime_type, ''), sf.original_name
			FROM guest_media gm
			INNER JOIN guests g ON g.id = gm.guest_id
			INNER JOIN storage_files sf ON sf.id = gm.storage_file_id
			WHERE gm.id = $1
			  AND g.invitation_id = $2
			  AND sf.deleted_at IS NULL
		`, mediaID, invitationID).Scan(&driveFileID, &mimeType, &originalName)
		if err != nil {
			if errors.Is(err, pgx.ErrNoRows) {
				c.JSON(http.StatusNotFound, gin.H{
					"success": false,
					"message": "Guest media not found",
				})
				return
			}
			log.Printf("StreamPartnerGuestMedia: lookup media %d: %v", mediaID, err)
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Could not retrieve guest media",
			})
			return
		}

		asAttachment := strings.EqualFold(strings.TrimSpace(c.Query("download")), "true") ||
			strings.TrimSpace(c.Query("download")) == "1"
		streamGuestMediaFromDrive(c, pool, cfg, userID, driveFileID, mimeType, originalName, asAttachment)
	}
}

// DeletePartnerGuestMedia handles DELETE /api/v1/invitations/:id/guest-media/:media_id
// (and alias /video-greetings/:media_id) for Partner moderation, soft-deleting unreferenced
// storage_files rows and best-effort deleting the file from the partner's Google Drive.
func DeletePartnerGuestMedia(
	pool *pgxpool.Pool,
	cfg DriveAuthConfig,
) gin.HandlerFunc {
	return func(c *gin.Context) {
		if pool == nil {
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Database is not configured",
			})
			return
		}

		userID, ok := invitationUserID(c)
		if !ok {
			return
		}

		invitationID, err := strconv.ParseInt(strings.TrimSpace(c.Param("id")), 10, 64)
		if err != nil || invitationID <= 0 {
			c.JSON(http.StatusBadRequest, gin.H{
				"success": false,
				"message": "Invalid invitation ID",
				"errors":  gin.H{"id": "invitation id must be a positive integer"},
			})
			return
		}

		mediaID, err := strconv.ParseInt(strings.TrimSpace(c.Param("media_id")), 10, 64)
		if err != nil || mediaID <= 0 {
			c.JSON(http.StatusBadRequest, gin.H{
				"success": false,
				"message": "Invalid media ID",
				"errors":  gin.H{"media_id": "invalid_media_id"},
			})
			return
		}

		ctx := c.Request.Context()
		tx, err := pool.BeginTx(ctx, pgx.TxOptions{})
		if err != nil {
			log.Printf("DeletePartnerGuestMedia: begin tx: %v", err)
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Could not delete guest media",
			})
			return
		}
		defer func() {
			_ = tx.Rollback(context.Background())
		}()

		var ownedID int64
		err = tx.QueryRow(ctx, `
			SELECT id
			FROM invitations
			WHERE id = $1 AND user_id = $2
			FOR UPDATE
		`, invitationID, userID).Scan(&ownedID)
		if err != nil {
			if errors.Is(err, pgx.ErrNoRows) {
				c.JSON(http.StatusNotFound, gin.H{
					"success": false,
					"message": "Invitation not found",
				})
				return
			}
			log.Printf("DeletePartnerGuestMedia: lock invitation %d: %v", invitationID, err)
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Could not delete guest media",
			})
			return
		}

		var storageFileID int64
		err = tx.QueryRow(ctx, `
			DELETE FROM guest_media gm
			USING guests g
			WHERE gm.id = $1
			  AND gm.guest_id = g.id
			  AND g.invitation_id = $2
			RETURNING gm.storage_file_id
		`, mediaID, invitationID).Scan(&storageFileID)
		if err != nil {
			if errors.Is(err, pgx.ErrNoRows) {
				c.JSON(http.StatusNotFound, gin.H{
					"success": false,
					"message": "Guest media not found",
				})
				return
			}
			log.Printf("DeletePartnerGuestMedia: delete guest_media %d: %v", mediaID, err)
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Could not delete guest media",
			})
			return
		}

		var stillReferenced bool
		err = tx.QueryRow(ctx, `
			SELECT (
				EXISTS (SELECT 1 FROM invitation_media WHERE storage_file_id = $1)
				OR EXISTS (SELECT 1 FROM guest_media WHERE storage_file_id = $1)
				OR EXISTS (SELECT 1 FROM template_assets WHERE storage_file_id = $1)
				OR EXISTS (SELECT 1 FROM templates WHERE thumbnail_file_id = $1)
			)
		`, storageFileID).Scan(&stillReferenced)
		if err != nil {
			log.Printf("DeletePartnerGuestMedia: check storage_file references %d: %v", storageFileID, err)
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Could not delete guest media",
			})
			return
		}

		var (
			shouldDeleteDriveFile bool
			provider              string
			driveFileID           string
		)
		if !stillReferenced {
			err = tx.QueryRow(ctx, `
				UPDATE storage_files
				SET deleted_at = CURRENT_TIMESTAMP,
				    updated_at = CURRENT_TIMESTAMP
				WHERE id = $1 AND deleted_at IS NULL
				RETURNING provider, file_id
			`, storageFileID).Scan(&provider, &driveFileID)
			if err == nil {
				shouldDeleteDriveFile = true
			} else if !errors.Is(err, pgx.ErrNoRows) {
				log.Printf("DeletePartnerGuestMedia: soft-delete storage_file %d: %v", storageFileID, err)
				c.JSON(http.StatusInternalServerError, gin.H{
					"success": false,
					"message": "Could not delete guest media",
				})
				return
			}
		}

		if err := tx.Commit(ctx); err != nil {
			log.Printf("DeletePartnerGuestMedia: commit tx: %v", err)
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Could not delete guest media",
			})
			return
		}

		// Best-effort post-commit delete on Partner's Google Drive
		if shouldDeleteDriveFile && provider == storageProviderGoogleDrive && strings.TrimSpace(driveFileID) != "" {
			driveCtx, cancel := context.WithTimeout(context.Background(), driveDeleteTimeout)
			defer cancel()

			var (
				encryptedRefreshToken []byte
				credStatus            string
			)
			credErr := pool.QueryRow(driveCtx, `
				SELECT encrypted_refresh_token, status
				FROM user_drive_credentials
				WHERE user_id = $1
			`, userID).Scan(&encryptedRefreshToken, &credStatus)

			if credErr != nil || credStatus != "connected" || len(encryptedRefreshToken) == 0 || len(cfg.TokenEncryptionKey) != crypto.KeySize {
				log.Printf("orphan guest drive file user_id=%d invitation_id=%d file_id=%s", userID, invitationID, driveFileID)
			} else {
				plaintextToken, decErr := crypto.Decrypt(cfg.TokenEncryptionKey, encryptedRefreshToken)
				if decErr != nil || len(plaintextToken) == 0 {
					zeroBytes(plaintextToken)
					log.Printf("orphan guest drive file user_id=%d invitation_id=%d file_id=%s", userID, invitationID, driveFileID)
				} else {
					refreshTokenStr := string(plaintextToken)
					delErr := cfg.storageClient().DeleteFile(driveCtx, refreshTokenStr, driveFileID)
					zeroBytes(plaintextToken)
					if delErr != nil {
						if errors.Is(delErr, drive.ErrTokenRevoked) {
							markUserDriveRevoked(driveCtx, pool, userID)
						} else {
							log.Printf("orphan guest drive file user_id=%d invitation_id=%d file_id=%s", userID, invitationID, driveFileID)
						}
					}
				}
			}
		}

		c.JSON(http.StatusOK, gin.H{
			"success": true,
			"message": "Guest media deleted successfully",
		})
	}
}
