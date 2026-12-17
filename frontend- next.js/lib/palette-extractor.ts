/**
 * InviteU Designer Workspace - Automatic Palette Extraction & Semantic Mapping (MVP 2)
 *
 * Menganalisis warna dari template yang diimpor, mengidentifikasi warna dominan,
 * dan menghasilkan pemetaan semantik (Primary, Secondary, Accent, Background, dll.)
 * tanpa pernah mengubah warna asli template secara diam-diam.
 */

export interface SemanticColorMapping {
  primary: string;
  secondary: string;
  accent: string;
  background: string;
  surface: string;
  text: string;
  textSecondary: string;
  border: string;
  buttonBg: string;
  buttonText: string;
}

export interface ColorFrequency {
  hex: string;
  count: number;
  luminance: number; // 0 - 255
  isDark: boolean;
}

export interface ExtractedPaletteResult {
  rawColors: ColorFrequency[];
  semanticPalette: SemanticColorMapping;
  suggestedThemeName: string;
  confidence: "high" | "medium" | "low";
  notes: string[];
}

/**
 * Normalisasi string warna ke format Hex 6 karakter (#RRGGBB)
 */
export function normalizeToHex(colorStr: string): string | null {
  if (!colorStr || typeof colorStr !== "string") return null;
  const trimmed = colorStr.trim().toLowerCase();

  // 1. Hex 6 digit: #RRGGBB
  const hex6 = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i;
  if (hex6.test(trimmed)) {
    return trimmed.toUpperCase();
  }

  // 2. Hex 3 digit: #RGB -> #RRGGBB
  const hex3 = /^#([0-9a-f])([0-9a-f])([0-9a-f])$/i;
  const match3 = trimmed.match(hex3);
  if (match3) {
    const r = match3[1] + match3[1];
    const g = match3[2] + match3[2];
    const b = match3[3] + match3[3];
    return `#${r}${g}${b}`.toUpperCase();
  }

  // 3. Hex 8 digit: #RRGGBBAA -> ambil #RRGGBB jika alpha cukup terlihat
  const hex8 = /^#([0-9a-f]{6})([0-9a-f]{2})$/i;
  const match8 = trimmed.match(hex8);
  if (match8) {
    return `#${match8[1]}`.toUpperCase();
  }

  // 4. RGB: rgb(r, g, b) atau rgba(r, g, b, a)
  const rgbMatch = trimmed.match(/rgba?\((\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i);
  if (rgbMatch) {
    const r = Math.min(255, parseInt(rgbMatch[1], 10)).toString(16).padStart(2, "0");
    const g = Math.min(255, parseInt(rgbMatch[2], 10)).toString(16).padStart(2, "0");
    const b = Math.min(255, parseInt(rgbMatch[3], 10)).toString(16).padStart(2, "0");
    return `#${r}${g}${b}`.toUpperCase();
  }

  return null;
}

/**
 * Menghitung luminance relatif (ITU-R BT.601)
 */
export function calculateLuminance(hex: string): number {
  const norm = normalizeToHex(hex);
  if (!norm) return 128;

  const r = parseInt(norm.substring(1, 3), 16);
  const g = parseInt(norm.substring(3, 5), 16);
  const b = parseInt(norm.substring(5, 7), 16);

  return Math.round(0.299 * r + 0.587 * g + 0.114 * b);
}

/**
 * Ekstraksi seluruh nilai warna dari struktur data template (rekursif)
 */
export function extractColorsFromObject(obj: unknown, gathered: string[] = []): string[] {
  if (!obj || typeof obj !== "object") return gathered;

  if (Array.isArray(obj)) {
    obj.forEach((item) => extractColorsFromObject(item, gathered));
    return gathered;
  }

  const record = obj as Record<string, unknown>;

  for (const [key, value] of Object.entries(record)) {
    if (typeof value === "string") {
      const directHex = normalizeToHex(value);
      if (directHex) {
        gathered.push(directHex);
      } else {
        // Regex scan untuk hex code di dalam string
        const hexMatches = value.match(/#(?:[0-9a-fA-F]{3}){1,2}\b/g);
        if (hexMatches) {
          hexMatches.forEach((m) => {
            const h = normalizeToHex(m);
            if (h) gathered.push(h);
          });
        }
        // Regex scan untuk rgb / rgba string
        const rgbMatches = value.match(/rgba?\(\s*\d+\s*,\s*\d+\s*,\s*\d+[^)]*\)/gi);
        if (rgbMatches) {
          rgbMatches.forEach((m) => {
            const h = normalizeToHex(m);
            if (h) gathered.push(h);
          });
        }
      }
    } else if (typeof value === "object" && value !== null) {
      extractColorsFromObject(value, gathered);
    }
  }

  return gathered;
}

export const ELEMENTOR_DEFAULT_COLORS = new Set([
  "#6EC1E4",
  "#54595F",
  "#7A7A7A",
  "#61CE70",
]);

export function isIgnoredColor(hex: string | null | undefined): boolean {
  if (!hex || typeof hex !== "string") return true;
  return ELEMENTOR_DEFAULT_COLORS.has(hex.toUpperCase());
}

export function extractCssVariablesFromCustomCode(code: string): { variable: string; hex: string }[] {
  if (!code || typeof code !== "string") return [];
  const results: { variable: string; hex: string }[] = [];

  // Match: --variable-name\s*:\s*(#[0-9a-fA-F]{3,8}|rgba?\([^)]+\))
  const varRegex = /--([a-zA-Z0-9_-]+)\s*:\s*([^;}\n]+)/gi;
  let match;
  while ((match = varRegex.exec(code)) !== null) {
    const varName = match[1].toLowerCase();
    const val = match[2].trim();

    // Abaikan variabel global bawaan Elementor (--e-global-color-* / --e-*)
    if (varName.startsWith("e-global-color") || varName.startsWith("e-")) {
      continue;
    }

    const hex = normalizeToHex(val);
    if (hex && !isIgnoredColor(hex)) {
      results.push({ variable: varName, hex });
    }
  }

  return results;
}

/**
 * Algoritma Ekstraksi Palet & Pemetaan Semantik Cerdas (100% Deterministik dari JSON)
 *
 * Urutan Prioritas Sumber Warna:
 * 1. theme_tokens dari JSON (theme_tokens, themeTokens, designTokens, themeConfig.colorPalette)
 * 2. Variabel :root kustom di custom code (site_custom_code_head, page_custom_code_head, raw_css)
 * 3. Kode HEX/RGB di raw_css / properti objek JSON
 */
export function extractPaletteFromTemplateData(templateData: any): ExtractedPaletteResult {
  const notes: string[] = [];
  const rawList: string[] = [];

  // ---------------------------------------------------------------------------
  // 1. PRIORITAS 1: theme_tokens dari JSON
  // ---------------------------------------------------------------------------
  const rawThemeTokens =
    templateData?.theme_tokens?.colors ||
    templateData?.theme_tokens ||
    templateData?.themeTokens?.colors ||
    templateData?.themeTokens ||
    templateData?.designTokens?.colors ||
    templateData?.design_tokens?.colors ||
    templateData?.themeConfig?.colorPalette ||
    templateData?.theme?.themeConfig?.colorPalette;

  const directTokens: Partial<SemanticColorMapping> = {};
  if (rawThemeTokens && typeof rawThemeTokens === "object") {
    const semanticKeys: (keyof SemanticColorMapping)[] = [
      "primary",
      "secondary",
      "accent",
      "background",
      "surface",
      "text",
      "textSecondary",
      "border",
      "buttonBg",
      "buttonText",
    ];

    semanticKeys.forEach((key) => {
      const val = (rawThemeTokens as any)[key];
      if (typeof val === "string") {
        const hex = normalizeToHex(val);
        if (hex && !isIgnoredColor(hex)) {
          directTokens[key] = hex;
          // Bobot tertinggi (25x) untuk nilai token semantik
          for (let i = 0; i < 25; i++) rawList.push(hex);
          notes.push(`theme_tokens terdeteksi untuk ${key}: ${hex}`);
        }
      }
    });

    // Jika theme_tokens berupa array warna hex
    if (Array.isArray(rawThemeTokens)) {
      rawThemeTokens.forEach((c) => {
        if (typeof c === "string") {
          const hex = normalizeToHex(c);
          if (hex && !isIgnoredColor(hex)) {
            for (let i = 0; i < 20; i++) rawList.push(hex);
          }
        }
      });
    }
  }

  // ---------------------------------------------------------------------------
  // 2. PRIORITAS 2: Variabel CSS :root di custom code
  // ---------------------------------------------------------------------------
  const customCodeSnippets: string[] = [];
  const collectCustomCode = (data: any) => {
    if (!data || typeof data !== "object") return;
    if (typeof data.site_custom_code_head === "string") customCodeSnippets.push(data.site_custom_code_head);
    if (typeof data.page_custom_code_head === "string") customCodeSnippets.push(data.page_custom_code_head);
    if (typeof data.combinedRawCss === "string") customCodeSnippets.push(data.combinedRawCss);
    if (data.page_settings) {
      if (typeof data.page_settings.site_custom_code_head === "string") customCodeSnippets.push(data.page_settings.site_custom_code_head);
      if (typeof data.page_settings.page_custom_code_head === "string") customCodeSnippets.push(data.page_settings.page_custom_code_head);
    }
    if (data.settings) {
      if (typeof data.settings.site_custom_code_head === "string") customCodeSnippets.push(data.settings.site_custom_code_head);
      if (typeof data.settings.page_custom_code_head === "string") customCodeSnippets.push(data.settings.page_custom_code_head);
      if (typeof data.settings.raw_css === "string") customCodeSnippets.push(data.settings.raw_css);
      if (typeof data.settings.custom_css === "string") customCodeSnippets.push(data.settings.custom_css);
    }
    if (Array.isArray(data.sections)) {
      data.sections.forEach((sec: any) => {
        if (sec?.raw_css) customCodeSnippets.push(sec.raw_css);
        if (sec?.settings?.raw_css) customCodeSnippets.push(sec.settings.raw_css);
        if (sec?.site_custom_code_head) customCodeSnippets.push(sec.site_custom_code_head);
        if (sec?.page_custom_code_head) customCodeSnippets.push(sec.page_custom_code_head);
      });
    }
    if (Array.isArray(data.content)) {
      data.content.forEach((item: any) => collectCustomCode(item));
    }
    if (Array.isArray(data.elements)) {
      data.elements.forEach((item: any) => collectCustomCode(item));
    }
  };
  collectCustomCode(templateData);

  const isStickyOrSmallAccent = (name: string): boolean => {
    const lower = name.toLowerCase();
    return lower.startsWith("sticky") || lower.includes("-sticky-") || lower.includes("note-");
  };

  const isCoreDesignVariable = (name: string): boolean => {
    const lower = name.toLowerCase();
    if (isStickyOrSmallAccent(lower)) return false;
    return (
      lower.startsWith("color-") ||
      lower.startsWith("color_") ||
      lower.includes("cream") ||
      lower.includes("tan") ||
      lower.includes("paper") ||
      lower.includes("ink") ||
      lower.includes("rust") ||
      lower.includes("gold") ||
      lower.includes("dark") ||
      lower.includes("primary") ||
      lower.includes("secondary") ||
      lower.includes("background") ||
      lower.includes("surface") ||
      lower.includes("accent") ||
      lower.includes("main")
    );
  };

  const cssVars = customCodeSnippets.flatMap((snippet) => extractCssVariablesFromCustomCode(snippet));
  cssVars.forEach(({ variable, hex }) => {
    const isCore = isCoreDesignVariable(variable);
    const isSticky = isStickyOrSmallAccent(variable);
    // Variabel warna inti desain mendapat bobot dominan (20x), variabel umum (8x), aksen kecil (--sticky-*) mendapat bobot minimal (1x)
    const weight = isCore ? 20 : isSticky ? 1 : 8;
    for (let i = 0; i < weight; i++) rawList.push(hex);
    notes.push(`Variabel CSS :root terdeteksi: --${variable} (${hex}) [bobot: ${weight}x]`);
  });

  // ---------------------------------------------------------------------------
  // 3. PRIORITAS 3: Declared colors & HEX/RGB di JSON
  // ---------------------------------------------------------------------------
  if (templateData?.primaryColor) {
    const hex = normalizeToHex(templateData.primaryColor);
    if (hex && !isIgnoredColor(hex)) {
      for (let i = 0; i < 6; i++) rawList.push(hex);
      notes.push(`Warna primer terdeklarasi ditemukan: ${hex}`);
    }
  }

  if (templateData?.secondaryColor) {
    const hex = normalizeToHex(templateData.secondaryColor);
    if (hex && !isIgnoredColor(hex)) {
      for (let i = 0; i < 4; i++) rawList.push(hex);
      notes.push(`Warna sekunder terdeklarasi ditemukan: ${hex}`);
    }
  }

  if (templateData?.metadata?.primaryColor) {
    const hex = normalizeToHex(templateData.metadata.primaryColor);
    if (hex && !isIgnoredColor(hex)) {
      for (let i = 0; i < 4; i++) rawList.push(hex);
    }
  }

  if (templateData?.metadata?.secondaryColor) {
    const hex = normalizeToHex(templateData.metadata.secondaryColor);
    if (hex && !isIgnoredColor(hex)) {
      for (let i = 0; i < 3; i++) rawList.push(hex);
    }
  }

  // Ekstraksi rekursif dari seluruh objek JSON
  extractColorsFromObject(templateData, rawList);

  // ---------------------------------------------------------------------------
  // 4. Hitung Frekuensi Warna & Pengurutan 100% Deterministik
  // ---------------------------------------------------------------------------
  const counts: Record<string, number> = {};
  const firstSeen: Record<string, number> = {};

  rawList.forEach((hex, idx) => {
    const upper = hex.toUpperCase();
    if (isIgnoredColor(upper)) return; // Filter warna default Elementor
    counts[upper] = (counts[upper] || 0) + 1;
    if (firstSeen[upper] === undefined) {
      firstSeen[upper] = idx;
    }
  });

  const frequencyList: ColorFrequency[] = Object.entries(counts)
    .map(([hex, count]) => {
      const lum = calculateLuminance(hex);
      return {
        hex,
        count,
        luminance: lum,
        isDark: lum < 128,
      };
    })
    .sort((a, b) => {
      // 1. Frekuensi terbanyak di atas
      if (b.count !== a.count) {
        return b.count - a.count;
      }
      // 2. Tie-break 1: Urutan kemunculan pertama pada JSON (preserves document order)
      const aSeen = firstSeen[a.hex] ?? 0;
      const bSeen = firstSeen[b.hex] ?? 0;
      if (aSeen !== bSeen) {
        return aSeen - bSeen;
      }
      // 3. Tie-break 2: Urutan alfabetis kode HEX (100% deterministik, 0% acak)
      return a.hex.localeCompare(b.hex);
    });

  // Standar palet fallback tetap jika JSON tidak memiliki warna sama sekali
  const defaultColors: SemanticColorMapping = {
    primary: "#B5472E",
    secondary: "#D8C3A0",
    accent: "#D4AF37",
    background: "#F3E9D6",
    surface: "#FBF8F0",
    text: "#2C1810",
    textSecondary: "#7A6B63",
    border: "#EAE5DF",
    buttonBg: "#B5472E",
    buttonText: "#FFFFFF",
  };

  if (frequencyList.length === 0) {
    return {
      rawColors: [],
      semanticPalette: {
        primary: directTokens.primary || defaultColors.primary,
        secondary: directTokens.secondary || defaultColors.secondary,
        accent: directTokens.accent || defaultColors.accent,
        background: directTokens.background || defaultColors.background,
        surface: directTokens.surface || defaultColors.surface,
        text: directTokens.text || defaultColors.text,
        textSecondary: directTokens.textSecondary || defaultColors.textSecondary,
        border: directTokens.border || defaultColors.border,
        buttonBg: directTokens.buttonBg || defaultColors.buttonBg,
        buttonText: directTokens.buttonText || defaultColors.buttonText,
      },
      suggestedThemeName: templateData?.name ? `${templateData.name} Theme` : "Extracted Custom Theme",
      confidence: directTokens.primary ? "high" : "low",
      notes: ["Warna diekstrak dari konfigurasi deterministik."],
    };
  }

  // ---------------------------------------------------------------------------
  // 5. Klasifikasi Luminance untuk Pemetaan Semantik
  // ---------------------------------------------------------------------------
  const lightColors = frequencyList.filter((c) => c.luminance >= 190);
  const darkColors = frequencyList.filter((c) => c.luminance <= 90);
  const midColors = frequencyList.filter((c) => c.luminance > 90 && c.luminance < 190);

  // Helper pencarian warna dari variabel CSS spesifik (memprioritaskan variabel inti, mengabaikan --sticky-*)
  const findVarColor = (keywords: string[]) => {
    const nonSticky = cssVars.filter((v) => !isStickyOrSmallAccent(v.variable));

    // 1. Cek kecocokan persis atau awalan/akhiran pada variabel inti non-sticky
    for (const kw of keywords) {
      const exact = nonSticky.find(
        (v) =>
          v.variable === kw ||
          v.variable === `color-${kw}` ||
          v.variable.endsWith(`-${kw}`) ||
          v.variable.startsWith(`${kw}-`)
      );
      if (exact) return exact.hex;
    }

    // 2. Cek kecocokan substring pada variabel non-sticky
    const foundCore = nonSticky.find((v) => keywords.some((k) => v.variable.includes(k)));
    if (foundCore) return foundCore.hex;

    // 3. Fallback jika tidak ditemukan di non-sticky
    const found = cssVars.find((v) => keywords.some((k) => v.variable.includes(k)));
    return found ? found.hex : null;
  };

  // Pemetaan semantik konsisten:
  // Background: --cream / #F3E9D6 / --light-orange / --background
  const bgFromVar = findVarColor(["cream", "light-orange", "background", "bg"]);
  // Surface: --paper / #FBF8F0 / --surface / --card / --box
  const surfaceFromVar = findVarColor(["paper", "surface", "card", "box"]);
  // Primary: --rust / --ink / #B5472E / #4A3A2A / --primary / --dark / --main
  const primaryFromVar = findVarColor(["rust", "primary", "ink", "dark", "main"]);
  // Secondary: --tan / --gold / #D8C3A0 / --secondary / --accent
  const secondaryFromVar = findVarColor(["tan", "secondary", "gold", "accent"]);
  const accentFromVar = findVarColor(["gold", "accent", "highlight"]);
  const textFromVar = findVarColor(["ink", "dark", "text"]);

  // Background
  const bgCandidate =
    directTokens.background ||
    bgFromVar ||
    (lightColors.length > 0 ? lightColors[0].hex : (frequencyList.find((c) => !c.isDark)?.hex || "#F3E9D6"));

  // Surface
  const surfaceCandidate =
    directTokens.surface ||
    surfaceFromVar ||
    (lightColors.find((c) => c.hex !== bgCandidate)?.hex || (bgCandidate === "#FBF8F0" ? "#FFFFFF" : "#FBF8F0"));

  // Text Primary
  const textCandidate =
    directTokens.text ||
    textFromVar ||
    (darkColors.length > 0 ? darkColors[0].hex : (frequencyList.find((c) => c.isDark)?.hex || "#2C1810"));

  // Text Secondary
  const textSecCandidate =
    directTokens.textSecondary ||
    (darkColors.find((c) => c.hex !== textCandidate)?.hex ||
      midColors[0]?.hex ||
      "#757575");

  // Primary
  let primaryCandidate =
    directTokens.primary ||
    primaryFromVar ||
    (templateData?.primaryColor ? normalizeToHex(templateData.primaryColor) : null);
  if (!primaryCandidate) {
    const nonBgDark = frequencyList.find((c) => c.hex !== bgCandidate && c.hex !== surfaceCandidate && c.isDark);
    primaryCandidate = nonBgDark ? nonBgDark.hex : textCandidate;
  }

  // Secondary
  let secondaryCandidate =
    directTokens.secondary ||
    secondaryFromVar ||
    (templateData?.secondaryColor ? normalizeToHex(templateData.secondaryColor) : null);
  if (!secondaryCandidate || secondaryCandidate === primaryCandidate) {
    const candidate = frequencyList.find(
      (c) => c.hex !== bgCandidate && c.hex !== surfaceCandidate && c.hex !== primaryCandidate
    );
    secondaryCandidate = candidate ? candidate.hex : (midColors[0]?.hex || "#D8C3A0");
  }

  // Accent
  const accentCandidate =
    directTokens.accent ||
    accentFromVar ||
    frequencyList.find(
      (c) => c.hex !== bgCandidate && c.hex !== primaryCandidate && c.hex !== secondaryCandidate
    )?.hex ||
    "#D8C3A0";

  // Border
  const borderCandidate =
    directTokens.border ||
    findVarColor(["border", "line", "tan"]) ||
    lightColors.find((c) => c.hex !== bgCandidate && c.luminance < 235)?.hex ||
    "#EAE5DF";

  // Button
  const buttonBg = directTokens.buttonBg || primaryCandidate || "#B5472E";
  const buttonText =
    directTokens.buttonText || (calculateLuminance(buttonBg) > 140 ? "#1A1A1A" : "#FFFFFF");

  const semanticPalette: SemanticColorMapping = {
    primary: primaryCandidate || defaultColors.primary,
    secondary: secondaryCandidate || defaultColors.secondary,
    accent: accentCandidate,
    background: bgCandidate,
    surface: surfaceCandidate,
    text: textCandidate,
    textSecondary: textSecCandidate,
    border: borderCandidate,
    buttonBg,
    buttonText,
  };

  const templateName = templateData?.name || templateData?.metadata?.name || "Extracted Theme";
  const confidence = frequencyList.length >= 4 || directTokens.primary ? "high" : frequencyList.length >= 2 ? "medium" : "low";

  return {
    rawColors: frequencyList.slice(0, 10),
    semanticPalette,
    suggestedThemeName: `${templateName} Palette`,
    confidence,
    notes,
  };
}
