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

const maxTemplateJSONUploadSize = 10 * 1024 * 1024 // 10 MB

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

// MountTemplateJSONRoutes mounts the WordPress Elementor/UiChemy JSON import/export and template styles endpoints.
func MountTemplateJSONRoutes(engine *gin.Engine, pool *pgxpool.Pool, jwtSecret string) {
	api := engine.Group("/api/v1")
	api.GET("/templates/styles", GetTemplateStyles(pool))

	templatesAuth := api.Group("/templates")
	templatesAuth.Use(middleware.AuthRequired(pool, jwtSecret))
	templatesAuth.Use(middleware.RequireRole("designer", "admin"))
	{
		templatesAuth.POST("/:id/import-json", ImportTemplateJSON(pool))
		templatesAuth.GET("/:id/export-json", ExportTemplateJSON(pool))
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
			c.JSON(http.StatusBadRequest, gin.H{
				"success": false,
				"message": "Invalid WordPress/Elementor template JSON: " + err.Error(),
				"errors": gin.H{
					"json": err.Error(),
				},
			})
			return
		}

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

		// Auto-populate template color if currently empty and colors were extracted from CSS :root
		var updatedColor *string = currentColor
		if (currentColor == nil || strings.TrimSpace(*currentColor) == "") && len(extractedColors) > 0 {
			joinedColors := strings.Join(extractedColors, ",")
			if len(joinedColors) > 100 {
				joinedColors = joinedColors[:100]
			}
			updatedColor = &joinedColors
			_, err = tx.Exec(ctx, `
				UPDATE templates
				SET color = $2, updated_at = CURRENT_TIMESTAMP
				WHERE id = $1
			`, templateID, joinedColors)
		} else {
			_, err = tx.Exec(ctx, `
				UPDATE templates
				SET updated_at = CURRENT_TIMESTAMP
				WHERE id = $1
			`, templateID)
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
				"template_id":      templateID,
				"sections_count":   len(respSections),
				"fields_count":     totalFields,
				"extracted_colors": extractedColors,
				"color":            updatedColor,
				"sections":         respSections,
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
