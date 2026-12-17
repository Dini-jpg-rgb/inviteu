package handlers

import (
	"fmt"
	"log"
	"net/http"
	"strings"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/jackc/pgx/v5/pgxpool"
)

type DesignerDashboardKPI struct {
	Total                  int64 `json:"total"`
	Published              int64 `json:"published"`
	Draft                  int64 `json:"draft"`
	InReview               int64 `json:"in_review"`
	Rejected               int64 `json:"rejected"`
	Tier1                  int64 `json:"tier_1"`
	Tier2                  int64 `json:"tier_2"`
	Tier3                  int64 `json:"tier_3"`
	Tier2And3              int64 `json:"tier_2_and_3"`
	VideoGreetingSupported int64 `json:"video_greeting_supported"`
	ActivityInPeriod       int64 `json:"activity_in_period"`
}

type DesignerDashboardTrendPoint struct {
	Label      string `json:"label"`
	Date       string `json:"date"`
	Created    int64  `json:"created"`
	Updated    int64  `json:"updated"`
	Published  int64  `json:"published"`
	Cumulative int64  `json:"cumulative"`
}

type DesignerDashboardBreakdownItem struct {
	Key   string `json:"key"`
	Label string `json:"label"`
	Value int64  `json:"value"`
	Color string `json:"color"`
}

type designerTemplateTimestampRow struct {
	Status    string
	Tier      int16
	CreatedAt time.Time
	UpdatedAt time.Time
}

var designerShortDays = []string{"Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"}
var designerShortMonths = []string{"Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"}

func formatShortDayMonth(t time.Time) string {
	return fmt.Sprintf("%d %s", t.Day(), designerShortMonths[int(t.Month())-1])
}

func buildDesignerTimeSeries(
	rows []designerTemplateTimestampRow,
	rangeKey string,
	now time.Time,
) []DesignerDashboardTrendPoint {
	localNow := now
	startOfToday := time.Date(localNow.Year(), localNow.Month(), localNow.Day(), 0, 0, 0, 0, localNow.Location())

	type bucketDef struct {
		label string
		start time.Time
		end   time.Time
	}

	buckets := make([]bucketDef, 0, 12)

	switch rangeKey {
	case "7d":
		for i := 6; i >= 0; i-- {
			dayStart := startOfToday.AddDate(0, 0, -i)
			dayEnd := dayStart.AddDate(0, 0, 1)
			buckets = append(buckets, bucketDef{
				label: designerShortDays[int(dayStart.Weekday())],
				start: dayStart,
				end:   dayEnd,
			})
		}
	case "30d":
		// 10 buckets of 3 days each covering the last 30 days
		for i := 9; i >= 0; i-- {
			bStart := startOfToday.AddDate(0, 0, -(i*3 + 2))
			bEnd := bStart.AddDate(0, 0, 3)
			buckets = append(buckets, bucketDef{
				label: formatShortDayMonth(bStart),
				start: bStart,
				end:   bEnd,
			})
		}
	case "90d":
		// 9 buckets of 10 days each covering the last 90 days
		for i := 8; i >= 0; i-- {
			bStart := startOfToday.AddDate(0, 0, -(i*10 + 9))
			bEnd := bStart.AddDate(0, 0, 10)
			buckets = append(buckets, bucketDef{
				label: formatShortDayMonth(bStart),
				start: bStart,
				end:   bEnd,
			})
		}
	default: // "1y" -> last 12 months
		firstOfCurrentMonth := time.Date(localNow.Year(), localNow.Month(), 1, 0, 0, 0, 0, localNow.Location())
		for i := 11; i >= 0; i-- {
			mStart := firstOfCurrentMonth.AddDate(0, -i, 0)
			mEnd := mStart.AddDate(0, 1, 0)
			buckets = append(buckets, bucketDef{
				label: designerShortMonths[int(mStart.Month())-1],
				start: mStart,
				end:   mEnd,
			})
		}
	}

	points := make([]DesignerDashboardTrendPoint, 0, len(buckets))
	for _, b := range buckets {
		var created, updated, published, cumulative int64
		for _, r := range rows {
			if !r.CreatedAt.Before(b.start) && r.CreatedAt.Before(b.end) {
				created++
				if r.Status == TemplateStatusPublish {
					published++
				}
			}
			if !r.UpdatedAt.Before(b.start) && r.UpdatedAt.Before(b.end) {
				updated++
			}
			if r.CreatedAt.Before(b.end) {
				cumulative++
			}
		}
		points = append(points, DesignerDashboardTrendPoint{
			Label:      b.label,
			Date:       b.start.Format("2006-01-02"),
			Created:    created,
			Updated:    updated,
			Published:  published,
			Cumulative: cumulative,
		})
	}

	return points
}

// GetDesignerDashboard handles GET /api/v1/designer/dashboard.
// Computes 100% live PostgreSQL KPIs, status/tier breakdowns, activity bars, and trend series.
func GetDesignerDashboard(pool *pgxpool.Pool) gin.HandlerFunc {
	return func(c *gin.Context) {
		userID, role, ok := templateAuthUser(c)
		if !ok {
			return
		}

		period := strings.ToLower(strings.TrimSpace(c.DefaultQuery("period", "30d")))
		switch period {
		case "7d", "30d", "90d", "1y":
		default:
			period = "30d"
		}

		trendRange := strings.ToLower(strings.TrimSpace(c.DefaultQuery("trend_range", "7d")))
		switch trendRange {
		case "7d", "30d", "90d", "1y":
		default:
			trendRange = "7d"
		}

		ctx := c.Request.Context()
		var query string
		var args []any
		if role == "designer" {
			query = `
				SELECT status, COALESCE(tier, 1), support_video_greeting, created_at, updated_at
				FROM templates
				WHERE designer_id = $1 OR status = 'publish'
				ORDER BY created_at ASC
			`
			args = []any{userID}
		} else {
			query = `
				SELECT status, COALESCE(tier, 1), support_video_greeting, created_at, updated_at
				FROM templates
				ORDER BY created_at ASC
			`
		}

		rows, err := pool.Query(ctx, query, args...)
		if err != nil {
			log.Printf("GetDesignerDashboard: query templates: %v", err)
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Could not load designer dashboard analytics",
			})
			return
		}
		defer rows.Close()

		now := time.Now()
		var periodCutoff time.Time
		switch period {
		case "7d":
			periodCutoff = now.AddDate(0, 0, -7)
		case "30d":
			periodCutoff = now.AddDate(0, 0, -30)
		case "90d":
			periodCutoff = now.AddDate(0, 0, -90)
		default:
			periodCutoff = now.AddDate(-1, 0, 0)
		}

		var kpi DesignerDashboardKPI
		tsRows := make([]designerTemplateTimestampRow, 0)

		for rows.Next() {
			var (
				status       string
				tier         int16
				supportVideo bool
				createdAt    time.Time
				updatedAt    time.Time
			)
			if err := rows.Scan(&status, &tier, &supportVideo, &createdAt, &updatedAt); err != nil {
				c.JSON(http.StatusInternalServerError, gin.H{
					"success": false,
					"message": "Could not read dashboard analytics",
				})
				return
			}

			kpi.Total++
			switch strings.ToLower(strings.TrimSpace(status)) {
			case TemplateStatusPublish:
				kpi.Published++
			case TemplateStatusNeedReview:
				kpi.InReview++
			case TemplateStatusRevision, TemplateStatusDecline:
				kpi.Rejected++
			default:
				kpi.Draft++
			}

			switch tier {
			case 3:
				kpi.Tier3++
			case 2:
				kpi.Tier2++
			default:
				kpi.Tier1++
			}
			if supportVideo {
				kpi.VideoGreetingSupported++
			}
			if !updatedAt.Before(periodCutoff) || !createdAt.Before(periodCutoff) {
				kpi.ActivityInPeriod++
			}

			tsRows = append(tsRows, designerTemplateTimestampRow{
				Status:    status,
				Tier:      tier,
				CreatedAt: createdAt,
				UpdatedAt: updatedAt,
			})
		}
		if err := rows.Err(); err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Could not read dashboard analytics",
			})
			return
		}
		kpi.Tier2And3 = kpi.Tier2 + kpi.Tier3

		activitySeries := buildDesignerTimeSeries(tsRows, period, now)
		trendSeries := buildDesignerTimeSeries(tsRows, trendRange, now)

		statusBreakdown := []DesignerDashboardBreakdownItem{
			{Key: "published", Label: "Published", Value: kpi.Published, Color: "#1F6F3D"},
			{Key: "in_review", Label: "Menunggu Review", Value: kpi.InReview, Color: "#F5A638"},
			{Key: "draft", Label: "Draft", Value: kpi.Draft, Color: "#B7A696"},
			{Key: "rejected", Label: "Ditolak", Value: kpi.Rejected, Color: "#B42318"},
		}

		tierBreakdown := []DesignerDashboardBreakdownItem{
			{Key: "tier_1", Label: "Tier 1", Value: kpi.Tier1, Color: "#E5CFAF"},
			{Key: "tier_2", Label: "Tier 2", Value: kpi.Tier2, Color: "#F5A638"},
			{Key: "tier_3", Label: "Tier 3", Value: kpi.Tier3, Color: "#361E10"},
		}

		c.JSON(http.StatusOK, gin.H{
			"success": true,
			"message": "Designer dashboard analytics retrieved successfully",
			"data": gin.H{
				"period":           period,
				"trend_range":      trendRange,
				"kpi":              kpi,
				"status_breakdown": statusBreakdown,
				"tier_breakdown":   tierBreakdown,
				"activity_series":  activitySeries,
				"trend_series":     trendSeries,
			},
		})
	}
}
