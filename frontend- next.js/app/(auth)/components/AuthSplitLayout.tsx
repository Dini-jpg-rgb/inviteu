"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";

interface AuthSplitLayoutProps {
  children: React.ReactNode;
  bannerTitle: string;
  bannerSubtitle: string;
  portalLabel?: string;
  currentRole?: "partner" | "admin" | "designer";
  showRoleSwitcher?: boolean;
  showcaseTheme?: "orange" | "sage";
  autoCycle?: boolean;
}

export function AuthSplitLayout({
  children,
  bannerTitle,
  bannerSubtitle,
  currentRole,
  showRoleSwitcher = false,
  showcaseTheme = "orange",
  autoCycle = false,
}: AuthSplitLayoutProps) {
  const initialTheme: "orange" | "sage" = showcaseTheme === "sage" ? "sage" : "orange";
  const [activeTheme, setActiveTheme] = React.useState<"orange" | "sage">(initialTheme);

  React.useEffect(() => {
    setActiveTheme(showcaseTheme === "sage" ? "sage" : "orange");
  }, [showcaseTheme]);

  React.useEffect(() => {
    if (!autoCycle) return;
    const timer = window.setInterval(() => {
      setActiveTheme((prev) => (prev === "orange" ? "sage" : "orange"));
    }, 4500);
    return () => window.clearInterval(timer);
  }, [autoCycle]);

  const isSage = activeTheme === "sage";
  const showSageLayer = autoCycle || isSage;
  const showOrangeLayer = autoCycle || !isSage;

  return (
    /* Root container: ALWAYS flex-row (Kanan - Kiri), NEVER flex-col! */
    <div className="h-screen max-h-screen w-full flex flex-row bg-[#ffffff] selection:bg-[#2d1b11] selection:text-white overflow-hidden">
      
      {/* ============================================================== */}
      {/* LEFT COLUMN: Showcasing Phone Mockup & Flower Ornaments         */}
      {/* 50% width, full height                                          */}
      {/* ============================================================== */}
      <div
        className={`hidden md:flex relative md:w-1/2 h-full overflow-hidden select-none shrink-0 ${
          isSage ? "bg-[#5b7948]" : "bg-[#f5a638]"
        }`}
      >
        {showOrangeLayer && (
          <div
            aria-hidden={isSage}
            className={`absolute inset-0 z-0 bg-[#f5a638] flex flex-col items-center justify-between p-3 sm:p-4 md:p-6 overflow-hidden ${
              autoCycle ? "opacity-100" : ""
            }`}
          >
            {/* ------------------------------------------------------------ */}
            {/* POJOK KANAN ATAS: Lapisan Bulat Putih + Aset Bunga 2         */}
            {/* Ujung tangkai mengarah ke sudut pojok kanan atas             */}
            {/* ------------------------------------------------------------ */}
            <div className="absolute -top-10 -right-10 sm:-top-12 sm:-right-12 md:-top-14 md:-right-14 w-52 h-52 sm:w-64 sm:h-64 md:w-80 md:h-80 rounded-full bg-white/25 pointer-events-none" />
            <div className="absolute -top-2 -right-2 sm:-top-3 sm:-right-3 md:-top-3 md:-right-3 w-40 sm:w-52 md:w-64 lg:w-72 pointer-events-none z-10 drop-shadow-xs rotate-180">
              <Image
                src="/templates/mogran-laura/aset%20bunga%202%20mogran%20-%20laura.png"
                alt="Aset Bunga 2 Kanan Atas"
                width={360}
                height={360}
                priority
                unoptimized
                className="w-full h-auto object-contain"
              />
            </div>

            {/* ------------------------------------------------------------ */}
            {/* POJOK KIRI BAWAH: Lapisan Bulat Putih + Aset Bunga 2          */}
            {/* Ujung tangkai mengarah ke sudut pojok kiri bawah (tanpa rotasi) */}
            {/* ------------------------------------------------------------ */}
            <div className="absolute -bottom-12 -left-12 sm:-bottom-14 sm:-left-14 md:-bottom-16 md:-left-16 w-52 h-52 sm:w-68 sm:h-68 md:w-84 md:h-84 rounded-full bg-white/25 pointer-events-none" />
            <div className="absolute -bottom-2 -left-2 sm:-bottom-3 sm:-left-3 md:-bottom-3 md:-left-3 w-40 sm:w-52 md:w-64 lg:w-72 pointer-events-none z-10 drop-shadow-xs">
              <Image
                src="/templates/mogran-laura/aset%20bunga%202%20mogran%20-%20laura.png"
                alt="Aset Bunga 2 Kiri Bawah"
                width={360}
                height={360}
                priority
                unoptimized
                className="w-full h-auto object-contain"
              />
            </div>

            {/* ------------------------------------------------------------ */}
            {/* ASET BUNGA KIRI: Diputar 180deg, tangkai atas menyatu dinding kiri */}
            {/* ------------------------------------------------------------ */}
            <div
              className="absolute left-0 top-[17%] sm:top-[16%] md:top-[15%] w-24 sm:w-32 md:w-40 lg:w-44 z-20 pointer-events-none drop-shadow-md"
              style={{ transform: "translateX(-5%) rotate(180deg)" }}
            >
              <Image
                src="/templates/mogran-laura/aset%20bunga%20mogran%20-%20laura.png"
                alt="Bunga Kiri Menyatu Dinding"
                width={260}
                height={320}
                priority
                unoptimized
                className="w-full h-auto object-contain"
              />
            </div>

            {/* ------------------------------------------------------------ */}
            {/* ASET BUNGA KANAN: Posisi tegak, ujung tangkai bawah menempel dinding kanan */}
            {/* ------------------------------------------------------------ */}
            <div
              className="absolute right-0 bottom-[16%] sm:bottom-[15%] md:bottom-[14%] w-24 sm:w-32 md:w-40 lg:w-44 z-20 pointer-events-none drop-shadow-md"
              style={{ transform: "translateX(5%)" }}
            >
              <Image
                src="/templates/mogran-laura/aset%20bunga%20mogran%20-%20laura.png"
                alt="Bunga Kanan Menyatu Dinding"
                width={260}
                height={320}
                priority
                unoptimized
                className="w-full h-auto object-contain"
              />
            </div>

            {/* Spacer atas */}
            <div className="w-full h-1" />

            {/* ------------------------------------------------------------ */}
            {/* CENTER PHONE PREVIEW: Ukuran Lebih Besar & Proporsional      */}
            {/* ------------------------------------------------------------ */}
            <div className="relative my-auto flex items-center justify-center py-1 sm:py-2 z-10">
              <div className="relative w-[190px] sm:w-[245px] md:w-[305px] lg:w-[355px] xl:w-[385px] max-h-[66vh] flex items-center justify-center drop-shadow-2xl">
                <Image
                  src="/templates/mogran-laura/aset%20preview%20hp%20mogran%20laura.png"
                  alt="Preview Undangan Smartphone"
                  width={645}
                  height={645}
                  priority
                  unoptimized
                  className="w-full h-auto max-h-[64vh] object-contain rounded-[24px] sm:rounded-[32px] md:rounded-[40px]"
                />
              </div>
            </div>

            {/* ------------------------------------------------------------ */}
            {/* BOTTOM SLOGAN & SUBTITLE                                     */}
            {/* ------------------------------------------------------------ */}
            <div className="relative z-10 text-center pb-1 pt-1">
              <h2 className="font-serif italic font-medium text-xs sm:text-base md:text-lg text-[#24140b] tracking-wide leading-tight">
                {bannerTitle}
              </h2>
              <p className="text-[9px] sm:text-[11px] md:text-xs text-[#523018] font-normal mt-0.5 max-w-xs sm:max-w-sm mx-auto leading-tight">
                {bannerSubtitle}
              </p>
            </div>
          </div>
        )}

        {showSageLayer && (
          <div
            aria-hidden={!isSage}
            className={`absolute inset-0 z-10 bg-[#5b7948] flex flex-col items-center justify-between p-3 sm:p-4 md:p-6 overflow-hidden transition-opacity duration-1000 ease-in-out ${
              isSage ? "opacity-100" : "opacity-0 pointer-events-none"
            }`}
          >
            {/* POJOK KANAN ATAS: Lapisan Bulat Sage Terang + Bunga 3 */}
            <div className="absolute -top-10 -right-10 sm:-top-12 sm:-right-12 md:-top-14 md:-right-14 w-52 h-52 sm:w-68 sm:h-68 md:w-84 md:h-84 rounded-full bg-white/15 pointer-events-none" />
            <div className="absolute top-0 right-0 w-40 sm:w-52 md:w-64 lg:w-72 pointer-events-none z-10">
              <Image
                src="/bunga%203.png"
                alt="Ornamen Daun Kanan Atas"
                width={360}
                height={360}
                priority
                unoptimized
                className="w-full h-auto object-contain"
              />
            </div>

            {/* POJOK KIRI BAWAH: Lapisan Bulat Sage Terang + Bunga 3 (Rotated 180) */}
            <div className="absolute -bottom-12 -left-12 sm:-bottom-14 sm:-left-14 md:-bottom-16 md:-left-16 w-52 h-52 sm:w-68 sm:h-68 md:w-84 md:h-84 rounded-full bg-white/15 pointer-events-none" />
            <div
              className="absolute bottom-0 left-0 w-40 sm:w-52 md:w-64 lg:w-72 pointer-events-none z-10"
              style={{ transform: "rotate(180deg)" }}
            >
              <Image
                src="/bunga%203.png"
                alt="Ornamen Daun Kiri Bawah"
                width={360}
                height={360}
                priority
                unoptimized
                className="w-full h-auto object-contain"
              />
            </div>

            {/* Dashed Orbit Ring Behind Phone */}
            <div className="absolute left-1/2 top-[48%] -translate-x-1/2 -translate-y-1/2 w-[280px] h-[280px] sm:w-[360px] sm:h-[360px] md:w-[440px] md:h-[440px] lg:w-[490px] lg:h-[490px] rounded-full border border-dashed border-white/15 pointer-events-none z-0" />

            {/* Subtle 4-Point Gold Sparkles */}
            <svg
              className="absolute right-[14%] top-[41%] w-2.5 h-2.5 text-[#f0be52] opacity-80 pointer-events-none z-10"
              viewBox="0 0 24 24"
              fill="currentColor"
            >
              <path d="M12 0L14.5 9.5L24 12L14.5 14.5L12 24L9.5 14.5L0 12L9.5 9.5Z" />
            </svg>
            <svg
              className="absolute right-[11%] bottom-[27%] w-2.5 h-2.5 text-[#f0be52] opacity-80 pointer-events-none z-10"
              viewBox="0 0 24 24"
              fill="currentColor"
            >
              <path d="M12 0L14.5 9.5L24 12L14.5 14.5L12 24L9.5 14.5L0 12L9.5 9.5Z" />
            </svg>
            <svg
              className="absolute left-[12%] bottom-[25%] w-2 h-2 text-[#f0be52] opacity-75 pointer-events-none z-10"
              viewBox="0 0 24 24"
              fill="currentColor"
            >
              <path d="M12 0L14.5 9.5L24 12L14.5 14.5L12 24L9.5 14.5L0 12L9.5 9.5Z" />
            </svg>

            {/* BUNGA KIRI: Aset Bunga Putih (Diputar 180deg, tangkai atas menyatu dinding kiri) */}
            <div
              className="absolute left-0 top-[17%] sm:top-[16%] md:top-[15%] w-28 sm:w-32 md:w-40 lg:w-44 z-20 pointer-events-none drop-shadow-md"
              style={{ transform: "translateX(-6%) rotate(180deg)" }}
            >
              <Image
                src="/templates/mogran-laura/aset%20bunga%20mogran%20-%20laura.png"
                alt="Bunga Putih Kiri"
                width={260}
                height={320}
                priority
                unoptimized
                className="w-full h-auto object-contain"
              />
            </div>

            {/* BUNGA KANAN: Aset Bunga Putih (Posisi tegak, tangkai bawah menempel dinding kanan) */}
            <div
              className="absolute right-0 bottom-[15%] sm:bottom-[14%] md:bottom-[13%] w-28 sm:w-32 md:w-40 lg:w-44 z-20 pointer-events-none drop-shadow-md"
              style={{ transform: "translateX(5%)" }}
            >
              <Image
                src="/templates/mogran-laura/aset%20bunga%20mogran%20-%20laura.png"
                alt="Bunga Putih Kanan"
                width={260}
                height={320}
                priority
                unoptimized
                className="w-full h-auto object-contain"
              />
            </div>

            {/* Spacer atas */}
            <div className="w-full h-1" />

            {/* CENTER PHONE PREVIEW (hp login.png) */}
            <div className="relative my-auto flex items-center justify-center py-1 sm:py-2 z-10">
              <div className="relative w-[210px] sm:w-[270px] md:w-[340px] lg:w-[400px] xl:w-[430px] max-h-[68vh] flex items-center justify-center drop-shadow-2xl">
                <Image
                  src="/hp%20login.png"
                  alt="Preview Undangan Smartphone"
                  width={700}
                  height={700}
                  priority
                  unoptimized
                  className="w-full h-auto max-h-[66vh] object-contain"
                />
              </div>
            </div>

            {/* BOTTOM SLOGAN & SUBTITLE (White on Sage) */}
            <div className="relative z-10 text-center pb-1 pt-1">
              <h2 className="font-serif italic font-medium text-xs sm:text-base md:text-lg text-white tracking-wide leading-tight">
                {bannerTitle}
              </h2>
              <p className="text-[9px] sm:text-[11px] md:text-xs text-white/80 font-normal mt-0.5 max-w-xs sm:max-w-sm mx-auto leading-tight">
                {bannerSubtitle}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* ============================================================== */}
      {/* RIGHT COLUMN: Dedicated Clean Form Container                    */}
      {/* 50% width, full height                                          */}
      {/* ============================================================== */}
      <div className="w-full md:w-1/2 h-full flex flex-col justify-between p-4 sm:p-5 md:p-6 bg-white overflow-hidden">
        {/* SCROLLABLE CENTERED STACK: Logo, Portal Pill, Diamond Divider & Form Body */}
        <div className="flex-1 min-h-0 overflow-y-auto flex flex-col py-2 sm:py-4">
          <div className="w-full max-w-[370px] mx-auto px-1 my-auto pt-2 sm:pt-3">
            {/* 1. TOP HEADER: Larger & Proportionally Lowered Logo & Diamond Divider */}
            <div className="flex flex-col items-center justify-center text-center mb-3 sm:mb-4">
              {/* InviteU Watercolor Logo */}
              <div className="w-16 h-16 sm:w-20 sm:h-20 relative flex items-center justify-center mb-1">
                <Image
                  src="/logo-inviteu.svg.svg"
                  alt="InviteU Logo"
                  width={80}
                  height={80}
                  priority
                  unoptimized
                  className="w-full h-full object-contain"
                />
              </div>

              {/* Diamond Divider */}
              <div className="flex items-center justify-center gap-2.5 w-28 sm:w-32 mx-auto mt-1">
                <div className="h-[1px] bg-[#d9c7b4] flex-1" />
                <span className="text-[#a48265] text-[7px]">◆</span>
                <div className="h-[1px] bg-[#d9c7b4] flex-1" />
              </div>
            </div>

            {/* 2. FORM BODY */}
            {children}
          </div>
        </div>

        {/* 3. FIXED BOTTOM ROLE SWITCHER (shrink-0, ALWAYS VISIBLE & CLICKABLE) */}
        {showRoleSwitcher && currentRole && (
          <div className="shrink-0 pt-2 pb-0.5 border-t border-zinc-100 bg-white z-20 flex items-center justify-center gap-1.5 sm:gap-2 text-xs select-none">
            <span className="text-[10px] sm:text-[11px] text-zinc-400 font-medium">Beralih Portal:</span>
            <div className="inline-flex items-center bg-zinc-100 rounded-[4px] p-0.5 border border-zinc-200">
              <Link
                href="/login"
                className={`px-2 sm:px-2.5 py-0.5 rounded-[3px] text-[10px] sm:text-[11px] font-semibold transition ${
                  currentRole === "partner"
                    ? "bg-[#24140b] text-white shadow-2xs"
                    : "text-zinc-600 hover:text-zinc-900"
                }`}
              >
                Partner
              </Link>
              <Link
                href="/login/admin"
                className={`px-2 sm:px-2.5 py-0.5 rounded-[3px] text-[10px] sm:text-[11px] font-semibold transition ${
                  currentRole === "admin"
                    ? "bg-[#24140b] text-white shadow-2xs"
                    : "text-zinc-600 hover:text-zinc-900"
                }`}
              >
                Admin
              </Link>
              <Link
                href="/login/designer"
                className={`px-2 sm:px-2.5 py-0.5 rounded-[3px] text-[10px] sm:text-[11px] font-semibold transition ${
                  currentRole === "designer"
                    ? "bg-[#24140b] text-white shadow-2xs"
                    : "text-zinc-600 hover:text-zinc-900"
                }`}
              >
                Designer
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
