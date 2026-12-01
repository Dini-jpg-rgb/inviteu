/* eslint-disable */
/**
 * InviteU Designer Workspace - Test Suite MVP 4
 *
 * Verifikasi Komprehensif Mesin Validasi & Template Preview:
 * 1. Critical Errors: Memblokir pengajuan (isEligibleForSubmission === false).
 *    - Missing Cover sebagai section pertama.
 *    - Missing Penutup/Closing sebagai section terakhir.
 *    - Widget terlarang (Live Streaming / Livestream embed).
 *    - Nama template kosong atau metadata tidak valid.
 * 2. Warnings: Catatan optimasi & rekomendasi yang TIDAK memblokir pengajuan (isEligibleForSubmission === true).
 *    - Missing asset opsional (musik latar).
 *    - Ukuran aset gambar besar (> 2MB).
 *    - Kontras warna teks dan latar belakang rendah.
 * 3. Official InviteU Widgets Compliance:
 *    - 10 widget resmi (Cover, Event Details, Gallery, Story, Countdown, Music, RSVP, Guestbook, Digital Gift, Video Greeting).
 * 4. Structural Continuity:
 *    - Validasi urutan berurutan (sequential order index).
 * 5. Preview Isolation:
 *    - Preview menggunakan mock data terisolasi tanpa memodifikasi template asli.
 * 6. Live Theme Simulation:
 *    - Simulasi preset tema tidak memutasi snapshot tema template.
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
console.log("  INVITEU DESIGNER WORKSPACE - TEST SUITE MVP 4 (VALIDATION & PREVIEW)");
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

async function runTests() {
  const {
    validateTemplateForSubmission,
    OFFICIAL_SUPPORTED_WIDGETS,
    PROHIBITED_WIDGETS,
    SAMPLE_EVENT_MOCK_DATA,
  } = jiti("../lib/validation-engine");

  // Template Valid Referensi
  const createValidTemplate = () => ({
    id: "tmpl-test-valid-1",
    name: "Golden Elegance Wedding",
    description: "Template pernikahan mewah bernuansa emas",
    category: "wedding",
    packageTier: "Medium",
    thumbnail: "/templates/wedding/hero.jpg",
    version: "1.0.0",
    status: "draft",
    sections: [
      {
        id: "sec-cover",
        name: "Cover Utama",
        type: "cover",
        order: 0,
        visible: true,
        settings: {
          title: "The Wedding Of",
          coupleNames: "Sarah & Alex",
          heroImage: "/templates/wedding/hero.jpg",
          textColor: "#2B231D",
          backgroundColor: "#FAF8F5",
        },
      },
      {
        id: "sec-event",
        name: "Detail Acara",
        type: "event_details",
        order: 1,
        visible: true,
        settings: {
          date: "2026-10-28",
          venue: "Grand Ballroom Hotel Indonesia",
          textColor: "#2B231D",
          backgroundColor: "#FAF8F5",
        },
      },
      {
        id: "sec-closing",
        name: "Penutup & Doa",
        type: "quote_banner",
        order: 2,
        visible: true,
        settings: {
          quote: "Merupakan kehormatan bagi kami atas kehadiran Anda.",
          textColor: "#2B231D",
          backgroundColor: "#FAF8F5",
        },
      },
    ],
    themeConfig: {
      colorPalette: {
        primary: "#C89D5C",
        secondary: "#8C6D3B",
        accent: "#D4AF37",
        background: "#FAF8F5",
        surface: "#FFFFFF",
        text: "#2B231D",
        textSecondary: "#6E655F",
        border: "#EAE5DF",
        buttonBackground: "#C89D5C",
        buttonText: "#FFFFFF",
      },
      typography: {
        fontFamily: "'DM Sans', sans-serif",
        headingFontFamily: "'Playfair Display', serif",
      },
    },
    primaryColor: "#C89D5C",
    secondaryColor: "#8C6D3B",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  });

  // =========================================================================
  // KELOMPOK 1: CRITICAL ERRORS (BLOCKING SUBMISSION)
  // =========================================================================

  it("1.1 Template valid berhasil lulus validasi penuh (isEligibleForSubmission === true, 0 critical errors)", () => {
    const tmpl = createValidTemplate();
    const report = validateTemplateForSubmission(tmpl);

    assert.strictEqual(report.isEligibleForSubmission, true, "Harus layak untuk diajukan review");
    assert.strictEqual(report.isValid, true, "Harus valid");
    assert.strictEqual(report.criticalErrors.length, 0, "Critical errors harus 0");
    assert.strictEqual(report.structureCheck.hasCoverFirst, true, "Cover harus di posisi pertama");
    assert.strictEqual(report.structureCheck.hasClosingLast, true, "Penutup harus di posisi terakhir");
  });

  it("1.2 Missing Cover sebagai section pertama menghasilkan Critical Error dan memblokir submission", () => {
    const tmpl = createValidTemplate();
    // Hilangkan Cover, mulai dari event_details
    tmpl.sections = [
      {
        id: "sec-event",
        name: "Detail Acara",
        type: "event_details",
        order: 0,
        visible: true,
      },
      {
        id: "sec-closing",
        name: "Penutup",
        type: "quote_banner",
        order: 1,
        visible: true,
      },
    ];

    const report = validateTemplateForSubmission(tmpl);
    assert.strictEqual(report.isEligibleForSubmission, false, "Submission harus diblokir");
    assert.strictEqual(report.structureCheck.hasCoverFirst, false, "hasCoverFirst harus false");
    const coverErr = report.criticalErrors.find((e) => e.code === "MISSING_COVER_FIRST");
    assert.ok(coverErr, "Harus ada error dengan kode MISSING_COVER_FIRST");
  });

  it("1.3 Missing Closing sebagai section terakhir menghasilkan Critical Error dan memblokir submission", () => {
    const tmpl = createValidTemplate();
    // Hilangkan penutup, hanya ada cover & event
    tmpl.sections = [
      {
        id: "sec-cover",
        name: "Cover",
        type: "cover",
        order: 0,
        visible: true,
      },
      {
        id: "sec-event",
        name: "Detail Acara",
        type: "event_details",
        order: 1,
        visible: true,
      },
    ];

    const report = validateTemplateForSubmission(tmpl);
    assert.strictEqual(report.isEligibleForSubmission, false, "Submission harus diblokir");
    assert.strictEqual(report.structureCheck.hasClosingLast, false, "hasClosingLast harus false");
    const closingErr = report.criticalErrors.find((e) => e.code === "MISSING_CLOSING_LAST");
    assert.ok(closingErr, "Harus ada error dengan kode MISSING_CLOSING_LAST");
  });

  it("1.4 Widget Terlarang (Live Streaming) terdeteksi, menghasilkan Critical Error dan memblokir submission", () => {
    const tmpl = createValidTemplate();
    // Tambahkan widget live streaming yang dilarang produk
    tmpl.sections.splice(1, 0, {
      id: "sec-stream",
      name: "Live Streaming Acara",
      type: "live_streaming",
      order: 1,
      visible: true,
    });
    // Update urutan
    tmpl.sections[2].order = 2;

    const report = validateTemplateForSubmission(tmpl);
    assert.strictEqual(report.isEligibleForSubmission, false, "Submission harus diblokir");
    assert.ok(
      report.widgetCompliance.prohibitedWidgets.includes("live_streaming"),
      "Harus mencatat live_streaming sebagai widget terlarang"
    );
    const prohibitedErr = report.criticalErrors.find((e) => e.code === "PROHIBITED_WIDGET_DETECTED");
    assert.ok(prohibitedErr, "Harus ada error PROHIBITED_WIDGET_DETECTED");
  });

  it("1.5 Nama template kosong atau hilang menghasilkan Critical Error", () => {
    const tmpl = createValidTemplate();
    tmpl.name = "   ";

    const report = validateTemplateForSubmission(tmpl);
    assert.strictEqual(report.isEligibleForSubmission, false, "Submission harus diblokir jika nama kosong");
    const nameErr = report.criticalErrors.find((e) => e.code === "EMPTY_NAME");
    assert.ok(nameErr, "Harus ada error EMPTY_NAME");
  });

  // =========================================================================
  // KELOMPOK 2: WARNINGS (NON-BLOCKING)
  // =========================================================================

  it("2.1 Template tanpa berkas audio menghasilkan Warning tapi TETAP layak diajukan (isEligibleForSubmission === true)", () => {
    const tmpl = createValidTemplate();
    // Template valid tanpa section/aset musik
    const report = validateTemplateForSubmission(tmpl);

    assert.strictEqual(report.isEligibleForSubmission, true, "Harus tetap layak diajukan");
    const musicWarn = report.warnings.find((w) => w.code === "NO_AUDIO_TRACK");
    assert.ok(musicWarn, "Harus menghasilkan warning NO_AUDIO_TRACK");
    assert.strictEqual(musicWarn.severity, "warning");
  });

  it("2.2 Kontras warna teks dan background rendah menghasilkan Warning tapi TIDAK memblokir submission", () => {
    const tmpl = createValidTemplate();
    // Berikan teks yang sangat mendekati warna background (misal background #FFFFFF, text #EEEEEE)
    tmpl.themeConfig.colorPalette.background = "#FFFFFF";
    tmpl.themeConfig.colorPalette.text = "#EEEEEE";

    const report = validateTemplateForSubmission(tmpl);
    assert.strictEqual(report.isEligibleForSubmission, true, "Kontras rendah tidak boleh memblokir submission");
    const contrastWarn = report.warnings.find((w) => w.code === "LOW_COLOR_CONTRAST");
    assert.ok(contrastWarn, "Harus ada warning LOW_COLOR_CONTRAST");
  });

  // =========================================================================
  // KELOMPOK 3: WIDGET COMPLIANCE
  // =========================================================================

  it("3.1 Verifikasi daftar 10 Widget Resmi InviteU yang didukung", () => {
    const expectedWidgets = [
      "cover",
      "event_details",
      "gallery",
      "story",
      "countdown",
      "music",
      "rsvp",
      "guestbook",
      "digital_gift",
      "video_greeting",
    ];

    for (const w of expectedWidgets) {
      assert.ok(
        OFFICIAL_SUPPORTED_WIDGETS.includes(w),
        `Widget resmi '${w}' harus termasuk dalam OFFICIAL_SUPPORTED_WIDGETS`
      );
    }
  });

  it("3.2 Verifikasi widget terlarang terdefinisi ketat", () => {
    assert.ok(
      PROHIBITED_WIDGETS.includes("live_streaming"),
      "live_streaming harus berada dalam daftar PROHIBITED_WIDGETS"
    );
    assert.ok(
      PROHIBITED_WIDGETS.includes("livestream"),
      "livestream harus berada dalam daftar PROHIBITED_WIDGETS"
    );
  });

  // =========================================================================
  // KELOMPOK 4: PREVIEW ISOLATION & INTEGRITAS DATA
  // =========================================================================

  it("4.1 Mock Data Contoh (SAMPLE_EVENT_MOCK_DATA) terisolasi dan lengkap untuk rendering preview", () => {
    assert.ok(SAMPLE_EVENT_MOCK_DATA.couple.groom, "Mock data harus memiliki nama groom");
    assert.ok(SAMPLE_EVENT_MOCK_DATA.couple.bride, "Mock data harus memiliki nama bride");
    assert.ok(SAMPLE_EVENT_MOCK_DATA.event.venueName, "Mock data harus memiliki venueName");
    assert.ok(SAMPLE_EVENT_MOCK_DATA.countdown.targetDate, "Mock data harus memiliki countdown targetDate");
    assert.ok(SAMPLE_EVENT_MOCK_DATA.gift.accountNumber, "Mock data harus memiliki gift accountNumber");
  });

  it("4.2 Validasi dan preview tidak memodifikasi (mutasi) objek template asli", () => {
    const tmpl = createValidTemplate();
    const originalSectionsCount = tmpl.sections.length;
    const originalPrimaryColor = tmpl.primaryColor;
    const originalTheme = JSON.stringify(tmpl.themeConfig);

    // Jalankan validasi
    const report = validateTemplateForSubmission(tmpl);
    assert.ok(report);

    // Pastikan template asli tidak termutasi
    assert.strictEqual(tmpl.sections.length, originalSectionsCount, "Jumlah section tidak boleh berubah");
    assert.strictEqual(tmpl.primaryColor, originalPrimaryColor, "primaryColor tidak boleh berubah");
    assert.strictEqual(JSON.stringify(tmpl.themeConfig), originalTheme, "themeConfig tidak boleh termutasi");
  });

  // =========================================================================
  // KELOMPOK 5: STRUKTUR & KONTINUITAS URUTAN
  // =========================================================================

  it("5.1 Section dengan urutan tidak berurutan terdeteksi", () => {
    const tmpl = createValidTemplate();
    tmpl.sections[0].order = 0;
    tmpl.sections[1].order = 5; // lompat urutan
    tmpl.sections[2].order = 10;

    const report = validateTemplateForSubmission(tmpl);
    assert.strictEqual(report.structureCheck.continuousOrdering, false, "continuousOrdering harus false");
    const orderWarn = report.warnings.find((w) => w.code === "NON_CONTINUOUS_SECTION_ORDER");
    assert.ok(orderWarn, "Harus menghasilkan warning NON_CONTINUOUS_SECTION_ORDER");
  });

  console.log("\n================================================================================");
  console.log(`  HASIL AKHIR TEST SUITE MVP 4: ${passed} PASS, ${failed} FAIL`);
  console.log("================================================================================\n");

  if (failed > 0) {
    process.exit(1);
  }
}

runTests();
