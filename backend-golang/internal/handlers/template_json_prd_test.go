package handlers

import (
	"bytes"
	"context"
	"encoding/json"
	"fmt"
	"mime/multipart"
	"net/http"
	"net/http/httptest"
	"os"
	"slices"
	"testing"

	"backend-golang/internal/middleware"

	"github.com/gin-gonic/gin"
	"github.com/jackc/pgx/v5/pgxpool"
	"github.com/joho/godotenv"
)

func TestTemplateJSONPRD_ParseInviteUStructuredAndDetectWidgets(t *testing.T) {
	sample := []byte(`{
		"schemaVersion": "1.0.0",
		"name": "Sage Garden Minimalist",
		"support_video_greeting": true,
		"theme_tokens": {
			"primary": "#2f5d50",
			"secondary": "#d4af37",
			"background": "#faf8f5"
		},
		"sections": [
			{
				"id": "sec-cover",
				"type": "cover",
				"name": "Cover",
				"sortOrder": 0,
				"content": {
					"title": "The Wedding Of",
					"coupleTitle": "Nadia & Raka"
				}
			},
			{
				"id": "sec-event",
				"type": "event_details",
				"name": "Detail Acara",
				"sortOrder": 1,
				"content": {
					"title": "Akad & Resepsi",
					"maps_url": "https://maps.google.com/?q=-6.2,106.8"
				}
			},
			{
				"id": "sec-rsvp",
				"type": "rsvp",
				"name": "Konfirmasi Kehadiran & Ucapan",
				"sortOrder": 2,
				"content": {
					"title": "RSVP & Guestbook"
				}
			}
		]
	}`)

	sections, colors, err := ParseInviteUStructuredTemplateJSON(sample)
	if err != nil {
		t.Fatalf("expected structured JSON to parse, got error: %v", err)
	}
	if len(sections) != 3 {
		t.Fatalf("expected 3 sections, got %d", len(sections))
	}
	if len(colors) < 2 {
		t.Fatalf("expected at least 2 extracted colors, got %v", colors)
	}

	palette := buildTemplateColorPalette(colors)
	if !slices.Contains(palette.Categories, "Hijau/Sage") {
		t.Fatalf("expected Hijau/Sage in categories, got %v", palette.Categories)
	}
	if !slices.Contains(palette.Categories, "Emas") {
		t.Fatalf("expected Emas in categories, got %v", palette.Categories)
	}

	widgets, supportVideo := detectTemplateWidgets(sample, sections)
	if !supportVideo {
		t.Fatalf("expected supportVideo=true")
	}
	for _, want := range []string{"event_details", "location_maps", "rsvp", "guestbook", "video_greeting_slot"} {
		if !slices.Contains(widgets, want) {
			t.Fatalf("expected widget %q in detected widgets %v", want, widgets)
		}
	}
}

func TestTemplateJSONPRD_HSLStandardCategories(t *testing.T) {
	cases := []struct {
		hex  string
		want string
	}{
		{"#ffffff", "Putih/Ivory"},
		{"#1b2442", "Biru/Navy"},
		{"#2f6f4e", "Hijau/Sage"},
		{"#d4af37", "Emas"},
		{"#f4a6b8", "Pink/Rose"},
		{"#111111", "Hitam/Gelap"},
	}

	for _, tc := range cases {
		got := mapHexToStandardColorCategory(tc.hex)
		if got != tc.want {
			t.Errorf("mapHexToStandardColorCategory(%q) = %q, want %q", tc.hex, got, tc.want)
		}
	}
}

func TestTemplateJSONPRD_LiveDBWorkflow(t *testing.T) {
	if os.Getenv("RUN_LIVE_DB_SMOKE") != "1" {
		t.Skip("set RUN_LIVE_DB_SMOKE=1 to run live PostgreSQL workflow smoke test")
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
	authInject := func(c *gin.Context) {
		c.Set(middleware.UserIDKey, designerID)
		c.Set(middleware.UserRoleKey, "designer")
		c.Next()
	}
	r.POST("/api/v1/templates", authInject, CreateTemplate(pool))
	r.POST("/api/v1/templates/:id/import-json", authInject, ImportTemplateJSON(pool))
	r.POST("/api/v1/templates/:id/assets", authInject, UploadTemplateAsset(pool))
	r.GET("/api/v1/templates/:id/assets/:asset_id", ServeTemplateAsset(pool))
	r.DELETE("/api/v1/templates/:id/assets/:asset_id", authInject, DeleteTemplateAsset(pool))
	r.PATCH("/api/v1/templates/:id/content", authInject, UpdateTemplateContent(pool))
	r.GET("/api/v1/templates/manage/:id", authInject, GetManageTemplateByID(pool))
	r.GET("/api/v1/templates/:id/export-json", authInject, ExportTemplateJSON(pool))
	r.POST("/api/v1/templates/:id/submit", authInject, SubmitTemplateForReview(pool))

	// 1. Create template in DB
	req1 := httptest.NewRequest(http.MethodPost, "/api/v1/templates", bytes.NewBufferString(`{
		"name": "Smoke PRD Template",
		"category_id": 1,
		"description": "Template uji integrasi JSON ke PostgreSQL",
		"style": "Minimalist Sage",
		"tier": 2
	}`))
	req1.Header.Set("Content-Type", "application/json")
	rec1 := httptest.NewRecorder()
	r.ServeHTTP(rec1, req1)
	if rec1.Code != http.StatusCreated {
		t.Fatalf("POST /templates = %d: %s", rec1.Code, rec1.Body.String())
	}

	var createResp struct {
		Data struct {
			ID int64 `json:"id"`
		} `json:"data"`
	}
	if err := json.Unmarshal(rec1.Body.Bytes(), &createResp); err != nil || createResp.Data.ID <= 0 {
		t.Fatalf("invalid create response: %s", rec1.Body.String())
	}
	tid := createResp.Data.ID
	t.Cleanup(func() {
		_, _ = pool.Exec(context.Background(), `DELETE FROM templates WHERE id = $1`, tid)
	})

	// 2. Upload JSON via multipart form
	sampleJSON := `{
		"schemaVersion": "1.0.0",
		"name": "Smoke PRD Template",
		"support_video_greeting": true,
		"theme_tokens": {"primary": "#2f5d50", "secondary": "#d4af37", "background": "#faf8f5"},
		"sections": [
			{"id":"sec-1","type":"cover","name":"Cover","sortOrder":0,"content":{"title":"The Wedding Of","coupleTitle":"Ayu & Budi"}},
			{"id":"sec-2","type":"event_details","name":"Detail Acara","sortOrder":1,"content":{"title":"Akad Nikah","maps_url":"https://maps.google.com/?q=-6.2,106.8"}},
			{"id":"sec-3","type":"rsvp","name":"RSVP & Ucapan","sortOrder":2,"content":{"title":"Konfirmasi Kehadiran"}}
		]
	}`
	var buf bytes.Buffer
	mw := multipart.NewWriter(&buf)
	part, _ := mw.CreateFormFile("file", "smoke.json")
	_, _ = part.Write([]byte(sampleJSON))
	_ = mw.Close()

	req2 := httptest.NewRequest(http.MethodPost, fmt.Sprintf("/api/v1/templates/%d/import-json", tid), &buf)
	req2.Header.Set("Content-Type", mw.FormDataContentType())
	rec2 := httptest.NewRecorder()
	r.ServeHTTP(rec2, req2)
	if rec2.Code != http.StatusOK {
		t.Fatalf("POST /import-json = %d: %s", rec2.Code, rec2.Body.String())
	}

	// 3. Upload a real PNG asset into storage_files + template_assets + local disk
	minimalPNG := []byte{
		0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
		0x00, 0x00, 0x00, 0x0d, 0x49, 0x48, 0x44, 0x52,
		0x00, 0x00, 0x00, 0x01, 0x00, 0x00, 0x00, 0x01,
		0x08, 0x02, 0x00, 0x00, 0x00, 0x90, 0x77, 0x53,
		0xde, 0x00, 0x00, 0x00, 0x0c, 0x49, 0x44, 0x41,
		0x54, 0x08, 0xd7, 0x63, 0xf8, 0xcf, 0xc0, 0x00,
		0x00, 0x03, 0x01, 0x01, 0x00, 0x18, 0xdd, 0x8d,
		0xb0, 0x00, 0x00, 0x00, 0x00, 0x49, 0x45, 0x4e,
		0x44, 0xae, 0x42, 0x60, 0x82,
	}
	var assetBuf bytes.Buffer
	amw := multipart.NewWriter(&assetBuf)
	_ = amw.WriteField("asset_type", "photo")
	_ = amw.WriteField("asset_key", "photo_1")
	ap, _ := amw.CreateFormFile("file", "couple.png")
	_, _ = ap.Write(minimalPNG)
	_ = amw.Close()

	reqAsset := httptest.NewRequest(http.MethodPost, fmt.Sprintf("/api/v1/templates/%d/assets", tid), &assetBuf)
	reqAsset.Header.Set("Content-Type", amw.FormDataContentType())
	recAsset := httptest.NewRecorder()
	r.ServeHTTP(recAsset, reqAsset)
	if recAsset.Code != http.StatusCreated {
		t.Fatalf("POST /assets = %d: %s", recAsset.Code, recAsset.Body.String())
	}
	var assetResp struct {
		Data struct {
			Asset TemplateAssetResponse `json:"asset"`
		} `json:"data"`
	}
	if err := json.Unmarshal(recAsset.Body.Bytes(), &assetResp); err != nil || assetResp.Data.Asset.ID <= 0 {
		t.Fatalf("invalid asset response: %s", recAsset.Body.String())
	}
	assetID := assetResp.Data.Asset.ID
	t.Cleanup(func() {
		// Delete asset so local disk file & storage_file are cleaned up before template delete
		reqDel := httptest.NewRequest(http.MethodDelete, fmt.Sprintf("/api/v1/templates/%d/assets/%d", tid, assetID), nil)
		recDel := httptest.NewRecorder()
		r.ServeHTTP(recDel, reqDel)
		_, _ = pool.Exec(context.Background(), `DELETE FROM storage_files WHERE id = $1`, assetResp.Data.Asset.StorageFileID)
	})

	// 3b. Serve the uploaded asset back via GET /assets/:asset_id
	reqServe := httptest.NewRequest(http.MethodGet, assetResp.Data.Asset.URL, nil)
	recServe := httptest.NewRecorder()
	r.ServeHTTP(recServe, reqServe)
	if recServe.Code != http.StatusOK || recServe.Body.Len() != len(minimalPNG) {
		t.Fatalf("GET %s = %d (len=%d), want 200 (len=%d)", assetResp.Data.Asset.URL, recServe.Code, recServe.Body.Len(), len(minimalPNG))
	}

	// 3c. Save Atur Konten overrides via PATCH /content
	contentPayload := fmt.Sprintf(`{
		"combined_raw_html": "<section><img src=\"%s\" /><h1>Ayu &amp; Budi</h1></section>",
		"photo_overrides": {"photo_1": %q},
		"simulation_data": {"text_1": "Ayu & Budi"}
	}`, assetResp.Data.Asset.URL, assetResp.Data.Asset.URL)
	reqContent := httptest.NewRequest(http.MethodPatch, fmt.Sprintf("/api/v1/templates/%d/content", tid), bytes.NewBufferString(contentPayload))
	reqContent.Header.Set("Content-Type", "application/json")
	recContent := httptest.NewRecorder()
	r.ServeHTTP(recContent, reqContent)
	if recContent.Code != http.StatusOK {
		t.Fatalf("PATCH /content = %d: %s", recContent.Code, recContent.Body.String())
	}

	// 4. Read back from PostgreSQL via GET /api/v1/templates/manage/:id
	req3 := httptest.NewRequest(http.MethodGet, fmt.Sprintf("/api/v1/templates/manage/%d", tid), nil)
	rec3 := httptest.NewRecorder()
	r.ServeHTTP(rec3, req3)
	if rec3.Code != http.StatusOK {
		t.Fatalf("GET /manage/:id = %d: %s", rec3.Code, rec3.Body.String())
	}

	var detailResp struct {
		Data struct {
			Template struct {
				ID                   int64                 `json:"id"`
				Status               string                `json:"status"`
				SupportVideoGreeting bool                  `json:"support_video_greeting"`
				DetectedWidgets      []string              `json:"detected_widgets"`
				ColorPalette         TemplateColorPalette  `json:"color_palette"`
				Sections             []json.RawMessage     `json:"sections"`
				Assets               []templateDetailAsset `json:"assets"`
			} `json:"template"`
		} `json:"data"`
	}
	if err := json.Unmarshal(rec3.Body.Bytes(), &detailResp); err != nil {
		t.Fatalf("decode manage detail: %v", err)
	}
	got := detailResp.Data.Template
	if len(got.Sections) != 3 || !got.SupportVideoGreeting || len(got.DetectedWidgets) < 4 || len(got.ColorPalette.Categories) < 2 || len(got.Assets) != 1 || got.Assets[0].URL != assetResp.Data.Asset.URL {
		t.Fatalf("unexpected DB detail: %+v", got)
	}

	// 5. Export back from DB
	req4 := httptest.NewRequest(http.MethodGet, fmt.Sprintf("/api/v1/templates/%d/export-json", tid), nil)
	rec4 := httptest.NewRecorder()
	r.ServeHTTP(rec4, req4)
	if rec4.Code != http.StatusOK {
		t.Fatalf("GET /export-json = %d: %s", rec4.Code, rec4.Body.String())
	}

	// 6. Submit for Admin review -> status = need_review
	req5 := httptest.NewRequest(http.MethodPost, fmt.Sprintf("/api/v1/templates/%d/submit", tid), nil)
	rec5 := httptest.NewRecorder()
	r.ServeHTTP(rec5, req5)
	if rec5.Code != http.StatusOK {
		t.Fatalf("POST /submit = %d: %s", rec5.Code, rec5.Body.String())
	}
}

