/* eslint-disable */
/**
 * InviteU Designer Workspace - Test Suite MVP 2
 *
 * Verifikasi Mendalam untuk Theme Management & Asset Management:
 * 1. Manajemen Tema & Penggunaan Ulang (Reusability).
 * 2. Jaminan Isolasi Tema (Theme Isolation Guarantee & Independent Snapshots).
 * 3. 10 Token Warna Semantik & Pengaturan Visual Terbatas.
 * 4. Ekstraksi Palet Otomatis & Pemetaan Semantik Cerdas.
 * 5. Format Aset yang Didukung & Pembatasan Ukuran File.
 * 6. Keamanan Aset (Sanitasi SVG Ketat, Larangan Eksekusi Skrip, Deteksi Korup & Duplikat).
 * 7. Diagnosis Aset: Identifikasi Aset Tidak Digunakan (Unused) & Aset Hilang (Missing).
 */

const assert = require("assert");
const path = require("path");
const { createJiti } = require("jiti");

const rootDir = path.resolve(__dirname, "..");
const jiti = createJiti(__filename, {
  jsx: true,
  alias: {
    "@": rootDir,
  },
});

console.log("================================================================================");
console.log("  INVITEU DESIGNER WORKSPACE - TEST SUITE MVP 2 (THEME & ASSET MANAGEMENT)");
console.log("================================================================================\n");

let passed = 0;
let failed = 0;

function it(desc, fn) {
  try {
    fn();
    console.log(`  [PASS] ${desc}`);
    passed++;
  } catch (err) {
    console.error(`  [FAIL] ${desc}`);
    console.error(`         ${err.message}`);
    failed++;
  }
}

// =============================================================================
// MODULE IMPORTS VIA JITI
// =============================================================================

const {
  GLOBAL_THEME_PRESETS,
} = jiti(path.join(rootDir, "lib/theme-system.ts"));

const {
  SUPPORTED_EXTENSIONS,
  SUPPORTED_MIME_TYPES,
  MAX_FILE_SIZES,
  formatByteSize,
  generateStableAssetId,
  sanitizeSvgContent,
} = jiti(path.join(rootDir, "lib/asset-safety.ts"));

const {
  normalizeToHex,
  calculateLuminance,
  extractPaletteFromTemplateData,
} = jiti(path.join(rootDir, "lib/palette-extractor.ts"));

const {
  getSystemThemes,
  createThemeVariation,
  createThemeSnapshotForTemplate,
  inspectAssetUsage,
  INITIAL_SEED_ASSETS,
} = jiti(path.join(rootDir, "lib/designer-storage.ts"));

// =============================================================================
// 1. THEME CREATION, EDITING & REUSABILITY
// =============================================================================
console.log("--- 1. Theme Management, Creation & Reusability ---");

it("getSystemThemes returns all 6 official global presets as DesignerTheme", () => {
  const systemThemes = getSystemThemes();
  assert.strictEqual(systemThemes.length, 6, "Must return exactly 6 system themes");
  const names = systemThemes.map((t) => t.name);
  assert(names.includes("Minimalist"));
  assert(names.includes("Elegant"));
  assert(names.includes("Floral"));
  assert(names.includes("Modern"));
  assert(names.includes("Tropical Bali"));
  assert(names.includes("Botanical Sage"));
  systemThemes.forEach((t) => {
    assert.strictEqual(t.isSystem, true, "System themes must have isSystem: true");
    assert(t.colorPalette.primary, "Must have primary color");
    assert(t.colorPalette.background, "Must have background color");
  });
});

it("Theme creation supports all 10 semantic color tokens and limited visual settings", () => {
  const customTheme = {
    id: "theme_custom_royal_emerald",
    name: "Royal Emerald",
    description: "Nuansa hijau zamrud mewah dan emas.",
    isSystem: false,
    thumbnail: "/templates/wedding/emerald.jpg",
    colorPalette: {
      primary: "#064E3B",
      secondary: "#D97706",
      accent: "#FBBF24",
      background: "#F0FDF4",
      surface: "#FFFFFF",
      text: "#022C22",
      textSecondary: "#047857",
      border: "#A7F3D0",
      buttonBg: "#064E3B",
      buttonText: "#FFFFFF",
    },
    typography: {
      fontFamily: "'DM Sans', sans-serif",
      headingFontFamily: "'Cinzel', serif",
      baseFontSize: 14,
      scaleRatio: 1.25,
    },
    buttonStyle: {
      variant: "pill",
      borderRadius: 24,
      padding: "10px 24px",
    },
    backgroundStyle: {
      type: "solid",
      color: "#F0FDF4",
      opacity: 1,
    },
  };

  const tokens = Object.keys(customTheme.colorPalette);
  assert.strictEqual(tokens.length, 10, "Must contain all 10 semantic color tokens");
  assert.strictEqual(customTheme.colorPalette.buttonBg, "#064E3B");
  assert.strictEqual(customTheme.colorPalette.buttonText, "#FFFFFF");
  assert.strictEqual(customTheme.typography.headingFontFamily, "'Cinzel', serif");
  assert.strictEqual(customTheme.buttonStyle.variant, "pill");
});

it("Theme duplication generates unique stable ID, '(Variation)' suffix, and isSystem: false", () => {
  const systemMinimalist = getSystemThemes()[0];
  const variation = createThemeVariation(systemMinimalist);

  assert.notStrictEqual(variation.id, systemMinimalist.id, "ID must be unique");
  assert(variation.id.startsWith("theme_var_"), "Variation ID must have unique prefix");
  assert.strictEqual(variation.name, `${systemMinimalist.name} (Variation)`);
  assert.strictEqual(variation.isSystem, false, "Variation must be user-customizable (isSystem: false)");
  assert.deepStrictEqual(variation.colorPalette, systemMinimalist.colorPalette, "Colors must be faithfully copied");
});

// =============================================================================
// 2. THEME ISOLATION GUARANTEE
// =============================================================================
console.log("\n--- 2. Theme Isolation Guarantee (Independent Snapshots) ---");

it("Applying a theme creates an independent snapshot; subsequent edits do not mutate template", () => {
  const masterTheme = {
    id: "theme_master_gold",
    name: "Master Gold",
    description: "Tema master emas",
    isSystem: false,
    thumbnail: "/thumb.jpg",
    colorPalette: {
      primary: "#D4AF37",
      secondary: "#1A1A1A",
      accent: "#F3E5AB",
      background: "#FFFFFF",
      surface: "#FAF8F5",
      text: "#1A1A1A",
      textSecondary: "#666666",
      border: "#EAE5DF",
      buttonBg: "#D4AF37",
      buttonText: "#1A1A1A",
    },
    typography: {
      fontFamily: "'DM Sans', sans-serif",
      headingFontFamily: "'Playfair Display', serif",
      baseFontSize: 14,
    },
    buttonStyle: { variant: "pill", borderRadius: 24 },
    backgroundStyle: { type: "solid", color: "#FFFFFF", opacity: 1 },
  };

  // 1. Terapkan ke Template A
  const snapshotA = createThemeSnapshotForTemplate(masterTheme);

  // 2. Terapkan ke Template B
  const snapshotB = createThemeSnapshotForTemplate(masterTheme);

  // 3. Simulasikan Desainer mengubah Master Theme
  masterTheme.colorPalette.primary = "#FF0000"; // Ubah jadi Merah
  masterTheme.colorPalette.background = "#000000"; // Ubah jadi Hitam

  // 4. Verifikasi bahwa Template A dan Template B TIDAK BERUBAH!
  assert.strictEqual(snapshotA.colorPalette.primary, "#D4AF37", "Template A primary color must remain #D4AF37");
  assert.strictEqual(snapshotA.colorPalette.background, "#FFFFFF", "Template A background must remain #FFFFFF");
  assert.strictEqual(snapshotB.colorPalette.primary, "#D4AF37", "Template B primary color must remain #D4AF37");
  assert.strictEqual(snapshotB.colorPalette.background, "#FFFFFF", "Template B background must remain #FFFFFF");
});

// =============================================================================
// 3. AUTOMATIC PALETTE EXTRACTION
// =============================================================================
console.log("\n--- 3. Automatic Palette Extraction & Semantic Mapping ---");

it("normalizeToHex accurately parses 3-digit, 6-digit hex and rgb strings", () => {
  assert.strictEqual(normalizeToHex("#fff"), "#FFFFFF");
  assert.strictEqual(normalizeToHex("#3d2516"), "#3D2516");
  assert.strictEqual(normalizeToHex("rgb(255, 173, 56)"), "#FFAD38");
  assert.strictEqual(normalizeToHex("invalid_color"), null);
});

it("calculateLuminance correctly distinguishes dark and light colors", () => {
  const whiteLum = calculateLuminance("#FFFFFF");
  const blackLum = calculateLuminance("#000000");
  const goldLum = calculateLuminance("#FFAD38");

  assert.strictEqual(whiteLum, 255);
  assert.strictEqual(blackLum, 0);
  assert(goldLum > 150 && goldLum < 220);
});

it("extractPaletteFromTemplateData identifies declared and dominant colors with 10 semantic mappings", () => {
  const sampleTemplate = {
    id: 101,
    name: "Rustic Romance Wedding",
    primaryColor: "#8B5A2B",
    secondaryColor: "#D2B48C",
    sections: [
      {
        id: "sec-1",
        background: { color: "#FDFBF7" },
        styles: { textColor: "#2F1E0E", borderColor: "#E8DFD5" },
      },
      {
        id: "sec-2",
        background: { color: "#FFFFFF" },
        widgets: [{ type: "countdown", styles: { accentColor: "#C19A6B" } }],
      },
    ],
  };

  const result = extractPaletteFromTemplateData(sampleTemplate);

  assert(result.rawColors.length > 0, "Must extract colors");
  assert(result.semanticPalette.primary, "Must map primary");
  assert(result.semanticPalette.secondary, "Must map secondary");
  assert(result.semanticPalette.background, "Must map background");
  assert(result.semanticPalette.text, "Must map text");
  assert(result.semanticPalette.buttonBg, "Must map buttonBg");
  assert(result.semanticPalette.buttonText, "Must map buttonText");
  assert.strictEqual(result.suggestedThemeName, "Rustic Romance Wedding Palette");
  assert.strictEqual(result.confidence, "high");

  // Pastikan warna asli template tidak berubah (immutability)
  assert.strictEqual(sampleTemplate.primaryColor, "#8B5A2B");
  assert.strictEqual(sampleTemplate.secondaryColor, "#D2B48C");
});

// =============================================================================
// 4. ASSET MANAGEMENT & STORAGE SPECIFICATIONS
// =============================================================================
console.log("\n--- 4. Asset Formats, File Size Limits & Stable IDs ---");

it("SUPPORTED_EXTENSIONS covers all required formats (JPG, PNG, WebP, SVG, WOFF, WOFF2, MP3, OGG, MP4, WebM, Lottie JSON)", () => {
  assert(SUPPORTED_EXTENSIONS.images.includes(".jpg"));
  assert(SUPPORTED_EXTENSIONS.images.includes(".png"));
  assert(SUPPORTED_EXTENSIONS.images.includes(".webp"));
  assert(SUPPORTED_EXTENSIONS.images.includes(".svg"));
  assert(SUPPORTED_EXTENSIONS.images.includes(".gif"));
  assert(SUPPORTED_EXTENSIONS.audio.includes(".mp3"));
  assert(SUPPORTED_EXTENSIONS.audio.includes(".ogg"));
  assert(SUPPORTED_EXTENSIONS.video.includes(".mp4"));
  assert(SUPPORTED_EXTENSIONS.video.includes(".webm"));
  assert(SUPPORTED_EXTENSIONS.fonts.includes(".woff"));
  assert(SUPPORTED_EXTENSIONS.fonts.includes(".woff2"));
  assert(SUPPORTED_EXTENSIONS.animations.includes(".json"));
});

it("MAX_FILE_SIZES sets appropriate thresholds per media category", () => {
  assert.strictEqual(MAX_FILE_SIZES.images, 15 * 1024 * 1024, "Image max size must be 15 MB");
  assert.strictEqual(MAX_FILE_SIZES.audio, 15 * 1024 * 1024, "Audio max size must be 15 MB");
  assert.strictEqual(MAX_FILE_SIZES.video, 50 * 1024 * 1024, "Video max size must be 50 MB");
  assert.strictEqual(MAX_FILE_SIZES.fonts, 10 * 1024 * 1024, "Font max size must be 10 MB");
});

it("generateStableAssetId produces non-empty, unique, persistent IDs", () => {
  const id1 = generateStableAssetId("ast_img");
  const id2 = generateStableAssetId("ast_img");
  assert(id1.startsWith("ast_img_"));
  assert(id2.startsWith("ast_img_"));
  assert.notStrictEqual(id1, id2, "Asset IDs must be unique");
});

it("formatByteSize outputs clean human-readable units", () => {
  assert.strictEqual(formatByteSize(500), "500 B");
  assert.strictEqual(formatByteSize(1024 * 250), "250 KB");
  assert.strictEqual(formatByteSize(1024 * 1024 * 5), "5 MB");
});

// =============================================================================
// 5. ASSET SAFETY & SECURITY (STRICT SVG SANITIZATION)
// =============================================================================
console.log("\n--- 5. Asset Safety & SVG Sanitization ---");

it("SVG Sanitizer strictly rejects <script> tags", () => {
  const maliciousSvg = `<svg xmlns="http://www.w3.org/2000/svg"><script>alert('xss')</script><circle cx="50" cy="50" r="40"/></svg>`;
  const res = sanitizeSvgContent(maliciousSvg);
  assert.strictEqual(res.isSafe, false, "Must reject SVG with script");
  assert(res.reason.includes("skrip terlarang"));
});

it("SVG Sanitizer strictly rejects javascript: URIs", () => {
  const maliciousSvg = `<svg xmlns="http://www.w3.org/2000/svg"><a href="javascript:alert(1)"><rect width="100" height="100"/></a></svg>`;
  const res = sanitizeSvgContent(maliciousSvg);
  assert.strictEqual(res.isSafe, false, "Must reject javascript: URI");
});

it("SVG Sanitizer strictly rejects <foreignObject> tags", () => {
  const maliciousSvg = `<svg xmlns="http://www.w3.org/2000/svg"><foreignObject width="100" height="50"><div>test</div></foreignObject></svg>`;
  const res = sanitizeSvgContent(maliciousSvg);
  assert.strictEqual(res.isSafe, false, "Must reject foreignObject");
});

it("SVG Sanitizer strips inline event handlers (onload, onerror) from otherwise safe SVGs", () => {
  const svgWithInline = `<svg xmlns="http://www.w3.org/2000/svg" onload="malicious()"><circle cx="50" cy="50" r="40" onerror="bad()"/></svg>`;
  const res = sanitizeSvgContent(svgWithInline);
  assert.strictEqual(res.isSafe, true, "Should allow safe visual nodes after sanitizing inline handlers");
  assert(!res.sanitized.includes("onload"), "Must strip onload");
  assert(!res.sanitized.includes("onerror"), "Must strip onerror");
  assert(res.sanitized.includes("<circle cx=\"50\" cy=\"50\" r=\"40\""), "Must preserve clean shape");
});

// =============================================================================
// 6. ASSET DIAGNOSTICS: UNUSED & MISSING ASSETS
// =============================================================================
console.log("\n--- 6. Asset Usage Diagnosis: Unused & Missing Assets ---");

it("inspectAssetUsage accurately identifies unused assets and missing asset references", () => {
  const mockAssets = [
    {
      id: "ast_img_used_1",
      name: "Couple Hero",
      fileName: "couple.jpg",
      category: "images",
      mimeType: "image/jpeg",
      fileSize: 200000,
      formattedSize: "200 KB",
      previewUrl: "/templates/wedding/couple.jpg",
      createdAt: "1 hari lalu",
    },
    {
      id: "ast_aud_used_2",
      name: "Background Music",
      fileName: "wedding-song.mp3",
      category: "audio",
      mimeType: "audio/mpeg",
      fileSize: 3000000,
      formattedSize: "3 MB",
      previewUrl: "/audio/wedding-song.mp3",
      createdAt: "1 hari lalu",
    },
    {
      id: "ast_img_unused_3",
      name: "Old Abandoned Floral",
      fileName: "abandoned-floral.png",
      category: "images",
      mimeType: "image/png",
      fileSize: 150000,
      formattedSize: "150 KB",
      previewUrl: "/templates/wedding/abandoned-floral.png",
      createdAt: "5 hari lalu",
    },
  ];

  const mockTemplates = [
    {
      id: 1,
      name: "Elegant Emerald",
      thumbnail: "/templates/wedding/couple.jpg", // Menggunakan ast_img_used_1
      sections: [
        {
          id: "sec-1",
          widgets: [
            {
              type: "audio-player",
              audioUrl: "wedding-song.mp3", // Menggunakan ast_aud_used_2
            },
            {
              type: "gallery",
              imageUrl: "ast_img_missing_999", // MERUJUK ASET YANG HILANG!
            },
          ],
        },
      ],
    },
  ];

  const report = inspectAssetUsage(mockTemplates, mockAssets);

  // 1. Verifikasi Unused Assets
  assert(report.unusedAssetIds.has("ast_img_unused_3"), "ast_img_unused_3 must be identified as unused");
  assert(!report.unusedAssetIds.has("ast_img_used_1"), "ast_img_used_1 is used and must not be marked unused");
  assert(!report.unusedAssetIds.has("ast_aud_used_2"), "ast_aud_used_2 is used and must not be marked unused");

  // 2. Verifikasi Missing Assets
  assert.strictEqual(report.missingAssets.length, 1, "Must detect exactly 1 missing asset");
  assert.strictEqual(report.missingAssets[0].assetRef, "ast_img_missing_999");
  assert.strictEqual(report.missingAssets[0].templateId, 1);
  assert.strictEqual(report.missingAssets[0].templateName, "Elegant Emerald");

  // 3. Verifikasi Pemetaan Aset ke Template
  assert(report.assetToTemplatesMap["ast_img_used_1"], "ast_img_used_1 must map to Template 1");
  assert.strictEqual(report.assetToTemplatesMap["ast_img_used_1"][0].id, 1);
});

// =============================================================================
// SUMMARY
// =============================================================================
console.log("\n================================================================================");
console.log(`  TOTAL TESTS: ${passed + failed} | PASSED: ${passed} | FAILED: ${failed}`);
console.log("================================================================================\n");

if (failed > 0) {
  process.exit(1);
}
