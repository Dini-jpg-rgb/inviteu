"use client";

import React from 'react';
import { Calendar, MapPin } from 'lucide-react';
import { TuscanTerracottaData } from '../types';
import {
  TuscanPlasterBg,
  TuscanOliveCrest,
  TuscanCornerArch,
  TuscanOliveBranch,
} from './TuscanOrnaments';

interface TuscanDesktopCoverProps {
  data: TuscanTerracottaData;
}

export const TuscanDesktopCover: React.FC<TuscanDesktopCoverProps> = ({ data }) => {
  return (
    <div className="hidden lg:flex fixed top-0 left-0 bottom-0 right-[430px] z-10 overflow-hidden bg-[#2C1A12] select-none flex-col justify-between p-12 border-r border-[#C89654]/25">
      {/* Background Photo with Sunlit Golden Hour Terracotta Scrim */}
      <div className="absolute inset-0 z-0 overflow-hidden">
        <img
          src="/assets/dea-juna/couple-bg-3.jpg"
          alt="Felicya & Hito Tuscan Villa"
          className="w-full h-full object-cover object-center opacity-40 filter saturate-[1.08] sepia-[0.15] brightness-85 scale-105 animate-[pulse_18s_ease-in-out_infinite]"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-[#2C1A12]/88 via-[#5A291A]/65 to-[#1F120C]/92" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(232,184,120,0.14)_0%,rgba(31,18,12,0.86)_75%)]" />
      </div>

      <TuscanPlasterBg opacity={0.1} />

      {/* Warm Brass Double Frame & Corner Arches */}
      <div className="absolute inset-7 border border-[#E8B878]/30 pointer-events-none z-10" />
      <TuscanCornerArch position="top-left" tone="brass" className="absolute top-6 left-6" />
      <TuscanCornerArch position="top-right" tone="brass" className="absolute top-6 right-6" />
      <TuscanCornerArch position="bottom-left" tone="brass" className="absolute bottom-6 left-6" />
      <TuscanCornerArch position="bottom-right" tone="brass" className="absolute bottom-6 right-6" />
      <TuscanOliveBranch variant="left" className="absolute left-9 bottom-12 opacity-85" />
      <TuscanOliveBranch variant="right" className="absolute right-9 bottom-12 opacity-85" />

      {/* Top Header */}
      <div className="relative z-20 flex items-center justify-between pt-4 px-8 border-b border-[#E8B878]/20 pb-4">
        <span className="font-sans text-[11px] tracking-[0.35em] text-[#F6DFB8] uppercase font-semibold">
          {data.editionLabel}
        </span>
        <span className="font-serif italic text-sm text-[#E5CFC0]">
          Golden Hour Villa
        </span>
      </div>

      {/* Center Content */}
      <div className="relative z-20 max-w-xl mx-auto text-center flex flex-col items-center">
        <TuscanOliveCrest variant="dark" className="mb-5" />

        <span className="font-sans text-[10px] tracking-[0.35em] text-[#E8B878] uppercase font-semibold mb-4">
          THE VILLA WEDDING OF
        </span>

        <h1 className="font-serif text-6xl xl:text-7xl font-normal tracking-tight text-[#FAF5EE] leading-[1.02] mb-5 drop-shadow-[0_6px_24px_rgba(0,0,0,0.7)]">
          {data.bride.nickname}
          <span className="block font-serif italic text-4xl xl:text-5xl text-[#E8B878] my-2 font-light">
            &amp;
          </span>
          {data.groom.nickname}
        </h1>

        <p className="font-serif italic text-lg text-[#E5CFC0] max-w-md leading-relaxed mb-8">
          &ldquo;{data.tagline}&rdquo;
        </p>

        <div className="inline-flex flex-wrap items-center justify-center gap-5 px-6 py-3 rounded-full bg-[#3B2117]/85 backdrop-blur-md border border-[#E8B878]/35 shadow-lg text-xs text-[#FAF5EE] font-sans">
          <div className="flex items-center gap-2">
            <Calendar className="w-3.5 h-3.5 text-[#E8B878]" />
            <span>{data.event.dateDisplay}</span>
          </div>
          <span className="text-[#C89654]">•</span>
          <div className="flex items-center gap-2">
            <MapPin className="w-3.5 h-3.5 text-[#E8B878]" />
            <span>The Glasshouse SCBD, Jakarta</span>
          </div>
        </div>
      </div>

      {/* Bottom Footer */}
      <div className="relative z-20 flex items-center justify-between px-8 border-t border-[#E8B878]/20 pt-4 text-[10px] font-sans tracking-[0.3em] text-[#E5CFC0] uppercase">
        <span>FELICYA ANGELISTA &amp; CAESAR HITO</span>
        <span>PRO TIER • N° 08</span>
      </div>
    </div>
  );
};
