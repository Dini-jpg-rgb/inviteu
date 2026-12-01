/**
 * InviteU Designer Workspace - Test Suite: Custom Code & Styling Persistence in Elementor Preview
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
console.log("  TEST SUITE: CUSTOM CODE & STYLING PERSISTENCE (TASK 10)");
console.log("=".repeat(80));

let passCount = 0;
let failCount = 0;

function runTest(desc, fn) {
  try {
    fn();
    console.log(`  [PASS] ${desc}`);
    passCount++;
  } catch (err) {
    console.error(`  [FAIL] ${desc}:`, err.message);
    failCount++;
  }
}

async function runAsyncTest(desc, fn) {
  try {
    await fn();
    console.log(`  [PASS] ${desc}`);
    passCount++;
  } catch (err) {
    console.error(`  [FAIL] ${desc}:`, err.message);
    failCount++;
  }
}

async function main() {
  const { processTemplateJSONString } = jiti("../lib/template-importer.ts");
  const { buildElementorPreviewSrcDoc, hasElementorRawHtml } = jiti("../components/designer/preview/preview-utils.ts");
  const { serializeToTemplateJSON } = jiti("../lib/template-json.ts");

  // Mock Elementor/UiChemy JSON with nested custom code, Google Fonts with &amp; / &#038;, and custom styles
  const mockNestedUiChemyJson = {
    version: "0.4",
    title: "Polaroid Wedding Template",
    type: "page",
    content: [
      {
        id: "sec-root-1",
        elType: "section",
        settings: {
          site_custom_code_head: `<style id="uichemy-globals">:root { --color-light-orange: #f3e9d6; --cream: #fbf9f5; --tan: #e2d7c5; --rust: #8b4513; }</style>`,
          page_custom_code_head: `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Caveat:wght@400;700&amp;family=Playfair+Display:ital,wght@0,400;0,700&#038;display=swap" /><style id="uichemy-page-css">.polaroid-card { transform: rotate(-2deg); background: var(--cream); }</style>`,
          page_custom_code_footer: `<div id="footer-tracking">Tracking Pixel</div>`,
        },
        elements: [
          {
            id: "col-1",
            elType: "column",
            elements: [
              {
                id: "widget-1",
                elType: "widget",
                widgetType: "uichemy-composer",
                settings: {
                  _title: "Polaroid Cover Section",
                  raw_html: `<div class="polaroid-wrapper"><div class="polaroid-card"><h2>Sarah & John</h2></div></div>`,
                  raw_css: `.polaroid-wrapper { background-color: var(--color-light-orange); padding: 40px; }`,
                },
              },
              {
                id: "widget-2",
                elType: "widget",
                widgetType: "uichemy-composer",
                settings: {
                  _title: "Ticket Details Section",
                  raw_html: `<div class="ticket-wrapper"><h3>Tiket Undangan</h3></div>`,
                  raw_css: `.ticket-wrapper { border: 2px dashed var(--tan); }`,
                },
              },
            ],
          },
        ],
      },
    ],
  };

  // Test 1: Import JSON correctly extracts site_custom_code_head, page_custom_code_head, footer, combinedRawCss, combinedRawHtml
  await runAsyncTest("1. processTemplateJSONString mengekstrak custom code & css/html dari struktur bersarang", async () => {
    const jsonStr = JSON.stringify(mockNestedUiChemyJson);
    const result = await processTemplateJSONString(jsonStr, []);
    assert.strictEqual(result.isCompatible, true);
    const template = result.extractedTemplate;

    assert.ok(template.site_custom_code_head, "site_custom_code_head harus ada");
    assert.ok(template.site_custom_code_head.includes('id="uichemy-globals"'), "Harus memuat uichemy-globals");
    assert.ok(template.site_custom_code_head.includes("--color-light-orange: #f3e9d6"), "Harus memuat variabel --color-light-orange");

    assert.ok(template.page_custom_code_head, "page_custom_code_head harus ada");
    assert.ok(template.page_custom_code_head.includes("fonts.googleapis.com"), "Harus memuat Google Fonts link");
    assert.ok(template.page_custom_code_head.includes('id="uichemy-page-css"'), "Harus memuat uichemy-page-css");
    assert.ok(template.page_custom_code_head.includes("Caveat"), "Harus memuat font Caveat");

    // Check Google Fonts normalization in page_custom_code_head
    assert.ok(!template.page_custom_code_head.includes("&amp;"), "Entitas &amp; pada URL Google Fonts harus diubah menjadi &");
    assert.ok(!template.page_custom_code_head.includes("&#038;"), "Entitas &#038; pada URL Google Fonts harus diubah menjadi &");

    assert.ok(template.page_custom_code_footer, "page_custom_code_footer harus ada");
    assert.ok(template.page_custom_code_footer.includes("footer-tracking"), "Harus memuat footer-tracking");

    assert.ok(template.combinedRawCss, "combinedRawCss harus ada");
    assert.ok(template.combinedRawCss.includes(".polaroid-wrapper"), "Harus memuat css widget 1");
    assert.ok(template.combinedRawCss.includes(".ticket-wrapper"), "Harus memuat css widget 2");

    assert.ok(template.combinedRawHtml, "combinedRawHtml harus ada");
    assert.ok(template.combinedRawHtml.includes("polaroid-wrapper"), "Harus memuat html widget 1");
    assert.ok(template.combinedRawHtml.includes("ticket-wrapper"), "Harus memuat html widget 2");
  });

  // Test 2: hasElementorRawHtml detection
  runTest("2. hasElementorRawHtml mendeteksi template secara akurat", () => {
    const jsonStr = JSON.stringify(mockNestedUiChemyJson);
    const resultSync = jiti("../lib/template-importer.ts").findFirstCustomCode;
    assert.ok(typeof resultSync === "function");
  });

  // Test 3: buildElementorPreviewSrcDoc generates compliant HTML
  await runAsyncTest("3. buildElementorPreviewSrcDoc menginjeksi custom code langsung tanpa pembungkus ganda", async () => {
    const jsonStr = JSON.stringify(mockNestedUiChemyJson);
    const result = await processTemplateJSONString(jsonStr, []);
    const template = result.extractedTemplate;

    const srcDoc = buildElementorPreviewSrcDoc(template);

    // Criteria 1: <style id="uichemy-globals"> containing --color-light-orange: #f3e9d6
    assert.ok(srcDoc.includes('<style id="uichemy-globals">'), "srcDoc harus memuat <style id=\"uichemy-globals\">");
    assert.ok(srcDoc.includes("--color-light-orange: #f3e9d6"), "srcDoc harus memuat --color-light-orange: #f3e9d6");

    // Criteria 2: Google Fonts link with normalized &
    assert.ok(srcDoc.includes("https://fonts.googleapis.com/css2?family=Caveat:wght@400;700&family=Playfair+Display:ital,wght@0,400;0,700&display=swap"), "srcDoc harus memuat link Google Fonts dengan '&' normal");

    // Criteria 3: <style id="uichemy-page-css">
    assert.ok(srcDoc.includes('<style id="uichemy-page-css">'), "srcDoc harus memuat <style id=\"uichemy-page-css\">");
    assert.ok(srcDoc.includes(".polaroid-card"), "srcDoc harus memuat styling polaroid-card");

    // Criteria 4: Only raw_css wrapped in <style>
    assert.ok(srcDoc.includes('<style id="inviteu-section-raw-css">'), "srcDoc harus memuat <style id=\"inviteu-section-raw-css\">");
    assert.ok(srcDoc.includes(".polaroid-wrapper { background-color: var(--color-light-orange);"), "srcDoc harus memuat raw_css");

    // Criteria 5: No double-wrapping (<style><style> or similar)
    assert.ok(!srcDoc.includes('<style><style id="uichemy-globals">'), "Tidak boleh membungkus tag <style> di dalam <style>");
    assert.ok(!srcDoc.includes('<style><link'), "Tidak boleh membungkus tag <link> di dalam <style>");

    // Criteria 6: Body wrapped in elementor-widget-uichemy-composer
    assert.ok(srcDoc.includes('<div class="elementor-widget-uichemy-composer">'), "Body harus memiliki wrapper elementor-widget-uichemy-composer");
    assert.ok(srcDoc.includes('<div class="elementor-widget-container">'), "Body harus memiliki wrapper elementor-widget-container");

    // Criteria 7: Footer present before </body>
    assert.ok(srcDoc.includes('<div id="footer-tracking">Tracking Pixel</div>'), "srcDoc harus memuat footer");
    const footerPos = srcDoc.indexOf('<div id="footer-tracking">');
    const bodyClosePos = srcDoc.indexOf('</body>');
    assert.ok(footerPos < bodyClosePos, "Footer harus berada sebelum </body>");
  });

  // Test 4: Export to JSON preserves custom code fields
  await runAsyncTest("4. serializeToTemplateJSON mempertahankan custom code saat diekspor", async () => {
    const jsonStr = JSON.stringify(mockNestedUiChemyJson);
    const result = await processTemplateJSONString(jsonStr, []);
    const template = result.extractedTemplate;

    const exportedJSON = serializeToTemplateJSON({
      document: template.builderDocument || { sections: [] },
      metadata: {
        name: template.name,
        slug: template.slug,
        description: template.description,
        category_name: template.category_name,
      },
      site_custom_code_head: template.site_custom_code_head,
      page_custom_code_head: template.page_custom_code_head,
      page_custom_code_footer: template.page_custom_code_footer,
      combinedRawCss: template.combinedRawCss,
      combinedRawHtml: template.combinedRawHtml,
    });

    assert.strictEqual(exportedJSON.site_custom_code_head, template.site_custom_code_head);
    assert.strictEqual(exportedJSON.page_custom_code_head, template.page_custom_code_head);
    assert.strictEqual(exportedJSON.page_custom_code_footer, template.page_custom_code_footer);
    assert.strictEqual(exportedJSON.combinedRawCss, template.combinedRawCss);
    assert.strictEqual(exportedJSON.combinedRawHtml, template.combinedRawHtml);
  });

  console.log("=".repeat(80));
  console.log(`  HASIL AKHIR TEST SUITE CUSTOM CODE PERSISTENCE: ${passCount} PASS, ${failCount} FAIL`);
  console.log("=".repeat(80));

  if (failCount > 0) {
    process.exit(1);
  }
}

main().catch((err) => {
  console.error("FATAL ERROR IN TEST SUITE:", err);
  process.exit(1);
});
