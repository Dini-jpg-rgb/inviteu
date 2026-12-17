/**
 * Test Suite: Viewport Frame HP Scrollbar & Auto Color Extraction Priority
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

console.log("=".repeat(80));
console.log("  TEST SUITE: VIEWPORT FRAME HP & COLOR EXTRACTION PRIORITY");
console.log("=".repeat(80));

const { buildElementorPreviewSrcDoc } = jiti("../components/designer/preview/preview-utils.ts");
const { extractPaletteFromTemplateData } = jiti("../lib/palette-extractor.ts");

// -----------------------------------------------------------------------------
// TEST 1: CSS Scrollbar Hiding in buildElementorPreviewSrcDoc
// -----------------------------------------------------------------------------
const mockTemplate = {
  id: 101,
  name: "Mobile 390px Test Template",
  site_custom_code_head: `<style>:root { --cream: #F3E9D6; }</style>`,
  page_custom_code_head: `<style>.test { color: red; }</style>`,
  combinedRawCss: `.box { width: 390px; }`,
  combinedRawHtml: `<div class="box">Content</div>`,
  sections: [],
};

const srcDoc = buildElementorPreviewSrcDoc(mockTemplate);

assert.ok(srcDoc.includes("scrollbar-width: none"), "Harus menyertakan scrollbar-width: none");
assert.ok(srcDoc.includes("-ms-overflow-style: none"), "Harus menyertakan -ms-overflow-style: none");
assert.ok(srcDoc.includes("::-webkit-scrollbar"), "Harus menyertakan selector ::-webkit-scrollbar");
assert.ok(srcDoc.includes("display: none"), "Harus menyertakan display: none untuk scrollbar");
console.log("  [PASS] 1. buildElementorPreviewSrcDoc memuat CSS scrollbar hiding (scrollbar-width: none, -ms-overflow-style: none, ::-webkit-scrollbar { display: none })");

// -----------------------------------------------------------------------------
// TEST 2: Auto Color Extraction with Sticky Accents vs Core Variables
// -----------------------------------------------------------------------------
const mockTemplateWithStickyAndCoreColors = {
  name: "Wedding Polaroid Theme",
  site_custom_code_head: `
    <style id="uichemy-globals">
      :root {
        --color-light-orange: #F3E9D6;
        --cream: #F3E9D6;
        --paper: #FBF8F0;
        --tan: #D8C3A0;
        --rust: #B5472E;
        --ink: #4A3A2A;
        --gold: #D4AF37;
        --dark: #2C1810;
        --sticky-yellow: #FFF9C4;
        --sticky-pink: #F8BBD0;
        --sticky-blue: #BBDEFB;
      }
    </style>
  `,
  content: [
    {
      settings: {
        raw_html: `<div class="cover">Cover</div>`,
        raw_css: `.cover { background: var(--cream); color: var(--ink); }`,
      },
    },
  ],
};

const paletteResult = extractPaletteFromTemplateData(mockTemplateWithStickyAndCoreColors);
const semantic = paletteResult.semanticPalette;

// Background -> --cream / #F3E9D6
assert.strictEqual(semantic.background.toUpperCase(), "#F3E9D6", `Background harus mengambil --cream (#F3E9D6), bukan warna lain. Aktual: ${semantic.background}`);
console.log(`  [PASS] 2a. Background secara konsisten mengambil warna latar utama: ${semantic.background}`);

// Surface -> --paper / #FBF8F0
assert.strictEqual(semantic.surface.toUpperCase(), "#FBF8F0", `Surface harus mengambil --paper (#FBF8F0). Aktual: ${semantic.surface}`);
console.log(`  [PASS] 2b. Surface secara konsisten mengambil warna kartu/kertas: ${semantic.surface}`);

// Primary -> --rust / #B5472E
assert.strictEqual(semantic.primary.toUpperCase(), "#B5472E", `Primary harus mengambil --rust (#B5472E). Aktual: ${semantic.primary}`);
console.log(`  [PASS] 2c. Primary secara konsisten mengambil warna aksen/teks utama: ${semantic.primary}`);

// Secondary -> --tan / #D8C3A0
assert.strictEqual(semantic.secondary.toUpperCase(), "#D8C3A0", `Secondary harus mengambil --tan (#D8C3A0). Aktual: ${semantic.secondary}`);
console.log(`  [PASS] 2d. Secondary secara konsisten mengambil warna aksen sekunder: ${semantic.secondary}`);

// Ensure sticky colors did not displace any core semantic slot
const stickyColors = ["#FFF9C4", "#F8BBD0", "#BBDEFB"];
assert(!stickyColors.includes(semantic.primary.toUpperCase()), "Primary tidak boleh tertimpa warna sticky");
assert(!stickyColors.includes(semantic.secondary.toUpperCase()), "Secondary tidak boleh tertimpa warna sticky");
assert(!stickyColors.includes(semantic.background.toUpperCase()), "Background tidak boleh tertimpa warna sticky");
assert(!stickyColors.includes(semantic.surface.toUpperCase()), "Surface tidak boleh tertimpa warna sticky");
console.log("  [PASS] 2e. Warna aksen kecil (--sticky-*) tidak mencemari slot semantik inti");

console.log("=".repeat(80));
console.log("  HASIL AKHIR: SEMUA TEST VIEWPORT & COLOR PRIORITY BERHASIL (PASS)");
console.log("=".repeat(80));
