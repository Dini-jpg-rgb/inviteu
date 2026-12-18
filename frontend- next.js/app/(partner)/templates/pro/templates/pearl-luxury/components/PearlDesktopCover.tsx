"use client";

import React from 'react';
import { Calendar, MapPin } from 'lucide-react';
import { PearlLuxuryData } from '../types';
import { PearlWaxSeal, PearlDove } from './PearlOrnaments';

interface PearlDesktopCoverProps {
  data: PearlLuxuryData;
}

export const PearlDesktopCover: React.FC<PearlDesktopCoverProps> = ({ data }) => {
  return (
    <div className="hidden lg:flex fixed top-0 left-0 bottom-0 right-[430px] z-10 overflow-hidden bg-[#FAF7F2] select-none flex-col justify-between p-12 border-r border-[#B89352]/25">
      {/* Background Prewedding Photo with Soft Pearl Ivory Veil */}
      <div className="absolute inset-0 z-0 overflow-hidden">
        <img
          src="/assets/dea-juna/couple-bg-1.jpg"
          alt="Felicya & Hito Pearl Edition"
          className="w-full h-full object-cover object-center opacity-35 filter saturate-[0.8] contrast-[0.95] brightness-105 scale-105 animate-[pulse_18s_ease-in-out_infinite]"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-[#FAF7F2]/90 via-[#FAF7F2]/75 to-[#F3EDE3]/92" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_25%,rgba(250,247,242,0.85)_100%)]" />
      </div>

      {/* Double Hairline Cotton Stationery Border */}
      <div className="absolute inset-7 border border-[#B89352]/30 pointer-events-none z-10" />
      <div className="absolute inset-9 border border-[#B89352]/15 pointer-events-none z-10" />

      {/* Top Stationery Header */}
      <div className="relative z-20 flex items-center justify-between pt-3 px-4 border-b border-[#B89352]/20 pb-4">
        <span className="font-sans text-[11px] tracking-[0.35em] text-[#9A783D] uppercase font-semibold">
          {data.editionLabel}
        </span>
        <span className="font-serif italic text-sm text-[#6E6459]">
          Quiet Luxury Collection
        </span>
      </div>

      {/* Center Editorial Typography */}
      <div className="relative z-20 max-w-xl mx-auto text-center flex flex-col items-center">
        <div className="relative flex items-center justify-center mb-6">
          <PearlDove size="lg" variant="fly-right" pose="olive" className="mr-6" />
          <PearlWaxSeal />
          <PearlDove size="lg" variant="fly-left" pose="olive" flip className="ml-6" />
        </div>

        <span className="font-sans text-[10px] tracking-[0.35em] text-[#9A783D] uppercase font-semibold mb-4">
          THE WEDDING INVITATION OF
        </span>

        <h1 className="font-serif text-6xl xl:text-7xl font-normal tracking-tight text-[#2C2621] leading-[1.02] mb-5">
          {data.bride.nickname}
          <span className="block font-serif italic text-4xl xl:text-5xl text-[#B89352] my-2 font-light">
            &amp;
          </span>
          {data.groom.nickname}
        </h1>

        <p className="font-serif italic text-lg text-[#6E6459] max-w-md leading-relaxed mb-8">
          &ldquo;{data.tagline}&rdquo;
        </p>

        <div className="inline-flex flex-wrap items-center justify-center gap-5 px-6 py-3 rounded-full bg-white/75 backdrop-blur-md border border-[#B89352]/30 shadow-sm text-xs text-[#2C2621] font-sans">
          <div className="flex items-center gap-2">
            <Calendar className="w-3.5 h-3.5 text-[#9A783D]" />
            <span>{data.event.dateDisplay}</span>
          </div>
          <span className="text-[#B89352]">•</span>
          <div className="flex items-center gap-2">
            <MapPin className="w-3.5 h-3.5 text-[#9A783D]" />
            <span>The Glasshouse SCBD, Jakarta</span>
          </div>
        </div>
      </div>

      {/* Bottom Stationery Footer */}
      <div className="relative z-20 flex items-center justify-between px-4 border-t border-[#B89352]/20 pt-4 text-[10px] font-sans tracking-[0.3em] text-[#6E6459] uppercase">
        <span>FELICYA ANGELISTA &amp; CAESAR HITO</span>
        <span>PRO TIER • N° 04</span>
      </div>
    </div>
  );
};
