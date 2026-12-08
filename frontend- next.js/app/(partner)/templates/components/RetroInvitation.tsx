"use client";

import React, { useEffect, useMemo, useState } from "react";

export interface RetroInvitationProps {
  coupleNames?: string;
  brideName?: string;
  groomName?: string;
  weddingDate?: string;
  venue?: string;
  guestName?: string;
}

export const RETRO_FONTS = {
  specialElite: "'Special Elite', monospace",
  caveat: "'Caveat', cursive",
  dmMono: "'DM Mono', monospace",
  courierPrime: "'Courier Prime', monospace",
};

const FILM_SPROCKET_X = [
  6, 31, 56, 81, 106, 131, 156, 181, 206, 231, 256, 281, 306, 331, 356, 381,
];

export function RetroMotionStyles() {
  return (
    <style>{`
      @keyframes retroPolaroidFloatLeft {
        0%, 100% { transform: rotate(-10deg) translate3d(0px, 0px, 0px); }
        50% { transform: rotate(-8.8deg) translate3d(-1.5px, -2.5px, 0px); }
      }
      @keyframes retroPolaroidFloatRight {
        0%, 100% { transform: rotate(9deg) translate3d(0px, 0px, 0px); }
        50% { transform: rotate(10.3deg) translate3d(1.5px, -2px, 0px); }
      }
      @keyframes retroPolaroidFloatCenter {
        0%, 100% { transform: rotate(-2deg) translate3d(0px, 0px, 0px); }
        50% { transform: rotate(-1deg) translate3d(0px, -3px, 0px); }
      }
      @keyframes retroGentleTiltNeg6 {
        0%, 100% { transform: rotate(-6deg) translateY(0px); }
        50% { transform: rotate(-4.8deg) translateY(-2.5px); }
      }
      @keyframes retroGentleTiltPos5 {
        0%, 100% { transform: rotate(5deg) translateY(0px); }
        50% { transform: rotate(6.2deg) translateY(-2px); }
      }
      @keyframes retroGentleTiltNeg4 {
        0%, 100% { transform: rotate(-4deg) translateY(0px); }
        50% { transform: rotate(-2.8deg) translateY(-2.5px); }
      }
      @keyframes retroGentleTiltPos4 {
        0%, 100% { transform: rotate(4deg) translateY(0px); }
        50% { transform: rotate(5.2deg) translateY(-2.5px); }
      }
      @keyframes retroGentleTiltNeg5 {
        0%, 100% { transform: rotate(-5deg) translateY(0px); }
        50% { transform: rotate(-3.8deg) translateY(-2px); }
      }
      @keyframes retroGentleTiltPos3 {
        0%, 100% { transform: rotate(3deg) translateY(0px); }
        50% { transform: rotate(4.2deg) translateY(-2px); }
      }
      @keyframes retroGentleTiltNeg3 {
        0%, 100% { transform: rotate(-3deg) translateY(0px); }
        50% { transform: rotate(-1.8deg) translateY(-2px); }
      }
      @keyframes retroStickyBreeze1 {
        0%, 100% { transform: rotate(-2deg) translateY(0px); }
        50% { transform: rotate(-1.2deg) translateY(-1.5px); }
      }
      @keyframes retroStickyBreeze2 {
        0%, 100% { transform: rotate(2deg) translateY(0px); }
        50% { transform: rotate(2.8deg) translateY(-1.5px); }
      }
      @keyframes retroOrangeLedPulse {
        0%, 100% {
          text-shadow: 0px 0px 8px rgba(242, 140, 40, 0.65);
          opacity: 1;
        }
        50% {
          text-shadow: 0px 0px 14px rgba(242, 140, 40, 0.92);
          opacity: 0.92;
        }
      }
      @keyframes retroRecBlink {
        0%, 100% { opacity: 0.85; }
        50% { opacity: 0.35; }
      }
      @keyframes retroMusicSpin {
        from { transform: rotate(0deg); }
        to { transform: rotate(360deg); }
      }
      .retro-float-cover-1 {
        animation: retroPolaroidFloatLeft 5.8s ease-in-out infinite;
        transform-origin: 50% 10%;
      }
      .retro-float-cover-2 {
        animation: retroPolaroidFloatRight 6.4s ease-in-out infinite 0.5s;
        transform-origin: 50% 10%;
      }
      .retro-float-cover-3 {
        animation: retroPolaroidFloatCenter 5.2s ease-in-out infinite 1s;
        transform-origin: 50% 8%;
      }
      .retro-tilt-neg6 {
        animation: retroGentleTiltNeg6 6s ease-in-out infinite;
        transform-origin: 50% 12%;
      }
      .retro-tilt-pos5 {
        animation: retroGentleTiltPos5 6.5s ease-in-out infinite 0.6s;
        transform-origin: 50% 12%;
      }
      .retro-tilt-neg4 {
        animation: retroGentleTiltNeg4 5.8s ease-in-out infinite 0.2s;
        transform-origin: 50% 10%;
      }
      .retro-tilt-pos4 {
        animation: retroGentleTiltPos4 6.2s ease-in-out infinite 0.8s;
        transform-origin: 50% 10%;
      }
      .retro-tilt-neg5 {
        animation: retroGentleTiltNeg5 6.1s ease-in-out infinite 0.3s;
        transform-origin: 50% 10%;
      }
      .retro-tilt-pos3 {
        animation: retroGentleTiltPos3 5.9s ease-in-out infinite 0.7s;
        transform-origin: 50% 10%;
      }
      .retro-tilt-neg3 {
        animation: retroGentleTiltNeg3 6.3s ease-in-out infinite 0.4s;
        transform-origin: 50% 10%;
      }
      .retro-sticky-1 {
        animation: retroStickyBreeze1 5.5s ease-in-out infinite;
        transform-origin: 50% 5%;
      }
      .retro-sticky-2 {
        animation: retroStickyBreeze2 6s ease-in-out infinite 0.7s;
        transform-origin: 50% 5%;
      }
      .retro-led-glow {
        animation: retroOrangeLedPulse 3.2s ease-in-out infinite;
      }
      .retro-rec-blink {
        animation: retroRecBlink 2s ease-in-out infinite;
      }
      .retro-music-spin {
        animation: retroMusicSpin 8s linear infinite;
      }
    `}</style>
  );
}

export function RetroFilmEdge({ className }: { className?: string }) {
  return (
    <div
      className={
        className || "relative w-[390px] h-[34px] bg-[#1c1814] overflow-hidden"
      }
      data-node-id="46:7741"
      data-name="Retro/Film Edge"
    >
      {FILM_SPROCKET_X.map((leftPx) => (
        <React.Fragment key={leftPx}>
          <div
            className="absolute bg-[#f3e9d6] h-[8px] rounded-[2px] top-[6px] w-[14px]"
            style={{ left: `${leftPx}px` }}
          />
          <div
            className="absolute bg-[#f3e9d6] h-[8px] rounded-[2px] top-[20px] w-[14px]"
            style={{ left: `${leftPx}px` }}
          />
        </React.Fragment>
      ))}
    </div>
  );
}

export function RetroTicketCard({
  admitLabel = "ADMIT ONE",
  title,
  date,
  time,
  venue,
  address,
  ticketNumber,
}: {
  admitLabel?: string;
  title: string;
  date: string;
  time: string;
  venue: string;
  address: string;
  ticketNumber: string;
}) {
  return (
    <div className="bg-[#fbf8f0] drop-shadow-[0px_4px_5px_rgba(51,33,18,0.2)] h-[182px] relative rounded-[4px] shrink-0 w-[342px] text-left">
      {/* Side & Perforation Notches */}
      <div className="absolute left-[-10px] size-[20px] top-[76px] pointer-events-none">
        <img
          alt=""
          className="absolute block inset-0 max-w-none size-full"
          src="/templates/retro/ticket-notch.svg"
        />
      </div>
      <div className="absolute left-[332px] size-[20px] top-[76px] pointer-events-none">
        <img
          alt=""
          className="absolute block inset-0 max-w-none size-full"
          src="/templates/retro/ticket-notch.svg"
        />
      </div>
      <div className="absolute left-[242px] size-[20px] top-[-10px] pointer-events-none">
        <img
          alt=""
          className="absolute block inset-0 max-w-none size-full"
          src="/templates/retro/ticket-notch.svg"
        />
      </div>
      <div className="absolute left-[242px] size-[20px] top-[172px] pointer-events-none">
        <img
          alt=""
          className="absolute block inset-0 max-w-none size-full"
          src="/templates/retro/ticket-notch.svg"
        />
      </div>

      {/* Vertical Perforation Line */}
      <div className="absolute h-[154px] left-[252px] top-[14px] w-0 pointer-events-none">
        <div className="absolute inset-[0_-0.75px]">
          <img
            alt=""
            className="block max-w-none size-full"
            src="/templates/retro/ticket-perforation.svg"
          />
        </div>
      </div>

      {/* Ticket Main Content */}
      <p
        className="absolute left-[20px] top-[16px] text-[10px] text-[#b5472e] tracking-[3px] whitespace-nowrap leading-normal"
        style={{ fontFamily: RETRO_FONTS.specialElite }}
      >
        {admitLabel}
      </p>
      <p
        className="absolute left-[20px] top-[36px] text-[24px] font-bold text-[#4a3a2a] tracking-[1px] whitespace-nowrap leading-normal uppercase"
        style={{ fontFamily: RETRO_FONTS.courierPrime }}
      >
        {title}
      </p>
      <p
        className="absolute left-[20px] top-[74px] text-[12px] font-medium text-[#f28c28] tracking-[1px] whitespace-nowrap leading-normal retro-led-glow"
        style={{ fontFamily: RETRO_FONTS.dmMono }}
      >
        {date}
      </p>
      <p
        className="absolute left-[20px] top-[96px] text-[13px] text-[#4a3a2a] whitespace-nowrap leading-normal"
        style={{ fontFamily: RETRO_FONTS.specialElite }}
      >
        {time}
      </p>
      <div
        className="absolute left-[20px] top-[126px] text-[11px] text-[#4a3a2a] w-[220px] overflow-hidden"
        style={{ fontFamily: RETRO_FONTS.specialElite }}
      >
        <p className="leading-[17px] mb-0 truncate">{venue}</p>
        <p className="leading-[17px] truncate">{address}</p>
      </div>

      {/* Stub Number (Rotated 90deg) */}
      <div className="absolute flex h-[76px] items-center justify-center left-[256px] top-[114px] w-[20px]">
        <div className="flex-none rotate-90">
          <p
            className="text-[18px] font-bold text-[#b5472e] whitespace-nowrap leading-normal"
            style={{ fontFamily: RETRO_FONTS.courierPrime }}
          >
            {ticketNumber}
          </p>
        </div>
      </div>
    </div>
  );
}

export default function RetroInvitation({
  coupleNames = "NARA & DIMAS",
  brideName = "NARA AYU PRAMESTI",
  groomName = "DIMAS ADI PRATAMA",
  weddingDate = "20 · 03 · '27",
  venue = "Taman Bunga Cibodas, Cianjur",
  guestName = "Nama Tamu",
}: RetroInvitationProps) {
  // Cover Smart Animate state: Cover 1 (Start 46:7774) -> Cover 2 (End 46:7946)
  const [coverAnimated, setCoverAnimated] = useState(false);
  const [isOpeningCover, setIsOpeningCover] = useState(false);
  const [isOpened, setIsOpened] = useState(false);
  const [musicPlaying, setMusicPlaying] = useState(true);

  // Story Tabs ("Eps.1 Bertemu" | "Eps.2 Dekat" | "Eps.3 Melamar")
  const [activeStoryTab, setActiveStoryTab] = useState<0 | 1 | 2>(0);

  // Gallery Lightbox
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  // Live Countdown State (Target: 20 March 2027 08:00 WIB)
  const [countdown, setCountdown] = useState({
    days: "151",
    hours: "20",
    minutes: "15",
    seconds: "39",
  });

  // RSVP Interactive State
  const [rsvpName, setRsvpName] = useState("");
  const [rsvpAttendance, setRsvpAttendance] = useState<"hadir" | "tidak">(
    "hadir"
  );
  const [rsvpGuests, setRsvpGuests] = useState(2);
  const [rsvpSubmitted, setRsvpSubmitted] = useState(false);

  // Wishes / Sticky Notes Interactive State
  const [wishName, setWishName] = useState("");
  const [wishText, setWishText] = useState("");
  const [wishesList, setWishesList] = useState([
    {
      text: "Selamat menempuh hidup baru, semoga sakinah mawaddah warahmah.",
      author: "Bu Retno",
      bg: "#f7e28b",
      rotateClass: "retro-sticky-1",
      tapeSrc: "/templates/retro/tape-sticky-1.svg",
      tapeRotate: "-rotate-3",
    },
    {
      text: "Semoga langgeng sampai kakek nenek ya!",
      author: "Mas Dimas",
      bg: "#f4b6b0",
      rotateClass: "retro-sticky-2",
      tapeSrc: "/templates/retro/tape-sticky-2.svg",
      tapeRotate: "rotate-3",
    },
  ]);

  // Digital Gift Copy State
  const [copiedAccount, setCopiedAccount] = useState(false);
  const [calendarSaved, setCalendarSaved] = useState<string | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setCoverAnimated(true);
    }, 180);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const target = new Date("2027-03-20T08:00:00+07:00").getTime();
    const updateTimer = () => {
      const now = Date.now();
      const diff = target - now;
      if (diff <= 0) return;
      const d = Math.floor(diff / (1000 * 60 * 60 * 24));
      const h = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const m = Math.floor((diff / 1000 / 60) % 60);
      const s = Math.floor((diff / 1000) % 60);
      setCountdown({
        days: String(d),
        hours: String(h).padStart(2, "0"),
        minutes: String(m).padStart(2, "0"),
        seconds: String(s).padStart(2, "0"),
      });
    };
    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, []);

  const stories = useMemo(
    () => [
      {
        tab: "Eps.1 Bertemu",
        text: "Kami bertemu di bangku paling belakang bioskop kampus. Filmnya sudah lupa, tapi obrolan sepanjang pemutaran tidak pernah lupa.",
      },
      {
        tab: "Eps.2 Dekat",
        text: "Dari bertukar kaset lagu favorit hingga berjalan sore menyusuri kota tua, setiap langkah terasa seperti adegan film yang tak ingin usai.",
      },
      {
        tab: "Eps.3 Melamar",
        text: "Di bawah lampu hangat kedai kopi langganan dan disaksikan kedua keluarga, kami sepakat menulis babak baru untuk selamanya.",
      },
    ],
    []
  );

  const galleryItems = useMemo(
    () => [
      {
        caption: "hari pertama",
        wrapperStyle: {
          left: "1.76px",
          top: "7.87px",
          width: "172.483px",
          height: "204.263px",
        },
        tiltClass: "retro-tilt-neg5",
        tapeStyle: {
          left: "54.22px",
          top: "-2.49px",
          width: "67.562px",
          height: "24.975px",
        },
        tapeRotate: "-rotate-4",
        tapeSrc: "/templates/retro/tape-gallery-1.svg",
      },
      {
        caption: "piknik",
        wrapperStyle: {
          left: "171.32px",
          top: "49.1px",
          width: "169.368px",
          height: "201.804px",
        },
        tiltClass: "retro-tilt-pos4",
        tapeStyle: {
          left: "222.33px",
          top: "37.97px",
          width: "67.335px",
          height: "24.069px",
        },
        tapeRotate: "rotate-[3.2deg]",
        tapeSrc: "/templates/retro/tape-gallery-2.svg",
      },
      {
        caption: "nonton",
        wrapperStyle: {
          left: "4.9px",
          top: "255.36px",
          width: "166.201px",
          height: "199.283px",
        },
        tiltClass: "retro-tilt-pos3",
        tapeStyle: {
          left: "54.45px",
          top: "243.42px",
          width: "67.096px",
          height: "23.158px",
        },
        tapeRotate: "rotate-[2.4deg]",
        tapeSrc: "/templates/retro/tape-gallery-3.svg",
      },
      {
        caption: "jalan sore",
        wrapperStyle: {
          left: "171.32px",
          top: "299.1px",
          width: "169.368px",
          height: "201.804px",
        },
        tiltClass: "retro-tilt-neg4",
        tapeStyle: {
          left: "222.33px",
          top: "287.97px",
          width: "67.335px",
          height: "24.069px",
        },
        tapeRotate: "rotate-[-3.2deg]",
        tapeSrc: "/templates/retro/tape-gallery-4.svg",
      },
      {
        caption: "kopi",
        wrapperStyle: {
          left: "4.9px",
          top: "510.36px",
          width: "166.201px",
          height: "199.283px",
        },
        tiltClass: "retro-tilt-neg3",
        tapeStyle: {
          left: "54.45px",
          top: "498.42px",
          width: "67.096px",
          height: "23.158px",
        },
        tapeRotate: "rotate-[-2.4deg]",
        tapeSrc: "/templates/retro/tape-gallery-5.svg",
      },
      {
        caption: "kita",
        wrapperStyle: {
          left: "169.76px",
          top: "547.87px",
          width: "172.483px",
          height: "204.263px",
        },
        tiltClass: "retro-tilt-pos5",
        tapeStyle: {
          left: "222.22px",
          top: "537.51px",
          width: "67.562px",
          height: "24.975px",
        },
        tapeRotate: "rotate-4",
        tapeSrc: "/templates/retro/tape-gallery-6.svg",
      },
    ],
    []
  );

  const handleOpenInvitation = () => {
    setIsOpeningCover(true);
    setTimeout(() => {
      setIsOpened(true);
      setIsOpeningCover(false);
      const openingEl = document.getElementById("retro-pembuka-section");
      if (openingEl) {
        openingEl.scrollIntoView({ behavior: "smooth" });
      }
    }, 680);
  };

  const handleRsvpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setRsvpSubmitted(true);
    setTimeout(() => setRsvpSubmitted(false), 3500);
  };

  const handleAddWish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!wishText.trim()) return;
    const isEven = wishesList.length % 2 === 0;
    setWishesList((prev) => [
      {
        text: wishText.trim(),
        author: wishName.trim() || "Sahabat",
        bg: isEven ? "#f7e28b" : "#f4b6b0",
        rotateClass: isEven ? "retro-sticky-1" : "retro-sticky-2",
        tapeSrc: isEven
          ? "/templates/retro/tape-sticky-1.svg"
          : "/templates/retro/tape-sticky-2.svg",
        tapeRotate: isEven ? "-rotate-3" : "rotate-3",
      },
      ...prev,
    ]);
    setWishName("");
    setWishText("");
  };

  const handleCopyAccount = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText("1234567890").catch(() => {});
    }
    setCopiedAccount(true);
    setTimeout(() => setCopiedAccount(false), 2500);
  };

  return (
    <div className="w-full flex flex-col items-center bg-[#f3e9d6] select-none overflow-x-hidden">
      <RetroMotionStyles />

      <div className="relative w-[390px] max-w-full overflow-hidden bg-[#f3e9d6] text-[#4a3a2a]">
        {/* ================================================================= */}
        {/* COVER SECTION (Smart Animate: Cover 1 46:7774 -> Cover 2 46:7946) */}
        {/* ================================================================= */}
        <section
          className="relative w-[390px] h-[780px] overflow-hidden bg-gradient-to-b from-[#f6eddb] to-[#e9d9ba]"
          data-node-id="46:7946"
          data-name="Cover 2 - End"
          style={{
            transition:
              "transform 700ms cubic-bezier(0.22, 1, 0.36, 1), opacity 650ms ease",
            transform: isOpeningCover
              ? "translateY(-18px) scale(0.985)"
              : "translateY(0px) scale(1)",
          }}
        >
          {/* Film Grain Overlay (46:7947) */}
          <div
            className="absolute left-0 top-0 w-[390px] h-[780px] pointer-events-none"
            data-node-id="46:7947"
            data-name="grain"
          >
            <img
              alt=""
              className="absolute block inset-0 max-w-none size-full"
              src="/templates/retro/grain.svg"
            />
          </div>

          {/* Top & Bottom Film Edges (46:8098 & 46:8099) */}
          <RetroFilmEdge className="absolute bg-[#1c1814] h-[34px] left-0 overflow-hidden top-0 w-[390px] z-20" />
          <RetroFilmEdge className="absolute bg-[#1c1814] h-[34px] left-0 overflow-hidden top-[746px] w-[390px] z-20" />

          {/* Music Button (46:8116) */}
          <button
            type="button"
            onClick={() => setMusicPlaying((prev) => !prev)}
            title={musicPlaying ? "Jeda Musik" : "Putar Musik"}
            className="absolute bg-[#fbf8f0] border border-[#4a3a2a] border-solid flex items-center justify-center left-[338px] rounded-[18px] size-[36px] top-[50px] z-30 cursor-pointer hover:scale-105 active:scale-95 transition-transform"
            data-node-id="46:8116"
            data-name="btn-musik"
          >
            <span
              className={`text-[15px] text-[#4a3a2a] leading-none inline-block ${
                musicPlaying ? "retro-music-spin" : "opacity-50"
              }`}
              style={{ fontFamily: RETRO_FONTS.specialElite }}
            >
              ♪
            </span>
          </button>

          {/* Label: — THE WEDDING OF — (Start y=96 opacity=0 -> End y=62 opacity=1) */}
          <p
            className="-translate-x-1/2 absolute left-[195px] text-[11px] text-[#4a3a2a] text-center tracking-[3px] w-[390px] leading-normal z-10"
            data-node-id="46:8100"
            style={{
              fontFamily: RETRO_FONTS.specialElite,
              top: coverAnimated ? "62px" : "96px",
              opacity: coverAnimated ? 1 : 0,
              transition:
                "top 850ms cubic-bezier(0.22, 1, 0.36, 1) 80ms, opacity 750ms ease 80ms",
            }}
          >
            — THE WEDDING OF —
          </p>

          {/* Polaroid 1 ("bertemu") — Start: stacked at x=111.7 y=136.08 rotate=0 opacity=0 -> End: x=50.27 y=121.16 -rotate-10 */}
          <div
            className="absolute flex items-center justify-center z-10"
            data-node-id="46:8101"
            style={{
              left: coverAnimated ? "50.27px" : "111.7px",
              top: coverAnimated ? "121.16px" : "136.08px",
              width: coverAnimated ? "199.465px" : "166.6px",
              height: coverAnimated ? "229.673px" : "203.84px",
              opacity: coverAnimated ? 1 : 0,
              transition:
                "all 950ms cubic-bezier(0.22, 1, 0.36, 1) 160ms, opacity 650ms ease 160ms",
            }}
          >
            <div
              className={`flex-none transition-transform duration-1000 ${
                coverAnimated ? "retro-float-cover-1" : "rotate-0"
              }`}
            >
              <div
                className="bg-[#fbf8f0] drop-shadow-[0px_5.88px_5.88px_rgba(51,33,18,0.28)] h-[203.84px] relative rounded-[1.96px] w-[166.6px]"
                data-name="polaroid-1"
              >
                <div className="absolute bg-gradient-to-b from-[#d9b38c] left-[9.8px] size-[147px] to-[#8c5e3c] top-[9.8px]" />
                <div className="absolute bg-gradient-to-b from-[rgba(0,0,0,0)] left-[9.8px] size-[147px] to-[rgba(0,0,0,0.22)] top-[9.8px]" />
                <p
                  className="-translate-x-1/2 absolute left-[83.3px] text-[21.56px] text-[#4a3a2a] text-center top-[164.64px] w-[166.6px] leading-normal"
                  style={{ fontFamily: RETRO_FONTS.caveat }}
                >
                  bertemu
                </p>
              </div>
            </div>
          </div>

          {/* Polaroid 2 ("berbagi tawa") — Start: stacked at x=111.7 y=136.08 rotate=0 opacity=0 -> End: x=141.78 y=116.3 rotate-9 */}
          <div
            className="absolute flex items-center justify-center z-10"
            data-node-id="46:8102"
            style={{
              left: coverAnimated ? "141.78px" : "111.7px",
              top: coverAnimated ? "116.3px" : "136.08px",
              width: coverAnimated ? "196.436px" : "166.6px",
              height: coverAnimated ? "227.392px" : "203.84px",
              opacity: coverAnimated ? 1 : 0,
              transition:
                "all 980ms cubic-bezier(0.22, 1, 0.36, 1) 240ms, opacity 650ms ease 240ms",
            }}
          >
            <div
              className={`flex-none transition-transform duration-1000 ${
                coverAnimated ? "retro-float-cover-2" : "rotate-0"
              }`}
            >
              <div
                className="bg-[#fbf8f0] drop-shadow-[0px_5.88px_5.88px_rgba(51,33,18,0.28)] h-[203.84px] relative rounded-[1.96px] w-[166.6px]"
                data-name="polaroid-2"
              >
                <div className="absolute bg-gradient-to-b from-[#d9b38c] left-[9.8px] size-[147px] to-[#8c5e3c] top-[9.8px]" />
                <div className="absolute bg-gradient-to-b from-[rgba(0,0,0,0)] left-[9.8px] size-[147px] to-[rgba(0,0,0,0.22)] top-[9.8px]" />
                <p
                  className="-translate-x-1/2 absolute left-[83.3px] text-[21.56px] text-[#4a3a2a] text-center top-[164.64px] w-[166.6px] leading-normal"
                  style={{ fontFamily: RETRO_FONTS.caveat }}
                >
                  berbagi tawa
                </p>
              </div>
            </div>
          </div>

          {/* Polaroid 3 ("selamanya") — Start: stacked at x=111.7 y=136.08 rotate=0 opacity=0 -> End: x=108.19 y=137.23 -rotate-2 */}
          <div
            className="absolute flex items-center justify-center z-10"
            data-node-id="46:8103"
            style={{
              left: coverAnimated ? "108.19px" : "111.7px",
              top: coverAnimated ? "137.23px" : "136.08px",
              width: coverAnimated ? "173.612px" : "166.6px",
              height: coverAnimated ? "209.53px" : "203.84px",
              opacity: coverAnimated ? 1 : 0,
              transition:
                "all 1000ms cubic-bezier(0.22, 1, 0.36, 1) 320ms, opacity 650ms ease 320ms",
            }}
          >
            <div
              className={`flex-none transition-transform duration-1000 ${
                coverAnimated ? "retro-float-cover-3" : "rotate-0"
              }`}
            >
              <div
                className="bg-[#fbf8f0] drop-shadow-[0px_5.88px_5.88px_rgba(51,33,18,0.28)] h-[203.84px] relative rounded-[1.96px] w-[166.6px]"
                data-name="polaroid-3"
              >
                <div className="absolute bg-gradient-to-b from-[#d9b38c] left-[9.8px] size-[147px] to-[#8c5e3c] top-[9.8px]" />
                <div className="absolute bg-gradient-to-b from-[rgba(0,0,0,0)] left-[9.8px] size-[147px] to-[rgba(0,0,0,0.22)] top-[9.8px]" />
                <p
                  className="-translate-x-1/2 absolute left-[83.3px] text-[21.56px] text-[#4a3a2a] text-center top-[164.64px] w-[166.6px] leading-normal"
                  style={{ fontFamily: RETRO_FONTS.caveat }}
                >
                  selamanya
                </p>
              </div>
            </div>
          </div>

          {/* Washi Tape on Top of Polaroids (46:8104) */}
          <div
            className="absolute flex items-center justify-center z-20 pointer-events-none"
            data-node-id="46:8104"
            style={{
              left: coverAnimated ? "155.26px" : "156px",
              top: coverAnimated ? "125.31px" : "136px",
              width: coverAnimated ? "79.484px" : "78px",
              height: coverAnimated ? "29.383px" : "24px",
              opacity: coverAnimated ? 1 : 0,
              transform: coverAnimated ? "scale(1)" : "scale(0.9)",
              transition:
                "all 800ms cubic-bezier(0.22, 1, 0.36, 1) 420ms, opacity 550ms ease 420ms",
            }}
          >
            <img
              alt=""
              className="absolute block inset-0 max-w-none size-full"
              src="/templates/retro/washi-tape-cover.svg"
            />
          </div>

          {/* Names: NARA & DIMAS (Start y=406 -> End y=372) */}
          <p
            className="-translate-x-1/2 absolute left-[195px] text-[34px] text-[#4a3a2a] text-center tracking-[3px] w-[390px] leading-normal z-10 uppercase"
            data-node-id="46:8105"
            style={{
              fontFamily: RETRO_FONTS.specialElite,
              top: coverAnimated ? "372px" : "406px",
              opacity: coverAnimated ? 1 : 0,
              transition:
                "top 850ms cubic-bezier(0.22, 1, 0.36, 1) 460ms, opacity 700ms ease 460ms",
            }}
          >
            {coupleNames}
          </p>

          {/* Subtitle: are getting married (Start y=448 -> End y=414) */}
          <p
            className="-translate-x-1/2 absolute left-[195px] text-[34px] text-[#b5472e] text-center w-[390px] leading-normal z-10"
            data-node-id="46:8106"
            style={{
              fontFamily: RETRO_FONTS.caveat,
              top: coverAnimated ? "414px" : "448px",
              opacity: coverAnimated ? 1 : 0,
              transition:
                "top 850ms cubic-bezier(0.22, 1, 0.36, 1) 520ms, opacity 700ms ease 520ms",
            }}
          >
            are getting married
          </p>

          {/* Date: 20 · 03 · '27 (Start y=492 -> End y=458) */}
          <p
            className="-translate-x-1/2 absolute left-[195px] text-[22px] font-medium text-[#f28c28] text-center tracking-[2px] w-[390px] leading-normal z-10 retro-led-glow"
            data-node-id="46:8107"
            style={{
              fontFamily: RETRO_FONTS.dmMono,
              top: coverAnimated ? "458px" : "492px",
              opacity: coverAnimated ? 1 : 0,
              transition:
                "top 850ms cubic-bezier(0.22, 1, 0.36, 1) 580ms, opacity 700ms ease 580ms",
            }}
          >
            {weddingDate}
          </p>

          {/* Place: Taman Bunga Cibodas, Cianjur (Start y=526 -> End y=492) */}
          <p
            className="-translate-x-1/2 absolute left-[195px] text-[12px] text-[#4a3a2a] text-center w-[390px] leading-normal z-10"
            data-node-id="46:8108"
            style={{
              fontFamily: RETRO_FONTS.specialElite,
              top: coverAnimated ? "492px" : "526px",
              opacity: coverAnimated ? 1 : 0,
              transition:
                "top 850ms cubic-bezier(0.22, 1, 0.36, 1) 640ms, opacity 700ms ease 640ms",
            }}
          >
            {venue}
          </p>

          {/* Guest Card Ticket (Start y=558 -> End y=524, x=60, w=270, h=72) */}
          <div
            className="absolute bg-[#fbf8f0] drop-shadow-[0px_3px_4px_rgba(51,33,18,0.2)] flex flex-col gap-[2px] h-[72px] items-center justify-center left-[60px] w-[270px] z-10"
            data-node-id="46:8109"
            data-name="guest-card"
            style={{
              top: coverAnimated ? "524px" : "558px",
              opacity: coverAnimated ? 1 : 0,
              transition:
                "top 850ms cubic-bezier(0.22, 1, 0.36, 1) 700ms, opacity 700ms ease 700ms",
            }}
          >
            <div className="absolute left-[-9px] size-[18px] top-[27px] pointer-events-none">
              <img
                alt=""
                className="absolute block inset-0 max-w-none size-full"
                src="/templates/retro/cover-notch.svg"
              />
            </div>
            <div className="absolute left-[261px] size-[18px] top-[27px] pointer-events-none">
              <img
                alt=""
                className="absolute block inset-0 max-w-none size-full"
                src="/templates/retro/cover-notch.svg"
              />
            </div>
            <p
              className="text-[10px] text-[#b5472e] tracking-[2px] whitespace-nowrap leading-normal"
              style={{ fontFamily: RETRO_FONTS.specialElite }}
            >
              ADMIT :
            </p>
            <p
              className="text-[22px] text-[#4a3a2a] whitespace-nowrap leading-normal"
              style={{ fontFamily: RETRO_FONTS.caveat }}
            >
              {guestName}
            </p>
          </div>

          {/* Button Buka Undangan (Start y=658 -> End y=624, x=85, w=220, h=48) */}
          <button
            type="button"
            onClick={handleOpenInvitation}
            className="absolute bg-[#b5472e] cursor-pointer drop-shadow-[4px_4px_0px_#4a3b29] hover:translate-y-[-1px] active:translate-y-[1px] flex h-[48px] items-center justify-center left-[85px] w-[220px] z-20"
            data-node-id="46:8114"
            data-name="btn-buka"
            style={{
              top: coverAnimated ? "624px" : "658px",
              opacity: coverAnimated ? 1 : 0,
              transition:
                "top 850ms cubic-bezier(0.22, 1, 0.36, 1) 780ms, opacity 700ms ease 780ms, transform 150ms ease",
            }}
          >
            <span
              className="font-bold text-[12px] text-[#fbf8f0] tracking-[1.5px] whitespace-pre leading-normal"
              style={{ fontFamily: RETRO_FONTS.courierPrime }}
            >
              {isOpened ? "UNDANGAN TERBUKA  ↓" : "BUKA UNDANGAN  →"}
            </span>
          </button>
        </section>

        {/* ================================================================= */}
        {/* MAIN PAGE (46:8118 - 390px wide, 10 exact sections)               */}
        {/* ================================================================= */}
        <div
          className="relative w-[390px] flex flex-col"
          data-node-id="46:8118"
          data-name="Main Page"
        >
          {/* --------------------------------------------------------------- */}
          {/* 1. PEMBUKA (46:8119 - y=0, h=536, bg=#f3e9d6)                   */}
          {/* --------------------------------------------------------------- */}
          <section
            id="retro-pembuka-section"
            className="relative bg-[#f3e9d6] flex flex-col gap-[12px] items-center px-[24px] py-[64px] w-[390px] min-h-[536px]"
            data-node-id="46:8119"
            data-name="Pembuka"
          >
            <p
              className="text-[11px] text-[#b5472e] text-center tracking-[3px] whitespace-nowrap leading-normal"
              data-node-id="46:8120"
              style={{ fontFamily: RETRO_FONTS.specialElite }}
            >
              KAMU DIUNDANG
            </p>
            <p
              className="text-[38px] text-[#b5472e] text-center whitespace-nowrap leading-normal"
              data-node-id="46:8121"
              style={{ fontFamily: RETRO_FONTS.caveat }}
            >
              Hello, you!
            </p>

            {/* Polaroid Pair ("dulu" & "sekarang", 46:8122, 300x250) */}
            <div
              className="h-[250px] relative shrink-0 w-[300px]"
              data-node-id="46:8122"
              data-name="polaroid-pair"
            >
              {/* polaroid-a ("dulu", 46:8123) */}
              <div
                className="absolute flex h-[213.399px] items-center justify-center left-[9.36px] top-[21.3px] w-[181.27px]"
                data-node-id="46:8123"
              >
                <div className="flex-none retro-tilt-neg6">
                  <div
                    className="bg-[#fbf8f0] drop-shadow-[0px_5.7px_5.7px_rgba(51,33,18,0.28)] h-[197.6px] relative rounded-[1.9px] w-[161.5px]"
                    data-name="polaroid-a"
                  >
                    <div className="absolute bg-gradient-to-b from-[#d9b38c] left-[9.5px] size-[142.5px] to-[#8c5e3c] top-[9.5px]" />
                    <div className="absolute bg-gradient-to-b from-[rgba(0,0,0,0)] left-[9.5px] size-[142.5px] to-[rgba(0,0,0,0.22)] top-[9.5px]" />
                    <p
                      className="-translate-x-1/2 absolute left-[80.75px] text-[20.9px] text-[#4a3a2a] text-center top-[159.6px] w-[161.5px] leading-normal"
                      style={{ fontFamily: RETRO_FONTS.caveat }}
                    >
                      dulu
                    </p>
                  </div>
                </div>
              </div>

              {/* polaroid-b ("sekarang", 46:8124) */}
              <div
                className="absolute flex h-[210.924px] items-center justify-center left-[110.95px] top-[16.54px] w-[178.107px]"
                data-node-id="46:8124"
              >
                <div className="flex-none retro-tilt-pos5">
                  <div
                    className="bg-[#fbf8f0] drop-shadow-[0px_5.7px_5.7px_rgba(51,33,18,0.28)] h-[197.6px] relative rounded-[1.9px] w-[161.5px]"
                    data-name="polaroid-b"
                  >
                    <div className="absolute bg-gradient-to-b from-[#d9b38c] left-[9.5px] size-[142.5px] to-[#8c5e3c] top-[9.5px]" />
                    <div className="absolute bg-gradient-to-b from-[rgba(0,0,0,0)] left-[9.5px] size-[142.5px] to-[rgba(0,0,0,0.22)] top-[9.5px]" />
                    <p
                      className="-translate-x-1/2 absolute left-[80.75px] text-[20.9px] text-[#4a3a2a] text-center top-[159.6px] w-[161.5px] leading-normal"
                      style={{ fontFamily: RETRO_FONTS.caveat }}
                    >
                      sekarang
                    </p>
                  </div>
                </div>
              </div>

              {/* Washi Tape (46:8125) */}
              <div
                className="absolute flex h-[28.049px] items-center justify-center left-[110.43px] top-[19.98px] w-[79.149px] pointer-events-none"
                data-node-id="46:8125"
              >
                <img
                  alt=""
                  className="absolute block inset-0 max-w-none size-full"
                  src="/templates/retro/washi-tape.svg"
                />
              </div>
            </div>

            <p
              className="leading-[21px] text-[13px] text-[#4a3a2a] text-center w-[300px]"
              data-node-id="46:8126"
              style={{ fontFamily: RETRO_FONTS.specialElite }}
            >
              Dengan penuh sukacita kami mengundang Bapak/Ibu/Saudara/i untuk
              menyaksikan satu bab baru dalam cerita kami.
            </p>
          </section>

          {/* --------------------------------------------------------------- */}
          {/* 2. MEMPELAI (46:8127 - y=536, h=615, bg=#d8c3a0)                */}
          {/* --------------------------------------------------------------- */}
          <section
            className="relative bg-[#d8c3a0] flex flex-col gap-[16px] items-center px-[24px] py-[56px] w-[390px] min-h-[615px]"
            data-node-id="46:8127"
            data-name="Mempelai"
          >
            <p
              className="text-[11px] text-[#b5472e] text-center tracking-[3px] whitespace-nowrap leading-normal"
              data-node-id="46:8128"
              style={{ fontFamily: RETRO_FONTS.specialElite }}
            >
              PEMERAN UTAMA
            </p>
            <p
              className="text-[38px] text-[#4a3a2a] text-center whitespace-nowrap leading-normal"
              data-node-id="46:8129"
              style={{ fontFamily: RETRO_FONTS.caveat }}
            >
              Mempelai
            </p>

            {/* Couple Polaroid Wrap (46:8130, 342x260) */}
            <div
              className="h-[260px] relative shrink-0 w-[342px]"
              data-node-id="46:8130"
              data-name="couple-wrap"
            >
              {/* polaroid-Nara (46:8131) */}
              <div
                className="absolute flex h-[219.352px] items-center justify-center left-[3.95px] top-[24.32px] w-[184.095px]"
                data-node-id="46:8131"
              >
                <div className="flex-none retro-tilt-neg4">
                  <div
                    className="bg-[#fbf8f0] drop-shadow-[0px_6px_6px_rgba(51,33,18,0.28)] h-[208px] relative rounded-[2px] w-[170px]"
                    data-name="polaroid-Nara"
                  >
                    <div className="absolute bg-gradient-to-b from-[#d9b38c] left-[10px] size-[150px] to-[#8c5e3c] top-[10px]" />
                    <div className="absolute bg-gradient-to-b from-[rgba(0,0,0,0)] left-[10px] size-[150px] to-[rgba(0,0,0,0.22)] top-[10px]" />
                    <p
                      className="-translate-x-1/2 absolute left-[85px] text-[22px] text-[#4a3a2a] text-center top-[168px] w-[170px] leading-normal"
                      style={{ fontFamily: RETRO_FONTS.caveat }}
                    >
                      Nara
                    </p>
                  </div>
                </div>
              </div>

              {/* polaroid-Dimas (46:8132) */}
              <div
                className="absolute flex h-[219.352px] items-center justify-center left-[155.95px] top-[38.32px] w-[184.095px]"
                data-node-id="46:8132"
              >
                <div className="flex-none retro-tilt-pos4">
                  <div
                    className="bg-[#fbf8f0] drop-shadow-[0px_6px_6px_rgba(51,33,18,0.28)] h-[208px] relative rounded-[2px] w-[170px]"
                    data-name="polaroid-Dimas"
                  >
                    <div className="absolute bg-gradient-to-b from-[#d9b38c] left-[10px] size-[150px] to-[#8c5e3c] top-[10px]" />
                    <div className="absolute bg-gradient-to-b from-[rgba(0,0,0,0)] left-[10px] size-[150px] to-[rgba(0,0,0,0.22)] top-[10px]" />
                    <p
                      className="-translate-x-1/2 absolute left-[85px] text-[22px] text-[#4a3a2a] text-center top-[168px] w-[170px] leading-normal"
                      style={{ fontFamily: RETRO_FONTS.caveat }}
                    >
                      Dimas
                    </p>
                  </div>
                </div>
              </div>

              {/* Tape Nara (46:8133) */}
              <div
                className="absolute flex h-[32.022px] items-center justify-center left-[55.96px] top-[13.99px] w-[80.081px] pointer-events-none"
                data-node-id="46:8133"
              >
                <div className="-rotate-6 flex-none">
                  <div className="h-[24px] relative w-[78px]">
                    <img
                      alt=""
                      className="absolute block inset-0 max-w-none size-full"
                      src="/templates/retro/tape-nara.svg"
                    />
                  </div>
                </div>
              </div>

              {/* Tape Dimas (46:8134) */}
              <div
                className="absolute flex h-[30.707px] items-center justify-center left-[208.1px] top-[28.65px] w-[79.795px] pointer-events-none"
                data-node-id="46:8134"
              >
                <div className="flex-none rotate-5">
                  <div className="h-[24px] relative w-[78px]">
                    <img
                      alt=""
                      className="absolute block inset-0 max-w-none size-full"
                      src="/templates/retro/tape-dimas.svg"
                    />
                  </div>
                </div>
              </div>
            </div>

            <p
              className="font-bold text-[15px] text-[#4a3a2a] text-center tracking-[1.5px] whitespace-nowrap leading-normal uppercase"
              data-node-id="46:8135"
              style={{ fontFamily: RETRO_FONTS.courierPrime }}
            >
              {brideName}
            </p>
            <p
              className="leading-[18px] opacity-80 text-[12px] text-[#4a3a2a] text-center w-[290px]"
              data-node-id="46:8136"
              style={{ fontFamily: RETRO_FONTS.specialElite }}
            >
              Putri kedua Bapak Hartono &amp; Ibu Wulandari
            </p>

            <p
              className="font-bold text-[15px] text-[#4a3a2a] text-center tracking-[1.5px] whitespace-nowrap leading-normal uppercase"
              data-node-id="46:8137"
              style={{ fontFamily: RETRO_FONTS.courierPrime }}
            >
              {groomName}
            </p>
            <p
              className="leading-[18px] opacity-80 text-[12px] text-[#4a3a2a] text-center w-[290px]"
              data-node-id="46:8138"
              style={{ fontFamily: RETRO_FONTS.specialElite }}
            >
              Putra pertama Bapak Slamet Widodo &amp; Ibu Sri Rahayu
            </p>
          </section>

          {/* --------------------------------------------------------------- */}
          {/* 3. ACARA (46:8139 - y=1151, h=695, bg=#f3e9d6)                  */}
          {/* --------------------------------------------------------------- */}
          <section
            className="relative bg-[#f3e9d6] flex flex-col gap-[16px] items-center px-[24px] py-[56px] w-[390px] min-h-[695px]"
            data-node-id="46:8139"
            data-name="Acara"
          >
            <p
              className="text-[11px] text-[#b5472e] text-center tracking-[3px] whitespace-nowrap leading-normal"
              data-node-id="46:8140"
              style={{ fontFamily: RETRO_FONTS.specialElite }}
            >
              JADWAL TAYANG
            </p>
            <p
              className="text-[38px] text-[#4a3a2a] text-center whitespace-nowrap leading-normal"
              data-node-id="46:8141"
              style={{ fontFamily: RETRO_FONTS.caveat }}
            >
              Rangkaian Acara
            </p>

            {/* Ticket 1: AKAD NIKAH (46:8142) */}
            <RetroTicketCard
              title="AKAD NIKAH"
              date="SABTU, 20 MARET 2027"
              time="08.00 – 10.00 WIB"
              venue="Taman Bunga Cibodas"
              address="Jl. Raya Cibodas No. 7, Cianjur"
              ticketNumber="NO. 001"
            />

            {/* Ticket 1 Buttons (46:8154) */}
            <div
              className="flex gap-[10px] h-[40px] items-start justify-center relative shrink-0 w-[342px]"
              data-node-id="46:8154"
              data-name="buttons"
            >
              <a
                href="https://maps.google.com/?q=Taman+Bunga+Cibodas+Cianjur"
                target="_blank"
                rel="noreferrer"
                className="bg-[#b5472e] drop-shadow-[4px_4px_0px_#4a3b29] hover:translate-y-[-1px] transition-transform flex h-[40px] items-center justify-center relative shrink-0 w-[130px] cursor-pointer"
                data-node-id="46:8155"
                data-name="btn-peta"
              >
                <span
                  className="font-bold text-[11px] text-[#fbf8f0] tracking-[1.2px] whitespace-nowrap leading-normal"
                  style={{ fontFamily: RETRO_FONTS.courierPrime }}
                >
                  BUKA PETA
                </span>
              </a>
              <button
                type="button"
                onClick={() => {
                  setCalendarSaved("akad");
                  setTimeout(() => setCalendarSaved(null), 2500);
                }}
                className="border border-[#4a3a2a] border-solid hover:bg-[#4a3a2a]/5 flex h-[40px] items-center justify-center relative shrink-0 w-[170px] cursor-pointer transition-colors"
                data-node-id="46:8157"
                data-name="btn-kalender"
              >
                <span
                  className="font-bold text-[11px] text-[#4a3a2a] tracking-[1.2px] whitespace-nowrap leading-normal"
                  style={{ fontFamily: RETRO_FONTS.courierPrime }}
                >
                  {calendarSaved === "akad" ? "TERSIMPAN ✓" : "SIMPAN KALENDER"}
                </span>
              </button>
            </div>

            {/* Ticket 2: RESEPSI (46:8159) */}
            <RetroTicketCard
              title="RESEPSI"
              date="SABTU, 20 MARET 2027"
              time="11.00 – 14.00 WIB"
              venue="Taman Bunga Cibodas"
              address="Jl. Raya Cibodas No. 7, Cianjur"
              ticketNumber="NO. 002"
            />

            {/* Ticket 2 Buttons (46:8171) */}
            <div
              className="flex gap-[10px] h-[40px] items-start justify-center relative shrink-0 w-[342px]"
              data-node-id="46:8171"
              data-name="buttons"
            >
              <a
                href="https://maps.google.com/?q=Taman+Bunga+Cibodas+Cianjur"
                target="_blank"
                rel="noreferrer"
                className="bg-[#b5472e] drop-shadow-[4px_4px_0px_#4a3b29] hover:translate-y-[-1px] transition-transform flex h-[40px] items-center justify-center relative shrink-0 w-[130px] cursor-pointer"
                data-node-id="46:8172"
                data-name="btn-peta"
              >
                <span
                  className="font-bold text-[11px] text-[#fbf8f0] tracking-[1.2px] whitespace-nowrap leading-normal"
                  style={{ fontFamily: RETRO_FONTS.courierPrime }}
                >
                  BUKA PETA
                </span>
              </a>
              <button
                type="button"
                onClick={() => {
                  setCalendarSaved("resepsi");
                  setTimeout(() => setCalendarSaved(null), 2500);
                }}
                className="border border-[#4a3a2a] border-solid hover:bg-[#4a3a2a]/5 flex h-[40px] items-center justify-center relative shrink-0 w-[170px] cursor-pointer transition-colors"
                data-node-id="46:8174"
                data-name="btn-kalender"
              >
                <span
                  className="font-bold text-[11px] text-[#4a3a2a] tracking-[1.2px] whitespace-nowrap leading-normal"
                  style={{ fontFamily: RETRO_FONTS.courierPrime }}
                >
                  {calendarSaved === "resepsi"
                    ? "TERSIMPAN ✓"
                    : "SIMPAN KALENDER"}
                </span>
              </button>
            </div>
          </section>

          {/* --------------------------------------------------------------- */}
          {/* 4. COUNTDOWN (46:8176 - y=1846, h=369, bg=#1c1814)              */}
          {/* --------------------------------------------------------------- */}
          <section
            className="relative bg-[#1c1814] flex flex-col gap-[22px] items-center px-[24px] py-[64px] w-[390px] min-h-[369px]"
            data-node-id="46:8176"
            data-name="Countdown"
          >
            <RetroFilmEdge className="absolute bg-[#1c1814] h-[34px] left-0 overflow-hidden top-0 w-[390px]" />
            <RetroFilmEdge className="absolute bg-[#1c1814] h-[34px] left-0 overflow-hidden bottom-0 w-[390px]" />

            <p
              className="text-[11px] text-[#d9a441] text-center tracking-[3px] whitespace-nowrap leading-normal"
              data-node-id="46:8177"
              style={{ fontFamily: RETRO_FONTS.specialElite }}
            >
              SEGERA TAYANG
            </p>
            <p
              className="text-[38px] text-[#f3e9d6] text-center whitespace-nowrap leading-normal"
              data-node-id="46:8178"
              style={{ fontFamily: RETRO_FONTS.caveat }}
            >
              Menuju Hari H
            </p>

            {/* Count Row (46:8179, 342x100) */}
            <div
              className="flex gap-[8px] h-[100px] items-start justify-center relative shrink-0 w-[342px] whitespace-nowrap"
              data-node-id="46:8179"
              data-name="count-row"
            >
              {[
                { val: countdown.days, label: "HARI" },
                { val: countdown.hours, label: "JAM" },
                { val: countdown.minutes, label: "MENIT" },
                { val: countdown.seconds, label: "DETIK" },
              ].map((item) => (
                <div
                  key={item.label}
                  className="border border-[#f3e9d6] border-solid flex flex-col gap-[4px] h-[100px] items-center justify-center relative shrink-0 w-[78px]"
                >
                  <p
                    className="text-[38px] font-medium text-[#f28c28] leading-normal retro-led-glow"
                    style={{ fontFamily: RETRO_FONTS.dmMono }}
                  >
                    {item.val}
                  </p>
                  <p
                    className="text-[10px] text-[#f3e9d6] tracking-[2px] leading-normal"
                    style={{ fontFamily: RETRO_FONTS.specialElite }}
                  >
                    {item.label}
                  </p>
                </div>
              ))}
            </div>

            <p
              className="text-[12px] font-medium text-[#f3e9d6] tracking-[2px] whitespace-pre leading-normal retro-rec-blink"
              data-node-id="46:8192"
              style={{ fontFamily: RETRO_FONTS.dmMono }}
            >
              {`▶ REC  ${weddingDate}`}
            </p>
          </section>

          {/* --------------------------------------------------------------- */}
          {/* 5. KISAH KAMI (46:8195 - y=2215, h=413, bg=#d8c3a0)             */}
          {/* --------------------------------------------------------------- */}
          <section
            className="relative bg-[#d8c3a0] flex flex-col gap-[16px] items-center px-[24px] py-[56px] w-[390px] min-h-[413px]"
            data-node-id="46:8195"
            data-name="Kisah Kami"
          >
            <p
              className="text-[11px] text-[#b5472e] text-center tracking-[3px] whitespace-nowrap leading-normal"
              data-node-id="46:8196"
              style={{ fontFamily: RETRO_FONTS.specialElite }}
            >
              ALUR CERITA
            </p>
            <p
              className="text-[38px] text-[#4a3a2a] text-center whitespace-nowrap leading-normal"
              data-node-id="46:8197"
              style={{ fontFamily: RETRO_FONTS.caveat }}
            >
              Kisah Kami
            </p>

            {/* Folder Tabs (46:8198, 342x34) */}
            <div
              className="flex gap-[6px] h-[34px] items-start justify-center relative shrink-0 w-[342px]"
              data-node-id="46:8198"
              data-name="tabs"
            >
              {stories.map((item, idx) => {
                const isActive = activeStoryTab === idx;
                return (
                  <button
                    key={item.tab}
                    type="button"
                    onClick={() => setActiveStoryTab(idx as 0 | 1 | 2)}
                    className={`${
                      isActive ? "bg-[#fbf8f0]" : "bg-[#bfa57e] hover:bg-[#cbb38e]"
                    } flex h-[34px] items-center justify-center relative rounded-tl-[6px] rounded-tr-[6px] shrink-0 w-[108px] cursor-pointer transition-colors`}
                  >
                    <span
                      className="font-bold text-[11px] text-[#4a3a2a] whitespace-nowrap leading-normal"
                      style={{ fontFamily: RETRO_FONTS.courierPrime }}
                    >
                      {item.tab}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Ruled Notebook Card (46:8205, 342x160) */}
            <div
              className="bg-[#fbf8f0] drop-shadow-[0px_4px_5px_rgba(51,33,18,0.18)] flex flex-col items-start pl-[52px] pr-[20px] py-[24px] relative shrink-0 w-[342px] min-h-[160px] text-left overflow-hidden"
              data-node-id="46:8205"
              data-name="notebook"
            >
              <div
                className="absolute h-[84px] left-0 top-0 w-[342px] pointer-events-none"
                data-node-id="46:8206"
                data-name="ruled-lines"
              >
                <div className="absolute inset-[-0.6%_0]">
                  <img
                    alt=""
                    className="block max-w-none size-full"
                    src="/templates/retro/notebook-ruled-lines.svg"
                  />
                </div>
              </div>
              <div
                className="absolute h-[160px] left-[40px] top-0 w-0 pointer-events-none"
                data-node-id="46:8207"
                data-name="margin"
              >
                <div className="absolute inset-[0_-0.75px]">
                  <img
                    alt=""
                    className="block max-w-none size-full"
                    src="/templates/retro/notebook-margin.svg"
                  />
                </div>
              </div>
              <p
                key={activeStoryTab}
                className="leading-[28px] relative shrink-0 text-[22px] text-[#4a3a2a] w-[270px] transition-opacity duration-300"
                data-node-id="46:8208"
                style={{ fontFamily: RETRO_FONTS.caveat }}
              >
                {stories[activeStoryTab].text}
              </p>
            </div>
          </section>

          {/* --------------------------------------------------------------- */}
          {/* 6. GALERI (46:8209 - y=2628, h=983, bg=#f3e9d6)                 */}
          {/* --------------------------------------------------------------- */}
          <section
            className="relative bg-[#f3e9d6] flex flex-col gap-[16px] items-center px-[24px] py-[56px] w-[390px] min-h-[983px]"
            data-node-id="46:8209"
            data-name="Galeri"
          >
            <p
              className="text-[11px] text-[#b5472e] text-center tracking-[3px] whitespace-nowrap leading-normal"
              data-node-id="46:8210"
              style={{ fontFamily: RETRO_FONTS.specialElite }}
            >
              CUPLIKAN ADEGAN
            </p>
            <p
              className="text-[38px] text-[#4a3a2a] text-center whitespace-nowrap leading-normal"
              data-node-id="46:8211"
              style={{ fontFamily: RETRO_FONTS.caveat }}
            >
              Galeri Foto
            </p>

            {/* 6 Polaroids Canvas (46:8212, 342x780) */}
            <div
              className="h-[780px] relative shrink-0 w-[342px]"
              data-node-id="46:8212"
              data-name="gallery"
            >
              {galleryItems.map((item, idx) => (
                <React.Fragment key={item.caption}>
                  <div
                    onClick={() => setLightboxIndex(idx)}
                    className="absolute flex items-center justify-center cursor-pointer group"
                    style={item.wrapperStyle}
                  >
                    <div className={`flex-none ${item.tiltClass}`}>
                      <div className="bg-[#fbf8f0] drop-shadow-[0px_5.52px_5.52px_rgba(51,33,18,0.28)] group-hover:scale-[1.03] transition-transform h-[191.36px] relative rounded-[1.84px] w-[156.4px]">
                        <div className="absolute bg-gradient-to-b from-[#d9b38c] left-[9.2px] size-[138px] to-[#8c5e3c] top-[9.2px]" />
                        <div className="absolute bg-gradient-to-b from-[rgba(0,0,0,0)] left-[9.2px] size-[138px] to-[rgba(0,0,0,0.22)] top-[9.2px]" />
                        <p
                          className="-translate-x-1/2 absolute left-[78.2px] text-[20.24px] text-[#4a3a2a] text-center top-[154.56px] w-[156.4px] leading-normal"
                          style={{ fontFamily: RETRO_FONTS.caveat }}
                        >
                          {item.caption}
                        </p>
                      </div>
                    </div>
                  </div>
                  <div
                    className="absolute flex items-center justify-center pointer-events-none"
                    style={item.tapeStyle}
                  >
                    <div className={`flex-none ${item.tapeRotate}`}>
                      <div className="h-[20.4px] relative w-[66.3px]">
                        <img
                          alt=""
                          className="absolute block inset-0 max-w-none size-full"
                          src={item.tapeSrc}
                        />
                      </div>
                    </div>
                  </div>
                </React.Fragment>
              ))}
            </div>
          </section>

          {/* --------------------------------------------------------------- */}
          {/* 7. RSVP (46:8225 - y=3611, h=509, bg=#d8c3a0)                   */}
          {/* --------------------------------------------------------------- */}
          <section
            className="relative bg-[#d8c3a0] flex flex-col gap-[14px] items-center px-[24px] py-[56px] w-[390px] min-h-[509px]"
            data-node-id="46:8225"
            data-name="RSVP"
          >
            <p
              className="text-[11px] text-[#b5472e] text-center tracking-[3px] whitespace-nowrap leading-normal"
              data-node-id="46:8226"
              style={{ fontFamily: RETRO_FONTS.specialElite }}
            >
              RESERVASI KURSI
            </p>
            <p
              className="text-[38px] text-[#4a3a2a] text-center whitespace-nowrap leading-normal"
              data-node-id="46:8227"
              style={{ fontFamily: RETRO_FONTS.caveat }}
            >
              Konfirmasi Kehadiran
            </p>
            <p
              className="text-[12px] text-[#4a3a2a] whitespace-nowrap leading-normal"
              data-node-id="46:8228"
              style={{ fontFamily: RETRO_FONTS.specialElite }}
            >
              Mohon konfirmasi sebelum 10 Maret 2027
            </p>

            {/* RSVP Card (46:8229, w=342) */}
            <form
              onSubmit={handleRsvpSubmit}
              className="bg-[#fbf8f0] drop-shadow-[0px_4px_5px_rgba(51,33,18,0.18)] flex flex-col gap-[10px] items-start px-[20px] py-[24px] relative shrink-0 w-[342px] text-left"
              data-node-id="46:8229"
              data-name="rsvp-card"
            >
              <label
                className="font-bold text-[10px] text-[#4a3a2a] tracking-[2px] whitespace-nowrap leading-normal"
                data-node-id="46:8230"
                style={{ fontFamily: RETRO_FONTS.courierPrime }}
              >
                NAMA
              </label>
              <input
                type="text"
                value={rsvpName}
                onChange={(e) => setRsvpName(e.target.value)}
                placeholder="Nama lengkap"
                className="bg-[#fbf8f0] border border-[#4a3a2a] border-solid flex h-[44px] items-center px-[12px] rounded-[2px] w-full text-[12px] text-[#4a3a2a] placeholder:text-[#4a3a2a]/60 focus:outline-none"
                data-node-id="46:8231"
                style={{ fontFamily: RETRO_FONTS.specialElite }}
              />

              {/* Hadir / Tidak Hadir (46:8233) */}
              <div
                className="flex gap-[10px] h-[44px] items-start relative shrink-0 w-[300px]"
                data-node-id="46:8233"
                data-name="yes-no"
              >
                <button
                  type="button"
                  onClick={() => setRsvpAttendance("hadir")}
                  className={`flex h-[44px] items-center justify-center relative shrink-0 w-[145px] cursor-pointer transition-all ${
                    rsvpAttendance === "hadir"
                      ? "bg-[#b5472e] text-[#fbf8f0] drop-shadow-[4px_4px_0px_#4a3b29]"
                      : "border border-[#4a3a2a] border-solid text-[#4a3a2a] bg-transparent"
                  }`}
                  data-node-id="46:8234"
                >
                  <span
                    className="font-bold text-[11px] tracking-[1.2px] whitespace-nowrap leading-normal"
                    style={{ fontFamily: RETRO_FONTS.courierPrime }}
                  >
                    HADIR
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setRsvpAttendance("tidak")}
                  className={`flex h-[44px] items-center justify-center relative shrink-0 w-[145px] cursor-pointer transition-all ${
                    rsvpAttendance === "tidak"
                      ? "bg-[#b5472e] text-[#fbf8f0] drop-shadow-[4px_4px_0px_#4a3b29]"
                      : "border border-[#4a3a2a] border-solid text-[#4a3a2a] bg-transparent"
                  }`}
                  data-node-id="46:8236"
                >
                  <span
                    className="font-bold text-[11px] tracking-[1.2px] whitespace-nowrap leading-normal"
                    style={{ fontFamily: RETRO_FONTS.courierPrime }}
                  >
                    TIDAK HADIR
                  </span>
                </button>
              </div>

              <label
                className="font-bold text-[10px] text-[#4a3a2a] tracking-[2px] whitespace-nowrap leading-normal"
                data-node-id="46:8238"
                style={{ fontFamily: RETRO_FONTS.courierPrime }}
              >
                JUMLAH TAMU
              </label>

              {/* Stepper (46:8239) */}
              <div
                className="flex gap-[14px] h-[30px] items-center relative shrink-0 w-[110px]"
                data-node-id="46:8239"
                data-name="stepper"
              >
                <button
                  type="button"
                  onClick={() => setRsvpGuests((g) => Math.max(1, g - 1))}
                  className="border border-[#4a3a2a] border-solid flex items-center justify-center relative shrink-0 size-[30px] cursor-pointer hover:bg-[#4a3a2a]/10"
                  data-node-id="46:8240"
                >
                  <span
                    className="text-[14px] text-[#4a3a2a] leading-normal"
                    style={{ fontFamily: RETRO_FONTS.specialElite }}
                  >
                    −
                  </span>
                </button>
                <span
                  className="font-medium text-[20px] text-[#f28c28] whitespace-nowrap leading-normal min-w-[14px] text-center"
                  data-node-id="46:8242"
                  style={{ fontFamily: RETRO_FONTS.dmMono }}
                >
                  {rsvpGuests}
                </span>
                <button
                  type="button"
                  onClick={() => setRsvpGuests((g) => Math.min(10, g + 1))}
                  className="border border-[#4a3a2a] border-solid flex items-center justify-center relative shrink-0 size-[30px] cursor-pointer hover:bg-[#4a3a2a]/10"
                  data-node-id="46:8243"
                >
                  <span
                    className="text-[14px] text-[#4a3a2a] leading-normal"
                    style={{ fontFamily: RETRO_FONTS.specialElite }}
                  >
                    +
                  </span>
                </button>
              </div>

              {/* Submit Button (46:8245) */}
              <button
                type="submit"
                className="bg-[#b5472e] drop-shadow-[4px_4px_0px_#4a3b29] hover:translate-y-[-1px] active:translate-y-[1px] transition-transform flex h-[46px] items-center justify-center relative shrink-0 w-[300px] cursor-pointer"
                data-node-id="46:8245"
                data-name="btn-kirim"
              >
                <span
                  className="font-bold text-[11px] text-[#fbf8f0] tracking-[1.2px] whitespace-nowrap leading-normal"
                  style={{ fontFamily: RETRO_FONTS.courierPrime }}
                >
                  {rsvpSubmitted ? "KONFIRMASI TERKIRIM ✓" : "KIRIM KONFIRMASI"}
                </span>
              </button>
            </form>
          </section>

          {/* --------------------------------------------------------------- */}
          {/* 8. UCAPAN & DOA (46:8247 - y=4120, min-h=759, bg=#f3e9d6)       */}
          {/* --------------------------------------------------------------- */}
          <section
            className="relative bg-[#f3e9d6] flex flex-col gap-[14px] items-center px-[24px] py-[56px] w-[390px] min-h-[759px]"
            data-node-id="46:8247"
            data-name="Ucapan & Doa"
          >
            <p
              className="text-[11px] text-[#b5472e] text-center tracking-[3px] whitespace-nowrap leading-normal"
              data-node-id="46:8248"
              style={{ fontFamily: RETRO_FONTS.specialElite }}
            >
              KOTAK SURAT
            </p>
            <p
              className="text-[38px] text-[#4a3a2a] text-center whitespace-nowrap leading-normal"
              data-node-id="46:8249"
              style={{ fontFamily: RETRO_FONTS.caveat }}
            >
              Ucapan &amp; Doa
            </p>

            {/* Wish Input Card (46:8250, w=342) */}
            <form
              onSubmit={handleAddWish}
              className="bg-[#fbf8f0] drop-shadow-[0px_4px_5px_rgba(51,33,18,0.18)] flex flex-col gap-[10px] items-start px-[20px] py-[24px] relative shrink-0 w-[342px] text-left"
              data-node-id="46:8250"
              data-name="wish-card"
            >
              <label
                className="font-bold text-[10px] text-[#4a3a2a] tracking-[2px] whitespace-nowrap leading-normal"
                data-node-id="46:8251"
                style={{ fontFamily: RETRO_FONTS.courierPrime }}
              >
                NAMA
              </label>
              <input
                type="text"
                value={wishName}
                onChange={(e) => setWishName(e.target.value)}
                placeholder="Nama"
                className="bg-[#fbf8f0] border border-[#4a3a2a] border-solid flex h-[44px] items-center px-[12px] rounded-[2px] w-full text-[12px] text-[#4a3a2a] placeholder:text-[#4a3a2a]/60 focus:outline-none"
                data-node-id="46:8252"
                style={{ fontFamily: RETRO_FONTS.specialElite }}
              />

              <label
                className="font-bold text-[10px] text-[#4a3a2a] tracking-[2px] whitespace-nowrap leading-normal"
                data-node-id="46:8254"
                style={{ fontFamily: RETRO_FONTS.courierPrime }}
              >
                UCAPAN
              </label>
              <textarea
                value={wishText}
                onChange={(e) => setWishText(e.target.value)}
                placeholder="Tulis ucapan untuk kedua mempelai"
                className="bg-[#fbf8f0] border border-[#4a3a2a] border-solid h-[96px] p-[12px] rounded-[2px] w-full text-[12px] text-[#4a3a2a] placeholder:text-[#4a3a2a]/60 focus:outline-none resize-none"
                data-node-id="46:8255"
                style={{ fontFamily: RETRO_FONTS.specialElite }}
              />

              <button
                type="submit"
                className="bg-[#b5472e] drop-shadow-[4px_4px_0px_#4a3b29] hover:translate-y-[-1px] active:translate-y-[1px] transition-transform flex h-[46px] items-center justify-center relative shrink-0 w-[300px] cursor-pointer"
                data-node-id="46:8257"
                data-name="btn-ucapan"
              >
                <span
                  className="font-bold text-[11px] text-[#fbf8f0] tracking-[1.2px] whitespace-nowrap leading-normal"
                  style={{ fontFamily: RETRO_FONTS.courierPrime }}
                >
                  KIRIM UCAPAN
                </span>
              </button>
            </form>

            {/* Sticky Notes List (46:8259 & 46:8264) */}
            {wishesList.map((wish, idx) => (
              <div
                key={`${wish.author}-${idx}`}
                className="min-h-[118px] relative shrink-0 w-[342px] text-left"
              >
                <div className="flex items-center justify-center pt-[10px] px-[14px]">
                  <div className={`flex-none ${wish.rotateClass}`}>
                    <div
                      className="drop-shadow-[0px_3px_4px_rgba(51,33,18,0.18)] flex flex-col gap-[4px] items-start p-[16px] relative w-[310px]"
                      style={{ backgroundColor: wish.bg }}
                    >
                      <p
                        className="leading-[23px] relative shrink-0 text-[20px] text-[#4a3a2a] w-[278px]"
                        style={{ fontFamily: RETRO_FONTS.caveat }}
                      >
                        {wish.text}
                      </p>
                      <p
                        className="font-bold text-[11px] text-[#b5472e] whitespace-nowrap leading-normal"
                        style={{ fontFamily: RETRO_FONTS.courierPrime }}
                      >
                        — {wish.author}
                      </p>
                    </div>
                  </div>
                </div>
                <div className="absolute flex h-[19.635px] items-center justify-center left-[143.3px] top-[0.18px] w-[55.404px] pointer-events-none">
                  <div className={`flex-none ${wish.tapeRotate}`}>
                    <div className="h-[16.8px] relative w-[54.6px]">
                      <img
                        alt=""
                        className="absolute block inset-0 max-w-none size-full"
                        src={wish.tapeSrc}
                      />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </section>

          {/* --------------------------------------------------------------- */}
          {/* 9. KIRIM HADIAH (46:8269 - y=4879, h=412, bg=#d8c3a0)           */}
          {/* --------------------------------------------------------------- */}
          <section
            className="relative bg-[#d8c3a0] flex flex-col gap-[14px] items-center px-[24px] py-[56px] w-[390px] min-h-[412px]"
            data-node-id="46:8269"
            data-name="Kirim Hadiah"
          >
            <p
              className="text-[11px] text-[#b5472e] text-center tracking-[3px] whitespace-nowrap leading-normal"
              data-node-id="46:8270"
              style={{ fontFamily: RETRO_FONTS.specialElite }}
            >
              KADO
            </p>
            <p
              className="text-[38px] text-[#4a3a2a] text-center whitespace-nowrap leading-normal"
              data-node-id="46:8271"
              style={{ fontFamily: RETRO_FONTS.caveat }}
            >
              Kirim Hadiah
            </p>
            <p
              className="leading-[19px] text-[12px] text-[#4a3a2a] text-center w-[300px]"
              data-node-id="46:8272"
              style={{ fontFamily: RETRO_FONTS.specialElite }}
            >
              Kehadiran Anda sudah cukup. Bila ingin berbagi kebahagiaan, dapat
              melalui rekening berikut.
            </p>

            {/* Gift Card (46:8273, 342px wide) */}
            <div
              className="bg-[#1c1814] border-2 border-[#f3e9d6] border-solid drop-shadow-[0px_5px_6px_rgba(51,33,18,0.25)] flex flex-col gap-[8px] items-center px-[20px] py-[26px] relative shrink-0 w-[342px]"
              data-node-id="46:8273"
              data-name="gift-card"
            >
              <p
                className="text-[12px] text-[#f3e9d6] whitespace-nowrap leading-normal"
                data-node-id="46:8274"
                style={{ fontFamily: RETRO_FONTS.specialElite }}
              >
                BCA a.n Dimas Adi Pratama
              </p>
              <p
                className="font-medium text-[30px] text-[#f28c28] tracking-[1px] whitespace-nowrap leading-normal retro-led-glow"
                data-node-id="46:8275"
                style={{ fontFamily: RETRO_FONTS.dmMono }}
              >
                1234 5678 90
              </p>
              <button
                type="button"
                onClick={handleCopyAccount}
                className="bg-[#d9a441] drop-shadow-[4px_4px_0px_#4a3b29] hover:translate-y-[-1px] active:translate-y-[1px] transition-transform flex h-[38px] items-center justify-center relative shrink-0 w-[190px] cursor-pointer"
                data-node-id="46:8276"
                data-name="btn-salin"
              >
                <span
                  className="font-bold text-[11px] text-[#1c1814] tracking-[1.2px] whitespace-nowrap leading-normal"
                  style={{ fontFamily: RETRO_FONTS.courierPrime }}
                >
                  {copiedAccount ? "BERHASIL DISALIN ✓" : "SALIN NOMOR REKENING"}
                </span>
              </button>
            </div>
          </section>

          {/* --------------------------------------------------------------- */}
          {/* 10. PENUTUP (46:8278 - y=5291, h=589, bg=#1c1814)               */}
          {/* --------------------------------------------------------------- */}
          <section
            className="relative bg-[#1c1814] flex flex-col gap-[10px] items-center pb-[84px] pt-[72px] px-[24px] w-[390px] min-h-[589px]"
            data-node-id="46:8278"
            data-name="Penutup"
          >
            <p
              className="text-[11px] text-[#d9a441] text-center tracking-[3px] whitespace-nowrap leading-normal"
              data-node-id="46:8279"
              style={{ fontFamily: RETRO_FONTS.specialElite }}
            >
              FIN.
            </p>
            <p
              className="text-[70px] text-[#f3e9d6] whitespace-nowrap leading-normal"
              data-node-id="46:8280"
              style={{ fontFamily: RETRO_FONTS.caveat }}
            >
              Terima Kasih
            </p>

            {/* Polaroid End ("sampai jumpa!", 46:8281, 200x240) */}
            <div
              className="h-[240px] relative shrink-0 w-[200px]"
              data-node-id="46:8281"
              data-name="polaroid-end"
            >
              <div
                className="absolute flex h-[219.352px] items-center justify-center left-[7.95px] top-[10.32px] w-[184.095px]"
                data-node-id="46:8282"
              >
                <div className="flex-none retro-tilt-neg4">
                  <div
                    className="bg-[#fbf8f0] drop-shadow-[0px_6px_6px_rgba(51,33,18,0.28)] h-[208px] relative rounded-[2px] w-[170px]"
                    data-name="polaroid"
                  >
                    <div className="absolute bg-gradient-to-b from-[#d9b38c] left-[10px] size-[150px] to-[#8c5e3c] top-[10px]" />
                    <div className="absolute bg-gradient-to-b from-[rgba(0,0,0,0)] left-[10px] size-[150px] to-[rgba(0,0,0,0.22)] top-[10px]" />
                    <p
                      className="-translate-x-1/2 absolute left-[85px] text-[22px] text-[#4a3a2a] text-center top-[168px] w-[170px] leading-normal"
                      style={{ fontFamily: RETRO_FONTS.caveat }}
                    >
                      sampai jumpa!
                    </p>
                  </div>
                </div>
              </div>
              <div className="absolute flex h-[28.049px] items-center justify-center left-[60.43px] top-[-2.02px] w-[79.149px] pointer-events-none">
                <img
                  alt=""
                  className="absolute block inset-0 max-w-none size-full"
                  src="/templates/retro/washi-tape.svg"
                />
              </div>
            </div>

            <p
              className="leading-[19px] text-[12px] text-[#f3e9d6] text-center w-[290px]"
              data-node-id="46:8284"
              style={{ fontFamily: RETRO_FONTS.specialElite }}
            >
              Merupakan kehormatan bagi kami apabila Anda berkenan hadir dan
              memberikan doa restu.
            </p>
            <p
              className="font-bold text-[14px] text-[#d9a441] tracking-[3px] whitespace-nowrap leading-normal uppercase"
              data-node-id="46:8285"
              style={{ fontFamily: RETRO_FONTS.courierPrime }}
            >
              — {coupleNames} —
            </p>

            <RetroFilmEdge className="absolute bg-[#1c1814] h-[34px] left-0 overflow-hidden bottom-0 w-[390px]" />
          </section>
        </div>

        {/* Lightbox Modal for Gallery Polaroids */}
        {lightboxIndex !== null && (
          <div
            onClick={() => setLightboxIndex(null)}
            className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="bg-[#fbf8f0] p-[16px] pb-[28px] rounded-[3px] shadow-2xl relative w-[280px] flex flex-col items-center"
            >
              <div className="w-[248px] h-[248px] bg-gradient-to-b from-[#d9b38c] to-[#8c5e3c] relative">
                <div className="absolute inset-0 bg-gradient-to-b from-transparent to-black/25" />
              </div>
              <p
                className="text-[32px] text-[#4a3a2a] mt-3 leading-normal"
                style={{ fontFamily: RETRO_FONTS.caveat }}
              >
                {galleryItems[lightboxIndex]?.caption}
              </p>
              <button
                type="button"
                onClick={() => setLightboxIndex(null)}
                className="mt-3 bg-[#b5472e] text-[#fbf8f0] px-4 py-1.5 text-[11px] font-bold tracking-[1.2px] drop-shadow-[3px_3px_0px_#4a3b29] cursor-pointer"
                style={{ fontFamily: RETRO_FONTS.courierPrime }}
              >
                TUTUP
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
