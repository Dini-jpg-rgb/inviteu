"use client";

import React from 'react';
import { Calendar, MapPin } from 'lucide-react';

interface VogueDesktopCoverProps {
  guestName?: string;
}

export const VogueDesktopCover: React.FC<VogueDesktopCoverProps> = ({
  guestName = 'Tamu Undangan',
}) => {
  return (
    <div className="relative w-full h-full min-h-screen bg-[#0d0e11] text-[#f8f6f0] overflow-hidden flex flex-col justify-between p-12 lg:p-16 select-none">
      
      {/* Background High-Res Prewedding Editorial Image */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
        <img
          src="/assets/dea-juna/couple-bg-1.jpg"
          alt="Felicya & Hito Prewedding"
          className="w-full h-full object-cover object-center scale-105 transition-transform duration-[10000ms] ease-out hover:scale-110 opacity-55"
        />
        {/* Cinematic Vignette Overlays */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0d0e11] via-[#0d0e11]/40 to-[#0d0e11]/90" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0d0e11]/70 via-transparent to-[#0d0e11]/85" />
      </div>

      {/* Magazine Thin Border Lines */}
      <div className="absolute inset-8 border border-[#cfa866]/25 pointer-events-none z-10" />

      {/* Header Bar */}
      <div className="relative z-10">
        <div className="flex items-center justify-between text-xs tracking-[0.3em] uppercase text-[#cfa866] border-b border-[#cfa866]/25 pb-3">
          <span>THE WEDDING ISSUE • SPECIAL EDITION</span>
          <span>EST. 2026</span>
        </div>
      </div>

      {/* Main Title & Editorial Features */}
      <div className="relative z-10 my-auto max-w-xl">
        <div className="inline-block px-3 py-1 rounded-full border border-[#cfa866]/40 bg-[#16171d]/60 backdrop-blur-md text-[#f4cf68] font-sans text-[11px] tracking-[0.25em] uppercase font-semibold mb-6 shadow-md">
          Official Digital Invitation
        </div>

        <h1 className="font-serif text-6xl xl:text-7xl tracking-[0.12em] font-light uppercase text-white leading-tight mb-4 drop-shadow-lg">
          Felicya <br />
          <span className="italic font-normal text-[#cfa866]">&amp;</span> Hito
        </h1>

        <p className="font-sans text-sm tracking-[0.2em] text-[#f8f6f0]/85 uppercase mb-8 leading-relaxed drop-shadow-sm">
          A Celebration of A Decade of Endless Love, Devotion, and Grace.
        </p>

        <div className="flex items-center gap-6 pt-4 border-t border-[#cfa866]/20 text-xs text-[#f8f6f0]/90">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-[#cfa866]" />
            <span>Sabtu, 12 Desember 2026</span>
          </div>
          <div className="w-1.5 h-1.5 rounded-full bg-[#cfa866]" />
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-[#cfa866]" />
            <span>The Glasshouse SCBD, Jakarta</span>
          </div>
        </div>
      </div>

      {/* Footer Info */}
      <div className="relative z-10 flex items-center justify-between text-[11px] tracking-[0.2em] uppercase text-[#f8f6f0]/60 border-t border-[#cfa866]/20 pt-4">
        <span>Curated with Love • Felicya &amp; Hito</span>
        <span>Issue N° 03 / 2026</span>
      </div>

    </div>
  );
};
