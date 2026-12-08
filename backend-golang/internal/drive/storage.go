package drive

import (
	"bytes"
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"mime/multipart"
	"net/http"
	"net/textproto"
	"net/url"
	"strconv"
	"strings"
	"time"

	"golang.org/x/oauth2"
)

const (
	googleDriveUploadURL = "https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,mimeType,size"
	googleDriveFilesURL  = "https://www.googleapis.com/drive/v3/files"
	googleFolderMimeType = "application/vnd.google-apps.folder"

	defaultDriveHTTPTimeout            = 30 * time.Second
	defaultStreamResponseHeaderTimeout = 15 * time.Second
)

var (
	ErrTokenRevoked        = errors.New("google drive refresh token is revoked or invalid")
	ErrFolderNotFound      = errors.New("google drive folder not found")
	ErrFileNotFound        = errors.New("google drive file not found")
	ErrRangeNotSatisfiable = errors.New("google drive range not satisfiable")
)

type DownloadedFile struct {
	Body          io.ReadCloser
	ContentType   string
	ContentLength int64
}

type FileDownloader interface {
	DownloadFile(ctx context.Context, refreshToken string, fileID string) (*DownloadedFile, error)
}

type UploadFileParams struct {
	FolderID string
	FileName string
	MimeType string
	Content  []byte
}

type UploadedFile struct {
	ID       string
	Name     string
	MimeType string
	Size     int64
}

type DownloadFileStream struct {
	StatusCode    int
	Body          io.ReadCloser
	ContentLength int64
	ContentRange  string
}

type Storage interface {
	CreateFolder(ctx context.Context, refreshToken string, folderName string) (string, error)
	UploadFile(ctx context.Context, refreshToken string, params UploadFileParams) (*UploadedFile, error)
	DeleteFile(ctx context.Context, refreshToken string, fileID string) error
	OpenFile(ctx context.Context, refreshToken string, fileID string, rangeHeader string) (*DownloadFileStream, error)
}

type GoogleStorage struct {
	ClientID         string
	ClientSecret     string
	HTTPClient       *http.Client
	StreamHTTPClient *http.Client
}

func newDefaultStreamHTTPClient() *http.Client {
	if base, ok := http.DefaultTransport.(*http.Transport); ok && base != nil {
		cloned := base.Clone()
		cloned.ResponseHeaderTimeout = defaultStreamResponseHeaderTimeout
		return &http.Client{
			Transport: cloned,
			Timeout:   0,
		}
	}
	return &http.Client{
		Timeout: 0,
	}
}

func NewGoogleStorage(clientID, clientSecret string) *GoogleStorage {
	return &GoogleStorage{
		ClientID:     clientID,
		ClientSecret: clientSecret,
		HTTPClient: &http.Client{
			Timeout: defaultDriveHTTPTimeout,
		},
		StreamHTTPClient: newDefaultStreamHTTPClient(),
	}
}

func (g *GoogleStorage) httpClient() *http.Client {
	if g.HTTPClient != nil {
		return g.HTTPClient
	}
	return &http.Client{
		Timeout: defaultDriveHTTPTimeout,
	}
}

// streamHTTPClient returns an HTTP client without a total Client.Timeout so
// streaming bodies are governed by the request context rather than cut off after
// a fixed wall-clock duration.
func (g *GoogleStorage) streamHTTPClient() *http.Client {
	if g.StreamHTTPClient != nil {
		// If a caller/test customized g.HTTPClient.Transport without overriding
		// g.StreamHTTPClient, inherit the custom Transport with Timeout=0.
		if g.HTTPClient != nil && g.HTTPClient.Transport != nil && g.StreamHTTPClient.Transport != g.HTTPClient.Transport {
			if _, isStdTransport := g.StreamHTTPClient.Transport.(*http.Transport); isStdTransport {
				return &http.Client{
					Transport:     g.HTTPClient.Transport,
					CheckRedirect: g.HTTPClient.CheckRedirect,
					Jar:           g.HTTPClient.Jar,
					Timeout:       0,
				}
			}
		}
		if g.StreamHTTPClient.Timeout == 0 {
			return g.StreamHTTPClient
		}
		return &http.Client{
			Transport:     g.StreamHTTPClient.Transport,
			CheckRedirect: g.StreamHTTPClient.CheckRedirect,
			Jar:           g.StreamHTTPClient.Jar,
			Timeout:       0,
		}
	}
	if g.HTTPClient != nil {
		return &http.Client{
			Transport:     g.HTTPClient.Transport,
			CheckRedirect: g.HTTPClient.CheckRedirect,
			Jar:           g.HTTPClient.Jar,
			Timeout:       0,
		}
	}
	return newDefaultStreamHTTPClient()
}

func (g *GoogleStorage) oauthConfig() *oauth2.Config {
	return &oauth2.Config{
		ClientID:     g.ClientID,
		ClientSecret: g.ClientSecret,
		Scopes:       DefaultScopes(),
		Endpoint: oauth2.Endpoint{
			AuthURL:  googleAuthURL,
			TokenURL: googleTokenURL,
		},
	}
}

func (g *GoogleStorage) accessToken(ctx context.Context, refreshToken string) (string, error) {
	trimmed := strings.TrimSpace(refreshToken)
	if trimmed == "" {
		return "", errors.New("refresh token is empty")
	}

	oauthCtx := context.WithValue(ctx, oauth2.HTTPClient, g.httpClient())
	ts := g.oauthConfig().TokenSource(oauthCtx, &oauth2.Token{
		RefreshToken: trimmed,
	})

	tok, err := ts.Token()
	if err != nil {
		if isInvalidGrantError(err) {
			return "", ErrTokenRevoked
		}
		return "", errors.New("could not exchange google refresh token")
	}

	if tok == nil || strings.TrimSpace(tok.AccessToken) == "" {
		return "", errors.New("google access token is empty")
	}

	return tok.AccessToken, nil
}

func isInvalidGrantError(err error) bool {
	var retrieveErr *oauth2.RetrieveError
	if !errors.As(err, &retrieveErr) {
		return false
	}

	if strings.EqualFold(strings.TrimSpace(retrieveErr.ErrorCode), "invalid_grant") {
		return true
	}

	var bodyPayload struct {
		Error string `json:"error"`
	}
	if jsonErr := json.Unmarshal(retrieveErr.Body, &bodyPayload); jsonErr == nil {
		if strings.EqualFold(strings.TrimSpace(bodyPayload.Error), "invalid_grant") {
			return true
		}
	}

	return false
}

func (g *GoogleStorage) CreateFolder(
	ctx context.Context,
	refreshToken string,
	folderName string,
) (string, error) {
	name := strings.TrimSpace(folderName)
	if name == "" {
		return "", errors.New("folder name is required")
	}

	accessToken, err := g.accessToken(ctx, refreshToken)
	if err != nil {
		return "", err
	}

	payload, err := json.Marshal(map[string]any{
		"name":     name,
		"mimeType": googleFolderMimeType,
	})
	if err != nil {
		return "", errors.New("could not encode folder metadata")
	}

	req, err := http.NewRequestWithContext(
		ctx,
		http.MethodPost,
		googleDriveFilesURL+"?fields=id",
		bytes.NewReader(payload),
	)
	if err != nil {
		return "", errors.New("could not build create folder request")
	}
	req.Header.Set("Authorization", "Bearer "+accessToken)
	req.Header.Set("Content-Type", "application/json; charset=UTF-8")

	resp, err := g.httpClient().Do(req)
	if err != nil {
		return "", errors.New("google drive create folder request failed")
	}
	defer resp.Body.Close()

	bodyBytes, err := io.ReadAll(io.LimitReader(resp.Body, 64*1024))
	if err != nil {
		return "", errors.New("could not read google drive create folder response")
	}

	if resp.StatusCode < http.StatusOK || resp.StatusCode >= http.StatusMultipleChoices {
		return "", fmt.Errorf("google drive create folder returned status %d", resp.StatusCode)
	}

	var parsed struct {
		ID string `json:"id"`
	}
	if err := json.Unmarshal(bodyBytes, &parsed); err != nil || strings.TrimSpace(parsed.ID) == "" {
		return "", errors.New("google drive create folder response missing id")
	}

	return strings.TrimSpace(parsed.ID), nil
}

func (g *GoogleStorage) UploadFile(
	ctx context.Context,
	refreshToken string,
	params UploadFileParams,
) (*UploadedFile, error) {
	if strings.TrimSpace(params.FileName) == "" {
		return nil, errors.New("file name is required")
	}
	if strings.TrimSpace(params.MimeType) == "" {
		return nil, errors.New("mime type is required")
	}
	if len(params.Content) == 0 {
		return nil, errors.New("file content is empty")
	}

	accessToken, err := g.accessToken(ctx, refreshToken)
	if err != nil {
		return nil, err
	}

	metaMap := map[string]any{
		"name":     params.FileName,
		"mimeType": params.MimeType,
	}
	if folderID := strings.TrimSpace(params.FolderID); folderID != "" {
		metaMap["parents"] = []string{folderID}
	}

	metaJSON, err := json.Marshal(metaMap)
	if err != nil {
		return nil, errors.New("could not encode drive file metadata")
	}

	var bodyBuf bytes.Buffer
	mw := multipart.NewWriter(&bodyBuf)

	metaHeader := make(textproto.MIMEHeader)
	metaHeader.Set("Content-Type", "application/json; charset=UTF-8")
	metaPart, err := mw.CreatePart(metaHeader)
	if err != nil {
		return nil, errors.New("could not create metadata multipart section")
	}
	if _, err := metaPart.Write(metaJSON); err != nil {
		return nil, errors.New("could not write metadata multipart section")
	}

	mediaHeader := make(textproto.MIMEHeader)
	mediaHeader.Set("Content-Type", params.MimeType)
	mediaPart, err := mw.CreatePart(mediaHeader)
	if err != nil {
		return nil, errors.New("could not create media multipart section")
	}
	if _, err := mediaPart.Write(params.Content); err != nil {
		return nil, errors.New("could not write media multipart section")
	}

	if err := mw.Close(); err != nil {
		return nil, errors.New("could not finalize multipart body")
	}

	req, err := http.NewRequestWithContext(
		ctx,
		http.MethodPost,
		googleDriveUploadURL,
		&bodyBuf,
	)
	if err != nil {
		return nil, errors.New("could not build google drive upload request")
	}
	req.Header.Set("Authorization", "Bearer "+accessToken)
	req.Header.Set("Content-Type", "multipart/related; boundary="+mw.Boundary())

	resp, err := g.httpClient().Do(req)
	if err != nil {
		return nil, errors.New("google drive upload request failed")
	}
	defer resp.Body.Close()

	respBytes, err := io.ReadAll(io.LimitReader(resp.Body, 64*1024))
	if err != nil {
		return nil, errors.New("could not read google drive upload response")
	}

	if resp.StatusCode == http.StatusNotFound {
		return nil, ErrFolderNotFound
	}
	if resp.StatusCode < http.StatusOK || resp.StatusCode >= http.StatusMultipleChoices {
		return nil, fmt.Errorf("google drive upload returned status %d", resp.StatusCode)
	}

	var rawResp struct {
		ID       string          `json:"id"`
		Name     string          `json:"name"`
		MimeType string          `json:"mimeType"`
		Size     json.RawMessage `json:"size"`
	}
	if err := json.Unmarshal(respBytes, &rawResp); err != nil || strings.TrimSpace(rawResp.ID) == "" {
		return nil, errors.New("invalid google drive upload response")
	}

	parsedSize := int64(len(params.Content))
	if len(rawResp.Size) > 0 {
		var sizeStr string
		if err := json.Unmarshal(rawResp.Size, &sizeStr); err == nil {
			if s, errConv := strconv.ParseInt(sizeStr, 10, 64); errConv == nil && s >= 0 {
				parsedSize = s
			}
		} else {
			var sizeNum int64
			if err := json.Unmarshal(rawResp.Size, &sizeNum); err == nil && sizeNum >= 0 {
				parsedSize = sizeNum
			}
		}
	}

	name := strings.TrimSpace(rawResp.Name)
	if name == "" {
		name = params.FileName
	}
	mimeType := strings.TrimSpace(rawResp.MimeType)
	if mimeType == "" {
		mimeType = params.MimeType
	}

	return &UploadedFile{
		ID:       strings.TrimSpace(rawResp.ID),
		Name:     name,
		MimeType: mimeType,
		Size:     parsedSize,
	}, nil
}

func (g *GoogleStorage) DeleteFile(
	ctx context.Context,
	refreshToken string,
	fileID string,
) error {
	trimmedID := strings.TrimSpace(fileID)
	if trimmedID == "" {
		return errors.New("file id is empty")
	}

	accessToken, err := g.accessToken(ctx, refreshToken)
	if err != nil {
		return err
	}

	req, err := http.NewRequestWithContext(
		ctx,
		http.MethodDelete,
		googleDriveFilesURL+"/"+url.PathEscape(trimmedID),
		nil,
	)
	if err != nil {
		return errors.New("could not build google drive delete request")
	}
	req.Header.Set("Authorization", "Bearer "+accessToken)

	resp, err := g.httpClient().Do(req)
	if err != nil {
		return errors.New("google drive delete request failed")
	}
	defer resp.Body.Close()
	_, _ = io.Copy(io.Discard, resp.Body)

	if resp.StatusCode != http.StatusNoContent &&
		resp.StatusCode != http.StatusOK &&
		resp.StatusCode != http.StatusNotFound {
		return fmt.Errorf("google drive delete returned status %d", resp.StatusCode)
	}

	return nil
}

func (g *GoogleStorage) OpenFile(
	ctx context.Context,
	refreshToken string,
	fileID string,
	rangeHeader string,
) (*DownloadFileStream, error) {
	trimmedID := strings.TrimSpace(fileID)
	if trimmedID == "" {
		return nil, errors.New("file id is empty")
	}

	accessToken, err := g.accessToken(ctx, refreshToken)
	if err != nil {
		return nil, err
	}

	req, err := http.NewRequestWithContext(
		ctx,
		http.MethodGet,
		googleDriveFilesURL+"/"+url.PathEscape(trimmedID)+"?alt=media",
		nil,
	)
	if err != nil {
		return nil, errors.New("could not build google drive download request")
	}
	req.Header.Set("Authorization", "Bearer "+accessToken)
	if trimmedRange := strings.TrimSpace(rangeHeader); trimmedRange != "" {
		req.Header.Set("Range", trimmedRange)
	}

	resp, err := g.streamHTTPClient().Do(req)
	if err != nil {
		return nil, errors.New("google drive download request failed")
	}

	switch resp.StatusCode {
	case http.StatusOK, http.StatusPartialContent:
		return &DownloadFileStream{
			StatusCode:    resp.StatusCode,
			Body:          resp.Body,
			ContentLength: resp.ContentLength,
			ContentRange:  strings.TrimSpace(resp.Header.Get("Content-Range")),
		}, nil
	case http.StatusNotFound:
		_, _ = io.Copy(io.Discard, io.LimitReader(resp.Body, 64*1024))
		_ = resp.Body.Close()
		return nil, ErrFileNotFound
	case http.StatusRequestedRangeNotSatisfiable:
		_, _ = io.Copy(io.Discard, io.LimitReader(resp.Body, 64*1024))
		_ = resp.Body.Close()
		return nil, ErrRangeNotSatisfiable
	default:
		_, _ = io.Copy(io.Discard, io.LimitReader(resp.Body, 64*1024))
		_ = resp.Body.Close()
		return nil, fmt.Errorf("google drive download returned status %d", resp.StatusCode)
	}
}

func (g *GoogleStorage) DownloadFile(
	ctx context.Context,
	refreshToken string,
	fileID string,
) (*DownloadedFile, error) {
	trimmedID := strings.TrimSpace(fileID)
	if trimmedID == "" {
		return nil, errors.New("file id is empty")
	}

	accessToken, err := g.accessToken(ctx, refreshToken)
	if err != nil {
		return nil, err
	}

	req, err := http.NewRequestWithContext(
		ctx,
		http.MethodGet,
		googleDriveFilesURL+"/"+url.PathEscape(trimmedID)+"?alt=media",
		nil,
	)
	if err != nil {
		return nil, errors.New("could not build google drive download request")
	}
	req.Header.Set("Authorization", "Bearer "+accessToken)

	resp, err := g.streamHTTPClient().Do(req)
	if err != nil {
		return nil, errors.New("google drive download request failed")
	}

	if resp.StatusCode == http.StatusNotFound {
		_, _ = io.Copy(io.Discard, io.LimitReader(resp.Body, 64*1024))
		_ = resp.Body.Close()
		return nil, ErrFileNotFound
	}
	if resp.StatusCode < http.StatusOK || resp.StatusCode >= http.StatusMultipleChoices {
		_, _ = io.Copy(io.Discard, io.LimitReader(resp.Body, 64*1024))
		_ = resp.Body.Close()
		return nil, fmt.Errorf("google drive download returned status %d", resp.StatusCode)
	}

	return &DownloadedFile{
		Body:          resp.Body,
		ContentType:   strings.TrimSpace(resp.Header.Get("Content-Type")),
		ContentLength: resp.ContentLength,
	}, nil
}
