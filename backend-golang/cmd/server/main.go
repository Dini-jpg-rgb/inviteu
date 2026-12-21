package main

import (
	"fmt"
	"log"
	"net/http"

	"backend-golang/internal/config"
	"backend-golang/internal/database"
	"backend-golang/internal/handlers"
	"backend-golang/internal/middleware"
	"backend-golang/internal/payment"
	"backend-golang/internal/router"
)

func main() {
	cfg, err := config.Load()
	if err != nil {
		log.Fatal("Configuration failed: ", err)
	}

	pool, err := database.Connect(cfg)
	if err != nil {
		log.Fatal("Database connection failed: ", err)
	}
	defer pool.Close()

	fmt.Println("Database connected successfully!")

	googleCfg := handlers.GoogleAuthConfig{
		ClientID:     cfg.GoogleClientID,
		ClientSecret: cfg.GoogleClientSecret,
		RedirectURL:  cfg.GoogleRedirectURL,
		FrontendURL:  cfg.FrontendURL,
		JWTSecret:    cfg.JWTSecret,
		AppEnv:       cfg.AppEnv,
	}

	midtransClient, err := payment.NewMidtransClient(
		cfg.MidtransServerKey,
		cfg.MidtransIsProduction,
	)
	if err != nil {
		log.Fatal("Midtrans configuration failed: ", err)
	}

	r := router.SetupRouter(
		pool,
		cfg.JWTSecret,
		cfg.AppEnv,
		googleCfg,
		midtransClient,
	)

	driveCfg := handlers.DriveAuthConfig{
		ClientID:           cfg.GoogleClientID,
		ClientSecret:       cfg.GoogleClientSecret,
		RedirectURL:        cfg.GoogleDriveRedirectURL,
		FrontendURL:        cfg.FrontendURL,
		TokenEncryptionKey: cfg.TokenEncryptionKey,
		JWTSecret:          cfg.JWTSecret,
		AppEnv:             cfg.AppEnv,
	}
	handlers.MountDriveRoutes(r, pool, driveCfg)
	handlers.MountReportRoutes(r, pool, cfg.JWTSecret)
	handlers.MountGuestMediaRoutes(r, pool, driveCfg)
	handlers.MountTemplateJSONRoutes(r, pool, cfg.JWTSecret)
	handlers.MountAdminWorkspaceRoutes(r, pool, cfg.JWTSecret)
	handlers.MountCatalogRoutes(r, pool, cfg.JWTSecret)

	allowedOrigins := middleware.BuildAllowedCORSOrigins(
		cfg.FrontendURL,
		cfg.CORSAllowedOrigins,
		cfg.AppEnv,
	)
	handler := middleware.WrapCORS(r, allowedOrigins)

	fmt.Println("Invitation Backend running on http://localhost:8080")

	if err := http.ListenAndServe(":8080", handler); err != nil {
		log.Fatal("Server failed: ", err)
	}
}
