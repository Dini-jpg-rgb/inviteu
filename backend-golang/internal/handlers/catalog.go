package handlers

import (
	"context"
	"crypto/rand"
	"encoding/hex"
	"errors"
	"fmt"
	"io"
	"log"
	"mime/multipart"
	"net/http"
	"os"
	"path/filepath"
	"strconv"
	"strings"
	"time"
	"unicode/utf8"

	"backend-golang/internal/middleware"

	"github.com/gin-gonic/gin"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgconn"
	"github.com/jackc/pgx/v5/pgxpool"
)

const (
	catalogFlyersSubDir       = "catalog-flyers"
	maxCatalogFlyerBytes      = 5 * 1024 * 1024 // 5 MB
	defaultCatalogOrderWANote = "Untuk informasi dan kelengkapan data undangan lebih lanjut akan dikonfirmasi melalui WhatsApp."
)

type CatalogResponse struct {
	ID                   int64     `json:"id"`
	PackageID            int64     `json:"package_id"`
	PackageName          string    `json:"package_name"`
	PackagePrice         string    `json:"package_price"`
	PackageStatus        string    `json:"package_status"`
	AllowedTemplateTiers []int16   `json:"allowed_template_tiers"`
	Name                 string    `json:"name"`
	Slug                 string    `json:"slug"`
	Description          *string   `json:"description"`
	FlyerURL             *string   `json:"flyer_url"`
	Status               string    `json:"status"`
	CreatedBy            *int64    `json:"created_by,omitempty"`
	CreatedByName        *string   `json:"created_by_name,omitempty"`
	OrdersCount          int64     `json:"orders_count"`
	CreatedAt            time.Time `json:"created_at"`
	UpdatedAt            time.Time `json:"updated_at"`
}

type PartnerCatalogResponse struct {
	ID                   int64     `json:"id"`
	PackageID            int64     `json:"package_id"`
	PackageName          string    `json:"package_name"`
	PackagePrice         string    `json:"package_price"`
	AllowedTemplateTiers []int16   `json:"allowed_template_tiers"`
	Name                 string    `json:"name"`
	Slug                 string    `json:"slug"`
	Description          *string   `json:"description"`
	FlyerURL             *string   `json:"flyer_url"`
	Status               string    `json:"status"`
	IsUnlocked           bool      `json:"is_unlocked"`
	SharePath            string    `json:"share_path"`
	OrdersCount          int64     `json:"orders_count"`
	CreatedAt            time.Time `json:"created_at"`
	UpdatedAt            time.Time `json:"updated_at"`
}

type PublicCatalogPartnerInfo struct {
	ID    int64   `json:"id"`
	Name  string  `json:"name"`
	Phone *string `json:"phone"`
}

type PublicCatalogTemplateItem struct {
	ID           int64                   `json:"id"`
	Name         string                  `json:"name"`
	Slug         string                  `json:"slug"`
	Description  *string                 `json:"description"`
	Style        *string                 `json:"style"`
	Color        *string                 `json:"color"`
	Tier         *int16                  `json:"tier"`
	ThumbnailURL *string                 `json:"thumbnail_url"`
	Category     templateCatalogCategory `json:"category"`
}

type ClientCatalogOrderResponse struct {
	ID                   int64     `json:"id"`
	OrderCode            string    `json:"order_code"`
	CatalogID            int64     `json:"catalog_id"`
	CatalogName          string    `json:"catalog_name"`
	CatalogSlug          string    `json:"catalog_slug"`
	PackageID            int64     `json:"package_id"`
	PackageName          string    `json:"package_name"`
	PartnerID            int64     `json:"partner_id"`
	TemplateID           *int64    `json:"template_id"`
	TemplateName         *string   `json:"template_name"`
	TemplateSlug         *string   `json:"template_slug"`
	TemplateTier         *int16    `json:"template_tier"`
	TemplateThumbnailURL *string   `json:"template_thumbnail_url"`
	ClientName           string    `json:"client_name"`
	ClientContact        string    `json:"client_contact"`
	BrideName            string    `json:"bride_name"`
	GroomName            string    `json:"groom_name"`
	EventDate            string    `json:"event_date"`
	EventLocation        string    `json:"event_location"`
	Status               string    `json:"status"`
	CreatedAt            time.Time `json:"created_at"`
	UpdatedAt            time.Time `json:"updated_at"`
}

type ClientCatalogOrderSummary struct {
	Total      int64 `json:"total"`
	New        int64 `json:"new"`
	Contacted  int64 `json:"contacted"`
	InProgress int64 `json:"in_progress"`
	Completed  int64 `json:"completed"`
	Cancelled  int64 `json:"cancelled"`
}

// MountCatalogRoutes registers Admin, Partner, and Public catalog & client order routes.
func MountCatalogRoutes(engine *gin.Engine, pool *pgxpool.Pool, jwtSecret string) {
	api := engine.Group("/api/v1")

	// Public flyer image endpoint & public client catalog/order endpoints
	api.GET("/catalogs/:id/flyer", ServeCatalogFlyer(pool))
	api.GET("/public/catalogs/:partner_id/:slug", GetPublicCatalog(pool))
	api.POST("/public/catalogs/:partner_id/:slug/orders", SubmitPublicCatalogOrder(pool))

	// Admin Catalog Management
	admin := api.Group("/admin")
	admin.Use(middleware.AuthRequired(pool, jwtSecret))
	admin.Use(middleware.RequireRole("admin"))
	{
		admin.GET("/catalogs", AdminListCatalogs(pool))
		admin.GET("/catalogs/:id", AdminGetCatalogByID(pool))
		admin.POST("/catalogs", AdminCreateCatalog(pool))
		admin.PATCH("/catalogs/:id", AdminUpdateCatalog(pool))
		admin.DELETE("/catalogs/:id", AdminDeleteCatalog(pool))
	}

	// Partner Catalog & Incoming Client Orders
	partner := api.Group("/partner")
	partner.Use(middleware.AuthRequired(pool, jwtSecret))
	partner.Use(middleware.RequireRole("partner"))
	{
		partner.GET("/catalogs", PartnerListCatalogs(pool))
		partner.GET("/catalog-orders", PartnerListCatalogOrders(pool))
		partner.GET("/catalog-orders/:id", PartnerGetCatalogOrderByID(pool))
		partner.PATCH("/catalog-orders/:id/status", PartnerUpdateCatalogOrderStatus(pool))
	}
}

func getCatalogAuthUserID(c *gin.Context) (int64, bool) {
	value, exists := c.Get(middleware.UserIDKey)
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{
			"success": false,
			"message": "Authentication required",
		})
		return 0, false
	}
	userID, ok := value.(int64)
	if !ok || userID <= 0 {
		c.JSON(http.StatusInternalServerError, gin.H{
			"success": false,
			"message": "Invalid user context",
		})
		return 0, false
	}
	return userID, true
}

func findMultipartValue(form *multipart.Form, key string) (string, bool) {
	if form == nil {
		return "", false
	}
	target := strings.ToLower(strings.TrimSpace(key))
	for k, vals := range form.Value {
		if strings.ToLower(strings.TrimSpace(k)) == target && len(vals) > 0 {
			return vals[0], true
		}
	}
	return "", false
}

func findMultipartFile(form *multipart.Form, key string) *multipart.FileHeader {
	if form == nil {
		return nil
	}
	target := strings.ToLower(strings.TrimSpace(key))
	for k, files := range form.File {
		if strings.ToLower(strings.TrimSpace(k)) == target && len(files) > 0 {
			return files[0]
		}
	}
	return nil
}

func catalogFlyerPublicURL(catalogID int64) string {
	return fmt.Sprintf("/api/v1/catalogs/%d/flyer", catalogID)
}

func generateCatalogOrderCode() string {
	b := make([]byte, 3)
	if _, err := rand.Read(b); err != nil {
		return fmt.Sprintf("CAT-%s-%06d", time.Now().UTC().Format("20060102"), time.Now().UnixNano()%1000000)
	}
	return fmt.Sprintf("CAT-%s-%s", time.Now().UTC().Format("20060102"), strings.ToUpper(hex.EncodeToString(b)))
}

func catalogSlugify(s string) string {
	s = strings.ToLower(strings.TrimSpace(s))
	var b strings.Builder
	lastDash := false
	for _, r := range s {
		if (r >= 'a' && r <= 'z') || (r >= '0' && r <= '9') {
			b.WriteRune(r)
			lastDash = false
		} else if !lastDash && b.Len() > 0 {
			b.WriteRune('-')
			lastDash = true
		}
	}
	res := strings.Trim(b.String(), "-")
	if res == "" {
		return "catalog"
	}
	return res
}

func isValidCatalogStatus(s string) bool {
	return s == "active" || s == "inactive"
}

func isValidClientOrderStatus(s string) bool {
	switch s {
	case "new", "contacted", "in_progress", "completed", "cancelled":
		return true
	default:
		return false
	}
}

func saveCatalogFlyerFile(fh *multipart.FileHeader) (string, error) {
	if fh == nil {
		return "", errors.New("flyer file is empty")
	}
	if fh.Size <= 0 {
		return "", errors.New("flyer file cannot be empty")
	}
	if fh.Size > maxCatalogFlyerBytes {
		return "", errors.New("flyer file size must not exceed 5MB")
	}

	src, err := fh.Open()
	if err != nil {
		return "", errors.New("could not read uploaded flyer")
	}
	defer src.Close()

	data, err := io.ReadAll(io.LimitReader(src, maxCatalogFlyerBytes+1))
	if err != nil {
		return "", errors.New("could not read uploaded flyer")
	}
	if int64(len(data)) > maxCatalogFlyerBytes {
		return "", errors.New("flyer file size must not exceed 5MB")
	}

	head := data
	if len(head) > 512 {
		head = head[:512]
	}
	detected := http.DetectContentType(head)
	var ext string
	switch detected {
	case "image/jpeg":
		ext = ".jpg"
	case "image/png":
		ext = ".png"
	case "image/webp":
		ext = ".webp"
	default:
		return "", errors.New("flyer must be a valid JPG, PNG, or WebP image")
	}

	dir := filepath.Join(localUploadsRootDir, catalogFlyersSubDir)
	if err := os.MkdirAll(dir, 0o755); err != nil {
		return "", fmt.Errorf("could not prepare flyer storage directory: %w", err)
	}

	filename := fmt.Sprintf("flyer-%s%s", randomAssetToken(), ext)
	relPath := filepath.ToSlash(filepath.Join(catalogFlyersSubDir, filename))
	fullPath := filepath.Join(localUploadsRootDir, filepath.FromSlash(relPath))

	if err := os.WriteFile(fullPath, data, 0o644); err != nil {
		return "", fmt.Errorf("could not save flyer file: %w", err)
	}

	return relPath, nil
}

func removeCatalogFlyerFile(relPath *string) {
	if relPath == nil || strings.TrimSpace(*relPath) == "" {
		return
	}
	cleanRel := filepath.Clean(filepath.FromSlash(strings.TrimSpace(*relPath)))
	prefix := catalogFlyersSubDir + string(os.PathSeparator)
	if !strings.HasPrefix(cleanRel, prefix) || strings.Contains(cleanRel, "..") {
		return
	}
	fullPath := filepath.Join(localUploadsRootDir, cleanRel)
	_ = os.Remove(fullPath)
}

func loadCatalogAllowedTiersMap(ctx context.Context, pool *pgxpool.Pool, packageIDs []int64) (map[int64][]int16, error) {
	result := make(map[int64][]int16, len(packageIDs))
	if len(packageIDs) == 0 {
		return result, nil
	}

	rows, err := pool.Query(
		ctx,
		`SELECT package_id, template_tier
		 FROM package_template_tiers
		 WHERE package_id = ANY($1)
		 ORDER BY package_id, template_tier`,
		packageIDs,
	)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	for rows.Next() {
		var pkgID int64
		var tier int16
		if err := rows.Scan(&pkgID, &tier); err != nil {
			return nil, err
		}
		result[pkgID] = append(result[pkgID], tier)
	}
	if err := rows.Err(); err != nil {
		return nil, err
	}
	return result, nil
}

func partnerOwnsPackage(ctx context.Context, pool *pgxpool.Pool, partnerID, packageID int64) (bool, error) {
	var owned bool
	err := pool.QueryRow(
		ctx,
		`SELECT EXISTS(
			SELECT 1
			FROM partner_packages
			WHERE user_id = $1
			  AND package_id = $2
			  AND status = 'active'
			  AND (expired_at IS NULL OR expired_at > CURRENT_TIMESTAMP)
		)`,
		partnerID,
		packageID,
	).Scan(&owned)
	return owned, err
}

func loadPartnerOwnedPackageSet(ctx context.Context, pool *pgxpool.Pool, partnerID int64) (map[int64]bool, error) {
	owned := make(map[int64]bool)
	rows, err := pool.Query(
		ctx,
		`SELECT DISTINCT package_id
		 FROM partner_packages
		 WHERE user_id = $1
		   AND status = 'active'
		   AND (expired_at IS NULL OR expired_at > CURRENT_TIMESTAMP)`,
		partnerID,
	)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	for rows.Next() {
		var pkgID int64
		if err := rows.Scan(&pkgID); err != nil {
			return nil, err
		}
		owned[pkgID] = true
	}
	return owned, rows.Err()
}

// ServeCatalogFlyer handles GET /api/v1/catalogs/:id/flyer (public).
func ServeCatalogFlyer(pool *pgxpool.Pool) gin.HandlerFunc {
	return func(c *gin.Context) {
		catalogID, err := strconv.ParseInt(strings.TrimSpace(c.Param("id")), 10, 64)
		if err != nil || catalogID <= 0 {
			c.JSON(http.StatusBadRequest, gin.H{
				"success": false,
				"message": "Invalid catalog ID",
			})
			return
		}

		var relPath *string
		err = pool.QueryRow(
			c.Request.Context(),
			`SELECT flyer_storage_path FROM package_catalogs WHERE id = $1`,
			catalogID,
		).Scan(&relPath)
		if errors.Is(err, pgx.ErrNoRows) || relPath == nil || strings.TrimSpace(*relPath) == "" {
			c.JSON(http.StatusNotFound, gin.H{
				"success": false,
				"message": "Catalog flyer not found",
			})
			return
		}
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Could not load catalog flyer",
			})
			return
		}

		cleanRel := filepath.Clean(filepath.FromSlash(strings.TrimSpace(*relPath)))
		prefix := catalogFlyersSubDir + string(os.PathSeparator)
		if !strings.HasPrefix(cleanRel, prefix) || strings.Contains(cleanRel, "..") {
			c.JSON(http.StatusNotFound, gin.H{
				"success": false,
				"message": "Catalog flyer not found",
			})
			return
		}

		fullPath := filepath.Join(localUploadsRootDir, cleanRel)
		if _, statErr := os.Stat(fullPath); statErr != nil {
			c.JSON(http.StatusNotFound, gin.H{
				"success": false,
				"message": "Catalog flyer file not found",
			})
			return
		}

		c.Header("Cache-Control", "public, max-age=3600")
		c.File(fullPath)
	}
}

func fetchAdminCatalogByID(ctx context.Context, pool *pgxpool.Pool, catalogID int64) (*CatalogResponse, error) {
	var item CatalogResponse
	err := pool.QueryRow(
		ctx,
		`SELECT pc.id, pc.package_id, p.name, p.price::text, p.status,
		        pc.name, pc.slug, pc.description, pc.flyer_url, pc.status,
		        pc.created_by, u.name,
		        (SELECT COUNT(*) FROM client_catalog_orders o WHERE o.catalog_id = pc.id) AS orders_count,
		        pc.created_at, pc.updated_at
		 FROM package_catalogs pc
		 INNER JOIN packages p ON p.id = pc.package_id
		 LEFT JOIN users u ON u.id = pc.created_by
		 WHERE pc.id = $1`,
		catalogID,
	).Scan(
		&item.ID,
		&item.PackageID,
		&item.PackageName,
		&item.PackagePrice,
		&item.PackageStatus,
		&item.Name,
		&item.Slug,
		&item.Description,
		&item.FlyerURL,
		&item.Status,
		&item.CreatedBy,
		&item.CreatedByName,
		&item.OrdersCount,
		&item.CreatedAt,
		&item.UpdatedAt,
	)
	if err != nil {
		return nil, err
	}

	tiersMap, err := loadCatalogAllowedTiersMap(ctx, pool, []int64{item.PackageID})
	if err != nil {
		return nil, err
	}
	if tiers, ok := tiersMap[item.PackageID]; ok {
		item.AllowedTemplateTiers = tiers
	} else {
		item.AllowedTemplateTiers = []int16{}
	}
	return &item, nil
}

// AdminListCatalogs handles GET /api/v1/admin/catalogs.
func AdminListCatalogs(pool *pgxpool.Pool) gin.HandlerFunc {
	return func(c *gin.Context) {
		ctx := c.Request.Context()
		rows, err := pool.Query(
			ctx,
			`SELECT pc.id, pc.package_id, p.name, p.price::text, p.status,
			        pc.name, pc.slug, pc.description, pc.flyer_url, pc.status,
			        pc.created_by, u.name,
			        (SELECT COUNT(*) FROM client_catalog_orders o WHERE o.catalog_id = pc.id) AS orders_count,
			        pc.created_at, pc.updated_at
			 FROM package_catalogs pc
			 INNER JOIN packages p ON p.id = pc.package_id
			 LEFT JOIN users u ON u.id = pc.created_by
			 ORDER BY pc.created_at DESC, pc.id DESC`,
		)
		if err != nil {
			log.Printf("AdminListCatalogs: query: %v", err)
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Could not retrieve catalogs",
			})
			return
		}
		defer rows.Close()

		catalogs := make([]CatalogResponse, 0)
		pkgIDs := make([]int64, 0)
		for rows.Next() {
			var item CatalogResponse
			if err := rows.Scan(
				&item.ID,
				&item.PackageID,
				&item.PackageName,
				&item.PackagePrice,
				&item.PackageStatus,
				&item.Name,
				&item.Slug,
				&item.Description,
				&item.FlyerURL,
				&item.Status,
				&item.CreatedBy,
				&item.CreatedByName,
				&item.OrdersCount,
				&item.CreatedAt,
				&item.UpdatedAt,
			); err != nil {
				c.JSON(http.StatusInternalServerError, gin.H{
					"success": false,
					"message": "Could not retrieve catalogs",
				})
				return
			}
			item.AllowedTemplateTiers = []int16{}
			catalogs = append(catalogs, item)
			pkgIDs = append(pkgIDs, item.PackageID)
		}
		if err := rows.Err(); err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Could not retrieve catalogs",
			})
			return
		}

		tiersMap, err := loadCatalogAllowedTiersMap(ctx, pool, pkgIDs)
		if err == nil {
			for i := range catalogs {
				if tiers, ok := tiersMap[catalogs[i].PackageID]; ok {
					catalogs[i].AllowedTemplateTiers = tiers
				}
			}
		}

		c.JSON(http.StatusOK, gin.H{
			"success": true,
			"message": "Catalogs retrieved successfully",
			"data": gin.H{
				"catalogs": catalogs,
			},
		})
	}
}

// AdminGetCatalogByID handles GET /api/v1/admin/catalogs/:id.
func AdminGetCatalogByID(pool *pgxpool.Pool) gin.HandlerFunc {
	return func(c *gin.Context) {
		catalogID, err := strconv.ParseInt(strings.TrimSpace(c.Param("id")), 10, 64)
		if err != nil || catalogID <= 0 {
			c.JSON(http.StatusBadRequest, gin.H{
				"success": false,
				"message": "Invalid catalog ID",
			})
			return
		}

		item, err := fetchAdminCatalogByID(c.Request.Context(), pool, catalogID)
		if errors.Is(err, pgx.ErrNoRows) {
			c.JSON(http.StatusNotFound, gin.H{
				"success": false,
				"message": "Catalog not found",
			})
			return
		}
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Could not retrieve catalog",
			})
			return
		}

		c.JSON(http.StatusOK, gin.H{
			"success": true,
			"message": "Catalog retrieved successfully",
			"data": gin.H{
				"catalog": item,
			},
		})
	}
}

type adminCreateCatalogJSON struct {
	Name        string  `json:"name"`
	Description *string `json:"description"`
	PackageID   int64   `json:"package_id"`
	FlyerURL    *string `json:"flyer_url"`
	Status      string  `json:"status"`
}

// AdminCreateCatalog handles POST /api/v1/admin/catalogs.
// Accepts multipart/form-data (with optional flyer image file) or application/json.
func AdminCreateCatalog(pool *pgxpool.Pool) gin.HandlerFunc {
	return func(c *gin.Context) {
		adminID, ok := getAdminUserID(c)
		if !ok {
			return
		}

		var (
			name            string
			description     *string
			packageID       int64
			flyerURLInput   *string
			flyerFileHeader *multipart.FileHeader
			status          = "active"
		)

		contentType := strings.ToLower(c.GetHeader("Content-Type"))
		if strings.HasPrefix(contentType, "multipart/form-data") {
			c.Request.Body = http.MaxBytesReader(c.Writer, c.Request.Body, maxCatalogFlyerBytes+1024*1024)
			if err := c.Request.ParseMultipartForm(maxCatalogFlyerBytes + 1024*1024); err != nil {
				c.JSON(http.StatusBadRequest, gin.H{
					"success": false,
					"message": "Invalid multipart form data or file exceeds 5MB limit",
				})
				return
			}
			if v, ok := findMultipartValue(c.Request.MultipartForm, "name"); ok {
				name = strings.TrimSpace(v)
			}
			if v, ok := findMultipartValue(c.Request.MultipartForm, "description"); ok {
				if rawDesc := strings.TrimSpace(v); rawDesc != "" {
					description = &rawDesc
				}
			}
			if v, ok := findMultipartValue(c.Request.MultipartForm, "package_id"); ok {
				if parsedPkgID, err := strconv.ParseInt(strings.TrimSpace(v), 10, 64); err == nil {
					packageID = parsedPkgID
				}
			}
			if v, ok := findMultipartValue(c.Request.MultipartForm, "flyer_url"); ok {
				if rawFlyerURL := strings.TrimSpace(v); rawFlyerURL != "" {
					flyerURLInput = &rawFlyerURL
				}
			}
			if v, ok := findMultipartValue(c.Request.MultipartForm, "status"); ok {
				if rawStatus := strings.ToLower(strings.TrimSpace(v)); rawStatus != "" {
					status = rawStatus
				}
			}
			if fh := findMultipartFile(c.Request.MultipartForm, "flyer"); fh != nil {
				flyerFileHeader = fh
			}
		} else {
			var req adminCreateCatalogJSON
			if err := c.ShouldBindJSON(&req); err != nil {
				c.JSON(http.StatusBadRequest, gin.H{
					"success": false,
					"message": "Invalid request body",
				})
				return
			}
			name = strings.TrimSpace(req.Name)
			if req.Description != nil {
				trimmed := strings.TrimSpace(*req.Description)
				if trimmed != "" {
					description = &trimmed
				}
			}
			packageID = req.PackageID
			if req.FlyerURL != nil {
				trimmed := strings.TrimSpace(*req.FlyerURL)
				if trimmed != "" {
					flyerURLInput = &trimmed
				}
			}
			if rawStatus := strings.ToLower(strings.TrimSpace(req.Status)); rawStatus != "" {
				status = rawStatus
			}
		}

		fieldErrors := make(map[string]string)
		if name == "" {
			fieldErrors["name"] = "name is required"
		} else if utf8.RuneCountInString(name) > 255 {
			fieldErrors["name"] = "name must not exceed 255 characters"
		}
		if packageID <= 0 {
			fieldErrors["package_id"] = "package_id must be a positive integer"
		}
		if !isValidCatalogStatus(status) {
			fieldErrors["status"] = "status must be active or inactive"
		}
		if len(fieldErrors) > 0 {
			c.JSON(http.StatusBadRequest, gin.H{
				"success": false,
				"message": "Validation failed",
				"errors":  fieldErrors,
			})
			return
		}

		ctx := c.Request.Context()

		var pkgExists bool
		if err := pool.QueryRow(ctx, `SELECT EXISTS(SELECT 1 FROM packages WHERE id = $1)`, packageID).Scan(&pkgExists); err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Could not verify package",
			})
			return
		}
		if !pkgExists {
			c.JSON(http.StatusBadRequest, gin.H{
				"success": false,
				"message": "Validation failed",
				"errors": gin.H{
					"package_id": "package does not exist",
				},
			})
			return
		}

		var savedFlyerRelPath *string
		if flyerFileHeader != nil {
			relPath, err := saveCatalogFlyerFile(flyerFileHeader)
			if err != nil {
				c.JSON(http.StatusBadRequest, gin.H{
					"success": false,
					"message": err.Error(),
					"errors": gin.H{
						"flyer": err.Error(),
					},
				})
				return
			}
			savedFlyerRelPath = &relPath
		}

		baseSlug := catalogSlugify(name)
		var createdID int64
		var insertErr error
		for attempt := 0; attempt < 5; attempt++ {
			candidateSlug := baseSlug
			if attempt > 0 {
				candidateSlug = fmt.Sprintf("%s-%s", baseSlug, randomTemplateHexSuffix(4))
			}

			insertErr = pool.QueryRow(
				ctx,
				`INSERT INTO package_catalogs (
					package_id, name, slug, description, flyer_url, flyer_storage_path, status, created_by
				) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
				RETURNING id`,
				packageID,
				name,
				candidateSlug,
				description,
				flyerURLInput,
				savedFlyerRelPath,
				status,
				adminID,
			).Scan(&createdID)

			if insertErr == nil {
				break
			}

			var pgErr *pgconn.PgError
			if errors.As(insertErr, &pgErr) && pgErr.Code == "23505" {
				if strings.Contains(pgErr.ConstraintName, "slug") {
					continue
				}
				removeCatalogFlyerFile(savedFlyerRelPath)
				c.JSON(http.StatusConflict, gin.H{
					"success": false,
					"message": "Package ini sudah memiliki katalog. Setiap package hanya boleh memiliki 1 katalog.",
					"errors": gin.H{
						"package_id": "catalog_already_exists_for_package",
					},
				})
				return
			}
			break
		}

		if insertErr != nil {
			removeCatalogFlyerFile(savedFlyerRelPath)
			log.Printf("AdminCreateCatalog: insert: %v", insertErr)
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Could not create catalog",
			})
			return
		}

		if savedFlyerRelPath != nil {
			publicURL := catalogFlyerPublicURL(createdID)
			if _, err := pool.Exec(
				ctx,
				`UPDATE package_catalogs SET flyer_url = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2`,
				publicURL,
				createdID,
			); err != nil {
				log.Printf("AdminCreateCatalog: update flyer_url for catalog %d: %v", createdID, err)
			}
		}

		item, err := fetchAdminCatalogByID(ctx, pool, createdID)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Catalog created but could not be loaded",
			})
			return
		}

		c.JSON(http.StatusCreated, gin.H{
			"success": true,
			"message": "Catalog created successfully",
			"data": gin.H{
				"catalog": item,
			},
		})
	}
}

type adminUpdateCatalogJSON struct {
	Name        *string `json:"name"`
	Description *string `json:"description"`
	PackageID   *int64  `json:"package_id"`
	FlyerURL    *string `json:"flyer_url"`
	Status      *string `json:"status"`
}

// AdminUpdateCatalog handles PATCH /api/v1/admin/catalogs/:id.
// Accepts multipart/form-data (with optional new flyer image file) or application/json.
func AdminUpdateCatalog(pool *pgxpool.Pool) gin.HandlerFunc {
	return func(c *gin.Context) {
		catalogID, err := strconv.ParseInt(strings.TrimSpace(c.Param("id")), 10, 64)
		if err != nil || catalogID <= 0 {
			c.JSON(http.StatusBadRequest, gin.H{
				"success": false,
				"message": "Invalid catalog ID",
			})
			return
		}

		ctx := c.Request.Context()
		var oldFlyerPath *string
		err = pool.QueryRow(
			ctx,
			`SELECT flyer_storage_path FROM package_catalogs WHERE id = $1`,
			catalogID,
		).Scan(&oldFlyerPath)
		if errors.Is(err, pgx.ErrNoRows) {
			c.JSON(http.StatusNotFound, gin.H{
				"success": false,
				"message": "Catalog not found",
			})
			return
		}
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Could not retrieve catalog",
			})
			return
		}

		var (
			hasName        bool
			nameVal        string
			hasDesc        bool
			descVal        *string
			hasPackageID   bool
			packageIDVal   int64
			hasStatus      bool
			statusVal      string
			hasFlyerURL    bool
			flyerURLVal    *string
			flyerFile      *multipart.FileHeader
		)

		contentType := strings.ToLower(c.GetHeader("Content-Type"))
		if strings.HasPrefix(contentType, "multipart/form-data") {
			c.Request.Body = http.MaxBytesReader(c.Writer, c.Request.Body, maxCatalogFlyerBytes+1024*1024)
			if err := c.Request.ParseMultipartForm(maxCatalogFlyerBytes + 1024*1024); err != nil {
				c.JSON(http.StatusBadRequest, gin.H{
					"success": false,
					"message": "Invalid multipart form data or file exceeds 5MB limit",
				})
				return
			}
			if v, ok := findMultipartValue(c.Request.MultipartForm, "name"); ok {
				hasName = true
				nameVal = strings.TrimSpace(v)
			}
			if v, ok := findMultipartValue(c.Request.MultipartForm, "description"); ok {
				hasDesc = true
				trimmed := strings.TrimSpace(v)
				if trimmed != "" {
					descVal = &trimmed
				}
			}
			if v, ok := findMultipartValue(c.Request.MultipartForm, "package_id"); ok {
				hasPackageID = true
				if parsed, parseErr := strconv.ParseInt(strings.TrimSpace(v), 10, 64); parseErr == nil {
					packageIDVal = parsed
				}
			}
			if v, ok := findMultipartValue(c.Request.MultipartForm, "status"); ok {
				hasStatus = true
				statusVal = strings.ToLower(strings.TrimSpace(v))
			}
			if v, ok := findMultipartValue(c.Request.MultipartForm, "flyer_url"); ok {
				hasFlyerURL = true
				trimmed := strings.TrimSpace(v)
				if trimmed != "" {
					flyerURLVal = &trimmed
				}
			}
			if fh := findMultipartFile(c.Request.MultipartForm, "flyer"); fh != nil {
				flyerFile = fh
			}
		} else {
			var req adminUpdateCatalogJSON
			if err := c.ShouldBindJSON(&req); err != nil {
				c.JSON(http.StatusBadRequest, gin.H{
					"success": false,
					"message": "Invalid request body",
				})
				return
			}
			if req.Name != nil {
				hasName = true
				nameVal = strings.TrimSpace(*req.Name)
			}
			if req.Description != nil {
				hasDesc = true
				trimmed := strings.TrimSpace(*req.Description)
				if trimmed != "" {
					descVal = &trimmed
				}
			}
			if req.PackageID != nil {
				hasPackageID = true
				packageIDVal = *req.PackageID
			}
			if req.Status != nil {
				hasStatus = true
				statusVal = strings.ToLower(strings.TrimSpace(*req.Status))
			}
			if req.FlyerURL != nil {
				hasFlyerURL = true
				trimmed := strings.TrimSpace(*req.FlyerURL)
				if trimmed != "" {
					flyerURLVal = &trimmed
				}
			}
		}

		if !hasName && !hasDesc && !hasPackageID && !hasStatus && !hasFlyerURL && flyerFile == nil {
			c.JSON(http.StatusBadRequest, gin.H{
				"success": false,
				"message": "At least one field must be provided for update",
			})
			return
		}

		fieldErrors := make(map[string]string)
		if hasName {
			if nameVal == "" {
				fieldErrors["name"] = "name cannot be empty"
			} else if utf8.RuneCountInString(nameVal) > 255 {
				fieldErrors["name"] = "name must not exceed 255 characters"
			}
		}
		if hasPackageID && packageIDVal <= 0 {
			fieldErrors["package_id"] = "package_id must be a positive integer"
		}
		if hasStatus && !isValidCatalogStatus(statusVal) {
			fieldErrors["status"] = "status must be active or inactive"
		}
		if len(fieldErrors) > 0 {
			c.JSON(http.StatusBadRequest, gin.H{
				"success": false,
				"message": "Validation failed",
				"errors":  fieldErrors,
			})
			return
		}

		if hasPackageID {
			var pkgExists bool
			if err := pool.QueryRow(ctx, `SELECT EXISTS(SELECT 1 FROM packages WHERE id = $1)`, packageIDVal).Scan(&pkgExists); err != nil {
				c.JSON(http.StatusInternalServerError, gin.H{
					"success": false,
					"message": "Could not verify package",
				})
				return
			}
			if !pkgExists {
				c.JSON(http.StatusBadRequest, gin.H{
					"success": false,
					"message": "Validation failed",
					"errors": gin.H{
						"package_id": "package does not exist",
					},
				})
				return
			}
		}

		var newFlyerPath *string
		if flyerFile != nil {
			relPath, err := saveCatalogFlyerFile(flyerFile)
			if err != nil {
				c.JSON(http.StatusBadRequest, gin.H{
					"success": false,
					"message": err.Error(),
					"errors": gin.H{
						"flyer": err.Error(),
					},
				})
				return
			}
			newFlyerPath = &relPath
		}

		setClauses := make([]string, 0, 8)
		args := make([]any, 0, 8)
		addSet := func(col string, val any) {
			args = append(args, val)
			setClauses = append(setClauses, fmt.Sprintf("%s = $%d", col, len(args)))
		}

		if hasName {
			addSet("name", nameVal)
		}
		if hasDesc {
			addSet("description", descVal)
		}
		if hasPackageID {
			addSet("package_id", packageIDVal)
		}
		if hasStatus {
			addSet("status", statusVal)
		}
		if newFlyerPath != nil {
			addSet("flyer_storage_path", *newFlyerPath)
			addSet("flyer_url", catalogFlyerPublicURL(catalogID))
		} else if hasFlyerURL {
			addSet("flyer_url", flyerURLVal)
			addSet("flyer_storage_path", nil)
		}
		setClauses = append(setClauses, "updated_at = CURRENT_TIMESTAMP")
		args = append(args, catalogID)

		updateSQL := fmt.Sprintf(
			`UPDATE package_catalogs SET %s WHERE id = $%d`,
			strings.Join(setClauses, ", "),
			len(args),
		)
		if _, err := pool.Exec(ctx, updateSQL, args...); err != nil {
			removeCatalogFlyerFile(newFlyerPath)
			var pgErr *pgconn.PgError
			if errors.As(err, &pgErr) && pgErr.Code == "23505" {
				c.JSON(http.StatusConflict, gin.H{
					"success": false,
					"message": "Package ini sudah memiliki katalog lain.",
					"errors": gin.H{
						"package_id": "catalog_already_exists_for_package",
					},
				})
				return
			}
			log.Printf("AdminUpdateCatalog: update %d: %v", catalogID, err)
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Could not update catalog",
			})
			return
		}

		if newFlyerPath != nil || hasFlyerURL {
			removeCatalogFlyerFile(oldFlyerPath)
		}

		item, err := fetchAdminCatalogByID(ctx, pool, catalogID)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Catalog updated but could not be loaded",
			})
			return
		}

		c.JSON(http.StatusOK, gin.H{
			"success": true,
			"message": "Catalog updated successfully",
			"data": gin.H{
				"catalog": item,
			},
		})
	}
}

// AdminDeleteCatalog handles DELETE /api/v1/admin/catalogs/:id.
func AdminDeleteCatalog(pool *pgxpool.Pool) gin.HandlerFunc {
	return func(c *gin.Context) {
		catalogID, err := strconv.ParseInt(strings.TrimSpace(c.Param("id")), 10, 64)
		if err != nil || catalogID <= 0 {
			c.JSON(http.StatusBadRequest, gin.H{
				"success": false,
				"message": "Invalid catalog ID",
			})
			return
		}

		ctx := c.Request.Context()
		var oldFlyerPath *string
		err = pool.QueryRow(
			ctx,
			`DELETE FROM package_catalogs WHERE id = $1 RETURNING flyer_storage_path`,
			catalogID,
		).Scan(&oldFlyerPath)
		if errors.Is(err, pgx.ErrNoRows) {
			c.JSON(http.StatusNotFound, gin.H{
				"success": false,
				"message": "Catalog not found",
			})
			return
		}
		if err != nil {
			var pgErr *pgconn.PgError
			if errors.As(err, &pgErr) && pgErr.Code == "23503" {
				c.JSON(http.StatusConflict, gin.H{
					"success": false,
					"message": "Katalog sudah memiliki pesanan klien dan tidak dapat dihapus. Nonaktifkan katalog sebagai gantinya.",
				})
				return
			}
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Could not delete catalog",
			})
			return
		}

		removeCatalogFlyerFile(oldFlyerPath)

		c.JSON(http.StatusOK, gin.H{
			"success": true,
			"message": "Catalog deleted successfully",
		})
	}
}

// PartnerListCatalogs handles GET /api/v1/partner/catalogs.
// Returns active catalogs with is_unlocked and share_path based on packages owned by the Partner.
func PartnerListCatalogs(pool *pgxpool.Pool) gin.HandlerFunc {
	return func(c *gin.Context) {
		partnerID, ok := getCatalogAuthUserID(c)
		if !ok {
			return
		}

		ctx := c.Request.Context()
		ownedPackages, err := loadPartnerOwnedPackageSet(ctx, pool, partnerID)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Could not check partner packages",
			})
			return
		}

		ownedOnly := strings.EqualFold(strings.TrimSpace(c.Query("owned_only")), "true")

		rows, err := pool.Query(
			ctx,
			`SELECT pc.id, pc.package_id, p.name, p.price::text,
			        pc.name, pc.slug, pc.description, pc.flyer_url, pc.status,
			        (SELECT COUNT(*) FROM client_catalog_orders o WHERE o.catalog_id = pc.id AND o.partner_id = $1) AS orders_count,
			        pc.created_at, pc.updated_at
			 FROM package_catalogs pc
			 INNER JOIN packages p ON p.id = pc.package_id
			 WHERE pc.status = 'active'
			 ORDER BY pc.created_at DESC, pc.id DESC`,
			partnerID,
		)
		if err != nil {
			log.Printf("PartnerListCatalogs: query: %v", err)
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Could not retrieve catalogs",
			})
			return
		}
		defer rows.Close()

		catalogs := make([]PartnerCatalogResponse, 0)
		pkgIDs := make([]int64, 0)
		for rows.Next() {
			var item PartnerCatalogResponse
			if err := rows.Scan(
				&item.ID,
				&item.PackageID,
				&item.PackageName,
				&item.PackagePrice,
				&item.Name,
				&item.Slug,
				&item.Description,
				&item.FlyerURL,
				&item.Status,
				&item.OrdersCount,
				&item.CreatedAt,
				&item.UpdatedAt,
			); err != nil {
				c.JSON(http.StatusInternalServerError, gin.H{
					"success": false,
					"message": "Could not retrieve catalogs",
				})
				return
			}
			item.AllowedTemplateTiers = []int16{}
			item.IsUnlocked = ownedPackages[item.PackageID]
			if item.IsUnlocked {
				item.SharePath = fmt.Sprintf("/katalog/%d/%s", partnerID, item.Slug)
			}
			if ownedOnly && !item.IsUnlocked {
				continue
			}
			catalogs = append(catalogs, item)
			pkgIDs = append(pkgIDs, item.PackageID)
		}
		if err := rows.Err(); err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Could not retrieve catalogs",
			})
			return
		}

		tiersMap, err := loadCatalogAllowedTiersMap(ctx, pool, pkgIDs)
		if err == nil {
			for i := range catalogs {
				if tiers, ok := tiersMap[catalogs[i].PackageID]; ok {
					catalogs[i].AllowedTemplateTiers = tiers
				}
			}
		}

		c.JSON(http.StatusOK, gin.H{
			"success": true,
			"message": "Partner catalogs retrieved successfully",
			"data": gin.H{
				"catalogs": catalogs,
			},
		})
	}
}

// PartnerListCatalogOrders handles GET /api/v1/partner/catalog-orders.
func PartnerListCatalogOrders(pool *pgxpool.Pool) gin.HandlerFunc {
	return func(c *gin.Context) {
		partnerID, ok := getCatalogAuthUserID(c)
		if !ok {
			return
		}

		page := int64(1)
		if raw := strings.TrimSpace(c.Query("page")); raw != "" {
			parsed, err := strconv.ParseInt(raw, 10, 64)
			if err != nil || parsed < 1 {
				c.JSON(http.StatusBadRequest, gin.H{
					"success": false,
					"message": "page must be an integer >= 1",
				})
				return
			}
			page = parsed
		}

		limit := int64(20)
		if raw := strings.TrimSpace(c.Query("limit")); raw != "" {
			parsed, err := strconv.ParseInt(raw, 10, 64)
			if err != nil || parsed < 1 {
				c.JSON(http.StatusBadRequest, gin.H{
					"success": false,
					"message": "limit must be an integer >= 1",
				})
				return
			}
			limit = parsed
			if limit > 100 {
				limit = 100
			}
		}
		offset := (page - 1) * limit

		where := []string{"o.partner_id = $1"}
		args := []any{partnerID}

		if statusParam := strings.ToLower(strings.TrimSpace(c.Query("status"))); statusParam != "" && statusParam != "all" {
			if !isValidClientOrderStatus(statusParam) {
				c.JSON(http.StatusBadRequest, gin.H{
					"success": false,
					"message": "status must be one of: new, contacted, in_progress, completed, cancelled",
				})
				return
			}
			args = append(args, statusParam)
			where = append(where, fmt.Sprintf("o.status = $%d", len(args)))
		}

		if catalogIDParam := strings.TrimSpace(c.Query("catalog_id")); catalogIDParam != "" {
			parsedID, err := strconv.ParseInt(catalogIDParam, 10, 64)
			if err != nil || parsedID <= 0 {
				c.JSON(http.StatusBadRequest, gin.H{
					"success": false,
					"message": "catalog_id must be a positive integer",
				})
				return
			}
			args = append(args, parsedID)
			where = append(where, fmt.Sprintf("o.catalog_id = $%d", len(args)))
		}

		if q := strings.TrimSpace(c.Query("q")); q != "" {
			escaped := strings.NewReplacer(`\`, `\\`, "%", `\%`, "_", `\_`).Replace(q)
			args = append(args, "%"+escaped+"%")
			idx := len(args)
			where = append(where, fmt.Sprintf(
				"(o.order_code ILIKE $%d OR o.client_name ILIKE $%d OR o.client_contact ILIKE $%d OR o.bride_name ILIKE $%d OR o.groom_name ILIKE $%d)",
				idx, idx, idx, idx, idx,
			))
		}

		ctx := c.Request.Context()

		var summary ClientCatalogOrderSummary
		if err := pool.QueryRow(
			ctx,
			`SELECT
				COUNT(*) AS total,
				COUNT(*) FILTER (WHERE status = 'new') AS new_count,
				COUNT(*) FILTER (WHERE status = 'contacted') AS contacted_count,
				COUNT(*) FILTER (WHERE status = 'in_progress') AS in_progress_count,
				COUNT(*) FILTER (WHERE status = 'completed') AS completed_count,
				COUNT(*) FILTER (WHERE status = 'cancelled') AS cancelled_count
			 FROM client_catalog_orders
			 WHERE partner_id = $1`,
			partnerID,
		).Scan(
			&summary.Total,
			&summary.New,
			&summary.Contacted,
			&summary.InProgress,
			&summary.Completed,
			&summary.Cancelled,
		); err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Could not load catalog orders summary",
			})
			return
		}

		fromWhere := `FROM client_catalog_orders o
			INNER JOIN package_catalogs pc ON pc.id = o.catalog_id
			INNER JOIN packages p ON p.id = pc.package_id
			LEFT JOIN templates t ON t.id = o.template_id
			WHERE ` + strings.Join(where, " AND ")

		var total int64
		if err := pool.QueryRow(ctx, "SELECT COUNT(*) "+fromWhere, args...).Scan(&total); err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Could not count catalog orders",
			})
			return
		}

		listArgs := make([]any, len(args), len(args)+2)
		copy(listArgs, args)
		listArgs = append(listArgs, limit, offset)

		rows, err := pool.Query(
			ctx,
			`SELECT o.id, o.order_code, o.catalog_id, pc.name, pc.slug,
			        p.id, p.name, o.partner_id,
			        o.template_id, t.name, t.slug, t.tier, t.thumbnail_url,
			        o.client_name, o.client_contact, o.bride_name, o.groom_name,
			        TO_CHAR(o.event_date, 'YYYY-MM-DD'), o.event_location,
			        o.status, o.created_at, o.updated_at
			 `+fromWhere+`
			 ORDER BY o.created_at DESC, o.id DESC
			 LIMIT $`+strconv.Itoa(len(args)+1)+` OFFSET $`+strconv.Itoa(len(args)+2),
			listArgs...,
		)
		if err != nil {
			log.Printf("PartnerListCatalogOrders: query: %v", err)
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Could not retrieve catalog orders",
			})
			return
		}
		defer rows.Close()

		orders := make([]ClientCatalogOrderResponse, 0)
		for rows.Next() {
			var item ClientCatalogOrderResponse
			if err := rows.Scan(
				&item.ID,
				&item.OrderCode,
				&item.CatalogID,
				&item.CatalogName,
				&item.CatalogSlug,
				&item.PackageID,
				&item.PackageName,
				&item.PartnerID,
				&item.TemplateID,
				&item.TemplateName,
				&item.TemplateSlug,
				&item.TemplateTier,
				&item.TemplateThumbnailURL,
				&item.ClientName,
				&item.ClientContact,
				&item.BrideName,
				&item.GroomName,
				&item.EventDate,
				&item.EventLocation,
				&item.Status,
				&item.CreatedAt,
				&item.UpdatedAt,
			); err != nil {
				c.JSON(http.StatusInternalServerError, gin.H{
					"success": false,
					"message": "Could not retrieve catalog orders",
				})
				return
			}
			orders = append(orders, item)
		}
		if err := rows.Err(); err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Could not retrieve catalog orders",
			})
			return
		}

		totalPages := total / limit
		if total%limit > 0 {
			totalPages++
		}

		c.JSON(http.StatusOK, gin.H{
			"success": true,
			"message": "Catalog orders retrieved successfully",
			"data": gin.H{
				"orders":  orders,
				"summary": summary,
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

// PartnerGetCatalogOrderByID handles GET /api/v1/partner/catalog-orders/:id.
func PartnerGetCatalogOrderByID(pool *pgxpool.Pool) gin.HandlerFunc {
	return func(c *gin.Context) {
		partnerID, ok := getCatalogAuthUserID(c)
		if !ok {
			return
		}

		orderID, err := strconv.ParseInt(strings.TrimSpace(c.Param("id")), 10, 64)
		if err != nil || orderID <= 0 {
			c.JSON(http.StatusBadRequest, gin.H{
				"success": false,
				"message": "Invalid order ID",
			})
			return
		}

		var item ClientCatalogOrderResponse
		err = pool.QueryRow(
			c.Request.Context(),
			`SELECT o.id, o.order_code, o.catalog_id, pc.name, pc.slug,
			        p.id, p.name, o.partner_id,
			        o.template_id, t.name, t.slug, t.tier, t.thumbnail_url,
			        o.client_name, o.client_contact, o.bride_name, o.groom_name,
			        TO_CHAR(o.event_date, 'YYYY-MM-DD'), o.event_location,
			        o.status, o.created_at, o.updated_at
			 FROM client_catalog_orders o
			 INNER JOIN package_catalogs pc ON pc.id = o.catalog_id
			 INNER JOIN packages p ON p.id = pc.package_id
			 LEFT JOIN templates t ON t.id = o.template_id
			 WHERE o.id = $1 AND o.partner_id = $2`,
			orderID,
			partnerID,
		).Scan(
			&item.ID,
			&item.OrderCode,
			&item.CatalogID,
			&item.CatalogName,
			&item.CatalogSlug,
			&item.PackageID,
			&item.PackageName,
			&item.PartnerID,
			&item.TemplateID,
			&item.TemplateName,
			&item.TemplateSlug,
			&item.TemplateTier,
			&item.TemplateThumbnailURL,
			&item.ClientName,
			&item.ClientContact,
			&item.BrideName,
			&item.GroomName,
			&item.EventDate,
			&item.EventLocation,
			&item.Status,
			&item.CreatedAt,
			&item.UpdatedAt,
		)
		if errors.Is(err, pgx.ErrNoRows) {
			c.JSON(http.StatusNotFound, gin.H{
				"success": false,
				"message": "Catalog order not found",
			})
			return
		}
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Could not retrieve catalog order",
			})
			return
		}

		c.JSON(http.StatusOK, gin.H{
			"success": true,
			"message": "Catalog order retrieved successfully",
			"data": gin.H{
				"order": item,
			},
		})
	}
}

type partnerUpdateCatalogOrderStatusRequest struct {
	Status string `json:"status" binding:"required"`
}

// PartnerUpdateCatalogOrderStatus handles PATCH /api/v1/partner/catalog-orders/:id/status.
func PartnerUpdateCatalogOrderStatus(pool *pgxpool.Pool) gin.HandlerFunc {
	return func(c *gin.Context) {
		partnerID, ok := getCatalogAuthUserID(c)
		if !ok {
			return
		}

		orderID, err := strconv.ParseInt(strings.TrimSpace(c.Param("id")), 10, 64)
		if err != nil || orderID <= 0 {
			c.JSON(http.StatusBadRequest, gin.H{
				"success": false,
				"message": "Invalid order ID",
			})
			return
		}

		var req partnerUpdateCatalogOrderStatusRequest
		if err := c.ShouldBindJSON(&req); err != nil {
			c.JSON(http.StatusBadRequest, gin.H{
				"success": false,
				"message": "Status is required",
			})
			return
		}

		nextStatus := strings.ToLower(strings.TrimSpace(req.Status))
		if !isValidClientOrderStatus(nextStatus) {
			c.JSON(http.StatusBadRequest, gin.H{
				"success": false,
				"message": "status must be one of: new, contacted, in_progress, completed, cancelled",
			})
			return
		}

		var updatedID int64
		err = pool.QueryRow(
			c.Request.Context(),
			`UPDATE client_catalog_orders
			 SET status = $1, updated_at = CURRENT_TIMESTAMP
			 WHERE id = $2 AND partner_id = $3
			 RETURNING id`,
			nextStatus,
			orderID,
			partnerID,
		).Scan(&updatedID)
		if errors.Is(err, pgx.ErrNoRows) {
			c.JSON(http.StatusNotFound, gin.H{
				"success": false,
				"message": "Catalog order not found",
			})
			return
		}
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Could not update catalog order status",
			})
			return
		}

		c.JSON(http.StatusOK, gin.H{
			"success": true,
			"message": "Catalog order status updated successfully",
			"data": gin.H{
				"id":     updatedID,
				"status": nextStatus,
			},
		})
	}
}

func resolvePublicCatalogContext(
	ctx context.Context,
	pool *pgxpool.Pool,
	partnerID int64,
	catalogSlug string,
) (*CatalogResponse, *PublicCatalogPartnerInfo, error) {
	var partner PublicCatalogPartnerInfo
	var partnerRole, partnerStatus string
	err := pool.QueryRow(
		ctx,
		`SELECT id, name, phone, role, status FROM users WHERE id = $1`,
		partnerID,
	).Scan(&partner.ID, &partner.Name, &partner.Phone, &partnerRole, &partnerStatus)
	if err != nil {
		return nil, nil, pgx.ErrNoRows
	}
	if partnerRole != "partner" || partnerStatus != "active" {
		return nil, nil, pgx.ErrNoRows
	}

	var catalog CatalogResponse
	err = pool.QueryRow(
		ctx,
		`SELECT pc.id, pc.package_id, p.name, p.price::text, p.status,
		        pc.name, pc.slug, pc.description, pc.flyer_url, pc.status,
		        pc.created_at, pc.updated_at
		 FROM package_catalogs pc
		 INNER JOIN packages p ON p.id = pc.package_id
		 WHERE pc.slug = $1 AND pc.status = 'active'`,
		catalogSlug,
	).Scan(
		&catalog.ID,
		&catalog.PackageID,
		&catalog.PackageName,
		&catalog.PackagePrice,
		&catalog.PackageStatus,
		&catalog.Name,
		&catalog.Slug,
		&catalog.Description,
		&catalog.FlyerURL,
		&catalog.Status,
		&catalog.CreatedAt,
		&catalog.UpdatedAt,
	)
	if err != nil {
		return nil, nil, err
	}

	owned, err := partnerOwnsPackage(ctx, pool, partnerID, catalog.PackageID)
	if err != nil {
		return nil, nil, err
	}
	if !owned {
		return nil, nil, errors.New("partner_package_not_owned")
	}

	tiersMap, err := loadCatalogAllowedTiersMap(ctx, pool, []int64{catalog.PackageID})
	if err != nil {
		return nil, nil, err
	}
	if tiers, ok := tiersMap[catalog.PackageID]; ok {
		catalog.AllowedTemplateTiers = tiers
	} else {
		catalog.AllowedTemplateTiers = []int16{}
	}

	return &catalog, &partner, nil
}

// GetPublicCatalog handles GET /api/v1/public/catalogs/:partner_id/:slug (no auth).
func GetPublicCatalog(pool *pgxpool.Pool) gin.HandlerFunc {
	return func(c *gin.Context) {
		partnerID, err := strconv.ParseInt(strings.TrimSpace(c.Param("partner_id")), 10, 64)
		if err != nil || partnerID <= 0 {
			c.JSON(http.StatusBadRequest, gin.H{
				"success": false,
				"message": "Invalid partner ID",
			})
			return
		}

		catalogSlug := strings.ToLower(strings.TrimSpace(c.Param("slug")))
		if catalogSlug == "" {
			c.JSON(http.StatusBadRequest, gin.H{
				"success": false,
				"message": "Invalid catalog slug",
			})
			return
		}

		ctx := c.Request.Context()
		catalog, partner, err := resolvePublicCatalogContext(ctx, pool, partnerID, catalogSlug)
		if err != nil {
			if errors.Is(err, pgx.ErrNoRows) || err.Error() == "partner_package_not_owned" {
				c.JSON(http.StatusNotFound, gin.H{
					"success": false,
					"message": "Catalog link is unavailable or not active for this partner",
				})
				return
			}
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Could not load catalog",
			})
			return
		}

		var rows pgx.Rows
		if len(catalog.AllowedTemplateTiers) > 0 {
			rows, err = pool.Query(
				ctx,
				`SELECT t.id, t.name, t.slug, t.description, t.style, t.color, t.tier, t.thumbnail_url,
				        tc.id, tc.name, tc.slug
				 FROM templates t
				 INNER JOIN template_categories tc ON tc.id = t.category_id
				 WHERE t.status = 'publish' AND t.tier = ANY($1)
				 ORDER BY t.tier ASC, t.created_at DESC, t.id DESC`,
				catalog.AllowedTemplateTiers,
			)
		} else {
			rows, err = pool.Query(
				ctx,
				`SELECT t.id, t.name, t.slug, t.description, t.style, t.color, t.tier, t.thumbnail_url,
				        tc.id, tc.name, tc.slug
				 FROM templates t
				 INNER JOIN template_categories tc ON tc.id = t.category_id
				 WHERE t.status = 'publish'
				 ORDER BY t.tier ASC NULLS LAST, t.created_at DESC, t.id DESC`,
			)
		}
		if err != nil {
			log.Printf("GetPublicCatalog: query templates: %v", err)
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Could not load catalog templates",
			})
			return
		}
		defer rows.Close()

		templates := make([]PublicCatalogTemplateItem, 0)
		for rows.Next() {
			var tpl PublicCatalogTemplateItem
			if err := rows.Scan(
				&tpl.ID,
				&tpl.Name,
				&tpl.Slug,
				&tpl.Description,
				&tpl.Style,
				&tpl.Color,
				&tpl.Tier,
				&tpl.ThumbnailURL,
				&tpl.Category.ID,
				&tpl.Category.Name,
				&tpl.Category.Slug,
			); err != nil {
				c.JSON(http.StatusInternalServerError, gin.H{
					"success": false,
					"message": "Could not load catalog templates",
				})
				return
			}
			templates = append(templates, tpl)
		}
		if err := rows.Err(); err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Could not load catalog templates",
			})
			return
		}

		c.JSON(http.StatusOK, gin.H{
			"success": true,
			"message": "Public catalog retrieved successfully",
			"data": gin.H{
				"catalog":    catalog,
				"partner":    partner,
				"templates":  templates,
				"order_note": defaultCatalogOrderWANote,
			},
		})
	}
}

type submitPublicCatalogOrderRequest struct {
	TemplateID    int64  `json:"template_id"`
	ClientName    string `json:"client_name"`
	ClientContact string `json:"client_contact"`
	BrideName     string `json:"bride_name"`
	GroomName     string `json:"groom_name"`
	EventDate     string `json:"event_date"`
	EventLocation string `json:"event_location"`
}

// SubmitPublicCatalogOrder handles POST /api/v1/public/catalogs/:partner_id/:slug/orders (no auth).
func SubmitPublicCatalogOrder(pool *pgxpool.Pool) gin.HandlerFunc {
	return func(c *gin.Context) {
		partnerID, err := strconv.ParseInt(strings.TrimSpace(c.Param("partner_id")), 10, 64)
		if err != nil || partnerID <= 0 {
			c.JSON(http.StatusBadRequest, gin.H{
				"success": false,
				"message": "Invalid partner ID",
			})
			return
		}

		catalogSlug := strings.ToLower(strings.TrimSpace(c.Param("slug")))
		if catalogSlug == "" {
			c.JSON(http.StatusBadRequest, gin.H{
				"success": false,
				"message": "Invalid catalog slug",
			})
			return
		}

		var req submitPublicCatalogOrderRequest
		if err := c.ShouldBindJSON(&req); err != nil {
			c.JSON(http.StatusBadRequest, gin.H{
				"success": false,
				"message": "Invalid request body",
			})
			return
		}

		req.ClientName = strings.TrimSpace(req.ClientName)
		req.ClientContact = strings.TrimSpace(req.ClientContact)
		req.BrideName = strings.TrimSpace(req.BrideName)
		req.GroomName = strings.TrimSpace(req.GroomName)
		req.EventDate = strings.TrimSpace(req.EventDate)
		req.EventLocation = strings.TrimSpace(req.EventLocation)

		fieldErrors := make(map[string]string)
		if req.TemplateID <= 0 {
			fieldErrors["template_id"] = "template_id is required"
		}
		if req.ClientName == "" || utf8.RuneCountInString(req.ClientName) > 255 {
			fieldErrors["client_name"] = "client_name is required (max 255 characters)"
		}
		if req.ClientContact == "" || utf8.RuneCountInString(req.ClientContact) > 100 {
			fieldErrors["client_contact"] = "client_contact is required (max 100 characters)"
		}
		if req.BrideName == "" || utf8.RuneCountInString(req.BrideName) > 255 {
			fieldErrors["bride_name"] = "bride_name is required (max 255 characters)"
		}
		if req.GroomName == "" || utf8.RuneCountInString(req.GroomName) > 255 {
			fieldErrors["groom_name"] = "groom_name is required (max 255 characters)"
		}
		if req.EventLocation == "" {
			fieldErrors["event_location"] = "event_location is required"
		}
		parsedDate, dateErr := time.Parse("2006-01-02", req.EventDate)
		if dateErr != nil {
			fieldErrors["event_date"] = "event_date must be in YYYY-MM-DD format"
		}
		if len(fieldErrors) > 0 {
			c.JSON(http.StatusBadRequest, gin.H{
				"success": false,
				"message": "Validation failed",
				"errors":  fieldErrors,
			})
			return
		}

		ctx := c.Request.Context()
		catalog, _, err := resolvePublicCatalogContext(ctx, pool, partnerID, catalogSlug)
		if err != nil {
			if errors.Is(err, pgx.ErrNoRows) || err.Error() == "partner_package_not_owned" {
				c.JSON(http.StatusNotFound, gin.H{
					"success": false,
					"message": "Catalog link is unavailable or not active for this partner",
				})
				return
			}
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Could not load catalog",
			})
			return
		}

		// Verify chosen template exists, is published, and matches allowed tiers of the catalog's package
		var tplStatus string
		var tplTier *int16
		var tplName, tplSlug string
		var tplThumb *string
		err = pool.QueryRow(
			ctx,
			`SELECT name, slug, status, tier, thumbnail_url FROM templates WHERE id = $1`,
			req.TemplateID,
		).Scan(&tplName, &tplSlug, &tplStatus, &tplTier, &tplThumb)
		if errors.Is(err, pgx.ErrNoRows) || tplStatus != TemplateStatusPublish {
			c.JSON(http.StatusBadRequest, gin.H{
				"success": false,
				"message": "Validation failed",
				"errors": gin.H{
					"template_id": "selected template is not available",
				},
			})
			return
		}
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Could not verify selected template",
			})
			return
		}

		if len(catalog.AllowedTemplateTiers) > 0 {
			allowed := false
			if tplTier != nil {
				for _, t := range catalog.AllowedTemplateTiers {
					if t == *tplTier {
						allowed = true
						break
					}
				}
			}
			if !allowed {
				c.JSON(http.StatusBadRequest, gin.H{
					"success": false,
					"message": "Validation failed",
					"errors": gin.H{
						"template_id": "selected template is not included in this catalog package tier",
					},
				})
				return
			}
		}

		var created ClientCatalogOrderResponse
		var insertErr error
		for attempt := 0; attempt < 5; attempt++ {
			orderCode := generateCatalogOrderCode()
			insertErr = pool.QueryRow(
				ctx,
				`INSERT INTO client_catalog_orders (
					order_code, catalog_id, partner_id, template_id,
					client_name, client_contact, bride_name, groom_name,
					event_date, event_location, status
				) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, 'new')
				RETURNING id, order_code, catalog_id, partner_id, template_id,
				          client_name, client_contact, bride_name, groom_name,
				          TO_CHAR(event_date, 'YYYY-MM-DD'), event_location,
				          status, created_at, updated_at`,
				orderCode,
				catalog.ID,
				partnerID,
				req.TemplateID,
				req.ClientName,
				req.ClientContact,
				req.BrideName,
				req.GroomName,
				parsedDate.Format("2006-01-02"),
				req.EventLocation,
			).Scan(
				&created.ID,
				&created.OrderCode,
				&created.CatalogID,
				&created.PartnerID,
				&created.TemplateID,
				&created.ClientName,
				&created.ClientContact,
				&created.BrideName,
				&created.GroomName,
				&created.EventDate,
				&created.EventLocation,
				&created.Status,
				&created.CreatedAt,
				&created.UpdatedAt,
			)
			if insertErr == nil {
				break
			}
			var pgErr *pgconn.PgError
			if errors.As(insertErr, &pgErr) && pgErr.Code == "23505" {
				continue
			}
			break
		}

		if insertErr != nil {
			log.Printf("SubmitPublicCatalogOrder: insert: %v", insertErr)
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Could not submit catalog order",
			})
			return
		}

		created.CatalogName = catalog.Name
		created.CatalogSlug = catalog.Slug
		created.PackageID = catalog.PackageID
		created.PackageName = catalog.PackageName
		created.TemplateName = &tplName
		created.TemplateSlug = &tplSlug
		created.TemplateTier = tplTier
		created.TemplateThumbnailURL = tplThumb

		c.JSON(http.StatusCreated, gin.H{
			"success": true,
			"message": "Pesanan berhasil dikirim! Tim kami akan segera menghubungi Anda melalui WhatsApp.",
			"data": gin.H{
				"order":      created,
				"order_note": defaultCatalogOrderWANote,
			},
		})
	}
}
