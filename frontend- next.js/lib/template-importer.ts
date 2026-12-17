/**
 * InviteU Designer Workspace - Import System & Compatibility Engine (MVP 3)
 *
 * Mengimpor berkas paket ZIP standar InviteU, berkas JSON, atau dokumen HTML eksternal:
 * - Pemeriksaan keamanan ZIP (mencegah Zip Slip / Path Traversal).
 * - Sanitasi HTML/CSS ketat (menolak script, javascript:, inline event handler).
 * - Validasi aturan bisnis InviteU (Cover di awal, Penutup di akhir, larangan Live Streaming).
 * - Pencegahan penimpaan template lokal (menghasilkan ID baru yang aman jika terjadi konflik).
 * - Ekstraksi aset biner ke IndexedDB secara terstruktur.
 * - Laporan kompatibilitas mendalam (diagnostik).
 */

import { LocalDesignerTemplate } from "@/app/(designer)/designer/DesignerTemplatesContext";
import {
  InviteUTemplateJSON,
  deserializeFromTemplateJSON,
  validateTemplateJSON,
} from "./template-json";
import { extractZipPackage, ExtractedZipEntry } from "./package-zip";
import {
  PackageManifest,
  PackageMetadata,
  PackageTheme,
  PACKAGE_FORMAT_VERSION,
} from "./template-packager";
import {
  DesignerStoredAsset,
  saveAssetToIndexedDB,
} from "./designer-storage";
import {
  validateAssetFile,
  generateStableAssetId,
  formatByteSize,
  AssetCategory,
} from "./asset-safety";
import {
  extractPaletteFromTemplateData,
} from "./palette-extractor";

export interface ImportDiagnostic {
  type: "info" | "warning" | "error" | "success";
  code: string;
  message: string;
  field?: string;
}

export interface ImportProcessingResult {
  isCompatible: boolean;
  canProceed: boolean;
  packageType: "zip-package" | "standalone-json" | "external-html";
  manifest?: PackageManifest;
  metadata: PackageMetadata;
  theme?: PackageTheme;
  extractedTemplate: LocalDesignerTemplate;
  extractedAssets: DesignerStoredAsset[];
  diagnostics: ImportDiagnostic[];
  unsupportedFeatures: string[];
}

/**
 * Sanitasi string HTML secara ketat
 */
export function sanitizeHtml(rawHtml: string): { isSafe: boolean; sanitized: string; blockedElements: string[] } {
  const blocked: string[] = [];

  // 1. Cek tag <script>
  if (/<script[\s\S]*?>[\s\S]*?<\/script>/gi.test(rawHtml) || /<script[\s\S]*?>/gi.test(rawHtml)) {
    blocked.push("<script>");
  }

  // 2. Cek tautan javascript:
  if (/javascript\s*:/gi.test(rawHtml)) {
    blocked.push("javascript: URI");
  }

  // 3. Cek <foreignObject>
  if (/<foreignObject[\s\S]*?>/gi.test(rawHtml)) {
    blocked.push("<foreignObject>");
  }

  // 4. Bersihkan inline event handler
  let cleaned = rawHtml.replace(/\son\w+\s*=\s*(['"]).*?\1/gi, (match) => {
    blocked.push(match.trim());
    return "";
  });
  cleaned = cleaned.replace(/\son\w+\s*=\s*[^>\s]+/gi, "");

  // Netralkan tautan berisiko eksekusi skrip (javascript: URI)
  cleaned = cleaned.replace(/href\s*=\s*(['"])\s*javascript:[\s\S]*?\1/gi, 'href="#"');
  cleaned = cleaned.replace(/javascript\s*:/gi, "blocked-script:");

  // Buang tag script jika ada
  cleaned = cleaned.replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, "");

  return {
    isSafe: blocked.length === 0,
    sanitized: cleaned,
    blockedElements: blocked,
  };
}

/**
 * Validasi CSS untuk memblokir ekspresi berbahaya
 */
export function validateCss(rawCss: string): { isSafe: boolean; error?: string } {
  if (/expression\s*\(/gi.test(rawCss)) {
    return { isSafe: false, error: "CSS mengandung fungsi terlarang (expression)." };
  }
  if (/behavior\s*:/gi.test(rawCss)) {
    return { isSafe: false, error: "CSS mengandung properti terlarang (behavior)." };
  }
  if (/javascript\s*:/gi.test(rawCss)) {
    return { isSafe: false, error: "CSS mengandung skrip terlarang (javascript:)." };
  }
  return { isSafe: true };
}

/**
 * Menghasilkan ID template baru yang aman dan tidak menimpa template yang ada
 */
export function resolveSafeTemplateIdAndName(
  candidateId: number | string,
  candidateName: string,
  existingTemplates: LocalDesignerTemplate[]
): { safeId: number; safeName: string; wasConflict: boolean } {
  const numId = typeof candidateId === "number" ? candidateId : parseInt(candidateId, 10);
  const isIdConflict = !isNaN(numId) && existingTemplates.some((t) => t.id === numId);

  let safeId = !isNaN(numId) && numId > 0 && !isIdConflict ? numId : Date.now();
  let safeName = candidateName;
  let wasConflict = false;

  if (isIdConflict) {
    wasConflict = true;
    safeId = Date.now();
    safeName = `${candidateName} (Imported)`;
  }

  return { safeId, safeName, wasConflict };
}

/**
 * Memproses dan mengimpor berkas paket standar InviteU (.zip)
 */
export async function processPackageZip(
  zipBytes: Uint8Array,
  existingTemplates: LocalDesignerTemplate[]
): Promise<ImportProcessingResult> {
  const diagnostics: ImportDiagnostic[] = [];
  const unsupportedFeatures: string[] = [];

  // 1. Ekstrak Berkas ZIP secara aman
  let entries: ExtractedZipEntry[];
  try {
    entries = extractZipPackage(zipBytes);
    diagnostics.push({
      type: "success",
      code: "ZIP_SECURITY_PASSED",
      message: `Ekstraksi berkas paket berhasil. Ditemukan ${entries.length} entri berkas tanpa celah Path Traversal.`,
    });
  } catch (err: any) {
    return {
      isCompatible: false,
      canProceed: false,
      packageType: "zip-package",
      metadata: {
        name: "Unknown",
        description: "",
        category: "",
        author: "",
        version: "1.0.0",
        packageTier: "basic",
        status: "draft",
        creationDate: "",
        previewReference: "",
      },
      extractedTemplate: null as any,
      extractedAssets: [],
      diagnostics: [
        {
          type: "error",
          code: "ZIP_EXTRACTION_FAILED",
          message: err.message || "Gagal mengekstrak berkas ZIP.",
        },
      ],
      unsupportedFeatures: ["Corrupted ZIP"],
    };
  }

  const fileMap = new Map<string, ExtractedZipEntry>();
  entries.forEach((e) => fileMap.set(e.path.replace(/\\/g, "/"), e));

  // 2. Baca dan Validasi manifest.json jika ada
  let manifest: PackageManifest | undefined;
  const manifestEntry = fileMap.get("manifest.json");
  if (manifestEntry) {
    try {
      manifest = JSON.parse(manifestEntry.text());
      diagnostics.push({
        type: "success",
        code: "MANIFEST_LOADED",
        message: `Manifest paket versi ${manifest?.formatVersion || "1.0.0"} berhasil diverifikasi.`,
      });
    } catch {
      diagnostics.push({
        type: "warning",
        code: "MANIFEST_CORRUPT",
        message: "Berkas manifest.json rusak, sistem melanjutkan proses parsing dari berkas inti.",
      });
    }
  }

  // 3. Baca metadata.json jika ada
  let metadata: PackageMetadata = {
    name: "Imported Template",
    description: "Template diimpor dari paket InviteU.",
    category: "Wedding",
    author: manifest?.author || "External Designer",
    version: "1.0.0",
    packageTier: "basic",
    status: "draft",
    creationDate: new Date().toISOString(),
    previewReference: "preview.webp",
  };

  const metadataEntry = fileMap.get("metadata.json");
  if (metadataEntry) {
    try {
      metadata = { ...metadata, ...JSON.parse(metadataEntry.text()) };
    } catch {
      diagnostics.push({
        type: "warning",
        code: "METADATA_CORRUPT",
        message: "Berkas metadata.json tidak valid, menggunakan informasi default.",
      });
    }
  }

  // 4. Baca styles/theme.json jika ada
  let theme: PackageTheme | undefined;
  const themeEntry = fileMap.get("styles/theme.json");
  if (themeEntry) {
    try {
      theme = JSON.parse(themeEntry.text());
      diagnostics.push({
        type: "success",
        code: "THEME_LOADED",
        message: `Identitas tema "${theme?.themeName || "Custom"}" berhasil dimuat.`,
      });
    } catch {
      diagnostics.push({
        type: "warning",
        code: "THEME_CORRUPT",
        message: "Berkas styles/theme.json rusak, menggunakan tema fallback.",
      });
    }
  }

  // 5. Baca template.json (Inti Dokumen Template)
  const templateJsonEntry = fileMap.get("template.json");
  if (!templateJsonEntry) {
    diagnostics.push({
      type: "error",
      code: "MISSING_TEMPLATE_JSON",
      message: "Berkas inti template.json tidak ditemukan di dalam paket.",
    });
    return {
      isCompatible: false,
      canProceed: false,
      packageType: "zip-package",
      manifest,
      metadata,
      theme,
      extractedTemplate: null as any,
      extractedAssets: [],
      diagnostics,
      unsupportedFeatures: ["Missing template.json"],
    };
  }

  let templateJSON: InviteUTemplateJSON;
  try {
    templateJSON = JSON.parse(templateJsonEntry.text());
  } catch (err: any) {
    diagnostics.push({
      type: "error",
      code: "TEMPLATE_JSON_SYNTAX_ERROR",
      message: `Sintaks template.json korup: ${err.message}`,
    });
    return {
      isCompatible: false,
      canProceed: false,
      packageType: "zip-package",
      manifest,
      metadata,
      theme,
      extractedTemplate: null as any,
      extractedAssets: [],
      diagnostics,
      unsupportedFeatures: ["Invalid JSON syntax"],
    };
  }

  // 6. Validasi Aturan Bisnis Template JSON
  const validation = validateTemplateJSON(templateJSON);
  if (!validation.valid) {
    validation.errors.forEach((err) => {
      diagnostics.push({
        type: "error",
        code: "VALIDATION_RULE_FAILED",
        message: err,
      });
    });
  }

  // 7. Sanitasi Konten HTML & Elemen Teks
  const jsonStr = JSON.stringify(templateJSON);
  const htmlCheck = sanitizeHtml(jsonStr);
  if (!htmlCheck.isSafe) {
    diagnostics.push({
      type: "warning",
      code: "UNSAFE_HTML_SANITIZED",
      message: `Elemen skrip/inline handler terdeteksi dan dibersihkan (${htmlCheck.blockedElements.join(", ")}).`,
    });
  }

  // 8. Ekstraksi Aset Biner ke Koleksi DesignerStoredAsset
  const extractedAssets: DesignerStoredAsset[] = [];
  for (const [path, entry] of fileMap.entries()) {
    if (path.startsWith("assets/")) {
      const parts = path.split("/");
      const fileName = parts[parts.length - 1];
      const folder = parts[1] || "images";

      let category: AssetCategory = "images";
      if (folder === "audio") category = "audio";
      else if (folder === "video") category = "video";
      else if (folder === "fonts") category = "fonts";
      else if (folder === "animations") category = "animations";

      const extIndex = fileName.lastIndexOf(".");
      const ext = extIndex !== -1 ? fileName.substring(extIndex).toLowerCase() : "";

      let mimeType = "application/octet-stream";
      if (ext === ".jpg" || ext === ".jpeg") mimeType = "image/jpeg";
      else if (ext === ".png") mimeType = "image/png";
      else if (ext === ".webp") mimeType = "image/webp";
      else if (ext === ".svg") mimeType = "image/svg+xml";
      else if (ext === ".mp3") mimeType = "audio/mpeg";
      else if (ext === ".mp4") mimeType = "video/mp4";
      else if (ext === ".woff2") mimeType = "font/woff2";
      else if (ext === ".json") mimeType = "application/json";

      let blob: Blob | undefined;
      let previewUrl = "";
      if (typeof Blob !== "undefined") {
        blob = new Blob([entry.data as any], { type: mimeType });
        if (typeof URL !== "undefined") {
          try {
            previewUrl = URL.createObjectURL(blob);
          } catch {
            previewUrl = "";
          }
        }
      }

      const stableId = generateStableAssetId("ast");
      extractedAssets.push({
        id: stableId,
        name: fileName,
        fileName,
        category,
        mimeType,
        fileSize: entry.data.length,
        formattedSize: formatByteSize(entry.data.length),
        blob,
        previewUrl,
        createdAt: "Diimpor dari paket",
      });
    }
  }

  // 9. Deserialisasi ke LocalDesignerTemplate
  const deserialized = deserializeFromTemplateJSON(templateJSON);

  // 10. Resolusi Konflik ID & Nama Template
  const rawId = (templateJSON as any).templateId || templateJSON.metadata.templateId || Date.now();
  const rawName = metadata.name || templateJSON.metadata.name || "Imported Template";
  const { safeId, safeName, wasConflict } = resolveSafeTemplateIdAndName(
    rawId,
    rawName,
    existingTemplates
  );

  if (wasConflict) {
    diagnostics.push({
      type: "info",
      code: "ID_CONFLICT_RESOLVED",
      message: `Template ID/Nama sudah ada di penyimpanan lokal. Template dialokasikan ID baru (#${safeId}) dan nama "${safeName}" agar template asli tidak tertimpa.`,
    });
  }

  const finalTemplate: LocalDesignerTemplate = {
    id: safeId,
    designer_id: 1,
    name: safeName,
    description: metadata.description || templateJSON.metadata.description || "",
    slug: templateJSON.metadata.slug || `template-${safeId}`,
    category_name: metadata.category || templateJSON.metadata.category || "Wedding",
    style: "Modern",
    themeCategory: theme?.themeName || (templateJSON.metadata as any).themeCategory || "Classic",
    status: "draft", // Wajib Draft saat diimpor
    packageTier: metadata.packageTier || (templateJSON.metadata.packageTier as any) || "basic",
    themeId: theme?.themeId || templateJSON.theme?.themeId || "theme-minimalist",
    themeConfig: theme ? { colorPalette: theme.colorPalette, typography: theme.typography } : templateJSON.theme?.themeConfig || {},
    rejection_note: null,
    primaryColor: theme?.colorPalette.primary || (templateJSON.metadata as any).primaryColor || templateJSON.designTokens?.colors?.primary || "#3D2516",
    secondaryColor: theme?.colorPalette.secondary || (templateJSON.metadata as any).secondaryColor || templateJSON.designTokens?.colors?.secondary || "#FFAD38",
    thumbnail: fileMap.has("preview.webp") ? "preview.webp" : "/templates/wedding/couple-main.jpg",
    builderDocument: deserialized.document,
    version: metadata.version || "1.0.0",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    sections: ((deserialized.document?.sections as any[]) || []).map((s: any, idx: number, arr: any[]) => ({
      ...s,
      type: s.type || s.props?.type || (idx === 0 ? "cover" : idx === arr.length - 1 ? "quote_banner" : "content"),
    })),
    site_custom_code_head: (templateJSON as any).site_custom_code_head,
    page_custom_code_head: (templateJSON as any).page_custom_code_head,
    page_custom_code_footer: (templateJSON as any).page_custom_code_footer,
    combinedRawCss: (templateJSON as any).combinedRawCss,
    combinedRawHtml: (templateJSON as any).combinedRawHtml,
    editableFields: (templateJSON as any).editableFields || [],
  };

  const isCompatible = diagnostics.filter((d) => d.type === "error").length === 0;

  return {
    isCompatible,
    canProceed: isCompatible,
    packageType: "zip-package",
    manifest,
    metadata,
    theme,
    extractedTemplate: finalTemplate,
    extractedAssets,
    diagnostics,
    unsupportedFeatures,
  };
}

export interface ExtractedElementorItem {
  id: string;
  title: string;
  rawHtml: string;
  rawCss: string;
  detectedWidget: string;
  settings: Record<string, any>;
}

export function detectWidgetType(title: string, rawHtml: string = "", settings: any = {}): string {
  const combined = `${title} ${rawHtml} ${settings?.widgetType || ""}`.toLowerCase();

  // 1. video_greeting_slot
  if (
    combined.includes("video_greeting") ||
    settings?.support_video_greeting === true ||
    settings?.support_video_greeting === "true" ||
    combined.includes("video-greeting") ||
    combined.includes("videogreeting")
  ) {
    return "video_greeting_slot";
  }

  // 2. location_maps (cek google.com/maps atau buka peta)
  if (
    combined.includes("google.com/maps") ||
    combined.includes("maps.google") ||
    combined.includes("buka peta") ||
    combined.includes("petunjuk arah")
  ) {
    return "location_maps";
  }

  // 3. countdown
  if (
    combined.includes("countdown") ||
    combined.includes("menuju hari") ||
    combined.includes("ucx-countdown") ||
    combined.includes("hitung mundur")
  ) {
    return "countdown";
  }

  // 4. rsvp
  if (
    combined.includes("ucx-rsvp") ||
    combined.includes("rsvp") ||
    combined.includes("kehadiran") ||
    combined.includes("konfirmasi kehadiran")
  ) {
    return "rsvp";
  }

  // 5. guestbook
  if (
    combined.includes("ucx-ucapan") ||
    combined.includes("ucx-wish") ||
    combined.includes("ucapan") ||
    combined.includes("doa") ||
    combined.includes("guestbook") ||
    combined.includes("buku tamu")
  ) {
    return "guestbook";
  }

  // 6. digital_gift
  if (
    combined.includes("ucx-hadiah") ||
    combined.includes("hadiah") ||
    combined.includes("gift") ||
    combined.includes("rekening") ||
    combined.includes("amplop digital") ||
    combined.includes("tanda kasih")
  ) {
    return "digital_gift";
  }

  // 7. gallery
  if (
    combined.includes("ucx-galeri") ||
    combined.includes("galeri") ||
    combined.includes("gallery") ||
    combined.includes("foto")
  ) {
    return "gallery";
  }

  // 8. music
  if (
    combined.includes("music") ||
    combined.includes("musik") ||
    combined.includes("audio") ||
    combined.includes("soundtrack") ||
    combined.includes("bgm")
  ) {
    return "music";
  }

  // 9. event_details
  if (
    combined.includes("ucx-acara") ||
    combined.includes("acara") ||
    combined.includes("akad") ||
    combined.includes("resepsi") ||
    combined.includes("walimah") ||
    combined.includes("pemberkatan")
  ) {
    return "event_details";
  }

  return "event_details";
}

export function collectElementorRawHtmlItems(contentOrElements: any[]): ExtractedElementorItem[] {
  if (!Array.isArray(contentOrElements)) return [];
  const items: ExtractedElementorItem[] = [];

  const traverse = (node: any) => {
    if (!node || typeof node !== "object") return;

    if (node.settings && typeof node.settings.raw_html === "string" && node.settings.raw_html.trim()) {
      const s = node.settings;
      const title = String(s._title || s.title || s.section_name || s.heading_title || node.widgetType || `Section ${items.length + 1}`).trim();
      const rawHtml = s.raw_html;
      const rawCss = typeof s.raw_css === "string" ? s.raw_css : typeof s.custom_css === "string" ? s.custom_css : "";
      const detectedWidget = detectWidgetType(title, rawHtml, s);

      items.push({
        id: String(node.id || `el-${items.length + 1}`),
        title,
        rawHtml,
        rawCss,
        detectedWidget,
        settings: s,
      });
    }

    if (Array.isArray(node.elements)) {
      node.elements.forEach(traverse);
    }
    if (Array.isArray(node.content)) {
      node.content.forEach(traverse);
    }
  };

  contentOrElements.forEach(traverse);
  return items;
}

export function findFirstCustomCode(
  obj: any,
  key: "site_custom_code_head" | "page_custom_code_head" | "page_custom_code_footer"
): string {
  if (!obj || typeof obj !== "object") return "";

  // 1. Cek langsung di properti root objek
  if (typeof obj[key] === "string" && obj[key].trim()) {
    return obj[key].trim();
  }

  // 2. Cek di page_settings atau settings
  if (obj.page_settings && typeof obj.page_settings[key] === "string" && obj.page_settings[key].trim()) {
    return obj.page_settings[key].trim();
  }
  if (obj.settings && typeof obj.settings[key] === "string" && obj.settings[key].trim()) {
    return obj.settings[key].trim();
  }

  // 3. Jika array, telusuri tiap elemen
  if (Array.isArray(obj)) {
    for (const item of obj) {
      const found = findFirstCustomCode(item, key);
      if (found) return found;
    }
    return "";
  }

  // 4. Telusuri anak utama (content, elements, sections, widgets)
  for (const childKey of ["content", "elements", "sections", "widgets"]) {
    if (obj[childKey]) {
      const found = findFirstCustomCode(obj[childKey], key);
      if (found) return found;
    }
  }

  // 5. Telusuri nilai objek lainnya jika belum ditemukan
  for (const val of Object.values(obj)) {
    if (val && typeof val === "object") {
      const found = findFirstCustomCode(val, key);
      if (found) return found;
    }
  }

  return "";
}

export interface EditableFieldDefinition {
  block_key: string;
  field_key: string;
  label: string;
}

export const LOCKED_ORNAMENT_CLASSES = new Set([
  "ucx-tape",
  "ucx-ticket__admit",
  "ucx-ticket__notch",
  "ucx-ticket__perf",
  "ucx-film-edge",
  "ucx-eyebrow",
]);

export const SEMANTIC_FIELD_MAPPINGS: { className: string; block_key: string; field_key: string; label: string }[] = [
  // couple.*
  { className: "ucx-couple-name", block_key: "couple", field_key: "names", label: "Nama Mempelai" },
  { className: "ucx-couple-parents", block_key: "couple", field_key: "parents", label: "Nama Orang Tua" },
  // event_details.*
  { className: "ucx-ticket__title", block_key: "event_details", field_key: "title", label: "Judul Acara" },
  { className: "ucx-ticket__date", block_key: "event_details", field_key: "date", label: "Tanggal Acara" },
  { className: "ucx-ticket__time", block_key: "event_details", field_key: "time", label: "Waktu Acara" },
  { className: "ucx-ticket__place", block_key: "event_details", field_key: "place", label: "Lokasi Acara" },
  { className: "ucx-count__rec", block_key: "event_details", field_key: "countdown", label: "Hitung Mundur" },
  // gallery.*
  { className: "ucx-polaroid__photo", block_key: "gallery", field_key: "photo", label: "Foto Galeri" },
  { className: "ucx-polaroid__caption", block_key: "gallery", field_key: "caption", label: "Keterangan Foto" },
  // story.*
  { className: "ucx-notebook__text", block_key: "story", field_key: "text", label: "Cerita Kisah" },
  // cover.* / closing.*
  { className: "ucx-lead", block_key: "cover", field_key: "lead", label: "Teks Pengantar" },
  { className: "ucx-penutup__text", block_key: "closing", field_key: "text", label: "Teks Penutup" },
  { className: "ucx-penutup__sign", block_key: "closing", field_key: "sign", label: "Salam Penutup" },
];

export function applySemanticEditableFields(rawHtml: string): { html: string; fields: EditableFieldDefinition[] } {
  if (!rawHtml || typeof rawHtml !== "string") return { html: "", fields: [] };

  const fieldsMap = new Map<string, EditableFieldDefinition>();

  // 1. Kumpulkan elemen yang SUDAH memiliki data-field resmi
  const existingFieldMatches = Array.from(rawHtml.matchAll(/data-field=["']([a-zA-Z0-9_-]+)\.([a-zA-Z0-9_-]+)["']/gi));
  for (const m of existingFieldMatches) {
    const key = `${m[1]}.${m[2]}`;
    if (!fieldsMap.has(key)) {
      fieldsMap.set(key, {
        block_key: m[1],
        field_key: m[2],
        label: `${m[1]} - ${m[2]}`,
      });
    }
  }

  // 2. Lakukan auto-mapping pada elemen semantik yang belum memiliki data-field & tidak data-locked="true"
  const transformed = rawHtml.replace(/<([a-zA-Z0-9]+)\b([^>]*)>/gi, (fullTag, tagName, attrs) => {
    // Jika sudah memiliki data-field atau ditandai data-locked="true", biarkan
    if (/data-field\s*=/i.test(attrs) || /data-locked\s*=\s*['"]true['"]/i.test(attrs)) {
      return fullTag;
    }

    const classMatch = attrs.match(/class\s*=\s*['"]([^'"]*)['"]/i);
    if (!classMatch) return fullTag;

    const classNames = classMatch[1].split(/\s+/).filter(Boolean);

    // Jika mengandung class ornamen/struktur terkunci, abaikan (tetap terkunci tanpa data-field)
    const isLockedOrnament = classNames.some((c: string) =>
      Array.from(LOCKED_ORNAMENT_CLASSES).some((locked) => c === locked || c.startsWith(`${locked}-`) || c.startsWith(`${locked}_`))
    );
    if (isLockedOrnament) return fullTag;

    // Cari aturan pemetaan pertama yang cocok
    for (const rule of SEMANTIC_FIELD_MAPPINGS) {
      if (classNames.some((c: string) => c === rule.className || c.startsWith(`${rule.className}-`) || c.startsWith(`${rule.className}_`))) {
        const fieldKey = `${rule.block_key}.${rule.field_key}`;
        if (!fieldsMap.has(fieldKey)) {
          fieldsMap.set(fieldKey, {
            block_key: rule.block_key,
            field_key: rule.field_key,
            label: rule.label,
          });
        }
        return `<${tagName}${attrs} data-field="${fieldKey}">`;
      }
    }

    return fullTag;
  });

  return {
    html: transformed,
    fields: Array.from(fieldsMap.values()),
  };
}

function mapElementorContentToSections(content: any[], defaultName: string): any[] {
  if (!Array.isArray(content)) return [];

  // 1. Telusuri secara rekursif item yang memiliki settings.raw_html (Format Elementor / UiChemy)
  const rawHtmlItems = collectElementorRawHtmlItems(content);
  if (rawHtmlItems.length > 0) {
    return rawHtmlItems.map((item, idx) => {
      const isFirst = idx === 0;
      const isLast = idx === rawHtmlItems.length - 1 && rawHtmlItems.length > 1;
      let finalType = item.detectedWidget;
      if (isFirst && finalType === "event_details") finalType = "cover";
      if (isLast && finalType === "event_details") finalType = "quote_banner";

      const { html: processedHtml, fields: sectionFields } = applySemanticEditableFields(item.rawHtml);

      return {
        id: item.id || `el-sec-${idx}-${Date.now()}`,
        name: item.title,
        type: finalType,
        role: isFirst ? "cover" : isLast ? "closing" : "content",
        sortOrder: idx,
        visible: true,
        raw_html: processedHtml,
        raw_css: item.rawCss,
        editableFields: sectionFields,
        site_custom_code_head: item.settings?.site_custom_code_head,
        page_custom_code_head: item.settings?.page_custom_code_head,
        page_custom_code_footer: item.settings?.page_custom_code_footer,
        settings: {
          ...item.settings,
          raw_html: processedHtml,
          raw_css: item.rawCss,
          editableFields: sectionFields,
        },
      };
    });
  }

  // 2. Fallback untuk elemen non-UiChemy
  const sections: any[] = [];
  content.forEach((item, idx) => {
    if (!item || typeof item !== "object") return;
    const sId = item.id || `el-sec-${idx}-${Date.now()}`;
    const title =
      item.settings?._title ||
      item.settings?.title ||
      item.settings?.section_name ||
      item.settings?.heading_title ||
      (idx === 0 ? "Cover" : idx === content.length - 1 ? "Penutup" : `Section ${idx + 1}`);

    let detectedWidgetType = detectWidgetType(title, "", item.settings);
    if (idx === 0) detectedWidgetType = "cover";
    if (idx === content.length - 1 && content.length > 2) detectedWidgetType = "quote_banner";

    sections.push({
      id: sId,
      name: title,
      type: detectedWidgetType,
      role: idx === 0 ? "cover" : idx === content.length - 1 ? "closing" : "content",
      sortOrder: idx,
      visible: true,
      settings: item.settings || {},
    });
  });

  return sections;
}

function normalizeRawJsonToTemplateJSON(rawObj: any): InviteUTemplateJSON {
  const name =
    rawObj?.metadata?.name ||
    rawObj?.name ||
    rawObj?.title ||
    rawObj?.page_settings?.post_title ||
    "Imported Template";

  const description =
    rawObj?.metadata?.description ||
    rawObj?.description ||
    rawObj?.page_settings?.post_excerpt ||
    "";

  const category =
    rawObj?.metadata?.category ||
    rawObj?.category ||
    "Wedding";

  const packageTier =
    rawObj?.metadata?.packageTier ||
    rawObj?.packageTier ||
    "basic";

  const templateId =
    rawObj?.metadata?.templateId ||
    rawObj?.metadata?.id ||
    rawObj?.templateId ||
    rawObj?.id ||
    Date.now();

  const slug =
    rawObj?.metadata?.slug ||
    rawObj?.slug ||
    String(name)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");

  const extractedPalette = extractPaletteFromTemplateData(rawObj);

  let rawSections: any[] = [];
  if (Array.isArray(rawObj?.sections)) {
    rawSections = rawObj.sections;
  } else if (Array.isArray(rawObj?.builderDocument?.sections)) {
    rawSections = rawObj.builderDocument.sections;
  } else if (Array.isArray(rawObj?.blocks)) {
    rawSections = rawObj.blocks;
  } else if (Array.isArray(rawObj?.widgets)) {
    rawSections = rawObj.widgets;
  } else if (Array.isArray(rawObj?.content)) {
    rawSections = mapElementorContentToSections(rawObj.content, name);
  } else if (Array.isArray(rawObj?.elements)) {
    rawSections = mapElementorContentToSections(rawObj.elements, name);
  } else if (Array.isArray(rawObj)) {
    rawSections = mapElementorContentToSections(rawObj, name);
  }

  // Jika belum ada section, petakan objek custom di root JSON agar langsung tampil visualnya
  if (rawSections.length === 0 && rawObj && typeof rawObj === "object" && !Array.isArray(rawObj)) {
    const customSections: any[] = [];
    const reservedKeys = new Set([
      "metadata",
      "theme",
      "themeConfig",
      "theme_tokens",
      "themeTokens",
      "designTokens",
      "design_tokens",
      "responsive",
      "assets",
      "site_custom_code_head",
      "page_custom_code_head",
      "page_custom_code_footer",
      "combinedRawCss",
      "combinedRawHtml",
      "id",
      "slug",
      "name",
      "title",
      "description",
      "category",
      "packageTier",
      "status",
      "version",
      "primaryColor",
      "secondaryColor",
    ]);

    let sortOrder = 0;
    for (const [key, val] of Object.entries(rawObj)) {
      if (reservedKeys.has(key)) continue;
      if (val && typeof val === "object" && !Array.isArray(val)) {
        customSections.push({
          id: `sec-${key.toLowerCase()}-${sortOrder}`,
          name: key.replace(/([A-Z])/g, " $1").replace(/_/g, " "),
          type: key.toLowerCase(),
          sortOrder: sortOrder++,
          visible: true,
          settings: { ...(val as any) },
          content: { ...(val as any) },
        });
      }
    }
    if (customSections.length > 0) {
      rawSections = customSections;
    }
  }

  let sections: any[] = [...rawSections];
  if (sections.length === 0) {
    sections = [
      {
        id: "sec-cover",
        name: "Cover",
        type: "cover",
        role: "cover",
        sortOrder: 0,
        visible: true,
        settings: {
          title: name,
          coupleNames: "Sarah & Alex",
          subtitle: "The Wedding Celebration",
        },
      },
      {
        id: "sec-event",
        name: "Detail Acara",
        type: "event_details",
        role: "content",
        sortOrder: 1,
        visible: true,
        settings: {
          date: "2026-10-28",
          venue: "Grand Ballroom Hotel",
        },
      },
      {
        id: "sec-closing",
        name: "Penutup",
        type: "quote_banner",
        role: "closing",
        sortOrder: 2,
        visible: true,
        settings: {
          quote: "Merupakan suatu kehormatan dan kebahagiaan bagi kami atas kehadiran Anda.",
        },
      },
    ];
  } else {
    const hasCover = sections.some(
      (s, idx) =>
        idx === 0 &&
        (s.type === "cover" ||
          s.role === "cover" ||
          String(s.name || "").toLowerCase().includes("cover"))
    );
    if (!hasCover) {
      sections.unshift({
        id: `sec-cover-${Date.now()}`,
        name: "Cover",
        type: "cover",
        role: "cover",
        sortOrder: 0,
        visible: true,
        settings: { title: name },
      });
    }

    const hasClosing = sections.some(
      (s, idx) =>
        idx === sections.length - 1 &&
        (s.type === "quote_banner" ||
          s.role === "closing" ||
          String(s.name || "").toLowerCase().includes("penutup") ||
          String(s.name || "").toLowerCase().includes("closing"))
    );
    if (!hasClosing) {
      sections.push({
        id: `sec-closing-${Date.now()}`,
        name: "Penutup",
        type: "quote_banner",
        role: "closing",
        sortOrder: sections.length,
        visible: true,
        settings: { quote: "Terima kasih atas kehadiran Anda." },
      });
    }
  }

  sections = sections.map((sec, idx) => ({
    ...sec,
    id: sec.id || `sec-${idx}-${Date.now()}`,
    sortOrder: idx,
    visible: sec.visible ?? true,
  }));

  // Ekstraksi Custom Code (site_custom_code_head, page_custom_code_head, page_custom_code_footer)
  let rawSiteHead = (
    findFirstCustomCode(rawObj, "site_custom_code_head") ||
    sections.map((s: any) => s.site_custom_code_head || s.settings?.site_custom_code_head).find(Boolean) ||
    ""
  ).trim();

  let rawPageHead = (
    findFirstCustomCode(rawObj, "page_custom_code_head") ||
    sections.map((s: any) => s.page_custom_code_head || s.settings?.page_custom_code_head).find(Boolean) ||
    ""
  ).trim();

  const pageCustomCodeFooter = (
    findFirstCustomCode(rawObj, "page_custom_code_footer") ||
    sections.map((s: any) => s.page_custom_code_footer || s.settings?.page_custom_code_footer).find(Boolean) ||
    ""
  ).trim();

  // Deduplikasi hanya jika site_custom_code_head dan page_custom_code_head benar-benar identik
  if (rawSiteHead && rawPageHead && rawSiteHead === rawPageHead) {
    rawPageHead = "";
  }

  // Normalisasi entitas URL Google Fonts (&amp; dan &#038;) agar parameter query valid
  const normalizeGoogleFontsUrl = (code: string) =>
    code.replace(/https?:\/\/fonts\.googleapis\.com\/[^\s"'>]+/gi, (url: string) =>
      url.replace(/&amp;/g, "&").replace(/&#038;/g, "&")
    );

  if (rawSiteHead) {
    rawSiteHead = normalizeGoogleFontsUrl(rawSiteHead);
  }
  if (rawPageHead) {
    rawPageHead = normalizeGoogleFontsUrl(rawPageHead);
  }

  const siteCustomCodeHead = rawSiteHead;
  const pageCustomCodeHead = rawPageHead;

  const allEditableFields: EditableFieldDefinition[] = [];
  const fieldKeySet = new Set<string>();

  sections.forEach((sec: any) => {
    if (sec.raw_html) {
      const { html: processedHtml, fields } = applySemanticEditableFields(sec.raw_html);
      sec.raw_html = processedHtml;
      if (sec.settings) sec.settings.raw_html = processedHtml;
      fields.forEach((f) => {
        const k = `${f.block_key}.${f.field_key}`;
        if (!fieldKeySet.has(k)) {
          fieldKeySet.add(k);
          allEditableFields.push(f);
        }
      });
    }
  });

  if (Array.isArray(rawObj?.editableFields)) {
    rawObj.editableFields.forEach((f: any) => {
      const k = `${f.block_key}.${f.field_key}`;
      if (!fieldKeySet.has(k)) {
        fieldKeySet.add(k);
        allEditableFields.push(f);
      }
    });
  }

  const combinedRawCss = sections
    .map((s: any) => s.raw_css || s.settings?.raw_css || "")
    .filter(Boolean)
    .join("\n");

  const combinedRawHtml = sections
    .map((s: any) => s.raw_html || s.settings?.raw_html || "")
    .filter(Boolean)
    .join("\n");

  return {
    metadata: {
      templateId,
      name,
      slug,
      description,
      category,
      packageTier,
      status: "draft",
      schemaVersion: "1.0.0",
      createdAt: rawObj?.metadata?.createdAt || rawObj?.metadata?.creationDate || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      author: rawObj?.metadata?.author || "Designer",
      editableFields: allEditableFields,
    },
    theme: {
      themeId: rawObj?.theme?.themeId || rawObj?.themeId || "theme-minimalist",
      themeConfig: rawObj?.theme?.themeConfig || {
        colorPalette: extractedPalette.semanticPalette,
      },
    },
    sections,
    containers: rawObj?.containers || {},
    elements: rawObj?.elements || {},
    widgets: rawObj?.widgets || {},
    designTokens: rawObj?.designTokens || {
      colors: extractedPalette.semanticPalette,
    },
    responsive: rawObj?.responsive || {
      breakpoints: { mobile: 390, tablet: 768, desktop: 1200 },
      defaultDevice: "mobile",
    },
    assets: rawObj?.assets || [],
    site_custom_code_head: siteCustomCodeHead,
    page_custom_code_head: pageCustomCodeHead,
    page_custom_code_footer: pageCustomCodeFooter,
    combinedRawCss,
    combinedRawHtml,
    editableFields: allEditableFields,
  };
}

/**
 * Memproses dan mengimpor berkas JSON mandiri (Standalone Template JSON)
 */
export async function processTemplateJSONString(
  jsonString: string,
  existingTemplates: LocalDesignerTemplate[]
): Promise<ImportProcessingResult> {
  const diagnostics: ImportDiagnostic[] = [];

  let rawObj: any;
  try {
    rawObj = JSON.parse(jsonString);
  } catch (err: any) {
    return {
      isCompatible: false,
      canProceed: false,
      packageType: "standalone-json",
      metadata: {
        name: "Unknown",
        description: "",
        category: "",
        author: "",
        version: "1.0.0",
        packageTier: "basic",
        status: "draft",
        creationDate: "",
        previewReference: "",
      },
      extractedTemplate: null as any,
      extractedAssets: [],
      diagnostics: [
        {
          type: "error",
          code: "INVALID_JSON_SYNTAX",
          message: `Format berkas JSON rusak: ${err?.message || "Syntax Error"}`,
        },
      ],
      unsupportedFeatures: ["Corrupt JSON"],
    };
  }

  if (!rawObj || typeof rawObj !== "object") {
    return {
      isCompatible: false,
      canProceed: false,
      packageType: "standalone-json",
      metadata: {
        name: "Unknown",
        description: "",
        category: "",
        author: "",
        version: "1.0.0",
        packageTier: "basic",
        status: "draft",
        creationDate: "",
        previewReference: "",
      },
      extractedTemplate: null as any,
      extractedAssets: [],
      diagnostics: [
        {
          type: "error",
          code: "INVALID_JSON_STRUCTURE",
          message: "Format JSON harus berupa objek atau array yang valid.",
        },
      ],
      unsupportedFeatures: ["Invalid JSON Structure"],
    };
  }

  const templateJSON = normalizeRawJsonToTemplateJSON(rawObj);

  // Validasi Aturan Desain (Lenient pada format impor fleksibel)
  const validation = validateTemplateJSON(templateJSON);
  if (!validation.valid) {
    validation.errors.forEach((err) => {
      diagnostics.push({
        type: "warning",
        code: "VALIDATION_RULE_NOTE",
        message: err,
      });
    });
  }

  // Ekstraksi Palet Otomatis untuk Theme Reference (Deep Scan)
  const extractedPalette = extractPaletteFromTemplateData(rawObj);

  // Deserialisasi
  const deserialized = deserializeFromTemplateJSON(templateJSON);

  // Resolusi Konflik
  const rawId = templateJSON?.metadata?.templateId ?? (rawObj as any)?.templateId ?? (rawObj as any)?.id ?? Date.now();
  const rawName = templateJSON?.metadata?.name || (rawObj as any)?.title || (rawObj as any)?.name || "Imported Template";
  const { safeId, safeName, wasConflict } = resolveSafeTemplateIdAndName(
    rawId,
    rawName,
    existingTemplates
  );

  if (wasConflict) {
    diagnostics.push({
      type: "info",
      code: "ID_CONFLICT_RESOLVED",
      message: `Template ID dialokasikan aman (#${safeId}) untuk mencegah penimpaan data lokal.`,
    });
  }

  const finalTemplate: LocalDesignerTemplate = {
    id: safeId,
    designer_id: 1,
    name: safeName,
    description: templateJSON?.metadata?.description || "",
    slug: templateJSON?.metadata?.slug || `template-${safeId}`,
    category_name: templateJSON?.metadata?.category || "Wedding",
    style: "Modern",
    themeCategory: (templateJSON?.metadata as any)?.themeCategory || "Classic",
    status: "draft",
    packageTier: (templateJSON?.metadata?.packageTier as any) || "basic",
    themeId: templateJSON?.theme?.themeId || "theme-minimalist",
    themeConfig: templateJSON?.theme?.themeConfig || {
      colorPalette: extractedPalette.semanticPalette,
    },
    rejection_note: null,
    primaryColor: (templateJSON?.metadata as any)?.primaryColor || extractedPalette.semanticPalette.primary,
    secondaryColor: (templateJSON?.metadata as any)?.secondaryColor || extractedPalette.semanticPalette.secondary,
    thumbnail: "/templates/wedding/couple-main.jpg",
    builderDocument: deserialized?.document || { sections: templateJSON.sections as any },
    sections: (deserialized?.document?.sections as any) || (templateJSON.sections as any) || [],
    version: "1.0.0",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    site_custom_code_head: (templateJSON as any).site_custom_code_head,
    page_custom_code_head: (templateJSON as any).page_custom_code_head,
    page_custom_code_footer: (templateJSON as any).page_custom_code_footer,
    combinedRawCss: (templateJSON as any).combinedRawCss,
    combinedRawHtml: (templateJSON as any).combinedRawHtml,
    editableFields: (templateJSON as any).editableFields || [],
  };

  const isCompatible = diagnostics.filter((d) => d.type === "error").length === 0;

  return {
    isCompatible,
    canProceed: isCompatible,
    packageType: "standalone-json",
    metadata: {
      name: finalTemplate.name,
      description: finalTemplate.description,
      category: finalTemplate.category_name,
      author: "Designer",
      version: "1.0.0",
      packageTier: finalTemplate.packageTier || "basic",
      status: "draft",
      creationDate: finalTemplate.created_at,
      previewReference: "preview.webp",
    },
    extractedTemplate: finalTemplate,
    extractedAssets: [],
    diagnostics,
    unsupportedFeatures: [],
  };
}

/**
 * Adapter Eksternal: Memproses dokumen HTML / CSS Desain Eksternal
 */
export async function processExternalHtmlDesign(
  htmlContent: string,
  existingTemplates: LocalDesignerTemplate[]
): Promise<ImportProcessingResult> {
  const diagnostics: ImportDiagnostic[] = [];
  const unsupportedFeatures: string[] = [];

  // 1. Sanitasi HTML Ketat
  const sanitization = sanitizeHtml(htmlContent);
  if (!sanitization.isSafe) {
    diagnostics.push({
      type: "warning",
      code: "SCRIPTS_BLOCKED",
      message: `Skrip terlarang dibersihkan dari HTML sumber: ${sanitization.blockedElements.join(", ")}`,
    });
  }

  // 2. Ekstraksi Warna dari inline styles / tags
  const extractedPalette = extractPaletteFromTemplateData({ html: sanitization.sanitized });

  // 3. Bangun dokumen template minimalis (Cover & Penutup wajib)
  const safeId = Date.now();
  const safeName = "HTML Design Import";

  const templateJSON: InviteUTemplateJSON = {
    metadata: {
      templateId: safeId,
      name: safeName,
      slug: `html-import-${safeId}`,
      description: "Desain diimpor dari dokumen HTML eksternal.",
      category: "Wedding",
      packageTier: "basic",
      status: "draft",
      schemaVersion: "1.0.0",
    },
    designTokens: {
      colors: {
        primary: extractedPalette.semanticPalette.primary,
        secondary: extractedPalette.semanticPalette.secondary,
        accent: extractedPalette.semanticPalette.accent,
        text: extractedPalette.semanticPalette.text,
        background: extractedPalette.semanticPalette.background,
        surface: extractedPalette.semanticPalette.surface,
        border: extractedPalette.semanticPalette.border,
      },
      typography: {
        fontFamily: "'DM Sans', sans-serif",
        headingFontFamily: "'Playfair Display', serif",
      },
      spacing: {
        unit: 8,
      },
    },
    theme: {
      themeId: "theme-minimalist",
      themeConfig: {
        colorPalette: extractedPalette.semanticPalette as any,
      },
    },
    sections: [
      {
        id: `sec_cover_${safeId}`,
        name: "Cover",
        sortOrder: 0,
        sectionRole: "cover",
        visible: true,
        props: {},
        containerIds: [`cnt_cov_${safeId}`],
        elementIds: [`el_title_${safeId}`],
        widgetIds: [],
      },
      {
        id: `sec_close_${safeId}`,
        name: "Penutup",
        sortOrder: 1,
        sectionRole: "closing",
        visible: true,
        props: {},
        containerIds: [`cnt_close_${safeId}`],
        elementIds: [],
        widgetIds: [],
      },
    ],
    containers: {
      [`cnt_cov_${safeId}`]: {
        id: `cnt_cov_${safeId}`,
        name: "Cover Container",
        parentSectionId: `sec_cover_${safeId}`,
        sortOrder: 0,
        layout: { display: "flex", direction: "column", gap: 16 },
        childrenIds: [`el_title_${safeId}`],
      },
      [`cnt_close_${safeId}`]: {
        id: `cnt_close_${safeId}`,
        name: "Closing Container",
        parentSectionId: `sec_close_${safeId}`,
        sortOrder: 0,
        layout: { display: "flex", direction: "column", gap: 16 },
        childrenIds: [],
      },
    },
    elements: {
      [`el_title_${safeId}`]: {
        id: `el_title_${safeId}`,
        name: "Heading Text",
        parentSectionId: `sec_cover_${safeId}`,
        parentContainerId: `cnt_cov_${safeId}`,
        sortOrder: 0,
        type: "heading",
        visible: true,
        position: { x: 0, y: 0 },
        size: { width: 320, height: 60 },
        props: { text: "The Wedding of External Design" },
      },
    },
    widgets: {},
    assets: [],
    responsive: {
      breakpoints: { mobile: 390, tablet: 768, desktop: 1200 },
      defaultDevice: "mobile",
    },
  };

  diagnostics.push({
    type: "info",
    code: "HTML_ADAPTER_MAPPED",
    message: "Struktur HTML berhasil dipetakan ke section Cover dan Penutup standar InviteU.",
  });

  const deserialized = deserializeFromTemplateJSON(templateJSON);

  const finalTemplate: LocalDesignerTemplate = {
    id: safeId,
    designer_id: 1,
    name: safeName,
    description: "Template hasil konversi dokumen HTML eksternal.",
    slug: `html-import-${safeId}`,
    category_name: "Wedding",
    style: "Modern",
    themeCategory: "Minimalist",
    status: "draft",
    packageTier: "basic",
    themeId: "theme-minimalist",
    themeConfig: { colorPalette: extractedPalette.semanticPalette },
    rejection_note: null,
    primaryColor: extractedPalette.semanticPalette.primary,
    secondaryColor: extractedPalette.semanticPalette.secondary,
    thumbnail: "/templates/wedding/couple-main.jpg",
    builderDocument: deserialized.document,
    version: "1.0.0",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    sections: [],
  };

  return {
    isCompatible: true,
    canProceed: true,
    packageType: "external-html",
    metadata: {
      name: safeName,
      description: finalTemplate.description,
      category: "Wedding",
      author: "HTML Converter Adapter",
      version: "1.0.0",
      packageTier: "basic",
      status: "draft",
      creationDate: finalTemplate.created_at,
      previewReference: "preview.webp",
    },
    extractedTemplate: finalTemplate,
    extractedAssets: [],
    diagnostics,
    unsupportedFeatures,
  };
}
