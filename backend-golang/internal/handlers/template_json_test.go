package handlers_test

import (
	"bytes"
	"context"
	"encoding/json"
	"fmt"
	"mime/multipart"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"backend-golang/internal/handlers"

	"github.com/gin-gonic/gin"
)

const sampleUichemyExportJSON = `{
  "content": [
    {
      "id": "14eae272",
      "settings": {
        "content_width": "full",
        "_title": "Desain C · Navy Elegan"
      },
      "elements": [
        {
          "id": "7645e1dd",
          "settings": {
            "_title": "Felicia & Jonathan",
            "raw_html": "<section class=\"ucx-hero ucxp-0e5046ee\"><div class=\"ucx-hero__inner\"><p class=\"ucx-hero__eyebrow\">THE WEDDING OF</p><figure class=\"ucx-hero__photo\"><img src=\"http://inviteu.local/wp-content/uploads/2026/11/hero.webp\" alt=\"Felicia dan Jonathan\"></figure><h1 class=\"ucx-hero__name\">Felicia &amp; Jonathan</h1><p class=\"ucx-hero__date\">SABTU · 20 · 03 · 2027</p><a class=\"ucx-btn ucx-hero__cta\" href=\"#salam\">BUKA UNDANGAN</a></div></section>",
            "raw_css": ".ucx-hero { height: 1266px; }",
            "raw_js": "console.log('hero');",
            "raw_js_placement": "body",
            "slot_0_visible": "yes",
            "slot_0": "THE WEDDING OF",
            "slot_1_visible": "yes",
            "slot_1_is_image": "yes",
            "slot_1_image": {
              "url": "http://inviteu.local/wp-content/uploads/2026/11/hero.webp",
              "id": ""
            },
            "slot_1_image_alt": "Felicia dan Jonathan",
            "slot_2_visible": "yes",
            "slot_2": "Felicia & Jonathan",
            "slot_3_visible": "yes",
            "slot_3": "SABTU · 20 · 03 · 2027",
            "slot_4_visible": "yes",
            "slot_4_is_link": "yes",
            "slot_4_link_text": "BUKA UNDANGAN",
            "slot_4_link": {
              "url": "#salam",
              "is_external": ""
            },
            "page_custom_code_head": "<style id=\"uichemy-page-css\">:root { --navy-900: #1b2442; --navy-800: #222b4b; }</style>",
            "site_custom_code_head": "<style id=\"uichemy-globals\">:root { --color-white: #ffffff; --color-dark-blue: #222b4b; --color-light-blue: #bed0e6; }</style>",
            "page_custom_code_footer": "<script>console.log('footer');</script>",
            "raw_deps_page": "[{\"name\":\"Cinzel\"}]"
          },
          "elements": [],
          "isInner": false,
          "widgetType": "uichemy-composer",
          "elType": "widget"
        },
        {
          "id": "62138b33",
          "settings": {
            "_title": "MEMPELAI",
            "raw_html": "<section class=\"ucx-couples\"><div class=\"ucx-couples__inner\"><h2 class=\"ucx-eyebrow\">MEMPELAI</h2><article class=\"ucx-couple\"><figure class=\"ucx-photo\"><img src=\"http://inviteu.local/wp-content/uploads/2026/11/bride.webp\" alt=\"Potret Felicia\"></figure><div class=\"ucx-couple__text\"><h3 class=\"ucx-couple__name\">FELICIA</h3><p class=\"ucx-couple__child\">Putri dari</p><p class=\"ucx-couple__parents\">Bapak Nama Ayah<br>&amp; Ibu Nama Ibu</p></div></article><article class=\"ucx-couple ucx-couple--groom\"><div class=\"ucx-couple__text\"><h3 class=\"ucx-couple__name\">JONATHAN</h3><p class=\"ucx-couple__child\">Putra dari</p><p class=\"ucx-couple__parents\">Bapak Nama Ayah<br>&amp; Ibu Nama Ibu</p></div><figure class=\"ucx-photo\"><img src=\"http://inviteu.local/wp-content/uploads/2026/11/groom.webp\" alt=\"Potret Jonathan\"></figure></article></div></section>",
            "raw_css": ".ucx-couples { padding: 108px 20px; }",
            "page_custom_code_head": "<style id=\"uichemy-page-css\">:root { --navy-900: #1b2442; --navy-800: #222b4b; }</style>",
            "site_custom_code_head": "<style id=\"uichemy-globals\">:root { --color-white: #ffffff; --color-dark-blue: #222b4b; --color-light-blue: #bed0e6; }</style>",
            "page_custom_code_footer": "<script>console.log('footer');</script>"
          },
          "elements": [],
          "isInner": false,
          "widgetType": "uichemy-composer",
          "elType": "widget"
        },
        {
          "id": "47ea8bf7",
          "settings": {
            "_title": "MENUJU HARI BAHAGIA",
            "raw_html": "<section class=\"ucx-countdown-section\"><div class=\"ucx-countdown-section__inner\"><h2 class=\"ucx-eyebrow\">MENUJU HARI BAHAGIA</h2><div class=\"ucx-countdown\" data-target=\"2027-03-20T10:00:00+07:00\"><div class=\"ucx-countdown__unit\"><span class=\"ucx-countdown__value\" id=\"cd-days\">145</span><span class=\"ucx-countdown__label\">HARI</span></div></div><p class=\"ucx-countdown-section__date\">Sabtu, 20 Maret 2027</p></div></section>",
            "raw_css": ".ucx-countdown-section { padding: 96px 16px; }"
          },
          "elements": [],
          "isInner": false,
          "widgetType": "uichemy-composer",
          "elType": "widget"
        },
        {
          "id": "28d3711b",
          "settings": {
            "_title": "SALAM SEJAHTERA",
            "raw_html": "<section class=\"ucx-salam\"><div class=\"ucx-salam__inner\"><h2 class=\"ucx-eyebrow\">\u200b</h2><p class=\"ucx-salam__greeting uich-e-1\">\u200bTerima Kasih\u200b</p><p class=\"ucx-salam__quote uich-e-2\">Merupakan kehormatan bagi kami atas kehadiran dan doa restu Anda.<br></p><p class=\"ucx-salam__verse uich-e-3\">\u200bFelicia &amp; Jonathan</p></div></section>",
            "slot_0_visible": "yes",
            "slot_0": "\u200b",
            "slot_1_visible": "yes",
            "slot_1": "\u200bTerima Kasih\u200b",
            "slot_2_visible": "yes",
            "slot_2": "Merupakan kehormatan bagi kami atas kehadiran dan doa restu Anda.",
            "slot_3_visible": "yes",
            "slot_3": "\u200bFelicia & Jonathan"
          },
          "elements": [],
          "isInner": false,
          "widgetType": "uichemy-composer",
          "elType": "widget"
        }
      ],
      "isInner": false,
      "elType": "container"
    }
  ],
  "page_settings": [],
  "version": "0.4",
  "title": "luna & max",
  "type": "page"
}`

func TestTemplateJSONImportRenderAndExportEndToEnd(t *testing.T) {
	pool := templateFavoritesTestPool(t)
	fixture := createTemplateWriteFixture(t, pool)
	router := setupInvitationTestEngine(pool).(*gin.Engine)
	handlers.MountTemplateJSONRoutes(router, pool, templateFavoritesTestJWTSecret)

	tokenDesignerA := templateFavoritesToken(t, fixture.designerA)
	tokenDesignerB := templateFavoritesToken(t, fixture.designerB)
	tokenPartner := templateFavoritesToken(t, fixture.partnerUser)

	ctx := context.Background()

	// Ensure partner has an active package with tier 1..3 entitlement
	var pkgID int64
	err := pool.QueryRow(ctx, `
		INSERT INTO packages (name, description, price, duration_months, invitation_quota, status)
		VALUES ($1, 'Test Pkg', 100000, 12, 5, 'active')
		RETURNING id
	`, fixture.marker+"-pkg").Scan(&pkgID)
	if err != nil {
		t.Fatalf("insert test package: %v", err)
	}
	t.Cleanup(func() {
		_, _ = pool.Exec(context.Background(), `DELETE FROM partner_packages WHERE package_id = $1`, pkgID)
		_, _ = pool.Exec(context.Background(), `DELETE FROM packages WHERE id = $1`, pkgID)
	})

	var hasAllowedTiersCol bool
	_ = pool.QueryRow(ctx, `
		SELECT EXISTS (
			SELECT 1 FROM information_schema.columns
			WHERE table_name = 'partner_packages' AND column_name = 'allowed_template_tiers'
		)
	`).Scan(&hasAllowedTiersCol)

	if hasAllowedTiersCol {
		_, err = pool.Exec(ctx, `
			INSERT INTO partner_packages (
				user_id, package_id, invitation_quota, invitation_used,
				started_at, expired_at, status, allowed_template_tiers
			)
			VALUES ($1, $2, 5, 0, CURRENT_TIMESTAMP - INTERVAL '1 hour', CURRENT_TIMESTAMP + INTERVAL '30 days', 'active', ARRAY[1,2,3]::SMALLINT[])
		`, fixture.partnerUser, pkgID)
	} else {
		_, err = pool.Exec(ctx, `
			INSERT INTO partner_packages (
				user_id, package_id, invitation_quota, invitation_used,
				started_at, expired_at, status
			)
			VALUES ($1, $2, 5, 0, CURRENT_TIMESTAMP - INTERVAL '1 hour', CURRENT_TIMESTAMP + INTERVAL '30 days', 'active')
		`, fixture.partnerUser, pkgID)
	}
	if err != nil {
		t.Fatalf("insert partner_packages: %v", err)
	}

	// 1. Designer creates a draft template
	var templateID int64
	err = pool.QueryRow(ctx, `
		INSERT INTO templates (category_id, designer_id, name, slug, price, status)
		VALUES ($1, $2, $3, $4, 0, 'draft')
		RETURNING id
	`, fixture.categoryID, fixture.designerA, "Navy Elegan "+fixture.marker, "navy-elegan-"+fixture.marker).Scan(&templateID)
	if err != nil {
		t.Fatalf("insert draft template: %v", err)
	}

	// 2. Partner cannot import JSON (403 Forbidden)
	forbiddenResp := templateFavoritesRequest(
		router,
		http.MethodPost,
		fmt.Sprintf("/api/v1/templates/%d/import-json", templateID),
		sampleUichemyExportJSON,
		tokenPartner,
	)
	if forbiddenResp.Code != http.StatusForbidden {
		t.Fatalf("expected 403 for partner import-json, got %d", forbiddenResp.Code)
	}

	// 3. Another designer cannot import JSON into designerA's template (403 Forbidden)
	otherDesignerResp := templateFavoritesRequest(
		router,
		http.MethodPost,
		fmt.Sprintf("/api/v1/templates/%d/import-json", templateID),
		sampleUichemyExportJSON,
		tokenDesignerB,
	)
	if otherDesignerResp.Code != http.StatusForbidden {
		t.Fatalf("expected 403 for other designer import-json, got %d", otherDesignerResp.Code)
	}

	// 4. Designer A imports JSON via multipart/form-data upload
	var mpBuf bytes.Buffer
	mpWriter := multipart.NewWriter(&mpBuf)
	part, err := mpWriter.CreateFormFile("file", "luna-max.json")
	if err != nil {
		t.Fatalf("create form file: %v", err)
	}
	if _, err := part.Write([]byte(sampleUichemyExportJSON)); err != nil {
		t.Fatalf("write form file: %v", err)
	}
	if err := mpWriter.Close(); err != nil {
		t.Fatalf("close multipart writer: %v", err)
	}

	mpReq := httptest.NewRequest(
		http.MethodPost,
		fmt.Sprintf("/api/v1/templates/%d/import-json", templateID),
		&mpBuf,
	)
	mpReq.Header.Set("Content-Type", mpWriter.FormDataContentType())
	mpReq.Header.Set("Authorization", "Bearer "+tokenDesignerA)
	mpRec := httptest.NewRecorder()
	router.ServeHTTP(mpRec, mpReq)

	if mpRec.Code != http.StatusOK {
		t.Fatalf("expected 200 on multipart import-json, got %d: %s", mpRec.Code, mpRec.Body.String())
	}

	var importResult struct {
		Success bool `json:"success"`
		Data    struct {
			TemplateID      int64    `json:"template_id"`
			SectionsCount   int      `json:"sections_count"`
			FieldsCount     int      `json:"fields_count"`
			ExtractedColors []string `json:"extracted_colors"`
			Color           *string  `json:"color"`
			Sections        []struct {
				ID        int64           `json:"id"`
				Name      string          `json:"name"`
				Type      string          `json:"type"`
				SortOrder int             `json:"sort_order"`
				Settings  json.RawMessage `json:"settings"`
				Fields    []struct {
					ID           int64   `json:"id"`
					FieldKey     string  `json:"field_key"`
					Label        string  `json:"label"`
					FieldType    string  `json:"field_type"`
					DefaultValue *string `json:"default_value"`
				} `json:"fields"`
			} `json:"sections"`
		} `json:"data"`
	}
	if err := json.Unmarshal(mpRec.Body.Bytes(), &importResult); err != nil {
		t.Fatalf("decode import-json response: %v", err)
	}

	if importResult.Data.SectionsCount != 4 {
		t.Fatalf("expected 4 sections unpacked, got %d", importResult.Data.SectionsCount)
	}
	if len(importResult.Data.ExtractedColors) == 0 {
		t.Fatalf("expected extracted colors from :root CSS, got empty")
	}
	if importResult.Data.Color == nil || !strings.Contains(*importResult.Data.Color, "#222b4b") {
		t.Fatalf("expected template color auto-populated with #222b4b, got %v", importResult.Data.Color)
	}

	// Verify section types: hero, couples, countdown, closing
	expectedTypes := []string{"hero", "couples", "countdown", "closing"}
	for i, expType := range expectedTypes {
		if importResult.Data.Sections[i].Type != expType {
			t.Errorf("section %d expected type %q, got %q", i, expType, importResult.Data.Sections[i].Type)
		}
	}

	// Verify deduplication: section 0 has page_custom_code_head, section 1 does NOT duplicate it
	var sec0Settings, sec1Settings map[string]interface{}
	_ = json.Unmarshal(importResult.Data.Sections[0].Settings, &sec0Settings)
	_ = json.Unmarshal(importResult.Data.Sections[1].Settings, &sec1Settings)
	if sec0Settings["page_custom_code_head"] == "" {
		t.Errorf("expected section 0 to carry page_custom_code_head")
	}
	if _, duplicated := sec1Settings["page_custom_code_head"]; duplicated {
		t.Errorf("expected section 1 not to duplicate page_custom_code_head")
	}

	// Locate specific fields across sections for Partner editing test
	var (
		heroCoupleFieldID   int64
		groomParentsFieldID int64
		countdownFieldID    int64
	)
	for _, fld := range importResult.Data.Sections[0].Fields {
		if fld.FieldKey == "slot_2" {
			heroCoupleFieldID = fld.ID
		}
	}
	// In MEMPELAI (section 1), there are two parents fields with identical default value ("Bapak Nama Ayah\n& Ibu Nama Ibu")
	parentsFieldIDs := make([]int64, 0)
	for _, fld := range importResult.Data.Sections[1].Fields {
		if fld.DefaultValue != nil && strings.Contains(*fld.DefaultValue, "Bapak Nama Ayah") {
			parentsFieldIDs = append(parentsFieldIDs, fld.ID)
		}
	}
	if len(parentsFieldIDs) != 2 {
		t.Fatalf("expected 2 parents fields extracted from MEMPELAI raw_html, got %d", len(parentsFieldIDs))
	}
	groomParentsFieldID = parentsFieldIDs[1]

	for _, fld := range importResult.Data.Sections[2].Fields {
		if fld.FieldKey == "countdown_target" {
			countdownFieldID = fld.ID
		}
	}
	if heroCoupleFieldID == 0 || groomParentsFieldID == 0 || countdownFieldID == 0 {
		t.Fatalf("missing expected field IDs: hero=%d groomParents=%d countdown=%d", heroCoupleFieldID, groomParentsFieldID, countdownFieldID)
	}

	// 5. Publish template so Partner can create an invitation
	_, err = pool.Exec(ctx, `UPDATE templates SET status = 'publish' WHERE id = $1`, templateID)
	if err != nil {
		t.Fatalf("publish template: %v", err)
	}

	// 6. Partner creates an invitation with this template
	invCreateBody := fmt.Sprintf(`{
		"title": "Undangan Budi & Ani",
		"template_id": %d,
		"event": {
			"name": "Pernikahan Budi & Ani",
			"date": "2027-05-10",
			"start_time": "10:00",
			"location": "Gedung Balai Kartini"
		}
	}`, templateID)
	invCreateResp := templateFavoritesRequest(
		router,
		http.MethodPost,
		"/api/v1/invitations",
		invCreateBody,
		tokenPartner,
	)
	if invCreateResp.Code != http.StatusCreated {
		t.Fatalf("expected 201 on create invitation, got %d: %s", invCreateResp.Code, invCreateResp.Body.String())
	}
	var invCreateData struct {
		Data struct {
			Invitation struct {
				ID   int64  `json:"id"`
				Slug string `json:"slug"`
			} `json:"invitation"`
		} `json:"data"`
	}
	_ = json.Unmarshal(invCreateResp.Body.Bytes(), &invCreateData)
	invitationID := invCreateData.Data.Invitation.ID
	invitationSlug := invCreateData.Data.Invitation.Slug

	// 7. Partner updates content fields via PATCH /api/v1/invitations/:id/content
	patchContentBody := fmt.Sprintf(`{
		"fields": [
			{"field_id": %d, "value": "Budi & Ani"},
			{"field_id": %d, "value": "Bapak Hartono\n& Ibu Sri"},
			{"field_id": %d, "value": "2027-05-10T09:00:00+07:00"}
		]
	}`, heroCoupleFieldID, groomParentsFieldID, countdownFieldID)
	patchResp := templateFavoritesRequest(
		router,
		http.MethodPatch,
		fmt.Sprintf("/api/v1/invitations/%d/content", invitationID),
		patchContentBody,
		tokenPartner,
	)
	if patchResp.Code != http.StatusOK {
		t.Fatalf("expected 200 on patch content, got %d: %s", patchResp.Code, patchResp.Body.String())
	}

	// 8. Partner previews invitation -> verify rendered_html has updated values
	previewResp := templateFavoritesRequest(
		router,
		http.MethodGet,
		fmt.Sprintf("/api/v1/invitations/%d/preview", invitationID),
		"",
		tokenPartner,
	)
	if previewResp.Code != http.StatusOK {
		t.Fatalf("expected 200 on preview, got %d: %s", previewResp.Code, previewResp.Body.String())
	}

	var previewData struct {
		Data struct {
			Sections []struct {
				Type     string          `json:"type"`
				Settings json.RawMessage `json:"settings"`
			} `json:"sections"`
		} `json:"data"`
	}
	_ = json.Unmarshal(previewResp.Body.Bytes(), &previewData)

	// Check Hero rendered_html
	var heroSettings map[string]interface{}
	_ = json.Unmarshal(previewData.Data.Sections[0].Settings, &heroSettings)
	heroRendered, _ := heroSettings["rendered_html"].(string)
	if !strings.Contains(heroRendered, `<h1 class="ucx-hero__name">Budi &amp; Ani</h1>`) {
		t.Fatalf("expected Hero rendered_html to contain 'Budi &amp; Ani', got: %s", heroRendered)
	}

	// Check MEMPELAI rendered_html: Bride's parents must still be default, Groom's parents must be updated
	var couplesSettings map[string]interface{}
	_ = json.Unmarshal(previewData.Data.Sections[1].Settings, &couplesSettings)
	couplesRendered, _ := couplesSettings["rendered_html"].(string)
	if !strings.Contains(couplesRendered, `Bapak Nama Ayah<br>&amp; Ibu Nama Ibu`) {
		t.Fatalf("expected Bride's parents in MEMPELAI rendered_html to remain default, got: %s", couplesRendered)
	}
	if !strings.Contains(couplesRendered, `Bapak Hartono<br>&amp; Ibu Sri`) {
		t.Fatalf("expected Groom's parents in MEMPELAI rendered_html to be 'Bapak Hartono<br>&amp; Ibu Sri', got: %s", couplesRendered)
	}

	// Check Countdown rendered_html
	var cdSettings map[string]interface{}
	_ = json.Unmarshal(previewData.Data.Sections[2].Settings, &cdSettings)
	cdRendered, _ := cdSettings["rendered_html"].(string)
	if !strings.Contains(cdRendered, `data-target="2027-05-10T09:00:00+07:00"`) {
		t.Fatalf("expected Countdown rendered_html to contain updated data-target, got: %s", cdRendered)
	}

	// 9. Partner publishes invitation and Guest views GET /api/v1/public/invitations/:slug
	pubResp := templateFavoritesRequest(
		router,
		http.MethodPost,
		fmt.Sprintf("/api/v1/invitations/%d/publish", invitationID),
		"",
		tokenPartner,
	)
	if pubResp.Code != http.StatusOK {
		t.Fatalf("expected 200 on publish invitation, got %d: %s", pubResp.Code, pubResp.Body.String())
	}

	guestResp := templateFavoritesRequest(
		router,
		http.MethodGet,
		"/api/v1/public/invitations/"+invitationSlug,
		"",
		"",
	)
	if guestResp.Code != http.StatusOK {
		t.Fatalf("expected 200 on public invitation, got %d: %s", guestResp.Code, guestResp.Body.String())
	}
	if !strings.Contains(guestResp.Body.String(), "Budi \\u0026amp; Ani") && !strings.Contains(guestResp.Body.String(), "Budi &amp; Ani") {
		t.Fatalf("expected public invitation response to contain rendered 'Budi &amp; Ani', got: %s", guestResp.Body.String())
	}

	// 10. Designer exports JSON back via GET /api/v1/templates/:id/export-json
	exportResp := templateFavoritesRequest(
		router,
		http.MethodGet,
		fmt.Sprintf("/api/v1/templates/%d/export-json", templateID),
		"",
		tokenDesignerA,
	)
	if exportResp.Code != http.StatusOK {
		t.Fatalf("expected 200 on export-json, got %d: %s", exportResp.Code, exportResp.Body.String())
	}

	var exportedDoc handlers.ElementorExportDocument
	if err := json.Unmarshal(exportResp.Body.Bytes(), &exportedDoc); err != nil {
		t.Fatalf("decode exported Elementor JSON: %v", err)
	}
	if exportedDoc.Version != "0.4" || exportedDoc.Type != "page" || len(exportedDoc.Content) != 1 {
		t.Fatalf("unexpected exported document metadata: version=%q type=%q contentLen=%d", exportedDoc.Version, exportedDoc.Type, len(exportedDoc.Content))
	}
	if len(exportedDoc.Content[0].Elements) != 4 {
		t.Fatalf("expected 4 widget elements in exported JSON, got %d", len(exportedDoc.Content[0].Elements))
	}
}

func TestParseElementorTemplateJSON_PureUnit(t *testing.T) {
	sections, colors, err := handlers.ParseElementorTemplateJSON([]byte(sampleUichemyExportJSON))
	if err != nil {
		t.Fatalf("ParseElementorTemplateJSON failed: %v", err)
	}
	if len(sections) != 4 {
		t.Fatalf("expected 4 sections, got %d", len(sections))
	}
	if len(colors) == 0 {
		t.Fatalf("expected extracted colors from :root CSS, got empty")
	}

	// Test RenderSectionSettingsWithFields on Hero (slot-based) and MEMPELAI (raw_html parser-based)
	sec0Bytes, err := json.Marshal(sections[0].Settings)
	if err != nil {
		t.Fatalf("marshal section 0 settings: %v", err)
	}
	rendered0 := handlers.RenderSectionSettingsWithFields(sec0Bytes, map[string]string{
		"slot_0":           "PERNIKAHAN KAMI",
		"slot_1_image":     "https://cdn.inviteu.test/custom-hero.webp",
		"slot_2":           "Budi & Ani",
		"slot_3":           "MINGGU · 21 · 03 · 2027",
		"slot_4_link_text": "LIHAT UNDANGAN",
	})
	var sec0Map map[string]interface{}
	_ = json.Unmarshal(rendered0, &sec0Map)
	html0, _ := sec0Map["rendered_html"].(string)
	if !strings.Contains(html0, "PERNIKAHAN KAMI") ||
		!strings.Contains(html0, "https://cdn.inviteu.test/custom-hero.webp") ||
		!strings.Contains(html0, "Budi &amp; Ani") ||
		!strings.Contains(html0, "LIHAT UNDANGAN") {
		t.Fatalf("unexpected rendered_html for section 0: %s", html0)
	}

	// Test MEMPELAI (section 1) where two fields share identical default values
	sec1Bytes, err := json.Marshal(sections[1].Settings)
	if err != nil {
		t.Fatalf("marshal section 1 settings: %v", err)
	}
	fieldMap1 := make(map[string]string)
	for _, f := range sections[1].Fields {
		fieldMap1[f.FieldKey] = f.DefaultValue
	}
	// Override only the second couple's parents (text_7)
	fieldMap1["text_7"] = "Bapak Hartono\n& Ibu Sri"
	rendered1 := handlers.RenderSectionSettingsWithFields(sec1Bytes, fieldMap1)
	var sec1Map map[string]interface{}
	_ = json.Unmarshal(rendered1, &sec1Map)
	html1, _ := sec1Map["rendered_html"].(string)
	if !strings.Contains(html1, "Bapak Nama Ayah<br>&amp; Ibu Nama Ibu") {
		t.Fatalf("expected Bride parents to remain default in section 1: %s", html1)
	}
	if !strings.Contains(html1, "Bapak Hartono<br>&amp; Ibu Sri") {
		t.Fatalf("expected Groom parents to be updated in section 1: %s", html1)
	}
}

func TestTemplateStylesThemeAliasAndTierCatalog(t *testing.T) {
	pool := templateFavoritesTestPool(t)
	ctx := context.Background()

	// Ensure migrations 000051 (templates.tier) exists on inviteu_test
	_, err := pool.Exec(ctx, `
		ALTER TABLE templates ADD COLUMN IF NOT EXISTS tier SMALLINT;
	`)
	if err != nil {
		t.Fatalf("ensure templates.tier column in test DB: %v", err)
	}

	fixture := createTemplateWriteFixture(t, pool)
	router := setupInvitationTestEngine(pool).(*gin.Engine)
	handlers.MountTemplateJSONRoutes(router, pool, templateFavoritesTestJWTSecret)

	tokenDesignerA := templateFavoritesToken(t, fixture.designerA)

	// 1. Designer creates a template with "tier": 2 and "theme": "Modern Navy " + marker
	themeName := "Modern Navy " + fixture.marker
	createBody := fmt.Sprintf(`{
		"name": "Golden Elegance %s",
		"category_id": %d,
		"tier": 2,
		"theme": %q,
		"description": "Template dengan tema baru dan tier 2 oleh designer"
	}`, fixture.marker, fixture.categoryID, themeName)

	createResp := templateFavoritesRequest(
		router,
		http.MethodPost,
		"/api/v1/templates",
		createBody,
		tokenDesignerA,
	)
	if createResp.Code != http.StatusCreated {
		t.Fatalf("expected 201 Created for designer with tier and theme, got %d: %s", createResp.Code, createResp.Body.String())
	}

	var created struct {
		Data handlers.TemplateWriteResponse `json:"data"`
	}
	if err := json.Unmarshal(createResp.Body.Bytes(), &created); err != nil {
		t.Fatalf("decode create template response: %v", err)
	}
	if created.Data.Tier == nil || *created.Data.Tier != 2 {
		t.Fatalf("expected created tier = 2, got %v", created.Data.Tier)
	}
	if created.Data.Style == nil || *created.Data.Style != themeName {
		t.Fatalf("expected created style = %q, got %v", themeName, created.Data.Style)
	}

	// 2. Designer updates tier to 3 and theme to another custom theme via PATCH
	updatedTheme := "Classic Javanese " + fixture.marker
	patchBody := fmt.Sprintf(`{
		"tier": 3,
		"theme": %q
	}`, updatedTheme)
	patchResp := templateFavoritesRequest(
		router,
		http.MethodPatch,
		fmt.Sprintf("/api/v1/templates/%d", created.Data.ID),
		patchBody,
		tokenDesignerA,
	)
	if patchResp.Code != http.StatusOK {
		t.Fatalf("expected 200 OK on designer PATCH tier & theme, got %d: %s", patchResp.Code, patchResp.Body.String())
	}
	var patched struct {
		Data handlers.TemplateWriteResponse `json:"data"`
	}
	_ = json.Unmarshal(patchResp.Body.Bytes(), &patched)
	if patched.Data.Tier == nil || *patched.Data.Tier != 3 {
		t.Fatalf("expected patched tier = 3, got %v", patched.Data.Tier)
	}
	if patched.Data.Style == nil || *patched.Data.Style != updatedTheme {
		t.Fatalf("expected patched style = %q, got %v", updatedTheme, patched.Data.Style)
	}

	// 3. GET /api/v1/templates/styles?q=<marker> returns the newly created theme/style
	stylesResp := templateFavoritesRequest(
		router,
		http.MethodGet,
		"/api/v1/templates/styles?q="+fixture.marker,
		"",
		"",
	)
	if stylesResp.Code != http.StatusOK {
		t.Fatalf("expected 200 OK on GET /templates/styles, got %d: %s", stylesResp.Code, stylesResp.Body.String())
	}
	var stylesData struct {
		Data struct {
			Styles []string `json:"styles"`
		} `json:"data"`
	}
	_ = json.Unmarshal(stylesResp.Body.Bytes(), &stylesData)
	if len(stylesData.Data.Styles) != 1 || stylesData.Data.Styles[0] != updatedTheme {
		t.Fatalf("expected styles list [%q], got %+v", updatedTheme, stylesData.Data.Styles)
	}

	// 4. Publish template and verify GET /api/v1/templates?tier=3 and GET /api/v1/templates/:id return tier = 3
	_, err = pool.Exec(ctx, `UPDATE templates SET status = 'publish' WHERE id = $1`, created.Data.ID)
	if err != nil {
		t.Fatalf("publish template: %v", err)
	}

	catResp := templateFavoritesRequest(
		router,
		http.MethodGet,
		"/api/v1/templates?tier=3&q="+fixture.marker,
		"",
		"",
	)
	if catResp.Code != http.StatusOK {
		t.Fatalf("expected 200 OK on GET /templates?tier=3, got %d: %s", catResp.Code, catResp.Body.String())
	}
	var catData struct {
		Data struct {
			Templates []struct {
				ID    int64   `json:"id"`
				Style *string `json:"style"`
				Tier  *int16  `json:"tier"`
			} `json:"templates"`
		} `json:"data"`
	}
	_ = json.Unmarshal(catResp.Body.Bytes(), &catData)
	if len(catData.Data.Templates) != 1 || catData.Data.Templates[0].Tier == nil || *catData.Data.Templates[0].Tier != 3 {
		t.Fatalf("expected catalog item with tier=3, got %+v", catData.Data.Templates)
	}

	detailResp := templateFavoritesRequest(
		router,
		http.MethodGet,
		fmt.Sprintf("/api/v1/templates/%d", created.Data.ID),
		"",
		"",
	)
	if detailResp.Code != http.StatusOK {
		t.Fatalf("expected 200 OK on GET /templates/:id, got %d: %s", detailResp.Code, detailResp.Body.String())
	}
	var detailData struct {
		Data struct {
			Template struct {
				ID    int64   `json:"id"`
				Style *string `json:"style"`
				Tier  *int16  `json:"tier"`
			} `json:"template"`
		} `json:"data"`
	}
	_ = json.Unmarshal(detailResp.Body.Bytes(), &detailData)
	if detailData.Data.Template.Tier == nil || *detailData.Data.Template.Tier != 3 {
		t.Fatalf("expected detail template tier=3, got %+v", detailData.Data.Template)
	}
}
