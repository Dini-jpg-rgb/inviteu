"use client";

import React, { useState, useEffect, useRef } from "react";

// Shared CSS Keyframes for gentle wind-blown peony flowers & foliage in Rustic Garden
export function RusticGardenMotionStyles() {
  return (
    <style jsx global>{`
      @keyframes rgWindPeonyTop {
        0%, 100% {
          transform: rotate(-90deg) scale(1);
        }
        35% {
          transform: rotate(-88.2deg) scale(1.015);
        }
        70% {
          transform: rotate(-91.4deg) scale(0.995);
        }
      }

      @keyframes rgWindPeonyLeft {
        0%, 100% {
          transform: scaleY(-1) rotate(0deg) translateX(0px);
        }
        35% {
          transform: scaleY(-1) rotate(2.2deg) translateX(2px);
        }
        70% {
          transform: scaleY(-1) rotate(-1.5deg) translateX(-1px);
        }
      }

      @keyframes rgWindPeonyRight {
        0%, 100% {
          transform: rotate(180deg) translateX(0px);
        }
        35% {
          transform: rotate(177.8deg) translateX(-2px);
        }
        70% {
          transform: rotate(181.5deg) translateX(1px);
        }
      }

      @keyframes rgWindCoupleBranch {
        0%, 100% {
          transform: rotate(160deg) scale(1);
        }
        40% {
          transform: rotate(162.5deg) scale(1.015);
        }
        75% {
          transform: rotate(158.5deg) scale(0.995);
        }
      }

      @keyframes rgWindLeafShadow {
        0%, 100% {
          transform: translate(0px, 0px) rotate(0deg) scale(1);
        }
        50% {
          transform: translate(3px, 2px) rotate(0.9deg) scale(1.01);
        }
      }

      .rg-peony-top {
        transform-origin: center center;
        animation: rgWindPeonyTop 5.8s ease-in-out infinite;
        will-change: transform;
      }

      .rg-peony-left {
        transform-origin: bottom left;
        animation: rgWindPeonyLeft 5.4s ease-in-out infinite;
        will-change: transform;
      }

      .rg-peony-right {
        transform-origin: center center;
        animation: rgWindPeonyRight 6.1s ease-in-out infinite;
        will-change: transform;
      }

      .rg-couple-branch {
        transform-origin: center center;
        animation: rgWindCoupleBranch 5.6s ease-in-out infinite;
        will-change: transform;
      }

      .rg-leaf-shadow {
        transform-origin: top left;
        animation: rgWindLeafShadow 7s ease-in-out infinite;
        will-change: transform;
      }

      @media (prefers-reduced-motion: reduce) {
        .rg-peony-top,
        .rg-peony-left,
        .rg-peony-right,
        .rg-couple-branch,
        .rg-leaf-shadow {
          animation: none !important;
        }
      }
    `}</style>
  );
}

// Smooth Scroll-Reveal Wrapper
function RusticGardenReveal({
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
      { threshold: 0.1 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`transition-all duration-700 ease-out ${
        visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-5"
      } ${className}`}
    >
      {children}
    </div>
  );
}

export const RUSTIC_GARDEN_VIGNETTE_STYLE: React.CSSProperties = {
  backgroundImage:
    "url(\"data:image/svg+xml;utf8,<svg viewBox='0 0 390 780' xmlns='http://www.w3.org/2000/svg' preserveAspectRatio='none'><rect x='0' y='0' height='100%' width='100%' fill='url(%23grad)' opacity='1'/><defs><radialGradient id='grad' gradientUnits='userSpaceOnUse' cx='0' cy='0' r='10' gradientTransform='matrix(19.5 0 0 39 195 390)'><stop stop-color='rgba(237,227,211,0.55)' offset='0'/><stop stop-color='rgba(205,189,166,0.55)' offset='1'/></radialGradient></defs></svg>\")",
};

export const RUSTIC_GARDEN_WAVE_BARS = [
  { left: 23, top: 61, height: 8, active: true },
  { left: 31.7, top: 45.87, height: 38.26, active: true },
  { left: 40.4, top: 39.01, height: 51.984, active: true },
  { left: 49.1, top: 43.67, height: 42.668, active: true },
  { left: 57.8, top: 59.89, height: 10.218, active: true },
  { left: 66.5, top: 45.12, height: 39.758, active: true },
  { left: 75.2, top: 39.07, height: 51.854, active: true },
  { left: 83.9, top: 44.51, height: 40.988, active: true },
  { left: 92.6, top: 58.79, height: 12.429, active: true },
  { left: 101.3, top: 44.42, height: 41.159, active: true },
  { left: 110, top: 39.2, height: 51.596, active: true },
  { left: 118.7, top: 45.39, height: 39.227, active: true },
  { left: 127.4, top: 57.69, height: 14.624, active: true },
  { left: 136.1, top: 43.77, height: 42.457, active: true },
  { left: 144.8, top: 39.4, height: 51.209, active: true },
  { left: 153.5, top: 46.31, height: 37.39, active: true },
  { left: 162.2, top: 56.6, height: 16.797, active: true },
  { left: 170.9, top: 43.18, height: 43.648, active: true },
  { left: 179.6, top: 39.65, height: 50.695, active: true },
  { left: 188.3, top: 47.26, height: 35.483, active: true },
  { left: 197, top: 55.53, height: 18.94, active: true },
  { left: 205.7, top: 42.64, height: 44.728, active: true },
  { left: 214.4, top: 39.97, height: 50.056, active: false },
  { left: 223.1, top: 48.24, height: 33.513, active: false },
  { left: 231.8, top: 54.48, height: 21.046, active: false },
  { left: 240.5, top: 42.15, height: 45.692, active: false },
  { left: 249.2, top: 40.35, height: 49.294, active: false },
  { left: 257.9, top: 49.26, height: 31.488, active: false },
  { left: 266.6, top: 53.45, height: 23.107, active: false },
  { left: 275.3, top: 41.73, height: 46.538, active: false },
  { left: 284, top: 40.79, height: 48.412, active: false },
  { left: 292.7, top: 50.29, height: 29.412, active: false },
  { left: 301.4, top: 52.44, height: 25.117, active: false },
  { left: 310.1, top: 41.37, height: 47.263, active: false },
];

export interface RusticGardenInvitationProps {
  guestName?: string;
  defaultOpened?: boolean;
}

export function RusticGardenInvitation({
  guestName = "Nama Tamu",
  defaultOpened = false,
}: RusticGardenInvitationProps) {
  // Cover Smart Animate state:
  // false = Cover 1 - Start (46:7089)
  // true  = Cover 2 - End (46:7178 / 95:1980)
  const [coverReady, setCoverReady] = useState(false);
  const [isOpeningTransition, setIsOpeningTransition] = useState(false);
  const [isOpened, setIsOpened] = useState(defaultOpened);

  // Music toggle state
  const [isPlaying, setIsPlaying] = useState(false);

  // Countdown state (target: March 20, 2027)
  const [countdown, setCountdown] = useState({
    days: 151,
    hours: 20,
    minutes: 15,
    seconds: 39,
  });

  // RSVP interactive state
  const [rsvpName, setRsvpName] = useState("");
  const [rsvpStatus, setRsvpStatus] = useState<"hadir" | "tidak">("hadir");
  const [guestCount, setGuestCount] = useState(2);
  const [rsvpSent, setRsvpSent] = useState(false);

  // Personal Message (SUARA / VIDEO) state
  const [msgTab, setMsgTab] = useState<"suara" | "video">("suara");
  const [isRecording, setIsRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(7);
  const [msgSent, setMsgSent] = useState(false);

  // Trigger Cover 1 -> Cover 2 Smart Animate on mount
  useEffect(() => {
    const timer = setTimeout(() => setCoverReady(true), 160);
    return () => clearTimeout(timer);
  }, []);

  // Live countdown ticker
  useEffect(() => {
    const target = new Date("2027-03-20T08:00:00+07:00").getTime();
    const interval = setInterval(() => {
      const now = Date.now();
      const diff = Math.max(0, target - now);
      setCountdown({
        days: Math.floor(diff / (1000 * 60 * 60 * 24)),
        hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((diff / 1000 / 60) % 60),
        seconds: Math.floor((diff / 1000) % 60),
      });
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  // Recording timer simulation
  useEffect(() => {
    if (!isRecording) return;
    const timer = setInterval(() => {
      setRecordSeconds((prev) => {
        if (prev >= 10) {
          setIsRecording(false);
          return 10;
        }
        return prev + 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [isRecording]);

  const handleOpenInvitation = () => {
    setIsOpeningTransition(true);
    setIsPlaying(true);
    setTimeout(() => {
      setIsOpened(true);
    }, 650);
  };

  return (
    <div
      className="relative w-full max-w-[390px] mx-auto bg-[#efe6d8] text-[#4a2a10] overflow-x-hidden select-none sm:select-auto"
      style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
    >
      <RusticGardenMotionStyles />

      {/* ================================================================ */}
      {/* 1. COVER / HERO (46:7089 Cover 1 -> 95:1980 Cover 2)              */}
      {/* ================================================================ */}
      {!isOpened && (
        <section
          aria-label="Cover Undangan Rustic Garden"
          data-node-id="95:1980"
          data-name="1 Cover - Hero"
          className={`bg-[#d9ccb9] relative w-[390px] max-w-full h-[780px] overflow-hidden transition-all duration-700 ease-in-out ${
            isOpeningTransition
              ? "opacity-0 -translate-y-8 scale-[0.98]"
              : "opacity-100 translate-y-0 scale-100"
          }`}
        >
          {/* Radial Vignette */}
          <div
            className="absolute h-[780px] left-0 top-0 w-[390px] pointer-events-none"
            data-node-id="95:1981"
            style={RUSTIC_GARDEN_VIGNETTE_STYLE}
          />

          {/* Kraft Speckles */}
          <div
            className="absolute h-[780px] left-0 top-0 w-[390px] pointer-events-none"
            data-node-id="95:1982"
          >
            <img
              alt=""
              className="absolute block inset-0 max-w-none size-full"
              src="/templates/rustic-garden/kraft-speckles.svg"
            />

            {/* Top-Left Watercolor Peony (95:2053) */}
            <div
              className="absolute flex h-[147px] items-center justify-center left-[-7px] w-[220px] transition-all duration-1000 ease-out"
              style={{
                top: coverReady ? -17 : -120,
                opacity: coverReady ? 1 : 0,
              }}
              data-node-id="95:2053"
            >
              <div className="rg-peony-top flex-none">
                <div className="h-[220px] relative w-[147px]">
                  <img
                    alt=""
                    className="absolute inset-0 max-w-none object-cover pointer-events-none size-full"
                    src="/templates/rustic-garden/cover-peony-top.png"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Bottom-Left Watercolor Peony (96:2046) */}
          <div
            className="absolute flex h-[220px] items-center justify-center left-[-34px] w-[147px] pointer-events-none transition-all duration-1000 ease-out"
            style={{
              top: coverReady ? 592 : 812,
              opacity: coverReady ? 1 : 0,
            }}
            data-node-id="96:2046"
          >
            <div className="rg-peony-left flex-none">
              <div className="h-[220px] relative w-[147px]">
                <img
                  alt=""
                  className="absolute inset-0 max-w-none object-cover pointer-events-none size-full"
                  src="/templates/rustic-garden/watercolor-peony.png"
                />
              </div>
            </div>
          </div>

          {/* Bottom-Right Watercolor Peony (96:2047) */}
          <div
            className="absolute flex h-[220px] items-center justify-center w-[147px] pointer-events-none transition-all duration-1000 ease-out"
            style={{
              left: coverReady ? 277 : 424,
              top: coverReady ? 592 : 812,
              opacity: coverReady ? 1 : 0,
            }}
            data-node-id="96:2047"
          >
            <div className="rg-peony-right flex-none">
              <div className="h-[220px] relative w-[147px]">
                <img
                  alt=""
                  className="absolute inset-0 max-w-none object-cover pointer-events-none size-full"
                  src="/templates/rustic-garden/watercolor-peony.png"
                />
              </div>
            </div>
          </div>

          {/* Intro Text (95:2055) */}
          <div
            className="-translate-x-1/2 absolute font-normal italic leading-[0] left-[195px] text-[15px] text-[#4a2a10] text-center tracking-[0.6px] w-[390px] transition-all duration-700 ease-out"
            style={{
              fontFamily: "'Cormorant Garamond', serif",
              top: coverReady ? 160 : 188,
              opacity: coverReady ? 1 : 0,
            }}
            data-node-id="95:2055"
          >
            <p className="leading-[23px] mb-0">
              Dengan penuh sukacita, kami mengundang
            </p>
            <p className="leading-[23px]">Anda ke hari bahagia kami</p>
          </div>

          {/* Name 1: Nara (95:2056) */}
          <p
            className="-translate-x-1/2 absolute leading-[78px] not-italic text-[84px] text-[#4a2a10] text-center w-[390px] transition-all duration-700 delay-75 ease-out"
            style={{
              fontFamily: "'Mrs Saint Delafield', cursive",
              left: coverReady ? 195 : 210,
              top: coverReady ? 212 : 285,
              opacity: coverReady ? 1 : 0,
            }}
            data-node-id="95:2056"
          >
            Nara
          </p>

          {/* Ampersand (95:2057) */}
          <p
            className="-translate-x-1/2 absolute font-bold leading-[normal] left-[195px] text-[20px] text-[#4a2a10] text-center w-[390px] transition-all duration-700 delay-100 ease-out"
            style={{
              fontFamily: "'Cormorant Garamond', serif",
              top: coverReady ? 296 : 324,
              opacity: coverReady ? 1 : 0,
            }}
            data-node-id="95:2057"
          >{`&`}</p>

          {/* Name 2: Dimas (95:2058) */}
          <p
            className="-translate-x-1/2 absolute leading-[78px] left-[195px] not-italic text-[84px] text-[#4a2a10] text-center w-[390px] transition-all duration-700 delay-150 ease-out"
            style={{
              fontFamily: "'Mrs Saint Delafield', cursive",
              top: coverReady ? 322 : 350,
              opacity: coverReady ? 1 : 0,
            }}
            data-node-id="95:2058"
          >
            Dimas
          </p>

          {/* Invite Subtext (95:2059) */}
          <div
            className="-translate-x-1/2 absolute font-normal italic leading-[0] left-[195px] text-[15px] text-[#4a2a10] text-center tracking-[0.5px] w-[390px] transition-all duration-700 delay-200 ease-out"
            style={{
              fontFamily: "'Cormorant Garamond', serif",
              top: coverReady ? 424 : 452,
              opacity: coverReady ? 1 : 0,
            }}
            data-node-id="95:2059"
          >
            <p className="leading-[22px] mb-0">
              bersama keluarga ingin Anda hadir
            </p>
            <p className="leading-[22px]">merayakan hari istimewa kami</p>
          </div>

          {/* Date (95:2060) */}
          <p
            className="-translate-x-1/2 absolute font-bold leading-[normal] left-[195px] text-[17px] text-[#4a2a10] text-center tracking-[0.8px] w-[390px] whitespace-pre-wrap transition-all duration-700 delay-200 ease-out"
            style={{
              fontFamily: "'Cormorant Garamond', serif",
              top: coverReady ? 468 : 496,
              opacity: coverReady ? 1 : 0,
            }}
            data-node-id="95:2060"
          >{`Sabtu, 20 Maret 2027  |  16.00 WIB`}</p>

          {/* Place (95:2061) */}
          <p
            className="-translate-x-1/2 absolute font-bold leading-[normal] left-[195px] text-[15px] text-[#7a5a3a] text-center tracking-[0.5px] w-[390px] transition-all duration-700 delay-200 ease-out"
            style={{
              fontFamily: "'Cormorant Garamond', serif",
              top: coverReady ? 494 : 522,
              opacity: coverReady ? 1 : 0,
            }}
            data-node-id="95:2061"
          >
            Taman Bunga Cibodas, Cianjur
          </p>

          {/* Guest Card (95:2062) */}
          <div
            className="absolute border border-[#7a5a3a] border-solid content-stretch flex flex-col gap-[2px] h-[62px] items-center justify-center leading-[normal] left-[75px] rounded-[4px] w-[240px] whitespace-nowrap transition-all duration-700 delay-300 ease-out"
            style={{
              top: coverReady ? 540 : 568,
              opacity: coverReady ? 1 : 0,
            }}
            data-node-id="95:2062"
          >
            <p
              className="font-normal not-italic relative shrink-0 text-[10px] text-[#7a5a3a]"
              style={{ fontFamily: "'Inter', sans-serif" }}
              data-node-id="95:2063"
            >
              Kepada Yth. Bapak/Ibu/Saudara/i
            </p>
            <p
              className="font-bold relative shrink-0 text-[20px] text-[#4a2a10]"
              style={{ fontFamily: "'Cormorant Garamond', serif" }}
              data-node-id="95:2064"
            >
              {guestName}
            </p>
          </div>

          {/* Buka Undangan Button (95:2065) */}
          <button
            type="button"
            onClick={handleOpenInvitation}
            className="absolute bg-[#4a2a10] hover:bg-[#3a1f0b] active:scale-[0.98] content-stretch cursor-pointer flex h-[44px] items-center justify-center left-[105px] rounded-[22px] w-[180px] transition-all duration-700 delay-300 ease-out z-20"
            style={{
              top: coverReady ? 622 : 650,
              opacity: coverReady ? 1 : 0,
            }}
            data-node-id="95:2065"
          >
            <p
              className="font-semibold leading-[normal] not-italic relative shrink-0 text-[12px] text-[#efe6d8] text-left tracking-[0.8px] whitespace-nowrap"
              style={{ fontFamily: "'Inter', sans-serif" }}
              data-node-id="95:2066"
            >
              Buka Undangan
            </p>
          </button>

          {/* Music Button (95:2067) */}
          <button
            type="button"
            onClick={() => setIsPlaying(!isPlaying)}
            className="absolute bg-[#efe6d8] border border-[#7a5a3a] border-solid content-stretch flex items-center justify-center left-[336px] rounded-[19px] size-[38px] top-[24px] cursor-pointer z-20"
            data-node-id="95:2067"
            title={isPlaying ? "Jeda Musik" : "Putar Musik"}
          >
            <p
              className="font-normal leading-[normal] not-italic relative shrink-0 text-[17px] text-[#4a2a10] whitespace-nowrap"
              style={{ fontFamily: "'Inter', sans-serif" }}
              data-node-id="95:2068"
            >
              ♪
            </p>
          </button>
        </section>
      )}

      {/* ================================================================ */}
      {/* 2. MAIN PAGE V2 SECTIONS (95:1979)                               */}
      {/* ================================================================ */}
      <div className="relative w-[390px] max-w-full bg-[#efe6d8] overflow-hidden">
        {/* Floating Music Button when opened */}
        {isOpened && (
          <button
            type="button"
            onClick={() => setIsPlaying(!isPlaying)}
            title={isPlaying ? "Jeda Musik" : "Putar Musik"}
            className="fixed top-6 right-6 z-40 size-[38px] rounded-[19px] bg-[#efe6d8] border border-[#7a5a3a] text-[#4a2a10] shadow-md flex items-center justify-center hover:scale-105 transition-transform cursor-pointer"
          >
            <span className="text-[17px]">♪</span>
          </button>
        )}

        {/* ============================================================== */}
        {/* SECTION 2: GREETING - OPENING (95:2091, 390 x 470)              */}
        {/* ============================================================== */}
        <RusticGardenReveal>
          <section
            className="bg-[#efe6d8] relative w-[390px] h-[470px] overflow-hidden"
            data-node-id="95:2091"
            data-name="2 Greeting - Opening"
          >
            <div
              className="rg-leaf-shadow absolute h-[453px] left-[-2px] top-[3px] w-[395px] pointer-events-none"
              data-node-id="95:2092"
              data-name="Bayangan daun"
            >
              <img
                alt=""
                className="absolute inset-0 max-w-none object-bottom pointer-events-none size-full"
                src="/templates/rustic-garden/bayangan-daun.png"
              />
            </div>
            <p
              className="absolute leading-[normal] left-[29.5px] not-italic text-[60px] text-[#4a2a10] top-[96px] whitespace-nowrap"
              style={{ fontFamily: "'Mrs Saint Delafield', cursive" }}
              data-node-id="95:2093"
            >
              Kami Mengundang
            </p>
            <div
              className="absolute h-[24px] left-[95px] top-[205px] w-[200px]"
              data-node-id="95:2094"
              data-name="line-art divider"
            >
              <img
                alt=""
                className="absolute block inset-0 max-w-none size-full"
                src="/templates/rustic-garden/line-art-divider.svg"
              />
            </div>
            <p
              className="-translate-x-1/2 absolute font-normal italic leading-[25px] left-[195px] text-[16px] text-[#4a2a10] text-center top-[246px] w-[310px]"
              style={{ fontFamily: "'Cormorant Garamond', serif" }}
              data-node-id="95:2104"
            >
              Dengan memohon rahmat dan ridho Tuhan Yang Maha Esa, kami
              mengundang Bapak/Ibu/Saudara/i untuk hadir dan memberikan doa
              restu pada pernikahan kami.
            </p>
            <div
              className="absolute border border-[#7a5a3a] border-solid content-stretch flex flex-col gap-[2px] h-[62px] items-center justify-center leading-[normal] left-[75px] rounded-[4px] top-[372px] w-[240px] whitespace-nowrap"
              data-node-id="95:2105"
              data-name="Kartu nama tamu (personal)"
            >
              <p
                className="font-normal not-italic relative shrink-0 text-[10px] text-[#7a5a3a]"
                style={{ fontFamily: "'Inter', sans-serif" }}
                data-node-id="95:2106"
              >
                Kepada Yth. Bapak/Ibu/Saudara/i
              </p>
              <p
                className="font-bold relative shrink-0 text-[20px] text-[#4a2a10]"
                style={{ fontFamily: "'Cormorant Garamond', serif" }}
                data-node-id="95:2107"
              >
                {guestName}
              </p>
            </div>
          </section>
        </RusticGardenReveal>

        {/* ============================================================== */}
        {/* SECTION 3: EVENT INTRODUCTION / MEMPELAI (96:2048, 390 x 1260)  */}
        {/* ============================================================== */}
        <RusticGardenReveal>
          <section
            className="bg-[#efe6d8] relative w-[390px] h-[1260px] overflow-hidden"
            data-node-id="96:2048"
            data-name="3 Event Introduction"
          >
            <div
              className="absolute h-[1040px] left-[45px] top-[60px] w-[300px]"
              data-node-id="96:2049"
              data-name="Mempelai"
            >
              <p
                className="-translate-x-1/2 absolute font-bold leading-[normal] left-[150px] text-[24px] text-[#4a2a10] text-center top-0 tracking-[4px] whitespace-nowrap"
                style={{ fontFamily: "'Cormorant Garamond', serif" }}
                data-node-id="96:2050"
              >
                TENTANG ACARA
              </p>
              <p
                className="absolute leading-[normal] left-[109px] not-italic text-[58px] text-[#4a2a10] top-[493px] whitespace-nowrap"
                style={{ fontFamily: "'Mrs Saint Delafield', cursive" }}
                data-node-id="96:2052"
              >
                Putri
              </p>
              <p
                className="absolute font-bold leading-[normal] left-[62.5px] text-[14px] text-[#4a2a10] top-[597px] tracking-[2px] whitespace-nowrap"
                style={{ fontFamily: "'Cormorant Garamond', serif" }}
                data-node-id="96:2053"
              >
                PUTRI AYU PRAMESTI
              </p>
              <div
                className="-translate-x-1/2 absolute font-normal italic leading-[0] left-[150px] text-[14px] text-[#7a5a3a] text-center top-[630px] whitespace-nowrap"
                style={{ fontFamily: "'Cormorant Garamond', serif" }}
                data-node-id="96:2054"
              >
                <p className="leading-[20px] mb-0">Putri kedua Bapak Hartono</p>
                <p className="leading-[20px]">{`& Ibu Wulandari`}</p>
              </div>

              {/* Foto Putri Oval */}
              <div
                className="-translate-x-1/2 absolute contents left-1/2 top-[224px]"
                data-node-id="96:2055"
              >
                <div
                  className="-translate-x-1/2 absolute bg-[#8c6b4c] h-[245px] left-[calc(50%+0.5px)] overflow-clip rounded-[999px] top-[232px] w-[187px]"
                  data-node-id="96:2056"
                >
                  <div
                    className="absolute h-[260px] left-[-10px] top-[-7px] w-[208px]"
                    data-node-id="96:2057"
                  >
                    <img
                      alt="Putri Ayu Pramesti"
                      className="absolute inset-0 max-w-none object-cover pointer-events-none size-full"
                      src="/templates/rustic-garden/foto-putri.png"
                    />
                  </div>
                </div>
                <div
                  className="-translate-x-1/2 absolute bg-transparent border border-[#816142] border-solid h-[262px] left-1/2 rounded-[9999px] top-[224px] w-[200px]"
                  data-node-id="96:2058"
                />
              </div>

              {/* Foto Dimas Oval */}
              <div
                className="-translate-x-1/2 absolute contents left-1/2 top-[727px]"
                data-node-id="96:2059"
              >
                <div
                  className="-translate-x-1/2 absolute bg-[#8c6b4c] h-[245px] left-[calc(50%+0.5px)] overflow-clip rounded-[999px] top-[735px] w-[187px]"
                  data-node-id="96:2060"
                >
                  <div
                    className="absolute h-[254px] left-[-27px] top-0 w-[224px]"
                    data-node-id="96:2061"
                  >
                    <img
                      alt="Dimas Adi Pratama"
                      className="absolute inset-0 max-w-none object-cover pointer-events-none size-full"
                      src="/templates/rustic-garden/foto-dimas.png"
                    />
                  </div>
                </div>
                <div
                  className="-translate-x-1/2 absolute bg-transparent border border-[#816142] border-solid h-[262px] left-1/2 rounded-[9999px] top-[727px] w-[200px]"
                  data-node-id="96:2062"
                />
              </div>

              <p
                className="absolute font-bold leading-[normal] left-[140.5px] text-[26px] text-[#c97f7a] top-[686px] whitespace-nowrap"
                style={{ fontFamily: "'Cormorant Garamond', serif" }}
                data-node-id="96:2063"
              >{`&`}</p>

              {/* Couple Dimas */}
              <div
                className="absolute contents left-[56.5px] top-[999px] whitespace-nowrap"
                data-node-id="96:2064"
              >
                <p
                  className="absolute leading-[normal] left-[93.5px] not-italic text-[58px] text-[#4a2a10] top-[999px]"
                  style={{ fontFamily: "'Mrs Saint Delafield', cursive" }}
                  data-node-id="96:2065"
                >
                  Dimas
                </p>
                <p
                  className="absolute font-bold leading-[normal] left-[63px] text-[14px] text-[#4a2a10] top-[1103px] tracking-[2px]"
                  style={{ fontFamily: "'Cormorant Garamond', serif" }}
                  data-node-id="96:2066"
                >
                  DIMAS ADI PRATAMA
                </p>
                <div
                  className="-translate-x-1/2 absolute font-normal italic leading-[0] left-[150px] text-[14px] text-[#7a5a3a] text-center top-[1136px]"
                  style={{ fontFamily: "'Cormorant Garamond', serif" }}
                  data-node-id="96:2067"
                >
                  <p className="leading-[20px] mb-0">
                    Putra pertama Bapak Slamet Widodo
                  </p>
                  <p className="leading-[20px]">{`& Ibu Sri Rahayu`}</p>
                </div>
              </div>

              {/* Left Watercolor Peony Branch on Couple Section (96:2068) */}
              <div
                className="absolute flex h-[278.028px] items-center justify-center left-[-146px] top-[282px] w-[230.812px] pointer-events-none"
                data-node-id="96:2068"
              >
                <div className="rg-couple-branch flex-none">
                  <div className="h-[238px] relative w-[159px]">
                    <img
                      alt=""
                      className="absolute inset-0 max-w-none object-cover pointer-events-none size-full"
                      src="/templates/rustic-garden/couple-leaf-branch.png"
                    />
                  </div>
                </div>
              </div>

              <p
                className="-translate-x-1/2 absolute font-normal italic leading-[25px] left-[150px] text-[16px] text-[#4a2a10] text-center top-[96px] w-[300px]"
                style={{ fontFamily: "'Cormorant Garamond', serif" }}
                data-node-id="96:2097"
              >
                Dengan penuh rasa syukur, kami mengundang Anda untuk hadir dalam
                acara akad nikah dan resepsi di tengah taman, bersama keluarga
                dan sahabat tercinta.
              </p>
            </div>
            <div
              className="absolute h-[24px] left-[95px] top-[105px] w-[200px]"
              data-node-id="96:2087"
              data-name="line-art divider"
            >
              <img
                alt=""
                className="absolute block inset-0 max-w-none size-full"
                src="/templates/rustic-garden/line-art-divider.svg"
              />
            </div>
          </section>
        </RusticGardenReveal>

        {/* ============================================================== */}
        {/* SECTION 3B: HITUNG MUNDUR / COUNTDOWN (96:2098, 390 x 275)      */}
        {/* ============================================================== */}
        <RusticGardenReveal>
          <section
            className="bg-[#4a2a10] leading-[normal] relative w-[390px] h-[275px] whitespace-nowrap overflow-hidden"
            data-node-id="96:2098"
            data-name="3 Event Introduction - hitung mundur"
          >
            <p
              className="-translate-x-1/2 absolute font-bold left-[195.5px] text-[24px] text-[#efe6d8] text-center top-[52px] tracking-[4px]"
              style={{ fontFamily: "'Cormorant Garamond', serif" }}
              data-node-id="96:2099"
            >
              MENUJU HARI BAHAGIA
            </p>
            <div
              className="absolute contents left-[37px] top-[99px]"
              data-node-id="96:2100"
            >
              <div
                className="absolute border border-[#efe6d8] border-solid content-stretch flex flex-col gap-[2px] h-[88px] items-center justify-center left-[37px] rounded-[12px] top-[99px] w-[72px]"
                data-node-id="96:2101"
              >
                <p
                  className="font-bold relative shrink-0 text-[36px] text-[#efe6d8]"
                  style={{ fontFamily: "'Cormorant Garamond', serif" }}
                  data-node-id="96:2102"
                >
                  {countdown.days}
                </p>
                <p
                  className="font-normal italic relative shrink-0 text-[11px] text-[#d9ccb9]"
                  style={{ fontFamily: "'Cormorant Garamond', serif" }}
                  data-node-id="96:2103"
                >
                  Hari
                </p>
              </div>
              <div
                className="absolute border border-[#efe6d8] border-solid content-stretch flex flex-col gap-[2px] h-[88px] items-center justify-center left-[119px] rounded-[12px] top-[99px] w-[72px]"
                data-node-id="96:2104"
              >
                <p
                  className="font-bold relative shrink-0 text-[36px] text-[#efe6d8]"
                  style={{ fontFamily: "'Cormorant Garamond', serif" }}
                  data-node-id="96:2105"
                >
                  {String(countdown.hours).padStart(2, "0")}
                </p>
                <p
                  className="font-normal italic relative shrink-0 text-[11px] text-[#d9ccb9]"
                  style={{ fontFamily: "'Cormorant Garamond', serif" }}
                  data-node-id="96:2106"
                >
                  Jam
                </p>
              </div>
              <div
                className="absolute border border-[#efe6d8] border-solid content-stretch flex flex-col gap-[2px] h-[88px] items-center justify-center left-[201px] rounded-[12px] top-[99px] w-[72px]"
                data-node-id="96:2107"
              >
                <p
                  className="font-bold relative shrink-0 text-[36px] text-[#efe6d8]"
                  style={{ fontFamily: "'Cormorant Garamond', serif" }}
                  data-node-id="96:2108"
                >
                  {String(countdown.minutes).padStart(2, "0")}
                </p>
                <p
                  className="font-normal italic relative shrink-0 text-[11px] text-[#d9ccb9]"
                  style={{ fontFamily: "'Cormorant Garamond', serif" }}
                  data-node-id="96:2109"
                >
                  Menit
                </p>
              </div>
              <div
                className="absolute border border-[#efe6d8] border-solid content-stretch flex flex-col gap-[2px] h-[88px] items-center justify-center left-[283px] rounded-[12px] top-[99px] w-[72px]"
                data-node-id="96:2110"
              >
                <p
                  className="font-bold relative shrink-0 text-[36px] text-[#efe6d8]"
                  style={{ fontFamily: "'Cormorant Garamond', serif" }}
                  data-node-id="96:2111"
                >
                  {String(countdown.seconds).padStart(2, "0")}
                </p>
                <p
                  className="font-normal italic relative shrink-0 text-[11px] text-[#d9ccb9]"
                  style={{ fontFamily: "'Cormorant Garamond', serif" }}
                  data-node-id="96:2112"
                >
                  Detik
                </p>
              </div>
            </div>
            <p
              className="absolute font-normal italic left-[139px] text-[15px] text-[#d9ccb9] top-[205px]"
              style={{ fontFamily: "'Cormorant Garamond', serif" }}
              data-node-id="96:2113"
            >
              Sabtu, 20 Maret 2027
            </p>
          </section>
        </RusticGardenReveal>

        {/* ============================================================== */}
        {/* SECTION 4: EVENT DETAILS (96:2114, 390 x 700)                   */}
        {/* ============================================================== */}
        <RusticGardenReveal>
          <section
            className="bg-[#d9ccb9] relative w-[390px] h-[700px] overflow-hidden"
            data-node-id="96:2114"
            data-name="4 Event Details"
          >
            <div
              className="absolute h-[579px] left-[24px] top-[60px] w-[342px]"
              data-node-id="96:2115"
              data-name="Acara"
            >
              <p
                className="-translate-x-1/2 absolute font-bold leading-[normal] left-[171px] text-[24px] text-[#4a2a10] text-center top-0 tracking-[4px] whitespace-nowrap"
                style={{ fontFamily: "'Cormorant Garamond', serif" }}
                data-node-id="96:2116"
              >
                DETAIL ACARA
              </p>

              {/* Event Akad Nikah */}
              <div
                className="absolute bg-[#efe6d8] border border-[#7a5a3a] border-solid content-stretch flex flex-col gap-[8px] items-center left-0 px-[20px] py-[26px] rounded-[18px] top-[91px] w-[342px]"
                data-node-id="96:2118"
              >
                <p
                  className="font-normal italic leading-[normal] relative shrink-0 text-[30px] text-[#4a2a10] whitespace-nowrap"
                  style={{ fontFamily: "'Cormorant Garamond', serif" }}
                  data-node-id="96:2119"
                >
                  Akad Nikah
                </p>
                <p
                  className="font-bold leading-[normal] relative shrink-0 text-[16px] text-[#4a2a10] tracking-[0.6px] whitespace-nowrap"
                  style={{ fontFamily: "'Cormorant Garamond', serif" }}
                  data-node-id="96:2120"
                >
                  Sabtu, 20 Maret 2027
                </p>
                <p
                  className="font-bold leading-[normal] relative shrink-0 text-[14px] text-[#7a5a3a] whitespace-nowrap"
                  style={{ fontFamily: "'Cormorant Garamond', serif" }}
                  data-node-id="96:2121"
                >
                  08.00 – 10.00 WIB
                </p>
                <div
                  className="font-normal italic leading-[0] relative shrink-0 text-[14px] text-[#4a2a10] text-center whitespace-nowrap"
                  style={{ fontFamily: "'Cormorant Garamond', serif" }}
                  data-node-id="96:2122"
                >
                  <p className="leading-[20px] mb-0">Taman Bunga Cibodas</p>
                  <p className="leading-[20px]">
                    Jl. Raya Cibodas No. 7, Cianjur
                  </p>
                </div>
                <div
                  className="content-stretch flex gap-[10px] h-[38px] items-start justify-center relative shrink-0 w-[300px]"
                  data-node-id="96:2123"
                >
                  <a
                    href="https://www.google.com/maps/search/?api=1&query=Taman+Bunga+Cibodas+Cianjur"
                    target="_blank"
                    rel="noreferrer"
                    className="bg-[#4a2a10] hover:bg-[#3a1f0b] content-stretch flex h-[38px] items-center justify-center relative rounded-[19px] shrink-0 w-[120px] transition-colors"
                    data-node-id="96:2124"
                  >
                    <p
                      className="font-semibold leading-[normal] not-italic relative shrink-0 text-[11px] text-[#efe6d8] tracking-[0.4px] whitespace-nowrap"
                      style={{ fontFamily: "'Inter', sans-serif" }}
                      data-node-id="96:2125"
                    >
                      Buka Peta
                    </p>
                  </a>
                  <a
                    href="https://calendar.google.com/calendar/render?action=TEMPLATE&text=Akad+Nikah+Nara+%26+Dimas&dates=20270320T010000Z/20270320T030000Z"
                    target="_blank"
                    rel="noreferrer"
                    className="border border-[#4a2a10] border-solid hover:bg-[#4a2a10]/5 content-stretch flex h-[38px] items-center justify-center relative rounded-[19px] shrink-0 w-[160px] transition-colors"
                    data-node-id="96:2126"
                  >
                    <p
                      className="font-semibold leading-[normal] not-italic relative shrink-0 text-[11px] text-[#4a2a10] tracking-[0.4px] whitespace-nowrap"
                      style={{ fontFamily: "'Inter', sans-serif" }}
                      data-node-id="96:2127"
                    >
                      Simpan ke Kalender
                    </p>
                  </a>
                </div>
              </div>

              {/* Event Resepsi */}
              <div
                className="absolute bg-[#efe6d8] border border-[#7a5a3a] border-solid content-stretch flex flex-col gap-[8px] items-center left-0 px-[20px] py-[26px] rounded-[18px] top-[343px] w-[342px]"
                data-node-id="96:2128"
              >
                <p
                  className="font-normal italic leading-[normal] relative shrink-0 text-[30px] text-[#4a2a10] whitespace-nowrap"
                  style={{ fontFamily: "'Cormorant Garamond', serif" }}
                  data-node-id="96:2129"
                >
                  Resepsi
                </p>
                <p
                  className="font-bold leading-[normal] relative shrink-0 text-[16px] text-[#4a2a10] tracking-[0.6px] whitespace-nowrap"
                  style={{ fontFamily: "'Cormorant Garamond', serif" }}
                  data-node-id="96:2130"
                >
                  Sabtu, 20 Maret 2027
                </p>
                <p
                  className="font-bold leading-[normal] relative shrink-0 text-[14px] text-[#7a5a3a] whitespace-nowrap"
                  style={{ fontFamily: "'Cormorant Garamond', serif" }}
                  data-node-id="96:2131"
                >
                  11.00 – 14.00 WIB
                </p>
                <div
                  className="font-normal italic leading-[0] relative shrink-0 text-[14px] text-[#4a2a10] text-center whitespace-nowrap"
                  style={{ fontFamily: "'Cormorant Garamond', serif" }}
                  data-node-id="96:2132"
                >
                  <p className="leading-[20px] mb-0">Taman Bunga Cibodas</p>
                  <p className="leading-[20px]">
                    Jl. Raya Cibodas No. 7, Cianjur
                  </p>
                </div>
                <div
                  className="content-stretch flex gap-[10px] h-[38px] items-start justify-center relative shrink-0 w-[300px]"
                  data-node-id="96:2133"
                >
                  <a
                    href="https://www.google.com/maps/search/?api=1&query=Taman+Bunga+Cibodas+Cianjur"
                    target="_blank"
                    rel="noreferrer"
                    className="bg-[#4a2a10] hover:bg-[#3a1f0b] content-stretch flex h-[38px] items-center justify-center relative rounded-[19px] shrink-0 w-[120px] transition-colors"
                    data-node-id="96:2134"
                  >
                    <p
                      className="font-semibold leading-[normal] not-italic relative shrink-0 text-[11px] text-[#efe6d8] tracking-[0.4px] whitespace-nowrap"
                      style={{ fontFamily: "'Inter', sans-serif" }}
                      data-node-id="96:2135"
                    >
                      Buka Peta
                    </p>
                  </a>
                  <a
                    href="https://calendar.google.com/calendar/render?action=TEMPLATE&text=Resepsi+Nara+%26+Dimas&dates=20270320T040000Z/20270320T070000Z"
                    target="_blank"
                    rel="noreferrer"
                    className="border border-[#4a2a10] border-solid hover:bg-[#4a2a10]/5 content-stretch flex h-[38px] items-center justify-center relative rounded-[19px] shrink-0 w-[160px] transition-colors"
                    data-node-id="96:2136"
                  >
                    <p
                      className="font-semibold leading-[normal] not-italic relative shrink-0 text-[11px] text-[#4a2a10] tracking-[0.4px] whitespace-nowrap"
                      style={{ fontFamily: "'Inter', sans-serif" }}
                      data-node-id="96:2137"
                    >
                      Simpan ke Kalender
                    </p>
                  </a>
                </div>
              </div>
            </div>
            <div
              className="absolute h-[24px] left-[95px] top-[105px] w-[200px]"
              data-node-id="96:2156"
              data-name="line-art divider"
            >
              <img
                alt=""
                className="absolute block inset-0 max-w-none size-full"
                src="/templates/rustic-garden/line-art-divider.svg"
              />
            </div>
          </section>
        </RusticGardenReveal>

        {/* ============================================================== */}
        {/* SECTION 5: EVENT AGENDA / SUSUNAN ACARA (96:2166, 390 x 700)    */}
        {/* ============================================================== */}
        <RusticGardenReveal>
          <section
            className="bg-[#efe6d8] relative w-[390px] h-[700px] overflow-hidden"
            data-node-id="96:2166"
            data-name="5 Event Agenda (opsional)"
          >
            <p
              className="-translate-x-1/2 absolute font-bold leading-[normal] left-[195px] text-[24px] text-[#4a2a10] text-center top-[52px] tracking-[4px] whitespace-nowrap"
              style={{ fontFamily: "'Cormorant Garamond', serif" }}
              data-node-id="96:2167"
            >
              SUSUNAN ACARA
            </p>
            <div
              className="absolute h-[24px] left-[95px] top-[97px] w-[200px]"
              data-node-id="96:2168"
              data-name="line-art divider"
            >
              <img
                alt=""
                className="absolute block inset-0 max-w-none size-full"
                src="/templates/rustic-garden/line-art-divider.svg"
              />
            </div>
            <div
              className="absolute bg-[rgba(122,90,58,0.5)] h-[410px] left-[141px] top-[184px] w-px"
              data-node-id="96:2178"
            />

            {[
              {
                time: "08.30",
                title: "Registrasi tamu",
                desc: "Penyambutan di area taman",
                top: 168,
                active: true,
              },
              {
                time: "09.00",
                title: "Akad nikah",
                desc: "Di bawah pohon rindang",
                top: 250,
                active: false,
              },
              {
                time: "10.00",
                title: "Sesi foto bersama",
                desc: "Bersama keluarga dan kerabat",
                top: 332,
                active: false,
              },
              {
                time: "11.00",
                title: "Resepsi dimulai",
                desc: "Taman Bunga Cibodas",
                top: 414,
                active: false,
              },
              {
                time: "12.30",
                title: "Santap bersama",
                desc: "Hidangan untuk seluruh tamu",
                top: 496,
                active: false,
              },
              {
                time: "14.00",
                title: "Penutup",
                desc: "Doa dan ucapan terima kasih",
                top: 578,
                active: false,
              },
            ].map((item, idx) => (
              <React.Fragment key={idx}>
                <p
                  className="-translate-x-full absolute font-bold leading-[normal] left-[124px] text-[#4a2a10] text-[16px] text-right w-[100px]"
                  style={{
                    fontFamily: "'Cormorant Garamond', serif",
                    top: item.top + 4,
                  }}
                >
                  {item.time}
                </p>
                <div
                  className="absolute left-[135.5px] size-[12px]"
                  style={{ top: item.top + 10 }}
                >
                  <img
                    alt=""
                    className="absolute block inset-0 max-w-none size-full"
                    src={
                      item.active
                        ? "/templates/rustic-garden/rundown-dot-active.svg"
                        : "/templates/rustic-garden/rundown-dot.svg"
                    }
                  />
                </div>
                <p
                  className="absolute font-bold leading-[normal] left-[164px] text-[#4a2a10] text-[20px] w-[200px]"
                  style={{
                    fontFamily: "'Cormorant Garamond', serif",
                    top: item.top,
                  }}
                >
                  {item.title}
                </p>
                <p
                  className="absolute font-normal italic leading-[normal] left-[164px] text-[#7a5a3a] text-[14px] w-[200px]"
                  style={{
                    fontFamily: "'Cormorant Garamond', serif",
                    top: item.top + 28,
                  }}
                >
                  {item.desc}
                </p>
              </React.Fragment>
            ))}
          </section>
        </RusticGardenReveal>

        {/* ============================================================== */}
        {/* SECTION 6: LOCATION - MAP (146:2001, 390 x 620)                 */}
        {/* ============================================================== */}
        <RusticGardenReveal>
          <section
            className="bg-[#d9ccb9] relative w-[390px] h-[620px] overflow-hidden"
            data-node-id="146:2001"
            data-name="6 Location - Map"
          >
            <p
              className="-translate-x-1/2 absolute font-bold leading-[normal] left-[195px] text-[24px] text-[#4a2a10] text-center top-[52px] tracking-[4px] whitespace-nowrap"
              style={{ fontFamily: "'Cormorant Garamond', serif" }}
              data-node-id="146:2002"
            >
              LOKASI
            </p>
            <div
              className="absolute h-[24px] left-[95px] top-[97px] w-[200px]"
              data-node-id="146:2003"
              data-name="line-art divider"
            >
              <img
                alt=""
                className="absolute block inset-0 max-w-none size-full"
                src="/templates/rustic-garden/line-art-divider.svg"
              />
            </div>
            <div
              className="absolute h-[230px] left-[24px] top-[150px] w-[342px]"
              data-node-id="146:2013"
              data-name="map-placeholder"
            >
              <div className="absolute inset-[-4.35%_-4.68%_-9.57%_-4.68%]">
                <img
                  alt="Peta Lokasi Taman Bunga Cibodas"
                  className="block max-w-none size-full"
                  src="/templates/rustic-garden/map-placeholder.svg"
                />
              </div>
            </div>
            <p
              className="-translate-x-1/2 absolute font-bold leading-[normal] left-[195px] text-[24px] text-[#4a2a10] text-center top-[404px] tracking-[4px] whitespace-nowrap"
              style={{ fontFamily: "'Cormorant Garamond', serif" }}
              data-node-id="146:2028"
            >
              Taman Bunga Cibodas
            </p>
            <p
              className="-translate-x-1/2 absolute font-normal italic leading-[normal] left-[195px] text-[#7a5a3a] text-[16px] text-center top-[442px] w-[300px]"
              style={{ fontFamily: "'Cormorant Garamond', serif" }}
              data-node-id="146:2029"
            >
              Jl. Raya Cibodas No. 7, Cianjur
            </p>
            <p
              className="-translate-x-1/2 absolute font-normal italic leading-[normal] left-[195px] text-[14px] text-[rgba(122,90,58,0.8)] text-center top-[474px] w-[280px]"
              style={{ fontFamily: "'Cormorant Garamond', serif" }}
              data-node-id="146:2030"
            >
              Akad nikah dan resepsi dilangsungkan di lokasi yang sama
            </p>
            <a
              href="https://www.google.com/maps/search/?api=1&query=Taman+Bunga+Cibodas+Cianjur"
              target="_blank"
              rel="noreferrer"
              className="absolute bg-[#4a2a10] hover:bg-[#3a1f0b] block cursor-pointer h-[44px] left-[95px] rounded-[22px] top-[522px] w-[200px] transition-colors"
              data-node-id="146:2031"
            >
              <p
                className="-translate-x-1/2 absolute font-semibold leading-[normal] left-[100px] not-italic text-[#efe6d8] text-[12px] text-center top-[15px] w-[200px]"
                style={{ fontFamily: "'Inter', sans-serif" }}
                data-node-id="146:2032"
              >
                Buka Google Maps
              </p>
            </a>
          </section>
        </RusticGardenReveal>

        {/* ============================================================== */}
        {/* SECTION 7: GALLERY (146:2033, 390 x 1060)                       */}
        {/* ============================================================== */}
        <RusticGardenReveal>
          <section
            className="bg-[#efe6d8] relative w-[390px] h-[1060px] overflow-hidden"
            data-node-id="146:2033"
            data-name="7 Gallery"
          >
            <p
              className="-translate-x-1/2 absolute font-bold leading-[normal] left-[195px] text-[24px] text-[#4a2a10] text-center top-[52px] tracking-[4px] whitespace-nowrap"
              style={{ fontFamily: "'Cormorant Garamond', serif" }}
              data-node-id="146:2034"
            >
              GALERI
            </p>
            <div
              className="absolute h-[24px] left-[95px] top-[97px] w-[200px]"
              data-node-id="146:2035"
              data-name="line-art divider"
            >
              <img
                alt=""
                className="absolute block inset-0 max-w-none size-full"
                src="/templates/rustic-garden/line-art-divider.svg"
              />
            </div>

            {/* Foto 1 */}
            <div
              className="absolute flex h-[234.24px] items-center justify-center left-[21.02px] top-[147.88px] w-[170.964px]"
              data-node-id="146:2045"
            >
              <div className="flex-none rotate-[-1.5deg]">
                <div className="bg-[#faf5ea] drop-shadow-[0px_6px_8px_rgba(74,41,15,0.18)] h-[230px] relative rounded-[3px] w-[165px]">
                  <div className="absolute h-[204px] left-[7px] top-[7px] w-[151px]">
                    <img
                      alt="Galeri 1"
                      className="absolute inset-0 max-w-none object-cover pointer-events-none size-full"
                      src="/templates/rustic-garden/gallery-tall.png"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Foto 2 */}
            <div
              className="absolute flex h-[203.412px] items-center justify-center left-[198.92px] top-[168.29px] w-[169.152px]"
              data-node-id="146:2047"
            >
              <div className="flex-none rotate-[1.2deg]">
                <div className="bg-[#faf5ea] drop-shadow-[0px_6px_8px_rgba(74,41,15,0.18)] h-[200px] relative rounded-[3px] w-[165px]">
                  <div className="absolute h-[174px] left-[7px] top-[7px] w-[151px]">
                    <img
                      alt="Galeri 2"
                      className="absolute inset-0 max-w-none object-cover pointer-events-none size-full"
                      src="/templates/rustic-garden/gallery-short.png"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Foto 3 */}
            <div
              className="absolute flex h-[202.849px] items-center justify-center left-[22.27px] top-[402.58px] w-[168.465px]"
              data-node-id="146:2049"
            >
              <div className="flex-none rotate-1">
                <div className="bg-[#faf5ea] drop-shadow-[0px_6px_8px_rgba(74,41,15,0.18)] h-[200px] relative rounded-[3px] w-[165px]">
                  <div className="absolute h-[174px] left-[7px] top-[7px] w-[151px]">
                    <img
                      alt="Galeri 3"
                      className="absolute inset-0 max-w-none object-cover pointer-events-none size-full"
                      src="/templates/rustic-garden/gallery-short.png"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Foto 4 */}
            <div
              className="absolute flex h-[233.405px] items-center justify-center left-[198.61px] top-[392.3px] w-[169.781px]"
              data-node-id="146:2051"
            >
              <div className="flex-none rotate-[-1.2deg]">
                <div className="bg-[#faf5ea] drop-shadow-[0px_6px_8px_rgba(74,41,15,0.18)] h-[230px] relative rounded-[3px] w-[165px]">
                  <div className="absolute h-[204px] left-[7px] top-[7px] w-[151px]">
                    <img
                      alt="Galeri 4"
                      className="absolute inset-0 max-w-none object-cover pointer-events-none size-full"
                      src="/templates/rustic-garden/gallery-tall.png"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Foto 5 */}
            <div
              className="absolute flex h-[232.845px] items-center justify-center left-[22.01px] top-[634.58px] w-[168.989px]"
              data-node-id="146:2053"
            >
              <div className="-rotate-1 flex-none">
                <div className="bg-[#faf5ea] drop-shadow-[0px_6px_8px_rgba(74,41,15,0.18)] h-[230px] relative rounded-[3px] w-[165px]">
                  <div className="absolute h-[204px] left-[7px] top-[7px] w-[151px]">
                    <img
                      alt="Galeri 5"
                      className="absolute inset-0 max-w-none object-cover pointer-events-none size-full"
                      src="/templates/rustic-garden/gallery-tall.png"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Foto 6 */}
            <div
              className="absolute flex h-[204.251px] items-center justify-center left-[198.41px] top-[647.87px] w-[170.179px]"
              data-node-id="146:2055"
            >
              <div className="flex-none rotate-[1.5deg]">
                <div className="bg-[#faf5ea] drop-shadow-[0px_6px_8px_rgba(74,41,15,0.18)] h-[200px] relative rounded-[3px] w-[165px]">
                  <div className="absolute h-[174px] left-[7px] top-[7px] w-[151px]">
                    <img
                      alt="Galeri 6"
                      className="absolute inset-0 max-w-none object-cover pointer-events-none size-full"
                      src="/templates/rustic-garden/gallery-short.png"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Video Card */}
            <div
              className="absolute bg-[#faf5ea] drop-shadow-[0px_6px_8px_rgba(74,41,15,0.18)] h-[150px] left-[24px] rounded-[3px] top-[892px] w-[342px]"
              data-node-id="146:2057"
            >
              <div className="absolute h-[136px] left-[7px] top-[7px] w-[328px]">
                <img
                  alt="Video Thumbnail"
                  className="absolute inset-0 max-w-none object-cover pointer-events-none size-full"
                  src="/templates/rustic-garden/gallery-tall.png"
                />
              </div>
              <div className="absolute bg-[rgba(0,0,0,0.18)] h-[136px] left-[7px] top-[7px] w-[328px]" />
              <div className="absolute left-[143px] size-[56px] top-[47px]">
                <img
                  alt=""
                  className="absolute block inset-0 max-w-none size-full"
                  src="/templates/rustic-garden/play-circle.svg"
                />
              </div>
              <div className="absolute h-[22px] left-[165px] top-[64px] w-[18px]">
                <img
                  alt=""
                  className="absolute block inset-0 max-w-none size-full"
                  src="/templates/rustic-garden/play-icon.svg"
                />
              </div>
            </div>
          </section>
        </RusticGardenReveal>

        {/* ============================================================== */}
        {/* SECTION 8: RSVP (146:2062, 390 x 458)                           */}
        {/* ============================================================== */}
        <RusticGardenReveal>
          <section
            className="bg-[#efe6d8] content-stretch flex flex-col gap-[14px] items-center px-[24px] py-[52px] relative w-[390px] h-[458px]"
            data-node-id="146:2062"
            data-name="8 RSVP"
          >
            <p
              className="font-bold leading-[normal] relative shrink-0 text-[24px] text-[#4a2a10] text-center tracking-[4px] whitespace-nowrap"
              style={{ fontFamily: "'Cormorant Garamond', serif" }}
              data-node-id="146:2063"
            >
              KONFIRMASI KEHADIRAN
            </p>
            <p
              className="font-normal italic leading-[normal] relative shrink-0 text-[14px] text-[#7a5a3a] whitespace-nowrap"
              style={{ fontFamily: "'Cormorant Garamond', serif" }}
              data-node-id="146:2064"
            >
              Mohon konfirmasi sebelum 10 Maret 2027
            </p>
            <div
              className="bg-[#d9ccb9] content-stretch flex flex-col gap-[12px] items-start px-[20px] py-[22px] relative rounded-[18px] shrink-0 w-[342px]"
              data-node-id="146:2065"
            >
              <p
                className="font-semibold leading-[normal] not-italic relative shrink-0 text-[11px] text-[#4a2a10] whitespace-nowrap"
                style={{ fontFamily: "'Inter', sans-serif" }}
                data-node-id="146:2066"
              >
                Nama
              </p>
              <input
                type="text"
                value={rsvpName}
                onChange={(e) => setRsvpName(e.target.value)}
                placeholder="Nama Tamu"
                className="bg-white border border-[#7a5a3a] border-solid h-[40px] px-3 relative rounded-[10px] shrink-0 w-full text-[13px] text-[#4a2a10] focus:outline-none"
                style={{ fontFamily: "'Inter', sans-serif" }}
                data-node-id="146:2067"
              />
              <div
                className="content-stretch flex gap-[10px] h-[40px] items-start relative shrink-0 w-full"
                data-node-id="146:2068"
              >
                <button
                  type="button"
                  onClick={() => setRsvpStatus("hadir")}
                  className={`content-stretch flex h-[40px] items-center justify-center relative rounded-[20px] shrink-0 w-[145px] cursor-pointer transition-colors ${
                    rsvpStatus === "hadir"
                      ? "bg-[#4a2a10] text-[#efe6d8]"
                      : "border border-[#4a2a10] text-[#4a2a10]"
                  }`}
                  data-node-id="146:2069"
                >
                  <span
                    className="font-semibold leading-[normal] text-[11px] tracking-[0.4px]"
                    style={{ fontFamily: "'Inter', sans-serif" }}
                  >
                    Hadir
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setRsvpStatus("tidak")}
                  className={`content-stretch flex h-[40px] items-center justify-center relative rounded-[20px] shrink-0 w-[145px] cursor-pointer transition-colors ${
                    rsvpStatus === "tidak"
                      ? "bg-[#4a2a10] text-[#efe6d8]"
                      : "border border-[#4a2a10] text-[#4a2a10]"
                  }`}
                  data-node-id="146:2071"
                >
                  <span
                    className="font-semibold leading-[normal] text-[11px] tracking-[0.4px]"
                    style={{ fontFamily: "'Inter', sans-serif" }}
                  >
                    Tidak Hadir
                  </span>
                </button>
              </div>
              <p
                className="font-semibold leading-[normal] not-italic relative shrink-0 text-[11px] text-[#4a2a10] whitespace-nowrap"
                style={{ fontFamily: "'Inter', sans-serif" }}
                data-node-id="146:2073"
              >
                Jumlah tamu
              </p>
              <div
                className="content-stretch flex gap-[12px] h-[28px] items-center relative shrink-0"
                data-node-id="146:2074"
              >
                <button
                  type="button"
                  onClick={() => setGuestCount(Math.max(1, guestCount - 1))}
                  className="border border-[#4a2a10] border-solid content-stretch flex items-center justify-center relative rounded-[14px] shrink-0 size-[28px] cursor-pointer"
                  data-node-id="146:2075"
                >
                  <span
                    className="text-[14px] text-[#4a2a10]"
                    style={{ fontFamily: "'Inter', sans-serif" }}
                  >
                    −
                  </span>
                </button>
                <p
                  className="font-bold leading-[normal] relative shrink-0 text-[16px] text-[#4a2a10] whitespace-nowrap"
                  style={{ fontFamily: "'Cormorant Garamond', serif" }}
                  data-node-id="146:2077"
                >
                  {guestCount}
                </p>
                <button
                  type="button"
                  onClick={() => setGuestCount(Math.min(10, guestCount + 1))}
                  className="border border-[#4a2a10] border-solid content-stretch flex items-center justify-center relative rounded-[14px] shrink-0 size-[28px] cursor-pointer"
                  data-node-id="146:2078"
                >
                  <span
                    className="text-[14px] text-[#4a2a10]"
                    style={{ fontFamily: "'Inter', sans-serif" }}
                  >
                    +
                  </span>
                </button>
              </div>
              <button
                type="button"
                onClick={() => {
                  setRsvpSent(true);
                  setTimeout(() => setRsvpSent(false), 3000);
                }}
                className="bg-[#c97f7a] hover:bg-[#b86d68] content-stretch flex h-[42px] items-center justify-center relative rounded-[21px] shrink-0 w-full cursor-pointer transition-colors"
                data-node-id="146:2080"
              >
                <p
                  className="font-semibold leading-[normal] not-italic relative shrink-0 text-[11px] text-[#efe6d8] tracking-[0.4px] whitespace-nowrap"
                  style={{ fontFamily: "'Inter', sans-serif" }}
                  data-node-id="146:2081"
                >
                  {rsvpSent ? "Konfirmasi Terkirim ✓" : "Kirim Konfirmasi"}
                </p>
              </button>
            </div>
          </section>
        </RusticGardenReveal>

        {/* ============================================================== */}
        {/* SECTION 9: PERSONAL MESSAGE (146:2082, 390 x 880)               */}
        {/* ============================================================== */}
        <RusticGardenReveal>
          <section
            className="bg-[#d9ccb9] relative w-[390px] h-[880px] overflow-hidden"
            data-node-id="146:2082"
            data-name="9 Personal Message"
          >
            <p
              className="-translate-x-1/2 absolute font-bold leading-[normal] left-[195px] text-[24px] text-[#4a2a10] text-center top-[52px] tracking-[4px] whitespace-nowrap"
              style={{ fontFamily: "'Cormorant Garamond', serif" }}
              data-node-id="146:2083"
            >
              PESAN PRIBADI
            </p>
            <div
              className="absolute h-[24px] left-[95px] top-[97px] w-[200px]"
              data-node-id="146:2084"
              data-name="line-art divider"
            >
              <img
                alt=""
                className="absolute block inset-0 max-w-none size-full"
                src="/templates/rustic-garden/line-art-divider.svg"
              />
            </div>
            <p
              className="-translate-x-1/2 absolute font-normal italic leading-[normal] left-[195px] text-[#4a2a10] text-[16px] text-center top-[138px] w-[280px]"
              style={{ fontFamily: "'Cormorant Garamond', serif" }}
              data-node-id="146:2094"
            >
              Rekam pesan suara atau video singkat untuk kedua mempelai
              (maksimal 10 detik).
            </p>

            {/* Tab SUARA / VIDEO */}
            <div
              className="absolute border border-[#4a2a10] border-solid h-[36px] left-[95px] rounded-[18px] top-[216px] w-[200px]"
              data-node-id="146:2095"
            >
              <div
                className="absolute bg-[#4a2a10] h-[32px] rounded-[16px] top-px w-[98px] transition-all duration-300"
                style={{ left: msgTab === "suara" ? 1 : 99 }}
                data-node-id="146:2096"
              />
              <button
                type="button"
                onClick={() => setMsgTab("suara")}
                className={`-translate-x-1/2 absolute font-semibold leading-[normal] left-[49px] not-italic text-[11px] text-center top-[10px] tracking-[0.88px] w-[100px] cursor-pointer transition-colors ${
                  msgTab === "suara" ? "text-[#efe6d8]" : "text-[#4a2a10]"
                }`}
                style={{ fontFamily: "'Inter', sans-serif" }}
                data-node-id="146:2097"
              >
                SUARA
              </button>
              <button
                type="button"
                onClick={() => setMsgTab("video")}
                className={`-translate-x-1/2 absolute font-semibold leading-[normal] left-[149px] not-italic text-[11px] text-center top-[10px] tracking-[0.88px] w-[100px] cursor-pointer transition-colors ${
                  msgTab === "video" ? "text-[#efe6d8]" : "text-[#4a2a10]"
                }`}
                style={{ fontFamily: "'Inter', sans-serif" }}
                data-node-id="146:2098"
              >
                VIDEO
              </button>
            </div>

            {/* Recorder Card */}
            <div
              className="absolute bg-[#efe6d8] border border-[rgba(122,90,58,0.8)] border-solid drop-shadow-[0px_6px_8px_rgba(74,41,15,0.18)] h-[430px] left-[24px] rounded-[18px] top-[276px] w-[342px]"
              data-node-id="146:2099"
            >
              {RUSTIC_GARDEN_WAVE_BARS.map((bar, idx) => {
                const isBarActive = idx < Math.round((recordSeconds / 10) * 34);
                return (
                  <div
                    key={idx}
                    className={`absolute rounded-[2px] w-[3.5px] transition-colors ${
                      isBarActive
                        ? "bg-[#4a2a10]"
                        : "bg-[rgba(122,90,58,0.3)]"
                    }`}
                    style={{
                      left: bar.left,
                      top: bar.top,
                      height: bar.height,
                    }}
                  />
                );
              })}

              <p
                className="-translate-x-1/2 absolute font-bold leading-[normal] left-[170px] text-[#4a2a10] text-[30px] text-center top-[121px] w-[342px]"
                style={{ fontFamily: "'Cormorant Garamond', serif" }}
                data-node-id="146:2134"
              >
                {`00:${String(recordSeconds).padStart(2, "0")} / 00:10`}
              </p>
              <div
                className="absolute bg-[rgba(122,90,58,0.25)] h-[3px] left-[23px] rounded-[2px] top-[179px] w-[294px]"
                data-node-id="146:2135"
              />
              <div
                className="absolute bg-[#4a2a10] h-[3px] left-[23px] rounded-[2px] top-[179px] transition-all duration-300"
                style={{ width: `${Math.round((recordSeconds / 10) * 294)}px` }}
                data-node-id="146:2136"
              />
              <button
                type="button"
                onClick={() => setIsRecording(!isRecording)}
                className={`absolute left-[132px] size-[76px] top-[205px] cursor-pointer transition-transform ${
                  isRecording ? "scale-95 animate-pulse" : "hover:scale-105"
                }`}
                data-node-id="146:2137"
              >
                <img
                  alt="Rekam"
                  className="absolute block inset-0 max-w-none size-full"
                  src="/templates/rustic-garden/btn-rekam.svg"
                />
              </button>
              <p
                className="-translate-x-1/2 absolute font-normal italic leading-[normal] left-[170px] text-[#7a5a3a] text-[14px] text-center top-[297px] w-[342px]"
                style={{ fontFamily: "'Cormorant Garamond', serif" }}
                data-node-id="146:2142"
              >
                Ketuk untuk merekam atau berhenti
              </p>
              <button
                type="button"
                onClick={() => {
                  setIsRecording(false);
                  setRecordSeconds(0);
                }}
                className="absolute border border-[#4a2a10] border-solid h-[42px] left-[23px] rounded-[21px] top-[345px] w-[140px] cursor-pointer hover:bg-[#4a2a10]/5"
                data-node-id="146:2143"
              >
                <p
                  className="-translate-x-1/2 absolute font-semibold leading-[normal] left-[69px] not-italic text-[#4a2a10] text-[12px] text-center top-[13px] w-[140px]"
                  style={{ fontFamily: "'Inter', sans-serif" }}
                  data-node-id="146:2144"
                >
                  Rekam Ulang
                </p>
              </button>
              <button
                type="button"
                onClick={() => setIsRecording(false)}
                className="absolute border border-[#4a2a10] border-solid h-[42px] left-[177px] rounded-[21px] top-[345px] w-[140px] cursor-pointer hover:bg-[#4a2a10]/5"
                data-node-id="146:2145"
              >
                <p
                  className="-translate-x-1/2 absolute font-semibold leading-[normal] left-[69px] not-italic text-[#4a2a10] text-[12px] text-center top-[13px] w-[140px]"
                  style={{ fontFamily: "'Inter', sans-serif" }}
                  data-node-id="146:2146"
                >
                  Putar
                </p>
              </button>
            </div>

            <p
              className="-translate-x-1/2 absolute font-normal italic leading-[normal] left-[195px] text-[#7a5a3a] text-[14px] text-center top-[730px] w-[280px]"
              style={{ fontFamily: "'Cormorant Garamond', serif" }}
              data-node-id="146:2147"
            >
              Terhubung dengan RSVP: pesan dikirim bersama konfirmasi kehadiran
              Anda.
            </p>
            <button
              type="button"
              onClick={() => {
                setMsgSent(true);
                setTimeout(() => setMsgSent(false), 3000);
              }}
              className="absolute bg-[#c97f7a] hover:bg-[#b86d68] h-[42px] left-[44px] rounded-[21px] top-[788px] w-[302px] cursor-pointer transition-colors"
              data-node-id="146:2148"
            >
              <p
                className="-translate-x-1/2 absolute font-semibold leading-[normal] left-[151px] not-italic text-[#efe6d8] text-[12px] text-center top-[14px] w-[302px]"
                style={{ fontFamily: "'Inter', sans-serif" }}
                data-node-id="146:2149"
              >
                {msgSent ? "Pesan & RSVP Terkirim ✓" : "Kirim Bersama RSVP"}
              </p>
            </button>
          </section>
        </RusticGardenReveal>

        {/* ============================================================== */}
        {/* SECTION 10: CLOSING - FOOTER (146:2150, 390 x 600)              */}
        {/* ============================================================== */}
        <RusticGardenReveal>
          <section
            className="bg-[#efe6d8] relative w-[390px] h-[600px] overflow-hidden"
            data-node-id="146:2150"
            data-name="10 Closing - Footer"
          >
            <div
              className="absolute h-[24px] left-[95px] top-[50px] w-[200px]"
              data-node-id="146:2151"
              data-name="line-art divider"
            >
              <img
                alt=""
                className="absolute block inset-0 max-w-none size-full"
                src="/templates/rustic-garden/line-art-divider.svg"
              />
            </div>
            <p
              className="absolute leading-[normal] left-[79px] not-italic text-[62px] text-[#4a2a10] top-[84px] whitespace-nowrap"
              style={{ fontFamily: "'Mrs Saint Delafield', cursive" }}
              data-node-id="146:2161"
            >
              Terima Kasih
            </p>
            <p
              className="-translate-x-1/2 absolute font-normal italic leading-[24px] left-[195px] text-[16px] text-[#4a2a10] text-center top-[190px] w-[300px]"
              style={{ fontFamily: "'Cormorant Garamond', serif" }}
              data-node-id="146:2162"
            >
              Merupakan kehormatan dan kebahagiaan bagi kami apabila
              Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu.
            </p>
            <p
              className="-translate-x-1/2 absolute font-normal italic leading-[normal] left-[195px] text-[#7a5a3a] text-[15px] text-center top-[278px] w-[300px]"
              style={{ fontFamily: "'Cormorant Garamond', serif" }}
              data-node-id="146:2163"
            >
              Wassalamu’alaikum Warahmatullahi Wabarakatuh
            </p>
            <p
              className="absolute leading-[normal] left-[91.5px] not-italic text-[48px] text-[#c97f7a] top-[318px] whitespace-nowrap"
              style={{ fontFamily: "'Mrs Saint Delafield', cursive" }}
              data-node-id="146:2164"
            >{`Nara & Dimas`}</p>
            <p
              className="-translate-x-1/2 absolute font-normal leading-[normal] left-[195px] not-italic text-[#7a5a3a] text-[12px] text-center top-[416px] w-[300px]"
              style={{ fontFamily: "'Inter', sans-serif" }}
              data-node-id="146:2165"
            >
              Informasi lebih lanjut: [Kontak penyelenggara]
            </p>
            <div
              className="absolute flex h-[220px] items-center justify-center left-[-34px] top-[392px] w-[147px] pointer-events-none"
              data-node-id="146:2166"
            >
              <div className="rg-peony-left flex-none">
                <div className="h-[220px] relative w-[147px]">
                  <img
                    alt=""
                    className="absolute inset-0 max-w-none object-cover pointer-events-none size-full"
                    src="/templates/rustic-garden/watercolor-peony.png"
                  />
                </div>
              </div>
            </div>
            <div
              className="absolute flex h-[220px] items-center justify-center left-[277px] top-[392px] w-[147px] pointer-events-none"
              data-node-id="146:2167"
            >
              <div className="rg-peony-right flex-none">
                <div className="h-[220px] relative w-[147px]">
                  <img
                    alt=""
                    className="absolute inset-0 max-w-none object-cover pointer-events-none size-full"
                    src="/templates/rustic-garden/watercolor-peony.png"
                  />
                </div>
              </div>
            </div>
          </section>
        </RusticGardenReveal>
      </div>
    </div>
  );
}

export default RusticGardenInvitation;
