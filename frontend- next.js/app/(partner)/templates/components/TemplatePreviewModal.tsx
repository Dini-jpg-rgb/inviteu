"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { Monitor, Smartphone, Tablet } from "lucide-react";
import { PartnerTemplateItem } from "../data";
import { usePartner } from "@/context/PartnerContext";
import {
  LocalDesignerTemplate,
  mapBackendDetailToDesigner,
} from "@/app/(designer)/designer/DesignerTemplatesContext";
import {
  BackendTemplateDetail,
  fetchPublicTemplateById,
  mapBackendTemplateToPartnerItem,
} from "@/lib/templates-api";
import { hasElementorRawHtml } from "@/components/designer/preview/preview-utils";

const UnifiedTemplatePreview = dynamic(
  () =>
    import("@/components/designer/preview/UnifiedTemplatePreview").then(
      (m) => m.UnifiedTemplatePreview
    ),
  { ssr: false }
);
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
  if (template.colorPalette && template.colorPalette.length > 0) {
    return template.colorPalette;
  }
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
  if (template.detectedWidgets && template.detectedWidgets.length > 0) {
    return template.detectedWidgets;
  }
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
  const { activePackage, allowedTiers, backendPackages, lang } = usePartner();
  const isEn = lang === "EN";

  const [fetchedDetail, setFetchedDetail] = useState<BackendTemplateDetail | null>(null);
  const [loadingDetail, setLoadingDetail] = useState(false);

  const numericTemplateId = useMemo(() => {
    if (
      typeof template.designerTemplateId === "number" &&
      Number.isInteger(template.designerTemplateId) &&
      template.designerTemplateId > 0
    ) {
      return template.designerTemplateId;
    }
    const parsed = Number(template.id);
    return Number.isInteger(parsed) && parsed > 0 ? parsed : null;
  }, [template.designerTemplateId, template.id]);

  useEffect(() => {
    if (!numericTemplateId) {
      setFetchedDetail(null);
      setLoadingDetail(false);
      return;
    }

    const controller = new AbortController();
    let active = true;
    setLoadingDetail(true);

    fetchPublicTemplateById(numericTemplateId, controller.signal)
      .then((detail) => {
        if (!active) return;
        setFetchedDetail(detail);
      })
      .catch(() => {
        if (!active || controller.signal.aborted) return;
        setFetchedDetail(null);
      })
      .finally(() => {
        if (active) setLoadingDetail(false);
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [numericTemplateId]);

  const effectiveTemplate: PartnerTemplateItem = useMemo(() => {
    if (!fetchedDetail) return template;
    return mapBackendTemplateToPartnerItem(fetchedDetail);
  }, [fetchedDetail, template]);

  const designerPreviewTemplate: LocalDesignerTemplate | null = useMemo(() => {
    if (!fetchedDetail) return null;
    try {
      return mapBackendDetailToDesigner(fetchedDetail);
    } catch {
      return null;
    }
  }, [fetchedDetail]);

  const isEmerald = effectiveTemplate.themeSlug === "emerald-gold-basic";
  const isBali = effectiveTemplate.themeSlug === "bali-tropical";
  const isJavanese =
    effectiveTemplate.themeSlug === "javanesse-elegant" ||
    effectiveTemplate.themeSlug === "javanese-elegant";
  const isRoyalGold =
    effectiveTemplate.themeSlug === "royal-gold" ||
    effectiveTemplate.themeSlug === "royal_gold";
  const isLavicia = effectiveTemplate.themeSlug === "lavicia";
  const isSoftPastelFloral =
    effectiveTemplate.themeSlug === "soft-pastel-floral" ||
    effectiveTemplate.themeSlug === "soft_pastel_floral";
  const isEnvelopeBurgundy =
    effectiveTemplate.themeSlug === "envelope-burgundy" ||
    effectiveTemplate.themeSlug === "envelope_burgundy";
  const isRusticGarden =
    effectiveTemplate.themeSlug === "rustic-garden" ||
    effectiveTemplate.themeSlug === "rustic_garden";
  const isRetro = effectiveTemplate.themeSlug === "retro";
  const isNavya = effectiveTemplate.themeSlug === "navya";
  const isVina = effectiveTemplate.themeSlug === "vina";
  const isNavyElegant =
    effectiveTemplate.themeSlug === "navy-elegant" ||
    effectiveTemplate.themeSlug === "navy_elegant";
  const isEleganBrown =
    effectiveTemplate.themeSlug === "elegan-brown" ||
    effectiveTemplate.themeSlug === "elegan_brown";
  const isSoftMoca =
    effectiveTemplate.themeSlug === "soft-moca" ||
    effectiveTemplate.themeSlug === "soft_moca";
  const isProTemplate = isProTemplateSlug(effectiveTemplate.themeSlug);

  const hasBuiltInComponent =
    isProTemplate ||
    isSoftMoca ||
    isEleganBrown ||
    isNavyElegant ||
    isVina ||
    isNavya ||
    isRetro ||
    isRusticGarden ||
    isEnvelopeBurgundy ||
    isSoftPastelFloral ||
    isLavicia ||
    isRoyalGold ||
    isJavanese ||
    isEmerald ||
    isBali ||
    effectiveTemplate.themeSlug === "wedding";

  const hasDbElementorHtml = Boolean(
    designerPreviewTemplate && hasElementorRawHtml(designerPreviewTemplate)
  );
  const hasDbStructuredSections = Boolean(
    designerPreviewTemplate &&
      !hasDbElementorHtml &&
      !hasBuiltInComponent &&
      Array.isArray(designerPreviewTemplate.sections) &&
      designerPreviewTemplate.sections.length > 0
  );
  const useUnifiedPreview = hasDbElementorHtml || hasDbStructuredSections;

  const tplLevel = TIER_LEVELS[effectiveTemplate.tier || "basic"] || 1;

  const isTemplatePkgDeactivated = useMemo(() => {
    if (backendPackages.length === 0) return false;
    const hasActiveForTier = backendPackages.some((bp) => {
      if (bp.status === "inactive") return false;
      if (bp.allowed_template_tiers && bp.allowed_template_tiers.length > 0) {
        return bp.allowed_template_tiers.includes(tplLevel);
      }
      const lower = bp.name.toLowerCase();
      if (tplLevel === 3) return lower.includes("pro") || lower.includes("premium");
      if (tplLevel === 2) return lower.includes("medium") || lower.includes("pro");
      return true;
    });
    return !hasActiveForTier;
  }, [backendPackages, tplLevel]);

  const userTier = (activePackage || "").toLowerCase();
  const userLevel = userTier ? TIER_LEVELS[userTier] || 0 : 0;
  const canUseTemplate =
    !isTemplatePkgDeactivated &&
    (allowedTiers.length > 0
      ? allowedTiers.includes(tplLevel)
      : userLevel >= tplLevel);
  const colorPalette = getTemplateColorPalette(effectiveTemplate);
  const templateWidgets = getTemplateWidgets(effectiveTemplate);

  const [previewDevice, setPreviewDevice] = useState<"mobile" | "tablet" | "desktop">("mobile");
  const baseDesignWidth = hasDbElementorHtml
    ? 390
    : isNavyElegant || isEleganBrown || isSoftMoca
    ? 585
    : isVina
    ? 440
    : isProTemplate
    ? 430
    : 390;

  const designWidth =
    previewDevice === "desktop"
      ? Math.max(baseDesignWidth, 960)
      : previewDevice === "tablet"
      ? Math.max(baseDesignWidth, 720)
      : baseDesignWidth;
  const screenRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.64);
  const [screenHeight, setScreenHeight] = useState<number>(520);
  const [scaledHeight, setScaledHeight] = useState<number | undefined>(
    undefined
  );

  useEffect(() => {
    const screenEl = screenRef.current;
    const contentEl = contentRef.current;
    if (!screenEl) return;

    const updateScale = () => {
      const sw = screenEl.clientWidth || 252;
      const sh = screenEl.clientHeight || 520;
      const nextScale = sw / designWidth;
      setScale(nextScale);
      setScreenHeight(sh);
      if (contentEl && !hasDbElementorHtml) {
        const rawHeight = contentEl.offsetHeight || contentEl.scrollHeight;
        if (rawHeight > 0) {
          setScaledHeight(Math.ceil(rawHeight * nextScale));
        }
      }
    };

    updateScale();
    const rafId = requestAnimationFrame(updateScale);

    const ro = new ResizeObserver(updateScale);
    ro.observe(screenEl);
    if (contentEl) ro.observe(contentEl);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [designWidth, effectiveTemplate.slug, hasDbElementorHtml, loadingDetail, designerPreviewTemplate]);

  const tierLabel =
    effectiveTemplate.tier === "basic"
      ? "Basic"
      : effectiveTemplate.tier === "medium"
      ? "Medium"
      : effectiveTemplate.tier === "pro" || effectiveTemplate.tier === "premium"
      ? "Pro"
      : "Basic";

  const tierNumber =
    effectiveTemplate.tier === "basic"
      ? "1"
      : effectiveTemplate.tier === "medium"
      ? "2"
      : effectiveTemplate.tier === "pro" || effectiveTemplate.tier === "premium"
      ? "3"
      : "1";

  const phoneScreenBg = useUnifiedPreview
    ? "bg-white"
    : isSoftMoca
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
          <div className="flex flex-wrap items-center gap-3">
            <div>
              <h2 className="text-lg sm:text-[20px] font-bold text-[#2a170e] leading-tight">
                {isEn ? "Template Preview" : "Preview Template"}
              </h2>
              <p className="text-xs text-zinc-500 font-normal mt-0.5">
                {effectiveTemplate.name}
              </p>
            </div>

            <div className="inline-flex items-center rounded-[5px] border border-[#e3d7c8] bg-[#faf6f0] p-0.5">
              {(
                [
                  { key: "desktop", label: "Desktop", icon: Monitor },
                  { key: "tablet", label: "Tablet", icon: Tablet },
                  { key: "mobile", label: "Mobile", icon: Smartphone },
                ] as const
              ).map(({ key, label, icon: Icon }) => {
                const active = previewDevice === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setPreviewDevice(key)}
                    title={label}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[4px] text-[11px] font-semibold transition-colors cursor-pointer ${
                      active
                        ? "bg-[#361e0f] text-white shadow-2xs"
                        : "text-[#6d5d4e] hover:text-[#2a170e]"
                    }`}
                  >
                    <Icon size={13} />
                    <span className="hidden sm:inline">{label}</span>
                  </button>
                );
              })}
            </div>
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
          {/* LEFT: Beige Box with Responsive Device Mockup (7 cols) */}
          <div className="md:col-span-7 bg-[#f3eee5] rounded-[4px] border border-[#e8dfd2] py-5 px-4 flex items-center justify-center min-h-[540px]">
            <div className="relative w-full flex items-center justify-center">
              {/* Outer Device Bezel */}
              <div
                style={
                  previewDevice === "mobile"
                    ? { width: "270px", height: "548px" }
                    : previewDevice === "tablet"
                    ? { width: "420px", height: "548px" }
                    : { width: "100%", height: "520px" }
                }
                className={
                  previewDevice === "mobile"
                    ? "relative bg-black rounded-[38px] p-[9px] shadow-xl flex flex-col shrink-0"
                    : previewDevice === "tablet"
                    ? "relative bg-[#1b1b1b] rounded-[24px] p-[10px] shadow-xl flex flex-col shrink-0 max-w-full"
                    : "relative bg-[#1f1f1f] rounded-[12px] p-[6px] pt-[24px] shadow-xl flex flex-col w-full"
                }
              >
                {previewDevice === "desktop" && (
                  <div className="absolute top-[7px] left-3 flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#ff5f56]" />
                    <span className="w-2.5 h-2.5 rounded-full bg-[#ffbd2e]" />
                    <span className="w-2.5 h-2.5 rounded-full bg-[#27c93f]" />
                  </div>
                )}
                {/* Inner Screen */}
                <div
                  ref={screenRef}
                  className={`relative w-full h-full overflow-hidden flex flex-col ${phoneScreenBg} ${
                    previewDevice === "mobile"
                      ? "rounded-[30px]"
                      : previewDevice === "tablet"
                      ? "rounded-[16px]"
                      : "rounded-[7px]"
                  }`}
                >
                  {loadingDetail ? (
                    <div className="flex-1 flex flex-col items-center justify-center gap-2.5 bg-[#faf7f2] px-4 text-center">
                      <div className="h-6 w-6 rounded-full border-2 border-[#e5d8c8] border-t-[#361e0f] animate-spin" />
                      <span className="text-[11px] font-medium text-[#7c6e62]">
                        {isEn ? "Loading template..." : "Memuat pratinjau..."}
                      </span>
                    </div>
                  ) : hasDbElementorHtml && designerPreviewTemplate ? (
                    <div className="relative w-full h-full overflow-hidden">
                      <div
                        style={{
                          position: "absolute",
                          top: 0,
                          left: 0,
                          width: `${designWidth}px`,
                          height: `${Math.ceil(screenHeight / Math.max(scale, 0.2))}px`,
                          transform: `scale(${scale})`,
                          transformOrigin: "top left",
                        }}
                      >
                        <UnifiedTemplatePreview
                          template={designerPreviewTemplate}
                          device="phone"
                          simulationData={designerPreviewTemplate.defaultSimulationData}
                          photoOverrides={designerPreviewTemplate.photoOverrides}
                          mapOverrides={designerPreviewTemplate.mapOverrides}
                          videoGreetingMode="disabled"
                          audioUrl={
                            designerPreviewTemplate.audioUrl ||
                            designerPreviewTemplate.backgroundMusic?.url
                          }
                          autoPlayAudio
                          className="w-full h-full bg-white p-0"
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="flex-1 overflow-y-auto overflow-x-hidden relative no-scrollbar">
                      <div
                        style={{
                          width: "100%",
                          height: scaledHeight ? `${scaledHeight}px` : "auto",
                          overflow: "hidden",
                        }}
                      >
                        <div
                          ref={contentRef}
                          style={{
                            width: `${designWidth}px`,
                            transform: `scale(${scale})`,
                            transformOrigin: "top left",
                          }}
                        >
                          {hasDbStructuredSections && designerPreviewTemplate ? (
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
                              autoPlayAudio
                              className="w-full min-h-full bg-white p-0"
                            />
                          ) : isProTemplate ? (
                            <ProTemplateInvitation
                              themeSlug={effectiveTemplate.themeSlug as ProTemplateSlug}
                            />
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
                  )}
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
                {effectiveTemplate.name}
              </h3>

              <p className="text-[12.5px] leading-relaxed text-[#5e5147] font-normal mt-2">
                {effectiveTemplate.description ||
                  (isEn
                    ? `Digital invitation template ${effectiveTemplate.name}.`
                    : `Template undangan digital ${effectiveTemplate.name}.`)}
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
                {(effectiveTemplate.supportVideoGreeting !== false) && (
                  <div className="mt-2">
                    <span className="inline-block border border-dashed border-[#c9bba9] bg-white text-[#6e5f52] text-[11px] font-medium px-3 py-1 rounded-[4px]">
                      {isEn
                        ? "Video Greeting (paid add-on)"
                        : "Video Greeting (add-on berbayar)"}
                    </span>
                  </div>
                )}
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
                    href={
                      (() => {
                        const rawNumericId =
                          effectiveTemplate.designerTemplateId ??
                          (/^\d+$/.test(String(effectiveTemplate.id))
                            ? Number(effectiveTemplate.id)
                            : null);
                        const params = new URLSearchParams();
                        params.set("theme", effectiveTemplate.themeSlug);
                        if (rawNumericId && Number.isInteger(rawNumericId) && rawNumericId > 0) {
                          params.set("templateId", String(rawNumericId));
                        }
                        return `/templates/builder?${params.toString()}`;
                      })()
                    }
                    className="w-full py-2.5 px-4 rounded-[4px] bg-[#f5a638] hover:bg-[#e59528] text-xs font-bold text-[#2a170e] text-center block transition-colors"
                  >
                    {isEn ? "Use Template" : "Gunakan Template"}
                  </Link>
                ) : (
                  <Link
                    href={`/packages?template=${encodeURIComponent(effectiveTemplate.slug)}`}
                    className="w-full py-2.5 px-4 rounded-[4px] bg-[#f5a638] hover:bg-[#e59528] text-xs font-bold text-[#2a170e] text-center block transition-colors"
                  >
                    {isEn ? "Buy package" : "Beli package"}
                  </Link>
                )}
              </div>

              <p className="text-[11px] leading-relaxed text-[#7c6e62] font-normal mt-3">
                {isTemplatePkgDeactivated
                  ? isEn
                    ? `The ${tierLabel} package is currently deactivated by Admin, so templates exclusive to this package cannot be used for now.`
                    : `Package ${tierLabel} sedang dinonaktifkan oleh Admin, sehingga template khusus package ini sementara tidak dapat digunakan.`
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
