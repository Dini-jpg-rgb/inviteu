"use client";

import React, { useEffect, useState } from "react";

export interface EleganBrownInvitationProps {
  coupleNames?: string;
  brideName?: string;
  groomName?: string;
  weddingDate?: string;
  guestName?: string;
  venue?: string;
}

export const ELEGAN_BROWN_FONTS = {
  cormorant: "'Cormorant Garamond', Georgia, serif",
  cinzel: "'Cinzel', serif",
  niconne: "'Niconne', cursive",
  nuosu: "'Nuosu SIL', serif",
  alexBrush: "'Alex Brush', cursive",
  alice: "'Alice', serif",
  cormorantSC: "'Cormorant SC', serif",
  roboto: "'Roboto', sans-serif",
  poppins: "'Poppins', sans-serif",
  lilyScript: "'Lily Script One', cursive",
};

export function EleganBrownMotionStyles() {
  return (
    <style>{`
      @keyframes eleganBrownLeafSway {
        0%, 100% { transform: rotate(0deg) translateY(0px); }
        50% { transform: rotate(2.4deg) translateY(-3px); }
      }
      @keyframes eleganBrownWreathFloat {
        0%, 100% { transform: scale(1) rotate(0deg); }
        50% { transform: scale(1.015) rotate(1.2deg); }
      }
      .ebrown-leaf-sway {
        animation: eleganBrownLeafSway 5.5s ease-in-out infinite;
      }
      .ebrown-wreath-float {
        animation: eleganBrownWreathFloat 6.8s ease-in-out infinite;
      }
    `}</style>
  );
}

export function EleganBrownInvitation({
  coupleNames = "Luna & Max",
  brideName = "Luna Maya Sugeng S.Pd",
  groomName = "Maxime Bouttier S.Pd",
  weddingDate = "29 Oktober 2026",
  guestName = "Nama Tamu",
  venue = "Br. Pande, Desa Abiansemal, Kab. Badung",
}: EleganBrownInvitationProps) {
  const [countdown, setCountdown] = useState({
    days: "2",
    hours: "5",
    minutes: "42",
    seconds: "8",
  });

  const [wishName, setWishName] = useState("");
  const [wishText, setWishText] = useState("");
  const [wishStatus, setWishStatus] = useState("Konfirmasi Kehadiran");
  const [wishSubmitted, setWishSubmitted] = useState(false);

  const [copiedBca, setCopiedBca] = useState(false);
  const [copiedMandiri, setCopiedMandiri] = useState(false);
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);

  useEffect(() => {
    const target = new Date("2027-10-29T11:00:00+08:00").getTime();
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
        hours: String(h),
        minutes: String(m),
        seconds: String(s),
      });
    };
    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleOpenInvitation = () => {
    const el = document.getElementById("elegan-brown-opening");
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  const handleOpenMaps = () => {
    window.open(
      `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
        venue
      )}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  const handleCopy = (account: string, bank: "bca" | "mandiri") => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(account).catch(() => {});
    }
    if (bank === "bca") {
      setCopiedBca(true);
      setTimeout(() => setCopiedBca(false), 2500);
    } else {
      setCopiedMandiri(true);
      setTimeout(() => setCopiedMandiri(false), 2500);
    }
  };

  const handleWishSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setWishSubmitted(true);
    setWishName("");
    setWishText("");
    setTimeout(() => setWishSubmitted(false), 3500);
  };

  return (
    <div className="w-full min-h-screen bg-[#e8e1d5] flex justify-center items-start overflow-x-hidden select-none">
      <EleganBrownMotionStyles />

      {/* Native Figma 585px x 8779.5px Canvas */}
      <div
        className="bg-white relative w-[585px] h-[8779.5px] max-w-full shadow-2xl overflow-hidden shrink-0"
        data-node-id="721:643"
        data-name="elegan brown"
      >
        {/* ===================================================================
            FRAME 9: COVER (y: 0..1266) & OPENING QUOTE (y: 1266..2532)
            Node ID: 721:644
        =================================================================== */}
        <div
          className="absolute bg-white h-[2532px] left-0 overflow-clip top-0 w-[585px]"
          data-node-id="721:644"
        >
          {/* Hero Cover Photo (721:645) */}
          <div
            className="absolute h-[1266px] left-[-114px] top-0 w-[949.823px]"
            data-node-id="721:645"
          >
            <img
              alt={coupleNames}
              className="absolute inset-0 max-w-none object-cover pointer-events-none size-full"
              src="/templates/elegan_brown/cover-hero.png"
            />
          </div>

          {/* The Wedding of (721:650 / 721:651) */}
          <div
            className="absolute flex flex-col font-medium h-[40.5px] justify-center left-[31.5px] text-[#f1ede0] text-[27px] top-[378px] tracking-[3px] w-[228px]"
            style={{
              fontFamily: ELEGAN_BROWN_FONTS.cormorant,
              textShadow: "0px 3px 15px rgba(0,0,0,0.45)",
            }}
            data-node-id="721:651"
          >
            <p className="leading-[40.5px]">The Wedding of</p>
          </div>

          {/* Luna & Max (721:646) */}
          <div
            className="absolute left-[31.5px] top-[400.5px] w-[261px] h-[130.5px]"
            style={{
              fontFamily: ELEGAN_BROWN_FONTS.cormorant,
              textShadow: "0px 3px 21px rgba(0,0,0,0.45)",
            }}
            data-node-id="721:646"
          >
            <div
              className="absolute left-0 top-0 h-[94.5px] w-[261px] flex flex-col justify-center font-medium text-[78px] text-white tracking-[4.5px] uppercase"
              data-node-id="721:647"
            >
              <p className="leading-[87.36px]">Luna</p>
            </div>
            <div
              className="absolute left-[9px] top-[79.5px] h-[51px] w-[55.5px] flex flex-col justify-center font-medium text-[#f1ede0] text-[54px]"
              data-node-id="721:648"
            >
              <p className="leading-[54.165px]">&amp;</p>
            </div>
            <div
              className="absolute left-[52.5px] top-[60px] h-[94.5px] w-[190.5px] flex flex-col justify-center font-medium text-[#f1ede0] text-[75px] tracking-[4.5px] uppercase"
              data-node-id="721:649"
            >
              <p className="leading-[87.36px]">Max</p>
            </div>
          </div>

          {/* Button Buka Undangan (721:665) */}
          <button
            type="button"
            onClick={handleOpenInvitation}
            className="absolute backdrop-blur-[7px] bg-[rgba(255,255,255,0.14)] hover:bg-[rgba(255,255,255,0.24)] active:scale-[0.98] transition-all cursor-pointer border-[1.2px] border-[rgba(255,255,255,0.85)] border-solid drop-shadow-[0px_6px_8px_rgba(0,0,0,0.25)] h-[62px] left-[147px] rounded-[31px] top-[1004px] w-[270px] z-20"
            data-node-id="721:665"
            data-name="Button Buka Undangan"
          >
            <div
              className="absolute h-[22px] left-[28px] top-[20px] w-[30px]"
              data-node-id="721:667"
            >
              <img
                alt=""
                className="absolute block inset-0 max-w-none size-full"
                src="/templates/elegan_brown/ikon-amplop.svg"
              />
            </div>
            <p
              className="absolute font-bold leading-[normal] left-[64px] text-[18px] text-white top-[18px] tracking-[2.16px] whitespace-nowrap"
              style={{ fontFamily: ELEGAN_BROWN_FONTS.cormorant }}
              data-node-id="721:670"
            >
              BUKA UNDANGAN
            </p>
          </button>

          {/* Nama Tamu (721:661) */}
          <div
            className="absolute h-[200px] leading-[normal] left-[15px] text-center top-[1100px] w-[520px] z-10"
            data-node-id="721:661"
            data-name="Nama Tamu"
          >
            <p
              className="-translate-x-1/2 absolute font-normal italic left-[260px] text-[27px] text-white top-0 w-[520px]"
              style={{ fontFamily: ELEGAN_BROWN_FONTS.cormorant }}
              data-node-id="721:662"
            >
              Kepada Yth.
            </p>
            <p
              className="-translate-x-1/2 absolute left-[260px] not-italic text-[21px] text-[rgba(255,255,255,0.9)] top-[38px] w-[520px]"
              style={{ fontFamily: ELEGAN_BROWN_FONTS.alice }}
              data-node-id="721:663"
            >
              Bapak/Ibu/Saudara/i
            </p>
            <p
              className="-translate-x-1/2 absolute font-bold left-1/2 text-[32px] text-white top-[72px] w-[520px]"
              style={{ fontFamily: ELEGAN_BROWN_FONTS.cormorant }}
              data-node-id="721:664"
            >
              {guestName}
            </p>
          </div>

          {/* Second Full-Bleed Photo (Opening / Quote Background - 721:652) */}
          <div
            id="elegan-brown-opening"
            className="absolute h-[1266px] left-[-225px] top-[1266px] w-[999px]"
            data-node-id="721:652"
          >
            <img
              alt=""
              className="absolute inset-0 max-w-none object-cover pointer-events-none size-full"
              src="/templates/elegan_brown/opening-photo.png"
            />
          </div>

          {/* Gradient Overlay (721:658) */}
          <div
            className="absolute h-[6495px] left-[-4.5px] top-[1266px] w-[591px] pointer-events-none"
            data-node-id="721:658"
          >
            <img
              alt=""
              className="absolute block inset-0 max-w-none size-full"
              src="/templates/elegan_brown/gradient-overlay.svg"
            />
          </div>

          {/* Markus 10:9 Quote in Niconne (721:660) */}
          <div
            className="-translate-x-1/2 -translate-y-1/2 absolute flex flex-col justify-center left-[300.5px] not-italic text-[36px] text-center text-white top-[1738.5px] whitespace-nowrap"
            style={{ fontFamily: ELEGAN_BROWN_FONTS.niconne }}
            data-node-id="721:660"
          >
            <p className="leading-[33.75px] mb-0 whitespace-pre">{`“Apa yang telah dipersatukan Allah, `}</p>
            <p className="leading-[33.75px] mb-0 whitespace-pre">
              janganlah diceraikan manusia.”
            </p>
            <p className="leading-[33.75px] whitespace-pre">Markus 10:9</p>
          </div>

          {/* Opening Greeting in Nuosu SIL (721:659) */}
          <div
            className="-translate-x-1/2 -translate-y-1/2 absolute flex flex-col h-[123.75px] justify-center left-[calc(50%-0.6px)] not-italic text-[18.75px] text-center text-white top-[2482.88px] w-[478.8px]"
            style={{ fontFamily: ELEGAN_BROWN_FONTS.nuosu }}
            data-node-id="721:659"
          >
            <p className="leading-[22.5px]">
              Dengan penuh rasa syukur dan kebahagiaan, kami mengundang Anda
              untuk hadir dan berbagi sukacita di hari istimewa kami.
            </p>
          </div>
        </div>

        {/* ===================================================================
            FRAME 11: MEMPELAI SECTION (y: 2532, h: 1209.843)
            Node ID: 721:673
        =================================================================== */}
        <div
          className="absolute bg-white h-[1209.843px] left-0 overflow-clip top-[2532px] w-[585px]"
          data-node-id="721:673"
        >
          {/* Mempelai Heading (721:686) */}
          <div
            className="absolute flex flex-col inset-[47.94px_139.43px_1161.84px_141px] justify-center not-italic text-[36px] text-[rgba(0,0,0,0.69)] text-center"
            style={{ fontFamily: ELEGAN_BROWN_FONTS.alexBrush }}
            data-node-id="721:686"
          >
            <p className="leading-[52.5px]">Mempelai</p>
          </div>

          {/* Top Right Corner Leaf (721:681) */}
          <div
            className="absolute aspect-[150/150] bottom-[1095.79px] flex items-center justify-center left-[442.5px] right-[-0.05px] pointer-events-none"
            data-node-id="721:681"
          >
            <div className="-scale-x-100 size-full ebrown-leaf-sway">
              <img
                alt=""
                className="absolute left-0 max-w-none size-full top-0"
                src="/templates/elegan_brown/daun-corner.png"
              />
            </div>
          </div>

          {/* Bride Photo & Wreath (721:674) */}
          <div
            className="-translate-x-1/2 absolute bg-white h-[275.988px] left-[calc(50%+4.5px)] overflow-clip rounded-[225px] top-[110.23px] w-[270px]"
            data-node-id="721:678"
          >
            <div
              className="absolute flex h-[597.289px] items-center justify-center left-[-33px] top-[-142.5px] w-[337.423px]"
              data-node-id="721:679"
            >
              <div className="flex-none rotate-[-0.14deg]">
                <div className="h-[596.473px] relative w-[335.971px]">
                  <img
                    alt={brideName}
                    className="absolute inset-0 max-w-none object-cover pointer-events-none size-full"
                    src="/templates/elegan_brown/bride-photo.png"
                  />
                </div>
              </div>
            </div>
          </div>
          <div
            className="-translate-x-1/2 absolute h-[340.385px] left-[calc(50%+10.5px)] top-[76.5px] w-[369px] pointer-events-none ebrown-wreath-float"
            data-node-id="721:680"
          >
            <img
              alt=""
              className="absolute inset-0 max-w-none object-bottom pointer-events-none size-full"
              src="/templates/elegan_brown/frame-wreath-1.png"
            />
          </div>

          {/* Bride Info (721:692) */}
          <div
            className="-translate-y-1/2 absolute flex flex-col h-[30px] justify-center left-[17.18%] right-[15.82%] text-[21px] text-[rgba(0,0,0,0.69)] text-center top-[calc(50%-201.42px)]"
            style={{ fontFamily: ELEGAN_BROWN_FONTS.alice }}
            data-node-id="721:693"
          >
            <p className="leading-[30px]">{brideName}</p>
          </div>
          <div
            className="-translate-y-1/2 absolute flex flex-col h-[162px] justify-center left-[5.38%] right-[3.82%] text-[16.5px] text-[rgba(0,0,0,0.69)] text-center top-[calc(50%-127.92px)]"
            style={{ fontFamily: ELEGAN_BROWN_FONTS.alice }}
            data-node-id="721:694"
          >
            <p className="leading-[22.5px] mb-0">Putri Pertama dari pasangan</p>
            <p className="leading-[22.5px] mb-0">Uut Bambang Sugeng</p>
            <p className="leading-[22.5px] mb-0">&amp;</p>
            <p className="leading-[22.5px] mb-0">Desa Maya Waltaurd Maiyer</p>
            <p className="leading-[22.5px]">
              Br. Angseri, Desa Angseri, Kec. Baturiti, Kab. Tabanan
            </p>
          </div>

          {/* ~ & ~ Separator (721:690) */}
          <div
            className="-translate-y-1/2 absolute flex flex-col h-[75px] justify-center left-[37.44%] not-italic right-[37.51%] text-[#8c6f55] text-[54px] text-center top-[calc(50%-9.42px)]"
            style={{ fontFamily: ELEGAN_BROWN_FONTS.lilyScript }}
            data-node-id="721:690"
          >
            <p className="leading-[75px]">~ &amp; ~</p>
          </div>

          {/* Groom Photo & Wreath (721:682) */}
          <div
            className="-translate-x-1/2 absolute bg-white h-[275.988px] left-[calc(50%+1.5px)] overflow-clip rounded-[225px] top-[687.7px] w-[270px]"
            data-node-id="721:683"
          >
            <div
              className="absolute flex h-[1226.964px] items-center justify-center left-[-505.5px] top-[-466.5px] w-[1055.664px]"
              data-node-id="721:684"
            >
              <div className="flex-none rotate-30">
                <div className="h-[1069.5px] relative w-[601.5px]">
                  <img
                    alt={groomName}
                    className="absolute inset-0 max-w-none object-cover pointer-events-none size-full"
                    src="/templates/elegan_brown/groom-photo.png"
                  />
                </div>
              </div>
            </div>
          </div>
          <div
            className="-translate-x-1/2 absolute h-[340.385px] left-[calc(50%+9px)] top-[655.5px] w-[366px] pointer-events-none ebrown-wreath-float"
            data-node-id="721:685"
          >
            <img
              alt=""
              className="absolute left-0 max-w-none size-full top-0"
              src="/templates/elegan_brown/frame-wreath-2.png"
            />
          </div>

          {/* Groom Info (721:687) */}
          <div
            className="-translate-y-1/2 absolute flex flex-col h-[30.665px] justify-center left-[16.41%] right-[16.59%] text-[22.5px] text-[rgba(0,0,0,0.69)] text-center top-[calc(50%+392.91px)]"
            style={{ fontFamily: ELEGAN_BROWN_FONTS.alice }}
            data-node-id="721:688"
          >
            <p className="leading-[30px]">{groomName}</p>
          </div>
          <div
            className="-translate-y-1/2 absolute flex flex-col h-[114.995px] justify-center left-[4.62%] right-[4.58%] text-[16.5px] text-[rgba(0,0,0,0.69)] text-center top-[calc(50%+468.81px)]"
            style={{ fontFamily: ELEGAN_BROWN_FONTS.alice }}
            data-node-id="721:689"
          >
            <p className="leading-[22.5px] mb-0">Putra Pertama dari pasangan</p>
            <p className="leading-[22.5px] mb-0">Patrice Bouttier</p>
            <p className="leading-[22.5px] mb-0">&amp;</p>
            <p className="leading-[22.5px] mb-0">Siti Purwanti (Alm)</p>
            <p className="leading-[22.5px]">
              Br. Angseri, Desa Angseri, Kec. Baturiti, Kab. Tabanan
            </p>
          </div>

          {/* Bottom Left Corner Leaf (721:691) */}
          <div
            className="absolute aspect-[150/150] bottom-[-0.66px] flex items-center justify-center left-0 right-[444px] pointer-events-none"
            data-node-id="721:691"
          >
            <div className="-rotate-180 -scale-x-100 size-full ebrown-leaf-sway">
              <img
                alt=""
                className="absolute left-0 max-w-none size-full top-0"
                src="/templates/elegan_brown/daun-corner.png"
              />
            </div>
          </div>
        </div>

        {/* ===================================================================
            COUNTDOWN, WAKTU & TEMPAT, GALERI, BUKU TAMU, AMPLOP DIGITAL, FOOTER
        =================================================================== */}
        {/* White Background Rectangle (721:695) */}
        <div
          className="-translate-x-1/2 absolute bg-white h-[3810.07px] left-1/2 top-[3742.43px] w-[585px]"
          data-node-id="721:695"
        />

        {/* Menuju Hari Bahagia (721:696) */}
        <div
          className="-translate-y-1/2 absolute flex flex-col h-[57.339px] justify-center left-[45px] not-italic right-[43.14px] text-[#8c6f55] text-[36px] text-center top-[3870.85px]"
          style={{ fontFamily: ELEGAN_BROWN_FONTS.alexBrush }}
          data-node-id="721:696"
        >
          <p className="leading-[60px]">Menuju Hari Bahagia</p>
        </div>

        {/* 4 Countdown Boxes in Cormorant SC (721:697) */}
        <div
          className="absolute bg-[rgba(255,255,255,0.8)] border-3 border-[#aa8852] border-solid h-[78.84px] left-[40.5px] right-[428.73px] text-[#aa8852] text-center top-[3910.99px]"
          style={{ fontFamily: ELEGAN_BROWN_FONTS.cormorantSC }}
          data-node-id="721:698"
        >
          <div className="-translate-y-1/2 absolute flex flex-col h-[45px] justify-center inset-x-0 text-[45px] top-[24px]">
            <p className="leading-[45px]">{countdown.days}</p>
          </div>
          <div className="-translate-y-1/2 absolute flex flex-col h-[24px] justify-center inset-x-0 text-[24px] top-[54px]">
            <p className="leading-[24px]">Hari</p>
          </div>
        </div>

        <div
          className="absolute bg-[rgba(255,255,255,0.8)] border-3 border-[#aa8852] border-solid h-[78.84px] left-[166.8px] right-[302.43px] text-[#aa8852] text-center top-[3910.99px]"
          style={{ fontFamily: ELEGAN_BROWN_FONTS.cormorantSC }}
          data-node-id="721:706"
        >
          <div className="-translate-y-1/2 absolute flex flex-col h-[45px] justify-center inset-x-0 text-[45px] top-[22px]">
            <p className="leading-[45px]">{countdown.hours}</p>
          </div>
          <div className="-translate-y-1/2 absolute flex flex-col h-[24px] justify-center inset-x-0 text-[24px] top-[54px]">
            <p className="leading-[24px]">Jam</p>
          </div>
        </div>

        <div
          className="absolute bg-[rgba(255,255,255,0.8)] border-3 border-[#aa8852] border-solid h-[78.84px] left-[293.09px] right-[176.13px] text-[#aa8852] text-center top-[3910.99px]"
          style={{ fontFamily: ELEGAN_BROWN_FONTS.cormorantSC }}
          data-node-id="721:701"
        >
          <div className="-translate-y-1/2 absolute flex flex-col h-[45px] justify-center inset-x-0 text-[45px] top-[22px]">
            <p className="leading-[45px]">{countdown.minutes}</p>
          </div>
          <div className="-translate-y-1/2 absolute flex flex-col h-[24px] justify-center inset-x-0 text-[24px] top-[55px]">
            <p className="leading-[24px]">Menit</p>
          </div>
        </div>

        <div
          className="absolute bg-[rgba(255,255,255,0.8)] border-3 border-[#aa8852] border-solid h-[78.84px] left-[419.39px] right-[49.84px] text-[#aa8852] text-center top-[3910.99px]"
          style={{ fontFamily: ELEGAN_BROWN_FONTS.cormorantSC }}
          data-node-id="721:703"
        >
          <div className="-translate-y-1/2 absolute flex flex-col h-[45px] justify-center inset-x-0 text-[45px] top-[24px]">
            <p className="leading-[45px]">{countdown.seconds}</p>
          </div>
          <div className="-translate-y-1/2 absolute flex flex-col h-[24px] justify-center inset-x-0 text-[24px] top-[56px]">
            <p className="leading-[24px]">detik</p>
          </div>
        </div>

        {/* Leaf Watermark Background Vector (721:719) */}
        <div
          className="absolute right-[-180px] top-[3760px] w-[540px] h-[850px] opacity-80 pointer-events-none"
          data-node-id="721:719"
        >
          <img
            alt=""
            className="w-full h-full object-contain"
            src="/templates/elegan_brown/leaf-watermark.svg"
          />
        </div>

        {/* Waktu & Tempat Section (721:715) */}
        <div
          className="-translate-y-1/2 absolute flex flex-col h-[57.339px] justify-center left-[105px] not-italic right-[91.8px] text-[#8c6f55] text-[36px] text-center top-[calc(50%-225.04px)]"
          style={{ fontFamily: ELEGAN_BROWN_FONTS.alexBrush }}
          data-node-id="721:715"
        >
          <p className="leading-[60px]">Waktu &amp; Tempat</p>
        </div>

        {/* Divider Ornament (721:716) */}
        <div
          className="-translate-y-1/2 absolute aspect-[300/19] left-[208.31px] right-[210.41px] top-[calc(50%-191.23px)]"
          data-node-id="721:716"
        >
          <img
            alt=""
            className="absolute left-0 max-w-none size-full top-0"
            src="/templates/elegan_brown/divider-ornament.png"
          />
        </div>

        {/* KAMIS (721:717) */}
        <div
          className="-translate-y-1/2 absolute flex flex-col h-[43.004px] justify-center left-[222.62px] not-italic right-[221.9px] text-[36px] text-[rgba(0,0,0,0.69)] text-center top-[calc(50%-149.06px)]"
          style={{ fontFamily: ELEGAN_BROWN_FONTS.alice }}
          data-node-id="721:717"
        >
          <p className="leading-[45px]">KAMIS</p>
        </div>

        {/* 29 Oktober 2026 (721:710) */}
        <div
          className="-translate-y-1/2 absolute flex flex-col h-[27.236px] justify-center left-[140px] not-italic right-[140px] text-[24px] text-[rgba(0,0,0,0.69)] text-center top-[calc(50%-91.01px)]"
          style={{ fontFamily: ELEGAN_BROWN_FONTS.alice }}
          data-node-id="721:710"
        >
          <p className="leading-[24px]">{weddingDate}</p>
        </div>

        <div
          className="-translate-y-1/2 absolute border-black border-solid border-t-[1.5px] h-[1.434px] left-[233.14px] right-[231.57px] top-[calc(50%-52.3px)]"
          data-node-id="721:711"
        />

        {/* 11:00 Wita s/d Selesai (721:712) */}
        <div
          className="-translate-y-1/2 absolute flex flex-col h-[27.236px] justify-center left-[150px] not-italic right-[150px] text-[24px] text-[rgba(0,0,0,0.69)] text-center top-[calc(50%-9.3px)]"
          style={{ fontFamily: ELEGAN_BROWN_FONTS.alice }}
          data-node-id="721:712"
        >
          <p className="leading-[24px]">11:00 Wita s/d Selesai</p>
        </div>

        <div
          className="-translate-y-1/2 absolute border-black border-solid border-t-[1.5px] h-[1.434px] left-[233.14px] right-[231.57px] top-[calc(50%+29.41px)]"
          data-node-id="721:713"
        />

        {/* Bertempat di (721:714) */}
        <div
          className="-translate-y-1/2 absolute flex flex-col h-[27.236px] justify-center left-[200px] not-italic right-[200px] text-[24px] text-[rgba(0,0,0,0.69)] text-center top-[calc(50%+66.68px)]"
          style={{ fontFamily: ELEGAN_BROWN_FONTS.alice }}
          data-node-id="721:714"
        >
          <p className="leading-[24px]">Bertempat di</p>
        </div>

        {/* Venue Address (721:718) */}
        <div
          className="-translate-y-1/2 absolute flex flex-col h-[24.369px] justify-center left-[20px] not-italic right-[20px] text-[24px] text-[rgba(0,0,0,0.69)] text-center top-[calc(50%+108.24px)]"
          style={{ fontFamily: ELEGAN_BROWN_FONTS.alice }}
          data-node-id="721:718"
        >
          <p className="leading-[25.5px]">{venue}</p>
        </div>

        {/* Button Map Lokasi Acara in Roboto (721:755) */}
        <button
          type="button"
          onClick={handleOpenMaps}
          className="-translate-y-1/2 absolute bg-[#624830] hover:bg-[#513b27] active:scale-[0.98] transition-all cursor-pointer h-[61.5px] left-[183px] right-[153px] rounded-[4.5px] top-[calc(50%+259.5px)] flex items-center justify-center gap-3 text-white px-4"
          data-node-id="721:755"
        >
          <svg
            className="w-5 h-5 fill-current shrink-0"
            viewBox="0 0 384 512"
          >
            <path d="M172.268 501.67C26.97 291.031 0 269.413 0 192 0 85.961 85.961 0 192 0s192 85.961 192 192c0 77.413-26.97 99.031-172.268 309.67-9.535 13.774-29.93 13.773-39.464 0zM192 272c44.183 0 80-35.817 80-80s-35.817-80-80-80-80 35.817-80 80 35.817 80 80 80z" />
          </svg>
          <span
            className="font-medium text-[22.5px] leading-[22.5px] whitespace-nowrap"
            style={{ fontFamily: ELEGAN_BROWN_FONTS.roboto }}
            data-node-id="721:759"
          >
            Map Lokasi Acara
          </span>
        </button>

        {/* Floral Divider Wide (721:760) */}
        <div
          className="-translate-x-1/2 absolute h-[75px] left-[calc(50%+0.75px)] top-[4797px] w-[576.977px] pointer-events-none"
          data-node-id="721:760"
        >
          <img
            alt=""
            className="absolute inset-0 max-w-none object-bottom pointer-events-none size-full"
            src="/templates/elegan_brown/floral-divider-wide.png"
          />
        </div>

        {/* ===================================================================
            GALERI SECTION (y: 4911..6669)
        =================================================================== */}
        <div
          className="absolute flex flex-col inset-[4911px_99.43px_3808.5px_129px] justify-center not-italic text-[#8c6f55] text-[36px] text-center"
          style={{ fontFamily: ELEGAN_BROWN_FONTS.alexBrush }}
          data-node-id="721:745"
        >
          <p className="leading-[60px]">Galeri</p>
        </div>
        <div
          className="-translate-y-1/2 absolute aspect-[171/10.8] left-[222px] right-[192px] top-[calc(50%+574.65px)]"
          data-node-id="721:744"
        >
          <img
            alt=""
            className="absolute left-0 max-w-none size-full top-0"
            src="/templates/elegan_brown/divider-ornament.png"
          />
        </div>

        {/* Gallery Row 1 (721:749 & 721:750) */}
        <div
          onClick={() => setLightboxImage("/templates/elegan_brown/gallery-1.png")}
          className="absolute h-[403.5px] left-[27px] top-[5010px] w-[264.266px] overflow-hidden cursor-pointer group"
          data-node-id="721:749"
        >
          <img
            alt="Galeri 1"
            className="absolute h-[116.38%] left-0 max-w-none top-[-16.37%] w-full object-cover group-hover:scale-105 transition-transform duration-300"
            src="/templates/elegan_brown/gallery-1.png"
          />
        </div>
        <div
          onClick={() => setLightboxImage("/templates/elegan_brown/gallery-1.png")}
          className="absolute h-[403.5px] left-[307.5px] top-[5010px] w-[264.266px] overflow-hidden cursor-pointer group"
          data-node-id="721:750"
        >
          <img
            alt="Galeri 2"
            className="absolute h-[116.38%] left-0 max-w-none top-[-16.37%] w-full object-cover group-hover:scale-105 transition-transform duration-300"
            src="/templates/elegan_brown/gallery-1.png"
          />
        </div>

        {/* Gallery Row 2 (721:751 & 721:752) */}
        <div
          onClick={() => setLightboxImage("/templates/elegan_brown/gallery-2.png")}
          className="absolute h-[418.5px] left-[28.5px] top-[5421px] w-[264px] overflow-hidden cursor-pointer group"
          data-node-id="721:751"
        >
          <img
            alt="Galeri 3"
            className="absolute h-[107.89%] left-[-20.47%] max-w-none top-[-7.89%] w-[128.45%] object-cover group-hover:scale-105 transition-transform duration-300"
            src="/templates/elegan_brown/gallery-2.png"
          />
        </div>
        <div
          onClick={() => setLightboxImage("/templates/elegan_brown/gallery-2.png")}
          className="absolute h-[418.5px] left-[307.5px] top-[5421px] w-[264px] overflow-hidden cursor-pointer group"
          data-node-id="721:752"
        >
          <img
            alt="Galeri 4"
            className="absolute h-[107.89%] left-[-20.47%] max-w-none top-[-7.89%] w-[128.45%] object-cover group-hover:scale-105 transition-transform duration-300"
            src="/templates/elegan_brown/gallery-2.png"
          />
        </div>

        {/* Gallery Wide Center (721:761) */}
        <div
          onClick={() => setLightboxImage("/templates/elegan_brown/gallery-wide.png")}
          className="absolute h-[363px] left-[28.5px] top-[5847px] w-[545.068px] overflow-hidden cursor-pointer group"
          data-node-id="721:761"
        >
          <img
            alt="Galeri 5"
            className="absolute inset-0 max-w-none object-cover size-full group-hover:scale-105 transition-transform duration-300"
            src="/templates/elegan_brown/gallery-wide.png"
          />
        </div>

        {/* Gallery Row 4 (721:753 & 721:754) */}
        <div
          onClick={() => setLightboxImage("/templates/elegan_brown/gallery-3.png")}
          className="absolute h-[451.5px] left-[28.5px] top-[6217.5px] w-[264px] overflow-hidden cursor-pointer group"
          data-node-id="721:753"
        >
          <img
            alt="Galeri 6"
            className="absolute h-[106.06%] left-[-10.04%] max-w-none top-[-6.02%] w-[135.91%] object-cover group-hover:scale-105 transition-transform duration-300"
            src="/templates/elegan_brown/gallery-3.png"
          />
        </div>
        <div
          onClick={() => setLightboxImage("/templates/elegan_brown/gallery-3.png")}
          className="absolute h-[451.5px] left-[306px] top-[6217.5px] w-[264px] overflow-hidden cursor-pointer group"
          data-node-id="721:754"
        >
          <img
            alt="Galeri 7"
            className="absolute h-[106.06%] left-[-10.04%] max-w-none top-[-6.02%] w-[135.91%] object-cover group-hover:scale-105 transition-transform duration-300"
            src="/templates/elegan_brown/gallery-3.png"
          />
        </div>

        {/* ===================================================================
            BUKU TAMU / UCAPAN & DOA SECTION (y: 6706..7280.5)
        =================================================================== */}
        <div
          className="absolute flex flex-col inset-[6706px_100.43px_2013.5px_128px] justify-center not-italic text-[#8c6f55] text-[36px] text-center"
          style={{ fontFamily: ELEGAN_BROWN_FONTS.alexBrush }}
          data-node-id="721:748"
        >
          <p className="leading-[60px]">Buku Tamu</p>
        </div>
        <div
          className="-translate-y-1/2 absolute aspect-[171/10.8] left-[221px] right-[193px] top-[calc(50%+2369.65px)]"
          data-node-id="721:747"
        >
          <img
            alt=""
            className="absolute left-0 max-w-none size-full top-0"
            src="/templates/elegan_brown/divider-ornament.png"
          />
        </div>

        {/* Form Box (721:720) */}
        <div
          className="absolute bg-[#f5f3ee] border-[#e0dcd1] border-[1.5px] border-solid inset-[6790px_16px_1499px_29px] overflow-clip rounded-[15px]"
          data-node-id="721:720"
        >
          <div className="flex items-center gap-2 px-3 pt-3">
            <span className="text-[#624830] text-[18px]">🕊️</span>
            <p
              className="font-bold text-[#624830] text-[21px] leading-[31.5px]"
              style={{ fontFamily: ELEGAN_BROWN_FONTS.poppins }}
              data-node-id="721:732"
            >
              Ucapan &amp; Doa
            </p>
          </div>

          <div
            className="absolute border-[#e0dcd1] border-solid border-t-[1.5px] h-[429px] left-0 right-0 top-[49.5px]"
            data-node-id="721:721"
          >
            <form
              onSubmit={handleWishSubmit}
              className="absolute h-[363px] left-[22.5px] right-[22.5px] top-[27px]"
              data-node-id="721:722"
            >
              {/* Input Nama */}
              <div
                className="absolute bg-white border-[#e0dcd1] border-[1.5px] border-solid h-[42px] left-0 right-0 top-0 flex items-center px-[18px]"
                data-node-id="721:723"
              >
                <input
                  type="text"
                  value={wishName}
                  onChange={(e) => setWishName(e.target.value)}
                  placeholder="Nama"
                  className="w-full bg-transparent outline-none text-[#624830] placeholder:text-[#bbb] text-[21px]"
                  style={{ fontFamily: ELEGAN_BROWN_FONTS.poppins }}
                />
              </div>

              {/* Textarea Ucapan & Doa */}
              <div
                className="absolute bg-white border-[#e0dcd1] border-[1.5px] border-solid h-[105px] left-0 right-0 top-[79.5px] p-[9px]"
                data-node-id="721:726"
              >
                <textarea
                  rows={3}
                  value={wishText}
                  onChange={(e) => setWishText(e.target.value)}
                  placeholder="Tulis Ucapan & Doa"
                  className="w-full h-full bg-transparent outline-none resize-none text-[#624830] placeholder:text-[#bbb] text-[21px] leading-[28.5px]"
                  style={{ fontFamily: ELEGAN_BROWN_FONTS.poppins }}
                />
              </div>

              {/* Select Konfirmasi Kehadiran */}
              <div
                className="absolute bg-white border-[#e0dcd1] border-[1.5px] border-solid h-[42px] left-0 right-0 top-[229.5px] flex items-center px-[7.5px]"
                data-node-id="721:728"
              >
                <select
                  value={wishStatus}
                  onChange={(e) => setWishStatus(e.target.value)}
                  className="w-full bg-transparent outline-none text-[#625b4f] text-[21px] cursor-pointer"
                  style={{ fontFamily: ELEGAN_BROWN_FONTS.poppins }}
                >
                  <option value="Konfirmasi Kehadiran">
                    Konfirmasi Kehadiran
                  </option>
                  <option value="Hadir">Hadir</option>
                  <option value="Tidak Hadir">Tidak Hadir</option>
                </select>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                className="absolute bg-[#624830] hover:bg-[#513b27] transition-colors cursor-pointer h-[46.5px] left-0 rounded-[4.5px] top-[291px] px-6 flex items-center justify-center"
                data-node-id="721:730"
              >
                <span
                  className="font-bold text-[21px] text-white leading-[31.5px]"
                  style={{ fontFamily: ELEGAN_BROWN_FONTS.poppins }}
                  data-node-id="721:731"
                >
                  {wishSubmitted ? "Terkirim ✓" : "Kirim"}
                </span>
              </button>
            </form>
          </div>
        </div>

        {/* ===================================================================
            AMPLOP DIGITAL SECTION (y: 7319, h: 650)
            Node ID: 721:771
        =================================================================== */}
        <div
          className="absolute h-[650px] left-[-3px] top-[7319px] w-[585px]"
          data-node-id="721:771"
          data-name="Amplop Digital"
        >
          <p
            className="-translate-x-1/2 absolute leading-[normal] left-[292.5px] not-italic text-[#8c6f55] text-[54px] text-center top-0 w-[585px]"
            style={{ fontFamily: ELEGAN_BROWN_FONTS.alexBrush }}
            data-node-id="721:772"
          >
            Amplop Digital
          </p>
          <div
            className="absolute bg-[rgba(98,72,48,0.6)] h-[1.5px] left-[247.5px] top-[74px] w-[90px]"
            data-node-id="721:773"
          />
          <p
            className="-translate-x-1/2 absolute leading-[1.5] left-[292.5px] not-italic text-[21px] text-black text-center top-[96px] w-[450px]"
            style={{ fontFamily: ELEGAN_BROWN_FONTS.alice }}
            data-node-id="721:774"
          >
            Doa restu Bapak/Ibu/Saudara/i adalah hadiah terindah bagi kami. Bila
            ingin memberikan tanda kasih, dapat melalui rekening berikut:
          </p>

          {/* Kartu Rekening BANK BCA (721:775) */}
          <div
            className="absolute border-[#624830] border-[1.5px] border-solid h-[200px] left-[37.5px] overflow-clip rounded-[22px] top-[215px] w-[510px]"
            data-node-id="721:775"
          >
            <div
              className="absolute border border-[rgba(98,72,48,0.35)] border-solid h-[180px] left-[8.5px] rounded-[16px] top-[8.5px] w-[490px] pointer-events-none"
              data-node-id="721:776"
            />
            <p
              className="absolute font-bold leading-[normal] left-[32.5px] text-[#624830] text-[32px] top-[28.5px] tracking-[2.56px] whitespace-nowrap"
              style={{ fontFamily: ELEGAN_BROWN_FONTS.cormorant }}
              data-node-id="721:777"
            >
              BANK BCA
            </p>
            <p
              className="absolute leading-[normal] left-[32.5px] not-italic text-[#624830] text-[36px] top-[82.5px] tracking-[2.16px] whitespace-nowrap"
              style={{ fontFamily: ELEGAN_BROWN_FONTS.alice }}
              data-node-id="721:778"
            >
              1234 5678 90
            </p>
            <p
              className="absolute leading-[normal] left-[32.5px] not-italic text-[21px] text-[rgba(98,72,48,0.9)] top-[140.5px] whitespace-nowrap"
              style={{ fontFamily: ELEGAN_BROWN_FONTS.alice }}
              data-node-id="721:779"
            >
              a.n. Luna Maya Sugeng
            </p>
            <button
              type="button"
              onClick={() => handleCopy("1234 5678 90", "bca")}
              className="absolute border border-[rgba(98,72,48,0.8)] border-solid hover:bg-[#624830]/10 transition-colors cursor-pointer h-[42px] left-[324.5px] overflow-clip rounded-[21px] top-[132.5px] w-[150px]"
              data-node-id="721:780"
            >
              <span
                className="-translate-x-1/2 absolute leading-[normal] left-[74px] not-italic text-[#624830] text-[16px] text-center top-[8px] w-[150px]"
                style={{ fontFamily: ELEGAN_BROWN_FONTS.poppins }}
                data-node-id="721:781"
              >
                {copiedBca ? "Tersalin ✓" : "Salin Nomor"}
              </span>
            </button>
          </div>

          {/* Kartu Rekening BANK MANDIRI (721:782) */}
          <div
            className="absolute border-[#624830] border-[1.5px] border-solid h-[200px] left-[37.5px] overflow-clip rounded-[22px] top-[439px] w-[510px]"
            data-node-id="721:782"
          >
            <div
              className="absolute border border-[rgba(98,72,48,0.35)] border-solid h-[180px] left-[8.5px] rounded-[16px] top-[8.5px] w-[490px] pointer-events-none"
              data-node-id="721:783"
            />
            <p
              className="absolute font-bold leading-[normal] left-[32.5px] text-[#624830] text-[32px] top-[28.5px] tracking-[2.56px] whitespace-nowrap"
              style={{ fontFamily: ELEGAN_BROWN_FONTS.cormorant }}
              data-node-id="721:784"
            >
              BANK MANDIRI
            </p>
            <p
              className="absolute leading-[normal] left-[32.5px] not-italic text-[#624830] text-[36px] top-[82.5px] tracking-[2.16px] whitespace-nowrap"
              style={{ fontFamily: ELEGAN_BROWN_FONTS.alice }}
              data-node-id="721:785"
            >
              1380 0012 3456 7
            </p>
            <p
              className="absolute leading-[normal] left-[32.5px] not-italic text-[21px] text-[rgba(98,72,48,0.9)] top-[140.5px] whitespace-nowrap"
              style={{ fontFamily: ELEGAN_BROWN_FONTS.alice }}
              data-node-id="721:786"
            >
              a.n. Maxime Bouttier
            </p>
            <button
              type="button"
              onClick={() => handleCopy("1380 0012 3456 7", "mandiri")}
              className="absolute border border-[rgba(98,72,48,0.8)] border-solid hover:bg-[#624830]/10 transition-colors cursor-pointer h-[42px] left-[324.5px] overflow-clip rounded-[21px] top-[132.5px] w-[150px]"
              data-node-id="721:787"
            >
              <span
                className="-translate-x-1/2 absolute leading-[normal] left-[74px] not-italic text-[#624830] text-[16px] text-center top-[8px] w-[150px]"
                style={{ fontFamily: ELEGAN_BROWN_FONTS.poppins }}
                data-node-id="721:788"
              >
                {copiedMandiri ? "Tersalin ✓" : "Salin Nomor"}
              </span>
            </button>
          </div>
        </div>

        {/* Pre-Footer Banner Photo (721:762) */}
        <div
          className="absolute h-[249px] left-[12px] top-[8006.5px] w-[556.77px] overflow-hidden"
          data-node-id="721:762"
        >
          <img
            alt=""
            className="absolute h-[397.52%] left-0 max-w-none top-[-156.52%] w-full object-cover"
            src="/templates/elegan_brown/closing-banner.png"
          />
        </div>

        {/* ===================================================================
            FOOTER / PENUTUP SECTION (y: 8279.5, h: 500)
            Node ID: 721:763
        =================================================================== */}
        <div
          className="absolute h-[500px] left-0 overflow-clip top-[8279.5px] w-[585px]"
          data-node-id="721:763"
          data-name="Footer"
        >
          <div
            className="absolute border-[1.5px] border-[rgba(98,72,48,0.6)] border-solid h-[460px] left-[20px] top-[20px] w-[545px]"
            data-node-id="721:764"
          />
          <p
            className="-translate-x-1/2 absolute leading-[normal] left-[292.5px] not-italic text-[#624830] text-[68px] text-center top-[60px] w-[585px]"
            style={{ fontFamily: ELEGAN_BROWN_FONTS.alexBrush }}
            data-node-id="721:765"
          >
            Terima Kasih
          </p>
          <p
            className="-translate-x-1/2 absolute leading-[1.5] left-[292.5px] not-italic text-[21px] text-[rgba(98,72,48,0.92)] text-center top-[160px] w-[450px]"
            style={{ fontFamily: ELEGAN_BROWN_FONTS.alice }}
            data-node-id="721:766"
          >
            Merupakan kebahagiaan dan kehormatan bagi kami apabila
            Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu.
          </p>
          <p
            className="-translate-x-1/2 absolute leading-[normal] left-[292.5px] not-italic text-[#624830] text-[40px] text-center top-[290px] w-[585px]"
            style={{ fontFamily: ELEGAN_BROWN_FONTS.alexBrush }}
            data-node-id="721:767"
          >
            Kami yang berbahagia,
          </p>
          <p
            className="-translate-x-1/2 absolute font-medium leading-[normal] left-[292.5px] text-[#624830] text-[56px] text-center top-[340px] tracking-[2.24px] w-[585px]"
            style={{ fontFamily: ELEGAN_BROWN_FONTS.cormorant }}
            data-node-id="721:768"
          >
            {coupleNames}
          </p>
          <div
            className="absolute bg-[rgba(98,72,48,0.5)] h-px left-[247.5px] top-[432px] w-[90px]"
            data-node-id="721:769"
          />
          <p
            className="-translate-x-1/2 absolute leading-[normal] left-[292.5px] not-italic text-[16px] text-[rgba(98,72,48,0.7)] text-center top-[446px] tracking-[0.96px] w-[585px]"
            style={{ fontFamily: ELEGAN_BROWN_FONTS.alice }}
            data-node-id="721:770"
          >
            {`Undangan Digital · ${coupleNames} · 2026`}
          </p>
        </div>

        {/* Lightbox Modal */}
        {lightboxImage && (
          <div
            onClick={() => setLightboxImage(null)}
            className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-6"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-[460px] w-full bg-white border border-[#aa8852] rounded-[16px] p-4 flex flex-col items-center gap-4 shadow-2xl"
            >
              <img
                src={lightboxImage}
                alt="Galeri Elegan Brown"
                className="w-full max-h-[70vh] object-contain rounded-[10px]"
              />
              <button
                type="button"
                onClick={() => setLightboxImage(null)}
                className="bg-[#624830] text-white px-8 py-2 rounded-full text-sm font-semibold cursor-pointer"
                style={{ fontFamily: ELEGAN_BROWN_FONTS.poppins }}
              >
                Tutup
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default EleganBrownInvitation;
