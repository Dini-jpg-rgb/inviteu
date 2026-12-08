"use client";

import React, { useState, useEffect, useRef } from "react";

// Shared CSS Keyframes for realistic wind-blown foliage & floral animations
export function LaviciaWindStyles() {
  return (
    <style jsx global>{`
      @keyframes laviciaWindCanopy {
        0%, 100% {
          transform: rotate(0deg) skewX(0deg) scale(1);
        }
        25% {
          transform: rotate(1.3deg) skewX(1.6deg) scale(1.01);
        }
        50% {
          transform: rotate(-0.8deg) skewX(-1.2deg) scale(1.005);
        }
        75% {
          transform: rotate(1.6deg) skewX(2deg) scale(1.012);
        }
      }

      @keyframes laviciaWindStemLeft {
        0%, 100% {
          transform: rotate(0deg) translateX(0px);
        }
        30% {
          transform: rotate(4.5deg) translateX(2px);
        }
        60% {
          transform: rotate(-2.5deg) translateX(-1.5px);
        }
        85% {
          transform: rotate(3.2deg) translateX(1.5px);
        }
      }

      @keyframes laviciaWindStemRight {
        0%, 100% {
          transform: rotate(0deg) translateX(0px);
        }
        25% {
          transform: rotate(-4.2deg) translateX(-2px);
        }
        55% {
          transform: rotate(2.8deg) translateX(1.5px);
        }
        80% {
          transform: rotate(-3.5deg) translateX(-1.5px);
        }
      }

      @keyframes laviciaWindGarland {
        0%, 100% {
          transform: rotate(0deg) translateY(0px) skewX(0deg);
        }
        33% {
          transform: rotate(2.2deg) translateY(-2px) skewX(1.5deg);
        }
        66% {
          transform: rotate(-1.8deg) translateY(1.5px) skewX(-1.2deg);
        }
      }

      @keyframes laviciaWindWreath {
        0%, 100% {
          transform: rotate(0deg) scale(1);
        }
        35% {
          transform: rotate(1.8deg) scale(1.012);
        }
        70% {
          transform: rotate(-1.5deg) scale(0.995);
        }
      }

      .lavicia-wind-canopy {
        transform-origin: top center;
        animation: laviciaWindCanopy 6.5s ease-in-out infinite;
        will-change: transform;
      }

      .lavicia-wind-stem-left {
        transform-origin: bottom center;
        animation: laviciaWindStemLeft 4.8s ease-in-out infinite;
        will-change: transform;
      }

      .lavicia-wind-stem-right {
        transform-origin: bottom center;
        animation: laviciaWindStemRight 5.2s ease-in-out infinite;
        will-change: transform;
      }

      .lavicia-wind-garland {
        transform-origin: center bottom;
        animation: laviciaWindGarland 5.6s ease-in-out infinite;
        will-change: transform;
      }

      .lavicia-wind-wreath {
        transform-origin: center center;
        animation: laviciaWindWreath 6s ease-in-out infinite;
        will-change: transform;
      }

      @media (prefers-reduced-motion: reduce) {
        .lavicia-wind-canopy,
        .lavicia-wind-stem-left,
        .lavicia-wind-stem-right,
        .lavicia-wind-garland,
        .lavicia-wind-wreath {
          animation: none !important;
        }
      }
    `}</style>
  );
}

// Smooth Scroll-Reveal Wrapper
function LaviciaReveal({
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

export interface LaviciaInvitationProps {
  guestName?: string;
  defaultOpened?: boolean;
}

export function LaviciaInvitation({
  guestName = "[Nama Tamu]",
  defaultOpened = false,
}: LaviciaInvitationProps) {
  // Multi-stage Cover Prototype Animation State:
  // 0 = Proto Nadine 1 - Awal (175:1890)
  // 1 = Proto Nadine 2 - Tengah (175:1905)
  // 2 = Proto Nadine 2b - Tengah 2 (391:2)
  // 3 = Proto Nadine 3 - Akhir (175:1920)
  // 4 = Proto Nadine 4 - Membuka (175:1935)
  const [protoStage, setProtoStage] = useState<0 | 1 | 2 | 3 | 4>(0);
  const [isOpened, setIsOpened] = useState(defaultOpened);

  // Audio player state
  const [isPlaying, setIsPlaying] = useState(false);

  // Countdown state (target: Dec 31, 2026)
  const [countdown, setCountdown] = useState({
    days: 30,
    hours: 19,
    minutes: 56,
    seconds: 21,
  });

  // RSVP interactive state
  const [rsvpName, setRsvpName] = useState("");
  const [rsvpAttendance, setRsvpAttendance] = useState<"hadir" | "tidak">("hadir");
  const [guestCount, setGuestCount] = useState(2);
  const [rsvpSent, setRsvpSent] = useState(false);

  // Personal Message (Voice / Video) state
  const [msgTab, setMsgTab] = useState<"voice" | "video">("voice");
  const [isRecording, setIsRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(7);
  const [msgSent, setMsgSent] = useState(false);

  // Step through Proto 1 -> Proto 2 -> Proto 2b -> Proto 3 on mount
  useEffect(() => {
    const t1 = setTimeout(() => setProtoStage(1), 220);
    const t2 = setTimeout(() => setProtoStage(2), 750);
    const t3 = setTimeout(() => setProtoStage(3), 1250);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, []);

  // Live countdown ticker
  useEffect(() => {
    const target = new Date("2026-12-31T09:00:00+07:00").getTime();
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
    setProtoStage(4);
    setIsPlaying(true);
    setTimeout(() => {
      setIsOpened(true);
    }, 850);
  };

  const handleRsvpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setRsvpSent(true);
    setTimeout(() => setRsvpSent(false), 3000);
  };

  const waveHeights = [
    8, 38.26, 51.98, 42.67, 10.22, 39.76, 51.85, 40.99, 12.43, 41.16, 51.6,
    39.23, 14.62, 42.46, 51.21, 37.39, 16.8, 43.65, 50.7, 35.48, 18.94, 44.73,
    50.06, 33.51, 21.05, 45.69, 49.29, 31.49, 23.11, 46.54, 48.41, 29.41,
    25.12, 47.26,
  ];

  return (
    <div
      className="relative w-full max-w-[390px] mx-auto bg-[#f5f5f5] text-[#2d312b] overflow-x-hidden select-none sm:select-auto"
      style={{ fontFamily: "'EB Garamond', serif" }}
    >
      <LaviciaWindStyles />

      {/* ================================================================ */}
      {/* 1. COVER / HERO WITH PROTO 1 -> 2 -> 2b -> 3 -> 4 ANIMATION       */}
      {/* ================================================================ */}
      {!isOpened && (
        <section
          aria-label="Cover Undangan Lavicia"
          className={`relative w-[390px] max-w-full h-[836px] bg-[#f5f5f5] overflow-hidden transition-opacity duration-500 ${
            protoStage === 4 ? "opacity-95" : "opacity-100"
          }`}
        >
          {/* Top Hanging Tree Foliage (Sways in the wind) */}
          <div className="absolute inset-x-0 top-0 h-[275px] pointer-events-none overflow-hidden z-10">
            <img
              src="/templates/lavicia/cover-top-foliage.png"
              alt=""
              className="w-full h-full object-cover object-top lavicia-wind-canopy"
            />
          </div>

          {/* Kepada Yth. & [Nama Tamu] (Appears in Proto 3) */}
          <p
            className="absolute left-0 w-full text-center italic text-[15px] text-[#2d312b] transition-all duration-700 ease-out z-20"
            style={{
              fontFamily: "'EB Garamond', serif",
              top: protoStage >= 3 ? 96 : 120,
              opacity: protoStage === 3 ? 1 : 0,
            }}
          >
            Kepada Yth.
          </p>
          <p
            className="absolute left-0 w-full text-center font-bold text-[22px] text-[#2d312b] transition-all duration-700 ease-out z-20"
            style={{
              fontFamily: "'EB Garamond', serif",
              top: protoStage >= 3 ? 118 : 142,
              opacity: protoStage === 3 ? 1 : 0,
            }}
          >
            {guestName}
          </p>

          {/* THE WEDDING OF (Appears in Proto 2) */}
          <p
            className="absolute left-0 w-full text-center font-bold text-[13.935px] tracking-[0.35px] text-[#2d312b] transition-all duration-700 ease-out z-20"
            style={{
              fontFamily: "'EB Garamond', serif",
              top: protoStage >= 1 ? 215 : 239,
              opacity: protoStage >= 1 && protoStage < 4 ? 1 : 0,
            }}
          >
            THE WEDDING OF
          </p>

          {/* Central Couple Arch Photo: rises in Proto 2, expands in Proto 4 */}
          <div
            className="absolute border-[#4a5146] border-solid overflow-hidden transition-all duration-700 ease-in-out z-10"
            style={{
              left: protoStage === 4 ? -39 : 97.5,
              right: protoStage === 4 ? -39 : 97.5,
              top:
                protoStage === 0
                  ? 292
                  : protoStage === 4
                  ? 82
                  : 242,
              height: protoStage === 4 ? 698 : 290,
              borderRadius: protoStage === 4 ? 83.6 : 34.84,
              borderWidth: protoStage === 4 ? 5 : 2.09,
              opacity: protoStage >= 1 ? 1 : 0,
            }}
          >
            <img
              src="/templates/lavicia/cover-couple.jpg"
              alt="Nadine & Dimas"
              className="w-full h-full object-cover"
            />
          </div>

          {/* Left Flower Stem (Asset-8-1.png) - Appears in Proto 2 & sways in wind */}
          <div
            className="absolute pointer-events-none transition-all duration-700 ease-out z-20"
            style={{
              left: protoStage === 4 ? 28.7 : protoStage >= 1 ? 75.65 : 84.91,
              top: protoStage >= 1 ? 418 : 470,
              width: 46.3,
              height: 81.5,
              opacity: protoStage >= 1 && protoStage < 4 ? 1 : 0,
            }}
          >
            <img
              src="/templates/lavicia/floral-left.png"
              alt=""
              className="w-full h-full object-contain lavicia-wind-stem-left"
            />
          </div>

          {/* Right Flower Stem (Asset-16.png) - Appears in Proto 2b & sways in wind */}
          <div
            className="absolute pointer-events-none transition-all duration-700 ease-out z-20"
            style={{
              left: protoStage === 4 ? 301.38 : protoStage >= 2 ? 268.55 : 278.11,
              top: protoStage >= 2 ? 418 : 469,
              width: 47.8,
              height: 77.4,
              opacity: protoStage >= 2 && protoStage < 4 ? 1 : 0,
            }}
          >
            <img
              src="/templates/lavicia/floral-right.png"
              alt=""
              className="w-full h-full object-contain lavicia-wind-stem-right"
            />
          </div>

          {/* Bottom Floral Garland (Asset-18_1.png) - Appears in Proto 3 & sways in wind */}
          <div
            className="absolute pointer-events-none transition-all duration-700 ease-out z-20"
            style={{
              left: protoStage === 4 ? 25.35 : protoStage >= 3 ? 78 : 101.4,
              top: protoStage === 4 ? 475 : protoStage >= 3 ? 431 : 464,
              width: 234,
              height: 112.3,
              opacity: protoStage === 3 ? 1 : 0,
            }}
          >
            <img
              src="/templates/lavicia/floral-bottom.png"
              alt=""
              className="w-full h-full object-contain lavicia-wind-garland"
            />
          </div>

          {/* Couple Script Names: Nadine & Dimas */}
          <h1
            className="absolute left-0 w-full text-center text-[52.255px] leading-none text-[#2d312b] font-normal transition-all duration-700 ease-out z-20"
            style={{
              fontFamily: "'Tangerine', cursive",
              top: protoStage >= 1 ? 561 : 585,
              opacity: protoStage >= 1 && protoStage < 4 ? 1 : 0,
            }}
          >
            Nadine &amp; Dimas
          </h1>

          {/* Event Date: December 31st, 2024 */}
          <p
            className="absolute left-0 w-full text-center font-medium text-[13.935px] tracking-[0.35px] text-[#2d312b] transition-all duration-700 ease-out z-20"
            style={{
              fontFamily: "'EB Garamond', serif",
              top: protoStage >= 1 ? 627 : 651,
              opacity: protoStage >= 1 && protoStage < 4 ? 1 : 0,
            }}
          >
            December 31<sup className="text-[10.45px]">st</sup>, 2024
          </p>

          {/* Buka Undangan Button (Appears in Proto 3) */}
          <button
            type="button"
            onClick={handleOpenInvitation}
            className="absolute left-[110px] w-[170px] h-[44px] rounded-[22px] bg-[#2d312b] text-white text-[17px] flex items-center justify-center cursor-pointer shadow-md hover:bg-[#1f221e] active:scale-95 transition-all duration-700 ease-out z-30"
            style={{
              fontFamily: "'EB Garamond', serif",
              top: protoStage >= 3 ? 722 : 746,
              opacity: protoStage === 3 ? 1 : 0,
            }}
          >
            Buka Undangan
          </button>
        </section>
      )}

      {/* ================================================================ */}
      {/* FLOATING MUSIC TOGGLE BUTTON                                     */}
      {/* ================================================================ */}
      {isOpened && (
        <button
          type="button"
          onClick={() => setIsPlaying((p) => !p)}
          title={isPlaying ? "Matikan Musik" : "Putar Musik"}
          className="fixed bottom-5 right-5 z-50 w-10 h-10 rounded-full bg-[#2d312b]/90 border border-[#faf8f1] text-[#faf8f1] shadow-lg flex items-center justify-center cursor-pointer hover:scale-105 transition-transform"
        >
          {isPlaying ? (
            <span className="text-xs font-bold animate-pulse">♫</span>
          ) : (
            <span className="text-xs opacity-60">♪</span>
          )}
        </button>
      )}

      {/* ================================================================ */}
      {/* MAIN PAGE SECTIONS (2 to 10)                                     */}
      {/* ================================================================ */}
      <div className="w-full flex flex-col">
        {/* -------------------------------------------------------------- */}
        {/* 2. GREETING - OPENING (171:1761) - 390 x 300px                  */}
        {/* -------------------------------------------------------------- */}
        <section
          id="section-opening"
          className="relative w-full h-[300px] overflow-hidden bg-cover bg-top"
          style={{ backgroundImage: "url('/templates/lavicia/bg-texture.png')" }}
        >
          {/* Top Olive Banner: Dear, [Nama Tamu] */}
          <div className="w-full h-[38.32px] bg-[#4a5146] flex items-center justify-center">
            <p className="text-[10.45px] font-light text-[#fffffe] tracking-[0.35px] font-sans">
              Dear, {guestName}
            </p>
          </div>

          <LaviciaReveal className="flex flex-col items-center text-center px-5 pt-9">
            <h2
              className="text-[40px] leading-tight text-[#2d312b] font-normal max-w-[350px]"
              style={{ fontFamily: "'Tangerine', cursive" }}
            >
              Assalamu’alaikum Warahmatullahi Wabarakatuh
            </h2>

            <p
              className="text-[17px] font-medium leading-[1.4] text-[#2d312b] max-w-[300px] mt-4"
              style={{ fontFamily: "'EB Garamond', serif" }}
            >
              With joy in our hearts, we invite you to share in our happiness and celebrate the beginning of our new journey together.
            </p>

            <div className="w-[80px] h-px bg-[#2d312b]/35 mt-6" />
          </LaviciaReveal>
        </section>

        {/* -------------------------------------------------------------- */}
        {/* 3. EVENT INTRODUCTION - THE WEDDING OF (171:1767) - 390x1200px  */}
        {/* -------------------------------------------------------------- */}
        <section
          id="section-bride-groom"
          className="relative w-full h-[1200.57px] overflow-hidden bg-cover bg-top"
          style={{ backgroundImage: "url('/templates/lavicia/bg-texture.png')" }}
        >
          {/* Heading */}
          <h2
            className="absolute left-0 top-[34.84px] w-full text-center text-[41.8px] leading-none text-[#2d312b] font-normal z-20"
            style={{ fontFamily: "'Tangerine', cursive" }}
          >
            The Wedding Of
          </h2>

          <div
            className="absolute left-[33.5px] right-[33.5px] top-[88.5px] text-center text-[13.935px] font-medium text-black tracking-[0.35px] leading-[1.35] z-20"
            style={{ fontFamily: "'EB Garamond', serif" }}
          >
            <p>With the grace and blessing of Allah SWT, the honor of</p>
            <p>your presence is requested at the marriage of :</p>
          </div>

          {/* Bride Side Leaf (Asset-13.png) - Sways in wind */}
          <div className="absolute left-[167.76px] top-[280.63px] w-[88.6px] h-[135.1px] pointer-events-none z-10">
            <img
              src="/templates/lavicia/bride-leaf.png"
              alt=""
              className="w-full h-full object-contain lavicia-wind-stem-right"
            />
          </div>

          {/* Bride Portrait & Floral Wreath Composite (profile-nadine.png) */}
          <div className="absolute left-0 top-[22.3px] w-[390px] h-[480.6px] pointer-events-none z-10">
            <img
              src="/templates/lavicia/profile-nadine.png"
              alt="Nadine Aurellia"
              className="w-full h-full object-contain lavicia-wind-wreath"
            />
          </div>

          {/* Bride Name & Parents */}
          <div className="absolute left-[10.45px] top-[482px] z-20 text-left">
            <h3
              className="text-[52.255px] leading-[62.7px] text-[#2d312b] font-normal"
              style={{ fontFamily: "'Tangerine', cursive" }}
            >
              Nadine Aurellia
            </h3>
            <p
              className="text-[13.935px] font-medium leading-[20.9px] text-black mt-0.5"
              style={{ fontFamily: "'EB Garamond', serif" }}
            >
              Putri Pertama dari
              <br />
              Bapak Mempelai &amp; Ibu Mempelai
            </p>
            <p
              className="text-[13.935px] italic font-medium text-black mt-2 flex items-center gap-1.5"
              style={{ fontFamily: "'EB Garamond', serif" }}
            >
              <span>📷</span>
              <span>@instagram</span>
            </p>
          </div>

          {/* Giant Watermark Ampersand */}
          <div
            className="absolute left-0 top-[608.8px] w-full text-center text-[94.75px] leading-[56.85px] text-[#4a5146]/22 pointer-events-none z-10"
            style={{ fontFamily: "'Tangerine', cursive" }}
          >
            &amp;
          </div>

          {/* Groom Side Leaf (Asset-15.png) - Sways in wind */}
          <div className="absolute left-[121.17px] top-[864.05px] w-[80.8px] h-[123.2px] pointer-events-none z-10">
            <img
              src="/templates/lavicia/groom-leaf.png"
              alt=""
              className="w-full h-full object-contain lavicia-wind-stem-left"
            />
          </div>

          {/* Groom Portrait & Floral Wreath Composite (profile-dimas.png) */}
          <div className="absolute left-0 top-[608.5px] w-[390px] h-[480.6px] pointer-events-none z-10">
            <img
              src="/templates/lavicia/profile-dimas.png"
              alt="Dimas Anggara"
              className="w-full h-full object-contain lavicia-wind-wreath"
            />
          </div>

          {/* Groom Name & Parents */}
          <div className="absolute right-[10.3px] top-[1068.2px] z-20 text-right">
            <h3
              className="text-[52.255px] leading-[62.7px] text-[#2d312b] font-normal"
              style={{ fontFamily: "'Tangerine', cursive" }}
            >
              Dimas Anggara
            </h3>
            <p
              className="text-[13.935px] font-medium leading-[20.9px] text-black mt-0.5"
              style={{ fontFamily: "'EB Garamond', serif" }}
            >
              Putra Pertama dari
              <br />
              Bapak Mempelai &amp; Ibu Mempelai
            </p>
            <p
              className="text-[13.935px] italic font-medium text-black mt-2 flex items-center justify-end gap-1.5"
              style={{ fontFamily: "'EB Garamond', serif" }}
            >
              <span>📷</span>
              <span>@instagram</span>
            </p>
          </div>
        </section>

        {/* -------------------------------------------------------------- */}
        {/* 4. EVENT DETAILS: SAVE THE DATE, AKAD, RESEPSI (171:1785)       */}
        {/* -------------------------------------------------------------- */}
        <section
          id="section-event-details"
          className="relative w-full h-[1160.77px] overflow-hidden bg-cover bg-top"
          style={{ backgroundImage: "url('/templates/lavicia/bg-texture.png')" }}
        >
          {/* Save The Date Title */}
          <h2
            className="absolute left-0 top-[34.84px] w-full text-center text-[41.8px] leading-none text-[#2d312b] font-normal z-20"
            style={{ fontFamily: "'Tangerine', cursive" }}
          >
            Save The Date
          </h2>

          {/* Ornate Floral Oval Mirror Frame with Countdown (171:1787) */}
          <div
            id="section-countdown"
            className="absolute left-0 top-[79.43px] w-[390px] h-[484.93px] overflow-hidden"
          >
            <img
              src="/templates/lavicia/save-date-frame.png"
              alt=""
              className="absolute left-[2.9%] top-0 w-[94.21%] h-full object-contain pointer-events-none lavicia-wind-wreath"
            />

            {/* Date inside oval */}
            <p
              className="absolute left-0 top-[135px] w-full text-center font-medium text-[13.935px] tracking-[0.35px] text-[#2d312b]"
              style={{ fontFamily: "'EB Garamond', serif" }}
            >
              December 31<sup className="text-[10.45px]">st</sup>, 2025
            </p>

            {/* 2x2 Countdown Grid inside oval */}
            <div className="absolute left-[97.54px] right-[97.54px] top-[164.78px] grid grid-cols-2 gap-y-[14px] text-center text-[#2d312b]">
              {[
                { val: countdown.days, label: "Day" },
                { val: countdown.hours, label: "Hour" },
                { val: countdown.minutes, label: "Minute" },
                { val: countdown.seconds, label: "Second" },
              ].map((item) => (
                <div key={item.label} className="h-[55.74px] flex flex-col items-center justify-center">
                  <span className="text-[34.84px] leading-none">{item.val}</span>
                  <span className="text-[10.45px] leading-[20.9px] mt-0.5">{item.label}</span>
                </div>
              ))}
            </div>

            {/* Simpan di Kalender Button */}
            <a
              href="https://calendar.google.com/calendar/render?action=TEMPLATE&text=The+Wedding+of+Nadine+%26+Dimas"
              target="_blank"
              rel="noopener noreferrer"
              className="absolute left-[151.5px] top-[304.13px] w-[87px] h-[23px] rounded-[34.84px] bg-[#2d312b] border border-white text-white text-[7.66px] flex items-center justify-center hover:bg-[#1f221e] transition-colors"
            >
              Simpan di Kalender
            </a>
          </div>

          {/* Lower Half: Akad Nikah & Resepsi with Hanging Foliage (171:1808) */}
          <div className="absolute left-0 top-[578.29px] w-[390px] h-[582.47px] overflow-hidden">
            <img
              src="/templates/lavicia/event-bg.png"
              alt=""
              className="absolute inset-0 w-full h-full object-cover opacity-80 pointer-events-none"
            />
            {/* Hanging side foliage swaying in the breeze */}
            <div className="absolute left-0 top-[26.44%] w-full h-[47.12%] pointer-events-none overflow-hidden">
              <img
                src="/templates/lavicia/cover-top-foliage.png"
                alt=""
                className="w-full h-full object-cover lavicia-wind-canopy"
              />
            </div>

            {/* Akad Nikah Block */}
            <div className="relative z-10 flex flex-col items-center text-center pt-[41.8px]">
              <h3
                className="text-[38.32px] leading-none text-[#2d312b] font-normal"
                style={{ fontFamily: "'Tangerine', cursive" }}
              >
                Akad Nikah
              </h3>
              <p className="text-[13.935px] leading-[18.1px] text-[#2d312b] mt-2">
                Sabtu,
                <br />
                30 Desember 2024
              </p>
              <p className="text-[13.935px] leading-[18.1px] text-[#2d312b] mt-1">
                09.00 - 12.00
              </p>
              <p className="text-[13.935px] font-medium leading-[16.7px] text-[#2d312b] mt-3">
                Ballroom Hotel Grand Dafam Q
              </p>
              <p className="text-[13.935px] italic leading-[20.9px] text-[#2d312b] mt-1">
                Jln. Gatot Subroto
              </p>
              <a
                href="#section-location"
                className="mt-3 w-[110px] h-[29px] rounded-[34.84px] bg-[#2d312b] border border-white text-white text-[13.935px] flex items-center justify-center hover:bg-[#1f221e] transition-colors"
              >
                Show Location
              </a>
            </div>

            {/* Resepsi Block */}
            <div className="relative z-10 flex flex-col items-center text-center pt-[55px]">
              <h3
                className="text-[38.32px] leading-none text-[#2d312b] font-normal"
                style={{ fontFamily: "'Tangerine', cursive" }}
              >
                Resepsi
              </h3>
              <p className="text-[13.935px] leading-[18.1px] text-[#2d312b] mt-2">
                Sabtu,
                <br />
                30 Desember 2024
              </p>
              <p className="text-[13.935px] leading-[18.1px] text-[#2d312b] mt-1">
                09.00 - 12.00
              </p>
              <p className="text-[13.935px] font-medium leading-[16.7px] text-[#2d312b] mt-3">
                Ballroom Hotel Grand Dafam Q
              </p>
              <p className="text-[13.935px] italic leading-[20.9px] text-[#2d312b] mt-1">
                Jln. Gatot Subroto
              </p>
              <a
                href="#section-location"
                className="mt-3 w-[110px] h-[29px] rounded-[34.84px] bg-[#2d312b] border border-white text-white text-[13.935px] flex items-center justify-center hover:bg-[#1f221e] transition-colors"
              >
                Show Location
              </a>
            </div>
          </div>
        </section>

        {/* -------------------------------------------------------------- */}
        {/* 5. EVENT AGENDA / RUNDOWN (175:1745) - 390 x 640px              */}
        {/* -------------------------------------------------------------- */}
        <section
          id="section-rundown"
          className="relative w-full h-[640px] overflow-hidden bg-cover bg-top"
          style={{ backgroundImage: "url('/templates/lavicia/bg-texture.png')" }}
        >
          <LaviciaReveal className="relative w-full h-full">
            <h2
              className="absolute left-0 top-[44px] w-full text-center text-[60px] leading-none text-[#2d312b] font-normal"
              style={{ fontFamily: "'Tangerine', cursive" }}
            >
              Rundown
            </h2>
            <p className="absolute left-0 top-[122px] w-full text-center italic text-[17px] text-[#2d312b]">
              The flow of our special day
            </p>

            {/* Vertical Timeline Line */}
            <div className="absolute left-[141px] top-[204px] w-[1px] h-[336px] bg-[#2d312b]/35" />

            {[
              { time: "08.30", title: "Guest Arrival", desc: "Registration and welcome", top: 190, active: true },
              { time: "09.00", title: "Akad Nikah", desc: "Ballroom Hotel Grand Dafam Q", top: 274, active: false },
              { time: "10.30", title: "Family Photo Session", desc: "With family and relatives", top: 358, active: false },
              { time: "11.00", title: "Reception Begins", desc: "Ballroom Hotel Grand Dafam Q", top: 442, active: false },
              { time: "12.00", title: "Closing", desc: "Prayers and thank you", top: 526, active: false },
            ].map((item, idx) => (
              <React.Fragment key={idx}>
                <p
                  className="absolute left-[24px] w-[100px] text-right font-medium text-[21px] text-[#2d312b]"
                  style={{ top: item.top }}
                >
                  {item.time}
                </p>
                <div
                  className="absolute left-[135px] w-[12px] h-[12px]"
                  style={{ top: item.top + 8 }}
                >
                  <img
                    src={
                      item.active
                        ? "/templates/lavicia/timeline-dot-active.svg"
                        : "/templates/lavicia/timeline-dot.svg"
                    }
                    alt=""
                    className="w-full h-full block"
                  />
                </div>
                <div className="absolute left-[164px] w-[210px] text-left" style={{ top: item.top - 2 }}>
                  <p className="font-bold text-[21px] text-[#2d312b] leading-tight">{item.title}</p>
                  <p className="italic text-[16px] text-[#2d312b]/80 leading-snug mt-0.5">{item.desc}</p>
                </div>
              </React.Fragment>
            ))}
          </LaviciaReveal>
        </section>

        {/* -------------------------------------------------------------- */}
        {/* 6. LOCATION - MAP (175:1769) - 390 x 660px                      */}
        {/* -------------------------------------------------------------- */}
        <section
          id="section-location"
          className="relative w-full h-[660px] overflow-hidden bg-cover bg-top"
          style={{ backgroundImage: "url('/templates/lavicia/bg-texture.png')" }}
        >
          <LaviciaReveal className="relative w-full h-full flex flex-col items-center text-center">
            <h2
              className="mt-[44px] text-[60px] leading-none text-[#2d312b] font-normal"
              style={{ fontFamily: "'Tangerine', cursive" }}
            >
              Location
            </h2>

            <div className="w-[342px] h-[240px] mt-[26px] relative">
              <img
                src="/templates/lavicia/map-placeholder.svg"
                alt="Map Location"
                className="w-full h-full object-contain"
              />
            </div>

            <h3 className="font-bold text-[22px] text-[#2d312b] mt-6">
              Ballroom Hotel Grand Dafam Q
            </h3>
            <p className="italic text-[18px] text-[#2d312b] mt-1">
              Jln. Gatot Subroto
            </p>
            <p className="italic text-[16px] text-[#2d312b]/80 max-w-[280px] mt-2">
              Akad Nikah and Resepsi are held at the same venue
            </p>

            <a
              href="https://maps.google.com/?q=Ballroom+Hotel+Grand+Dafam+Q+Jln.+Gatot+Subroto"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 w-[200px] h-[46px] rounded-[23px] bg-[#2d312b] text-white text-[17px] flex items-center justify-center hover:bg-[#1f221e] transition-colors"
            >
              Open Google Maps
            </a>
          </LaviciaReveal>
        </section>

        {/* -------------------------------------------------------------- */}
        {/* 7. GALLERY - PORTRAITS OF US (175:1791) - 390 x 1460px          */}
        {/* -------------------------------------------------------------- */}
        <section
          id="section-gallery"
          className="relative w-full h-[1460px] overflow-hidden bg-cover bg-top"
          style={{ backgroundImage: "url('/templates/lavicia/bg-texture.png')" }}
        >
          <h2
            className="absolute left-0 top-[40px] w-full text-center text-[60px] leading-none text-[#2d312b] font-normal"
            style={{ fontFamily: "'Tangerine', cursive" }}
          >
            Portraits of Us
          </h2>

          {/* Video Card (175:1793) */}
          <div className="absolute left-[24px] top-[130px] w-[342px] h-[196px] rounded-[14px] border-4 border-[#faf8f1] shadow-[0px_5px_14px_rgba(51,51,38,0.2)] overflow-hidden group cursor-pointer">
            <img
              src="/templates/lavicia/video-thumb.png"
              alt="Wedding Video"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
            <div className="absolute inset-0 bg-black/25 flex items-center justify-center">
              <div className="relative w-[60px] h-[60px] flex items-center justify-center group-hover:scale-110 transition-transform">
                <img
                  src="/templates/lavicia/play-circle.svg"
                  alt=""
                  className="absolute inset-0 w-full h-full"
                />
                <img
                  src="/templates/lavicia/play-triangle.svg"
                  alt=""
                  className="w-[20px] h-[24px] ml-1 relative z-10"
                />
              </div>
            </div>
          </div>

          {/* Staggered 8-Photo Polaroid Grid matching Figma coordinates */}
          {[
            { src: "/templates/lavicia/foto-1.png", left: 24, top: 346 },
            { src: "/templates/lavicia/foto-2.png", left: 201, top: 376 },
            { src: "/templates/lavicia/foto-3.png", left: 24, top: 605.5 },
            { src: "/templates/lavicia/foto-4.png", left: 201, top: 635.5 },
            { src: "/templates/lavicia/foto-5.png", left: 24, top: 865 },
            { src: "/templates/lavicia/foto-6.png", left: 201, top: 895 },
            { src: "/templates/lavicia/foto-7.png", left: 24, top: 1124.5 },
            { src: "/templates/lavicia/foto-8.png", left: 201, top: 1154.5 },
          ].map((photo, idx) => (
            <div
              key={idx}
              style={{ left: photo.left, top: photo.top }}
              className="absolute w-[165px] h-[247px] border-4 border-[#faf8f1] rounded-[4px] shadow-[0px_5px_14px_rgba(51,51,38,0.2)] overflow-hidden transition-transform duration-500 hover:scale-[1.03]"
            >
              <img
                src={photo.src}
                alt={`Portraits of Us ${idx + 1}`}
                className="w-full h-full object-cover"
              />
            </div>
          ))}
        </section>

        {/* -------------------------------------------------------------- */}
        {/* 8. RSVP (175:1805) - 390 x 600px                                */}
        {/* -------------------------------------------------------------- */}
        <section
          id="section-rsvp"
          className="relative w-full h-[600px] overflow-hidden bg-cover bg-top px-[24px] pt-[44px]"
          style={{ backgroundImage: "url('/templates/lavicia/bg-texture.png')" }}
        >
          <LaviciaReveal>
            <h2
              className="text-center text-[64px] leading-none text-[#2d312b] font-normal"
              style={{ fontFamily: "'Tangerine', cursive" }}
            >
              RSVP
            </h2>
            <p className="text-center italic text-[17px] text-[#2d312b] mt-2">
              Kindly confirm your attendance
            </p>

            <form onSubmit={handleRsvpSubmit} className="mt-6 space-y-4">
              <input
                type="text"
                required
                value={rsvpName}
                onChange={(e) => setRsvpName(e.target.value)}
                placeholder="Your name"
                className="w-full h-[46px] rounded-[6px] bg-white/70 border border-[#2d312b]/30 px-[15px] text-[17px] text-[#2d312b] placeholder:text-[#2d312b]/55 focus:outline-none"
              />

              <div>
                <p className="text-[17px] text-[#2d312b] mb-2">Attendance Confirmation</p>
                <div className="flex items-center justify-between gap-[12px]">
                  <button
                    type="button"
                    onClick={() => setRsvpAttendance("hadir")}
                    className={`w-[165px] h-[44px] rounded-[6px] text-[17px] cursor-pointer transition-colors ${
                      rsvpAttendance === "hadir"
                        ? "bg-[#2d312b] text-white"
                        : "bg-transparent border border-[#2d312b]/50 text-[#2d312b]"
                    }`}
                  >
                    Excited to Attend
                  </button>
                  <button
                    type="button"
                    onClick={() => setRsvpAttendance("tidak")}
                    className={`w-[165px] h-[44px] rounded-[6px] text-[17px] cursor-pointer transition-colors ${
                      rsvpAttendance === "tidak"
                        ? "bg-[#2d312b] text-white"
                        : "bg-transparent border border-[#2d312b]/50 text-[#2d312b]"
                    }`}
                  >
                    Unable to Attend
                  </button>
                </div>
              </div>

              <div>
                <p className="text-[17px] text-[#2d312b] mb-2">Number of guests</p>
                <div className="w-full h-[46px] rounded-[6px] bg-white/70 border border-[#2d312b]/30 flex items-center justify-center gap-8 text-[22px] font-medium text-[#2d312b]">
                  <button
                    type="button"
                    onClick={() => setGuestCount((c) => Math.max(1, c - 1))}
                    className="px-3 cursor-pointer hover:opacity-70"
                  >
                    −
                  </button>
                  <span>{guestCount}</span>
                  <button
                    type="button"
                    onClick={() => setGuestCount((c) => Math.min(10, c + 1))}
                    className="px-3 cursor-pointer hover:opacity-70"
                  >
                    +
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="w-full h-[48px] rounded-[24px] bg-[#2d312b] text-white font-bold text-[17px] cursor-pointer hover:bg-[#1f221e] transition-colors mt-2"
              >
                {rsvpSent ? "✓ Attendance Confirmed" : "Send"}
              </button>
            </form>

            <p className="text-center italic text-[16px] text-[#2d312b]/80 max-w-[290px] mx-auto mt-5">
              You can also leave a short voice or video message below.
            </p>
          </LaviciaReveal>
        </section>

        {/* -------------------------------------------------------------- */}
        {/* 9. PERSONAL MESSAGE (175:1821) - 390 x 880px                    */}
        {/* -------------------------------------------------------------- */}
        <section
          id="section-voice-note"
          className="relative w-full h-[880px] overflow-hidden bg-cover bg-top px-[24px] pt-[40px]"
          style={{ backgroundImage: "url('/templates/lavicia/bg-texture.png')" }}
        >
          <LaviciaReveal className="flex flex-col items-center text-center">
            <h2
              className="text-[56px] leading-none text-[#2d312b] font-normal"
              style={{ fontFamily: "'Tangerine', cursive" }}
            >
              Personal Message
            </h2>
            <p className="italic text-[17px] leading-[1.3] text-[#2d312b] max-w-[290px] mt-3">
              Record a short voice or video message for the couple (maximum 10 seconds).
            </p>

            {/* Voice / Video Toggle Pill */}
            <div className="mt-6 w-[200px] h-[40px] rounded-[20px] border border-[#2d312b]/50 p-0.5 flex items-center">
              <button
                type="button"
                onClick={() => setMsgTab("voice")}
                className={`flex-1 h-[36px] rounded-[18px] text-[17px] cursor-pointer transition-colors ${
                  msgTab === "voice" ? "bg-[#2d312b] text-white" : "text-[#2d312b]"
                }`}
              >
                Voice
              </button>
              <button
                type="button"
                onClick={() => setMsgTab("video")}
                className={`flex-1 h-[36px] rounded-[18px] text-[17px] cursor-pointer transition-colors ${
                  msgTab === "video" ? "bg-[#2d312b] text-white" : "text-[#2d312b]"
                }`}
              >
                Video
              </button>
            </div>

            {/* Recorder Card (175:1828) */}
            <div className="mt-6 w-[342px] h-[430px] rounded-[22px] bg-white/62 border border-[#2d312b]/30 shadow-[0px_5px_7px_rgba(51,51,38,0.2)] p-6 flex flex-col items-center justify-between">
              {/* Waveform Bars */}
              <div className="flex items-center justify-center gap-[5.2px] h-[60px] mt-3">
                {waveHeights.map((h, i) => {
                  const activeBar = i < Math.round((recordSeconds / 10) * waveHeights.length);
                  return (
                    <div
                      key={i}
                      style={{ height: `${h}px` }}
                      className={`w-[3.5px] rounded-[2px] transition-all duration-300 ${
                        activeBar ? "bg-[#2d312b]" : "bg-[#2d312b]/28"
                      } ${isRecording ? "animate-pulse" : ""}`}
                    />
                  );
                })}
              </div>

              {/* Timer */}
              <p className="text-[36px] font-medium text-[#2d312b] leading-none">
                00:{String(recordSeconds).padStart(2, "0")} / 00:10
              </p>

              {/* Progress Bar */}
              <div className="w-[294px] h-[3px] bg-[#2d312b]/20 rounded-[2px] overflow-hidden">
                <div
                  className="h-full bg-[#2d312b] transition-all duration-300"
                  style={{ width: `${(recordSeconds / 10) * 100}%` }}
                />
              </div>

              {/* Mic Button */}
              <button
                type="button"
                onClick={() => {
                  if (!isRecording && recordSeconds >= 10) setRecordSeconds(0);
                  setIsRecording((r) => !r);
                }}
                className={`w-[80px] h-[80px] rounded-full flex items-center justify-center cursor-pointer transition-transform hover:scale-105 ${
                  isRecording ? "ring-4 ring-[#2d312b]/30 animate-pulse" : ""
                }`}
              >
                <img src="/templates/lavicia/btn-rekam.svg" alt="Record" className="w-full h-full" />
              </button>

              <p className="italic text-[17px] text-[#2d312b]/85">
                {isRecording ? "Recording... Tap to stop" : "Tap to record or stop"}
              </p>

              {/* Re-record & Play Buttons */}
              <div className="flex items-center justify-between w-full gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setIsRecording(false);
                    setRecordSeconds(0);
                  }}
                  className="flex-1 h-[44px] rounded-[22px] border border-[#2d312b]/50 text-[17px] text-[#2d312b] cursor-pointer hover:bg-[#2d312b]/5"
                >
                  Re-record
                </button>
                <button
                  type="button"
                  onClick={() => setIsRecording(false)}
                  className="flex-1 h-[44px] rounded-[22px] border border-[#2d312b]/50 text-[17px] text-[#2d312b] cursor-pointer hover:bg-[#2d312b]/5"
                >
                  Play
                </button>
              </div>
            </div>

            <p className="italic text-[16px] text-[#2d312b]/85 max-w-[290px] mt-5">
              Linked to RSVP: your message is sent together with your attendance confirmation.
            </p>

            <button
              type="button"
              onClick={() => {
                setMsgSent(true);
                setTimeout(() => setMsgSent(false), 3000);
              }}
              className="mt-4 w-[342px] h-[48px] rounded-[24px] bg-[#2d312b] text-white font-bold text-[17px] cursor-pointer hover:bg-[#1f221e] transition-colors"
            >
              {msgSent ? "✓ Sent with RSVP" : "Send with RSVP"}
            </button>
          </LaviciaReveal>
        </section>

        {/* -------------------------------------------------------------- */}
        {/* 10. CLOSING - FOOTER (175:1879) - 390 x 617.35px                */}
        {/* -------------------------------------------------------------- */}
        <section
          id="section-closing"
          className="relative w-full h-[617.35px] overflow-hidden bg-cover bg-top"
          style={{ backgroundImage: "url('/templates/lavicia/bg-texture.png')" }}
        >
          {/* Surrounding Botanical Foliage & Flowers (Sways in the wind) */}
          <div className="absolute inset-0 pointer-events-none z-20 overflow-hidden">
            <img
              src="/templates/lavicia/closing-foliage.png"
              alt=""
              className="absolute left-0 top-[-12.31%] w-full h-[112.31%] max-w-none object-cover lavicia-wind-canopy"
            />
          </div>

          <div className="relative z-10 flex flex-col items-center text-center pt-[91px]">
            <p className="text-[13.935px] text-[#2d312b] leading-[18.1px]">
              Thank You
            </p>
            <h2
              className="text-[41.8px] leading-none text-[#2d312b] font-normal mt-1"
              style={{ fontFamily: "'Tangerine', cursive" }}
            >
              Nadine &amp; Dimas
            </h2>

            {/* Central Arched Closing Photo (175:1884) */}
            <div className="mt-5 w-[210px] h-[312.8px] rounded-[34.84px] border-[2.09px] border-[#4a5146] overflow-hidden shadow-md">
              <img
                src="/templates/lavicia/closing-couple.jpg"
                alt="Nadine & Dimas"
                className="w-full h-full object-cover"
              />
            </div>

            <p className="italic text-[17px] text-[#2d312b] max-w-[350px] mt-5">
              Wassalamu’alaikum Warahmatullahi Wabarakatuh
            </p>
            <p className="text-[14px] text-[#2d312b]/85 mt-1">
              For more information: [Organizer contact]
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
