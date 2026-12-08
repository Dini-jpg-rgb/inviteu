"use client";

import React, { useEffect, useState } from "react";

export interface SoftMocaInvitationProps {
  coupleNames?: string;
  brideName?: string;
  groomName?: string;
  weddingDate?: string;
  guestName?: string;
  venue?: string;
}

export const SOFT_MOCA_FONTS = {
  cinzel: "'Cinzel', serif",
  cormorant: "'Cormorant Garamond', Georgia, serif",
};

export function SoftMocaMotionStyles() {
  return (
    <style>{`
      @keyframes softMocaSplashGlow {
        0%, 100% { opacity: 0.78; transform: scale(1); }
        50% { opacity: 1; transform: scale(1.03); }
      }
      @keyframes softMocaChevronBounce {
        0%, 100% { transform: translateY(0px); opacity: 0.72; }
        50% { transform: translateY(6px); opacity: 1; }
      }
      .soft-moca-splash-left {
        animation: softMocaSplashGlow 4.5s ease-in-out infinite;
      }
      .soft-moca-splash-right {
        animation: softMocaSplashGlow 4.5s ease-in-out infinite 1.2s;
      }
      .soft-moca-chevron-bounce {
        animation: softMocaChevronBounce 2.2s ease-in-out infinite;
      }
    `}</style>
  );
}

export function SoftMocaInvitation({
  coupleNames = "Stephanie & Kevin",
  brideName = "STEPHANIE",
  groomName = "KEVIN",
  weddingDate = "Sabtu, 20 Maret 2027",
  guestName = "Nama Tamu",
  venue = "Nama Tempat\nJl. Alamat Lengkap, Kota",
}: SoftMocaInvitationProps) {
  const [countdown, setCountdown] = useState({
    days: "145",
    hours: "08",
    minutes: "32",
    seconds: "15",
  });

  const [copiedAccount, setCopiedAccount] = useState(false);
  const [rsvpMessage, setRsvpMessage] = useState("");
  const [rsvpStatus, setRsvpStatus] = useState<"Hadir" | "Tidak Hadir">("Hadir");
  const [rsvpSubmitted, setRsvpSubmitted] = useState(false);
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);

  useEffect(() => {
    const target = new Date("2027-03-20T18:00:00+07:00").getTime();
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

  const handleOpenInvitation = () => {
    const el = document.getElementById("soft-moca-salam");
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  const handleOpenMaps = () => {
    window.open(
      `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
        venue.replace(/\n/g, ", ")
      )}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  const handleCopyAccount = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText("0000 0000 0000").catch(() => {});
    }
    setCopiedAccount(true);
    setTimeout(() => setCopiedAccount(false), 2500);
  };

  const handleSubmitRsvp = (e: React.FormEvent) => {
    e.preventDefault();
    setRsvpSubmitted(true);
    setTimeout(() => setRsvpSubmitted(false), 3500);
  };

  const venueLines = venue.split("\n");
  const monogramLeft = (brideName.trim()[0] || "S").toUpperCase();
  const monogramRight = (groomName.trim()[0] || "K").toUpperCase();

  return (
    <div
      className="bg-[#f6f3f0] flex flex-col items-start relative w-[585px] mx-auto overflow-hidden select-none"
      data-node-id="767:3"
      data-name="Desain D · Mocha Lembut"
    >
      <SoftMocaMotionStyles />

      {/* ================================================================== */}
      {/* 1. HERO / COVER (767:4 - 585 x 1266)                               */}
      {/* ================================================================== */}
      <section
        className="bg-[#f6f3f0] h-[1266px] overflow-clip relative shrink-0 w-full"
        data-node-id="767:4"
        data-name="Hero"
      >
        {/* Arch-bottom Hero Photo */}
        <div
          className="absolute bg-gradient-to-b from-[#ece6dd] h-[810px] left-0 overflow-clip rounded-bl-[292.5px] rounded-br-[292.5px] to-[#d6ccbf] top-0 w-[585px]"
          data-node-id="767:5"
        >
          <div className="absolute h-[894px] left-[-86px] top-[-14px] w-[671px]">
            <img
              alt={coupleNames}
              className="absolute inset-0 max-w-none object-cover pointer-events-none size-full"
              src="/templates/soft_moca/hero-photo.png"
            />
          </div>
        </div>

        {/* Left Gold Splash Ornament */}
        <div
          className="absolute h-[160px] left-[-16px] top-[738px] w-[200px] pointer-events-none soft-moca-splash-left"
          data-node-id="767:11"
        >
          <img
            alt=""
            className="absolute block inset-0 max-w-none size-full"
            src="/templates/soft_moca/ornamen-percikan-emas.svg"
          />
        </div>

        {/* Right Gold Splash Ornament (Mirrored) */}
        <div
          className="absolute flex h-[160px] items-center justify-center left-[412px] top-[738px] w-[200px] pointer-events-none soft-moca-splash-right"
          data-node-id="767:21"
        >
          <div className="-scale-y-100 flex-none rotate-180">
            <div className="h-[160px] relative w-[200px]">
              <img
                alt=""
                className="absolute block inset-0 max-w-none size-full"
                src="/templates/soft_moca/ornamen-percikan-emas-right.svg"
              />
            </div>
          </div>
        </div>

        {/* THE WEDDING OF */}
        <p
          className="-translate-x-1/2 absolute font-normal leading-normal left-[292.5px] text-[#8d7666] text-[16.5px] text-center top-[864px] tracking-[4.95px] w-[585px]"
          style={{ fontFamily: SOFT_MOCA_FONTS.cinzel }}
        >
          THE WEDDING OF
        </p>

        {/* Couple Name */}
        <h1
          className="-translate-x-1/2 absolute font-medium leading-normal left-[292.5px] text-[#5c4e41] text-[57px] text-center top-[898px] tracking-[0.57px] w-[585px]"
          style={{ fontFamily: SOFT_MOCA_FONTS.cormorant }}
        >
          {coupleNames}
        </h1>

        {/* Button Buka Undangan */}
        <button
          type="button"
          onClick={handleOpenInvitation}
          className="absolute bg-[#5c4e41] hover:bg-[#4a3e33] active:scale-[0.98] transition-all drop-shadow-[0px_8px_9px_rgba(92,77,64,0.3)] h-[60px] left-[157.5px] rounded-[30px] top-[990px] w-[270px] flex items-center justify-center cursor-pointer"
          data-node-id="767:32"
        >
          <span
            className="font-bold leading-normal text-[#f6f3f0] text-[16px] text-center tracking-[2.56px]"
            style={{ fontFamily: SOFT_MOCA_FONTS.cinzel }}
          >
            BUKA UNDANGAN
          </span>
        </button>

        {/* Guest Greeting */}
        <p
          className="-translate-x-1/2 absolute font-normal italic leading-normal left-[292.5px] text-[22.5px] text-[rgba(92,78,65,0.85)] text-center top-[1100px] w-[585px]"
          style={{ fontFamily: SOFT_MOCA_FONTS.cormorant }}
        >
          Kepada Yth. Bapak/Ibu/Saudara/i
        </p>
        <p
          className="-translate-x-1/2 absolute font-semibold leading-normal left-[292.5px] text-[#5c4e41] text-[33px] text-center top-[1132px] w-[585px]"
          style={{ fontFamily: SOFT_MOCA_FONTS.cormorant }}
        >
          {guestName}
        </p>

        {/* Chevron Down */}
        <button
          type="button"
          onClick={handleOpenInvitation}
          aria-label="Scroll ke bawah"
          className="absolute h-[10.5px] left-[280.5px] top-[1223px] w-[24px] cursor-pointer soft-moca-chevron-bounce"
        >
          <img
            alt=""
            className="block max-w-none size-full"
            src="/templates/soft_moca/chevron-down.svg"
          />
        </button>
      </section>

      {/* ================================================================== */}
      {/* 2. SALAM SEJAHTERA & QUOTE (767:35 - 585 x 846)                    */}
      {/* ================================================================== */}
      <section
        id="soft-moca-salam"
        className="bg-gradient-to-b from-[#8d7666] h-[846px] overflow-clip relative shrink-0 to-[#5c4e41] w-full"
        data-node-id="767:35"
        data-name="Salam"
      >
        {/* Monogram Circle */}
        <div className="absolute border-[1.5px] border-[rgba(236,230,221,0.9)] border-solid flex items-center justify-center left-[223.5px] overflow-clip rounded-[69px] size-[138px] top-[108px]">
          <p
            className="font-medium leading-none text-[#f6f3f0] text-[39px] text-center tracking-[2.34px] whitespace-nowrap"
            style={{ fontFamily: SOFT_MOCA_FONTS.cormorant }}
          >
            <span>{`${monogramLeft} `}</span>
            <span className="italic">&amp;</span>
            <span>{` ${monogramRight}`}</span>
          </p>
        </div>

        {/* Heading */}
        <p
          className="-translate-x-1/2 absolute font-normal leading-normal left-[292.5px] text-[#ece6dd] text-[16.5px] text-center top-[279px] tracking-[5.28px] whitespace-nowrap"
          style={{ fontFamily: SOFT_MOCA_FONTS.cinzel }}
        >
          SALAM SEJAHTERA
        </p>

        {/* Greeting Body */}
        <p
          className="-translate-x-1/2 absolute font-medium leading-[1.5] left-[292.5px] text-[28.5px] text-[rgba(246,243,240,0.95)] text-center top-[334px] w-[465px]"
          style={{ fontFamily: SOFT_MOCA_FONTS.cormorant }}
        >
          Dengan memohon rahmat dan restu Tuhan Yang Maha Esa, kami mengundang
          Bapak/Ibu/Saudara/i untuk berbagi sukacita di hari istimewa kami.
        </p>

        {/* Divider */}
        <div className="absolute h-[9px] left-[201px] top-[539px] w-[183px]">
          <img
            alt=""
            className="absolute block inset-0 max-w-none size-full"
            src="/templates/soft_moca/pembatas-salam.svg"
          />
        </div>

        {/* Quote */}
        <div
          className="-translate-x-1/2 absolute font-normal italic leading-[1.45] left-[292.5px] text-[#f6f3f0] text-[34.5px] text-center top-[581px] w-[465px]"
          style={{ fontFamily: SOFT_MOCA_FONTS.cormorant }}
        >
          <p className="mb-0">“Apa yang telah dipersatukan Allah,</p>
          <p>janganlah diceraikan manusia.”</p>
        </div>

        {/* Verse */}
        <p
          className="-translate-x-1/2 absolute font-normal leading-normal left-[292.5px] text-[18px] text-[rgba(246,243,240,0.8)] text-center top-[714px] tracking-[4.32px] whitespace-nowrap"
          style={{ fontFamily: SOFT_MOCA_FONTS.cinzel }}
        >
          Markus 10:9
        </p>
      </section>

      {/* ================================================================== */}
      {/* 3. MEMPELAI (767:48 - 585 x 1812)                                  */}
      {/* ================================================================== */}
      <section
        className="bg-[#f6f3f0] flex flex-col gap-[39px] items-center overflow-clip pb-[114px] pt-[108px] px-[48px] relative shrink-0 w-full"
        data-node-id="767:48"
        data-name="Mempelai"
      >
        <p
          className="font-normal leading-normal text-[#8d7666] text-[16.5px] text-center tracking-[5.28px] whitespace-nowrap"
          style={{ fontFamily: SOFT_MOCA_FONTS.cinzel }}
        >
          MEMPELAI
        </p>

        {/* Bride Card */}
        <div className="bg-white flex flex-col gap-[18px] items-center overflow-clip pb-[39px] pt-[21px] px-[21px] relative rounded-[9px] shadow-[0px_15px_39px_0px_rgba(92,77,64,0.16)] shrink-0">
          <div className="bg-gradient-to-b from-[#ece6dd] h-[450px] overflow-clip relative rounded-[6px] shrink-0 to-[#d6ccbf] w-[378px]">
            <div className="absolute h-[466px] left-[0.5px] top-0 w-[378px]">
              <img
                alt={brideName}
                className="absolute inset-0 max-w-none object-cover pointer-events-none size-full"
                src="/templates/soft_moca/bride-photo.png"
              />
            </div>
          </div>
          <p
            className="font-normal leading-normal text-[#5c4e41] text-[27px] text-center tracking-[2.7px] whitespace-nowrap"
            style={{ fontFamily: SOFT_MOCA_FONTS.cinzel }}
          >
            {brideName}
          </p>
          <p
            className="font-normal italic leading-normal text-[#8d7666] text-[22.5px] text-center whitespace-nowrap"
            style={{ fontFamily: SOFT_MOCA_FONTS.cormorant }}
          >
            Putri dari
          </p>
          <div
            className="font-semibold leading-[1.4] text-[#5c4e41] text-[22.5px] text-center w-[345px]"
            style={{ fontFamily: SOFT_MOCA_FONTS.cormorant }}
          >
            <p className="mb-0">Bapak Nama Ayah</p>
            <p>&amp; Ibu Nama Ibu</p>
          </div>
        </div>

        {/* Ampersand */}
        <p
          className="font-normal italic leading-normal text-[#9d8b7d] text-[60px] text-center whitespace-nowrap"
          style={{ fontFamily: SOFT_MOCA_FONTS.cormorant }}
        >
          &amp;
        </p>

        {/* Groom Card */}
        <div className="bg-white flex flex-col gap-[18px] items-center overflow-clip pb-[39px] pt-[21px] px-[21px] relative rounded-[9px] shadow-[0px_15px_39px_0px_rgba(92,77,64,0.16)] shrink-0">
          <div className="bg-gradient-to-b from-[#ece6dd] h-[450px] overflow-clip relative rounded-[6px] shrink-0 to-[#d6ccbf] w-[378px]">
            <div className="absolute h-[479px] left-[-5.5px] top-0 w-[384px]">
              <img
                alt={groomName}
                className="absolute inset-0 max-w-none object-cover pointer-events-none size-full"
                src="/templates/soft_moca/groom-photo.png"
              />
            </div>
          </div>
          <p
            className="font-normal leading-normal text-[#5c4e41] text-[27px] text-center tracking-[2.7px] whitespace-nowrap"
            style={{ fontFamily: SOFT_MOCA_FONTS.cinzel }}
          >
            {groomName}
          </p>
          <p
            className="font-normal italic leading-normal text-[#8d7666] text-[22.5px] text-center whitespace-nowrap"
            style={{ fontFamily: SOFT_MOCA_FONTS.cormorant }}
          >
            Putra dari
          </p>
          <div
            className="font-semibold leading-[1.4] text-[#5c4e41] text-[22.5px] text-center w-[345px]"
            style={{ fontFamily: SOFT_MOCA_FONTS.cormorant }}
          >
            <p className="mb-0">Bapak Nama Ayah</p>
            <p>&amp; Ibu Nama Ibu</p>
          </div>
        </div>
      </section>

      {/* ================================================================== */}
      {/* 4. WAKTU & TEMPAT (767:65 - 585 x 698)                             */}
      {/* ================================================================== */}
      <section
        className="bg-[#5c4e41] flex flex-col gap-[39px] items-center overflow-clip pb-[114px] pt-[108px] px-[48px] relative shrink-0 w-full"
        data-node-id="767:65"
        data-name="Acara"
      >
        <p
          className="font-normal leading-normal text-[#ece6dd] text-[16.5px] text-center tracking-[5.28px] whitespace-nowrap"
          style={{ fontFamily: SOFT_MOCA_FONTS.cinzel }}
        >
          WAKTU &amp; TEMPAT
        </p>

        <div className="bg-[#ece6dd] flex flex-col gap-[21px] items-center overflow-clip px-[36px] py-[54px] relative rounded-[39px] shrink-0 w-[489px]">
          <div className="flex flex-col gap-[12px] items-center overflow-clip relative shrink-0">
            <p
              className="font-normal leading-normal text-[#8d7666] text-[28.5px] text-center tracking-[3.99px] whitespace-nowrap"
              style={{ fontFamily: SOFT_MOCA_FONTS.cinzel }}
            >
              RESEPSI
            </p>
            <p
              className="font-semibold leading-normal text-[#5c4e41] text-[30px] text-center whitespace-nowrap"
              style={{ fontFamily: SOFT_MOCA_FONTS.cormorant }}
            >
              {weddingDate}
            </p>
            <p
              className="font-medium leading-normal text-[24px] text-[rgba(92,78,65,0.85)] text-center whitespace-nowrap"
              style={{ fontFamily: SOFT_MOCA_FONTS.cormorant }}
            >
              Pukul 18.00 WIB
            </p>
            <div
              className="font-medium leading-[1.4] text-[22.5px] text-[rgba(92,78,65,0.7)] text-center w-[375px]"
              style={{ fontFamily: SOFT_MOCA_FONTS.cormorant }}
            >
              {venueLines.map((line, idx) => (
                <p key={idx} className={idx === 0 ? "mb-0" : ""}>
                  {line}
                </p>
              ))}
            </div>
            <button
              type="button"
              onClick={handleOpenMaps}
              className="border-[#8d7666] border-[1.5px] border-solid hover:bg-[#8d7666] hover:text-[#f6f3f0] transition-colors flex items-center justify-center overflow-clip px-[45px] py-[19.5px] relative rounded-[39px] shrink-0 mt-2 cursor-pointer group"
            >
              <span
                className="font-bold leading-normal text-[#8d7666] group-hover:text-[#f6f3f0] text-[16.5px] text-center tracking-[2.64px] whitespace-nowrap transition-colors"
                style={{ fontFamily: SOFT_MOCA_FONTS.cinzel }}
              >
                LIHAT LOKASI
              </span>
            </button>
          </div>
          <div className="h-[9px] relative shrink-0 w-[183px]">
            <img
              alt=""
              className="absolute block inset-0 max-w-none size-full"
              src="/templates/soft_moca/pembatas-acara.svg"
            />
          </div>
        </div>
      </section>

      {/* ================================================================== */}
      {/* 5. HITUNG MUNDUR (767:81 - 585 x 385) + GARIS (767:100)            */}
      {/* ================================================================== */}
      <section
        className="bg-[#f6f3f0] flex flex-col gap-[36px] items-center overflow-clip px-[48px] py-[96px] relative shrink-0 w-full"
        data-node-id="767:81"
        data-name="Hitung Mundur"
      >
        <p
          className="font-normal leading-normal text-[#8d7666] text-[16.5px] text-center tracking-[5.28px] whitespace-nowrap"
          style={{ fontFamily: SOFT_MOCA_FONTS.cinzel }}
        >
          MENUJU HARI BAHAGIA
        </p>

        <div className="flex gap-[18px] items-start overflow-clip relative shrink-0">
          {[
            { value: countdown.days, label: "HARI" },
            { value: countdown.hours, label: "JAM" },
            { value: countdown.minutes, label: "MENIT" },
            { value: countdown.seconds, label: "DETIK" },
          ].map((item) => (
            <div
              key={item.label}
              className="flex flex-col gap-[12px] items-center overflow-clip relative shrink-0"
            >
              <div className="bg-[#f6f3f0] border-[1.5px] border-[rgba(141,118,102,0.7)] border-solid flex items-center justify-center overflow-clip relative rounded-[52.5px] shrink-0 size-[105px]">
                <p
                  className="font-normal leading-normal text-[#5c4e41] text-[33px] text-center whitespace-nowrap"
                  style={{ fontFamily: SOFT_MOCA_FONTS.cinzel }}
                >
                  {item.value}
                </p>
              </div>
              <p
                className="font-normal leading-normal text-[#8d7666] text-[13.5px] text-center tracking-[2.7px] whitespace-nowrap"
                style={{ fontFamily: SOFT_MOCA_FONTS.cinzel }}
              >
                {item.label}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Divider Line */}
      <div
        className="bg-[rgba(236,230,221,0.6)] h-[2px] relative shrink-0 w-full"
        data-node-id="767:100"
      />

      {/* ================================================================== */}
      {/* 6. GALERI (767:101 - 585 x 1480)                                   */}
      {/* ================================================================== */}
      <section
        className="bg-[#f6f3f0] flex flex-col gap-[33px] items-center overflow-clip px-[36px] py-[108px] relative shrink-0 w-full"
        data-node-id="767:101"
        data-name="Galeri"
      >
        <p
          className="font-normal leading-normal text-[#8d7666] text-[16.5px] text-center tracking-[5.28px] whitespace-nowrap"
          style={{ fontFamily: SOFT_MOCA_FONTS.cinzel }}
        >
          GALERI
        </p>

        {/* Mosaic Top */}
        <div className="flex gap-[18px] items-start overflow-clip relative shrink-0">
          <button
            type="button"
            onClick={() => setLightboxImage("/templates/soft_moca/gallery-1.png")}
            className="bg-gradient-to-b from-[#ece6dd] h-[513px] overflow-clip relative rounded-[10px] shrink-0 to-[#d6ccbf] w-[247.5px] cursor-pointer group"
          >
            <div className="absolute h-[710px] left-[-144px] top-[-179px] w-[535px]">
              <img
                alt="Galeri 1"
                className="absolute inset-0 max-w-none object-cover pointer-events-none size-full group-hover:scale-105 transition-transform duration-500"
                src="/templates/soft_moca/gallery-1.png"
              />
            </div>
          </button>

          <div className="flex flex-col gap-[18px] items-center overflow-clip relative shrink-0">
            <button
              type="button"
              onClick={() => setLightboxImage("/templates/soft_moca/gallery-2.png")}
              className="bg-gradient-to-b from-[#ece6dd] overflow-clip relative rounded-[18px] shrink-0 size-[247.5px] to-[#d6ccbf] cursor-pointer group"
            >
              <div className="absolute h-[380px] left-[-19.5px] top-[-25px] w-[285px]">
                <img
                  alt="Galeri 2"
                  className="absolute inset-0 max-w-none object-cover pointer-events-none size-full group-hover:scale-105 transition-transform duration-500"
                  src="/templates/soft_moca/gallery-2.png"
                />
              </div>
            </button>

            <button
              type="button"
              onClick={() => setLightboxImage("/templates/soft_moca/gallery-3.png")}
              className="bg-gradient-to-b from-[#ece6dd] overflow-clip relative rounded-[18px] shrink-0 size-[247.5px] to-[#d6ccbf] cursor-pointer group"
            >
              <div className="absolute h-[328px] left-[0.5px] top-[-26.5px] w-[247px]">
                <img
                  alt="Galeri 3"
                  className="absolute inset-0 max-w-none object-cover pointer-events-none size-full group-hover:scale-105 transition-transform duration-500"
                  src="/templates/soft_moca/gallery-3.png"
                />
              </div>
            </button>
          </div>
        </div>

        {/* Wide Photo 4 */}
        <button
          type="button"
          onClick={() => setLightboxImage("/templates/soft_moca/gallery-4.png")}
          className="bg-gradient-to-b from-[#ece6dd] h-[315px] overflow-clip relative rounded-[18px] shrink-0 to-[#d6ccbf] w-[513px] cursor-pointer group"
        >
          <div className="absolute h-[364px] left-[-16px] top-0 w-[546px]">
            <img
              alt="Galeri 4"
              className="absolute inset-0 max-w-none object-cover pointer-events-none size-full group-hover:scale-105 transition-transform duration-500"
              src="/templates/soft_moca/gallery-4.png"
            />
          </div>
        </button>

        {/* Wide Photo 5 */}
        <button
          type="button"
          onClick={() => setLightboxImage("/templates/soft_moca/gallery-5.png")}
          className="bg-gradient-to-b from-[#ece6dd] h-[315px] overflow-clip relative rounded-[18px] shrink-0 to-[#d6ccbf] w-[513px] cursor-pointer group"
        >
          <div className="absolute h-[364px] left-[-16px] top-0 w-[546px]">
            <img
              alt="Galeri 5"
              className="absolute inset-0 max-w-none object-cover pointer-events-none size-full group-hover:scale-105 transition-transform duration-500"
              src="/templates/soft_moca/gallery-5.png"
            />
          </div>
        </button>
      </section>

      {/* ================================================================== */}
      {/* 7. HADIAH PERNIKAHAN & RSVP (767:117 - 585 x 1230)                 */}
      {/* ================================================================== */}
      <section
        className="bg-gradient-to-b flex flex-col from-[#8d7666] gap-[33px] items-center overflow-clip pb-[114px] pt-[108px] px-[48px] relative shrink-0 to-[#5c4e41] w-full"
        data-node-id="767:117"
        data-name="Hadiah & RSVP"
      >
        <p
          className="font-normal leading-normal text-[#ece6dd] text-[16.5px] text-center tracking-[5.28px] whitespace-nowrap"
          style={{ fontFamily: SOFT_MOCA_FONTS.cinzel }}
        >
          HADIAH PERNIKAHAN
        </p>

        <p
          className="font-medium leading-[1.5] text-[27px] text-[rgba(246,243,240,0.95)] text-center w-[450px]"
          style={{ fontFamily: SOFT_MOCA_FONTS.cormorant }}
        >
          Doa restu Anda adalah hadiah terindah. Bila ingin memberi tanda kasih,
          dapat melalui:
        </p>

        {/* Bank Card */}
        <div className="bg-[#ece6dd] flex flex-col gap-[9px] h-[225px] items-start justify-center leading-normal overflow-clip px-[39px] py-[36px] relative rounded-[27px] shrink-0 w-[477px]">
          <p
            className="font-bold text-[#8d7666] text-[19.5px] tracking-[3.9px]"
            style={{ fontFamily: SOFT_MOCA_FONTS.cinzel }}
          >
            BANK NAMA
          </p>
          <p
            className="font-normal text-[#5c4e41] text-[33px] tracking-[2.64px]"
            style={{ fontFamily: SOFT_MOCA_FONTS.cinzel }}
          >
            0000 0000 0000
          </p>
          <p
            className="font-semibold text-[#5c4e41] text-[24px]"
            style={{ fontFamily: SOFT_MOCA_FONTS.cormorant }}
          >
            a.n. Stephanie
          </p>
        </div>

        {/* Copy Button */}
        <button
          type="button"
          onClick={handleCopyAccount}
          className="border-[1.5px] border-[rgba(236,230,221,0.8)] hover:bg-[rgba(236,230,221,0.14)] border-solid flex items-center justify-center overflow-clip px-[45px] py-[19.5px] relative rounded-[39px] shrink-0 cursor-pointer transition-colors"
        >
          <span
            className="font-bold leading-normal text-[#ece6dd] text-[16.5px] text-center tracking-[2.64px] whitespace-nowrap"
            style={{ fontFamily: SOFT_MOCA_FONTS.cinzel }}
          >
            {copiedAccount ? "NOMOR TERSALIN ✓" : "SALIN NOMOR"}
          </span>
        </button>

        {/* Divider */}
        <div className="h-[9px] relative shrink-0 w-[183px]">
          <img
            alt=""
            className="absolute block inset-0 max-w-none size-full"
            src="/templates/soft_moca/pembatas-hadiah.svg"
          />
        </div>

        {/* RSVP Form */}
        <p
          className="font-normal leading-normal text-[#ece6dd] text-[16.5px] text-center tracking-[5.28px] whitespace-nowrap"
          style={{ fontFamily: SOFT_MOCA_FONTS.cinzel }}
        >
          KONFIRMASI KEHADIRAN
        </p>

        <form
          onSubmit={handleSubmitRsvp}
          className="flex flex-col gap-[33px] items-center w-full"
        >
          <textarea
            value={rsvpMessage}
            onChange={(e) => setRsvpMessage(e.target.value)}
            placeholder="Tulis ucapan & doa…"
            className="bg-[rgba(246,243,240,0.12)] border-[1.5px] border-[rgba(236,230,221,0.6)] border-solid h-[150px] px-[27px] py-[24px] rounded-[21px] w-full text-[24px] text-[#f6f3f0] placeholder:italic placeholder:text-[rgba(236,230,221,0.85)] focus:outline-none focus:border-[#ece6dd] resize-none"
            style={{ fontFamily: SOFT_MOCA_FONTS.cormorant }}
          />

          {/* Attendance Pills */}
          <div className="flex gap-[15px] items-center relative shrink-0">
            <button
              type="button"
              onClick={() => setRsvpStatus("Hadir")}
              className={`border-[1.5px] border-solid flex items-center justify-center px-[39px] py-[18px] rounded-[36px] cursor-pointer transition-all ${
                rsvpStatus === "Hadir"
                  ? "bg-[#ece6dd] border-[#ece6dd] text-[#5c4e41]"
                  : "bg-transparent border-[rgba(236,230,221,0.7)] text-[#f6f3f0]"
              }`}
            >
              <span
                className="font-semibold leading-normal text-[24px] text-center whitespace-nowrap"
                style={{ fontFamily: SOFT_MOCA_FONTS.cormorant }}
              >
                Hadir
              </span>
            </button>

            <button
              type="button"
              onClick={() => setRsvpStatus("Tidak Hadir")}
              className={`border-[1.5px] border-solid flex items-center justify-center px-[39px] py-[18px] rounded-[36px] cursor-pointer transition-all ${
                rsvpStatus === "Tidak Hadir"
                  ? "bg-[#ece6dd] border-[#ece6dd] text-[#5c4e41]"
                  : "bg-transparent border-[rgba(236,230,221,0.7)] text-[#f6f3f0]"
              }`}
            >
              <span
                className="font-semibold leading-normal text-[24px] text-center whitespace-nowrap"
                style={{ fontFamily: SOFT_MOCA_FONTS.cormorant }}
              >
                Tidak Hadir
              </span>
            </button>
          </div>

          <button
            type="submit"
            className="bg-[#ece6dd] hover:bg-[#f6f3f0] active:scale-[0.98] transition-all flex items-center justify-center overflow-clip px-[45px] py-[19.5px] relative rounded-[39px] shrink-0 cursor-pointer"
          >
            <span
              className="font-bold leading-normal text-[#5c4e41] text-[16.5px] text-center tracking-[2.64px] whitespace-nowrap"
              style={{ fontFamily: SOFT_MOCA_FONTS.cinzel }}
            >
              {rsvpSubmitted ? "KONFIRMASI TERKIRIM ✓" : "KIRIM KONFIRMASI"}
            </span>
          </button>
        </form>
      </section>

      {/* ================================================================== */}
      {/* 8. PENUTUP (767:142 - 585 x 935)                                   */}
      {/* ================================================================== */}
      <section
        className="bg-[#f6f3f0] flex flex-col gap-[33px] items-center overflow-clip pb-[96px] relative shrink-0 w-full"
        data-node-id="767:142"
        data-name="Penutup"
      >
        {/* Arch-bottom Closing Photo */}
        <div className="bg-gradient-to-b from-[#ece6dd] h-[600px] overflow-clip relative rounded-bl-[292.5px] rounded-br-[292.5px] shrink-0 to-[#d6ccbf] w-[585px]">
          <div className="absolute h-[789px] left-[-4px] top-[-95px] w-[593px]">
            <img
              alt="Terima Kasih"
              className="absolute inset-0 max-w-none object-cover pointer-events-none size-full"
              src="/templates/soft_moca/closing-photo.png"
            />
          </div>
        </div>

        <p
          className="font-normal italic leading-normal text-[#5c4e41] text-[60px] text-center whitespace-nowrap"
          style={{ fontFamily: SOFT_MOCA_FONTS.cormorant }}
        >
          Terima Kasih
        </p>

        <p
          className="font-medium leading-normal text-[#8d7666] text-[25.5px] text-center w-[450px]"
          style={{ fontFamily: SOFT_MOCA_FONTS.cormorant }}
        >
          Atas kehadiran dan doa restu Anda
        </p>

        <p
          className="font-normal leading-normal text-[#5c4e41] text-[27px] text-center tracking-[3.78px] whitespace-nowrap"
          style={{ fontFamily: SOFT_MOCA_FONTS.cinzel }}
        >
          {coupleNames}
        </p>
      </section>

      {/* ================================================================== */}
      {/* GALLERY LIGHTBOX                                                   */}
      {/* ================================================================== */}
      {lightboxImage && (
        <div
          onClick={() => setLightboxImage(null)}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-6 cursor-pointer"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-[520px] w-full rounded-2xl overflow-hidden shadow-2xl border border-[#ece6dd]/30"
          >
            <img
              src={lightboxImage}
              alt="Preview Galeri"
              className="w-full h-auto max-h-[82vh] object-contain bg-[#1a1612]"
            />
            <button
              type="button"
              onClick={() => setLightboxImage(null)}
              className="absolute top-3 right-3 w-9 h-9 rounded-full bg-[#5c4e41]/90 text-[#f6f3f0] text-sm font-bold flex items-center justify-center cursor-pointer hover:bg-[#5c4e41]"
            >
              ✕
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default SoftMocaInvitation;
