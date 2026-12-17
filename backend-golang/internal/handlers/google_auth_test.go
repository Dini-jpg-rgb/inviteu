package handlers

import (
	"bytes"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"net/url"
	"strings"
	"testing"
	"time"

	"github.com/gin-gonic/gin"
)

func TestGoogleLogin_WebFlowSetsCookiesAndRedirects(t *testing.T) {
	gin.SetMode(gin.TestMode)

	r := gin.New()
	cfg := GoogleAuthConfig{
		ClientID:     "test-client-id",
		ClientSecret: "test-client-secret",
		RedirectURL:  "http://localhost:8080/api/v1/auth/google/callback",
		FrontendURL:  "http://localhost:3000",
		JWTSecret:    "super-secret-jwt-key",
		AppEnv:       "development",
	}
	r.GET("/api/v1/auth/google", GoogleLogin(nil, cfg))

	req := httptest.NewRequest(http.MethodGet, "/api/v1/auth/google?flow=web", nil)
	rec := httptest.NewRecorder()
	r.ServeHTTP(rec, req)

	if rec.Code != http.StatusTemporaryRedirect {
		t.Fatalf("expected status %d, got %d", http.StatusTemporaryRedirect, rec.Code)
	}

	loc := rec.Header().Get("Location")
	if !strings.HasPrefix(loc, "https://accounts.google.com/o/oauth2/v2/auth") {
		t.Fatalf("expected Google auth URL redirect, got %q", loc)
	}

	parsedLoc, err := url.Parse(loc)
	if err != nil {
		t.Fatalf("failed to parse redirect location: %v", err)
	}
	if parsedLoc.Query().Get("redirect_uri") != cfg.RedirectURL {
		t.Fatalf("expected redirect_uri %q, got %q", cfg.RedirectURL, parsedLoc.Query().Get("redirect_uri"))
	}

	var hasStateCookie, hasFlowCookie bool
	for _, ck := range rec.Result().Cookies() {
		if ck.Name == googleStateCookie && ck.Value != "" {
			hasStateCookie = true
		}
		if ck.Name == googleFlowCookie && ck.Value == "web" {
			hasFlowCookie = true
		}
	}
	if !hasStateCookie {
		t.Fatalf("expected %q cookie to be set", googleStateCookie)
	}
	if !hasFlowCookie {
		t.Fatalf("expected %q cookie to be set to web", googleFlowCookie)
	}
}

func TestGoogleLogin_NotConfiguredWebRedirectsToFrontendError(t *testing.T) {
	gin.SetMode(gin.TestMode)

	r := gin.New()
	cfg := GoogleAuthConfig{
		FrontendURL: "http://localhost:3000",
	}
	r.GET("/api/v1/auth/google", GoogleLogin(nil, cfg))

	req := httptest.NewRequest(http.MethodGet, "/api/v1/auth/google?flow=web", nil)
	rec := httptest.NewRecorder()
	r.ServeHTTP(rec, req)

	if rec.Code != http.StatusFound {
		t.Fatalf("expected status %d, got %d", http.StatusFound, rec.Code)
	}
	loc := rec.Header().Get("Location")
	if !strings.HasPrefix(loc, "http://localhost:3000/login/google?status=error&role=partner&message=") {
		t.Fatalf("unexpected error redirect URL: %q", loc)
	}
}

func TestGoogleCallback_InvalidState_WebRedirectsToFrontend(t *testing.T) {
	gin.SetMode(gin.TestMode)

	r := gin.New()
	cfg := GoogleAuthConfig{
		ClientID:     "test-client-id",
		ClientSecret: "test-client-secret",
		RedirectURL:  "http://localhost:8080/api/v1/auth/google/callback",
		FrontendURL:  "http://localhost:3000",
		JWTSecret:    "super-secret-jwt-key",
		AppEnv:       "development",
	}
	r.GET("/api/v1/auth/google/callback", GoogleCallback(nil, cfg))

	req := httptest.NewRequest(http.MethodGet, "/api/v1/auth/google/callback?state=wrong&code=abc", nil)
	req.AddCookie(&http.Cookie{Name: googleStateCookie, Value: "expected"})
	req.AddCookie(&http.Cookie{Name: googleFlowCookie, Value: "web"})
	rec := httptest.NewRecorder()
	r.ServeHTTP(rec, req)

	if rec.Code != http.StatusFound {
		t.Fatalf("expected status %d, got %d", http.StatusFound, rec.Code)
	}
	loc := rec.Header().Get("Location")
	if !strings.Contains(loc, "http://localhost:3000/login/google?status=error&role=partner") {
		t.Fatalf("expected frontend error redirect, got %q", loc)
	}
}

func TestGoogleCallback_InvalidState_APIReturnsJSON(t *testing.T) {
	gin.SetMode(gin.TestMode)

	r := gin.New()
	cfg := GoogleAuthConfig{
		ClientID:     "test-client-id",
		ClientSecret: "test-client-secret",
		RedirectURL:  "http://localhost:8080/api/v1/auth/google/callback",
		FrontendURL:  "http://localhost:3000",
		JWTSecret:    "super-secret-jwt-key",
		AppEnv:       "development",
	}
	r.GET("/api/v1/auth/google/callback", GoogleCallback(nil, cfg))

	req := httptest.NewRequest(http.MethodGet, "/api/v1/auth/google/callback?state=wrong&code=abc", nil)
	req.Header.Set("Accept", "application/json")
	req.AddCookie(&http.Cookie{Name: googleStateCookie, Value: "expected"})
	rec := httptest.NewRecorder()
	r.ServeHTTP(rec, req)

	if rec.Code != http.StatusBadRequest {
		t.Fatalf("expected status %d, got %d", http.StatusBadRequest, rec.Code)
	}
}

func TestGoogleExchange_SingleUseAndExpiry(t *testing.T) {
	gin.SetMode(gin.TestMode)

	r := gin.New()
	r.POST("/api/v1/auth/google/exchange", GoogleExchange())

	code, err := defaultGoogleExchangeStore.put(googleExchangePayload{
		Token:     "jwt-token-123",
		TokenType: "Bearer",
		ExpiresIn: 86400,
		User: registeredUser{
			ID:     42,
			Name:   "Partner Test",
			Email:  "partner@example.com",
			Role:   "partner",
			Status: "active",
		},
	})
	if err != nil {
		t.Fatalf("failed to create exchange code: %v", err)
	}

	body, _ := json.Marshal(map[string]string{"code": code})

	// 1st exchange should succeed
	req1 := httptest.NewRequest(http.MethodPost, "/api/v1/auth/google/exchange", bytes.NewReader(body))
	req1.Header.Set("Content-Type", "application/json")
	rec1 := httptest.NewRecorder()
	r.ServeHTTP(rec1, req1)

	if rec1.Code != http.StatusOK {
		t.Fatalf("expected status 200 on first exchange, got %d: %s", rec1.Code, rec1.Body.String())
	}

	var resp struct {
		Success bool `json:"success"`
		Data    struct {
			Token     string         `json:"token"`
			TokenType string         `json:"token_type"`
			ExpiresIn int            `json:"expires_in"`
			User      registeredUser `json:"user"`
		} `json:"data"`
	}
	if err := json.Unmarshal(rec1.Body.Bytes(), &resp); err != nil {
		t.Fatalf("failed to decode response: %v", err)
	}
	if !resp.Success || resp.Data.Token != "jwt-token-123" || resp.Data.User.Role != "partner" {
		t.Fatalf("unexpected exchange payload: %+v", resp)
	}

	// 2nd exchange with same code must fail (single-use)
	req2 := httptest.NewRequest(http.MethodPost, "/api/v1/auth/google/exchange", bytes.NewReader(body))
	req2.Header.Set("Content-Type", "application/json")
	rec2 := httptest.NewRecorder()
	r.ServeHTTP(rec2, req2)

	if rec2.Code != http.StatusBadRequest {
		t.Fatalf("expected status 400 on replayed code, got %d", rec2.Code)
	}

	// Expired code must fail
	expiredCode, err := defaultGoogleExchangeStore.put(googleExchangePayload{
		Token:     "expired-token",
		TokenType: "Bearer",
		ExpiresIn: 86400,
		ExpiresAt: time.Now().Add(-1 * time.Second),
	})
	if err != nil {
		t.Fatalf("failed to create expired code: %v", err)
	}
	expiredBody, _ := json.Marshal(map[string]string{"code": expiredCode})
	req3 := httptest.NewRequest(http.MethodPost, "/api/v1/auth/google/exchange", bytes.NewReader(expiredBody))
	req3.Header.Set("Content-Type", "application/json")
	rec3 := httptest.NewRecorder()
	r.ServeHTTP(rec3, req3)

	if rec3.Code != http.StatusBadRequest {
		t.Fatalf("expected status 400 on expired code, got %d", rec3.Code)
	}
}
