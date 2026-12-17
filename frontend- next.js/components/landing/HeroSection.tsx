"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { LandingTemplateCardItem } from "./types";

interface HeroSectionProps {
  templates: LandingTemplateCardItem[];
}

function HeroPhoneCard({ item }: { item: LandingTemplateCardItem }) {
  return (
    <div className="relative rounded-[18px] bg-[#140B06] p-[4px] border border-[#F5A638]/25 shadow-lg shadow-black/50 shrink-0 group">
      {/* Subtle Phone Speaker Notch */}
      <div
        aria-hidden="true"
        className="absolute top-[7px] left-1/2 -translate-x-1/2 z-10 w-8 h-[3px] rounded-full bg-black/75"
      />
      <div className="relative rounded-[14px] overflow-hidden bg-[#2D1A10] aspect-[9/16]">
        <img
          src={item.thumbnail}
          alt={`Template undangan digital ${item.name}`}
          loading="eager"
          decoding="async"
          onError={(e) => {
            const target = e.currentTarget;
            if (target.dataset.fallbackApplied) return;
            target.dataset.fallbackApplied = "1";
            target.src = item.fallbackThumbnail || "/templates/wedding/couple-main.jpg";
          }}
          className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#140B06]/95 via-[#140B06]/60 to-transparent px-2 pt-6 pb-2">
          <p className="text-[10px] font-semibold text-white truncate leading-tight">
            {item.name}
          </p>
          <p className="text-[9px] font-medium text-[#F5C67E] truncate leading-tight">
            {item.tierLabel}
          </p>
        </div>
      </div>
    </div>
  );
}

export function HeroSection({ templates }: HeroSectionProps) {
  const { colOne, colTwo, colThree } = useMemo(() => {
    const source = templates.slice(0, 12);
    if (source.length === 0) {
      return {
        colOne: [] as LandingTemplateCardItem[],
        colTwo: [] as LandingTemplateCardItem[],
        colThree: [] as LandingTemplateCardItem[],
      };
    }

    const c1: LandingTemplateCardItem[] = [];
    const c2: LandingTemplateCardItem[] = [];
    const c3: LandingTemplateCardItem[] = [];

    source.forEach((tpl, idx) => {
      if (idx % 3 === 0) c1.push(tpl);
      else if (idx % 3 === 1) c2.push(tpl);
      else c3.push(tpl);
    });

    const padColumn = (arr: LandingTemplateCardItem[], offset: number) => {
      const base =
        arr.length >= 3
          ? arr
          : [...arr, ...source.slice(offset), ...source].slice(0, 4);
      return [...base, ...base];
    };

    return {
      colOne: padColumn(c1, 0),
      colTwo: padColumn(c2, 1),
      colThree: padColumn(c3, 2),
    };
  }, [templates]);

  return (
    <section
      id="beranda"
      className="relative overflow-hidden bg-[#1A0F09] text-white lg:h-[calc(100vh-72px)] lg:min-h-[540px] lg:max-h-[760px] flex items-center"
    >
      {/* Warm Espresso & Gold Ambient Lighting */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 75% 48%, rgba(217, 146, 56, 0.24) 0%, rgba(92, 53, 27, 0.34) 38%, rgba(26, 15, 9, 0.96) 74%)",
        }}
      />

      <div className="relative max-w-6xl mx-auto px-6 lg:px-8 w-full h-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-8 items-center h-full py-12 lg:py-0">
          {/* Left Column: Above-the-Fold Copy & Actions (Tanpa Eyebrow) */}
          <div className="lg:col-span-6 relative z-20">
            <h1 className="font-serif text-4xl lg:text-5xl xl:text-[54px] font-bold tracking-tight leading-tight text-[#FFFBF5]">
              Momen Spesial,{" "}
              <span className="text-[#F5B04C]">Cerita yang Lebih Berkesan.</span>
            </h1>

            <p className="mt-4 sm:mt-5 text-sm sm:text-base text-[#EFE3D5] leading-relaxed max-w-lg">
              Buat, kelola, dan bagikan undangan digital yang rapi dalam hitungan menit.
              Mudah disesuaikan kapan saja dan praktis disebarkan ke daftar tamu Anda.
            </p>

            {/* Primary & Secondary CTAs */}
            <div className="mt-7 sm:mt-8 flex flex-wrap items-center gap-3.5">
              <Link
                href="/register"
                className="inline-flex items-center justify-center px-6 py-3 rounded-xl bg-[#F5A638] hover:bg-[#E59626] text-[#1E1007] font-semibold text-sm sm:text-[15px] shadow-lg shadow-[#F5A638]/20 transition-all duration-200 hover:-translate-y-0.5"
              >
                Mulai Gratis Sekarang
              </Link>
              <a
                href="#katalog"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-white/10 hover:bg-white/15 border border-[#F5E6D3]/30 text-[#FFFBF5] font-medium text-sm sm:text-[15px] transition-all duration-200"
              >
                Lihat Katalog
              </a>
            </div>
          </div>

          {/* Right Column: Fit-to-Viewport 3-Column Compact Phone Marquee */}
          <div className="lg:col-span-6 relative h-[320px] sm:h-[380px] lg:h-full overflow-hidden flex items-center justify-center lg:justify-end">
            {/* Soft Vignette Masks */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-16 lg:h-20 z-10 bg-gradient-to-b from-[#1A0F09] via-[#1A0F09]/70 to-transparent"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-16 lg:h-20 z-10 bg-gradient-to-t from-[#1A0F09] via-[#1A0F09]/75 to-transparent"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none hidden lg:block absolute inset-y-0 left-0 w-16 z-10 bg-gradient-to-r from-[#1A0F09] to-transparent"
            />

            <div
              className="landing-marquee-group h-full flex items-center justify-center lg:justify-end gap-3 sm:gap-3.5 px-2"
              style={{ transform: "rotate(7deg) scale(0.98)" }}
              aria-label="Pratinjau undangan digital dalam tiga kolom mockup ponsel"
            >
              {/* Column 1: Moving Up */}
              <div className="w-[100px] sm:w-[122px] lg:w-[132px] xl:w-[140px] overflow-hidden h-[118%]">
                <div className="landing-marquee-track-up flex flex-col gap-3">
                  {colOne.map((tpl, idx) => (
                    <HeroPhoneCard key={`col1-${tpl.id}-${idx}`} item={tpl} />
                  ))}
                </div>
              </div>

              {/* Column 2: Moving Down */}
              <div className="w-[100px] sm:w-[122px] lg:w-[132px] xl:w-[140px] overflow-hidden h-[118%]">
                <div className="landing-marquee-track-down flex flex-col gap-3">
                  {colTwo.map((tpl, idx) => (
                    <HeroPhoneCard key={`col2-${tpl.id}-${idx}`} item={tpl} />
                  ))}
                </div>
              </div>

              {/* Column 3: Moving Up (Slower) */}
              <div className="w-[100px] sm:w-[122px] lg:w-[132px] xl:w-[140px] overflow-hidden h-[118%]">
                <div className="landing-marquee-track-up-slow flex flex-col gap-3">
                  {colThree.map((tpl, idx) => (
                    <HeroPhoneCard key={`col3-${tpl.id}-${idx}`} item={tpl} />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
