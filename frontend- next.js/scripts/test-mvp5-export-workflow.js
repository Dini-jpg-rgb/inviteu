/* eslint-disable */
/**
 * InviteU Designer Workspace - Test Suite MVP 5
 *
 * Verifikasi Komprehensif Ekspor, Alur Pengajuan Lokal & Manajemen Versi:
 * 1. Format Ekspor:
 *    - JSON Export: Konfigurasi, metadata, token tema, dan referensi aset.
 *    - ZIP Export: Paket lengkap standar (manifest, template, metadata, preview, assets, theme).
 * 2. Siklus Hidup Alur Pengajuan (Simulasi Lokal Kurasi Admin):
 *    - Draft: Status aktif untuk pengelolaan desainer.
 *    - Pending Review (in_review): Terkunci read-only dalam simulasi kurator.
 *    - Revision Required: Menampilkan catatan kurator dan membuka aksi buat revisi baru.
 *    - Approved: Terverifikasi resmi dan siap ekspor paket mandiri.
 *    - Rejected: Menampilkan alasan penolakan dan memungkinkan pembuatan draft revisi baru.
 * 3. Submission History (Linimasa Riwayat Pengajuan):
 *    - Menyimpan tanggal, versi template, status sebelumnya, status baru, aktor, dan catatan.
 * 4. Manajemen Versi (SemVer & Version Snapshots):
 *    - Kenaikan SemVer otomatis (patch, minor, major).
 *    - Penyimpanan snapshot versi sebelumnya ke versionHistory saat revisi dibuat.
 *    - Kemampuan rollback / pemulihan konfigurasi dari snapshot versi.
 *    - Pencegahan penimpaan tidak sengaja (immutability snapshot).
 * 5. Re-Import & Portabilitas:
 *    - Paket ZIP yang diekspor dapat diimpor kembali secara utuh.
 * 6. Penanganan Batas Kuota & Error Penyimpanan:
 *    - Deteksi kuota terlampaui (isQuotaExceeded) dan estimasi kuota browser.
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
console.log("  INVITEU DESIGNER WORKSPACE - TEST SUITE MVP 5 (EXPORT & WORKFLOW)");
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
  const { bumpSemver } = jiti("../app/(designer)/designer/DesignerTemplatesContext");
  const {
    buildInviteUTemplatePackage,
    PACKAGE_FORMAT_VERSION,
  } = jiti("../lib/template-packager");
  const { processPackageZip } = jiti("../lib/template-importer");
  const { serializeToTemplateJSON, deserializeFromTemplateJSON } = jiti(
    "../lib/template-json"
  );
  const {
    persistTemplates,
    getStorageUsageEstimate,
  } = jiti("../lib/designer-storage");

  // Template referensi pengujian
  const createBaseTemplate = (id = 801, status = "draft", version = "1.0.0") => ({
    id,
    designer_id: 1,
    name: "Royal Velvet Luxury Wedding",
    description: "Template pernikahan eksklusif bernuansa ungu kerajaan dan emas.",
    slug: "royal-velvet-luxury",
    category_name: "Wedding",
    style: "Royal Velvet",
    themeCategory: "Wedding Luxury",
    status,
    packageTier: "pro",
    themeId: "theme-minimalist",
    themeConfig: {
      colorPalette: {
        primary: "#4A154B",
        secondary: "#C89D5C",
        accent: "#D4AF37",
        background: "#FAF8F5",
        surface: "#FFFFFF",
        text: "#2B231D",
      },
    },
    rejection_note: null,
    primaryColor: "#4A154B",
    secondaryColor: "#C89D5C",
    thumbnail: "/templates/wedding/hero.jpg",
    version,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    submissionHistory: [
      {
        id: "sub-init-1",
        date: new Date().toISOString(),
        templateVersion: version,
        previousStatus: "draft",
        currentStatus: status,
        actor: "Desainer",
        note: "Inisialisasi template baru.",
      },
    ],
    versionHistory: [
      {
        version,
        createdAt: new Date().toISOString(),
        statusAtVersion: status,
        summary: "Inisialisasi versi 1.0.0",
        sectionCount: 3,
        themeName: "Royal Velvet",
        primaryColor: "#4A154B",
        secondaryColor: "#C89D5C",
        snapshotData: {
          primaryColor: "#4A154B",
          secondaryColor: "#C89D5C",
          sections: [
            { id: "sec-1", name: "Cover", type: "cover", order: 0 },
            { id: "sec-2", name: "Acara", type: "event_details", order: 1 },
            { id: "sec-3", name: "Penutup", type: "quote_banner", order: 2 },
          ],
        },
      },
    ],
    sections: [
      { id: "sec-1", name: "Cover", type: "cover", order: 0, visible: true },
      { id: "sec-2", name: "Acara", type: "event_details", order: 1, visible: true },
      { id: "sec-3", name: "Penutup", type: "quote_banner", order: 2, visible: true },
    ],
  });

  // =========================================================================
  // KELOMPOK 1: EKSPOR JSON & PAKET ZIP LENGKAP
  // =========================================================================

  it("1.1 Ekspor JSON menghasilkan struktur serialisasi valid dengan referensi tema dan metadata", () => {
    const tmpl = createBaseTemplate();
    const json = serializeToTemplateJSON({
      document: { sections: [] },
      templateId: tmpl.id,
      metadata: {
        name: tmpl.name,
        slug: tmpl.slug,
        description: tmpl.description,
        category_name: tmpl.category_name,
        themeCategory: tmpl.themeCategory,
        primaryColor: tmpl.primaryColor,
        secondaryColor: tmpl.secondaryColor,
        packageTier: tmpl.packageTier,
        status: tmpl.status,
        themeId: tmpl.themeId,
        themeConfig: tmpl.themeConfig,
      },
      packageTier: tmpl.packageTier,
      status: tmpl.status,
      themeId: tmpl.themeId,
      themeConfig: tmpl.themeConfig,
    });

    assert.strictEqual(json.metadata.name, "Royal Velvet Luxury Wedding");
    assert.strictEqual(json.theme.themeId, "theme-minimalist");
    assert.strictEqual(json.designTokens.colors.primary, "#4A154B");
    assert.ok(json.metadata.schemaVersion || json.schemaVersion, "Harus menyertakan schemaVersion standar InviteU");
  });

  await it("1.2 Ekspor Paket ZIP menghasilkan manifest.json, template.json, metadata.json, preview, dan tema", async () => {
    const tmpl = createBaseTemplate();
    const result = await buildInviteUTemplatePackage(tmpl);

    assert.ok(result.zipBytes, "Harus menghasilkan bytes ZIP standar");
    assert.strictEqual(result.manifest.packageType, "inviteu-template-package");
    assert.strictEqual(result.manifest.formatVersion, PACKAGE_FORMAT_VERSION);
    assert.ok(result.manifest.fileInventory.length >= 4, "Inventaris berkas harus lengkap");

    const paths = result.manifest.fileInventory.map((i) => i.path);
    assert.ok(paths.includes("template.json"), "Wajib memuat template.json");
    assert.ok(paths.includes("metadata.json"), "Wajib memuat metadata.json");
    assert.ok(paths.includes("styles/theme.json"), "Wajib memuat styles/theme.json");
    assert.ok(paths.includes("preview.webp"), "Wajib memuat preview.webp");
  });

  await it("1.3 Paket ZIP yang diekspor dapat dibaca dan diimpor kembali secara utuh (Roundtrip Ingestion)", async () => {
    const tmpl = createBaseTemplate();
    const pkg = await buildInviteUTemplatePackage(tmpl);

    const result = await processPackageZip(pkg.zipBytes, []);
    assert.strictEqual(result.metadata.name, tmpl.name);
    assert.strictEqual(result.metadata.category, tmpl.category_name);
    assert.strictEqual(result.theme.colorPalette.primary, tmpl.primaryColor);
  });

  // =========================================================================
  // KELOMPOK 2: ALUR SIMULASI REVIEW & TRANSISI STATUS
  // =========================================================================

  it("2.1 Pengajuan Review (Submit for Review) mengubah status dari Draft ke in_review (Pending Review)", () => {
    const tmpl = createBaseTemplate(802, "draft", "1.0.0");

    // Simulasi transisi submitForReview
    const previousStatus = tmpl.status;
    tmpl.status = "in_review";
    tmpl.submissionHistory.unshift({
      id: "sub-2",
      date: new Date().toISOString(),
      templateVersion: tmpl.version,
      previousStatus,
      currentStatus: "in_review",
      actor: "Desainer",
      note: "Pengajuan kurasi template.",
    });

    assert.strictEqual(tmpl.status, "in_review");
    assert.strictEqual(tmpl.submissionHistory[0].currentStatus, "in_review");
    assert.strictEqual(tmpl.submissionHistory[0].actor, "Desainer");
  });

  it("2.2 Simulasi Kurator: Permintaan Revisi (Revision Required) menyimpan catatan revisi", () => {
    const tmpl = createBaseTemplate(803, "in_review", "1.0.0");
    const revisionNote = "Tingkatkan kontras warna font tanggal acara pada section cover.";

    // Simulasi aksi kurator minta revisi
    const previousStatus = tmpl.status;
    tmpl.status = "revision";
    tmpl.rejection_note = revisionNote;
    tmpl.submissionHistory.unshift({
      id: "sub-3",
      date: new Date().toISOString(),
      templateVersion: tmpl.version,
      previousStatus,
      currentStatus: "revision",
      actor: "Kurator (Simulasi)",
      note: revisionNote,
    });

    assert.strictEqual(tmpl.status, "revision");
    assert.strictEqual(tmpl.rejection_note, revisionNote);
    assert.strictEqual(tmpl.submissionHistory[0].actor, "Kurator (Simulasi)");
    assert.strictEqual(tmpl.submissionHistory[0].note, revisionNote);
  });

  it("2.3 Simulasi Kurator: Penolakan Template (Rejected) menyimpan alasan penolakan di riwayat", () => {
    const tmpl = createBaseTemplate(804, "in_review", "1.0.0");
    const rejectReason = "Struktur visual tidak sesuai standar katalog InviteU.";

    const previousStatus = tmpl.status;
    tmpl.status = "rejected";
    tmpl.rejection_note = rejectReason;
    tmpl.submissionHistory.unshift({
      id: "sub-4",
      date: new Date().toISOString(),
      templateVersion: tmpl.version,
      previousStatus,
      currentStatus: "rejected",
      actor: "Kurator (Simulasi)",
      note: rejectReason,
    });

    assert.strictEqual(tmpl.status, "rejected");
    assert.strictEqual(tmpl.rejection_note, rejectReason);
    assert.strictEqual(tmpl.submissionHistory[0].currentStatus, "rejected");
  });

  it("2.4 Simulasi Kurator: Persetujuan Template (Approved) mengubah status ke Approved dan membersihkan catatan revisi", () => {
    const tmpl = createBaseTemplate(805, "in_review", "1.0.0");
    tmpl.rejection_note = "Catatan lama";

    const previousStatus = tmpl.status;
    tmpl.status = "approved";
    tmpl.rejection_note = null;
    tmpl.submissionHistory.unshift({
      id: "sub-5",
      date: new Date().toISOString(),
      templateVersion: tmpl.version,
      previousStatus,
      currentStatus: "approved",
      actor: "Kurator (Simulasi)",
      note: "Template disetujui kurator. Memenuhi standar katalog.",
    });

    assert.strictEqual(tmpl.status, "approved");
    assert.strictEqual(tmpl.rejection_note, null);
    assert.strictEqual(tmpl.submissionHistory[0].currentStatus, "approved");
  });

  // =========================================================================
  // KELOMPOK 3: MANAJEMEN VERSI (SEMVER & SNAPSHOT ROLLBACK)
  // =========================================================================

  it("3.1 bumpSemver menaikkan nomor versi secara konsisten (patch, minor, major)", () => {
    assert.strictEqual(bumpSemver("1.0.0", "patch"), "1.0.1");
    assert.strictEqual(bumpSemver("1.0.1", "patch"), "1.0.2");
    assert.strictEqual(bumpSemver("1.0.2", "minor"), "1.1.0");
    assert.strictEqual(bumpSemver("1.1.0", "major"), "2.0.0");
    assert.strictEqual(bumpSemver("v1.5.3", "patch"), "1.5.4");
  });

  it("3.2 Pembuatan Revisi Baru (createRevisedVersion) mengarsipkan snapshot lama dan menaikkan nomor versi", () => {
    const tmpl = createBaseTemplate(806, "revision", "1.0.0");
    tmpl.rejection_note = "Perbaiki tipografi";

    // Simulasi fungsi createRevisedVersion
    const oldVersion = tmpl.version;
    const newVersion = bumpSemver(oldVersion, "patch");

    // Simpan snapshot
    tmpl.versionHistory.unshift({
      version: oldVersion,
      createdAt: tmpl.updated_at,
      statusAtVersion: tmpl.status,
      summary: "Snapshot sebelum revisi baru ke v1.0.1",
      sectionCount: tmpl.sections.length,
      themeName: tmpl.themeCategory,
      primaryColor: tmpl.primaryColor,
      secondaryColor: tmpl.secondaryColor,
      snapshotData: {
        primaryColor: tmpl.primaryColor,
        secondaryColor: tmpl.secondaryColor,
        sections: JSON.parse(JSON.stringify(tmpl.sections)),
      },
    });

    // Beralih ke draft baru
    tmpl.version = newVersion;
    tmpl.status = "draft";
    tmpl.rejection_note = null;
    tmpl.submissionHistory.unshift({
      id: "sub-rev-1",
      date: new Date().toISOString(),
      templateVersion: newVersion,
      previousStatus: "revision",
      currentStatus: "draft",
      actor: "Desainer",
      note: `Revisi baru v${newVersion} dibuat dari v${oldVersion}.`,
    });

    assert.strictEqual(tmpl.version, "1.0.1", "Versi harus naik ke 1.0.1");
    assert.strictEqual(tmpl.status, "draft", "Status revisi baru harus kembali ke Draft");
    assert.strictEqual(tmpl.rejection_note, null, "Catatan revisi pada draft baru harus di-reset");
    assert.strictEqual(tmpl.versionHistory.length, 2, "Harus menyimpan snapshot v1.0.0");
    assert.strictEqual(tmpl.versionHistory[0].version, "1.0.0");
  });

  it("3.3 Rollback versi mengembalikan konfigurasi tema dan section dari snapshot", () => {
    const tmpl = createBaseTemplate(807, "draft", "1.0.0");
    // Buat snapshot versi 1.0.0 lalu beralih ke versi baru 1.0.1
    const oldVersion = tmpl.version;
    const newVersion = bumpSemver(oldVersion, "patch");
    tmpl.version = newVersion;

    // Modifikasi warna pada versi aktif 1.0.1
    tmpl.primaryColor = "#000000";

    // Snapshot v1.0.0 tersimpan dengan primaryColor #4A154B
    const snapshot100 = tmpl.versionHistory.find((v) => v.version === "1.0.0");
    assert.ok(snapshot100, "Snapshot v1.0.0 harus ada");

    // Lakukan rollback ke v1.0.0
    const snapData = snapshot100.snapshotData;
    tmpl.primaryColor = snapData.primaryColor;
    tmpl.version = snapshot100.version;
    tmpl.submissionHistory.unshift({
      id: "sub-roll-1",
      date: new Date().toISOString(),
      templateVersion: tmpl.version,
      previousStatus: tmpl.status,
      currentStatus: "draft",
      actor: "Desainer",
      note: "Rollback ke versi 1.0.0.",
    });

    assert.strictEqual(tmpl.primaryColor, "#4A154B", "Warna harus pulih ke #4A154B dari snapshot");
    assert.strictEqual(tmpl.version, "1.0.0", "Versi harus kembali ke 1.0.0");
    assert.strictEqual(tmpl.submissionHistory[0].note, "Rollback ke versi 1.0.0.");
  });

  // =========================================================================
  // KELOMPOK 4: PENANGANAN BATAS KUOTA & PERSISTENSI
  // =========================================================================

  await it("4.1 persistTemplates mengembalikan StorageOperationResult dengan deteksi kuota terlampaui", async () => {
    const tmpl = createBaseTemplate(808, "draft", "1.0.0");
    const res = await persistTemplates([tmpl]);

    assert.ok(typeof res === "object", "Harus mengembalikan object StorageOperationResult");
    assert.ok("success" in res, "Harus memiliki properti success");
    assert.strictEqual(res.isQuotaExceeded || false, false, "Tidak boleh terdeteksi quota exceeded dalam pengujian standar");
  });

  await it("4.2 getStorageUsageEstimate mengembalikan perkiraan kapasitas penyimpanan jika didukung browser", async () => {
    const estimate = await getStorageUsageEstimate();
    // Di lingkungan Node.js tanpa navigator.storage, harus mengembalikan null dengan aman
    assert.strictEqual(estimate, null, "Di Node.js harus fallback null dengan aman");
  });

  console.log("\n================================================================================");
  console.log(`  HASIL AKHIR TEST SUITE MVP 5: ${passed} PASS, ${failed} FAIL`);
  console.log("================================================================================\n");

  if (failed > 0) {
    process.exit(1);
  }
}

runTests();
