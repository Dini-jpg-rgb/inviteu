package handlers

import (
	"bytes"
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"html"
	"io"
	"log"
	"math"
	"net/http"
	"regexp"
	"sort"
	"strconv"
	"strings"
	"unicode/utf8"

	"backend-golang/internal/middleware"

	"github.com/gin-gonic/gin"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

const (
	maxTemplateJSONUploadSize = 10 * 1024 * 1024 // 10 MB
	maxThumbnailUploadSize    = 2 * 1024 * 1024  // 2 MB
)

var (
	slotKeyRegex       = regexp.MustCompile(`^slot_(\d+)$`)
	slotImageFlagRegex = regexp.MustCompile(`^slot_(\d+)_is_image$`)
	slotLinkFlagRegex  = regexp.MustCompile(`^slot_(\d+)_is_link$`)
	sectionClassRegex  = regexp.MustCompile(`<section[^>]*\bclass="([^"]+)"`)
	cssRootHexRegex    = regexp.MustCompile(`(?i)--(?:color|navy|slate|blue|orange|primary|accent)[a-z0-9-_]*\s*:\s*(#[0-9a-f]{3,8})\b`)
	anyHexColorRegex   = regexp.MustCompile(`(?i)#[0-9a-f]{6}\b`)
	dataTargetRegex    = regexp.MustCompile(`(<div[^>]*\bclass="[^"]*\bucx-countdown\b[^"]*"[^>]*\bdata-target=")([^"]+)(")`)
	htmlImgTagRegex    = regexp.MustCompile(`(?s)<img\b[^>]*\bsrc="([^"]+)"[^>]*>`)
	htmlImgAltRegex    = regexp.MustCompile(`\balt="([^"]*)"`)
	htmlTextLeafRegex  = regexp.MustCompile(`(?s)<(h[1-6]|p)\b([^>]*)>(.*?)</(h[1-6]|p)>`)
	htmlTagStripRegex  = regexp.MustCompile(`<[^>]+>`)
)

// ElementorExportDocument represents the top-level WordPress Elementor / UiChemy export JSON.
type ElementorExportDocument struct {
	Content      []ElementorElement `json:"content"`
	PageSettings json.RawMessage    `json:"page_settings"`
	Version      string             `json:"version"`
	Title        string             `json:"title"`
	Type         string             `json:"type"`
}

// ElementorElement represents a node (container or widget) inside Elementor's content tree.
type ElementorElement struct {
	ID         string             `json:"id"`
	Settings   json.RawMessage    `json:"settings"`
	Elements   []ElementorElement `json:"elements"`
	IsInner    bool               `json:"isInner"`
	WidgetType string             `json:"widgetType,omitempty"`
	ElType     string             `json:"elType"`
}

// TemplateColorPalette stores auto-extracted hex swatches and HSL-mapped standard categories (PRD v7.0 §5.3).
type TemplateColorPalette struct {
	Swatches   []string `json:"swatches"`
	Categories []string `json:"categories"`
	Primary    string   `json:"primary,omitempty"`
	Secondary  string   `json:"secondary,omitempty"`
}

// TemplateSectionSettings is stored in template_sections.settings (JSONB).
type TemplateSectionSettings struct {
	ElementID            string                     `json:"element_id,omitempty"`
	WidgetType           string                     `json:"widget_type,omitempty"`
	RawHTML              string                     `json:"raw_html,omitempty"`
	TemplateHTML         string                     `json:"template_html,omitempty"`
	RenderedHTML         string                     `json:"rendered_html,omitempty"`
	RawCSS               string                     `json:"raw_css,omitempty"`
	RawJS                string                     `json:"raw_js,omitempty"`
	RawJSPlacement       string                     `json:"raw_js_placement,omitempty"`
	PageCustomCodeHead   string                     `json:"page_custom_code_head,omitempty"`
	SiteCustomCodeHead   string                     `json:"site_custom_code_head,omitempty"`
	PageCustomCodeFooter string                     `json:"page_custom_code_footer,omitempty"`
	RawDepsPage          string                     `json:"raw_deps_page,omitempty"`
	ExtractedColors      []string                   `json:"extracted_colors,omitempty"`
	WPMeta               *TemplateSectionWPMeta     `json:"wp_meta,omitempty"`
	FieldBindings        map[string]TemplateBinding `json:"field_bindings,omitempty"`
	SectionConfig        json.RawMessage            `json:"section_config,omitempty"`
	ThemeConfig          json.RawMessage            `json:"theme_config,omitempty"`
	SupportVideoGreeting bool                       `json:"support_video_greeting,omitempty"`
}

// TemplateBinding describes how a field maps back to the original Elementor widget settings.
type TemplateBinding struct {
	Kind       string `json:"kind"` // "slot_text", "slot_image", "slot_link_text", "slot_link_url", "html_text", "html_image", "countdown_target"
	SlotIndex  int    `json:"slot_index,omitempty"`
	RawDefault string `json:"raw_default,omitempty"`
}

// TemplateSectionWPMeta stores original Elementor wrapper properties for lossless export.
type TemplateSectionWPMeta struct {
	Version        string                 `json:"version,omitempty"`
	Title          string                 `json:"title,omitempty"`
	Type           string                 `json:"type,omitempty"`
	PageSettings   json.RawMessage        `json:"page_settings,omitempty"`
	RootID         string                 `json:"root_id,omitempty"`
	RootSettings   json.RawMessage        `json:"root_settings,omitempty"`
	WidgetSettings map[string]interface{} `json:"widget_settings,omitempty"`
}

type parsedTemplateField struct {
	FieldKey     string
	Label        string
	FieldType    string
	DefaultValue string
	SortOrder    int
	Binding      TemplateBinding
}

type parsedTemplateSection struct {
	Name      string
	Type      string
	SortOrder int
	Settings  TemplateSectionSettings
	Fields    []parsedTemplateField
}

// MountTemplateJSONRoutes mounts template JSON import/export, assets, content, workflow, thumbnail, and styles endpoints.
func MountTemplateJSONRoutes(engine *gin.Engine, pool *pgxpool.Pool, jwtSecret string) {
	api := engine.Group("/api/v1")
	api.GET("/templates/styles", GetTemplateStyles(pool))
	api.GET("/templates/:id/assets", ListTemplateAssets(pool))
	api.GET("/templates/:id/assets/:asset_id", ServeTemplateAsset(pool))

	templatesAuth := api.Group("/templates")
	templatesAuth.Use(middleware.AuthRequired(pool, jwtSecret))
	templatesAuth.Use(middleware.RequireRole("designer", "admin"))
	{
		templatesAuth.POST("/:id/import-json", ImportTemplateJSON(pool))
		templatesAuth.GET("/:id/export-json", ExportTemplateJSON(pool))
		templatesAuth.POST("/:id/submit", SubmitTemplateForReview(pool))
		templatesAuth.POST("/:id/thumbnail", UploadTemplateThumbnail(pool))
		templatesAuth.POST("/:id/assets", UploadTemplateAsset(pool))
		templatesAuth.DELETE("/:id/assets/:asset_id", DeleteTemplateAsset(pool))
		templatesAuth.PATCH("/:id/content", UpdateTemplateContent(pool))
	}

	templatesAdmin := api.Group("/templates")
	templatesAdmin.Use(middleware.AuthRequired(pool, jwtSecret))
	templatesAdmin.Use(middleware.RequireRole("admin"))
	{
		templatesAdmin.POST("/:id/review", ReviewTemplate(pool))
	}

	designerAuth := api.Group("/designer")
	designerAuth.Use(middleware.AuthRequired(pool, jwtSecret))
	designerAuth.Use(middleware.RequireRole("designer", "admin"))
	{
		designerAuth.GET("/dashboard", GetDesignerDashboard(pool))
	}
}

// GetTemplateStyles returns distinct non-empty style/theme names from templates for the creatable theme combobox.
func GetTemplateStyles(pool *pgxpool.Pool) gin.HandlerFunc {
	return func(c *gin.Context) {
		args := make([]any, 0, 1)
		where := `WHERE style IS NOT NULL AND TRIM(style) <> ''`

		if q, exists := c.GetQuery("q"); exists {
			trimmed := strings.TrimSpace(q)
			if utf8.RuneCountInString(trimmed) > 100 {
				c.JSON(http.StatusBadRequest, gin.H{
					"success": false,
					"message": "q must not exceed 100 characters",
				})
				return
			}
			if trimmed != "" {
				escaped := strings.NewReplacer(`\`, `\\`, "%", `\%`, "_", `\_`).Replace(trimmed)
				where += ` AND style ILIKE $1`
				args = append(args, "%"+escaped+"%")
			}
		}

		query := `
			SELECT MIN(TRIM(style)) AS style_name
			FROM templates
			` + where + `
			GROUP BY LOWER(TRIM(style))
			ORDER BY LOWER(TRIM(style)) ASC
		`

		rows, err := pool.Query(c.Request.Context(), query, args...)
		if err != nil {
			log.Printf("GetTemplateStyles: query styles: %v", err)
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Could not retrieve template styles",
			})
			return
		}
		defer rows.Close()

		styles := make([]string, 0)
		for rows.Next() {
			var s string
			if err := rows.Scan(&s); err != nil {
				c.JSON(http.StatusInternalServerError, gin.H{
					"success": false,
					"message": "Could not retrieve template styles",
				})
				return
			}
			styles = append(styles, s)
		}
		if err := rows.Err(); err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Could not retrieve template styles",
			})
			return
		}

		c.JSON(http.StatusOK, gin.H{
			"success": true,
			"message": "Template styles retrieved successfully",
			"data": gin.H{
				"styles": styles,
			},
		})
	}
}

func stripZeroWidth(s string) string {
	return strings.Map(func(r rune) rune {
		switch r {
		case '\u200b', '\u200c', '\u200d', '\ufeff':
			return -1
		default:
			return r
		}
	}, s)
}

func inferSectionType(rawHTML string, title string, index int, total int) string {
	if m := sectionClassRegex.FindStringSubmatch(rawHTML); len(m) > 1 {
		classes := strings.Fields(m[1])
		for _, cls := range classes {
			switch cls {
			case "ucx-hero":
				return "hero"
			case "ucx-salam":
				if index == total-1 && (strings.Contains(strings.ToLower(rawHTML), "terima kasih") || strings.Contains(rawHTML, "uich-e-1")) {
					return "closing"
				}
				return "salam"
			case "ucx-couples":
				return "couples"
			case "ucx-events":
				return "events"
			case "ucx-countdown-section":
				return "countdown"
			case "ucx-gallery":
				return "gallery"
			case "ucx-gift":
				return "gift"
			case "ucx-closing":
				return "closing"
			}
		}
	}

	slug := slugifyTemplateName(title)
	if slug != "" && slug != "template" {
		if len(slug) > 100 {
			slug = slug[:100]
		}
		return slug
	}
	return "custom"
}

func extractColorsFromCSS(cssBlocks ...string) []string {
	seen := make(map[string]bool)
	colors := make([]string, 0, 6)

	for _, block := range cssBlocks {
		matches := cssRootHexRegex.FindAllStringSubmatch(block, -1)
		for _, m := range matches {
			if len(m) > 1 {
				hexVal := strings.ToLower(m[1])
				if !seen[hexVal] {
					seen[hexVal] = true
					colors = append(colors, hexVal)
				}
			}
		}
	}

	if len(colors) == 0 {
		for _, block := range cssBlocks {
			matches := anyHexColorRegex.FindAllString(block, -1)
			for _, hexVal := range matches {
				lower := strings.ToLower(hexVal)
				if !seen[lower] {
					seen[lower] = true
					colors = append(colors, lower)
				}
			}
		}
	}

	if len(colors) > 6 {
		colors = colors[:6]
	}
	return colors
}

func collectUichemyWidgets(elements []ElementorElement, out *[]ElementorElement) {
	for _, el := range elements {
		if el.ElType == "widget" && len(el.Settings) > 0 && string(el.Settings) != "[]" {
			var settingsMap map[string]interface{}
			if err := json.Unmarshal(el.Settings, &settingsMap); err == nil {
				if rawHTML, ok := settingsMap["raw_html"].(string); ok && strings.TrimSpace(rawHTML) != "" {
					*out = append(*out, el)
					continue
				}
			}
		}
		if len(el.Elements) > 0 {
			collectUichemyWidgets(el.Elements, out)
		}
	}
}

func replaceFirstCandidate(templateHTML string, placeholder string, candidates ...string) (string, string, bool) {
	for _, cand := range candidates {
		if cand == "" {
			continue
		}
		idx := strings.Index(templateHTML, cand)
		if idx >= 0 {
			updated := templateHTML[:idx] + placeholder + templateHTML[idx+len(cand):]
			return updated, cand, true
		}
	}
	return templateHTML, "", false
}

func stringFromMap(m map[string]interface{}, key string) string {
	if v, ok := m[key]; ok {
		if s, ok := v.(string); ok {
			return s
		}
	}
	return ""
}

func buildTextCandidates(rawVal string) []string {
	cleanVal := strings.TrimSpace(stripZeroWidth(rawVal))
	escapedClean := html.EscapeString(cleanVal)
	escapedRaw := html.EscapeString(rawVal)

	candidates := []string{
		">" + rawVal + "<",
		">" + escapedRaw + "<",
		">" + cleanVal + "<",
		">" + escapedClean + "<",
		">\u200b" + cleanVal + "\u200b<",
		">\u200b" + escapedClean + "\u200b<",
		">\u200b" + cleanVal + "<",
		">\u200b" + escapedClean + "<",
	}

	return candidates
}

func replaceFirstTextInTag(templateHTML string, placeholder string, rawVal string) (string, string, bool) {
	for _, cand := range buildTextCandidates(rawVal) {
		inner := cand[1 : len(cand)-1]
		if inner == "" {
			continue
		}
		idx := strings.Index(templateHTML, cand)
		if idx >= 0 {
			updated := templateHTML[:idx+1] + placeholder + templateHTML[idx+len(cand)-1:]
			return updated, inner, true
		}
	}

	// Fallback for text before or after <br> inside a tag (e.g., quote lines or place lines)
	cleanVal := strings.TrimSpace(stripZeroWidth(rawVal))
	escapedClean := html.EscapeString(cleanVal)
	for _, sub := range []string{rawVal, escapedClean, cleanVal} {
		if sub == "" {
			continue
		}
		for _, pattern := range []string{
			">" + sub + "<br>",
			">" + sub + "<br/>",
			"<br>" + sub + "<",
			"<br/>" + sub + "<",
		} {
			idx := strings.Index(templateHTML, pattern)
			if idx >= 0 {
				var updated string
				if strings.HasPrefix(pattern, ">") {
					suffix := pattern[1+len(sub):]
					updated = templateHTML[:idx+1] + placeholder + suffix + templateHTML[idx+len(pattern):]
				} else {
					prefix := pattern[:len(pattern)-1-len(sub)]
					updated = templateHTML[:idx] + prefix + placeholder + "<" + templateHTML[idx+len(pattern):]
				}
				return updated, sub, true
			}
		}
	}

	return templateHTML, "", false
}

func extractSlotIndices(settingsMap map[string]interface{}) []int {
	idxSet := make(map[int]bool)
	for k := range settingsMap {
		if m := slotKeyRegex.FindStringSubmatch(k); len(m) > 1 {
			if n, err := strconv.Atoi(m[1]); err == nil {
				idxSet[n] = true
			}
		} else if m := slotImageFlagRegex.FindStringSubmatch(k); len(m) > 1 {
			if n, err := strconv.Atoi(m[1]); err == nil {
				idxSet[n] = true
			}
		} else if m := slotLinkFlagRegex.FindStringSubmatch(k); len(m) > 1 {
			if n, err := strconv.Atoi(m[1]); err == nil {
				idxSet[n] = true
			}
		}
	}

	indices := make([]int, 0, len(idxSet))
	for n := range idxSet {
		indices = append(indices, n)
	}
	sort.Ints(indices)
	return indices
}

func extractFieldsFromSlots(
	sectionName string,
	settingsMap map[string]interface{},
	rawHTML string,
	indices []int,
) ([]parsedTemplateField, string, map[string]TemplateBinding) {
	templateHTML := rawHTML
	fields := make([]parsedTemplateField, 0)
	bindings := make(map[string]TemplateBinding)
	sortOrder := 1

	for _, n := range indices {
		visKey := fmt.Sprintf("slot_%d_visible", n)
		if vis := stringFromMap(settingsMap, visKey); strings.EqualFold(vis, "no") {
			continue
		}

		isImage := strings.EqualFold(stringFromMap(settingsMap, fmt.Sprintf("slot_%d_is_image", n)), "yes")
		isLink := strings.EqualFold(stringFromMap(settingsMap, fmt.Sprintf("slot_%d_is_link", n)), "yes")

		if isImage {
			imgObj, _ := settingsMap[fmt.Sprintf("slot_%d_image", n)].(map[string]interface{})
			imgURL := stringFromMap(imgObj, "url")
			imgAlt := strings.TrimSpace(stringFromMap(settingsMap, fmt.Sprintf("slot_%d_image_alt", n)))
			if strings.TrimSpace(imgURL) == "" {
				continue
			}

			fieldKey := fmt.Sprintf("slot_%d_image", n)
			placeholder := "{{" + fieldKey + "}}"
			var matched string
			var ok bool
			templateHTML, matched, ok = replaceFirstCandidate(
				templateHTML,
				`src="`+placeholder+`"`,
				`src="`+imgURL+`"`,
				`src="`+html.EscapeString(imgURL)+`"`,
			)
			if ok {
				matched = strings.TrimSuffix(strings.TrimPrefix(matched, `src="`), `"`)
			} else {
				matched = imgURL
			}

			label := fmt.Sprintf("%s - Gambar %d", sectionName, n+1)
			if imgAlt != "" {
				label = fmt.Sprintf("Gambar (%s)", truncateLabel(imgAlt, 80))
			}

			binding := TemplateBinding{
				Kind:       "slot_image",
				SlotIndex:  n,
				RawDefault: matched,
			}
			bindings[fieldKey] = binding
			fields = append(fields, parsedTemplateField{
				FieldKey:     fieldKey,
				Label:        label,
				FieldType:    "image",
				DefaultValue: imgURL,
				SortOrder:    sortOrder,
				Binding:      binding,
			})
			sortOrder++
			continue
		}

		if isLink {
			linkText := strings.TrimSpace(stripZeroWidth(stringFromMap(settingsMap, fmt.Sprintf("slot_%d_link_text", n))))
			linkObj, _ := settingsMap[fmt.Sprintf("slot_%d_link", n)].(map[string]interface{})
			linkURL := strings.TrimSpace(stringFromMap(linkObj, "url"))

			if linkText != "" {
				fieldKey := fmt.Sprintf("slot_%d_link_text", n)
				placeholder := "{{" + fieldKey + "}}"
				var matched string
				templateHTML, matched, _ = replaceFirstTextInTag(templateHTML, placeholder, linkText)
				if matched == "" {
					matched = linkText
				}

				binding := TemplateBinding{
					Kind:       "slot_link_text",
					SlotIndex:  n,
					RawDefault: matched,
				}
				bindings[fieldKey] = binding
				fields = append(fields, parsedTemplateField{
					FieldKey:     fieldKey,
					Label:        fmt.Sprintf("Teks Tombol (%s)", truncateLabel(linkText, 60)),
					FieldType:    "text",
					DefaultValue: linkText,
					SortOrder:    sortOrder,
					Binding:      binding,
				})
				sortOrder++
			}

			if linkURL != "" && !strings.HasPrefix(linkURL, "#") {
				fieldKey := fmt.Sprintf("slot_%d_url", n)
				placeholder := "{{" + fieldKey + "}}"
				var matched string
				var ok bool
				templateHTML, matched, ok = replaceFirstCandidate(
					templateHTML,
					`href="`+placeholder+`"`,
					`href="`+html.EscapeString(linkURL)+`"`,
					`href="`+linkURL+`"`,
				)
				if ok {
					matched = strings.TrimSuffix(strings.TrimPrefix(matched, `href="`), `"`)
				} else {
					matched = linkURL
				}

				label := fmt.Sprintf("%s - Link URL %d", sectionName, n+1)
				if linkText != "" {
					label = fmt.Sprintf("URL Tombol (%s)", truncateLabel(linkText, 60))
				}

				binding := TemplateBinding{
					Kind:       "slot_link_url",
					SlotIndex:  n,
					RawDefault: matched,
				}
				bindings[fieldKey] = binding
				fields = append(fields, parsedTemplateField{
					FieldKey:     fieldKey,
					Label:        label,
					FieldType:    "url",
					DefaultValue: linkURL,
					SortOrder:    sortOrder,
					Binding:      binding,
				})
				sortOrder++
			}
			continue
		}

		rawText := stringFromMap(settingsMap, fmt.Sprintf("slot_%d", n))
		cleanText := strings.TrimSpace(stripZeroWidth(rawText))
		if cleanText == "" {
			continue
		}

		fieldKey := fmt.Sprintf("slot_%d", n)
		placeholder := "{{" + fieldKey + "}}"
		var matched string
		templateHTML, matched, _ = replaceFirstTextInTag(templateHTML, placeholder, rawText)
		if matched == "" {
			matched = rawText
		}

		binding := TemplateBinding{
			Kind:       "slot_text",
			SlotIndex:  n,
			RawDefault: matched,
		}
		bindings[fieldKey] = binding
		fields = append(fields, parsedTemplateField{
			FieldKey:     fieldKey,
			Label:        fmt.Sprintf("%s - %s", sectionName, truncateLabel(cleanText, 50)),
			FieldType:    "text",
			DefaultValue: cleanText,
			SortOrder:    sortOrder,
			Binding:      binding,
		})
		sortOrder++
	}

	return fields, templateHTML, bindings
}

func extractFieldsFromRawHTML(
	sectionName string,
	rawHTML string,
) ([]parsedTemplateField, string, map[string]TemplateBinding) {
	templateHTML := rawHTML
	fields := make([]parsedTemplateField, 0)
	bindings := make(map[string]TemplateBinding)
	sortOrder := 1

	// 1. Check for countdown data-target attribute
	if m := dataTargetRegex.FindStringSubmatch(templateHTML); len(m) == 4 {
		targetVal := strings.TrimSpace(m[2])
		if targetVal != "" {
			fieldKey := "countdown_target"
			placeholder := "{{" + fieldKey + "}}"
			templateHTML = dataTargetRegex.ReplaceAllString(templateHTML, "${1}"+placeholder+"${3}")
			binding := TemplateBinding{
				Kind:       "countdown_target",
				RawDefault: targetVal,
			}
			bindings[fieldKey] = binding
			fields = append(fields, parsedTemplateField{
				FieldKey:     fieldKey,
				Label:        fmt.Sprintf("%s - Target Waktu Countdown", sectionName),
				FieldType:    "text",
				DefaultValue: targetVal,
				SortOrder:    sortOrder,
				Binding:      binding,
			})
			sortOrder++
		}
	}

	// 2. Extract <img> tags in order
	imgMatches := htmlImgTagRegex.FindAllStringSubmatch(templateHTML, -1)
	for i, m := range imgMatches {
		if len(m) < 2 {
			continue
		}
		imgTag := m[0]
		imgURL := strings.TrimSpace(m[1])
		if imgURL == "" {
			continue
		}
		fieldKey := fmt.Sprintf("image_%d", i+1)
		placeholder := "{{" + fieldKey + "}}"
		var ok bool
		templateHTML, _, ok = replaceFirstCandidate(
			templateHTML,
			`src="`+placeholder+`"`,
			`src="`+imgURL+`"`,
		)
		if !ok {
			continue
		}

		label := fmt.Sprintf("%s - Gambar %d", sectionName, i+1)
		if altMatch := htmlImgAltRegex.FindStringSubmatch(imgTag); len(altMatch) > 1 && strings.TrimSpace(altMatch[1]) != "" {
			label = fmt.Sprintf("Gambar (%s)", truncateLabel(strings.TrimSpace(altMatch[1]), 80))
		}

		binding := TemplateBinding{
			Kind:       "html_image",
			SlotIndex:  i + 1,
			RawDefault: imgURL,
		}
		bindings[fieldKey] = binding
		fields = append(fields, parsedTemplateField{
			FieldKey:     fieldKey,
			Label:        label,
			FieldType:    "image",
			DefaultValue: html.UnescapeString(imgURL),
			SortOrder:    sortOrder,
			Binding:      binding,
		})
		sortOrder++
	}

	// 3. Extract leaf text nodes (<h1>..<h6>, <p>)
	textMatches := htmlTextLeafRegex.FindAllStringSubmatch(templateHTML, -1)
	textIdx := 1
	for _, m := range textMatches {
		if len(m) < 4 {
			continue
		}
		attrs := m[2]
		innerHTML := m[3]

		// Skip countdown digit/unit elements or empty status messages
		if strings.Contains(attrs, "ucx-countdown__") || strings.Contains(attrs, "ucx-rsvp__msg") {
			continue
		}

		// Convert <br> to newline for clean Partner editing
		normalized := strings.ReplaceAll(innerHTML, "<br>", "\n")
		normalized = strings.ReplaceAll(normalized, "<br/>", "\n")
		normalized = strings.ReplaceAll(normalized, "<br />", "\n")
		normalized = htmlTagStripRegex.ReplaceAllString(normalized, "")
		normalized = html.UnescapeString(normalized)
		cleanText := strings.TrimSpace(stripZeroWidth(normalized))
		if cleanText == "" {
			continue
		}

		fieldKey := fmt.Sprintf("text_%d", textIdx)
		placeholder := "{{" + fieldKey + "}}"
		var ok bool
		templateHTML, _, ok = replaceFirstCandidate(
			templateHTML,
			">"+placeholder+"<",
			">"+innerHTML+"<",
		)
		if !ok {
			continue
		}

		binding := TemplateBinding{
			Kind:       "html_text",
			SlotIndex:  textIdx,
			RawDefault: innerHTML,
		}
		bindings[fieldKey] = binding
		fields = append(fields, parsedTemplateField{
			FieldKey:     fieldKey,
			Label:        fmt.Sprintf("%s - %s", sectionName, truncateLabel(strings.ReplaceAll(cleanText, "\n", " "), 50)),
			FieldType:    "text",
			DefaultValue: cleanText,
			SortOrder:    sortOrder,
			Binding:      binding,
		})
		sortOrder++
		textIdx++
	}

	return fields, templateHTML, bindings
}

func truncateLabel(s string, maxRunes int) string {
	s = strings.TrimSpace(s)
	if utf8.RuneCountInString(s) <= maxRunes {
		return s
	}
	runes := []rune(s)
	return string(runes[:maxRunes])
}

// ParseElementorTemplateJSON parses a WordPress Elementor + UiChemy export JSON into sections, fields, and extracted colors.
func ParseElementorTemplateJSON(rawBytes []byte) ([]parsedTemplateSection, []string, error) {
	var doc ElementorExportDocument
	if err := json.Unmarshal(rawBytes, &doc); err != nil {
		return nil, nil, fmt.Errorf("invalid JSON format: %w", err)
	}

	if len(doc.Content) == 0 {
		return nil, nil, errors.New("JSON content array cannot be empty")
	}

	widgets := make([]ElementorElement, 0)
	collectUichemyWidgets(doc.Content, &widgets)
	if len(widgets) == 0 {
		return nil, nil, errors.New("no uichemy-composer or raw_html sections found in content")
	}

	var (
		sharedPageHead   string
		sharedSiteHead   string
		sharedPageFooter string
		sharedDepsPage   string
	)

	sections := make([]parsedTemplateSection, 0, len(widgets))
	for i, w := range widgets {
		var settingsMap map[string]interface{}
		if err := json.Unmarshal(w.Settings, &settingsMap); err != nil {
			return nil, nil, fmt.Errorf("invalid widget settings at index %d: %w", i, err)
		}

		title := strings.TrimSpace(stringFromMap(settingsMap, "_title"))
		if title == "" {
			title = fmt.Sprintf("Section %d", i+1)
		}
		rawHTML := stringFromMap(settingsMap, "raw_html")
		rawCSS := stringFromMap(settingsMap, "raw_css")
		rawJS := stringFromMap(settingsMap, "raw_js")
		rawJSPlacement := stringFromMap(settingsMap, "raw_js_placement")

		pageHead := stringFromMap(settingsMap, "page_custom_code_head")
		siteHead := stringFromMap(settingsMap, "site_custom_code_head")
		pageFooter := stringFromMap(settingsMap, "page_custom_code_footer")
		depsPage := stringFromMap(settingsMap, "raw_deps_page")

		if sharedPageHead == "" && pageHead != "" {
			sharedPageHead = pageHead
		}
		if sharedSiteHead == "" && siteHead != "" {
			sharedSiteHead = siteHead
		}
		if sharedPageFooter == "" && pageFooter != "" {
			sharedPageFooter = pageFooter
		}
		if sharedDepsPage == "" && depsPage != "" {
			sharedDepsPage = depsPage
		}

		secType := inferSectionType(rawHTML, title, i, len(widgets))

		slotIndices := extractSlotIndices(settingsMap)
		var (
			fields       []parsedTemplateField
			templateHTML string
			bindings     map[string]TemplateBinding
		)
		if len(slotIndices) > 0 {
			fields, templateHTML, bindings = extractFieldsFromSlots(title, settingsMap, rawHTML, slotIndices)
		} else {
			fields, templateHTML, bindings = extractFieldsFromRawHTML(title, rawHTML)
		}

		// Preserve compact widget settings (excluding duplicated bulky head/footer strings on every widget)
		compactWidgetSettings := make(map[string]interface{}, len(settingsMap))
		for k, v := range settingsMap {
			switch k {
			case "page_custom_code_head", "site_custom_code_head", "page_custom_code_footer", "raw_deps_page":
				continue
			default:
				compactWidgetSettings[k] = v
			}
		}

		wpMeta := &TemplateSectionWPMeta{
			WidgetSettings: compactWidgetSettings,
		}
		if i == 0 {
			wpMeta.Version = doc.Version
			wpMeta.Title = doc.Title
			wpMeta.Type = doc.Type
			wpMeta.PageSettings = doc.PageSettings
			wpMeta.RootID = doc.Content[0].ID
			wpMeta.RootSettings = doc.Content[0].Settings
		}

		secSettings := TemplateSectionSettings{
			ElementID:      w.ID,
			WidgetType:     w.WidgetType,
			RawHTML:        rawHTML,
			TemplateHTML:   templateHTML,
			RenderedHTML:   rawHTML,
			RawCSS:         rawCSS,
			RawJS:          rawJS,
			RawJSPlacement: rawJSPlacement,
			WPMeta:         wpMeta,
			FieldBindings:  bindings,
		}
		if i == 0 {
			secSettings.PageCustomCodeHead = sharedPageHead
			secSettings.SiteCustomCodeHead = sharedSiteHead
			secSettings.PageCustomCodeFooter = sharedPageFooter
			secSettings.RawDepsPage = sharedDepsPage
		}

		sections = append(sections, parsedTemplateSection{
			Name:      title,
			Type:      secType,
			SortOrder: i + 1,
			Settings:  secSettings,
			Fields:    fields,
		})
	}

	extractedColors := extractColorsFromCSS(sharedSiteHead, sharedPageHead)
	if len(sections) > 0 {
		sections[0].Settings.ExtractedColors = extractedColors
	}

	return sections, extractedColors, nil
}

func normalizeHexColor(raw string) string {
	s := strings.TrimSpace(strings.ToLower(raw))
	if !strings.HasPrefix(s, "#") {
		return ""
	}
	hexPart := s[1:]
	if len(hexPart) == 3 {
		hexPart = string([]byte{
			hexPart[0], hexPart[0],
			hexPart[1], hexPart[1],
			hexPart[2], hexPart[2],
		})
	}
	if len(hexPart) == 8 {
		hexPart = hexPart[:6]
	}
	if len(hexPart) != 6 {
		return ""
	}
	for _, ch := range hexPart {
		if !((ch >= '0' && ch <= '9') || (ch >= 'a' && ch <= 'f')) {
			return ""
		}
	}
	return "#" + hexPart
}

// mapHexToStandardColorCategory maps a HEX color via HSL into PRD v7.0 §5.3 standard categories.
func mapHexToStandardColorCategory(hexStr string) string {
	norm := normalizeHexColor(hexStr)
	if norm == "" {
		return ""
	}
	rInt, err1 := strconv.ParseInt(norm[1:3], 16, 64)
	gInt, err2 := strconv.ParseInt(norm[3:5], 16, 64)
	bInt, err3 := strconv.ParseInt(norm[5:7], 16, 64)
	if err1 != nil || err2 != nil || err3 != nil {
		return ""
	}

	r := float64(rInt) / 255.0
	g := float64(gInt) / 255.0
	b := float64(bInt) / 255.0

	maxVal := math.Max(r, math.Max(g, b))
	minVal := math.Min(r, math.Min(g, b))
	delta := maxVal - minVal
	l := (maxVal + minVal) / 2.0

	var h, s float64
	if delta > 0 {
		if l > 0.5 {
			s = delta / (2.0 - maxVal - minVal)
		} else {
			s = delta / (maxVal + minVal)
		}
		switch maxVal {
		case r:
			h = (g - b) / delta
			if g < b {
				h += 6.0
			}
		case g:
			h = (b-r)/delta + 2.0
		case b:
			h = (r-g)/delta + 4.0
		}
		h *= 60.0
	}

	lPct := l * 100.0
	sPct := s * 100.0

	if lPct >= 93.0 && sPct <= 25.0 {
		return "Putih/Ivory"
	}
	if lPct <= 18.0 && sPct <= 30.0 {
		return "Hitam/Gelap"
	}
	if lPct >= 75.0 && h >= 25.0 && h <= 65.0 && sPct <= 55.0 {
		return "Cream/Beige"
	}
	if sPct < 12.0 {
		if lPct >= 75.0 {
			return "Putih/Ivory"
		}
		if lPct <= 30.0 {
			return "Hitam/Gelap"
		}
		return "Cream/Beige"
	}

	switch {
	case h >= 38.0 && h <= 65.0 && lPct >= 35.0:
		return "Emas"
	case h > 65.0 && h <= 170.0:
		return "Hijau/Sage"
	case h > 170.0 && h <= 260.0:
		return "Biru/Navy"
	case h > 260.0 && h <= 345.0:
		if lPct >= 50.0 {
			return "Pink/Rose"
		}
		return "Merah/Marun"
	case (h > 345.0 || h < 15.0):
		if lPct >= 62.0 {
			return "Pink/Rose"
		}
		return "Merah/Marun"
	default: // 15 <= h < 38
		if lPct >= 78.0 {
			return "Cream/Beige"
		}
		return "Cokelat/Terracotta"
	}
}

func buildTemplateColorPalette(rawColors []string) TemplateColorPalette {
	swatches := make([]string, 0, 4)
	seenHex := make(map[string]bool)
	categories := make([]string, 0, 4)
	seenCat := make(map[string]bool)

	for _, c := range rawColors {
		norm := normalizeHexColor(c)
		if norm == "" || seenHex[norm] {
			continue
		}
		seenHex[norm] = true
		if len(swatches) < 4 {
			swatches = append(swatches, norm)
		}
		cat := mapHexToStandardColorCategory(norm)
		if cat != "" && !seenCat[cat] {
			seenCat[cat] = true
			categories = append(categories, cat)
		}
	}

	palette := TemplateColorPalette{
		Swatches:   swatches,
		Categories: categories,
	}
	if len(swatches) > 0 {
		palette.Primary = swatches[0]
	}
	if len(swatches) > 1 {
		palette.Secondary = swatches[1]
	}
	return palette
}

var prdNineWidgetKeys = []string{
	"event_details",
	"gallery",
	"countdown",
	"music",
	"rsvp",
	"guestbook",
	"digital_gift",
	"location_maps",
	"video_greeting_slot",
}

func detectTemplateWidgets(rawJSON []byte, sections []parsedTemplateSection) ([]string, bool) {
	detected := make(map[string]bool, len(prdNineWidgetKeys))
	supportVideo := false

	scanText := func(s string) {
		if s == "" {
			return
		}
		lower := strings.ToLower(s)
		if strings.Contains(lower, "event_details") || strings.Contains(lower, "ucx-events") || strings.Contains(lower, "acara") || strings.Contains(lower, "resepsi") || strings.Contains(lower, "akad") {
			detected["event_details"] = true
		}
		if strings.Contains(lower, "gallery") || strings.Contains(lower, "ucx-gallery") || strings.Contains(lower, "galeri") {
			detected["gallery"] = true
		}
		if strings.Contains(lower, "countdown") || strings.Contains(lower, "ucx-countdown") || strings.Contains(lower, "hitung_mundur") || strings.Contains(lower, "menuju hari") {
			detected["countdown"] = true
		}
		if strings.Contains(lower, "music") || strings.Contains(lower, "musik") || strings.Contains(lower, "audio") || strings.Contains(lower, "backgroundmusic") {
			detected["music"] = true
		}
		if strings.Contains(lower, "rsvp") || strings.Contains(lower, "konfirmasi") || strings.Contains(lower, "kehadiran") {
			detected["rsvp"] = true
		}
		if strings.Contains(lower, "guestbook") || strings.Contains(lower, "buku_tamu") || strings.Contains(lower, "ucapan") || strings.Contains(lower, "wishes") {
			detected["guestbook"] = true
		}
		if strings.Contains(lower, "digital_gift") || strings.Contains(lower, "ucx-gift") || strings.Contains(lower, "amplop") || strings.Contains(lower, "hadiah") || strings.Contains(lower, "rekening") {
			detected["digital_gift"] = true
		}
		if strings.Contains(lower, "location_maps") || strings.Contains(lower, "maps.google") || strings.Contains(lower, "google.com/maps") || strings.Contains(lower, "maps_url") || strings.Contains(lower, "peta lokasi") {
			detected["location_maps"] = true
		}
		if strings.Contains(lower, "video_greeting") || strings.Contains(lower, "videogreeting") {
			detected["video_greeting_slot"] = true
			supportVideo = true
		}
	}

	// Check explicit JSON flag "support_video_greeting": true
	var rootObj map[string]interface{}
	if err := json.Unmarshal(rawJSON, &rootObj); err == nil {
		if v, ok := rootObj["support_video_greeting"].(bool); ok && v {
			detected["video_greeting_slot"] = true
			supportVideo = true
		}
		if metaObj, ok := rootObj["metadata"].(map[string]interface{}); ok {
			if v, ok := metaObj["support_video_greeting"].(bool); ok && v {
				detected["video_greeting_slot"] = true
				supportVideo = true
			}
		}
	}

	for _, sec := range sections {
		scanText(sec.Type)
		scanText(sec.Name)
		scanText(sec.Settings.RawHTML)
		if len(sec.Settings.SectionConfig) > 0 {
			scanText(string(sec.Settings.SectionConfig))
		}
		if sec.Settings.SupportVideoGreeting {
			detected["video_greeting_slot"] = true
			supportVideo = true
		}
	}

	result := make([]string, 0, len(detected))
	for _, key := range prdNineWidgetKeys {
		if detected[key] {
			result = append(result, key)
		}
	}
	return result, supportVideo
}

// ParseInviteUStructuredTemplateJSON parses InviteU structured template JSON (sections / document.sections / combinedRawHtml).
func ParseInviteUStructuredTemplateJSON(rawBytes []byte) ([]parsedTemplateSection, []string, error) {
	var root map[string]interface{}
	if err := json.Unmarshal(rawBytes, &root); err != nil {
		return nil, nil, fmt.Errorf("invalid JSON format: %w", err)
	}

	var rawSections []interface{}
	if arr, ok := root["sections"].([]interface{}); ok && len(arr) > 0 {
		rawSections = arr
	} else if docObj, ok := root["document"].(map[string]interface{}); ok {
		if arr, ok := docObj["sections"].([]interface{}); ok && len(arr) > 0 {
			rawSections = arr
		}
	}

	// Collect theme/color palette hints
	colorCandidates := make([]string, 0, 8)
	addColorIfHex := func(val interface{}) {
		if s, ok := val.(string); ok {
			if norm := normalizeHexColor(s); norm != "" {
				colorCandidates = append(colorCandidates, norm)
			}
		}
	}
	extractColorsFromMap := func(m map[string]interface{}) {
		for _, k := range []string{"primary", "secondary", "accent", "background", "surface", "text", "primaryColor", "secondaryColor", "backgroundColor", "accentColor", "textColor"} {
			addColorIfHex(m[k])
		}
	}

	extractColorsFromMap(root)
	var themeConfigBytes json.RawMessage
	if tc, ok := root["themeConfig"]; ok && tc != nil {
		if b, err := json.Marshal(tc); err == nil {
			themeConfigBytes = b
		}
		if tcMap, ok := tc.(map[string]interface{}); ok {
			extractColorsFromMap(tcMap)
			if cp, ok := tcMap["colorPalette"].(map[string]interface{}); ok {
				extractColorsFromMap(cp)
			}
		}
	}
	if tt, ok := root["theme_tokens"]; ok && tt != nil {
		if len(themeConfigBytes) == 0 {
			if b, err := json.Marshal(tt); err == nil {
				themeConfigBytes = b
			}
		}
		if ttMap, ok := tt.(map[string]interface{}); ok {
			extractColorsFromMap(ttMap)
			if cp, ok := ttMap["colorPalette"].(map[string]interface{}); ok {
				extractColorsFromMap(cp)
			}
		}
	}
	if metaObj, ok := root["metadata"].(map[string]interface{}); ok {
		extractColorsFromMap(metaObj)
		if tc, ok := metaObj["themeConfig"].(map[string]interface{}); ok {
			extractColorsFromMap(tc)
			if cp, ok := tc["colorPalette"].(map[string]interface{}); ok {
				extractColorsFromMap(cp)
			}
		}
	}

	supportVideo := false
	if v, ok := root["support_video_greeting"].(bool); ok && v {
		supportVideo = true
	}

	combinedHTML := stringFromMap(root, "combinedRawHtml")
	combinedCSS := stringFromMap(root, "combinedRawCss")
	siteHead := stringFromMap(root, "site_custom_code_head")
	pageHead := stringFromMap(root, "page_custom_code_head")
	pageFooter := stringFromMap(root, "page_custom_code_footer")

	if len(rawSections) == 0 && strings.TrimSpace(combinedHTML) == "" {
		return nil, nil, errors.New("JSON must contain either Elementor 'content' or InviteU 'sections'")
	}

	sections := make([]parsedTemplateSection, 0, len(rawSections)+1)

	if len(rawSections) == 0 && strings.TrimSpace(combinedHTML) != "" {
		fields, tmplHTML, bindings := extractFieldsFromRawHTML("Invitation", combinedHTML)
		cssColors := extractColorsFromCSS(siteHead, pageHead, combinedCSS)
		colorCandidates = append(colorCandidates, cssColors...)
		secSettings := TemplateSectionSettings{
			RawHTML:              combinedHTML,
			TemplateHTML:         tmplHTML,
			RenderedHTML:         combinedHTML,
			RawCSS:               combinedCSS,
			SiteCustomCodeHead:   siteHead,
			PageCustomCodeHead:   pageHead,
			PageCustomCodeFooter: pageFooter,
			ExtractedColors:      colorCandidates,
			FieldBindings:        bindings,
			ThemeConfig:          themeConfigBytes,
			SupportVideoGreeting: supportVideo,
		}
		sections = append(sections, parsedTemplateSection{
			Name:      "Main Invitation",
			Type:      "cover",
			SortOrder: 1,
			Settings:  secSettings,
			Fields:    fields,
		})
		return sections, buildTemplateColorPalette(colorCandidates).Swatches, nil
	}

	for i, rawSec := range rawSections {
		secMap, ok := rawSec.(map[string]interface{})
		if !ok {
			continue
		}
		secName := strings.TrimSpace(stringFromMap(secMap, "name"))
		secType := strings.TrimSpace(stringFromMap(secMap, "type"))
		if secType == "" {
			secType = "custom"
		}
		if secName == "" {
			secName = fmt.Sprintf("Section %d", i+1)
		}
		if len(secType) > 100 {
			secType = secType[:100]
		}

		if settingsMap, ok := secMap["settings"].(map[string]interface{}); ok {
			extractColorsFromMap(settingsMap)
		}

		secConfigBytes, _ := json.Marshal(secMap)
		rawHTML := stringFromMap(secMap, "raw_html")
		rawCSS := stringFromMap(secMap, "raw_css")
		if settingsMap, ok := secMap["settings"].(map[string]interface{}); ok {
			if rawHTML == "" {
				rawHTML = stringFromMap(settingsMap, "raw_html")
			}
			if rawCSS == "" {
				rawCSS = stringFromMap(settingsMap, "raw_css")
			}
		}

		fields := make([]parsedTemplateField, 0)
		bindings := make(map[string]TemplateBinding)
		templateHTML := rawHTML

		if strings.TrimSpace(rawHTML) != "" {
			fields, templateHTML, bindings = extractFieldsFromRawHTML(secName, rawHTML)
		} else if contentMap, ok := secMap["content"].(map[string]interface{}); ok {
			contentKeys := make([]string, 0, len(contentMap))
			for k := range contentMap {
				contentKeys = append(contentKeys, k)
			}
			sort.Strings(contentKeys)
			sortOrder := 1
			for _, k := range contentKeys {
				valStr, ok := contentMap[k].(string)
				if !ok || strings.TrimSpace(valStr) == "" {
					continue
				}
				fieldType := "text"
				lowerK := strings.ToLower(k)
				if strings.Contains(lowerK, "image") || strings.Contains(lowerK, "photo") || strings.Contains(lowerK, "avatar") {
					fieldType = "image"
				} else if strings.Contains(lowerK, "url") || strings.Contains(lowerK, "link") || strings.Contains(lowerK, "maps") {
					fieldType = "url"
				}
				fieldKey := slugifyTemplateName(k)
				if len(fieldKey) > 100 {
					fieldKey = fieldKey[:100]
				}
				fields = append(fields, parsedTemplateField{
					FieldKey:     fieldKey,
					Label:        fmt.Sprintf("%s - %s", secName, truncateLabel(k, 60)),
					FieldType:    fieldType,
					DefaultValue: strings.TrimSpace(valStr),
					SortOrder:    sortOrder,
				})
				sortOrder++
			}
		}

		secSettings := TemplateSectionSettings{
			ElementID:            stringFromMap(secMap, "id"),
			RawHTML:              rawHTML,
			TemplateHTML:         templateHTML,
			RenderedHTML:         rawHTML,
			RawCSS:               rawCSS,
			FieldBindings:        bindings,
			SectionConfig:        secConfigBytes,
			SupportVideoGreeting: supportVideo,
		}
		if i == 0 {
			secSettings.SiteCustomCodeHead = siteHead
			secSettings.PageCustomCodeHead = pageHead
			secSettings.PageCustomCodeFooter = pageFooter
			secSettings.ThemeConfig = themeConfigBytes
			if strings.TrimSpace(combinedHTML) != "" && secSettings.RawHTML == "" {
				secSettings.RawHTML = combinedHTML
				secSettings.RenderedHTML = combinedHTML
			}
			if strings.TrimSpace(combinedCSS) != "" && secSettings.RawCSS == "" {
				secSettings.RawCSS = combinedCSS
			}
		}

		sections = append(sections, parsedTemplateSection{
			Name:      secName,
			Type:      secType,
			SortOrder: i + 1,
			Settings:  secSettings,
			Fields:    fields,
		})
	}

	if len(sections) == 0 {
		return nil, nil, errors.New("no valid sections found in JSON")
	}

	cssColors := extractColorsFromCSS(siteHead, pageHead, combinedCSS)
	colorCandidates = append(colorCandidates, cssColors...)
	palette := buildTemplateColorPalette(colorCandidates)
	sections[0].Settings.ExtractedColors = palette.Swatches

	return sections, palette.Swatches, nil
}

// RenderSectionSettingsWithFields injects effective field values into section settings' TemplateHTML/RawHTML
// and sets settings.rendered_html so Frontend can render the section directly without a page builder.
func RenderSectionSettingsWithFields(rawSettings json.RawMessage, fieldValues map[string]string) json.RawMessage {
	if len(rawSettings) == 0 || string(rawSettings) == "null" {
		return rawSettings
	}

	var settingsMap map[string]interface{}
	if err := json.Unmarshal(rawSettings, &settingsMap); err != nil {
		return rawSettings
	}

	templateHTML, _ := settingsMap["template_html"].(string)
	rawHTML, _ := settingsMap["raw_html"].(string)
	if templateHTML == "" && rawHTML == "" {
		return rawSettings
	}

	baseHTML := templateHTML
	if baseHTML == "" {
		baseHTML = rawHTML
	}

	var bindings map[string]TemplateBinding
	if rawBindings, ok := settingsMap["field_bindings"]; ok {
		bBytes, err := json.Marshal(rawBindings)
		if err == nil {
			_ = json.Unmarshal(bBytes, &bindings)
		}
	}

	rendered := baseHTML
	for fieldKey, val := range fieldValues {
		placeholder := "{{" + fieldKey + "}}"
		if !strings.Contains(rendered, placeholder) {
			continue
		}

		binding, hasBinding := bindings[fieldKey]
		var replacement string
		if hasBinding && (binding.Kind == "slot_image" || binding.Kind == "html_image" || binding.Kind == "slot_link_url" || binding.Kind == "countdown_target") {
			replacement = html.EscapeString(strings.TrimSpace(val))
		} else {
			// Escape HTML special characters and convert newlines to <br>
			escaped := html.EscapeString(val)
			escaped = strings.ReplaceAll(escaped, "\r\n", "\n")
			escaped = strings.ReplaceAll(escaped, "\n", "<br>")
			replacement = escaped
		}

		rendered = strings.ReplaceAll(rendered, placeholder, replacement)
	}

	settingsMap["rendered_html"] = rendered
	updatedBytes, err := json.Marshal(settingsMap)
	if err != nil {
		return rawSettings
	}
	return json.RawMessage(updatedBytes)
}

func readTemplateJSONFromRequest(c *gin.Context) ([]byte, error) {
	c.Request.Body = http.MaxBytesReader(c.Writer, c.Request.Body, maxTemplateJSONUploadSize)
	contentType := strings.ToLower(c.GetHeader("Content-Type"))

	if strings.HasPrefix(contentType, "multipart/form-data") {
		fileHeader, err := c.FormFile("file")
		if err != nil {
			return nil, errors.New("multipart form must include a 'file' field containing the .json file")
		}
		f, err := fileHeader.Open()
		if err != nil {
			return nil, errors.New("could not open uploaded file")
		}
		defer f.Close()
		data, err := io.ReadAll(io.LimitReader(f, maxTemplateJSONUploadSize+1))
		if err != nil {
			return nil, err
		}
		if int64(len(data)) > maxTemplateJSONUploadSize {
			return nil, errors.New("uploaded JSON file exceeds 10MB limit")
		}
		return data, nil
	}

	data, err := io.ReadAll(c.Request.Body)
	if err != nil {
		return nil, err
	}
	if len(bytes.TrimSpace(data)) == 0 {
		return nil, errors.New("request body cannot be empty")
	}
	return data, nil
}

// ImportTemplateJSON handles POST /api/v1/templates/:id/import-json.
// It unpacks a WordPress Elementor/UiChemy JSON file into template_sections and template_fields.
func ImportTemplateJSON(pool *pgxpool.Pool) gin.HandlerFunc {
	return func(c *gin.Context) {
		userID, role, ok := templateAuthUser(c)
		if !ok {
			return
		}

		templateID, err := strconv.ParseInt(strings.TrimSpace(c.Param("id")), 10, 64)
		if err != nil || templateID <= 0 {
			c.JSON(http.StatusBadRequest, gin.H{
				"success": false,
				"message": "id must be a positive integer",
			})
			return
		}

		rawJSON, err := readTemplateJSONFromRequest(c)
		if err != nil {
			c.JSON(http.StatusBadRequest, gin.H{
				"success": false,
				"message": err.Error(),
				"errors": gin.H{
					"file": err.Error(),
				},
			})
			return
		}

		parsedSections, extractedColors, err := ParseElementorTemplateJSON(rawJSON)
		if err != nil {
			// Fallback: support InviteU Structured Template JSON (PRD v7.0 localhost -> online JSON)
			structuredSections, structuredColors, structErr := ParseInviteUStructuredTemplateJSON(rawJSON)
			if structErr != nil {
				c.JSON(http.StatusBadRequest, gin.H{
					"success": false,
					"message": "Invalid template JSON: " + err.Error(),
					"errors": gin.H{
						"json": err.Error(),
					},
				})
				return
			}
			parsedSections = structuredSections
			extractedColors = structuredColors
		}

		colorPalette := buildTemplateColorPalette(extractedColors)
		detectedWidgets, supportVideoGreeting := detectTemplateWidgets(rawJSON, parsedSections)
		colorPaletteBytes, _ := json.Marshal(colorPalette)
		detectedWidgetsBytes, _ := json.Marshal(detectedWidgets)

		ctx := c.Request.Context()
		tx, err := pool.BeginTx(ctx, pgx.TxOptions{})
		if err != nil {
			log.Printf("ImportTemplateJSON: begin tx: %v", err)
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Internal server error",
			})
			return
		}
		defer func() {
			_ = tx.Rollback(context.Background())
		}()

		var (
			designerID   int64
			status       string
			currentColor *string
		)
		err = tx.QueryRow(ctx, `
			SELECT designer_id, status, color
			FROM templates
			WHERE id = $1
			FOR UPDATE
		`, templateID).Scan(&designerID, &status, &currentColor)
		if err != nil {
			if errors.Is(err, pgx.ErrNoRows) {
				c.JSON(http.StatusNotFound, gin.H{
					"success": false,
					"message": "Template not found",
				})
				return
			}
			log.Printf("ImportTemplateJSON: query template %d: %v", templateID, err)
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Internal server error",
			})
			return
		}

		if role == "designer" {
			if designerID != userID {
				c.JSON(http.StatusForbidden, gin.H{
					"success": false,
					"message": "You do not have permission to modify this template",
				})
				return
			}
			if status != TemplateStatusDraft && status != TemplateStatusRevision {
				c.JSON(http.StatusConflict, gin.H{
					"success": false,
					"message": "Designer can only import JSON when template status is draft or revision",
					"errors": gin.H{
						"status": "template_not_editable_by_designer",
					},
				})
				return
			}
		}

		// Replace existing template_sections (ON DELETE CASCADE removes old template_fields)
		if _, err := tx.Exec(ctx, `DELETE FROM template_sections WHERE template_id = $1`, templateID); err != nil {
			log.Printf("ImportTemplateJSON: delete old sections for template %d: %v", templateID, err)
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Could not clear existing template sections",
			})
			return
		}

		respSections := make([]templateDetailSection, 0, len(parsedSections))
		totalFields := 0

		for _, sec := range parsedSections {
			settingsBytes, err := json.Marshal(sec.Settings)
			if err != nil {
				log.Printf("ImportTemplateJSON: marshal section settings: %v", err)
				c.JSON(http.StatusInternalServerError, gin.H{
					"success": false,
					"message": "Could not serialize section settings",
				})
				return
			}

			var sectionID int64
			err = tx.QueryRow(ctx, `
				INSERT INTO template_sections (
					template_id, name, type, sort_order, is_required, is_editable, settings
				)
				VALUES ($1, $2, $3, $4, TRUE, TRUE, $5)
				RETURNING id
			`, templateID, sec.Name, sec.Type, sec.SortOrder, settingsBytes).Scan(&sectionID)
			if err != nil {
				log.Printf("ImportTemplateJSON: insert section: %v", err)
				c.JSON(http.StatusInternalServerError, gin.H{
					"success": false,
					"message": "Could not save template section",
				})
				return
			}

			respFields := make([]templateDetailField, 0, len(sec.Fields))
			fieldValuesMap := make(map[string]string, len(sec.Fields))
			for _, fld := range sec.Fields {
				var fieldID int64
				defVal := fld.DefaultValue
				err := tx.QueryRow(ctx, `
					INSERT INTO template_fields (
						template_section_id, field_key, label, field_type, default_value,
						is_required, is_editable, sort_order
					)
					VALUES ($1, $2, $3, $4, $5, FALSE, TRUE, $6)
					RETURNING id
				`, sectionID, fld.FieldKey, fld.Label, fld.FieldType, defVal, fld.SortOrder).Scan(&fieldID)
				if err != nil {
					log.Printf("ImportTemplateJSON: insert field %s: %v", fld.FieldKey, err)
					c.JSON(http.StatusInternalServerError, gin.H{
						"success": false,
						"message": "Could not save template field",
					})
					return
				}

				fieldValuesMap[fld.FieldKey] = defVal
				defCopy := defVal
				respFields = append(respFields, templateDetailField{
					ID:           fieldID,
					FieldKey:     fld.FieldKey,
					Label:        fld.Label,
					FieldType:    fld.FieldType,
					DefaultValue: &defCopy,
					IsRequired:   false,
					IsEditable:   true,
					SortOrder:    fld.SortOrder,
				})
				totalFields++
			}

			renderedSettings := RenderSectionSettingsWithFields(json.RawMessage(settingsBytes), fieldValuesMap)
			respSections = append(respSections, templateDetailSection{
				ID:         sectionID,
				Name:       sec.Name,
				Type:       sec.Type,
				SortOrder:  sec.SortOrder,
				IsRequired: true,
				IsEditable: true,
				Settings:   renderedSettings,
				Fields:     respFields,
			})
		}

		// Auto-populate template color if currently empty and colors were extracted,
		// and always persist PRD v7.0 color_palette, detected_widgets, support_video_greeting.
		var updatedColor *string = currentColor
		if (currentColor == nil || strings.TrimSpace(*currentColor) == "") && len(extractedColors) > 0 {
			joinedColors := strings.Join(extractedColors, ",")
			if len(joinedColors) > 100 {
				joinedColors = joinedColors[:100]
			}
			updatedColor = &joinedColors
			_, err = tx.Exec(ctx, `
				UPDATE templates
				SET color = $2,
				    color_palette = $3,
				    detected_widgets = $4,
				    support_video_greeting = $5,
				    updated_at = CURRENT_TIMESTAMP
				WHERE id = $1
			`, templateID, joinedColors, colorPaletteBytes, detectedWidgetsBytes, supportVideoGreeting)
		} else {
			_, err = tx.Exec(ctx, `
				UPDATE templates
				SET color_palette = $2,
				    detected_widgets = $3,
				    support_video_greeting = $4,
				    updated_at = CURRENT_TIMESTAMP
				WHERE id = $1
			`, templateID, colorPaletteBytes, detectedWidgetsBytes, supportVideoGreeting)
		}
		if err != nil {
			log.Printf("ImportTemplateJSON: update template timestamp/color: %v", err)
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Could not update template metadata",
			})
			return
		}

		if err := tx.Commit(ctx); err != nil {
			log.Printf("ImportTemplateJSON: commit: %v", err)
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Could not commit template import",
			})
			return
		}

		c.JSON(http.StatusOK, gin.H{
			"success": true,
			"message": "Template JSON imported and unpacked successfully",
			"data": gin.H{
				"template_id":            templateID,
				"sections_count":         len(respSections),
				"fields_count":           totalFields,
				"extracted_colors":       extractedColors,
				"color_categories":       colorPalette.Categories,
				"color_palette":          colorPalette,
				"detected_widgets":       detectedWidgets,
				"support_video_greeting": supportVideoGreeting,
				"color":                  updatedColor,
				"sections":               respSections,
			},
		})
	}
}

// ExportTemplateJSON handles GET /api/v1/templates/:id/export-json.
// It reconstructs a WordPress Elementor / UiChemy compatible JSON document from template_sections and template_fields.
func ExportTemplateJSON(pool *pgxpool.Pool) gin.HandlerFunc {
	return func(c *gin.Context) {
		userID, role, ok := templateAuthUser(c)
		if !ok {
			return
		}

		templateID, err := strconv.ParseInt(strings.TrimSpace(c.Param("id")), 10, 64)
		if err != nil || templateID <= 0 {
			c.JSON(http.StatusBadRequest, gin.H{
				"success": false,
				"message": "id must be a positive integer",
			})
			return
		}

		ctx := c.Request.Context()
		var (
			designerID   int64
			templateName string
		)
		err = pool.QueryRow(ctx, `
			SELECT designer_id, name
			FROM templates
			WHERE id = $1
		`, templateID).Scan(&designerID, &templateName)
		if err != nil {
			if errors.Is(err, pgx.ErrNoRows) {
				c.JSON(http.StatusNotFound, gin.H{
					"success": false,
					"message": "Template not found",
				})
				return
			}
			log.Printf("ExportTemplateJSON: query template %d: %v", templateID, err)
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Internal server error",
			})
			return
		}

		if role == "designer" && designerID != userID {
			c.JSON(http.StatusForbidden, gin.H{
				"success": false,
				"message": "You do not have permission to export this template",
			})
			return
		}

		sectionRows, err := pool.Query(ctx, `
			SELECT id, name, sort_order, settings
			FROM template_sections
			WHERE template_id = $1
			ORDER BY sort_order ASC, id ASC
		`, templateID)
		if err != nil {
			log.Printf("ExportTemplateJSON: query sections: %v", err)
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Could not retrieve template sections",
			})
			return
		}
		defer sectionRows.Close()

		type secRow struct {
			ID        int64
			Name      string
			SortOrder int
			Settings  TemplateSectionSettings
		}

		sections := make([]secRow, 0)
		for sectionRows.Next() {
			var (
				r        secRow
				rawBytes []byte
			)
			if err := sectionRows.Scan(&r.ID, &r.Name, &r.SortOrder, &rawBytes); err != nil {
				log.Printf("ExportTemplateJSON: scan section: %v", err)
				c.JSON(http.StatusInternalServerError, gin.H{
					"success": false,
					"message": "Could not read template section",
				})
				return
			}
			if len(rawBytes) > 0 {
				_ = json.Unmarshal(rawBytes, &r.Settings)
			}
			sections = append(sections, r)
		}
		if err := sectionRows.Err(); err != nil {
			log.Printf("ExportTemplateJSON: section rows err: %v", err)
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Could not retrieve template sections",
			})
			return
		}
		sectionRows.Close()

		if len(sections) == 0 {
			c.JSON(http.StatusNotFound, gin.H{
				"success": false,
				"message": "Template has no sections to export",
			})
			return
		}

		fieldRows, err := pool.Query(ctx, `
			SELECT f.template_section_id, f.field_key, COALESCE(f.default_value, '')
			FROM template_fields f
			INNER JOIN template_sections s ON s.id = f.template_section_id
			WHERE s.template_id = $1
			ORDER BY s.sort_order ASC, f.sort_order ASC, f.id ASC
		`, templateID)
		if err != nil {
			log.Printf("ExportTemplateJSON: query fields: %v", err)
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Could not retrieve template fields",
			})
			return
		}
		defer fieldRows.Close()

		fieldsBySection := make(map[int64]map[string]string)
		for fieldRows.Next() {
			var (
				secID int64
				key   string
				val   string
			)
			if err := fieldRows.Scan(&secID, &key, &val); err != nil {
				log.Printf("ExportTemplateJSON: scan field: %v", err)
				c.JSON(http.StatusInternalServerError, gin.H{
					"success": false,
					"message": "Could not read template field",
				})
				return
			}
			if fieldsBySection[secID] == nil {
				fieldsBySection[secID] = make(map[string]string)
			}
			fieldsBySection[secID][key] = val
		}
		fieldRows.Close()

		firstSettings := sections[0].Settings

		// If imported as InviteU Structured JSON (not Elementor WPMeta), export structured JSON cleanly.
		if firstSettings.WPMeta == nil && len(firstSettings.SectionConfig) > 0 {
			exportedSections := make([]json.RawMessage, 0, len(sections))
			for _, sec := range sections {
				if len(sec.Settings.SectionConfig) > 0 {
					exportedSections = append(exportedSections, sec.Settings.SectionConfig)
				}
			}
			c.JSON(http.StatusOK, gin.H{
				"schemaVersion":          "1.0.0",
				"name":                   templateName,
				"support_video_greeting": firstSettings.SupportVideoGreeting,
				"themeConfig":            firstSettings.ThemeConfig,
				"sections":               exportedSections,
			})
			return
		}

		sharedPageHead := firstSettings.PageCustomCodeHead
		sharedSiteHead := firstSettings.SiteCustomCodeHead
		sharedPageFooter := firstSettings.PageCustomCodeFooter
		sharedDepsPage := firstSettings.RawDepsPage

		widgetElements := make([]ElementorElement, 0, len(sections))
		for i, sec := range sections {
			secBytes, _ := json.Marshal(sec.Settings)
			renderedBytes := RenderSectionSettingsWithFields(secBytes, fieldsBySection[sec.ID])
			var renderedSec TemplateSectionSettings
			_ = json.Unmarshal(renderedBytes, &renderedSec)

			widgetSettings := make(map[string]interface{})
			if sec.Settings.WPMeta != nil && sec.Settings.WPMeta.WidgetSettings != nil {
				for k, v := range sec.Settings.WPMeta.WidgetSettings {
					widgetSettings[k] = v
				}
			}

			widgetSettings["_title"] = sec.Name
			if renderedSec.RenderedHTML != "" {
				widgetSettings["raw_html"] = renderedSec.RenderedHTML
			} else {
				widgetSettings["raw_html"] = sec.Settings.RawHTML
			}
			if sec.Settings.RawCSS != "" {
				widgetSettings["raw_css"] = sec.Settings.RawCSS
			}
			if sec.Settings.RawJS != "" {
				widgetSettings["raw_js"] = sec.Settings.RawJS
			}
			if sec.Settings.RawJSPlacement != "" {
				widgetSettings["raw_js_placement"] = sec.Settings.RawJSPlacement
			}
			if sharedPageHead != "" {
				widgetSettings["page_custom_code_head"] = sharedPageHead
			}
			if sharedSiteHead != "" {
				widgetSettings["site_custom_code_head"] = sharedSiteHead
			}
			if sharedPageFooter != "" {
				widgetSettings["page_custom_code_footer"] = sharedPageFooter
			}
			if sharedDepsPage != "" {
				widgetSettings["raw_deps_page"] = sharedDepsPage
			}

			// Sync updated field values back into slot_* keys if present
			for fKey, fVal := range fieldsBySection[sec.ID] {
				if b, ok := sec.Settings.FieldBindings[fKey]; ok {
					switch b.Kind {
					case "slot_text":
						widgetSettings[fmt.Sprintf("slot_%d", b.SlotIndex)] = fVal
					case "slot_image":
						imgKey := fmt.Sprintf("slot_%d_image", b.SlotIndex)
						if existing, ok := widgetSettings[imgKey].(map[string]interface{}); ok {
							existing["url"] = fVal
							widgetSettings[imgKey] = existing
						} else {
							widgetSettings[imgKey] = map[string]interface{}{"url": fVal, "id": ""}
						}
					case "slot_link_text":
						widgetSettings[fmt.Sprintf("slot_%d_link_text", b.SlotIndex)] = fVal
					case "slot_link_url":
						linkKey := fmt.Sprintf("slot_%d_link", b.SlotIndex)
						if existing, ok := widgetSettings[linkKey].(map[string]interface{}); ok {
							existing["url"] = fVal
							widgetSettings[linkKey] = existing
						} else {
							widgetSettings[linkKey] = map[string]interface{}{"url": fVal, "is_external": "on", "nofollow": "", "custom_attributes": ""}
						}
					}
				}
			}

			wsBytes, _ := json.Marshal(widgetSettings)
			elID := sec.Settings.ElementID
			if elID == "" {
				elID = fmt.Sprintf("sec_%d", i+1)
			}
			wType := sec.Settings.WidgetType
			if wType == "" {
				wType = "uichemy-composer"
			}

			widgetElements = append(widgetElements, ElementorElement{
				ID:         elID,
				Settings:   wsBytes,
				Elements:   []ElementorElement{},
				IsInner:    false,
				WidgetType: wType,
				ElType:     "widget",
			})
		}

		docVersion := "0.4"
		docTitle := templateName
		docType := "page"
		pageSettings := json.RawMessage(`[]`)
		rootID := "root_container"
		rootSettings := json.RawMessage(fmt.Sprintf(`{"_title":%q,"content_width":"full"}`, templateName))

		if firstSettings.WPMeta != nil {
			if firstSettings.WPMeta.Version != "" {
				docVersion = firstSettings.WPMeta.Version
			}
			if firstSettings.WPMeta.Title != "" {
				docTitle = firstSettings.WPMeta.Title
			}
			if firstSettings.WPMeta.Type != "" {
				docType = firstSettings.WPMeta.Type
			}
			if len(firstSettings.WPMeta.PageSettings) > 0 {
				pageSettings = firstSettings.WPMeta.PageSettings
			}
			if firstSettings.WPMeta.RootID != "" {
				rootID = firstSettings.WPMeta.RootID
			}
			if len(firstSettings.WPMeta.RootSettings) > 0 {
				rootSettings = firstSettings.WPMeta.RootSettings
			}
		}

		exportDoc := ElementorExportDocument{
			Content: []ElementorElement{
				{
					ID:       rootID,
					Settings: rootSettings,
					Elements: widgetElements,
					IsInner:  false,
					ElType:   "container",
				},
			},
			PageSettings: pageSettings,
			Version:      docVersion,
			Title:        docTitle,
			Type:         docType,
		}

		c.JSON(http.StatusOK, exportDoc)
	}
}

// SubmitTemplateForReview handles POST /api/v1/templates/:id/submit.
// Transitions a designer's template from draft/revision/decline to need_review after verifying sections exist.
func SubmitTemplateForReview(pool *pgxpool.Pool) gin.HandlerFunc {
	return func(c *gin.Context) {
		userID, role, ok := templateAuthUser(c)
		if !ok {
			return
		}

		templateID, err := strconv.ParseInt(strings.TrimSpace(c.Param("id")), 10, 64)
		if err != nil || templateID <= 0 {
			c.JSON(http.StatusBadRequest, gin.H{
				"success": false,
				"message": "id must be a positive integer",
			})
			return
		}

		ctx := c.Request.Context()
		var (
			designerID    int64
			currentStatus string
			sectionsCount int64
		)
		err = pool.QueryRow(ctx, `
			SELECT t.designer_id, t.status,
			       (SELECT COUNT(*) FROM template_sections ts WHERE ts.template_id = t.id)
			FROM templates t
			WHERE t.id = $1
		`, templateID).Scan(&designerID, &currentStatus, &sectionsCount)
		if err != nil {
			if errors.Is(err, pgx.ErrNoRows) {
				c.JSON(http.StatusNotFound, gin.H{
					"success": false,
					"message": "Template not found",
				})
				return
			}
			log.Printf("SubmitTemplateForReview: query template %d: %v", templateID, err)
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Internal server error",
			})
			return
		}

		if role == "designer" && designerID != userID {
			c.JSON(http.StatusForbidden, gin.H{
				"success": false,
				"message": "You do not have permission to submit this template",
			})
			return
		}

		if currentStatus != TemplateStatusDraft &&
			currentStatus != TemplateStatusRevision &&
			currentStatus != TemplateStatusDecline {
			c.JSON(http.StatusConflict, gin.H{
				"success": false,
				"message": "Only draft or revision templates can be submitted for review",
				"errors": gin.H{
					"status": "invalid_template_status_transition",
				},
			})
			return
		}

		if sectionsCount == 0 {
			c.JSON(http.StatusBadRequest, gin.H{
				"success": false,
				"message": "Upload a valid template JSON before submitting for review",
				"errors": gin.H{
					"sections": "template_has_no_sections",
				},
			})
			return
		}

		var res TemplateWriteResponse
		err = pool.QueryRow(ctx, `
			UPDATE templates
			SET status = $2,
			    rejection_note = NULL,
			    updated_at = CURRENT_TIMESTAMP
			WHERE id = $1
			RETURNING id, category_id, designer_id, name, slug, description,
			          thumbnail_file_id, price::text, style, color, tier, status, created_at, updated_at
		`, templateID, TemplateStatusNeedReview).Scan(
			&res.ID,
			&res.CategoryID,
			&res.DesignerID,
			&res.Name,
			&res.Slug,
			&res.Description,
			&res.ThumbnailFileID,
			&res.Price,
			&res.Style,
			&res.Color,
			&res.Tier,
			&res.Status,
			&res.CreatedAt,
			&res.UpdatedAt,
		)
		if err != nil {
			log.Printf("SubmitTemplateForReview: update template %d: %v", templateID, err)
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Could not submit template for review",
			})
			return
		}

		c.JSON(http.StatusOK, gin.H{
			"success": true,
			"message": "Template submitted for review successfully",
			"data":    res,
		})
	}
}

type reviewTemplateRequest struct {
	Action string `json:"action" binding:"required"`
	Note   string `json:"note"`
}

// ReviewTemplate handles POST /api/v1/templates/:id/review (Admin approval/rejection per PRD v7.0 §7.3).
func ReviewTemplate(pool *pgxpool.Pool) gin.HandlerFunc {
	return func(c *gin.Context) {
		templateID, err := strconv.ParseInt(strings.TrimSpace(c.Param("id")), 10, 64)
		if err != nil || templateID <= 0 {
			c.JSON(http.StatusBadRequest, gin.H{
				"success": false,
				"message": "id must be a positive integer",
			})
			return
		}

		var req reviewTemplateRequest
		if err := c.ShouldBindJSON(&req); err != nil {
			c.JSON(http.StatusBadRequest, gin.H{
				"success": false,
				"message": "Invalid review request body",
			})
			return
		}

		action := strings.ToLower(strings.TrimSpace(req.Action))
		note := strings.TrimSpace(req.Note)

		var nextStatus string
		var rejectionNote *string

		switch action {
		case "approve", "publish":
			nextStatus = TemplateStatusPublish
			rejectionNote = nil
		case "reject", "revision", "request_revision":
			if note == "" {
				c.JSON(http.StatusBadRequest, gin.H{
					"success": false,
					"message": "Rejection reason is required",
					"errors": gin.H{
						"note": "note is required when rejecting or requesting revision",
					},
				})
				return
			}
			nextStatus = TemplateStatusRevision
			rejectionNote = &note
		default:
			c.JSON(http.StatusBadRequest, gin.H{
				"success": false,
				"message": "action must be approve or reject",
			})
			return
		}

		var res TemplateWriteResponse
		err = pool.QueryRow(c.Request.Context(), `
			UPDATE templates
			SET status = $2,
			    rejection_note = $3,
			    updated_at = CURRENT_TIMESTAMP
			WHERE id = $1
			RETURNING id, category_id, designer_id, name, slug, description,
			          thumbnail_file_id, price::text, style, color, tier, status, created_at, updated_at
		`, templateID, nextStatus, rejectionNote).Scan(
			&res.ID,
			&res.CategoryID,
			&res.DesignerID,
			&res.Name,
			&res.Slug,
			&res.Description,
			&res.ThumbnailFileID,
			&res.Price,
			&res.Style,
			&res.Color,
			&res.Tier,
			&res.Status,
			&res.CreatedAt,
			&res.UpdatedAt,
		)
		if err != nil {
			if errors.Is(err, pgx.ErrNoRows) {
				c.JSON(http.StatusNotFound, gin.H{
					"success": false,
					"message": "Template not found",
				})
				return
			}
			log.Printf("ReviewTemplate: update template %d: %v", templateID, err)
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Could not update template review status",
			})
			return
		}

		c.JSON(http.StatusOK, gin.H{
			"success": true,
			"message": "Template review saved successfully",
			"data": gin.H{
				"template":       res,
				"rejection_note": rejectionNote,
			},
		})
	}
}

// UploadTemplateThumbnail handles POST /api/v1/templates/:id/thumbnail.
// Persists a designer-uploaded thumbnail image (multipart file or data URL) into templates.thumbnail_url.
func UploadTemplateThumbnail(pool *pgxpool.Pool) gin.HandlerFunc {
	return func(c *gin.Context) {
		userID, role, ok := templateAuthUser(c)
		if !ok {
			return
		}

		templateID, err := strconv.ParseInt(strings.TrimSpace(c.Param("id")), 10, 64)
		if err != nil || templateID <= 0 {
			c.JSON(http.StatusBadRequest, gin.H{
				"success": false,
				"message": "id must be a positive integer",
			})
			return
		}

		ctx := c.Request.Context()
		var designerID int64
		var status string
		err = pool.QueryRow(ctx, `SELECT designer_id, status FROM templates WHERE id = $1`, templateID).Scan(&designerID, &status)
		if err != nil {
			if errors.Is(err, pgx.ErrNoRows) {
				c.JSON(http.StatusNotFound, gin.H{
					"success": false,
					"message": "Template not found",
				})
				return
			}
			log.Printf("UploadTemplateThumbnail: query template %d: %v", templateID, err)
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Internal server error",
			})
			return
		}

		if role == "designer" {
			if designerID != userID {
				c.JSON(http.StatusForbidden, gin.H{
					"success": false,
					"message": "You do not have permission to modify this template",
				})
				return
			}
			if status != TemplateStatusDraft && status != TemplateStatusRevision {
				c.JSON(http.StatusConflict, gin.H{
					"success": false,
					"message": "Thumbnail can only be updated when template status is draft or revision",
				})
				return
			}
		}

		c.Request.Body = http.MaxBytesReader(c.Writer, c.Request.Body, 4*1024*1024)
		contentType := strings.ToLower(c.GetHeader("Content-Type"))

		if strings.HasPrefix(contentType, "multipart/form-data") {
			fileHeader, err := c.FormFile("file")
			if err != nil {
				c.JSON(http.StatusBadRequest, gin.H{
					"success": false,
					"message": "multipart form must include a 'file' field",
				})
				return
			}
			f, err := fileHeader.Open()
			if err != nil {
				c.JSON(http.StatusBadRequest, gin.H{
					"success": false,
					"message": "Could not open uploaded thumbnail file",
				})
				return
			}
			defer f.Close()

			imgBytes, err := io.ReadAll(io.LimitReader(f, maxThumbnailUploadSize+1))
			if err != nil {
				c.JSON(http.StatusBadRequest, gin.H{
					"success": false,
					"message": "Could not read thumbnail file",
				})
				return
			}
			if int64(len(imgBytes)) > maxThumbnailUploadSize {
				c.JSON(http.StatusBadRequest, gin.H{
					"success": false,
					"message": "Thumbnail file exceeds 2MB limit",
				})
				return
			}

			detectedMime := http.DetectContentType(imgBytes)
			var ext string
			switch detectedMime {
			case "image/jpeg":
				ext = ".jpg"
			case "image/png":
				ext = ".png"
			case "image/webp":
				ext = ".webp"
			default:
				c.JSON(http.StatusBadRequest, gin.H{
					"success": false,
					"message": "Thumbnail must be a JPEG, PNG, or WebP image",
				})
				return
			}

			origName := sanitizeUploadedFilename(fileHeader.Filename)
			saved, err := storeTemplateAssetRecord(ctx, pool, templateID, userID, "thumbnail", "thumbnail", origName, detectedMime, imgBytes, ext)
			if err != nil {
				log.Printf("UploadTemplateThumbnail: store multipart for template %d: %v", templateID, err)
				c.JSON(http.StatusInternalServerError, gin.H{
					"success": false,
					"message": "Could not save template thumbnail",
				})
				return
			}

			c.JSON(http.StatusOK, gin.H{
				"success": true,
				"message": "Template thumbnail updated successfully",
				"data": gin.H{
					"template_id":     templateID,
					"thumbnail_url":   saved.URL,
					"storage_file_id": saved.StorageFileID,
					"asset":           saved,
				},
			})
			return
		}

		var body struct {
			ThumbnailURL string `json:"thumbnail_url"`
		}
		if err := c.ShouldBindJSON(&body); err != nil {
			c.JSON(http.StatusBadRequest, gin.H{
				"success": false,
				"message": "Invalid thumbnail payload",
			})
			return
		}
		trimmed := strings.TrimSpace(body.ThumbnailURL)
		if trimmed == "" {
			c.JSON(http.StatusBadRequest, gin.H{
				"success": false,
				"message": "thumbnail_url is required",
			})
			return
		}

		// If client sent a base64 data URL image, decode and store on local disk + storage_files + template_assets!
		if imgBytes, mimeType, ext, ok := decodeDataURLImage(trimmed); ok {
			saved, err := storeTemplateAssetRecord(ctx, pool, templateID, userID, "thumbnail", "thumbnail", "thumbnail"+ext, mimeType, imgBytes, ext)
			if err != nil {
				log.Printf("UploadTemplateThumbnail: store dataurl for template %d: %v", templateID, err)
				c.JSON(http.StatusInternalServerError, gin.H{
					"success": false,
					"message": "Could not save template thumbnail",
				})
				return
			}
			c.JSON(http.StatusOK, gin.H{
				"success": true,
				"message": "Template thumbnail updated successfully",
				"data": gin.H{
					"template_id":     templateID,
					"thumbnail_url":   saved.URL,
					"storage_file_id": saved.StorageFileID,
					"asset":           saved,
				},
			})
			return
		}

		lower := strings.ToLower(trimmed)
		if !strings.HasPrefix(lower, "https://") &&
			!strings.HasPrefix(lower, "http://") &&
			!strings.HasPrefix(trimmed, "/") {
			c.JSON(http.StatusBadRequest, gin.H{
				"success": false,
				"message": "thumbnail_url must be a valid image data URL or HTTP(S) URL",
			})
			return
		}

		if _, err := pool.Exec(ctx, `
			UPDATE templates
			SET thumbnail_url = $2, updated_at = CURRENT_TIMESTAMP
			WHERE id = $1
		`, templateID, trimmed); err != nil {
			log.Printf("UploadTemplateThumbnail: update template %d: %v", templateID, err)
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"message": "Could not save template thumbnail",
			})
			return
		}

		c.JSON(http.StatusOK, gin.H{
			"success": true,
			"message": "Template thumbnail updated successfully",
			"data": gin.H{
				"template_id":   templateID,
				"thumbnail_url": trimmed,
			},
		})
	}
}
