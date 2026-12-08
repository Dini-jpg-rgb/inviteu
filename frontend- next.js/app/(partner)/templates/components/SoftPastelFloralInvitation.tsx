"use client";

import React, { useEffect, useState } from "react";

export interface SoftPastelFloralInvitationProps {
  groomName?: string;
  groomFullName?: string;
  groomParents?: string;
  brideName?: string;
  brideFullName?: string;
  brideParents?: string;
  weddingDate?: string;
  weddingPlace?: string;
  guestName?: string;
  akadTitle?: string;
  akadDate?: string;
  akadTime?: string;
  akadLocation?: string;
  resepsiTitle?: string;
  resepsiDate?: string;
  resepsiTime?: string;
  resepsiLocation?: string;
  mapUrl?: string;
  bankInfo?: string;
  accountNumber?: string;
}

export function SoftPastelWindStyles() {
  return (
    <style>{`
      @keyframes spWindCornerTL {
        0%, 100% {
          transform: rotate(0deg) translate(0px, 0px) scale(1);
        }
        30% {
          transform: rotate(2.6deg) translate(2px, 1.5px) scale(1.015);
        }
        65% {
          transform: rotate(-1.8deg) translate(-1.5px, 1px) scale(0.992);
        }
      }

      @keyframes spWindCornerBR {
        0%, 100% {
          transform: rotate(0deg) translate(0px, 0px) scale(1);
        }
        35% {
          transform: rotate(-2.8deg) translate(-2px, -1.5px) scale(1.018);
        }
        70% {
          transform: rotate(2deg) translate(1.5px, -1px) scale(0.99);
        }
      }

      @keyframes spWindMiniTL {
        0%, 100% {
          transform: rotate(0deg) translate(0px, 0px);
        }
        40% {
          transform: rotate(3.2deg) translate(2px, -1.5px);
        }
        75% {
          transform: rotate(-2.2deg) translate(-1.5px, 1px);
        }
      }

      @keyframes spWindMiniBR {
        0%, 100% {
          transform: rotate(0deg) translate(0px, 0px);
        }
        45% {
          transform: rotate(-3.2deg) translate(-2px, 1.5px);
        }
        80% {
          transform: rotate(2.2deg) translate(1.5px, -1px);
        }
      }

      @keyframes spWindMiniTR {
        0%, 100% {
          transform: rotate(0deg) translate(0px, 0px);
        }
        50% {
          transform: rotate(-3deg) translate(-2px, 2px);
        }
      }

      @keyframes spWindGarland {
        0%, 100% {
          transform: rotate(0deg) translateY(0px) scaleX(1);
        }
        35% {
          transform: rotate(0.9deg) translateY(-2px) scaleX(1.012);
        }
        70% {
          transform: rotate(-0.8deg) translateY(1px) scaleX(0.995);
        }
      }

      @keyframes spWindDivider {
        0%, 100% {
          transform: rotate(0deg) scale(1);
        }
        50% {
          transform: rotate(1.4deg) scale(1.02);
        }
      }

      @keyframes spFloatBlobA {
        0%, 100% {
          transform: translate(0px, 0px) scale(1);
        }
        50% {
          transform: translate(6px, -8px) scale(1.03);
        }
      }

      @keyframes spFloatBlobB {
        0%, 100% {
          transform: translate(0px, 0px) scale(1);
        }
        50% {
          transform: translate(-6px, 7px) scale(1.03);
        }
      }

      .pastel-wind-corner-tl {
        transform-origin: 18% 18%;
        animation: spWindCornerTL 5.6s ease-in-out infinite;
        will-change: transform;
      }

      .pastel-wind-corner-br {
        transform-origin: 18% 18%;
        animation: spWindCornerBR 6.2s ease-in-out infinite 0.5s;
        will-change: transform;
      }

      .pastel-wind-mini-tl {
        transform-origin: 35% 45%;
        animation: spWindMiniTL 4.8s ease-in-out infinite 0.2s;
        will-change: transform;
      }

      .pastel-wind-mini-br {
        transform-origin: 35% 45%;
        animation: spWindMiniBR 5.1s ease-in-out infinite 0.7s;
        will-change: transform;
      }

      .pastel-wind-mini-tr {
        transform-origin: 65% 25%;
        animation: spWindMiniTR 5.3s ease-in-out infinite 0.4s;
        will-change: transform;
      }

      .pastel-wind-garland {
        transform-origin: 50% 85%;
        animation: spWindGarland 5.8s ease-in-out infinite;
        will-change: transform;
      }

      .pastel-wind-divider {
        transform-origin: 50% 50%;
        animation: spWindDivider 4.6s ease-in-out infinite;
        will-change: transform;
      }

      .pastel-blob-a {
        animation: spFloatBlobA 8s ease-in-out infinite;
      }

      .pastel-blob-b {
        animation: spFloatBlobB 9s ease-in-out infinite 1s;
      }
    `}</style>
  );
}

export function SoftPastelFloralDivider({ className }: { className?: string }) {
  return (
    <div
      className={className || "h-[26px] relative shrink-0 w-[200px]"}
      data-node-id="46:5880"
      data-name="Floral/Divider"
    >
      <div className="absolute inset-[-11.36%_0] pastel-wind-divider">
        <img
          alt=""
          className="block max-w-none size-full"
          src="/templates/soft_pastel_floral/floral-divider.svg"
        />
      </div>
    </div>
  );
}

const DEFAULT_STORIES: Record<"Bertemu" | "Dekat" | "Melamar", string> = {
  Bertemu:
    "Kami bertemu di sebuah kelas melukis cat air di akhir pekan. Dari goresan warna yang saling bertumpuk, tumbuhlah cerita yang kini kami bawa ke pelaminan.",
  Dekat:
    "Dari obrolan sore ditemani teh hangat hingga berbagi mimpi masa depan, langkah kami semakin seirama dan saling menguatkan satu sama lain.",
  Melamar:
    "Di bawah langit senja dan disaksikan keluarga tercinta, janji suci pun terucap untuk melangkah bersama menuju ikatan pernikahan.",
};

export default function SoftPastelFloralInvitation({
  brideName = "Nara",
  brideFullName = "NARA AYU PRAMESTI",
  brideParents = "Putri kedua Bapak Hartono\n& Ibu Wulandari",
  groomName = "Dimas",
  groomFullName = "DIMAS ADI PRATAMA",
  groomParents = "Putra pertama Bapak Slamet Widodo\n& Ibu Sri Rahayu",
  weddingDate = "Sabtu, 20 Maret 2027",
  weddingPlace = "Taman Bunga Cibodas, Cianjur",
  guestName = "Nama Tamu",
  akadTitle = "Akad Nikah",
  akadDate = "Sabtu, 20 Maret 2027",
  akadTime = "08.00 – 10.00 WIB",
  akadLocation = "Taman Bunga Cibodas\nJl. Raya Cibodas No. 7, Cianjur",
  resepsiTitle = "Resepsi",
  resepsiDate = "Sabtu, 20 Maret 2027",
  resepsiTime = "11.00 – 14.00 WIB",
  resepsiLocation = "Taman Bunga Cibodas\nJl. Raya Cibodas No. 7, Cianjur",
  mapUrl = "https://maps.google.com",
  bankInfo = "BCA a.n Dimas Adi Pratama",
  accountNumber = "1234 5678 90",
}: SoftPastelFloralInvitationProps) {
  // Smart Animate state: false = Cover 1 - Start (46:5910), true = Cover 2 - End (46:5928)
  const [coverReady, setCoverReady] = useState(false);
  const [isOpened, setIsOpened] = useState(false);
  const [isOpeningTransition, setIsOpeningTransition] = useState(false);
  const [musicPlaying, setMusicPlaying] = useState(true);

  // Interactive Story Tabs
  const [activeStoryTab, setActiveStoryTab] = useState<"Bertemu" | "Dekat" | "Melamar">("Bertemu");

  // Interactive Countdown
  const [countdown, setCountdown] = useState({
    days: 151,
    hours: 20,
    minutes: 15,
    seconds: 39,
  });

  // Interactive RSVP
  const [rsvpName, setRsvpName] = useState("");
  const [rsvpAttendance, setRsvpAttendance] = useState<"hadir" | "tidak">("hadir");
  const [rsvpGuestCount, setRsvpGuestCount] = useState(2);
  const [rsvpSubmitted, setRsvpSubmitted] = useState(false);

  // Interactive Wishes
  const [wishName, setWishName] = useState("");
  const [wishMessage, setWishMessage] = useState("");
  const [wishes, setWishes] = useState([
    {
      name: "Bu Retno",
      message: "Selamat menempuh hidup baru, semoga sakinah mawaddah warahmah.",
    },
    {
      name: "Mas Dimas",
      message: "Semoga langgeng sampai kakek nenek ya!",
    },
  ]);

  // Copy feedback
  const [copiedAccount, setCopiedAccount] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setCoverReady(true);
    }, 220);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setCountdown((prev) => {
        if (prev.seconds > 0) return { ...prev, seconds: prev.seconds - 1 };
        if (prev.minutes > 0) return { ...prev, minutes: prev.minutes - 1, seconds: 59 };
        if (prev.hours > 0) return { ...prev, hours: prev.hours - 1, minutes: 59, seconds: 59 };
        if (prev.days > 0) return { days: prev.days - 1, hours: 23, minutes: 59, seconds: 59 };
        return prev;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleOpenInvitation = () => {
    setIsOpeningTransition(true);
    setTimeout(() => {
      setIsOpened(true);
    }, 650);
  };

  const handleCopyAccount = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(accountNumber.replace(/\s+/g, ""));
    }
    setCopiedAccount(true);
    setTimeout(() => setCopiedAccount(false), 2000);
  };

  const handleAddWish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!wishName.trim() || !wishMessage.trim()) return;
    setWishes((prev) => [{ name: wishName.trim(), message: wishMessage.trim() }, ...prev]);
    setWishName("");
    setWishMessage("");
  };

  const handleRsvpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setRsvpSubmitted(true);
    setTimeout(() => setRsvpSubmitted(false), 3000);
  };

  const brideParentLines = brideParents.split("\n");
  const groomParentLines = groomParents.split("\n");
  const akadLocLines = akadLocation.split("\n");
  const resepsiLocLines = resepsiLocation.split("\n");

  return (
    <div className="w-[390px] mx-auto bg-[#fff8f2] text-[#4a3550] relative overflow-x-hidden select-none shadow-xl">
      <SoftPastelWindStyles />

      {/* =====================================================================
          COVER SMART ANIMATE: Cover 1 - Start (46:5910) -> Cover 2 - End (46:5928)
      ===================================================================== */}
      {!isOpened && (
        <div
          className={`bg-gradient-to-b from-[#fff8f2] to-[#f9dfe0] relative w-[390px] h-[780px] overflow-hidden transition-all duration-700 ease-in-out ${
            isOpeningTransition ? "opacity-0 -translate-y-8 scale-[0.98]" : "opacity-100 translate-y-0 scale-100"
          }`}
          data-node-id="46:5928"
          data-name="Cover 2 - End"
        >
          {/* bg-blob-1 (46:5911 -> 46:5929) */}
          <div
            className="absolute left-[-80px] size-[280px] transition-all duration-[1100ms] ease-out pointer-events-none"
            style={{ top: coverReady ? 300 : 320 }}
            data-node-id="46:5929"
            data-name="bg-blob-1"
          >
            <div className="absolute inset-[-21.43%] pastel-blob-a">
              <img
                alt=""
                className="block max-w-none size-full"
                src="/templates/soft_pastel_floral/bg-blob-1.svg"
              />
            </div>
          </div>

          {/* bg-blob-2 (46:5912 -> 46:5930) */}
          <div
            className="absolute left-[190px] size-[260px] transition-all duration-[1100ms] ease-out pointer-events-none"
            style={{ top: coverReady ? 360 : 340 }}
            data-node-id="46:5930"
            data-name="bg-blob-2"
          >
            <div className="absolute inset-[-23.08%] pastel-blob-b">
              <img
                alt=""
                className="block max-w-none size-full"
                src="/templates/soft_pastel_floral/bg-blob-2.svg"
              />
            </div>
          </div>

          {/* bg-blob-3 (46:5913 -> 46:5931) */}
          <div
            className="absolute left-[60px] size-[220px] top-[560px] pointer-events-none"
            data-node-id="46:5931"
            data-name="bg-blob-3"
          >
            <div className="absolute inset-[-27.27%] pastel-blob-a">
              <img
                alt=""
                className="block max-w-none size-full"
                src="/templates/soft_pastel_floral/bg-blob-3.svg"
              />
            </div>
          </div>

          {/* label: THE WEDDING OF (46:5914 -> 46:5932) */}
          <p
            className="-translate-x-1/2 absolute font-semibold leading-[normal] left-[195px] text-[10px] text-[#7d6585] text-center tracking-[4px] w-[390px] transition-all duration-[950ms] ease-out"
            style={{
              fontFamily: "'Nunito', sans-serif",
              top: coverReady ? 112 : 144,
              opacity: coverReady ? 1 : 0,
            }}
            data-node-id="46:5932"
          >
            THE WEDDING OF
          </p>

          {/* photo (46:5915 -> 46:5933) */}
          <div
            className="absolute h-[268px] left-[95px] w-[200px] transition-all duration-[1000ms] ease-out"
            style={{
              top: coverReady ? 140 : 172,
              opacity: coverReady ? 1 : 0.35,
              transform: coverReady ? "scale(1)" : "scale(0.92)",
            }}
            data-node-id="46:5933"
            data-name="photo"
          >
            <div className="absolute inset-[-8.96%_-17%_-16.42%_-17%]">
              <img
                alt=""
                className="block max-w-none size-full"
                src="/templates/soft_pastel_floral/cover-photo-end.svg"
              />
            </div>
          </div>

          {/* orn-tl: FloralCornerCluster (46:5916 -> 46:5934) */}
          <div
            className="absolute h-[220px] w-[240px] pointer-events-none transition-all duration-[1100ms] ease-out"
            style={{
              left: coverReady ? -44 : -110,
              top: coverReady ? -36 : -100,
            }}
            data-node-id="46:5934"
            data-name="orn-tl"
          >
            <div className="absolute inset-[-3.79%_0_0_0] pastel-wind-corner-tl">
              <img
                alt=""
                className="block max-w-none size-full"
                src="/templates/soft_pastel_floral/floral-corner-cluster.svg"
              />
            </div>
          </div>

          {/* orn-br: FloralCornerCluster rotated 180deg (46:5917 -> 46:5935) */}
          <div
            className="absolute flex h-[183px] items-center justify-center w-[200px] pointer-events-none transition-all duration-[1100ms] ease-out"
            style={{
              left: coverReady ? 220 : 300,
              top: coverReady ? 631 : 697,
            }}
            data-node-id="46:5935"
            data-name="orn-br"
          >
            <div className="flex-none rotate-180">
              <div className="h-[183px] relative w-[200px]">
                <div className="absolute inset-[-3.79%_0_0_0] pastel-wind-corner-br">
                  <img
                    alt=""
                    className="block max-w-none size-full"
                    src="/templates/soft_pastel_floral/floral-corner-cluster.svg"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* names: Nara & Dimas (46:5918 -> 46:5936) */}
          <p
            className="-translate-x-1/2 absolute leading-[normal] left-[195px] not-italic text-[56px] text-[#4a3550] text-center w-[390px] transition-all duration-[1000ms] delay-100 ease-out"
            style={{
              fontFamily: "'Allura', cursive",
              top: coverReady ? 418 : 450,
              opacity: coverReady ? 1 : 0,
            }}
            data-node-id="46:5936"
          >
            {`${brideName} & ${groomName}`}
          </p>

          {/* date: Sabtu, 20 Maret 2027 (46:5919 -> 46:5937) */}
          <p
            className="-translate-x-1/2 absolute font-semibold leading-[normal] left-[195px] text-[14px] text-[#4a3550] text-center tracking-[1.2px] w-[390px] transition-all duration-[1000ms] delay-150 ease-out"
            style={{
              fontFamily: "'Nunito', sans-serif",
              top: coverReady ? 500 : 532,
              opacity: coverReady ? 1 : 0,
            }}
            data-node-id="46:5937"
          >
            {weddingDate}
          </p>

          {/* place: Taman Bunga Cibodas, Cianjur (46:5920 -> 46:5938) */}
          <p
            className="-translate-x-1/2 absolute font-medium italic leading-[normal] left-[195px] text-[16px] text-[#7d6585] text-center w-[390px] transition-all duration-[1000ms] delay-200 ease-out"
            style={{
              fontFamily: "'Cormorant Garamond', serif",
              top: coverReady ? 526 : 558,
              opacity: coverReady ? 1 : 0,
            }}
            data-node-id="46:5938"
          >
            {weddingPlace}
          </p>

          {/* guest-card (46:5921 -> 46:5939) */}
          <div
            className="absolute bg-white content-stretch drop-shadow-[0px_4px_7px_rgba(74,54,79,0.08)] flex flex-col h-[56px] items-center justify-center leading-[normal] left-[75px] rounded-[28px] w-[240px] whitespace-nowrap transition-all duration-[1000ms] delay-250 ease-out"
            style={{
              top: coverReady ? 566 : 598,
              opacity: coverReady ? 1 : 0,
            }}
            data-node-id="46:5939"
            data-name="guest-card"
          >
            <p
              className="font-normal relative shrink-0 text-[10px] text-[#7d6585]"
              style={{ fontFamily: "'Nunito', sans-serif" }}
              data-node-id="46:5940"
            >
              Kepada Yth. Bapak/Ibu/Saudara/i
            </p>
            <p
              className="font-semibold relative shrink-0 text-[20px] text-[#4a3550]"
              style={{ fontFamily: "'Cormorant Garamond', serif" }}
              data-node-id="46:5941"
            >
              {guestName}
            </p>
          </div>

          {/* btn-buka (46:5924 -> 46:5942) */}
          <button
            type="button"
            onClick={handleOpenInvitation}
            className="absolute bg-gradient-to-r from-[#e79aae] to-[#b9a2da] content-stretch cursor-pointer drop-shadow-[0px_6px_8px_rgba(74,54,79,0.18)] flex h-[46px] items-center justify-center left-[100px] rounded-[23px] w-[190px] hover:brightness-105 active:scale-95 transition-all duration-[1000ms] delay-300 ease-out"
            style={{
              top: coverReady ? 642 : 674,
              opacity: coverReady ? 1 : 0,
            }}
            data-node-id="46:5942"
            data-name="btn-buka"
          >
            <span
              className="font-semibold leading-[normal] relative shrink-0 text-[12px] text-white tracking-[1px] whitespace-nowrap"
              style={{ fontFamily: "'Nunito', sans-serif" }}
              data-node-id="46:5943"
            >
              Buka Undangan
            </span>
          </button>

          {/* btn-musik (46:5926 -> 46:5944) */}
          <button
            type="button"
            onClick={() => setMusicPlaying((p) => !p)}
            title={musicPlaying ? "Matikan Musik" : "Putar Musik"}
            className="absolute bg-white content-stretch flex items-center justify-center left-[338px] rounded-[18px] size-[36px] top-[24px] cursor-pointer shadow-sm hover:scale-105 transition-transform"
            data-node-id="46:5944"
            data-name="btn-musik"
          >
            <span
              className={`font-normal leading-[normal] relative shrink-0 text-[15px] text-[#4a3550] whitespace-nowrap ${
                musicPlaying ? "animate-pulse" : "opacity-45"
              }`}
              style={{ fontFamily: "'Nunito', sans-serif" }}
              data-node-id="46:5945"
            >
              ♪
            </span>
          </button>
        </div>
      )}

      {/* =====================================================================
          MAIN PAGE (46:5952) - 10 Exact Figma Sections
      ===================================================================== */}
      {isOpened && (
        <div
          className="w-[390px] flex flex-col relative animate-[fadeIn_0.7s_ease-out]"
          data-node-id="46:5952"
          data-name="Main Page"
        >
          {/* Floating music button in Main Page */}
          <button
            type="button"
            onClick={() => setMusicPlaying((p) => !p)}
            title={musicPlaying ? "Matikan Musik" : "Putar Musik"}
            className="fixed bottom-5 right-5 z-40 bg-white/90 backdrop-blur-sm flex items-center justify-center rounded-full size-[38px] shadow-md border border-[#f6d5d5] cursor-pointer"
          >
            <span
              className={`text-[15px] text-[#4a3550] ${musicPlaying ? "animate-spin" : "opacity-40"}`}
              style={{ animationDuration: "4s" }}
            >
              ♪
            </span>
          </button>

          {/* -----------------------------------------------------------------
              1. PEMBUKA (46:5953) - 390 x 408
          ----------------------------------------------------------------- */}
          <div
            className="bg-[#fff8f2] content-stretch flex flex-col gap-[14px] items-center pb-[72px] pt-[120px] px-[24px] relative w-[390px] overflow-hidden"
            data-node-id="46:5953"
            data-name="Pembuka"
          >
            <p
              className="leading-[normal] not-italic relative shrink-0 text-[56px] text-[#4a3550] whitespace-nowrap"
              style={{ fontFamily: "'Allura', cursive" }}
              data-node-id="46:5954"
            >
              Kami Mengundang
            </p>
            <SoftPastelFloralDivider />
            <p
              className="font-normal leading-[23px] relative shrink-0 text-[14px] text-[#7d6585] text-center w-[300px]"
              style={{ fontFamily: "'Nunito', sans-serif" }}
              data-node-id="46:5956"
            >
              Dengan memohon rahmat dan ridho Tuhan Yang Maha Esa, kami mengundang Bapak/Ibu/Saudara/i untuk hadir dan memberikan doa restu pada hari bahagia kami.
            </p>
            <div
              className="absolute h-[156px] left-[-30px] top-[-24px] w-[170px] pointer-events-none"
              data-node-id="46:5957"
              data-name="orn"
            >
              <div className="absolute inset-[-5.35%_-24.85%_-13.04%_0] pastel-wind-corner-tl">
                <img
                  alt=""
                  className="block max-w-none size-full"
                  src="/templates/soft_pastel_floral/pembuka-orn.svg"
                />
              </div>
            </div>
          </div>

          {/* -----------------------------------------------------------------
              2. MEMPELAI (46:5958) - 390 x 1116
          ----------------------------------------------------------------- */}
          <div
            className="bg-[#fbeaea] content-stretch flex flex-col gap-[18px] items-center px-[24px] py-[56px] relative w-[390px] overflow-hidden"
            data-node-id="46:5958"
            data-name="Mempelai"
          >
            <p
              className="font-medium italic leading-[normal] relative shrink-0 text-[32px] text-[#4a3550] text-center whitespace-nowrap"
              style={{ fontFamily: "'Cormorant Garamond', serif" }}
              data-node-id="46:5959"
            >
              Mempelai
            </p>
            <SoftPastelFloralDivider />

            {/* couple-Nara (46:5961) */}
            <div
              className="content-stretch flex flex-col gap-[8px] items-center relative shrink-0 w-[300px]"
              data-node-id="46:5961"
              data-name="couple-Nara"
            >
              <div
                className="h-[268px] relative shrink-0 w-[200px]"
                data-node-id="46:5962"
                data-name="photo-wrap"
              >
                {/* Oval photo + white frame + shadow (46:5963) */}
                <div className="absolute inset-[-5.22%_-11%_-11.19%_-11%]">
                  <img
                    alt=""
                    className="block max-w-none size-full"
                    src="/templates/soft_pastel_floral/photo-nara-oval.svg"
                  />
                </div>
                {/* Animated mini floral cluster at exact Figma position x=-26 y=-14 w=130 h=110 (46:5964) */}
                <div
                  className="absolute left-[-26px] top-[-14px] w-[130px] h-[110px] pointer-events-none pastel-wind-mini-tl"
                  data-node-id="46:5964"
                  data-name="orn-mini"
                >
                  <img
                    alt=""
                    className="absolute block inset-0 max-w-none size-full"
                    src="/templates/soft_pastel_floral/floral-mini-cluster.svg"
                  />
                </div>
              </div>
              <p
                className="leading-[normal] not-italic relative shrink-0 text-[48px] text-[#4a3550] whitespace-nowrap"
                style={{ fontFamily: "'Allura', cursive" }}
                data-node-id="46:5965"
              >
                {brideName}
              </p>
              <p
                className="font-semibold leading-[normal] relative shrink-0 text-[12px] text-[#7d6585] tracking-[2px] whitespace-nowrap"
                style={{ fontFamily: "'Nunito', sans-serif" }}
                data-node-id="46:5966"
              >
                {brideFullName}
              </p>
              <div
                className="font-normal relative shrink-0 text-[13px] text-[#7d6585] text-center whitespace-nowrap"
                style={{ fontFamily: "'Nunito', sans-serif" }}
                data-node-id="46:5967"
              >
                {brideParentLines.map((line, idx) => (
                  <p key={idx} className="leading-[19px] mb-0">
                    {line}
                  </p>
                ))}
              </div>
            </div>

            {/* & (46:5968) */}
            <p
              className="leading-[normal] not-italic relative shrink-0 text-[44px] text-[#e3939f] whitespace-nowrap"
              style={{ fontFamily: "'Allura', cursive" }}
              data-node-id="46:5968"
            >
              &amp;
            </p>

            {/* couple-Dimas (46:5969) */}
            <div
              className="content-stretch flex flex-col gap-[8px] items-center relative shrink-0 w-[300px]"
              data-node-id="46:5969"
              data-name="couple-Dimas"
            >
              <div
                className="h-[268px] relative shrink-0 w-[200px]"
                data-node-id="46:5970"
                data-name="photo-wrap"
              >
                {/* Oval photo + white frame + shadow (46:5971) */}
                <div className="absolute inset-[-5.22%_-11%_-11.19%_-11%]">
                  <img
                    alt=""
                    className="block max-w-none size-full"
                    src="/templates/soft_pastel_floral/photo-dimas-oval.svg"
                  />
                </div>
                {/* Animated mini floral cluster rotated 180deg at exact Figma position x=226 y=282 -> left=96 top=172 w=130 h=110 (46:5972) */}
                <div
                  className="absolute left-[96px] top-[172px] w-[130px] h-[110px] flex items-center justify-center pointer-events-none"
                  data-node-id="46:5972"
                  data-name="orn-mini"
                >
                  <div className="flex-none rotate-180">
                    <div className="w-[130px] h-[110px] relative pastel-wind-mini-br">
                      <img
                        alt=""
                        className="absolute block inset-0 max-w-none size-full"
                        src="/templates/soft_pastel_floral/floral-mini-cluster.svg"
                      />
                    </div>
                  </div>
                </div>
              </div>
              <p
                className="leading-[normal] not-italic relative shrink-0 text-[48px] text-[#4a3550] whitespace-nowrap"
                style={{ fontFamily: "'Allura', cursive" }}
                data-node-id="46:5973"
              >
                {groomName}
              </p>
              <p
                className="font-semibold leading-[normal] relative shrink-0 text-[12px] text-[#7d6585] tracking-[2px] whitespace-nowrap"
                style={{ fontFamily: "'Nunito', sans-serif" }}
                data-node-id="46:5974"
              >
                {groomFullName}
              </p>
              <div
                className="font-normal relative shrink-0 text-[13px] text-[#7d6585] text-center whitespace-nowrap"
                style={{ fontFamily: "'Nunito', sans-serif" }}
                data-node-id="46:5975"
              >
                {groomParentLines.map((line, idx) => (
                  <p key={idx} className="leading-[19px] mb-0">
                    {line}
                  </p>
                ))}
              </div>
            </div>
          </div>

          {/* -----------------------------------------------------------------
              3. ACARA (46:5976) - 390 x 733
          ----------------------------------------------------------------- */}
          <div
            className="bg-[#fff8f2] content-stretch flex flex-col gap-[18px] items-center px-[24px] py-[56px] relative w-[390px]"
            data-node-id="46:5976"
            data-name="Acara"
          >
            <p
              className="font-medium italic leading-[normal] relative shrink-0 text-[32px] text-[#4a3550] text-center whitespace-nowrap"
              style={{ fontFamily: "'Cormorant Garamond', serif" }}
              data-node-id="46:5977"
            >
              Rangkaian Acara
            </p>
            <SoftPastelFloralDivider />

            {/* Card 1: event-Akad Nikah (46:5979) */}
            <div
              className="bg-gradient-to-b from-white to-[#fbeaea] content-stretch drop-shadow-[0px_8px_12px_rgba(74,54,79,0.12)] flex flex-col gap-[10px] items-center px-[22px] py-[24px] relative rounded-[26px] shrink-0 w-[342px]"
              data-node-id="46:5979"
              data-name="event-Akad Nikah"
            >
              <p
                className="leading-[normal] not-italic relative shrink-0 text-[40px] text-[#e3939f] whitespace-nowrap"
                style={{ fontFamily: "'Allura', cursive" }}
                data-node-id="46:5980"
              >
                {akadTitle}
              </p>
              <p
                className="font-semibold leading-[normal] relative shrink-0 text-[14px] text-[#4a3550] whitespace-nowrap"
                style={{ fontFamily: "'Nunito', sans-serif" }}
                data-node-id="46:5981"
              >
                {akadDate}
              </p>
              <p
                className="font-normal leading-[normal] relative shrink-0 text-[13px] text-[#7d6585] whitespace-nowrap"
                style={{ fontFamily: "'Nunito', sans-serif" }}
                data-node-id="46:5982"
              >
                {akadTime}
              </p>
              <div
                className="font-medium italic relative shrink-0 text-[13px] text-[#7d6585] text-center whitespace-nowrap"
                style={{ fontFamily: "'Cormorant Garamond', serif" }}
                data-node-id="46:5983"
              >
                {akadLocLines.map((line, idx) => (
                  <p key={idx} className="leading-[19px] mb-0">
                    {line}
                  </p>
                ))}
              </div>
              <div
                className="content-stretch flex gap-[8px] h-[38px] items-center justify-center relative shrink-0 w-[290px]"
                data-node-id="46:5984"
                data-name="buttons"
              >
                <a
                  href={mapUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="bg-gradient-to-r from-[#e79aae] to-[#b9a2da] content-stretch flex h-[38px] items-center justify-center relative rounded-[19px] shrink-0 w-[116px] cursor-pointer hover:brightness-105"
                  data-node-id="46:5985"
                  data-name="btn-peta"
                >
                  <span
                    className="font-semibold leading-[normal] relative shrink-0 text-[11px] text-white tracking-[0.6px] whitespace-nowrap"
                    style={{ fontFamily: "'Nunito', sans-serif" }}
                    data-node-id="46:5986"
                  >
                    Buka Peta
                  </span>
                </a>
                <a
                  href="#rsvp-section"
                  className="border border-[#9c86c4] border-solid content-stretch flex h-[38px] items-center justify-center relative rounded-[19px] shrink-0 w-[158px] cursor-pointer hover:bg-[#f1ecf8]/60"
                  data-node-id="46:5987"
                  data-name="btn-kalender"
                >
                  <span
                    className="font-semibold leading-[normal] relative shrink-0 text-[11px] text-[#4a3550] tracking-[0.6px] whitespace-nowrap"
                    style={{ fontFamily: "'Nunito', sans-serif" }}
                    data-node-id="46:5988"
                  >
                    Simpan Kalender
                  </span>
                </a>
              </div>
            </div>

            {/* Card 2: event-Resepsi (46:5989) */}
            <div
              className="bg-gradient-to-b from-white to-[#fbeaea] content-stretch drop-shadow-[0px_8px_12px_rgba(74,54,79,0.12)] flex flex-col gap-[10px] items-center px-[22px] py-[24px] relative rounded-[26px] shrink-0 w-[342px]"
              data-node-id="46:5989"
              data-name="event-Resepsi"
            >
              <p
                className="leading-[normal] not-italic relative shrink-0 text-[40px] text-[#e3939f] whitespace-nowrap"
                style={{ fontFamily: "'Allura', cursive" }}
                data-node-id="46:5990"
              >
                {resepsiTitle}
              </p>
              <p
                className="font-semibold leading-[normal] relative shrink-0 text-[14px] text-[#4a3550] whitespace-nowrap"
                style={{ fontFamily: "'Nunito', sans-serif" }}
                data-node-id="46:5991"
              >
                {resepsiDate}
              </p>
              <p
                className="font-normal leading-[normal] relative shrink-0 text-[13px] text-[#7d6585] whitespace-nowrap"
                style={{ fontFamily: "'Nunito', sans-serif" }}
                data-node-id="46:5992"
              >
                {resepsiTime}
              </p>
              <div
                className="font-medium italic relative shrink-0 text-[13px] text-[#7d6585] text-center whitespace-nowrap"
                style={{ fontFamily: "'Cormorant Garamond', serif" }}
                data-node-id="46:5993"
              >
                {resepsiLocLines.map((line, idx) => (
                  <p key={idx} className="leading-[19px] mb-0">
                    {line}
                  </p>
                ))}
              </div>
              <div
                className="content-stretch flex gap-[8px] h-[38px] items-center justify-center relative shrink-0 w-[290px]"
                data-node-id="46:5994"
                data-name="buttons"
              >
                <a
                  href={mapUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="bg-gradient-to-r from-[#e79aae] to-[#b9a2da] content-stretch flex h-[38px] items-center justify-center relative rounded-[19px] shrink-0 w-[116px] cursor-pointer hover:brightness-105"
                  data-node-id="46:5995"
                  data-name="btn-peta"
                >
                  <span
                    className="font-semibold leading-[normal] relative shrink-0 text-[11px] text-white tracking-[0.6px] whitespace-nowrap"
                    style={{ fontFamily: "'Nunito', sans-serif" }}
                    data-node-id="46:5996"
                  >
                    Buka Peta
                  </span>
                </a>
                <a
                  href="#rsvp-section"
                  className="border border-[#9c86c4] border-solid content-stretch flex h-[38px] items-center justify-center relative rounded-[19px] shrink-0 w-[158px] cursor-pointer hover:bg-[#f1ecf8]/60"
                  data-node-id="46:5997"
                  data-name="btn-kalender"
                >
                  <span
                    className="font-semibold leading-[normal] relative shrink-0 text-[11px] text-[#4a3550] tracking-[0.6px] whitespace-nowrap"
                    style={{ fontFamily: "'Nunito', sans-serif" }}
                    data-node-id="46:5998"
                  >
                    Simpan Kalender
                  </span>
                </a>
              </div>
            </div>
          </div>

          {/* -----------------------------------------------------------------
              4. COUNTDOWN (46:5999) - 390 x 263
          ----------------------------------------------------------------- */}
          <div
            className="bg-[#f1ecf8] content-stretch flex flex-col gap-[20px] items-center px-[24px] py-[56px] relative w-[390px]"
            data-node-id="46:5999"
            data-name="Countdown"
          >
            <p
              className="font-medium italic leading-[normal] relative shrink-0 text-[32px] text-[#4a3550] text-center whitespace-nowrap"
              style={{ fontFamily: "'Cormorant Garamond', serif" }}
              data-node-id="46:6000"
            >
              Menuju Hari Bahagia
            </p>
            <div
              className="content-stretch flex gap-[10px] h-[92px] items-center justify-center leading-[normal] relative shrink-0 w-[342px] whitespace-nowrap"
              data-node-id="46:6001"
              data-name="count-row"
            >
              {[
                { val: String(countdown.days), label: "Hari" },
                { val: String(countdown.hours).padStart(2, "0"), label: "Jam" },
                { val: String(countdown.minutes).padStart(2, "0"), label: "Menit" },
                { val: String(countdown.seconds).padStart(2, "0"), label: "Detik" },
              ].map((item) => (
                <div
                  key={item.label}
                  className="bg-white content-stretch drop-shadow-[0px_6px_8px_rgba(74,54,79,0.1)] flex flex-col h-[92px] items-center justify-center relative rounded-[24px] shrink-0 w-[76px]"
                >
                  <p
                    className="font-semibold relative shrink-0 text-[32px] text-[#4a3550]"
                    style={{ fontFamily: "'Cormorant Garamond', serif" }}
                  >
                    {item.val}
                  </p>
                  <p
                    className="font-normal relative shrink-0 text-[11px] text-[#7d6585]"
                    style={{ fontFamily: "'Nunito', sans-serif" }}
                  >
                    {item.label}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* -----------------------------------------------------------------
              5. KISAH KAMI (46:6014) - 390 x 381
          ----------------------------------------------------------------- */}
          <div
            className="bg-[#fff8f2] content-stretch flex flex-col gap-[16px] items-center px-[24px] py-[56px] relative w-[390px]"
            data-node-id="46:6014"
            data-name="Kisah Kami"
          >
            <p
              className="font-medium italic leading-[normal] relative shrink-0 text-[32px] text-[#4a3550] text-center whitespace-nowrap"
              style={{ fontFamily: "'Cormorant Garamond', serif" }}
              data-node-id="46:6015"
            >
              Kisah Kami
            </p>
            <SoftPastelFloralDivider />
            <div
              className="content-stretch flex gap-[8px] h-[36px] items-center justify-center relative shrink-0 w-[342px]"
              data-node-id="46:6017"
              data-name="tabs"
            >
              {(["Bertemu", "Dekat", "Melamar"] as const).map((tab) => {
                const isActive = activeStoryTab === tab;
                return (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setActiveStoryTab(tab)}
                    className={`content-stretch flex h-[36px] items-center justify-center relative rounded-[18px] shrink-0 w-[96px] cursor-pointer transition-all ${
                      isActive
                        ? "bg-gradient-to-r from-[#e79aae] to-[#b9a2da] text-white"
                        : "bg-[#f1ecf8] text-[#4a3550] hover:bg-[#e5dcf3]"
                    }`}
                  >
                    <span
                      className="font-semibold leading-[normal] relative shrink-0 text-[12px] whitespace-nowrap"
                      style={{ fontFamily: "'Nunito', sans-serif" }}
                    >
                      {tab}
                    </span>
                  </button>
                );
              })}
            </div>
            <div
              className="bg-[#fbeaea] content-stretch drop-shadow-[0px_8px_12px_rgba(74,54,79,0.12)] flex flex-col items-center px-[22px] py-[24px] relative rounded-[26px] shrink-0 w-[342px]"
              data-node-id="46:6024"
              data-name="story-card"
            >
              <p
                className="font-medium italic leading-[24px] relative shrink-0 text-[15px] text-[#4a3550] text-center w-[290px]"
                style={{ fontFamily: "'Cormorant Garamond', serif" }}
                data-node-id="46:6025"
              >
                {DEFAULT_STORIES[activeStoryTab]}
              </p>
            </div>
          </div>

          {/* -----------------------------------------------------------------
              6. GALERI (46:6026) - 390 x 839
          ----------------------------------------------------------------- */}
          <div
            className="bg-[#fbeaea] content-stretch flex flex-col gap-[16px] items-center px-[24px] py-[56px] relative w-[390px] overflow-hidden"
            data-node-id="46:6026"
            data-name="Galeri"
          >
            <p
              className="font-medium italic leading-[normal] relative shrink-0 text-[32px] text-[#4a3550] text-center whitespace-nowrap"
              style={{ fontFamily: "'Cormorant Garamond', serif" }}
              data-node-id="46:6027"
            >
              Galeri
            </p>
            <SoftPastelFloralDivider />

            {/* Exact Figma coordinates inside 342x630 gallery-grid (46:6029) */}
            <div
              className="relative shrink-0 w-[342px] h-[630px]"
              data-node-id="46:6029"
              data-name="gallery-grid"
            >
              {/* photo-1: x=0, y=0, 166x220 (46:6030) */}
              <div
                className="absolute left-0 top-0 bg-gradient-to-b from-[#fbd9c3] to-[#e3939f] h-[220px] rounded-bl-[26px] rounded-br-[26px] rounded-tl-[83px] rounded-tr-[83px] shadow-[0px_6px_16px_0px_rgba(74,54,79,0.1)] w-[166px]"
                data-node-id="46:6030"
                data-name="photo-1"
              />
              {/* photo-2: x=176, y=0, 166x170 (46:6031) */}
              <div
                className="absolute left-[176px] top-0 bg-gradient-to-b from-[#d9cceb] to-[#9c86c4] h-[170px] rounded-[26px] shadow-[0px_6px_16px_0px_rgba(74,54,79,0.1)] w-[166px]"
                data-node-id="46:6031"
                data-name="photo-2"
              />
              {/* photo-3: x=0, y=230, 166x220 oval (46:6032) */}
              <div
                className="absolute left-0 top-[230px] h-[220px] w-[166px]"
                data-node-id="46:6032"
                data-name="photo-3"
              >
                <div className="absolute inset-[-4.55%_-9.64%_-10%_-9.64%]">
                  <img
                    alt=""
                    className="block max-w-none size-full"
                    src="/templates/soft_pastel_floral/gallery-photo-3.svg"
                  />
                </div>
              </div>
              {/* photo-4: x=176, y=230, 166x170 (46:6033) */}
              <div
                className="absolute left-[176px] top-[230px] bg-gradient-to-b from-[#fbd9c3] to-[#e3939f] h-[170px] rounded-[26px] shadow-[0px_6px_16px_0px_rgba(74,54,79,0.1)] w-[166px]"
                data-node-id="46:6033"
                data-name="photo-4"
              />
              {/* photo-5: x=0, y=460, 342x170 (46:6034) */}
              <div
                className="absolute left-0 top-[460px] bg-gradient-to-b from-[#d9cceb] to-[#9c86c4] h-[170px] rounded-[26px] shadow-[0px_6px_16px_0px_rgba(74,54,79,0.1)] w-[342px]"
                data-node-id="46:6034"
                data-name="photo-5"
              />
            </div>

            {/* Top-right floral ornament at exact Figma position left=250 top=-6 w=130 h=110 (46:6035) */}
            <div
              className="absolute h-[110px] left-[250px] top-[-6px] w-[130px] pointer-events-none pastel-wind-mini-tr"
              data-node-id="46:6035"
              data-name="orn"
            >
              <img
                alt=""
                className="absolute block inset-0 max-w-none size-full"
                src="/templates/soft_pastel_floral/gallery-orn.svg"
              />
            </div>
          </div>

          {/* -----------------------------------------------------------------
              7. RSVP (46:6036) - 390 x 489
          ----------------------------------------------------------------- */}
          <div
            id="rsvp-section"
            className="bg-[#fff8f2] content-stretch flex flex-col gap-[14px] items-center px-[24px] py-[56px] relative w-[390px]"
            data-node-id="46:6036"
            data-name="RSVP"
          >
            <p
              className="font-medium italic leading-[normal] relative shrink-0 text-[32px] text-[#4a3550] text-center whitespace-nowrap"
              style={{ fontFamily: "'Cormorant Garamond', serif" }}
              data-node-id="46:6037"
            >
              Konfirmasi Kehadiran
            </p>
            <p
              className="font-normal leading-[normal] relative shrink-0 text-[13px] text-[#7d6585] text-center whitespace-nowrap"
              style={{ fontFamily: "'Nunito', sans-serif" }}
              data-node-id="46:6038"
            >
              Mohon konfirmasi sebelum 10 Maret 2027
            </p>
            <form
              onSubmit={handleRsvpSubmit}
              className="bg-white content-stretch drop-shadow-[0px_8px_12px_rgba(74,54,79,0.12)] flex flex-col gap-[10px] items-center px-[22px] py-[24px] relative rounded-[26px] shrink-0 w-[342px]"
              data-node-id="46:6039"
              data-name="rsvp-card"
            >
              <p
                className="font-semibold leading-[normal] relative shrink-0 text-[11px] text-[#4a3550] whitespace-nowrap"
                style={{ fontFamily: "'Nunito', sans-serif" }}
                data-node-id="46:6040"
              >
                Nama
              </p>
              <input
                type="text"
                value={rsvpName}
                onChange={(e) => setRsvpName(e.target.value)}
                placeholder="Nama lengkap"
                className="bg-white border border-[#d9cceb] border-solid h-[44px] px-[14px] rounded-[16px] shrink-0 w-[298px] text-[12px] text-[#4a3550] placeholder:text-[#7d6585] outline-none focus:border-[#9c86c4]"
                style={{ fontFamily: "'Nunito', sans-serif" }}
                data-node-id="46:6041"
              />
              <div
                className="content-stretch flex gap-[8px] h-[44px] items-start relative shrink-0 w-[298px]"
                data-node-id="46:6043"
                data-name="yes-no"
              >
                <button
                  type="button"
                  onClick={() => setRsvpAttendance("hadir")}
                  className={`content-stretch flex h-[44px] items-center justify-center relative rounded-[22px] shrink-0 w-[145px] cursor-pointer transition-all ${
                    rsvpAttendance === "hadir"
                      ? "bg-gradient-to-r from-[#e79aae] to-[#b9a2da] text-white"
                      : "border border-[#9c86c4] border-solid text-[#4a3550]"
                  }`}
                  data-node-id="46:6044"
                  data-name="btn-hadir"
                >
                  <span
                    className="font-semibold leading-[normal] relative shrink-0 text-[11px] whitespace-nowrap"
                    style={{ fontFamily: "'Nunito', sans-serif" }}
                  >
                    Hadir
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setRsvpAttendance("tidak")}
                  className={`content-stretch flex h-[44px] items-center justify-center relative rounded-[22px] shrink-0 w-[145px] cursor-pointer transition-all ${
                    rsvpAttendance === "tidak"
                      ? "bg-gradient-to-r from-[#e79aae] to-[#b9a2da] text-white"
                      : "border border-[#9c86c4] border-solid text-[#4a3550]"
                  }`}
                  data-node-id="46:6046"
                  data-name="btn-tidak"
                >
                  <span
                    className="font-semibold leading-[normal] relative shrink-0 text-[11px] whitespace-nowrap"
                    style={{ fontFamily: "'Nunito', sans-serif" }}
                  >
                    Tidak Hadir
                  </span>
                </button>
              </div>
              <p
                className="font-semibold leading-[normal] relative shrink-0 text-[11px] text-[#4a3550] whitespace-nowrap"
                style={{ fontFamily: "'Nunito', sans-serif" }}
                data-node-id="46:6048"
              >
                Jumlah tamu
              </p>
              <div
                className="content-stretch flex gap-[14px] h-[30px] items-center justify-center relative shrink-0 w-[110px]"
                data-node-id="46:6049"
                data-name="stepper"
              >
                <button
                  type="button"
                  onClick={() => setRsvpGuestCount((c) => Math.max(1, c - 1))}
                  className="bg-[#f1ecf8] content-stretch flex items-center justify-center relative rounded-[15px] shrink-0 size-[30px] cursor-pointer hover:bg-[#e3daf3]"
                  data-node-id="46:6050"
                >
                  <span
                    className="font-semibold leading-[normal] text-[14px] text-[#4a3550]"
                    style={{ fontFamily: "'Nunito', sans-serif" }}
                  >
                    −
                  </span>
                </button>
                <p
                  className="font-semibold leading-[normal] relative shrink-0 text-[18px] text-[#4a3550] whitespace-nowrap"
                  style={{ fontFamily: "'Cormorant Garamond', serif" }}
                  data-node-id="46:6052"
                >
                  {rsvpGuestCount}
                </p>
                <button
                  type="button"
                  onClick={() => setRsvpGuestCount((c) => Math.min(10, c + 1))}
                  className="bg-[#f1ecf8] content-stretch flex items-center justify-center relative rounded-[15px] shrink-0 size-[30px] cursor-pointer hover:bg-[#e3daf3]"
                  data-node-id="46:6053"
                >
                  <span
                    className="font-semibold leading-[normal] text-[14px] text-[#4a3550]"
                    style={{ fontFamily: "'Nunito', sans-serif" }}
                  >
                    +
                  </span>
                </button>
              </div>
              <button
                type="submit"
                className="bg-gradient-to-r from-[#e79aae] to-[#b9a2da] content-stretch flex h-[46px] items-center justify-center relative rounded-[23px] shrink-0 w-[298px] cursor-pointer hover:brightness-105"
                data-node-id="46:6055"
                data-name="btn-kirim"
              >
                <span
                  className="font-semibold leading-[normal] relative shrink-0 text-[11px] text-white tracking-[0.6px] whitespace-nowrap"
                  style={{ fontFamily: "'Nunito', sans-serif" }}
                  data-node-id="46:6056"
                >
                  {rsvpSubmitted ? "Konfirmasi Terkirim ✓" : "Kirim Konfirmasi"}
                </span>
              </button>
            </form>
          </div>

          {/* -----------------------------------------------------------------
              8. UCAPAN & DOA (46:6057) - 390 x 692
          ----------------------------------------------------------------- */}
          <div
            className="bg-[#f1ecf8] content-stretch flex flex-col gap-[14px] items-center px-[24px] py-[56px] relative w-[390px]"
            data-node-id="46:6057"
            data-name="Ucapan & Doa"
          >
            <p
              className="font-medium italic leading-[normal] relative shrink-0 text-[32px] text-[#4a3550] text-center whitespace-nowrap"
              style={{ fontFamily: "'Cormorant Garamond', serif" }}
              data-node-id="46:6058"
            >
              {`Ucapan & Doa`}
            </p>
            <SoftPastelFloralDivider />
            <form
              onSubmit={handleAddWish}
              className="bg-white content-stretch drop-shadow-[0px_8px_12px_rgba(74,54,79,0.12)] flex flex-col gap-[10px] items-center px-[22px] py-[24px] relative rounded-[26px] shrink-0 w-[342px]"
              data-node-id="46:6060"
              data-name="wish-card"
            >
              <p
                className="font-semibold leading-[normal] relative shrink-0 text-[11px] text-[#4a3550] whitespace-nowrap"
                style={{ fontFamily: "'Nunito', sans-serif" }}
                data-node-id="46:6061"
              >
                Nama
              </p>
              <input
                type="text"
                value={wishName}
                onChange={(e) => setWishName(e.target.value)}
                placeholder="Nama"
                className="bg-white border border-[#d9cceb] border-solid h-[44px] px-[14px] rounded-[16px] shrink-0 w-[298px] text-[12px] text-[#4a3550] placeholder:text-[#7d6585] outline-none focus:border-[#9c86c4]"
                style={{ fontFamily: "'Nunito', sans-serif" }}
                data-node-id="46:6062"
              />
              <p
                className="font-semibold leading-[normal] relative shrink-0 text-[11px] text-[#4a3550] whitespace-nowrap"
                style={{ fontFamily: "'Nunito', sans-serif" }}
                data-node-id="46:6064"
              >
                Ucapan
              </p>
              <textarea
                value={wishMessage}
                onChange={(e) => setWishMessage(e.target.value)}
                placeholder="Tulis ucapan untuk kedua mempelai"
                className="bg-white border border-[#d9cceb] border-solid h-[96px] px-[14px] py-[12px] rounded-[16px] shrink-0 w-[298px] text-[12px] text-[#4a3550] placeholder:text-[#7d6585] resize-none outline-none focus:border-[#9c86c4]"
                style={{ fontFamily: "'Nunito', sans-serif" }}
                data-node-id="46:6065"
              />
              <button
                type="submit"
                className="bg-gradient-to-r from-[#e79aae] to-[#b9a2da] content-stretch flex h-[46px] items-center justify-center relative rounded-[23px] shrink-0 w-[298px] cursor-pointer hover:brightness-105"
                data-node-id="46:6067"
                data-name="btn-ucapan"
              >
                <span
                  className="font-semibold leading-[normal] relative shrink-0 text-[11px] text-white tracking-[0.6px] whitespace-nowrap"
                  style={{ fontFamily: "'Nunito', sans-serif" }}
                  data-node-id="46:6068"
                >
                  Kirim Ucapan
                </span>
              </button>
            </form>

            {wishes.map((w, idx) => (
              <div
                key={idx}
                className="bg-white content-stretch drop-shadow-[0px_3px_5px_rgba(74,54,79,0.06)] flex flex-col gap-[3px] items-start px-[18px] py-[14px] relative rounded-[20px] shrink-0 text-[13px] w-[342px]"
                data-node-id="46:6069"
                data-name="wish-bubble"
              >
                <p
                  className="font-semibold leading-[normal] relative shrink-0 text-[#e3939f] whitespace-nowrap"
                  style={{ fontFamily: "'Nunito', sans-serif" }}
                >
                  {w.name}
                </p>
                <p
                  className="font-normal leading-[19px] relative shrink-0 text-[#7d6585] w-[306px]"
                  style={{ fontFamily: "'Nunito', sans-serif" }}
                >
                  {w.message}
                </p>
              </div>
            ))}
          </div>

          {/* -----------------------------------------------------------------
              9. KIRIM HADIAH (46:6075) - 390 x 450
          ----------------------------------------------------------------- */}
          <div
            className="bg-[#fff8f2] content-stretch flex flex-col gap-[14px] items-center px-[24px] py-[56px] relative w-[390px]"
            data-node-id="46:6075"
            data-name="Kirim Hadiah"
          >
            <p
              className="font-medium italic leading-[normal] relative shrink-0 text-[32px] text-[#4a3550] text-center whitespace-nowrap"
              style={{ fontFamily: "'Cormorant Garamond', serif" }}
              data-node-id="46:6076"
            >
              Kirim Hadiah
            </p>
            <SoftPastelFloralDivider />
            <p
              className="font-normal leading-[22px] relative shrink-0 text-[14px] text-[#7d6585] text-center w-[300px]"
              style={{ fontFamily: "'Nunito', sans-serif" }}
              data-node-id="46:6078"
            >
              Kehadiran Bapak/Ibu/Saudara/i sudah menjadi hadiah terindah. Bila berkenan berbagi kebahagiaan, dapat melalui:
            </p>
            <div
              className="bg-gradient-to-b from-[#fbd9c3] to-[#f4b6c2] content-stretch drop-shadow-[0px_8px_12px_rgba(74,54,79,0.12)] flex flex-col gap-[10px] items-center px-[22px] py-[24px] relative rounded-[26px] shrink-0 w-[342px]"
              data-node-id="46:6079"
              data-name="gift-card"
            >
              <p
                className="font-normal leading-[normal] relative shrink-0 text-[13px] text-[#4a3550] whitespace-nowrap"
                style={{ fontFamily: "'Nunito', sans-serif" }}
                data-node-id="46:6080"
              >
                {bankInfo}
              </p>
              <p
                className="font-semibold leading-[normal] relative shrink-0 text-[32px] text-[#4a3550] tracking-[1.5px] whitespace-nowrap"
                style={{ fontFamily: "'Cormorant Garamond', serif" }}
                data-node-id="46:6081"
              >
                {accountNumber}
              </p>
              <button
                type="button"
                onClick={handleCopyAccount}
                className="bg-gradient-to-r from-[#e79aae] to-[#b9a2da] content-stretch flex h-[40px] items-center justify-center relative rounded-[20px] shrink-0 w-[190px] cursor-pointer hover:brightness-105"
                data-node-id="46:6082"
                data-name="btn-salin"
              >
                <span
                  className="font-semibold leading-[normal] relative shrink-0 text-[11px] text-white tracking-[0.6px] whitespace-nowrap"
                  style={{ fontFamily: "'Nunito', sans-serif" }}
                  data-node-id="46:6083"
                >
                  {copiedAccount ? "Tersalin ✓" : "Salin Nomor Rekening"}
                </span>
              </button>
            </div>
          </div>

          {/* -----------------------------------------------------------------
              10. PENUTUP (46:6084) - 390 x 460
          ----------------------------------------------------------------- */}
          <div
            className="bg-[#f6d5d5] content-stretch flex flex-col gap-[12px] items-center pb-[140px] pt-[64px] px-[24px] relative w-[390px] h-[460px] overflow-hidden"
            data-node-id="46:6084"
            data-name="Penutup"
          >
            <p
              className="leading-[normal] not-italic relative shrink-0 text-[62px] text-[#4a3550] whitespace-nowrap"
              style={{ fontFamily: "'Allura', cursive" }}
              data-node-id="46:6085"
            >
              Terima Kasih
            </p>
            <SoftPastelFloralDivider />
            <p
              className="font-normal leading-[22px] relative shrink-0 text-[14px] text-[#7d6585] text-center w-[300px]"
              style={{ fontFamily: "'Nunito', sans-serif" }}
              data-node-id="46:6087"
            >
              Merupakan kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu.
            </p>
            <p
              className="leading-[normal] not-italic relative shrink-0 text-[40px] text-[#e3939f] whitespace-nowrap"
              style={{ fontFamily: "'Allura', cursive" }}
              data-node-id="46:6088"
            >
              {`${brideName} & ${groomName}`}
            </p>
            <div
              className="absolute h-[120px] left-0 top-[310px] w-[390px] pointer-events-none"
              data-node-id="46:6089"
              data-name="orn"
            >
              <div className="absolute inset-[0_-1.73%_-3.43%_0] pastel-wind-garland">
                <img
                  alt=""
                  className="block max-w-none size-full"
                  src="/templates/soft_pastel_floral/penutup-garland.svg"
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
