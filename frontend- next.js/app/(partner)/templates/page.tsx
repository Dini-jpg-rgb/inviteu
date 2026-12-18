"use client";

import React, { useState, useMemo, useEffect, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { PARTNER_TEMPLATES, PartnerTemplateItem } from "./data";
import { usePartner } from "@/context/PartnerContext";
import { TemplatePreviewModal } from "./components/TemplatePreviewModal";
import { showAppToast } from "@/components/ui/GlobalToast";
import { ApiError } from "@/lib/api-client";
import {
  isProTemplateSlug,
  PRO_TEMPLATE_META,
  ProCoverCardPreview,
} from "./components/ProTemplateRenderer";
import {
  fetchPublicTemplates,
  fetchTemplateStyles,
  mapBackendTemplateToPartnerItem,
} from "@/lib/templates-api";

const TIER_LEVELS: Record<string, number> = {
  basic: 1,
  medium: 2,
  pro: 3,
  premium: 4,
};

const ITEMS_PER_PAGE = 8;

function TemplatesContent() {
  const {
    activePackage,
    allowedTiers,
    backendPackages,
    lang: language,
    setLang: setLanguage,
  } = usePartner();
  const isEn = language === "EN";
  const userTier = (activePackage || "").toLowerCase();
  const searchParams = useSearchParams();
  const tierParam =
    searchParams.get("tier") ||
    searchParams.get("package") ||
    searchParams.get("version");

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTier, setSelectedTier] = useState<
    "semua" | "basic" | "medium" | "pro"
  >(() => {
    if (tierParam) {
      const lower = tierParam.toLowerCase();
      if (
        lower === "basic" ||
        lower === "medium" ||
        lower === "pro" ||
        lower === "semua"
      ) {
        return lower as "semua" | "basic" | "medium" | "pro";
      }
    }
    return "semua";
  });
  const [selectedTheme, setSelectedTheme] = useState<string>("semua");

  const [currentPage, setCurrentPage] = useState(1);
  const [previewTemplate, setPreviewTemplate] = useState<PartnerTemplateItem | null>(null);
  const [dbTemplates, setDbTemplates] = useState<PartnerTemplateItem[]>([]);
  const [backendThemes, setBackendThemes] = useState<string[]>([]);
  const [isLoadingTemplates, setIsLoadingTemplates] = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    fetchTemplateStyles(undefined, controller.signal)
      .then((styles) => setBackendThemes(styles))
      .catch(() => {
        // Style filter tetap berfungsi dengan opsi default saat endpoint tidak terjangkau
      });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (tierParam) {
      const lower = tierParam.toLowerCase();
      if (
        lower === "basic" ||
        lower === "medium" ||
        lower === "pro" ||
        lower === "semua"
      ) {
        setSelectedTier(lower as "semua" | "basic" | "medium" | "pro");
      }
    }
  }, [tierParam]);

  // Reset pagination when filter or search changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, selectedTier, selectedTheme]);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    setIsLoadingTemplates(true);

    fetchPublicTemplates(
      {
        page: 1,
        limit: 50,
      },
      controller.signal
    )
      .then((res) => {
        if (!active) return;
        const mapped = res.templates.map(mapBackendTemplateToPartnerItem);
        setDbTemplates(mapped);
      })
      .catch((err) => {
        if (!active || controller.signal.aborted) return;
        setDbTemplates([]);
        showAppToast({
          title: isEn
            ? "Failed to load database templates"
            : "Gagal memuat template dari database",
          subtitle: err instanceof ApiError ? err.message : undefined,
          variant: "warning",
        });
      })
      .finally(() => {
        if (active) setIsLoadingTemplates(false);
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [isEn]);

  // Gabungkan template dari PostgreSQL (prioritas utama) + sample bawaan PARTNER_TEMPLATES (tanpa duplikat)
  const allCatalogTemplates = useMemo<PartnerTemplateItem[]>(() => {
    const seenSlugs = new Set<string>();
    const seenNames = new Set<string>();
    const merged: PartnerTemplateItem[] = [];

    for (const tpl of dbTemplates) {
      const s = (tpl.slug || "").trim().toLowerCase();
      const n = (tpl.name || "").trim().toLowerCase();
      if (s) seenSlugs.add(s);
      if (n) seenNames.add(n);
      merged.push(tpl);
    }

    for (const sample of PARTNER_TEMPLATES) {
      const s = (sample.slug || sample.id || "").trim().toLowerCase();
      const n = (sample.name || "").trim().toLowerCase();
      if ((s && seenSlugs.has(s)) || (n && seenNames.has(n))) continue;
      if (s) seenSlugs.add(s);
      if (n) seenNames.add(n);
      merged.push(sample);
    }

    return merged;
  }, [dbTemplates]);

  const availableThemes = useMemo(() => {
    const set = new Set<string>();
    backendThemes.forEach((s) => {
      if (s?.trim()) set.add(s.trim());
    });
    allCatalogTemplates.forEach((t) => {
      if (t.style?.trim()) set.add(t.style.trim());
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [backendThemes, allCatalogTemplates]);

  const filteredTemplates = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allCatalogTemplates.filter((tpl) => {
      if (selectedTier !== "semua") {
        const tplTier = (tpl.tier || "basic").toLowerCase();
        if (selectedTier === "pro") {
          if (tplTier !== "pro" && tplTier !== "premium") return false;
        } else if (tplTier !== selectedTier) {
          return false;
        }
      }
      if (selectedTheme !== "semua") {
        if ((tpl.style || "").trim().toLowerCase() !== selectedTheme.toLowerCase()) {
          return false;
        }
      }
      if (q) {
        const haystack = `${tpl.name} ${tpl.fullName} ${tpl.style} ${tpl.category} ${tpl.color} ${tpl.description}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [allCatalogTemplates, searchQuery, selectedTier, selectedTheme]);

  const totalTemplates = filteredTemplates.length;
  const totalPages = Math.max(1, Math.ceil(totalTemplates / ITEMS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedTemplates = useMemo(() => {
    const start = (safePage - 1) * ITEMS_PER_PAGE;
    return filteredTemplates.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredTemplates, safePage]);

  const startRange =
    totalTemplates === 0 ? 0 : (safePage - 1) * ITEMS_PER_PAGE + 1;
  const endRange = Math.min(safePage * ITEMS_PER_PAGE, totalTemplates);

  const isTierDeactivatedInBackend = (tierLvl: number): boolean => {
    if (backendPackages.length === 0) return false;
    const hasActiveBackendForTier = backendPackages.some((bp) => {
      if (bp.status === "inactive") return false;
      if (bp.allowed_template_tiers && bp.allowed_template_tiers.length > 0) {
        return bp.allowed_template_tiers.includes(tierLvl);
      }
      const lower = bp.name.toLowerCase();
      if (tierLvl === 3) return lower.includes("pro") || lower.includes("premium");
      if (tierLvl === 2) return lower.includes("medium") || lower.includes("pro");
      return true;
    });
    return !hasActiveBackendForTier;
  };

  const isTemplatePackageDeactivated = (tpl: PartnerTemplateItem): boolean => {
    const tierLvl = TIER_LEVELS[tpl.tier || "basic"] || 1;
    return isTierDeactivatedInBackend(tierLvl);
  };

  const inactivePackages = useMemo(
    () => backendPackages.filter((p) => p.status === "inactive"),
    [backendPackages]
  );

  const canEditTemplate = (tpl: PartnerTemplateItem) => {
    if (isTemplatePackageDeactivated(tpl)) return false;
    const tplLevel = TIER_LEVELS[tpl.tier || "basic"] || 1;
    if (allowedTiers.length > 0) {
      return allowedTiers.includes(tplLevel);
    }
    if (!userTier) return false;
    const userLevel = TIER_LEVELS[userTier] || 0;
    return userLevel >= tplLevel;
  };

  const activePackageDisplay =
    userTier === "pro" || userTier === "premium"
      ? "Pro"
      : userTier === "medium"
      ? "Medium"
      : "Basic";

  const packageBannerMessage =
    userTier === "basic"
      ? "Template yang tersedia adalah tier Basic. Template Medium dan Pro tidak termasuk package Anda."
      : userTier === "medium"
      ? "Template yang tersedia adalah tier Basic dan Medium. Template Pro tidak termasuk package Anda."
      : "Semua template tier Basic, Medium, dan Pro tersedia untuk package Anda.";

  const getCategoryLabel = (category: string) => {
    if (category.toLowerCase() === "wedding") {
      return isEn ? "Wedding" : "Pernikahan";
    }
    return category;
  };

  const getShortTierLabel = (tier?: string) => {
    if (tier === "basic") return "Basic";
    if (tier === "medium") return "Medium";
    if (tier === "pro" || tier === "premium") return "Pro";
    return "Basic";
  };

  return (
    <div
      className="space-y-5 pb-12"
      style={{ fontFamily: "'Poppins', sans-serif" }}
    >
      {/* ============================================================== */}
      {/* 1. HEADER & LANGUAGE SWITCHER (Matches Photo 1)                */}
      {/* ============================================================== */}
      <div className="pt-0.5 flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-[28px] font-bold text-[#361e0f] tracking-tight leading-tight">
            {isEn ? "Templates" : "Template"}
          </h1>
          <p className="text-xs sm:text-[13px] text-zinc-500 font-normal mt-0.5">
            {isEn
              ? "Choose a template for your new invitation"
              : "Pilih template untuk invitation baru Anda"}
          </p>
        </div>

        {/* ID / EN Toggle */}
        <div className="inline-flex items-center rounded-[4px] border border-[#d6cbbc] bg-white overflow-hidden shrink-0 shadow-2xs">
          {(["ID", "EN"] as const).map((langOption) => (
            <button
              key={langOption}
              type="button"
              onClick={() => setLanguage(langOption)}
              className={`px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                language === langOption
                  ? "bg-[#361e0f] text-white"
                  : "bg-white text-[#361e0f] hover:bg-[#f6f1ea]"
              }`}
            >
              {langOption}
            </button>
          ))}
        </div>
      </div>

      {/* ============================================================== */}
      {/* 2. SEARCH, TIER PILLS & THEME DROPDOWN TOOLBAR                 */}
      {/* ============================================================== */}
      <div className="flex flex-wrap items-center gap-2.5">
        {/* Search Input with Magnifying Glass Icon */}
        <div className="relative w-full sm:w-[250px]">
          <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400">
            <svg
              className="w-4 h-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
          </span>
          <input
            type="text"
            placeholder={
              isEn ? "Search template name" : "Cari nama template"
            }
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-[4px] border border-[#d6cbbc] bg-white pl-9 pr-8 py-2 text-xs text-zinc-800 placeholder-zinc-400 focus:outline-none focus:border-[#361e0f] transition-colors"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 text-xs cursor-pointer"
            >
              ✕
            </button>
          )}
        </div>

        {/* Tier Filter Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              {
                key: "semua",
                label: isEn ? "All Tiers" : "Semua Tier",
                title: isEn ? "Show all templates" : "Tampilkan semua template",
              },
              { key: "basic", label: "Tier 1", title: "Tier 1 - Basic" },
              { key: "medium", label: "Tier 2", title: "Tier 2 - Medium" },
              { key: "pro", label: "Tier 3", title: "Tier 3 - Pro" },
            ] as const
          ).map((pill) => {
            const isSelected = selectedTier === pill.key;
            const isPillInactive =
              pill.key !== "semua" &&
              isTierDeactivatedInBackend(TIER_LEVELS[pill.key] || 1);
            return (
              <button
                key={pill.key}
                type="button"
                title={pill.title}
                onClick={() => setSelectedTier(pill.key)}
                className={`px-4 py-2 rounded-[4px] text-xs font-semibold transition-all cursor-pointer border inline-flex items-center gap-1.5 ${
                  isSelected
                    ? "bg-[#361e0f] text-white border-[#361e0f] shadow-2xs"
                    : "bg-white text-zinc-700 border-[#d6cbbc] hover:border-[#361e0f]/50"
                }`}
              >
                <span>{pill.label}</span>
                {isPillInactive && (
                  <span
                    className={`text-[9px] font-bold px-1.5 py-0.5 rounded-[4px] ${
                      isSelected
                        ? "bg-[#c5221f] text-white"
                        : "bg-[#fde8e6] text-[#a51c19]"
                    }`}
                  >
                    {isEn ? "Inactive" : "Nonaktif"}
                  </span>
                )}
              </button>
            );
          })}

          {/* Theme Filter Dropdown */}
          <div className="relative">
            <select
              value={selectedTheme}
              onChange={(e) => setSelectedTheme(e.target.value)}
              aria-label={isEn ? "Filter Theme" : "Filter Tema"}
              className="appearance-none rounded-[4px] border border-[#d6cbbc] bg-white hover:border-[#361e0f]/50 pl-4 pr-9 py-2 text-xs font-semibold text-[#2a170e] focus:outline-none focus:border-[#361e0f] transition-colors cursor-pointer"
            >
              <option value="semua">
                {language === "EN" ? "All Themes" : "Semua Tema"}
              </option>
              {availableThemes.map((style) => (
                <option key={style} value={style}>
                  {style}
                </option>
              ))}
            </select>
            <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-[#2a170e]">
              <svg
                className="w-3.5 h-3.5"
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path
                  fillRule="evenodd"
                  d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
                  clipRule="evenodd"
                />
              </svg>
            </span>
          </div>
        </div>
      </div>

      {/* Inactive Package Notice Banner */}
      {inactivePackages.length > 0 && (
        <div className="bg-[#fde8e6] border border-[#f5c2be] rounded-[4px] px-4 py-2.5 text-xs text-[#8f1d1a] font-medium flex items-center gap-2.5">
          <span className="w-2 h-2 rounded-full bg-[#c5221f] shrink-0" />
          <span>
            {isEn
              ? `Package ${inactivePackages
                  .map((p) => p.name)
                  .join(", ")} is currently deactivated by Admin. Templates exclusive to ${
                  inactivePackages.length > 1 ? "these packages" : "this package"
                } cannot be used for now.`
              : `Package ${inactivePackages
                  .map((p) => p.name)
                  .join(", ")} sedang dinonaktifkan oleh Admin. Template khusus package tersebut sementara tidak dapat digunakan.`}
          </span>
        </div>
      )}

      {/* ============================================================== */}
      {/* 3. 4-COLUMN TEMPLATES GRID (Matches Photo 1 & Photo 3)         */}
      {/* ============================================================== */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {paginatedTemplates.map((tpl) => {
          const isPkgInactive = isTemplatePackageDeactivated(tpl);
          const canEdit = canEditTemplate(tpl);
          const tierLabel = getShortTierLabel(tpl.tier);

          return (
            <div
              key={tpl.id}
              className={`rounded-[4px] p-3 border shadow-2xs transition-all flex flex-col justify-between group ${
                isPkgInactive
                  ? "bg-[#f6f1ea] border-[#d8cec0] opacity-90"
                  : "bg-white border-[#c8bdb0] hover:shadow-md"
              }`}
            >
              <div>
                {/* Phone-in-Backdrop Thumbnail Showcase */}
                <div
                  onClick={() => setPreviewTemplate(tpl)}
                  className="block cursor-pointer"
                >
                  <div className="relative w-full aspect-[4/4.25] rounded-[4px] overflow-hidden bg-[#7b7b7b] mb-3 flex items-center justify-center">
                    {isPkgInactive && (
                      <div className="absolute top-2.5 left-2.5 z-20 inline-flex items-center gap-1.5 bg-[#c5221f] text-white text-[10px] font-bold px-2.5 py-1 rounded-[4px] shadow-sm">
                        <span className="w-1.5 h-1.5 rounded-full bg-white" />
                        <span>
                          {isEn ? "Package Inactive" : "Package Nonaktif"}
                        </span>
                      </div>
                    )}
                    {/* Layer 1: Blurred & Dimmed Background Using the Template's Own Design */}
                    {isProTemplateSlug(tpl.slug) ? (
                      <>
                        <div
                          className="absolute inset-0 pointer-events-none select-none"
                          style={{
                            background: `linear-gradient(135deg, ${PRO_TEMPLATE_META[tpl.slug].palette[2]} 0%, ${PRO_TEMPLATE_META[tpl.slug].palette[1]} 100%)`,
                          }}
                        />
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={tpl.thumbnail || "/templates/wedding/couple-main.jpg"}
                          alt=""
                          onError={(e) => {
                            const img = e.currentTarget;
                            if (!img.dataset.fallbackApplied) {
                              img.dataset.fallbackApplied = "true";
                              img.src = "/templates/wedding/couple-main.jpg";
                            }
                          }}
                          className="absolute inset-0 w-full h-full object-cover scale-115 blur-[4px] opacity-40 mix-blend-luminosity transition-transform duration-500 group-hover:scale-120 pointer-events-none select-none"
                        />
                      </>
                    ) : (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={tpl.thumbnail || "/templates/wedding/couple-main.jpg"}
                        alt=""
                        onError={(e) => {
                          const img = e.currentTarget;
                          if (!img.dataset.fallbackApplied) {
                            img.dataset.fallbackApplied = "true";
                            img.src = "/templates/wedding/couple-main.jpg";
                          }
                        }}
                        className="absolute inset-0 w-full h-full object-cover scale-115 blur-[3px] brightness-[0.65] saturate-[0.85] transition-transform duration-500 group-hover:scale-120 pointer-events-none select-none"
                      />
                    )}
                    <div className="absolute inset-0 bg-black/25 pointer-events-none" />

                    {/* Layer 2: Centered Smartphone Mockup Displaying Full Crisp Template Cover */}
                    <div className="relative z-10 h-[84%] aspect-[9/18.6] flex items-center justify-center transition-transform duration-300 group-hover:scale-[1.03]">
                      {/* Left Hardware Volume Buttons */}
                      <div className="absolute -left-[2px] top-[16%] w-[2px] h-[7%] bg-black rounded-l-xs" />
                      <div className="absolute -left-[2px] top-[26%] w-[2px] h-[11%] bg-black rounded-l-xs" />
                      <div className="absolute -left-[2px] top-[40%] w-[2px] h-[11%] bg-black rounded-l-xs" />
                      {/* Right Hardware Power Button */}
                      <div className="absolute -right-[2px] top-[28%] w-[2px] h-[14%] bg-black rounded-r-xs" />

                      {/* Phone Bezel */}
                      <div className="w-full h-full bg-black rounded-[18px] p-[4px] shadow-[0_10px_24px_rgba(0,0,0,0.45)] flex flex-col">
                        {/* Inner Phone Screen */}
                        <div className="relative w-full h-full rounded-[14px] overflow-hidden bg-white">
                          {isProTemplateSlug(tpl.slug) ? (
                            <ProCoverCardPreview themeSlug={tpl.slug} />
                          ) : (
                            /* eslint-disable-next-line @next/next/no-img-element */
                            <img
                              src={tpl.thumbnail || "/templates/wedding/couple-main.jpg"}
                              alt={tpl.name}
                              onError={(e) => {
                                const img = e.currentTarget;
                                if (!img.dataset.fallbackApplied) {
                                  img.dataset.fallbackApplied = "true";
                                  img.src = "/templates/wedding/couple-main.jpg";
                                }
                              }}
                              className="w-full h-full object-cover object-top"
                            />
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Title, Tier Pill & Category Row (Matches Photo 1) */}
                <div className="px-0.5 pb-3">
                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setPreviewTemplate(tpl)}
                      className="font-bold text-[13px] text-zinc-900 group-hover:text-[#361e0f] transition-colors truncate text-left cursor-pointer"
                    >
                      {tpl.name}
                    </button>

                    {/* Tier Badge */}
                    <span
                      className={`text-[10px] font-semibold px-2.5 py-0.5 rounded-[4px] shrink-0 ${
                        tpl.tier === "basic"
                          ? "bg-[#ebe6de] text-[#3d3126]"
                          : tpl.tier === "medium"
                          ? "bg-[#fcf0d5] text-[#8a6518]"
                          : "bg-[#f3e8ff] text-[#6b21a8]"
                      }`}
                    >
                      {tierLabel}
                    </span>
                  </div>

                  {/* Category label below title */}
                  <p className="text-[11px] text-zinc-500 font-normal mt-0.5">
                    {getCategoryLabel(tpl.category)}
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="grid grid-cols-2 gap-2 pt-0.5">
                <button
                  type="button"
                  onClick={() => setPreviewTemplate(tpl)}
                  className="py-2 px-2 rounded-[4px] border border-[#c8beb1] hover:border-[#361e0f] bg-white hover:bg-zinc-50 text-xs font-semibold text-zinc-900 text-center transition-colors block cursor-pointer"
                >
                  Preview
                </button>
                {isPkgInactive ? (
                  <button
                    type="button"
                    disabled
                    className="py-2 px-2 rounded-[4px] bg-[#e4dcd1] text-xs font-semibold text-[#8d8277] text-center block cursor-not-allowed"
                  >
                    {isEn ? "Inactive" : "Nonaktif"}
                  </button>
                ) : canEdit ? (
                  <Link
                    href={
                      (() => {
                        const rawNumericId =
                          tpl.designerTemplateId ??
                          (/^\d+$/.test(String(tpl.id)) ? Number(tpl.id) : null);
                        const params = new URLSearchParams();
                        params.set("theme", tpl.themeSlug);
                        if (rawNumericId && Number.isInteger(rawNumericId) && rawNumericId > 0) {
                          params.set("templateId", String(rawNumericId));
                        }
                        return `/templates/builder?${params.toString()}`;
                      })()
                    }
                    className="py-2 px-2 rounded-[4px] bg-[#f5a638] hover:bg-[#e59528] text-xs font-semibold text-[#2a170e] text-center transition-colors block"
                  >
                    {isEn ? "Use" : "Gunakan"}
                  </Link>
                ) : (
                  <Link
                    href={`/packages?template=${encodeURIComponent(tpl.slug)}`}
                    className="py-2 px-2 rounded-[4px] bg-[#f5a638] hover:bg-[#e59528] text-xs font-semibold text-[#2a170e] text-center transition-colors block"
                  >
                    {isEn ? "Buy package" : "Beli package"}
                  </Link>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Empty State */}
      {!isLoadingTemplates && filteredTemplates.length === 0 && (
        <div className="text-center py-12 bg-white rounded-[4px] border border-dashed border-[#d5c8b8]">
          <p className="text-sm font-semibold text-zinc-700">
            {isEn ? "No matching templates" : "Tidak ada template yang cocok"}
          </p>
          <p className="text-xs text-zinc-500 mt-1">
            {isEn
              ? "Try changing your search keyword or selecting another tier/theme."
              : "Coba ubah kata kunci pencarian atau pilih tier/tema lainnya."}
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery("");
              setSelectedTier("semua");
              setSelectedTheme("semua");
            }}
            className="mt-3 text-xs text-[#361e0f] font-semibold hover:underline cursor-pointer"
          >
            {isEn ? "Reset Filters" : "Reset Filter"}
          </button>
        </div>
      )}

      {/* ============================================================== */}
      {/* 5. FOOTER PAGINATION                                           */}
      {/* ============================================================== */}
      {totalTemplates > 0 && (
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-1">
          <p className="text-xs text-zinc-500 font-normal">
            {isEn
              ? `Showing ${startRange}–${endRange} of ${totalTemplates} templates`
              : `Menampilkan ${startRange}–${endRange} dari ${totalTemplates} template`}
          </p>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className="w-7 h-7 rounded-[4px] bg-[#f5a638] hover:bg-[#e59528] disabled:opacity-40 text-[#2a170e] font-bold text-xs flex items-center justify-center transition-colors cursor-pointer disabled:cursor-not-allowed"
              aria-label={isEn ? "Previous page" : "Halaman Sebelumnya"}
            >
              ‹
            </button>

            {Array.from({ length: totalPages }).map((_, idx) => {
              const pageNum = idx + 1;
              const isActivePage = pageNum === safePage;
              return (
                <button
                  key={pageNum}
                  type="button"
                  onClick={() => setCurrentPage(pageNum)}
                  className={`w-7 h-7 rounded-[4px] text-xs font-semibold flex items-center justify-center transition-colors cursor-pointer ${
                    isActivePage
                      ? "bg-[#361e0f] text-white"
                      : "bg-[#e5ddd2] hover:bg-[#d8cec0] text-zinc-800"
                  }`}
                >
                  {pageNum}
                </button>
              );
            })}

            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              className="w-7 h-7 rounded-[4px] bg-[#f5a638] hover:bg-[#e59528] disabled:opacity-40 text-[#2a170e] font-bold text-xs flex items-center justify-center transition-colors cursor-pointer disabled:cursor-not-allowed"
              aria-label={isEn ? "Next page" : "Halaman Berikutnya"}
            >
              ›
            </button>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* 6. PREVIEW TEMPLATE MODAL OVERLAY (Matches Photo 2)            */}
      {/* ============================================================== */}
      {previewTemplate && (
        <TemplatePreviewModal
          template={previewTemplate}
          onClose={() => setPreviewTemplate(null)}
        />
      )}
    </div>
  );
}

export default function PartnerTemplatesPage() {
  return (
    <Suspense
      fallback={
        <div
          className="flex items-center justify-center min-h-[300px] text-xs font-semibold text-[#5d4037]"
          style={{ fontFamily: "'Poppins', sans-serif" }}
        >
          Memuat katalog template...
        </div>
      }
    >
      <TemplatesContent />
    </Suspense>
  );
}
