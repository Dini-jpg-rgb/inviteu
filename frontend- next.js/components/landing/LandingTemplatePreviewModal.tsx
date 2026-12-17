"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import {
  Calendar,
  Check,
  ChevronsDown,
  Heart,
  MapPin,
  MessageSquareHeart,
  X,
} from "lucide-react";
import {
  BackendTemplateDetail,
  fetchPublicTemplateById,
  resolveBackendAssetUrl,
} from "@/lib/templates-api";
import { LandingTemplateCardItem, formatCategoryDisplay } from "./types";

const PreviewLoadingState = () => (
  <div className="w-full min-h-[420px] flex flex-col items-center justify-center bg-[#FAF5EE] text-[#57463A] px-6 text-center">
    <div className="w-7 h-7 rounded-full border-2 border-[#D8C5AE] border-t-[#3B2111] animate-spin mb-3" />
    <p className="text-xs font-medium">Memuat pratinjau undangan...</p>
  </div>
);

const SoftMocaInvitation = dynamic(
  () =>
    import("@/app/(partner)/templates/components/SoftMocaInvitation").then(
      (m) => m.SoftMocaInvitation
    ),
  { ssr: false, loading: PreviewLoadingState }
);
const EleganBrownInvitation = dynamic(
  () =>
    import("@/app/(partner)/templates/components/EleganBrownInvitation").then(
      (m) => m.EleganBrownInvitation
    ),
  { ssr: false, loading: PreviewLoadingState }
);
const NavyElegantInvitation = dynamic(
  () =>
    import("@/app/(partner)/templates/components/NavyElegantInvitation").then(
      (m) => m.NavyElegantInvitation
    ),
  { ssr: false, loading: PreviewLoadingState }
);
const VinaInvitation = dynamic(
  () =>
    import("@/app/(partner)/templates/components/VinaInvitation").then(
      (m) => m.VinaInvitation
    ),
  { ssr: false, loading: PreviewLoadingState }
);
const NavyaInvitation = dynamic(
  () =>
    import("@/app/(partner)/templates/components/NavyaInvitation").then(
      (m) => m.NavyaInvitation
    ),
  { ssr: false, loading: PreviewLoadingState }
);
const RetroInvitation = dynamic(
  () => import("@/app/(partner)/templates/components/RetroInvitation"),
  { ssr: false, loading: PreviewLoadingState }
);
const RusticGardenInvitation = dynamic(
  () =>
    import("@/app/(partner)/templates/components/RusticGardenInvitation").then(
      (m) => m.RusticGardenInvitation
    ),
  { ssr: false, loading: PreviewLoadingState }
);
const EnvelopeBurgundyInvitation = dynamic(
  () =>
    import("@/app/(partner)/templates/components/EnvelopeBurgundyInvitation").then(
      (m) => m.EnvelopeBurgundyInvitation
    ),
  { ssr: false, loading: PreviewLoadingState }
);
const SoftPastelFloralInvitation = dynamic(
  () => import("@/app/(partner)/templates/components/SoftPastelFloralInvitation"),
  { ssr: false, loading: PreviewLoadingState }
);
const LaviciaInvitation = dynamic(
  () =>
    import("@/app/(partner)/templates/components/LaviciaInvitation").then(
      (m) => m.LaviciaInvitation
    ),
  { ssr: false, loading: PreviewLoadingState }
);
const RoyalGoldInvitation = dynamic(
  () =>
    import("@/app/(partner)/templates/components/RoyalGoldInvitation").then(
      (m) => m.RoyalGoldInvitation
    ),
  { ssr: false, loading: PreviewLoadingState }
);
const JavaneseElegantInvitation = dynamic(
  () =>
    import("@/app/(partner)/templates/components/JavaneseElegantInvitation").then(
      (m) => m.JavaneseElegantInvitation
    ),
  { ssr: false, loading: PreviewLoadingState }
);
const EmeraldGoldBasicInvitation = dynamic(
  () =>
    import(
      "@/app/(designer)/designer/templates/components/EmeraldGoldBasicInvitation"
    ).then((m) => m.EmeraldGoldBasicInvitation),
  { ssr: false, loading: PreviewLoadingState }
);
const BaliTropicalInvitation = dynamic(
  () =>
    import(
      "@/app/(designer)/designer/templates/components/BaliTropicalInvitation"
    ).then((m) => m.BaliTropicalInvitation),
  { ssr: false, loading: PreviewLoadingState }
);

function FetchedTemplateFallbackPreview({
  item,
  detail,
  sectionNames,
}: {
  item: LandingTemplateCardItem;
  detail: BackendTemplateDetail | null;
  sectionNames: string[];
}) {
  const coverSrc =
    resolveBackendAssetUrl(detail?.thumbnail_url) ||
    item.thumbnail ||
    item.fallbackThumbnail;

  const photoAssets = useMemo(() => {
    const raw = (detail?.assets || [])
      .filter((a) => a.asset_type === "photo" && a.url)
      .map((a) => resolveBackendAssetUrl(a.url))
      .filter(Boolean);
    return raw.slice(0, 4);
  }, [detail]);

  return (
    <div className="w-full bg-[#FAF6F0] text-[#24140B] text-center">
      {/* Cover using fetched template thumbnail */}
      <div className="relative h-[380px] w-full overflow-hidden">
        <img
          src={coverSrc}
          alt={`Template undangan digital ${detail?.name || item.name}`}
          onError={(e) => {
            const target = e.currentTarget;
            if (target.dataset.fallbackApplied) return;
            target.dataset.fallbackApplied = "1";
            target.src = item.fallbackThumbnail;
          }}
          className="w-full h-full object-cover object-top"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#1A0F09]/90 via-[#1A0F09]/25 to-transparent flex flex-col justify-end p-5 text-white">
          <p className="text-[10px] uppercase tracking-[0.18em] text-[#F5C67E]">
            {formatCategoryDisplay(detail?.category?.name || item.category)}
          </p>
          <p className="mt-1 font-serif text-2xl font-bold leading-tight">
            {detail?.name || item.name}
          </p>
          <p className="mt-1 text-[11px] text-white/85">
            {detail?.style || item.style}
          </p>
        </div>
      </div>

      {/* Description from fetched template */}
      <div className="px-4 py-7 bg-white border-b border-[#EFE5D8]">
        <Heart className="w-4 h-4 mx-auto text-[#B8731E] mb-2" />
        <p className="font-serif text-lg font-bold text-[#24140B]">
          Ringkasan Desain
        </p>
        <p className="mt-2 text-xs text-[#57463A] leading-relaxed">
          {detail?.description || item.description}
        </p>
      </div>

      {/* Real fetched template photo assets (if available from API) */}
      {photoAssets.length > 0 && (
        <div className="px-4 py-7 bg-[#FAF5EE] border-b border-[#EFE5D8]">
          <p className="font-serif text-lg font-bold text-[#24140B] mb-3">
            Galeri Aset Template
          </p>
          <div className="grid grid-cols-2 gap-2">
            {photoAssets.map((url, idx) => (
              <div
                key={`${url}-${idx}`}
                className="aspect-square rounded-lg overflow-hidden bg-[#EFE6DA]"
              >
                <img
                  src={url}
                  alt={`Aset template undangan digital ${item.name} ${idx + 1}`}
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Real sections from fetched template */}
      <div className="px-4 py-7 bg-white border-b border-[#EFE5D8] text-left space-y-2">
        <div className="flex items-center gap-2 text-xs font-semibold text-[#3B2111]">
          <Calendar className="w-4 h-4 text-[#B8731E]" />
          <span>Susunan Bagian Undangan</span>
        </div>
        <div className="space-y-1.5">
          {sectionNames.map((sec, idx) => (
            <div
              key={`${sec}-${idx}`}
              className="rounded-lg bg-[#FAF5EE] border border-[#EDE1D2] px-3 py-2 text-xs text-[#3B281B] flex items-center gap-2"
            >
              <span className="text-[10px] font-bold text-[#9E5E12] w-4">
                {String(idx + 1).padStart(2, "0")}
              </span>
              <span>{sec}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Location & RSVP info */}
      <div className="px-4 py-7 bg-[#FAF5EE] space-y-2">
        <div className="flex items-center justify-center gap-2 text-[#B8731E]">
          <MapPin className="w-4 h-4" />
          <MessageSquareHeart className="w-4 h-4" />
        </div>
        <p className="font-serif text-lg font-bold text-[#24140B]">
          Peta Lokasi, RSVP &amp; Buku Tamu
        </p>
        <p className="text-xs text-[#57463A] leading-relaxed">
          Seluruh detail acara, peta lokasi, dan konfirmasi tamu dapat disesuaikan langsung
          setelah memilih template ini.
        </p>
      </div>
    </div>
  );
}

/**
 * Selaras dengan TemplatePreviewModal.tsx:
 * - soft-moca, elegan-brown, navy-elegant memiliki lebar desain asli 585px
 * - vina memiliki lebar desain asli 440px
 * - template lainnya memiliki lebar desain asli 390px
 */
function renderBuiltInInvitation(slugRaw: string): {
  node: React.ReactNode | null;
  designWidth: number;
  screenBg: string;
} {
  const slug = slugRaw.trim().toLowerCase();

  if (slug === "soft-moca" || slug === "soft_moca") {
    return { node: <SoftMocaInvitation />, designWidth: 585, screenBg: "bg-[#f6f3f0]" };
  }
  if (slug === "elegan-brown" || slug === "elegan_brown") {
    return { node: <EleganBrownInvitation />, designWidth: 585, screenBg: "bg-white" };
  }
  if (slug === "navy-elegant" || slug === "navy_elegant") {
    return { node: <NavyElegantInvitation />, designWidth: 585, screenBg: "bg-[#1b2442]" };
  }
  if (slug === "vina") {
    return { node: <VinaInvitation />, designWidth: 440, screenBg: "bg-[#fbf7f0]" };
  }
  if (slug === "navya") {
    return { node: <NavyaInvitation />, designWidth: 390, screenBg: "bg-[#fbf9f2]" };
  }
  if (slug === "retro") {
    return { node: <RetroInvitation />, designWidth: 390, screenBg: "bg-[#1c1814]" };
  }
  if (slug === "rustic-garden" || slug === "rustic_garden") {
    return { node: <RusticGardenInvitation />, designWidth: 390, screenBg: "bg-[#d9ccb9]" };
  }
  if (slug === "envelope-burgundy" || slug === "envelope_burgundy") {
    return { node: <EnvelopeBurgundyInvitation />, designWidth: 390, screenBg: "bg-[#fff1f1]" };
  }
  if (slug === "soft-pastel-floral" || slug === "soft_pastel_floral") {
    return { node: <SoftPastelFloralInvitation />, designWidth: 390, screenBg: "bg-[#fff8f2]" };
  }
  if (slug === "lavicia") {
    return { node: <LaviciaInvitation />, designWidth: 390, screenBg: "bg-[#f5f5f5]" };
  }
  if (slug === "royal-gold" || slug === "royal_gold" || slug === "royalgold") {
    return { node: <RoyalGoldInvitation />, designWidth: 390, screenBg: "bg-[#0b1b3a]" };
  }
  if (
    slug === "javanesse-elegant" ||
    slug === "javanese-elegant" ||
    slug === "javanesse" ||
    slug === "javanese"
  ) {
    return { node: <JavaneseElegantInvitation />, designWidth: 390, screenBg: "bg-[#243320]" };
  }
  if (
    slug === "emerald-gold-basic" ||
    slug === "emerald_gold_basic" ||
    slug === "emerald-gold"
  ) {
    return { node: <EmeraldGoldBasicInvitation />, designWidth: 390, screenBg: "bg-[#0f4a38]" };
  }
  if (slug === "bali-tropical" || slug === "bali" || slug === "traditional") {
    return { node: <BaliTropicalInvitation />, designWidth: 390, screenBg: "bg-[#102218]" };
  }

  return { node: null, designWidth: 390, screenBg: "bg-[#FAF6F0]" };
}

interface LandingTemplatePreviewModalProps {
  item: LandingTemplateCardItem;
  onClose: () => void;
}

export function LandingTemplatePreviewModal({
  item,
  onClose,
}: LandingTemplatePreviewModalProps) {
  const screenRef = useRef<HTMLDivElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const [detail, setDetail] = useState<BackendTemplateDetail | null>(null);

  const builtIn = renderBuiltInInvitation(detail?.slug || item.slug);
  const [scale, setScale] = useState(() => 260 / builtIn.designWidth);
  const [scaledHeight, setScaledHeight] = useState<number | null>(null);

  // Fetch detail template asli dari API publik jika backendId tersedia
  useEffect(() => {
    if (!item.backendId) return;
    const controller = new AbortController();
    let active = true;

    fetchPublicTemplateById(item.backendId, controller.signal)
      .then((res) => {
        if (active) setDetail(res);
      })
      .catch(() => {
        // Tetap tampilkan data template hasil fetch katalog yang sudah dimiliki
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [item.backendId]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  useEffect(() => {
    const updateMeasurements = () => {
      const screenEl = screenRef.current;
      const contentEl = contentRef.current;
      if (!screenEl) return;

      // Gunakan clientWidth aktual (sudah memperhitungkan lebar scrollbar vertikal)
      const availableWidth = screenEl.clientWidth || 256;
      const nextScale = availableWidth / builtIn.designWidth;
      setScale(nextScale);

      if (contentEl && contentEl.scrollHeight > 0) {
        setScaledHeight(Math.ceil(contentEl.scrollHeight * nextScale));
      }
    };

    updateMeasurements();

    const ro = new ResizeObserver(updateMeasurements);
    if (screenRef.current) ro.observe(screenRef.current);
    if (contentRef.current) ro.observe(contentRef.current);

    // Tangkap perubahan tinggi setelah komponen dynamic selesai mount
    const mo = new MutationObserver(updateMeasurements);
    if (contentRef.current) {
      mo.observe(contentRef.current, { childList: true, subtree: true });
    }

    const t1 = window.setTimeout(updateMeasurements, 200);
    const t2 = window.setTimeout(updateMeasurements, 700);
    return () => {
      ro.disconnect();
      mo.disconnect();
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [builtIn.designWidth, item.slug, detail?.id]);

  const resolvedTitle = detail?.name || item.fullName;
  const resolvedCategory = formatCategoryDisplay(
    detail?.category?.name || item.category
  );
  const resolvedStyle = detail?.style || item.style;
  const resolvedDescription = detail?.description || item.description;

  const resolvedSections = useMemo(() => {
    if (detail?.sections && detail.sections.length > 0) {
      return detail.sections
        .slice()
        .sort((a, b) => a.sort_order - b.sort_order)
        .map((s) => s.name)
        .filter(Boolean);
    }
    return item.sections
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
  }, [detail, item.sections]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="preview-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/70 backdrop-blur-xs"
      onClick={onClose}
    >
      {/* Modal Shell */}
      <div
        className="relative w-full max-w-4xl max-h-[88vh] flex flex-col md:flex-row overflow-hidden rounded-2xl bg-[#FAF5EE] border border-[#E2D4C0] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup pratinjau template"
          className="absolute top-4 right-4 z-20 w-9 h-9 rounded-full bg-[#24140B] text-white hover:bg-[#3B2111] flex items-center justify-center transition-colors duration-200 cursor-pointer shadow-md"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Left Wrapper: Terkunci Rasio Ponsel (tidak ikut melebar) */}
        <div className="w-full md:w-[360px] lg:w-[400px] shrink-0 bg-[#24140B] flex flex-col items-center justify-center p-6">
          {/* Phone Frame: Terkunci lebar ponsel 260px/280px, tinggi max 72vh */}
          <div
            className={`relative w-[260px] sm:w-[280px] h-[520px] max-h-[72vh] rounded-[28px] border-[8px] border-neutral-900 overflow-hidden shrink-0 shadow-2xl flex flex-col ${builtIn.screenBg}`}
          >
            {/* Scrollable Mobile Viewport */}
            <div
              ref={screenRef}
              className="flex-1 min-h-0 w-full overflow-y-auto overflow-x-hidden landing-preview-scroll"
            >
              {builtIn.node ? (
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
                      width: `${builtIn.designWidth}px`,
                      transform: `scale(${scale})`,
                      transformOrigin: "top left",
                    }}
                  >
                    {builtIn.node}
                  </div>
                </div>
              ) : (
                <FetchedTemplateFallbackPreview
                  item={item}
                  detail={detail}
                  sectionNames={resolvedSections}
                />
              )}
            </div>
          </div>

          <p className="mt-3 inline-flex items-center gap-1.5 text-[11px] text-[#E4D3C1] text-center">
            <ChevronsDown className="w-3.5 h-3.5 text-[#F5A638] shrink-0" />
            <span>Scroll di dalam layar ponsel untuk melihat isi undangan</span>
          </p>
        </div>

        {/* Right Column: Padding Lega p-6 md:p-8 */}
        <div className="flex-1 min-w-0 p-6 md:p-8 overflow-y-auto landing-preview-scroll flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs pr-10">
              <span className="px-2.5 py-1 rounded-md bg-[#3B2111] text-white font-semibold">
                {item.tierLabel}
              </span>
              <span className="px-2.5 py-1 rounded-md bg-[#EFE5D7] text-[#4E3B2E] font-medium">
                {resolvedCategory} | {resolvedStyle}
              </span>
            </div>

            <h3
              id="preview-modal-title"
              className="mt-4 font-serif text-2xl sm:text-3xl font-bold text-[#24140B] leading-tight"
            >
              {resolvedTitle}
            </h3>

            <p className="mt-3 text-sm text-[#57463A] leading-relaxed">
              {resolvedDescription}
            </p>

            <div className="mt-6 pt-5 border-t border-[#E6DAC9]">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#6E5B4D] mb-3">
                Bagian yang Tersedia
              </p>
              <div className="flex flex-wrap gap-2">
                {resolvedSections.slice(0, 10).map((sec) => (
                  <span
                    key={sec}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white border border-[#E7DCCB] text-xs font-medium text-[#3B2111]"
                  >
                    <Check className="w-3 h-3 text-[#B8731E] shrink-0" />
                    {sec}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-8 pt-5 border-t border-[#E6DAC9] flex flex-wrap gap-3">
            <Link
              href="/register"
              className="flex-1 inline-flex items-center justify-center py-3 px-5 rounded-xl bg-[#F5A638] hover:bg-[#E59626] text-[#1E1007] text-sm font-semibold transition-all duration-200 shadow-sm"
            >
              Gunakan Template Ini
            </Link>
            <button
              type="button"
              onClick={onClose}
              className="py-3 px-5 rounded-xl border border-[#D8C9B6] text-[#3B2111] hover:bg-white text-sm font-medium transition-all duration-200 cursor-pointer"
            >
              Tutup
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
