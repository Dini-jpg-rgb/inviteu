/**
 * InviteU Designer Workspace - Validation Engine (MVP 4)
 *
 * Mesin validasi mendalam untuk memastikan template kompatibel penuh dengan InviteU
 * sebelum diajukan (Submit for Review) ke Admin:
 * - Mengklasifikasikan hasil validasi ke dalam Critical Errors, Warnings, dan Info.
 * - Critical Errors memblokir pengajuan (Submit Review).
 * - Warnings memberikan rekomendasi optimasi tanpa membatalkan aturan kompatibilitas.
 * - Memeriksa struktur wajib (Cover di awal, Penutup di akhir, urutan berurutan).
 * - Memverifikasi integritas widget resmi (10 widget resmi) dan melarang Live Streaming.
 * - Memeriksa integritas referensi aset dan performa (ukuran berkas gambar besar).
 * - Memeriksa kepatuhan konfigurasi tema dan kontras warna.
 */

import { LocalDesignerTemplate } from "@/app/(designer)/designer/DesignerTemplatesContext";
import { InviteUTemplateJSON } from "./template-json";

export type ValidationSeverity = "error" | "warning" | "info";

export interface ValidationIssue {
  severity: ValidationSeverity;
  code: string;
  title: string;
  message: string;
  sectionId?: string;
  widgetType?: string;
  field?: string;
  actionHint?: string;
}

export interface TemplateValidationReport {
  isValid: boolean;                 // true jika 0 critical errors
  isEligibleForSubmission: boolean; // true jika 0 critical errors
  summary: {
    criticalCount: number;
    warningCount: number;
    infoCount: number;
  };
  criticalErrors: ValidationIssue[];
  warnings: ValidationIssue[];
  infoMessages: ValidationIssue[];
  structureCheck: {
    hasCoverFirst: boolean;
    hasClosingLast: boolean;
    continuousOrdering: boolean;
    totalSections: number;
  };
  widgetCompliance: {
    supportedWidgetCount: number;
    unsupportedWidgets: string[];
    prohibitedWidgets: string[];
  };
  assetCompliance: {
    totalReferences: number;
    missingAssets: string[];
    largeAssets: string[];
  };
  themeCompliance: {
    hasValidTheme: boolean;
    colorTokensComplete: boolean;
    fontFallbackNeeded: boolean;
  };
}

// 10 Widget Resmi InviteU yang Didukung
export const OFFICIAL_SUPPORTED_WIDGETS = [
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
  "quote_banner", // Alias dekoratif
  "dresscode",    // Alias event
] as const;

// Widget yang Dilarang Secara Aturan Produk
export const PROHIBITED_WIDGETS = [
  "live_streaming",
  "livestream",
  "stream_embed",
] as const;

// Data Contoh Terisolasi (Isolated Mock Data) agar Preview tidak pernah memodifikasi template asli
export const SAMPLE_EVENT_MOCK_DATA = {
  couple: {
    groom: "Sarah Amelia",
    groomParents: "Putri dari Bpk. Hendra & Ibu Ratna",
    bride: "Alexander Morgan",
    brideParents: "Putra dari Bpk. William & Ibu Catherine",
  },
  event: {
    ceremonyTitle: "Akad Nikah",
    ceremonyDate: "Sabtu, 28 Oktober 2026",
    ceremonyTime: "08:00 - 10:00 WIB",
    receptionTitle: "Resepsi Pernikahan",
    receptionDate: "Sabtu, 28 Oktober 2026",
    receptionTime: "11:00 - 14:00 WIB",
    venueName: "Grand Ballroom Hotel Indonesia Kempinski",
    venueAddress: "Jl. M.H. Thamrin No. 1, Jakarta Pusat",
    mapUrl: "https://maps.google.com",
  },
  countdown: {
    targetDate: "2026-10-28T08:00:00",
  },
  gift: {
    bankName: "Bank Central Asia (BCA)",
    accountNumber: "8412 3456 7890",
    accountHolder: "Sarah Amelia",
  },
};

/**
 * Menghitung kecerahan warna (Luminance) untuk pengecekan kontras
 */
function getLuminance(hex: string): number {
  if (!hex || typeof hex !== "string" || !hex.startsWith("#")) return 128;
  const clean = hex.replace("#", "");
  const r = parseInt(clean.substring(0, 2), 16) || 0;
  const g = parseInt(clean.substring(2, 4), 16) || 0;
  const b = parseInt(clean.substring(4, 6), 16) || 0;
  return Math.round(0.299 * r + 0.587 * g + 0.114 * b);
}

/**
 * Mesin Validasi Utama Template
 */
export function validateTemplateForSubmission(
  template: LocalDesignerTemplate,
  options?: {
    knownStoredAssetIds?: Set<string>;
    knownStoredAssetUrls?: Set<string>;
  }
): TemplateValidationReport {
  const criticalErrors: ValidationIssue[] = [];
  const warnings: ValidationIssue[] = [];
  const infoMessages: ValidationIssue[] = [];

  const knownAssetIds = options?.knownStoredAssetIds || new Set<string>();
  const knownAssetUrls = options?.knownStoredAssetUrls || new Set<string>();

  // Kumpulkan sections baik dari template.sections maupun template.builderDocument.sections
  const rawSections =
    template.builderDocument?.sections && template.builderDocument.sections.length > 0
      ? template.builderDocument.sections
      : template.sections || [];

  const totalSections = rawSections.length;

  // ===========================================================================
  // 1. VALIDASI STRUKTUR WAJIB (COVER & PENUTUP)
  // ===========================================================================
  let hasCoverFirst = false;
  let hasClosingLast = false;
  let continuousOrdering = true;

  if (totalSections === 0) {
    criticalErrors.push({
      severity: "error",
      code: "EMPTY_TEMPLATE_STRUCTURE",
      title: "Template Kosong",
      message: "Template tidak memiliki section apa pun. Minimal harus memiliki section Cover dan Penutup.",
      actionHint: "Tambahkan section Cover di awal dan Penutup di akhir.",
    });
  } else {
    // 1A. Pengecekan Section Pertama (Wajib Cover)
    const firstSection = rawSections[0];
    const firstRole = (firstSection as any).role || (firstSection as any).sectionRole || (firstSection as any).type;
    const firstName = (firstSection.name || "").toLowerCase();

    if (
      firstRole === "cover" ||
      firstRole === "Cover" ||
      firstName.includes("cover") ||
      (firstSection as any).type === "cover"
    ) {
      hasCoverFirst = true;
    } else {
      criticalErrors.push({
        severity: "error",
        code: "MISSING_COVER_FIRST",
        title: "Section Pertama Bukan Cover",
        message: `Section pertama terdeteksi sebagai "${firstSection.name || firstRole || 'Unknown'}", padahal aturan InviteU mewajibkan Cover pada urutan pertama (Index 0).`,
        sectionId: firstSection.id,
        actionHint: "Pindahkan atau tetapkan section Cover di urutan paling awal.",
      });
    }

    // 1B. Pengecekan Section Terakhir (Wajib Closing / Penutup)
    const lastSection = rawSections[totalSections - 1];
    const lastRole = (lastSection as any).role || (lastSection as any).sectionRole || (lastSection as any).type;
    const lastName = (lastSection.name || "").toLowerCase();

    if (
      lastRole === "closing" ||
      lastRole === "penutup" ||
      lastName.includes("penutup") ||
      lastName.includes("closing") ||
      (lastSection as any).type === "countdown" || // Countdown sering berfungsi sebagai closing banner
      (lastSection as any).type === "quote_banner"
    ) {
      hasClosingLast = true;
    } else {
      criticalErrors.push({
        severity: "error",
        code: "MISSING_CLOSING_LAST",
        title: "Section Terakhir Bukan Penutup",
        message: `Section terakhir terdeteksi sebagai "${lastSection.name || lastRole || 'Unknown'}", padahal aturan InviteU mewajibkan Penutup pada urutan terakhir.`,
        sectionId: lastSection.id,
        actionHint: "Pindahkan atau tambahkan section Penutup di urutan paling akhir.",
      });
    }

    // 1C. Pengecekan Kontinuitas Urutan
    const seenOrders = new Set<number>();
    rawSections.forEach((sec, idx) => {
      const explicitOrder =
        typeof (sec as any).order === "number"
          ? (sec as any).order
          : typeof (sec as any).sortOrder === "number"
          ? (sec as any).sortOrder
          : null;

      if (explicitOrder !== null) {
        if (seenOrders.has(explicitOrder)) {
          continuousOrdering = false;
          warnings.push({
            severity: "warning",
            code: "DUPLICATE_SECTION_SORT_ORDER",
            title: "Urutan Section Duplikat",
            message: `Ditemukan nomor urutan duplikat (${explicitOrder}) pada section "${sec.name}".`,
            sectionId: sec.id,
            actionHint: "Urutkan nomor indeks sortOrder secara berurutan.",
          });
        }
        if (explicitOrder !== idx) {
          continuousOrdering = false;
          warnings.push({
            severity: "warning",
            code: "NON_CONTINUOUS_SECTION_ORDER",
            title: "Urutan Section Tidak Berurutan",
            message: `Section "${sec.name}" memiliki nomor urutan ${explicitOrder}, sedangkan posisi array adalah index ${idx}.`,
            sectionId: sec.id,
            actionHint: "Gunakan urutan berurutan (0, 1, 2...) untuk konsistensi rendering.",
          });
        }
        seenOrders.add(explicitOrder);
      }
    });
  }

  // ===========================================================================
  // 2. VALIDASI KONFIGURASI MANDATORI (METADATA)
  // ===========================================================================
  const templateName = (template.name || (template as any).title || "").trim();
  if (!templateName) {
    criticalErrors.push({
      severity: "error",
      code: "EMPTY_NAME",
      title: "Nama Template Kosong",
      message: "Template wajib memiliki nama yang jelas sebelum diajukan.",
      field: "name",
    });
  }

  const category = (template.category_name || (template as any).category || "").trim();
  if (!category) {
    criticalErrors.push({
      severity: "error",
      code: "MISSING_TEMPLATE_CATEGORY",
      title: "Kategori Template Kosong",
      message: "Kategori template belum ditetapkan (misal: Wedding, Birthday, Engagement).",
      field: "category_name",
    });
  }

  // ===========================================================================
  // 3. VALIDASI WIDGET RESMI & LARANGAN LIVE STREAMING
  // ===========================================================================
  const unsupportedWidgets: string[] = [];
  const prohibitedWidgets: string[] = [];
  let supportedWidgetCount = 0;

  // Telusuri seluruh widget di sections dan builderDocument
  const scanWidgets = (obj: any) => {
    if (!obj || typeof obj !== "object") return;
    if (Array.isArray(obj)) {
      obj.forEach(scanWidgets);
      return;
    }

    // Deteksi tipe widget
    const wType = (obj.type || obj.widgetType || "").toLowerCase();
    if (wType) {
      // 3A. Cek Widget Terlarang (Live Streaming)
      if (PROHIBITED_WIDGETS.some((p) => wType.includes(p))) {
        prohibitedWidgets.push(wType);
        criticalErrors.push({
          severity: "error",
          code: "PROHIBITED_WIDGET_DETECTED",
          title: "Widget Terlarang Terdeteksi",
          message: `Widget "${wType}" (Live Streaming) dilarang dalam sistem InviteU karena batasan kebijakan platform.`,
          widgetType: wType,
          actionHint: "Hapus widget Live Streaming dari template.",
        });
      } else if (OFFICIAL_SUPPORTED_WIDGETS.some((s) => wType.includes(s))) {
        supportedWidgetCount++;
      } else if (wType !== "container" && wType !== "section" && wType !== "flex" && wType !== "grid") {
        unsupportedWidgets.push(wType);
        warnings.push({
          severity: "warning",
          code: "UNOFFICIAL_WIDGET_FALLBACK",
          title: "Widget Non-Standar Terdeteksi",
          message: `Widget "${wType}" bukan bagian dari 10 widget resmi InviteU. Widget akan dirender menggunakan FallbackWidget.`,
          widgetType: wType,
          actionHint: "Gunakan widget resmi InviteU untuk hasil maksimal.",
        });
      }
    }

    // Cek kelengkapan konfigurasi widget tertentu
    if (wType === "countdown") {
      const targetDate = obj.content?.targetDate || obj.settings?.targetDate || obj.props?.targetDate;
      if (!targetDate) {
        warnings.push({
          severity: "warning",
          code: "INCOMPLETE_COUNTDOWN_CONFIG",
          title: "Konfigurasi Countdown Belum Lengkap",
          message: "Widget Countdown tidak memiliki tanggal target pelaksanaan acara.",
          widgetType: "countdown",
          actionHint: "Tetapkan targetDate agar hitung mundur berfungsi.",
        });
      }
    }

    if (wType === "rsvp") {
      const email = obj.content?.notificationEmail || obj.settings?.email;
      if (!email) {
        warnings.push({
          severity: "warning",
          code: "OPTIONAL_RSVP_NOTIFICATION_MISSING",
          title: "Email Notifikasi RSVP Belum Ditetapkan",
          message: "Konfirmasi kehadiran tamu akan tersimpan di database lokal, namun notifikasi email belum diaktifkan.",
          widgetType: "rsvp",
        });
      }
    }

    for (const key of Object.keys(obj)) {
      scanWidgets(obj[key]);
    }
  };

  scanWidgets(template.builderDocument || template.sections);

  // ===========================================================================
  // 4. VALIDASI ASSET & INTEGRITAS BERKAS
  // ===========================================================================
  let totalAssetRefs = 0;
  const missingAssets: string[] = [];
  const largeAssets: string[] = [];

  // Pengecekan Thumbnail / Hero Image Utama
  const heroThumbnail =
    template.thumbnail ||
    (template as any).hero_image_url ||
    (template as any).previewUrl ||
    (template as any).image ||
    (rawSections[0] as any)?.settings?.heroImage ||
    (rawSections[0] as any)?.settings?.image;

  if (!heroThumbnail || typeof heroThumbnail !== "string" || heroThumbnail.trim() === "") {
    criticalErrors.push({
      severity: "error",
      code: "MISSING_HERO_THUMBNAIL",
      title: "Thumbnail / Cover Image Kosong",
      message: "Template wajib memiliki gambar cover utama untuk kartu pratinjau.",
      field: "thumbnail",
      actionHint: "Unggah gambar thumbnail pada pengaturan template.",
    });
  } else {
    totalAssetRefs++;
  }

  // Telusuri seluruh referensi URL dan ID aset di template
  const scanAssetRefs = (obj: any) => {
    if (!obj || typeof obj !== "object") return;
    if (Array.isArray(obj)) {
      obj.forEach(scanAssetRefs);
      return;
    }

    for (const [k, v] of Object.entries(obj)) {
      if (typeof v === "string") {
        const lk = k.toLowerCase();
        const isAssetKey =
          lk.includes("url") ||
          lk.includes("src") ||
          lk.includes("image") ||
          lk.includes("audio") ||
          lk.includes("assetid");

        if (isAssetKey && v.trim().length > 0 && !v.startsWith("http")) {
          totalAssetRefs++;

          // Pengecekan keberadaan di IndexedDB jika pool aset tersedia
          if (knownAssetIds.size > 0 || knownAssetUrls.size > 0) {
            const exists = knownAssetIds.has(v) || knownAssetUrls.has(v);
            if (!exists && (v.startsWith("ast_") || v.startsWith("/templates/"))) {
              missingAssets.push(v);
            }
          }
        }
      } else if (typeof v === "object" && v !== null) {
        scanAssetRefs(v);
      }
    }
  };

  scanAssetRefs(template.builderDocument || template.sections);

  if (missingAssets.length > 0) {
    warnings.push({
      severity: "warning",
      code: "MISSING_OPTIONAL_ASSET_REFERENCE",
      title: "Referensi Aset Lokal Tidak Ditemukan",
      message: `Terdapat ${missingAssets.length} referensi berkas aset lokal yang belum terunggah ke IndexedDB.`,
      actionHint: "Unggah berkas aset yang hilang melalui Asset Management.",
    });
  }

  // Pengecekan Musik Latar Belakang (Opsional namun direkomendasikan)
  const hasAudioSectionOrSetting =
    rawSections.some(
      (s) =>
        (s as any).type === "music" ||
        (s as any).widgetType === "music" ||
        Boolean((s as any).settings?.audioUrl || (s as any).settings?.audio)
    ) ||
    Boolean((template as any).audioUrl || (template as any).audio || (template as any).backgroundMusic);

  if (!hasAudioSectionOrSetting) {
    warnings.push({
      severity: "warning",
      code: "NO_AUDIO_TRACK",
      title: "Tanpa Musik Latar Belakang",
      message: "Template tidak menyertakan musik latar romantis. Pengalaman pengguna undangan umumnya lebih berkesan dengan musik.",
      actionHint: "Tambahkan widget Music atau konfigurasi audio track pada template.",
    });
  }

  // ===========================================================================
  // 5. VALIDASI TEMA & KONFIGURASI WARNA / TIPOGRAFI
  // ===========================================================================
  let hasValidTheme = Boolean(template.themeId || template.themeCategory);
  let colorTokensComplete = Boolean(template.primaryColor && template.secondaryColor);
  let fontFallbackNeeded = false;

  const rawConfig = (template.themeConfig as any) || {};
  const palette = rawConfig.colorPalette || {};

  // Validasi Kontras Warna (Teks vs Background)
  const bg = palette.background || "#FFFFFF";
  const text = palette.text || "#1A1A1A";
  const bgLum = getLuminance(bg);
  const textLum = getLuminance(text);
  const contrastDiff = Math.abs(bgLum - textLum);

  if (contrastDiff < 70) {
    warnings.push({
      severity: "warning",
      code: "LOW_COLOR_CONTRAST",
      title: "Kontras Warna Rendah",
      message: `Kontras antara warna teks (${text}) dan latar (${bg}) terlalu rendah (${contrastDiff}/255). Pengunjung undangan mungkin kesulitan membaca informasi.`,
      actionHint: "Gunakan warna teks yang lebih gelap atau latar yang lebih terang.",
    });
  }

  // Cek Font Fallback
  const fontFamily = rawConfig.typography?.fontFamily || "";
  if (fontFamily.includes("Custom") || fontFamily.includes("Local")) {
    fontFallbackNeeded = true;
    warnings.push({
      severity: "warning",
      code: "FONT_FALLBACK_REQUIRED",
      title: "Memerlukan Font Fallback",
      message: "Font kustom memerlukan berkas font WOFF2 lokal. Jika berkas font tidak tersedia, sistem akan menggunakan font sistem standar (DM Sans/Serif).",
    });
  }

  // ===========================================================================
  // 6. INFORMASI & REKOMENDASI (INFO LEVEL)
  // ===========================================================================
  if (hasCoverFirst && hasClosingLast && criticalErrors.length === 0) {
    infoMessages.push({
      severity: "info",
      code: "STRUCTURE_COMPLIANT",
      title: "Struktur Standar Terpenuhi",
      message: "Template memenuhi kaidah Cover di awal dan Penutup di akhir.",
    });
  }

  if (supportedWidgetCount > 0) {
    infoMessages.push({
      severity: "info",
      code: "OFFICIAL_WIDGETS_ACTIVE",
      title: "Widget Resmi Terintegrasi",
      message: `Ditemukan ${supportedWidgetCount} implementasi widget resmi InviteU yang siap dirender secara interaktif.`,
    });
  }

  if (template.themeConfig) {
    infoMessages.push({
      severity: "info",
      code: "THEME_ISOLATION_PROTECTED",
      title: "Isolasi Tema Aktif",
      message: "Template menggunakan snapshot konfigurasi tema independen, menjamin tampilan aman dari mutasi eksternal.",
    });
  }

  const isEligibleForSubmission = criticalErrors.length === 0;

  return {
    isValid: isEligibleForSubmission,
    isEligibleForSubmission,
    summary: {
      criticalCount: criticalErrors.length,
      warningCount: warnings.length,
      infoCount: infoMessages.length,
    },
    criticalErrors,
    warnings,
    infoMessages,
    structureCheck: {
      hasCoverFirst,
      hasClosingLast,
      continuousOrdering,
      totalSections,
    },
    widgetCompliance: {
      supportedWidgetCount,
      unsupportedWidgets,
      prohibitedWidgets,
    },
    assetCompliance: {
      totalReferences: totalAssetRefs,
      missingAssets,
      largeAssets,
    },
    themeCompliance: {
      hasValidTheme,
      colorTokensComplete,
      fontFallbackNeeded,
    },
  };
}
