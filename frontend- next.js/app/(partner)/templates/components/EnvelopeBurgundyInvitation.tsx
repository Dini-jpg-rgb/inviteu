"use client";

import React, { useState, useEffect, useRef } from "react";

// Shared CSS Keyframes for gentle floral & butterfly motion in Envelope Burgundy
export function EnvelopeBurgundyMotionStyles() {
  return (
    <style jsx global>{`
      @keyframes ebFlowerSwayRight {
        0%, 100% {
          transform: translateY(-50%) rotate(0deg) scale(1);
        }
        35% {
          transform: translateY(calc(-50% - 2px)) rotate(-2.2deg) scale(1.015);
        }
        70% {
          transform: translateY(calc(-50% + 1.5px)) rotate(1.6deg) scale(0.995);
        }
      }

      @keyframes ebFlowerSwayLeft {
        0%, 100% {
          transform: translateY(-50%) rotate(0deg) scale(1);
        }
        35% {
          transform: translateY(calc(-50% + 1.5px)) rotate(2.4deg) scale(1.015);
        }
        70% {
          transform: translateY(calc(-50% - 2px)) rotate(-1.8deg) scale(0.995);
        }
      }

      @keyframes ebFlowerFloat {
        0%, 100% {
          transform: rotate(0deg) translateY(0px);
        }
        50% {
          transform: rotate(-2deg) translateY(-3px);
        }
      }

      @keyframes ebButterflyFlutterA {
        0%, 100% {
          transform: translateY(-50%) translate(0px, 0px) rotate(0deg) scaleX(1);
        }
        25% {
          transform: translateY(-50%) translate(2px, -3.5px) rotate(3deg) scaleX(0.93);
        }
        50% {
          transform: translateY(-50%) translate(-1px, -1.5px) rotate(-1.5deg) scaleX(1.02);
        }
        75% {
          transform: translateY(-50%) translate(1.5px, -4px) rotate(2.2deg) scaleX(0.95);
        }
      }

      @keyframes ebButterflyFlutterB {
        0%, 100% {
          transform: translateY(-50%) translate(0px, 0px) rotate(0deg) scaleX(1);
        }
        30% {
          transform: translateY(-50%) translate(-2.5px, -3px) rotate(-3deg) scaleX(0.92);
        }
        60% {
          transform: translateY(-50%) translate(1.5px, -1px) rotate(2deg) scaleX(1.02);
        }
        85% {
          transform: translateY(-50%) translate(-1px, -3.5px) rotate(-2deg) scaleX(0.95);
        }
      }

      @keyframes ebButterflyPlain {
        0%, 100% {
          transform: translate(0px, 0px) rotate(0deg) scaleX(1);
        }
        30% {
          transform: translate(1.5px, -3px) rotate(2.8deg) scaleX(0.93);
        }
        65% {
          transform: translate(-1.5px, -1.5px) rotate(-2.2deg) scaleX(1.02);
        }
      }

      .eb-flower-right {
        transform-origin: center top;
        animation: ebFlowerSwayRight 5.6s ease-in-out infinite;
        will-change: transform;
      }

      .eb-flower-left {
        transform-origin: center top;
        animation: ebFlowerSwayLeft 6.1s ease-in-out infinite;
        will-change: transform;
      }

      .eb-flower-float {
        transform-origin: top right;
        animation: ebFlowerFloat 5.5s ease-in-out infinite;
        will-change: transform;
      }

      .eb-butterfly-a {
        transform-origin: center center;
        animation: ebButterflyFlutterA 4.2s ease-in-out infinite;
        will-change: transform;
      }

      .eb-butterfly-b {
        transform-origin: center center;
        animation: ebButterflyFlutterB 4.7s ease-in-out infinite;
        will-change: transform;
      }

      .eb-butterfly-plain {
        transform-origin: center center;
        animation: ebButterflyPlain 4.4s ease-in-out infinite;
        will-change: transform;
      }

      @media (prefers-reduced-motion: reduce) {
        .eb-flower-right,
        .eb-flower-left,
        .eb-flower-float,
        .eb-butterfly-a,
        .eb-butterfly-b,
        .eb-butterfly-plain {
          animation: none !important;
        }
      }
    `}</style>
  );
}

// Smooth Scroll-Reveal Wrapper
function EnvelopeBurgundyReveal({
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

export interface EnvelopeBurgundyInvitationProps {
  guestName?: string;
  defaultOpened?: boolean;
}

export const ENVELOPE_BURGUNDY_WAVE_BARS = [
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

export function EnvelopeBurgundyInvitation({
  guestName = "[Nama Tamu]",
  defaultOpened = false,
}: EnvelopeBurgundyInvitationProps) {
  // Multi-stage Cover Prototype Animation State:
  // 0 = Proto Elyana 1 - Awal (244:1745)
  // 1 = Proto Elyana 2 - Tengah (244:1764)
  // 2 = Proto Elyana 3 - Akhir / Klik Buka Undangan (244:1783)
  // 3 = Proto Elyana 4 - Membuka (244:1802)
  const [protoStage, setProtoStage] = useState<0 | 1 | 2 | 3>(0);
  const [isOpened, setIsOpened] = useState(defaultOpened);

  // Audio player state
  const [isPlaying, setIsPlaying] = useState(false);

  // Countdown state (target: Dec 31, 2026)
  const [countdown, setCountdown] = useState({
    days: 60,
    hours: 3,
    minutes: 35,
    seconds: 27,
  });

  // RSVP interactive state
  const [rsvpName, setRsvpName] = useState("");
  const [rsvpStatus, setRsvpStatus] = useState<"hadir" | "tidak" | "ragu">("hadir");
  const [guestCount, setGuestCount] = useState(2);
  const [rsvpSent, setRsvpSent] = useState(false);

  // Personal Message (Suara / Video) state
  const [msgTab, setMsgTab] = useState<"suara" | "video">("suara");
  const [isRecording, setIsRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(7);
  const [msgSent, setMsgSent] = useState(false);

  // Step through Proto 1 -> Proto 2 -> Proto 3 on mount
  useEffect(() => {
    const t1 = setTimeout(() => setProtoStage(1), 200);
    const t2 = setTimeout(() => setProtoStage(2), 950);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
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
    setProtoStage(3);
    setIsPlaying(true);
    setTimeout(() => {
      setIsOpened(true);
    }, 900);
  };

  return (
    <div
      className="relative w-full max-w-[390px] mx-auto bg-[#fff1f1] text-[#212529] overflow-x-hidden select-none sm:select-auto"
      style={{ fontFamily: "'DM Sans', sans-serif" }}
    >
      <EnvelopeBurgundyMotionStyles />

      {/* ================================================================ */}
      {/* 1. COVER / HERO WITH PROTO 1 -> 2 -> 3 -> 4 SMART ANIMATE         */}
      {/* ================================================================ */}
      {!isOpened && (
        <section
          aria-label="Cover Undangan Envelope Burgundy"
          data-node-id="244:1783"
          className="bg-[#fff1f1] relative w-[390px] max-w-full h-[800px] overflow-hidden"
        >
          <div
            className="absolute bg-[#fff1f1] h-[1170px] left-0 right-0 top-[-150px]"
            data-node-id="244:1784"
          >
            {/* Heading 2 -> The Wedding of */}
            <div
              className="-translate-y-1/2 absolute flex flex-col font-medium h-[21.45px] justify-center leading-[0] left-[128.19px] right-[127.9px] text-[#202020] text-[21.45px] text-center transition-all duration-700 ease-out"
              style={{
                fontFamily: "'Cormorant Infant', serif",
                top:
                  protoStage === 0
                    ? "calc(50% - 336.7px)"
                    : "calc(50% - 360.7px)",
                opacity: protoStage === 1 || protoStage === 2 ? 1 : 0,
              }}
              data-node-id="244:1785"
            >
              <p className="leading-[21.45px]">The Wedding of</p>
            </div>

            {/* Heading 2 -> Elyana & Syahril */}
            <div
              className="-translate-y-1/2 absolute flex flex-col h-[32.175px] justify-center leading-[0] left-[91.24px] not-italic right-[90.89px] text-[#9e5252] text-[32.175px] text-center transition-all duration-700 ease-out"
              style={{
                fontFamily: "'Alex Brush', cursive",
                top:
                  protoStage === 0
                    ? "calc(50% - 300.14px)"
                    : "calc(50% - 324.14px)",
                opacity: protoStage === 1 || protoStage === 2 ? 1 : 0,
              }}
              data-node-id="244:1786"
            >
              <p className="leading-[32.175px]">{`Elyana & Syahril`}</p>
            </div>

            {/* Back Envelope Flap (envelope-blush-envelope1.webp) */}
            <div
              className="-translate-y-1/2 absolute aspect-[376/399.5] left-[11.7px] right-[11.7px] transition-all duration-700 ease-in-out"
              style={{
                top:
                  protoStage === 0
                    ? "calc(50% - 24.05px)"
                    : protoStage === 3
                    ? "calc(50% + 5.95px)"
                    : "calc(50% - 84.05px)",
                opacity: protoStage === 1 || protoStage === 2 ? 1 : 0,
              }}
              data-node-id="244:1787"
            >
              <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <img
                  alt=""
                  className="absolute left-0 max-w-none size-full top-0"
                  src="/templates/envelope-burgundy/envelope1.png"
                />
              </div>
            </div>

            {/* Tilted Polaroid Couple Photo inside Envelope */}
            <div
              className="-translate-y-1/2 absolute flex items-center justify-center transition-all duration-700 ease-in-out"
              style={{
                containerType: "size",
                left: protoStage === 3 ? "20.36px" : "69.69px",
                right: protoStage === 3 ? "-18.8px" : "69.7px",
                top:
                  protoStage <= 1
                    ? "calc(50% - 38.15px)"
                    : protoStage === 2
                    ? "calc(50% - 118.15px)"
                    : "calc(50% - 226.88px)",
                aspectRatio:
                  protoStage === 3
                    ? "388.44496068921217 / 467.47444993731733"
                    : "250.60964840555425 / 301.5964248270966",
                opacity: protoStage >= 2 ? 1 : 0,
              }}
              data-node-id="244:1788"
            >
              <div className="-rotate-18 flex-none h-[hypot(31.9145cqw,81.6176cqh)] w-[hypot(68.0855cqw,-18.3824cqh)]">
                <div
                  className="border-solid border-white relative size-full shadow-md transition-all duration-700"
                  style={{
                    borderTopWidth: protoStage === 3 ? 7.556 : 4.875,
                    borderLeftWidth: protoStage === 3 ? 7.556 : 4.875,
                    borderRightWidth: protoStage === 3 ? 7.556 : 4.875,
                    borderBottomWidth: protoStage === 3 ? 64.984 : 41.925,
                  }}
                >
                  <div className="absolute inset-0 overflow-hidden pointer-events-none">
                    <img
                      alt="Elyana & Syahril"
                      className="absolute left-0 max-w-none size-full top-0 object-cover"
                      src="/templates/envelope-burgundy/couple-photo.png"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Front Envelope Pocket & Wax Seal (envelope-blush-envelope2.webp) */}
            <div
              className="-translate-y-1/2 absolute aspect-[376/201.58999633789062] left-[11.7px] right-[11.7px] transition-all duration-700 ease-in-out"
              style={{
                top:
                  protoStage === 0
                    ? "calc(50% + 72.43px)"
                    : protoStage === 3
                    ? "calc(50% + 102.43px)"
                    : "calc(50% + 12.43px)",
                opacity: protoStage === 1 || protoStage === 2 ? 1 : 0,
              }}
              data-node-id="244:1789"
            >
              <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <img
                  alt=""
                  className="absolute left-0 max-w-none size-full top-0"
                  src="/templates/envelope-burgundy/envelope2.png"
                />
              </div>
            </div>

            {/* Right Floral Cluster */}
            <div
              className="eb-flower-right absolute aspect-[132/165.1300048828125] top-[calc(50%-61.39px)] transition-all duration-700 ease-out"
              style={{
                left: protoStage === 0 ? "307.15px" : "267.15px",
                right: protoStage === 0 ? "-45.85px" : "-5.85px",
                opacity: protoStage === 1 || protoStage === 2 ? 1 : 0,
              }}
              data-node-id="244:1790"
            >
              <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <img
                  alt=""
                  className="absolute left-0 max-w-none size-full top-0"
                  src="/templates/envelope-burgundy/flower.png"
                />
              </div>
            </div>

            {/* Left Floral Cluster */}
            <div
              className="eb-flower-left absolute aspect-[132/165.1300048828125] top-[calc(50%+83.84px)] transition-all duration-700 ease-out"
              style={{
                left: protoStage === 0 ? "-73.15px" : "-33.15px",
                right: protoStage === 0 ? "334.45px" : "294.45px",
                opacity: protoStage === 1 || protoStage === 2 ? 1 : 0,
              }}
              data-node-id="244:1791"
            >
              <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <img
                  alt=""
                  className="absolute left-0 max-w-none size-full top-0"
                  src="/templates/envelope-burgundy/flower.png"
                />
              </div>
            </div>

            {/* Left Butterfly */}
            <div
              className="eb-butterfly-a absolute aspect-[80/53.61000061035156] left-[35.1px] right-[276.9px] transition-all duration-700 ease-out"
              style={{
                top:
                  protoStage === 0
                    ? "calc(50% + 17.9px)"
                    : "calc(50% - 6.1px)",
                opacity: protoStage === 1 || protoStage === 2 ? 1 : 0,
              }}
              data-node-id="244:1792"
            >
              <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <img
                  alt=""
                  className="absolute left-0 max-w-none size-full top-0"
                  src="/templates/envelope-burgundy/butterfly.png"
                />
              </div>
            </div>

            {/* Right Butterfly */}
            <div
              className="eb-butterfly-b absolute aspect-[80/53.61000061035156] left-[245.7px] right-[66.3px] transition-all duration-700 ease-out"
              style={{
                top:
                  protoStage === 0
                    ? "calc(50% - 11.96px)"
                    : "calc(50% - 35.96px)",
                opacity: protoStage === 1 || protoStage === 2 ? 1 : 0,
              }}
              data-node-id="244:1793"
            >
              <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <img
                  alt=""
                  className="absolute left-0 max-w-none size-full top-0"
                  src="/templates/envelope-burgundy/butterfly.png"
                />
              </div>
            </div>

            {/* Kepada Yth: */}
            <div
              className="-translate-y-1/2 absolute flex flex-col font-normal h-[13.65px] justify-center leading-[0] left-[157.83px] right-[157.53px] text-[#212529] text-[13.65px] text-center transition-all duration-700 ease-out"
              style={{
                fontFamily: "'DM Sans', sans-serif",
                top:
                  protoStage >= 2
                    ? "calc(50% + 146.79px)"
                    : "calc(50% + 170.79px)",
                opacity: protoStage === 2 ? 1 : 0,
              }}
              data-node-id="244:1794"
            >
              <p className="leading-[13.65px]">Kepada Yth:</p>
            </div>

            {/* Heading 2 -> Tamu Undangan */}
            <div
              className="-translate-y-1/2 absolute flex flex-col font-bold h-[25.35px] justify-center leading-[0] left-[90px] right-[90px] text-[#2c2c2c] text-[21.45px] text-center tracking-[0.2925px] transition-all duration-700 ease-out"
              style={{
                fontFamily: "'Cormorant Infant', serif",
                top:
                  protoStage >= 2
                    ? "calc(50% + 177.01px)"
                    : "calc(50% + 201.01px)",
                opacity: protoStage === 2 ? 1 : 0,
              }}
              data-node-id="244:1795"
            >
              <p className="leading-[27.885px]">
                {guestName === "[Nama Tamu]" ? "Tamu Undangan" : guestName}
              </p>
            </div>

            {/* Tanpa mengurangi rasa hormat... */}
            <div
              className="-translate-y-1/2 absolute flex flex-col font-normal h-[35.295px] justify-center leading-[0] left-[35.86px] right-[35.67px] text-[#212529] text-[13.65px] text-center transition-all duration-700 ease-out"
              style={{
                fontFamily: "'DM Sans', sans-serif",
                top:
                  protoStage >= 2
                    ? "calc(50% + 218.63px)"
                    : "calc(50% + 242.63px)",
                opacity: protoStage === 2 ? 1 : 0,
              }}
              data-node-id="244:1796"
            >
              <p className="leading-[17.745px] mb-0">
                Tanpa mengurangi rasa hormat, kami mengundang
              </p>
              <p className="leading-[17.745px]">
                Anda untuk hadir di acara pernikahan kami.
              </p>
            </div>

            {/* Buka Undangan Button */}
            <button
              type="button"
              onClick={handleOpenInvitation}
              className="-translate-y-1/2 absolute bg-[#9e5252] hover:bg-[#8b4545] active:scale-[0.98] block cursor-pointer h-[33.15px] leading-[0] left-[99.72px] right-[99.74px] rounded-[19.5px] text-[13.65px] text-center text-white tracking-[0.4875px] transition-all duration-700 ease-out z-20"
              style={{
                top:
                  protoStage >= 2
                    ? "calc(50% + 272.56px)"
                    : "calc(50% + 296.56px)",
                opacity: protoStage === 2 ? 1 : 0,
              }}
              data-node-id="244:1797"
            >
              <div
                className="-translate-x-1/2 -translate-y-1/2 absolute flex items-center justify-center h-[13.65px] left-[calc(50%-58.77px)] top-1/2 w-[14.497px]"
                data-node-id="244:1798"
              >
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M21.2 8.4c.5.38.8.97.8 1.6v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V10a2 2 0 0 1 .8-1.6l8-6a2 2 0 0 1 2.4 0l8 6Z" />
                  <path d="m22 10-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 10" />
                </svg>
              </div>
              <div
                className="-translate-x-1/2 -translate-y-1/2 absolute flex flex-col font-semibold h-[13.65px] justify-center left-[calc(50%+12.12px)] top-1/2 w-[108.509px]"
                style={{ fontFamily: "'DM Sans', sans-serif" }}
                data-node-id="244:1799"
              >
                <p className="leading-[13.65px]">Buka Undangan</p>
              </div>
            </button>

            {/* Mohon maaf apabila ada kesalahan penulisan nama/gelar. */}
            <div
              className="-translate-y-1/2 absolute flex flex-col font-normal h-[15.6px] italic justify-center leading-[0] left-[38.97px] right-[38.66px] text-[#212529] text-[11.7px] text-center transition-all duration-700 ease-out"
              style={{
                fontFamily: "'DM Sans', sans-serif",
                top:
                  protoStage >= 2
                    ? "calc(50% + 315.46px)"
                    : "calc(50% + 339.46px)",
                opacity: protoStage === 2 ? 1 : 0,
              }}
              data-node-id="244:1800"
            >
              <p className="leading-[14.04px]">
                Mohon maaf apabila ada kesalahan penulisan nama/gelar.
              </p>
            </div>
          </div>
        </section>
      )}

      {/* ================================================================ */}
      {/* 2. MAIN SCROLL CONTENT (244:1821 Proto Elyana 5 - Undangan)      */}
      {/* ================================================================ */}
      <div className="relative w-[390px] max-w-full bg-[#fff1f1] overflow-hidden">
        {/* Floating Music Toggle */}
        {isOpened && (
          <button
            type="button"
            onClick={() => setIsPlaying(!isPlaying)}
            title={isPlaying ? "Jeda Musik" : "Putar Musik"}
            className="fixed bottom-5 right-5 z-40 w-10 h-10 rounded-full bg-[#9e5252] text-white shadow-lg flex items-center justify-center hover:scale-105 transition-transform cursor-pointer"
          >
            <span className="text-sm">{isPlaying ? "🎵" : "🔇"}</span>
          </button>
        )}

        {/* ============================================================== */}
        {/* SECTION 2: GREETING - OPENING (244:1823, 390 x 440)             */}
        {/* ============================================================== */}
        <EnvelopeBurgundyReveal>
          <section
            className="bg-[#fff1f1] relative w-[390px] h-[440px] overflow-hidden"
            data-node-id="244:1823"
            data-name="2 Greeting - Opening"
          >
            <div
              className="eb-butterfly-plain absolute h-[52px] left-[14px] top-[40px] w-[78px]"
              data-node-id="244:1824"
              data-name="Kupu-kupu kiri"
            >
              <img
                alt=""
                className="absolute inset-0 max-w-none object-cover pointer-events-none size-full"
                src="/templates/envelope-burgundy/butterfly.png"
              />
            </div>
            <div
              className="eb-flower-float absolute h-[160px] left-[262px] top-[30px] w-[128px]"
              data-node-id="244:1825"
              data-name="Bunga kanan"
            >
              <img
                alt=""
                className="absolute inset-0 max-w-none object-cover pointer-events-none size-full"
                src="/templates/envelope-burgundy/flower.png"
              />
            </div>
            <p
              className="-translate-x-1/2 absolute font-medium leading-[normal] left-[195px] text-[#9e5252] text-[28px] text-center top-[100px] w-[390px]"
              style={{ fontFamily: "'Cormorant Infant', serif" }}
              data-node-id="244:1826"
            >
              Assalamualaikum Wr. Wb.
            </p>
            <p
              className="-translate-x-1/2 absolute font-normal leading-[normal] left-[195px] text-[#212529] text-[14px] text-center top-[170px] w-[390px]"
              style={{ fontFamily: "'DM Sans', sans-serif" }}
              data-node-id="244:1827"
            >
              Kepada Yth:
            </p>
            <p
              className="-translate-x-1/2 absolute font-bold leading-[normal] left-[195px] text-[#2c2c2c] text-[24px] text-center top-[192px] w-[390px]"
              style={{ fontFamily: "'Cormorant Infant', serif" }}
              data-node-id="244:1828"
            >
              {guestName}
            </p>
            <p
              className="-translate-x-1/2 absolute font-normal leading-[1.5] left-[195px] text-[#212529] text-[15px] text-center top-[250px] w-[300px]"
              style={{ fontFamily: "'DM Sans', sans-serif" }}
              data-node-id="244:1829"
            >
              Dengan memohon rahmat dan ridho Allah Subhanahu Wa Ta’ala, kami
              mengundang Bapak/Ibu/Saudara/i untuk menghadiri resepsi pernikahan
              kami.
            </p>
            <div
              className="absolute bg-[rgba(158,82,82,0.5)] h-px left-[155px] top-[380px] w-[80px]"
              data-node-id="244:1830"
              data-name="Frame"
            />
          </section>
        </EnvelopeBurgundyReveal>

        {/* ============================================================== */}
        {/* SECTION 3: EVENT INTRODUCTION (244:1831, 390 x 1490)           */}
        {/* ============================================================== */}
        <EnvelopeBurgundyReveal>
          <section
            className="bg-[#fff1f1] relative w-[390px] h-[1490px] overflow-hidden"
            data-node-id="244:1831"
            data-name="3 Event Introduction"
          >
            <p
              className="-translate-x-1/2 absolute font-medium leading-[normal] left-[195px] text-[#212529] text-[22px] text-center top-[50px] w-[390px]"
              style={{ fontFamily: "'Cormorant Infant', serif" }}
              data-node-id="244:1832"
            >
              The Wedding of
            </p>
            <p
              className="-translate-x-1/2 absolute leading-[normal] left-[195px] not-italic text-[#9e5252] text-[46px] text-center top-[84px] w-[390px]"
              style={{ fontFamily: "'Alex Brush', cursive" }}
              data-node-id="244:1833"
            >{`Elyana & Syahril`}</p>
            <p
              className="-translate-x-1/2 absolute font-medium leading-[normal] left-[195px] text-[#212529] text-[15px] text-center top-[150px] w-[390px]"
              style={{ fontFamily: "'DM Sans', sans-serif" }}
              data-node-id="244:1834"
            >
              Kamis, 31 Desember 2026
            </p>
            <p
              className="-translate-x-1/2 absolute font-normal leading-[1.5] left-[195px] text-[#212529] text-[14px] text-center top-[196px] w-[300px]"
              style={{ fontFamily: "'DM Sans', sans-serif" }}
              data-node-id="244:1835"
            >
              “Dan di antara tanda-tanda (kebesaran)-Nya adalah Dia menciptakan
              pasangan-pasangan untukmu dari jenismu sendiri, agar kamu
              cenderung dan merasa tenteram kepadanya.”
            </p>
            <p
              className="-translate-x-1/2 absolute font-semibold leading-[normal] left-[195px] text-[#9e5252] text-[16px] text-center top-[292px] w-[390px]"
              style={{ fontFamily: "'Cormorant Infant', serif" }}
              data-node-id="244:1836"
            >
              ( Ar-Rum ayat 21 )
            </p>

            {/* Foto Elyana */}
            <div
              className="absolute border-[#9e5252] border-[1.5px] border-solid h-[300px] left-[95px] rounded-bl-[8px] rounded-br-[8px] rounded-tl-[100px] rounded-tr-[100px] top-[350px] w-[200px]"
              data-node-id="244:1837"
              data-name="Foto Elyana"
            >
              <img
                alt="Elyana"
                className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-bl-[8px] rounded-br-[8px] rounded-tl-[100px] rounded-tr-[100px] size-full"
                src="/templates/envelope-burgundy/foto-elyana.png"
              />
            </div>
            <div
              className="eb-butterfly-plain absolute h-[34px] left-[60px] top-[600px] w-[50px]"
              data-node-id="244:1838"
            >
              <img
                alt=""
                className="absolute inset-0 max-w-none object-cover pointer-events-none size-full"
                src="/templates/envelope-burgundy/butterfly-small.png"
              />
            </div>
            <div
              className="eb-butterfly-plain absolute h-[34px] left-[285px] top-[410px] w-[50px]"
              data-node-id="244:1839"
            >
              <img
                alt=""
                className="absolute inset-0 max-w-none object-cover pointer-events-none size-full"
                src="/templates/envelope-burgundy/butterfly-small.png"
              />
            </div>
            <p
              className="-translate-x-1/2 absolute leading-[normal] left-[195px] not-italic text-[#252525] text-[54px] text-center top-[666px] w-[390px]"
              style={{ fontFamily: "'Alex Brush', cursive" }}
              data-node-id="244:1840"
            >
              Elyana
            </p>
            <p
              className="-translate-x-1/2 absolute font-semibold leading-[normal] left-[195px] text-[#252525] text-[22px] text-center top-[742px] w-[390px]"
              style={{ fontFamily: "'Cormorant Infant', serif" }}
              data-node-id="244:1841"
            >
              Elyana Azkiya Nur
            </p>
            <div
              className="-translate-x-1/2 absolute font-normal leading-[0] left-[195px] text-[#212529] text-[14px] text-center top-[774px] w-[250px]"
              style={{ fontFamily: "'DM Sans', sans-serif" }}
              data-node-id="244:1842"
            >
              <p className="leading-[1.4] mb-0">Putri dari</p>
              <p className="leading-[1.4]">{`Bapak Nasrudin Hatta & Ibu Elma Muna`}</p>
            </div>

            {/* Ampersand */}
            <p
              className="-translate-x-1/2 absolute leading-[normal] left-[195px] not-italic text-[#9e5252] text-[60px] text-center top-[822px] w-[390px]"
              style={{ fontFamily: "'Alex Brush', cursive" }}
              data-node-id="244:1849"
            >{`&`}</p>

            {/* Foto Syahril */}
            <div
              className="absolute border-[#9e5252] border-[1.5px] border-solid h-[300px] left-[95px] rounded-bl-[8px] rounded-br-[8px] rounded-tl-[100px] rounded-tr-[100px] top-[940px] w-[200px]"
              data-node-id="244:1843"
              data-name="Foto Syahril"
            >
              <img
                alt="Syahril"
                className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-bl-[8px] rounded-br-[8px] rounded-tl-[100px] rounded-tr-[100px] size-full"
                src="/templates/envelope-burgundy/foto-syahril.png"
              />
            </div>
            <div
              className="eb-butterfly-plain absolute h-[34px] left-[60px] top-[1190px] w-[50px]"
              data-node-id="244:1844"
            >
              <img
                alt=""
                className="absolute inset-0 max-w-none object-cover pointer-events-none size-full"
                src="/templates/envelope-burgundy/butterfly-small.png"
              />
            </div>
            <div
              className="eb-butterfly-plain absolute h-[34px] left-[285px] top-[1000px] w-[50px]"
              data-node-id="244:1845"
            >
              <img
                alt=""
                className="absolute inset-0 max-w-none object-cover pointer-events-none size-full"
                src="/templates/envelope-burgundy/butterfly-small.png"
              />
            </div>
            <p
              className="-translate-x-1/2 absolute leading-[normal] left-[195px] not-italic text-[#252525] text-[54px] text-center top-[1256px] w-[390px]"
              style={{ fontFamily: "'Alex Brush', cursive" }}
              data-node-id="244:1846"
            >
              Syahril
            </p>
            <p
              className="-translate-x-1/2 absolute font-semibold leading-[normal] left-[195px] text-[#252525] text-[22px] text-center top-[1332px] w-[390px]"
              style={{ fontFamily: "'Cormorant Infant', serif" }}
              data-node-id="244:1847"
            >
              Syahril Rendra Backhtiar
            </p>
            <div
              className="-translate-x-1/2 absolute font-normal leading-[0] left-[195px] text-[#212529] text-[14px] text-center top-[1364px] w-[250px]"
              style={{ fontFamily: "'DM Sans', sans-serif" }}
              data-node-id="244:1848"
            >
              <p className="leading-[1.4] mb-0">Putra dari</p>
              <p className="leading-[1.4]">{`Bapak Sufian Jadin & Ibu Elmira Ghendis`}</p>
            </div>
          </section>
        </EnvelopeBurgundyReveal>

        {/* ============================================================== */}
        {/* SECTION 4: EVENT DETAILS (244:1850, 390 x 1340)                 */}
        {/* ============================================================== */}
        <EnvelopeBurgundyReveal>
          <section
            className="bg-[#fff1f1] relative w-[390px] h-[1340px] overflow-hidden"
            data-node-id="244:1850"
            data-name="4 Event Details"
          >
            <p
              className="-translate-x-1/2 absolute font-medium leading-[normal] left-[195px] text-[#9e5252] text-[34px] text-center top-[52px] w-[390px]"
              style={{ fontFamily: "'Cormorant Infant', serif" }}
              data-node-id="244:1851"
            >
              Save The Date
            </p>
            <p
              className="-translate-x-1/2 absolute font-medium leading-[normal] left-[195px] text-[#212529] text-[16px] text-center top-[106px] w-[390px]"
              style={{ fontFamily: "'DM Sans', sans-serif" }}
              data-node-id="244:1852"
            >
              Kamis, 31 Desember 2026
            </p>

            {/* Hitung Hari */}
            <div
              className="absolute bg-[#9e5252] h-[84px] leading-[normal] left-[38px] rounded-[14px] text-center text-white top-[150px] w-[74px]"
              data-node-id="244:1853"
            >
              <p
                className="-translate-x-1/2 absolute font-medium left-[37px] text-[30px] top-[14px] w-[74px]"
                style={{ fontFamily: "'DM Sans', sans-serif" }}
                data-node-id="244:1854"
              >
                {String(countdown.days).padStart(2, "0")}
              </p>
              <p
                className="-translate-x-1/2 absolute font-normal left-[37px] text-[13px] top-[56px] w-[74px]"
                style={{ fontFamily: "'DM Sans', sans-serif" }}
                data-node-id="244:1855"
              >
                Hari
              </p>
            </div>

            {/* Hitung Jam */}
            <div
              className="absolute bg-[#9e5252] h-[84px] leading-[normal] left-[122px] rounded-[14px] text-center text-white top-[150px] w-[74px]"
              data-node-id="244:1856"
            >
              <p
                className="-translate-x-1/2 absolute font-medium left-[37px] text-[30px] top-[14px] w-[74px]"
                style={{ fontFamily: "'DM Sans', sans-serif" }}
                data-node-id="244:1857"
              >
                {String(countdown.hours).padStart(2, "0")}
              </p>
              <p
                className="-translate-x-1/2 absolute font-normal left-[37px] text-[13px] top-[56px] w-[74px]"
                style={{ fontFamily: "'DM Sans', sans-serif" }}
                data-node-id="244:1858"
              >
                Jam
              </p>
            </div>

            {/* Hitung Menit */}
            <div
              className="absolute bg-[#9e5252] h-[84px] leading-[normal] left-[206px] rounded-[14px] text-center text-white top-[150px] w-[74px]"
              data-node-id="244:1859"
            >
              <p
                className="-translate-x-1/2 absolute font-medium left-[37px] text-[30px] top-[14px] w-[74px]"
                style={{ fontFamily: "'DM Sans', sans-serif" }}
                data-node-id="244:1860"
              >
                {String(countdown.minutes).padStart(2, "0")}
              </p>
              <p
                className="-translate-x-1/2 absolute font-normal left-[37px] text-[13px] top-[56px] w-[74px]"
                style={{ fontFamily: "'DM Sans', sans-serif" }}
                data-node-id="244:1861"
              >
                Menit
              </p>
            </div>

            {/* Hitung Detik */}
            <div
              className="absolute bg-[#9e5252] h-[84px] leading-[normal] left-[290px] rounded-[14px] text-center text-white top-[150px] w-[74px]"
              data-node-id="244:1862"
            >
              <p
                className="-translate-x-1/2 absolute font-medium left-[37px] text-[30px] top-[14px] w-[74px]"
                style={{ fontFamily: "'DM Sans', sans-serif" }}
                data-node-id="244:1863"
              >
                {String(countdown.seconds).padStart(2, "0")}
              </p>
              <p
                className="-translate-x-1/2 absolute font-normal left-[37px] text-[13px] top-[56px] w-[74px]"
                style={{ fontFamily: "'DM Sans', sans-serif" }}
                data-node-id="244:1864"
              >
                Detik
              </p>
            </div>

            {/* Simpan di Kalender */}
            <a
              className="absolute bg-[#9e5252] hover:bg-[#8b4545] block cursor-pointer h-[44px] left-[95px] rounded-[22px] top-[256px] w-[200px] transition-colors"
              href="https://calendar.google.com/calendar/render?action=TEMPLATE&text=Pernikahan+Elyana+%26+Syahril&dates=20261231T020000Z/20261231T060000Z"
              target="_blank"
              rel="noreferrer"
              data-node-id="244:1865"
            >
              <p
                className="-translate-x-1/2 absolute font-semibold leading-[normal] left-[100px] text-[15px] text-center text-white top-[13px] w-[200px]"
                style={{ fontFamily: "'DM Sans', sans-serif" }}
                data-node-id="244:1866"
              >
                Simpan di Kalender
              </p>
            </a>

            {/* Kartu Akad Nikah */}
            <div
              className="absolute bg-[#fff9f9] border-[#9e5252] border-[1.5px] border-solid h-[212px] left-[24px] rounded-[16px] text-center top-[336px] w-[342px]"
              data-node-id="244:1867"
            >
              <p
                className="-translate-x-1/2 absolute font-semibold leading-[normal] left-[169.5px] text-[#9e5252] text-[30px] top-[16.5px] w-[342px]"
                style={{ fontFamily: "'Cormorant Infant', serif" }}
                data-node-id="244:1868"
              >
                Akad Nikah
              </p>
              <p
                className="-translate-x-1/2 absolute font-semibold leading-[normal] left-[169.5px] text-[#212529] text-[15px] top-[64.5px] w-[342px]"
                style={{ fontFamily: "'DM Sans', sans-serif" }}
                data-node-id="244:1869"
              >
                Kamis, 31 Desember 2026
              </p>
              <p
                className="-translate-x-1/2 absolute font-normal leading-[normal] left-[169.5px] text-[#212529] text-[15px] top-[88.5px] w-[342px]"
                style={{ fontFamily: "'DM Sans', sans-serif" }}
                data-node-id="244:1870"
              >
                Pukul 09:00 - 10.00 WIB
              </p>
              <p
                className="-translate-x-1/2 absolute font-semibold leading-[normal] left-[169.5px] text-[#2c2c2c] text-[19px] top-[120.5px] w-[342px]"
                style={{ fontFamily: "'Cormorant Infant', serif" }}
                data-node-id="244:1871"
              >
                Kediaman Mempelai Wanita
              </p>
              <div
                className="-translate-x-1/2 absolute font-normal leading-[0] left-[169.5px] text-[13px] text-[rgba(33,37,41,0.85)] top-[148.5px] w-[282px]"
                style={{ fontFamily: "'DM Sans', sans-serif" }}
                data-node-id="244:1872"
              >
                <p className="leading-[1.35] mb-0">
                  Gg. Arjuna. Ngeling, Kec. Pecangaan, Kab.
                </p>
                <p className="leading-[1.35]">Jepara</p>
              </div>
            </div>

            {/* Kartu Resepsi */}
            <div
              className="absolute bg-[#fff9f9] border-[#9e5252] border-[1.5px] border-solid h-[212px] left-[24px] rounded-[16px] text-center top-[568px] w-[342px]"
              data-node-id="244:1873"
            >
              <p
                className="-translate-x-1/2 absolute font-semibold leading-[normal] left-[169.5px] text-[#9e5252] text-[30px] top-[16.5px] w-[342px]"
                style={{ fontFamily: "'Cormorant Infant', serif" }}
                data-node-id="244:1874"
              >
                Resepsi
              </p>
              <p
                className="-translate-x-1/2 absolute font-semibold leading-[normal] left-[169.5px] text-[#212529] text-[15px] top-[64.5px] w-[342px]"
                style={{ fontFamily: "'DM Sans', sans-serif" }}
                data-node-id="244:1875"
              >
                Kamis, 31 Desember 2026
              </p>
              <p
                className="-translate-x-1/2 absolute font-normal leading-[normal] left-[169.5px] text-[#212529] text-[15px] top-[88.5px] w-[342px]"
                style={{ fontFamily: "'DM Sans', sans-serif" }}
                data-node-id="244:1876"
              >
                Pukul 10:00 WIB - Selesai
              </p>
              <p
                className="-translate-x-1/2 absolute font-semibold leading-[normal] left-[169.5px] text-[#2c2c2c] text-[19px] top-[120.5px] w-[342px]"
                style={{ fontFamily: "'Cormorant Infant', serif" }}
                data-node-id="244:1877"
              >
                Kediaman Mempelai Wanita
              </p>
              <div
                className="-translate-x-1/2 absolute font-normal leading-[0] left-[169.5px] text-[13px] text-[rgba(33,37,41,0.85)] top-[148.5px] w-[282px]"
                style={{ fontFamily: "'DM Sans', sans-serif" }}
                data-node-id="244:1878"
              >
                <p className="leading-[1.35] mb-0">
                  Gg. Arjuna. Ngeling, Kec. Pecangaan, Kab.
                </p>
                <p className="leading-[1.35]">Jepara</p>
              </div>
            </div>

            {/* Kartu Ngunduh Mantu */}
            <div
              className="absolute bg-[#fff9f9] border-[#9e5252] border-[1.5px] border-solid h-[212px] left-[24px] rounded-[16px] text-center top-[800px] w-[342px]"
              data-node-id="244:1879"
            >
              <p
                className="-translate-x-1/2 absolute font-semibold leading-[normal] left-[169.5px] text-[#9e5252] text-[30px] top-[16.5px] w-[342px]"
                style={{ fontFamily: "'Cormorant Infant', serif" }}
                data-node-id="244:1880"
              >
                Ngunduh Mantu
              </p>
              <p
                className="-translate-x-1/2 absolute font-semibold leading-[normal] left-[169.5px] text-[#212529] text-[15px] top-[64.5px] w-[342px]"
                style={{ fontFamily: "'DM Sans', sans-serif" }}
                data-node-id="244:1881"
              >
                Jumat, 1 Januari 2027
              </p>
              <p
                className="-translate-x-1/2 absolute font-normal leading-[normal] left-[169.5px] text-[#212529] text-[15px] top-[88.5px] w-[342px]"
                style={{ fontFamily: "'DM Sans', sans-serif" }}
                data-node-id="244:1882"
              >
                Pukul 15:00 WIB - Selesai
              </p>
              <p
                className="-translate-x-1/2 absolute font-semibold leading-[normal] left-[169.5px] text-[#2c2c2c] text-[19px] top-[120.5px] w-[342px]"
                style={{ fontFamily: "'Cormorant Infant', serif" }}
                data-node-id="244:1883"
              >
                Kediaman Mempelai Pria
              </p>
              <div
                className="-translate-x-1/2 absolute font-normal leading-[0] left-[169.5px] text-[13px] text-[rgba(33,37,41,0.85)] top-[148.5px] w-[282px]"
                style={{ fontFamily: "'DM Sans', sans-serif" }}
                data-node-id="244:1884"
              >
                <p className="leading-[1.35] mb-0">
                  Jl. Raden Wijaya, Kedung Solo, Kec. Porong,
                </p>
                <p className="leading-[1.35]">Kab. Sidoarjo</p>
              </div>
            </div>

            {/* Dress Code */}
            <div
              className="absolute bg-[#fff9f9] border-[#9e5252] border-[1.5px] border-solid h-[250px] left-[24px] rounded-[16px] top-[1050px] w-[342px]"
              data-node-id="244:1885"
            >
              <p
                className="-translate-x-1/2 absolute font-semibold leading-[normal] left-[169.5px] text-[#9e5252] text-[28px] text-center top-[16.5px] w-[342px]"
                style={{ fontFamily: "'Cormorant Infant', serif" }}
                data-node-id="244:1886"
              >
                Dress Code
              </p>
              <p
                className="-translate-x-1/2 absolute font-normal leading-[1.4] left-[169.5px] text-[#212529] text-[14px] text-center top-[64.5px] w-[282px]"
                style={{ fontFamily: "'DM Sans', sans-serif" }}
                data-node-id="244:1887"
              >
                Kami menantikan kehadiran Anda dengan busana berwarna:
              </p>
              <div
                className="absolute left-[91.5px] size-[56px] top-[120.5px]"
                data-node-id="244:1888"
              >
                <img
                  alt="Burgundy"
                  className="absolute block inset-0 max-w-none size-full"
                  src="/templates/envelope-burgundy/dresscode-burgundy.svg"
                />
              </div>
              <div
                className="absolute left-[191.5px] size-[56px] top-[120.5px]"
                data-node-id="244:1889"
              >
                <img
                  alt="Dusty Pink"
                  className="absolute block inset-0 max-w-none size-full"
                  src="/templates/envelope-burgundy/dresscode-dustypink.svg"
                />
              </div>
              <p
                className="-translate-x-1/2 absolute font-normal leading-[normal] left-[119.5px] text-[#212529] text-[13px] text-center top-[184.5px] w-[100px]"
                style={{ fontFamily: "'DM Sans', sans-serif" }}
                data-node-id="244:1890"
              >
                Burgundy
              </p>
              <p
                className="-translate-x-1/2 absolute font-normal leading-[normal] left-[219.5px] text-[#212529] text-[13px] text-center top-[184.5px] w-[100px]"
                style={{ fontFamily: "'DM Sans', sans-serif" }}
                data-node-id="244:1891"
              >
                Dusty Pink
              </p>
            </div>
          </section>
        </EnvelopeBurgundyReveal>

        {/* ============================================================== */}
        {/* SECTION 5: EVENT AGENDA (244:1892, 390 x 640)                   */}
        {/* ============================================================== */}
        <EnvelopeBurgundyReveal>
          <section
            className="bg-[#fff1f1] relative w-[390px] h-[640px] overflow-hidden"
            data-node-id="244:1892"
            data-name="5 Event Agenda (opsional)"
          >
            <p
              className="-translate-x-1/2 absolute font-medium leading-[normal] left-[195px] text-[#9e5252] text-[34px] text-center top-[52px] w-[390px]"
              style={{ fontFamily: "'Cormorant Infant', serif" }}
              data-node-id="244:1893"
            >
              Rundown Acara
            </p>
            <p
              className="-translate-x-1/2 absolute font-normal leading-[normal] left-[195px] text-[14px] text-[rgba(33,37,41,0.8)] text-center top-[104px] w-[390px]"
              style={{ fontFamily: "'DM Sans', sans-serif" }}
              data-node-id="244:1894"
            >
              Susunan kegiatan di hari bahagia kami
            </p>
            <div
              className="absolute h-[336px] left-[132px] top-[184px] w-0"
              data-node-id="244:1895"
            >
              <div className="absolute inset-[-0.15%_-0.5px]">
                <img
                  alt=""
                  className="block max-w-none size-full"
                  src="/templates/envelope-burgundy/rundown-line.svg"
                />
              </div>
            </div>

            {/* 08.30 */}
            <p
              className="-translate-x-full absolute font-medium leading-[normal] left-[116px] text-[#9e5252] text-[18px] text-right top-[170px] w-[92px]"
              style={{ fontFamily: "'DM Sans', sans-serif" }}
              data-node-id="244:1896"
            >
              08.30
            </p>
            <div
              className="absolute left-[126px] size-[12px] top-[178px]"
              data-node-id="244:1897"
            >
              <img
                alt=""
                className="absolute block inset-0 max-w-none size-full"
                src="/templates/envelope-burgundy/rundown-dot-1.svg"
              />
            </div>
            <p
              className="absolute font-semibold leading-[normal] left-[154px] text-[#212529] text-[22px] top-[168px] w-[220px]"
              style={{ fontFamily: "'Cormorant Infant', serif" }}
              data-node-id="244:1898"
            >
              Registrasi tamu
            </p>
            <p
              className="absolute font-normal leading-[normal] left-[154px] text-[13px] text-[rgba(33,37,41,0.8)] top-[198px] w-[220px]"
              style={{ fontFamily: "'DM Sans', sans-serif" }}
              data-node-id="244:1899"
            >
              Penyambutan dan pengisian buku tamu
            </p>

            {/* 09.00 */}
            <p
              className="-translate-x-full absolute font-medium leading-[normal] left-[116px] text-[#9e5252] text-[18px] text-right top-[254px] w-[92px]"
              style={{ fontFamily: "'DM Sans', sans-serif" }}
              data-node-id="244:1900"
            >
              09.00
            </p>
            <div
              className="absolute left-[126px] size-[12px] top-[262px]"
              data-node-id="244:1901"
            >
              <img
                alt=""
                className="absolute block inset-0 max-w-none size-full"
                src="/templates/envelope-burgundy/rundown-dot-2.svg"
              />
            </div>
            <p
              className="absolute font-semibold leading-[normal] left-[154px] text-[#212529] text-[22px] top-[252px] w-[220px]"
              style={{ fontFamily: "'Cormorant Infant', serif" }}
              data-node-id="244:1902"
            >
              Akad Nikah
            </p>
            <p
              className="absolute font-normal leading-[normal] left-[154px] text-[13px] text-[rgba(33,37,41,0.8)] top-[282px] w-[220px]"
              style={{ fontFamily: "'DM Sans', sans-serif" }}
              data-node-id="244:1903"
            >
              Kediaman Mempelai Wanita
            </p>

            {/* 10.00 */}
            <p
              className="-translate-x-full absolute font-medium leading-[normal] left-[116px] text-[#9e5252] text-[18px] text-right top-[338px] w-[92px]"
              style={{ fontFamily: "'DM Sans', sans-serif" }}
              data-node-id="244:1904"
            >
              10.00
            </p>
            <div
              className="absolute left-[126px] size-[12px] top-[346px]"
              data-node-id="244:1905"
            >
              <img
                alt=""
                className="absolute block inset-0 max-w-none size-full"
                src="/templates/envelope-burgundy/rundown-dot-2.svg"
              />
            </div>
            <p
              className="absolute font-semibold leading-[normal] left-[154px] text-[#212529] text-[22px] top-[336px] w-[220px]"
              style={{ fontFamily: "'Cormorant Infant', serif" }}
              data-node-id="244:1906"
            >
              Resepsi dimulai
            </p>
            <p
              className="absolute font-normal leading-[normal] left-[154px] text-[13px] text-[rgba(33,37,41,0.8)] top-[366px] w-[220px]"
              style={{ fontFamily: "'DM Sans', sans-serif" }}
              data-node-id="244:1907"
            >
              Ramah tamah bersama keluarga
            </p>

            {/* 12.00 */}
            <p
              className="-translate-x-full absolute font-medium leading-[normal] left-[116px] text-[#9e5252] text-[18px] text-right top-[422px] w-[92px]"
              style={{ fontFamily: "'DM Sans', sans-serif" }}
              data-node-id="244:1908"
            >
              12.00
            </p>
            <div
              className="absolute left-[126px] size-[12px] top-[430px]"
              data-node-id="244:1909"
            >
              <img
                alt=""
                className="absolute block inset-0 max-w-none size-full"
                src="/templates/envelope-burgundy/rundown-dot-2.svg"
              />
            </div>
            <p
              className="absolute font-semibold leading-[normal] left-[154px] text-[#212529] text-[22px] top-[420px] w-[220px]"
              style={{ fontFamily: "'Cormorant Infant', serif" }}
              data-node-id="244:1910"
            >
              Santap bersama
            </p>
            <p
              className="absolute font-normal leading-[normal] left-[154px] text-[13px] text-[rgba(33,37,41,0.8)] top-[450px] w-[220px]"
              style={{ fontFamily: "'DM Sans', sans-serif" }}
              data-node-id="244:1911"
            >
              Hidangan untuk seluruh tamu
            </p>

            {/* 13.30 */}
            <p
              className="-translate-x-full absolute font-medium leading-[normal] left-[116px] text-[#9e5252] text-[18px] text-right top-[506px] w-[92px]"
              style={{ fontFamily: "'DM Sans', sans-serif" }}
              data-node-id="244:1912"
            >
              13.30
            </p>
            <div
              className="absolute left-[126px] size-[12px] top-[514px]"
              data-node-id="244:1913"
            >
              <img
                alt=""
                className="absolute block inset-0 max-w-none size-full"
                src="/templates/envelope-burgundy/rundown-dot-2.svg"
              />
            </div>
            <p
              className="absolute font-semibold leading-[normal] left-[154px] text-[#212529] text-[22px] top-[504px] w-[220px]"
              style={{ fontFamily: "'Cormorant Infant', serif" }}
              data-node-id="244:1914"
            >
              Penutup
            </p>
            <p
              className="absolute font-normal leading-[normal] left-[154px] text-[13px] text-[rgba(33,37,41,0.8)] top-[534px] w-[220px]"
              style={{ fontFamily: "'DM Sans', sans-serif" }}
              data-node-id="244:1915"
            >
              Doa dan ucapan terima kasih
            </p>
          </section>
        </EnvelopeBurgundyReveal>

        {/* ============================================================== */}
        {/* SECTION 6: LOCATION - MAP (244:1916, 390 x 1000)                */}
        {/* ============================================================== */}
        <EnvelopeBurgundyReveal>
          <section
            className="bg-[#fff1f1] relative w-[390px] h-[1000px] overflow-hidden"
            data-node-id="244:1916"
            data-name="6 Location - Map"
          >
            <p
              className="-translate-x-1/2 absolute font-medium leading-[normal] left-[195px] text-[#9e5252] text-[34px] text-center top-[52px] w-[390px]"
              style={{ fontFamily: "'Cormorant Infant', serif" }}
              data-node-id="244:1917"
            >
              Lokasi Acara
            </p>
            <p
              className="-translate-x-1/2 absolute font-medium leading-[normal] left-[195px] text-[#9e5252] text-[12px] text-center top-[130px] w-[390px]"
              style={{ fontFamily: "'DM Sans', sans-serif" }}
              data-node-id="244:1918"
            >{`AKAD NIKAH & RESEPSI`}</p>
            <div
              className="absolute h-[200px] left-[24px] top-[156px] w-[342px]"
              data-node-id="244:1919"
            >
              <div className="absolute inset-[-4.5%_-4.09%_-9.5%_-4.09%]">
                <img
                  alt="Peta Lokasi Akad & Resepsi"
                  className="block max-w-none size-full"
                  src="/templates/envelope-burgundy/map-placeholder.svg"
                />
              </div>
            </div>
            <p
              className="-translate-x-1/2 absolute font-semibold leading-[normal] left-[195px] text-[#2c2c2c] text-[22px] text-center top-[374px] w-[390px]"
              style={{ fontFamily: "'Cormorant Infant', serif" }}
              data-node-id="244:1934"
            >
              Kediaman Mempelai Wanita
            </p>
            <div
              className="-translate-x-1/2 absolute font-normal leading-[0] left-[195px] text-[13px] text-[rgba(33,37,41,0.85)] text-center top-[404px] w-[300px]"
              style={{ fontFamily: "'DM Sans', sans-serif" }}
              data-node-id="244:1935"
            >
              <p className="leading-[1.35] mb-0">
                Gg. Arjuna. Ngeling, Kec. Pecangaan, Kab.
              </p>
              <p className="leading-[1.35]">Jepara</p>
            </div>
            <a
              className="absolute bg-[#9e5252] hover:bg-[#8b4545] block cursor-pointer h-[44px] left-[95px] rounded-[22px] top-[468px] w-[200px] transition-colors"
              href="https://www.google.com/maps/search/?api=1&query=Pecangaan+Jepara+Jawa+Tengah"
              target="_blank"
              rel="noreferrer"
              data-node-id="244:1936"
            >
              <p
                className="-translate-x-1/2 absolute font-semibold leading-[normal] left-[100px] text-[15px] text-center text-white top-[13px] w-[200px]"
                style={{ fontFamily: "'DM Sans', sans-serif" }}
                data-node-id="244:1937"
              >
                Buka Google Maps
              </p>
            </a>

            <p
              className="-translate-x-1/2 absolute font-medium leading-[normal] left-[195px] text-[#9e5252] text-[12px] text-center top-[560px] w-[390px]"
              style={{ fontFamily: "'DM Sans', sans-serif" }}
              data-node-id="244:1938"
            >
              NGUNDUH MANTU
            </p>
            <div
              className="absolute h-[200px] left-[24px] top-[586px] w-[342px]"
              data-node-id="244:1939"
            >
              <div className="absolute inset-[-4.5%_-4.09%_-9.5%_-4.09%]">
                <img
                  alt="Peta Lokasi Ngunduh Mantu"
                  className="block max-w-none size-full"
                  src="/templates/envelope-burgundy/map-placeholder.svg"
                />
              </div>
            </div>
            <p
              className="-translate-x-1/2 absolute font-semibold leading-[normal] left-[195px] text-[#2c2c2c] text-[22px] text-center top-[804px] w-[390px]"
              style={{ fontFamily: "'Cormorant Infant', serif" }}
              data-node-id="244:1954"
            >
              Kediaman Mempelai Pria
            </p>
            <div
              className="-translate-x-1/2 absolute font-normal leading-[0] left-[195px] text-[13px] text-[rgba(33,37,41,0.85)] text-center top-[834px] w-[300px]"
              style={{ fontFamily: "'DM Sans', sans-serif" }}
              data-node-id="244:1955"
            >
              <p className="leading-[1.35] mb-0">
                Jl. Raden Wijaya, Kedung Solo, Kec. Porong,
              </p>
              <p className="leading-[1.35]">Kab. Sidoarjo</p>
            </div>
            <a
              className="absolute bg-[#9e5252] hover:bg-[#8b4545] block cursor-pointer h-[44px] left-[95px] rounded-[22px] top-[898px] w-[200px] transition-colors"
              href="https://www.google.com/maps/search/?api=1&query=Porong+Sidoarjo+Jawa+Timur"
              target="_blank"
              rel="noreferrer"
              data-node-id="244:1956"
            >
              <p
                className="-translate-x-1/2 absolute font-semibold leading-[normal] left-[100px] text-[15px] text-center text-white top-[13px] w-[200px]"
                style={{ fontFamily: "'DM Sans', sans-serif" }}
                data-node-id="244:1957"
              >
                Buka Google Maps
              </p>
            </a>
          </section>
        </EnvelopeBurgundyReveal>

        {/* ============================================================== */}
        {/* SECTION 7: GALLERY (244:1958, 390 x 1010)                       */}
        {/* ============================================================== */}
        <EnvelopeBurgundyReveal>
          <section
            className="bg-[#fff1f1] relative w-[390px] h-[1010px] overflow-hidden"
            data-node-id="244:1958"
            data-name="7 Gallery"
          >
            <p
              className="-translate-x-1/2 absolute font-medium leading-[normal] left-[195px] text-[#9e5252] text-[34px] text-center top-[52px] w-[390px]"
              style={{ fontFamily: "'Cormorant Infant', serif" }}
              data-node-id="244:1959"
            >
              Gallery
            </p>
            <div
              className="absolute h-[192px] left-[24px] overflow-clip rounded-[16px] shadow-[0px_5px_14px_0px_rgba(102,38,38,0.18)] top-[112px] w-[342px]"
              data-node-id="244:1960"
            >
              <img
                alt="Video Prewedding"
                className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[16px] size-full"
                src="/templates/envelope-burgundy/gallery-video.png"
              />
              <div
                className="absolute bg-[rgba(0,0,0,0.22)] h-[192px] left-0 top-0 w-[342px]"
                data-node-id="244:1961"
              />
              <div
                className="absolute left-[141px] size-[60px] top-[66px]"
                data-node-id="244:1962"
              >
                <img
                  alt=""
                  className="absolute block inset-0 max-w-none size-full"
                  src="/templates/envelope-burgundy/play-circle.svg"
                />
              </div>
              <div
                className="absolute h-[24px] left-[165px] top-[84px] w-[20px]"
                data-node-id="244:1963"
              >
                <img
                  alt=""
                  className="absolute block inset-0 max-w-none size-full"
                  src="/templates/envelope-burgundy/play-icon.svg"
                />
              </div>
            </div>
            <div
              className="absolute h-[204px] left-[24px] rounded-[10px] shadow-[0px_5px_14px_0px_rgba(102,38,38,0.18)] top-[324px] w-[109px]"
              data-node-id="244:1964"
            >
              <img
                alt="Foto 1"
                className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[10px] size-full"
                src="/templates/envelope-burgundy/gallery-1.png"
              />
            </div>
            <div
              className="absolute h-[204px] left-[140.5px] rounded-[10px] shadow-[0px_5px_14px_0px_rgba(102,38,38,0.18)] top-[324px] w-[109px]"
              data-node-id="244:1965"
            >
              <img
                alt="Foto 2"
                className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[10px] size-full"
                src="/templates/envelope-burgundy/gallery-2.png"
              />
            </div>
            <div
              className="absolute h-[204px] left-[257px] rounded-[10px] shadow-[0px_5px_14px_0px_rgba(102,38,38,0.18)] top-[324px] w-[109px]"
              data-node-id="244:1966"
            >
              <img
                alt="Foto 3"
                className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[10px] size-full"
                src="/templates/envelope-burgundy/gallery-3.png"
              />
            </div>
            <div
              className="absolute h-[204px] left-[24px] rounded-[10px] shadow-[0px_5px_14px_0px_rgba(102,38,38,0.18)] top-[536px] w-[109px]"
              data-node-id="244:1967"
            >
              <img
                alt="Foto 4"
                className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[10px] size-full"
                src="/templates/envelope-burgundy/gallery-4.png"
              />
            </div>
            <div
              className="absolute h-[204px] left-[140.5px] rounded-[10px] shadow-[0px_5px_14px_0px_rgba(102,38,38,0.18)] top-[536px] w-[109px]"
              data-node-id="244:1968"
            >
              <img
                alt="Foto 5"
                className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[10px] size-full"
                src="/templates/envelope-burgundy/gallery-video.png"
              />
            </div>
            <div
              className="absolute h-[204px] left-[257px] rounded-[10px] shadow-[0px_5px_14px_0px_rgba(102,38,38,0.18)] top-[536px] w-[109px]"
              data-node-id="244:1969"
            >
              <img
                alt="Foto 6"
                className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[10px] size-full"
                src="/templates/envelope-burgundy/gallery-6.png"
              />
            </div>
            <div
              className="absolute h-[200px] left-[24px] rounded-[16px] shadow-[0px_5px_14px_0px_rgba(102,38,38,0.18)] top-[760px] w-[342px]"
              data-node-id="244:1970"
            >
              <img
                alt="Foto 7"
                className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[16px] size-full"
                src="/templates/envelope-burgundy/gallery-7.png"
              />
            </div>
          </section>
        </EnvelopeBurgundyReveal>

        {/* ============================================================== */}
        {/* SECTION 8: RSVP (244:1971, 390 x 640)                           */}
        {/* ============================================================== */}
        <EnvelopeBurgundyReveal>
          <section
            className="bg-[#fff1f1] relative w-[390px] h-[640px] overflow-hidden"
            data-node-id="244:1971"
            data-name="8 RSVP"
          >
            <p
              className="-translate-x-1/2 absolute font-medium leading-[normal] left-[195px] text-[#9e5252] text-[38px] text-center top-[52px] w-[390px]"
              style={{ fontFamily: "'Cormorant Infant', serif" }}
              data-node-id="244:1972"
            >
              RSVP
            </p>
            <p
              className="-translate-x-1/2 absolute font-normal leading-[normal] left-[195px] text-[14px] text-[rgba(33,37,41,0.85)] text-center top-[112px] w-[390px]"
              style={{ fontFamily: "'DM Sans', sans-serif" }}
              data-node-id="244:1973"
            >
              Mohon konfirmasi kehadiran Anda
            </p>
            <div
              className="absolute bg-white border border-[rgba(158,82,82,0.35)] border-solid h-[48px] left-[24px] rounded-[10px] top-[160px] w-[342px]"
              data-node-id="244:1974"
            >
              <input
                type="text"
                value={rsvpName}
                onChange={(e) => setRsvpName(e.target.value)}
                placeholder="Nama Anda"
                className="w-full h-full px-[15px] bg-transparent text-[15px] text-[#212529] placeholder:text-[rgba(33,37,41,0.5)] focus:outline-none"
                style={{ fontFamily: "'DM Sans', sans-serif" }}
              />
            </div>
            <p
              className="absolute font-medium leading-[normal] left-[24px] text-[#212529] text-[14px] top-[232px] w-[342px]"
              style={{ fontFamily: "'DM Sans', sans-serif" }}
              data-node-id="244:1976"
            >
              Konfirmasi Kehadiran
            </p>
            <button
              type="button"
              onClick={() => setRsvpStatus("hadir")}
              className={`absolute border border-[rgba(158,82,82,0.6)] border-solid h-[42px] left-[24px] rounded-[21px] top-[258px] w-[104px] cursor-pointer transition-colors ${
                rsvpStatus === "hadir"
                  ? "bg-[#9e5252] text-white"
                  : "bg-transparent text-[#9e5252]"
              }`}
              data-node-id="244:1977"
            >
              <span
                className="font-medium text-[14px]"
                style={{ fontFamily: "'DM Sans', sans-serif" }}
              >
                Hadir
              </span>
            </button>
            <button
              type="button"
              onClick={() => setRsvpStatus("tidak")}
              className={`absolute border border-[rgba(158,82,82,0.6)] border-solid h-[42px] left-[136px] rounded-[21px] top-[258px] w-[114px] cursor-pointer transition-colors ${
                rsvpStatus === "tidak"
                  ? "bg-[#9e5252] text-white"
                  : "bg-transparent text-[#9e5252]"
              }`}
              data-node-id="244:1979"
            >
              <span
                className="font-medium text-[14px]"
                style={{ fontFamily: "'DM Sans', sans-serif" }}
              >
                Tidak Hadir
              </span>
            </button>
            <button
              type="button"
              onClick={() => setRsvpStatus("ragu")}
              className={`absolute border border-[rgba(158,82,82,0.6)] border-solid h-[42px] left-[258px] rounded-[21px] top-[258px] w-[108px] cursor-pointer transition-colors ${
                rsvpStatus === "ragu"
                  ? "bg-[#9e5252] text-white"
                  : "bg-transparent text-[#9e5252]"
              }`}
              data-node-id="244:1981"
            >
              <span
                className="font-medium text-[14px]"
                style={{ fontFamily: "'DM Sans', sans-serif" }}
              >
                Ragu
              </span>
            </button>

            <p
              className="absolute font-medium leading-[normal] left-[24px] text-[#212529] text-[14px] top-[328px] w-[342px]"
              style={{ fontFamily: "'DM Sans', sans-serif" }}
              data-node-id="244:1983"
            >
              Jumlah Tamu
            </p>
            <div
              className="absolute bg-white border border-[rgba(158,82,82,0.35)] border-solid h-[48px] left-[24px] rounded-[10px] top-[354px] w-[342px] flex items-center justify-center gap-6"
              data-node-id="244:1984"
            >
              <button
                type="button"
                onClick={() => setGuestCount(Math.max(1, guestCount - 1))}
                className="text-[#212529] text-[20px] font-medium px-2 cursor-pointer"
                style={{ fontFamily: "'DM Sans', sans-serif" }}
              >
                −
              </button>
              <span
                className="text-[#212529] text-[20px] font-medium min-w-[20px] text-center"
                style={{ fontFamily: "'DM Sans', sans-serif" }}
              >
                {guestCount}
              </span>
              <button
                type="button"
                onClick={() => setGuestCount(Math.min(10, guestCount + 1))}
                className="text-[#212529] text-[20px] font-medium px-2 cursor-pointer"
                style={{ fontFamily: "'DM Sans', sans-serif" }}
              >
                +
              </button>
            </div>
            <button
              type="button"
              onClick={() => {
                setRsvpSent(true);
                setTimeout(() => setRsvpSent(false), 3000);
              }}
              className="absolute bg-[#9e5252] hover:bg-[#8b4545] h-[50px] left-[24px] rounded-[25px] top-[432px] w-[342px] cursor-pointer transition-colors"
              data-node-id="244:1986"
            >
              <p
                className="-translate-x-1/2 absolute font-semibold leading-[normal] left-[171px] text-[15px] text-center text-white top-[16px] w-[342px]"
                style={{ fontFamily: "'DM Sans', sans-serif" }}
                data-node-id="244:1987"
              >
                {rsvpSent ? "Terkirim ✓" : "Kirim"}
              </p>
            </button>
            <p
              className="-translate-x-1/2 absolute font-normal leading-[normal] left-[195px] text-[13px] text-[rgba(33,37,41,0.8)] text-center top-[508px] w-[290px]"
              style={{ fontFamily: "'DM Sans', sans-serif" }}
              data-node-id="244:1988"
            >
              Anda juga dapat meninggalkan pesan suara atau video singkat di
              bagian berikutnya.
            </p>
          </section>
        </EnvelopeBurgundyReveal>

        {/* ============================================================== */}
        {/* SECTION 9: PERSONAL MESSAGE (244:1989, 390 x 900)               */}
        {/* ============================================================== */}
        <EnvelopeBurgundyReveal>
          <section
            className="bg-[#fff1f1] relative w-[390px] h-[900px] overflow-hidden"
            data-node-id="244:1989"
            data-name="9 Personal Message"
          >
            <p
              className="-translate-x-1/2 absolute font-medium leading-[normal] left-[195px] text-[#9e5252] text-[34px] text-center top-[52px] w-[390px]"
              style={{ fontFamily: "'Cormorant Infant', serif" }}
              data-node-id="244:1990"
            >
              Pesan Pribadi
            </p>
            <p
              className="-translate-x-1/2 absolute font-normal leading-[1.4] left-[195px] text-[#212529] text-[14px] text-center top-[112px] w-[290px]"
              style={{ fontFamily: "'DM Sans', sans-serif" }}
              data-node-id="244:1991"
            >
              Rekam pesan suara atau video singkat untuk kedua mempelai
              (maksimal 10 detik).
            </p>

            {/* Tab Suara-Video */}
            <div
              className="absolute border border-[rgba(158,82,82,0.7)] border-solid h-[40px] left-[95px] rounded-[20px] top-[190px] w-[200px]"
              data-node-id="244:1992"
            >
              <div
                className="absolute bg-[#9e5252] h-[36px] rounded-[18px] top-px w-[98px] transition-all duration-300"
                style={{ left: msgTab === "suara" ? 1 : 99 }}
                data-node-id="244:1993"
              />
              <button
                type="button"
                onClick={() => setMsgTab("suara")}
                className={`-translate-x-1/2 absolute font-medium leading-[normal] left-[49px] text-[14px] text-center top-[9px] w-[100px] cursor-pointer transition-colors ${
                  msgTab === "suara" ? "text-white" : "text-[#9e5252]"
                }`}
                style={{ fontFamily: "'DM Sans', sans-serif" }}
                data-node-id="244:1994"
              >
                Suara
              </button>
              <button
                type="button"
                onClick={() => setMsgTab("video")}
                className={`-translate-x-1/2 absolute font-medium leading-[normal] left-[149px] text-[14px] text-center top-[9px] w-[100px] cursor-pointer transition-colors ${
                  msgTab === "video" ? "text-white" : "text-[#9e5252]"
                }`}
                style={{ fontFamily: "'DM Sans', sans-serif" }}
                data-node-id="244:1995"
              >
                Video
              </button>
            </div>

            {/* Recorder Card */}
            <div
              className="absolute bg-[rgba(255,255,255,0.7)] border border-[rgba(158,82,82,0.35)] border-solid drop-shadow-[0px_5px_7px_rgba(102,38,38,0.18)] h-[430px] left-[24px] rounded-[22px] top-[256px] w-[342px]"
              data-node-id="244:1996"
            >
              {ENVELOPE_BURGUNDY_WAVE_BARS.map((bar, idx) => {
                const isBarActive = idx < Math.round((recordSeconds / 10) * 34);
                return (
                  <div
                    key={idx}
                    className={`absolute rounded-[2px] w-[3.5px] transition-colors ${
                      isBarActive
                        ? "bg-[#9e5252]"
                        : "bg-[rgba(158,82,82,0.28)]"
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
                className="-translate-x-1/2 absolute font-medium leading-[normal] left-[170px] text-[#2c2c2c] text-[32px] text-center top-[117px] w-[342px]"
                style={{ fontFamily: "'DM Sans', sans-serif" }}
                data-node-id="244:2031"
              >
                {`00:${String(recordSeconds).padStart(2, "0")} / 00:10`}
              </p>
              <div
                className="absolute bg-[rgba(158,82,82,0.2)] h-[3px] left-[23px] rounded-[2px] top-[183px] w-[294px]"
                data-node-id="244:2032"
              />
              <div
                className="absolute bg-[#9e5252] h-[3px] left-[23px] rounded-[2px] top-[183px] transition-all duration-300"
                style={{ width: `${Math.round((recordSeconds / 10) * 294)}px` }}
                data-node-id="244:2033"
              />
              <button
                type="button"
                onClick={() => setIsRecording(!isRecording)}
                className={`absolute left-[130px] size-[80px] top-[207px] cursor-pointer transition-transform ${
                  isRecording ? "scale-95 animate-pulse" : "hover:scale-105"
                }`}
                data-node-id="244:2034"
              >
                <img
                  alt="Rekam"
                  className="absolute block inset-0 max-w-none size-full"
                  src="/templates/envelope-burgundy/btn-rekam.svg"
                />
              </button>
              <p
                className="-translate-x-1/2 absolute font-normal leading-[normal] left-[170px] text-[14px] text-[rgba(33,37,41,0.8)] text-center top-[303px] w-[342px]"
                style={{ fontFamily: "'DM Sans', sans-serif" }}
                data-node-id="244:2039"
              >
                Ketuk untuk merekam atau berhenti
              </p>
              <button
                type="button"
                onClick={() => {
                  setIsRecording(false);
                  setRecordSeconds(0);
                }}
                className="absolute border border-[rgba(158,82,82,0.7)] border-solid h-[44px] left-[23px] rounded-[22px] top-[351px] w-[140px] cursor-pointer hover:bg-[#9e5252]/5"
                data-node-id="244:2040"
              >
                <p
                  className="-translate-x-1/2 absolute font-semibold leading-[normal] left-[69px] text-[#9e5252] text-[15px] text-center top-[12px] w-[140px]"
                  style={{ fontFamily: "'DM Sans', sans-serif" }}
                  data-node-id="244:2041"
                >
                  Rekam Ulang
                </p>
              </button>
              <button
                type="button"
                onClick={() => setIsRecording(false)}
                className="absolute border border-[rgba(158,82,82,0.7)] border-solid h-[44px] left-[177px] rounded-[22px] top-[351px] w-[140px] cursor-pointer hover:bg-[#9e5252]/5"
                data-node-id="244:2042"
              >
                <p
                  className="-translate-x-1/2 absolute font-semibold leading-[normal] left-[69px] text-[#9e5252] text-[15px] text-center top-[12px] w-[140px]"
                  style={{ fontFamily: "'DM Sans', sans-serif" }}
                  data-node-id="244:2043"
                >
                  Putar
                </p>
              </button>
            </div>

            <p
              className="-translate-x-1/2 absolute font-normal leading-[normal] left-[195px] text-[13px] text-[rgba(33,37,41,0.85)] text-center top-[708px] w-[290px]"
              style={{ fontFamily: "'DM Sans', sans-serif" }}
              data-node-id="244:2044"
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
              className="absolute bg-[#9e5252] hover:bg-[#8b4545] h-[50px] left-[24px] rounded-[25px] top-[776px] w-[342px] cursor-pointer transition-colors"
              data-node-id="244:2045"
            >
              <p
                className="-translate-x-1/2 absolute font-semibold leading-[normal] left-[171px] text-[15px] text-center text-white top-[16px] w-[342px]"
                style={{ fontFamily: "'DM Sans', sans-serif" }}
                data-node-id="244:2046"
              >
                {msgSent ? "Pesan & RSVP Terkirim ✓" : "Kirim Bersama RSVP"}
              </p>
            </button>
          </section>
        </EnvelopeBurgundyReveal>

        {/* ============================================================== */}
        {/* SECTION 10: CLOSING - FOOTER (244:2047, 390 x 944)              */}
        {/* ============================================================== */}
        <EnvelopeBurgundyReveal>
          <section
            className="bg-[#fff1f1] relative w-[390px] h-[944px] overflow-hidden"
            data-node-id="244:2047"
            data-name="10 Closing - Footer"
          >
            <p
              className="-translate-x-1/2 absolute font-medium leading-[normal] left-[195px] text-[#9e5252] text-[30px] text-center top-[56px] w-[390px]"
              style={{ fontFamily: "'Cormorant Infant', serif" }}
              data-node-id="244:2048"
            >
              Terima Kasih
            </p>
            <p
              className="-translate-x-1/2 absolute font-normal leading-[1.5] left-[195px] text-[#212529] text-[15px] text-center top-[108px] w-[300px]"
              style={{ fontFamily: "'DM Sans', sans-serif" }}
              data-node-id="244:2049"
            >
              Suatu kebahagiaan dan kehormatan bagi kami apabila
              Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu.
            </p>
            <p
              className="-translate-x-1/2 absolute font-semibold leading-[normal] left-[195px] text-[#2c2c2c] text-[20px] text-center top-[206px] w-[390px]"
              style={{ fontFamily: "'Cormorant Infant', serif" }}
              data-node-id="244:2050"
            >
              Wassalamualaikum Wr. Wb.
            </p>
            <p
              className="-translate-x-1/2 absolute leading-[normal] left-[195px] not-italic text-[#9e5252] text-[52px] text-center top-[246px] w-[390px]"
              style={{ fontFamily: "'Alex Brush', cursive" }}
              data-node-id="244:2051"
            >{`Elyana & Syahril`}</p>
            <p
              className="-translate-x-1/2 absolute font-normal leading-[normal] left-[195px] text-[14px] text-[rgba(33,37,41,0.85)] text-center top-[330px] w-[390px]"
              style={{ fontFamily: "'DM Sans', sans-serif" }}
              data-node-id="244:2052"
            >
              Kami yang berbahagia, Keluarga Besar Mempelai
            </p>
            <p
              className="-translate-x-1/2 absolute font-normal leading-[normal] left-[195px] text-[13px] text-[rgba(33,37,41,0.8)] text-center top-[380px] w-[390px]"
              style={{ fontFamily: "'DM Sans', sans-serif" }}
              data-node-id="244:2053"
            >
              Informasi lebih lanjut: [Kontak penyelenggara]
            </p>

            {/* Ilustrasi Envelope Footer */}
            <div
              className="absolute h-[424px] left-0 overflow-clip top-[520px] w-[390px]"
              data-node-id="244:2054"
              data-name="Ilustrasi envelope"
            >
              <div
                className="absolute bg-[#fff1f1] h-[1170px] left-0 right-0 top-[-300px]"
                data-node-id="244:2055"
                data-name="Article"
              >
                <div
                  className="-translate-y-1/2 absolute aspect-[376/399.5] left-[11.7px] right-[11.7px] top-[calc(50%-84.05px)]"
                  data-node-id="244:2056"
                >
                  <div className="absolute inset-0 overflow-hidden pointer-events-none">
                    <img
                      alt=""
                      className="absolute left-0 max-w-none size-full top-0"
                      src="/templates/envelope-burgundy/envelope1.png"
                    />
                  </div>
                </div>
                <div
                  className="-translate-y-1/2 absolute aspect-[250.60964840555425/301.5964248270966] flex items-center justify-center left-[69.69px] right-[69.7px] top-[calc(50%-118.15px)]"
                  data-node-id="244:2057"
                  style={{ containerType: "size" }}
                >
                  <div className="-rotate-18 flex-none h-[hypot(31.9145cqw,81.6176cqh)] w-[hypot(68.0855cqw,-18.3824cqh)]">
                    <div className="border-b-[41.925px] border-l-[4.875px] border-r-[4.875px] border-solid border-t-[4.875px] border-white relative size-full">
                      <div className="absolute inset-0 overflow-hidden pointer-events-none">
                        <img
                          alt="Elyana & Syahril"
                          className="absolute left-0 max-w-none size-full top-0 object-cover"
                          src="/templates/envelope-burgundy/couple-photo.png"
                        />
                      </div>
                    </div>
                  </div>
                </div>
                <div
                  className="-translate-y-1/2 absolute aspect-[376/201.58999633789062] left-[11.7px] right-[11.7px] top-[calc(50%+12.43px)]"
                  data-node-id="244:2058"
                >
                  <div className="absolute inset-0 overflow-hidden pointer-events-none">
                    <img
                      alt=""
                      className="absolute left-0 max-w-none size-full top-0"
                      src="/templates/envelope-burgundy/envelope2.png"
                    />
                  </div>
                </div>
                <div
                  className="eb-flower-right absolute aspect-[132/165.1300048828125] left-[267.15px] right-[-5.85px] top-[calc(50%-61.39px)]"
                  data-node-id="244:2059"
                >
                  <div className="absolute inset-0 overflow-hidden pointer-events-none">
                    <img
                      alt=""
                      className="absolute left-0 max-w-none size-full top-0"
                      src="/templates/envelope-burgundy/flower.png"
                    />
                  </div>
                </div>
                <div
                  className="eb-flower-left absolute aspect-[132/165.1300048828125] left-[-33.15px] right-[294.45px] top-[calc(50%+83.84px)]"
                  data-node-id="244:2060"
                >
                  <div className="absolute inset-0 overflow-hidden pointer-events-none">
                    <img
                      alt=""
                      className="absolute left-0 max-w-none size-full top-0"
                      src="/templates/envelope-burgundy/flower.png"
                    />
                  </div>
                </div>
                <div
                  className="eb-butterfly-a absolute aspect-[80/53.61000061035156] left-[35.1px] right-[276.9px] top-[calc(50%-6.1px)]"
                  data-node-id="244:2061"
                >
                  <div className="absolute inset-0 overflow-hidden pointer-events-none">
                    <img
                      alt=""
                      className="absolute left-0 max-w-none size-full top-0"
                      src="/templates/envelope-burgundy/butterfly.png"
                    />
                  </div>
                </div>
                <div
                  className="eb-butterfly-b absolute aspect-[80/53.61000061035156] left-[245.7px] right-[66.3px] top-[calc(50%-35.96px)]"
                  data-node-id="244:2062"
                >
                  <div className="absolute inset-0 overflow-hidden pointer-events-none">
                    <img
                      alt=""
                      className="absolute left-0 max-w-none size-full top-0"
                      src="/templates/envelope-burgundy/butterfly.png"
                    />
                  </div>
                </div>
              </div>
            </div>
          </section>
        </EnvelopeBurgundyReveal>
      </div>
    </div>
  );
}

export default EnvelopeBurgundyInvitation;
