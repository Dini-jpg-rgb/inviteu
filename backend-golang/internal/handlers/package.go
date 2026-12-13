package handlers

import (
	"errors"
	"math"
	"net/http"
	"strconv"
	"strings"
	"time"

	"backend-golang/internal/middleware"

	"github.com/gin-gonic/gin"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

type packageWidget struct {
	WidgetKey string `json:"widget_key"`
	IsEnabled bool   `json:"is_enabled"`
}

type packageLimit struct {
	ResourceKey string `json:"resource_key"`
	LimitValue  int    `json:"limit_value"`
}

type packageResponse struct {
	ID                   int64           `json:"id"`
	Name                 string          `json:"name"`
	Description          *string         `json:"description"`
	Price                string          `json:"price"`
	InvitationQuota      int             `json:"invitation_quota"`
	DurationMonths       *int            `json:"duration_months"`
	Status               string          `json:"status"`
	AllowedTemplateTiers []int16         `json:"allowed_template_tiers"`
	Widgets              []packageWidget `json:"widgets"`
	Limits               []packageLimit  `json:"limits"`
}

// loadPackageDetails mengambil widgets dan limits untuk sebuah paket.
func loadPackageDetails(
	c *gin.Context,
	pool *pgxpool.Pool,
	p *packageResponse,
) error {
	p.Widgets = make([]packageWidget, 0)
	p.Limits = make([]packageLimit, 0)
	p.AllowedTemplateTiers = make([]int16, 0)

	tierCaps := detectTierSchemaCapabilities(c.Request.Context(), pool)
	if tierCaps.hasPackageTiersTable {
		tierRows, err := pool.Query(
			c.Request.Context(),
			`SELECT template_tier
			 FROM package_template_tiers
			 WHERE package_id = $1
			 ORDER BY template_tier`,
			p.ID,
		)
		if err != nil {
			return err
		}

		for tierRows.Next() {
			var tier int16
			if err := tierRows.Scan(&tier); err != nil {
				tierRows.Close()
				return err
			}
			p.AllowedTemplateTiers = append(p.AllowedTemplateTiers, tier)
		}

		if err := tierRows.Err(); err != nil {
			tierRows.Close()
			return err
		}
		tierRows.Close()
	}

	widgetRows, err := pool.Query(
		c.Request.Context(),
		`SELECT widget_key, is_enabled
		 FROM package_widgets
		 WHERE package_id = $1
		 ORDER BY id`,
		p.ID,
	)
	if err != nil {
		return err
	}

	for widgetRows.Next() {
		var w packageWidget

		if err := widgetRows.Scan(&w.WidgetKey, &w.IsEnabled); err != nil {
			widgetRows.Close()
			return err
		}

		p.Widgets = append(p.Widgets, w)
	}

	err = widgetRows.Err()
	widgetRows.Close()
	if err != nil {
		return err
	}

	limitRows, err := pool.Query(
		c.Request.Context(),
		`SELECT resource_key, limit_value
		 FROM package_limits
		 WHERE package_id = $1
		 ORDER BY id`,
		p.ID,
	)
	if err != nil {
		return err
	}

	for limitRows.Next() {
		var l packageLimit

		if err := limitRows.Scan(&l.ResourceKey, &l.LimitValue); err != nil {
			limitRows.Close()
			return err
		}

		p.Limits = append(p.Limits, l)
	}

	err = limitRows.Err()
	limitRows.Close()
	if err != nil {
		return err
	}

	return nil
}

// validateAllowedTemplateTiers memastikan paket memiliki tier valid dan tidak duplikat.
func validateAllowedTemplateTiers(tiers []int16) error {
	if len(tiers) == 0 {
		return errors.New("At least one allowed template tier must be provided")
	}

	seen := make(map[int16]bool, len(tiers))
	for _, tier := range tiers {
		if tier < 1 || tier > 3 {
			return errors.New("Allowed template tiers must contain only 1, 2, or 3")
		}
		if seen[tier] {
			return errors.New("Allowed template tiers must not contain duplicates")
		}
		seen[tier] = true
	}
	return nil
}

// GetPackages mengambil semua paket yang berstatus active (atau semua status jika include_inactive=true).
func GetPackages(pool *pgxpool.Pool) gin.HandlerFunc {
	return func(c *gin.Context) {
		includeInactiveParam := strings.TrimSpace(c.Query("include_inactive"))
		includeInactive := strings.EqualFold(includeInactiveParam, "true") || includeInactiveParam == "1"

		var (
			rows pgx.Rows
			err  error
		)
		if includeInactive {
			rows, err = pool.Query(
				c.Request.Context(),
				`SELECT id, name, description, price::text,
				        invitation_quota, duration_months, status
				 FROM packages
				 ORDER BY price ASC, id ASC`,
			)
		} else {
			rows, err = pool.Query(
				c.Request.Context(),
				`SELECT id, name, description, price::text,
				        invitation_quota, duration_months, status
				 FROM packages
				 WHERE status = $1
				 ORDER BY price ASC, id ASC`,
				"active",
			)
		}
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Could not retrieve packages",
			})
			return
		}
		defer rows.Close()

		packages := make([]packageResponse, 0)

		for rows.Next() {
			var p packageResponse

			if err := rows.Scan(
				&p.ID,
				&p.Name,
				&p.Description,
				&p.Price,
				&p.InvitationQuota,
				&p.DurationMonths,
				&p.Status,
			); err != nil {
				c.JSON(http.StatusInternalServerError, gin.H{
					"success": false,
					"message": "Could not read package data",
				})
				return
			}

			p.Widgets = make([]packageWidget, 0)
			p.Limits = make([]packageLimit, 0)

			packages = append(packages, p)
		}

		if err := rows.Err(); err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Could not read package data",
			})
			return
		}

		// Tutup rows sebelum menjalankan query lain.
		rows.Close()

		for i := range packages {
			if err := loadPackageDetails(
				c,
				pool,
				&packages[i],
			); err != nil {
				c.JSON(http.StatusInternalServerError, gin.H{
					"success": false,
					"message": "Could not retrieve package details",
				})
				return
			}
		}

		c.JSON(http.StatusOK, gin.H{
			"success": true,
			"message": "Packages retrieved successfully",
			"data": gin.H{
				"packages": packages,
			},
		})
	}
}

// GetPackageByID mengambil detail satu paket yang berstatus active.
func GetPackageByID(pool *pgxpool.Pool) gin.HandlerFunc {
	return func(c *gin.Context) {
		packageID, err := strconv.ParseInt(c.Param("id"), 10, 64)
		if err != nil || packageID <= 0 {
			c.JSON(http.StatusBadRequest, gin.H{
				"success": false,
				"message": "Invalid package ID",
			})
			return
		}

		var p packageResponse

		err = pool.QueryRow(
			c.Request.Context(),
			`SELECT id, name, description, price::text,
			        invitation_quota, duration_months, status
			 FROM packages
			 WHERE id = $1 AND status = $2`,
			packageID,
			"active",
		).Scan(
			&p.ID,
			&p.Name,
			&p.Description,
			&p.Price,
			&p.InvitationQuota,
			&p.DurationMonths,
			&p.Status,
		)

		if err != nil {
			if errors.Is(err, pgx.ErrNoRows) {
				c.JSON(http.StatusNotFound, gin.H{
					"success": false,
					"message": "Package not found",
				})
				return
			}

			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Could not retrieve package",
			})
			return
		}

		if err := loadPackageDetails(c, pool, &p); err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Could not retrieve package details",
			})
			return
		}

		c.JSON(http.StatusOK, gin.H{
			"success": true,
			"message": "Package retrieved successfully",
			"data": gin.H{
				"package": p,
			},
		})
	}
}

// CreatePackage membuat paket baru beserta mapping tier yang diizinkan.
func CreatePackage(pool *pgxpool.Pool) gin.HandlerFunc {
	return func(c *gin.Context) {
		var input struct {
			Name                 string  `json:"name"`
			Description          *string `json:"description"`
			Price                string  `json:"price"`
			InvitationQuota      int     `json:"invitation_quota"`
			DurationMonths       int     `json:"duration_months"`
			AllowedTemplateTiers []int16 `json:"allowed_template_tiers"`
			Status               string  `json:"status"`
		}

		if err := c.ShouldBindJSON(&input); err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"success": false, "message": "Invalid request body"})
			return
		}

		input.Name = strings.TrimSpace(input.Name)
		input.Price = strings.TrimSpace(input.Price)

		if input.Name == "" || len(input.Name) > 255 {
			c.JSON(http.StatusBadRequest, gin.H{"success": false, "message": "Name must contain 1–255 bytes"})
			return
		}

		price, err := strconv.ParseFloat(input.Price, 64)
		if err != nil || math.IsNaN(price) || math.IsInf(price, 0) || price < 0 {
			c.JSON(http.StatusBadRequest, gin.H{"success": false, "message": "Price must be a valid non-negative number"})
			return
		}

		if input.InvitationQuota < 0 {
			c.JSON(http.StatusBadRequest, gin.H{"success": false, "message": "Invitation quota must not be negative"})
			return
		}

		if input.DurationMonths <= 0 {
			c.JSON(http.StatusBadRequest, gin.H{"success": false, "message": "Duration months must be a positive integer"})
			return
		}

		if err := validateAllowedTemplateTiers(input.AllowedTemplateTiers); err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"success": false, "message": err.Error()})
			return
		}

		if input.Status == "" {
			input.Status = "active"
		}
		if input.Status != "active" && input.Status != "inactive" {
			c.JSON(http.StatusBadRequest, gin.H{"success": false, "message": "Status must be active or inactive"})
			return
		}

		ctx := c.Request.Context()
		tx, err := pool.Begin(ctx)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"success": false, "message": "Could not start package creation"})
			return
		}
		defer tx.Rollback(ctx)

		var p packageResponse
		err = tx.QueryRow(
			ctx,
			`INSERT INTO packages
				(name, description, price, invitation_quota, duration_months, status)
			 VALUES ($1, $2, $3, $4, $5, $6)
			 RETURNING id, name, description, price::text, invitation_quota, duration_months, status`,
			input.Name, input.Description, input.Price,
			input.InvitationQuota, input.DurationMonths, input.Status,
		).Scan(&p.ID, &p.Name, &p.Description, &p.Price, &p.InvitationQuota, &p.DurationMonths, &p.Status)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"success": false, "message": "Could not create package"})
			return
		}

		for _, tier := range input.AllowedTemplateTiers {
			_, err = tx.Exec(
				ctx,
				`INSERT INTO package_template_tiers (package_id, template_tier)
				 VALUES ($1, $2)`,
				p.ID, tier,
			)
			if err != nil {
				c.JSON(http.StatusInternalServerError, gin.H{"success": false, "message": "Could not save package template tiers"})
				return
			}
		}

		if err := tx.Commit(ctx); err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"success": false, "message": "Could not complete package creation"})
			return
		}

		if err := loadPackageDetails(c, pool, &p); err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"success": false, "message": "Package created, but details could not be retrieved"})
			return
		}

		c.JSON(http.StatusCreated, gin.H{
			"success": true,
			"message": "Package created successfully",
			"data":    gin.H{"package": p, "status": input.Status},
		})
	}
}

// UpdatePackage memperbarui field paket dan, bila dikirim, mapping tier paket.
func UpdatePackage(pool *pgxpool.Pool) gin.HandlerFunc {
	return func(c *gin.Context) {
		packageID, err := strconv.ParseInt(c.Param("id"), 10, 64)
		if err != nil || packageID <= 0 {
			c.JSON(http.StatusBadRequest, gin.H{"success": false, "message": "Invalid package ID"})
			return
		}

		var input struct {
			Name                 *string  `json:"name"`
			Description          *string  `json:"description"`
			Price                *string  `json:"price"`
			InvitationQuota      *int     `json:"invitation_quota"`
			DurationMonths       *int     `json:"duration_months"`
			AllowedTemplateTiers *[]int16 `json:"allowed_template_tiers"`
		}

		if err := c.ShouldBindJSON(&input); err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"success": false, "message": "Invalid request body"})
			return
		}

		if input.Name == nil && input.Description == nil && input.Price == nil &&
			input.InvitationQuota == nil && input.DurationMonths == nil &&
			input.AllowedTemplateTiers == nil {
			c.JSON(http.StatusBadRequest, gin.H{"success": false, "message": "At least one field must be provided"})
			return
		}

		if input.Name != nil {
			*input.Name = strings.TrimSpace(*input.Name)
			if *input.Name == "" || len(*input.Name) > 255 {
				c.JSON(http.StatusBadRequest, gin.H{"success": false, "message": "Name must contain 1–255 bytes"})
				return
			}
		}
		if input.Price != nil {
			*input.Price = strings.TrimSpace(*input.Price)
			price, err := strconv.ParseFloat(*input.Price, 64)
			if err != nil || math.IsNaN(price) || math.IsInf(price, 0) || price < 0 {
				c.JSON(http.StatusBadRequest, gin.H{"success": false, "message": "Price must be a valid non-negative number"})
				return
			}
		}
		if input.InvitationQuota != nil && *input.InvitationQuota < 0 {
			c.JSON(http.StatusBadRequest, gin.H{"success": false, "message": "Invitation quota must not be negative"})
			return
		}
		if input.DurationMonths != nil && *input.DurationMonths <= 0 {
			c.JSON(http.StatusBadRequest, gin.H{"success": false, "message": "Duration months must be a positive integer"})
			return
		}
		if input.AllowedTemplateTiers != nil {
			if err := validateAllowedTemplateTiers(*input.AllowedTemplateTiers); err != nil {
				c.JSON(http.StatusBadRequest, gin.H{"success": false, "message": err.Error()})
				return
			}
		}

		ctx := c.Request.Context()
		tx, err := pool.Begin(ctx)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"success": false, "message": "Could not start package update"})
			return
		}
		defer tx.Rollback(ctx)

		var p packageResponse
		err = tx.QueryRow(
			ctx,
			`UPDATE packages
			 SET name = COALESCE($1::varchar, name),
			     description = CASE WHEN $2::boolean THEN $3::text ELSE description END,
			     price = COALESCE($4::numeric, price),
			     invitation_quota = COALESCE($5::integer, invitation_quota),
			     duration_months = COALESCE($6::integer, duration_months),
			     updated_at = CURRENT_TIMESTAMP
			 WHERE id = $7
			 RETURNING id, name, description, price::text, invitation_quota, duration_months, status`,
			input.Name, input.Description != nil, input.Description,
			input.Price, input.InvitationQuota, input.DurationMonths, packageID,
		).Scan(&p.ID, &p.Name, &p.Description, &p.Price, &p.InvitationQuota, &p.DurationMonths, &p.Status)

		if err != nil {
			if errors.Is(err, pgx.ErrNoRows) {
				c.JSON(http.StatusNotFound, gin.H{"success": false, "message": "Package not found"})
				return
			}
			c.JSON(http.StatusInternalServerError, gin.H{"success": false, "message": "Could not update package"})
			return
		}

		if input.AllowedTemplateTiers != nil {
			_, err = tx.Exec(ctx, `DELETE FROM package_template_tiers WHERE package_id = $1`, packageID)
			if err != nil {
				c.JSON(http.StatusInternalServerError, gin.H{"success": false, "message": "Could not replace package template tiers"})
				return
			}

			for _, tier := range *input.AllowedTemplateTiers {
				_, err = tx.Exec(
					ctx,
					`INSERT INTO package_template_tiers (package_id, template_tier) VALUES ($1, $2)`,
					packageID, tier,
				)
				if err != nil {
					c.JSON(http.StatusInternalServerError, gin.H{"success": false, "message": "Could not save package template tiers"})
					return
				}
			}
		}

		if err := tx.Commit(ctx); err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"success": false, "message": "Could not complete package update"})
			return
		}

		if err := loadPackageDetails(c, pool, &p); err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"success": false, "message": "Package updated, but details could not be retrieved"})
			return
		}

		c.JSON(http.StatusOK, gin.H{
			"success": true,
			"message": "Package updated successfully",
			"data":    gin.H{"package": p},
		})
	}
}

// UpdatePackageStatus mengubah status paket menjadi active atau inactive.
func UpdatePackageStatus(pool *pgxpool.Pool) gin.HandlerFunc {
	return func(c *gin.Context) {
		packageID, err := strconv.ParseInt(c.Param("id"), 10, 64)
		if err != nil || packageID <= 0 {
			c.JSON(http.StatusBadRequest, gin.H{
				"success": false,
				"message": "Invalid package ID",
			})
			return
		}

		var input struct {
			Status string `json:"status"`
		}

		if err := c.ShouldBindJSON(&input); err != nil {
			c.JSON(http.StatusBadRequest, gin.H{
				"success": false,
				"message": "Invalid request body",
			})
			return
		}

		input.Status = strings.TrimSpace(input.Status)

		if input.Status != "active" && input.Status != "inactive" {
			c.JSON(http.StatusBadRequest, gin.H{
				"success": false,
				"message": "Status must be active or inactive",
			})
			return
		}

		var result struct {
			ID     int64  `json:"id"`
			Name   string `json:"name"`
			Status string `json:"status"`
		}

		err = pool.QueryRow(
			c.Request.Context(),
			`UPDATE packages
			 SET status = $1,
			     updated_at = CURRENT_TIMESTAMP
			 WHERE id = $2
			 RETURNING id, name, status`,
			input.Status,
			packageID,
		).Scan(
			&result.ID,
			&result.Name,
			&result.Status,
		)

		if err != nil {
			if errors.Is(err, pgx.ErrNoRows) {
				c.JSON(http.StatusNotFound, gin.H{
					"success": false,
					"message": "Package not found",
				})
				return
			}

			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Could not update package status",
			})
			return
		}

		c.JSON(http.StatusOK, gin.H{
			"success": true,
			"message": "Package status updated successfully",
			"data": gin.H{
				"package": result,
			},
		})
	}
}

type PartnerOwnedPackageItem struct {
	ID                   int64      `json:"id"`
	PackageID            int64      `json:"package_id"`
	PackageName          string     `json:"package_name"`
	InvitationQuota      int        `json:"invitation_quota"`
	InvitationUsed       int        `json:"invitation_used"`
	RemainingQuota       int        `json:"remaining_quota"`
	StartedAt            *time.Time `json:"started_at"`
	ExpiredAt            *time.Time `json:"expired_at"`
	Status               string     `json:"status"`
	AllowedTemplateTiers []int16    `json:"allowed_template_tiers"`
}

// GetMyPackages returns the authenticated partner's active packages and remaining quota.
func GetMyPackages(pool *pgxpool.Pool) gin.HandlerFunc {
	return func(c *gin.Context) {
		userIDVal, ok := c.Get(middleware.UserIDKey)
		if !ok {
			c.JSON(http.StatusUnauthorized, gin.H{
				"success": false,
				"message": "Authentication required",
			})
			return
		}
		userID, ok := userIDVal.(int64)
		if !ok || userID <= 0 {
			c.JSON(http.StatusUnauthorized, gin.H{
				"success": false,
				"message": "Invalid authenticated user",
			})
			return
		}

		ctx := c.Request.Context()
		tierCaps := detectTierSchemaCapabilities(ctx, pool)

		var query string
		if tierCaps.hasPartnerPackageTiers {
			query = `
				SELECT pp.id, pp.package_id, COALESCE(p.name, ''), pp.invitation_quota, pp.invitation_used,
				       GREATEST(pp.invitation_quota - pp.invitation_used, 0),
				       pp.started_at, pp.expired_at, pp.status,
				       COALESCE(pp.allowed_template_tiers, ARRAY[]::SMALLINT[])
				FROM partner_packages pp
				LEFT JOIN packages p ON p.id = pp.package_id
				WHERE pp.user_id = $1
				  AND pp.status = 'active'
				  AND (pp.started_at IS NULL OR pp.started_at <= CURRENT_TIMESTAMP)
				  AND (pp.expired_at IS NULL OR pp.expired_at > CURRENT_TIMESTAMP)
				ORDER BY pp.expired_at ASC NULLS LAST, pp.id DESC
			`
		} else if tierCaps.hasPackageTiersTable {
			query = `
				SELECT pp.id, pp.package_id, COALESCE(p.name, ''), pp.invitation_quota, pp.invitation_used,
				       GREATEST(pp.invitation_quota - pp.invitation_used, 0),
				       pp.started_at, pp.expired_at, pp.status,
				       COALESCE((
				           SELECT ARRAY_AGG(ptt.template_tier ORDER BY ptt.template_tier)
				           FROM package_template_tiers ptt
				           WHERE ptt.package_id = pp.package_id
				       ), ARRAY[]::SMALLINT[])
				FROM partner_packages pp
				LEFT JOIN packages p ON p.id = pp.package_id
				WHERE pp.user_id = $1
				  AND pp.status = 'active'
				  AND (pp.started_at IS NULL OR pp.started_at <= CURRENT_TIMESTAMP)
				  AND (pp.expired_at IS NULL OR pp.expired_at > CURRENT_TIMESTAMP)
				ORDER BY pp.expired_at ASC NULLS LAST, pp.id DESC
			`
		} else {
			query = `
				SELECT pp.id, pp.package_id, COALESCE(p.name, ''), pp.invitation_quota, pp.invitation_used,
				       GREATEST(pp.invitation_quota - pp.invitation_used, 0),
				       pp.started_at, pp.expired_at, pp.status,
				       ARRAY[]::SMALLINT[]
				FROM partner_packages pp
				LEFT JOIN packages p ON p.id = pp.package_id
				WHERE pp.user_id = $1
				  AND pp.status = 'active'
				  AND (pp.started_at IS NULL OR pp.started_at <= CURRENT_TIMESTAMP)
				  AND (pp.expired_at IS NULL OR pp.expired_at > CURRENT_TIMESTAMP)
				ORDER BY pp.expired_at ASC NULLS LAST, pp.id DESC
			`
		}

		rows, err := pool.Query(ctx, query, userID)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Could not retrieve active partner packages",
			})
			return
		}
		defer rows.Close()

		items := make([]PartnerOwnedPackageItem, 0)
		totalQuota := 0
		totalUsed := 0
		remainingQuota := 0
		tierSet := make(map[int16]bool)
		var activePackageName *string
		var highestRank int16

		for rows.Next() {
			var item PartnerOwnedPackageItem
			if err := rows.Scan(
				&item.ID,
				&item.PackageID,
				&item.PackageName,
				&item.InvitationQuota,
				&item.InvitationUsed,
				&item.RemainingQuota,
				&item.StartedAt,
				&item.ExpiredAt,
				&item.Status,
				&item.AllowedTemplateTiers,
			); err != nil {
				c.JSON(http.StatusInternalServerError, gin.H{
					"success": false,
					"message": "Could not read partner package data",
				})
				return
			}

			// Fallback inference from package name/quota when tier schema isn't migrated yet
			if len(item.AllowedTemplateTiers) == 0 {
				lowerName := strings.ToLower(item.PackageName)
				switch {
				case strings.Contains(lowerName, "pro") || strings.Contains(lowerName, "premium"):
					item.AllowedTemplateTiers = []int16{1, 2, 3}
				case strings.Contains(lowerName, "medium"):
					item.AllowedTemplateTiers = []int16{1, 2}
				case strings.Contains(lowerName, "basic"):
					item.AllowedTemplateTiers = []int16{1}
				default:
					item.AllowedTemplateTiers = []int16{1, 2, 3}
				}
			}

			totalQuota += item.InvitationQuota
			totalUsed += item.InvitationUsed
			remainingQuota += item.RemainingQuota
			for _, t := range item.AllowedTemplateTiers {
				tierSet[t] = true
				if t >= highestRank {
					highestRank = t
					nameCopy := item.PackageName
					activePackageName = &nameCopy
				}
			}
			if activePackageName == nil && item.PackageName != "" {
				nameCopy := item.PackageName
				activePackageName = &nameCopy
			}

			items = append(items, item)
		}

		if err := rows.Err(); err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Could not read partner package data",
			})
			return
		}

		allowedTiers := make([]int16, 0, len(tierSet))
		for _, candidate := range []int16{1, 2, 3} {
			if tierSet[candidate] {
				allowedTiers = append(allowedTiers, candidate)
			}
		}

		c.JSON(http.StatusOK, gin.H{
			"success": true,
			"message": "Partner packages retrieved successfully",
			"data": gin.H{
				"packages":            items,
				"total_quota":         totalQuota,
				"total_used":          totalUsed,
				"remaining_quota":     remainingQuota,
				"allowed_tiers":       allowedTiers,
				"active_package_name": activePackageName,
			},
		})
	}
}
