"use client";

import React from 'react';
import { Calendar, MapPin } from 'lucide-react';
import { EmeraldGardenData } from '../types';
import { EmeraldCrest, EmeraldFoliage, EmeraldFireflies } from './EmeraldOrnaments';

interface EmeraldDesktopCoverProps {
  data: EmeraldGardenData;
}

export const EmeraldDesktopCover: React.FC<EmeraldDesktopCoverProps> = ({ data }) => {
  return (
    <div className="hidden lg:flex fixed top-0 left-0 bottom-0 right-[430px] z-10 overflow-hidden bg-[#0A1F18] select-none flex-col justify-between p-12 border-r border-[#D4AF6A]/25">
      {/* Background Prewedding Photo with Deep Emerald Conservatory Scrim */}
      <div className="absolute inset-0 z-0 overflow-hidden">
        <img
          src="/assets/dea-juna/couple-bg-1.jpg"
          alt="Felicya & Hito Emerald Glasshouse"
          className="w-full h-full object-cover object-center opacity-40 filter brightness-75 saturate-[0.85] scale-105 animate-[pulse_18s_ease-in-out_infinite]"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-[#0A1F18]/90 via-[#0F2920]/70 to-[#081712]/95" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_25%,rgba(8,23,18,0.85)_100%)]" />
      </div>

      {/* Glasshouse Conservatory Arch & Mullion Lines */}
      <div className="absolute inset-7 border border-[#D4AF6A]/30 rounded-t-[160px] pointer-events-none z-10" />
      <div className="absolute inset-9 border border-[#D4AF6A]/15 rounded-t-[150px] pointer-events-none z-10" />

      <EmeraldFoliage variant="left" size="lg" opacity={0.75} className="absolute -left-6 bottom-20" />
      <EmeraldFoliage variant="right" size="lg" opacity={0.75} className="absolute -right-6 top-24" />
      <EmeraldFireflies />

      {/* Top Header */}
      <div className="relative z-20 flex items-center justify-between pt-3 px-6 border-b border-[#D4AF6A]/20 pb-4">
        <span className="font-sans text-[11px] tracking-[0.35em] text-[#D4AF6A] uppercase font-semibold">
          {data.editionLabel}
        </span>
        <span className="font-serif italic text-sm text-[#A7C4B5]">
          Botanical Conservatory
        </span>
      </div>

      {/* Center Content */}
      <div className="relative z-20 max-w-xl mx-auto text-center flex flex-col items-center">
        <EmeraldCrest className="mb-6" />

        <span className="font-sans text-[10px] tracking-[0.35em] text-[#D4AF6A] uppercase font-semibold mb-4">
          THE WEDDING INVITATION OF
        </span>

        <h1 className="font-serif text-6xl xl:text-7xl font-normal tracking-tight text-[#F4F1EA] leading-[1.02] mb-5 drop-shadow-[0_6px_24px_rgba(0,0,0,0.65)]">
          {data.bride.nickname}
          <span className="block font-serif italic text-4xl xl:text-5xl text-[#E8C988] my-2 font-light">
            &amp;
          </span>
          {data.groom.nickname}
        </h1>

        <p className="font-serif italic text-lg text-[#A7C4B5] max-w-md leading-relaxed mb-8">
          &ldquo;{data.tagline}&rdquo;
        </p>

        <div className="inline-flex flex-wrap items-center justify-center gap-5 px-6 py-3 rounded-full bg-[#0F2920]/80 backdrop-blur-md border border-[#D4AF6A]/35 shadow-lg text-xs text-[#F4F1EA] font-sans">
          <div className="flex items-center gap-2">
            <Calendar className="w-3.5 h-3.5 text-[#E8C988]" />
            <span>{data.event.dateDisplay}</span>
          </div>
          <span className="text-[#D4AF6A]">•</span>
          <div className="flex items-center gap-2">
            <MapPin className="w-3.5 h-3.5 text-[#E8C988]" />
            <span>The Glasshouse SCBD, Jakarta</span>
          </div>
        </div>
      </div>

      {/* Bottom Footer */}
      <div className="relative z-20 flex items-center justify-between px-6 border-t border-[#D4AF6A]/20 pt-4 text-[10px] font-sans tracking-[0.3em] text-[#A7C4B5] uppercase">
        <span>FELICYA ANGELISTA &amp; CAESAR HITO</span>
        <span>PRO TIER • N° 05</span>
      </div>
    </div>
  );
};
