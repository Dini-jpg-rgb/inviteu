package handlers_test

import (
	"bytes"
	"context"
	"crypto/rand"
	"crypto/sha512"
	"encoding/hex"
	"encoding/json"
	"fmt"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
	"time"

	"backend-golang/internal/handlers"
	"backend-golang/internal/middleware"
	"backend-golang/internal/payment"

	"github.com/gin-gonic/gin"
)

func signMidtransTestPayload(orderID, statusCode, grossAmount, serverKey string) string {
	sum := sha512.Sum512([]byte(orderID + statusCode + grossAmount + serverKey))
	return hex.EncodeToString(sum[:])
}

func TestPackageTierEntitlementAntiDowngradeAndUpgradeEndToEnd(t *testing.T) {
	pool := templateFavoritesTestPool(t)
	gin.SetMode(gin.TestMode)
	ctx := context.Background()

	// Temporarily provision migrations 000052 & 000053 columns if not yet applied on inviteu_test,
	// and restore them in t.Cleanup so other legacy tests are unaffected.
	var hasPkgTiersTable, hasOrderItemSnapCol, hasPartnerPkgTiersCol bool
	_ = pool.QueryRow(ctx, `
		SELECT
			EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = current_schema() AND table_name = 'package_template_tiers'),
			EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = current_schema() AND table_name = 'order_items' AND column_name = 'allowed_template_tiers_snapshot'),
			EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = current_schema() AND table_name = 'partner_packages' AND column_name = 'allowed_template_tiers')
	`).Scan(&hasPkgTiersTable, &hasOrderItemSnapCol, &hasPartnerPkgTiersCol)

	if !hasPkgTiersTable {
		if _, err := pool.Exec(ctx, `
			CREATE TABLE package_template_tiers (
				package_id BIGINT NOT NULL REFERENCES packages(id) ON DELETE CASCADE,
				template_tier SMALLINT NOT NULL CHECK (template_tier IN (1, 2, 3)),
				PRIMARY KEY (package_id, template_tier)
			)
		`); err != nil {
			t.Fatalf("create temp package_template_tiers: %v", err)
		}
		t.Cleanup(func() {
			_, _ = pool.Exec(context.Background(), `DROP TABLE IF EXISTS package_template_tiers`)
		})
	}
	if !hasOrderItemSnapCol {
		if _, err := pool.Exec(ctx, `ALTER TABLE order_items ADD COLUMN allowed_template_tiers_snapshot SMALLINT[]`); err != nil {
			t.Fatalf("add temp order_items.allowed_template_tiers_snapshot: %v", err)
		}
		t.Cleanup(func() {
			_, _ = pool.Exec(context.Background(), `ALTER TABLE order_items DROP COLUMN IF EXISTS allowed_template_tiers_snapshot`)
		})
	}
	if !hasPartnerPkgTiersCol {
		if _, err := pool.Exec(ctx, `ALTER TABLE partner_packages ADD COLUMN allowed_template_tiers SMALLINT[]`); err != nil {
			t.Fatalf("add temp partner_packages.allowed_template_tiers: %v", err)
		}
		t.Cleanup(func() {
			_, _ = pool.Exec(context.Background(), `ALTER TABLE partner_packages DROP COLUMN IF EXISTS allowed_template_tiers`)
		})
	}

	// Ensure templates.tier exists for test DB
	_, _ = pool.Exec(ctx, `ALTER TABLE templates ADD COLUMN IF NOT EXISTS tier SMALLINT`)

	randBytes := make([]byte, 6)
	if _, err := rand.Read(randBytes); err != nil {
		t.Fatalf("generate marker: %v", err)
	}
	marker := "tier-" + hex.EncodeToString(randBytes)

	serverKey := "SB-Mid-server-test-key-" + marker
	midtransClient, err := payment.NewMidtransClient(serverKey, false)
	if err != nil {
		t.Fatalf("new midtrans client: %v", err)
	}

	engine := gin.New()
	api := engine.Group("/api/v1")
	api.POST(
		"/orders",
		middleware.AuthRequired(pool, templateFavoritesTestJWTSecret),
		middleware.RequireRole("partner"),
		handlers.CreateOrder(pool),
	)
	api.POST(
		"/payments/midtrans/notification",
		handlers.MidtransNotification(pool, midtransClient),
	)
	api.POST(
		"/invitations",
		middleware.AuthRequired(pool, templateFavoritesTestJWTSecret),
		middleware.RequireRole("partner"),
		handlers.CreateInvitation(pool),
	)
	handlers.MountAdminWorkspaceRoutes(engine, pool, templateFavoritesTestJWTSecret)

	var (
		adminID    int64
		partnerID  int64
		categoryID int64
		tplTier1ID int64
		tplTier3ID int64
		pkgTier1ID int64
		pkgTier3ID int64
		createdOrd []int64
		createdInv []int64
	)

	t.Cleanup(func() {
		cleanCtx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
		defer cancel()
		if len(createdInv) > 0 {
			_, _ = pool.Exec(cleanCtx, `DELETE FROM invitation_events WHERE invitation_id = ANY($1)`, createdInv)
			_, _ = pool.Exec(cleanCtx, `DELETE FROM invitation_versions WHERE invitation_id = ANY($1)`, createdInv)
			_, _ = pool.Exec(cleanCtx, `DELETE FROM invitations WHERE id = ANY($1)`, createdInv)
		}
		_, _ = pool.Exec(cleanCtx, `DELETE FROM events WHERE user_id = $1`, partnerID)
		_, _ = pool.Exec(cleanCtx, `DELETE FROM partner_packages WHERE user_id = $1`, partnerID)
		if len(createdOrd) > 0 {
			_, _ = pool.Exec(cleanCtx, `DELETE FROM payments WHERE order_id = ANY($1)`, createdOrd)
			_, _ = pool.Exec(cleanCtx, `DELETE FROM invoices WHERE order_id = ANY($1)`, createdOrd)
			_, _ = pool.Exec(cleanCtx, `DELETE FROM order_items WHERE order_id = ANY($1)`, createdOrd)
			_, _ = pool.Exec(cleanCtx, `DELETE FROM orders WHERE id = ANY($1)`, createdOrd)
		}
		_, _ = pool.Exec(cleanCtx, `DELETE FROM package_template_tiers WHERE package_id = ANY($1)`, []int64{pkgTier1ID, pkgTier3ID})
		_, _ = pool.Exec(cleanCtx, `DELETE FROM packages WHERE id = ANY($1)`, []int64{pkgTier1ID, pkgTier3ID})
		_, _ = pool.Exec(cleanCtx, `DELETE FROM templates WHERE id = ANY($1)`, []int64{tplTier1ID, tplTier3ID})
		if categoryID > 0 {
			_, _ = pool.Exec(cleanCtx, `DELETE FROM template_categories WHERE id = $1`, categoryID)
		}
		_, _ = pool.Exec(cleanCtx, `DELETE FROM users WHERE id = ANY($1)`, []int64{adminID, partnerID})
	})

	err = pool.QueryRow(ctx, `
		INSERT INTO users (name, email, password, role, status)
		VALUES ($1, $2, 'hash', 'admin', 'active')
		RETURNING id
	`, "TierAdmin "+marker, "tadmin-"+marker+"@example.com").Scan(&adminID)
	if err != nil {
		t.Fatalf("insert admin: %v", err)
	}
	err = pool.QueryRow(ctx, `
		INSERT INTO users (name, email, password, role, status)
		VALUES ($1, $2, 'hash', 'partner', 'active')
		RETURNING id
	`, "TierPartner "+marker, "tpartner-"+marker+"@example.com").Scan(&partnerID)
	if err != nil {
		t.Fatalf("insert partner: %v", err)
	}
	err = pool.QueryRow(ctx, `
		INSERT INTO template_categories (name, slug)
		VALUES ($1, $2)
		RETURNING id
	`, "TierCat "+marker, "tcat-"+marker).Scan(&categoryID)
	if err != nil {
		t.Fatalf("insert category: %v", err)
	}
	err = pool.QueryRow(ctx, `
		INSERT INTO templates (designer_id, category_id, name, slug, status, tier)
		VALUES ($1, $2, $3, $4, 'publish', 1)
		RETURNING id
	`, adminID, categoryID, "Tpl Tier 1 "+marker, "tpl1-"+marker).Scan(&tplTier1ID)
	if err != nil {
		t.Fatalf("insert tplTier1: %v", err)
	}
	err = pool.QueryRow(ctx, `
		INSERT INTO templates (designer_id, category_id, name, slug, status, tier)
		VALUES ($1, $2, $3, $4, 'publish', 3)
		RETURNING id
	`, adminID, categoryID, "Tpl Tier 3 "+marker, "tpl3-"+marker).Scan(&tplTier3ID)
	if err != nil {
		t.Fatalf("insert tplTier3: %v", err)
	}

	// Create Package Tier 1 ([1]) and Package Tier 3 ([1, 2, 3])
	err = pool.QueryRow(ctx, `
		INSERT INTO packages (name, description, price, duration_months, invitation_quota, status)
		VALUES ($1, 'Tier 1 pkg', 100000, 6, 3, 'active')
		RETURNING id
	`, "Pkg Tier 1 "+marker).Scan(&pkgTier1ID)
	if err != nil {
		t.Fatalf("insert pkgTier1: %v", err)
	}
	_, err = pool.Exec(ctx, `INSERT INTO package_template_tiers (package_id, template_tier) VALUES ($1, 1)`, pkgTier1ID)
	if err != nil {
		t.Fatalf("insert pkgTier1 mapping: %v", err)
	}

	err = pool.QueryRow(ctx, `
		INSERT INTO packages (name, description, price, duration_months, invitation_quota, status)
		VALUES ($1, 'Tier 3 pkg', 300000, 12, 5, 'active')
		RETURNING id
	`, "Pkg Tier 3 "+marker).Scan(&pkgTier3ID)
	if err != nil {
		t.Fatalf("insert pkgTier3: %v", err)
	}
	for _, tierVal := range []int16{1, 2, 3} {
		_, err = pool.Exec(ctx, `INSERT INTO package_template_tiers (package_id, template_tier) VALUES ($1, $2)`, pkgTier3ID, tierVal)
		if err != nil {
			t.Fatalf("insert pkgTier3 mapping %d: %v", tierVal, err)
		}
	}

	partnerToken := templateFavoritesToken(t, partnerID)
	adminToken := templateFavoritesToken(t, adminID)

	settleOrderViaWebhook := func(orderID int64, orderNumber string, grossAmount string) {
		t.Helper()
		payNum := "PAY-" + orderNumber
		_, err := pool.Exec(ctx, `
			INSERT INTO payments (order_id, payment_number, payment_method, payment_provider, amount, status)
			VALUES ($1, $2, 'qris', 'midtrans', $3::numeric, 'pending')
		`, orderID, payNum, grossAmount)
		if err != nil {
			t.Fatalf("insert pending payment for %s: %v", orderNumber, err)
		}
		sig := signMidtransTestPayload(payNum, "200", grossAmount, serverKey)
		payload := map[string]string{
			"order_id":           payNum,
			"status_code":        "200",
			"gross_amount":       grossAmount,
			"signature_key":      sig,
			"transaction_id":     "tx-" + orderNumber,
			"transaction_status": "settlement",
			"payment_type":       "qris",
			"fraud_status":       "accept",
		}
		b, _ := json.Marshal(payload)
		req := httptest.NewRequest(http.MethodPost, "/api/v1/payments/midtrans/notification", bytes.NewReader(b))
		req.Header.Set("Content-Type", "application/json")
		w := httptest.NewRecorder()
		engine.ServeHTTP(w, req)
		if w.Code != http.StatusOK {
			t.Fatalf("expected 200 settling %s via webhook, got %d: %s", orderNumber, w.Code, w.Body.String())
		}
	}

	// 1. Partner buys Package Tier 1 -> CreateOrder + Midtrans settlement webhook
	ordBody := fmt.Sprintf(`{"items":[{"item_type":"package","item_reference_id":%d,"quantity":1}]}`, pkgTier1ID)
	req := httptest.NewRequest(http.MethodPost, "/api/v1/orders", strings.NewReader(ordBody))
	req.Header.Set("Authorization", "Bearer "+partnerToken)
	req.Header.Set("Content-Type", "application/json")
	w := httptest.NewRecorder()
	engine.ServeHTTP(w, req)
	if w.Code != http.StatusCreated {
		t.Fatalf("expected 201 creating Tier 1 order, got %d: %s", w.Code, w.Body.String())
	}
	var ord1Resp struct {
		Data struct {
			ID          int64  `json:"id"`
			OrderNumber string `json:"order_number"`
			Total       string `json:"total"`
		} `json:"data"`
	}
	_ = json.Unmarshal(w.Body.Bytes(), &ord1Resp)
	createdOrd = append(createdOrd, ord1Resp.Data.ID)

	settleOrderViaWebhook(ord1Resp.Data.ID, ord1Resp.Data.OrderNumber, ord1Resp.Data.Total)

	// 2. Partner with Tier 1 package tries to create invitation with Tier 3 template -> 403 Forbidden
	invTier3Body := fmt.Sprintf(`{
		"template_id": %d,
		"title": "Blocked VIP %s",
		"event": {"name": "Resepsi", "date": "2027-07-01"}
	}`, tplTier3ID, marker)
	req = httptest.NewRequest(http.MethodPost, "/api/v1/invitations", strings.NewReader(invTier3Body))
	req.Header.Set("Authorization", "Bearer "+partnerToken)
	req.Header.Set("Content-Type", "application/json")
	w = httptest.NewRecorder()
	engine.ServeHTTP(w, req)
	if w.Code != http.StatusForbidden || !strings.Contains(w.Body.String(), "template_tier_not_allowed") {
		t.Fatalf("expected 403 template_tier_not_allowed for Tier 1 partner using Tier 3 template, got %d: %s", w.Code, w.Body.String())
	}

	// 3. Partner with Tier 1 package creates invitation with Tier 1 template -> 201 Created
	invTier1Body := fmt.Sprintf(`{
		"template_id": %d,
		"title": "Allowed Basic %s",
		"event": {"name": "Resepsi", "date": "2027-07-01"}
	}`, tplTier1ID, marker)
	req = httptest.NewRequest(http.MethodPost, "/api/v1/invitations", strings.NewReader(invTier1Body))
	req.Header.Set("Authorization", "Bearer "+partnerToken)
	req.Header.Set("Content-Type", "application/json")
	w = httptest.NewRecorder()
	engine.ServeHTTP(w, req)
	if w.Code != http.StatusCreated {
		t.Fatalf("expected 201 for Tier 1 partner using Tier 1 template, got %d: %s", w.Code, w.Body.String())
	}
	var inv1Resp struct {
		Data struct {
			ID int64 `json:"id"`
		} `json:"data"`
	}
	_ = json.Unmarshal(w.Body.Bytes(), &inv1Resp)
	createdInv = append(createdInv, inv1Resp.Data.ID)

	// 4. Partner upgrades by buying Package Tier 3 -> 201 + webhook settlement
	ord3Body := fmt.Sprintf(`{"items":[{"item_type":"package","item_reference_id":%d,"quantity":1}]}`, pkgTier3ID)
	req = httptest.NewRequest(http.MethodPost, "/api/v1/orders", strings.NewReader(ord3Body))
	req.Header.Set("Authorization", "Bearer "+partnerToken)
	req.Header.Set("Content-Type", "application/json")
	w = httptest.NewRecorder()
	engine.ServeHTTP(w, req)
	if w.Code != http.StatusCreated {
		t.Fatalf("expected 201 upgrading to Tier 3 package, got %d: %s", w.Code, w.Body.String())
	}
	var ord3Resp struct {
		Data struct {
			ID          int64  `json:"id"`
			OrderNumber string `json:"order_number"`
			Total       string `json:"total"`
		} `json:"data"`
	}
	_ = json.Unmarshal(w.Body.Bytes(), &ord3Resp)
	createdOrd = append(createdOrd, ord3Resp.Data.ID)

	settleOrderViaWebhook(ord3Resp.Data.ID, ord3Resp.Data.OrderNumber, ord3Resp.Data.Total)

	// Verify old Tier 1 partner_packages row was automatically upgraded to include Tier 3
	var upgradedOldTiers []int16
	err = pool.QueryRow(ctx, `
		SELECT allowed_template_tiers
		FROM partner_packages
		WHERE order_id = $1
	`, ord1Resp.Data.ID).Scan(&upgradedOldTiers)
	if err != nil {
		t.Fatalf("verify upgraded old partner_package tiers: %v", err)
	}
	if len(upgradedOldTiers) != 3 || upgradedOldTiers[0] != 1 || upgradedOldTiers[1] != 2 || upgradedOldTiers[2] != 3 {
		t.Fatalf("expected old Tier 1 package to auto-upgrade to [1 2 3], got %v", upgradedOldTiers)
	}

	// 5. After upgrading to Tier 3, Partner can now use Tier 3 template -> 201 Created
	req = httptest.NewRequest(http.MethodPost, "/api/v1/invitations", strings.NewReader(invTier3Body))
	req.Header.Set("Authorization", "Bearer "+partnerToken)
	req.Header.Set("Content-Type", "application/json")
	w = httptest.NewRecorder()
	engine.ServeHTTP(w, req)
	if w.Code != http.StatusCreated {
		t.Fatalf("expected 201 for upgraded Tier 3 partner using Tier 3 template, got %d: %s", w.Code, w.Body.String())
	}
	var inv3Resp struct {
		Data struct {
			ID int64 `json:"id"`
		} `json:"data"`
	}
	_ = json.Unmarshal(w.Body.Bytes(), &inv3Resp)
	createdInv = append(createdInv, inv3Resp.Data.ID)

	// 6. Lock Anti-Downgrade (PRD Bab 4.2): Partner with active Tier 3 quota tries to buy Tier 1 -> 409 Conflict
	req = httptest.NewRequest(http.MethodPost, "/api/v1/orders", strings.NewReader(ordBody))
	req.Header.Set("Authorization", "Bearer "+partnerToken)
	req.Header.Set("Content-Type", "application/json")
	w = httptest.NewRecorder()
	engine.ServeHTTP(w, req)
	if w.Code != http.StatusConflict || !strings.Contains(w.Body.String(), "package_downgrade_not_allowed") {
		t.Fatalf("expected 409 package_downgrade_not_allowed when downgrading to Tier 1, got %d: %s", w.Code, w.Body.String())
	}

	// 7. Admin Dashboard Summary shows tier_breakdown for Tier 1 and Tier 3
	today := time.Now().UTC().Format("2006-01-02")
	reqDash := httptest.NewRequest(http.MethodGet, fmt.Sprintf("/api/v1/admin/dashboard/summary?start_date=%s&end_date=%s", today, today), nil)
	reqDash.Header.Set("Authorization", "Bearer "+adminToken)
	w = httptest.NewRecorder()
	engine.ServeHTTP(w, reqDash)
	if w.Code != http.StatusOK {
		t.Fatalf("expected 200 dashboard summary, got %d: %s", w.Code, w.Body.String())
	}
	var dashResp struct {
		Data struct {
			Financial struct {
				TierBreakdown []handlers.AdminTierBreakdownItem `json:"tier_breakdown"`
			} `json:"financial"`
		} `json:"data"`
	}
	if err := json.Unmarshal(w.Body.Bytes(), &dashResp); err != nil {
		t.Fatalf("unmarshal dashboard summary: %v", err)
	}
	if len(dashResp.Data.Financial.TierBreakdown) != 3 {
		t.Fatalf("expected 3 tier breakdown buckets, got %d", len(dashResp.Data.Financial.TierBreakdown))
	}
	if dashResp.Data.Financial.TierBreakdown[0].TransactionsCount < 1 || dashResp.Data.Financial.TierBreakdown[2].TransactionsCount < 1 {
		t.Fatalf("expected Tier 1 and Tier 3 transactions in tier_breakdown, got %+v", dashResp.Data.Financial.TierBreakdown)
	}
}
