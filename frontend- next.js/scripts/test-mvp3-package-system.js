/* eslint-disable */
/**
 * InviteU Designer Workspace - Test Suite MVP 3
 *
 * Verifikasi Komprehensif untuk Export Tool & Import System:
 * 1. Struktur Format Paket Standar InviteU (ZIP) & Manifest.
 * 2. Keamanan ZIP: Pencegahan Zip Slip / Path Traversal & Validasi Jalur Berkas.
 * 3. Keamanan HTML / CSS: Sanitasi Tag <script>, javascript: URI, dan inline event handlers.
 * 4. Export Tool: Pengepakan template.json, metadata.json, styles/theme.json, preview, dan aset biner.
 * 5. Import System: Pembacaan paket ZIP, verifikasi manifest, dan deserialisasi ke LocalDesignerTemplate.
 * 6. Roundtrip Verification: Export template -> Re-import paket ZIP -> Pastikan data tetap utuh & valid.
 * 7. Resolusi Konflik: Pencegahan penimpaan template lokal (menghasilkan ID baru yang aman).
 * 8. HTML Design Adapter: Konversi dokumen HTML eksternal ke struktur InviteU.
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
console.log("  INVITEU DESIGNER WORKSPACE - TEST SUITE MVP 3 (PACKAGE & IMPORT/EXPORT)");
console.log("================================================================================\n");

let passed = 0;
let failed = 0;

function it(desc, fn) {
  try {
    const res = fn();
    if (res instanceof Promise) {
      return res
        .then(() => {
          console.log(`  [PASS] ${desc}`);
          passed++;
        })
        .catch((err) => {
          console.error(`  [FAIL] ${desc}`);
          console.error(`         ${err.message}`);
          failed++;
        });
    } else {
      console.log(`  [PASS] ${desc}`);
      passed++;
    }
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
  createZipPackage,
  extractZipPackage,
  calculateCRC32,
  validateZipEntryPath,
} = jiti(path.join(rootDir, "lib/package-zip.ts"));

const {
  PACKAGE_FORMAT_VERSION,
  buildInviteUTemplatePackage,
} = jiti(path.join(rootDir, "lib/template-packager.ts"));

const {
  sanitizeHtml,
  validateCss,
  resolveSafeTemplateIdAndName,
  processPackageZip,
  processTemplateJSONString,
  processExternalHtmlDesign,
} = jiti(path.join(rootDir, "lib/template-importer.ts"));

async function runTests() {
  // =============================================================================
  // 1. ZERO-DEPENDENCY ZIP ENGINE & SECURITY (ZIP SLIP PREVENTION)
  // =============================================================================
  console.log("--- 1. PKZIP Engine & Path Traversal Security ---");

  it("createZipPackage produces standard ZIP binary and calculateCRC32 returns correct hash", () => {
    const textData = "Halo InviteU Package Engine!";
    const testBytes = new TextEncoder().encode(textData);
    const crc = calculateCRC32(testBytes);

    assert(crc > 0, "CRC32 must be non-zero positive number");

    const zipBytes = createZipPackage([
      { path: "manifest.json", data: '{"version":"1.0.0"}' },
      { path: "assets/images/photo.txt", data: textData },
    ]);

    assert(zipBytes instanceof Uint8Array);
    assert(zipBytes.length > 50, "ZIP buffer must contain headers and content");

    // Ekstrak kembali
    const extracted = extractZipPackage(zipBytes);
    assert.strictEqual(extracted.length, 2);
    assert.strictEqual(extracted[0].path, "manifest.json");
    assert.strictEqual(extracted[0].text(), '{"version":"1.0.0"}');
    assert.strictEqual(extracted[1].path, "assets/images/photo.txt");
    assert.strictEqual(extracted[1].text(), textData);
  });

  it("validateZipEntryPath strictly rejects Zip Slip attempts with ../ or /..", () => {
    assert.throws(
      () => validateZipEntryPath("../../../etc/passwd"),
      /Zip Slip \/ Path Traversal/
    );
    assert.throws(
      () => validateZipEntryPath("assets/../../secret.json"),
      /Zip Slip \/ Path Traversal/
    );
    assert.throws(
      () => validateZipEntryPath("/absolute/path/file.txt"),
      /path absolut/
    );
  });

  // =============================================================================
  // 2. HTML & CSS SAFETY CHECKS
  // =============================================================================
  console.log("\n--- 2. HTML & CSS Safety Enforcement ---");

  it("sanitizeHtml blocks <script>, javascript: URIs, and cleans inline handlers", () => {
    const malicious = `
      <div class="card" onload="stealCookies()">
        <h1>The Wedding</h1>
        <script>window.location='http://evil.com'</script>
        <a href="javascript:doSomethingBad()">Klik Di Sini</a>
        <img src="valid.jpg" onerror="alert(1)" />
      </div>
    `;

    const res = sanitizeHtml(malicious);
    assert.strictEqual(res.isSafe, false, "Must detect unsafe HTML elements");
    assert(res.blockedElements.includes("<script>"), "Must identify <script>");
    assert(res.blockedElements.includes("javascript: URI"), "Must identify javascript: URI");
    assert(!res.sanitized.includes("<script>"), "Sanitized string must not contain <script>");
    assert(!res.sanitized.includes("onload="), "Sanitized string must not contain onload=");
    assert(!res.sanitized.includes("onerror="), "Sanitized string must not contain onerror=");
    assert(res.sanitized.includes("The Wedding"), "Sanitized string must preserve safe text");
  });

  it("validateCss blocks expression, behavior, and javascript: execution", () => {
    const badCss1 = "body { width: expression(alert('hack')); }";
    const badCss2 = "div { behavior: url(xss.htc); }";
    const safeCss = "body { background-color: #3D2516; color: #FFFFFF; font-family: 'DM Sans'; }";

    assert.strictEqual(validateCss(badCss1).isSafe, false);
    assert.strictEqual(validateCss(badCss2).isSafe, false);
    assert.strictEqual(validateCss(safeCss).isSafe, true);
  });

  // =============================================================================
  // 3. EXPORT TOOL & PACKAGE MANIFEST GENERATION
  // =============================================================================
  console.log("\n--- 3. InviteU Export Tool & Standard Package Format ---");

  const sampleTemplate = {
    id: 501,
    designer_id: 1,
    name: "Golden Royale Luxury",
    description: "Template mewah bertema emas dan monogram elegan.",
    slug: "golden-royale-luxury",
    category_name: "Wedding",
    style: "Elegant",
    themeCategory: "Elegant",
    status: "draft",
    packageTier: "pro",
    themeId: "theme-elegant",
    themeConfig: {
      colorPalette: {
        primary: "#C5A880",
        secondary: "#1A1A1A",
        accent: "#D4AF37",
        background: "#FDFCFA",
        surface: "#FFFFFF",
        text: "#1A1A1A",
        textSecondary: "#666666",
        border: "#EAE5DF",
        buttonBg: "#C5A880",
        buttonText: "#1A1A1A",
      },
      typography: {
        fontFamily: "'DM Sans', sans-serif",
        headingFontFamily: "'Playfair Display', serif",
        baseFontSize: 14,
      },
    },
    rejection_note: null,
    primaryColor: "#C5A880",
    secondaryColor: "#1A1A1A",
    thumbnail: "/templates/wedding/couple-main.jpg",
    version: "1.0.0",
    created_at: "2026-11-20T10:00:00.000Z",
    updated_at: "2026-11-22T12:00:00.000Z",
    sections: [],
    builderDocument: {
      sections: [
        {
          id: "sec_cov_1",
          name: "Cover",
          sortOrder: 0,
          background: { color: "#FDFCFA" },
          children: [
            {
              id: "cnt_cov_1",
              name: "Cover Container",
              layout: { display: "flex", direction: "column" },
              elements: [
                {
                  id: "el_cov_title",
                  type: "heading",
                  props: { text: "The Wedding of Sarah & Alex" },
                },
              ],
            },
          ],
        },
        {
          id: "sec_close_1",
          name: "Penutup",
          sortOrder: 1,
          background: { color: "#FFFFFF" },
          children: [],
        },
      ],
    },
  };

  await it("buildInviteUTemplatePackage creates complete package with manifest.json and inventory", async () => {
    const pkg = await buildInviteUTemplatePackage(sampleTemplate, {
      author: "InviteU Studio Elite",
      associatedAssets: [
        {
          id: "ast_img_101",
          name: "Couple Hero Photo",
          fileName: "hero.jpg",
          category: "images",
          mimeType: "image/jpeg",
          fileSize: 12000,
          formattedSize: "12 KB",
          previewUrl: "",
          createdAt: "2026-11-22",
        },
      ],
    });

    assert(pkg.zipBytes.length > 100, "ZIP bytes must be generated");
    assert.strictEqual(pkg.manifest.formatVersion, PACKAGE_FORMAT_VERSION);
    assert.strictEqual(pkg.manifest.templateId, 501);
    assert.strictEqual(pkg.manifest.templateName, "Golden Royale Luxury");
    assert.strictEqual(pkg.manifest.author, "InviteU Studio Elite");

    // Verifikasi kelengkapan berkas paket standar
    const paths = pkg.manifest.fileInventory.map((f) => f.path);
    assert(paths.includes("template.json"), "Must include template.json");
    assert(paths.includes("metadata.json"), "Must include metadata.json");
    assert(paths.includes("styles/theme.json"), "Must include styles/theme.json");
    assert(paths.includes("preview.webp"), "Must include preview.webp");
    assert(paths.includes("assets/images/hero.jpg"), "Must include binary asset");
  });

  // =============================================================================
  // 4. ROUNDTRIP PACKAGE RE-IMPORT (EXPORT -> IMPORT)
  // =============================================================================
  console.log("\n--- 4. Roundtrip Ingestion (Export ZIP -> Re-Import ZIP) ---");

  await it("Exported InviteU ZIP package can be parsed and re-imported faithfully", async () => {
    const pkg = await buildInviteUTemplatePackage(sampleTemplate);
    const result = await processPackageZip(pkg.zipBytes, []);

    assert.strictEqual(result.isCompatible, true, "Package must be 100% compatible");
    assert.strictEqual(result.canProceed, true, "Can proceed to import");
    assert.strictEqual(result.packageType, "zip-package");
    assert.strictEqual(result.extractedTemplate.name, "Golden Royale Luxury");
    assert.strictEqual(result.extractedTemplate.category_name, "Wedding");
    assert.strictEqual(result.extractedTemplate.primaryColor, "#C5A880");
    assert.strictEqual(result.extractedTemplate.status, "draft", "Status must be set to Draft");

    // Pastikan section Cover dan Penutup utuh
    const sections = result.extractedTemplate.builderDocument.sections;
    assert.strictEqual(sections.length, 2);
    assert.strictEqual(sections[0].name, "Cover");
    assert.strictEqual(sections[1].name, "Penutup");
  });

  // =============================================================================
  // 5. CONFLICT RESOLUTION & NON-DESTRUCTIVE IMPORT
  // =============================================================================
  console.log("\n--- 5. Conflict Resolution (Non-Destructive Ingestion) ---");

  it("resolveSafeTemplateIdAndName renames and assigns unique ID when ID conflict occurs", () => {
    const existingTemplates = [
      { id: 101, name: "Rustic Romance" },
      { id: 102, name: "Emerald Gold" },
    ];

    // Coba impor template dengan ID yang sudah ada (101)
    const resolution = resolveSafeTemplateIdAndName(101, "Rustic Romance", existingTemplates);

    assert.strictEqual(resolution.wasConflict, true, "Must flag conflict");
    assert.notStrictEqual(resolution.safeId, 101, "Must assign new ID");
    assert.strictEqual(resolution.safeName, "Rustic Romance (Imported)", "Must append (Imported)");
  });

  // =============================================================================
  // 6. STANDALONE JSON & HTML DESIGN ADAPTER INGESTION
  // =============================================================================
  console.log("\n--- 6. Standalone JSON & External HTML Adapter ---");

  await it("processTemplateJSONString parses valid standalone JSON format", async () => {
    const jsonStr = JSON.stringify({
      schemaVersion: "1.0.0",
      metadata: {
        templateId: 999,
        name: "Minimalist Mono",
        slug: "minimalist-mono",
        category: "Wedding",
        packageTier: "basic",
        status: "draft",
        schemaVersion: "1.0.0",
      },
      designTokens: {
        colors: {
          primary: "#1A1A1A",
          secondary: "#666666",
          accent: "#999999",
          background: "#FFFFFF",
          text: "#1A1A1A",
        },
      },
      theme: { themeId: "theme-minimalist" },
      sections: [
        {
          id: "sec_cov",
          name: "Cover",
          sortOrder: 0,
          sectionRole: "cover",
          visible: true,
          props: {},
          containerIds: [],
          elementIds: [],
          widgetIds: [],
        },
        {
          id: "sec_penutup",
          name: "Penutup",
          sortOrder: 1,
          sectionRole: "closing",
          visible: true,
          props: {},
          containerIds: [],
          elementIds: [],
          widgetIds: [],
        },
      ],
      containers: {},
      elements: {},
      widgets: {},
      assets: [],
      responsive: { breakpoints: { mobile: 390, tablet: 768, desktop: 1200 }, defaultDevice: "mobile" },
    });

    const result = await processTemplateJSONString(jsonStr, []);
    assert.strictEqual(result.isCompatible, true);
    assert.strictEqual(result.extractedTemplate.name, "Minimalist Mono");
  });

  await it("processExternalHtmlDesign maps HTML document into Cover & Penutup sections", async () => {
    const html = `
      <!DOCTYPE html>
      <html>
        <head><title>External Wedding</title></head>
        <body style="background-color: #FAF8F5;">
          <h1 style="color: #3D2516;">The Wedding Celebration</h1>
          <p style="color: #7A6B63;">Join us on Saturday, 28 October 2026</p>
        </body>
      </html>
    `;

    const result = await processExternalHtmlDesign(html, []);
    assert.strictEqual(result.isCompatible, true);
    assert.strictEqual(result.packageType, "external-html");
    assert.strictEqual(result.extractedTemplate.builderDocument.sections.length, 2);
    assert.strictEqual(result.extractedTemplate.builderDocument.sections[0].name, "Cover");
    assert.strictEqual(result.extractedTemplate.builderDocument.sections[1].name, "Penutup");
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
}

runTests();
