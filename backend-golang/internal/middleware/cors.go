package middleware

import (
	"net/http"
	"strings"
)

const (
	corsAllowedMethods = "GET, POST, PUT, PATCH, DELETE, OPTIONS"
	corsAllowedHeaders = "Authorization, Content-Type, Accept, Origin, X-Requested-With, Range, If-None-Match, Idempotency-Key"
	corsExposedHeaders = "Content-Disposition, Content-Length, Content-Range, Accept-Ranges, ETag"
	corsMaxAgeSeconds  = "600"
)

var defaultDevCORSOrigins = []string{
	"http://localhost:3000",
	"http://127.0.0.1:3000",
	"http://localhost:5173",
	"http://127.0.0.1:5173",
	"http://localhost:5174",
	"http://127.0.0.1:5174",
}

func normalizeOrigin(raw string) string {
	trimmed := strings.TrimSpace(raw)
	return strings.TrimRight(trimmed, "/")
}

// BuildAllowedCORSOrigins constructs a deduplicated allowlist from FRONTEND_URL,
// optional comma-separated CORS_ALLOWED_ORIGINS, and standard localhost frontend
// origins when APP_ENV is not "production".
func BuildAllowedCORSOrigins(frontendURL string, extraOriginsCSV string, appEnv string) []string {
	seen := make(map[string]struct{})
	origins := make([]string, 0, 8)

	add := func(raw string) {
		norm := normalizeOrigin(raw)
		if norm == "" {
			return
		}
		if _, exists := seen[norm]; exists {
			return
		}
		seen[norm] = struct{}{}
		origins = append(origins, norm)
	}

	add(frontendURL)
	for _, part := range strings.Split(extraOriginsCSV, ",") {
		add(part)
	}

	if !strings.EqualFold(strings.TrimSpace(appEnv), "production") {
		for _, devOrigin := range defaultDevCORSOrigins {
			add(devOrigin)
		}
	}

	return origins
}

// WrapCORS wraps an http.Handler with strict allowlist-based CORS support,
// including credentials (for OAuth cookies), preflight OPTIONS handling,
// and exposed headers required for CSV downloads and media Range streaming.
func WrapCORS(next http.Handler, allowedOrigins []string) http.Handler {
	allowMap := make(map[string]struct{}, len(allowedOrigins))
	for _, o := range allowedOrigins {
		if norm := normalizeOrigin(o); norm != "" {
			allowMap[norm] = struct{}{}
		}
	}

	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		origin := normalizeOrigin(r.Header.Get("Origin"))
		if origin == "" {
			next.ServeHTTP(w, r)
			return
		}

		h := w.Header()
		h.Add("Vary", "Origin")

		_, allowed := allowMap[origin]
		isPreflight := r.Method == http.MethodOptions && strings.TrimSpace(r.Header.Get("Access-Control-Request-Method")) != ""

		if isPreflight {
			h.Add("Vary", "Access-Control-Request-Method")
			h.Add("Vary", "Access-Control-Request-Headers")
			if !allowed {
				w.WriteHeader(http.StatusForbidden)
				return
			}
			h.Set("Access-Control-Allow-Origin", origin)
			h.Set("Access-Control-Allow-Credentials", "true")
			h.Set("Access-Control-Allow-Methods", corsAllowedMethods)
			h.Set("Access-Control-Allow-Headers", corsAllowedHeaders)
			h.Set("Access-Control-Max-Age", corsMaxAgeSeconds)
			w.WriteHeader(http.StatusNoContent)
			return
		}

		if allowed {
			h.Set("Access-Control-Allow-Origin", origin)
			h.Set("Access-Control-Allow-Credentials", "true")
			h.Set("Access-Control-Expose-Headers", corsExposedHeaders)
		}

		next.ServeHTTP(w, r)
	})
}

