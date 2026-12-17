package handlers_test

import (
	"bytes"
	"context"
	"crypto/rand"
	"encoding/csv"
	"encoding/hex"
	"encoding/json"
	"fmt"
	"io"
	"mime/multipart"
	"net/http"
	"net/http/httptest"
	"strings"
	"sync"
	"testing"
	"time"

	"backend-golang/internal/crypto"
	"backend-golang/internal/drive"
	"backend-golang/internal/handlers"

	"github.com/gin-gonic/gin"
	"github.com/jackc/pgx/v5"
)

type fakeGuestMediaDriveStorage struct {
	mu           sync.Mutex
	folders      map[string]string
	files        map[string]drive.UploadFileParams
	deletedFiles []string
	nextSeq      int
}

func newFakeGuestMediaDriveStorage() *fakeGuestMediaDriveStorage {
	return &fakeGuestMediaDriveStorage{
		folders: make(map[string]string),
		files:   make(map[string]drive.UploadFileParams),
	}
}

func (f *fakeGuestMediaDriveStorage) CreateFolder(_ context.Context, _ string, folderName string) (string, error) {
	f.mu.Lock()
	defer f.mu.Unlock()
	f.nextSeq++
	id := fmt.Sprintf("drv-folder-%d", f.nextSeq)
	f.folders[id] = folderName
	return id, nil
}

func (f *fakeGuestMediaDriveStorage) UploadFile(_ context.Context, _ string, params drive.UploadFileParams) (*drive.UploadedFile, error) {
	f.mu.Lock()
	defer f.mu.Unlock()
	f.nextSeq++
	id := fmt.Sprintf("drv-file-%d", f.nextSeq)
	copied := make([]byte, len(params.Content))
	copy(copied, params.Content)
	params.Content = copied
	f.files[id] = params
	return &drive.UploadedFile{
		ID:       id,
		Name:     params.FileName,
		MimeType: params.MimeType,
		Size:     int64(len(copied)),
	}, nil
}

func (f *fakeGuestMediaDriveStorage) DeleteFile(_ context.Context, _ string, fileID string) error {
	f.mu.Lock()
	defer f.mu.Unlock()
	delete(f.files, fileID)
	f.deletedFiles = append(f.deletedFiles, fileID)
	return nil
}

func (f *fakeGuestMediaDriveStorage) OpenFile(_ context.Context, _ string, fileID string, _ string) (*drive.DownloadFileStream, error) {
	f.mu.Lock()
	defer f.mu.Unlock()
	item, ok := f.files[fileID]
	if !ok {
		return nil, drive.ErrFileNotFound
	}
	return &drive.DownloadFileStream{
		StatusCode:    http.StatusOK,
		Body:          io.NopCloser(bytes.NewReader(item.Content)),
		ContentLength: int64(len(item.Content)),
	}, nil
}

func (f *fakeGuestMediaDriveStorage) DownloadFile(_ context.Context, _ string, fileID string) (*drive.DownloadedFile, error) {
	f.mu.Lock()
	defer f.mu.Unlock()
	item, ok := f.files[fileID]
	if !ok {
		return nil, drive.ErrFileNotFound
	}
	return &drive.DownloadedFile{
		Body:          io.NopCloser(bytes.NewReader(item.Content)),
		ContentType:   item.MimeType,
		ContentLength: int64(len(item.Content)),
	}, nil
}

func makeMinimalMP4Bytes() []byte {
	// ISO Base Media File Format ftyp box (isom brand) + minimal mdat payload
	buf := []byte{
		0x00, 0x00, 0x00, 0x18, // box size 24
		'f', 't', 'y', 'p',
		'i', 's', 'o', 'm',
		0x00, 0x00, 0x02, 0x00,
		'i', 's', 'o', 'm',
		'm', 'p', '4', '1',
		0x00, 0x00, 0x00, 0x10,
		'm', 'd', 'a', 't',
		0xDE, 0xAD, 0xBE, 0xEF, 0x01, 0x02, 0x03, 0x04,
	}
	return buf
}

func makeMinimalMP3Bytes() []byte {
	// ID3v2 header + dummy audio frames
	return append([]byte("ID3\x03\x00\x00\x00\x00\x00\x00"), bytes.Repeat([]byte{0xFF, 0xFB, 0x90, 0x00}, 8)...)
}

func makeGuestMediaMultipartRequest(
	t *testing.T,
	method string,
	url string,
	fields map[string]string,
	fileField string,
	fileName string,
	fileBytes []byte,
) *http.Request {
	t.Helper()
	var body bytes.Buffer
	writer := multipart.NewWriter(&body)

	for k, v := range fields {
		if err := writer.WriteField(k, v); err != nil {
			t.Fatalf("write multipart field %s: %v", k, err)
		}
	}
	if fileField != "" {
		part, err := writer.CreateFormFile(fileField, fileName)
		if err != nil {
			t.Fatalf("create form file: %v", err)
		}
		if _, err := part.Write(fileBytes); err != nil {
			t.Fatalf("write form file: %v", err)
		}
	}
	if err := writer.Close(); err != nil {
		t.Fatalf("close multipart writer: %v", err)
	}

	req := httptest.NewRequest(method, url, &body)
	req.Header.Set("Content-Type", writer.FormDataContentType())
	return req
}

func TestGuestMediaAndRSVPExportEndToEnd(t *testing.T) {
	pool := templateFavoritesTestPool(t)

	gin.SetMode(gin.TestMode)
	ctx := context.Background()

	randBytes := make([]byte, 6)
	if _, err := rand.Read(randBytes); err != nil {
		t.Fatalf("generate marker: %v", err)
	}
	marker := "gm-" + hex.EncodeToString(randBytes)

	encKey := make([]byte, crypto.KeySize)
	if _, err := rand.Read(encKey); err != nil {
		t.Fatalf("generate enc key: %v", err)
	}

	fakeStorage := newFakeGuestMediaDriveStorage()
	driveCfg := handlers.DriveAuthConfig{
		ClientID:           "test-client-id",
		ClientSecret:       "test-client-secret",
		RedirectURL:        "http://localhost:8080/api/v1/auth/google/drive/callback",
		FrontendURL:        "http://localhost:3000",
		TokenEncryptionKey: encKey,
		JWTSecret:          templateFavoritesTestJWTSecret,
		AppEnv:             "test",
		Storage:            fakeStorage,
	}

	engine := gin.New()
	engine.GET("/api/v1/public/invitations/:slug", handlers.GetPublicInvitation(pool))
	engine.POST("/api/v1/public/invitations/:slug/rsvp", handlers.SubmitPublicRSVP(pool))
	handlers.MountDriveRoutes(engine, pool, driveCfg)
	handlers.MountGuestMediaRoutes(engine, pool, driveCfg)

	var (
		partnerA       int64
		partnerB       int64
		categoryID     int64
		templateID     int64
		eventID        int64
		invitationID   int64
		versionID      int64
		addonID        int64
		createdAddon   bool
		orderID        int64
		orderItemID    int64
		entitlementID  int64
		createdFileIDs []int64
	)
	invSlug := "pub-" + marker

	t.Cleanup(func() {
		cleanCtx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
		defer cancel()
		if invitationID > 0 {
			_, _ = pool.Exec(cleanCtx, `DELETE FROM guest_media WHERE guest_id IN (SELECT id FROM guests WHERE invitation_id = $1)`, invitationID)
			_, _ = pool.Exec(cleanCtx, `DELETE FROM rsvps WHERE guest_id IN (SELECT id FROM guests WHERE invitation_id = $1)`, invitationID)
			_, _ = pool.Exec(cleanCtx, `DELETE FROM guests WHERE invitation_id = $1`, invitationID)
			_, _ = pool.Exec(cleanCtx, `DELETE FROM invitation_addon_entitlements WHERE invitation_id = $1`, invitationID)
			_, _ = pool.Exec(cleanCtx, `DELETE FROM invitation_events WHERE invitation_id = $1`, invitationID)
			_, _ = pool.Exec(cleanCtx, `UPDATE invitations SET published_version_id = NULL WHERE id = $1`, invitationID)
			_, _ = pool.Exec(cleanCtx, `DELETE FROM invitation_versions WHERE invitation_id = $1`, invitationID)
			_, _ = pool.Exec(cleanCtx, `DELETE FROM invitations WHERE id = $1`, invitationID)
		}
		if len(createdFileIDs) > 0 {
			_, _ = pool.Exec(cleanCtx, `DELETE FROM storage_files WHERE id = ANY($1)`, createdFileIDs)
		}
		if orderItemID > 0 {
			_, _ = pool.Exec(cleanCtx, `DELETE FROM order_items WHERE id = $1`, orderItemID)
		}
		if orderID > 0 {
			_, _ = pool.Exec(cleanCtx, `DELETE FROM orders WHERE id = $1`, orderID)
		}
		if createdAddon && addonID > 0 {
			_, _ = pool.Exec(cleanCtx, `DELETE FROM addons WHERE id = $1`, addonID)
		}
		if eventID > 0 {
			_, _ = pool.Exec(cleanCtx, `DELETE FROM events WHERE id = $1`, eventID)
		}
		if templateID > 0 {
			_, _ = pool.Exec(cleanCtx, `DELETE FROM templates WHERE id = $1`, templateID)
		}
		if categoryID > 0 {
			_, _ = pool.Exec(cleanCtx, `DELETE FROM template_categories WHERE id = $1`, categoryID)
		}
		if partnerA > 0 {
			_, _ = pool.Exec(cleanCtx, `DELETE FROM user_drive_credentials WHERE user_id = $1`, partnerA)
			_, _ = pool.Exec(cleanCtx, `DELETE FROM users WHERE id = $1`, partnerA)
		}
		if partnerB > 0 {
			_, _ = pool.Exec(cleanCtx, `DELETE FROM users WHERE id = $1`, partnerB)
		}
	})

	// Seed users, template, event, published invitation
	err := pool.QueryRow(ctx, `
		INSERT INTO users (name, email, password, role, status)
		VALUES ($1, $2, 'hash', 'partner', 'active')
		RETURNING id
	`, "Partner A "+marker, "partner-a-"+marker+"@example.com").Scan(&partnerA)
	if err != nil {
		t.Fatalf("insert partnerA: %v", err)
	}
	err = pool.QueryRow(ctx, `
		INSERT INTO users (name, email, password, role, status)
		VALUES ($1, $2, 'hash', 'partner', 'active')
		RETURNING id
	`, "Partner B "+marker, "partner-b-"+marker+"@example.com").Scan(&partnerB)
	if err != nil {
		t.Fatalf("insert partnerB: %v", err)
	}

	err = pool.QueryRow(ctx, `
		INSERT INTO template_categories (name, slug)
		VALUES ($1, $2)
		RETURNING id
	`, "Cat "+marker, "cat-"+marker).Scan(&categoryID)
	if err != nil {
		t.Fatalf("insert category: %v", err)
	}

	err = pool.QueryRow(ctx, `
		INSERT INTO templates (designer_id, category_id, name, slug, status)
		VALUES ($1, $2, $3, $4, 'publish')
		RETURNING id
	`, partnerA, categoryID, "Tpl "+marker, "tpl-"+marker).Scan(&templateID)
	if err != nil {
		t.Fatalf("insert template: %v", err)
	}

	err = pool.QueryRow(ctx, `
		INSERT INTO events (user_id, name, date, location)
		VALUES ($1, $2, '2027-06-20', 'Grand Ballroom')
		RETURNING id
	`, partnerA, "Wedding "+marker).Scan(&eventID)
	if err != nil {
		t.Fatalf("insert event: %v", err)
	}

	err = pool.QueryRow(ctx, `
		INSERT INTO invitations (user_id, template_id, title, slug, status, published_at, expired_at)
		VALUES ($1, $2, $3, $4, 'published', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP + INTERVAL '1 month')
		RETURNING id
	`, partnerA, templateID, "Undangan "+marker, invSlug).Scan(&invitationID)
	if err != nil {
		t.Fatalf("insert invitation: %v", err)
	}

	err = pool.QueryRow(ctx, `
		INSERT INTO invitation_versions (invitation_id, version_number, status)
		VALUES ($1, 1, 'published')
		RETURNING id
	`, invitationID).Scan(&versionID)
	if err != nil {
		t.Fatalf("insert version: %v", err)
	}

	_, err = pool.Exec(ctx, `UPDATE invitations SET published_version_id = $1 WHERE id = $2`, versionID, invitationID)
	if err != nil {
		t.Fatalf("link published version: %v", err)
	}
	_, err = pool.Exec(ctx, `INSERT INTO invitation_events (invitation_id, event_id, sort_order) VALUES ($1, $2, 1)`, invitationID, eventID)
	if err != nil {
		t.Fatalf("link event: %v", err)
	}

	tokenPartnerA := templateFavoritesToken(t, partnerA)
	tokenPartnerB := templateFavoritesToken(t, partnerB)

	// 1. Public invitation shows video_greeting_enabled = false before add-on
	w := httptest.NewRecorder()
	engine.ServeHTTP(w, httptest.NewRequest(http.MethodGet, "/api/v1/public/invitations/"+invSlug, nil))
	if w.Code != http.StatusOK {
		t.Fatalf("expected 200 for public invitation, got %d: %s", w.Code, w.Body.String())
	}
	var pubResp struct {
		Data struct {
			Invitation struct {
				VideoGreetingEnabled bool `json:"video_greeting_enabled"`
			} `json:"invitation"`
		} `json:"data"`
	}
	if err := json.Unmarshal(w.Body.Bytes(), &pubResp); err != nil {
		t.Fatalf("unmarshal public invitation: %v", err)
	}
	if pubResp.Data.Invitation.VideoGreetingEnabled {
		t.Fatalf("expected video_greeting_enabled=false before add-on")
	}

	// 2. Upload without video-greeting add-on -> 403 Forbidden (strict PRD gate)
	req := makeGuestMediaMultipartRequest(
		t,
		http.MethodPost,
		"/api/v1/public/invitations/"+invSlug+"/guest-media",
		map[string]string{"name": "Tamu Tanpa Addon", "duration": "10"},
		"file",
		"ucapan.mp4",
		makeMinimalMP4Bytes(),
	)
	w = httptest.NewRecorder()
	engine.ServeHTTP(w, req)
	if w.Code != http.StatusForbidden {
		t.Fatalf("expected 403 without video-greeting addon, got %d: %s", w.Code, w.Body.String())
	}

	// Ensure video-greeting addon exists and grant active entitlement to invitation
	err = pool.QueryRow(ctx, `SELECT id FROM addons WHERE slug = $1`, handlers.VideoGreetingAddonSlug).Scan(&addonID)
	if err == pgx.ErrNoRows {
		err = pool.QueryRow(ctx, `
			INSERT INTO addons (name, slug, description, addon_type, price, billing_type, status)
			VALUES ('Video Greeting', $1, 'Guest video greetings', 'feature', 50000, 'one_time', 'active')
			RETURNING id
		`, handlers.VideoGreetingAddonSlug).Scan(&addonID)
		createdAddon = true
	}
	if err != nil {
		t.Fatalf("ensure video-greeting addon: %v", err)
	}

	err = pool.QueryRow(ctx, `
		INSERT INTO orders (user_id, order_number, subtotal, discount, total, status)
		VALUES ($1, $2, 50000, 0, 50000, 'paid')
		RETURNING id
	`, partnerA, "ORD-"+marker).Scan(&orderID)
	if err != nil {
		t.Fatalf("insert order: %v", err)
	}
	err = pool.QueryRow(ctx, `
		INSERT INTO order_items (order_id, item_type, item_reference_id, item_name, quantity, unit_price, subtotal, invitation_id)
		VALUES ($1, 'addon', $2, 'Video Greeting', 1, 50000, 50000, $3)
		RETURNING id
	`, orderID, addonID, invitationID).Scan(&orderItemID)
	if err != nil {
		t.Fatalf("insert order_item: %v", err)
	}
	err = pool.QueryRow(ctx, `
		INSERT INTO invitation_addon_entitlements (invitation_id, addon_id, order_item_id, status)
		VALUES ($1, $2, $3, 'active')
		RETURNING id
	`, invitationID, addonID, orderItemID).Scan(&entitlementID)
	if err != nil {
		t.Fatalf("insert entitlement: %v", err)
	}

	// 3. Public invitation now shows video_greeting_enabled = true
	w = httptest.NewRecorder()
	engine.ServeHTTP(w, httptest.NewRequest(http.MethodGet, "/api/v1/public/invitations/"+invSlug, nil))
	if w.Code != http.StatusOK {
		t.Fatalf("expected 200, got %d", w.Code)
	}
	_ = json.Unmarshal(w.Body.Bytes(), &pubResp)
	if !pubResp.Data.Invitation.VideoGreetingEnabled {
		t.Fatalf("expected video_greeting_enabled=true after active add-on entitlement")
	}

	// 4. Upload when Partner has NOT connected Google Drive -> 503 Service Unavailable
	req = makeGuestMediaMultipartRequest(
		t,
		http.MethodPost,
		"/api/v1/public/invitations/"+invSlug+"/video-greetings",
		map[string]string{"name": "Budi Tamu", "duration": "12"},
		"file",
		"ucapan.mp4",
		makeMinimalMP4Bytes(),
	)
	w = httptest.NewRecorder()
	engine.ServeHTTP(w, req)
	if w.Code != http.StatusServiceUnavailable {
		t.Fatalf("expected 503 when partner drive not connected, got %d: %s", w.Code, w.Body.String())
	}

	// Connect Partner A's Google Drive credentials (encrypted refresh token)
	encToken, err := crypto.Encrypt(encKey, []byte("mock-refresh-token-"+marker))
	if err != nil {
		t.Fatalf("encrypt refresh token: %v", err)
	}
	_, err = pool.Exec(ctx, `
		INSERT INTO user_drive_credentials (user_id, google_sub, google_email, encrypted_refresh_token, scopes, status)
		VALUES ($1, $2, $3, $4, 'https://www.googleapis.com/auth/drive.file', 'connected')
	`, partnerA, "sub-"+marker, "partner-drive@example.com", encToken)
	if err != nil {
		t.Fatalf("insert user_drive_credentials: %v", err)
	}

	// 5. Validation checks: duration > 20s -> 400, unsupported file -> 400
	req = makeGuestMediaMultipartRequest(
		t,
		http.MethodPost,
		"/api/v1/public/invitations/"+invSlug+"/guest-media",
		map[string]string{"name": "Budi Tamu", "duration": "25"},
		"file",
		"ucapan.mp4",
		makeMinimalMP4Bytes(),
	)
	w = httptest.NewRecorder()
	engine.ServeHTTP(w, req)
	if w.Code != http.StatusBadRequest {
		t.Fatalf("expected 400 for duration > 20s, got %d: %s", w.Code, w.Body.String())
	}

	req = makeGuestMediaMultipartRequest(
		t,
		http.MethodPost,
		"/api/v1/public/invitations/"+invSlug+"/guest-media",
		map[string]string{"name": "Budi Tamu"},
		"file",
		"evil.txt",
		[]byte("not a video file at all"),
	)
	w = httptest.NewRecorder()
	engine.ServeHTTP(w, req)
	if w.Code != http.StatusBadRequest {
		t.Fatalf("expected 400 for unsupported file type, got %d: %s", w.Code, w.Body.String())
	}

	// 6. Successful MP4 Video Upload to Partner Google Drive -> 201 Created
	mp4Payload := makeMinimalMP4Bytes()
	req = makeGuestMediaMultipartRequest(
		t,
		http.MethodPost,
		"/api/v1/public/invitations/"+invSlug+"/guest-media",
		map[string]string{"name": "Siti Rahma", "duration": "15.5"},
		"file",
		"selamat-menempuh-hidup-baru.mp4",
		mp4Payload,
	)
	w = httptest.NewRecorder()
	engine.ServeHTTP(w, req)
	if w.Code != http.StatusCreated {
		t.Fatalf("expected 201 for valid mp4 upload, got %d: %s", w.Code, w.Body.String())
	}

	var uploadResp struct {
		Success bool `json:"success"`
		Data    struct {
			Media   handlers.GuestMediaItem    `json:"media"`
			Summary handlers.GuestMediaSummary `json:"summary"`
		} `json:"data"`
	}
	if err := json.Unmarshal(w.Body.Bytes(), &uploadResp); err != nil {
		t.Fatalf("unmarshal upload resp: %v", err)
	}
	createdFileIDs = append(createdFileIDs, uploadResp.Data.Media.StorageFileID)

	if uploadResp.Data.Media.MediaType != "video" || uploadResp.Data.Media.MimeType != "video/mp4" {
		t.Fatalf("unexpected media metadata: %+v", uploadResp.Data.Media)
	}
	if uploadResp.Data.Summary.TotalItems != 1 || uploadResp.Data.Summary.RemainingQuota != 49 {
		t.Fatalf("unexpected summary after 1st upload: %+v", uploadResp.Data.Summary)
	}

	// 7. Successful MP3 Audio Upload via alias /video-greetings -> 201 Created
	req = makeGuestMediaMultipartRequest(
		t,
		http.MethodPost,
		"/api/v1/public/invitations/"+invSlug+"/video-greetings",
		map[string]string{"name": "Andi Pratama", "duration": "8"},
		"file",
		"ucapan-suara.mp3",
		makeMinimalMP3Bytes(),
	)
	w = httptest.NewRecorder()
	engine.ServeHTTP(w, req)
	if w.Code != http.StatusCreated {
		t.Fatalf("expected 201 for valid mp3 upload, got %d: %s", w.Code, w.Body.String())
	}
	var audioResp struct {
		Data struct {
			Media   handlers.GuestMediaItem    `json:"media"`
			Summary handlers.GuestMediaSummary `json:"summary"`
		} `json:"data"`
	}
	_ = json.Unmarshal(w.Body.Bytes(), &audioResp)
	createdFileIDs = append(createdFileIDs, audioResp.Data.Media.StorageFileID)
	if audioResp.Data.Media.MediaType != "audio" || audioResp.Data.Summary.TotalItems != 2 || audioResp.Data.Summary.AudioCount != 1 {
		t.Fatalf("unexpected audio upload response: %+v", audioResp.Data)
	}

	// 8. Public list & Public stream from Google Drive
	w = httptest.NewRecorder()
	engine.ServeHTTP(w, httptest.NewRequest(http.MethodGet, "/api/v1/public/invitations/"+invSlug+"/guest-media", nil))
	if w.Code != http.StatusOK {
		t.Fatalf("expected 200 public list, got %d: %s", w.Code, w.Body.String())
	}

	streamReq := httptest.NewRequest(http.MethodGet, uploadResp.Data.Media.StreamURL, nil)
	w = httptest.NewRecorder()
	engine.ServeHTTP(w, streamReq)
	if w.Code != http.StatusOK {
		t.Fatalf("expected 200 public stream, got %d: %s", w.Code, w.Body.String())
	}
	if !bytes.Equal(w.Body.Bytes(), mp4Payload) {
		t.Fatalf("streamed bytes mismatch: got %d bytes, want %d", w.Body.Len(), len(mp4Payload))
	}

	// 9. Partner List & Partner Stream (?download=true) + Ownership isolation
	listPartnerReq := httptest.NewRequest(http.MethodGet, fmt.Sprintf("/api/v1/invitations/%d/guest-media", invitationID), nil)
	listPartnerReq.Header.Set("Authorization", "Bearer "+tokenPartnerA)
	w = httptest.NewRecorder()
	engine.ServeHTTP(w, listPartnerReq)
	if w.Code != http.StatusOK {
		t.Fatalf("expected 200 partner list, got %d: %s", w.Code, w.Body.String())
	}

	otherPartnerReq := httptest.NewRequest(http.MethodGet, fmt.Sprintf("/api/v1/invitations/%d/guest-media", invitationID), nil)
	otherPartnerReq.Header.Set("Authorization", "Bearer "+tokenPartnerB)
	w = httptest.NewRecorder()
	engine.ServeHTTP(w, otherPartnerReq)
	if w.Code != http.StatusNotFound {
		t.Fatalf("expected 404 for non-owner partner, got %d", w.Code)
	}

	dlReq := httptest.NewRequest(http.MethodGet, fmt.Sprintf("/api/v1/invitations/%d/guest-media/%d/stream?download=true", invitationID, uploadResp.Data.Media.ID), nil)
	dlReq.Header.Set("Authorization", "Bearer "+tokenPartnerA)
	w = httptest.NewRecorder()
	engine.ServeHTTP(w, dlReq)
	if w.Code != http.StatusOK {
		t.Fatalf("expected 200 partner download, got %d: %s", w.Code, w.Body.String())
	}
	if !strings.HasPrefix(w.Header().Get("Content-Disposition"), "attachment;") {
		t.Fatalf("expected attachment Content-Disposition, got %q", w.Header().Get("Content-Disposition"))
	}

	// 10. Partner Delete (Moderation) removes guest_media, soft-deletes storage_files, deletes from Google Drive
	delReq := httptest.NewRequest(http.MethodDelete, fmt.Sprintf("/api/v1/invitations/%d/guest-media/%d", invitationID, audioResp.Data.Media.ID), nil)
	delReq.Header.Set("Authorization", "Bearer "+tokenPartnerA)
	w = httptest.NewRecorder()
	engine.ServeHTTP(w, delReq)
	if w.Code != http.StatusOK {
		t.Fatalf("expected 200 partner delete, got %d: %s", w.Code, w.Body.String())
	}
	var deletedAt *time.Time
	err = pool.QueryRow(ctx, `SELECT deleted_at FROM storage_files WHERE id = $1`, audioResp.Data.Media.StorageFileID).Scan(&deletedAt)
	if err != nil || deletedAt == nil {
		t.Fatalf("expected storage_file to be soft-deleted, err=%v deleted_at=%v", err, deletedAt)
	}
	fakeStorage.mu.Lock()
	deletedCount := len(fakeStorage.deletedFiles)
	fakeStorage.mu.Unlock()
	if deletedCount != 1 {
		t.Fatalf("expected 1 Drive delete call, got %d", deletedCount)
	}

	// 11. PRD 14-day post-expiration retention check:
	// 11a. Expired 5 days ago -> public upload returns 410 Gone, partner still allowed (within 14 days)
	_, err = pool.Exec(ctx, `
		UPDATE invitations
		SET published_at = CURRENT_TIMESTAMP - INTERVAL '40 days',
		    expired_at = CURRENT_TIMESTAMP - INTERVAL '5 days'
		WHERE id = $1
	`, invitationID)
	if err != nil {
		t.Fatalf("update expired 5d ago: %v", err)
	}

	req = makeGuestMediaMultipartRequest(
		t,
		http.MethodPost,
		"/api/v1/public/invitations/"+invSlug+"/guest-media",
		map[string]string{"name": "Tamu Telat"},
		"file",
		"late.mp4",
		mp4Payload,
	)
	w = httptest.NewRecorder()
	engine.ServeHTTP(w, req)
	if w.Code != http.StatusGone {
		t.Fatalf("expected 410 Gone for public upload on expired invitation, got %d: %s", w.Code, w.Body.String())
	}

	listWithinRetention := httptest.NewRequest(http.MethodGet, fmt.Sprintf("/api/v1/invitations/%d/guest-media", invitationID), nil)
	listWithinRetention.Header.Set("Authorization", "Bearer "+tokenPartnerA)
	w = httptest.NewRecorder()
	engine.ServeHTTP(w, listWithinRetention)
	if w.Code != http.StatusOK {
		t.Fatalf("expected 200 for partner within 14-day retention window, got %d: %s", w.Code, w.Body.String())
	}

	// 11b. Expired 20 days ago -> past 14-day retention -> partner list & stream return 410 Gone
	_, err = pool.Exec(ctx, `
		UPDATE invitations
		SET expired_at = CURRENT_TIMESTAMP - INTERVAL '20 days'
		WHERE id = $1
	`, invitationID)
	if err != nil {
		t.Fatalf("update expired 20d ago: %v", err)
	}

	listAfterRetention := httptest.NewRequest(http.MethodGet, fmt.Sprintf("/api/v1/invitations/%d/guest-media", invitationID), nil)
	listAfterRetention.Header.Set("Authorization", "Bearer "+tokenPartnerA)
	w = httptest.NewRecorder()
	engine.ServeHTTP(w, listAfterRetention)
	if w.Code != http.StatusGone {
		t.Fatalf("expected 410 Gone for partner after 14-day retention window, got %d: %s", w.Code, w.Body.String())
	}

	// Restore active expiration for RSVP CSV export test
	_, err = pool.Exec(ctx, `
		UPDATE invitations
		SET expired_at = CURRENT_TIMESTAMP + INTERVAL '1 month'
		WHERE id = $1
	`, invitationID)
	if err != nil {
		t.Fatalf("restore active expiration: %v", err)
	}

	// 12. Submit RSVPs (including a formula-injection test name) and test ExportInvitationRSVPs CSV
	rsvpPayloads := []string{
		`{"name":"=SUM(A1:A2)","attendance_status":"attending","number_of_guests":2,"message":"Selamat ya!"}`,
		`{"name":"Dewi Lestari","attendance_status":"not_attending","number_of_guests":0,"message":"Maaf berhalangan"}`,
	}
	for _, body := range rsvpPayloads {
		rsvpReq := httptest.NewRequest(http.MethodPost, "/api/v1/public/invitations/"+invSlug+"/rsvp", strings.NewReader(body))
		rsvpReq.Header.Set("Content-Type", "application/json")
		w = httptest.NewRecorder()
		engine.ServeHTTP(w, rsvpReq)
		if w.Code != http.StatusCreated {
			t.Fatalf("expected 201 submitting RSVP, got %d: %s", w.Code, w.Body.String())
		}
	}

	exportReq := httptest.NewRequest(http.MethodGet, fmt.Sprintf("/api/v1/invitations/%d/rsvps/export", invitationID), nil)
	exportReq.Header.Set("Authorization", "Bearer "+tokenPartnerA)
	w = httptest.NewRecorder()
	engine.ServeHTTP(w, exportReq)
	if w.Code != http.StatusOK {
		t.Fatalf("expected 200 exporting RSVPs CSV, got %d: %s", w.Code, w.Body.String())
	}
	if !strings.Contains(w.Header().Get("Content-Type"), "text/csv") {
		t.Fatalf("expected text/csv content type, got %q", w.Header().Get("Content-Type"))
	}
	rawCSV := w.Body.Bytes()
	if !bytes.HasPrefix(rawCSV, []byte{0xEF, 0xBB, 0xBF}) {
		t.Fatalf("expected UTF-8 BOM at start of CSV export")
	}
	records, err := csv.NewReader(bytes.NewReader(rawCSV[3:])).ReadAll()
	if err != nil {
		t.Fatalf("parse exported CSV: %v", err)
	}
	if len(records) != 3 { // 1 header + 2 rows
		t.Fatalf("expected 3 CSV rows (header + 2 RSVPs), got %d: %v", len(records), records)
	}
	foundSanitized := false
	for _, row := range records[1:] {
		if row[1] == "'=SUM(A1:A2)" {
			foundSanitized = true
		}
	}
	if !foundSanitized {
		t.Fatalf("expected formula-injection guest name to be prefixed with apostrophe, got rows: %v", records)
	}

	// Filtered CSV export (?attendance_status=attending)
	exportFiltered := httptest.NewRequest(http.MethodGet, fmt.Sprintf("/api/v1/invitations/%d/rsvps/export?attendance_status=attending", invitationID), nil)
	exportFiltered.Header.Set("Authorization", "Bearer "+tokenPartnerA)
	w = httptest.NewRecorder()
	engine.ServeHTTP(w, exportFiltered)
	if w.Code != http.StatusOK {
		t.Fatalf("expected 200 filtered CSV export, got %d", w.Code)
	}
	filteredRecords, err := csv.NewReader(bytes.NewReader(w.Body.Bytes()[3:])).ReadAll()
	if err != nil || len(filteredRecords) != 2 {
		t.Fatalf("expected 2 CSV rows for attending filter, got %d (err=%v)", len(filteredRecords), err)
	}

	// Non-owner partner cannot export CSV
	exportOther := httptest.NewRequest(http.MethodGet, fmt.Sprintf("/api/v1/invitations/%d/rsvps/export", invitationID), nil)
	exportOther.Header.Set("Authorization", "Bearer "+tokenPartnerB)
	w = httptest.NewRecorder()
	engine.ServeHTTP(w, exportOther)
	if w.Code != http.StatusNotFound {
		t.Fatalf("expected 404 for non-owner CSV export, got %d", w.Code)
	}
}
