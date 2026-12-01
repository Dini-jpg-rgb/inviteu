import React from "react";
import { WidgetRendererProps } from "./types";

/**
 * Fallback Visual Renderer untuk Widget Custom / Struktur JSON Umum
 *
 * Menggantikan kotak peringatan error dengan tampilan blok visual yang elegan,
 * bersih, dan adaptif terhadap palet warna template (theme_tokens).
 */
export function FallbackWidget({
  id,
  name,
  type,
  settings = {},
  content = {},
}: WidgetRendererProps & { type?: string }) {
  const contentObj = (content && typeof content === "object" ? content : {}) as Record<string, any>;
  const settingsObj = (settings && typeof settings === "object" ? settings : {}) as Record<string, any>;

  // 1. Ekstraksi Judul
  const title =
    contentObj.title ||
    contentObj.heading ||
    contentObj.name ||
    contentObj.header ||
    settingsObj.title ||
    name ||
    (type ? type.replace(/([A-Z])/g, " $1").replace(/_/g, " ") : "Informasi Undangan");

  // 2. Ekstraksi Subjudul / Kategori
  const subtitle =
    contentObj.subtitle ||
    contentObj.subheading ||
    contentObj.category ||
    contentObj.label ||
    settingsObj.subtitle ||
    "";

  // 3. Ekstraksi Teks / Deskripsi
  const description =
    contentObj.description ||
    contentObj.text ||
    contentObj.paragraph ||
    contentObj.body ||
    contentObj.message ||
    contentObj.quote ||
    settingsObj.description ||
    "";

  // 4. Ekstraksi Gambar
  const rawImage =
    contentObj.image ||
    contentObj.imageUrl ||
    contentObj.bgImage ||
    contentObj.photo ||
    contentObj.coverImage ||
    contentObj.src ||
    contentObj.url ||
    settingsObj.bgImage ||
    settingsObj.imageUrl;

  const imageUrl =
    typeof rawImage === "string" &&
    (rawImage.startsWith("http") || rawImage.startsWith("/") || rawImage.startsWith("data:image"))
      ? rawImage
      : null;

  // 5. Ekstraksi Tombol / CTA
  const buttonText =
    contentObj.buttonText ||
    contentObj.btnText ||
    contentObj.cta ||
    contentObj.actionText ||
    settingsObj.buttonText ||
    "";

  // 6. Ekstraksi Warna & Styling (Prioritas: lokal -> CSS variable)
  const bgColor =
    settingsObj.backgroundColor ||
    contentObj.backgroundColor ||
    "var(--surface-color, #FFFFFF)";
  const textColor =
    settingsObj.textColor ||
    contentObj.textColor ||
    "var(--text-color, #2C1810)";
  const accentColor =
    settingsObj.accentColor ||
    contentObj.accentColor ||
    "var(--secondary-color, #FFAD38)";
  const borderColor =
    settingsObj.borderColor ||
    contentObj.borderColor ||
    "var(--border-color, #EAE5DF)";

  // 7. Ekstraksi Key-Value Tambahan untuk Pratinjau Terstruktur
  const ignoredKeys = new Set([
    "title",
    "heading",
    "name",
    "header",
    "subtitle",
    "subheading",
    "category",
    "label",
    "description",
    "text",
    "paragraph",
    "body",
    "message",
    "quote",
    "image",
    "imageUrl",
    "bgImage",
    "photo",
    "coverImage",
    "src",
    "url",
    "buttonText",
    "btnText",
    "cta",
    "actionText",
    "backgroundColor",
    "textColor",
    "accentColor",
    "borderColor",
    "raw_html",
    "raw_css",
    "alignment",
    "paddingY",
    "borderRadius",
    "fontFamily",
  ]);

  const detailEntries = Object.entries({ ...settingsObj, ...contentObj })
    .filter(([k, v]) => {
      if (ignoredKeys.has(k)) return false;
      if (typeof v === "string" && v.trim().length > 0 && v.length < 100) return true;
      if (typeof v === "number" || typeof v === "boolean") return true;
      return false;
    })
    .slice(0, 6);

  return (
    <div
      id={id}
      className="p-5 sm:p-6 rounded-2xl border transition-all my-2.5 shadow-xs"
      style={{
        backgroundColor: bgColor,
        borderColor: borderColor,
        color: textColor,
      }}
    >
      {subtitle && (
        <span
          className="text-[10px] sm:text-[11px] font-bold uppercase tracking-widest block mb-1.5"
          style={{ color: accentColor }}
        >
          {String(subtitle)}
        </span>
      )}

      {title && (
        <h3
          className="font-['Playfair_Display'] font-semibold text-lg sm:text-xl leading-snug mb-2"
          style={{ color: textColor }}
        >
          {String(title)}
        </h3>
      )}

      {imageUrl && (
        <div className="my-3 overflow-hidden rounded-xl border border-black/5 max-h-56">
          <img
            src={imageUrl}
            alt={String(title)}
            className="w-full h-auto object-cover max-h-56"
            onError={(e) => {
              (e.target as HTMLElement).style.display = "none";
            }}
          />
        </div>
      )}

      {description && (
        <p className="text-xs sm:text-sm opacity-85 leading-relaxed mb-3">
          {String(description)}
        </p>
      )}

      {detailEntries.length > 0 && (
        <div className="grid grid-cols-2 gap-2 my-3 text-xs bg-black/5 dark:bg-white/5 p-3 rounded-lg">
          {detailEntries.map(([k, v]) => (
            <div key={k} className="truncate">
              <span className="font-semibold capitalize opacity-70 block text-[10px]">
                {k.replace(/([A-Z])/g, " $1")}:
              </span>
              <span className="font-medium text-xs truncate block">{String(v)}</span>
            </div>
          ))}
        </div>
      )}

      {buttonText && (
        <div className="mt-3">
          <div
            className="inline-block px-5 py-2 rounded-full text-xs font-bold text-white shadow-xs cursor-pointer hover:opacity-90 transition-opacity"
            style={{ backgroundColor: accentColor }}
          >
            {String(buttonText)}
          </div>
        </div>
      )}
    </div>
  );
}
