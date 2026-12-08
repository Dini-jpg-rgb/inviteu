/**
 * InviteU Designer Workspace - Test Suite: Elementor / UiChemy Parser & Preview Engine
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
console.log("  INVITEU DESIGNER WORKSPACE - TEST SUITE: ELEMENTOR / UICHEMY PARSER");
console.log("=".repeat(80));

// 1. Mock Sample Elementor / UiChemy Export JSON
const sampleElementorUiChemyJson = {
  version: "0.4",
  title: "Romantic Elegant Wedding",
  type: "page",
  page_settings: {
    site_custom_code_head: `<style>:root { --cream: #FAF8F5; --tan: #D9C3B0; --rust: #A34828; --ink: #2C1810; --gold: #D4AF37; --dark: #1A1A1A; --e-global-color-primary: #6EC1E4; }</style>`,
    page_custom_code_head: `<style>:root { --cream: #FAF8F5; --font-heading: 'Playfair Display', serif; }</style>`,
    page_custom_code_footer: `<script>console.log('InviteU Custom Footer');</script>`,
  },
  content: [
    {
      id: "sec-hero-1",
      elType: "section",
      settings: {
        _title: "Cover Undangan",
      },
      elements: [
        {
          id: "col-hero-1",
          elType: "column",
          elements: [
            {
              id: "wid-composer-1",
              elType: "widget",
              widgetType: "uichemy-composer",
              settings: {
                _title: "Hero Banner Cover",
                raw_html: `<div class="hero-cover"><h1>Sarah & Alex</h1><p>28.10.2026</p></div>`,
                raw_css: `.hero-cover { background-color: var(--cream); color: var(--ink); }`,
              },
            },
          ],
        },
      ],
    },
    {
      id: "sec-event-2",
      elType: "section",
      settings: {
        _title: "Jadwal Akad & Resepsi Pernikahan",
      },
      elements: [
        {
          id: "col-event-1",
          elType: "column",
          elements: [
            {
              id: "wid-event-1",
              elType: "widget",
              widgetType: "uichemy-composer",
              settings: {
                _title: "ucx-acara",
                raw_html: `<div class="event-box"><h2>Akad & Resepsi</h2><p>Pukul 09.00 - 13.00 WIB</p></div>`,
                raw_css: `.event-box { border: 1px solid var(--tan); }`,
              },
            },
          ],
        },
      ],
    },
    {
      id: "sec-countdown-3",
      elType: "section",
      elements: [
        {
          id: "col-cd-1",
          elType: "column",
          elements: [
            {
              id: "wid-cd-1",
              elType: "widget",
              widgetType: "uichemy-composer",
              settings: {
                _title: "Menuju Hari Bahagia",
                raw_html: `<div class="ucx-countdown"><span>05 Hari</span></div>`,
                raw_css: `.ucx-countdown { color: var(--rust); }`,
              },
            },
          ],
        },
      ],
    },
    {
      id: "sec-gallery-4",
      elType: "section",
      elements: [
        {
          id: "col-gal-1",
          elType: "column",
          elements: [
            {
              id: "wid-gal-1",
              elType: "widget",
              widgetType: "uichemy-composer",
              settings: {
                _title: "Galeri Foto Prewedding",
                raw_html: `<div class="ucx-galeri"><img src="/photo1.jpg" /></div>`,
                raw_css: `.ucx-galeri img { border-radius: 8px; }`,
              },
            },
          ],
        },
      ],
    },
    {
      id: "sec-maps-5",
      elType: "section",
      elements: [
        {
          id: "col-map-1",
          elType: "column",
          elements: [
            {
              id: "wid-map-1",
              elType: "widget",
              widgetType: "uichemy-composer",
              settings: {
                _title: "Lokasi Acara",
                raw_html: `<div class="maps"><a href="https://google.com/maps/place/hotel">Buka Peta Lokasi</a></div>`,
              },
            },
          ],
        },
      ],
    },
    {
      id: "sec-rsvp-6",
      elType: "section",
      elements: [
        {
          id: "col-rsvp-1",
          elType: "column",
          elements: [
            {
              id: "wid-rsvp-1",
              elType: "widget",
              widgetType: "uichemy-composer",
              settings: {
                _title: "Konfirmasi Kehadiran Tamu",
                raw_html: `<form class="ucx-rsvp"><input placeholder="Nama" /><button>Kirim RSVP</button></form>`,
              },
            },
          ],
        },
      ],
    },
    {
      id: "sec-wishes-7",
      elType: "section",
      elements: [
        {
          id: "col-wish-1",
          elType: "column",
          elements: [
            {
              id: "wid-wish-1",
              elType: "widget",
              widgetType: "uichemy-composer",
              settings: {
                _title: "Ucapan & Doa Restu",
                raw_html: `<div class="ucx-ucapan"><p>Selamat menempuh hidup baru!</p></div>`,
              },
            },
          ],
        },
      ],
    },
    {
      id: "sec-gift-8",
      elType: "section",
      elements: [
        {
          id: "col-gift-1",
          elType: "column",
          elements: [
            {
              id: "wid-gift-1",
              elType: "widget",
              widgetType: "uichemy-composer",
              settings: {
                _title: "Tanda Kasih & Hadiah",
                raw_html: `<div class="ucx-hadiah"><p>BCA: 1234567890 a.n Sarah</p></div>`,
              },
            },
          ],
        },
      ],
    },
    {
      id: "sec-music-9",
      elType: "section",
      elements: [
        {
          id: "col-mus-1",
          elType: "column",
          elements: [
            {
              id: "wid-mus-1",
              elType: "widget",
              widgetType: "uichemy-composer",
              settings: {
                _title: "Pemutar Musik Latar",
                raw_html: `<div class="audio-player"><audio src="/song.mp3"></audio></div>`,
              },
            },
          ],
        },
      ],
    },
    {
      id: "sec-closing-10",
      elType: "section",
      elements: [
        {
          id: "col-close-1",
          elType: "column",
          elements: [
            {
              id: "wid-close-1",
              elType: "widget",
              widgetType: "uichemy-composer",
              settings: {
                _title: "Penutup Undangan",
                raw_html: `<div class="closing-card"><p>Terima Kasih</p></div>`,
              },
            },
          ],
        },
      ],
    },
  ],
};

// Import implementations using jiti
const {
  detectWidgetType,
  collectElementorRawHtmlItems,
} = jiti(path.join(rootDir, "lib/template-importer.ts"));
const {
  extractCssVariablesFromCustomCode,
  extractPaletteFromTemplateData,
  ELEMENTOR_DEFAULT_COLORS,
} = jiti(path.join(rootDir, "lib/palette-extractor.ts"));
const {
  hasElementorRawHtml,
  buildElementorPreviewSrcDoc,
} = jiti(path.join(rootDir, "components/designer/preview/preview-utils.ts"));

// Test 1: Recursive extraction of items with settings.raw_html
const extractedItems = collectElementorRawHtmlItems(sampleElementorUiChemyJson.content);
assert.strictEqual(extractedItems.length, 10, "Harus mengekstrak tepat 10 item raw_html dari content[].elements[]");
console.log(`  [PASS] 1. Recursive extraction berhasil mengambil ${extractedItems.length} item dengan settings.raw_html`);

// Test 2: Auto-detect widget types
const widgetTypes = extractedItems.map(i => i.detectedWidget);
assert(widgetTypes.includes("event_details"), "Harus mendeteksi event_details dari 'ucx-acara' atau 'akad'");
assert(widgetTypes.includes("countdown"), "Harus mendeteksi countdown dari 'Menuju Hari' / 'ucx-countdown'");
assert(widgetTypes.includes("gallery"), "Harus mendeteksi gallery dari 'Galeri Foto' / 'ucx-galeri'");
assert(widgetTypes.includes("location_maps"), "Harus mendeteksi location_maps dari 'google.com/maps' / 'Buka Peta'");
assert(widgetTypes.includes("rsvp"), "Harus mendeteksi rsvp dari 'Konfirmasi Kehadiran' / 'ucx-rsvp'");
assert(widgetTypes.includes("guestbook"), "Harus mendeteksi guestbook dari 'Ucapan & Doa' / 'ucx-ucapan'");
assert(widgetTypes.includes("digital_gift"), "Harus mendeteksi digital_gift dari 'Tanda Kasih & Hadiah' / 'ucx-hadiah'");
assert(widgetTypes.includes("music"), "Harus mendeteksi music dari 'Pemutar Musik'");
console.log("  [PASS] 2. Auto-Detect 9 Widget resmi InviteU berhasil memetakan semua jenis section sesuai PRD v7.0");

// Test 2b: Test video_greeting_slot
const videoDetected = detectWidgetType("Sinematik Kisah", "", { support_video_greeting: true });
assert.strictEqual(videoDetected, "video_greeting_slot", "support_video_greeting: true harus dideteksi sebagai video_greeting_slot");
console.log("  [PASS] 2b. Video greeting slot terdeteksi akurat via support_video_greeting");

// Test 3: Auto Color Extraction from :root CSS variables & ignoring Elementor defaults
const headCode = sampleElementorUiChemyJson.page_settings.site_custom_code_head;
const cssVars = extractCssVariablesFromCustomCode(headCode);
const varNames = cssVars.map(v => v.variable);

assert(varNames.includes("cream"), "Harus mengekstrak --cream");
assert(varNames.includes("rust"), "Harus mengekstrak --rust");
assert(varNames.includes("ink"), "Harus mengekstrak --ink");
assert(varNames.includes("gold"), "Harus mengekstrak --gold");
assert(!varNames.some(v => v.includes("e-global-color")), "Harus mengabaikan --e-global-color-*");
console.log("  [PASS] 3. Auto Color Extraction mengekstrak variabel :root (--cream, --rust, --ink, --gold) dan mengabaikan --e-global-color-*");

const paletteResult = extractPaletteFromTemplateData(sampleElementorUiChemyJson);
assert(!ELEMENTOR_DEFAULT_COLORS.has(paletteResult.semanticPalette.primary), "Primary palette tidak boleh warna default Elementor");
console.log(`  [PASS] 3b. Palette berhasil diekstrak tanpa warna default Elementor: Primary = ${paletteResult.semanticPalette.primary}, Secondary = ${paletteResult.semanticPalette.secondary}`);

// Test 4: Template payload attributes & deduplication
const mockTemplate = {
  id: 888,
  name: "Romantic Wedding",
  site_custom_code_head: `<style>:root { --cream: #FAF8F5; }</style>`,
  page_custom_code_head: `<style>:root { --cream: #FAF8F5; }</style>`, // duplikat
  page_custom_code_footer: `<script>console.log('footer');</script>`,
  combinedRawCss: `.hero-cover { background: var(--cream); }`,
  combinedRawHtml: extractedItems.map(i => i.rawHtml).join("\n"),
  sections: extractedItems.map((item, idx) => ({
    id: item.id,
    name: item.title,
    type: item.detectedWidget,
    sortOrder: idx,
    visible: true,
    raw_html: item.rawHtml,
    raw_css: item.rawCss,
  })),
};

assert(hasElementorRawHtml(mockTemplate) === true, "hasElementorRawHtml harus mengembalikan true");
console.log("  [PASS] 4. hasElementorRawHtml mengenali template Elementor/UiChemy dengan akurat");

// Test 5: Preview srcDoc generator
const srcDoc = buildElementorPreviewSrcDoc(mockTemplate);
assert(srcDoc.includes("<!DOCTYPE html>"), "srcDoc harus berupa dokumen HTML lengkap");
assert(srcDoc.includes('<div class="elementor-widget-uichemy-composer">'), "srcDoc harus membungkus konten dalam .elementor-widget-uichemy-composer");
assert(srcDoc.includes('<div class="elementor-widget-container">'), "srcDoc harus membungkus konten dalam .elementor-widget-container");
assert(srcDoc.includes(".hero-cover"), "srcDoc harus menyertakan raw_css");
assert(srcDoc.includes("Sarah & Alex"), "srcDoc harus menyertakan raw_html");
assert(srcDoc.includes("footer"), "srcDoc harus menyertakan page_custom_code_footer");
console.log("  [PASS] 5. buildElementorPreviewSrcDoc menghasilkan dokumen iframe lengkap dengan wrapper .elementor-widget-uichemy-composer dan custom code");

console.log("\n================================================================================");
console.log("  HASIL AKHIR TEST SUITE ELEMENTOR / UICHEMY: 5 PASS, 0 FAIL");
console.log("================================================================================\n");
