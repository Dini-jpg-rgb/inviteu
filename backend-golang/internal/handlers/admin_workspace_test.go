package handlers_test

import (
	"bytes"
	"context"
	"crypto/rand"
	"encoding/csv"
	"encoding/hex"
	"encoding/json"
	"fmt"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
	"time"

	"backend-golang/internal/handlers"

	"github.com/gin-gonic/gin"
)

func TestAdminWorkspaceEndToEnd(t *testing.T) {
	pool := templateFavoritesTestPool(t)
	gin.SetMode(gin.TestMode)
	ctx := context.Background()

	randBytes := make([]byte, 6)
	if _, err := rand.Read(randBytes); err != nil {
		t.Fatalf("generate marker: %v", err)
	}
	marker := "adm-" + hex.EncodeToString(randBytes)

	engine := gin.New()
	handlers.MountAdminWorkspaceRoutes(engine, pool, templateFavoritesTestJWTSecret)

	var (
		adminID      int64
		partnerA     int64
		partnerB     int64
		categoryID   int64
		tplReviewID  int64
		orderPaidPkg int64
		orderPaidAdd int64
		orderPrev    int64
		orderPending int64
	)

	t.Cleanup(func() {
		cleanCtx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
		defer cancel()
		orderIDs := []int64{orderPaidPkg, orderPaidAdd, orderPrev, orderPending}
		_, _ = pool.Exec(cleanCtx, `DELETE FROM payments WHERE order_id = ANY($1)`, orderIDs)
		_, _ = pool.Exec(cleanCtx, `DELETE FROM invoices WHERE order_id = ANY($1)`, orderIDs)
		_, _ = pool.Exec(cleanCtx, `DELETE FROM order_items WHERE order_id = ANY($1)`, orderIDs)
		_, _ = pool.Exec(cleanCtx, `DELETE FROM orders WHERE id = ANY($1)`, orderIDs)
		if tplReviewID > 0 {
			_, _ = pool.Exec(cleanCtx, `DELETE FROM templates WHERE id = $1`, tplReviewID)
		}
		if categoryID > 0 {
			_, _ = pool.Exec(cleanCtx, `DELETE FROM template_categories WHERE id = $1`, categoryID)
		}
		_, _ = pool.Exec(cleanCtx, `DELETE FROM users WHERE id = ANY($1)`, []int64{adminID, partnerA, partnerB})
	})

	// Seed admin & two partners (Partner B has formula-injection prefix in name to test CSV sanitization)
	err := pool.QueryRow(ctx, `
		INSERT INTO users (name, email, password, role, status)
		VALUES ($1, $2, 'hash', 'admin', 'active')
		RETURNING id
	`, "Admin "+marker, "admin-"+marker+"@example.com").Scan(&adminID)
	if err != nil {
		t.Fatalf("insert admin: %v", err)
	}
	err = pool.QueryRow(ctx, `
		INSERT INTO users (name, email, password, role, status)
		VALUES ($1, $2, 'hash', 'partner', 'active')
		RETURNING id
	`, "Partner Alpha "+marker, "pa-"+marker+"@example.com").Scan(&partnerA)
	if err != nil {
		t.Fatalf("insert partnerA: %v", err)
	}
	err = pool.QueryRow(ctx, `
		INSERT INTO users (name, email, password, role, status)
		VALUES ($1, $2, 'hash', 'partner', 'inactive')
		RETURNING id
	`, "=Partner Beta "+marker, "pb-"+marker+"@example.com").Scan(&partnerB)
	if err != nil {
		t.Fatalf("insert partnerB: %v", err)
	}

	// Seed 1 pending-review template to verify operational KPI
	err = pool.QueryRow(ctx, `
		INSERT INTO template_categories (name, slug)
		VALUES ($1, $2)
		RETURNING id
	`, "AdmCat "+marker, "admcat-"+marker).Scan(&categoryID)
	if err != nil {
		t.Fatalf("insert category: %v", err)
	}
	err = pool.QueryRow(ctx, `
		INSERT INTO templates (designer_id, category_id, name, slug, status)
		VALUES ($1, $2, $3, $4, 'need_review')
		RETURNING id
	`, adminID, categoryID, "ReviewTpl "+marker, "revtpl-"+marker).Scan(&tplReviewID)
	if err != nil {
		t.Fatalf("insert review template: %v", err)
	}

	// Use an isolated date window in the future-free past (e.g. 2024-05-01..2024-05-10)
	// so existing test rows don't interfere with exact financial calculations.
	currDate1 := time.Date(2024, 5, 3, 10, 0, 0, 0, time.UTC)
	currDate2 := time.Date(2024, 5, 5, 14, 0, 0, 0, time.UTC)
	prevDate := time.Date(2024, 4, 25, 12, 0, 0, 0, time.UTC)

	// Paid Package Order (Rp 200,000) in current window for Partner A
	err = pool.QueryRow(ctx, `
		INSERT INTO orders (user_id, order_number, subtotal, discount, total, status, created_at, updated_at)
		VALUES ($1, $2, 200000, 0, 200000, 'paid', $3, $3)
		RETURNING id
	`, partnerA, "ORD-PKG-"+marker, currDate1).Scan(&orderPaidPkg)
	if err != nil {
		t.Fatalf("insert orderPaidPkg: %v", err)
	}
	_, err = pool.Exec(ctx, `
		INSERT INTO order_items (order_id, item_type, item_name, quantity, unit_price, subtotal, created_at, updated_at)
		VALUES ($1, 'package', 'Paket Gold', 1, 200000, 200000, $2, $2)
	`, orderPaidPkg, currDate1)
	if err != nil {
		t.Fatalf("insert item pkg: %v", err)
	}
	_, err = pool.Exec(ctx, `
		INSERT INTO payments (order_id, payment_number, payment_method, payment_provider, amount, status, paid_at, created_at, updated_at)
		VALUES ($1, $2, 'qris', 'midtrans', 200000, 'paid', $3, $3, $3)
	`, orderPaidPkg, "PAY-PKG-"+marker, currDate1)
	if err != nil {
		t.Fatalf("insert payment pkg: %v", err)
	}
	_, err = pool.Exec(ctx, `
		INSERT INTO invoices (order_id, invoice_number, issued_at, subtotal, discount, tax_amount, total, status, created_at, updated_at)
		VALUES ($1, $2, $3, 200000, 0, 0, 200000, 'paid', $3, $3)
	`, orderPaidPkg, "INV-PKG-"+marker, currDate1)
	if err != nil {
		t.Fatalf("insert invoice pkg: %v", err)
	}

	// Paid Add-on Order (Rp 50,000) in current window for Partner B
	err = pool.QueryRow(ctx, `
		INSERT INTO orders (user_id, order_number, subtotal, discount, total, status, created_at, updated_at)
		VALUES ($1, $2, 50000, 0, 50000, 'paid', $3, $3)
		RETURNING id
	`, partnerB, "ORD-ADD-"+marker, currDate2).Scan(&orderPaidAdd)
	if err != nil {
		t.Fatalf("insert orderPaidAdd: %v", err)
	}
	_, err = pool.Exec(ctx, `
		INSERT INTO order_items (order_id, item_type, item_name, quantity, unit_price, subtotal, created_at, updated_at)
		VALUES ($1, 'addon', 'Video Greeting', 1, 50000, 50000, $2, $2)
	`, orderPaidAdd, currDate2)
	if err != nil {
		t.Fatalf("insert item addon: %v", err)
	}
	_, err = pool.Exec(ctx, `
		INSERT INTO payments (order_id, payment_number, payment_method, payment_provider, amount, status, paid_at, created_at, updated_at)
		VALUES ($1, $2, 'bank_transfer', 'midtrans', 50000, 'paid', $3, $3, $3)
	`, orderPaidAdd, "PAY-ADD-"+marker, currDate2)
	if err != nil {
		t.Fatalf("insert payment addon: %v", err)
	}

	// Previous Period Paid Order (Rp 100,000) -> revenue growth should be +150%
	err = pool.QueryRow(ctx, `
		INSERT INTO orders (user_id, order_number, subtotal, discount, total, status, created_at, updated_at)
		VALUES ($1, $2, 100000, 0, 100000, 'paid', $3, $3)
		RETURNING id
	`, partnerA, "ORD-PREV-"+marker, prevDate).Scan(&orderPrev)
	if err != nil {
		t.Fatalf("insert orderPrev: %v", err)
	}
	_, err = pool.Exec(ctx, `
		INSERT INTO order_items (order_id, item_type, item_name, quantity, unit_price, subtotal, created_at, updated_at)
		VALUES ($1, 'package', 'Paket Silver', 1, 100000, 100000, $2, $2)
	`, orderPrev, prevDate)
	if err != nil {
		t.Fatalf("insert item prev: %v", err)
	}
	_, err = pool.Exec(ctx, `
		INSERT INTO payments (order_id, payment_number, payment_method, payment_provider, amount, status, paid_at, created_at, updated_at)
		VALUES ($1, $2, 'qris', 'midtrans', 100000, 'paid', $3, $3, $3)
	`, orderPrev, "PAY-PREV-"+marker, prevDate)
	if err != nil {
		t.Fatalf("insert payment prev: %v", err)
	}

	// Pending Order in current window (should NOT be counted in paid revenue, SHOULD appear in transactions list)
	err = pool.QueryRow(ctx, `
		INSERT INTO orders (user_id, order_number, subtotal, discount, total, status, created_at, updated_at)
		VALUES ($1, $2, 75000, 0, 75000, 'pending', $3, $3)
		RETURNING id
	`, partnerB, "ORD-PEND-"+marker, currDate2).Scan(&orderPending)
	if err != nil {
		t.Fatalf("insert orderPending: %v", err)
	}
	_, err = pool.Exec(ctx, `
		INSERT INTO order_items (order_id, item_type, item_name, quantity, unit_price, subtotal, created_at, updated_at)
		VALUES ($1, 'package', 'Paket Bronze', 1, 75000, 75000, $2, $2)
	`, orderPending, currDate2)
	if err != nil {
		t.Fatalf("insert item pending: %v", err)
	}

	adminToken := templateFavoritesToken(t, adminID)
	partnerToken := templateFavoritesToken(t, partnerA)

	// 1. Auth & Role RBAC checks
	w := httptest.NewRecorder()
	engine.ServeHTTP(w, httptest.NewRequest(http.MethodGet, "/api/v1/admin/dashboard/summary", nil))
	if w.Code != http.StatusUnauthorized {
		t.Fatalf("expected 401 without token, got %d", w.Code)
	}

	reqPartner := httptest.NewRequest(http.MethodGet, "/api/v1/admin/dashboard/summary", nil)
	reqPartner.Header.Set("Authorization", "Bearer "+partnerToken)
	w = httptest.NewRecorder()
	engine.ServeHTTP(w, reqPartner)
	if w.Code != http.StatusForbidden {
		t.Fatalf("expected 403 for partner role on admin endpoint, got %d", w.Code)
	}

	// 2. Dashboard Summary (2024-05-01 .. 2024-05-10 -> previous 2024-04-21 .. 2024-04-30)
	reqSummary := httptest.NewRequest(http.MethodGet, "/api/v1/admin/dashboard/summary?start_date=2024-05-01&end_date=2024-05-10&group_by=day", nil)
	reqSummary.Header.Set("Authorization", "Bearer "+adminToken)
	w = httptest.NewRecorder()
	engine.ServeHTTP(w, reqSummary)
	if w.Code != http.StatusOK {
		t.Fatalf("expected 200 dashboard summary, got %d: %s", w.Code, w.Body.String())
	}

	var dashResp struct {
		Success bool `json:"success"`
		Data    struct {
			Financial   handlers.AdminDashboardFinancial   `json:"financial"`
			Operational handlers.AdminDashboardOperational `json:"operational"`
		} `json:"data"`
	}
	if err := json.Unmarshal(w.Body.Bytes(), &dashResp); err != nil {
		t.Fatalf("unmarshal dashboard summary: %v", err)
	}
	if dashResp.Data.Financial.SuccessfulTransactions != 2 {
		t.Fatalf("expected 2 successful transactions, got %d", dashResp.Data.Financial.SuccessfulTransactions)
	}
	if dashResp.Data.Financial.TotalRevenue != 250000 ||
		dashResp.Data.Financial.PackageRevenue != 200000 ||
		dashResp.Data.Financial.AddonRevenue != 50000 {
		t.Fatalf("unexpected financial breakdown: %+v", dashResp.Data.Financial)
	}
	if dashResp.Data.Financial.AverageOrderValue != 125000 {
		t.Fatalf("expected average_order_value=125000, got %v", dashResp.Data.Financial.AverageOrderValue)
	}
	if dashResp.Data.Financial.PreviousPeriod.TotalRevenue != 100000 ||
		dashResp.Data.Financial.PreviousPeriod.RevenueChangePercent == nil ||
		*dashResp.Data.Financial.PreviousPeriod.RevenueChangePercent != 150 {
		t.Fatalf("unexpected previous period comparison: %+v", dashResp.Data.Financial.PreviousPeriod)
	}
	if dashResp.Data.Financial.BestPeriod == nil || dashResp.Data.Financial.BestPeriod.PeriodStart != "2024-05-03" {
		t.Fatalf("expected best_period=2024-05-03, got %+v", dashResp.Data.Financial.BestPeriod)
	}
	if dashResp.Data.Operational.PendingTemplateApprovals < 1 || dashResp.Data.Operational.PendingOrders < 1 {
		t.Fatalf("expected operational KPIs >= 1, got %+v", dashResp.Data.Operational)
	}

	// 3. Invalid filter validation -> 400
	reqBad := httptest.NewRequest(http.MethodGet, "/api/v1/admin/dashboard/summary?start_date=2024-05-10&end_date=2024-05-01&group_by=year", nil)
	reqBad.Header.Set("Authorization", "Bearer "+adminToken)
	w = httptest.NewRecorder()
	engine.ServeHTTP(w, reqBad)
	if w.Code != http.StatusBadRequest {
		t.Fatalf("expected 400 for invalid dashboard query params, got %d", w.Code)
	}

	// 4. Transaction Monitoring List across both Partner A and Partner B
	reqTxList := httptest.NewRequest(http.MethodGet, "/api/v1/admin/transactions?start_date=2024-05-01&end_date=2024-05-10&search="+marker, nil)
	reqTxList.Header.Set("Authorization", "Bearer "+adminToken)
	w = httptest.NewRecorder()
	engine.ServeHTTP(w, reqTxList)
	if w.Code != http.StatusOK {
		t.Fatalf("expected 200 transactions list, got %d: %s", w.Code, w.Body.String())
	}

	var txListResp struct {
		Data struct {
			Summary      handlers.AdminTransactionsSummary `json:"summary"`
			Transactions []handlers.AdminTransactionItem   `json:"transactions"`
		} `json:"data"`
	}
	if err := json.Unmarshal(w.Body.Bytes(), &txListResp); err != nil {
		t.Fatalf("unmarshal transactions list: %v", err)
	}
	if txListResp.Data.Summary.TotalMatching != 3 ||
		txListResp.Data.Summary.PaidCount != 2 ||
		txListResp.Data.Summary.PendingCount != 1 ||
		txListResp.Data.Summary.TotalPaidAmount != 250000 {
		t.Fatalf("unexpected transaction summary: %+v", txListResp.Data.Summary)
	}
	if len(txListResp.Data.Transactions) != 3 {
		t.Fatalf("expected 3 transactions, got %d", len(txListResp.Data.Transactions))
	}

	// 5. Transaction Detail by ID
	reqTxDetail := httptest.NewRequest(http.MethodGet, fmt.Sprintf("/api/v1/admin/transactions/%d", orderPaidPkg), nil)
	reqTxDetail.Header.Set("Authorization", "Bearer "+adminToken)
	w = httptest.NewRecorder()
	engine.ServeHTTP(w, reqTxDetail)
	if w.Code != http.StatusOK {
		t.Fatalf("expected 200 transaction detail, got %d: %s", w.Code, w.Body.String())
	}
	if !strings.Contains(w.Body.String(), "INV-PKG-"+marker) || !strings.Contains(w.Body.String(), "Paket Gold") {
		t.Fatalf("expected invoice number and item name in detail: %s", w.Body.String())
	}

	// 6. Export Admin Transactions CSV (with formula injection sanitization & filter)
	reqExport := httptest.NewRequest(http.MethodGet, "/api/v1/admin/transactions/export?start_date=2024-05-01&end_date=2024-05-10&search="+marker, nil)
	reqExport.Header.Set("Authorization", "Bearer "+adminToken)
	w = httptest.NewRecorder()
	engine.ServeHTTP(w, reqExport)
	if w.Code != http.StatusOK {
		t.Fatalf("expected 200 CSV export, got %d: %s", w.Code, w.Body.String())
	}
	if !strings.Contains(w.Header().Get("Content-Type"), "text/csv") {
		t.Fatalf("expected text/csv content type, got %q", w.Header().Get("Content-Type"))
	}
	rawCSV := w.Body.Bytes()
	if !bytes.HasPrefix(rawCSV, []byte{0xEF, 0xBB, 0xBF}) {
		t.Fatalf("expected UTF-8 BOM in exported CSV")
	}
	records, err := csv.NewReader(bytes.NewReader(rawCSV[3:])).ReadAll()
	if err != nil {
		t.Fatalf("parse exported CSV: %v", err)
	}
	if len(records) != 4 { // header + 3 matching orders
		t.Fatalf("expected 4 CSV rows (header + 3 orders), got %d", len(records))
	}
	foundSanitizedPartner := false
	for _, row := range records[1:] {
		if row[4] == "'=Partner Beta "+marker {
			foundSanitizedPartner = true
		}
	}
	if !foundSanitizedPartner {
		t.Fatalf("expected Partner Beta name starting with '=' to be sanitized with apostrophe, got rows: %v", records)
	}
}

