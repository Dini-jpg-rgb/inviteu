package handlers

import (
	"context"
	"crypto/rand"
	"encoding/base64"
	"encoding/hex"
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
	"time"

	"github.com/gin-gonic/gin"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

const (
	localStorageProvider         = "local"
	localUploadsRootDir          = "uploads"
	maxTemplateImageAssetBytes   = 5 * 1024 * 1024  // 5 MB
	maxTemplateAudioAssetBytes   = 10 * 1024 * 1024 // 10 MB
	maxTemplateVideoAssetBytes   = 50 * 1024 * 1024 // 50 MB
	maxTemplateContentBodyBytes  = 5 * 1024 * 1024  // 5 MB
)

type TemplateAssetResponse struct {
	ID            int64   `json:"id"`
	TemplateID    int64   `json:"template_id"`
	StorageFileID int64   `json:"storage_file_id"`
	AssetType     string  `json:"asset_type"`
	AssetKey      *string `json:"asset_key"`
	SortOrder     int     `json:"sort_order"`
	OriginalName  string  `json:"original_name"`
	MimeType      *string `json:"mime_type"`
	Size          *int64  `json:"size"`
	URL           string  `json:"url"`
}

func templateAssetPublicPath(templateID, assetID int64) string {
	return fmt.Sprintf("/api/v1/templates/%d/assets/%d", templateID, assetID)
}

func randomAssetToken() string {
	b := make([]byte, 12)
	if _, err := rand.Read(b); err != nil {
		return strconv.FormatInt(time.Now().UnixNano(), 16)
	}
	return hex.EncodeToString(b)
}

func sanitizeUploadedFilename(name string) string {
	base := filepath.Base(strings.TrimSpace(name))
	if base == "" || base == "." || base == "/" || base == `\` {
		return "asset"
	}
	if len(base) > 200 {
		ext := filepath.Ext(base)
		base = base[:200-len(ext)] + ext
	}
	return base
}

func validateTemplateAssetFile(filename string, headerBytes []byte, size int64, requestedType string) (assetType string, mimeType string, ext string, err error) {
	ext = strings.ToLower(filepath.Ext(strings.TrimSpace(filename)))
	detected := http.DetectContentType(headerBytes)

	switch ext {
	case ".jpg", ".jpeg":
		mimeType = "image/jpeg"
	case ".png":
		mimeType = "image/png"
	case ".webp":
		mimeType = "image/webp"
	case ".svg":
		mimeType = "image/svg+xml"
	case ".mp3":
		mimeType = "audio/mpeg"
	case ".wav":
		mimeType = "audio/wav"
	case ".ogg":
		mimeType = "audio/ogg"
	case ".mp4":
		mimeType = "video/mp4"
	case ".webm":
		mimeType = "video/webm"
	case ".mov":
		mimeType = "video/quicktime"
	default:
		switch detected {
		case "image/jpeg":
			mimeType, ext = "image/jpeg", ".jpg"
		case "image/png":
			mimeType, ext = "image/png", ".png"
		case "image/webp":
			mimeType, ext = "image/webp", ".webp"
		case "audio/mpeg":
			mimeType, ext = "audio/mpeg", ".mp3"
		case "audio/wave", "audio/wav":
			mimeType, ext = "audio/wav", ".wav"
		case "audio/ogg", "application/ogg":
			mimeType, ext = "audio/ogg", ".ogg"
		case "video/mp4":
			mimeType, ext = "video/mp4", ".mp4"
		case "video/webm":
			mimeType, ext = "video/webm", ".webm"
		default:
			return "", "", "", errors.New("unsupported file format; allowed: JPG, PNG, WebP, MP3, WAV, OGG, MP4, WebM, MOV")
		}
	}

	reqType := strings.ToLower(strings.TrimSpace(requestedType))
	switch {
	case strings.HasPrefix(mimeType, "image/"):
		if size > maxTemplateImageAssetBytes {
			return "", "", "", errors.New("image asset exceeds 5MB limit")
		}
		switch reqType {
		case "thumbnail", "background_image", "photo", "image":
			assetType = reqType
			if assetType == "image" {
				assetType = "photo"
			}
		default:
			assetType = "photo"
		}
	case strings.HasPrefix(mimeType, "audio/"):
		if size > maxTemplateAudioAssetBytes {
			return "", "", "", errors.New("audio asset exceeds 10MB limit")
		}
		assetType = "audio"
	case strings.HasPrefix(mimeType, "video/"):
		if size > maxTemplateVideoAssetBytes {
			return "", "", "", errors.New("video asset exceeds 50MB limit")
		}
		assetType = "background_video"
	default:
		return "", "", "", errors.New("unsupported media type")
	}

	return assetType, mimeType, ext, nil
}

func saveLocalTemplateFile(templateID int64, ext string, data []byte) (relPath string, folderID string, err error) {
	folderID = filepath.ToSlash(filepath.Join("templates", strconv.FormatInt(templateID, 10)))
	dirPath := filepath.Join(localUploadsRootDir, "templates", strconv.FormatInt(templateID, 10))
	if err := os.MkdirAll(dirPath, 0o755); err != nil {
		return "", "", fmt.Errorf("create upload dir: %w", err)
	}
	fileName := fmt.Sprintf("asset-%d-%s%s", time.Now().UTC().Unix(), randomAssetToken(), ext)
	fullPath := filepath.Join(dirPath, fileName)
	if err := os.WriteFile(fullPath, data, 0o644); err != nil {
		return "", "", fmt.Errorf("write local file: %w", err)
	}
	relPath = filepath.ToSlash(filepath.Join("templates", strconv.FormatInt(templateID, 10), fileName))
	return relPath, folderID, nil
}

func resolveLocalStorageAbsPath(relPath string) (string, error) {
	clean := filepath.Clean(filepath.FromSlash(strings.TrimSpace(relPath)))
	if clean == "" || clean == "." || strings.HasPrefix(clean, "..") || filepath.IsAbs(clean) {
		return "", errors.New("invalid storage path")
	}
	rootAbs, err := filepath.Abs(localUploadsRootDir)
	if err != nil {
		return "", err
	}
	fullAbs, err := filepath.Abs(filepath.Join(rootAbs, clean))
	if err != nil {
		return "", err
	}
	if !strings.HasPrefix(fullAbs, rootAbs+string(filepath.Separator)) {
		return "", errors.New("storage path escapes upload root")
	}
	return fullAbs, nil
}

func storeTemplateAssetRecord(
	ctx context.Context,
	pool *pgxpool.Pool,
	templateID int64,
	uploadedBy int64,
	assetType string,
	assetKey string,
	originalName string,
	mimeType string,
	data []byte,
	ext string,
) (*TemplateAssetResponse, error) {
	relPath, folderID, err := saveLocalTemplateFile(templateID, ext, data)
	if err != nil {
		return nil, err
	}

	tx, err := pool.BeginTx(ctx, pgx.TxOptions{})
	if err != nil {
		if abs, pErr := resolveLocalStorageAbsPath(relPath); pErr == nil {
			_ = os.Remove(abs)
		}
		return nil, err
	}
	defer func() {
		_ = tx.Rollback(context.Background())
	}()

	size := int64(len(data))
	var storageFileID int64
	err = tx.QueryRow(ctx, `
		INSERT INTO storage_files (
			provider, file_id, folder_id, original_name, mime_type, size, uploaded_by
		)
		VALUES ($1, $2, $3, $4, $5, $6, $7)
		RETURNING id
	`, localStorageProvider, relPath, folderID, originalName, mimeType, size, uploadedBy).Scan(&storageFileID)
	if err != nil {
		if abs, pErr := resolveLocalStorageAbsPath(relPath); pErr == nil {
			_ = os.Remove(abs)
		}
		return nil, err
	}

	cleanKey := strings.TrimSpace(assetKey)
	var keyPtr *string
	if cleanKey != "" {
		if len(cleanKey) > 100 {
			cleanKey = cleanKey[:100]
		}
		keyPtr = &cleanKey
	}

	var (
		assetID          int64
		sortOrder        int
		replacedFilePath string
		replacedFileID   int64
	)

	// Upsert by (template_id, asset_type, asset_key) when asset_key is specified
	if keyPtr != nil {
		var existingAssetID int64
		var existingStorageID int64
		var existingSort int
		findErr := tx.QueryRow(ctx, `
			SELECT id, storage_file_id, sort_order
			FROM template_assets
			WHERE template_id = $1 AND asset_type = $2 AND asset_key = $3
			ORDER BY id ASC
			LIMIT 1
		`, templateID, assetType, *keyPtr).Scan(&existingAssetID, &existingStorageID, &existingSort)

		if findErr == nil {
			_, err = tx.Exec(ctx, `
				UPDATE template_assets
				SET storage_file_id = $2, updated_at = CURRENT_TIMESTAMP
				WHERE id = $1
			`, existingAssetID, storageFileID)
			if err != nil {
				if abs, pErr := resolveLocalStorageAbsPath(relPath); pErr == nil {
					_ = os.Remove(abs)
				}
				return nil, err
			}
			assetID = existingAssetID
			sortOrder = existingSort
			replacedFileID = existingStorageID
		} else if !errors.Is(findErr, pgx.ErrNoRows) {
			if abs, pErr := resolveLocalStorageAbsPath(relPath); pErr == nil {
				_ = os.Remove(abs)
			}
			return nil, findErr
		}
	}

	if assetID == 0 {
		var nextSort int
		_ = tx.QueryRow(ctx, `
			SELECT COALESCE(MAX(sort_order), 0) + 1
			FROM template_assets
			WHERE template_id = $1
		`, templateID).Scan(&nextSort)
		sortOrder = nextSort

		err = tx.QueryRow(ctx, `
			INSERT INTO template_assets (
				template_id, storage_file_id, asset_type, asset_key, sort_order
			)
			VALUES ($1, $2, $3, $4, $5)
			RETURNING id
		`, templateID, storageFileID, assetType, keyPtr, sortOrder).Scan(&assetID)
		if err != nil {
			if abs, pErr := resolveLocalStorageAbsPath(relPath); pErr == nil {
				_ = os.Remove(abs)
			}
			return nil, err
		}
	}

	publicURL := templateAssetPublicPath(templateID, assetID)

	if assetType == "thumbnail" {
		_, err = tx.Exec(ctx, `
			UPDATE templates
			SET thumbnail_file_id = $2,
			    thumbnail_url = $3,
			    updated_at = CURRENT_TIMESTAMP
			WHERE id = $1
		`, templateID, storageFileID, publicURL)
		if err != nil {
			return nil, err
		}
	} else {
		_, err = tx.Exec(ctx, `
			UPDATE templates
			SET updated_at = CURRENT_TIMESTAMP
			WHERE id = $1
		`, templateID)
		if err != nil {
			return nil, err
		}
	}

	// Soft-delete replaced storage_file if no longer referenced anywhere
	if replacedFileID > 0 {
		var oldProvider, oldFileID string
		if qErr := tx.QueryRow(ctx, `
			SELECT provider, file_id
			FROM storage_files
			WHERE id = $1
			  AND NOT EXISTS (SELECT 1 FROM template_assets WHERE storage_file_id = $1)
			  AND NOT EXISTS (SELECT 1 FROM templates WHERE thumbnail_file_id = $1)
			  AND NOT EXISTS (SELECT 1 FROM invitation_media WHERE storage_file_id = $1)
			  AND NOT EXISTS (SELECT 1 FROM guest_media WHERE storage_file_id = $1)
		`, replacedFileID).Scan(&oldProvider, &oldFileID); qErr == nil {
			_, _ = tx.Exec(ctx, `UPDATE storage_files SET deleted_at = CURRENT_TIMESTAMP WHERE id = $1`, replacedFileID)
			if oldProvider == localStorageProvider {
				replacedFilePath = oldFileID
			}
		}
	}

	if err := tx.Commit(ctx); err != nil {
		if abs, pErr := resolveLocalStorageAbsPath(relPath); pErr == nil {
			_ = os.Remove(abs)
		}
		return nil, err
	}

	if replacedFilePath != "" {
		if abs, pErr := resolveLocalStorageAbsPath(replacedFilePath); pErr == nil {
			_ = os.Remove(abs)
		}
	}

	mimeCopy := mimeType
	sizeCopy := size
	return &TemplateAssetResponse{
		ID:            assetID,
		TemplateID:    templateID,
		StorageFileID: storageFileID,
		AssetType:     assetType,
		AssetKey:      keyPtr,
		SortOrder:     sortOrder,
		OriginalName:  originalName,
		MimeType:      &mimeCopy,
		Size:          &sizeCopy,
		URL:           publicURL,
	}, nil
}

// UploadTemplateAsset handles POST /api/v1/templates/:id/assets.
// Saves Designer media (photo, thumbnail, background_image, background_video, audio) to local storage,
// registers metadata in storage_files + template_assets, and returns a permanent streaming URL.
func UploadTemplateAsset(pool *pgxpool.Pool) gin.HandlerFunc {
	return func(c *gin.Context) {
		userID, role, ok := templateAuthUser(c)
		if !ok {
			return
		}

		templateID, err := strconv.ParseInt(strings.TrimSpace(c.Param("id")), 10, 64)
		if err != nil || templateID <= 0 {
			c.JSON(http.StatusBadRequest, gin.H{
				"success": false,
				"message": "id must be a positive integer",
			})
			return
		}

		ctx := c.Request.Context()
		var designerID int64
		var status string
		err = pool.QueryRow(ctx, `SELECT designer_id, status FROM templates WHERE id = $1`, templateID).Scan(&designerID, &status)
		if err != nil {
			if errors.Is(err, pgx.ErrNoRows) {
				c.JSON(http.StatusNotFound, gin.H{
					"success": false,
					"message": "Template not found",
				})
				return
			}
			log.Printf("UploadTemplateAsset: query template %d: %v", templateID, err)
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Internal server error",
			})
			return
		}

		if role == "designer" {
			if designerID != userID {
				c.JSON(http.StatusForbidden, gin.H{
					"success": false,
					"message": "You do not have permission to modify this template",
				})
				return
			}
			if status != TemplateStatusDraft && status != TemplateStatusRevision {
				c.JSON(http.StatusConflict, gin.H{
					"success": false,
					"message": "Assets can only be uploaded when template status is draft or revision",
				})
				return
			}
		}

		c.Request.Body = http.MaxBytesReader(c.Writer, c.Request.Body, maxTemplateVideoAssetBytes+2*1024*1024)
		fileHeader, err := c.FormFile("file")
		if err != nil {
			c.JSON(http.StatusBadRequest, gin.H{
				"success": false,
				"message": "multipart form must include a 'file' field",
			})
			return
		}

		f, err := fileHeader.Open()
		if err != nil {
			c.JSON(http.StatusBadRequest, gin.H{
				"success": false,
				"message": "Could not open uploaded asset file",
			})
			return
		}
		defer f.Close()

		data, err := io.ReadAll(io.LimitReader(f, maxTemplateVideoAssetBytes+1))
		if err != nil {
			c.JSON(http.StatusBadRequest, gin.H{
				"success": false,
				"message": "Could not read uploaded asset file",
			})
			return
		}
		if len(data) == 0 {
			c.JSON(http.StatusBadRequest, gin.H{
				"success": false,
				"message": "Uploaded file cannot be empty",
			})
			return
		}

		headerSlice := data
		if len(headerSlice) > 512 {
			headerSlice = headerSlice[:512]
		}

		requestedType := c.PostForm("asset_type")
		assetKey := c.PostForm("asset_key")
		origName := sanitizeUploadedFilename(fileHeader.Filename)

		assetType, mimeType, ext, err := validateTemplateAssetFile(origName, headerSlice, int64(len(data)), requestedType)
		if err != nil {
			c.JSON(http.StatusBadRequest, gin.H{
				"success": false,
				"message": err.Error(),
			})
			return
		}

		saved, err := storeTemplateAssetRecord(ctx, pool, templateID, userID, assetType, assetKey, origName, mimeType, data, ext)
		if err != nil {
			log.Printf("UploadTemplateAsset: store asset for template %d: %v", templateID, err)
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Could not save template asset",
			})
			return
		}

		c.JSON(http.StatusCreated, gin.H{
			"success": true,
			"message": "Template asset uploaded successfully",
			"data": gin.H{
				"asset": saved,
			},
		})
	}
}

// ListTemplateAssets handles GET /api/v1/templates/:id/assets.
func ListTemplateAssets(pool *pgxpool.Pool) gin.HandlerFunc {
	return func(c *gin.Context) {
		templateID, err := strconv.ParseInt(strings.TrimSpace(c.Param("id")), 10, 64)
		if err != nil || templateID <= 0 {
			c.JSON(http.StatusBadRequest, gin.H{
				"success": false,
				"message": "id must be a positive integer",
			})
			return
		}

		rows, err := pool.Query(c.Request.Context(), `
			SELECT ta.id, ta.template_id, ta.storage_file_id, ta.asset_type, ta.asset_key, ta.sort_order,
			       sf.original_name, sf.mime_type, sf.size
			FROM template_assets ta
			INNER JOIN storage_files sf ON sf.id = ta.storage_file_id AND sf.deleted_at IS NULL
			WHERE ta.template_id = $1
			ORDER BY ta.sort_order ASC, ta.id ASC
		`, templateID)
		if err != nil {
			log.Printf("ListTemplateAssets: query template %d: %v", templateID, err)
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Could not retrieve template assets",
			})
			return
		}
		defer rows.Close()

		assets := make([]TemplateAssetResponse, 0)
		for rows.Next() {
			var a TemplateAssetResponse
			if err := rows.Scan(
				&a.ID,
				&a.TemplateID,
				&a.StorageFileID,
				&a.AssetType,
				&a.AssetKey,
				&a.SortOrder,
				&a.OriginalName,
				&a.MimeType,
				&a.Size,
			); err != nil {
				c.JSON(http.StatusInternalServerError, gin.H{
					"success": false,
					"message": "Could not read template assets",
				})
				return
			}
			a.URL = templateAssetPublicPath(a.TemplateID, a.ID)
			assets = append(assets, a)
		}

		c.JSON(http.StatusOK, gin.H{
			"success": true,
			"message": "Template assets retrieved successfully",
			"data": gin.H{
				"assets": assets,
			},
		})
	}
}

// ServeTemplateAsset handles GET /api/v1/templates/:id/assets/:asset_id.
// Serves local template asset bytes directly with proper Content-Type and HTTP Range support.
func ServeTemplateAsset(pool *pgxpool.Pool) gin.HandlerFunc {
	return func(c *gin.Context) {
		templateID, err := strconv.ParseInt(strings.TrimSpace(c.Param("id")), 10, 64)
		if err != nil || templateID <= 0 {
			c.JSON(http.StatusBadRequest, gin.H{
				"success": false,
				"message": "Invalid template ID",
			})
			return
		}

		assetID, err := strconv.ParseInt(strings.TrimSpace(c.Param("asset_id")), 10, 64)
		if err != nil || assetID <= 0 {
			c.JSON(http.StatusBadRequest, gin.H{
				"success": false,
				"message": "Invalid asset ID",
			})
			return
		}

		var (
			provider string
			fileID   string
			mimeType *string
		)
		err = pool.QueryRow(c.Request.Context(), `
			SELECT sf.provider, sf.file_id, sf.mime_type
			FROM template_assets ta
			INNER JOIN storage_files sf ON sf.id = ta.storage_file_id AND sf.deleted_at IS NULL
			WHERE ta.id = $1 AND ta.template_id = $2
		`, assetID, templateID).Scan(&provider, &fileID, &mimeType)
		if err != nil {
			if errors.Is(err, pgx.ErrNoRows) {
				c.JSON(http.StatusNotFound, gin.H{
					"success": false,
					"message": "Asset not found",
				})
				return
			}
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Could not retrieve asset",
			})
			return
		}

		if provider != localStorageProvider {
			c.JSON(http.StatusNotFound, gin.H{
				"success": false,
				"message": "Asset provider not supported for direct serving",
			})
			return
		}

		absPath, err := resolveLocalStorageAbsPath(fileID)
		if err != nil {
			c.JSON(http.StatusNotFound, gin.H{
				"success": false,
				"message": "Asset file not found",
			})
			return
		}

		if _, err := os.Stat(absPath); err != nil {
			c.JSON(http.StatusNotFound, gin.H{
				"success": false,
				"message": "Asset file not found on disk",
			})
			return
		}

		if mimeType != nil && strings.TrimSpace(*mimeType) != "" {
			c.Header("Content-Type", *mimeType)
		}
		c.Header("Cache-Control", "public, max-age=31536000, immutable")
		c.Header("X-Content-Type-Options", "nosniff")
		http.ServeFile(c.Writer, c.Request, absPath)
	}
}

// DeleteTemplateAsset handles DELETE /api/v1/templates/:id/assets/:asset_id.
func DeleteTemplateAsset(pool *pgxpool.Pool) gin.HandlerFunc {
	return func(c *gin.Context) {
		userID, role, ok := templateAuthUser(c)
		if !ok {
			return
		}

		templateID, err := strconv.ParseInt(strings.TrimSpace(c.Param("id")), 10, 64)
		if err != nil || templateID <= 0 {
			c.JSON(http.StatusBadRequest, gin.H{"success": false, "message": "Invalid template ID"})
			return
		}
		assetID, err := strconv.ParseInt(strings.TrimSpace(c.Param("asset_id")), 10, 64)
		if err != nil || assetID <= 0 {
			c.JSON(http.StatusBadRequest, gin.H{"success": false, "message": "Invalid asset ID"})
			return
		}

		ctx := c.Request.Context()
		var designerID int64
		var status string
		err = pool.QueryRow(ctx, `SELECT designer_id, status FROM templates WHERE id = $1`, templateID).Scan(&designerID, &status)
		if err != nil {
			if errors.Is(err, pgx.ErrNoRows) {
				c.JSON(http.StatusNotFound, gin.H{"success": false, "message": "Template not found"})
				return
			}
			c.JSON(http.StatusInternalServerError, gin.H{"success": false, "message": "Internal server error"})
			return
		}

		if role == "designer" {
			if designerID != userID {
				c.JSON(http.StatusForbidden, gin.H{"success": false, "message": "Forbidden"})
				return
			}
			if status != TemplateStatusDraft && status != TemplateStatusRevision {
				c.JSON(http.StatusConflict, gin.H{"success": false, "message": "Template is not editable"})
				return
			}
		}

		tx, err := pool.BeginTx(ctx, pgx.TxOptions{})
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"success": false, "message": "Internal server error"})
			return
		}
		defer func() { _ = tx.Rollback(context.Background()) }()

		var storageFileID int64
		var assetType string
		err = tx.QueryRow(ctx, `
			DELETE FROM template_assets
			WHERE id = $1 AND template_id = $2
			RETURNING storage_file_id, asset_type
		`, assetID, templateID).Scan(&storageFileID, &assetType)
		if err != nil {
			if errors.Is(err, pgx.ErrNoRows) {
				c.JSON(http.StatusNotFound, gin.H{"success": false, "message": "Asset not found"})
				return
			}
			c.JSON(http.StatusInternalServerError, gin.H{"success": false, "message": "Could not delete asset"})
			return
		}

		if assetType == "thumbnail" {
			_, _ = tx.Exec(ctx, `
				UPDATE templates
				SET thumbnail_file_id = NULL, thumbnail_url = NULL, updated_at = CURRENT_TIMESTAMP
				WHERE id = $1 AND thumbnail_file_id = $2
			`, templateID, storageFileID)
		}

		var filePathToRemove string
		var provider, fileID string
		if qErr := tx.QueryRow(ctx, `
			SELECT provider, file_id
			FROM storage_files
			WHERE id = $1
			  AND NOT EXISTS (SELECT 1 FROM template_assets WHERE storage_file_id = $1)
			  AND NOT EXISTS (SELECT 1 FROM templates WHERE thumbnail_file_id = $1)
			  AND NOT EXISTS (SELECT 1 FROM invitation_media WHERE storage_file_id = $1)
			  AND NOT EXISTS (SELECT 1 FROM guest_media WHERE storage_file_id = $1)
		`, storageFileID).Scan(&provider, &fileID); qErr == nil {
			_, _ = tx.Exec(ctx, `UPDATE storage_files SET deleted_at = CURRENT_TIMESTAMP WHERE id = $1`, storageFileID)
			if provider == localStorageProvider {
				filePathToRemove = fileID
			}
		}

		if err := tx.Commit(ctx); err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"success": false, "message": "Could not commit delete"})
			return
		}

		if filePathToRemove != "" {
			if abs, pErr := resolveLocalStorageAbsPath(filePathToRemove); pErr == nil {
				_ = os.Remove(abs)
			}
		}

		c.JSON(http.StatusOK, gin.H{
			"success": true,
			"message": "Template asset deleted successfully",
		})
	}
}

type updateTemplateContentRequest struct {
	CombinedRawHTML *string                `json:"combined_raw_html"`
	SimulationData  map[string]string      `json:"simulation_data"`
	PhotoOverrides  map[string]string      `json:"photo_overrides"`
	PhotoTransforms map[string]interface{} `json:"photo_transforms"`
	MapOverrides    map[string]string      `json:"map_overrides"`
	ClearAudio      bool                   `json:"clear_audio"`
	ClearBackground bool                   `json:"clear_background"`
	ResetToInitial  bool                   `json:"reset_to_initial"`
}

// UpdateTemplateContent handles PATCH /api/v1/templates/:id/content.
// Persists Designer "Atur Konten" edits (HTML, photo URLs, text defaults, maps) into PostgreSQL.
func UpdateTemplateContent(pool *pgxpool.Pool) gin.HandlerFunc {
	return func(c *gin.Context) {
		userID, role, ok := templateAuthUser(c)
		if !ok {
			return
		}

		templateID, err := strconv.ParseInt(strings.TrimSpace(c.Param("id")), 10, 64)
		if err != nil || templateID <= 0 {
			c.JSON(http.StatusBadRequest, gin.H{
				"success": false,
				"message": "id must be a positive integer",
			})
			return
		}

		c.Request.Body = http.MaxBytesReader(c.Writer, c.Request.Body, maxTemplateContentBodyBytes)
		var req updateTemplateContentRequest
		if err := c.ShouldBindJSON(&req); err != nil {
			c.JSON(http.StatusBadRequest, gin.H{
				"success": false,
				"message": "Invalid content update payload",
			})
			return
		}

		ctx := c.Request.Context()
		tx, err := pool.BeginTx(ctx, pgx.TxOptions{})
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"success": false, "message": "Internal server error"})
			return
		}
		defer func() { _ = tx.Rollback(context.Background()) }()

		var designerID int64
		var status string
		err = tx.QueryRow(ctx, `
			SELECT designer_id, status
			FROM templates
			WHERE id = $1
			FOR UPDATE
		`, templateID).Scan(&designerID, &status)
		if err != nil {
			if errors.Is(err, pgx.ErrNoRows) {
				c.JSON(http.StatusNotFound, gin.H{"success": false, "message": "Template not found"})
				return
			}
			c.JSON(http.StatusInternalServerError, gin.H{"success": false, "message": "Internal server error"})
			return
		}

		if role == "designer" {
			if designerID != userID {
				c.JSON(http.StatusForbidden, gin.H{"success": false, "message": "You do not have permission to modify this template"})
				return
			}
			if status != TemplateStatusDraft && status != TemplateStatusRevision {
				c.JSON(http.StatusConflict, gin.H{
					"success": false,
					"message": "Template content can only be updated when status is draft or revision",
				})
				return
			}
		}

		// Load first section to store editor overrides & combined_raw_html_override
		var firstSecID int64
		var firstSettingsRaw []byte
		err = tx.QueryRow(ctx, `
			SELECT id, COALESCE(settings, '{}'::jsonb)
			FROM template_sections
			WHERE template_id = $1
			ORDER BY sort_order ASC, id ASC
			LIMIT 1
		`, templateID).Scan(&firstSecID, &firstSettingsRaw)
		if err != nil {
			if errors.Is(err, pgx.ErrNoRows) {
				c.JSON(http.StatusBadRequest, gin.H{
					"success": false,
					"message": "Template has no sections. Import a JSON file first.",
				})
				return
			}
			c.JSON(http.StatusInternalServerError, gin.H{"success": false, "message": "Could not load template section"})
			return
		}

		settingsMap := make(map[string]interface{})
		if len(firstSettingsRaw) > 0 {
			_ = json.Unmarshal(firstSettingsRaw, &settingsMap)
		}

		if req.ResetToInitial {
			delete(settingsMap, "combined_raw_html_override")
			delete(settingsMap, "editor_overrides")
		} else {
			if req.CombinedRawHTML != nil && strings.TrimSpace(*req.CombinedRawHTML) != "" {
				settingsMap["combined_raw_html_override"] = *req.CombinedRawHTML
			}
			overrides := make(map[string]interface{})
			if existing, ok := settingsMap["editor_overrides"].(map[string]interface{}); ok {
				for k, v := range existing {
					overrides[k] = v
				}
			}
			if req.SimulationData != nil {
				overrides["simulation_data"] = req.SimulationData
			}
			if req.PhotoOverrides != nil {
				overrides["photo_overrides"] = req.PhotoOverrides
			}
			if req.PhotoTransforms != nil {
				overrides["photo_transforms"] = req.PhotoTransforms
			}
			if req.MapOverrides != nil {
				overrides["map_overrides"] = req.MapOverrides
			}
			settingsMap["editor_overrides"] = overrides
		}

		updatedSettingsBytes, err := json.Marshal(settingsMap)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"success": false, "message": "Could not serialize section settings"})
			return
		}

		if _, err := tx.Exec(ctx, `
			UPDATE template_sections
			SET settings = $2, updated_at = CURRENT_TIMESTAMP
			WHERE id = $1
		`, firstSecID, updatedSettingsBytes); err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"success": false, "message": "Could not update template section"})
			return
		}

		// Sync matching field keys into template_fields.default_value
		if !req.ResetToInitial {
			mergedFields := make(map[string]string)
			for k, v := range req.SimulationData {
				mergedFields[k] = v
			}
			for k, v := range req.PhotoOverrides {
				mergedFields[k] = v
			}
			for k, v := range req.MapOverrides {
				mergedFields[k] = v
			}
			for fKey, fVal := range mergedFields {
				_, _ = tx.Exec(ctx, `
					UPDATE template_fields tf
					SET default_value = $3, updated_at = CURRENT_TIMESTAMP
					FROM template_sections ts
					WHERE tf.template_section_id = ts.id
					  AND ts.template_id = $1
					  AND tf.field_key = $2
				`, templateID, fKey, fVal)
			}
		}

		if req.ClearAudio {
			_, _ = tx.Exec(ctx, `
				DELETE FROM template_assets
				WHERE template_id = $1 AND asset_type = 'audio'
			`, templateID)
		}
		if req.ClearBackground {
			_, _ = tx.Exec(ctx, `
				DELETE FROM template_assets
				WHERE template_id = $1 AND asset_type IN ('background_image', 'background_video')
			`, templateID)
		}

		if _, err := tx.Exec(ctx, `
			UPDATE templates
			SET updated_at = CURRENT_TIMESTAMP
			WHERE id = $1
		`, templateID); err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"success": false, "message": "Could not update template timestamp"})
			return
		}

		if err := tx.Commit(ctx); err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"success": false, "message": "Could not commit content update"})
			return
		}

		c.JSON(http.StatusOK, gin.H{
			"success": true,
			"message": "Template content saved successfully",
			"data": gin.H{
				"template_id": templateID,
			},
		})
	}
}

// decodeDataURLImage decodes data:image/(jpeg|png|webp);base64,... into raw bytes + mime + ext.
func decodeDataURLImage(raw string) ([]byte, string, string, bool) {
	trimmed := strings.TrimSpace(raw)
	if !strings.HasPrefix(strings.ToLower(trimmed), "data:image/") {
		return nil, "", "", false
	}
	commaIdx := strings.Index(trimmed, ",")
	if commaIdx <= 0 {
		return nil, "", "", false
	}
	meta := strings.ToLower(trimmed[:commaIdx])
	if !strings.Contains(meta, ";base64") {
		return nil, "", "", false
	}
	var mimeType, ext string
	switch {
	case strings.HasPrefix(meta, "data:image/jpeg"), strings.HasPrefix(meta, "data:image/jpg"):
		mimeType, ext = "image/jpeg", ".jpg"
	case strings.HasPrefix(meta, "data:image/png"):
		mimeType, ext = "image/png", ".png"
	case strings.HasPrefix(meta, "data:image/webp"):
		mimeType, ext = "image/webp", ".webp"
	default:
		return nil, "", "", false
	}
	decoded, err := base64.StdEncoding.DecodeString(trimmed[commaIdx+1:])
	if err != nil || len(decoded) == 0 || len(decoded) > maxTemplateImageAssetBytes {
		return nil, "", "", false
	}
	return decoded, mimeType, ext, true
}
