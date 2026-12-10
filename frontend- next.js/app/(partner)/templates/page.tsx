"use client";

import React, { useState, useMemo, useEffect, Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { PARTNER_TEMPLATES, PartnerTemplateItem } from "./data";
import { usePartner } from "@/context/PartnerContext";
import { TemplatePreviewModal } from "./components/TemplatePreviewModal";
import {
  INITIAL_PACKAGE_ITEMS,
  PACKAGES_STORAGE_KEY,
  PackageItemData,
  getPackagesFromStorage,
} from "../../(admin)/admin/packages/data";
import {
  AdminTemplateItem,
  INITIAL_ADMIN_TEMPLATES,
  getAdminTemplates,
} from "../../(admin)/admin/templates/data";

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
    backendTemplates,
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
  const [adminPackages, setAdminPackages] = useState<PackageItemData[]>(
    INITIAL_PACKAGE_ITEMS
  );
  const [adminTemplates, setAdminTemplates] = useState<AdminTemplateItem[]>(
    INITIAL_ADMIN_TEMPLATES
  );

  useEffect(() => {
    const syncPackages = () => {
      setAdminPackages(getPackagesFromStorage());
    };
    const syncAdminTemplates = () => {
      setAdminTemplates(getAdminTemplates());
    };
    syncPackages();
    syncAdminTemplates();
    const handleStorage = (e: StorageEvent) => {
      if (!e.key || e.key === PACKAGES_STORAGE_KEY) {
        syncPackages();
      }
      if (!e.key || e.key === "inviteu_admin_templates_exact_v12") {
        syncAdminTemplates();
      }
    };
    window.addEventListener("inviteu_admin_packages_updated", syncPackages);
    window.addEventListener("inviteu_admin_templates_updated", syncAdminTemplates);
    window.addEventListener("storage", handleStorage);
    return () => {
      window.removeEventListener("inviteu_admin_packages_updated", syncPackages);
      window.removeEventListener("inviteu_admin_templates_updated", syncAdminTemplates);
      window.removeEventListener("storage", handleStorage);
    };
  }, []);

  const allCatalogTemplates = useMemo<PartnerTemplateItem[]>(() => {
    const apiTemplates: PartnerTemplateItem[] = backendTemplates.map((bt) => {
      const tierKey: "basic" | "medium" | "pro" =
        bt.tier === 3 ? "pro" : bt.tier === 2 ? "medium" : "basic";
      return {
        id: `tpl-api-${bt.id}`,
        name: bt.name,
        fullName: bt.name,
        slug: bt.slug,
        themeSlug: bt.slug,
        category: bt.category?.name || "Wedding",
        style: bt.style || "Elegant",
        color: bt.color || "InviteU Palette",
        dotColor: "#3b2111",
        thumbnail: "/templates/elegan_brown/thumbnail.png",
        sections: "Cover, Event Details, Gallery, RSVP, Digital Gift",
        description: bt.description || `Template ${bt.name}.`,
        tier: tierKey,
        tierBadge:
          tierKey === "pro"
            ? "Akun Pro"
            : tierKey === "medium"
            ? "Akun Medium"
            : "Akun Basic",
      };
    });

    const approvedDesignerTemplates: PartnerTemplateItem[] = adminTemplates
      .filter((t) => Boolean(t.designerTemplateId) && t.status === "published")
      .map((t) => {
        const tierKey: "basic" | "medium" | "pro" =
          t.tier === "Pro" ? "pro" : t.tier === "Medium" ? "medium" : "basic";
        const slugVal =
          t.designerSlug ||
          t.name
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-|-$/g, "");
        return {
          id: t.id,
          name: t.name,
          fullName: t.fullName || t.name,
          slug: slugVal,
          themeSlug: slugVal,
          category: t.category === "Pernikahan" ? "Wedding" : t.category,
          style: t.theme || "Elegant",
          color: "Custom Designer Palette",
          dotColor: "#3b2111",
          thumbnail: t.thumbnail || "/templates/wedding/couple-main.jpg",
          sections: (t.widgets || ["Event Details", "RSVP"]).join(", "),
          description: `Template ${t.name} karya ${t.designer} (${t.version}).`,
          tier: tierKey,
          tierBadge:
            tierKey === "pro"
              ? "Akun Pro"
              : tierKey === "medium"
              ? "Akun Medium"
              : "Akun Basic",
          designerTemplateId: t.designerTemplateId,
          designerSlug: t.designerSlug || slugVal,
        };
      })
      .filter(
        (dt) =>
          !PARTNER_TEMPLATES.some(
            (base) =>
              base.slug === dt.slug ||
              base.name.toLowerCase() === dt.name.toLowerCase()
          )
      );

    const existingNames = new Set(
      [...approvedDesignerTemplates, ...PARTNER_TEMPLATES].map((t) =>
        t.slug.toLowerCase()
      )
    );
    const uniqueApiTemplates = apiTemplates.filter(
      (t) => !existingNames.has(t.slug.toLowerCase())
    );

    return [
      ...approvedDesignerTemplates,
      ...PARTNER_TEMPLATES,
      ...uniqueApiTemplates,
    ];
  }, [adminTemplates, backendTemplates]);

  const availableThemes = useMemo(() => {
    const styles = Array.from(new Set(allCatalogTemplates.map((t) => t.style)));
    return styles;
  }, [allCatalogTemplates]);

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

  const filteredTemplates = useMemo(() => {
    return allCatalogTemplates.filter((tpl) => {
      if (selectedTier !== "semua" && tpl.tier !== selectedTier) {
        return false;
      }

      if (selectedTheme !== "semua" && tpl.style !== selectedTheme) {
        return false;
      }

      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const matchesName =
          tpl.name.toLowerCase().includes(query) ||
          tpl.fullName.toLowerCase().includes(query);
        const matchesStyle = tpl.style.toLowerCase().includes(query);
        const matchesColor = tpl.color.toLowerCase().includes(query);
        if (!matchesName && !matchesStyle && !matchesColor) {
          return false;
        }
      }

      return true;
    });
  }, [allCatalogTemplates, searchQuery, selectedTier, selectedTheme]);

  const totalTemplates = filteredTemplates.length;
  const totalPages = Math.max(1, Math.ceil(totalTemplates / ITEMS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);

  const paginatedTemplates = useMemo(() => {
    const startIdx = (safePage - 1) * ITEMS_PER_PAGE;
    return filteredTemplates.slice(startIdx, startIdx + ITEMS_PER_PAGE);
  }, [filteredTemplates, safePage]);

  const startRange =
    totalTemplates === 0 ? 0 : (safePage - 1) * ITEMS_PER_PAGE + 1;
  const endRange = Math.min(safePage * ITEMS_PER_PAGE, totalTemplates);

  const getPackageForTemplateTier = (tier?: string): PackageItemData | undefined => {
    const normalizedId =
      tier === "pro" || tier === "premium"
        ? "pro"
        : tier === "medium"
        ? "medium"
        : "basic";
    return adminPackages.find((p) => p.id === normalizedId);
  };

  const isTemplatePackageDeactivated = (tpl: PartnerTemplateItem): boolean => {
    if (backendPackages.length > 0) {
      const tierLvl = TIER_LEVELS[tpl.tier || "basic"] || 1;
      const hasBackendForTier = backendPackages.some((bp) => {
        if (bp.allowed_template_tiers && bp.allowed_template_tiers.length > 0) {
          return bp.allowed_template_tiers.includes(tierLvl);
        }
        const lower = bp.name.toLowerCase();
        if (tierLvl === 3) return lower.includes("pro") || lower.includes("premium");
        if (tierLvl === 2) return lower.includes("medium") || lower.includes("pro");
        return true;
      });
      if (hasBackendForTier) return false;
    }
    const pkg = getPackageForTemplateTier(tpl.tier);
    return pkg?.status === "Nonaktif";
  };

  const inactivePackages = useMemo(
    () => adminPackages.filter((p) => p.status === "Nonaktif"),
    [adminPackages]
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
            const pillPkg =
              pill.key === "semua"
                ? undefined
                : adminPackages.find((p) => p.id === pill.key);
            const isPillInactive = pillPkg?.status === "Nonaktif";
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
                    <Image
                      src={tpl.thumbnail}
                      alt=""
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                      className="object-cover scale-115 blur-[3px] brightness-[0.65] saturate-[0.85] transition-transform duration-500 group-hover:scale-120 pointer-events-none select-none"
                    />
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
                          <Image
                            src={tpl.thumbnail}
                            alt={tpl.name}
                            fill
                            sizes="(max-width: 640px) 45vw, 15vw"
                            className="object-cover object-top"
                          />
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
                    href={`/templates/builder?theme=${tpl.themeSlug}`}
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
      {filteredTemplates.length === 0 && (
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
