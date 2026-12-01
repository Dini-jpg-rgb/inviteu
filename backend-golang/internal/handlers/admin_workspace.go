package handlers

import (
	"bytes"
	"encoding/csv"
	"errors"
	"fmt"
	"log"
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

type AdminDashboardPeriod struct {
	StartDate         string `json:"start_date"`
	EndDate           string `json:"end_date"`
	GroupBy           string `json:"group_by"`
	ItemType          string `json:"item_type"`
	PreviousStartDate string `json:"previous_start_date"`
	PreviousEndDate   string `json:"previous_end_date"`
}

type AdminDashboardPreviousPeriod struct {
	SuccessfulTransactions    int64    `json:"successful_transactions"`
	TotalRevenue              float64  `json:"total_revenue"`
	TransactionsChangePercent *float64 `json:"transactions_change_percent"`
	RevenueChangePercent      *float64 `json:"revenue_change_percent"`
}

type AdminRevenueTrendBucket struct {
	PeriodStart       string  `json:"period_start"`
	Label             string  `json:"label"`
	TransactionsCount int64   `json:"transactions_count"`
	TotalRevenue      float64 `json:"total_revenue"`
	PackageRevenue    float64 `json:"package_revenue"`
	AddonRevenue      float64 `json:"addon_revenue"`
}

type AdminTierBreakdownItem struct {
	Tier              int16   `json:"tier"`
	Label             string  `json:"label"`
	TransactionsCount int64   `json:"transactions_count"`
	TotalRevenue      float64 `json:"total_revenue"`
}

type AdminDashboardFinancial struct {
	SuccessfulTransactions int64                        `json:"successful_transactions"`
	TotalRevenue           float64                      `json:"total_revenue"`
	PackageRevenue         float64                      `json:"package_revenue"`
	AddonRevenue           float64                      `json:"addon_revenue"`
	AverageOrderValue      float64                      `json:"average_order_value"`
	PreviousPeriod         AdminDashboardPreviousPeriod `json:"previous_period"`
	BestPeriod             *AdminRevenueTrendBucket     `json:"best_period"`
	Trend                  []AdminRevenueTrendBucket    `json:"trend"`
	TierBreakdown          []AdminTierBreakdownItem     `json:"tier_breakdown"`
}

type AdminDashboardOperational struct {
	PendingTemplateApprovals int64 `json:"pending_template_approvals"`
	TotalTemplates           int64 `json:"total_templates"`
	PublishedTemplates       int64 `json:"published_templates"`
	TotalPartners            int64 `json:"total_partners"`
	ActivePartners           int64 `json:"active_partners"`
	InactivePartners         int64 `json:"inactive_partners"`
	TotalInvitations         int64 `json:"total_invitations"`
	PublishedInvitations     int64 `json:"published_invitations"`
	ExpiredInvitations       int64 `json:"expired_invitations"`
	DraftInvitations         int64 `json:"draft_invitations"`
	VideoGreetingAdoptions   int64 `json:"video_greeting_adoptions"`
	PendingOrders            int64 `json:"pending_orders"`
}

type AdminTransactionPartner struct {
	ID    int64  `json:"id"`
	Name  string `json:"name"`
	Email string `json:"email"`
}

type AdminTransactionPayment struct {
	PaymentNumber   string     `json:"payment_number"`
	PaymentMethod   string     `json:"payment_method"`
	PaymentProvider *string    `json:"payment_provider"`
	Status          string     `json:"status"`
	PaidAt          *time.Time `json:"paid_at"`
}

type AdminTransactionLineItem struct {
	ID              int64   `json:"id"`
	ItemType        string  `json:"item_type"`
	ItemReferenceID *int64  `json:"item_reference_id"`
	ItemName        string  `json:"item_name"`
	Quantity        int     `json:"quantity"`
	UnitPrice       float64 `json:"unit_price"`
	Subtotal        float64 `json:"subtotal"`
	InvitationID    *int64  `json:"invitation_id,omitempty"`
}

type AdminTransactionItem struct {
	ID            int64                      `json:"id"`
	OrderNumber   string                     `json:"order_number"`
	InvoiceNumber *string                    `json:"invoice_number"`
	Status        string                     `json:"status"`
	Subtotal      float64                    `json:"subtotal"`
	Discount      float64                    `json:"discount"`
	Total         float64                    `json:"total"`
	Partner       AdminTransactionPartner    `json:"partner"`
	Payment       *AdminTransactionPayment   `json:"payment"`
	Items         []AdminTransactionLineItem `json:"items"`
	CreatedAt     time.Time                  `json:"created_at"`
	UpdatedAt     time.Time                  `json:"updated_at"`
}

type AdminTransactionsSummary struct {
	TotalMatching        int64   `json:"total_matching"`
	PaidCount            int64   `json:"paid_count"`
	PendingCount         int64   `json:"pending_count"`
	FailedOrExpiredCount int64   `json:"failed_or_expired_count"`
	TotalPaidAmount      float64 `json:"total_paid_amount"`
}

// MountAdminWorkspaceRoutes registers Admin Dashboard, Transaction Monitoring,
// and Transaction CSV Export routes on the provided Gin engine.
func MountAdminWorkspaceRoutes(
	engine *gin.Engine,
	pool *pgxpool.Pool,
	jwtSecret string,
) {
	admin := engine.Group("/api/v1/admin")
	admin.Use(middleware.AuthRequired(pool, jwtSecret))
	admin.Use(middleware.RequireRole("admin"))
	{
		admin.GET("/dashboard/summary", GetAdminDashboardSummary(pool))
		admin.GET("/reports/sales-revenue", GetAdminDashboardSummary(pool))
		admin.GET("/transactions", GetAdminTransactions(pool))
		admin.GET("/transactions/export", ExportAdminTransactionsCSV(pool))
		admin.GET("/transactions/:id", GetAdminTransactionByID(pool))
	}
}

func parseDateRangeParams(rawStart, rawEnd string) (startUTC time.Time, endExclusiveUTC time.Time, startStr string, endStr string, fieldErrs map[string]string) {
	fieldErrs = make(map[string]string)
	nowUTC := time.Now().UTC()
	today := time.Date(nowUTC.Year(), nowUTC.Month(), nowUTC.Day(), 0, 0, 0, 0, time.UTC)

	var startDay time.Time
	var endDay time.Time

	if strings.TrimSpace(rawEnd) == "" {
		endDay = today
	} else {
		parsed, err := time.Parse("2006-01-02", strings.TrimSpace(rawEnd))
		if err != nil {
			fieldErrs["end_date"] = "end_date must be in YYYY-MM-DD format"
		} else {
			endDay = parsed.UTC()
		}
	}

	if strings.TrimSpace(rawStart) == "" {
		if !endDay.IsZero() {
			startDay = endDay.AddDate(0, 0, -29)
		} else {
			startDay = today.AddDate(0, 0, -29)
		}
	} else {
		parsed, err := time.Parse("2006-01-02", strings.TrimSpace(rawStart))
		if err != nil {
			fieldErrs["start_date"] = "start_date must be in YYYY-MM-DD format"
		} else {
			startDay = parsed.UTC()
		}
	}

	if len(fieldErrs) == 0 && startDay.After(endDay) {
		fieldErrs["start_date"] = "start_date cannot be after end_date"
	}

	if len(fieldErrs) > 0 {
		return time.Time{}, time.Time{}, "", "", fieldErrs
	}

	return startDay, endDay.AddDate(0, 0, 1), startDay.Format("2006-01-02"), endDay.Format("2006-01-02"), nil
}

func calcChangePercent(current, previous float64) *float64 {
	if previous == 0 {
		if current == 0 {
			zero := 0.0
			return &zero
		}
		return nil
	}
	pct := math.Round(((current-previous)/previous)*10000) / 100
	return &pct
}

// GetAdminDashboardSummary handles GET /api/v1/admin/dashboard/summary
// (and alias GET /api/v1/admin/reports/sales-revenue).
func GetAdminDashboardSummary(pool *pgxpool.Pool) gin.HandlerFunc {
	return func(c *gin.Context) {
		if pool == nil {
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Database is not configured",
			})
			return
		}

		startUTC, endExclusiveUTC, startStr, endStr, fieldErrs := parseDateRangeParams(
			c.Query("start_date"),
			c.Query("end_date"),
		)
		if fieldErrs == nil {
			fieldErrs = make(map[string]string)
		}

		groupBy := strings.ToLower(strings.TrimSpace(c.Query("group_by")))
		if groupBy == "" {
			groupBy = "day"
		}
		if groupBy != "day" && groupBy != "week" && groupBy != "month" {
			fieldErrs["group_by"] = "group_by must be one of 'day', 'week', or 'month'"
		}

		itemType := strings.ToLower(strings.TrimSpace(c.Query("item_type")))
		if itemType == "" {
			itemType = strings.ToLower(strings.TrimSpace(c.Query("type")))
		}
		if itemType == "" {
			itemType = "all"
		}
		if itemType != "all" && itemType != "package" && itemType != "addon" {
			fieldErrs["item_type"] = "item_type must be one of 'all', 'package', or 'addon'"
		}

		if len(fieldErrs) > 0 {
			c.JSON(http.StatusBadRequest, gin.H{
				"success": false,
				"message": "Validation failed",
				"errors":  fieldErrs,
			})
			return
		}

		periodDuration := endExclusiveUTC.Sub(startUTC)
		prevEndExclusiveUTC := startUTC
		prevStartUTC := prevEndExclusiveUTC.Add(-periodDuration)

		ctx := c.Request.Context()

		// 1. Financial metrics for current period
		var (
			currTxCount    int64
			currTotalRev   float64
			currPackageRev float64
			currAddonRev   float64
		)
		err := pool.QueryRow(ctx, `
			WITH paid_orders AS (
				SELECT
					o.id,
					o.total::double precision AS order_total,
					COALESCE(
						(SELECT MAX(p.paid_at) FROM payments p WHERE p.order_id = o.id AND p.status = 'paid'),
						o.created_at
					) AS effective_paid_at
				FROM orders o
				WHERE o.status = 'paid'
			),
			filtered_items AS (
				SELECT
					po.id AS order_id,
					oi.item_type,
					oi.subtotal::double precision AS item_subtotal
				FROM paid_orders po
				INNER JOIN order_items oi ON oi.order_id = po.id
				WHERE po.effective_paid_at >= $1
				  AND po.effective_paid_at < $2
				  AND ($3 = 'all' OR oi.item_type = $3)
			)
			SELECT
				COUNT(DISTINCT order_id) AS tx_count,
				COALESCE(SUM(item_subtotal), 0) AS total_rev,
				COALESCE(SUM(item_subtotal) FILTER (WHERE item_type = 'package'), 0) AS package_rev,
				COALESCE(SUM(item_subtotal) FILTER (WHERE item_type = 'addon'), 0) AS addon_rev
			FROM filtered_items
		`, startUTC, endExclusiveUTC, itemType).Scan(
			&currTxCount,
			&currTotalRev,
			&currPackageRev,
			&currAddonRev,
		)
		if err != nil {
			log.Printf("GetAdminDashboardSummary: query current financial metrics: %v", err)
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Could not retrieve dashboard summary",
			})
			return
		}

		// 2. Financial metrics for previous comparison period
		var (
			prevTxCount  int64
			prevTotalRev float64
		)
		err = pool.QueryRow(ctx, `
			WITH paid_orders AS (
				SELECT
					o.id,
					COALESCE(
						(SELECT MAX(p.paid_at) FROM payments p WHERE p.order_id = o.id AND p.status = 'paid'),
						o.created_at
					) AS effective_paid_at
				FROM orders o
				WHERE o.status = 'paid'
			),
			filtered_items AS (
				SELECT
					po.id AS order_id,
					oi.subtotal::double precision AS item_subtotal
				FROM paid_orders po
				INNER JOIN order_items oi ON oi.order_id = po.id
				WHERE po.effective_paid_at >= $1
				  AND po.effective_paid_at < $2
				  AND ($3 = 'all' OR oi.item_type = $3)
			)
			SELECT
				COUNT(DISTINCT order_id) AS tx_count,
				COALESCE(SUM(item_subtotal), 0) AS total_rev
			FROM filtered_items
		`, prevStartUTC, prevEndExclusiveUTC, itemType).Scan(&prevTxCount, &prevTotalRev)
		if err != nil {
			log.Printf("GetAdminDashboardSummary: query previous financial metrics: %v", err)
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Could not retrieve dashboard summary",
			})
			return
		}

		// 3. Trend grouped by day / week / month
		rows, err := pool.Query(ctx, `
			WITH paid_orders AS (
				SELECT
					o.id,
					COALESCE(
						(SELECT MAX(p.paid_at) FROM payments p WHERE p.order_id = o.id AND p.status = 'paid'),
						o.created_at
					) AS effective_paid_at
				FROM orders o
				WHERE o.status = 'paid'
			),
			filtered_items AS (
				SELECT
					po.id AS order_id,
					DATE_TRUNC($4, po.effective_paid_at) AS bucket,
					oi.item_type,
					oi.subtotal::double precision AS item_subtotal
				FROM paid_orders po
				INNER JOIN order_items oi ON oi.order_id = po.id
				WHERE po.effective_paid_at >= $1
				  AND po.effective_paid_at < $2
				  AND ($3 = 'all' OR oi.item_type = $3)
			)
			SELECT
				bucket,
				COUNT(DISTINCT order_id) AS tx_count,
				COALESCE(SUM(item_subtotal), 0) AS total_rev,
				COALESCE(SUM(item_subtotal) FILTER (WHERE item_type = 'package'), 0) AS package_rev,
				COALESCE(SUM(item_subtotal) FILTER (WHERE item_type = 'addon'), 0) AS addon_rev
			FROM filtered_items
			GROUP BY bucket
			ORDER BY bucket ASC
		`, startUTC, endExclusiveUTC, itemType, groupBy)
		if err != nil {
			log.Printf("GetAdminDashboardSummary: query revenue trend: %v", err)
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Could not retrieve dashboard summary",
			})
			return
		}
		defer rows.Close()

		trend := make([]AdminRevenueTrendBucket, 0)
		var bestPeriod *AdminRevenueTrendBucket
		for rows.Next() {
			var (
				bucketTime time.Time
				item       AdminRevenueTrendBucket
			)
			if err := rows.Scan(
				&bucketTime,
				&item.TransactionsCount,
				&item.TotalRevenue,
				&item.PackageRevenue,
				&item.AddonRevenue,
			); err != nil {
				log.Printf("GetAdminDashboardSummary: scan trend row: %v", err)
				c.JSON(http.StatusInternalServerError, gin.H{
					"success": false,
					"message": "Could not retrieve dashboard summary",
				})
				return
			}
			item.PeriodStart = bucketTime.UTC().Format("2006-01-02")
			switch groupBy {
			case "month":
				item.Label = bucketTime.UTC().Format("2006-01")
			default:
				item.Label = item.PeriodStart
			}
			trend = append(trend, item)
			if bestPeriod == nil || item.TotalRevenue > bestPeriod.TotalRevenue {
				copied := item
				bestPeriod = &copied
			}
		}
		if err := rows.Err(); err != nil {
			log.Printf("GetAdminDashboardSummary: iterate trend rows: %v", err)
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Could not retrieve dashboard summary",
			})
			return
		}

		// 3b. Package purchase breakdown by highest tier (Tier 1, Tier 2, Tier 3 — PRD v7.0 Bab 7.3)
		tierBreakdown := []AdminTierBreakdownItem{
			{Tier: 1, Label: "Tier 1"},
			{Tier: 2, Label: "Tier 2"},
			{Tier: 3, Label: "Tier 3"},
		}
		tierCaps := detectTierSchemaCapabilities(ctx, pool)
		if itemType != "addon" && (tierCaps.hasOrderItemTierSnapshot || tierCaps.hasPackageTiersTable) {
			tierExpr := ""
			if tierCaps.hasOrderItemTierSnapshot && tierCaps.hasPackageTiersTable {
				tierExpr = `COALESCE(
					(SELECT MAX(t) FROM unnest(oi.allowed_template_tiers_snapshot) AS t),
					(SELECT MAX(ptt.template_tier) FROM package_template_tiers ptt WHERE ptt.package_id = oi.item_reference_id),
					0
				)::SMALLINT`
			} else if tierCaps.hasOrderItemTierSnapshot {
				tierExpr = `COALESCE((SELECT MAX(t) FROM unnest(oi.allowed_template_tiers_snapshot) AS t), 0)::SMALLINT`
			} else {
				tierExpr = `COALESCE((SELECT MAX(ptt.template_tier) FROM package_template_tiers ptt WHERE ptt.package_id = oi.item_reference_id), 0)::SMALLINT`
			}

			tierSQL := fmt.Sprintf(`
				WITH paid_orders AS (
					SELECT
						o.id,
						COALESCE(
							(SELECT MAX(p.paid_at) FROM payments p WHERE p.order_id = o.id AND p.status = 'paid'),
							o.created_at
						) AS effective_paid_at
					FROM orders o
					WHERE o.status = 'paid'
				),
				pkg_items AS (
					SELECT
						po.id AS order_id,
						%s AS max_tier,
						oi.subtotal::double precision AS item_subtotal
					FROM paid_orders po
					INNER JOIN order_items oi ON oi.order_id = po.id
					WHERE po.effective_paid_at >= $1
					  AND po.effective_paid_at < $2
					  AND oi.item_type = 'package'
				)
				SELECT
					max_tier,
					COUNT(DISTINCT order_id) AS tx_count,
					COALESCE(SUM(item_subtotal), 0) AS total_rev
				FROM pkg_items
				WHERE max_tier IN (1, 2, 3)
				GROUP BY max_tier
				ORDER BY max_tier ASC
			`, tierExpr)

			tierRows, tierErr := pool.Query(ctx, tierSQL, startUTC, endExclusiveUTC)
			if tierErr != nil {
				log.Printf("GetAdminDashboardSummary: query tier breakdown: %v", tierErr)
				c.JSON(http.StatusInternalServerError, gin.H{
					"success": false,
					"message": "Could not retrieve dashboard summary",
				})
				return
			}
			for tierRows.Next() {
				var (
					tierVal int16
					txCnt   int64
					rev     float64
				)
				if err := tierRows.Scan(&tierVal, &txCnt, &rev); err != nil {
					tierRows.Close()
					log.Printf("GetAdminDashboardSummary: scan tier breakdown: %v", err)
					c.JSON(http.StatusInternalServerError, gin.H{
						"success": false,
						"message": "Could not retrieve dashboard summary",
					})
					return
				}
				if tierVal >= 1 && tierVal <= 3 {
					tierBreakdown[tierVal-1].TransactionsCount = txCnt
					tierBreakdown[tierVal-1].TotalRevenue = rev
				}
			}
			tierRows.Close()
		}

		// 4. Operational KPI counts (PRD v7.0 Bab 7.3)
		var ops AdminDashboardOperational
		err = pool.QueryRow(ctx, `
			SELECT
				(SELECT COUNT(*) FROM templates WHERE status = 'need_review') AS pending_template_approvals,
				(SELECT COUNT(*) FROM templates) AS total_templates,
				(SELECT COUNT(*) FROM templates WHERE status = 'publish') AS published_templates,
				(SELECT COUNT(*) FROM users WHERE role = 'partner') AS total_partners,
				(SELECT COUNT(*) FROM users WHERE role = 'partner' AND status = 'active') AS active_partners,
				(SELECT COUNT(*) FROM users WHERE role = 'partner' AND status <> 'active') AS inactive_partners,
				(SELECT COUNT(*) FROM invitations) AS total_invitations,
				(SELECT COUNT(*) FROM invitations WHERE status = 'published' AND (expired_at IS NULL OR expired_at > CURRENT_TIMESTAMP)) AS published_invitations,
				(SELECT COUNT(*) FROM invitations WHERE status = 'expired' OR (status = 'published' AND expired_at IS NOT NULL AND expired_at <= CURRENT_TIMESTAMP)) AS expired_invitations,
				(SELECT COUNT(*) FROM invitations WHERE status = 'draft') AS draft_invitations,
				(
					SELECT COUNT(DISTINCT e.invitation_id)
					FROM invitation_addon_entitlements e
					INNER JOIN addons a ON a.id = e.addon_id
					WHERE a.slug = $1
					  AND e.status = 'active'
					  AND (e.expires_at IS NULL OR e.expires_at > CURRENT_TIMESTAMP)
				) AS video_greeting_adoptions,
				(SELECT COUNT(*) FROM orders WHERE status = 'pending') AS pending_orders
		`, VideoGreetingAddonSlug).Scan(
			&ops.PendingTemplateApprovals,
			&ops.TotalTemplates,
			&ops.PublishedTemplates,
			&ops.TotalPartners,
			&ops.ActivePartners,
			&ops.InactivePartners,
			&ops.TotalInvitations,
			&ops.PublishedInvitations,
			&ops.ExpiredInvitations,
			&ops.DraftInvitations,
			&ops.VideoGreetingAdoptions,
			&ops.PendingOrders,
		)
		if err != nil {
			log.Printf("GetAdminDashboardSummary: query operational KPIs: %v", err)
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Could not retrieve dashboard summary",
			})
			return
		}

		avgOrderVal := 0.0
		if currTxCount > 0 {
			avgOrderVal = math.Round((currTotalRev/float64(currTxCount))*100) / 100
		}

		c.JSON(http.StatusOK, gin.H{
			"success": true,
			"message": "Admin dashboard summary retrieved successfully",
			"data": gin.H{
				"period": AdminDashboardPeriod{
					StartDate:         startStr,
					EndDate:           endStr,
					GroupBy:           groupBy,
					ItemType:          itemType,
					PreviousStartDate: prevStartUTC.Format("2006-01-02"),
					PreviousEndDate:   prevEndExclusiveUTC.AddDate(0, 0, -1).Format("2006-01-02"),
				},
				"financial": AdminDashboardFinancial{
					SuccessfulTransactions: currTxCount,
					TotalRevenue:           currTotalRev,
					PackageRevenue:         currPackageRev,
					AddonRevenue:           currAddonRev,
					AverageOrderValue:      avgOrderVal,
					PreviousPeriod: AdminDashboardPreviousPeriod{
						SuccessfulTransactions:    prevTxCount,
						TotalRevenue:              prevTotalRev,
						TransactionsChangePercent: calcChangePercent(float64(currTxCount), float64(prevTxCount)),
						RevenueChangePercent:      calcChangePercent(currTotalRev, prevTotalRev),
					},
					BestPeriod:    bestPeriod,
					Trend:         trend,
					TierBreakdown: tierBreakdown,
				},
				"operational": ops,
			},
		})
	}
}

type adminTransactionFilter struct {
	Status     string
	ItemType   string
	StartUTC   *time.Time
	EndExclUTC *time.Time
	Search     string
}

func parseAdminTransactionFilters(c *gin.Context) (adminTransactionFilter, map[string]string) {
	var f adminTransactionFilter
	errs := make(map[string]string)

	status := strings.ToLower(strings.TrimSpace(c.Query("status")))
	if status != "" {
		switch status {
		case "pending", "paid", "failed", "expired", "cancelled", "refunded":
			f.Status = status
		default:
			errs["status"] = "status must be one of pending, paid, failed, expired, cancelled, or refunded"
		}
	}

	itemType := strings.ToLower(strings.TrimSpace(c.Query("item_type")))
	if itemType == "" {
		itemType = strings.ToLower(strings.TrimSpace(c.Query("type")))
	}
	if itemType != "" && itemType != "all" {
		if itemType != "package" && itemType != "addon" {
			errs["item_type"] = "item_type must be 'package' or 'addon'"
		} else {
			f.ItemType = itemType
		}
	}

	rawStart := strings.TrimSpace(c.Query("start_date"))
	rawEnd := strings.TrimSpace(c.Query("end_date"))
	if rawStart != "" {
		parsed, err := time.Parse("2006-01-02", rawStart)
		if err != nil {
			errs["start_date"] = "start_date must be in YYYY-MM-DD format"
		} else {
			t := parsed.UTC()
			f.StartUTC = &t
		}
	}
	if rawEnd != "" {
		parsed, err := time.Parse("2006-01-02", rawEnd)
		if err != nil {
			errs["end_date"] = "end_date must be in YYYY-MM-DD format"
		} else {
			t := parsed.UTC().AddDate(0, 0, 1)
			f.EndExclUTC = &t
		}
	}
	if f.StartUTC != nil && f.EndExclUTC != nil && !f.StartUTC.Before(*f.EndExclUTC) {
		errs["start_date"] = "start_date cannot be after end_date"
	}

	search := strings.TrimSpace(c.Query("search"))
	if search == "" {
		search = strings.TrimSpace(c.Query("q"))
	}
	f.Search = search

	if len(errs) > 0 {
		return f, errs
	}
	return f, nil
}

func buildAdminTransactionWhere(f adminTransactionFilter) (string, []any, int) {
	clauses := []string{"1=1"}
	args := make([]any, 0, 6)
	argIdx := 1

	if f.Status != "" {
		clauses = append(clauses, fmt.Sprintf("o.status = $%d", argIdx))
		args = append(args, f.Status)
		argIdx++
	}
	if f.ItemType != "" {
		clauses = append(clauses, fmt.Sprintf(`EXISTS (
			SELECT 1 FROM order_items oi_f
			WHERE oi_f.order_id = o.id AND oi_f.item_type = $%d
		)`, argIdx))
		args = append(args, f.ItemType)
		argIdx++
	}
	if f.StartUTC != nil {
		clauses = append(clauses, fmt.Sprintf("o.created_at >= $%d", argIdx))
		args = append(args, *f.StartUTC)
		argIdx++
	}
	if f.EndExclUTC != nil {
		clauses = append(clauses, fmt.Sprintf("o.created_at < $%d", argIdx))
		args = append(args, *f.EndExclUTC)
		argIdx++
	}
	if f.Search != "" {
		pattern := "%" + escapeLikePattern(f.Search) + "%"
		clauses = append(clauses, fmt.Sprintf(`(
			o.order_number ILIKE $%d ESCAPE '\'
			OR u.name ILIKE $%d ESCAPE '\'
			OR u.email ILIKE $%d ESCAPE '\'
			OR COALESCE(inv.invoice_number, '') ILIKE $%d ESCAPE '\'
			OR EXISTS (
				SELECT 1 FROM order_items oi_s
				WHERE oi_s.order_id = o.id AND oi_s.item_name ILIKE $%d ESCAPE '\'
			)
		)`, argIdx, argIdx, argIdx, argIdx, argIdx))
		args = append(args, pattern)
		argIdx++
	}

	return strings.Join(clauses, " AND "), args, argIdx
}

func attachTransactionItems(c *gin.Context, pool *pgxpool.Pool, txList []AdminTransactionItem) error {
	if len(txList) == 0 {
		return nil
	}

	orderIDs := make([]int64, len(txList))
	idxByOrderID := make(map[int64]int, len(txList))
	for i := range txList {
		orderIDs[i] = txList[i].ID
		idxByOrderID[txList[i].ID] = i
		txList[i].Items = make([]AdminTransactionLineItem, 0)
	}

	rows, err := pool.Query(c.Request.Context(), `
		SELECT
			id,
			order_id,
			item_type,
			item_reference_id,
			item_name,
			quantity,
			unit_price::double precision,
			subtotal::double precision,
			invitation_id
		FROM order_items
		WHERE order_id = ANY($1)
		ORDER BY id ASC
	`, orderIDs)
	if err != nil {
		return err
	}
	defer rows.Close()

	for rows.Next() {
		var (
			orderID int64
			item    AdminTransactionLineItem
		)
		if err := rows.Scan(
			&item.ID,
			&orderID,
			&item.ItemType,
			&item.ItemReferenceID,
			&item.ItemName,
			&item.Quantity,
			&item.UnitPrice,
			&item.Subtotal,
			&item.InvitationID,
		); err != nil {
			return err
		}
		if idx, ok := idxByOrderID[orderID]; ok {
			txList[idx].Items = append(txList[idx].Items, item)
		}
	}
	return rows.Err()
}

// GetAdminTransactions handles GET /api/v1/admin/transactions.
func GetAdminTransactions(pool *pgxpool.Pool) gin.HandlerFunc {
	return func(c *gin.Context) {
		if pool == nil {
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Database is not configured",
			})
			return
		}

		filters, fieldErrs := parseAdminTransactionFilters(c)
		if fieldErrs == nil {
			fieldErrs = make(map[string]string)
		}

		page := 1
		limit := 20
		if rawPage := strings.TrimSpace(c.Query("page")); rawPage != "" {
			parsed, err := strconv.Atoi(rawPage)
			if err != nil || parsed < 1 {
				fieldErrs["page"] = "page must be a positive integer"
			} else {
				page = parsed
			}
		}
		if rawLimit := strings.TrimSpace(c.Query("limit")); rawLimit != "" {
			parsed, err := strconv.Atoi(rawLimit)
			if err != nil || parsed < 1 || parsed > 100 {
				fieldErrs["limit"] = "limit must be between 1 and 100"
			} else {
				limit = parsed
			}
		}

		if len(fieldErrs) > 0 {
			c.JSON(http.StatusBadRequest, gin.H{
				"success": false,
				"message": "Validation failed",
				"errors":  fieldErrs,
			})
			return
		}

		ctx := c.Request.Context()
		whereSQL, args, nextArg := buildAdminTransactionWhere(filters)

		var summary AdminTransactionsSummary
		summarySQL := fmt.Sprintf(`
			SELECT
				COUNT(o.id) AS total_matching,
				COUNT(o.id) FILTER (WHERE o.status = 'paid') AS paid_count,
				COUNT(o.id) FILTER (WHERE o.status = 'pending') AS pending_count,
				COUNT(o.id) FILTER (WHERE o.status IN ('failed', 'expired', 'cancelled')) AS failed_or_expired_count,
				COALESCE(SUM(o.total::double precision) FILTER (WHERE o.status = 'paid'), 0) AS total_paid_amount
			FROM orders o
			INNER JOIN users u ON u.id = o.user_id
			LEFT JOIN invoices inv ON inv.order_id = o.id
			WHERE %s
		`, whereSQL)
		if err := pool.QueryRow(ctx, summarySQL, args...).Scan(
			&summary.TotalMatching,
			&summary.PaidCount,
			&summary.PendingCount,
			&summary.FailedOrExpiredCount,
			&summary.TotalPaidAmount,
		); err != nil {
			log.Printf("GetAdminTransactions: query summary: %v", err)
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Could not retrieve transactions",
			})
			return
		}

		offset := (page - 1) * limit
		listArgs := append(args, limit, offset)
		listSQL := fmt.Sprintf(`
			SELECT
				o.id,
				o.order_number,
				inv.invoice_number,
				o.status,
				o.subtotal::double precision,
				o.discount::double precision,
				o.total::double precision,
				u.id,
				u.name,
				u.email,
				p.payment_number,
				p.payment_method,
				p.payment_provider,
				p.status,
				p.paid_at,
				o.created_at,
				o.updated_at
			FROM orders o
			INNER JOIN users u ON u.id = o.user_id
			LEFT JOIN invoices inv ON inv.order_id = o.id
			LEFT JOIN LATERAL (
				SELECT payment_number, payment_method, payment_provider, status, paid_at
				FROM payments
				WHERE order_id = o.id
				ORDER BY (status = 'paid') DESC, created_at DESC, id DESC
				LIMIT 1
			) p ON true
			WHERE %s
			ORDER BY o.created_at DESC, o.id DESC
			LIMIT $%d OFFSET $%d
		`, whereSQL, nextArg, nextArg+1)

		rows, err := pool.Query(ctx, listSQL, listArgs...)
		if err != nil {
			log.Printf("GetAdminTransactions: query list: %v", err)
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Could not retrieve transactions",
			})
			return
		}
		defer rows.Close()

		transactions := make([]AdminTransactionItem, 0)
		for rows.Next() {
			var (
				txItem          AdminTransactionItem
				paymentNumber   *string
				paymentMethod   *string
				paymentProvider *string
				paymentStatus   *string
				paymentPaidAt   *time.Time
			)
			if err := rows.Scan(
				&txItem.ID,
				&txItem.OrderNumber,
				&txItem.InvoiceNumber,
				&txItem.Status,
				&txItem.Subtotal,
				&txItem.Discount,
				&txItem.Total,
				&txItem.Partner.ID,
				&txItem.Partner.Name,
				&txItem.Partner.Email,
				&paymentNumber,
				&paymentMethod,
				&paymentProvider,
				&paymentStatus,
				&paymentPaidAt,
				&txItem.CreatedAt,
				&txItem.UpdatedAt,
			); err != nil {
				log.Printf("GetAdminTransactions: scan row: %v", err)
				c.JSON(http.StatusInternalServerError, gin.H{
					"success": false,
					"message": "Could not retrieve transactions",
				})
				return
			}
			if paymentNumber != nil && paymentMethod != nil && paymentStatus != nil {
				txItem.Payment = &AdminTransactionPayment{
					PaymentNumber:   *paymentNumber,
					PaymentMethod:   *paymentMethod,
					PaymentProvider: paymentProvider,
					Status:          *paymentStatus,
					PaidAt:          paymentPaidAt,
				}
			}
			transactions = append(transactions, txItem)
		}
		if err := rows.Err(); err != nil {
			log.Printf("GetAdminTransactions: iterate rows: %v", err)
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Could not retrieve transactions",
			})
			return
		}
		rows.Close()

		if err := attachTransactionItems(c, pool, transactions); err != nil {
			log.Printf("GetAdminTransactions: attach items: %v", err)
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Could not retrieve transaction items",
			})
			return
		}

		totalPages := int64(0)
		if summary.TotalMatching > 0 {
			totalPages = int64(math.Ceil(float64(summary.TotalMatching) / float64(limit)))
		}

		c.JSON(http.StatusOK, gin.H{
			"success": true,
			"message": "Admin transactions retrieved successfully",
			"data": gin.H{
				"summary":      summary,
				"transactions": transactions,
				"pagination": gin.H{
					"page":        page,
					"limit":       limit,
					"total":       summary.TotalMatching,
					"total_pages": totalPages,
				},
			},
		})
	}
}

// GetAdminTransactionByID handles GET /api/v1/admin/transactions/:id.
func GetAdminTransactionByID(pool *pgxpool.Pool) gin.HandlerFunc {
	return func(c *gin.Context) {
		if pool == nil {
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Database is not configured",
			})
			return
		}

		orderID, err := strconv.ParseInt(strings.TrimSpace(c.Param("id")), 10, 64)
		if err != nil || orderID <= 0 {
			c.JSON(http.StatusBadRequest, gin.H{
				"success": false,
				"message": "Invalid transaction ID",
				"errors":  gin.H{"id": "transaction id must be a positive integer"},
			})
			return
		}

		var (
			txItem          AdminTransactionItem
			paymentNumber   *string
			paymentMethod   *string
			paymentProvider *string
			paymentStatus   *string
			paymentPaidAt   *time.Time
		)
		err = pool.QueryRow(c.Request.Context(), `
			SELECT
				o.id,
				o.order_number,
				inv.invoice_number,
				o.status,
				o.subtotal::double precision,
				o.discount::double precision,
				o.total::double precision,
				u.id,
				u.name,
				u.email,
				p.payment_number,
				p.payment_method,
				p.payment_provider,
				p.status,
				p.paid_at,
				o.created_at,
				o.updated_at
			FROM orders o
			INNER JOIN users u ON u.id = o.user_id
			LEFT JOIN invoices inv ON inv.order_id = o.id
			LEFT JOIN LATERAL (
				SELECT payment_number, payment_method, payment_provider, status, paid_at
				FROM payments
				WHERE order_id = o.id
				ORDER BY (status = 'paid') DESC, created_at DESC, id DESC
				LIMIT 1
			) p ON true
			WHERE o.id = $1
		`, orderID).Scan(
			&txItem.ID,
			&txItem.OrderNumber,
			&txItem.InvoiceNumber,
			&txItem.Status,
			&txItem.Subtotal,
			&txItem.Discount,
			&txItem.Total,
			&txItem.Partner.ID,
			&txItem.Partner.Name,
			&txItem.Partner.Email,
			&paymentNumber,
			&paymentMethod,
			&paymentProvider,
			&paymentStatus,
			&paymentPaidAt,
			&txItem.CreatedAt,
			&txItem.UpdatedAt,
		)
		if err != nil {
			if errors.Is(err, pgx.ErrNoRows) {
				c.JSON(http.StatusNotFound, gin.H{
					"success": false,
					"message": "Transaction not found",
				})
				return
			}
			log.Printf("GetAdminTransactionByID: query order %d: %v", orderID, err)
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Could not retrieve transaction detail",
			})
			return
		}

		if paymentNumber != nil && paymentMethod != nil && paymentStatus != nil {
			txItem.Payment = &AdminTransactionPayment{
				PaymentNumber:   *paymentNumber,
				PaymentMethod:   *paymentMethod,
				PaymentProvider: paymentProvider,
				Status:          *paymentStatus,
				PaidAt:          paymentPaidAt,
			}
		}

		singleList := []AdminTransactionItem{txItem}
		if err := attachTransactionItems(c, pool, singleList); err != nil {
			log.Printf("GetAdminTransactionByID: attach items for order %d: %v", orderID, err)
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Could not retrieve transaction items",
			})
			return
		}

		c.JSON(http.StatusOK, gin.H{
			"success": true,
			"message": "Transaction detail retrieved successfully",
			"data":    singleList[0],
		})
	}
}

// ExportAdminTransactionsCSV handles GET /api/v1/admin/transactions/export
// producing an Excel-compatible UTF-8 BOM CSV report (PRD v7.0 Bab 7.3 & 9.3).
func ExportAdminTransactionsCSV(pool *pgxpool.Pool) gin.HandlerFunc {
	return func(c *gin.Context) {
		if pool == nil {
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Database is not configured",
			})
			return
		}

		filters, fieldErrs := parseAdminTransactionFilters(c)
		if len(fieldErrs) > 0 {
			c.JSON(http.StatusBadRequest, gin.H{
				"success": false,
				"message": "Validation failed",
				"errors":  fieldErrs,
			})
			return
		}

		ctx := c.Request.Context()
		whereSQL, args, _ := buildAdminTransactionWhere(filters)

		querySQL := fmt.Sprintf(`
			SELECT
				o.id,
				o.order_number,
				COALESCE(inv.invoice_number, ''),
				o.created_at,
				u.name,
				u.email,
				COALESCE(items.item_types, ''),
				COALESCE(items.item_names, ''),
				o.subtotal::text,
				o.discount::text,
				o.total::text,
				o.status,
				COALESCE(p.payment_method, ''),
				COALESCE(p.status, ''),
				p.paid_at
			FROM orders o
			INNER JOIN users u ON u.id = o.user_id
			LEFT JOIN invoices inv ON inv.order_id = o.id
			LEFT JOIN LATERAL (
				SELECT
					STRING_AGG(DISTINCT item_type, ', ') AS item_types,
					STRING_AGG(item_name, '; ' ORDER BY id ASC) AS item_names
				FROM order_items
				WHERE order_id = o.id
			) items ON true
			LEFT JOIN LATERAL (
				SELECT payment_method, status, paid_at
				FROM payments
				WHERE order_id = o.id
				ORDER BY (status = 'paid') DESC, created_at DESC, id DESC
				LIMIT 1
			) p ON true
			WHERE %s
			ORDER BY o.created_at DESC, o.id DESC
		`, whereSQL)

		rows, err := pool.Query(ctx, querySQL, args...)
		if err != nil {
			log.Printf("ExportAdminTransactionsCSV: query rows: %v", err)
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Could not export transactions",
			})
			return
		}
		defer rows.Close()

		var buf bytes.Buffer
		buf.Write([]byte{0xEF, 0xBB, 0xBF})

		writer := csv.NewWriter(&buf)
		if err := writer.Write([]string{
			"Order ID",
			"Order Number",
			"Invoice Number",
			"Tanggal Order",
			"Nama Partner",
			"Email Partner",
			"Tipe Item",
			"Nama Item",
			"Subtotal",
			"Diskon",
			"Total",
			"Status Order",
			"Metode Pembayaran",
			"Status Pembayaran",
			"Waktu Bayar",
		}); err != nil {
			log.Printf("ExportAdminTransactionsCSV: write header: %v", err)
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Could not generate CSV export",
			})
			return
		}

		for rows.Next() {
			var (
				orderID       int64
				orderNumber   string
				invoiceNumber string
				createdAt     time.Time
				partnerName   string
				partnerEmail  string
				itemTypes     string
				itemNames     string
				subtotal      string
				discount      string
				total         string
				orderStatus   string
				paymentMethod string
				paymentStatus string
				paidAt        *time.Time
			)
			if err := rows.Scan(
				&orderID,
				&orderNumber,
				&invoiceNumber,
				&createdAt,
				&partnerName,
				&partnerEmail,
				&itemTypes,
				&itemNames,
				&subtotal,
				&discount,
				&total,
				&orderStatus,
				&paymentMethod,
				&paymentStatus,
				&paidAt,
			); err != nil {
				log.Printf("ExportAdminTransactionsCSV: scan row: %v", err)
				c.JSON(http.StatusInternalServerError, gin.H{
					"success": false,
					"message": "Could not export transactions",
				})
				return
			}

			paidAtStr := ""
			if paidAt != nil {
				paidAtStr = paidAt.UTC().Format(time.RFC3339)
			}

			if err := writer.Write([]string{
				strconv.FormatInt(orderID, 10),
				sanitizeCSVCell(orderNumber),
				sanitizeCSVCell(invoiceNumber),
				createdAt.UTC().Format(time.RFC3339),
				sanitizeCSVCell(partnerName),
				sanitizeCSVCell(partnerEmail),
				sanitizeCSVCell(itemTypes),
				sanitizeCSVCell(itemNames),
				subtotal,
				discount,
				total,
				orderStatus,
				paymentMethod,
				paymentStatus,
				paidAtStr,
			}); err != nil {
				log.Printf("ExportAdminTransactionsCSV: write row: %v", err)
				c.JSON(http.StatusInternalServerError, gin.H{
					"success": false,
					"message": "Could not generate CSV export",
				})
				return
			}
		}

		if err := rows.Err(); err != nil {
			log.Printf("ExportAdminTransactionsCSV: iterate rows: %v", err)
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Could not export transactions",
			})
			return
		}

		writer.Flush()
		if err := writer.Error(); err != nil {
			log.Printf("ExportAdminTransactionsCSV: flush csv: %v", err)
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Could not generate CSV export",
			})
			return
		}

		filename := fmt.Sprintf("transactions-report-%s.csv", time.Now().UTC().Format("20060102"))
		c.Header("Content-Type", "text/csv; charset=utf-8")
		c.Header("Content-Disposition", fmt.Sprintf(`attachment; filename="%s"`, filename))
		c.Header("X-Content-Type-Options", "nosniff")
		c.Header("Cache-Control", "no-store")
		c.Data(http.StatusOK, "text/csv; charset=utf-8", buf.Bytes())
	}
}
