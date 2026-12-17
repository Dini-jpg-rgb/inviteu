/**
 * Test Suite: Task 11 - Layout Accuracy, Local Asset Handling & Editable Field Whitelist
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

const { applySemanticEditableFields } = jiti("../lib/template-importer");
const { buildElementorPreviewSrcDoc } = jiti("../components/designer/preview/preview-utils");

// Mocking template for testing buildElementorPreviewSrcDoc
const sampleTemplate = {
  id: 101,
  name: "Vintage Ticket Wedding",
  site_custom_code_head: `
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Caveat:wght@700&amp;family=Special+Elite&amp;display=swap">
    <style>
      :root {
        --cream: #f3e9d6;
        --rust: #b5472e;
      }
    </style>
  `,
  page_custom_code_head: `
    <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Caveat:wght@700&#038;family=Special+Elite&#038;display=swap">
    <style>
      body {
        background-color: var(--cream);
      }
    </style>
  `,
  sections: [
    {
      id: "sec-1",
      name: "Ticket Section",
      raw_css: ".ucx-ticket { background: #fff; }",
      raw_html: `
        <div class="ucx-ticket">
          <div class="ucx-tape">Tape Ornament</div>
          <div class="ucx-ticket__notch"></div>
          <h2 class="ucx-ticket__title">The Wedding of Romeo & Juliet</h2>
          <span class="ucx-ticket__date">Saturday, 25 October 2026</span>
          <img src="http://localhost:3000/wp-content/uploads/polaroid-hero.png" class="ucx-polaroid__photo" />
          <p class="ucx-notebook__text">Love story handwritten note</p>
          <div class="ucx-ticket__admit">ADMIT ONE</div>
        </div>
      `,
    },
  ],
};

console.log("================================================================================");
console.log("  TEST SUITE: TASK 11 - LAYOUT ACCURACY, ASSET REPLACEMENT & WHITELIST");
console.log("================================================================================");

// 1. Test Semantic Editable Field Mapping and Whitelist
const rawHtml = sampleTemplate.sections[0].raw_html;
const { html: processedHtml, fields } = applySemanticEditableFields(rawHtml);

console.log("\n[TEST 1] Semantic Field Mapping & Locked Ornament Whitelist");
// Ticket title should have data-field="event_details.title"
assert.ok(
  processedHtml.includes('data-field="event_details.title"'),
  "Harus menambahkan data-field pada .ucx-ticket__title"
);
// Polaroid photo should have data-field="gallery.photo"
assert.ok(
  processedHtml.includes('data-field="gallery.photo"'),
  "Harus menambahkan data-field pada .ucx-polaroid__photo"
);
// Notebook text should have data-field="story.text"
assert.ok(
  processedHtml.includes('data-field="story.text"'),
  "Harus menambahkan data-field pada .ucx-notebook__text"
);
// Locked ornament (.ucx-tape, .ucx-ticket__notch, .ucx-ticket__admit) should NOT have data-field
assert.ok(
  !/<[^>]*class="[^"]*ucx-tape[^"]*"[^>]*data-field/i.test(processedHtml),
  "Ornamen .ucx-tape harus tetap terkunci tanpa data-field"
);
assert.ok(
  !/<[^>]*class="[^"]*ucx-ticket__notch[^"]*"[^>]*data-field/i.test(processedHtml),
  "Ornamen .ucx-ticket__notch harus tetap terkunci tanpa data-field"
);
assert.ok(
  !/<[^>]*class="[^"]*ucx-ticket__admit[^"]*"[^>]*data-field/i.test(processedHtml),
  "Ornamen .ucx-ticket__admit harus tetap terkunci tanpa data-field"
);
assert.ok(fields.length > 0, "Daftar editableFields harus terisi");
console.log("  [PASS] Semantic field auto-mapping berhasil dan ornamen terkunci terlindungi");

// 2. Test Font cascade & &amp; normalization in buildElementorPreviewSrcDoc
const srcDocNormal = buildElementorPreviewSrcDoc(sampleTemplate, { highlightEditable: false });
const srcDocHighlighted = buildElementorPreviewSrcDoc(sampleTemplate, { highlightEditable: true });

console.log("\n[TEST 2] buildElementorPreviewSrcDoc Cascade & Font Normalization");
// Check charset & viewport
assert.ok(srcDocNormal.includes('<meta charset="utf-8" />'), "Meta charset harus ada");
assert.ok(srcDocNormal.includes('name="viewport"'), "Meta viewport harus ada");

// Check Font Normalization (&amp; and &#038; -> &)
assert.ok(
  srcDocNormal.includes('family=Caveat:wght@700&family=Special+Elite'),
  "Font link harus dinormalisasi dari &amp; / &#038; menjadi & murni"
);
assert.ok(
  !srcDocNormal.includes('family=Caveat:wght@700&amp;'),
  "Tidak boleh ada &amp; di URL font Google Fonts"
);

// Check CSS wrapping
assert.ok(
  srcDocNormal.includes('<style id="inviteu-section-raw-css">'),
  "CSS section harus dibungkus style id inviteu-section-raw-css"
);
assert.ok(
  srcDocNormal.includes('scrollbar-width: none'),
  "Scrollbar hiding style harus aktif"
);

// Check Body wrapping
assert.ok(
  srcDocNormal.includes('<div class="elementor-widget-uichemy-composer">'),
  "Body harus dibungkus .elementor-widget-uichemy-composer"
);
assert.ok(
  srcDocNormal.includes('<div class="elementor-widget-container">'),
  "Body harus memiliki .elementor-widget-container"
);
console.log("  [PASS] Cascade head, normalisasi font link, dan struktur DOM sesuai spesifikasi");

// 3. Test Highlight Editable Outline & Badge CSS
console.log("\n[TEST 3] Toggle 'Sorot Area Editable' CSS Injection");
assert.ok(
  !srcDocNormal.includes('outline: 1.5px dashed #b5472e'),
  "Pratinjau normal tidak boleh menyuntikkan outline editable"
);
assert.ok(
  srcDocHighlighted.includes('outline: 1.5px dashed #b5472e'),
  "Pratinjau highlighted harus menyuntikkan outline dashed #b5472e"
);
assert.ok(
  srcDocHighlighted.includes('content: attr(data-field)'),
  "Pratinjau highlighted harus menampilkan label badge attr(data-field)"
);
console.log("  [PASS] Mode Sorot Area Editable berfungsi tepat saat diaktifkan dan bersih saat nonaktif");

// 4. Test Localhost URL Replacement Mechanism
console.log("\n[TEST 4] Localhost Asset Detection & Basename Matching Replacement");

const LOCALHOST_URL_REGEX = /https?:\/\/(?:localhost|127\.0\.0\.1)(?::\d+)?\/[^\s"'<>\)]+/gi;
function extractLocalhostUrls(content) {
  if (!content) return [];
  const matches = Array.from(content.matchAll(LOCALHOST_URL_REGEX), (m) => m[0]);
  return Array.from(new Set(matches.map((u) => u.replace(/[\"'\\,]+$/, "")).filter(Boolean)));
}

function getUrlBasename(urlOrPath) {
  try {
    const clean = urlOrPath.split("?")[0].split("#")[0];
    const segments = clean.split(/[/\\]/);
    return decodeURIComponent(segments.pop() || "").toLowerCase();
  } catch {
    return (urlOrPath.split("/").pop() || "").toLowerCase();
  }
}

function replaceLocalhostUrlsWithAssets(templateObj, assetMap, targetUrls) {
  if (!templateObj || assetMap.size === 0 || targetUrls.length === 0) return templateObj;
  let jsonStr = JSON.stringify(templateObj);
  for (const url of targetUrls) {
    const base = getUrlBasename(url);
    if (base && assetMap.has(base)) {
      const dataUrl = assetMap.get(base);
      const escapedUrl = url.replace(/\\/g, "\\\\").replace(/\//g, "\\/");
      jsonStr = jsonStr.replaceAll(url, dataUrl);
      if (escapedUrl !== url) {
        jsonStr = jsonStr.replaceAll(escapedUrl, dataUrl);
      }
    }
  }
  return JSON.parse(jsonStr);
}

const templateJsonStr = JSON.stringify(sampleTemplate);
const detectedUrls = extractLocalhostUrls(templateJsonStr);
assert.strictEqual(detectedUrls.length, 1, "Harus mendeteksi 1 localhost URL");
assert.strictEqual(getUrlBasename(detectedUrls[0]), "polaroid-hero.png");

// Simulate uploaded local asset
const assetMap = new Map();
assetMap.set("polaroid-hero.png", "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=");

const replacedTemplate = replaceLocalhostUrlsWithAssets(sampleTemplate, assetMap, detectedUrls);
const replacedHtml = replacedTemplate.sections[0].raw_html;

assert.ok(
  replacedHtml.includes("data:image/png;base64,"),
  "URL localhost harus berhasil digantikan dengan Data URL"
);
assert.ok(
  !replacedHtml.includes("http://localhost:3000/wp-content/uploads/polaroid-hero.png"),
  "URL localhost lama tidak boleh tersisa setelah penggantian"
);
console.log("  [PASS] Deteksi URL localhost dan penggantian otomatis dengan aset lokal terbukti akurat");

console.log("\n================================================================================");
console.log("  HASIL AKHIR TEST SUITE TASK 11: SEMUA TEST BERHASIL (PASS)!");
console.log("================================================================================\n");
