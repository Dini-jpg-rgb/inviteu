package handlers

import (
	"context"
	"encoding/json"
	"fmt"
	"net/http"
	"net/http/httptest"
	"os"
	"testing"
	"time"

	"backend-golang/internal/middleware"

	"github.com/gin-gonic/gin"
	"github.com/jackc/pgx/v5/pgxpool"
	"github.com/joho/godotenv"
)

func TestDesignerDashboard_BuildTimeSeries(t *testing.T) {
	loc := time.FixedZone("WIB", 7*3600)
	now := time.Date(2026, 12, 11, 15, 0, 0, 0, loc) // Jumat

	rows := []designerTemplateTimestampRow{
		{
			Status:    TemplateStatusDraft,
			Tier:      2,
			CreatedAt: now.AddDate(0, 0, -2), // Rabu
			UpdatedAt: now.AddDate(0, 0, -1), // Kamis
		},
		{
			Status:    TemplateStatusPublish,
			Tier:      3,
			CreatedAt: now.AddDate(0, 0, 0), // Jumat (hari ini)
			UpdatedAt: now.AddDate(0, 0, 0),
		},
	}

	series7d := buildDesignerTimeSeries(rows, "7d", now)
	if len(series7d) != 7 {
		t.Fatalf("expected 7 buckets for 7d, got %d", len(series7d))
	}
	if series7d[6].Label != "Jum" {
		t.Fatalf("expected last bucket label to be Jum, got %q", series7d[6].Label)
	}
	if series7d[6].Created != 1 || series7d[6].Published != 1 || series7d[6].Cumulative != 2 {
		t.Fatalf("unexpected today bucket stats: %+v", series7d[6])
	}
	if series7d[5].Updated != 1 || series7d[5].Cumulative != 1 {
		t.Fatalf("unexpected yesterday bucket stats: %+v", series7d[5])
	}

	if got := len(buildDesignerTimeSeries(rows, "30d", now)); got != 10 {
		t.Fatalf("expected 10 buckets for 30d, got %d", got)
	}
	if got := len(buildDesignerTimeSeries(rows, "90d", now)); got != 9 {
		t.Fatalf("expected 9 buckets for 90d, got %d", got)
	}
	series1y := buildDesignerTimeSeries(rows, "1y", now)
	if len(series1y) != 12 {
		t.Fatalf("expected 12 buckets for 1y, got %d", len(series1y))
	}
	if series1y[11].Label != "Des" || series1y[11].Cumulative != 2 {
		t.Fatalf("unexpected 1y last bucket: %+v", series1y[11])
	}
}

func TestDesignerDashboard_LiveDB(t *testing.T) {
	if os.Getenv("RUN_LIVE_DB_SMOKE") != "1" {
		t.Skip("set RUN_LIVE_DB_SMOKE=1 to run live PostgreSQL designer dashboard test")
	}

	gin.SetMode(gin.TestMode)
	_ = godotenv.Load("../../.env")

	connStr := fmt.Sprintf("postgres://%s:%s@%s:%s/%s",
		os.Getenv("DB_USER"), os.Getenv("DB_PASSWORD"),
		os.Getenv("DB_HOST"), os.Getenv("DB_PORT"), os.Getenv("DB_NAME"),
	)
	ctx := context.Background()
	pool, err := pgxpool.New(ctx, connStr)
	if err != nil {
		t.Fatalf("connect db: %v", err)
	}
	defer pool.Close()

	var designerID int64
	if err := pool.QueryRow(ctx, `SELECT id FROM users WHERE role = 'designer' ORDER BY id ASC LIMIT 1`).Scan(&designerID); err != nil {
		t.Fatalf("find designer user: %v", err)
	}

	r := gin.New()
	r.GET("/api/v1/designer/dashboard", func(c *gin.Context) {
		c.Set(middleware.UserIDKey, designerID)
		c.Set(middleware.UserRoleKey, "designer")
		c.Next()
	}, GetDesignerDashboard(pool))

	req := httptest.NewRequest(http.MethodGet, "/api/v1/designer/dashboard?period=30d&trend_range=7d", nil)
	rec := httptest.NewRecorder()
	r.ServeHTTP(rec, req)
	if rec.Code != http.StatusOK {
		t.Fatalf("GET /api/v1/designer/dashboard = %d: %s", rec.Code, rec.Body.String())
	}

	var resp struct {
		Success bool `json:"success"`
		Data    struct {
			Period          string                           `json:"period"`
			TrendRange      string                           `json:"trend_range"`
			KPI             DesignerDashboardKPI             `json:"kpi"`
			StatusBreakdown []DesignerDashboardBreakdownItem `json:"status_breakdown"`
			TierBreakdown   []DesignerDashboardBreakdownItem `json:"tier_breakdown"`
			ActivitySeries  []DesignerDashboardTrendPoint    `json:"activity_series"`
			TrendSeries     []DesignerDashboardTrendPoint    `json:"trend_series"`
		} `json:"data"`
	}
	if err := json.Unmarshal(rec.Body.Bytes(), &resp); err != nil {
		t.Fatalf("decode response: %v (%s)", err, rec.Body.String())
	}
	if !resp.Success {
		t.Fatalf("expected success=true, got false: %s", rec.Body.String())
	}

	kpi := resp.Data.KPI
	if statusSum := kpi.Published + kpi.InReview + kpi.Draft + kpi.Rejected; statusSum != kpi.Total {
		t.Fatalf("status sum %d != total %d", statusSum, kpi.Total)
	}
	if tierSum := kpi.Tier1 + kpi.Tier2 + kpi.Tier3; tierSum != kpi.Total {
		t.Fatalf("tier sum %d != total %d", tierSum, kpi.Total)
	}
	if len(resp.Data.ActivitySeries) != 10 {
		t.Fatalf("expected 10 activity points for 30d, got %d", len(resp.Data.ActivitySeries))
	}
	if len(resp.Data.TrendSeries) != 7 {
		t.Fatalf("expected 7 trend points for 7d, got %d", len(resp.Data.TrendSeries))
	}
	t.Logf("Live DB Designer Dashboard KPI: %+v", kpi)
}
