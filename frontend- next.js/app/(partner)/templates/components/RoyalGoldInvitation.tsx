"use client";

import React, { useState, useEffect, useRef } from "react";

// Reusable Gold Divider Component matching Figma Gold/Divider (46:5301)
export function RoyalGoldDivider({ className = "" }: { className?: string }) {
  return (
    <div className={`relative w-[200px] h-[16px] mx-auto select-none pointer-events-none ${className}`}>
      <img
        src="/templates/royal_gold/gold-divider.svg"
        alt=""
        className="w-full h-full block"
      />
    </div>
  );
}

// Reusable Gold Deco Corner Component matching Figma Gold/Deco Corner (46:5295)
export function RoyalGoldDecoCorner({
  position,
  size = 56,
  className = "",
  style,
}: {
  position: "tl" | "tr" | "bl" | "br";
  size?: number;
  className?: string;
  style?: React.CSSProperties;
}) {
  const transformMap = {
    tl: "none",
    tr: "scaleX(-1)",
    bl: "scaleY(-1)",
    br: "scale(-1, -1)",
  };

  const src = size >= 65 ? "/templates/royal_gold/deco-corner.svg" : "/templates/royal_gold/orn-corner-sm.svg";

  return (
    <div
      className={`pointer-events-none select-none ${className}`}
      style={{
        width: size,
        height: size,
        transform: transformMap[position],
        ...style,
      }}
    >
      <img src={src} alt="" className="w-full h-full block" />
    </div>
  );
}

// Reusable Arched Photo Frame for Cover & Couple Photos
export function RoyalGoldArchPhoto({
  src,
  alt = "Foto Mempelai",
  width = 208,
  height = 278,
  className = "",
}: {
  src?: string;
  alt?: string;
  width?: number;
  height?: number;
  className?: string;
}) {
  const isCoverSize = width === 208;
  const innerW = width - 16;
  const innerH = height - 16;
  const archRadius = Math.round(innerW / 2);

  return (
    <div
      className={`relative select-none ${className}`}
      style={{ width, height }}
    >
      {isCoverSize ? (
        <>
          <img
            src="/templates/royal_gold/arch-outer.svg"
            alt=""
            className="absolute inset-0 w-full h-full block pointer-events-none z-10"
          />
          <div
            className="absolute left-[8px] top-[8px] overflow-hidden flex items-center justify-center"
            style={{
              width: innerW,
              height: innerH,
              borderTopLeftRadius: archRadius,
              borderTopRightRadius: archRadius,
            }}
          >
            {src ? (
              <img src={src} alt={alt} className="w-full h-full object-cover" />
            ) : (
              <img
                src="/templates/royal_gold/cover-photo.svg"
                alt={alt}
                className="w-full h-full object-cover block"
              />
            )}
          </div>
        </>
      ) : (
        <>
          {src ? (
            <div className="relative w-full h-full">
              <svg
                viewBox="0 0 220 290"
                className="absolute inset-0 w-full h-full pointer-events-none z-10"
                fill="none"
              >
                <path
                  d="M0.7 289.3V110C0.7 49.6353 49.6353 0.7 110 0.7C170.365 0.7 219.3 49.6353 219.3 110V289.3H0.7Z"
                  stroke="#C9A24B"
                  strokeWidth="1.4"
                />
              </svg>
              <div
                className="absolute left-[8px] top-[8px] w-[204px] h-[274px] overflow-hidden border border-black"
                style={{
                  borderTopLeftRadius: 102,
                  borderTopRightRadius: 102,
                }}
              >
                <img src={src} alt={alt} className="w-full h-full object-cover" />
              </div>
            </div>
          ) : (
            <img
              src="/templates/royal_gold/couple-photo-wrap.svg"
              alt={alt}
              className="w-full h-full block"
            />
          )}
        </>
      )}
    </div>
  );
}

// Reusable Gallery Arched Photo Card
export function RoyalGoldGalleryArch({
  src,
  tall = false,
  alt = "Galeri Royal Gold",
  className = "",
}: {
  src?: string;
  tall?: boolean;
  alt?: string;
  className?: string;
}) {
  const height = tall ? 250 : 210;
  return (
    <div
      className={`relative w-[166px] border border-[#c9a24b] rounded-t-[83px] rounded-b-[4px] overflow-hidden group transition-transform duration-500 hover:scale-[1.02] ${className}`}
      style={{ height }}
    >
      {src ? (
        <img src={src} alt={alt} className="w-full h-full object-cover" />
      ) : (
        <img
          src={tall ? "/templates/royal_gold/gallery-photo-tall.svg" : "/templates/royal_gold/gallery-photo-short.svg"}
          alt={alt}
          className="w-full h-full object-cover block"
        />
      )}
    </div>
  );
}

// Gold Metallic Text Helper
export const ROYAL_GOLD_GRADIENT_TEXT_STYLE: React.CSSProperties = {
  backgroundImage:
    "linear-gradient(153deg, rgb(166, 124, 42) 0%, rgb(244, 230, 176) 26.923%, rgb(201, 162, 75) 50%, rgb(143, 107, 34) 76.923%)",
  WebkitBackgroundClip: "text",
  WebkitTextFillColor: "transparent",
  backgroundClip: "text",
};

export const ROYAL_GOLD_BUTTON_GRADIENT_STYLE: React.CSSProperties = {
  backgroundImage:
    "linear-gradient(166deg, rgb(166, 124, 42) 0%, rgb(244, 230, 176) 26.923%, rgb(201, 162, 75) 50%, rgb(143, 107, 34) 76.923%)",
};

// Scroll Reveal Wrapper for smooth entrance animations while scrolling
function RevealOnScroll({
  children,
  delay = 0,
  className = "",
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.12 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`transition-all duration-700 ease-out ${
        visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"
      } ${className}`}
    >
      {children}
    </div>
  );
}

export interface RoyalGoldInvitationProps {
  guestName?: string;
  defaultOpened?: boolean;
}

export function RoyalGoldInvitation({
  guestName = "Bapak / Ibu / Saudara/i",
  defaultOpened = false,
}: RoyalGoldInvitationProps) {
  // Cover 1 (Start: 46:5307) -> Cover 2 (End: 46:5330) smart animate state
  const [coverSettled, setCoverSettled] = useState(false);
  // Cover open state (curtain transition to Main Page 46:5353)
  const [isOpened, setIsOpened] = useState(defaultOpened);
  const [isOpeningTransition, setIsOpeningTransition] = useState(false);

  // Audio / Music player state
  const [isPlaying, setIsPlaying] = useState(false);

  // Story interactive tabs: "Bertemu" | "Dekat" | "Melamar"
  const [storyTab, setStoryTab] = useState<"Bertemu" | "Dekat" | "Melamar">("Bertemu");

  const storyContent: Record<
    "Bertemu" | "Dekat" | "Melamar",
    { date: string; title: string; text: string }
  > = {
    Bertemu: {
      date: "OKTOBER 2023",
      title: "Pertama Bertemu",
      text: "Pertemuan sederhana di sebuah acara kerja berubah menjadi obrolan panjang yang hangat.",
    },
    Dekat: {
      date: "FEBRUARI 2025",
      title: "Semakin Dekat",
      text: "Banyak cerita, tawa, dan doa yang dibagi hingga kami yakin untuk melangkah bersama.",
    },
    Melamar: {
      date: "OKTOBER 2026",
      title: "Lamaran",
      text: "Di hadapan kedua keluarga, kami mengikat janji untuk menyatukan langkah menuju pernikahan.",
    },
  };

  // Live Countdown to 20 Maret 2027 08:00 WIB
  const [countdown, setCountdown] = useState({
    days: 151,
    hours: 20,
    minutes: 15,
    seconds: 39,
  });

  useEffect(() => {
    // Trigger Cover 1 -> Cover 2 Smart Animate shortly after mount
    const timer = setTimeout(() => {
      setCoverSettled(true);
    }, 180);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const target = new Date("2027-03-20T08:00:00+07:00").getTime();
    const interval = setInterval(() => {
      const now = Date.now();
      const diff = Math.max(0, target - now);
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const minutes = Math.floor((diff / 1000 / 60) % 60);
      const seconds = Math.floor((diff / 1000) % 60);
      setCountdown({ days, hours, minutes, seconds });
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  // RSVP interactive state
  const [rsvpName, setRsvpName] = useState("");
  const [rsvpStatus, setRsvpStatus] = useState<"hadir" | "tidak">("hadir");
  const [guestCount, setGuestCount] = useState(2);
  const [rsvpSubmitted, setRsvpSubmitted] = useState(false);

  const handleRsvpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setRsvpSubmitted(true);
    setTimeout(() => setRsvpSubmitted(false), 3500);
  };

  // Wishes (Ucapan & Doa) interactive state
  const [wishName, setWishName] = useState("");
  const [wishText, setWishText] = useState("");
  const [wishSuccess, setWishSuccess] = useState(false);
  const [wishes, setWishes] = useState([
    {
      name: "Bu Retno",
      message: "Selamat menempuh hidup baru, semoga bahagia selalu.",
    },
    {
      name: "Mas Dimas",
      message: "Barakallah untuk Nara dan pasangan, langgeng sampai tua.",
    },
  ]);

  const handleWishSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!wishName.trim() || !wishText.trim()) return;
    setWishes((prev) => [{ name: wishName.trim(), message: wishText.trim() }, ...prev]);
    setWishName("");
    setWishText("");
    setWishSuccess(true);
    setTimeout(() => setWishSuccess(false), 3000);
  };

  // Copy bank account state
  const [copiedAccount, setCopiedAccount] = useState(false);
  const handleCopyAccount = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText("1234567890");
    }
    setCopiedAccount(true);
    setTimeout(() => setCopiedAccount(false), 2500);
  };

  const handleOpenInvitation = () => {
    setIsOpeningTransition(true);
    setIsPlaying(true);
    setTimeout(() => {
      setIsOpened(true);
      setIsOpeningTransition(false);
    }, 650);
  };

  return (
    <div className="relative w-full max-w-[390px] mx-auto bg-[#0b1b3a] text-[#f6f0e1] overflow-x-hidden select-none sm:select-auto">
      {/* Keyframes for subtle shimmer and slow sunburst pulse */}
      <style jsx>{`
        @keyframes royalSunburstPulse {
          0%, 100% {
            opacity: 0.22;
            transform: scale(1);
          }
          50% {
            opacity: 0.34;
            transform: scale(1.03);
          }
        }
        @keyframes royalFloat {
          0%, 100% {
            transform: translateY(0px);
          }
          50% {
            transform: translateY(-4px);
          }
        }
        .royal-sunburst-anim {
          animation: royalSunburstPulse 6s ease-in-out infinite;
          transform-origin: 195px 222px;
        }
        .royal-float-anim {
          animation: royalFloat 4.5s ease-in-out infinite;
        }
        @media (prefers-reduced-motion: reduce) {
          .royal-sunburst-anim,
          .royal-float-anim {
            animation: none !important;
          }
        }
      `}</style>

      {/* ================================================================ */}
      {/* COVER OVERLAY: Cover 1 (46:5307) -> Cover 2 (46:5330)             */}
      {/* ================================================================ */}
      {!isOpened && (
        <section
          aria-label="Cover Undangan Royal Gold"
          className={`relative w-full h-[780px] bg-gradient-to-b from-[#152b55] to-[#06112a] overflow-hidden transition-all duration-700 ease-in-out ${
            isOpeningTransition
              ? "opacity-0 -translate-y-8 scale-[0.98] pointer-events-none"
              : "opacity-100 translate-y-0 scale-100"
          }`}
        >
          {/* Sunburst Rays (46:5331) */}
          <div className="absolute left-0 top-[70px] w-[390px] h-[352px] pointer-events-none royal-sunburst-anim">
            <img
              src="/templates/royal_gold/sunburst.svg"
              alt=""
              className="w-full h-full block"
            />
          </div>

          {/* Outer & Inner Frame Borders (fade in from 0 to 1 in Cover 2) */}
          <div
            className="absolute left-[18px] top-[18px] w-[354px] h-[744px] border border-[#c9a24b] pointer-events-none transition-opacity duration-1000 ease-out"
            style={{ opacity: coverSettled ? 1 : 0 }}
          />
          <div
            className="absolute left-[24px] top-[24px] w-[342px] h-[732px] border-[0.6px] border-[#c9a24b] pointer-events-none transition-opacity duration-1000 ease-out"
            style={{ opacity: coverSettled ? 1 : 0 }}
          />

          {/* 4 Corner Ornaments: Slide inward from 4px/316px/706px (Cover 1) to 14px/306px/696px (Cover 2) */}
          <RoyalGoldDecoCorner
            position="tl"
            size={70}
            className="absolute transition-all duration-1000 ease-out"
            style={{
              left: coverSettled ? 14 : 4,
              top: coverSettled ? 14 : 4,
            }}
          />
          <RoyalGoldDecoCorner
            position="tr"
            size={70}
            className="absolute transition-all duration-1000 ease-out"
            style={{
              left: coverSettled ? 306 : 316,
              top: coverSettled ? 14 : 4,
            }}
          />
          <RoyalGoldDecoCorner
            position="bl"
            size={70}
            className="absolute transition-all duration-1000 ease-out"
            style={{
              left: coverSettled ? 14 : 4,
              top: coverSettled ? 696 : 706,
            }}
          />
          <RoyalGoldDecoCorner
            position="br"
            size={70}
            className="absolute transition-all duration-1000 ease-out"
            style={{
              left: coverSettled ? 306 : 316,
              top: coverSettled ? 696 : 706,
            }}
          />

          {/* Top Tagline: THE WEDDING OF */}
          <p
            className="absolute left-0 w-full text-center font-normal italic text-[14px] text-[#ebd79a] tracking-[4px] transition-all duration-1000 ease-out"
            style={{
              fontFamily: "'Cormorant Garamond', serif",
              top: coverSettled ? 44 : 78,
              opacity: coverSettled ? 1 : 0,
            }}
          >
            THE WEDDING OF
          </p>

          {/* Arch Photo Frame: rises from top 110px (Cover 1) to top 76px (Cover 2) */}
          <div
            className="absolute left-[91px] transition-all duration-1000 ease-out"
            style={{
              top: coverSettled ? 76 : 110,
            }}
          >
            <RoyalGoldArchPhoto width={208} height={278} />
          </div>

          {/* Couple Names: Nara & Dimas (Pinyon Script 52px Gold Gradient) */}
          <h1
            className="absolute left-0 w-full text-center text-[52px] leading-none font-normal transition-all duration-1000 delay-100 ease-out"
            style={{
              fontFamily: "'Pinyon Script', cursive",
              top: coverSettled ? 372 : 406,
              opacity: coverSettled ? 1 : 0,
              ...ROYAL_GOLD_GRADIENT_TEXT_STYLE,
            }}
          >
            Nara &amp; Dimas
          </h1>

          {/* Gold Divider */}
          <div
            className="absolute left-[95px] w-[200px] h-[16px] transition-all duration-1000 delay-150 ease-out"
            style={{
              top: coverSettled ? 452 : 486,
              opacity: coverSettled ? 1 : 0,
            }}
          >
            <RoyalGoldDivider />
          </div>

          {/* Event Date: SABTU, 20 MARET 2027 */}
          <p
            className="absolute left-0 w-full text-center font-semibold text-[13px] text-[#ebd79a] tracking-[3px] transition-all duration-1000 delay-200 ease-out"
            style={{
              fontFamily: "'Cormorant Garamond', serif",
              top: coverSettled ? 476 : 510,
              opacity: coverSettled ? 1 : 0,
            }}
          >
            SABTU, 20 MARET 2027
          </p>

          {/* Venue: Grand Ballroom, Jakarta */}
          <p
            className="absolute left-0 w-full text-center italic font-normal text-[14px] text-[#ede3cc] transition-all duration-1000 delay-200 ease-out"
            style={{
              fontFamily: "'Cormorant Garamond', serif",
              top: coverSettled ? 502 : 536,
              opacity: coverSettled ? 1 : 0,
            }}
          >
            Grand Ballroom, Jakarta
          </p>

          {/* Guest Card (46:5345) */}
          <div
            className="absolute left-[65px] w-[260px] h-[64px] bg-[#0b1b3a]/70 border border-[#c9a24b] rounded-[4px] flex flex-col items-center justify-center transition-all duration-1000 delay-300 ease-out"
            style={{
              top: coverSettled ? 546 : 580,
              opacity: coverSettled ? 1 : 0,
            }}
          >
            <p
              className="text-[12px] italic text-[#ebd79a] leading-tight"
              style={{ fontFamily: "'Cormorant Garamond', serif" }}
            >
              Kepada Yth.
            </p>
            <p
              className="text-[14px] font-semibold text-[#f6f0e1] mt-1 leading-tight"
              style={{ fontFamily: "'Playfair Display', serif" }}
            >
              {guestName}
            </p>
          </div>

          {/* BUKA UNDANGAN Button (46:5348) */}
          <button
            type="button"
            onClick={handleOpenInvitation}
            className="absolute left-[95px] w-[200px] h-[42px] rounded-[4px] flex items-center justify-center text-[11px] font-semibold text-[#06112a] tracking-[2px] cursor-pointer shadow-lg hover:brightness-110 active:scale-[0.98] transition-all duration-1000 delay-300 ease-out"
            style={{
              fontFamily: "'Inter', sans-serif",
              top: coverSettled ? 628 : 662,
              opacity: coverSettled ? 1 : 0,
              ...ROYAL_GOLD_BUTTON_GRADIENT_STYLE,
            }}
          >
            BUKA UNDANGAN
          </button>
        </section>
      )}

      {/* ================================================================ */}
      {/* FLOATING AUDIO TOGGLE BUTTON (Visible when Main Page is opened)  */}
      {/* ================================================================ */}
      {isOpened && (
        <button
          type="button"
          onClick={() => setIsPlaying((p) => !p)}
          title={isPlaying ? "Matikan Musik" : "Putar Musik"}
          className="fixed bottom-5 right-5 z-50 w-10 h-10 rounded-full bg-[#06112a]/90 border border-[#c9a24b] text-[#ebd79a] shadow-lg flex items-center justify-center cursor-pointer hover:scale-105 transition-transform"
        >
          {isPlaying ? (
            <span className="text-xs font-bold animate-pulse">♫</span>
          ) : (
            <span className="text-xs opacity-60">♪</span>
          )}
        </button>
      )}

      {/* ================================================================ */}
      {/* MAIN PAGE (46:5353): All 10 Sections                              */}
      {/* ================================================================ */}
      <div className="w-full flex flex-col">
        {/* -------------------------------------------------------------- */}
        {/* 1. PEMBUKA (46:5354) - 390 x 360px                             */}
        {/* -------------------------------------------------------------- */}
        <section
          id="section-opening"
          className="relative w-full min-h-[360px] bg-[#0b1b3a] px-6 pt-12 pb-10 flex flex-col items-center text-center overflow-hidden"
        >
          <RoyalGoldDecoCorner position="tl" size={56} className="absolute left-[16px] top-[16px]" />
          <RoyalGoldDecoCorner position="tr" size={56} className="absolute right-[16px] top-[16px]" />

          <RevealOnScroll className="flex flex-col items-center">
            <p
              className="text-[12px] italic text-[#ebd79a] tracking-[3px]"
              style={{ fontFamily: "'Cormorant Garamond', serif" }}
            >
              DENGAN HORMAT
            </p>

            <h2
              className="text-[54px] leading-[1.15] font-normal mt-1"
              style={{
                fontFamily: "'Pinyon Script', cursive",
                ...ROYAL_GOLD_GRADIENT_TEXT_STYLE,
              }}
            >
              Kami Mengundang
            </h2>

            <RoyalGoldDivider className="my-4" />

            <p
              className="text-[15px] text-[#ede3cc] leading-[23px] max-w-[310px] mx-auto font-normal"
              style={{ fontFamily: "'Cormorant Garamond', serif" }}
            >
              Dengan memohon rahmat dan ridho Tuhan Yang Maha Esa, kami bermaksud mengundang Bapak/Ibu/Saudara/i untuk menghadiri acara pernikahan kami.
            </p>
          </RevealOnScroll>
        </section>

        {/* -------------------------------------------------------------- */}
        {/* 2. MEMPELAI (46:5361) - 390 x 980px                            */}
        {/* -------------------------------------------------------------- */}
        <section
          id="section-bride-groom"
          className="relative w-full min-h-[980px] bg-[#f6f0e1] text-[#0b1b3a] px-6 py-12 flex flex-col items-center text-center"
        >
          <RevealOnScroll className="flex flex-col items-center w-full">
            <h2
              className="text-[18px] font-bold text-[#0b1b3a] tracking-[3px] uppercase"
              style={{ fontFamily: "'Playfair Display', serif" }}
            >
              MEMPELAI
            </h2>

            <RoyalGoldDivider className="mt-3 mb-7" />

            {/* Bride Photo Arch */}
            <RoyalGoldArchPhoto width={220} height={290} className="royal-float-anim" />

            {/* Bride Script Name */}
            <h3
              className="text-[44px] text-[#c9a24b] leading-none mt-4 font-normal"
              style={{ fontFamily: "'Pinyon Script', cursive" }}
            >
              Nara
            </h3>

            {/* Bride Full Name */}
            <p
              className="text-[14px] font-bold text-[#0b1b3a] tracking-[2px] uppercase mt-2"
              style={{ fontFamily: "'Playfair Display', serif" }}
            >
              NARA AYU PRAMESTI
            </p>

            {/* Bride Parents */}
            <p
              className="text-[13px] italic text-[#152b55] mt-1"
              style={{ fontFamily: "'Cormorant Garamond', serif" }}
            >
              Putri kedua Bapak Hartono &amp; Ibu Wulandari
            </p>

            {/* Ampersand */}
            <div
              className="text-[44px] text-[#c9a24b] leading-none my-4 font-normal"
              style={{ fontFamily: "'Pinyon Script', cursive" }}
            >
              &amp;
            </div>

            {/* Groom Photo Arch */}
            <RoyalGoldArchPhoto width={220} height={290} className="royal-float-anim" />

            {/* Groom Script Name */}
            <h3
              className="text-[44px] text-[#c9a24b] leading-none mt-4 font-normal"
              style={{ fontFamily: "'Pinyon Script', cursive" }}
            >
              Dimas
            </h3>

            {/* Groom Full Name */}
            <p
              className="text-[14px] font-bold text-[#0b1b3a] tracking-[2px] uppercase mt-2"
              style={{ fontFamily: "'Playfair Display', serif" }}
            >
              DIMAS ADI PRATAMA
            </p>

            {/* Groom Parents */}
            <p
              className="text-[13px] italic text-[#152b55] mt-1"
              style={{ fontFamily: "'Cormorant Garamond', serif" }}
            >
              Putra pertama Bapak Slamet Widodo &amp; Ibu Sri Rahayu
            </p>
          </RevealOnScroll>
        </section>

        {/* -------------------------------------------------------------- */}
        {/* 3. RANGKAIAN ACARA (46:5379) - 390 x 720px                      */}
        {/* -------------------------------------------------------------- */}
        <section
          id="section-event-details"
          className="relative w-full min-h-[720px] bg-[#0b1b3a] px-6 py-12 flex flex-col items-center text-center"
        >
          <RevealOnScroll className="flex flex-col items-center w-full">
            <h2
              className="text-[18px] font-bold text-[#ebd79a] tracking-[3px] uppercase"
              style={{ fontFamily: "'Playfair Display', serif" }}
            >
              RANGKAIAN ACARA
            </h2>

            <RoyalGoldDivider className="mt-3 mb-7" />

            {/* Card 1: Akad Nikah (46:5382) */}
            <div className="relative w-[342px] max-w-full min-h-[260px] bg-[#152b55] border border-[#c9a24b] rounded-[4px] p-6 flex flex-col items-center text-center mb-6">
              <div className="absolute inset-[5px] border-[0.6px] border-[#c9a24b] rounded-[2px] pointer-events-none" />

              <h3
                className="text-[36px] leading-tight font-normal"
                style={{
                  fontFamily: "'Pinyon Script', cursive",
                  ...ROYAL_GOLD_GRADIENT_TEXT_STYLE,
                }}
              >
                Akad Nikah
              </h3>

              <p
                className="text-[12px] font-bold text-[#f6f0e1] tracking-[2px] uppercase mt-2"
                style={{ fontFamily: "'Playfair Display', serif" }}
              >
                SABTU, 20 MARET 2027
              </p>

              <p
                className="text-[14px] italic text-[#ebd79a] mt-1"
                style={{ fontFamily: "'Cormorant Garamond', serif" }}
              >
                08.00 – 10.00 WIB
              </p>

              <p
                className="text-[13px] text-[#ede3cc] leading-[18px] max-w-[260px] mt-2"
                style={{ fontFamily: "'Cormorant Garamond', serif" }}
              >
                Grand Ballroom
                <br />
                Jl. Jenderal Sudirman No. 1, Jakarta
              </p>

              <div className="flex items-center justify-center gap-3 mt-5 z-10">
                <a
                  href="https://maps.google.com/?q=Jl.+Jenderal+Sudirman+No.+1,+Jakarta"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-[138px] h-[34px] rounded-[4px] flex items-center justify-center text-[10px] font-semibold text-[#06112a] tracking-[1.5px] uppercase hover:brightness-110 transition-all"
                  style={{
                    fontFamily: "'Inter', sans-serif",
                    ...ROYAL_GOLD_BUTTON_GRADIENT_STYLE,
                  }}
                >
                  BUKA PETA
                </a>
                <a
                  href="https://calendar.google.com/calendar/render?action=TEMPLATE&text=Pernikahan+Nara+%26+Dimas"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-[138px] h-[34px] rounded-[4px] border border-[#c9a24b] flex items-center justify-center text-[10px] font-semibold text-[#ebd79a] tracking-[1.5px] uppercase hover:bg-[#c9a24b]/15 transition-all"
                  style={{ fontFamily: "'Inter', sans-serif" }}
                >
                  SIMPAN KALENDER
                </a>
              </div>
            </div>

            {/* Card 2: Resepsi (46:5394) */}
            <div className="relative w-[342px] max-w-full min-h-[260px] bg-[#152b55] border border-[#c9a24b] rounded-[4px] p-6 flex flex-col items-center text-center">
              <div className="absolute inset-[5px] border-[0.6px] border-[#c9a24b] rounded-[2px] pointer-events-none" />

              <h3
                className="text-[36px] leading-tight font-normal"
                style={{
                  fontFamily: "'Pinyon Script', cursive",
                  ...ROYAL_GOLD_GRADIENT_TEXT_STYLE,
                }}
              >
                Resepsi
              </h3>

              <p
                className="text-[12px] font-bold text-[#f6f0e1] tracking-[2px] uppercase mt-2"
                style={{ fontFamily: "'Playfair Display', serif" }}
              >
                SABTU, 20 MARET 2027
              </p>

              <p
                className="text-[14px] italic text-[#ebd79a] mt-1"
                style={{ fontFamily: "'Cormorant Garamond', serif" }}
              >
                11.00 – 14.00 WIB
              </p>

              <p
                className="text-[13px] text-[#ede3cc] leading-[18px] max-w-[260px] mt-2"
                style={{ fontFamily: "'Cormorant Garamond', serif" }}
              >
                Grand Ballroom
                <br />
                Jl. Jenderal Sudirman No. 1, Jakarta
              </p>

              <div className="flex items-center justify-center gap-3 mt-5 z-10">
                <a
                  href="https://maps.google.com/?q=Jl.+Jenderal+Sudirman+No.+1,+Jakarta"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-[138px] h-[34px] rounded-[4px] flex items-center justify-center text-[10px] font-semibold text-[#06112a] tracking-[1.5px] uppercase hover:brightness-110 transition-all"
                  style={{
                    fontFamily: "'Inter', sans-serif",
                    ...ROYAL_GOLD_BUTTON_GRADIENT_STYLE,
                  }}
                >
                  BUKA PETA
                </a>
                <a
                  href="https://calendar.google.com/calendar/render?action=TEMPLATE&text=Resepsi+Nara+%26+Dimas"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-[138px] h-[34px] rounded-[4px] border border-[#c9a24b] flex items-center justify-center text-[10px] font-semibold text-[#ebd79a] tracking-[1.5px] uppercase hover:bg-[#c9a24b]/15 transition-all"
                  style={{ fontFamily: "'Inter', sans-serif" }}
                >
                  SIMPAN KALENDER
                </a>
              </div>
            </div>
          </RevealOnScroll>
        </section>

        {/* -------------------------------------------------------------- */}
        {/* 4. COUNTDOWN (46:5406) - 390 x 240px                           */}
        {/* -------------------------------------------------------------- */}
        <section
          id="section-countdown"
          className="relative w-full min-h-[240px] bg-[#06112a] px-6 py-10 flex flex-col items-center justify-center text-center"
        >
          <RevealOnScroll className="flex flex-col items-center w-full">
            <h2
              className="text-[14px] font-bold text-[#ebd79a] tracking-[3px] uppercase mb-6"
              style={{ fontFamily: "'Playfair Display', serif" }}
            >
              MENUJU HARI BAHAGIA
            </h2>

            <div className="flex items-center justify-center gap-[12px]">
              {[
                { value: countdown.days, label: "Hari" },
                { value: countdown.hours, label: "Jam" },
                { value: countdown.minutes, label: "Menit" },
                { value: countdown.seconds, label: "Detik" },
              ].map((item) => (
                <div
                  key={item.label}
                  className="w-[74px] h-[92px] bg-[#152b55] border border-[#c9a24b] rounded-t-[37px] rounded-b-[6px] flex flex-col items-center justify-center pt-2"
                >
                  <span
                    className="text-[24px] font-bold leading-none"
                    style={{
                      fontFamily: "'Playfair Display', serif",
                      ...ROYAL_GOLD_GRADIENT_TEXT_STYLE,
                    }}
                  >
                    {item.value}
                  </span>
                  <span
                    className="text-[11px] italic text-[#ede3cc] mt-1.5"
                    style={{ fontFamily: "'Cormorant Garamond', serif" }}
                  >
                    {item.label}
                  </span>
                </div>
              ))}
            </div>
          </RevealOnScroll>
        </section>

        {/* -------------------------------------------------------------- */}
        {/* 5. KISAH KAMI (46:5421) - 390 x 380px                          */}
        {/* -------------------------------------------------------------- */}
        <section
          id="section-story"
          className="relative w-full min-h-[380px] bg-[#f6f0e1] text-[#0b1b3a] px-6 py-12 flex flex-col items-center text-center"
        >
          <RevealOnScroll className="flex flex-col items-center w-full">
            <h2
              className="text-[18px] font-bold text-[#0b1b3a] tracking-[3px] uppercase"
              style={{ fontFamily: "'Playfair Display', serif" }}
            >
              KISAH KAMI
            </h2>

            <RoyalGoldDivider className="mt-3 mb-5" />

            {/* Interactive Story Tabs: Bertemu | Dekat | Melamar */}
            <div className="flex items-center justify-center w-[342px] max-w-full mb-5">
              {(["Bertemu", "Dekat", "Melamar"] as const).map((tab) => {
                const active = storyTab === tab;
                return (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setStoryTab(tab)}
                    className={`flex-1 h-[36px] flex items-center justify-center text-[12px] tracking-[1px] cursor-pointer transition-colors border-b-2 ${
                      active
                        ? "border-[#c9a24b] font-bold text-[#0b1b3a]"
                        : "border-[#ede3cc] font-normal text-[#152b55]"
                    }`}
                    style={{ fontFamily: "'Playfair Display', serif" }}
                  >
                    {tab}
                  </button>
                );
              })}
            </div>

            {/* Story Content Card (46:5429) */}
            <div className="relative w-[342px] max-w-full min-h-[168px] bg-white border border-[#c9a24b] rounded-[4px] p-6 text-left flex flex-col justify-center">
              <div className="absolute inset-[5px] border-[0.6px] border-[#c9a24b] rounded-[2px] pointer-events-none" />
              <p
                className="text-[11px] font-semibold text-[#c9a24b] tracking-[2px] uppercase"
                style={{ fontFamily: "'Cormorant Garamond', serif" }}
              >
                {storyContent[storyTab].date}
              </p>
              <h3
                className="text-[16px] font-bold text-[#0b1b3a] mt-1"
                style={{ fontFamily: "'Playfair Display', serif" }}
              >
                {storyContent[storyTab].title}
              </h3>
              <p
                className="text-[13px] text-[#152b55] leading-[19px] mt-2"
                style={{ fontFamily: "'Cormorant Garamond', serif" }}
              >
                {storyContent[storyTab].text}
              </p>
            </div>
          </RevealOnScroll>
        </section>

        {/* -------------------------------------------------------------- */}
        {/* 6. GALERI (46:5434) - 390 x 820px                              */}
        {/* -------------------------------------------------------------- */}
        <section
          id="section-gallery"
          className="relative w-full min-h-[820px] bg-[#0b1b3a] px-6 py-12 flex flex-col items-center text-center"
        >
          <RevealOnScroll className="flex flex-col items-center w-full">
            <h2
              className="text-[18px] font-bold text-[#ebd79a] tracking-[3px] uppercase"
              style={{ fontFamily: "'Playfair Display', serif" }}
            >
              GALERI
            </h2>

            <RoyalGoldDivider className="mt-3 mb-7" />

            {/* Staggered 2-Column Masonry Grid matching Figma coordinates */}
            <div className="grid grid-cols-2 gap-[10px] w-[342px] max-w-full mx-auto items-start">
              {/* Left Column: 210px, 250px, 210px */}
              <div className="flex flex-col gap-[10px]">
                <RoyalGoldGalleryArch tall={false} alt="Galeri 1" />
                <RoyalGoldGalleryArch tall={true} alt="Galeri 3" />
                <RoyalGoldGalleryArch tall={false} alt="Galeri 5" />
              </div>
              {/* Right Column: 250px, 210px, 250px */}
              <div className="flex flex-col gap-[10px]">
                <RoyalGoldGalleryArch tall={true} alt="Galeri 2" />
                <RoyalGoldGalleryArch tall={false} alt="Galeri 4" />
                <RoyalGoldGalleryArch tall={true} alt="Galeri 6" />
              </div>
            </div>
          </RevealOnScroll>
        </section>

        {/* -------------------------------------------------------------- */}
        {/* 7. KONFIRMASI KEHADIRAN / RSVP (46:5444) - 390 x 520px          */}
        {/* -------------------------------------------------------------- */}
        <section
          id="section-rsvp"
          className="relative w-full min-h-[520px] bg-[#f6f0e1] text-[#0b1b3a] px-6 py-12 flex flex-col items-center text-center"
        >
          <RevealOnScroll className="flex flex-col items-center w-full">
            <h2
              className="text-[16px] font-bold text-[#0b1b3a] tracking-[3px] uppercase"
              style={{ fontFamily: "'Playfair Display', serif" }}
            >
              KONFIRMASI KEHADIRAN
            </h2>

            <p
              className="text-[13px] italic text-[#152b55] mt-2 mb-5"
              style={{ fontFamily: "'Cormorant Garamond', serif" }}
            >
              Mohon konfirmasi sebelum 10 Maret 2027
            </p>

            {/* Double-bordered White RSVP Card */}
            <form
              onSubmit={handleRsvpSubmit}
              className="relative w-[342px] max-w-full bg-white border border-[#c9a24b] rounded-[4px] p-5 text-left space-y-4"
            >
              <div className="absolute inset-[5px] border-[0.6px] border-[#c9a24b] rounded-[2px] pointer-events-none" />

              <div>
                <label
                  className="block text-[10px] font-semibold text-[#152b55] tracking-[1.5px] uppercase mb-1.5"
                  style={{ fontFamily: "'Inter', sans-serif" }}
                >
                  NAMA
                </label>
                <input
                  type="text"
                  required
                  value={rsvpName}
                  onChange={(e) => setRsvpName(e.target.value)}
                  placeholder="Nama lengkap"
                  className="w-full h-[38px] bg-[#f6f0e1] border border-[#c9a24b] rounded-[4px] px-3 text-[13px] italic text-[#152b55] placeholder:text-[#152b55]/70 focus:outline-none"
                  style={{ fontFamily: "'Cormorant Garamond', serif" }}
                />
              </div>

              {/* Attendance Toggle: HADIR / TIDAK HADIR */}
              <div className="flex items-center gap-[10px]">
                <button
                  type="button"
                  onClick={() => setRsvpStatus("hadir")}
                  className={`flex-1 h-[38px] rounded-[4px] text-[11px] font-semibold tracking-[1.5px] uppercase cursor-pointer transition-all ${
                    rsvpStatus === "hadir"
                      ? "bg-[#0b1b3a] text-[#ebd79a] border border-[#c9a24b]"
                      : "bg-[#f6f0e1] text-[#0b1b3a] border border-[#c9a24b]"
                  }`}
                  style={{ fontFamily: "'Inter', sans-serif" }}
                >
                  HADIR
                </button>
                <button
                  type="button"
                  onClick={() => setRsvpStatus("tidak")}
                  className={`flex-1 h-[38px] rounded-[4px] text-[11px] font-semibold tracking-[1.5px] uppercase cursor-pointer transition-all ${
                    rsvpStatus === "tidak"
                      ? "bg-[#0b1b3a] text-[#ebd79a] border border-[#c9a24b]"
                      : "bg-[#f6f0e1] text-[#0b1b3a] border border-[#c9a24b]"
                  }`}
                  style={{ fontFamily: "'Inter', sans-serif" }}
                >
                  TIDAK HADIR
                </button>
              </div>

              {/* Guest Count Stepper */}
              <div>
                <label
                  className="block text-[10px] font-semibold text-[#152b55] tracking-[1.5px] uppercase mb-1.5"
                  style={{ fontFamily: "'Inter', sans-serif" }}
                >
                  JUMLAH TAMU
                </label>
                <div className="flex items-center justify-center gap-4">
                  <button
                    type="button"
                    onClick={() => setGuestCount((c) => Math.max(1, c - 1))}
                    className="w-[36px] h-[36px] bg-[#f6f0e1] border border-[#c9a24b] rounded-[4px] font-bold text-[16px] text-[#0b1b3a] flex items-center justify-center cursor-pointer hover:bg-[#ede3cc]"
                  >
                    -
                  </button>
                  <span
                    className="text-[18px] font-bold text-[#0b1b3a] min-w-[28px] text-center"
                    style={{ fontFamily: "'Playfair Display', serif" }}
                  >
                    {guestCount}
                  </span>
                  <button
                    type="button"
                    onClick={() => setGuestCount((c) => Math.min(10, c + 1))}
                    className="w-[36px] h-[36px] bg-[#f6f0e1] border border-[#c9a24b] rounded-[4px] font-bold text-[16px] text-[#0b1b3a] flex items-center justify-center cursor-pointer hover:bg-[#ede3cc]"
                  >
                    +
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="w-full h-[42px] rounded-[4px] text-[11px] font-semibold text-[#06112a] tracking-[2px] uppercase cursor-pointer hover:brightness-110 transition-all"
                style={{
                  fontFamily: "'Inter', sans-serif",
                  ...ROYAL_GOLD_BUTTON_GRADIENT_STYLE,
                }}
              >
                {rsvpSubmitted ? "✓ KONFIRMASI TERKIRIM" : "KIRIM KONFIRMASI"}
              </button>
            </form>
          </RevealOnScroll>
        </section>

        {/* -------------------------------------------------------------- */}
        {/* 8. UCAPAN & DOA (46:5466) - 390 x 600px                         */}
        {/* -------------------------------------------------------------- */}
        <section
          id="section-wishes"
          className="relative w-full min-h-[600px] bg-[#0b1b3a] px-6 py-12 flex flex-col items-center text-center"
        >
          <RevealOnScroll className="flex flex-col items-center w-full">
            <h2
              className="text-[18px] font-bold text-[#ebd79a] tracking-[3px] uppercase"
              style={{ fontFamily: "'Playfair Display', serif" }}
            >
              UCAPAN &amp; DOA
            </h2>

            <RoyalGoldDivider className="mt-3 mb-6" />

            {/* Form Card (46:5469) */}
            <form
              onSubmit={handleWishSubmit}
              className="relative w-[342px] max-w-full bg-[#152b55] border border-[#c9a24b] rounded-[4px] p-5 text-left space-y-4"
            >
              <div className="absolute inset-[5px] border-[0.6px] border-[#c9a24b] rounded-[2px] pointer-events-none" />

              <div>
                <label
                  className="block text-[10px] font-semibold text-[#ebd79a] tracking-[1.5px] uppercase mb-1.5"
                  style={{ fontFamily: "'Inter', sans-serif" }}
                >
                  NAMA
                </label>
                <input
                  type="text"
                  required
                  value={wishName}
                  onChange={(e) => setWishName(e.target.value)}
                  placeholder="Nama"
                  className="w-full h-[38px] bg-[#0b1b3a] border border-[#c9a24b] rounded-[4px] px-3 text-[13px] italic text-[#ede3cc] placeholder:text-[#ede3cc]/60 focus:outline-none"
                  style={{ fontFamily: "'Cormorant Garamond', serif" }}
                />
              </div>

              <div>
                <label
                  className="block text-[10px] font-semibold text-[#ebd79a] tracking-[1.5px] uppercase mb-1.5"
                  style={{ fontFamily: "'Inter', sans-serif" }}
                >
                  UCAPAN
                </label>
                <textarea
                  rows={3}
                  required
                  value={wishText}
                  onChange={(e) => setWishText(e.target.value)}
                  placeholder="Tulis ucapan dan doa..."
                  className="w-full bg-[#0b1b3a] border border-[#c9a24b] rounded-[4px] p-3 text-[13px] italic text-[#ede3cc] placeholder:text-[#ede3cc]/60 focus:outline-none resize-none"
                  style={{ fontFamily: "'Cormorant Garamond', serif" }}
                />
              </div>

              <button
                type="submit"
                className="w-full h-[40px] rounded-[4px] text-[11px] font-semibold text-[#06112a] tracking-[2px] uppercase cursor-pointer hover:brightness-110 transition-all"
                style={{
                  fontFamily: "'Inter', sans-serif",
                  ...ROYAL_GOLD_BUTTON_GRADIENT_STYLE,
                }}
              >
                {wishSuccess ? "✓ UCAPAN TERKIRIM" : "KIRIM UCAPAN"}
              </button>
            </form>

            {/* Wishes List (46:5478 & 46:5481) */}
            <div className="w-[342px] max-w-full mt-6 space-y-4 text-left">
              {wishes.map((w, idx) => (
                <div
                  key={idx}
                  className="border-l-2 border-[#c9a24b] pl-3.5 py-0.5"
                >
                  <h4
                    className="text-[13px] font-bold text-[#ebd79a]"
                    style={{ fontFamily: "'Playfair Display', serif" }}
                  >
                    {w.name}
                  </h4>
                  <p
                    className="text-[13px] text-[#f6f0e1] mt-0.5 leading-snug"
                    style={{ fontFamily: "'Cormorant Garamond', serif" }}
                  >
                    {w.message}
                  </p>
                </div>
              ))}
            </div>
          </RevealOnScroll>
        </section>

        {/* -------------------------------------------------------------- */}
        {/* 9. KIRIM HADIAH (46:5485) - 390 x 400px                         */}
        {/* -------------------------------------------------------------- */}
        <section
          id="section-digital-gift"
          className="relative w-full min-h-[400px] bg-[#f6f0e1] text-[#0b1b3a] px-6 py-12 flex flex-col items-center text-center"
        >
          <RevealOnScroll className="flex flex-col items-center w-full">
            <h2
              className="text-[18px] font-bold text-[#0b1b3a] tracking-[3px] uppercase"
              style={{ fontFamily: "'Playfair Display', serif" }}
            >
              KIRIM HADIAH
            </h2>

            <RoyalGoldDivider className="mt-3 mb-3" />

            <p
              className="text-[13px] italic text-[#152b55] leading-[18px] max-w-[300px] mb-6"
              style={{ fontFamily: "'Cormorant Garamond', serif" }}
            >
              Doa restu Anda adalah hadiah terindah. Namun bila ingin mengirimkan tanda kasih:
            </p>

            {/* Navy Double-Bordered Bank Card (46:5489) */}
            <div className="relative w-[342px] max-w-full min-h-[190px] bg-[#0b1b3a] border border-[#c9a24b] rounded-[4px] p-6 flex flex-col items-center justify-center text-center">
              <div className="absolute inset-[5px] border-[0.6px] border-[#c9a24b] rounded-[2px] pointer-events-none" />

              <p
                className="text-[13px] italic text-[#ebd79a]"
                style={{ fontFamily: "'Cormorant Garamond', serif" }}
              >
                BCA a.n Dimas Adi Pratama
              </p>

              <p
                className="text-[32px] font-bold tracking-[3px] my-3 select-all"
                style={{
                  fontFamily: "'Playfair Display', serif",
                  ...ROYAL_GOLD_GRADIENT_TEXT_STYLE,
                }}
              >
                1234 5678 90
              </p>

              <button
                type="button"
                onClick={handleCopyAccount}
                className="w-[240px] h-[36px] rounded-[4px] text-[10px] font-semibold text-[#06112a] tracking-[1.5px] uppercase cursor-pointer hover:brightness-110 transition-all z-10"
                style={{
                  fontFamily: "'Inter', sans-serif",
                  ...ROYAL_GOLD_BUTTON_GRADIENT_STYLE,
                }}
              >
                {copiedAccount ? "✓ NOMOR REKENING TERSALIN" : "SALIN NOMOR REKENING"}
              </button>
            </div>
          </RevealOnScroll>
        </section>

        {/* -------------------------------------------------------------- */}
        {/* 10. PENUTUP (46:5495) - 390 x 440px                            */}
        {/* -------------------------------------------------------------- */}
        <section
          id="section-closing"
          className="relative w-full min-h-[440px] bg-[#06112a] px-6 py-12 flex flex-col items-center justify-center text-center overflow-hidden"
        >
          <RevealOnScroll className="flex flex-col items-center w-full z-10">
            {/* Monogram Crest (110x110px) */}
            <div className="relative w-[110px] h-[110px] flex items-center justify-center mb-4">
              <img
                src="/templates/royal_gold/crest-outer.svg"
                alt=""
                className="absolute inset-0 w-full h-full block pointer-events-none"
              />
              <img
                src="/templates/royal_gold/crest-inner.svg"
                alt=""
                className="absolute left-[6px] top-[6px] w-[98px] h-[98px] block pointer-events-none"
              />
              <span
                className="text-[30px] leading-none font-normal"
                style={{
                  fontFamily: "'Pinyon Script', cursive",
                  ...ROYAL_GOLD_GRADIENT_TEXT_STYLE,
                }}
              >
                N &amp; D
              </span>
            </div>

            {/* Terima Kasih */}
            <h2
              className="text-[56px] leading-tight font-normal"
              style={{
                fontFamily: "'Pinyon Script', cursive",
                ...ROYAL_GOLD_GRADIENT_TEXT_STYLE,
              }}
            >
              Terima Kasih
            </h2>

            <RoyalGoldDivider className="my-3" />

            <p
              className="text-[14px] text-[#ede3cc] leading-[20px] max-w-[290px]"
              style={{ fontFamily: "'Cormorant Garamond', serif" }}
            >
              Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu.
            </p>

            <p
              className="text-[36px] text-[#ebd79a] leading-tight mt-4 font-normal"
              style={{ fontFamily: "'Pinyon Script', cursive" }}
            >
              Nara &amp; Dimas
            </p>
          </RevealOnScroll>

          {/* Bottom Deco Corners */}
          <RoyalGoldDecoCorner position="bl" size={56} className="absolute left-[16px] bottom-[16px]" />
          <RoyalGoldDecoCorner position="br" size={56} className="absolute right-[16px] bottom-[16px]" />
        </section>
      </div>
    </div>
  );
}
