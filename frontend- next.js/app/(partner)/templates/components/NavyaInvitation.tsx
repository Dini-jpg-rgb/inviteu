"use client";

import React, { useEffect, useMemo, useState } from "react";

export interface NavyaInvitationProps {
  coupleNames?: string;
  brideName?: string;
  groomName?: string;
  weddingDate?: string;
  guestName?: string;
  venue?: string;
}

export const NAVYA_FONTS = {
  ibarra: "'Ibarra Real Nova', Georgia, serif",
  inter: "'Inter', sans-serif",
};

export const NAVYA_WAVE_BARS = [
  { left: "23px", top: "61px", height: "8px", active: true },
  { left: "31.7px", top: "45.87px", height: "38.26px", active: true },
  { left: "40.4px", top: "39.01px", height: "51.984px", active: true },
  { left: "49.1px", top: "43.67px", height: "42.668px", active: true },
  { left: "57.8px", top: "59.89px", height: "10.218px", active: true },
  { left: "66.5px", top: "45.12px", height: "39.758px", active: true },
  { left: "75.2px", top: "39.07px", height: "51.854px", active: true },
  { left: "83.9px", top: "44.51px", height: "40.988px", active: true },
  { left: "92.6px", top: "58.79px", height: "12.429px", active: true },
  { left: "101.3px", top: "44.42px", height: "41.159px", active: true },
  { left: "110px", top: "39.2px", height: "51.596px", active: true },
  { left: "118.7px", top: "45.39px", height: "39.227px", active: true },
  { left: "127.4px", top: "57.69px", height: "14.624px", active: true },
  { left: "136.1px", top: "43.77px", height: "42.457px", active: true },
  { left: "144.8px", top: "39.4px", height: "51.209px", active: true },
  { left: "153.5px", top: "46.31px", height: "37.39px", active: true },
  { left: "162.2px", top: "56.6px", height: "16.797px", active: true },
  { left: "170.9px", top: "43.18px", height: "43.648px", active: true },
  { left: "179.6px", top: "39.65px", height: "50.695px", active: true },
  { left: "188.3px", top: "47.26px", height: "35.483px", active: true },
  { left: "197px", top: "55.53px", height: "18.94px", active: true },
  { left: "205.7px", top: "42.64px", height: "44.728px", active: true },
  { left: "214.4px", top: "39.97px", height: "50.056px", active: false },
  { left: "223.1px", top: "48.24px", height: "33.513px", active: false },
  { left: "231.8px", top: "54.48px", height: "21.046px", active: false },
  { left: "240.5px", top: "42.15px", height: "45.692px", active: false },
  { left: "249.2px", top: "40.35px", height: "49.294px", active: false },
  { left: "257.9px", top: "49.26px", height: "31.488px", active: false },
  { left: "266.6px", top: "53.45px", height: "23.107px", active: false },
  { left: "275.3px", top: "41.73px", height: "46.538px", active: false },
  { left: "284px", top: "40.79px", height: "48.412px", active: false },
  { left: "292.7px", top: "50.29px", height: "29.412px", active: false },
  { left: "301.4px", top: "52.44px", height: "25.117px", active: false },
  { left: "310.1px", top: "41.37px", height: "47.263px", active: false },
];

export function NavyaMotionStyles() {
  return (
    <style>{`
      @keyframes navyaWindSwayLeft {
        0%, 100% { transform: rotate(0deg) translate3d(0px, 0px, 0px); }
        50% { transform: rotate(2.4deg) translate3d(2px, -2px, 0px); }
      }
      @keyframes navyaWindSwayRight {
        0%, 100% { transform: scaleX(-1) rotate(0deg) translate3d(0px, 0px, 0px); }
        50% { transform: scaleX(-1) rotate(2.4deg) translate3d(2px, -2px, 0px); }
      }
      @keyframes navyaFloralBranchLeft {
        0%, 100% { transform: rotate(0deg) translateY(0px); }
        50% { transform: rotate(1.8deg) translateY(-3px); }
      }
      @keyframes navyaFloralBranchRight {
        0%, 100% { transform: scaleX(-1) rotate(0deg) translateY(0px); }
        50% { transform: scaleX(-1) rotate(1.8deg) translateY(-3px); }
      }
      @keyframes navyaTallStemLeft {
        0%, 100% { transform: scaleX(-1) rotate(0deg); }
        50% { transform: scaleX(-1) rotate(2.2deg); }
      }
      @keyframes navyaTallStemRight {
        0%, 100% { transform: rotate(0deg); }
        50% { transform: rotate(-2.2deg); }
      }
      @keyframes navyaWavePulse {
        0%, 100% { transform: scaleY(1); }
        50% { transform: scaleY(0.55); }
      }
      .navya-sway-left {
        animation: navyaWindSwayLeft 5.6s ease-in-out infinite;
        transform-origin: 50% 95%;
      }
      .navya-sway-right {
        animation: navyaWindSwayRight 6.1s ease-in-out infinite 0.5s;
        transform-origin: 50% 95%;
      }
      .navya-branch-left {
        animation: navyaFloralBranchLeft 6.4s ease-in-out infinite;
        transform-origin: 15% 50%;
      }
      .navya-branch-right {
        animation: navyaFloralBranchRight 6.8s ease-in-out infinite 0.7s;
        transform-origin: 50% 50%;
      }
      .navya-stem-left {
        animation: navyaTallStemLeft 5.8s ease-in-out infinite;
        transform-origin: 50% 95%;
      }
      .navya-stem-right {
        animation: navyaTallStemRight 6.2s ease-in-out infinite 0.4s;
        transform-origin: 50% 95%;
      }
      .navya-wave-animate {
        animation: navyaWavePulse 1.1s ease-in-out infinite;
        transform-origin: center;
      }
    `}</style>
  );
}

export function NavyaInvitation({
  coupleNames = "Navya & Arien",
  brideName = "Navya Naveli",
  groomName = "Arien Saputra",
  weddingDate = "Sunday, 28 December 2025",
  guestName = "[Nama Tamu]",
  venue = "Ballroom Hotel Grand Dafam Q",
}: NavyaInvitationProps) {
  // 4-stage Cover Smart Animate:
  // 1 = Proto Navya 1 - Awal (165:2032)
  // 2 = Proto Navya 2 - Tengah (165:2046)
  // 3 = Proto Navya 3 - Akhir (klik Buka Undangan) (165:2060)
  // 4 = Proto Navya 4 - Membuka (165:2074)
  const [coverStage, setCoverStage] = useState<1 | 2 | 3 | 4>(1);
  const [isOpened, setIsOpened] = useState(false);

  // Getting Started Carousel (165:2099)
  const [activeSlide, setActiveSlide] = useState(0);

  // Countdown (Target: 28 December 2026)
  const [countdown, setCountdown] = useState({
    days: "30",
    hours: "19",
    minutes: "56",
    seconds: "21",
  });

  // Gallery Lightbox
  const [lightboxSrc, setLightboxSrc] = useState<string | null>(null);

  // RSVP State
  const [rsvpName, setRsvpName] = useState("");
  const [rsvpStatus, setRsvpStatus] = useState<"attend" | "unable">("attend");
  const [rsvpGuests, setRsvpGuests] = useState(2);
  const [rsvpSent, setRsvpSent] = useState(false);

  // Personal Message Recorder State
  const [messageMode, setMessageMode] = useState<"voice" | "video">("voice");
  const [isRecording, setIsRecording] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(7);
  const [messageSent, setMessageSent] = useState(false);

  // Trigger Stage 1 -> Stage 2 -> Stage 3 automatically on mount
  useEffect(() => {
    const t1 = setTimeout(() => {
      setCoverStage(2);
    }, 180);
    const t2 = setTimeout(() => {
      setCoverStage(3);
    }, 900);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);

  // Recording timer simulation
  useEffect(() => {
    if (!isRecording) return;
    const interval = setInterval(() => {
      setRecordSeconds((prev) => {
        if (prev >= 10) {
          setIsRecording(false);
          return 10;
        }
        return prev + 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [isRecording]);

  const chapters = useMemo(
    () => [
      {
        title: "Chapter 1 : The Begining",
        body: "Lorem ipsum dolor sit amet, consectetur\nadipiscing elit. Donec suscipit vehicula\nmaximus.",
      },
      {
        title: "Chapter 2 : Growing Closer",
        body: "Every conversation turned into shared laughter,\nand every quiet moment brought our hearts\ncloser together.",
      },
      {
        title: "Chapter 3 : The Proposal",
        body: "With the blessing of our beloved families,\nwe promised to walk hand in hand into\nforever.",
      },
    ],
    []
  );

  const rundownItems = useMemo(
    () => [
      {
        time: "07.30",
        title: "Guest Arrival",
        desc: "Welcome drinks and registration",
        topTime: "260px",
        topDot: "268px",
        topTitle: "258px",
        topDesc: "282px",
        active: true,
      },
      {
        time: "08.00",
        title: "Holy Matrimony",
        desc: venue,
        topTime: "326px",
        topDot: "334px",
        topTitle: "324px",
        topDesc: "348px",
        active: false,
      },
      {
        time: "10.00",
        title: "Family Photo Session",
        desc: "With family and relatives",
        topTime: "392px",
        topDot: "400px",
        topTitle: "390px",
        topDesc: "414px",
        active: false,
      },
      {
        time: "12.00",
        title: "Reception Begins",
        desc: venue,
        topTime: "458px",
        topDot: "466px",
        topTitle: "456px",
        topDesc: "480px",
        active: false,
      },
      {
        time: "13.00",
        title: "Lunch Together",
        desc: "A meal for all our guests",
        topTime: "524px",
        topDot: "532px",
        topTitle: "522px",
        topDesc: "546px",
        active: false,
      },
      {
        time: "15.00",
        title: "Closing",
        desc: "Prayers and thank you",
        topTime: "590px",
        topDot: "598px",
        topTitle: "588px",
        topDesc: "612px",
        active: false,
      },
    ],
    [venue]
  );

  const handleOpenInvitation = () => {
    setCoverStage(4);
    setTimeout(() => {
      setIsOpened(true);
      const greetingEl = document.getElementById("navya-greeting-section");
      if (greetingEl) {
        greetingEl.scrollIntoView({ behavior: "smooth" });
      }
      setTimeout(() => {
        setCoverStage(3);
      }, 900);
    }, 850);
  };

  return (
    <div className="w-full flex flex-col items-center bg-[#fbf9f2] select-none overflow-x-hidden">
      <NavyaMotionStyles />

      <div className="relative w-[390px] max-w-full overflow-hidden bg-[#fbf9f2] text-[#72705f]">
        {/* ================================================================= */}
        {/* 1. COVER SECTION (Proto Navya 1 -> 2 -> 3 -> 4 Smart Animate)     */}
        {/* ================================================================= */}
        <section
          className="relative w-[390px] h-[812.5px] overflow-hidden bg-top-left"
          data-node-id="165:2060"
          data-name="Proto Navya 3 - Akhir (klik Buka Undangan)"
          style={{
            backgroundImage: `url("/templates/navya/bg-cover-base.png"), linear-gradient(90deg, rgba(204, 35, 35, 0.83) 0%, rgba(204, 35, 35, 0.83) 100%)`,
            backgroundSize: "390px 693.333px, auto auto",
          }}
        >
          <div
            className="absolute h-[812.5px] left-0 overflow-hidden right-0 top-0"
            data-node-id="165:2062"
            data-name="Background"
          >
            {/* Full Cover Background Texture */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
              <img
                alt=""
                className="absolute h-full left-[-8.59%] max-w-none top-0 w-[117.19%]"
                src="/templates/navya/bg-cover.png"
              />
            </div>

            {/* "We're Getting Married" */}
            <div
              className="-translate-x-1/2 absolute flex flex-col font-normal h-[10.156px] italic justify-center leading-[0] left-[calc(50%+0.1px)] text-[#72705f] text-[10.156px] text-center translate-y-1/2 w-[120px] whitespace-nowrap"
              data-node-id="165:2063"
              style={{
                fontFamily: NAVYA_FONTS.ibarra,
                bottom: coverStage === 1 ? "611.21px" : "635.21px",
                opacity: coverStage === 2 || coverStage === 3 ? 1 : 0,
                transition:
                  "bottom 750ms cubic-bezier(0.22, 1, 0.36, 1), opacity 650ms ease",
              }}
            >
              <p className="leading-[10.156px]">{`We're Getting Married`}</p>
            </div>

            {/* "Navya & Arien" */}
            <div
              className="-translate-x-1/2 absolute flex flex-col font-medium h-[40.625px] justify-center leading-[0] left-[calc(50%+0.07px)] not-italic text-[#72705f] text-[38.594px] text-center tracking-[0.3385px] translate-y-1/2 w-[280px] whitespace-nowrap"
              data-node-id="165:2064"
              style={{
                fontFamily: NAVYA_FONTS.inter,
                bottom: coverStage === 1 ? "579.05px" : "603.05px",
                opacity: coverStage === 2 || coverStage === 3 ? 1 : 0,
                transition:
                  "bottom 800ms cubic-bezier(0.22, 1, 0.36, 1) 60ms, opacity 700ms ease 60ms",
              }}
            >
              <p className="leading-[40.625px]">{coupleNames}</p>
            </div>

            {/* "Sunday, 28 December 2025" */}
            <div
              className="-translate-x-1/2 absolute flex flex-col font-normal h-[10.156px] justify-center leading-[0] left-[calc(50%+0.11px)] text-[#72705f] text-[10.156px] text-center translate-y-1/2 w-[150px] whitespace-nowrap"
              data-node-id="165:2065"
              style={{
                fontFamily: NAVYA_FONTS.ibarra,
                bottom: coverStage === 1 ? "540.12px" : "564.12px",
                opacity: coverStage === 2 || coverStage === 3 ? 1 : 0,
                transition:
                  "bottom 850ms cubic-bezier(0.22, 1, 0.36, 1) 120ms, opacity 700ms ease 120ms",
              }}
            >
              <p className="leading-[10.156px]">{weddingDate}</p>
            </div>

            {/* Couple Arch Image: Awal-Masuk-Navya.png */}
            {/* Stage 1: bottom=-43.23px, left=6.77, right=6.77, opacity=0 */}
            {/* Stage 2 & 3: bottom=6.77px, left=6.77, right=6.77, opacity=1 */}
            {/* Stage 4 (Membuka): bottom=-180.02px, left=-134.4px, right=-134.4px, opacity=1 */}
            <div
              className="absolute aspect-[556/735.6599731445312]"
              data-node-id="165:2067"
              data-name="Awal-Masuk-Navya.png"
              style={{
                bottom:
                  coverStage === 1
                    ? "-43.23px"
                    : coverStage === 4
                    ? "-180.02px"
                    : "6.77px",
                left: coverStage === 4 ? "-134.4px" : "6.77px",
                right: coverStage === 4 ? "-134.4px" : "6.77px",
                opacity: coverStage === 1 ? 0 : 1,
                transition:
                  "all 850ms cubic-bezier(0.22, 1, 0.36, 1), opacity 650ms ease",
              }}
            >
              <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <img
                  alt={coupleNames}
                  className="absolute left-0 max-w-none size-full top-0"
                  src="/templates/navya/awal-masuk-navya.png"
                />
              </div>
            </div>

            {/* Bottom Left Flowers: Flowers-Awal-1.png */}
            {/* Stage 1: left=33.85, right=265.91, opacity=0 */}
            {/* Stage 2 & 3: left=33.85, right=265.91, opacity=1 */}
            {/* Stage 4: left=-36.15, right=335.91, opacity=0 */}
            <div
              className="absolute aspect-[133.27000427246094/197.52000427246094] bottom-[8.12px] pointer-events-none"
              data-node-id="165:2068"
              data-name="Flowers-Awal-1.png"
              style={{
                left: coverStage === 4 ? "-36.15px" : "33.85px",
                right: coverStage === 4 ? "335.91px" : "265.91px",
                opacity: coverStage === 2 || coverStage === 3 ? 1 : 0,
                transition:
                  "all 800ms cubic-bezier(0.22, 1, 0.36, 1) 140ms, opacity 600ms ease 140ms",
              }}
            >
              <div className="absolute inset-0 overflow-hidden navya-sway-left">
                <img
                  alt=""
                  className="absolute left-0 max-w-none size-full top-0"
                  src="/templates/navya/flowers-awal-1.png"
                />
              </div>
            </div>

            {/* Bottom Right Flowers (Mirrored): Flowers-Awal-1.png */}
            <div
              className="absolute aspect-[133.27000427246094/197.52000427246094] bottom-[8.12px] flex items-center justify-center pointer-events-none"
              data-node-id="165:2069"
              style={{
                left: coverStage === 4 ? "335.91px" : "265.91px",
                right: coverStage === 4 ? "-36.15px" : "33.85px",
                opacity: coverStage === 2 || coverStage === 3 ? 1 : 0,
                transition:
                  "all 800ms cubic-bezier(0.22, 1, 0.36, 1) 140ms, opacity 600ms ease 140ms",
              }}
            >
              <div className="relative size-full navya-sway-right">
                <img
                  alt=""
                  className="absolute left-0 max-w-none size-full top-0"
                  src="/templates/navya/flowers-awal-1.png"
                />
              </div>
            </div>
          </div>

          {/* Kepada Yth. (Stage 1 & 2: top=78 opacity=0 -> Stage 3: top=54 opacity=1) */}
          <p
            className="-translate-x-1/2 absolute font-normal italic leading-normal left-[195px] text-[#72705f] text-[13px] text-center w-[390px] z-20"
            data-node-id="165:2070"
            style={{
              fontFamily: NAVYA_FONTS.ibarra,
              top: coverStage === 3 ? "54px" : "78px",
              opacity: coverStage === 3 ? 1 : 0,
              transition:
                "top 700ms cubic-bezier(0.22, 1, 0.36, 1), opacity 600ms ease",
            }}
          >
            Kepada Yth.
          </p>

          {/* [Nama Tamu] (Stage 1 & 2: top=98 opacity=0 -> Stage 3: top=74 opacity=1) */}
          <p
            className="-translate-x-1/2 absolute font-bold leading-normal left-[195px] text-[#72705f] text-[20px] text-center w-[390px] z-20"
            data-node-id="165:2071"
            style={{
              fontFamily: NAVYA_FONTS.ibarra,
              top: coverStage === 3 ? "74px" : "98px",
              opacity: coverStage === 3 ? 1 : 0,
              transition:
                "top 700ms cubic-bezier(0.22, 1, 0.36, 1) 60ms, opacity 600ms ease 60ms",
            }}
          >
            {guestName}
          </p>

          {/* Buka Undangan Button (Stage 1 & 2: top=736 opacity=0 -> Stage 3: top=712 opacity=1) */}
          <button
            type="button"
            onClick={handleOpenInvitation}
            className="absolute bg-[rgba(255,255,255,0.85)] border border-[rgba(114,112,95,0.45)] border-solid cursor-pointer drop-shadow-[0px_4px_6px_rgba(77,71,51,0.16)] hover:bg-white active:scale-95 h-[40px] left-[115px] rounded-[20px] w-[160px] z-30"
            data-node-id="165:2072"
            data-name="btn-buka-undangan"
            style={{
              top: coverStage === 3 ? "712px" : "736px",
              opacity: coverStage === 3 ? 1 : 0,
              pointerEvents: coverStage === 3 ? "auto" : "none",
              transition:
                "top 750ms cubic-bezier(0.22, 1, 0.36, 1) 120ms, opacity 650ms ease 120ms, transform 150ms ease",
            }}
          >
            <span
              className="-translate-x-1/2 absolute font-normal leading-normal left-[79px] text-[#72705f] text-[15px] text-center top-[9px] w-[160px]"
              style={{ fontFamily: NAVYA_FONTS.ibarra }}
            >
              {isOpened ? "Undangan Terbuka" : "Buka Undangan"}
            </span>
          </button>
        </section>

        {/* ================================================================= */}
        {/* MAIN CONTENT (Proto Navya 5 - Undangan (scroll) 165:2088)         */}
        {/* ================================================================= */}
        <div
          className="relative bg-[#fbf9f2] w-[390px] flex flex-col"
          data-node-id="165:2089"
          data-name="Konten"
        >
          {/* --------------------------------------------------------------- */}
          {/* 2. GREETING - OPENING (165:2090 - 390 x 330)                    */}
          {/* --------------------------------------------------------------- */}
          <section
            id="navya-greeting-section"
            className="relative h-[330px] w-[390px] overflow-hidden"
            data-node-id="165:2090"
            data-name="2 Greeting - Opening"
          >
            <img
              alt=""
              className="absolute inset-0 max-w-none object-cover pointer-events-none size-full"
              src="/templates/navya/bg-section.png"
            />
            <p
              className="-translate-x-1/2 absolute font-normal italic leading-normal left-[195px] text-[#72705f] text-[15px] text-center top-[44px] w-[390px]"
              data-node-id="165:2091"
              style={{ fontFamily: NAVYA_FONTS.ibarra }}
            >
              You’re invited to our wedding ceremony
            </p>
            <p
              className="-translate-x-1/2 absolute font-bold leading-normal left-[195px] text-[#72705f] text-[22px] text-center top-[68px] w-[390px]"
              data-node-id="165:2092"
              style={{ fontFamily: NAVYA_FONTS.ibarra }}
            >
              {guestName}
            </p>
            <p
              className="-translate-x-1/2 absolute font-normal leading-[1.5] left-[195px] text-[#72705f] text-[15px] text-center top-[122px] w-[290px]"
              data-node-id="165:2093"
              style={{ fontFamily: NAVYA_FONTS.ibarra }}
            >
              It is with deepest pride and greatest pleasure that we welcome you
              to the marriage of
            </p>
            <p
              className="-translate-x-1/2 absolute font-medium leading-normal left-[195px] not-italic text-[#72705f] text-[38px] text-center top-[206px] w-[390px]"
              data-node-id="165:2094"
              style={{ fontFamily: NAVYA_FONTS.inter }}
            >
              {coupleNames}
            </p>
            <div
              className="absolute bg-[rgba(114,112,95,0.4)] h-px left-[155px] top-[274px] w-[80px]"
              data-node-id="165:2095"
            />
          </section>

          {/* --------------------------------------------------------------- */}
          {/* 3A. EVENT INTRODUCTION - GETTING STARTED (165:2096 - 390 x 650) */}
          {/* --------------------------------------------------------------- */}
          <section
            className="relative h-[650px] w-[390px] overflow-hidden"
            data-node-id="165:2096"
            data-name="3 Event Introduction - Getting Started"
          >
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
              <img
                alt=""
                className="absolute h-[106.67%] left-0 max-w-none top-[-3.33%] w-full"
                src="/templates/navya/bg-section.png"
              />
            </div>

            <div
              className="-translate-y-1/2 absolute h-[272.865px] left-0 overflow-hidden right-0 top-1/2"
              data-node-id="165:2097"
              data-name="Container"
            >
              <div
                className="-translate-y-1/2 absolute flex flex-col font-medium h-[114.427px] justify-center leading-[0] left-[106.49px] not-italic right-[106.36px] text-[#72705f] text-[48.885px] text-center top-[53.83px] tracking-[0.3385px]"
                data-node-id="165:2098"
                style={{ fontFamily: NAVYA_FONTS.inter }}
              >
                <p className="leading-[54.167px] mb-0">Getting</p>
                <p className="leading-[54.167px]">Started</p>
              </div>

              {/* Carousel Region (165:2099) */}
              <div
                className="absolute h-[144.219px] left-0 overflow-hidden right-0 top-[125.26px]"
                data-node-id="165:2099"
                data-name="Region - Carousel"
              >
                <div className="absolute inset-[0_6.77px_10.83px_6.77px]">
                  <div
                    className="-translate-y-1/2 absolute flex flex-col font-medium h-[14px] justify-center leading-[0] left-[60.94px] text-[#72705f] text-[11.51px] top-[26.07px]"
                    data-node-id="165:2101"
                    style={{ fontFamily: NAVYA_FONTS.ibarra }}
                  >
                    <p className="leading-[11.51px]">
                      {chapters[activeSlide].title}
                    </p>
                  </div>
                  <div
                    className="absolute border-[0.677px] border-[rgba(114,112,95,0.3)] border-solid h-[69.74px] left-[60.94px] right-[60.94px] rounded-[6.771px] top-[52.14px]"
                    data-node-id="165:2102"
                  >
                    <div
                      className="-translate-y-1/2 absolute flex flex-col font-medium h-[44px] justify-center left-[13.54px] right-[20px] text-[#72705f] text-[11.51px] top-[34px] whitespace-pre-line text-left"
                      data-node-id="165:2103"
                      style={{ fontFamily: NAVYA_FONTS.ibarra }}
                    >
                      <p className="leading-[14px]">
                        {chapters[activeSlide].body}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Previous Slide Button (165:2104) */}
              <button
                type="button"
                onClick={() =>
                  setActiveSlide(
                    (prev) => (prev - 1 + chapters.length) % chapters.length
                  )
                }
                aria-label="Previous slide"
                className="absolute flex h-[24px] w-[24px] items-center justify-center left-[28px] top-[175px] cursor-pointer z-20 hover:scale-110 transition-transform"
                data-node-id="165:2104"
              >
                <div className="-rotate-180 -scale-x-100 w-[10px] h-[13px] relative">
                  <img
                    alt=""
                    className="block max-w-none size-full"
                    src="/templates/navya/carousel-prev.svg"
                  />
                </div>
              </button>

              {/* Next Slide Button (165:2106) */}
              <button
                type="button"
                onClick={() =>
                  setActiveSlide((prev) => (prev + 1) % chapters.length)
                }
                aria-label="Next slide"
                className="absolute flex h-[24px] w-[24px] items-center justify-center right-[28px] top-[175px] cursor-pointer z-20 hover:scale-110 transition-transform"
                data-node-id="165:2106"
              >
                <div className="-rotate-180 -scale-x-100 w-[10px] h-[13px] relative">
                  <img
                    alt=""
                    className="block max-w-none size-full"
                    src="/templates/navya/carousel-next.svg"
                  />
                </div>
              </button>

              {/* Slide Dots (165:2108-2110) */}
              {[0, 1, 2].map((idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActiveSlide(idx)}
                  aria-label={`Go to slide ${idx + 1}`}
                  className={`absolute bg-black h-[4.063px] w-[4.063px] rounded-[2.031px] top-[265.42px] cursor-pointer transition-opacity ${
                    activeSlide === idx ? "opacity-100" : "opacity-20"
                  }`}
                  style={{ left: `${180.78 + idx * 12.19}px` }}
                />
              ))}

              {/* Side Flowers Left & Right (165:2111 & 165:2112) */}
              <div
                className="absolute aspect-[89.58999633789062/371.1700134277344] flex items-center justify-center left-0 right-[329.34px] top-[35.09px] pointer-events-none"
                data-node-id="165:2111"
              >
                <div className="relative size-full navya-stem-left">
                  <img
                    alt=""
                    className="absolute left-0 max-w-none size-full top-0"
                    src="/templates/navya/flowers-navya-4.png"
                  />
                </div>
              </div>
              <div
                className="absolute aspect-[89.58999633789062/371.1700134277344] left-[329.34px] right-0 top-[35.09px] pointer-events-none"
                data-node-id="165:2112"
              >
                <div className="relative size-full navya-stem-right">
                  <img
                    alt=""
                    className="absolute left-0 max-w-none size-full top-0"
                    src="/templates/navya/flowers-navya-4.png"
                  />
                </div>
              </div>
            </div>
          </section>

          {/* --------------------------------------------------------------- */}
          {/* 3B. THE GROOM & BRIDE (165:2113 - 390 x 1250.573)               */}
          {/* --------------------------------------------------------------- */}
          <section
            className="relative h-[1250.573px] w-[390px] overflow-hidden bg-top-left"
            data-node-id="165:2113"
            data-name="3 Event Introduction - The Groom & Bride"
            style={{
              backgroundImage: `url("/templates/navya/bg-section.png"), linear-gradient(90deg, rgb(255, 255, 255) 0%, rgb(255, 255, 255) 100%)`,
              backgroundSize: "36.111px 36.111px, auto auto",
            }}
          >
            <div
              className="-translate-y-1/2 absolute flex flex-col font-medium h-[33.854px] justify-center leading-[0] left-[46.31px] not-italic right-[46.17px] text-[#72705f] text-[32.5px] text-center top-[91.41px] tracking-[0.3385px]"
              data-node-id="165:2114"
              style={{ fontFamily: NAVYA_FONTS.inter }}
            >
              <p className="leading-[33.854px]">{`The Groom & Bride`}</p>
            </div>

            {/* Bride Photo: Profil-Navya2.png (165:2115) */}
            <div
              className="absolute aspect-[576/576] left-0 right-0 top-[155.73px]"
              data-node-id="165:2115"
              data-name="Profil-Navya2.png"
            >
              <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <img
                  alt={brideName}
                  className="absolute left-0 max-w-none size-full top-0"
                  src="/templates/navya/profil-navya.png"
                />
              </div>
            </div>

            {/* Bride Name & Parents */}
            <div
              className="-translate-y-1/2 absolute flex flex-col font-medium h-[36.563px] justify-center leading-[0] left-[40px] not-italic right-[40px] text-[#72705f] text-[29.047px] text-center top-[567.4px]"
              data-node-id="165:2116"
              style={{ fontFamily: NAVYA_FONTS.inter }}
            >
              <p className="leading-[36.563px]">{brideName}</p>
            </div>
            <div
              className="-translate-y-1/2 absolute flex flex-col font-normal h-[25.052px] justify-center leading-[0] left-[80px] right-[80px] text-[#72705f] text-[10.156px] text-center top-[602.94px]"
              data-node-id="165:2117"
              style={{ fontFamily: NAVYA_FONTS.ibarra }}
            >
              <p className="leading-[12.188px] mb-0">The Daughter Of</p>
              <p className="leading-[12.188px]">{`Mr. Luis & Mrs. Angel`}</p>
            </div>
            <div
              className="absolute bg-[rgba(255,255,255,0.55)] border-[#c9c9c9] border-[0.677px] border-solid h-[18.281px] left-[158.14px] right-[158.15px] rounded-[6.771px] top-[632.4px]"
              data-node-id="165:2118"
            >
              <div
                className="-translate-x-1/2 -translate-y-1/2 absolute flex flex-col font-normal h-[8.802px] justify-center leading-[0] left-[36.28px] text-[#72705f] text-[8.802px] text-center top-[8.46px] w-[55px]"
                style={{ fontFamily: NAVYA_FONTS.ibarra }}
              >
                <p className="leading-[8.802px]">@Instagram</p>
              </div>
            </div>

            {/* Groom Photo: Profil-Arien2.png (165:2120) */}
            <div
              className="absolute aspect-[576/576] left-0 right-0 top-[654.06px]"
              data-node-id="165:2120"
              data-name="Profil-Arien2.png"
            >
              <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <img
                  alt={groomName}
                  className="absolute left-0 max-w-none size-full top-0"
                  src="/templates/navya/profil-arien.png"
                />
              </div>
            </div>

            {/* Groom Name & Parents */}
            <div
              className="-translate-y-1/2 absolute flex flex-col font-medium h-[36.563px] justify-center leading-[0] left-[40px] not-italic right-[40px] text-[#72705f] text-[28.438px] text-center top-[1065.73px]"
              data-node-id="165:2121"
              style={{ fontFamily: NAVYA_FONTS.inter }}
            >
              <p className="leading-[36.563px]">{groomName}</p>
            </div>
            <div
              className="-translate-y-1/2 absolute flex flex-col font-normal h-[25.052px] justify-center leading-[0] left-[80px] right-[80px] text-[#72705f] text-[10.156px] text-center top-[1101.28px]"
              data-node-id="165:2122"
              style={{ fontFamily: NAVYA_FONTS.ibarra }}
            >
              <p className="leading-[12.188px] mb-0">The Son Of</p>
              <p className="leading-[12.188px]">{`Mr. Luis & Mrs. Angel`}</p>
            </div>
            <div
              className="absolute bg-[rgba(255,255,255,0.55)] border-[#c9c9c9] border-[0.677px] border-solid h-[18.281px] left-[158.14px] right-[158.15px] rounded-[6.771px] top-[1130.73px]"
              data-node-id="165:2123"
            >
              <div
                className="-translate-x-1/2 -translate-y-1/2 absolute flex flex-col font-normal h-[8.802px] justify-center leading-[0] left-[36.28px] text-[#72705f] text-[8.802px] text-center top-[8.46px] w-[55px]"
                style={{ fontFamily: NAVYA_FONTS.ibarra }}
              >
                <p className="leading-[8.802px]">@Instagram</p>
              </div>
            </div>

            {/* Floral Wreath Overlays on Portraits: Flowersprofil.png (165:2125 & 165:2126) */}
            <div
              className="absolute aspect-[289.44000244140625/350.3599853515625] left-[13.54px] right-[180.48px] top-[275.76px] pointer-events-none"
              data-node-id="165:2125"
              data-name="Flowersprofil.png"
            >
              <div className="absolute inset-0 overflow-hidden navya-branch-left">
                <img
                  alt=""
                  className="absolute left-0 max-w-none size-full top-0"
                  src="/templates/navya/flowers-profil.png"
                />
              </div>
            </div>
            <div
              className="absolute aspect-[289.44000244140625/350.3599853515625] flex items-center justify-center left-[180.48px] right-[13.54px] top-[779.08px] pointer-events-none"
              data-node-id="165:2126"
            >
              <div className="relative size-full navya-branch-right">
                <img
                  alt=""
                  className="absolute left-0 max-w-none size-full top-0"
                  src="/templates/navya/flowers-profil.png"
                />
              </div>
            </div>
          </section>

          {/* --------------------------------------------------------------- */}
          {/* 4A. EVENT DETAILS - SAVE THE DATE (165:2127 - 390 x 650)        */}
          {/* --------------------------------------------------------------- */}
          <section
            className="relative h-[650px] w-[390px] overflow-hidden"
            data-node-id="165:2127"
            data-name="4 Event Details - Save the Date"
          >
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
              <img
                alt=""
                className="absolute h-[106.67%] left-0 max-w-none top-[-3.33%] w-full"
                src="/templates/navya/bg-section.png"
              />
            </div>

            {/* Top Geometric Pattern Banner (165:2128) */}
            <div
              className="-translate-x-1/2 -translate-y-1/2 absolute h-[113.378px] left-1/2 top-[calc(50%-267.11px)] w-[390px]"
              data-node-id="165:2128"
              data-name="Pattern-Navya-1.png"
            >
              <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <img
                  alt=""
                  className="absolute left-0 max-w-none size-full top-0"
                  src="/templates/navya/pattern-navya-1.png"
                />
              </div>
            </div>

            {/* Save The Date Stacked Heading (165:2129) */}
            <div
              className="-translate-x-1/2 -translate-y-1/2 absolute flex flex-col font-medium h-[168.594px] justify-center leading-[0] left-[calc(50%+0.07px)] not-italic text-[#72705f] text-[53.219px] text-center top-[calc(50%-95.66px)] tracking-[0.3385px] w-[140px]"
              data-node-id="165:2129"
              style={{ fontFamily: NAVYA_FONTS.inter }}
            >
              <p className="leading-[54.167px] mb-0">Save</p>
              <p className="leading-[54.167px] mb-0">The</p>
              <p className="leading-[54.167px]">Date</p>
            </div>

            {/* 2x2 Countdown Grid (165:2138 - 165:2149) */}
            <div
              className="-translate-y-1/2 absolute h-[37.917px] leading-[0] left-[33.85px] right-[195px] rounded-[13.542px] text-[#72705f] text-center top-[calc(50%+31.97px)]"
              data-node-id="165:2138"
              style={{ fontFamily: NAVYA_FONTS.ibarra }}
            >
              <div className="-translate-y-1/2 absolute flex flex-col font-thin justify-center inset-x-0 text-[20.313px] top-[10.5px]">
                <p className="leading-[20.313px]">{countdown.days}</p>
              </div>
              <div className="-translate-y-1/2 absolute flex flex-col font-normal h-[17.604px] justify-center inset-x-0 text-[8.802px] top-[29.11px]">
                <p className="leading-[17.604px]">Days</p>
              </div>
            </div>

            <div
              className="-translate-y-1/2 absolute border-[#212529] border-l-[0.677px] border-solid h-[37.917px] leading-[0] left-[195px] right-[33.85px] text-[#72705f] text-center top-[calc(50%+31.97px)]"
              data-node-id="165:2141"
              style={{ fontFamily: NAVYA_FONTS.ibarra }}
            >
              <div className="-translate-y-1/2 absolute flex flex-col font-thin justify-center inset-x-0 text-[20.313px] top-[10.5px]">
                <p className="leading-[20.313px]">{countdown.hours}</p>
              </div>
              <div className="-translate-y-1/2 absolute flex flex-col font-normal h-[17.604px] justify-center inset-x-0 text-[8.802px] top-[29.11px]">
                <p className="leading-[17.604px]">Hours</p>
              </div>
            </div>

            <div
              className="-translate-y-1/2 absolute h-[37.917px] leading-[0] left-[33.85px] right-[195px] rounded-[13.542px] text-[#72705f] text-center top-[calc(50%+69.89px)]"
              data-node-id="165:2144"
              style={{ fontFamily: NAVYA_FONTS.ibarra }}
            >
              <div className="-translate-y-1/2 absolute flex flex-col font-thin justify-center inset-x-0 text-[20.313px] top-[10.5px]">
                <p className="leading-[20.313px]">{countdown.minutes}</p>
              </div>
              <div className="-translate-y-1/2 absolute flex flex-col font-normal h-[17.604px] justify-center inset-x-0 text-[8.802px] top-[29.11px]">
                <p className="leading-[17.604px]">Minutes</p>
              </div>
            </div>

            <div
              className="-translate-y-1/2 absolute border-[#212529] border-l-[0.677px] border-solid h-[37.917px] leading-[0] left-[195px] right-[33.85px] text-[#72705f] text-center top-[calc(50%+69.89px)]"
              data-node-id="165:2147"
              style={{ fontFamily: NAVYA_FONTS.ibarra }}
            >
              <div className="-translate-y-1/2 absolute flex flex-col font-thin justify-center inset-x-0 text-[20.313px] top-[10.5px]">
                <p className="leading-[20.313px]">{countdown.seconds}</p>
              </div>
              <div className="-translate-y-1/2 absolute flex flex-col font-normal h-[17.604px] justify-center inset-x-0 text-[8.802px] top-[29.11px]">
                <p className="leading-[17.604px]">Seconds</p>
              </div>
            </div>

            {/* Remind Me Button (165:2130) */}
            <a
              className="-translate-x-1/2 -translate-y-1/2 absolute bg-[rgba(255,255,255,0.55)] block border-[#c9c9c9] border-[0.677px] border-solid cursor-pointer h-[18.281px] left-1/2 rounded-[6.771px] top-[calc(50%+111.53px)] w-[72.407px] hover:bg-white transition-colors"
              href="https://calendar.google.com/calendar/render?action=TEMPLATE&text=Pernikahan+Navya+%26+Arien&dates=20251228T000000Z/20251228T070000Z&location=Ballroom+Hotel+Grand+Dafam+Q"
              target="_blank"
              rel="noreferrer"
              data-node-id="165:2130"
            >
              <div
                className="-translate-x-1/2 -translate-y-1/2 absolute flex flex-col font-normal h-[8.802px] justify-center leading-[0] left-1/2 text-[#72705f] text-[8.802px] text-center top-[8.46px] w-[60px]"
                style={{ fontFamily: NAVYA_FONTS.ibarra }}
              >
                <p className="leading-[8.802px]">Remind Me</p>
              </div>
            </a>

            {/* It's The Day (165:2132) */}
            <div
              className="-translate-x-1/2 -translate-y-1/2 absolute flex flex-col font-medium h-[33.854px] justify-center leading-[0] left-[calc(50%+0.06px)] not-italic text-[#72705f] text-[31.891px] text-center top-[calc(50%+205.31px)] tracking-[0.3385px] w-[200px]"
              data-node-id="165:2132"
              style={{ fontFamily: NAVYA_FONTS.inter }}
            >
              <p className="leading-[33.854px]">{`It's The Day`}</p>
            </div>
            <div
              className="-translate-x-1/2 -translate-y-1/2 absolute flex flex-col font-normal h-[23.021px] justify-center leading-[0] left-[calc(50%+0.07px)] text-[#72705f] text-[10.156px] text-center top-[calc(50%+239.16px)] tracking-[0.3385px] w-[320px]"
              data-node-id="165:2133"
              style={{ fontFamily: NAVYA_FONTS.ibarra }}
            >
              <p className="leading-[10.156px] mb-0">
                Two souls, destined to be together, joining as one in a journey
                of love,
              </p>
              <p className="leading-[10.156px]">trust, and endless happines.</p>
            </div>

            <div
              className="-translate-x-1/2 -translate-y-1/2 absolute flex flex-col font-normal h-[21.667px] justify-center leading-[0] left-[calc(50%+0.12px)] text-[#72705f] text-[16.927px] text-center top-[calc(50%+284.52px)] w-[90px]"
              data-node-id="165:2134"
              style={{ fontFamily: NAVYA_FONTS.ibarra }}
            >
              <p className="leading-[16.927px]">SUNDAY,</p>
            </div>
            <div
              className="-translate-x-1/2 -translate-y-1/2 absolute flex items-baseline justify-center left-1/2 text-[#72705f] text-[16.927px] text-center top-[calc(50%+301.45px)] whitespace-nowrap"
              style={{ fontFamily: NAVYA_FONTS.ibarra }}
            >
              <span>29</span>
              <sup className="text-[11px] ml-0.5">th</sup>
              <span>, DECEMBER 2025</span>
            </div>
          </section>

          {/* --------------------------------------------------------------- */}
          {/* 4B. HOLY MATRIMONY & RECEPTION (165:2150 - 390 x 812.5)         */}
          {/* --------------------------------------------------------------- */}
          <section
            className="relative h-[812.5px] w-[390px] overflow-hidden bg-top-left"
            data-node-id="165:2150"
            data-name="4 Event Details - Holy Matrimony & Reception"
            style={{
              backgroundImage: `url("/templates/navya/bg-section.png")`,
              backgroundSize: "36.111px 36.111px",
            }}
          >
            {/* Arch Columns & Fountain Image (165:2151) */}
            <div
              className="absolute h-[812.5px] left-0 top-0 w-[390px]"
              data-node-id="165:2151"
              data-name="Image"
            >
              <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <img
                  alt=""
                  className="absolute h-full left-[-10.16%] max-w-none top-0 w-[120.32%]"
                  src="/templates/navya/event-arch-bg.png"
                />
              </div>
            </div>

            {/* Holy Matrimony */}
            <div
              className="-translate-y-1/2 absolute flex flex-col font-normal h-[27.083px] justify-center leading-[0] left-[60px] not-italic right-[60px] text-[#72705f] text-[25.391px] text-center top-[calc(50%-105.69px)] tracking-[0.3385px]"
              data-node-id="165:2152"
              style={{ fontFamily: NAVYA_FONTS.inter }}
            >
              <p className="leading-[27.083px]">Holy Matrimony</p>
            </div>
            <div
              className="-translate-y-1/2 absolute flex flex-col font-normal h-[12.188px] justify-center leading-[0] left-[100px] right-[100px] text-[#72705f] text-[12.188px] text-center top-[calc(50%-79.28px)]"
              data-node-id="165:2153"
              style={{ fontFamily: NAVYA_FONTS.ibarra }}
            >
              <p className="leading-[12.188px]">08.00 - 10.00 WITA</p>
            </div>
            <div
              className="-translate-y-1/2 absolute flex flex-col font-medium h-[14.896px] justify-center leading-[0] left-[80px] right-[80px] text-[#72705f] text-[12.188px] text-center top-[calc(50%-59.64px)]"
              data-node-id="165:2154"
              style={{ fontFamily: NAVYA_FONTS.ibarra }}
            >
              <p className="leading-[14.625px]">{venue}</p>
            </div>
            <div
              className="-translate-y-1/2 absolute flex flex-col font-normal h-[15.234px] italic justify-center leading-[0] left-[90px] right-[90px] text-[#72705f] text-[10.156px] text-center top-[calc(50%-44.18px)]"
              data-node-id="165:2155"
              style={{ fontFamily: NAVYA_FONTS.ibarra }}
            >
              <p className="leading-[15.234px]">Jln. Lorem ipsum is a placeh</p>
            </div>

            <div
              className="-translate-y-1/2 absolute border-black border-solid border-t-[0.677px] h-[0.677px] left-[134.77px] right-[134.77px] top-[calc(50%-19.3px)]"
              data-node-id="165:2156"
            />

            {/* Reception */}
            <div
              className="-translate-y-1/2 absolute flex flex-col font-normal h-[27.083px] justify-center leading-[0] left-[90px] not-italic right-[90px] text-[#72705f] text-[25.729px] text-center top-[calc(50%+11.51px)] tracking-[0.3385px]"
              data-node-id="165:2157"
              style={{ fontFamily: NAVYA_FONTS.inter }}
            >
              <p className="leading-[27.083px]">Reception</p>
            </div>
            <div
              className="-translate-y-1/2 absolute flex flex-col font-normal h-[12.188px] justify-center leading-[0] left-[100px] right-[100px] text-[#72705f] text-[12.188px] text-center top-[calc(50%+37.92px)]"
              data-node-id="165:2158"
              style={{ fontFamily: NAVYA_FONTS.ibarra }}
            >
              <p className="leading-[12.188px]">12.00 - 15.00 WITA</p>
            </div>
            <div
              className="-translate-y-1/2 absolute flex flex-col font-medium h-[14.896px] justify-center leading-[0] left-[80px] right-[80px] text-[#72705f] text-[12.188px] text-center top-[calc(50%+57.55px)]"
              data-node-id="165:2159"
              style={{ fontFamily: NAVYA_FONTS.ibarra }}
            >
              <p className="leading-[14.625px]">{venue}</p>
            </div>
            <div
              className="-translate-y-1/2 absolute flex flex-col font-normal h-[15.234px] italic justify-center leading-[0] left-[90px] right-[90px] text-[#72705f] text-[10.156px] text-center top-[calc(50%+73.02px)]"
              data-node-id="165:2160"
              style={{ fontFamily: NAVYA_FONTS.ibarra }}
            >
              <p className="leading-[15.234px]">Jln. Lorem ipsum is a placeh</p>
            </div>

            <a
              className="-translate-y-1/2 absolute bg-[rgba(255,255,255,0.55)] block border-[#c9c9c9] border-[0.677px] border-solid cursor-pointer h-[18.281px] left-[160.26px] right-[160.25px] rounded-[6.771px] top-[calc(50%+110.09px)] hover:bg-white transition-colors"
              href="https://www.google.com/maps/search/?api=1&query=Ballroom+Hotel+Grand+Dafam+Q"
              target="_blank"
              rel="noreferrer"
              data-node-id="165:2161"
            >
              <div
                className="-translate-x-1/2 -translate-y-1/2 absolute flex flex-col font-normal h-[8.802px] justify-center leading-[0] left-1/2 text-[#72705f] text-[8.802px] text-center top-[8.46px] w-[60px]"
                style={{ fontFamily: NAVYA_FONTS.ibarra }}
              >
                <p className="leading-[8.802px]">View Maps</p>
              </div>
            </a>
          </section>

          {/* --------------------------------------------------------------- */}
          {/* 5. EVENT AGENDA / RUNDOWN (165:2163 - 390 x 700)                */}
          {/* --------------------------------------------------------------- */}
          <section
            className="relative h-[700px] w-[390px] overflow-hidden"
            data-node-id="165:2163"
            data-name="5 Event Agenda (opsional)"
          >
            <img
              alt=""
              className="absolute inset-0 max-w-none object-cover pointer-events-none size-full"
              src="/templates/navya/bg-section.png"
            />
            <div
              className="-translate-x-1/2 -translate-y-1/2 absolute h-[113.378px] left-1/2 top-[calc(50%-293.31px)] w-[390px]"
              data-node-id="165:2164"
            >
              <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <img
                  alt=""
                  className="absolute left-0 max-w-none size-full top-0"
                  src="/templates/navya/pattern-navya-1.png"
                />
              </div>
            </div>

            <p
              className="-translate-x-1/2 absolute font-medium leading-normal left-[195px] not-italic text-[#72705f] text-[42px] text-center top-[138px] w-[390px]"
              data-node-id="165:2165"
              style={{ fontFamily: NAVYA_FONTS.inter }}
            >
              Rundown
            </p>
            <p
              className="-translate-x-1/2 absolute font-normal italic leading-normal left-[195px] text-[#72705f] text-[15px] text-center top-[200px] w-[390px]"
              data-node-id="165:2166"
              style={{ fontFamily: NAVYA_FONTS.ibarra }}
            >
              The flow of our special day
            </p>

            {/* Timeline Vertical Line (165:2167) */}
            <div
              className="absolute h-[330px] left-[141px] top-[274px] w-0"
              data-node-id="165:2167"
            >
              <div className="absolute inset-[-0.15%_-0.5px]">
                <img
                  alt=""
                  className="block max-w-none size-full"
                  src="/templates/navya/rundown-line.svg"
                />
              </div>
            </div>

            {rundownItems.map((item) => (
              <React.Fragment key={item.time}>
                <p
                  className="-translate-x-full absolute font-normal leading-normal left-[124px] text-[#72705f] text-[18px] text-right w-[100px]"
                  style={{
                    fontFamily: NAVYA_FONTS.ibarra,
                    top: item.topTime,
                  }}
                >
                  {item.time}
                </p>
                <div
                  className="absolute left-[135px] size-[12px]"
                  style={{ top: item.topDot }}
                >
                  <img
                    alt=""
                    className="absolute block inset-0 max-w-none size-full"
                    src={
                      item.active
                        ? "/templates/navya/rundown-dot-active.svg"
                        : "/templates/navya/rundown-dot.svg"
                    }
                  />
                </div>
                <p
                  className="absolute font-bold leading-normal left-[164px] text-[#72705f] text-[18px] w-[210px] text-left"
                  style={{
                    fontFamily: NAVYA_FONTS.ibarra,
                    top: item.topTitle,
                  }}
                >
                  {item.title}
                </p>
                <p
                  className="absolute font-normal italic leading-normal left-[164px] text-[14px] text-[rgba(114,112,95,0.8)] w-[210px] text-left"
                  style={{
                    fontFamily: NAVYA_FONTS.ibarra,
                    top: item.topDesc,
                  }}
                >
                  {item.desc}
                </p>
              </React.Fragment>
            ))}
          </section>

          {/* --------------------------------------------------------------- */}
          {/* 6. LOCATION - MAP (165:2192 - 390 x 680)                        */}
          {/* --------------------------------------------------------------- */}
          <section
            className="relative h-[680px] w-[390px] overflow-hidden"
            data-node-id="165:2192"
            data-name="6 Location - Map"
          >
            <img
              alt=""
              className="absolute inset-0 max-w-none object-cover pointer-events-none size-full"
              src="/templates/navya/bg-section.png"
            />
            <p
              className="-translate-x-1/2 absolute font-medium leading-normal left-[195px] not-italic text-[#72705f] text-[42px] text-center top-[56px] w-[390px]"
              data-node-id="165:2193"
              style={{ fontFamily: NAVYA_FONTS.inter }}
            >
              Location
            </p>
            <div
              className="absolute h-[240px] left-[24px] top-[132px] w-[342px]"
              data-node-id="165:2194"
              data-name="map-placeholder"
            >
              <div className="absolute inset-[-3.33%_-3.51%_-6.67%_-3.51%]">
                <img
                  alt="Map"
                  className="block max-w-none size-full"
                  src="/templates/navya/map-placeholder.svg"
                />
              </div>
            </div>
            <p
              className="-translate-x-1/2 absolute font-bold leading-normal left-[195px] text-[#72705f] text-[19px] text-center top-[398px] w-[390px]"
              data-node-id="165:2209"
              style={{ fontFamily: NAVYA_FONTS.ibarra }}
            >
              {venue}
            </p>
            <p
              className="-translate-x-1/2 absolute font-normal italic leading-normal left-[195px] text-[#72705f] text-[15px] text-center top-[430px] w-[390px]"
              data-node-id="165:2210"
              style={{ fontFamily: NAVYA_FONTS.ibarra }}
            >
              Jln. Lorem ipsum is a placeholder
            </p>
            <p
              className="-translate-x-1/2 absolute font-normal italic leading-normal left-[195px] text-[14px] text-[rgba(114,112,95,0.8)] text-center top-[466px] w-[270px]"
              data-node-id="165:2211"
              style={{ fontFamily: NAVYA_FONTS.ibarra }}
            >
              Holy Matrimony and Reception are held at the same venue
            </p>
            <a
              className="absolute bg-[rgba(255,255,255,0.7)] block border border-[rgba(114,112,95,0.4)] border-solid cursor-pointer h-[40px] left-[100px] rounded-[20px] top-[520px] w-[190px] hover:bg-white transition-colors"
              href="https://www.google.com/maps/search/?api=1&query=Ballroom+Hotel+Grand+Dafam+Q"
              target="_blank"
              rel="noreferrer"
              data-node-id="165:2212"
            >
              <p
                className="-translate-x-1/2 absolute font-normal leading-normal left-[94px] text-[#72705f] text-[15px] text-center top-[10px] w-[190px]"
                style={{ fontFamily: NAVYA_FONTS.ibarra }}
              >
                Open Google Maps
              </p>
            </a>

            {/* Side Flowers (165:2214 & 165:2215) */}
            <div
              className="absolute aspect-[89.58999633789062/371.1700134277344] flex items-center justify-center left-[352.37px] right-0 top-[470px] pointer-events-none"
              data-node-id="165:2215"
            >
              <div className="relative size-full navya-stem-left">
                <img
                  alt=""
                  className="absolute left-0 max-w-none size-full top-0"
                  src="/templates/navya/flowers-navya-4.png"
                />
              </div>
            </div>
          </section>

          {/* --------------------------------------------------------------- */}
          {/* 7. GALLERY (165:2216 - 390 x 1080)                              */}
          {/* --------------------------------------------------------------- */}
          <section
            className="relative h-[1080px] w-[390px] overflow-hidden"
            data-node-id="165:2216"
            data-name="7 Gallery"
          >
            <img
              alt=""
              className="absolute inset-0 max-w-none object-cover pointer-events-none size-full"
              src="/templates/navya/bg-section.png"
            />
            <p
              className="-translate-x-1/2 absolute font-medium leading-normal left-[195px] not-italic text-[#72705f] text-[38px] text-center top-[56px] w-[390px]"
              data-node-id="165:2217"
              style={{ fontFamily: NAVYA_FONTS.inter }}
            >
              Snapshot of Love
            </p>
            <p
              className="-translate-x-1/2 absolute font-normal italic leading-normal left-[195px] text-[#72705f] text-[15px] text-center top-[110px] w-[390px]"
              data-node-id="165:2218"
              style={{ fontFamily: NAVYA_FONTS.ibarra }}
            >
              Moments we cherish together
            </p>

            {/* Foto 1 (Navya) */}
            <div
              onClick={() => setLightboxSrc("/templates/navya/profil-navya.png")}
              className="absolute border-3 border-solid border-white h-[230px] left-[24px] rounded-[16px] shadow-[0px_4px_12px_0px_rgba(77,71,51,0.16)] top-[160px] w-[165px] cursor-pointer hover:scale-[1.02] transition-transform"
              data-node-id="165:2219"
            >
              <img
                alt="Gallery 1"
                className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[16px] size-full"
                src="/templates/navya/profil-navya.png"
              />
            </div>

            {/* Foto 2 (Arien) */}
            <div
              onClick={() => setLightboxSrc("/templates/navya/profil-arien.png")}
              className="absolute border-3 border-solid border-white h-[230px] left-[201px] rounded-[16px] shadow-[0px_4px_12px_0px_rgba(77,71,51,0.16)] top-[184px] w-[165px] cursor-pointer hover:scale-[1.02] transition-transform"
              data-node-id="165:2220"
            >
              <img
                alt="Gallery 2"
                className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[16px] size-full"
                src="/templates/navya/profil-arien.png"
              />
            </div>

            {/* Foto 3 */}
            <div
              onClick={() => setLightboxSrc("/templates/navya/foto-3.png")}
              className="absolute border-3 border-solid border-white h-[240px] left-[24px] rounded-[16px] shadow-[0px_4px_12px_0px_rgba(77,71,51,0.16)] top-[430px] w-[342px] cursor-pointer hover:scale-[1.01] transition-transform"
              data-node-id="165:2221"
            >
              <img
                alt="Gallery 3"
                className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[16px] size-full"
                src="/templates/navya/foto-3.png"
              />
            </div>

            {/* Video Card */}
            <div
              onClick={() => setLightboxSrc("/templates/navya/profil-navya.png")}
              className="absolute border-3 border-solid border-white h-[210px] left-[24px] overflow-hidden rounded-[16px] shadow-[0px_4px_12px_0px_rgba(77,71,51,0.16)] top-[694px] w-[342px] cursor-pointer group"
              data-node-id="165:2222"
            >
              <img
                alt="Video Moments"
                className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[16px] size-full"
                src="/templates/navya/profil-navya.png"
              />
              <div className="absolute bg-[rgba(0,0,0,0.2)] h-[210px] left-[-3px] top-[-3px] w-[342px]" />
              <div className="absolute left-[140px] size-[56px] top-[74px] group-hover:scale-110 transition-transform">
                <img
                  alt=""
                  className="absolute block inset-0 max-w-none size-full"
                  src="/templates/navya/play-circle.svg"
                />
              </div>
              <div className="absolute h-[22px] left-[162px] top-[91px] w-[18px] group-hover:scale-110 transition-transform">
                <img
                  alt=""
                  className="absolute block inset-0 max-w-none size-full"
                  src="/templates/navya/play-icon.svg"
                />
              </div>
            </div>

            {/* Foto 4 */}
            <div
              onClick={() => setLightboxSrc("/templates/navya/profil-arien.png")}
              className="absolute border-3 border-solid border-white h-[130px] left-[24px] rounded-[12px] shadow-[0px_4px_12px_0px_rgba(77,71,51,0.16)] top-[928px] w-[165px] cursor-pointer hover:scale-[1.02] transition-transform"
              data-node-id="165:2226"
            >
              <img
                alt="Gallery 4"
                className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[12px] size-full"
                src="/templates/navya/profil-arien.png"
              />
            </div>

            {/* Foto 5 */}
            <div
              onClick={() => setLightboxSrc("/templates/navya/foto-3.png")}
              className="absolute border-3 border-solid border-white h-[130px] left-[201px] rounded-[12px] shadow-[0px_4px_12px_0px_rgba(77,71,51,0.16)] top-[928px] w-[165px] cursor-pointer hover:scale-[1.02] transition-transform"
              data-node-id="165:2227"
            >
              <img
                alt="Gallery 5"
                className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[12px] size-full"
                src="/templates/navya/foto-3.png"
              />
            </div>
          </section>

          {/* --------------------------------------------------------------- */}
          {/* 8. RSVP (165:2228 - 390 x 600)                                  */}
          {/* --------------------------------------------------------------- */}
          <section
            className="relative h-[600px] w-[390px] overflow-hidden"
            data-node-id="165:2228"
            data-name="8 RSVP"
          >
            <img
              alt=""
              className="absolute inset-0 max-w-none object-cover pointer-events-none size-full"
              src="/templates/navya/bg-section.png"
            />
            <p
              className="-translate-x-1/2 absolute font-medium leading-normal left-[195px] not-italic text-[#72705f] text-[46px] text-center top-[56px] w-[390px]"
              data-node-id="165:2229"
              style={{ fontFamily: NAVYA_FONTS.inter }}
            >
              RSVP
            </p>
            <p
              className="-translate-x-1/2 absolute font-normal italic leading-normal left-[195px] text-[#72705f] text-[15px] text-center top-[122px] w-[390px]"
              data-node-id="165:2230"
              style={{ fontFamily: NAVYA_FONTS.ibarra }}
            >
              Kindly let us know if you can join us
            </p>

            <input
              type="text"
              value={rsvpName}
              onChange={(e) => setRsvpName(e.target.value)}
              placeholder="Your name"
              className="absolute bg-[rgba(255,255,255,0.7)] border border-[rgba(114,112,95,0.35)] border-solid h-[44px] left-[24px] rounded-[8px] top-[172px] w-[342px] px-[15px] text-[15px] text-[#72705f] placeholder:text-[rgba(114,112,95,0.6)] focus:outline-none"
              data-node-id="165:2231"
              style={{ fontFamily: NAVYA_FONTS.ibarra }}
            />

            <p
              className="absolute font-normal leading-normal left-[24px] text-[#72705f] text-[15px] top-[238px] w-[342px] text-left"
              data-node-id="165:2233"
              style={{ fontFamily: NAVYA_FONTS.ibarra }}
            >
              Will you attend the wedding?
            </p>

            <button
              type="button"
              onClick={() => setRsvpStatus("attend")}
              className={`absolute h-[40px] left-[24px] rounded-[8px] top-[266px] w-[165px] cursor-pointer transition-colors ${
                rsvpStatus === "attend"
                  ? "bg-[#72705f] text-white"
                  : "border border-[rgba(114,112,95,0.5)] border-solid text-[#72705f] bg-transparent"
              }`}
              data-node-id="165:2234"
            >
              <span
                className="font-normal text-[15px]"
                style={{ fontFamily: NAVYA_FONTS.ibarra }}
              >
                Excited to Attend
              </span>
            </button>

            <button
              type="button"
              onClick={() => setRsvpStatus("unable")}
              className={`absolute h-[40px] left-[201px] rounded-[8px] top-[266px] w-[165px] cursor-pointer transition-colors ${
                rsvpStatus === "unable"
                  ? "bg-[#72705f] text-white"
                  : "border border-[rgba(114,112,95,0.5)] border-solid text-[#72705f] bg-transparent"
              }`}
              data-node-id="165:2236"
            >
              <span
                className="font-normal text-[15px]"
                style={{ fontFamily: NAVYA_FONTS.ibarra }}
              >
                Unable to Attend
              </span>
            </button>

            <p
              className="absolute font-normal leading-normal left-[24px] text-[#72705f] text-[15px] top-[330px] w-[342px] text-left"
              data-node-id="165:2238"
              style={{ fontFamily: NAVYA_FONTS.ibarra }}
            >
              Number of guests
            </p>

            {/* Stepper (165:2239) */}
            <div
              className="absolute bg-[rgba(255,255,255,0.7)] border border-[rgba(114,112,95,0.35)] border-solid h-[44px] left-[24px] rounded-[8px] top-[358px] w-[342px] flex items-center justify-center gap-8"
              data-node-id="165:2239"
              style={{ fontFamily: NAVYA_FONTS.inter }}
            >
              <button
                type="button"
                onClick={() => setRsvpGuests((g) => Math.max(1, g - 1))}
                className="text-[20px] font-medium text-[#72705f] px-3 cursor-pointer"
              >
                −
              </button>
              <span className="text-[20px] font-medium text-[#72705f] min-w-[20px] text-center">
                {rsvpGuests}
              </span>
              <button
                type="button"
                onClick={() => setRsvpGuests((g) => Math.min(10, g + 1))}
                className="text-[20px] font-medium text-[#72705f] px-3 cursor-pointer"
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
              className="absolute bg-[#72705f] hover:bg-[#5e5c4d] h-[46px] left-[24px] rounded-[23px] top-[430px] w-[342px] cursor-pointer transition-colors"
              data-node-id="165:2241"
            >
              <span
                className="font-normal text-[17px] text-white"
                style={{ fontFamily: NAVYA_FONTS.ibarra }}
              >
                {rsvpSent ? "RSVP Sent ✓" : "Send RSVP"}
              </span>
            </button>

            <p
              className="-translate-x-1/2 absolute font-normal italic leading-normal left-[195px] text-[14px] text-[rgba(114,112,95,0.8)] text-center top-[498px] w-[290px]"
              data-node-id="165:2243"
              style={{ fontFamily: NAVYA_FONTS.ibarra }}
            >
              You can also leave a short voice or video message below.
            </p>
          </section>

          {/* --------------------------------------------------------------- */}
          {/* 9. PERSONAL MESSAGE (165:2244 - 390 x 900)                      */}
          {/* --------------------------------------------------------------- */}
          <section
            className="relative h-[900px] w-[390px] overflow-hidden"
            data-node-id="165:2244"
            data-name="9 Personal Message"
          >
            <img
              alt=""
              className="absolute inset-0 max-w-none object-cover pointer-events-none size-full"
              src="/templates/navya/bg-section.png"
            />
            <p
              className="-translate-x-1/2 absolute font-medium leading-normal left-[195px] not-italic text-[#72705f] text-[36px] text-center top-[56px] w-[390px]"
              data-node-id="165:2245"
              style={{ fontFamily: NAVYA_FONTS.inter }}
            >
              Personal Message
            </p>
            <p
              className="-translate-x-1/2 absolute font-normal italic leading-[1.4] left-[195px] text-[#72705f] text-[15px] text-center top-[112px] w-[290px]"
              data-node-id="165:2246"
              style={{ fontFamily: NAVYA_FONTS.ibarra }}
            >
              Record a short voice or video message for the couple (maximum 10
              seconds).
            </p>

            {/* Voice / Video Toggle Pill (165:2247) */}
            <div
              className="absolute border border-[rgba(114,112,95,0.6)] border-solid h-[38px] left-[95px] rounded-[19px] top-[184px] w-[200px]"
              data-node-id="165:2247"
            >
              <div
                className="absolute bg-[#72705f] h-[34px] rounded-[17px] top-px w-[98px] transition-all duration-300"
                style={{ left: messageMode === "voice" ? "1px" : "99px" }}
              />
              <button
                type="button"
                onClick={() => setMessageMode("voice")}
                className={`-translate-x-1/2 absolute font-normal leading-normal left-[49px] text-[15px] text-center top-[8px] w-[100px] cursor-pointer transition-colors ${
                  messageMode === "voice" ? "text-white" : "text-[#72705f]"
                }`}
                style={{ fontFamily: NAVYA_FONTS.ibarra }}
              >
                Voice
              </button>
              <button
                type="button"
                onClick={() => setMessageMode("video")}
                className={`-translate-x-1/2 absolute font-normal leading-normal left-[149px] text-[15px] text-center top-[8px] w-[100px] cursor-pointer transition-colors ${
                  messageMode === "video" ? "text-white" : "text-[#72705f]"
                }`}
                style={{ fontFamily: NAVYA_FONTS.ibarra }}
              >
                Video
              </button>
            </div>

            {/* Recorder Card (165:2251) */}
            <div
              className="absolute bg-[rgba(255,255,255,0.65)] border border-[rgba(114,112,95,0.3)] border-solid drop-shadow-[0px_4px_6px_rgba(77,71,51,0.16)] h-[440px] left-[24px] rounded-[24px] top-[246px] w-[342px]"
              data-node-id="165:2251"
              data-name="recorder-card"
            >
              {NAVYA_WAVE_BARS.map((bar, idx) => (
                <div
                  key={idx}
                  className={`absolute rounded-[2px] w-[3.5px] ${
                    bar.active ? "bg-[#72705f]" : "bg-[rgba(114,112,95,0.28)]"
                  } ${isRecording || isPlaying ? "navya-wave-animate" : ""}`}
                  style={{
                    left: bar.left,
                    top: bar.top,
                    height: bar.height,
                    animationDelay: `${(idx % 7) * 120}ms`,
                  }}
                />
              ))}

              <p
                className="-translate-x-1/2 absolute font-medium leading-normal left-[170px] not-italic text-[#72705f] text-[30px] text-center top-[119px] w-[342px]"
                data-node-id="165:2286"
                style={{ fontFamily: NAVYA_FONTS.inter }}
              >
                {`00:${String(recordSeconds).padStart(2, "0")} / 00:10`}
              </p>

              <div className="absolute bg-[rgba(114,112,95,0.2)] h-[3px] left-[23px] rounded-[2px] top-[183px] w-[294px]" />
              <div
                className="absolute bg-[#72705f] h-[3px] left-[23px] rounded-[2px] top-[183px] transition-all duration-300"
                style={{ width: `${(recordSeconds / 10) * 294}px` }}
              />

              <button
                type="button"
                onClick={() => {
                  if (isRecording) {
                    setIsRecording(false);
                  } else {
                    setRecordSeconds(1);
                    setIsRecording(true);
                  }
                }}
                className="absolute left-[130px] size-[80px] top-[209px] cursor-pointer hover:scale-105 active:scale-95 transition-transform"
                data-node-id="165:2289"
              >
                <img
                  alt="Record"
                  className="absolute block inset-0 max-w-none size-full"
                  src="/templates/navya/btn-rekam.svg"
                />
              </button>

              <p
                className="-translate-x-1/2 absolute font-normal italic leading-normal left-[170px] text-[15px] text-[rgba(114,112,95,0.85)] text-center top-[305px] w-[342px]"
                data-node-id="165:2294"
                style={{ fontFamily: NAVYA_FONTS.ibarra }}
              >
                {isRecording ? "Recording... tap to stop" : "Tap to record or stop"}
              </p>

              <button
                type="button"
                onClick={() => {
                  setIsRecording(false);
                  setIsPlaying(false);
                  setRecordSeconds(0);
                }}
                className="absolute bg-[rgba(255,255,255,0)] border border-[rgba(114,112,95,0.4)] border-solid hover:bg-white/50 h-[42px] left-[23px] rounded-[21px] top-[355px] w-[140px] cursor-pointer transition-colors"
                data-node-id="165:2295"
              >
                <span
                  className="font-normal text-[#72705f] text-[15px]"
                  style={{ fontFamily: NAVYA_FONTS.ibarra }}
                >
                  Re-record
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsPlaying((p) => !p);
                  if (!isPlaying) {
                    setTimeout(() => setIsPlaying(false), 3000);
                  }
                }}
                className="absolute bg-[rgba(255,255,255,0)] border border-[rgba(114,112,95,0.4)] border-solid hover:bg-white/50 h-[42px] left-[177px] rounded-[21px] top-[355px] w-[140px] cursor-pointer transition-colors"
                data-node-id="165:2297"
              >
                <span
                  className="font-normal text-[#72705f] text-[15px]"
                  style={{ fontFamily: NAVYA_FONTS.ibarra }}
                >
                  {isPlaying ? "Playing..." : "Play"}
                </span>
              </button>
            </div>

            <p
              className="-translate-x-1/2 absolute font-normal italic leading-normal left-[195px] text-[14px] text-[rgba(114,112,95,0.85)] text-center top-[712px] w-[290px]"
              data-node-id="165:2299"
              style={{ fontFamily: NAVYA_FONTS.ibarra }}
            >
              Linked to RSVP: your message is sent together with your attendance
              confirmation.
            </p>

            <button
              type="button"
              onClick={() => {
                setMessageSent(true);
                setTimeout(() => setMessageSent(false), 3000);
              }}
              className="absolute bg-[#72705f] hover:bg-[#5e5c4d] h-[46px] left-[24px] rounded-[23px] top-[772px] w-[342px] cursor-pointer transition-colors"
              data-node-id="165:2300"
            >
              <span
                className="font-normal text-[17px] text-white"
                style={{ fontFamily: NAVYA_FONTS.ibarra }}
              >
                {messageSent ? "Message Attached ✓" : "Send with RSVP"}
              </span>
            </button>
          </section>

          {/* --------------------------------------------------------------- */}
          {/* 10. CLOSING - FOOTER (165:2302 - 390 x 660)                     */}
          {/* --------------------------------------------------------------- */}
          <section
            className="relative h-[660px] w-[390px] overflow-hidden"
            data-node-id="165:2302"
            data-name="10 Closing - Footer"
          >
            <img
              alt=""
              className="absolute inset-0 max-w-none object-cover pointer-events-none size-full"
              src="/templates/navya/bg-section.png"
            />
            <p
              className="-translate-x-1/2 absolute font-normal leading-[1.5] left-[195px] text-[#72705f] text-[15px] text-center top-[70px] w-[300px]"
              data-node-id="165:2303"
              style={{ fontFamily: NAVYA_FONTS.ibarra }}
            >
              It will be a joy for us if you are still willing to be present on
              this happy day. Thank you for all the words, prayers and attention
              given. See you on our special day!
            </p>
            <p
              className="-translate-x-1/2 absolute font-normal italic leading-normal left-[195px] text-[#72705f] text-[15px] text-center top-[196px] w-[390px]"
              data-node-id="165:2304"
              style={{ fontFamily: NAVYA_FONTS.ibarra }}
            >
              With love and gratitude,
            </p>
            <p
              className="-translate-x-1/2 absolute font-medium leading-normal left-[195px] not-italic text-[#72705f] text-[42px] text-center top-[222px] w-[390px]"
              data-node-id="165:2305"
              style={{ fontFamily: NAVYA_FONTS.inter }}
            >
              {coupleNames}
            </p>
            <p
              className="-translate-x-1/2 absolute font-normal leading-normal left-[195px] text-[13px] text-[rgba(114,112,95,0.85)] text-center top-[296px] w-[390px]"
              data-node-id="165:2306"
              style={{ fontFamily: NAVYA_FONTS.ibarra }}
            >
              For more information: [Organizer contact]
            </p>

            {/* Bunga dasar (watercolor foto) (165:2307) */}
            <div
              className="absolute bottom-0 h-[201.493px] left-0 w-[390px] pointer-events-none"
              data-node-id="165:2307"
            >
              <div className="absolute inset-0 overflow-hidden">
                <img
                  alt=""
                  className="absolute left-0 max-w-none size-full top-0"
                  src="/templates/navya/bunga-dasar-watercolor.png"
                />
              </div>
            </div>

            {/* Bunga bawah kiri (165:2308) */}
            <div
              className="absolute aspect-[94.05000305175781/186.97999572753906] bottom-[0.02px] left-0 right-[295.95px] pointer-events-none"
              data-node-id="165:2308"
            >
              <div className="absolute inset-0 overflow-hidden navya-sway-left">
                <img
                  alt=""
                  className="absolute left-0 max-w-none size-full top-0"
                  src="/templates/navya/bunga-bawah-kiri.png"
                />
              </div>
            </div>

            {/* Bunga bawah kanan (165:2309) */}
            <div
              className="absolute aspect-[94.05000305175781/186.97999572753906] bottom-[0.02px] flex items-center justify-center left-[201.95px] right-[94px] pointer-events-none"
              data-node-id="165:2309"
            >
              <div className="relative size-full navya-sway-right">
                <img
                  alt=""
                  className="absolute left-0 max-w-none size-full top-0"
                  src="/templates/navya/bunga-bawah-kiri.png"
                />
              </div>
            </div>

            {/* Bunga kecil kiri (165:2310) */}
            <div
              className="absolute aspect-[68.69000244140625/107.97000122070312] bottom-[0.03px] left-[70px] right-[251.31px] pointer-events-none"
              data-node-id="165:2310"
            >
              <div className="absolute inset-0 overflow-hidden navya-sway-left">
                <img
                  alt=""
                  className="absolute left-0 max-w-none size-full top-0"
                  src="/templates/navya/bunga-kecil-kiri.png"
                />
              </div>
            </div>

            {/* Bunga kecil kanan (165:2311) */}
            <div
              className="absolute aspect-[68.69000244140625/107.97000122070312] bottom-[0.03px] flex items-center justify-center left-[182.31px] right-[139px] pointer-events-none"
              data-node-id="165:2311"
            >
              <div className="relative size-full navya-sway-right">
                <img
                  alt=""
                  className="absolute left-0 max-w-none size-full top-0"
                  src="/templates/navya/bunga-kecil-kiri.png"
                />
              </div>
            </div>
          </section>
        </div>

        {/* Lightbox Modal */}
        {lightboxSrc && (
          <div
            onClick={() => setLightboxSrc(null)}
            className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="bg-white p-2 rounded-[18px] shadow-2xl max-w-[340px] w-full flex flex-col items-center"
            >
              <img
                src={lightboxSrc}
                alt="Preview"
                className="w-full h-auto max-h-[420px] object-cover rounded-[14px]"
              />
              <button
                type="button"
                onClick={() => setLightboxSrc(null)}
                className="mt-3 mb-1 px-5 py-1.5 rounded-full bg-[#72705f] text-white text-sm cursor-pointer"
                style={{ fontFamily: NAVYA_FONTS.ibarra }}
              >
                Close
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default NavyaInvitation;
