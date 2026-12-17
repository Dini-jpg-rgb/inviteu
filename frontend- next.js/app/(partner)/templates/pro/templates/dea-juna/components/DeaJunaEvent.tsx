"use client";

import React, { useState } from 'react';
import { MapPin, Navigation, ExternalLink, Clock, Copy, Check, Calendar } from 'lucide-react';

interface DeaJunaEventProps {
  tagline?: string;
  title?: string;
  akadTitle?: string;
  resepsiTitle?: string;
  event?: {
    dateDisplay?: string;
    blessingTime?: string;
    receptionTime?: string;
    venueName?: string;
    resepsiVenueName?: string;
    address?: string;
  };
}

export const DeaJunaEvent: React.FC<DeaJunaEventProps> = ({
  tagline = 'Jadwal Rangkaian Acara',
  title = 'Pemberkatan & Resepsi',
  akadTitle = 'Pemberkatan Nikah',
  resepsiTitle = 'Resepsi Pernikahan',
  event,
}) => {
  const [copied, setCopied] = useState(false);

  const dateDisplay = event?.dateDisplay ?? 'Sabtu, 12 Desember 2026';
  const blessingTime = event?.blessingTime ?? '09.00 WITA – Selesai';
  const receptionTime = event?.receptionTime ?? '12.00 – 16.00 WITA';
  const akadVenue = event?.venueName ?? 'Gereja Katedral Denpasar (Gedung Utama)';
  const resepsiVenue = event?.resepsiVenueName ?? 'Gedung Serbaguna Katedral Denpasar';
  const venueAddress = event?.address ?? 'Jl. Tukad Musi No. 1, Renon, Denpasar Selatan, Bali';
  const mapsQuery = `${akadVenue} ${venueAddress}`;
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapsQuery)}`;

  const handleCopyAddress = () => {
    navigator.clipboard.writeText(venueAddress);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <section className="relative w-full py-16 px-6 bg-gradient-to-b from-[#fbf8f2] via-[#fdfaf6] to-[#f7f2e8] text-[#2b050a] rounded-t-[40px] -mt-8 shadow-[0_-18px_45px_rgba(0,0,0,0.5)] border-t-2 border-[#c6a36a]/70 z-20 overflow-hidden">
      
      {/* 1. Top Right Floating Crimson Butterfly */}
      <div className="absolute top-7 right-7 w-11 h-11 pointer-events-none drop-shadow-md z-10 animate-butterfly-hover">
        <div className="w-full h-full animate-butterfly-flap">
          <img
            src="/assets/dea-juna/butterfly-1.png"
            alt="Crimson Butterfly"
            className="w-full h-full object-contain"
          />
        </div>
      </div>

      {/* 2. Bottom Left Floating Crimson Butterfly */}
      <div className="absolute bottom-10 left-6 w-11 h-11 pointer-events-none drop-shadow-md z-10 animate-butterfly-left">
        <div className="w-full h-full animate-butterfly-flap">
          <img
            src="/assets/dea-juna/butterfly-2.png"
            alt="Crimson Butterfly"
            className="w-full h-full object-contain"
          />
        </div>
      </div>

      <div className="relative z-10 max-w-[390px] mx-auto flex flex-col items-center">
        
        {/* Section Heading & Unified Date */}
        <div className="text-center mb-7 flex flex-col items-center">
          <p className="font-sans text-[11px] tracking-[0.3em] text-[#8e1220] font-semibold uppercase mb-1.5">
            {tagline}
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl font-normal text-[#2b050a] tracking-wide">{title}</h2>

          {/* Unified Date Badge (Cukup 1x di atas agar tidak berulang) */}
          <div className="inline-flex items-center gap-2 mt-3 px-4 py-1.5 rounded-full bg-[#fbf6ef] border border-[#c6a36a]/40 text-[#8e1220] font-sans text-xs font-bold tracking-wider uppercase shadow-2xs">
            <Calendar className="w-3.5 h-3.5 text-[#8e1220]" />
            <span>{dateDisplay}</span>
          </div>
          
          {/* Clean Elegant Gold Divider */}
          <div className="flex items-center justify-center gap-2.5 my-3">
            <div className="w-12 h-[1px] bg-gradient-to-r from-transparent to-[#c6a36a]" />
            <div className="w-2 h-2 rotate-45 border border-[#c6a36a] bg-[#8e1220] shadow-2xs" />
            <div className="w-12 h-[1px] bg-gradient-to-l from-transparent to-[#c6a36a]" />
          </div>
        </div>

        {/* =========================================
            ZONE 1: RUNDOWN ACARA (BERSIH & TERFOKUS)
        ========================================= */}
        <div className="w-full flex flex-col gap-3.5 mb-6">
          
          {/* Card 1: Pemberkatan Nikah */}
          <div className="relative w-full bg-white/95 backdrop-blur-sm border border-[#c6a36a]/40 rounded-3xl p-5 shadow-[0_8px_25px_rgba(142,18,32,0.06)] overflow-hidden transition-all hover:border-[#c6a36a]/70 hover:shadow-md flex items-center gap-4">
            {/* Inner Inset Hairline */}
            <div className="absolute inset-2 rounded-[20px] border border-[#c6a36a]/20 pointer-events-none" />

            {/* Medali Salib Katedral */}
            <div className="w-13 h-13 rounded-full bg-gradient-to-br from-[#8e1220] via-[#780f1b] to-[#500710] border-2 border-[#e3cfa0] text-white flex items-center justify-center shrink-0 shadow-[0_4px_14px_rgba(142,18,32,0.3)]">
              <svg className="w-6 h-6 fill-current text-[#fdfaf5]" viewBox="0 0 24 24">
                <path d="M10.5 2H13.5V7.5H19V10.5H13.5V22H10.5V10.5H5V7.5H10.5V2Z" />
              </svg>
            </div>

            {/* Content: Judul, Jam, dan Ruangan */}
            <div className="flex-1 relative z-10">
              <h3 className="font-serif text-xl font-bold text-[#8e1220] leading-snug">{akadTitle}</h3>
              
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#2b050a] my-1">
                <Clock className="w-3.5 h-3.5 text-[#8e1220] shrink-0" />
                <span>{blessingTime}</span>
              </div>

              <p className="text-xs text-[#6e585a] font-medium">
                {akadVenue}
              </p>
            </div>
          </div>

          {/* Card 2: Resepsi Pernikahan */}
          <div className="relative w-full bg-white/95 backdrop-blur-sm border border-[#c6a36a]/40 rounded-3xl p-5 shadow-[0_8px_25px_rgba(142,18,32,0.06)] overflow-hidden transition-all hover:border-[#c6a36a]/70 hover:shadow-md flex items-center gap-4">
            {/* Inner Inset Hairline */}
            <div className="absolute inset-2 rounded-[20px] border border-[#c6a36a]/20 pointer-events-none" />

            {/* Medali Emas Champagne Toast */}
            <div className="w-13 h-13 rounded-full bg-gradient-to-br from-[#d4af37] via-[#c6a36a] to-[#9c7b38] border-2 border-white/80 text-[#2b050a] flex items-center justify-center shrink-0 shadow-[0_4px_14px_rgba(198,163,106,0.3)]">
              <svg className="w-6 h-6 fill-current text-[#2b050a]" viewBox="0 0 24 24">
                <path d="M7 3C5.9 3 5 3.9 5 5V9C5 11.21 6.79 13 9 13V19H7C6.45 19 6 19.45 6 20C6 20.55 6.45 21 7 21H17C17.55 21 18 20.55 18 20C18 19.45 17.55 19 17 19H15V13C17.21 13 19 11.21 19 9V5C19 3.9 18.1 3 17 3H7ZM7 5H17V9C17 10.1 16.1 11 15 11H9C7.9 11 7 10.1 7 9V5Z" />
              </svg>
            </div>

            {/* Content: Judul, Jam, dan Ruangan */}
            <div className="flex-1 relative z-10">
              <h3 className="font-serif text-xl font-bold text-[#8e1220] leading-snug">{resepsiTitle}</h3>
              
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#2b050a] my-1">
                <Clock className="w-3.5 h-3.5 text-[#8e1220] shrink-0" />
                <span>{receptionTime}</span>
              </div>

              <p className="text-xs text-[#6e585a] font-medium">
                {resepsiVenue}
              </p>
            </div>
          </div>

        </div>

        {/* =========================================
            ZONE 2: LOKASI & NAVIGASI (SATU KESATUAN)
        ========================================= */}
        <div className="relative w-full rounded-3xl overflow-hidden border border-[#c6a36a]/40 shadow-[0_8px_25px_rgba(142,18,32,0.06)] bg-white/95 p-5 flex flex-col items-center">
          {/* Inner Inset Hairline */}
          <div className="absolute inset-2 rounded-[20px] border border-[#c6a36a]/20 pointer-events-none" />

          {/* Unified Venue Title & Address */}
          <div className="w-full text-center mb-4 relative z-10 flex flex-col items-center">
            <div className="flex items-center justify-center gap-2 mb-1">
              <MapPin className="w-4 h-4 text-[#8e1220] shrink-0" />
              <h4 className="font-serif text-lg font-bold text-[#2b050a] tracking-wide">
                {akadVenue}
              </h4>
            </div>
            <p className="text-xs text-[#6e585a] leading-relaxed max-w-[300px]">
              {venueAddress}
            </p>

            {/* Single Copy Address Pill Button */}
            <button
              onClick={handleCopyAddress}
              className="mt-2.5 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#fbf6ef] hover:bg-[#f3ebe0] border border-[#c6a36a]/40 text-[#8e1220] text-[11px] font-semibold transition-all cursor-pointer active:scale-95 shadow-2xs"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  <span className="text-emerald-700">Alamat Berhasil Disalin!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-[#c6a36a]" />
                  <span>Salin Alamat Lengkap</span>
                </>
              )}
            </button>
          </div>

          {/* Responsive Google Maps Embed with Clean Framing */}
          <div className="w-full rounded-2xl overflow-hidden border border-[#c6a36a]/30 shadow-inner relative z-10 bg-[#fbf6ef]">
            <iframe
              title="Lokasi Pernikahan Caesar Hito & Felicya Angelista"
              src="https://www.google.com/maps?q=Gereja+Katedral+Roh+Kudus+Denpasar&output=embed"
              className="w-full h-52 border-0"
              loading="lazy"
              allowFullScreen
            />
          </div>

          {/* Primary Direction Action Button */}
          <a
            href={mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2.5 w-full py-3.5 px-5 rounded-2xl bg-gradient-to-r from-[#8e1220] via-[#a31427] to-[#8e1220] hover:brightness-110 active:scale-98 text-white font-sans text-xs font-semibold tracking-wider shadow-[0_4px_16px_rgba(142,18,32,0.25)] transition-all cursor-pointer border border-[#c6a36a]/50 mt-4 mb-3 relative z-10"
          >
            <Navigation className="w-4 h-4 text-[#e3cfa0]" />
            <span>Buka Petunjuk Arah (Google Maps)</span>
            <ExternalLink className="w-3.5 h-3.5 text-[#e3cfa0]/80" />
          </a>

          {/* Concierge Service Note */}
          <div className="w-full py-2 px-3 rounded-full bg-[#fbf6ef] border border-[#c6a36a]/25 text-center relative z-10">
            <p className="text-[11px] text-[#6e585a] flex items-center justify-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#8e1220] inline-block shrink-0" />
              <span>Area parkir luas &amp; layanan valet service tersedia di venue</span>
            </p>
          </div>
        </div>

      </div>
    </section>
  );
};