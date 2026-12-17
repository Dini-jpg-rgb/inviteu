package handlers

import (
	"crypto/rand"
	"encoding/base64"
	"errors"
	"net/http"
	"net/url"
	"strconv"
	"strings"
	"sync"
	"time"

	"github.com/coreos/go-oidc/v3/oidc"
	"github.com/gin-gonic/gin"
	"github.com/golang-jwt/jwt/v5"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
	"golang.org/x/oauth2"
)

const (
	googleStateCookie = "google_oauth_state"
	googleFlowCookie  = "google_oauth_flow"
	googleExchangeTTL = 60 * time.Second
)

type GoogleAuthConfig struct {
	ClientID     string
	ClientSecret string
	RedirectURL  string
	FrontendURL  string
	JWTSecret    string
	AppEnv       string
}

type googleUserInfo struct {
	ID      string `json:"sub"`
	Email   string `json:"email"`
	Name    string `json:"name"`
	Picture string `json:"picture"`
}

type googleExchangePayload struct {
	Token     string
	TokenType string
	ExpiresIn int
	User      registeredUser
	ExpiresAt time.Time
}

type googleExchangeStore struct {
	mu      sync.Mutex
	entries map[string]googleExchangePayload
}

var defaultGoogleExchangeStore = &googleExchangeStore{
	entries: make(map[string]googleExchangePayload),
}

func (s *googleExchangeStore) put(payload googleExchangePayload) (string, error) {
	codeBytes := make([]byte, 32)
	if _, err := rand.Read(codeBytes); err != nil {
		return "", err
	}
	code := base64.RawURLEncoding.EncodeToString(codeBytes)

	now := time.Now()
	if payload.ExpiresAt.IsZero() {
		payload.ExpiresAt = now.Add(googleExchangeTTL)
	}

	s.mu.Lock()
	defer s.mu.Unlock()

	for k, v := range s.entries {
		if now.After(v.ExpiresAt) {
			delete(s.entries, k)
		}
	}
	s.entries[code] = payload
	return code, nil
}

func (s *googleExchangeStore) consume(code string) (googleExchangePayload, bool) {
	trimmed := strings.TrimSpace(code)
	if trimmed == "" {
		return googleExchangePayload{}, false
	}

	now := time.Now()

	s.mu.Lock()
	defer s.mu.Unlock()

	for k, v := range s.entries {
		if now.After(v.ExpiresAt) {
			delete(s.entries, k)
		}
	}

	entry, ok := s.entries[trimmed]
	if !ok {
		return googleExchangePayload{}, false
	}
	delete(s.entries, trimmed)

	if now.After(entry.ExpiresAt) {
		return googleExchangePayload{}, false
	}
	return entry, true
}

func isGoogleWebFlowRequest(c *gin.Context, cfg GoogleAuthConfig, flowCookie string) bool {
	if strings.TrimSpace(cfg.FrontendURL) == "" {
		return false
	}
	if strings.EqualFold(strings.TrimSpace(c.Query("flow")), "web") ||
		strings.EqualFold(strings.TrimSpace(flowCookie), "web") {
		return true
	}
	accept := strings.ToLower(c.GetHeader("Accept"))
	return strings.Contains(accept, "text/html")
}

func googleFrontendErrorURL(frontendURL, message string) string {
	base := strings.TrimRight(strings.TrimSpace(frontendURL), "/")
	return base + "/login/google?status=error&role=partner&message=" + url.QueryEscape(message)
}

func googleFrontendExchangeURL(frontendURL, exchangeCode string) string {
	base := strings.TrimRight(strings.TrimSpace(frontendURL), "/")
	return base + "/api/auth/google/callback?exchange_code=" + url.QueryEscape(exchangeCode)
}

func respondGoogleError(
	c *gin.Context,
	cfg GoogleAuthConfig,
	isWebFlow bool,
	status int,
	message string,
) {
	if isWebFlow && strings.TrimSpace(cfg.FrontendURL) != "" {
		c.Redirect(http.StatusFound, googleFrontendErrorURL(cfg.FrontendURL, message))
		return
	}
	c.JSON(status, gin.H{
		"success": false,
		"message": message,
	})
}

func GoogleLogin(
	pool *pgxpool.Pool,
	cfg GoogleAuthConfig,
) gin.HandlerFunc {
	return func(c *gin.Context) {
		isWebFlow := isGoogleWebFlowRequest(c, cfg, "")

		if cfg.ClientID == "" ||
			cfg.ClientSecret == "" ||
			cfg.RedirectURL == "" ||
			cfg.JWTSecret == "" {
			respondGoogleError(
				c,
				cfg,
				isWebFlow,
				http.StatusInternalServerError,
				"Google authentication is not configured",
			)
			return
		}

		stateBytes := make([]byte, 32)
		if _, err := rand.Read(stateBytes); err != nil {
			respondGoogleError(
				c,
				cfg,
				isWebFlow,
				http.StatusInternalServerError,
				"Could not initialize Google login",
			)
			return
		}

		state := base64.RawURLEncoding.EncodeToString(stateBytes)

		c.SetSameSite(http.SameSiteLaxMode)
		c.SetCookie(
			googleStateCookie,
			state,
			600,
			"/",
			"",
			cfg.AppEnv == "production",
			true,
		)

		if isWebFlow {
			c.SetCookie(
				googleFlowCookie,
				"web",
				600,
				"/",
				"",
				cfg.AppEnv == "production",
				true,
			)
		}

		oauthConfig := googleOAuthConfig(cfg)
		c.Redirect(
			http.StatusTemporaryRedirect,
			oauthConfig.AuthCodeURL(
				state,
				oauth2.SetAuthURLParam("prompt", "select_account"),
			),
		)
	}
}

func GoogleCallback(
	pool *pgxpool.Pool,
	cfg GoogleAuthConfig,
) gin.HandlerFunc {
	return func(c *gin.Context) {
		stateCookie, err := c.Cookie(googleStateCookie)
		flowCookie, _ := c.Cookie(googleFlowCookie)

		c.SetSameSite(http.SameSiteLaxMode)
		c.SetCookie(
			googleStateCookie,
			"",
			-1,
			"/",
			"",
			cfg.AppEnv == "production",
			true,
		)
		c.SetCookie(
			googleFlowCookie,
			"",
			-1,
			"/",
			"",
			cfg.AppEnv == "production",
			true,
		)

		isWebFlow := isGoogleWebFlowRequest(c, cfg, flowCookie)

		if err != nil ||
			stateCookie == "" ||
			c.Query("state") == "" ||
			c.Query("state") != stateCookie {
			respondGoogleError(
				c,
				cfg,
				isWebFlow,
				http.StatusBadRequest,
				"Invalid OAuth state",
			)
			return
		}

		if googleError := c.Query("error"); googleError != "" {
			respondGoogleError(
				c,
				cfg,
				isWebFlow,
				http.StatusUnauthorized,
				"Google login was cancelled or denied",
			)
			return
		}

		code := c.Query("code")
		if code == "" {
			respondGoogleError(
				c,
				cfg,
				isWebFlow,
				http.StatusBadRequest,
				"Authorization code is missing",
			)
			return
		}

		oauthConfig := googleOAuthConfig(cfg)

		token, err := oauthConfig.Exchange(
			c.Request.Context(),
			code,
		)
		if err != nil {
			respondGoogleError(
				c,
				cfg,
				isWebFlow,
				http.StatusUnauthorized,
				"Could not exchange Google authorization code",
			)
			return
		}

		rawIDToken, ok := token.Extra("id_token").(string)
		if !ok || rawIDToken == "" {
			respondGoogleError(
				c,
				cfg,
				isWebFlow,
				http.StatusUnauthorized,
				"Google ID token is missing",
			)
			return
		}

		provider, err := oidc.NewProvider(
			c.Request.Context(),
			"https://accounts.google.com",
		)
		if err != nil {
			respondGoogleError(
				c,
				cfg,
				isWebFlow,
				http.StatusBadGateway,
				"Could not initialize Google identity verification",
			)
			return
		}

		verifier := provider.Verifier(&oidc.Config{
			ClientID: cfg.ClientID,
		})

		idToken, err := verifier.Verify(
			c.Request.Context(),
			rawIDToken,
		)
		if err != nil {
			respondGoogleError(
				c,
				cfg,
				isWebFlow,
				http.StatusUnauthorized,
				"Google identity verification failed",
			)
			return
		}

		var profile googleUserInfo
		if err := idToken.Claims(&profile); err != nil ||
			profile.ID == "" ||
			strings.TrimSpace(profile.Email) == "" {
			respondGoogleError(
				c,
				cfg,
				isWebFlow,
				http.StatusUnauthorized,
				"Google account information is incomplete",
			)
			return
		}

		var verifiedClaims struct {
			EmailVerified bool `json:"email_verified"`
		}
		if err := idToken.Claims(&verifiedClaims); err != nil ||
			!verifiedClaims.EmailVerified {
			respondGoogleError(
				c,
				cfg,
				isWebFlow,
				http.StatusUnauthorized,
				"Google email is not verified",
			)
			return
		}

		profile.Email = strings.ToLower(strings.TrimSpace(profile.Email))
		profile.Name = strings.TrimSpace(profile.Name)
		if profile.Name == "" {
			if atIdx := strings.Index(profile.Email, "@"); atIdx > 0 {
				profile.Name = profile.Email[:atIdx]
			} else {
				profile.Name = "Partner InviteU"
			}
		}

		var user registeredUser

		err = pool.QueryRow(
			c.Request.Context(),
			`SELECT id, name, email, phone, role, status
			 FROM users
			 WHERE google_id = $1`,
			profile.ID,
		).Scan(
			&user.ID,
			&user.Name,
			&user.Email,
			&user.Phone,
			&user.Role,
			&user.Status,
		)

		if errors.Is(err, pgx.ErrNoRows) {
			// Do not automatically link an existing email account.
			// Linking should require a separate authenticated flow.
			err = pool.QueryRow(
				c.Request.Context(),
				`INSERT INTO users (name, email, google_id, avatar, role, status)
				 VALUES ($1, $2, $3, $4, 'partner', 'active')
				 ON CONFLICT (email) DO NOTHING
				 RETURNING id, name, email, phone, role, status`,
				profile.Name,
				profile.Email,
				profile.ID,
				profile.Picture,
			).Scan(
				&user.ID,
				&user.Name,
				&user.Email,
				&user.Phone,
				&user.Role,
				&user.Status,
			)

			if errors.Is(err, pgx.ErrNoRows) {
				respondGoogleError(
					c,
					cfg,
					isWebFlow,
					http.StatusConflict,
					"An account with this email already exists. Sign in with that account first.",
				)
				return
			}
		}

		if err != nil {
			respondGoogleError(
				c,
				cfg,
				isWebFlow,
				http.StatusInternalServerError,
				"Could not find or create user account",
			)
			return
		}

		if user.Status != "active" {
			respondGoogleError(
				c,
				cfg,
				isWebFlow,
				http.StatusForbidden,
				"Account is not active",
			)
			return
		}

		if user.Role != "partner" {
			respondGoogleError(
				c,
				cfg,
				isWebFlow,
				http.StatusForbidden,
				"Google login is only available for partner accounts",
			)
			return
		}

		now := time.Now()
		claims := jwt.RegisteredClaims{
			Subject:   strconv.FormatInt(user.ID, 10),
			Issuer:    "inviteu",
			IssuedAt:  jwt.NewNumericDate(now),
			ExpiresAt: jwt.NewNumericDate(now.Add(24 * time.Hour)),
		}

		jwtToken := jwt.NewWithClaims(
			jwt.SigningMethodHS256,
			claims,
		)

		tokenString, err := jwtToken.SignedString(
			[]byte(cfg.JWTSecret),
		)
		if err != nil {
			respondGoogleError(
				c,
				cfg,
				isWebFlow,
				http.StatusInternalServerError,
				"Could not create authentication token",
			)
			return
		}

		if isWebFlow {
			exchangeCode, err := defaultGoogleExchangeStore.put(googleExchangePayload{
				Token:     tokenString,
				TokenType: "Bearer",
				ExpiresIn: 86400,
				User:      user,
			})
			if err != nil {
				respondGoogleError(
					c,
					cfg,
					isWebFlow,
					http.StatusInternalServerError,
					"Could not complete Google login",
				)
				return
			}

			c.Redirect(
				http.StatusFound,
				googleFrontendExchangeURL(cfg.FrontendURL, exchangeCode),
			)
			return
		}

		c.JSON(http.StatusOK, gin.H{
			"success": true,
			"message": "Google login successful",
			"data": gin.H{
				"token":      tokenString,
				"token_type": "Bearer",
				"expires_in": 86400,
				"user":       user,
			},
		})
	}
}

type googleExchangeRequest struct {
	Code string `json:"code" binding:"required"`
}

// GoogleExchange exchanges a short-lived, single-use Google OAuth login code for a JWT session.
func GoogleExchange() gin.HandlerFunc {
	return func(c *gin.Context) {
		var req googleExchangeRequest
		if err := c.ShouldBindJSON(&req); err != nil {
			c.JSON(http.StatusBadRequest, gin.H{
				"success": false,
				"message": "Exchange code is required",
			})
			return
		}

		payload, ok := defaultGoogleExchangeStore.consume(req.Code)
		if !ok {
			c.JSON(http.StatusBadRequest, gin.H{
				"success": false,
				"message": "Invalid or expired Google login code",
			})
			return
		}

		c.Header("Cache-Control", "no-store")
		c.JSON(http.StatusOK, gin.H{
			"success": true,
			"message": "Google login successful",
			"data": gin.H{
				"token":      payload.Token,
				"token_type": payload.TokenType,
				"expires_in": payload.ExpiresIn,
				"user":       payload.User,
			},
		})
	}
}

func googleOAuthConfig(cfg GoogleAuthConfig) *oauth2.Config {
	return &oauth2.Config{
		ClientID:     cfg.ClientID,
		ClientSecret: cfg.ClientSecret,
		RedirectURL:  cfg.RedirectURL,
		Scopes: []string{
			"openid",
			"email",
			"profile",
		},
		Endpoint: oauth2.Endpoint{
			AuthURL:  "https://accounts.google.com/o/oauth2/v2/auth",
			TokenURL: "https://oauth2.googleapis.com/token",
		},
	}
}
