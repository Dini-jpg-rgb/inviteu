package middleware_test

import (
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"backend-golang/internal/middleware"
)

func TestBuildAllowedCORSOrigins(t *testing.T) {
	devOrigins := middleware.BuildAllowedCORSOrigins(
		"http://localhost:3000/",
		"https://staging.inviteu.id, http://localhost:5173",
		"development",
	)
	joined := strings.Join(devOrigins, ",")
	if !strings.Contains(joined, "http://localhost:3000") ||
		!strings.Contains(joined, "https://staging.inviteu.id") ||
		!strings.Contains(joined, "http://localhost:5173") {
		t.Fatalf("unexpected dev origins: %v", devOrigins)
	}

	prodOrigins := middleware.BuildAllowedCORSOrigins(
		"https://app.inviteu.id/",
		"https://admin.inviteu.id",
		"production",
	)
	if len(prodOrigins) != 2 {
		t.Fatalf("expected exactly 2 prod origins (no localhost defaults), got %v", prodOrigins)
	}
}

func TestWrapCORS(t *testing.T) {
	base := http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.WriteHeader(http.StatusOK)
		_, _ = w.Write([]byte("ok"))
	})

	handler := middleware.WrapCORS(base, []string{"http://localhost:3000", "http://localhost:5173"})

	t.Run("preflight allowed origin returns 204 with full CORS headers", func(t *testing.T) {
		req := httptest.NewRequest(http.MethodOptions, "/api/v1/invitations", nil)
		req.Header.Set("Origin", "http://localhost:5173")
		req.Header.Set("Access-Control-Request-Method", "POST")
		req.Header.Set("Access-Control-Request-Headers", "Authorization, Content-Type")

		w := httptest.NewRecorder()
		handler.ServeHTTP(w, req)

		if w.Code != http.StatusNoContent {
			t.Fatalf("expected 204, got %d", w.Code)
		}
		if got := w.Header().Get("Access-Control-Allow-Origin"); got != "http://localhost:5173" {
			t.Fatalf("expected Allow-Origin http://localhost:5173, got %q", got)
		}
		if got := w.Header().Get("Access-Control-Allow-Credentials"); got != "true" {
			t.Fatalf("expected Allow-Credentials true, got %q", got)
		}
		if got := w.Header().Get("Access-Control-Allow-Headers"); !strings.Contains(got, "Authorization") || !strings.Contains(got, "Range") || !strings.Contains(got, "Idempotency-Key") {
			t.Fatalf("expected Allow-Headers to include Authorization, Range, and Idempotency-Key, got %q", got)
		}
	})

	t.Run("preflight disallowed origin returns 403 without allow-origin", func(t *testing.T) {
		req := httptest.NewRequest(http.MethodOptions, "/api/v1/invitations", nil)
		req.Header.Set("Origin", "https://evil.example.com")
		req.Header.Set("Access-Control-Request-Method", "POST")

		w := httptest.NewRecorder()
		handler.ServeHTTP(w, req)

		if w.Code != http.StatusForbidden {
			t.Fatalf("expected 403 for disallowed preflight origin, got %d", w.Code)
		}
		if got := w.Header().Get("Access-Control-Allow-Origin"); got != "" {
			t.Fatalf("expected empty Allow-Origin, got %q", got)
		}
	})

	t.Run("normal request from allowed origin exposes streaming and download headers", func(t *testing.T) {
		req := httptest.NewRequest(http.MethodGet, "/api/v1/admin/transactions/export", nil)
		req.Header.Set("Origin", "http://localhost:3000")

		w := httptest.NewRecorder()
		handler.ServeHTTP(w, req)

		if w.Code != http.StatusOK {
			t.Fatalf("expected 200, got %d", w.Code)
		}
		if got := w.Header().Get("Access-Control-Allow-Origin"); got != "http://localhost:3000" {
			t.Fatalf("expected Allow-Origin http://localhost:3000, got %q", got)
		}
		exposed := w.Header().Get("Access-Control-Expose-Headers")
		if !strings.Contains(exposed, "Content-Disposition") || !strings.Contains(exposed, "Content-Range") || !strings.Contains(exposed, "ETag") {
			t.Fatalf("expected exposed headers for CSV/streaming, got %q", exposed)
		}
	})

	t.Run("non-browser request without Origin header passes through untouched", func(t *testing.T) {
		req := httptest.NewRequest(http.MethodGet, "/api/health", nil)
		w := httptest.NewRecorder()
		handler.ServeHTTP(w, req)

		if w.Code != http.StatusOK {
			t.Fatalf("expected 200, got %d", w.Code)
		}
		if got := w.Header().Get("Access-Control-Allow-Origin"); got != "" {
			t.Fatalf("expected no Allow-Origin when Origin absent, got %q", got)
		}
	})
}

