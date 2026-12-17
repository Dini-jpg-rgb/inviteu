"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { PartnerTemplateItem } from "../data";
import { usePartner } from "@/context/PartnerContext";
import { LocalDesignerTemplate } from "@/app/(designer)/designer/DesignerTemplatesContext";
import {
  loadTemplatesFromIndexedDB,
  loadTemplatesFromLocalStorageCache,
} from "@/lib/designer-storage";

const UnifiedTemplatePreview = dynamic(
  () =>
    import("@/components/designer/preview/UnifiedTemplatePreview").then(
      (m) => m.UnifiedTemplatePreview
    ),
  { ssr: false }
);
import {
  INITIAL_PACKAGE_ITEMS,
  PACKAGES_STORAGE_KEY,
  PackageItemData,
  getPackagesFromStorage,
} from "../../../(admin)/admin/packages/data";
import { MogranLauraInvitation } from "@/app/(designer)/designer/templates/components/MogranLauraInvitation";
import { BaliTropicalInvitation } from "@/app/(designer)/designer/templates/components/BaliTropicalInvitation";
import { EmeraldGoldBasicInvitation } from "@/app/(designer)/designer/templates/components/EmeraldGoldBasicInvitation";
import { JavaneseElegantInvitation } from "./JavaneseElegantInvitation";
import { RoyalGoldInvitation } from "./RoyalGoldInvitation";
import { LaviciaInvitation } from "./LaviciaInvitation";
import SoftPastelFloralInvitation from "./SoftPastelFloralInvitation";
import { EnvelopeBurgundyInvitation } from "./EnvelopeBurgundyInvitation";
import { RusticGardenInvitation } from "./RusticGardenInvitation";
import RetroInvitation from "./RetroInvitation";
import { NavyaInvitation } from "./NavyaInvitation";
import { VinaInvitation } from "./VinaInvitation";
import { NavyElegantInvitation } from "./NavyElegantInvitation";
import { EleganBrownInvitation } from "./EleganBrownInvitation";
import { SoftMocaInvitation } from "./SoftMocaInvitation";
import {
  ProTemplateInvitation,
  PRO_TEMPLATE_META,
  isProTemplateSlug,
  type ProTemplateSlug,
} from "./ProTemplateRenderer";

export interface TemplatePreviewModalProps {
  template: PartnerTemplateItem;
  onClose?: () => void;
  closeHref?: string;
}

const TIER_LEVELS: Record<string, number> = {
  basic: 1,
  medium: 2,
  pro: 3,
  premium: 4,
};

function getTemplateColorPalette(template: PartnerTemplateItem): string[] {
  const slug = template.themeSlug.toLowerCase();
  if (isProTemplateSlug(slug)) {
    return [...PRO_TEMPLATE_META[slug].palette];
  }
  if (slug === "soft-moca" || slug === "soft_moca") {
    return ["#f6f3f0", "#8d7666", "#5c4e41"];
  }
  if (slug === "elegan-brown" || slug === "elegan_brown") {
    return ["#ffffff", "#8c6f55", "#624830"];
  }
  if (slug === "navy-elegant" || slug === "navy_elegant") {
    return ["#f5f7fa", "#465884", "#1b2442"];
  }
  if (slug === "vina") {
    return ["#fbf7f0", "#cdb08a", "#6b5a45"];
  }
  if (slug === "navya") {
    return ["#fbf9f2", "#a5a38d", "#72705f"];
  }
  if (slug === "retro") {
    return ["#f3e9d6", "#b5472e", "#1c1814"];
  }
  if (slug === "rustic-garden" || slug === "rustic_garden") {
    return ["#f5efe6", "#d9ccb9", "#4a2a10"];
  }
  if (slug === "envelope-burgundy" || slug === "envelope_burgundy") {
    return ["#fff1f1", "#d48c8c", "#9e5252"];
  }
  if (slug === "soft-pastel-floral" || slug === "soft_pastel_floral") {
    return ["#fff8f2", "#e3939f", "#b6a3cc"];
  }
  if (slug === "lavicia") {
    return ["#f5f5f5", "#9da696", "#4a5146"];
  }
  if (slug === "royal-gold" || slug === "royal_gold") {
    return ["#f6f0e1", "#c9a24b", "#0b1b3a"];
  }
  if (slug === "javanesse-elegant" || slug === "javanese-elegant") {
    return ["#f8f5ec", "#c5a059", "#243320"];
  }
  if (slug === "emerald-gold-basic") {
    return ["#faf7f0", "#c59b4e", "#0f4a38"];
  }
  if (slug === "bali-tropical") {
    return ["#f3eee6", "#d7ab58", "#102218"];
  }
  return ["#f6f3f0", template.dotColor || "#7c8c6b", "#2a3b2c"];
}

function getTemplateWidgets(template: PartnerTemplateItem): string[] {
  const s = template.sections.toLowerCase();
  const widgets: string[] = ["Event Details"];
  if (s.includes("countdown") || s.includes("hitung mundur") || s.includes("save the date")) {
    widgets.push("Countdown");
  }
  if (s.includes("galeri") || s.includes("gallery") || s.includes("snapshot") || s.includes("portraits")) {
    widgets.push("Gallery");
  }
  widgets.push("Music");
  if (s.includes("rsvp") || s.includes("konfirmasi")) {
    widgets.push("RSVP");
  }
  if (s.includes("buku tamu") || s.includes("guestbook") || s.includes("ucapan") || s.includes("doa")) {
    widgets.push("Guestbook");
  }
  if (s.includes("hadiah") || s.includes("amplop") || s.includes("gift") || s.includes("tanda kasih")) {
    widgets.push("Digital Gift");
  }
  if (s.includes("lokasi") || s.includes("map") || s.includes("location") || s.includes("waktu & tempat") || s.includes("acara")) {
    widgets.push("Location Maps");
  }
  return widgets;
}

export function TemplatePreviewModal({
  template,
  onClose,
  closeHref = "/templates",
}: TemplatePreviewModalProps) {
  const { activePackage, lang } = usePartner();
  const isEn = lang === "EN";
  const [adminPackages, setAdminPackages] = useState<PackageItemData[]>(
    INITIAL_PACKAGE_ITEMS
  );
  const [designerPreviewTemplate, setDesignerPreviewTemplate] =
    useState<LocalDesignerTemplate | null>(null);

  useEffect(() => {
    let active = true;
    const matchTarget = (list: LocalDesignerTemplate[] | null) => {
      if (!list || list.length === 0) return null;
      return (
        list.find(
          (item) =>
            (template.designerTemplateId !== undefined &&
              item.id === template.designerTemplateId) ||
            (template.designerSlug && item.slug === template.designerSlug)
        ) || null
      );
    };

    if (template.designerTemplateId || template.designerSlug) {
      const fast = matchTarget(loadTemplatesFromLocalStorageCache());
      if (fast && active) setDesignerPreviewTemplate(fast);
      loadTemplatesFromIndexedDB().then((idbList) => {
        if (!active) return;
        const rich = matchTarget(idbList);
        if (rich) setDesignerPreviewTemplate(rich);
      });
    } else {
      setDesignerPreviewTemplate(null);
    }

    return () => {
      active = false;
    };
  }, [template.designerTemplateId, template.designerSlug, template.id]);

  useEffect(() => {
    const syncPackages = () => {
      setAdminPackages(getPackagesFromStorage());
    };
    syncPackages();
    const handleStorage = (e: StorageEvent) => {
      if (!e.key || e.key === PACKAGES_STORAGE_KEY) {
        syncPackages();
      }
    };
    window.addEventListener("inviteu_admin_packages_updated", syncPackages);
    window.addEventListener("storage", handleStorage);
    return () => {
      window.removeEventListener("inviteu_admin_packages_updated", syncPackages);
      window.removeEventListener("storage", handleStorage);
    };
  }, []);

  const tplPkgId =
    template.tier === "pro" || template.tier === "premium"
      ? "pro"
      : template.tier === "medium"
      ? "medium"
      : "basic";
  const matchedAdminPkg = adminPackages.find((p) => p.id === tplPkgId);
  const isTemplatePkgDeactivated = matchedAdminPkg?.status === "Nonaktif";

  const userTier = (activePackage || "").toLowerCase();
  const tplLevel = TIER_LEVELS[template.tier || "basic"] || 1;
  const userLevel = userTier ? TIER_LEVELS[userTier] || 0 : 0;
  const canUseTemplate = !isTemplatePkgDeactivated && userLevel >= tplLevel;
  const colorPalette = getTemplateColorPalette(template);
  const templateWidgets = getTemplateWidgets(template);
  const isEmerald = template.themeSlug === "emerald-gold-basic";
  const isBali = template.themeSlug === "bali-tropical";
  const isJavanese =
    template.themeSlug === "javanesse-elegant" ||
    template.themeSlug === "javanese-elegant";
  const isRoyalGold =
    template.themeSlug === "royal-gold" || template.themeSlug === "royal_gold";
  const isLavicia = template.themeSlug === "lavicia";
  const isSoftPastelFloral =
    template.themeSlug === "soft-pastel-floral" ||
    template.themeSlug === "soft_pastel_floral";
  const isEnvelopeBurgundy =
    template.themeSlug === "envelope-burgundy" ||
    template.themeSlug === "envelope_burgundy";
  const isRusticGarden =
    template.themeSlug === "rustic-garden" ||
    template.themeSlug === "rustic_garden";
  const isRetro = template.themeSlug === "retro";
  const isNavya = template.themeSlug === "navya";
  const isVina = template.themeSlug === "vina";
  const isNavyElegant =
    template.themeSlug === "navy-elegant" ||
    template.themeSlug === "navy_elegant";
  const isEleganBrown =
    template.themeSlug === "elegan-brown" ||
    template.themeSlug === "elegan_brown";
  const isSoftMoca =
    template.themeSlug === "soft-moca" ||
    template.themeSlug === "soft_moca";
  const isProTemplate = isProTemplateSlug(template.themeSlug);

  const designWidth =
    isNavyElegant || isEleganBrown || isSoftMoca
      ? 585
      : isVina
      ? 440
      : isProTemplate
      ? 430
      : 390;
  const screenRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.64);
  const [scaledHeight, setScaledHeight] = useState<number | undefined>(
    undefined
  );

  useEffect(() => {
    const screenEl = screenRef.current;
    const contentEl = contentRef.current;
    if (!screenEl || !contentEl) return;

    const updateScale = () => {
      const sw = screenEl.clientWidth || 252;
      const nextScale = sw / designWidth;
      setScale(nextScale);
      const rawHeight = contentEl.offsetHeight;
      if (rawHeight > 0) {
        setScaledHeight(Math.floor(rawHeight * nextScale));
      }
    };

    updateScale();
    const rafId = requestAnimationFrame(updateScale);

    const ro = new ResizeObserver(updateScale);
    ro.observe(screenEl);
    ro.observe(contentEl);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [designWidth, template.slug, designerPreviewTemplate]);

  const categoryLabel =
    template.category.toLowerCase() === "wedding"
      ? "Pernikahan"
      : template.category;

  const tierLabel =
    template.tier === "basic"
      ? "Basic"
      : template.tier === "medium"
      ? "Medium"
      : template.tier === "pro" || template.tier === "premium"
      ? "Pro"
      : "Basic";

  const tierNumber =
    template.tier === "basic"
      ? "1"
      : template.tier === "medium"
      ? "2"
      : template.tier === "pro" || template.tier === "premium"
      ? "3"
      : "1";

  const phoneScreenBg = isSoftMoca
    ? "bg-[#f6f3f0]"
    : isEleganBrown
    ? "bg-white"
    : isNavyElegant
    ? "bg-[#1b2442]"
    : isVina
    ? "bg-[#fbf7f0]"
    : isNavya
    ? "bg-[#fbf9f2]"
    : isRetro
    ? "bg-[#1c1814]"
    : isRusticGarden
    ? "bg-[#d9ccb9]"
    : isEnvelopeBurgundy
    ? "bg-[#fff1f1]"
    : isSoftPastelFloral
    ? "bg-[#fff8f2]"
    : isLavicia
    ? "bg-[#f5f5f5]"
    : isRoyalGold
    ? "bg-[#0b1b3a]"
    : isEmerald
    ? "bg-[#0f4a38]"
    : isBali
    ? "bg-[#102218]"
    : isJavanese
    ? "bg-[#243320]"
    : "bg-[#fcfaf7]";

  return (
    <div
      style={{ fontFamily: "'Poppins', sans-serif" }}
      onClick={() => onClose?.()}
      className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[1px] flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
    >
      {/* Modal Dialog Container */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-[920px] bg-white rounded-[4px] border border-[#e3d7c8] shadow-2xl overflow-hidden flex flex-col my-auto animate-fadeIn"
      >
        {/* 1. MODAL HEADER */}
        <div className="px-6 sm:px-7 pt-5 pb-4 border-b border-[#ece3d8] flex items-start justify-between gap-4">
          <div>
            <h2 className="text-lg sm:text-[20px] font-bold text-[#2a170e] leading-tight">
              {isEn ? "Template Preview" : "Preview Template"}
            </h2>
            <p className="text-xs text-zinc-500 font-normal mt-0.5">
              {template.name}
            </p>
          </div>

          {onClose ? (
            <button
              type="button"
              onClick={onClose}
              aria-label={isEn ? "Close Preview" : "Tutup Preview"}
              className="w-8 h-8 rounded-[4px] bg-[#f3ece2] hover:bg-[#e5dacb] text-[#361e0f] text-xs font-semibold flex items-center justify-center transition-colors cursor-pointer shrink-0"
            >
              ✕
            </button>
          ) : (
            <Link
              href={closeHref}
              aria-label={isEn ? "Close Preview" : "Tutup Preview"}
              className="w-8 h-8 rounded-[4px] bg-[#f3ece2] hover:bg-[#e5dacb] text-[#361e0f] text-xs font-semibold flex items-center justify-center transition-colors shrink-0"
            >
              ✕
            </Link>
          )}
        </div>

        {/* 2. MODAL BODY */}
        <div className="px-6 sm:px-7 py-5 grid grid-cols-1 md:grid-cols-12 gap-6 items-start max-h-[calc(92vh-130px)] overflow-y-auto">
          {/* LEFT: Beige Box with Phone Mockup (7 cols) */}
          <div className="md:col-span-7 bg-[#f3eee5] rounded-[4px] border border-[#e8dfd2] py-6 px-4 flex items-center justify-center">
            {/* Phone Frame with Side Hardware Buttons (Matches Photo 2) */}
            <div className="relative">
              {/* Left Volume Buttons */}
              <div className="absolute -left-[3px] top-[76px] w-[3px] h-7 bg-black rounded-l-sm" />
              <div className="absolute -left-[3px] top-[112px] w-[3px] h-11 bg-black rounded-l-sm" />
              <div className="absolute -left-[3px] top-[164px] w-[3px] h-11 bg-black rounded-l-sm" />
              {/* Right Power Button */}
              <div className="absolute -right-[3px] top-[120px] w-[3px] h-14 bg-black rounded-r-sm" />

              {/* Outer Black Bezel */}
              <div
                style={{ aspectRatio: "9 / 18.8" }}
                className="relative w-[245px] sm:w-[270px] bg-black rounded-[38px] p-[9px] shadow-xl flex flex-col"
              >
                {/* Inner Screen (Full bleed without top status bar, matching Photo 2) */}
                <div
                  ref={screenRef}
                  className={`relative w-full h-full rounded-[30px] overflow-hidden flex flex-col ${phoneScreenBg}`}
                >
                  <div className="flex-1 overflow-y-auto overflow-x-hidden relative no-scrollbar">
                    <div
                      style={{
                        position: "relative",
                        width: "100%",
                        height: scaledHeight ? `${scaledHeight}px` : "auto",
                        overflow: "hidden",
                      }}
                    >
                      <div
                        ref={contentRef}
                        style={{
                          position: "absolute",
                          top: 0,
                          left: 0,
                          width: `${designWidth}px`,
                          transform: `scale(${scale})`,
                          transformOrigin: "top left",
                        }}
                      >
                        {designerPreviewTemplate ? (
                          <UnifiedTemplatePreview
                            template={designerPreviewTemplate}
                            device="mobile"
                            simulationData={designerPreviewTemplate.defaultSimulationData}
                            photoOverrides={designerPreviewTemplate.photoOverrides}
                            mapOverrides={designerPreviewTemplate.mapOverrides}
                            videoGreetingMode="disabled"
                            audioUrl={
                              designerPreviewTemplate.audioUrl ||
                              designerPreviewTemplate.backgroundMusic?.url
                            }
                            className="w-full min-h-full bg-white p-0"
                          />
                        ) : isProTemplate ? (
                          <ProTemplateInvitation themeSlug={template.themeSlug as ProTemplateSlug} />
                        ) : isSoftMoca ? (
                          <SoftMocaInvitation />
                        ) : isEleganBrown ? (
                          <EleganBrownInvitation />
                        ) : isNavyElegant ? (
                          <NavyElegantInvitation />
                        ) : isVina ? (
                          <VinaInvitation />
                        ) : isNavya ? (
                          <NavyaInvitation />
                        ) : isRetro ? (
                          <RetroInvitation />
                        ) : isRusticGarden ? (
                          <RusticGardenInvitation />
                        ) : isEnvelopeBurgundy ? (
                          <EnvelopeBurgundyInvitation />
                        ) : isSoftPastelFloral ? (
                          <SoftPastelFloralInvitation />
                        ) : isLavicia ? (
                          <LaviciaInvitation />
                        ) : isRoyalGold ? (
                          <RoyalGoldInvitation />
                        ) : isJavanese ? (
                          <JavaneseElegantInvitation />
                        ) : isEmerald ? (
                          <EmeraldGoldBasicInvitation />
                        ) : isBali ? (
                          <BaliTropicalInvitation />
                        ) : (
                          <MogranLauraInvitation />
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT: Theme Info Card + Footer Close */}
          <div className="md:col-span-5 flex flex-col justify-between h-full">
            <div className="rounded-[4px] bg-[#fdfaf5] border border-[#e8dfd2] p-5 flex flex-col">
              <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#9a8b7c]">
                TIER {tierNumber}
              </p>

              <h3 className="text-[20px] font-bold text-[#2a170e] leading-snug mt-1">
                {template.name}
              </h3>

              <p className="text-[12.5px] leading-relaxed text-[#5e5147] font-normal mt-2">
                {template.description}
              </p>

              <div className="mt-4">
                <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#8d7d6e] mb-2">
                  {isEn ? "COLOR PALETTE" : "PALET WARNA"}
                </p>
                <div className="flex items-center gap-2">
                  {colorPalette.map((hex, idx) => (
                    <span
                      key={`${hex}-${idx}`}
                      title={hex}
                      style={{ backgroundColor: hex }}
                      className="w-5 h-5 rounded-full border border-black/15 shadow-2xs inline-block"
                    />
                  ))}
                </div>
              </div>

              <div className="mt-4">
                <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#8d7d6e] mb-2">
                  {isEn ? "WIDGETS IN THIS TEMPLATE" : "WIDGET DI TEMPLATE INI"}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {templateWidgets.map((widget) => (
                    <span
                      key={widget}
                      className="bg-[#f2ebe0] text-[#594636] text-[11px] font-medium px-2.5 py-1 rounded-[4px]"
                    >
                      {widget}
                    </span>
                  ))}
                </div>
                <div className="mt-2">
                  <span className="inline-block border border-dashed border-[#c9bba9] bg-white text-[#6e5f52] text-[11px] font-medium px-3 py-1 rounded-[4px]">
                    {isEn
                      ? "Video Greeting (paid add-on)"
                      : "Video Greeting (add-on berbayar)"}
                  </span>
                </div>
              </div>

              <div className="mt-5">
                {isTemplatePkgDeactivated ? (
                  <button
                    type="button"
                    disabled
                    className="w-full py-2.5 px-4 rounded-[4px] bg-[#e4dcd1] text-xs font-bold text-[#8d8277] text-center block cursor-not-allowed"
                  >
                    {isEn ? "Package currently inactive" : "Package sedang nonaktif"}
                  </button>
                ) : canUseTemplate ? (
                  <Link
                    href={`/templates/builder?theme=${template.themeSlug}`}
                    className="w-full py-2.5 px-4 rounded-[4px] bg-[#f5a638] hover:bg-[#e59528] text-xs font-bold text-[#2a170e] text-center block transition-colors"
                  >
                    {isEn ? "Use Template" : "Gunakan Template"}
                  </Link>
                ) : (
                  <Link
                    href={`/packages?template=${encodeURIComponent(template.slug)}`}
                    className="w-full py-2.5 px-4 rounded-[4px] bg-[#f5a638] hover:bg-[#e59528] text-xs font-bold text-[#2a170e] text-center block transition-colors"
                  >
                    {isEn ? "Buy package" : "Beli package"}
                  </Link>
                )}
              </div>

              <p className="text-[11px] leading-relaxed text-[#7c6e62] font-normal mt-3">
                {isTemplatePkgDeactivated
                  ? isEn
                    ? `The ${matchedAdminPkg?.name || tierLabel} package is currently deactivated by Admin, so templates exclusive to this package cannot be used for now.`
                    : `Package ${matchedAdminPkg?.name || tierLabel} sedang dinonaktifkan oleh Admin, sehingga template khusus package ini sementara tidak dapat digunakan.`
                  : canUseTemplate
                  ? isEn
                    ? `This template is included in your active ${tierLabel} package and is ready to edit in the Page Builder.`
                    : `Template ini termasuk dalam package ${tierLabel} aktif Anda dan siap langsung diedit di Page Builder.`
                  : !userTier
                  ? isEn
                    ? "You don't have an active package yet. You can still preview, but templates can only be used after purchasing a package."
                    : "Kamu belum punya package aktif. Preview tetap bisa dilihat, tapi template baru bisa dipakai setelah membeli package."
                  : isEn
                  ? `Your active package does not cover Tier ${tierNumber} (${tierLabel}) templates yet. Purchase an eligible package to unlock this template.`
                  : `Package aktif Anda belum mencakup template Tier ${tierNumber} (${tierLabel}). Preview tetap bisa dilihat, tapi template baru bisa dipakai setelah membeli package.`}
              </p>

              <div className="border-t border-[#ece3d8] pt-3 mt-4">
                <p className="text-[11px] text-[#8d7d6e] font-normal">
                  {isEn
                    ? "Preview uses sample data."
                    : "Preview memakai data contoh."}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end pt-5 mt-auto">
              {onClose ? (
                <button
                  type="button"
                  onClick={onClose}
                  className="px-7 py-2 rounded-[4px] border border-[#c8beb1] hover:border-[#361e0f] bg-white hover:bg-zinc-50 text-xs font-semibold text-[#2a170e] transition-colors cursor-pointer"
                >
                  {isEn ? "Close" : "Tutup"}
                </button>
              ) : (
                <Link
                  href={closeHref}
                  className="px-7 py-2 rounded-[4px] border border-[#c8beb1] hover:border-[#361e0f] bg-white hover:bg-zinc-50 text-xs font-semibold text-[#2a170e] transition-colors"
                >
                  {isEn ? "Close" : "Tutup"}
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default TemplatePreviewModal;
