"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Eye, Search } from "lucide-react";
import { BackendTemplateCategory } from "@/lib/templates-api";
import {
  LandingTemplateCardItem,
  LandingTierKey,
  formatCategoryDisplay,
} from "./types";
import { LandingTemplatePreviewModal } from "./LandingTemplatePreviewModal";

interface TemplateCatalogSectionProps {
  templates: LandingTemplateCardItem[];
  categories: BackendTemplateCategory[];
  isLoading: boolean;
}

const INITIAL_VISIBLE_COUNT = 8;

const TIER_FILTER_OPTIONS: { key: "semua" | LandingTierKey; label: string }[] = [
  { key: "semua", label: "Semua" },
  { key: "tier1", label: "Tier 1" },
  { key: "tier2", label: "Tier 2" },
  { key: "tier3", label: "Tier 3" },
];

export function TemplateCatalogSection({
  templates,
  categories,
  isLoading,
}: TemplateCatalogSectionProps) {
  const [selectedTier, setSelectedTier] = useState<"semua" | LandingTierKey>("semua");
  const [selectedCategory, setSelectedCategory] = useState<string>("semua");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [showAll, setShowAll] = useState<boolean>(false);
  const [previewItem, setPreviewItem] = useState<LandingTemplateCardItem | null>(null);

  const uniqueCategories = useMemo(() => {
    const names = Array.from(
      new Set([
        ...categories.map((c) => formatCategoryDisplay(c.name)),
        ...templates.map((t) => formatCategoryDisplay(t.category)),
      ])
    ).filter(Boolean);
    return names;
  }, [categories, templates]);

  const filteredTemplates = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return templates.filter((tpl) => {
      if (selectedTier !== "semua" && tpl.tier !== selectedTier) {
        return false;
      }

      if (
        selectedCategory !== "semua" &&
        formatCategoryDisplay(tpl.category).toLowerCase() !== selectedCategory
      ) {
        return false;
      }

      if (q) {
        const haystack =
          `${tpl.name} ${tpl.fullName} ${tpl.style} ${tpl.color} ${tpl.category} ${tpl.tierLabel}`.toLowerCase();
        return haystack.includes(q);
      }

      return true;
    });
  }, [templates, selectedTier, selectedCategory, searchQuery]);

  const visibleTemplates = showAll
    ? filteredTemplates
    : filteredTemplates.slice(0, INITIAL_VISIBLE_COUNT);

  const featuredShowcase = useMemo(() => templates.slice(0, 3), [templates]);

  return (
    <section
      id="katalog"
      className="relative overflow-hidden bg-[#FAF5EE] text-[#24140B] py-16 lg:py-24 border-b border-[#EADFD0]"
    >
      {/* Subtle Botanical Filigree Ornament (Top Right) */}
      <svg
        aria-hidden="true"
        viewBox="0 0 260 260"
        fill="none"
        className="pointer-events-none absolute -top-6 -right-8 w-56 h-56 sm:w-72 sm:h-72 text-[#3B2111]/[0.07]"
      >
        <path
          d="M240 20C190 40 160 95 170 155C180 205 135 235 85 240M235 70C195 85 150 75 120 45M210 130C165 135 125 115 95 85M155 190C115 180 85 155 60 120"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <circle cx="120" cy="45" r="7" fill="currentColor" />
        <circle cx="95" cy="85" r="6" fill="currentColor" />
        <circle cx="60" cy="120" r="8" fill="currentColor" />
      </svg>

      {/* Subtle Botanical Filigree Ornament (Bottom Left) */}
      <svg
        aria-hidden="true"
        viewBox="0 0 260 260"
        fill="none"
        className="pointer-events-none absolute -bottom-10 -left-10 w-56 h-56 sm:w-64 sm:h-64 text-[#3B2111]/[0.06] rotate-180"
      >
        <path
          d="M240 20C190 40 160 95 170 155C180 205 135 235 85 240M235 70C195 85 150 75 120 45M210 130C165 135 125 115 95 85"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      </svg>

      <div className="relative max-w-6xl mx-auto px-6 lg:px-8">
        {/* Section Header + Fanned 3-Phone Mockup (Tanpa Eyebrow di atas H2) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center mb-10 sm:mb-12">
          <div className="lg:col-span-7">
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#24140B] tracking-tight leading-tight">
              Showcase Katalog Template
            </h2>
            <p className="mt-3.5 text-sm sm:text-base text-[#57463A] leading-relaxed max-w-xl">
              Pilih dari beragam tema undangan digital yang disusun rapi, mulai dari gaya
              klasik, floral lembut, hingga nuansa tradisional modern. Klik pratinjau untuk
              melihat tampilan utuh undangan secara interaktif.
            </p>
          </div>

          {/* Fanned 3-Phone Visual Preview */}
          {featuredShowcase.length >= 3 && (
            <div className="lg:col-span-5 hidden sm:flex items-center justify-center lg:justify-end">
              <div className="relative flex items-end justify-center h-[195px] w-[280px]">
                <div className="w-[96px] h-[164px] rounded-[16px] border-[3px] border-[#24140B] bg-[#24140B] overflow-hidden shadow-lg -rotate-12 -mr-6 mb-2">
                  <img
                    src={featuredShowcase[1].thumbnail}
                    alt={`Template undangan digital ${featuredShowcase[1].name}`}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover object-top"
                  />
                </div>
                <div className="relative z-10 w-[110px] h-[188px] rounded-[18px] border-[4px] border-[#24140B] bg-[#24140B] overflow-hidden shadow-2xl">
                  <img
                    src={featuredShowcase[0].thumbnail}
                    alt={`Template undangan digital ${featuredShowcase[0].name}`}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover object-top"
                  />
                </div>
                <div className="w-[96px] h-[164px] rounded-[16px] border-[3px] border-[#24140B] bg-[#24140B] overflow-hidden shadow-lg rotate-12 -ml-6 mb-2">
                  <img
                    src={featuredShowcase[2].thumbnail}
                    alt={`Template undangan digital ${featuredShowcase[2].name}`}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover object-top"
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Filter Bar: Tier 1-3 Pills + Wide Proportional Search Bar */}
        <div className="flex flex-col md:flex-row md:items-center gap-3.5 mb-8">
          <div
            className="flex flex-wrap items-center gap-2 shrink-0"
            role="tablist"
            aria-label="Filter tier template"
          >
            {TIER_FILTER_OPTIONS.map((opt) => {
              const active = selectedTier === opt.key;
              return (
                <button
                  key={opt.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setSelectedTier(opt.key);
                    setShowAll(false);
                  }}
                  className={`px-4 py-2.5 rounded-lg text-xs sm:text-sm font-semibold transition-all duration-200 cursor-pointer ${
                    active
                      ? "bg-[#3B2111] text-white shadow-sm"
                      : "bg-white text-[#4A382C] border border-[#E2D6C5] hover:border-[#3B2111]/45 hover:text-[#24140B]"
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}

            {uniqueCategories.length > 1 && (
              <select
                value={selectedCategory}
                onChange={(e) => {
                  setSelectedCategory(e.target.value);
                  setShowAll(false);
                }}
                aria-label="Filter kategori acara"
                className="px-3.5 py-2.5 rounded-lg bg-white border border-[#E2D6C5] text-xs sm:text-sm font-medium text-[#3B2111] focus:outline-none focus:border-[#3B2111] transition-all duration-200 cursor-pointer"
              >
                <option value="semua">Semua Kategori</option>
                {uniqueCategories.map((cat) => (
                  <option key={cat} value={cat.toLowerCase()}>
                    {cat}
                  </option>
                ))}
              </select>
            )}
          </div>

          {/* Wide Search Bar */}
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 text-[#736153] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setShowAll(false);
              }}
              placeholder="Cari nama template, gaya desain, atau warna..."
              aria-label="Cari template undangan digital"
              className="w-full pl-11 pr-4 py-2.5 rounded-lg bg-white border border-[#E2D6C5] text-sm text-[#24140B] placeholder:text-[#7D6C5E] focus:outline-none focus:border-[#3B2111] transition-all duration-200 shadow-2xs"
            />
          </div>
        </div>

        {/* Template Cards Grid */}
        {isLoading && templates.length === 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {Array.from({ length: 8 }).map((_, idx) => (
              <div
                key={idx}
                className="rounded-2xl bg-white border border-[#EAE0D2] p-3.5 animate-pulse"
              >
                <div className="aspect-[4/5] rounded-xl bg-[#EFE6DA]" />
                <div className="mt-3.5 h-4 w-2/3 rounded bg-[#EFE6DA]" />
                <div className="mt-2 h-3 w-1/2 rounded bg-[#F5EFE6]" />
                <div className="mt-4 h-9 rounded-lg bg-[#EFE6DA]" />
              </div>
            ))}
          </div>
        ) : visibleTemplates.length === 0 ? (
          <div className="rounded-2xl bg-white border border-[#E7DCCB] py-14 px-6 text-center">
            <p className="text-base font-semibold text-[#24140B]">
              Template tidak ditemukan
            </p>
            <p className="text-sm text-[#57463A] mt-1">
              Coba ubah kata kunci pencarian atau pilih filter tier lainnya.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedTier("semua");
                setSelectedCategory("semua");
                setSearchQuery("");
              }}
              className="mt-4 px-4 py-2 rounded-lg bg-[#3B2111] text-white text-xs font-semibold hover:bg-[#24140B] transition-all duration-200 cursor-pointer"
            >
              Reset Filter
            </button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {visibleTemplates.map((tpl) => (
                <article
                  key={tpl.id}
                  className="group rounded-2xl bg-white border border-[#E7DCCB] hover:border-[#C99A5B] hover:shadow-lg hover:shadow-[#3B2111]/8 hover:-translate-y-1 transition-all duration-200 overflow-hidden flex flex-col"
                >
                  {/* Portrait Preview Thumbnail (klik membuka modal preview scrollable) */}
                  <button
                    type="button"
                    onClick={() => setPreviewItem(tpl)}
                    aria-label={`Lihat pratinjau template undangan digital ${tpl.name}`}
                    className="relative aspect-[4/5] w-full bg-[#EFE7DC] overflow-hidden text-left cursor-pointer"
                  >
                    <img
                      src={tpl.thumbnail}
                      alt={`Template undangan digital ${tpl.name}`}
                      loading="lazy"
                      decoding="async"
                      onError={(e) => {
                        const target = e.currentTarget;
                        if (target.dataset.fallbackApplied) return;
                        target.dataset.fallbackApplied = "1";
                        target.src =
                          tpl.fallbackThumbnail || "/templates/wedding/couple-main.jpg";
                      }}
                      className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute top-3 left-3 flex items-center gap-1.5">
                      <span className="px-2.5 py-1 rounded-md bg-[#24140B]/90 backdrop-blur-xs text-[11px] font-semibold text-[#FFF8EE]">
                        {tpl.tierLabel}
                      </span>
                    </div>
                  </button>

                  {/* Card Body */}
                  <div className="p-4 flex flex-col flex-1 justify-between">
                    <div>
                      <div className="flex items-center justify-between gap-2 text-[11px] text-[#665446] font-medium">
                        <span className="truncate">
                          {formatCategoryDisplay(tpl.category)}
                        </span>
                        <span className="inline-flex items-center gap-1 shrink-0">
                          <span
                            className="w-2.5 h-2.5 rounded-full border border-black/15"
                            style={{ backgroundColor: tpl.dotColor }}
                            aria-hidden="true"
                          />
                          {tpl.style}
                        </span>
                      </div>
                      <h3 className="mt-1.5 font-serif text-lg font-bold text-[#24140B] leading-snug truncate">
                        {tpl.name}
                      </h3>
                      <p className="mt-1 text-xs text-[#57463A] line-clamp-2 leading-relaxed">
                        {tpl.description}
                      </p>
                    </div>

                    {/* Card Actions */}
                    <div className="mt-4 pt-3 border-t border-[#F1E8DC] grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setPreviewItem(tpl)}
                        className="inline-flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-lg border border-[#D8C9B6] bg-[#FAF5EE]/70 hover:bg-[#FAF5EE] text-[#24140B] text-xs font-semibold transition-all duration-200 cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        Preview
                      </button>
                      <Link
                        href="/register"
                        className="inline-flex items-center justify-center py-2 px-2.5 rounded-lg bg-[#3B2111] hover:bg-[#24140B] text-white text-xs font-semibold transition-all duration-200"
                      >
                        Pilih Desain
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            {/* Show All / Collapse Button */}
            {filteredTemplates.length > INITIAL_VISIBLE_COUNT && (
              <div className="mt-10 text-center">
                <button
                  type="button"
                  onClick={() => setShowAll((prev) => !prev)}
                  className="inline-flex items-center justify-center px-6 py-3 rounded-xl border border-[#3B2111] bg-white hover:bg-[#3B2111] text-[#24140B] hover:text-white text-sm font-semibold transition-all duration-200 cursor-pointer shadow-xs"
                >
                  {showAll
                    ? "Tampilkan Lebih Sedikit"
                    : `Lihat Semua Template (${filteredTemplates.length})`}
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {/* Scrollable Invitation Preview Modal */}
      {previewItem && (
        <LandingTemplatePreviewModal
          item={previewItem}
          onClose={() => setPreviewItem(null)}
        />
      )}
    </section>
  );
}
