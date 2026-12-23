package handlers_test

import (
	"bytes"
	"context"
	"crypto/rand"
	"encoding/base64"
	"encoding/hex"
	"encoding/json"
	"fmt"
	"mime/multipart"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
	"time"

	"backend-golang/internal/handlers"

	"github.com/gin-gonic/gin"
)

// 1x1 transparent PNG
const testCatalogPNGBase64 = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII="

func TestCatalogEndToEndFlow(t *testing.T) {
	pool := templateFavoritesTestPool(t)
	gin.SetMode(gin.TestMode)
	ctx := context.Background()

	randBytes := make([]byte, 5)
	if _, err := rand.Read(randBytes); err != nil {
		t.Fatalf("generate marker: %v", err)
	}
	marker := "cat-" + hex.EncodeToString(randBytes)

	engine := gin.New()
	handlers.MountCatalogRoutes(engine, pool, templateFavoritesTestJWTSecret)

	var (
		adminID          int64
		partnerOwnedID   int64
		partnerOtherID   int64
		designerID       int64
		packageID        int64
		partnerPackageID int64
		categoryID       int64
		tplTier1ID       int64
		tplTier3ID       int64
		catalogID        int64
		orderID          int64
	)

	t.Cleanup(func() {
		cleanCtx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
		defer cancel()
		if orderID > 0 {
			_, _ = pool.Exec(cleanCtx, `DELETE FROM client_catalog_orders WHERE id = $1`, orderID)
		}
		if catalogID > 0 {
			if adminID > 0 {
				tok := templateFavoritesToken(t, adminID)
				_ = templateFavoritesRequest(engine, http.MethodDelete, fmt.Sprintf("/api/v1/admin/catalogs/%d", catalogID), "", tok)
			}
			_, _ = pool.Exec(cleanCtx, `DELETE FROM package_catalogs WHERE id = $1`, catalogID)
		}
		if partnerPackageID > 0 {
			_, _ = pool.Exec(cleanCtx, `DELETE FROM partner_packages WHERE id = $1`, partnerPackageID)
		}
		if packageID > 0 {
			_, _ = pool.Exec(cleanCtx, `DELETE FROM package_template_tiers WHERE package_id = $1`, packageID)
			_, _ = pool.Exec(cleanCtx, `DELETE FROM packages WHERE id = $1`, packageID)
		}
		for _, tid := range []int64{tplTier1ID, tplTier3ID} {
			if tid > 0 {
				_, _ = pool.Exec(cleanCtx, `DELETE FROM templates WHERE id = $1`, tid)
			}
		}
		if categoryID > 0 {
			_, _ = pool.Exec(cleanCtx, `DELETE FROM template_categories WHERE id = $1`, categoryID)
		}
		_, _ = pool.Exec(cleanCtx, `DELETE FROM users WHERE id = ANY($1)`, []int64{adminID, partnerOwnedID, partnerOtherID, designerID})
	})

	// Seed users
	if err := pool.QueryRow(ctx,
		`INSERT INTO users (name, email, role, status) VALUES ($1, $2, 'admin', 'active') RETURNING id`,
		"Admin "+marker, marker+"-admin@example.test",
	).Scan(&adminID); err != nil {
		t.Fatalf("seed admin: %v", err)
	}
	if err := pool.QueryRow(ctx,
		`INSERT INTO users (name, email, phone, role, status) VALUES ($1, $2, '081234567890', 'partner', 'active') RETURNING id`,
		"Partner A "+marker, marker+"-partner-a@example.test",
	).Scan(&partnerOwnedID); err != nil {
		t.Fatalf("seed partner A: %v", err)
	}
	if err := pool.QueryRow(ctx,
		`INSERT INTO users (name, email, role, status) VALUES ($1, $2, 'partner', 'active') RETURNING id`,
		"Partner B "+marker, marker+"-partner-b@example.test",
	).Scan(&partnerOtherID); err != nil {
		t.Fatalf("seed partner B: %v", err)
	}
	if err := pool.QueryRow(ctx,
		`INSERT INTO users (name, email, role, status) VALUES ($1, $2, 'designer', 'active') RETURNING id`,
		"Designer "+marker, marker+"-designer@example.test",
	).Scan(&designerID); err != nil {
		t.Fatalf("seed designer: %v", err)
	}

	// Seed package (allows only Tier 1) and grant it to Partner A only
	if err := pool.QueryRow(ctx,
		`INSERT INTO packages (name, description, price, invitation_quota, status) VALUES ($1, 'Paket test katalog', 150000, 10, 'active') RETURNING id`,
		"Paket Basic "+marker,
	).Scan(&packageID); err != nil {
		t.Fatalf("seed package: %v", err)
	}
	if _, err := pool.Exec(ctx, `INSERT INTO package_template_tiers (package_id, template_tier) VALUES ($1, 1)`, packageID); err != nil {
		t.Fatalf("seed package tier: %v", err)
	}
	if err := pool.QueryRow(ctx,
		`INSERT INTO partner_packages (user_id, package_id, invitation_quota, invitation_used, status, allowed_template_tiers)
		 VALUES ($1, $2, 10, 0, 'active', ARRAY[1]::smallint[]) RETURNING id`,
		partnerOwnedID, packageID,
	).Scan(&partnerPackageID); err != nil {
		t.Fatalf("seed partner_packages: %v", err)
	}

	// Seed category and 2 published templates (Tier 1 allowed, Tier 3 disallowed for this package)
	if err := pool.QueryRow(ctx,
		`INSERT INTO template_categories (name, slug) VALUES ($1, $2) RETURNING id`,
		"Cat "+marker, marker+"-cat",
	).Scan(&categoryID); err != nil {
		t.Fatalf("seed category: %v", err)
	}
	if err := pool.QueryRow(ctx,
		`INSERT INTO templates (category_id, designer_id, name, slug, price, tier, status) VALUES ($1, $2, $3, $4, 0, 1, 'publish') RETURNING id`,
		categoryID, designerID, "Template Basic "+marker, marker+"-tpl-t1",
	).Scan(&tplTier1ID); err != nil {
		t.Fatalf("seed tier1 template: %v", err)
	}
	if err := pool.QueryRow(ctx,
		`INSERT INTO templates (category_id, designer_id, name, slug, price, tier, status) VALUES ($1, $2, $3, $4, 0, 3, 'publish') RETURNING id`,
		categoryID, designerID, "Template Pro "+marker, marker+"-tpl-t3",
	).Scan(&tplTier3ID); err != nil {
		t.Fatalf("seed tier3 template: %v", err)
	}

	adminToken := templateFavoritesToken(t, adminID)
	partnerAToken := templateFavoritesToken(t, partnerOwnedID)
	partnerBToken := templateFavoritesToken(t, partnerOtherID)

	// 1. Admin creates catalog with uploaded PNG flyer
	pngBytes, err := base64.StdEncoding.DecodeString(testCatalogPNGBase64)
	if err != nil {
		t.Fatalf("decode test png: %v", err)
	}
	var mpBuf bytes.Buffer
	mw := multipart.NewWriter(&mpBuf)
	_ = mw.WriteField("name", "Katalog Wedding "+marker)
	_ = mw.WriteField("description", "Katalog flyer promo paket basic")
	_ = mw.WriteField("package_id", fmt.Sprintf("%d", packageID))
	fw, err := mw.CreateFormFile("flyer", "flyer-test.png")
	if err != nil {
		t.Fatalf("create form file: %v", err)
	}
	_, _ = fw.Write(pngBytes)
	_ = mw.Close()

	reqCreate := httptest.NewRequest(http.MethodPost, "/api/v1/admin/catalogs", &mpBuf)
	reqCreate.Header.Set("Content-Type", mw.FormDataContentType())
	reqCreate.Header.Set("Authorization", "Bearer "+adminToken)
	wCreate := httptest.NewRecorder()
	engine.ServeHTTP(wCreate, reqCreate)
	if wCreate.Code != http.StatusCreated {
		t.Fatalf("expected 201 create catalog, got %d: %s", wCreate.Code, wCreate.Body.String())
	}

	var createResp struct {
		Success bool `json:"success"`
		Data    struct {
			Catalog handlers.CatalogResponse `json:"catalog"`
		} `json:"data"`
	}
	if err := json.Unmarshal(wCreate.Body.Bytes(), &createResp); err != nil {
		t.Fatalf("parse create response: %v", err)
	}
	catalogID = createResp.Data.Catalog.ID
	catalogSlug := createResp.Data.Catalog.Slug
	if catalogID <= 0 || catalogSlug == "" {
		t.Fatalf("expected valid catalog id & slug, got %+v", createResp.Data.Catalog)
	}
	if createResp.Data.Catalog.FlyerURL == nil || !strings.Contains(*createResp.Data.Catalog.FlyerURL, fmt.Sprintf("/api/v1/catalogs/%d/flyer", catalogID)) {
		t.Fatalf("expected flyer_url pointing to local flyer endpoint, got %v", createResp.Data.Catalog.FlyerURL)
	}

	// 2. Creating a second catalog for the same package must return 409 Conflict
	dupBody := fmt.Sprintf(`{"name":"Dup %s","package_id":%d}`, marker, packageID)
	wDup := templateFavoritesRequest(engine, http.MethodPost, "/api/v1/admin/catalogs", dupBody, adminToken)
	if wDup.Code != http.StatusConflict {
		t.Fatalf("expected 409 for duplicate package catalog, got %d: %s", wDup.Code, wDup.Body.String())
	}

	// 3. Public flyer serving returns 200 image/png
	wFlyer := templateFavoritesRequest(engine, http.MethodGet, fmt.Sprintf("/api/v1/catalogs/%d/flyer", catalogID), "", "")
	if wFlyer.Code != http.StatusOK {
		t.Fatalf("expected 200 serving flyer, got %d: %s", wFlyer.Code, wFlyer.Body.String())
	}

	// 4. Partner A (owns package) sees is_unlocked=true & share_path; Partner B sees is_unlocked=false
	wPartnerA := templateFavoritesRequest(engine, http.MethodGet, "/api/v1/partner/catalogs", "", partnerAToken)
	if wPartnerA.Code != http.StatusOK {
		t.Fatalf("expected 200 partner A catalogs, got %d: %s", wPartnerA.Code, wPartnerA.Body.String())
	}
	if !strings.Contains(wPartnerA.Body.String(), fmt.Sprintf("/katalog/%d/%s", partnerOwnedID, catalogSlug)) {
		t.Fatalf("expected Partner A share_path to be unlocked, body=%s", wPartnerA.Body.String())
	}

	wPartnerB := templateFavoritesRequest(engine, http.MethodGet, "/api/v1/partner/catalogs?owned_only=true", "", partnerBToken)
	if wPartnerB.Code != http.StatusOK {
		t.Fatalf("expected 200 partner B catalogs, got %d", wPartnerB.Code)
	}
	if strings.Contains(wPartnerB.Body.String(), catalogSlug) {
		t.Fatalf("expected Partner B NOT to see unowned catalog when owned_only=true")
	}

	// 5. Public catalog for Partner B (doesn't own package) must return 404
	wPubB := templateFavoritesRequest(engine, http.MethodGet, fmt.Sprintf("/api/v1/public/catalogs/%d/%s", partnerOtherID, catalogSlug), "", "")
	if wPubB.Code != http.StatusNotFound {
		t.Fatalf("expected 404 for unowned partner link, got %d: %s", wPubB.Code, wPubB.Body.String())
	}

	// 6. Public catalog for Partner A returns flyer, partner info (no email), Tier 1 templates only, and WA note
	wPubA := templateFavoritesRequest(engine, http.MethodGet, fmt.Sprintf("/api/v1/public/catalogs/%d/%s", partnerOwnedID, catalogSlug), "", "")
	if wPubA.Code != http.StatusOK {
		t.Fatalf("expected 200 public catalog for Partner A, got %d: %s", wPubA.Code, wPubA.Body.String())
	}
	pubBody := wPubA.Body.String()
	if strings.Contains(pubBody, "@example.test") {
		t.Fatalf("public catalog leaked partner email!")
	}
	if !strings.Contains(pubBody, marker+"-tpl-t1") {
		t.Fatalf("expected Tier 1 template in public catalog response")
	}
	if strings.Contains(pubBody, marker+"-tpl-t3") {
		t.Fatalf("expected Tier 3 template NOT to appear in Tier 1 package catalog")
	}
	if !strings.Contains(pubBody, "WhatsApp") {
		t.Fatalf("expected WhatsApp order note in public catalog response")
	}

	// 7. Client submitting Tier 3 template (outside package tier) must be rejected 400
	badOrderPayload := fmt.Sprintf(`{
		"template_id": %d,
		"client_name": "Rina",
		"client_contact": "081999888777",
		"bride_name": "Rina Putri",
		"groom_name": "Andi Pratama",
		"event_date": "2027-04-12",
		"event_location": "Denpasar, Bali"
	}`, tplTier3ID)
	wBadOrder := templateFavoritesRequest(engine, http.MethodPost, fmt.Sprintf("/api/v1/public/catalogs/%d/%s/orders", partnerOwnedID, catalogSlug), badOrderPayload, "")
	if wBadOrder.Code != http.StatusBadRequest {
		t.Fatalf("expected 400 for out-of-tier template, got %d: %s", wBadOrder.Code, wBadOrder.Body.String())
	}

	// 8. Client submits valid order with Tier 1 template -> 201 Created
	validOrderPayload := fmt.Sprintf(`{
		"template_id": %d,
		"client_name": "Rina Putri",
		"client_contact": "081999888777",
		"bride_name": "Rina Putri",
		"groom_name": "Andi Pratama",
		"event_date": "2027-04-12",
		"event_location": "Gedung Ksirarnawa, Denpasar"
	}`, tplTier1ID)
	wOrder := templateFavoritesRequest(engine, http.MethodPost, fmt.Sprintf("/api/v1/public/catalogs/%d/%s/orders", partnerOwnedID, catalogSlug), validOrderPayload, "")
	if wOrder.Code != http.StatusCreated {
		t.Fatalf("expected 201 submitting client order, got %d: %s", wOrder.Code, wOrder.Body.String())
	}
	var orderResp struct {
		Success bool `json:"success"`
		Data    struct {
			Order handlers.ClientCatalogOrderResponse `json:"order"`
		} `json:"data"`
	}
	if err := json.Unmarshal(wOrder.Body.Bytes(), &orderResp); err != nil {
		t.Fatalf("parse order response: %v", err)
	}
	orderID = orderResp.Data.Order.ID
	if orderID <= 0 || orderResp.Data.Order.Status != "new" {
		t.Fatalf("unexpected order response: %+v", orderResp.Data.Order)
	}

	// 9. Partner A sees order in GET /partner/catalog-orders and updates status to 'contacted'
	wListA := templateFavoritesRequest(engine, http.MethodGet, "/api/v1/partner/catalog-orders", "", partnerAToken)
	if wListA.Code != http.StatusOK || !strings.Contains(wListA.Body.String(), orderResp.Data.Order.OrderCode) {
		t.Fatalf("expected Partner A to see order %s, got %d: %s", orderResp.Data.Order.OrderCode, wListA.Code, wListA.Body.String())
	}

	wPatchA := templateFavoritesRequest(engine, http.MethodPatch, fmt.Sprintf("/api/v1/partner/catalog-orders/%d/status", orderID), `{"status":"contacted"}`, partnerAToken)
	if wPatchA.Code != http.StatusOK {
		t.Fatalf("expected 200 updating order status, got %d: %s", wPatchA.Code, wPatchA.Body.String())
	}

	// 10. Partner B cannot view or update Partner A's order (404 isolation)
	wGetB := templateFavoritesRequest(engine, http.MethodGet, fmt.Sprintf("/api/v1/partner/catalog-orders/%d", orderID), "", partnerBToken)
	if wGetB.Code != http.StatusNotFound {
		t.Fatalf("expected 404 isolation for Partner B get, got %d", wGetB.Code)
	}
	wPatchB := templateFavoritesRequest(engine, http.MethodPatch, fmt.Sprintf("/api/v1/partner/catalog-orders/%d/status", orderID), `{"status":"cancelled"}`, partnerBToken)
	if wPatchB.Code != http.StatusNotFound {
		t.Fatalf("expected 404 isolation for Partner B patch, got %d", wPatchB.Code)
	}

	// 11. Admin cannot delete catalog that already has orders (409), must deactivate instead
	wDel := templateFavoritesRequest(engine, http.MethodDelete, fmt.Sprintf("/api/v1/admin/catalogs/%d", catalogID), "", adminToken)
	if wDel.Code != http.StatusConflict {
		t.Fatalf("expected 409 deleting catalog with existing orders, got %d: %s", wDel.Code, wDel.Body.String())
	}

	wDeactivate := templateFavoritesRequest(engine, http.MethodPatch, fmt.Sprintf("/api/v1/admin/catalogs/%d", catalogID), `{"status":"inactive"}`, adminToken)
	if wDeactivate.Code != http.StatusOK {
		t.Fatalf("expected 200 deactivating catalog, got %d: %s", wDeactivate.Code, wDeactivate.Body.String())
	}
}
