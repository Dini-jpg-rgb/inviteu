"use client";

import React from 'react';
import { Calendar, MapPin } from 'lucide-react';
import { JavaneseRoyalData } from '../types';
import {
  JavaneseKawungBg,
  JavaneseGununganCrest,
  JavaneseCornerCarving,
  JavaneseWayang,
} from './JavaneseOrnaments';

interface JavaneseDesktopCoverProps {
  data: JavaneseRoyalData;
}

export const JavaneseDesktopCover: React.FC<JavaneseDesktopCoverProps> = ({ data }) => {
  return (
    <div className="hidden lg:flex fixed top-0 left-0 bottom-0 right-[430px] z-10 overflow-hidden bg-[#170E0A] select-none flex-col justify-between p-12 border-r border-[#D4A656]/25">
      {/* Background Photo with Deep Espresso & Sogan Scrim */}
      <div className="absolute inset-0 z-0 overflow-hidden">
        <img
          src="/assets/dea-juna/couple-bg-1.jpg"
          alt="Felicya & Hito Kraton Royal"
          className="w-full h-full object-cover object-center opacity-35 filter sepia-[0.25] brightness-75 scale-105 animate-[pulse_18s_ease-in-out_infinite]"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-[#170E0A]/92 via-[#21150F]/72 to-[#120A07]/95" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_25%,rgba(18,10,7,0.88)_100%)]" />
      </div>

      <JavaneseKawungBg opacity={0.07} />

      {/* Kraton Double Gold Frame & Corner Carvings */}
      <div className="absolute inset-7 border border-[#D4A656]/30 pointer-events-none z-10" />
      <JavaneseCornerCarving position="top-left" className="absolute top-6 left-6" />
      <JavaneseCornerCarving position="top-right" className="absolute top-6 right-6" />
      <JavaneseCornerCarving position="bottom-left" className="absolute bottom-6 left-6" />
      <JavaneseCornerCarving position="bottom-right" className="absolute bottom-6 right-6" />
      <JavaneseWayang variant="left" size="lg" opacity={0.68} className="absolute left-8 bottom-12" />
      <JavaneseWayang variant="right" size="lg" opacity={0.68} className="absolute right-8 bottom-12" />

      {/* Top Header */}
      <div className="relative z-20 flex items-center justify-between pt-4 px-8 border-b border-[#D4A656]/20 pb-4">
        <span className="font-sans text-[11px] tracking-[0.35em] text-[#D4A656] uppercase font-semibold">
          {data.editionLabel}
        </span>
        <span className="font-serif italic text-sm text-[#C9B59C]">
          Pawiwahan Agung
        </span>
      </div>

      {/* Center Content */}
      <div className="relative z-20 max-w-xl mx-auto text-center flex flex-col items-center">
        <JavaneseGununganCrest className="mb-5" />

        <span className="font-sans text-[10px] tracking-[0.35em] text-[#D4A656] uppercase font-semibold mb-4">
          THE ROYAL WEDDING OF
        </span>

        <h1 className="font-serif text-6xl xl:text-7xl font-normal tracking-tight text-[#F5EDE0] leading-[1.02] mb-5 drop-shadow-[0_6px_24px_rgba(0,0,0,0.75)]">
          {data.bride.nickname}
          <span className="block font-serif italic text-4xl xl:text-5xl text-[#ECC87E] my-2 font-light">
            &amp;
          </span>
          {data.groom.nickname}
        </h1>

        <p className="font-serif italic text-lg text-[#C9B59C] max-w-md leading-relaxed mb-8">
          &ldquo;{data.tagline}&rdquo;
        </p>

        <div className="inline-flex flex-wrap items-center justify-center gap-5 px-6 py-3 rounded-full bg-[#21150F]/85 backdrop-blur-md border border-[#D4A656]/35 shadow-lg text-xs text-[#F5EDE0] font-sans">
          <div className="flex items-center gap-2">
            <Calendar className="w-3.5 h-3.5 text-[#ECC87E]" />
            <span>{data.event.dateDisplay}</span>
          </div>
          <span className="text-[#D4A656]">•</span>
          <div className="flex items-center gap-2">
            <MapPin className="w-3.5 h-3.5 text-[#ECC87E]" />
            <span>The Glasshouse SCBD, Jakarta</span>
          </div>
        </div>
      </div>

      {/* Bottom Footer */}
      <div className="relative z-20 flex items-center justify-between px-8 border-t border-[#D4A656]/20 pt-4 text-[10px] font-sans tracking-[0.3em] text-[#C9B59C] uppercase">
        <span>FELICYA ANGELISTA &amp; CAESAR HITO</span>
        <span>PRO TIER • N° 06</span>
      </div>
    </div>
  );
};
