"use client";

import React, { useEffect, useState } from "react";

export interface VinaInvitationProps {
  coupleNames?: string;
  brideName?: string;
  groomName?: string;
  weddingDate?: string;
  guestName?: string;
  venue?: string;
}

export const VINA_FONTS = {
  pinyon: "'Pinyon Script', cursive",
  cormorant: "'Cormorant Garamond', Georgia, serif",
  poppins: "'Poppins', sans-serif",
};

export const VINA_PALETTE = {
  bgCream: "#FBF7F0",
  bgSand: "#F2EADD",
  bgCard: "#FFFDF9",
  borderGold: "#CDB08A",
  accentGold: "#CDB08A",
  primaryBrown: "#6B5A45",
  textDark: "#4A3D2F",
  textMuted: "#9A8A76",
};

export function VinaMotionStyles() {
  return (
    <style>{`
      @keyframes vinaSealFloat {
        0%, 100% { transform: translateY(0px) scale(1); }
        50% { transform: translateY(-3px) scale(1.015); }
      }
      @keyframes vinaArchGlow {
        0%, 100% { box-shadow: 0 0 0 0 rgba(205, 176, 138, 0); }
        50% { box-shadow: 0 10px 28px -8px rgba(107, 90, 69, 0.14); }
      }
      @keyframes vinaCardReveal {
        0% { opacity: 0; transform: translateY(14px); }
        100% { opacity: 1; transform: translateY(0px); }
      }
      @keyframes vinaPulseRing {
        0%, 100% { transform: scale(1); opacity: 0.7; }
        50% { transform: scale(1.06); opacity: 1; }
      }
      .vina-seal-float {
        animation: vinaSealFloat 4.8s ease-in-out infinite;
      }
      .vina-arch-glow {
        animation: vinaArchGlow 5.6s ease-in-out infinite;
      }
      .vina-card-reveal {
        animation: vinaCardReveal 0.75s cubic-bezier(0.22, 1, 0.36, 1) both;
      }
      .vina-pulse-ring {
        animation: vinaPulseRing 2.2s ease-in-out infinite;
      }
    `}</style>
  );
}

export function VinaInvitation({
  coupleNames = "Fadli & Vina",
  brideName = "Vina",
  groomName = "Fadli",
  weddingDate = "Sabtu, 14 Agustus 2027",
  guestName = "Tamu Undangan",
  venue = "Gedung Serbaguna Sabuga, Jl. Tamansari No. 73, Kota Bandung",
}: VinaInvitationProps) {
  // Cover states matching Figma prototype 1a Cover (31:3) -> 1b Cover (terbuka) (31:24) -> 2 Undangan (31:45)
  const [coverStage, setCoverStage] = useState<"closed" | "opening" | "opened">("closed");

  // Interactive RSVP state (Section 8 - 31:118)
  const [rsvpName, setRsvpName] = useState("");
  const [rsvpStatus, setRsvpStatus] = useState<"Hadir" | "Tidak bisa" | "Belum pasti">("Hadir");
  const [rsvpGuests, setRsvpGuests] = useState("Jumlah tamu: 1 orang");
  const [rsvpMessage, setRsvpMessage] = useState("");
  const [rsvpSubmitted, setRsvpSubmitted] = useState(false);

  // Interactive Gallery Lightbox (Section 7 - 31:105)
  const [lightboxItem, setLightboxItem] = useState<{ symbol: string; label: string; image: string } | null>(null);

  // Interactive Personal Message Recorder (Section 9 - 31:136)
  const [recordMode, setRecordMode] = useState<"idle" | "audio" | "video">("idle");
  const [isRecording, setIsRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [recordedSaved, setRecordedSaved] = useState<"audio" | "video" | null>(null);

  // Calendar saved notice
  const [calendarSaved, setCalendarSaved] = useState(false);

  useEffect(() => {
    if (!isRecording) return;
    const timer = setInterval(() => {
      setRecordSeconds((prev) => {
        if (prev >= 10) {
          setIsRecording(false);
          if (recordMode === "audio" || recordMode === "video") {
            setRecordedSaved(recordMode);
          }
          return 10;
        }
        return prev + 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [isRecording, recordMode]);

  const handleOpenCover = () => {
    if (coverStage !== "closed") return;
    // Stage 1 -> Stage 2 ("1b Cover (terbuka)" 31:24: doorL slides to -220px, doorR slides to 440px, content opacity -> 0)
    setCoverStage("opening");
    setTimeout(() => {
      setCoverStage("opened");
    }, 950);
  };

  const handleSaveCalendar = () => {
    setCalendarSaved(true);
    const title = encodeURIComponent(`The Wedding of ${groomName} & ${brideName}`);
    const details = encodeURIComponent(`Pernikahan ${groomName} & ${brideName} di ${venue}`);
    const location = encodeURIComponent(venue);
    window.open(
      `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&details=${details}&location=${location}&dates=20270814T020000Z/20270814T070000Z`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  const handleOpenMaps = () => {
    window.open(
      `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(venue)}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  const handleRsvpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setRsvpSubmitted(true);
  };

  const handleToggleRecord = (type: "audio" | "video") => {
    if (isRecording && recordMode === type) {
      setIsRecording(false);
      setRecordedSaved(type);
      return;
    }
    setRecordedSaved(null);
    setRecordMode(type);
    setRecordSeconds(0);
    setIsRecording(true);
  };

  const initials = `${groomName.charAt(0).toUpperCase()}&${brideName.charAt(0).toUpperCase()}`;

  return (
    <div className="w-full min-h-screen bg-[#e9dfd0] flex justify-center items-start overflow-x-hidden select-none">
      <VinaMotionStyles />

      {/* Mobile Viewport Container (Exact 440px Figma Width) */}
      <div
        className="relative w-full max-w-[440px] bg-[#fbf7f0] shadow-2xl overflow-hidden"
        style={{ minHeight: coverStage !== "opened" ? "900px" : "4907px" }}
      >
        {/* =====================================================================
            1a Cover (31:3) & 1b Cover (terbuka) (31:24)
            Double-Door Split Reveal Overlay
        ===================================================================== */}
        {coverStage !== "opened" && (
          <div
            className="fixed sm:absolute inset-0 z-40 w-full max-w-[440px] h-[900px] mx-auto overflow-hidden"
            style={{
              backgroundColor: coverStage === "opening" ? "#f2eadd" : "#fbf7f0",
              transition: "background-color 700ms ease-in-out",
            }}
            data-node-id={coverStage === "closed" ? "31:3" : "31:24"}
            data-name={coverStage === "closed" ? "1a Cover" : "1b Cover (terbuka)"}
          >
            {/* Left Door (doorL: 31:4 -> 31:25, x: 0 -> -220, w: 220, h: 900) */}
            <div
              className="absolute top-0 h-[900px] w-1/2 max-w-[220px] bg-[#fbf7f0]"
              style={{
                left: coverStage === "opening" ? "-220px" : "0px",
                borderRight: coverStage === "opening" ? "1px solid rgba(205, 176, 138, 0.35)" : "none",
                boxShadow: coverStage === "opening" ? "8px 0 24px rgba(74, 61, 47, 0.12)" : "none",
                transition: "left 880ms cubic-bezier(0.65, 0, 0.35, 1), box-shadow 880ms ease",
              }}
              data-node-id="31:4"
              data-name="doorL"
            />

            {/* Right Door (doorR: 31:5 -> 31:26, x: 220 -> 440, w: 220, h: 900) */}
            <div
              className="absolute top-0 h-[900px] w-1/2 max-w-[220px] bg-[#fbf7f0]"
              style={{
                left: coverStage === "opening" ? "440px" : "220px",
                borderLeft: coverStage === "opening" ? "1px solid rgba(205, 176, 138, 0.35)" : "none",
                boxShadow: coverStage === "opening" ? "-8px 0 24px rgba(74, 61, 47, 0.12)" : "none",
                transition: "left 880ms cubic-bezier(0.65, 0, 0.35, 1), boxShadow 880ms ease",
              }}
              data-node-id="31:5"
              data-name="doorR"
            />

            {/* Cover Content (content: 31:6 -> 31:27, opacity: 1 -> 0) */}
            <div
              className="absolute left-0 top-0 w-full h-[900px] flex flex-col gap-[8px] items-center justify-center overflow-clip"
              style={{
                opacity: coverStage === "opening" ? 0 : 1,
                transform: coverStage === "opening" ? "scale(0.96)" : "scale(1)",
                transition: "opacity 520ms ease-out, transform 680ms ease-out",
              }}
              data-node-id="31:6"
              data-name="content"
            >
              {/* Arch (31:7 - w: 232, h: 292, p: 9px, border #cdb08a, rounded-tl/tr 115px) */}
              <div
                className="border border-[#cdb08a] border-solid flex flex-col items-center overflow-clip p-[9px] relative rounded-tl-[115px] rounded-tr-[115px] shrink-0 vina-arch-glow"
                data-node-id="31:7"
                data-name="arch"
              >
                {/* Arch Inner (31:8 - w: 212, h: 272, bg #f2eadd, rounded-tl/tr 106px) */}
                <div
                  className="bg-[#f2eadd] flex flex-col w-[212px] h-[272px] items-center justify-center overflow-clip relative rounded-tl-[106px] rounded-tr-[106px] shrink-0"
                  data-node-id="31:8"
                  data-name="archInner"
                >
                  {/* Seal (31:9 - size 132px, rounded 99px, border #cdb08a) */}
                  <div
                    className="border border-[#cdb08a] border-solid flex flex-col items-center justify-center overflow-clip relative rounded-[99px] shrink-0 size-[132px] vina-seal-float"
                    data-node-id="31:9"
                    data-name="seal"
                  >
                    <p
                      className="leading-[normal] not-italic relative shrink-0 text-[#cdb08a] text-[44px] text-center whitespace-nowrap"
                      style={{ fontFamily: VINA_FONTS.pinyon }}
                      data-node-id="31:10"
                    >
                      {initials}
                    </p>
                  </div>
                </div>
              </div>

              {/* Spacer (31:11 - w: 10, h: 14) */}
              <div className="h-[14px] w-[10px] shrink-0" data-node-id="31:11" data-name="spacer" />

              {/* The wedding of (31:12) */}
              <p
                className="leading-[normal] min-w-full not-italic relative shrink-0 text-[#cdb08a] text-[11px] text-center tracking-[4.4px] uppercase"
                style={{ fontFamily: VINA_FONTS.poppins, fontWeight: 400 }}
                data-node-id="31:12"
              >
                The wedding of
              </p>

              {/* Nama (31:13 - Fadli & Vina) */}
              <div
                className="flex gap-[10px] items-center justify-center leading-[normal] not-italic overflow-clip relative shrink-0 text-[52px] text-center whitespace-nowrap"
                style={{ fontFamily: VINA_FONTS.pinyon }}
                data-node-id="31:13"
                data-name="nama"
              >
                <p className="relative shrink-0 text-[#6b5a45]" data-node-id="31:14">
                  {groomName}
                </p>
                <p className="relative shrink-0 text-[#cdb08a]" data-node-id="31:15">
                  &amp;
                </p>
                <p className="relative shrink-0 text-[#6b5a45]" data-node-id="31:16">
                  {brideName}
                </p>
              </div>

              {/* Date (31:17 - Sabtu, 14 Agustus 2027) */}
              <p
                className="font-normal italic leading-[normal] min-w-full relative shrink-0 text-[#4a3d2f] text-[18px] text-center"
                style={{ fontFamily: VINA_FONTS.cormorant }}
                data-node-id="31:17"
              >
                {weddingDate}
              </p>

              {/* Divider (31:18 - w: 56px, h: 1px, bg #cdb08a) */}
              <div className="bg-[#cdb08a] h-px w-[56px] relative shrink-0" data-node-id="31:18" data-name="divider" />

              {/* Kepada Yth (31:19) */}
              <p
                className="leading-[normal] min-w-full not-italic relative shrink-0 text-[#4a3d2f] text-[12px] text-center"
                style={{ fontFamily: VINA_FONTS.poppins, fontWeight: 400 }}
                data-node-id="31:19"
              >
                Kepada Yth. Bapak/Ibu/Saudara/i
              </p>

              {/* Guest Name (31:20 - Tamu Undangan) */}
              <p
                className="font-semibold leading-[normal] min-w-full relative shrink-0 text-[#4a3d2f] text-[24px] text-center"
                style={{ fontFamily: VINA_FONTS.cormorant }}
                data-node-id="31:20"
              >
                {guestName}
              </p>

              {/* Spacer (31:21 - w: 10, h: 14) */}
              <div className="h-[14px] w-[10px] shrink-0" data-node-id="31:21" data-name="spacer" />

              {/* Button Open (31:22 - px: 28, py: 13, rounded: 99px, bg #6b5a45) */}
              <button
                type="button"
                onClick={handleOpenCover}
                className="bg-[#6b5a45] hover:bg-[#5b4b38] active:scale-[0.98] transition-all cursor-pointer flex items-center justify-center overflow-clip px-[28px] py-[13px] relative rounded-[99px] shrink-0"
                data-node-id="31:22"
                data-name="btnOpen"
              >
                <span
                  className="leading-[normal] not-italic relative shrink-0 text-[#fbf7f0] text-[14px] text-center whitespace-nowrap"
                  style={{ fontFamily: VINA_FONTS.poppins, fontWeight: 500 }}
                  data-node-id="31:23"
                >
                  Buka undangan
                </span>
              </button>
            </div>
          </div>
        )}

        {/* =====================================================================
            2 Undangan (halaman utama) (31:45)
            Width: 440px, Height: 4907px
        ===================================================================== */}
        <div
          className="bg-[#fbf7f0] flex flex-col items-center relative w-full"
          data-node-id="31:45"
          data-name="2 Undangan (halaman utama)"
        >
          {/* -------------------------------------------------------------------
              Section 2: Greeting / Opening (31:46) - y: 0, h: 553
          ------------------------------------------------------------------- */}
          <section
            className="bg-[#fbf7f0] flex flex-col gap-[14px] items-center overflow-clip px-[28px] py-[72px] relative shrink-0 w-full vina-card-reveal"
            data-node-id="31:46"
            data-name="2 Greeting / Opening"
          >
            <p
              className="font-normal italic leading-[28px] min-w-full relative shrink-0 text-[#4a3d2f] text-[18px] text-center"
              style={{ fontFamily: VINA_FONTS.cormorant }}
              data-node-id="31:47"
            >
              “Dan di antara tanda-tanda kebesaran-Nya ialah Dia menciptakan pasangan-pasangan untukmu dari jenismu sendiri.”
            </p>
            <p
              className="leading-[normal] min-w-full not-italic relative shrink-0 text-[#cdb08a] text-[11px] text-center tracking-[1px]"
              style={{ fontFamily: VINA_FONTS.poppins, fontWeight: 400 }}
              data-node-id="31:48"
            >
              QS. Ar-Rum: 21
            </p>
            <div className="bg-[#cdb08a] h-px relative shrink-0 w-[56px]" data-node-id="31:49" data-name="divider" />
            <p
              className="font-normal leading-[normal] min-w-full relative shrink-0 text-[#6b5a45] text-[28px] text-center"
              style={{ fontFamily: VINA_FONTS.cormorant }}
              dir="auto"
              data-node-id="31:50"
            >
              بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيم
            </p>
            <p
              className="font-semibold leading-[28px] min-w-full relative shrink-0 text-[#4a3d2f] text-[22px] text-center"
              style={{ fontFamily: VINA_FONTS.cormorant }}
              data-node-id="31:51"
            >
              Assalamu’alaikum Warahmatullahi Wabarakatuh
            </p>
            <p
              className="leading-[normal] min-w-full not-italic relative shrink-0 text-[#4a3d2f] text-[12px] text-center"
              style={{ fontFamily: VINA_FONTS.poppins, fontWeight: 400 }}
              data-node-id="31:52"
            >
              Kepada Yth. Bapak/Ibu/Saudara/i
            </p>
            <p
              className="font-semibold leading-[normal] min-w-full relative shrink-0 text-[#4a3d2f] text-[24px] text-center"
              style={{ fontFamily: VINA_FONTS.cormorant }}
              data-node-id="31:53"
            >
              {guestName}
            </p>
            <p
              className="leading-[24px] min-w-full not-italic relative shrink-0 text-[#4a3d2f] text-[14px] text-center"
              style={{ fontFamily: VINA_FONTS.poppins, fontWeight: 400 }}
              data-node-id="31:54"
            >
              Dengan memohon rahmat dan rida Allah SWT, kami bermaksud mengundang Anda untuk menghadiri acara pernikahan kami.
            </p>
          </section>

          {/* -------------------------------------------------------------------
              Section 3: Event Introduction (31:55) - y: 553, h: 663
          ------------------------------------------------------------------- */}
          <section
            className="bg-[#f2eadd] flex flex-col gap-[14px] items-center overflow-clip px-[28px] py-[72px] relative shrink-0 w-full"
            data-node-id="31:55"
            data-name="3 Event Introduction"
          >
            <p
              className="leading-[normal] not-italic relative shrink-0 text-[#6b5a45] text-[44px] text-center w-full"
              style={{ fontFamily: VINA_FONTS.pinyon }}
              data-node-id="31:56"
            >
              Dua Hati, Satu Langkah
            </p>
            <p
              className="leading-[24px] not-italic relative shrink-0 text-[#4a3d2f] text-[14px] text-center w-full"
              style={{ fontFamily: VINA_FONTS.poppins, fontWeight: 400 }}
              data-node-id="31:57"
            >
              Setelah bertahun-tahun saling menguatkan, kami memutuskan melangkah ke jenjang pernikahan. Hadirlah di hari bahagia kami dan sertakan doa terbaik Anda.
            </p>
            <div
              className="bg-[#fffdf9] border border-[#cdb08a] border-solid flex flex-col gap-[6px] items-center overflow-clip px-[22px] py-[26px] relative rounded-[14px] shrink-0 w-full"
              data-node-id="31:58"
              data-name="Mempelai"
            >
              <p
                className="leading-[normal] min-w-full not-italic relative shrink-0 text-[#6b5a45] text-[44px] text-center"
                style={{ fontFamily: VINA_FONTS.pinyon }}
                data-node-id="31:59"
              >
                {groomName}
              </p>
              <p
                className="font-semibold leading-[normal] min-w-full relative shrink-0 text-[#4a3d2f] text-[20px] text-center"
                style={{ fontFamily: VINA_FONTS.cormorant }}
                data-node-id="31:60"
              >
                Muhammad Fadli, S.Kom.
              </p>
              <p
                className="leading-[normal] min-w-full not-italic relative shrink-0 text-[#4a3d2f] text-[12px] text-center"
                style={{ fontFamily: VINA_FONTS.poppins, fontWeight: 400 }}
                data-node-id="31:61"
              >
                Putra pertama Bapak H. Ahmad Syarif &amp; Ibu Hj. Nurlaila
              </p>
              <div className="bg-[#cdb08a] h-px relative shrink-0 w-[56px]" data-node-id="31:62" data-name="divider" />
              <p
                className="leading-[normal] min-w-full not-italic relative shrink-0 text-[#6b5a45] text-[44px] text-center"
                style={{ fontFamily: VINA_FONTS.pinyon }}
                data-node-id="31:63"
              >
                {brideName}
              </p>
              <p
                className="font-semibold leading-[normal] min-w-full relative shrink-0 text-[#4a3d2f] text-[20px] text-center"
                style={{ fontFamily: VINA_FONTS.cormorant }}
                data-node-id="31:64"
              >
                Vina Aulia Rahma, S.Psi.
              </p>
              <p
                className="leading-[normal] min-w-full not-italic relative shrink-0 text-[#4a3d2f] text-[12px] text-center"
                style={{ fontFamily: VINA_FONTS.poppins, fontWeight: 400 }}
                data-node-id="31:65"
              >
                Putri kedua Bapak Budi Santoso &amp; Ibu Rina Marlina
              </p>
            </div>
          </section>

          {/* -------------------------------------------------------------------
              Section 4: Event Details (31:66) - y: 1216, h: 630
          ------------------------------------------------------------------- */}
          <section
            className="bg-[#fbf7f0] flex flex-col gap-[14px] items-center overflow-clip px-[28px] py-[72px] relative shrink-0 w-full"
            data-node-id="31:66"
            data-name="4 Event Details"
          >
            <p
              className="leading-[normal] min-w-full not-italic relative shrink-0 text-[#6b5a45] text-[44px] text-center"
              style={{ fontFamily: VINA_FONTS.pinyon }}
              data-node-id="31:67"
            >
              Save the Date
            </p>
            <p
              className="leading-[24px] min-w-full not-italic relative shrink-0 text-[#4a3d2f] text-[14px] text-center"
              style={{ fontFamily: VINA_FONTS.poppins, fontWeight: 400 }}
              data-node-id="31:68"
            >
              {weddingDate}
            </p>

            {/* Akad Nikah Card (31:69) */}
            <div
              className="bg-[#fffdf9] border border-[#cdb08a] border-solid flex flex-col gap-[4px] items-start leading-[normal] overflow-clip px-[22px] py-[24px] relative rounded-[14px] shrink-0 w-full"
              data-node-id="31:69"
              data-name="card"
            >
              <p
                className="font-semibold relative shrink-0 text-[#4a3d2f] text-[26px] w-full"
                style={{ fontFamily: VINA_FONTS.cormorant }}
                data-node-id="31:70"
              >
                Akad Nikah
              </p>
              <p
                className="not-italic relative shrink-0 text-[#6b5a45] text-[13px] w-full"
                style={{ fontFamily: VINA_FONTS.poppins, fontWeight: 500 }}
                data-node-id="31:71"
              >
                09:00 – 10:00 WIB
              </p>
              <p
                className="not-italic relative shrink-0 text-[#4a3d2f] text-[13px] w-full"
                style={{ fontFamily: VINA_FONTS.poppins, fontWeight: 400 }}
                data-node-id="31:72"
              >
                Masjid Raya Al-Falah
              </p>
              <p
                className="not-italic relative shrink-0 text-[#4a3d2f] text-[12px] w-full"
                style={{ fontFamily: VINA_FONTS.poppins, fontWeight: 400 }}
                data-node-id="31:73"
              >
                Jl. Merdeka No. 12, Kota Bandung
              </p>
            </div>

            {/* Resepsi Card (31:74) */}
            <div
              className="bg-[#fffdf9] border border-[#cdb08a] border-solid flex flex-col gap-[4px] items-start leading-[normal] overflow-clip px-[22px] py-[24px] relative rounded-[14px] shrink-0 w-full"
              data-node-id="31:74"
              data-name="card"
            >
              <p
                className="font-semibold relative shrink-0 text-[#4a3d2f] text-[26px] w-full"
                style={{ fontFamily: VINA_FONTS.cormorant }}
                data-node-id="31:75"
              >
                Resepsi
              </p>
              <p
                className="not-italic relative shrink-0 text-[#6b5a45] text-[13px] w-full"
                style={{ fontFamily: VINA_FONTS.poppins, fontWeight: 500 }}
                data-node-id="31:76"
              >
                11:00 – 14:00 WIB
              </p>
              <p
                className="not-italic relative shrink-0 text-[#4a3d2f] text-[13px] w-full"
                style={{ fontFamily: VINA_FONTS.poppins, fontWeight: 400 }}
                data-node-id="31:77"
              >
                Gedung Serbaguna Sabuga
              </p>
              <p
                className="not-italic relative shrink-0 text-[#4a3d2f] text-[12px] w-full"
                style={{ fontFamily: VINA_FONTS.poppins, fontWeight: 400 }}
                data-node-id="31:78"
              >
                Jl. Tamansari No. 73, Kota Bandung
              </p>
            </div>

            {/* Button Simpan di Kalender (31:79) */}
            <button
              type="button"
              onClick={handleSaveCalendar}
              className="border border-[#cdb08a] border-solid hover:bg-[#f2eadd] active:scale-[0.98] transition-all cursor-pointer flex items-center justify-center overflow-clip px-[28px] py-[13px] relative rounded-[99px] shrink-0"
              data-node-id="31:79"
              data-name="btnKalender"
            >
              <span
                className="leading-[normal] not-italic relative shrink-0 text-[#6b5a45] text-[14px] text-center whitespace-nowrap"
                style={{ fontFamily: VINA_FONTS.poppins, fontWeight: 500 }}
                data-node-id="31:80"
              >
                {calendarSaved ? "Tersimpan di kalender ✓" : "Simpan di kalender"}
              </span>
            </button>
          </section>

          {/* -------------------------------------------------------------------
              Section 5: Event Agenda (opsional) (31:81) - y: 1846, h: 499
          ------------------------------------------------------------------- */}
          <section
            className="bg-[#f2eadd] flex flex-col gap-[14px] items-center leading-[normal] not-italic overflow-clip px-[28px] py-[72px] relative shrink-0 w-full"
            data-node-id="31:81"
            data-name="5 Event Agenda (opsional)"
          >
            <p
              className="relative shrink-0 text-[#6b5a45] text-[44px] text-center w-full"
              style={{ fontFamily: VINA_FONTS.pinyon }}
              data-node-id="31:82"
            >
              Susunan Acara
            </p>
            {[
              { id: "31:83", timeId: "31:84", textId: "31:85", time: "08:30", title: "Tamu dan keluarga tiba" },
              { id: "31:86", timeId: "31:87", textId: "31:88", time: "09:00", title: "Akad nikah" },
              { id: "31:89", timeId: "31:90", textId: "31:91", time: "11:00", title: "Resepsi dibuka" },
              { id: "31:92", timeId: "31:93", textId: "31:94", time: "12:00", title: "Makan siang bersama" },
              { id: "31:95", timeId: "31:96", textId: "31:97", time: "14:00", title: "Acara selesai" },
            ].map((item) => (
              <div
                key={item.id}
                className="bg-[#fffdf9] border border-[#cdb08a] border-solid flex gap-[16px] items-center overflow-clip px-[22px] py-[12px] relative rounded-[10px] shrink-0 text-[13px] w-full"
                data-node-id={item.id}
                data-name="agenda"
              >
                <p
                  className="relative shrink-0 text-[#6b5a45] text-center whitespace-nowrap"
                  style={{ fontFamily: VINA_FONTS.poppins, fontWeight: 500 }}
                  data-node-id={item.timeId}
                >
                  {item.time}
                </p>
                <p
                  className="flex-1 min-w-px relative text-[#4a3d2f]"
                  style={{ fontFamily: VINA_FONTS.poppins, fontWeight: 400 }}
                  data-node-id={item.textId}
                >
                  {item.title}
                </p>
              </div>
            ))}
          </section>

          {/* -------------------------------------------------------------------
              Section 6: Location / Map (31:98) - y: 2345, h: 526
          ------------------------------------------------------------------- */}
          <section
            className="bg-[#fbf7f0] flex flex-col gap-[14px] items-center overflow-clip px-[28px] py-[72px] relative shrink-0 w-full"
            data-node-id="31:98"
            data-name="6 Location / Map"
          >
            <p
              className="leading-[normal] min-w-full not-italic relative shrink-0 text-[#6b5a45] text-[44px] text-center"
              style={{ fontFamily: VINA_FONTS.pinyon }}
              data-node-id="31:99"
            >
              Lokasi
            </p>
            <p
              className="leading-[24px] min-w-full not-italic relative shrink-0 text-[#4a3d2f] text-[14px] text-center"
              style={{ fontFamily: VINA_FONTS.poppins, fontWeight: 400 }}
              data-node-id="31:100"
            >
              {venue}
            </p>
            <div
              onClick={handleOpenMaps}
              className="bg-[#f2eadd] border border-[#cdb08a] border-solid flex flex-col items-center justify-center min-h-[190px] overflow-clip relative rounded-[14px] shrink-0 w-full cursor-pointer group"
              data-node-id="31:101"
              data-name="peta (placeholder)"
            >
              <p
                className="font-semibold leading-[normal] relative shrink-0 text-[#6b5a45] group-hover:scale-105 transition-transform text-[20px] text-center w-full"
                style={{ fontFamily: VINA_FONTS.cormorant }}
                data-node-id="31:102"
              >
                Peta lokasi
              </p>
            </div>
            <button
              type="button"
              onClick={handleOpenMaps}
              className="bg-[#6b5a45] hover:bg-[#5b4b38] active:scale-[0.98] transition-all cursor-pointer flex items-center justify-center overflow-clip px-[28px] py-[13px] relative rounded-[99px] shrink-0"
              data-node-id="31:103"
              data-name="btnMaps"
            >
              <span
                className="leading-[normal] not-italic relative shrink-0 text-[#fbf7f0] text-[14px] text-center whitespace-nowrap"
                style={{ fontFamily: VINA_FONTS.poppins, fontWeight: 500 }}
                data-node-id="31:104"
              >
                Buka Google Maps
              </span>
            </button>
          </section>

          {/* -------------------------------------------------------------------
              Section 7: Gallery (31:105) - y: 2871, h: 763
          ------------------------------------------------------------------- */}
          <section
            className="bg-[#f2eadd] flex flex-col gap-[14px] items-center overflow-clip px-[28px] py-[72px] relative shrink-0 w-full"
            data-node-id="31:105"
            data-name="7 Gallery"
          >
            <p
              className="leading-[normal] not-italic relative shrink-0 text-[#6b5a45] text-[44px] text-center w-full"
              style={{ fontFamily: VINA_FONTS.pinyon }}
              data-node-id="31:106"
            >
              Galeri
            </p>
            <p
              className="leading-[24px] not-italic relative shrink-0 text-[#4a3d2f] text-[14px] text-center w-full"
              style={{ fontFamily: VINA_FONTS.poppins, fontWeight: 400 }}
              data-node-id="31:107"
            >
              Potret perjalanan kami, dari 2021 sampai hari ini.
            </p>

            {/* Baris Galeri 1 (31:108) */}
            <div
              className="flex gap-[10px] items-center overflow-clip relative shrink-0 w-full"
              data-node-id="31:108"
              data-name="baris galeri"
            >
              <button
                type="button"
                onClick={() =>
                  setLightboxItem({
                    symbol: groomName.charAt(0).toUpperCase(),
                    label: `Potret ${groomName} — 2021`,
                    image: "/templates/vina/gallery-1.png",
                  })
                }
                className="bg-[#fffdf9] border border-[#cdb08a] border-solid flex flex-col h-[249px] items-center justify-center overflow-clip relative rounded-[12px] shrink-0 w-[187px] hover:shadow-md transition-all cursor-pointer"
                data-node-id="31:109"
                data-name="foto"
              >
                <p
                  className="leading-[normal] not-italic relative shrink-0 text-[#cdb08a] text-[34px] text-center w-full"
                  style={{ fontFamily: VINA_FONTS.pinyon }}
                  data-node-id="31:110"
                >
                  {groomName.charAt(0).toUpperCase()}
                </p>
              </button>
              <button
                type="button"
                onClick={() =>
                  setLightboxItem({
                    symbol: "&",
                    label: "Pertemuan & Lamaran — 2024",
                    image: "/templates/vina/gallery-2.png",
                  })
                }
                className="bg-[#fffdf9] border border-[#cdb08a] border-solid flex flex-col h-[249px] items-center justify-center overflow-clip relative rounded-[12px] shrink-0 w-[187px] hover:shadow-md transition-all cursor-pointer"
                data-node-id="31:111"
                data-name="foto"
              >
                <p
                  className="leading-[normal] not-italic relative shrink-0 text-[#cdb08a] text-[34px] text-center w-full"
                  style={{ fontFamily: VINA_FONTS.pinyon }}
                  data-node-id="31:112"
                >
                  &amp;
                </p>
              </button>
            </div>

            {/* Baris Galeri 2 (31:113) */}
            <div
              className="flex gap-[10px] items-center overflow-clip relative shrink-0 w-full"
              data-node-id="31:113"
              data-name="baris galeri"
            >
              <button
                type="button"
                onClick={() =>
                  setLightboxItem({
                    symbol: brideName.charAt(0).toUpperCase(),
                    label: `Potret ${brideName} — 2025`,
                    image: "/templates/vina/gallery-3.png",
                  })
                }
                className="bg-[#fffdf9] border border-[#cdb08a] border-solid flex flex-col h-[249px] items-center justify-center overflow-clip relative rounded-[12px] shrink-0 w-[187px] hover:shadow-md transition-all cursor-pointer"
                data-node-id="31:114"
                data-name="foto"
              >
                <p
                  className="leading-[normal] not-italic relative shrink-0 text-[#cdb08a] text-[34px] text-center w-full"
                  style={{ fontFamily: VINA_FONTS.pinyon }}
                  data-node-id="31:115"
                >
                  {brideName.charAt(0).toUpperCase()}
                </p>
              </button>
              <button
                type="button"
                onClick={() =>
                  setLightboxItem({
                    symbol: "♡",
                    label: "Menuju Hari Bahagia — 2027",
                    image: "/templates/vina/gallery-4.png",
                  })
                }
                className="bg-[#fffdf9] border border-[#cdb08a] border-solid flex flex-col h-[249px] items-center justify-center overflow-clip relative rounded-[12px] shrink-0 w-[187px] hover:shadow-md transition-all cursor-pointer"
                data-node-id="31:116"
                data-name="foto"
              >
                <p
                  className="font-normal leading-[normal] relative shrink-0 text-[#cdb08a] text-[34px] text-center w-full"
                  style={{ fontFamily: VINA_FONTS.pinyon }}
                  data-node-id="31:117"
                >
                  ♡
                </p>
              </button>
            </div>
          </section>

          {/* -------------------------------------------------------------------
              Section 8: RSVP (31:118) - y: 3634, h: 576
          ------------------------------------------------------------------- */}
          <form
            onSubmit={handleRsvpSubmit}
            className="bg-[#fbf7f0] flex flex-col gap-[14px] items-center overflow-clip px-[28px] py-[72px] relative shrink-0 w-full"
            data-node-id="31:118"
            data-name="8 RSVP"
          >
            <p
              className="leading-[normal] min-w-full not-italic relative shrink-0 text-[#6b5a45] text-[44px] text-center"
              style={{ fontFamily: VINA_FONTS.pinyon }}
              data-node-id="31:119"
            >
              Konfirmasi Hadir
            </p>
            <p
              className="leading-[24px] min-w-full not-italic relative shrink-0 text-[#4a3d2f] text-[14px] text-center"
              style={{ fontFamily: VINA_FONTS.poppins, fontWeight: 400 }}
              data-node-id="31:120"
            >
              Kabari kami agar persiapan berjalan lancar.
            </p>

            {/* Input Nama (31:121) */}
            <div
              className="bg-[#fffdf9] border border-[#cdb08a] border-solid flex items-center overflow-clip px-[13px] py-[11px] relative rounded-[10px] shrink-0 w-full"
              data-node-id="31:121"
              data-name="input"
            >
              <input
                type="text"
                value={rsvpName}
                onChange={(e) => setRsvpName(e.target.value)}
                placeholder="Nama"
                className="w-full bg-transparent outline-none text-[#4a3d2f] placeholder:text-[#9a8a76] text-[13px] leading-[normal]"
                style={{ fontFamily: VINA_FONTS.poppins, fontWeight: 400 }}
                data-node-id="31:122"
              />
            </div>

            {/* Status Options (31:123) */}
            <div
              className="flex gap-[8px] items-center overflow-clip relative shrink-0 w-full"
              data-node-id="31:123"
              data-name="status"
            >
              {(["Hadir", "Tidak bisa", "Belum pasti"] as const).map((option, idx) => {
                const isSelected = rsvpStatus === option;
                const nodeIds = ["31:124", "31:126", "31:128"];
                const textIds = ["31:125", "31:127", "31:129"];
                return (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setRsvpStatus(option)}
                    className={`border border-[#cdb08a] border-solid flex flex-1 items-center justify-center min-w-px overflow-clip py-[11px] relative rounded-[10px] transition-colors cursor-pointer ${
                      isSelected ? "bg-[#6b5a45]" : "bg-[#fffdf9]"
                    }`}
                    data-node-id={nodeIds[idx]}
                    data-name="opsi"
                  >
                    <span
                      className={`flex-1 leading-[normal] min-w-px not-italic relative text-[13px] text-center ${
                        isSelected ? "text-[#fbf7f0]" : "text-[#4a3d2f]"
                      }`}
                      style={{ fontFamily: VINA_FONTS.poppins, fontWeight: 400 }}
                      data-node-id={textIds[idx]}
                    >
                      {option}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Input Jumlah Tamu (31:130) */}
            <div
              className="bg-[#fffdf9] border border-[#cdb08a] border-solid flex items-center overflow-clip px-[13px] py-[11px] relative rounded-[10px] shrink-0 w-full"
              data-node-id="31:130"
              data-name="input"
            >
              <select
                value={rsvpGuests}
                onChange={(e) => setRsvpGuests(e.target.value)}
                className="w-full bg-transparent outline-none text-[#9a8a76] text-[13px] leading-[normal] appearance-none cursor-pointer"
                style={{ fontFamily: VINA_FONTS.poppins, fontWeight: 400 }}
                data-node-id="31:131"
              >
                <option value="Jumlah tamu: 1 orang">Jumlah tamu: 1 orang</option>
                <option value="Jumlah tamu: 2 orang">Jumlah tamu: 2 orang</option>
                <option value="Jumlah tamu: 3 orang">Jumlah tamu: 3 orang</option>
                <option value="Jumlah tamu: 4 orang">Jumlah tamu: 4 orang</option>
              </select>
            </div>

            {/* Input Ucapan & Doa (31:132) */}
            <div
              className="bg-[#fffdf9] border border-[#cdb08a] border-solid flex items-start min-h-[90px] overflow-clip px-[13px] py-[11px] relative rounded-[10px] shrink-0 w-full"
              data-node-id="31:132"
              data-name="input"
            >
              <textarea
                rows={3}
                value={rsvpMessage}
                onChange={(e) => setRsvpMessage(e.target.value)}
                placeholder="Tulis ucapan dan doa untuk kedua mempelai"
                className="w-full bg-transparent outline-none resize-none text-[#4a3d2f] placeholder:text-[#9a8a76] text-[13px] leading-[normal]"
                style={{ fontFamily: VINA_FONTS.poppins, fontWeight: 400 }}
                data-node-id="31:133"
              />
            </div>

            {/* Button Kirim Konfirmasi (31:134) */}
            <button
              type="submit"
              className="bg-[#6b5a45] hover:bg-[#5b4b38] active:scale-[0.98] transition-all cursor-pointer flex items-center justify-center overflow-clip px-[28px] py-[13px] relative rounded-[99px] shrink-0"
              data-node-id="31:134"
              data-name="btnRSVP"
            >
              <span
                className="leading-[normal] not-italic relative shrink-0 text-[#fbf7f0] text-[14px] text-center whitespace-nowrap"
                style={{ fontFamily: VINA_FONTS.poppins, fontWeight: 500 }}
                data-node-id="31:135"
              >
                {rsvpSubmitted ? "Konfirmasi terkirim ✓" : "Kirim konfirmasi"}
              </span>
            </button>
          </form>

          {/* -------------------------------------------------------------------
              Section 9: Personal Message (31:136) - y: 4210, h: 324
          ------------------------------------------------------------------- */}
          <section
            className="bg-[#f2eadd] flex flex-col gap-[14px] items-center overflow-clip px-[28px] py-[72px] relative shrink-0 w-full"
            data-node-id="31:136"
            data-name="9 Personal Message"
          >
            <p
              className="leading-[normal] min-w-full not-italic relative shrink-0 text-[#6b5a45] text-[44px] text-center"
              style={{ fontFamily: VINA_FONTS.pinyon }}
              data-node-id="31:137"
            >
              Pesan Personal
            </p>
            <p
              className="leading-[24px] min-w-full not-italic relative shrink-0 text-[#4a3d2f] text-[14px] text-center"
              style={{ fontFamily: VINA_FONTS.poppins, fontWeight: 400 }}
              data-node-id="31:138"
            >
              Rekam suara atau video singkat untuk kami, maksimal 10 detik.
            </p>
            <div
              className="flex gap-[8px] items-center overflow-clip relative shrink-0"
              data-node-id="31:139"
              data-name="tombol rekam"
            >
              <button
                type="button"
                onClick={() => handleToggleRecord("audio")}
                className={`border border-[#cdb08a] border-solid flex items-center justify-center overflow-clip px-[28px] py-[13px] relative rounded-[99px] shrink-0 transition-all cursor-pointer ${
                  isRecording && recordMode === "audio"
                    ? "bg-[#6b5a45] text-[#fbf7f0] vina-pulse-ring"
                    : "bg-transparent hover:bg-[#fffdf9] text-[#6b5a45]"
                }`}
                data-node-id="31:140"
                data-name="btnSuara"
              >
                <span
                  className="leading-[normal] not-italic relative shrink-0 text-[14px] text-center whitespace-nowrap"
                  style={{ fontFamily: VINA_FONTS.poppins, fontWeight: 500 }}
                  data-node-id="31:141"
                >
                  {isRecording && recordMode === "audio"
                    ? `Merekam (${recordSeconds}s)`
                    : recordedSaved === "audio"
                    ? "Suara tersimpan ✓"
                    : "Rekam suara"}
                </span>
              </button>
              <button
                type="button"
                onClick={() => handleToggleRecord("video")}
                className={`border border-[#cdb08a] border-solid flex items-center justify-center overflow-clip px-[28px] py-[13px] relative rounded-[99px] shrink-0 transition-all cursor-pointer ${
                  isRecording && recordMode === "video"
                    ? "bg-[#6b5a45] text-[#fbf7f0] vina-pulse-ring"
                    : "bg-transparent hover:bg-[#fffdf9] text-[#6b5a45]"
                }`}
                data-node-id="31:142"
                data-name="btnVideo"
              >
                <span
                  className="leading-[normal] not-italic relative shrink-0 text-[14px] text-center whitespace-nowrap"
                  style={{ fontFamily: VINA_FONTS.poppins, fontWeight: 500 }}
                  data-node-id="31:143"
                >
                  {isRecording && recordMode === "video"
                    ? `Merekam (${recordSeconds}s)`
                    : recordedSaved === "video"
                    ? "Video tersimpan ✓"
                    : "Rekam video"}
                </span>
              </button>
            </div>
          </section>

          {/* -------------------------------------------------------------------
              Section 10: Closing / Footer (31:144) - y: 4534, h: 373
          ------------------------------------------------------------------- */}
          <footer
            className="bg-[#6b5a45] flex flex-col gap-[14px] items-center overflow-clip px-[28px] py-[72px] relative shrink-0 w-full"
            data-node-id="31:144"
            data-name="10 Closing / Footer"
          >
            <p
              className="leading-[24px] min-w-full not-italic relative shrink-0 text-[#fbf7f0] text-[14px] text-center"
              style={{ fontFamily: VINA_FONTS.poppins, fontWeight: 400 }}
              data-node-id="31:145"
            >
              Merupakan kehormatan dan kebahagiaan bagi kami apabila Anda berkenan hadir dan memberikan doa restu. Terima kasih.
            </p>
            <div className="bg-[#cdb08a] h-px relative shrink-0 w-[56px]" data-node-id="31:146" data-name="divider" />
            <p
              className="leading-[normal] min-w-full not-italic relative shrink-0 text-[#f2eadd] text-[11px] text-center tracking-[3px] uppercase"
              style={{ fontFamily: VINA_FONTS.poppins, fontWeight: 400 }}
              data-node-id="31:147"
            >
              Kami yang berbahagia
            </p>
            <p
              className="leading-[normal] min-w-full not-italic relative shrink-0 text-[#fbf7f0] text-[52px] text-center"
              style={{ fontFamily: VINA_FONTS.pinyon }}
              data-node-id="31:148"
            >
              {coupleNames}
            </p>
            <p
              className="leading-[normal] min-w-full not-italic relative shrink-0 text-[#f2eadd] text-[12px] text-center"
              style={{ fontFamily: VINA_FONTS.poppins, fontWeight: 400 }}
              data-node-id="31:149"
            >
              Keluarga H. Ahmad Syarif &amp; Keluarga Budi Santoso
            </p>
          </footer>
        </div>

        {/* Lightbox Modal for Gallery Cards */}
        {lightboxItem && (
          <div
            onClick={() => setLightboxItem(null)}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-6"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="bg-[#fffdf9] border border-[#cdb08a] rounded-[16px] p-6 max-w-[340px] w-full flex flex-col items-center gap-4 shadow-xl"
            >
              <div className="w-full h-[280px] bg-[#fbf7f0] border border-[#cdb08a] rounded-[12px] flex items-center justify-center">
                <span
                  className="text-[#cdb08a] text-[64px]"
                  style={{ fontFamily: VINA_FONTS.pinyon }}
                >
                  {lightboxItem.symbol}
                </span>
              </div>
              <p
                className="text-[#4a3d2f] text-[14px] text-center"
                style={{ fontFamily: VINA_FONTS.poppins }}
              >
                {lightboxItem.label}
              </p>
              <button
                type="button"
                onClick={() => setLightboxItem(null)}
                className="bg-[#6b5a45] text-[#fbf7f0] px-[24px] py-[10px] rounded-[99px] text-[13px] cursor-pointer"
                style={{ fontFamily: VINA_FONTS.poppins, fontWeight: 500 }}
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

export default VinaInvitation;
