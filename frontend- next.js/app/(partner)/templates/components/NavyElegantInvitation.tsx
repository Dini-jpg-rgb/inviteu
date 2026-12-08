"use client";

import React, { useEffect, useState } from "react";

export interface NavyElegantInvitationProps {
  coupleNames?: string;
  brideName?: string;
  groomName?: string;
  weddingDate?: string;
  guestName?: string;
  venue?: string;
}

export const NAVY_ELEGANT_FONTS = {
  cinzel: "'Cinzel', serif",
  cormorant: "'Cormorant Garamond', Georgia, serif",
};

export function NavyElegantMotionStyles() {
  return (
    <style>{`
      @keyframes navyElegantStarTwinkle {
        0%, 100% { opacity: 0.35; transform: scale(0.85); }
        50% { opacity: 1; transform: scale(1.25); }
      }
      @keyframes navyElegantRingPulse {
        0%, 100% { transform: scale(1) rotate(0deg); }
        50% { transform: scale(1.012) rotate(1.5deg); }
      }
      @keyframes navyElegantChevronBounce {
        0%, 100% { transform: translateY(0px); opacity: 0.75; }
        50% { transform: translateY(6px); opacity: 1; }
      }
      .navy-star-twinkle-1 {
        animation: navyElegantStarTwinkle 3.2s ease-in-out infinite;
      }
      .navy-star-twinkle-2 {
        animation: navyElegantStarTwinkle 4.1s ease-in-out infinite 0.9s;
      }
      .navy-star-twinkle-3 {
        animation: navyElegantStarTwinkle 3.7s ease-in-out infinite 1.6s;
      }
      .navy-ring-pulse {
        animation: navyElegantRingPulse 8s ease-in-out infinite;
      }
      .navy-chevron-bounce {
        animation: navyElegantChevronBounce 2.2s ease-in-out infinite;
      }
    `}</style>
  );
}

export function NavyElegantInvitation({
  coupleNames = "Felicia & Jonathan",
  brideName = "FELICIA",
  groomName = "JONATHAN",
  weddingDate = "SABTU · 20 · 03 · 2027",
  guestName = "Nama Tamu",
  venue = "Nama Tempat\nJl. Alamat Lengkap, Kota",
}: NavyElegantInvitationProps) {
  const [countdown, setCountdown] = useState({
    days: "145",
    hours: "08",
    minutes: "32",
    seconds: "15",
  });

  const [copiedAccount, setCopiedAccount] = useState(false);
  const [rsvpName, setRsvpName] = useState("");
  const [rsvpStatus, setRsvpStatus] = useState<"Hadir" | "Tidak Hadir">("Hadir");
  const [rsvpSubmitted, setRsvpSubmitted] = useState(false);
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);

  useEffect(() => {
    const target = new Date("2027-03-20T10:00:00+07:00").getTime();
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
    const el = document.getElementById("navy-elegant-salam");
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

  const handleRsvpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setRsvpSubmitted(true);
    setTimeout(() => setRsvpSubmitted(false), 3500);
  };

  return (
    <div className="w-full min-h-screen bg-[#151c33] flex justify-center items-start overflow-x-hidden select-none">
      <NavyElegantMotionStyles />

      {/* Native Figma 585px Width Container */}
      <div
        className="bg-white flex flex-col items-start relative w-[585px] max-w-full shadow-2xl overflow-hidden"
        data-node-id="721:123"
        data-name="Navy Elegant"
      >
        {/* ===================================================================
            1. COVER SECTION (721:124 - 585 x 1266)
        =================================================================== */}
        <section
          className="bg-gradient-to-b from-[#1b2442] to-[#222b4b] h-[1266px] overflow-clip relative shrink-0 w-[585px]"
          data-node-id="721:124"
          data-name="cover"
        >
          <p
            className="-translate-x-1/2 absolute font-normal leading-[normal] left-[292.5px] text-[#cfd0d3] text-[16.5px] text-center top-[156px] tracking-[4.95px] w-[585px]"
            style={{ fontFamily: NAVY_ELEGANT_FONTS.cinzel }}
            data-node-id="721:125"
          >
            THE WEDDING OF
          </p>

          {/* Cincin Luar (721:126) */}
          <div
            className="absolute left-[45px] size-[495px] top-[207px] navy-ring-pulse pointer-events-none"
            data-node-id="721:126"
            data-name="Cincin Luar"
          >
            <img
              alt=""
              className="absolute block inset-0 max-w-none size-full"
              src="/templates/navy_elegant/cincin-luar.svg"
            />
          </div>

          {/* Cincin Dalam (721:127) */}
          <div
            className="absolute left-[58.5px] size-[468px] top-[220.5px] pointer-events-none"
            data-node-id="721:127"
            data-name="Cincin"
          >
            <img
              alt=""
              className="absolute block inset-0 max-w-none size-full"
              src="/templates/navy_elegant/cincin.svg"
            />
          </div>

          {/* Bintang-bintang (721:128 - 721:134) */}
          <div
            className="absolute left-[33px] size-[4.5px] top-[300px] navy-star-twinkle-1"
            data-node-id="721:128"
            data-name="Bintang"
          >
            <img
              alt=""
              className="absolute block inset-0 max-w-none size-full"
              src="/templates/navy_elegant/bintang.svg"
            />
          </div>
          <div
            className="absolute left-[525px] size-[6px] top-[375px] navy-star-twinkle-2"
            data-node-id="721:129"
            data-name="Bintang"
          >
            <img
              alt=""
              className="absolute block inset-0 max-w-none size-full"
              src="/templates/navy_elegant/bintang-1.svg"
            />
          </div>
          <div
            className="absolute left-[90px] size-[3px] top-[750px] navy-star-twinkle-3"
            data-node-id="721:130"
            data-name="Bintang"
          >
            <img
              alt=""
              className="absolute block inset-0 max-w-none size-full"
              src="/templates/navy_elegant/bintang-2.svg"
            />
          </div>
          <div
            className="absolute left-[495px] size-[4.5px] top-[705px] navy-star-twinkle-1"
            data-node-id="721:131"
            data-name="Bintang"
          >
            <img
              alt=""
              className="absolute block inset-0 max-w-none size-full"
              src="/templates/navy_elegant/bintang.svg"
            />
          </div>
          <div
            className="absolute left-[285px] size-[3px] top-[39px] navy-star-twinkle-2"
            data-node-id="721:132"
            data-name="Bintang"
          >
            <img
              alt=""
              className="absolute block inset-0 max-w-none size-full"
              src="/templates/navy_elegant/bintang-2.svg"
            />
          </div>
          <div
            className="absolute left-[450px] size-[4.5px] top-[180px] navy-star-twinkle-3"
            data-node-id="721:133"
            data-name="Bintang"
          >
            <img
              alt=""
              className="absolute block inset-0 max-w-none size-full"
              src="/templates/navy_elegant/bintang.svg"
            />
          </div>
          <div
            className="absolute left-[135px] size-[3px] top-[165px] navy-star-twinkle-1"
            data-node-id="721:134"
            data-name="Bintang"
          >
            <img
              alt=""
              className="absolute block inset-0 max-w-none size-full"
              src="/templates/navy_elegant/bintang-2.svg"
            />
          </div>

          {/* Nama Pasangan (721:135) */}
          <p
            className="-translate-x-1/2 absolute font-medium leading-[normal] left-1/2 text-[57px] text-center text-white top-[759px] tracking-[1.14px] w-[585px]"
            style={{ fontFamily: NAVY_ELEGANT_FONTS.cormorant }}
            data-node-id="721:135"
          >
            {coupleNames}
          </p>

          {/* Garis (721:136) */}
          <div
            className="absolute bg-[rgba(207,208,211,0.7)] h-[1.5px] left-[256.5px] top-[849px] w-[72px]"
            data-node-id="721:136"
            data-name="Garis"
          />

          {/* Tanggal (721:137) */}
          <p
            className="-translate-x-1/2 absolute font-normal leading-[normal] left-[292.5px] text-[#cfd0d3] text-[18px] text-center top-[879px] tracking-[3.6px] w-[585px]"
            style={{ fontFamily: NAVY_ELEGANT_FONTS.cinzel }}
            data-node-id="721:137"
          >
            {weddingDate}
          </p>

          {/* Kepada Yth (721:138) */}
          <p
            className="-translate-x-1/2 absolute font-normal italic leading-[normal] left-[292.5px] text-[22.5px] text-[rgba(207,208,211,0.85)] text-center top-[1035px] w-[585px]"
            style={{ fontFamily: NAVY_ELEGANT_FONTS.cormorant }}
            data-node-id="721:138"
          >
            Kepada Yth. Bapak/Ibu/Saudara/i
          </p>

          {/* Nama Tamu (721:139) */}
          <p
            className="-translate-x-1/2 absolute font-semibold leading-[normal] left-[292.5px] text-[33px] text-center text-white top-[1071px] w-[585px]"
            style={{ fontFamily: NAVY_ELEGANT_FONTS.cormorant }}
            data-node-id="721:139"
          >
            {guestName}
          </p>

          {/* Chevron Vector (721:140) */}
          <div
            onClick={handleOpenInvitation}
            className="absolute h-[10.5px] left-[280.5px] top-[1200px] w-[24px] cursor-pointer navy-chevron-bounce"
            data-node-id="721:140"
            data-name="Vector"
          >
            <div className="absolute inset-[-8.06%_-3.09%_-14.24%_-3.09%]">
              <img
                alt=""
                className="block max-w-none size-full"
                src="/templates/navy_elegant/chevron-down.svg"
              />
            </div>
          </div>

          {/* Foto Hero (721:141) */}
          <div
            className="absolute bg-gradient-to-b from-[#353d53] to-[#222b4b] left-[78px] overflow-clip rounded-[214.5px] size-[429px] top-[235.5px]"
            data-node-id="721:141"
            data-name="Foto · Hero"
          >
            <div
              className="absolute h-[853.5px] left-[-127.5px] top-[-184.5px] w-[684px]"
              data-node-id="721:144"
            >
              <img
                alt={coupleNames}
                className="absolute inset-0 max-w-none object-cover pointer-events-none size-full"
                src="/templates/navy_elegant/hero-photo.png"
              />
            </div>
          </div>

          {/* Button Buka Undangan (721:145) */}
          <button
            type="button"
            onClick={handleOpenInvitation}
            className="absolute bg-white hover:bg-[#eef1f6] active:scale-[0.98] transition-all cursor-pointer drop-shadow-[0px_8px_9px_rgba(0,0,0,0.35)] h-[60px] left-[158px] rounded-[30px] top-[939px] w-[270px]"
            data-node-id="721:145"
            data-name="Button Buka Undangan"
          >
            <span
              className="-translate-x-1/2 absolute font-bold leading-[normal] left-[135px] text-[#222b4b] text-[16px] text-center top-[19px] tracking-[2.56px] w-[270px]"
              style={{ fontFamily: NAVY_ELEGANT_FONTS.cinzel }}
              data-node-id="721:146"
            >
              BUKA UNDANGAN
            </span>
          </button>
        </section>

        {/* ===================================================================
            2. SALAM SECTION (721:147 - 585 x 675)
        =================================================================== */}
        <section
          id="navy-elegant-salam"
          className="bg-white flex flex-col gap-[33px] items-center overflow-clip px-[48px] py-[108px] relative shrink-0 w-[585px]"
          data-node-id="721:147"
          data-name="Salam"
        >
          <p
            className="font-normal leading-[normal] relative shrink-0 text-[#353d53] text-[16.5px] text-center tracking-[5.28px] whitespace-nowrap"
            style={{ fontFamily: NAVY_ELEGANT_FONTS.cinzel }}
            data-node-id="721:148"
          >
            SALAM SEJAHTERA
          </p>
          <p
            className="font-medium leading-[1.5] relative shrink-0 text-[28.5px] text-[rgba(34,43,75,0.9)] text-center w-[465px]"
            style={{ fontFamily: NAVY_ELEGANT_FONTS.cormorant }}
            data-node-id="721:149"
          >
            Dengan memohon rahmat dan restu Tuhan Yang Maha Esa, kami mengundang Bapak/Ibu/Saudara/i untuk hadir pada hari bahagia kami.
          </p>
          <div
            className="h-[9px] relative shrink-0 w-[159px]"
            data-node-id="721:150"
            data-name="Pembatas"
          >
            <img
              alt=""
              className="absolute block inset-0 max-w-none size-full"
              src="/templates/navy_elegant/pembatas-dark.svg"
            />
          </div>
          <div
            className="font-normal italic relative shrink-0 text-[#222b4b] text-[34.5px] text-center w-[465px]"
            style={{ fontFamily: NAVY_ELEGANT_FONTS.cormorant }}
            data-node-id="721:154"
          >
            <p className="leading-[1.45] mb-0">“Apa yang telah dipersatukan Allah,</p>
            <p className="leading-[1.45]">janganlah diceraikan manusia.”</p>
          </div>
          <p
            className="font-normal leading-[normal] relative shrink-0 text-[18px] text-[rgba(34,43,75,0.8)] text-center tracking-[4.32px] whitespace-nowrap"
            style={{ fontFamily: NAVY_ELEGANT_FONTS.cinzel }}
            data-node-id="721:155"
          >
            Markus 10:9
          </p>
        </section>

        {/* ===================================================================
            3. MEMPELAI SECTION (721:156 - 585 x 868)
        =================================================================== */}
        <section
          className="bg-[#eef1f6] flex flex-col gap-[51px] items-center overflow-clip px-[36px] py-[108px] relative shrink-0 w-[585px]"
          data-node-id="721:156"
          data-name="Mempelai"
        >
          <p
            className="font-normal leading-[normal] relative shrink-0 text-[#353d53] text-[16.5px] text-center tracking-[5.28px] whitespace-nowrap"
            style={{ fontFamily: NAVY_ELEGANT_FONTS.cinzel }}
            data-node-id="721:157"
          >
            MEMPELAI
          </p>

          {/* Mempelai Wanita (721:158) */}
          <div
            className="flex gap-[27px] items-center overflow-clip relative shrink-0"
            data-node-id="721:158"
            data-name="Mempelai · Wanita"
          >
            <div
              className="bg-gradient-to-b from-[#dbe0eb] to-[#c2ccde] h-[264px] overflow-clip relative rounded-[10px] shrink-0 w-[198px]"
              data-node-id="721:159"
              data-name="Foto · Wanita"
            >
              <div
                className="absolute h-[351px] left-0 top-[-25.5px] w-[237px]"
                data-node-id="721:162"
              >
                <img
                  alt={brideName}
                  className="absolute inset-0 max-w-none object-cover pointer-events-none size-full"
                  src="/templates/navy_elegant/bride-photo.png"
                />
              </div>
            </div>
            <div
              className="flex flex-col gap-[9px] items-start overflow-clip relative shrink-0"
              data-node-id="721:163"
              data-name="Teks"
            >
              <p
                className="font-normal leading-[normal] relative shrink-0 text-[#222b4b] text-[27px] tracking-[2.16px] whitespace-nowrap"
                style={{ fontFamily: NAVY_ELEGANT_FONTS.cinzel }}
                data-node-id="721:164"
              >
                {brideName}
              </p>
              <p
                className="font-normal italic leading-[normal] relative shrink-0 text-[22.5px] text-[rgba(53,61,83,0.8)] whitespace-nowrap"
                style={{ fontFamily: NAVY_ELEGANT_FONTS.cormorant }}
                data-node-id="721:165"
              >
                Putri dari
              </p>
              <div
                className="font-semibold relative shrink-0 text-[#222b4b] text-[22.5px] w-[225px]"
                style={{ fontFamily: NAVY_ELEGANT_FONTS.cormorant }}
                data-node-id="721:166"
              >
                <p className="leading-[1.4] mb-0">Bapak Nama Ayah</p>
                <p className="leading-[1.4]">&amp; Ibu Nama Ibu</p>
              </div>
            </div>
          </div>

          {/* Mempelai Pria (721:167) */}
          <div
            className="flex gap-[27px] items-center overflow-clip relative shrink-0"
            data-node-id="721:167"
            data-name="Mempelai · Pria"
          >
            <div
              className="flex flex-col gap-[9px] items-end overflow-clip relative shrink-0 text-right"
              data-node-id="721:168"
              data-name="Teks"
            >
              <p
                className="font-normal leading-[normal] relative shrink-0 text-[#222b4b] text-[27px] tracking-[2.16px] whitespace-nowrap"
                style={{ fontFamily: NAVY_ELEGANT_FONTS.cinzel }}
                data-node-id="721:169"
              >
                {groomName}
              </p>
              <p
                className="font-normal italic leading-[normal] relative shrink-0 text-[22.5px] text-[rgba(53,61,83,0.8)] whitespace-nowrap"
                style={{ fontFamily: NAVY_ELEGANT_FONTS.cormorant }}
                data-node-id="721:170"
              >
                Putra dari
              </p>
              <div
                className="font-semibold relative shrink-0 text-[#222b4b] text-[22.5px] w-[225px]"
                style={{ fontFamily: NAVY_ELEGANT_FONTS.cormorant }}
                data-node-id="721:171"
              >
                <p className="leading-[1.4] mb-0">Bapak Nama Ayah</p>
                <p className="leading-[1.4]">&amp; Ibu Nama Ibu</p>
              </div>
            </div>
            <div
              className="bg-gradient-to-b from-[#dbe0eb] to-[#c2ccde] h-[264px] overflow-clip relative rounded-[10px] shrink-0 w-[198px]"
              data-node-id="721:172"
              data-name="Foto · Pria"
            >
              <div
                className="absolute h-[564px] left-[-118.5px] top-[-178.5px] w-[316.5px]"
                data-node-id="721:173"
              >
                <img
                  alt={groomName}
                  className="absolute inset-0 max-w-none object-cover pointer-events-none size-full"
                  src="/templates/navy_elegant/groom-photo.png"
                />
              </div>
            </div>
          </div>
        </section>

        {/* ===================================================================
            4. ACARA / WAKTU & TEMPAT SECTION (721:174 - 585 x 1082)
        =================================================================== */}
        <section
          className="bg-white flex flex-col gap-[36px] items-center overflow-clip px-[48px] py-[108px] relative shrink-0 w-[585px]"
          data-node-id="721:174"
          data-name="Acara"
        >
          <p
            className="font-normal leading-[normal] relative shrink-0 text-[#353d53] text-[16.5px] text-center tracking-[5.28px] whitespace-nowrap"
            style={{ fontFamily: NAVY_ELEGANT_FONTS.cinzel }}
            data-node-id="721:175"
          >
            WAKTU &amp; TEMPAT
          </p>

          {/* Card PEMBERKATAN (721:176) */}
          <div
            className="bg-white border-[1.5px] border-[rgba(34,43,75,0.25)] border-solid flex flex-col items-start overflow-clip relative rounded-[27px] shrink-0 w-[489px]"
            data-node-id="721:176"
            data-name="Acara · PEMBERKATAN"
          >
            <div
              className="bg-gradient-to-b from-[#222b4b] to-[#1b2442] flex items-start justify-center overflow-clip py-[24px] relative shrink-0 w-full"
              data-node-id="721:177"
              data-name="Kepala"
            >
              <p
                className="font-normal leading-[normal] relative shrink-0 text-[22.5px] text-center text-white tracking-[4.5px] whitespace-nowrap"
                style={{ fontFamily: NAVY_ELEGANT_FONTS.cinzel }}
                data-node-id="721:178"
              >
                PEMBERKATAN
              </p>
            </div>
            <div
              className="flex flex-col gap-[12px] items-center overflow-clip px-[30px] py-[39px] relative shrink-0 w-full"
              data-node-id="721:179"
              data-name="Isi"
            >
              <p
                className="font-semibold leading-[normal] relative shrink-0 text-[#222b4b] text-[30px] text-center whitespace-nowrap"
                style={{ fontFamily: NAVY_ELEGANT_FONTS.cormorant }}
                data-node-id="721:180"
              >
                Sabtu, 20 Maret 2027
              </p>
              <p
                className="font-medium leading-[normal] relative shrink-0 text-[#353d53] text-[24px] text-center whitespace-nowrap"
                style={{ fontFamily: NAVY_ELEGANT_FONTS.cormorant }}
                data-node-id="721:181"
              >
                Pukul 10.00 WIB
              </p>
              <div
                className="font-medium relative shrink-0 text-[22.5px] text-[rgba(53,61,83,0.85)] text-center w-[390px]"
                style={{ fontFamily: NAVY_ELEGANT_FONTS.cormorant }}
                data-node-id="721:182"
              >
                <p className="leading-[1.4] mb-0">Nama Tempat</p>
                <p className="leading-[1.4]">Jl. Alamat Lengkap, Kota</p>
              </div>
              <button
                type="button"
                onClick={handleOpenMaps}
                className="border-[1.5px] border-[rgba(34,43,75,0.6)] border-solid hover:bg-[#eef1f6] transition-colors cursor-pointer flex items-center justify-center overflow-clip px-[45px] py-[19.5px] relative rounded-[12px] shrink-0"
                data-node-id="721:183"
                data-name="Button · LIHAT LOKASI"
              >
                <span
                  className="font-bold leading-[normal] relative shrink-0 text-[#222b4b] text-[16.5px] text-center tracking-[2.64px] whitespace-nowrap"
                  style={{ fontFamily: NAVY_ELEGANT_FONTS.cinzel }}
                  data-node-id="721:184"
                >
                  LIHAT LOKASI
                </span>
              </button>
            </div>
          </div>

          {/* Card RESEPSI (721:185) */}
          <div
            className="bg-white border-[1.5px] border-[rgba(34,43,75,0.25)] border-solid flex flex-col items-start overflow-clip relative rounded-[27px] shrink-0 w-[489px]"
            data-node-id="721:185"
            data-name="Acara · RESEPSI"
          >
            <div
              className="bg-gradient-to-b from-[#222b4b] to-[#1b2442] flex items-start justify-center overflow-clip py-[24px] relative shrink-0 w-full"
              data-node-id="721:186"
              data-name="Kepala"
            >
              <p
                className="font-normal leading-[normal] relative shrink-0 text-[22.5px] text-center text-white tracking-[4.5px] whitespace-nowrap"
                style={{ fontFamily: NAVY_ELEGANT_FONTS.cinzel }}
                data-node-id="721:187"
              >
                RESEPSI
              </p>
            </div>
            <div
              className="flex flex-col gap-[12px] items-center overflow-clip px-[30px] py-[39px] relative shrink-0 w-full"
              data-node-id="721:188"
              data-name="Isi"
            >
              <p
                className="font-semibold leading-[normal] relative shrink-0 text-[#222b4b] text-[30px] text-center whitespace-nowrap"
                style={{ fontFamily: NAVY_ELEGANT_FONTS.cormorant }}
                data-node-id="721:189"
              >
                Sabtu, 20 Maret 2027
              </p>
              <p
                className="font-medium leading-[normal] relative shrink-0 text-[#353d53] text-[24px] text-center whitespace-nowrap"
                style={{ fontFamily: NAVY_ELEGANT_FONTS.cormorant }}
                data-node-id="721:190"
              >
                Pukul 18.00 WIB
              </p>
              <div
                className="font-medium relative shrink-0 text-[22.5px] text-[rgba(53,61,83,0.85)] text-center w-[390px]"
                style={{ fontFamily: NAVY_ELEGANT_FONTS.cormorant }}
                data-node-id="721:191"
              >
                <p className="leading-[1.4] mb-0">Nama Tempat</p>
                <p className="leading-[1.4]">Jl. Alamat Lengkap, Kota</p>
              </div>
              <button
                type="button"
                onClick={handleOpenMaps}
                className="border-[1.5px] border-[rgba(34,43,75,0.6)] border-solid hover:bg-[#eef1f6] transition-colors cursor-pointer flex items-center justify-center overflow-clip px-[45px] py-[19.5px] relative rounded-[12px] shrink-0"
                data-node-id="721:192"
                data-name="Button · LIHAT LOKASI"
              >
                <span
                  className="font-bold leading-[normal] relative shrink-0 text-[#222b4b] text-[16.5px] text-center tracking-[2.64px] whitespace-nowrap"
                  style={{ fontFamily: NAVY_ELEGANT_FONTS.cinzel }}
                  data-node-id="721:193"
                >
                  LIHAT LOKASI
                </span>
              </button>
            </div>
          </div>
        </section>

        {/* ===================================================================
            5. HITUNG MUNDUR SECTION (721:194 - 585 x 408)
        =================================================================== */}
        <section
          className="bg-gradient-to-b from-[#222b4b] to-[#1b2442] flex flex-col gap-[39px] items-center overflow-clip px-[48px] py-[96px] relative shrink-0 w-[585px]"
          data-node-id="721:194"
          data-name="Hitung Mundur"
        >
          <p
            className="font-normal leading-[normal] relative shrink-0 text-[#cfd0d3] text-[16.5px] text-center tracking-[5.28px] whitespace-nowrap"
            style={{ fontFamily: NAVY_ELEGANT_FONTS.cinzel }}
            data-node-id="721:195"
          >
            MENUJU HARI BAHAGIA
          </p>
          <div
            className="flex items-center overflow-clip relative shrink-0"
            data-node-id="721:196"
            data-name="Countdown"
          >
            <div
              className="flex flex-col font-normal gap-[6px] items-center leading-[normal] overflow-clip px-[27px] relative shrink-0 text-center whitespace-nowrap"
              style={{ fontFamily: NAVY_ELEGANT_FONTS.cinzel }}
              data-node-id="721:197"
              data-name="Waktu HARI"
            >
              <p className="relative shrink-0 text-[45px] text-white" data-node-id="721:198">
                {countdown.days}
              </p>
              <p className="relative shrink-0 text-[#cfd0d3] text-[13.5px] tracking-[2.7px]" data-node-id="721:199">
                HARI
              </p>
            </div>
            <div className="bg-[rgba(207,208,211,0.4)] h-[78px] relative shrink-0 w-[1.5px]" data-node-id="721:200" />
            <div
              className="flex flex-col font-normal gap-[6px] items-center leading-[normal] overflow-clip px-[27px] relative shrink-0 text-center whitespace-nowrap"
              style={{ fontFamily: NAVY_ELEGANT_FONTS.cinzel }}
              data-node-id="721:201"
              data-name="Waktu JAM"
            >
              <p className="relative shrink-0 text-[45px] text-white" data-node-id="721:202">
                {countdown.hours}
              </p>
              <p className="relative shrink-0 text-[#cfd0d3] text-[13.5px] tracking-[2.7px]" data-node-id="721:203">
                JAM
              </p>
            </div>
            <div className="bg-[rgba(207,208,211,0.4)] h-[78px] relative shrink-0 w-[1.5px]" data-node-id="721:204" />
            <div
              className="flex flex-col font-normal gap-[6px] items-center leading-[normal] overflow-clip px-[27px] relative shrink-0 text-center whitespace-nowrap"
              style={{ fontFamily: NAVY_ELEGANT_FONTS.cinzel }}
              data-node-id="721:205"
              data-name="Waktu MENIT"
            >
              <p className="relative shrink-0 text-[45px] text-white" data-node-id="721:206">
                {countdown.minutes}
              </p>
              <p className="relative shrink-0 text-[#cfd0d3] text-[13.5px] tracking-[2.7px]" data-node-id="721:207">
                MENIT
              </p>
            </div>
            <div className="bg-[rgba(207,208,211,0.4)] h-[78px] relative shrink-0 w-[1.5px]" data-node-id="721:208" />
            <div
              className="flex flex-col font-normal gap-[6px] items-center leading-[normal] overflow-clip px-[27px] relative shrink-0 text-center whitespace-nowrap"
              style={{ fontFamily: NAVY_ELEGANT_FONTS.cinzel }}
              data-node-id="721:209"
              data-name="Waktu DETIK"
            >
              <p className="relative shrink-0 text-[45px] text-white" data-node-id="721:210">
                {countdown.seconds}
              </p>
              <p className="relative shrink-0 text-[#cfd0d3] text-[13.5px] tracking-[2.7px]" data-node-id="721:211">
                DETIK
              </p>
            </div>
          </div>
          <p
            className="font-normal italic leading-[normal] relative shrink-0 text-[#cfd0d3] text-[25.5px] text-center whitespace-nowrap"
            style={{ fontFamily: NAVY_ELEGANT_FONTS.cormorant }}
            data-node-id="721:212"
          >
            Sabtu, 20 Maret 2027
          </p>
        </section>

        {/* ===================================================================
            6. GALERI SECTION (721:213 - 585 x 1363)
        =================================================================== */}
        <section
          className="bg-white flex flex-col gap-[33px] items-center overflow-clip px-[36px] py-[108px] relative shrink-0 w-[585px]"
          data-node-id="721:213"
          data-name="Galeri"
        >
          <p
            className="font-normal leading-[normal] relative shrink-0 text-[#353d53] text-[16.5px] text-center tracking-[5.28px] whitespace-nowrap"
            style={{ fontFamily: NAVY_ELEGANT_FONTS.cinzel }}
            data-node-id="721:214"
          >
            GALERI
          </p>

          <div
            className="flex gap-[18px] items-start overflow-clip relative shrink-0"
            data-node-id="721:215"
            data-name="Kolom Galeri"
          >
            {/* Kolom 1 (721:216) */}
            <div
              className="flex flex-col gap-[18px] items-center overflow-clip relative shrink-0"
              data-node-id="721:216"
              data-name="Kolom 1"
            >
              <div
                onClick={() => setLightboxImage("/templates/navy_elegant/gallery-1.png")}
                className="bg-gradient-to-b from-[#dbe0eb] to-[#c2ccde] h-[375px] overflow-clip relative rounded-[15px] shrink-0 w-[247.5px] cursor-pointer group"
                data-node-id="721:217"
                data-name="Foto · Galeri 1"
              >
                <div
                  className="absolute h-[441px] left-0 top-0 w-[247.5px]"
                  data-node-id="721:220"
                >
                  <img
                    alt="Galeri 1"
                    className="absolute inset-0 max-w-none object-cover pointer-events-none size-full group-hover:scale-105 transition-transform duration-300"
                    src="/templates/navy_elegant/gallery-1.png"
                  />
                </div>
              </div>
              <div
                onClick={() => setLightboxImage("/templates/navy_elegant/gallery-2.png")}
                className="bg-gradient-to-b from-[#dbe0eb] to-[#c2ccde] h-[285px] overflow-clip relative rounded-[15px] shrink-0 w-[247.5px] cursor-pointer group"
                data-node-id="721:221"
                data-name="Foto · Galeri 2"
              >
                <div
                  className="absolute h-[331.5px] left-[-1.5px] top-[-16.5px] w-[250.5px]"
                  data-node-id="721:224"
                >
                  <img
                    alt="Galeri 2"
                    className="absolute inset-0 max-w-none object-cover pointer-events-none size-full group-hover:scale-105 transition-transform duration-300"
                    src="/templates/navy_elegant/gallery-2.png"
                  />
                </div>
              </div>
            </div>

            {/* Kolom 2 (721:225) */}
            <div
              className="flex flex-col gap-[18px] items-center overflow-clip pt-[66px] relative shrink-0"
              data-node-id="721:225"
              data-name="Kolom 2"
            >
              <div
                onClick={() => setLightboxImage("/templates/navy_elegant/gallery-3.png")}
                className="bg-gradient-to-b from-[#dbe0eb] to-[#c2ccde] h-[285px] overflow-clip relative rounded-[15px] shrink-0 w-[247.5px] cursor-pointer group"
                data-node-id="721:226"
                data-name="Foto · Galeri 3"
              >
                <div
                  className="absolute h-[309px] left-0 top-[-24px] w-[247.5px]"
                  data-node-id="721:229"
                >
                  <img
                    alt="Galeri 3"
                    className="absolute inset-0 max-w-none object-cover pointer-events-none size-full group-hover:scale-105 transition-transform duration-300"
                    src="/templates/navy_elegant/gallery-3.png"
                  />
                </div>
              </div>
              <div
                onClick={() => setLightboxImage("/templates/navy_elegant/gallery-4.png")}
                className="bg-gradient-to-b from-[#dbe0eb] to-[#c2ccde] h-[375px] overflow-clip relative rounded-[15px] shrink-0 w-[247.5px] cursor-pointer group"
                data-node-id="721:230"
                data-name="Foto · Galeri 4"
              >
                <div
                  className="absolute h-[408px] left-[-48px] top-[-33px] w-[307.5px]"
                  data-node-id="721:233"
                >
                  <img
                    alt="Galeri 4"
                    className="absolute inset-0 max-w-none object-cover pointer-events-none size-full group-hover:scale-105 transition-transform duration-300"
                    src="/templates/navy_elegant/gallery-4.png"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Foto Galeri 5 Wide (721:234) */}
          <div
            onClick={() => setLightboxImage("/templates/navy_elegant/gallery-5.png")}
            className="bg-gradient-to-b from-[#dbe0eb] to-[#c2ccde] h-[315px] overflow-clip relative rounded-[15px] shrink-0 w-[513px] cursor-pointer group"
            data-node-id="721:234"
            data-name="Foto · Galeri 5"
          >
            <div
              className="absolute h-[349.5px] left-[-6px] top-0 w-[525px]"
              data-node-id="721:237"
            >
              <img
                alt="Galeri 5"
                className="absolute inset-0 max-w-none object-cover pointer-events-none size-full group-hover:scale-105 transition-transform duration-300"
                src="/templates/navy_elegant/gallery-5.png"
              />
            </div>
          </div>
        </section>

        {/* ===================================================================
            7. HADIAH & RSVP SECTION (721:238 - 585 x 1158)
        =================================================================== */}
        <section
          className="bg-gradient-to-b from-[#1b2442] to-[#222b4b] flex flex-col gap-[33px] items-center overflow-clip pb-[114px] pt-[108px] px-[48px] relative shrink-0 w-[585px]"
          data-node-id="721:238"
          data-name="Hadiah & RSVP"
        >
          <p
            className="font-normal leading-[normal] relative shrink-0 text-[#cfd0d3] text-[16.5px] text-center tracking-[5.28px] whitespace-nowrap"
            style={{ fontFamily: NAVY_ELEGANT_FONTS.cinzel }}
            data-node-id="721:239"
          >
            HADIAH PERNIKAHAN
          </p>
          <p
            className="font-medium leading-[1.5] relative shrink-0 text-[27px] text-[rgba(255,255,255,0.9)] text-center w-[450px]"
            style={{ fontFamily: NAVY_ELEGANT_FONTS.cormorant }}
            data-node-id="721:240"
          >
            Doa restu Anda adalah hadiah terindah. Bila ingin memberi tanda kasih, dapat melalui:
          </p>
          <div
            className="bg-[rgba(255,255,255,0.06)] border-[1.5px] border-[rgba(207,208,211,0.6)] border-solid flex flex-col gap-[9px] h-[225px] items-start leading-[normal] overflow-clip px-[39px] py-[36px] relative rounded-[24px] shrink-0 w-[477px] whitespace-nowrap"
            data-node-id="721:241"
            data-name="Kartu Rekening"
          >
            <p
              className="font-bold relative shrink-0 text-[#bed0e6] text-[19.5px] tracking-[3.9px]"
              style={{ fontFamily: NAVY_ELEGANT_FONTS.cinzel }}
              data-node-id="721:242"
            >
              BANK NAMA
            </p>
            <p
              className="font-normal relative shrink-0 text-[33px] text-white tracking-[2.64px]"
              style={{ fontFamily: NAVY_ELEGANT_FONTS.cinzel }}
              data-node-id="721:243"
            >
              0000 0000 0000
            </p>
            <p
              className="font-semibold relative shrink-0 text-[#cfd0d3] text-[24px]"
              style={{ fontFamily: NAVY_ELEGANT_FONTS.cormorant }}
              data-node-id="721:244"
            >
              a.n. Felicia
            </p>
          </div>
          <button
            type="button"
            onClick={handleCopyAccount}
            className="border-[1.5px] border-[rgba(207,208,211,0.7)] border-solid hover:bg-white/10 transition-colors cursor-pointer flex items-center justify-center overflow-clip px-[45px] py-[19.5px] relative rounded-[12px] shrink-0"
            data-node-id="721:245"
            data-name="Button · SALIN NOMOR"
          >
            <span
              className="font-bold leading-[normal] relative shrink-0 text-[16.5px] text-center text-white tracking-[2.64px] whitespace-nowrap"
              style={{ fontFamily: NAVY_ELEGANT_FONTS.cinzel }}
              data-node-id="721:246"
            >
              {copiedAccount ? "NOMOR TERSALIN ✓" : "SALIN NOMOR"}
            </span>
          </button>

          <div
            className="h-[9px] relative shrink-0 w-[159px]"
            data-node-id="721:247"
            data-name="Pembatas"
          >
            <img
              alt=""
              className="absolute block inset-0 max-w-none size-full"
              src="/templates/navy_elegant/pembatas-light.svg"
            />
          </div>

          <p
            className="font-normal leading-[normal] relative shrink-0 text-[#cfd0d3] text-[16.5px] text-center tracking-[5.28px] whitespace-nowrap"
            style={{ fontFamily: NAVY_ELEGANT_FONTS.cinzel }}
            data-node-id="721:251"
          >
            KONFIRMASI KEHADIRAN
          </p>

          <form
            onSubmit={handleRsvpSubmit}
            className="w-full flex flex-col gap-[33px] items-center"
          >
            <div
              className="bg-[rgba(255,255,255,0.08)] border-[1.5px] border-[rgba(207,208,211,0.5)] border-solid flex h-[78px] items-center overflow-clip px-[27px] relative rounded-[15px] shrink-0 w-full"
              data-node-id="721:252"
              data-name="Input Nama"
            >
              <input
                type="text"
                value={rsvpName}
                onChange={(e) => setRsvpName(e.target.value)}
                placeholder="Nama lengkap Anda"
                className="w-full bg-transparent outline-none font-normal italic leading-[normal] text-[24px] text-white placeholder:text-[rgba(207,208,211,0.8)]"
                style={{ fontFamily: NAVY_ELEGANT_FONTS.cormorant }}
                data-node-id="721:253"
              />
            </div>

            <div
              className="flex gap-[15px] items-center overflow-clip relative shrink-0"
              data-node-id="721:254"
              data-name="Pilihan Kehadiran"
            >
              <button
                type="button"
                onClick={() => setRsvpStatus("Hadir")}
                className={`border-[1.5px] border-solid flex items-start overflow-clip px-[39px] py-[18px] relative rounded-[36px] shrink-0 transition-colors cursor-pointer ${
                  rsvpStatus === "Hadir"
                    ? "bg-[#bed0e6] border-[#bed0e6] text-[#1b2442]"
                    : "bg-transparent border-[rgba(207,208,211,0.6)] text-white"
                }`}
                data-node-id="721:255"
                data-name="Pill · Hadir"
              >
                <span
                  className="font-semibold leading-[normal] relative shrink-0 text-[24px] text-center whitespace-nowrap"
                  style={{ fontFamily: NAVY_ELEGANT_FONTS.cormorant }}
                  data-node-id="721:256"
                >
                  Hadir
                </span>
              </button>

              <button
                type="button"
                onClick={() => setRsvpStatus("Tidak Hadir")}
                className={`border-[1.5px] border-solid flex items-start overflow-clip px-[39px] py-[18px] relative rounded-[36px] shrink-0 transition-colors cursor-pointer ${
                  rsvpStatus === "Tidak Hadir"
                    ? "bg-[#bed0e6] border-[#bed0e6] text-[#1b2442]"
                    : "bg-transparent border-[rgba(207,208,211,0.6)] text-white"
                }`}
                data-node-id="721:257"
                data-name="Pill · Tidak Hadir"
              >
                <span
                  className="font-semibold leading-[normal] relative shrink-0 text-[24px] text-center whitespace-nowrap"
                  style={{ fontFamily: NAVY_ELEGANT_FONTS.cormorant }}
                  data-node-id="721:258"
                >
                  Tidak Hadir
                </span>
              </button>
            </div>

            <button
              type="submit"
              className="bg-white hover:bg-[#eef1f6] active:scale-[0.98] transition-all cursor-pointer flex items-center justify-center overflow-clip px-[45px] py-[19.5px] relative rounded-[12px] shrink-0"
              data-node-id="721:259"
              data-name="Button · KIRIM KONFIRMASI"
            >
              <span
                className="font-bold leading-[normal] relative shrink-0 text-[#222b4b] text-[16.5px] text-center tracking-[2.64px] whitespace-nowrap"
                style={{ fontFamily: NAVY_ELEGANT_FONTS.cinzel }}
                data-node-id="721:260"
              >
                {rsvpSubmitted ? "KONFIRMASI TERKIRIM ✓" : "KIRIM KONFIRMASI"}
              </span>
            </button>
          </form>
        </section>

        {/* ===================================================================
            8. PENUTUP SECTION (721:261 - 585 x 832)
        =================================================================== */}
        <footer
          className="bg-white flex flex-col gap-[30px] items-center overflow-clip px-[48px] py-[108px] relative shrink-0 w-[585px]"
          data-node-id="721:261"
          data-name="Penutup"
        >
          <div
            className="bg-gradient-to-b from-[#dbe0eb] to-[#c2ccde] overflow-clip relative rounded-[172.5px] shrink-0 size-[345px]"
            data-node-id="721:262"
            data-name="Foto · Penutup"
          >
            <div
              className="absolute h-[616.5px] left-[-1.5px] top-[-195px] w-[346.5px]"
              data-node-id="721:263"
            >
              <img
                alt={coupleNames}
                className="absolute inset-0 max-w-none object-cover pointer-events-none size-full"
                src="/templates/navy_elegant/closing-photo.png"
              />
            </div>
          </div>
          <p
            className="font-normal italic leading-[normal] relative shrink-0 text-[#222b4b] text-[57px] text-center whitespace-nowrap"
            style={{ fontFamily: NAVY_ELEGANT_FONTS.cormorant }}
            data-node-id="721:264"
          >
            Terima Kasih
          </p>
          <p
            className="font-medium leading-[1.5] relative shrink-0 text-[#353d53] text-[25.5px] text-center w-[435px]"
            style={{ fontFamily: NAVY_ELEGANT_FONTS.cormorant }}
            data-node-id="721:265"
          >
            Merupakan kehormatan bagi kami atas kehadiran dan doa restu Anda.
          </p>
          <p
            className="font-normal leading-[normal] relative shrink-0 text-[#222b4b] text-[27px] text-center tracking-[3.78px] whitespace-nowrap"
            style={{ fontFamily: NAVY_ELEGANT_FONTS.cinzel }}
            data-node-id="721:266"
          >
            {`${brideName} & ${groomName}`}
          </p>
        </footer>

        {/* Gallery Lightbox Modal */}
        {lightboxImage && (
          <div
            onClick={() => setLightboxImage(null)}
            className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-6"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-[460px] w-full bg-[#1b2442] border border-[#cfd0d3]/40 rounded-[20px] p-4 flex flex-col items-center gap-4 shadow-2xl"
            >
              <img
                src={lightboxImage}
                alt="Galeri Navy Elegant"
                className="w-full max-h-[70vh] object-contain rounded-[12px]"
              />
              <button
                type="button"
                onClick={() => setLightboxImage(null)}
                className="bg-white text-[#222b4b] px-8 py-2.5 rounded-full text-sm font-bold tracking-[2px] cursor-pointer"
                style={{ fontFamily: NAVY_ELEGANT_FONTS.cinzel }}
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

export default NavyElegantInvitation;
