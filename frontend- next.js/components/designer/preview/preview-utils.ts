import { LocalDesignerTemplate, EditableFieldDefinition } from "@/app/(designer)/designer/DesignerTemplatesContext";

export interface PhotoTransform {
  x: number;
  y: number;
  scale: number;
  fit?: "cover" | "contain";
}

export const DEFAULT_PHOTO_TRANSFORM: PhotoTransform = {
  x: 50,
  y: 50,
  scale: 1,
  fit: "cover",
};

export function normalizePhotoTransform(raw?: Partial<PhotoTransform> | null): PhotoTransform {
  const x =
    typeof raw?.x === "number" && Number.isFinite(raw.x)
      ? Math.max(0, Math.min(100, Math.round(raw.x * 10) / 10))
      : 50;
  const y =
    typeof raw?.y === "number" && Number.isFinite(raw.y)
      ? Math.max(0, Math.min(100, Math.round(raw.y * 10) / 10))
      : 50;
  const scale =
    typeof raw?.scale === "number" && Number.isFinite(raw.scale)
      ? Math.max(0.5, Math.min(3, Math.round(raw.scale * 100) / 100))
      : 1;
  const fit: "cover" | "contain" = raw?.fit === "contain" ? "contain" : "cover";
  return { x, y, scale, fit };
}

export interface PreviewSimulationOptions {
  simulationData?: Record<string, string>;
  photoOverrides?: Record<string, string>;
  photoTransforms?: Record<string, PhotoTransform>;
  mapOverrides?: Record<string, string>;
  videoGreetingMode?: "disabled" | "watermark" | "active";
  audioUrl?: string;
  backgroundMusic?: {
    title?: string;
    url?: string;
    size?: number;
  };
  interactiveContentEditing?: boolean;
  disableBuiltInAudio?: boolean;
  lockedSlotKeys?: string[];
}

export interface TemplatePhotoSlot {
  slotKey: string;
  label: string;
  sectionContext: string;
  currentSrc?: string;
  tagName: string;
  originalFieldKey?: string;
}

export interface TemplateTextSlot {
  slotKey: string;
  label: string;
  defaultValue: string;
  tagName: string;
  sectionContext: string;
  originalFieldKey?: string;
}

export interface TemplateMapSlot {
  slotKey: string;
  label: string;
  defaultUrl: string;
  tagName: string;
  sectionContext: string;
  originalFieldKey?: string;
}

export interface StructuredEditableField extends EditableFieldDefinition {
  type: "text" | "image";
  defaultValue?: string;
}

/**
 * Ambil HTML kanonik template (sama persis antara deteksi slot & render preview, tanpa menggandakan combinedRawHtml + sections)
 */
function getCanonicalTemplateHtml(template: LocalDesignerTemplate | null | undefined): string {
  if (!template) return "";
  if (typeof template.combinedRawHtml === "string" && template.combinedRawHtml.trim().length > 0) {
    return template.combinedRawHtml;
  }
  return (template.sections || [])
    .map((s: any) => s.raw_html || s.settings?.raw_html || "")
    .filter(Boolean)
    .join("\n")
    .trim();
}

/**
 * Cek apakah template merupakan hasil impor Elementor / UiChemy yang memiliki raw_html
 */
export function hasElementorRawHtml(template: LocalDesignerTemplate | null | undefined): boolean {
  return getCanonicalTemplateHtml(template).length > 0;
}

function decodeHtmlEntities(str: string): string {
  return str
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .replace(/&nbsp;/g, " ")
    .trim();
}

function classifySectionToken(raw: string): string | null {
  const val = raw.toLowerCase();
  if (val.includes("rsvp") || val.includes("guestbook") || val.includes("ucapan") || val.includes("wish") || val.includes("konfirmasi")) return "rsvp";
  if (val.includes("gift") || val.includes("hadiah") || val.includes("amplop") || val.includes("bank")) return "gift";
  if (val.includes("story") || val.includes("kisah") || val.includes("timeline")) return "story";
  if (val.includes("countdown") || val.includes("hitung")) return "countdown";
  if (val.includes("salam") || val.includes("opening") || val.includes("pembuka") || val.includes("quote")) return "opening";
  if (val.includes("cover") || val.includes("hero") || val.includes("sampul")) return "cover";
  if (val.includes("couple") || val.includes("mempelai") || val.includes("pengantin") || val.includes("bride") || val.includes("groom")) return "couple";
  if (val.includes("event") || val.includes("acara") || val.includes("waktu") || val.includes("tempat") || val.includes("ticket") || val.includes("resepsi") || val.includes("akad") || val.includes("jadwal")) return "event";
  if (val.includes("galeri") || val.includes("gallery") || val.includes("mosaic")) return "gallery";
  if (val.includes("closing") || val.includes("penutup") || val.includes("footer")) return "closing";
  return null;
}

function determineSectionAtOffset(doc: string, offset: number, textSnippet = ""): string {
  const prefix = doc.slice(0, offset);

  // 1. Check explicit DB section marker (<!-- inviteu-section:KEY -->) injected from template_sections
  const markerMatches = [...prefix.matchAll(/<!--\s*inviteu-section:([a-z0-9_-]+)\s*-->/gi)];
  const markerSec = markerMatches.length > 0 ? markerMatches[markerMatches.length - 1][1].toLowerCase() : null;

  // Within a combined Gift+RSVP section (e.g. ucx-hadiah containing ucx-rsvp form), split RSVP fields cleanly
  if (markerSec === "gift") {
    const markerIdx = prefix.lastIndexOf(`inviteu-section:${markerSec}`);
    const afterMarker = prefix.slice(markerIdx).toLowerCase();
    const lowerText = textSnippet.toLowerCase();
    if (
      afterMarker.includes("ucx-rsvp") ||
      afterMarker.includes("konfirmasi kehadiran") ||
      lowerText.includes("konfirmasi kehadiran") ||
      lowerText.includes("tulis ucapan") ||
      lowerText === "hadir" ||
      lowerText === "tidak hadir"
    ) {
      return "rsvp";
    }
  }
  if (markerSec) return markerSec;

  // 2. Check nearest enclosing <section ...> opening tag (most accurate DOM boundary)
  const sectionMatches = [...prefix.matchAll(/<section\b([^>]*)>/gi)];
  if (sectionMatches.length > 0) {
    const lastSecAttrs = sectionMatches[sectionMatches.length - 1][1];
    const secFromTag = classifySectionToken(lastSecAttrs);
    if (secFromTag) {
      if (secFromTag === "gift") {
        const lastSecPos = sectionMatches[sectionMatches.length - 1].index ?? 0;
        const withinSec = prefix.slice(lastSecPos).toLowerCase();
        const lowerText = textSnippet.toLowerCase();
        if (
          withinSec.includes("ucx-rsvp") ||
          withinSec.includes("konfirmasi kehadiran") ||
          lowerText.includes("konfirmasi kehadiran") ||
          lowerText.includes("tulis ucapan")
        ) {
          return "rsvp";
        }
      }
      return secFromTag;
    }
  }

  // 3. Fallback: scan nearest class/id attributes before offset
  const chunk = doc.slice(Math.max(0, offset - 1800), offset).toLowerCase();
  const matches = [...chunk.matchAll(/(?:class|id)=["']([^"']*)["']/g)];
  for (let i = matches.length - 1; i >= 0; i--) {
    const found = classifySectionToken(matches[i][1]);
    if (found) return found;
  }

  // 4. Last-resort text heuristic only if no HTML section/class context exists
  const lowerText = textSnippet.toLowerCase();
  if (lowerText.includes("rsvp") || lowerText.includes("konfirmasi kehadiran") || lowerText.includes("buku tamu")) return "rsvp";
  if (lowerText.includes("hadiah") || lowerText.includes("amplop") || lowerText.includes("rekening") || lowerText.includes("bank ")) return "gift";
  return "cover";
}

function formatTextSlotLabel(section: string, idx: number, text: string): string {
  let secLabel = "Teks";
  switch (section) {
    case "cover": secLabel = "Sampul"; break;
    case "opening": secLabel = "Pembuka"; break;
    case "couple": secLabel = "Mempelai"; break;
    case "event": secLabel = "Acara"; break;
    case "countdown": secLabel = "Hitung Mundur"; break;
    case "story": secLabel = "Kisah Cinta"; break;
    case "gallery": secLabel = "Galeri"; break;
    case "rsvp": secLabel = "RSVP"; break;
    case "gift": secLabel = "Hadiah"; break;
    case "closing": secLabel = "Penutup"; break;
  }
  const clean = text.replace(/\s+/g, " ").trim();
  const snippet = clean.length > 25 ? clean.slice(0, 25) + "…" : clean;
  return `${secLabel} ${idx}: "${snippet}"`;
}

/**
 * Deteksi dan beri tag data-text-slot pada seluruh slot teks nyata di HTML template
 */
export function detectAndTagTextSlots(html: string): { html: string; slots: TemplateTextSlot[] } {
  if (!html || typeof html !== "string") return { html: "", slots: [] };

  const slotsWithOrder: Array<TemplateTextSlot & { _order: number }> = [];
  let slotIndex = 1;

  const IGNORE_TAGS = ["script", "style", "svg", "audio", "video", "button", "iframe", "noscript", "canvas"];
  const IGNORE_CLASSES = ["inviteu-", "ucx-tape", "ucx-ticket__perf", "ucx-ticket__notch", "ucx-ticket__admit"];

  // Tahap 1: Pindai blok teks utama (h1..h6, p, blockquote) yang tidak membungkus tag blok lain
  const blockRegex = /<(h[1-6]|p|blockquote)\b([^>]*?)>([\s\S]*?)<\/\1>/gi;
  let taggedHtml = html.replace(blockRegex, (fullMatch, tagName, attrs, innerContent, offset) => {
    if (/<(?:h[1-6]|p|div|section)\b/i.test(innerContent)) return fullMatch;
    if (attrs.includes("data-photo-slot")) return fullMatch;

    const classMatch = attrs.match(/class=["']([^"']*)["']/i);
    const idMatch = attrs.match(/id=["']([^"']*)["']/i);
    const combinedClass = `${classMatch ? classMatch[1] : ""} ${idMatch ? idMatch[1] : ""}`.toLowerCase();
    if (IGNORE_CLASSES.some((cls) => combinedClass.includes(cls))) return fullMatch;

    const rawText = innerContent.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
    if (!rawText || rawText.length === 0) return fullMatch;
    if (/^[0-9\s.,;:\-_/\\#()]+$/.test(rawText) && rawText.length <= 2) return fullMatch;

    const existingTextSlot = attrs.match(/data-text-slot=["']([^"']*)["']/i);
    const existingField = attrs.match(/data-field=["']([^"']*)["']/i);
    const slotKey = existingTextSlot ? existingTextSlot[1] : (existingField ? existingField[1] : `text_${slotIndex}`);

    const decoded = decodeHtmlEntities(rawText);
    const section = determineSectionAtOffset(html, offset, decoded);

    if (!slotsWithOrder.some((s) => s.slotKey === slotKey)) {
      slotsWithOrder.push({
        slotKey,
        label: formatTextSlotLabel(section, slotIndex, decoded),
        defaultValue: decoded,
        tagName: tagName.toLowerCase(),
        sectionContext: section,
        originalFieldKey: existingField ? existingField[1] : undefined,
        _order: offset,
      });
      slotIndex++;
    }

    if (existingTextSlot) return fullMatch;
    return `<${tagName}${attrs} data-text-slot="${slotKey}">${innerContent}</${tagName}>`;
  });

  // Tahap 2: Pindai tag leaf teks yang tersisa (span, div, a, li, label) yang belum berada di dalam data-text-slot
  const leafRegex = /<(span|div|a|li|label)\b([^>]*?)>([^<]*(?:<(?:br|b|i|em|strong|u)\b[^>]*>[^<]*)*)<\/\1>/gi;
  taggedHtml = taggedHtml.replace(leafRegex, (fullMatch, tagName, attrs, innerContent, offset) => {
    if (attrs.includes("data-text-slot") || attrs.includes("data-photo-slot")) return fullMatch;

    const lowerTag = tagName.toLowerCase();
    if (IGNORE_TAGS.includes(lowerTag)) return fullMatch;

    const classMatch = attrs.match(/class=["']([^"']*)["']/i);
    const idMatch = attrs.match(/id=["']([^"']*)["']/i);
    const combinedClass = `${classMatch ? classMatch[1] : ""} ${idMatch ? idMatch[1] : ""}`.toLowerCase();
    if (IGNORE_CLASSES.some((cls) => combinedClass.includes(cls))) return fullMatch;

    if (["div", "a"].includes(lowerTag)) {
      if (
        combinedClass.includes("photo") ||
        combinedClass.includes("image") ||
        combinedClass.includes("avatar") ||
        combinedClass.includes("bg") ||
        /style=["'][^"']*background/i.test(attrs)
      ) {
        return fullMatch;
      }
    }

    const rawText = innerContent.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
    if (!rawText || rawText.length === 0) return fullMatch;
    if (/^[0-9\s.,;:\-_/\\#()]+$/.test(rawText) && rawText.length <= 2) return fullMatch;

    // Pastikan tag ini tidak berada di dalam tag induk yang sudah ber-data-text-slot
    const precedingChunk = taggedHtml.slice(Math.max(0, offset - 500), offset);
    if (/data-text-slot=["'][^"']+["'][^>]*>(?:(?!<\/(?:h[1-6]|p|blockquote|div|span)>)[\s\S])*$/i.test(precedingChunk)) {
      return fullMatch;
    }

    const existingTextSlot = attrs.match(/data-text-slot=["']([^"']*)["']/i);
    const existingField = attrs.match(/data-field=["']([^"']*)["']/i);
    const slotKey = existingTextSlot ? existingTextSlot[1] : (existingField ? existingField[1] : `text_${slotIndex}`);

    const decoded = decodeHtmlEntities(rawText);
    const section = determineSectionAtOffset(taggedHtml, offset, decoded);

    if (!slotsWithOrder.some((s) => s.slotKey === slotKey)) {
      slotsWithOrder.push({
        slotKey,
        label: formatTextSlotLabel(section, slotIndex, decoded),
        defaultValue: decoded,
        tagName: lowerTag,
        sectionContext: section,
        originalFieldKey: existingField ? existingField[1] : undefined,
        _order: offset,
      });
      slotIndex++;
    }

    if (existingTextSlot) return fullMatch;
    return `<${tagName}${attrs} data-text-slot="${slotKey}">${innerContent}</${tagName}>`;
  });

  // Urutkan slot sesuai posisi visual asli dari atas ke bawah dokumen HTML
  slotsWithOrder.sort((a, b) => a._order - b._order);
  const perSectionCounter: Record<string, number> = {};
  const slots: TemplateTextSlot[] = slotsWithOrder.map(({ _order: _unused, ...slot }) => {
    const nextIdx = (perSectionCounter[slot.sectionContext] || 0) + 1;
    perSectionCounter[slot.sectionContext] = nextIdx;
    return {
      ...slot,
      label: formatTextSlotLabel(slot.sectionContext, nextIdx, slot.defaultValue),
    };
  });

  return { html: taggedHtml, slots };
}

/**
 * Ekstrak seluruh slot teks nyata dari template (100% dari isi asli template, tanpa dummy)
 */
export function getTemplateTextSlots(template: LocalDesignerTemplate | null | undefined): TemplateTextSlot[] {
  if (!template) return [];

  const htmlSources = getCanonicalTemplateHtml(template);

  if (htmlSources.length > 0) {
    // Samakan urutan tagging persis dengan buildElementorPreviewSrcDoc agar indeks text_1..N 100% cocok
    const { html: photoTaggedHtml } = detectAndTagPhotoSlots(htmlSources);
    const { slots } = detectAndTagTextSlots(photoTaggedHtml);
    if (slots.length > 0) {
      return slots;
    }
  }

  // Fallback hanya jika template murni berformat skema JSON section (tanpa raw_html)
  const slots: TemplateTextSlot[] = [];
  let slotIndex = 1;

  if (Array.isArray(template.sections)) {
    for (const section of template.sections as any[]) {
      const secType = (section.type || section.name || "").toLowerCase();
      let secContext = "cover";
      if (secType.includes("couple") || secType.includes("mempelai")) secContext = "couple";
      else if (secType.includes("event") || secType.includes("acara")) secContext = "event";
      else if (secType.includes("galeri") || secType.includes("gallery")) secContext = "gallery";
      else if (secType.includes("closing") || secType.includes("penutup")) secContext = "closing";

      const candidates = [
        { label: "Judul", val: section.heading },
        { label: "Subjudul", val: section.subheading },
        { label: "Nama Pasangan", val: section.coupleNames },
        { label: "Tanggal", val: section.date },
        { label: "Lokasi", val: section.venue },
        { label: "Salam", val: section.greeting },
        { label: "Teks Doa", val: section.blessingText },
        { label: "Nama Mempelai Wanita", val: section.bride?.name || section.bride?.fullName },
        { label: "Orang Tua Wanita", val: section.bride?.parents },
        { label: "Nama Mempelai Pria", val: section.groom?.name || section.groom?.fullName },
        { label: "Orang Tua Pria", val: section.groom?.parents },
      ];

      for (const c of candidates) {
        if (typeof c.val === "string" && c.val.trim().length > 0) {
          const slotKey = `text_${slotIndex}`;
          slots.push({
            slotKey,
            label: `${c.label}: "${c.val.length > 25 ? c.val.slice(0, 25) + "…" : c.val}"`,
            defaultValue: c.val.trim(),
            tagName: "p",
            sectionContext: secContext,
          });
          slotIndex++;
        }
      }
    }
  }

  return slots;
}

/**
 * Deteksi dan kumpulkan seluruh field yang editable dari template (adaptor dinamis ke getTemplateTextSlots)
 */
export function getTemplateEditableFields(template: LocalDesignerTemplate | null | undefined): StructuredEditableField[] {
  if (!template) return [];
  const textSlots = getTemplateTextSlots(template);
  return textSlots.map((ts) => ({
    block_key: ts.sectionContext,
    field_key: ts.slotKey,
    label: ts.label,
    type: "text",
    defaultValue: ts.defaultValue,
  }));
}

const MAP_KEYWORDS = [
  "lihat lokasi",
  "buka peta",
  "google maps",
  "arah lokasi",
  "petunjuk arah",
  "lokasi",
  "map",
  "maps",
  "denah",
  "location",
];
const MAP_URL_REGEX = /maps\.(?:google\.[a-z.]+|app\.goo\.gl)|goo\.gl\/maps|google\.[a-z.]+\/maps/i;

/**
 * Deteksi dan beri tag data-map-slot pada seluruh elemen tautan / tombol lokasi di HTML template
 */
export function detectAndTagMapSlots(html: string): { html: string; slots: TemplateMapSlot[] } {
  if (!html || typeof html !== "string") return { html: "", slots: [] };

  const slots: TemplateMapSlot[] = [];
  let mapIndex = 1;

  // Regex mendeteksi tag <a> dan <button>
  const tagRegex = /<(a|button)\b([^>]*?)>([\s\S]*?)<\/\1>/gi;

  const tagged = html.replace(tagRegex, (fullMatch, tagName, attrs, innerContent, offset) => {
    const hrefMatch = attrs.match(/href=["']([^"']*)["']/i);
    const href = hrefMatch ? hrefMatch[1] : "";
    const rawText = innerContent.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
    const lowerText = rawText.toLowerCase();
    const classMatch = attrs.match(/class=["']([^"']*)["']/i);
    const combinedAttrs = `${attrs} ${classMatch ? classMatch[1] : ""}`.toLowerCase();

    const isMapByUrl = MAP_URL_REGEX.test(href);
    const isMapByText = MAP_KEYWORDS.some((k) => lowerText.includes(k));
    const isMapByAttr = combinedAttrs.includes("map") || combinedAttrs.includes("lokasi");

    if (!isMapByUrl && !isMapByText && !isMapByAttr) {
      return fullMatch;
    }

    const existingSlot = attrs.match(/data-map-slot=["']([^"']*)["']/i);
    const existingField = attrs.match(/data-field=["']([^"']*)["']/i);
    const slotKey = existingSlot ? existingSlot[1] : (existingField ? existingField[1] : `map_${mapIndex}`);

    // Tentukan konteks acara terdekat dari HTML sebelumnya (menggunakan kemunculan terakhir)
    const precedingChunk = html.slice(Math.max(0, offset - 1000), offset).toLowerCase();
    const eventKeywords = [
      { name: "Akad Nikah", key: "akad" },
      { name: "Resepsi", key: "resepsi" },
      { name: "Pemberkatan", key: "pemberkatan" },
      { name: "Walimatul Ursy", key: "walimah" },
      { name: "Unduh Mantu", key: "unduh mantu" },
      { name: "Syukuran", key: "syukuran" },
      { name: "Acara", key: "acara" },
    ];
    let eventName = "";
    let bestPos = -1;
    for (const ev of eventKeywords) {
      const pos = precedingChunk.lastIndexOf(ev.key);
      if (pos > bestPos) {
        bestPos = pos;
        eventName = ev.name;
      }
    }

    let label = `Link Peta ${mapIndex}`;
    if (eventName) {
      label = `Link Peta ${mapIndex} — ${eventName}`;
    } else if (rawText && rawText.length <= 25) {
      label = `Link Peta — ${rawText}`;
    }

    if (!slots.some((s) => s.slotKey === slotKey)) {
      slots.push({
        slotKey,
        label,
        defaultUrl: isMapByUrl ? href : (href && href !== "#" ? href : ""),
        tagName: tagName.toLowerCase(),
        sectionContext: "event",
        originalFieldKey: existingField ? existingField[1] : undefined,
      });
      mapIndex++;
    }

    if (existingSlot) return fullMatch;
    return `<${tagName}${attrs} data-map-slot="${slotKey}">${innerContent}</${tagName}>`;
  });

  return { html: tagged, slots };
}

/**
 * Ekstrak seluruh slot peta / tautan Google Maps nyata dari template
 */
export function getTemplateMapSlots(template: LocalDesignerTemplate | null | undefined): TemplateMapSlot[] {
  if (!template) return [];

  const htmlSources = getCanonicalTemplateHtml(template);

  if (htmlSources.length > 0) {
    const { slots } = detectAndTagMapSlots(htmlSources);
    if (slots.length > 0) {
      return slots;
    }
  }

  // Fallback untuk template skema JSON section (tanpa raw_html)
  const slots: TemplateMapSlot[] = [];
  let mapIndex = 1;

  if (Array.isArray(template.sections)) {
    for (const section of template.sections as any[]) {
      const secType = (section.type || section.name || "").toLowerCase();
      if (secType.includes("event") || secType.includes("acara") || secType.includes("lokasi") || secType.includes("map")) {
        const title = section.title || section.heading || (mapIndex === 1 ? "Akad Nikah" : "Resepsi");
        const url = section.mapUrl || section.locationUrl || section.googleMapsUrl || "";
        slots.push({
          slotKey: `map_${mapIndex}`,
          label: `Link Peta ${mapIndex} — ${title}`,
          defaultUrl: typeof url === "string" ? url : "",
          tagName: "a",
          sectionContext: "event",
        });
        mapIndex++;
      }
    }
  }

  return slots;
}

function normalizeMapUrl(raw: string): string {
  const trimmed = (raw || "").trim();
  if (!trimmed || trimmed === "#" || /^javascript:/i.test(trimmed)) return "";
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (/^(?:maps\.|goo\.gl\/|www\.google\.|google\.)/i.test(trimmed)) {
    return `https://${trimmed}`;
  }
  return "";
}

/**
 * Terapkan URL link peta (mapOverrides) ke dalam HTML template dengan atribut target="_blank" dan rel="noopener noreferrer"
 */
export function applyMapOverridesToHtml(html: string, mapOverrides?: Record<string, string>): string {
  if (!html || !mapOverrides || Object.keys(mapOverrides).length === 0) return html;

  let result = html.includes("data-map-slot=") ? html : detectAndTagMapSlots(html).html;
  for (const [slotKey, url] of Object.entries(mapOverrides)) {
    const cleanUrl = normalizeMapUrl(url);
    if (!cleanUrl) continue;
    const escapedAttrUrl = cleanUrl.replace(/"/g, "&quot;");
    const escapedJsUrl = cleanUrl.replace(/\\/g, "\\\\").replace(/'/g, "\\'");

    // Untuk elemen <a> ber-data-map-slot
    const aRegex = new RegExp(`(<a\\b[^>]*?data-map-slot=["']${slotKey}["'][^>]*?)>`, "gi");
    result = result.replace(aRegex, (_fullMatch, openTag) => {
      const cleaned = openTag
        .replace(/\bhref=["'][^"']*["']/gi, "")
        .replace(/\btarget=["'][^"']*["']/gi, "")
        .replace(/\brel=["'][^"']*["']/gi, "")
        .replace(/\bdata-map-url=["'][^"']*["']/gi, "")
        .replace(/\s+/g, " ")
        .trim();
      return `${cleaned} href="${escapedAttrUrl}" data-map-url="${escapedAttrUrl}" target="_blank" rel="noopener noreferrer">`;
    });

    // Untuk elemen <button> ber-data-map-slot
    const btnRegex = new RegExp(`(<button\\b[^>]*?data-map-slot=["']${slotKey}["'][^>]*?)>`, "gi");
    result = result.replace(btnRegex, (_fullMatch, openTag) => {
      const cleaned = openTag
        .replace(/\bdata-map-url=["'][^"']*["']/gi, "")
        .replace(/\bonclick=["'][^"']*["']/gi, "")
        .replace(/\s+/g, " ")
        .trim();
      return `${cleaned} data-map-url="${escapedAttrUrl}" onclick="window.open('${escapedJsUrl}', '_blank', 'noopener,noreferrer')">`;
    });
  }
  return result;
}

/**
 * Terapkan data simulasi partner ke HTML mentah dengan mengganti atribut / teks elemen [data-field] atau [data-text-slot]
 */
export function applySimulationDataToHtml(html: string, simulationData?: Record<string, string>): string {
  if (!html || !simulationData || Object.keys(simulationData).length === 0) return html;

  let result = html.includes("data-text-slot=") ? html : detectAndTagTextSlots(html).html;
  for (const [fieldKey, value] of Object.entries(simulationData)) {
    if (value === undefined || value === null) continue;
    const escapedKey = fieldKey.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

    // 1. Tag <img> yang memiliki data-field atau data-text-slot
    const imgRegex = new RegExp(`(<img\\b[^>]*?(?:data-field|data-text-slot)=["']${escapedKey}["'][^>]*?)>`, "gi");
    result = result.replace(imgRegex, (match, prefix) => {
      if (/src=["'][^"']*["']/i.test(prefix)) {
        return prefix.replace(/src=["'][^"']*["']/i, `src="${value}"`) + ">";
      }
      return `${prefix} src="${value}">`;
    });

    const imgRegex2 = new RegExp(`(<img\\b[^>]*?src=["'][^"']*["'][^>]*?(?:data-field|data-text-slot)=["']${escapedKey}["'][^>]*?)>`, "gi");
    result = result.replace(imgRegex2, (match, prefix) => {
      return prefix.replace(/src=["'][^"']*["']/i, `src="${value}"`) + ">";
    });

    // 2. Elemen background-image
    const bgRegex = new RegExp(
      `(<[a-zA-Z0-9]+\\b[^>]*?(?:data-field|data-text-slot)=["']${escapedKey}["'][^>]*?style=["'][^"']*?background(?:-image)?:\\s*url\\([^)]+\\)[^"']*?["'][^>]*?>)`,
      "gi"
    );
    result = result.replace(bgRegex, (match) => {
      return match.replace(/url\([^)]+\)/i, `url("${value}")`);
    });

    // 3. Elemen teks (escape HTML & pertahankan baris baru dengan <br>)
    const escapedHtmlValue = String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/\r?\n/g, "<br>");
    const textTagRegex = new RegExp(
      `(<([a-zA-Z0-9]+)\\b[^>]*?(?:data-field|data-text-slot)=["']${escapedKey}["'][^>]*>)([\\s\\S]*?)(<\\/\\2>)`,
      "gi"
    );
    result = result.replace(textTagRegex, (match, openTag, tagName, oldInner, closeTag) => {
      if (/<img\b/i.test(oldInner)) return match;
      return `${openTag}${escapedHtmlValue}${closeTag}`;
    });
  }
  return result;
}

/**
 * Deteksi dan beri tag data-photo-slot pada seluruh slot foto nyata di HTML template
 */
export function detectAndTagPhotoSlots(html: string): { html: string; slots: TemplatePhotoSlot[] } {
  if (!html || typeof html !== "string") return { html: "", slots: [] };

  const LOCKED_ORNAMENTS = [
    "ucx-tape",
    "ucx-ticket__notch",
    "ucx-ticket__admit",
    "ucx-ticket__perf",
    "ucx-film-edge",
    "ucx-eyebrow",
    "icon",
    "logo",
    "badge",
  ];

  const CONTAINER_WRAPPERS = [
    "ucx-galeri",
    "gallery-grid",
    "gallery-track",
    "gallery-container",
    "gallery-wrapper",
    "gallery-list",
    "elementor-gallery",
    "photo-grid",
    "photos-container",
  ];

  const slots: TemplatePhotoSlot[] = [];
  let slotIndex = 1;
  let currentSection = "cover";

  const tagRegex = /<([a-zA-Z0-9]+)\b([^>]*?)(\/?>)/gi;

  const taggedHtml = html.replace(tagRegex, (fullMatch, tagName, attrs, closeTag, offset) => {
    const lowerTag = tagName.toLowerCase();
    const classMatch = attrs.match(/class=["']([^"']*)["']/i);
    const idMatch = attrs.match(/id=["']([^"']*)["']/i);
    const combinedClass = `${classMatch ? classMatch[1] : ""} ${idMatch ? idMatch[1] : ""}`.toLowerCase();

    // Section context (check explicit DB marker first, then class/id)
    const sectionBefore = determineSectionAtOffset(html, offset);
    if (sectionBefore) {
      currentSection = sectionBefore;
    } else if (combinedClass.includes("cover") || combinedClass.includes("hero") || combinedClass.includes("sampul")) {
      currentSection = "cover";
    } else if (combinedClass.includes("salam") || combinedClass.includes("opening")) {
      currentSection = "opening";
    } else if (combinedClass.includes("couple") || combinedClass.includes("mempelai") || combinedClass.includes("pengantin")) {
      currentSection = "couple";
    } else if (combinedClass.includes("event") || combinedClass.includes("acara") || combinedClass.includes("ticket") || combinedClass.includes("resepsi")) {
      currentSection = "event";
    } else if (combinedClass.includes("galeri") || combinedClass.includes("gallery")) {
      currentSection = "gallery";
    } else if (combinedClass.includes("closing") || combinedClass.includes("penutup")) {
      currentSection = "closing";
    }

    // Lewati ornamen dekoratif
    const isLocked = LOCKED_ORNAMENTS.some((ornament) => combinedClass.includes(ornament));
    if (isLocked) return fullMatch;

    // Lewati container multi-item pembungkus galeri
    const isWrapper = CONTAINER_WRAPPERS.some((wrapper) => combinedClass.includes(wrapper));
    if (isWrapper) return fullMatch;

    // Jika sudah memiliki data-photo-slot
    const existingSlotMatch = attrs.match(/data-photo-slot=["']([^"']*)["']/i);
    if (existingSlotMatch) {
      if (lowerTag !== "img") {
        const nextSlice = html.slice(offset + fullMatch.length, offset + fullMatch.length + 800);
        const closeIdx = nextSlice.toLowerCase().indexOf(`</${lowerTag}>`);
        const childSlotImgIdx = nextSlice.search(/<img\b[^>]*data-photo-slot=/i);
        if (childSlotImgIdx !== -1 && (closeIdx === -1 || childSlotImgIdx < closeIdx)) {
          return fullMatch;
        }
      }
      const slotKey = existingSlotMatch[1];
      const numMatch = slotKey.match(/(\d+)$/);
      if (numMatch) {
        const parsedNum = parseInt(numMatch[1], 10);
        if (Number.isFinite(parsedNum) && parsedNum >= slotIndex) {
          slotIndex = parsedNum + 1;
        }
      }
      if (!slots.some((s) => s.slotKey === slotKey)) {
        let src = "";
        const srcMatch = attrs.match(/src=["']([^"']*)["']/i);
        if (srcMatch) src = srcMatch[1];
        else {
          const bgMatch = attrs.match(/url\(['"]?([^'"\)]+)['"]?\)/i);
          if (bgMatch) src = bgMatch[1];
        }
        slots.push({
          slotKey,
          label: `Foto ${slots.length + 1} — ${getPhotoSectionLabel(currentSection, slots.length + 1)}`,
          sectionContext: currentSection,
          currentSrc: src,
          tagName: lowerTag,
        });
      }
      return fullMatch;
    }

    // Kandidat A: Elemen dengan data-field foto
    const dataFieldMatch = attrs.match(/data-field=["']([^"']*)["']/i);
    const fieldKey = dataFieldMatch ? dataFieldMatch[1].toLowerCase() : "";
    const isPhotoField =
      fieldKey.includes("photo") ||
      fieldKey.includes("image") ||
      fieldKey.includes("avatar") ||
      fieldKey.includes("foto") ||
      fieldKey.includes("thumb");

    // Kandidat B: Tag <img> konten nyata
    let isContentImg = false;
    let imgSrc = "";
    if (lowerTag === "img") {
      const srcMatch = attrs.match(/src=["']([^"']*)["']/i);
      imgSrc = srcMatch ? srcMatch[1] : "";

      const widthMatch = attrs.match(/width=["']?(\d+)["']?/i);
      const heightMatch = attrs.match(/height=["']?(\d+)["']?/i);
      const w = widthMatch ? parseInt(widthMatch[1], 10) : 100;
      const h = heightMatch ? parseInt(heightMatch[1], 10) : 100;

      const isIcon =
        w <= 40 ||
        h <= 40 ||
        combinedClass.includes("icon") ||
        combinedClass.includes("logo") ||
        imgSrc.endsWith(".svg") ||
        imgSrc.includes("/icons/");

      if (!isIcon) {
        isContentImg = true;
      }
    }

    // Kandidat C: Container <div> / <figure> / <span> dengan background-image atau bingkai foto
    let isPhotoContainer = false;
    if (["div", "figure", "span", "a"].includes(lowerTag)) {
      const hasBgImage = /style=["'][^"']*background(?:-image)?:\s*url\([^)]+\)/i.test(attrs);
      const hasPhotoClass =
        (combinedClass.includes("photo") ||
          combinedClass.includes("foto") ||
          combinedClass.includes("polaroid") ||
          combinedClass.includes("avatar") ||
          combinedClass.includes("hero-img") ||
          combinedClass.includes("gallery-img") ||
          combinedClass.includes("photo-frame") ||
          combinedClass.includes("circle-frame")) &&
        !combinedClass.includes("card") &&
        !combinedClass.includes("wrapper");

      const nextSlice = html.slice(offset + fullMatch.length, offset + fullMatch.length + 800);
      const closeIdx = nextSlice.toLowerCase().indexOf(`</${lowerTag}>`);
      const imgIdx = nextSlice.search(/<img\b/i);
      const hasChildImg = imgIdx !== -1 && (closeIdx === -1 || imgIdx < closeIdx);

      if (hasBgImage && !hasChildImg) {
        isPhotoContainer = true;
        const bgUrlMatch = attrs.match(/url\(['"]?([^'"\)]+)['"]?\)/i);
        if (bgUrlMatch) imgSrc = bgUrlMatch[1];
      } else if (hasPhotoClass && !hasChildImg) {
        isPhotoContainer = true;
      }
    }

    if (isPhotoField || isContentImg || isPhotoContainer) {
      const slotKey = `photo_${slotIndex}`;
      const label = `Foto ${slotIndex} — ${getPhotoSectionLabel(currentSection, slotIndex)}`;

      slots.push({
        slotKey,
        label,
        sectionContext: currentSection,
        currentSrc: imgSrc,
        tagName: lowerTag,
        originalFieldKey: dataFieldMatch ? dataFieldMatch[1] : undefined,
      });
      slotIndex++;

      return `<${tagName}${attrs} data-photo-slot="${slotKey}"${closeTag}`;
    }

    return fullMatch;
  });

  return { html: taggedHtml, slots };
}

function getPhotoSectionLabel(section: string, idx: number): string {
  if (idx === 1) {
    if (section === "couple") return "Mempelai";
    return "Sampul (Cover)";
  }
  switch (section) {
    case "cover":
      return "Sampul (Cover)";
    case "opening":
      return "Pembuka & Salam";
    case "couple":
      return "Mempelai";
    case "event":
      return "Acara";
    case "gallery":
      return `Galeri ${idx > 2 ? idx - 1 : ""}`.trim();
    case "closing":
      return "Penutup";
    default:
      return `Slot ${idx}`;
  }
}

/**
 * Terapkan foto baru (photoOverrides) ke HTML berdasarkan data-photo-slot
 */
export function applyPhotoOverridesToHtml(html: string, photoOverrides?: Record<string, string>): string {
  if (!html || !photoOverrides || Object.keys(photoOverrides).length === 0) return html;

  let result = html.includes("data-photo-slot=") ? html : detectAndTagPhotoSlots(html).html;
  for (const [slotKey, dataUrl] of Object.entries(photoOverrides)) {
    if (!dataUrl) continue;
    const escapedSlot = slotKey.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const photoStyle = `background-image: url('${dataUrl}') !important; background-size: cover !important; background-position: center !important; background-repeat: no-repeat !important; background-color: transparent !important;`;

    // 1. Tag <img> dengan data-photo-slot (single clean pass without duplicating inline styles)
    const imgStyleProps = "object-fit: cover !important; display: block !important; opacity: 1 !important; visibility: visible !important;";
    const imgRegex = new RegExp(`(<img\\b[^>]*?data-photo-slot=["']${escapedSlot}["'][^>]*?)>`, "gi");
    result = result.replace(imgRegex, (_match, prefix) => {
      let updated = prefix;
      if (/src=["'][^"']*["']/i.test(updated)) {
        updated = updated.replace(/src=["'][^"']*["']/i, `src="${dataUrl}"`);
      } else {
        updated = `${updated} src="${dataUrl}"`;
      }
      if (/style=["']([^"']*)["']/i.test(updated)) {
        updated = updated.replace(/style=["']([^"']*)["']/i, (_sm: string, existing: string) => {
          const cleaned = existing
            .replace(/(?:^|;)\s*(?:object-fit|display|opacity|visibility)\s*:[^;]*/gi, "")
            .replace(/^;+|;+$/g, "")
            .trim();
          return `style="${cleaned ? `${cleaned}; ` : ""}${imgStyleProps}"`;
        });
      } else {
        updated = `${updated} style="${imgStyleProps}"`;
      }
      return `${updated}>`;
    });

    // 2. Tag <div> / container dengan data-photo-slot
    const containerRegex = new RegExp(`(<[a-zA-Z0-9]+\\b[^>]*?data-photo-slot=["']${escapedSlot}["'][^>]*?)>`, "gi");
    result = result.replace(containerRegex, (match, prefix) => {
      if (prefix.toLowerCase().startsWith("<img")) return match;
      let updated = prefix;
      if (/style=["'][^"']*background(?:-image)?:\s*url\([^)]+\)[^"']*["']/i.test(updated)) {
        updated = updated.replace(/url\([^)]+\)/i, `url("${dataUrl}")`);
        updated = updated.replace(/style=["']([^"']*)["']/i, `style="$1; ${photoStyle}"`);
      } else if (/style=["']([^"']*)["']/i.test(updated)) {
        updated = updated.replace(/style=["']([^"']*)["']/i, `style="$1; ${photoStyle}"`);
      } else {
        updated = `${updated} style="${photoStyle}"`;
      }
      return `${updated}>`;
    });
  }

  return result;
}

/**
 * Terapkan posisi & zoom foto (photoTransforms) ke HTML berdasarkan data-photo-slot
 */
export function applyPhotoTransformsToHtml(
  html: string,
  photoTransforms?: Record<string, PhotoTransform>
): string {
  if (!html || !photoTransforms || Object.keys(photoTransforms).length === 0) return html;

  let result = html.includes("data-photo-slot=") ? html : detectAndTagPhotoSlots(html).html;

  const stripStyleProps = (styleText: string, props: string[]) => {
    let next = styleText;
    for (const p of props) {
      next = next.replace(new RegExp(`(?:^|;)\\s*${p}\\s*:[^;]*`, "gi"), "");
    }
    return next.replace(/^;+|;+$/g, "").trim();
  };

  for (const [slotKey, rawTransform] of Object.entries(photoTransforms)) {
    if (!rawTransform) continue;
    const t = normalizePhotoTransform(rawTransform);
    const escapedSlot = slotKey.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const transformAttrVal = `${t.x},${t.y},${t.scale},${t.fit}`;

    // 1. Tag <img> ber-data-photo-slot
    const imgRegex = new RegExp(`(<img\\b[^>]*?data-photo-slot=["']${escapedSlot}["'][^>]*?)>`, "gi");
    result = result.replace(imgRegex, (_m, prefix) => {
      let updated = prefix.replace(/\sdata-photo-transform=["'][^"']*["']/gi, "");
      const imgCss = `object-fit: ${t.fit} !important; object-position: ${t.x}% ${t.y}% !important; transform-origin: ${t.x}% ${t.y}% !important; transform: scale(${t.scale}) !important;`;
      if (/style=["']([^"']*)["']/i.test(updated)) {
        updated = updated.replace(/style=["']([^"']*)["']/i, (_sm: string, existing: string) => {
          const cleaned = stripStyleProps(existing, [
            "object-fit",
            "object-position",
            "transform-origin",
            "transform",
          ]);
          return `style="${cleaned ? `${cleaned}; ` : ""}${imgCss}"`;
        });
      } else {
        updated = `${updated} style="${imgCss}"`;
      }
      return `${updated} data-photo-transform="${transformAttrVal}">`;
    });

    // 2. Container non-<img> ber-data-photo-slot
    const containerRegex = new RegExp(`(<[a-zA-Z0-9]+\\b[^>]*?data-photo-slot=["']${escapedSlot}["'][^>]*?)>`, "gi");
    result = result.replace(containerRegex, (match, prefix) => {
      if (prefix.toLowerCase().startsWith("<img")) return match;
      let updated = prefix.replace(/\sdata-photo-transform=["'][^"']*["']/gi, "");
      const bgSize =
        t.fit === "contain"
          ? Math.abs(t.scale - 1) < 0.01
            ? "contain"
            : `${Math.round(t.scale * 100)}%`
          : Math.abs(t.scale - 1) < 0.01
            ? "cover"
            : `${Math.round(t.scale * 100)}%`;
      const bgCss = `background-position: ${t.x}% ${t.y}% !important; background-size: ${bgSize} !important; background-repeat: no-repeat !important;`;
      if (/style=["']([^"']*)["']/i.test(updated)) {
        updated = updated.replace(/style=["']([^"']*)["']/i, (_sm: string, existing: string) => {
          const cleaned = stripStyleProps(existing, [
            "background-position",
            "background-size",
            "background-repeat",
          ]);
          return `style="${cleaned ? `${cleaned}; ` : ""}${bgCss}"`;
        });
      } else {
        updated = `${updated} style="${bgCss}"`;
      }
      return `${updated} data-photo-transform="${transformAttrVal}">`;
    });
  }

  return result;
}
export function getTemplatePhotoSlots(template: LocalDesignerTemplate | null | undefined): TemplatePhotoSlot[] {
  if (!template) return [];
  const htmlSources = getCanonicalTemplateHtml(template);
  if (!htmlSources) return [];

  const { slots } = detectAndTagPhotoSlots(htmlSources);
  return slots;
}

/**
 * Buat HTML & Interaktivitas Komponen Add-on Video Greeting (Kamera ~10 dtk + Instagram Story)
 */
export function generateVideoGreetingHtml(
  template: LocalDesignerTemplate,
  mode: "watermark" | "active"
): string {
  const isWatermark = mode === "watermark";

  // Ekstraksi theme_tokens untuk memastikan pewarisan desain
  const rawTokens =
    (template as any).theme_tokens?.colors ||
    (template as any).theme_tokens ||
    (template as any).themeTokens?.colors ||
    (template as any).themeConfig?.colorPalette ||
    {};

  const primary = rawTokens.primary || template.primaryColor || "#3D2516";
  const secondary = rawTokens.secondary || template.secondaryColor || "#FFAD38";
  const text = rawTokens.text || "#2C1810";
  const bg = rawTokens.background || "#FFFFFF";
  const headingFont =
    (template as any).themeConfig?.typography?.headingFontFamily ||
    (template as any).theme_tokens?.fonts?.heading ||
    (template as any).themeTokens?.fonts?.heading ||
    (template as any).designTokens?.fonts?.heading ||
    "var(--heading-font, var(--e-global-typography-primary-font-family, inherit))";
  const bodyFont =
    (template as any).themeConfig?.typography?.fontFamily ||
    (template as any).theme_tokens?.fonts?.body ||
    (template as any).themeTokens?.fonts?.body ||
    (template as any).designTokens?.fonts?.body ||
    "var(--body-font, var(--e-global-typography-text-font-family, inherit))";

  return `
<!-- INVITEU ADD-ON: VIDEO GREETING (CAMERA + INSTAGRAM STORIES) -->
<div id="inviteu-video-greeting-addon" class="inviteu-vg-section ${isWatermark ? "is-watermarked" : ""}">
  <style>
    .inviteu-vg-section {
      --vg-primary: ${primary};
      --vg-secondary: ${secondary};
      --vg-text: ${text};
      --vg-bg: ${bg};
      --vg-heading-font: ${headingFont};
      --vg-body-font: ${bodyFont};
      position: relative;
      margin: 40px auto;
      max-width: 480px;
      width: calc(100% - 24px);
      padding: 0;
      font-family: var(--vg-body-font, inherit);
      box-sizing: border-box;
      z-index: 10;
    }
    .inviteu-vg-card {
      background: var(--vg-bg, #FFFFFF);
      border: 1px solid color-mix(in srgb, var(--vg-text) 10%, transparent);
      border-radius: 20px;
      padding: 24px 18px;
      box-shadow: 0 8px 24px rgba(0,0,0,0.04);
      text-align: center;
      position: relative;
      box-sizing: border-box;
    }
    .inviteu-vg-eyebrow {
      font-family: var(--vg-heading-font, inherit);
      font-size: 11px;
      font-weight: 600;
      letter-spacing: 2px;
      text-transform: uppercase;
      color: var(--vg-secondary);
      margin-bottom: 6px;
    }
    .inviteu-vg-title {
      font-family: var(--vg-heading-font, inherit);
      font-size: 20px;
      font-weight: 700;
      color: var(--vg-text);
      margin: 0 0 8px 0;
      line-height: 1.3;
    }
    .inviteu-vg-desc {
      font-family: var(--vg-body-font, inherit);
      font-size: 12px;
      color: var(--vg-text);
      opacity: 0.75;
      margin: 0 auto 20px auto;
      max-width: 360px;
      line-height: 1.5;
    }
    /* Horizontal Stories List */
    .inviteu-vg-stories-track {
      display: flex;
      gap: 14px;
      overflow-x: auto;
      padding: 6px 4px 16px 4px;
      scrollbar-width: none;
      -ms-overflow-style: none;
      justify-content: flex-start;
      margin-bottom: 18px;
      -webkit-overflow-scrolling: touch;
    }
    .inviteu-vg-stories-track::-webkit-scrollbar {
      display: none;
    }
    .inviteu-vg-story-item {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 6px;
      cursor: pointer;
      flex-shrink: 0;
      width: 62px;
      transition: transform 0.2s cubic-bezier(0.16, 1, 0.3, 1);
    }
    .inviteu-vg-story-item:hover {
      transform: scale(1.06);
    }
    .inviteu-vg-ring {
      width: 58px;
      height: 58px;
      border-radius: 50%;
      padding: 2.5px;
      background: linear-gradient(135deg, var(--vg-secondary), var(--vg-primary), #E09214);
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 4px 12px rgba(0,0,0,0.1);
    }
    .inviteu-vg-avatar {
      width: 100%;
      height: 100%;
      border-radius: 50%;
      border: 2px solid #FFFFFF;
      background: #FAF8F5;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 12px;
      font-weight: bold;
      color: var(--vg-primary);
      overflow: hidden;
      font-family: var(--vg-body-font, inherit);
    }
    .inviteu-vg-story-name {
      font-family: var(--vg-body-font, inherit);
      font-size: 11px;
      color: var(--vg-text);
      font-weight: 600;
      text-align: center;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      width: 100%;
    }
    /* Camera Card / Viewfinder 9:16 */
    .inviteu-vg-camera-box {
      background: #121212;
      color: #FFFFFF;
      border-radius: 18px;
      padding: 18px 14px;
      position: relative;
      overflow: hidden;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: space-between;
      width: 100%;
      max-width: 240px;
      margin: 0 auto;
      aspect-ratio: 9 / 16;
      border: 1px solid rgba(255, 255, 255, 0.15);
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.35);
      box-sizing: border-box;
      font-family: var(--vg-body-font, inherit);
    }
    .inviteu-vg-corners {
      position: absolute;
      inset: 10px;
      pointer-events: none;
      border: 1.5px dashed rgba(255, 255, 255, 0.25);
      border-radius: 12px;
    }
    .inviteu-vg-cta-btn {
      background: linear-gradient(135deg, var(--vg-secondary), var(--vg-primary));
      color: #FFFFFF;
      border: none;
      padding: 11px 16px;
      border-radius: 999px;
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      box-shadow: 0 4px 14px rgba(0,0,0,0.3);
      transition: opacity 0.2s, transform 0.15s;
      font-family: var(--vg-body-font, inherit);
      z-index: 2;
      width: 100%;
      box-sizing: border-box;
    }
    .inviteu-vg-cta-btn:hover {
      opacity: 0.94;
      transform: translateY(-1px);
    }
    .inviteu-vg-rec-dot {
      display: inline-block;
      width: 10px;
      height: 10px;
      background: #FF4D4F;
      border-radius: 50%;
      animation: vgPulse 1s infinite alternate;
    }
    @keyframes vgPulse {
      0% { opacity: 0.4; transform: scale(0.9); }
      100% { opacity: 1; transform: scale(1.1); }
    }
    /* Watermark Overlay */
    .inviteu-vg-watermark-overlay {
      position: absolute;
      inset: 0;
      background: rgba(255, 255, 255, 0.85);
      backdrop-filter: blur(4px);
      z-index: 20;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 24px;
      text-align: center;
      box-sizing: border-box;
      border-radius: 20px;
    }
    .inviteu-vg-watermark-badge {
      background: #CB3025;
      color: #FFFFFF;
      padding: 6px 16px;
      border-radius: 8px;
      font-size: 12px;
      font-weight: bold;
      letter-spacing: 0.5px;
      font-family: var(--vg-body-font, inherit);
      box-shadow: 0 4px 14px rgba(203, 48, 37, 0.3);
    }
    /* Story Viewer Overlay */
    .inviteu-vg-viewer {
      position: fixed;
      inset: 0;
      background: rgba(0, 0, 0, 0.95);
      z-index: 99999;
      display: none;
      flex-direction: column;
      justify-content: space-between;
      padding: 18px 16px;
      box-sizing: border-box;
      backdrop-filter: blur(10px);
      font-family: var(--vg-body-font, inherit);
    }
    .inviteu-vg-viewer.is-open {
      display: flex;
    }
    .inviteu-vg-progress-bar {
      width: 100%;
      height: 3px;
      background: rgba(255,255,255,0.25);
      border-radius: 2px;
      overflow: hidden;
      margin-bottom: 12px;
    }
    .inviteu-vg-progress-fill {
      height: 100%;
      width: 0%;
      background: var(--vg-secondary);
      transition: width 0.1s linear;
    }
  </style>

  <div class="inviteu-vg-card">
    ${isWatermark
      ? `<div class="inviteu-vg-watermark-overlay">
      <div class="inviteu-vg-watermark-badge">Add-on Belum Aktif</div>
      <p style="font-size:11px;color:#422B1C;margin-top:8px;max-width:280px;font-weight:600;line-height:1.5;font-family:var(--vg-body-font, inherit);">
        Komponen Video Greeting 10 detik ini siap diaktifkan penuh &amp; bebas watermark setelah paket pesanan diselesaikan.
      </p>
    </div>`
      : ""
    }

    <div class="inviteu-vg-eyebrow">Video Greeting &amp; Voice Note</div>
    <h3 class="inviteu-vg-title">Ucapan Video &amp; Suara Tamu</h3>
    <p class="inviteu-vg-desc">Kirimkan doa restu melalui video pendek atau voice note (maks. 20 dtk). Tersimpan otomatis di Google Drive Partner.</p>

    <!-- Horizontal Stories -->
    <div class="inviteu-vg-stories-track" id="inviteu-vg-stories-track">
      <div class="inviteu-vg-story-item" onclick="openInviteUStory(0)">
        <div class="inviteu-vg-ring"><div class="inviteu-vg-avatar">BR</div></div>
        <span class="inviteu-vg-story-name">Bu Retno</span>
      </div>
      <div class="inviteu-vg-story-item" onclick="openInviteUStory(1)">
        <div class="inviteu-vg-ring"><div class="inviteu-vg-avatar">MD</div></div>
        <span class="inviteu-vg-story-name">Mas Dimas</span>
      </div>
      <div class="inviteu-vg-story-item" onclick="openInviteUStory(2)">
        <div class="inviteu-vg-ring"><div class="inviteu-vg-avatar">RK</div></div>
        <span class="inviteu-vg-story-name">Rina & Klg</span>
      </div>
      <div class="inviteu-vg-story-item" onclick="openInviteUStory(3)">
        <div class="inviteu-vg-ring"><div class="inviteu-vg-avatar">BS</div></div>
        <span class="inviteu-vg-story-name">Budi S.</span>
      </div>
    </div>

    <!-- Centered 9:16 Camera Box -->
    <div class="inviteu-vg-camera-box" id="inviteu-vg-camera-box">
      <div class="inviteu-vg-corners"></div>

      <!-- State 1: Prompt -->
      <div id="inviteu-vg-cam-prompt" style="display:flex;flex-direction:column;align-items:center;justify-content:space-between;width:100%;height:100%;box-sizing:border-box;">
        <div style="font-size:11px;color:rgba(255,255,255,0.7);font-family:var(--vg-body-font, inherit);letter-spacing:0.5px;padding-top:4px;">
          Video Greeting &amp; Voice Note · Maks. 20 dtk
        </div>

        <div style="display:flex;flex-direction:column;align-items:center;justify-content:center;flex:1;opacity:0.65;">
          <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
            <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/>
            <circle cx="12" cy="13" r="3"/>
          </svg>
          <span style="font-size:10px;margin-top:6px;letter-spacing:1px;text-transform:uppercase;">Video 9:16 / Voice Note</span>
        </div>

        <div style="display:flex;flex-direction:column;gap:8px;width:100%;">
          <button type="button" class="inviteu-vg-cta-btn" onclick="startInviteUSimulatedRecording()">
            Rekam Video Greeting (~20 dtk)
          </button>
          <button type="button" class="inviteu-vg-cta-btn" style="background:rgba(255,255,255,0.16);color:#fff;border:1px solid rgba(255,255,255,0.35);" onclick="startInviteUSimulatedRecording()">
            Rekam Voice Note (~20 dtk)
          </button>
        </div>
      </div>

      <!-- State 2: Recording -->
      <div id="inviteu-vg-cam-recording" style="display:none;flex-direction:column;align-items:center;justify-content:space-between;width:100%;height:100%;box-sizing:border-box;">
        <div style="font-size:11px;color:rgba(255,255,255,0.7);font-family:var(--vg-body-font, inherit);letter-spacing:0.5px;padding-top:4px;">
          Merekam Video Ucapan...
        </div>

        <div style="display:flex;flex-direction:column;align-items:center;justify-content:center;flex:1;">
          <div style="color:#FF4D4F;font-weight:700;font-size:16px;margin-bottom:6px;display:flex;align-items:center;gap:6px;font-family:var(--vg-body-font, inherit);">
            <span class="inviteu-vg-rec-dot"></span>
            <span id="inviteu-vg-timer">10s</span>
          </div>
          <span style="font-size:11px;color:rgba(255,255,255,0.7);font-family:var(--vg-body-font, inherit);">Simulasi Video Aktif</span>
        </div>

        <button type="button" class="inviteu-vg-cta-btn" style="background:#CB3025;" onclick="finishInviteUSimulatedRecording()">
          Selesai Merekam
        </button>
      </div>
    </div>
  </div>

  <!-- Story Viewer Overlay -->
  <div class="inviteu-vg-viewer" id="inviteu-vg-viewer">
    <div>
      <div class="inviteu-vg-progress-bar"><div class="inviteu-vg-progress-fill" id="inviteu-vg-progress"></div></div>
      <div style="display:flex;align-items:center;justify-content:space-between;color:#FFFFFF;">
        <div style="display:flex;align-items:center;gap:10px;">
          <div style="width:34px;height:34px;border-radius:50%;background:var(--vg-secondary);color:#FFFFFF;display:flex;align-items:center;justify-content:center;font-weight:bold;font-size:12px;font-family:var(--vg-body-font, inherit);" id="inviteu-vg-viewer-avatar">BR</div>
          <div>
            <div style="font-weight:bold;font-size:13px;font-family:var(--vg-heading-font, inherit);" id="inviteu-vg-viewer-name">Bu Retno</div>
            <div style="font-size:10px;opacity:0.75;">Video Greeting · ~10 dtk</div>
          </div>
        </div>
        <button type="button" onclick="closeInviteUStory()" style="background:transparent;border:none;color:#FFF;font-size:22px;cursor:pointer;padding:4px 8px;line-height:1;">✕</button>
      </div>
    </div>

    <div style="text-align:center;padding:24px 16px;color:#FFFFFF;">
      <div style="display:inline-flex;align-items:center;justify-content:center;width:44px;height:44px;border-radius:50%;background:rgba(255,255,255,0.15);margin-bottom:14px;">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="5 3 19 12 5 21 5 3"/></svg>
      </div>
      <div style="display:inline-block;background:rgba(255,255,255,0.12);padding:4px 12px;border-radius:999px;font-size:11px;margin-bottom:12px;font-family:var(--vg-body-font, inherit);">Simulasi Video Greeting Tamu</div>
      <p style="font-size:14px;line-height:1.6;font-style:italic;max-width:320px;margin:0 auto;font-family:var(--vg-body-font, inherit);" id="inviteu-vg-viewer-msg">
        &quot;Selamat menempuh hidup baru untuk kedua mempelai! Semoga selalu bahagia, langgeng sampai kakek-nenek, dan dilimpahi berkah selalu.&quot;
      </p>
    </div>

    <div style="display:flex;justify-content:center;padding-bottom:16px;">
      <button type="button" onclick="heartInviteUStory()" style="background:rgba(255,255,255,0.18);border:none;color:#FFF;padding:8px 18px;border-radius:999px;cursor:pointer;display:flex;align-items:center;gap:6px;font-size:13px;font-weight:600;font-family:var(--vg-body-font, inherit);">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" style="vertical-align:middle;"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>
        <span id="inviteu-vg-heart-count">14</span>
      </button>
    </div>
  </div>

  <script>
    (function() {
      const stories = [
        { name: "Bu Retno", avatar: "BR", msg: "Selamat menempuh hidup baru untuk kedua mempelai! Semoga sakinah mawaddah warahmah selalu, bahagia dunia akhirat." },
        { name: "Mas Dimas", avatar: "MD", msg: "Happy Wedding bro! Langgeng terus sampai kakek nenek, dilancarkan segala urusan dan rezekinya!" },
        { name: "Rina & Klg", avatar: "RK", msg: "Selamat berbahagia! Maaf belum bisa hadir langsung, doa terbaik dari kami sekeluarga selalu menyertai kalian." },
        { name: "Budi S.", avatar: "BS", msg: "Barakallahu lakum wa baraka alaikum! Selamat menempuh lembaran baru yang penuh kebahagiaan." }
      ];
      let currentProgress = 0;
      let progressTimer = null;
      let recordInterval = null;
      let recordSeconds = 10;

      window.openInviteUStory = function(idx) {
        const s = stories[idx] || stories[0];
        const nameEl = document.getElementById('inviteu-vg-viewer-name');
        const avatarEl = document.getElementById('inviteu-vg-viewer-avatar');
        const msgEl = document.getElementById('inviteu-vg-viewer-msg');
        const viewer = document.getElementById('inviteu-vg-viewer');
        if (nameEl) nameEl.textContent = s.name;
        if (avatarEl) avatarEl.textContent = s.avatar;
        if (msgEl) msgEl.textContent = '"' + s.msg + '"';
        if (viewer) viewer.classList.add('is-open');

        currentProgress = 0;
        clearInterval(progressTimer);
        const fill = document.getElementById('inviteu-vg-progress');
        if (fill) fill.style.width = '0%';

        progressTimer = setInterval(function() {
          currentProgress += 1;
          if (fill) fill.style.width = currentProgress + '%';
          if (currentProgress >= 100) {
            clearInterval(progressTimer);
            setTimeout(window.closeInviteUStory, 400);
          }
        }, 100);
      };

      window.closeInviteUStory = function() {
        clearInterval(progressTimer);
        const viewer = document.getElementById('inviteu-vg-viewer');
        if (viewer) viewer.classList.remove('is-open');
      };

      window.heartInviteUStory = function() {
        const el = document.getElementById('inviteu-vg-heart-count');
        if (el) el.textContent = parseInt(el.textContent || '0', 10) + 1;
      };

      window.startInviteUSimulatedRecording = function() {
        const promptEl = document.getElementById('inviteu-vg-cam-prompt');
        const recEl = document.getElementById('inviteu-vg-cam-recording');
        if (promptEl) promptEl.style.display = 'none';
        if (recEl) recEl.style.display = 'flex';
        recordSeconds = 10;
        const timerEl = document.getElementById('inviteu-vg-timer');
        if (timerEl) timerEl.textContent = recordSeconds + 's';

        clearInterval(recordInterval);
        recordInterval = setInterval(function() {
          recordSeconds -= 1;
          if (timerEl) timerEl.textContent = recordSeconds + 's';
          if (recordSeconds <= 0) {
            window.finishInviteUSimulatedRecording();
          }
        }, 1000);
      };

      window.finishInviteUSimulatedRecording = function() {
        clearInterval(recordInterval);
        const promptEl = document.getElementById('inviteu-vg-cam-prompt');
        const recEl = document.getElementById('inviteu-vg-cam-recording');
        if (recEl) recEl.style.display = 'none';
        if (promptEl) promptEl.style.display = 'flex';

        stories.unshift({
          name: "Ucapan Anda (Baru)",
          avatar: "ME",
          msg: "Selamat menempuh hidup baru! Video ucapan berdurasi 10 detik ini berhasil direkam secara interaktif."
        });

        const track = document.getElementById('inviteu-vg-stories-track');
        if (track) {
          const newStory = document.createElement('div');
          newStory.className = 'inviteu-vg-story-item';
          newStory.onclick = function() { window.openInviteUStory(0); };
          newStory.innerHTML = '<div class="inviteu-vg-ring"><div class="inviteu-vg-avatar" style="background:#258447;color:#FFF;">ME</div></div><span class="inviteu-vg-story-name" style="color:#258447;font-weight:bold;">Ucapan Anda</span>';
          track.insertBefore(newStory, track.firstChild);
        }
      };
    })();
  </script>
</div>
`;
}

/**
 * Sisipkan HTML Video Greeting ke area Hadiah & Ucapan di dalam dokumen HTML
 */
export function injectVideoGreetingIntoHtml(html: string, videoGreetingHtml: string): string {
  if (!html) return videoGreetingHtml;

  // 1. Slot eksplisit jika ada
  if (html.includes('id="video_greeting_slot"') || html.includes('class="video_greeting_slot"') || html.includes('data-slot="video_greeting"')) {
    return html.replace(
      /(<(?:div|section)[^>]*?(?:id=["']video_greeting_slot["']|class=["'][^"']*?video_greeting_slot[^"']*?["']|data-slot=["']video_greeting["'])[^>]*>)([\s\S]*?)(<\/(?:div|section)>)/i,
      `$1${videoGreetingHtml}$3`
    );
  }

  // 2. Di dalam atau setelah ucx-ucapan / ucx-hadiah / ucx-wishes / ucx-gift
  const ucapanRegex = /(<(?:div|section)\b[^>]*?class=["'][^"']*?(?:ucx-ucapan|ucx-hadiah|ucx-wishes|ucx-gift)[^"']*?["'][^>]*>[\s\S]*?<\/(?:div|section)>)/i;
  if (ucapanRegex.test(html)) {
    return html.replace(ucapanRegex, `$1\n${videoGreetingHtml}`);
  }

  // 3. Sebelum section penutup / closing
  const closingRegex = /(<(?:div|section)\b[^>]*?class=["'][^"']*?(?:ucx-closing|ucx-penutup)[^"']*?["'][^>]*>)/i;
  if (closingRegex.test(html)) {
    return html.replace(closingRegex, `${videoGreetingHtml}\n$1`);
  }

  // 4. Fallback: masukkan sebelum </div> penutup elementor-widget-container
  if (html.includes("</div>")) {
    const lastDivIndex = html.lastIndexOf("</div>");
    return html.slice(0, lastDivIndex) + `\n${videoGreetingHtml}\n` + html.slice(lastDivIndex);
  }

  return `${html}\n${videoGreetingHtml}`;
}

/**
 * Membangun dokumen srcDoc HTML lengkap untuk dirender di dalam iframe sandboxed
 */
export function buildElementorPreviewSrcDoc(
  template: LocalDesignerTemplate,
  options?: PreviewSimulationOptions
): string {
  // 1. Ambil site_custom_code_head (1x saja, fallback ke sections)
  const rawSiteHead = (
    template.site_custom_code_head ||
    (template as any).page_settings?.site_custom_code_head ||
    (template as any).settings?.site_custom_code_head ||
    (template.sections || [])
      .map((s: any) => s.site_custom_code_head || s.settings?.site_custom_code_head)
      .find(Boolean) ||
    ""
  ).trim();

  // 2. Ambil page_custom_code_head (1x saja, fallback ke sections)
  const rawPageHead = (
    template.page_custom_code_head ||
    (template as any).page_settings?.page_custom_code_head ||
    (template as any).settings?.page_custom_code_head ||
    (template.sections || [])
      .map((s: any) => s.page_custom_code_head || s.settings?.page_custom_code_head)
      .find(Boolean) ||
    ""
  ).trim();

  // 3. Ekstrak seluruh tag <link> Google Fonts untuk ditempatkan di urutan cascade (2)
  const fontLinks: string[] = [];
  const linkRegex = /<link\b[^>]*>/gi;

  const normalizeFontUrl = (str: string) =>
    str.replace(/https?:\/\/fonts\.googleapis\.com\/[^\s"'>]+/gi, (url: string) =>
      url.replace(/&amp;/g, "&").replace(/&#038;/g, "&")
    );

  const processAndExtractLinks = (code: string) => {
    if (!code) return "";
    let cleaned = code;
    const matches = code.match(linkRegex);
    if (matches) {
      matches.forEach((tag) => {
        if (/fonts\.googleapis\.com/i.test(tag) || /fonts\.gstatic\.com/i.test(tag) || /rel=['"]stylesheet['"]/i.test(tag)) {
          fontLinks.push(normalizeFontUrl(tag));
          cleaned = cleaned.replace(tag, "");
        }
      });
    }
    return cleaned.trim();
  };

  const cleanSiteHead = processAndExtractLinks(rawSiteHead);
  const cleanPageHead = processAndExtractLinks(rawPageHead);

  // Ambil juga font dari raw_deps_page jika ada
  const rawDeps = (template as any)?.raw_deps_page;
  if (Array.isArray(rawDeps)) {
    rawDeps.forEach((dep: any) => {
      const url = typeof dep === "string" ? dep : dep?.url;
      if (typeof url === "string" && url.includes("fonts.googleapis.com")) {
        fontLinks.push(`<link rel="stylesheet" href="${normalizeFontUrl(url)}" />`);
      }
    });
  }

  // Deduplikasi font links
  const uniqueFontLinks = Array.from(new Set(fontLinks)).join("\n  ");

  // 4. Gabungan raw_css dari template level dan seluruh section
  const sectionCss = (template.sections || [])
    .map((s) => (s as any).raw_css || (s.settings as any)?.raw_css || "")
    .filter(Boolean)
    .join("\n");
  const combinedCss = [template.combinedRawCss, sectionCss].filter(Boolean).join("\n").trim();

  // 5. Gabungan raw_html dari seluruh section (gunakan sumber kanonik yang sama persis dengan detektor slot)
  let combinedHtml = getCanonicalTemplateHtml(template);

  // Deteksi dan beri tag slot foto otomatis
  const { html: taggedPhotoHtml } = detectAndTagPhotoSlots(combinedHtml);
  combinedHtml = taggedPhotoHtml;

  // Deteksi dan beri tag slot teks otomatis
  const { html: taggedTextHtml } = detectAndTagTextSlots(combinedHtml);
  combinedHtml = taggedTextHtml;

  // Deteksi dan beri tag slot peta / lokasi otomatis
  const { html: taggedMapHtml } = detectAndTagMapSlots(combinedHtml);
  combinedHtml = taggedMapHtml;

  // Terapkan data simulasi jika ada
  if (options?.simulationData && Object.keys(options.simulationData).length > 0) {
    combinedHtml = applySimulationDataToHtml(combinedHtml, options.simulationData);
  }

  // Terapkan foto baru (photoOverrides) jika ada
  const effectivePhotoOverrides = options?.photoOverrides || template.photoOverrides;
  if (effectivePhotoOverrides && Object.keys(effectivePhotoOverrides).length > 0) {
    combinedHtml = applyPhotoOverridesToHtml(combinedHtml, effectivePhotoOverrides);
  }

  // Terapkan URL link peta (mapOverrides) jika ada
  const effectiveMapOverrides = options?.mapOverrides || template.mapOverrides;
  if (effectiveMapOverrides && Object.keys(effectiveMapOverrides).length > 0) {
    combinedHtml = applyMapOverridesToHtml(combinedHtml, effectiveMapOverrides);
  }

  // Terapkan komponen Video Greeting jika diaktifkan (watermark / active)
  if (options?.videoGreetingMode && options.videoGreetingMode !== "disabled") {
    const vgHtml = generateVideoGreetingHtml(template, options.videoGreetingMode);
    combinedHtml = injectVideoGreetingIntoHtml(combinedHtml, vgHtml);
  }

  // 6. Ambil page_custom_code_footer (1x saja, fallback ke sections)
  const footer = (
    template.page_custom_code_footer ||
    (template as any).page_settings?.page_custom_code_footer ||
    (template as any).settings?.page_custom_code_footer ||
    (template.sections || [])
      .map((s: any) => s.page_custom_code_footer || s.settings?.page_custom_code_footer)
      .find(Boolean) ||
    ""
  ).trim();

  // 7. Deteksi berkas audio MP3 latar
  const includeBuiltInAudio = !options?.disableBuiltInAudio;
  const audioSrc =
    options?.audioUrl ||
    options?.backgroundMusic?.url ||
    template.audioUrl ||
    template.backgroundMusic?.url ||
    "";

  return `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  ${uniqueFontLinks}
  ${cleanSiteHead}
  ${cleanPageHead}
  ${combinedCss ? `<style id="inviteu-section-raw-css">\n${combinedCss}\n</style>` : ""}
  <style id="inviteu-preview-protection">
    html, body {
      margin: 0;
      padding: 0;
      width: 100%;
      min-height: 100%;
      box-sizing: border-box;
      -webkit-font-smoothing: antialiased;
      overflow-x: hidden;
      scrollbar-width: none;
      -ms-overflow-style: none;
    }
    html::-webkit-scrollbar, body::-webkit-scrollbar, ::-webkit-scrollbar {
      display: none;
      width: 0 !important;
      height: 0 !important;
    }
    *, *:before, *:after {
      box-sizing: inherit;
    }
    /* Sembunyikan broken image WordPress lokal (JANGAN sembunyikan aset upload dari /api/v1/) */
    img[src*="localhost"]:not([src*="/api/v1/"]),
    img[src*="127.0.0.1"]:not([src*="/api/v1/"]) {
      display: none !important;
    }
  </style>
  <style id="inviteu-interactive-styles">
    html body.inviteu-interactive [data-field]:not(#inviteu-never),
    html body.inviteu-interactive [data-text-slot]:not(#inviteu-never) {
      transition: outline 0.14s ease, box-shadow 0.14s ease, background-color 0.14s ease;
      position: relative;
      pointer-events: auto !important;
    }
    html body.inviteu-interactive [data-field]:not(#inviteu-never):hover,
    html body.inviteu-interactive [data-text-slot]:not(#inviteu-never):hover {
      outline: 1.5px solid rgba(245, 166, 56, 0.9) !important;
      outline-offset: 3px !important;
      border-radius: 3px;
      cursor: text !important;
    }
    html body.inviteu-interactive [data-canva-selected="true"]:not(#inviteu-never) {
      outline: 2px solid #F5A638 !important;
      outline-offset: 3px !important;
      box-shadow: 0 0 0 4px rgba(245, 166, 56, 0.2) !important;
      border-radius: 3px;
    }
    html body.inviteu-interactive [data-field][data-editing="true"]:not(#inviteu-never),
    html body.inviteu-interactive [data-text-slot][data-editing="true"]:not(#inviteu-never) {
      outline: 2px solid #F5A638 !important;
      outline-offset: 3px !important;
      background: rgba(255, 251, 243, 0.96) !important;
      color: #24140B !important;
      box-shadow: 0 0 0 4px rgba(245, 166, 56, 0.28) !important;
      border-radius: 4px;
      cursor: text !important;
      user-select: text !important;
      -webkit-user-select: text !important;
      pointer-events: auto !important;
      caret-color: #24140B;
      min-width: 24px;
      min-height: 1em;
    }
    html body.inviteu-interactive [data-photo-slot]:not(#inviteu-never) {
      transition: outline 0.15s ease, box-shadow 0.15s ease, filter 0.15s ease;
      pointer-events: auto !important;
    }
    html body.inviteu-interactive [data-photo-slot]:not(#inviteu-never):hover {
      outline: 2.5px solid #F5A638 !important;
      outline-offset: -2px !important;
      box-shadow: inset 0 0 0 9999px rgba(36, 20, 11, 0.12) !important;
      cursor: pointer !important;
    }
    html body.inviteu-interactive [data-map-slot]:not(#inviteu-never) {
      transition: outline 0.15s ease, box-shadow 0.15s ease;
      pointer-events: auto !important;
    }
    html body.inviteu-interactive [data-map-slot]:not(#inviteu-never):hover {
      outline: 2px solid #F5A638 !important;
      outline-offset: 3px !important;
      cursor: pointer !important;
    }
    html body.inviteu-interactive [data-editable="false"]:not(#inviteu-never):hover,
    html body.inviteu-interactive [data-locked-slot="true"]:not(#inviteu-never):hover {
      outline: 1.5px dashed rgba(140, 125, 112, 0.75) !important;
      outline-offset: 2px !important;
      cursor: not-allowed !important;
    }
    #inviteu-canva-badge.is-locked {
      background: #4A3E36;
      color: #E7DDD3;
      border-color: #9C8B7C;
    }
    #inviteu-canva-badge {
      position: fixed;
      z-index: 99998;
      pointer-events: none;
      display: none;
      align-items: center;
      gap: 5px;
      padding: 3px 9px;
      border-radius: 999px;
      background: #2D1C15;
      color: #FCE9C8;
      border: 1px solid #F5A638;
      font-family: system-ui, -apple-system, sans-serif;
      font-size: 10px;
      font-weight: 700;
      letter-spacing: 0.2px;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.25);
      white-space: nowrap;
    }
    .inviteu-slot-flash {
      outline: 2.5px solid #F5A638 !important;
      outline-offset: 2px !important;
      box-shadow: 0 0 0 4px rgba(245, 166, 56, 0.28) !important;
    }
    .inviteu-music-btn {
      position: fixed;
      bottom: 20px;
      right: 20px;
      width: 44px;
      height: 44px;
      border-radius: 50%;
      background: #361E10;
      color: #F5A638;
      border: 2px solid #F5A638;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      z-index: 99999;
      box-shadow: 0 6px 18px rgba(36, 20, 11, 0.28);
      transition: transform 0.2s ease, background-color 0.2s ease, border-color 0.2s ease, color 0.2s ease;
      padding: 0;
    }
    .inviteu-music-btn:hover {
      transform: scale(1.07);
    }
    .inviteu-music-btn.playing::after {
      content: "";
      position: absolute;
      inset: -4px;
      border-radius: 50%;
      border: 2px solid rgba(245, 166, 56, 0.55);
      animation: inviteu-music-pulse 1.8s ease-out infinite;
      pointer-events: none;
    }
    .inviteu-music-btn.muted {
      background: #5A4A40;
      color: #F3EAE0;
      border-color: #C4B4A6;
    }
    .inviteu-music-btn .icon-muted {
      display: none;
    }
    .inviteu-music-btn.muted .icon-playing {
      display: none;
    }
    .inviteu-music-btn.muted .icon-muted {
      display: block;
    }
    @keyframes inviteu-music-pulse {
      0% { transform: scale(1); opacity: 0.75; }
      100% { transform: scale(1.38); opacity: 0; }
    }
  </style>
  <script>
    document.addEventListener('error', function(e) {
      if (e.target && e.target.tagName === 'IMG') {
        e.target.style.display = 'none';
      }
    }, true);
  </script>
  <script id="inviteu-interactive-script">
    (function() {
      const IS_INTERACTIVE = ${options?.interactiveContentEditing ? "true" : "false"};
      const LOCKED_SLOTS = new Set(${JSON.stringify(options?.lockedSlotKeys || [])});
      let canvaBadgeEl = null;

      function ensureCanvaBadge() {
        if (!IS_INTERACTIVE) return null;
        if (!canvaBadgeEl && document.body) {
          canvaBadgeEl = document.createElement('div');
          canvaBadgeEl.id = 'inviteu-canva-badge';
          document.body.appendChild(canvaBadgeEl);
        }
        return canvaBadgeEl;
      }

      function showCanvaBadgeFor(el, label, isLocked) {
        const badge = ensureCanvaBadge();
        if (!badge || !el) return;
        const rect = el.getBoundingClientRect();
        if (rect.width === 0 && rect.height === 0) {
          badge.style.display = 'none';
          return;
        }
        badge.textContent = label;
        badge.classList.toggle('is-locked', Boolean(isLocked));
        badge.style.display = 'inline-flex';
        const top = Math.max(8, rect.top - 26);
        const left = Math.max(8, Math.min(window.innerWidth - 175, rect.left));
        badge.style.top = top + 'px';
        badge.style.left = left + 'px';
      }

      function hideCanvaBadge() {
        if (canvaBadgeEl) canvaBadgeEl.style.display = 'none';
      }

      function isElementLocked(el) {
        if (!el) return true;
        if (el.getAttribute('data-editable') === 'false' || el.closest('[data-editable="false"]')) {
          return true;
        }
        const slotKey =
          el.getAttribute('data-text-slot') ||
          el.getAttribute('data-photo-slot') ||
          el.getAttribute('data-map-slot') ||
          el.getAttribute('data-field');
        if (slotKey && LOCKED_SLOTS.has(slotKey)) {
          el.setAttribute('data-locked-slot', 'true');
          return true;
        }
        return false;
      }

      function setSelectedElement(el, badgeLabel, isLocked) {
        document.querySelectorAll('[data-canva-selected="true"]').forEach(function(prev) {
          if (prev !== el) prev.removeAttribute('data-canva-selected');
        });
        if (el) {
          el.setAttribute('data-canva-selected', 'true');
          if (badgeLabel) showCanvaBadgeFor(el, badgeLabel, isLocked);
        } else {
          hideCanvaBadge();
        }
      }

      function isPhotoLikeElement(el) {
        if (!el) return false;
        return el.tagName === 'IMG' ||
          el.hasAttribute('data-photo-slot') ||
          (el.style && el.style.backgroundImage && el.style.backgroundImage !== 'none') ||
          (el.className && typeof el.className === 'string' && (el.className.includes('photo') || el.className.includes('image')));
      }

      function asElement(node) {
        if (!node) return null;
        return node.nodeType === 1 ? node : node.parentElement || null;
      }

      function readElementPlainText(el) {
        if (!el) return '';
        const html = el.innerHTML || '';
        if (new RegExp('<(?:br|div|p)\\b', 'i').test(html)) {
          return (el.innerText || el.textContent || '').replace(new RegExp('\\r\\n', 'g'), '\\n');
        }
        return (el.textContent || '').replace(new RegExp('\\r\\n', 'g'), '\\n');
      }

      function writeElementPlainText(el, value) {
        if (!el) return;
        const str = String(value == null ? '' : value);
        el.setAttribute('data-inviteu-raw-value', str);
        if (str.indexOf('\\n') !== -1) {
          const escaped = str
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(new RegExp('\\r?\\n', 'g'), '<br>');
          el.innerHTML = escaped;
        } else {
          el.textContent = str;
        }
      }

      function enterInlineTextEdit(target) {
        if (!IS_INTERACTIVE || !target || isPhotoLikeElement(target)) return;
        if (isElementLocked(target)) {
          setSelectedElement(target, 'Terkunci · Tidak dapat diedit', true);
          return;
        }
        if (target.getAttribute('data-editing') === 'true') return;

        const originalValue =
          target.getAttribute('data-inviteu-raw-value') !== null
            ? target.getAttribute('data-inviteu-raw-value')
            : readElementPlainText(target);
        let canceled = false;

        setSelectedElement(target, 'Mengedit teks · Enter selesai', false);
        target.setAttribute('contenteditable', 'true');
        target.setAttribute('data-editing', 'true');
        target.style.setProperty('user-select', 'text', 'important');
        target.style.setProperty('-webkit-user-select', 'text', 'important');
        target.style.setProperty('pointer-events', 'auto', 'important');
        target.style.setProperty('cursor', 'text', 'important');

        // Focus & place caret at end cleanly
        try {
          target.focus();
          const range = document.createRange();
          range.selectNodeContents(target);
          range.collapse(false);
          const sel = window.getSelection();
          if (sel) {
            sel.removeAllRanges();
            sel.addRange(range);
          }
        } catch (_err) {
          target.focus();
        }

        const slotKey = target.getAttribute('data-text-slot') || target.getAttribute('data-field');
        if (slotKey && window.parent) {
          window.parent.postMessage({
            type: 'INVITEU_SELECT_SLOT',
            slotKey: slotKey,
            slotType: 'text',
            inlineEditing: true
          }, '*');
        }

        const onPaste = function(ev) {
          ev.preventDefault();
          const text = (ev.clipboardData || window.clipboardData)?.getData('text/plain') || '';
          document.execCommand('insertText', false, text);
        };

        const onInput = function() {
          const currentText = readElementPlainText(target);
          target.setAttribute('data-inviteu-raw-value', currentText);
          if (slotKey && window.parent) {
            window.parent.postMessage({
              type: 'INVITEU_TEXT_UPDATE',
              slotKey: slotKey,
              value: currentText
            }, '*');
          }
        };

        const onFinish = function() {
          target.removeAttribute('contenteditable');
          target.removeAttribute('data-editing');
          target.style.removeProperty('user-select');
          target.style.removeProperty('-webkit-user-select');
          target.style.removeProperty('pointer-events');
          target.style.removeProperty('cursor');

          const finalText = canceled ? originalValue : readElementPlainText(target);
          if (canceled) {
            writeElementPlainText(target, originalValue);
          } else {
            target.setAttribute('data-inviteu-raw-value', finalText);
          }
          if (slotKey && window.parent) {
            window.parent.postMessage({
              type: 'INVITEU_TEXT_UPDATE',
              slotKey: slotKey,
              value: finalText
            }, '*');
          }

          showCanvaBadgeFor(target, 'Teks · Klik 2x untuk edit', false);
          target.removeEventListener('paste', onPaste);
          target.removeEventListener('input', onInput);
          target.removeEventListener('blur', onFinish);
          target.removeEventListener('keydown', onKeyDown);
        };

        const onKeyDown = function(ev) {
          if (ev.key === 'Enter' && !ev.shiftKey) {
            ev.preventDefault();
            target.blur();
          } else if (ev.key === 'Escape') {
            ev.preventDefault();
            canceled = true;
            target.blur();
          }
        };

        target.addEventListener('paste', onPaste);
        target.addEventListener('input', onInput);
        target.addEventListener('blur', onFinish);
        target.addEventListener('keydown', onKeyDown);
      }

      // Canva-style hover cue (respects locked/non-editable rules)
      if (IS_INTERACTIVE) {
        document.addEventListener('mouseover', function(e) {
          if (document.querySelector('[data-editing="true"]')) return;
          const el = asElement(e.target);
          if (!el || !el.closest) return;
          const photoEl = el.closest('[data-photo-slot]');
          if (photoEl) {
            const locked = isElementLocked(photoEl);
            showCanvaBadgeFor(photoEl, locked ? 'Foto terkunci' : 'Foto · Klik untuk ganti', locked);
            return;
          }
          const mapEl = el.closest('[data-map-slot]');
          if (mapEl) {
            const locked = isElementLocked(mapEl);
            showCanvaBadgeFor(mapEl, locked ? 'Link peta terkunci' : 'Maps · Klik untuk edit link', locked);
            return;
          }
          const textEl = el.closest('[data-text-slot], [data-field]');
          if (textEl && !isPhotoLikeElement(textEl)) {
            const locked = isElementLocked(textEl);
            showCanvaBadgeFor(textEl, locked ? 'Terkunci · Bawaan template' : 'Teks · Klik 2x untuk edit', locked);
            return;
          }
          hideCanvaBadge();
        });

        let scrollReportTimer = null;
        window.addEventListener('scroll', function() {
          hideCanvaBadge();
          if (scrollReportTimer) clearTimeout(scrollReportTimer);
          scrollReportTimer = setTimeout(function() {
            if (window.parent) {
              window.parent.postMessage({
                type: 'INVITEU_SCROLL_POS',
                scrollY: window.scrollY || document.documentElement.scrollTop || 0
              }, '*');
            }
          }, 80);
        }, { passive: true });
      }

      // 1. Double-click in CAPTURE phase directly edits editable text (Canva behavior; blocked for locked elements)
      let lastTextClickTarget = null;
      let lastTextClickTime = 0;

      document.addEventListener('dblclick', function(e) {
        if (!IS_INTERACTIVE) return;
        const el = asElement(e.target);
        if (!el || !el.closest) return;
        const target = el.closest('[data-text-slot], [data-field]');
        if (!target || isPhotoLikeElement(target)) return;
        e.preventDefault();
        e.stopPropagation();
        enterInlineTextEdit(target);
      }, true);

      // 2. Single-click selects & syncs 3 panels (Left sidebar + Right inspector + Canvas);
      //    also supports rapid 2nd click (< 400ms) fallback into inline edit in case scaled iframe drops dblclick.
      document.addEventListener('click', function(e) {
        const el = asElement(e.target);
        if (!el || !el.closest) return;
        if (el.closest('[data-editing="true"]')) return;

        const mapSlotTarget = el.closest('[data-map-slot]');
        if (mapSlotTarget) {
          const slotKey = mapSlotTarget.getAttribute('data-map-slot');
          const locked = isElementLocked(mapSlotTarget);
          if (slotKey && window.parent) {
            window.parent.postMessage({
              type: 'INVITEU_SELECT_SLOT',
              slotKey: slotKey,
              slotType: 'map'
            }, '*');
          }

          e.preventDefault();
          e.stopPropagation();

          if (IS_INTERACTIVE) {
            setSelectedElement(mapSlotTarget, locked ? 'Link peta terkunci' : 'Link Maps · Edit di panel kanan', locked);
            return;
          }

          const rawMapUrl = (
            mapSlotTarget.getAttribute('data-map-url') ||
            mapSlotTarget.getAttribute('href') ||
            ''
          ).trim();
          const safeMapUrl = new RegExp('^https?://', 'i').test(rawMapUrl)
            ? rawMapUrl
            : new RegExp('^(?:maps\\.|goo\\.gl/|www\\.google\\.|google\\.)', 'i').test(rawMapUrl)
            ? 'https://' + rawMapUrl
            : '';

          if (safeMapUrl) {
            const opened = window.open(safeMapUrl, '_blank', 'noopener,noreferrer');
            if (!opened && window.parent) {
              window.parent.postMessage({
                type: 'INVITEU_OPEN_EXTERNAL_URL',
                url: safeMapUrl
              }, '*');
            }
          }
          return;
        }

        const photoSlotTarget = el.closest('[data-photo-slot]');
        if (photoSlotTarget) {
          if (!IS_INTERACTIVE) return;
          e.preventDefault();
          e.stopPropagation();
          const locked = isElementLocked(photoSlotTarget);
          const slotKey = photoSlotTarget.getAttribute('data-photo-slot');
          const fieldKey = photoSlotTarget.getAttribute('data-field');
          setSelectedElement(photoSlotTarget, locked ? 'Foto terkunci' : 'Foto · Pilih file baru', locked);
          if (slotKey && window.parent) {
            window.parent.postMessage({
              type: 'INVITEU_SELECT_SLOT',
              slotKey: slotKey,
              slotType: 'photo'
            }, '*');
            if (!locked) {
              window.parent.postMessage({
                type: 'INVITEU_PHOTO_PICK',
                slotKey: slotKey,
                fieldKey: fieldKey || undefined
              }, '*');
            }
          }
          return;
        }

        if (!IS_INTERACTIVE) return;

        const textTarget = el.closest('[data-text-slot], [data-field]');
        if (textTarget && !isPhotoLikeElement(textTarget)) {
          // Only preventDefault on interactive tags (a/button/label) so native dblclick stays unobstructed on headings/paragraphs
          if (textTarget.closest('a, button, label')) {
            e.preventDefault();
          }
          e.stopPropagation();

          const now = Date.now();
          const isRapidSecondClick =
            lastTextClickTarget === textTarget && now - lastTextClickTime < 420;
          lastTextClickTarget = textTarget;
          lastTextClickTime = now;

          if (isRapidSecondClick || e.detail >= 2) {
            enterInlineTextEdit(textTarget);
            return;
          }

          const locked = isElementLocked(textTarget);
          const slotKey = textTarget.getAttribute('data-text-slot') || textTarget.getAttribute('data-field');
          setSelectedElement(
            textTarget,
            locked ? 'Terkunci · Bawaan template' : 'Teks dipilih · Klik 2x untuk edit',
            locked
          );
          if (slotKey && window.parent) {
            window.parent.postMessage({
              type: 'INVITEU_SELECT_SLOT',
              slotKey: slotKey,
              slotType: 'text'
            }, '*');
          }
          return;
        }

        const target = el.closest('[data-field]');
        if (!target) {
          lastTextClickTarget = null;
          setSelectedElement(null, '', false);
          return;
        }

        if (isPhotoLikeElement(target)) {
          e.preventDefault();
          e.stopPropagation();
          const locked = isElementLocked(target);
          setSelectedElement(target, locked ? 'Foto terkunci' : 'Foto · Pilih file baru', locked);
          const fieldKey = target.getAttribute('data-field');
          if (fieldKey && window.parent) {
            window.parent.postMessage({
              type: 'INVITEU_SELECT_SLOT',
              slotKey: fieldKey,
              slotType: 'photo'
            }, '*');
            if (!locked) {
              window.parent.postMessage({
                type: 'INVITEU_IMAGE_PICK',
                fieldKey: fieldKey
              }, '*');
            }
          }
        }
      }, true);

      // 3. Audio player autoplay & mute toggle
      function initAudioPlayer() {
        const musicBtn = document.getElementById('inviteu-music-toggle');
        const bgAudio = document.getElementById('inviteu-bg-music');
        if (!musicBtn || !bgAudio) return;

        let userMuted = false;

        function setVisualState(playing) {
          if (playing) {
            musicBtn.classList.add('playing');
            musicBtn.classList.remove('muted');
            musicBtn.setAttribute('title', 'Bisukan Musik');
            musicBtn.setAttribute('aria-label', 'Bisukan Musik');
            musicBtn.setAttribute('aria-pressed', 'false');
          } else {
            musicBtn.classList.remove('playing');
            musicBtn.classList.add('muted');
            musicBtn.setAttribute('title', 'Nyalakan Musik');
            musicBtn.setAttribute('aria-label', 'Nyalakan Musik');
            musicBtn.setAttribute('aria-pressed', 'true');
          }
        }

        function tryAutoPlay() {
          if (userMuted || !bgAudio.getAttribute('src')) return;
          bgAudio.muted = false;
          const playPromise = bgAudio.play();
          if (playPromise && typeof playPromise.then === 'function') {
            playPromise.then(function() {
              setVisualState(true);
            }).catch(function() {
              setVisualState(false);
              const resumeOnce = function() {
                document.removeEventListener('pointerdown', resumeOnce);
                document.removeEventListener('keydown', resumeOnce);
                if (!userMuted && bgAudio.getAttribute('src')) {
                  bgAudio.muted = false;
                  bgAudio.play().then(function() { setVisualState(true); }).catch(function() {});
                }
              };
              document.addEventListener('pointerdown', resumeOnce, { once: true });
              document.addEventListener('keydown', resumeOnce, { once: true });
            });
          }
        }

        bgAudio.addEventListener('play', function() { setVisualState(true); });
        bgAudio.addEventListener('pause', function() { setVisualState(false); });

        musicBtn.onclick = function(e) {
          e.preventDefault();
          e.stopPropagation();
          if (!bgAudio.paused && !bgAudio.muted) {
            userMuted = true;
            bgAudio.muted = true;
            bgAudio.pause();
            setVisualState(false);
          } else {
            userMuted = false;
            bgAudio.muted = false;
            bgAudio.play().then(function() {
              setVisualState(true);
            }).catch(function(err) {
              console.warn('Audio play prevented:', err);
            });
          }
        };

        tryAutoPlay();
      }

      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', function() {
          initAudioPlayer();
          if (window.parent) {
            window.parent.postMessage({ type: 'INVITEU_IFRAME_READY' }, '*');
          }
        });
      } else {
        initAudioPlayer();
        if (window.parent) {
          window.parent.postMessage({ type: 'INVITEU_IFRAME_READY' }, '*');
        }
      }

      // 4. Message bridge
      window.addEventListener('message', function(e) {
        if (!e.data) return;
        if (e.data.type === 'INVITEU_APPLY_PHOTO') {
          const slotKey = e.data.slotKey;
          const dataUrl = e.data.dataUrl;
          if (slotKey && dataUrl) {
            const elements = document.querySelectorAll('[data-photo-slot="' + slotKey + '"]');
            elements.forEach(function(el) {
              if (el.tagName === 'IMG') {
                if (!el.hasAttribute('data-orig-src')) {
                  el.setAttribute('data-orig-src', el.getAttribute('src') || '');
                }
                el.removeAttribute('srcset');
                el.removeAttribute('data-src');
                el.removeAttribute('data-lazy-src');
                if (el.parentElement && el.parentElement.tagName === 'PICTURE') {
                  el.parentElement.querySelectorAll('source').forEach(function(srcEl) {
                    srcEl.setAttribute('srcset', dataUrl);
                  });
                }
                el.src = dataUrl;
                el.style.setProperty('object-fit', 'cover', 'important');
                el.style.setProperty('display', 'block', 'important');
                el.style.setProperty('opacity', '1', 'important');
                el.style.setProperty('visibility', 'visible', 'important');
              } else {
                if (!el.hasAttribute('data-orig-bg')) {
                  el.setAttribute('data-orig-bg', el.style.backgroundImage || '');
                }
                el.style.setProperty('background-image', 'url("' + dataUrl + '")', 'important');
                el.style.setProperty('background-size', 'cover', 'important');
                el.style.setProperty('background-position', 'center', 'important');
                el.style.setProperty('background-repeat', 'no-repeat', 'important');
                el.style.setProperty('background-color', 'transparent', 'important');

                const childImg = el.querySelector('img');
                if (childImg) {
                  if (!childImg.hasAttribute('data-orig-src')) {
                    childImg.setAttribute('data-orig-src', childImg.getAttribute('src') || '');
                  }
                  childImg.removeAttribute('srcset');
                  childImg.src = dataUrl;
                  childImg.style.setProperty('object-fit', 'cover', 'important');
                  childImg.style.setProperty('display', 'block', 'important');
                  childImg.style.setProperty('opacity', '1', 'important');
                  childImg.style.setProperty('visibility', 'visible', 'important');
                }
              }
            });
          }
        } else if (e.data.type === 'INVITEU_RESET_PHOTO') {
          const slotKey = e.data.slotKey;
          if (slotKey) {
            const elements = document.querySelectorAll('[data-photo-slot="' + slotKey + '"]');
            elements.forEach(function(el) {
              if (el.tagName === 'IMG') {
                const orig = el.getAttribute('data-orig-src');
                if (orig !== null) {
                  el.src = orig;
                }
              } else {
                const origBg = el.getAttribute('data-orig-bg');
                if (origBg !== null) {
                  if (origBg) {
                    el.style.setProperty('background-image', origBg, 'important');
                  } else {
                    el.style.removeProperty('background-image');
                  }
                }
                const childImg = el.querySelector('img');
                if (childImg) {
                  const origChild = childImg.getAttribute('data-orig-src');
                  if (origChild !== null) {
                    childImg.src = origChild;
                  }
                }
              }
            });
          }
        } else if (e.data.type === 'INVITEU_FOCUS_SLOT') {
          const slotKey = e.data.slotKey;
          const slotType = e.data.slotType;
          if (slotKey) {
            let el = null;
            if (slotType === 'photo') {
              el = document.querySelector('[data-photo-slot="' + slotKey + '"]');
            } else if (slotType === 'map') {
              el = document.querySelector('[data-map-slot="' + slotKey + '"]');
            } else {
              el = document.querySelector('[data-text-slot="' + slotKey + '"], [data-field="' + slotKey + '"]');
            }
            if (el) {
              document.querySelectorAll('.inviteu-slot-flash').forEach(function(prev) {
                prev.classList.remove('inviteu-slot-flash');
              });
              el.scrollIntoView({ behavior: 'smooth', block: 'center' });
              el.classList.add('inviteu-slot-flash');
              setTimeout(function() {
                el.classList.remove('inviteu-slot-flash');
              }, 1600);
            }
          }
        } else if (e.data.type === 'INVITEU_APPLY_TEXT') {
          const slotKey = e.data.slotKey;
          const value = e.data.value;
          if (slotKey !== undefined && value !== undefined) {
            const elements = document.querySelectorAll('[data-text-slot="' + slotKey + '"], [data-field="' + slotKey + '"]');
            elements.forEach(function(el) {
              if (el.getAttribute('data-editing') === 'true' || document.activeElement === el) return;
              const prevRaw = el.getAttribute('data-inviteu-raw-value');
              const currentText = prevRaw !== null ? prevRaw : readElementPlainText(el);
              if (currentText !== String(value)) {
                writeElementPlainText(el, value);
              }
            });
          }
        } else if (e.data.type === 'INVITEU_SCROLL_TO_ADDON') {
          const addonEl = document.getElementById('inviteu-video-greeting-addon');
          if (addonEl) {
            addonEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }
        } else if (e.data.type === 'INVITEU_RESTORE_SCROLL' && typeof e.data.scrollY === 'number') {
          window.scrollTo(0, e.data.scrollY);
        } else if (e.data.type === 'INVITEU_APPLY_MAP') {
          const slotKey = e.data.slotKey;
          const rawUrl = (e.data.url || '').trim();
          const normalizedUrl = new RegExp('^https?://', 'i').test(rawUrl)
            ? rawUrl
            : new RegExp('^(?:maps\\.|goo\\.gl/|www\\.google\\.|google\\.)', 'i').test(rawUrl)
            ? 'https://' + rawUrl
            : '';
          if (slotKey !== undefined) {
            const elements = document.querySelectorAll('[data-map-slot="' + slotKey + '"]');
            elements.forEach(function(el) {
              el.setAttribute('data-map-url', normalizedUrl);
              if (el.tagName === 'A') {
                el.href = normalizedUrl || '#';
                el.target = '_blank';
                el.rel = 'noopener noreferrer';
              } else {
                el.onclick = normalizedUrl ? function() { window.open(normalizedUrl, '_blank', 'noopener,noreferrer'); } : null;
              }
            });
          }
        } else if (e.data.type === 'INVITEU_SIMULATION_UPDATE') {
          const data = e.data.payload || {};
          for (const [key, val] of Object.entries(data)) {
            if (val === undefined || val === null) continue;
            const elements = document.querySelectorAll('[data-text-slot="' + key + '"], [data-field="' + key + '"]');
            elements.forEach(function(el) {
              if (el.getAttribute('data-editing') === 'true' || document.activeElement === el) return;
              if (el.tagName === 'IMG') {
                el.removeAttribute('srcset');
                el.src = val;
              } else if (el.style && (el.style.backgroundImage || (el.className && el.className.indexOf('photo') !== -1))) {
                el.style.setProperty('background-image', 'url("' + val + '")', 'important');
              } else {
                const prevRaw = el.getAttribute('data-inviteu-raw-value');
                const currentText = prevRaw !== null ? prevRaw : readElementPlainText(el);
                if (currentText !== String(val)) {
                  writeElementPlainText(el, val);
                }
              }
            });
          }
        } else if (e.data.type === 'INVITEU_AUDIO_UPDATE') {
          const audioEl = document.getElementById('inviteu-bg-music');
          const btnEl = document.getElementById('inviteu-music-toggle');
          if (e.data.audioUrl) {
            if (audioEl) {
              audioEl.src = e.data.audioUrl;
              audioEl.muted = false;
              audioEl.play().then(function() {
                if (btnEl) {
                  btnEl.classList.add('playing');
                  btnEl.classList.remove('muted');
                }
              }).catch(function() {
                if (btnEl) {
                  btnEl.classList.remove('playing');
                  btnEl.classList.add('muted');
                }
              });
            }
            if (btnEl) btnEl.style.display = 'flex';
          } else {
            if (audioEl) {
              audioEl.pause();
              audioEl.src = '';
            }
            if (btnEl) {
              btnEl.classList.remove('playing');
              btnEl.classList.add('muted');
              btnEl.style.display = 'none';
            }
          }
        }
      });
    })();
  </script>
</head>
<body class="${options?.interactiveContentEditing ? "inviteu-interactive" : ""}">
  <div class="elementor-widget-uichemy-composer">
    <div class="elementor-widget-container">
      ${combinedHtml}
    </div>
  </div>
  ${footer}
  ${includeBuiltInAudio
      ? `<audio id="inviteu-bg-music" loop preload="auto" autoplay playsinline ${audioSrc ? `src="${audioSrc}"` : ""}></audio>
  <button id="inviteu-music-toggle" class="inviteu-music-btn" title="Bisukan Musik" aria-label="Bisukan Musik" style="${audioSrc ? "display: flex;" : "display: none;"}">
    <svg class="icon-playing" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M9 18V5l12-2v13"></path>
      <circle cx="6" cy="18" r="3"></circle>
      <circle cx="18" cy="16" r="3"></circle>
    </svg>
    <svg class="icon-muted" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M9 18V5l12-2v13" opacity="0.55"></path>
      <circle cx="6" cy="18" r="3" opacity="0.55"></circle>
      <circle cx="18" cy="16" r="3" opacity="0.55"></circle>
      <line x1="3" y1="3" x2="21" y2="21" stroke-width="2.4"></line>
    </svg>
  </button>`
      : ""
    }
</body>
</html>`;
}
