"use client";

import React from 'react';
import { Calendar, MapPin } from 'lucide-react';
import { SakuraKyotoData } from '../types';
import {
  SakuraSeigaihaBg,
  SakuraHankoCrest,
  SakuraCornerKintsugi,
  SakuraBranch,
} from './SakuraOrnaments';

interface SakuraDesktopCoverProps {
  data: SakuraKyotoData;
}

export const SakuraDesktopCover: React.FC<SakuraDesktopCoverProps> = ({ data }) => {
  return (
    <div className="hidden lg:flex fixed top-0 left-0 bottom-0 right-[430px] z-10 overflow-hidden bg-[#1E1518] select-none flex-col justify-between p-12 border-r border-[#D4A96A]/25">
      {/* Background Photo with Deep Kyoto Lacquer & Blush Scrim */}
      <div className="absolute inset-0 z-0 overflow-hidden">
        <img
          src="/assets/dea-juna/couple-bg-2.jpg"
          alt="Felicya & Hito Sakura Kyoto"
          className="w-full h-full object-cover object-center opacity-35 filter saturate-[0.9] brightness-80 scale-105 animate-[pulse_18s_ease-in-out_infinite]"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-[#1E1518]/92 via-[#2B1B20]/75 to-[#140D10]/94" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(244,184,196,0.12)_0%,rgba(20,13,16,0.88)_75%)]" />
      </div>

      <SakuraSeigaihaBg opacity={0.11} tone="gold" />

      {/* Gold Leaf Double Frame & Kumiko Corner Geometry */}
      <div className="absolute inset-7 border border-[#EAD0A2]/30 pointer-events-none z-10" />
      <SakuraCornerKintsugi position="top-left" tone="gold" className="absolute top-6 left-6" />
      <SakuraCornerKintsugi position="top-right" tone="gold" className="absolute top-6 right-6" />
      <SakuraCornerKintsugi position="bottom-left" tone="gold" className="absolute bottom-6 left-6" />
      <SakuraCornerKintsugi position="bottom-right" tone="gold" className="absolute bottom-6 right-6" />
      <SakuraBranch variant="left" className="absolute left-8 bottom-12 opacity-90" />
      <SakuraBranch variant="right" className="absolute right-8 bottom-12 opacity-90" />

      {/* Top Header */}
      <div className="relative z-20 flex items-center justify-between pt-4 px-8 border-b border-[#EAD0A2]/20 pb-4">
        <span className="font-sans text-[11px] tracking-[0.35em] text-[#EAD0A2] uppercase font-semibold">
          {data.editionLabel}
        </span>
        <span className="font-serif italic text-sm text-[#F4B8C4]">
          Modern Oriental Silk
        </span>
      </div>

      {/* Center Content */}
      <div className="relative z-20 max-w-xl mx-auto text-center flex flex-col items-center">
        <SakuraHankoCrest variant="dark" className="mb-5" />

        <span className="font-sans text-[10px] tracking-[0.35em] text-[#F4B8C4] uppercase font-semibold mb-4">
          THE SILK GARDEN WEDDING OF
        </span>

        <h1 className="font-serif text-6xl xl:text-7xl font-normal tracking-tight text-[#FDF8F5] leading-[1.02] mb-5 drop-shadow-[0_6px_24px_rgba(0,0,0,0.7)]">
          {data.bride.nickname}
          <span className="block font-serif italic text-4xl xl:text-5xl text-[#F4B8C4] my-2 font-light">
            &amp;
          </span>
          {data.groom.nickname}
        </h1>

        <p className="font-serif italic text-lg text-[#E6D1D5] max-w-md leading-relaxed mb-8">
          &ldquo;{data.tagline}&rdquo;
        </p>

        <div className="inline-flex flex-wrap items-center justify-center gap-5 px-6 py-3 rounded-full bg-[#2B1B20]/85 backdrop-blur-md border border-[#EAD0A2]/35 shadow-lg text-xs text-[#FDF8F5] font-sans">
          <div className="flex items-center gap-2">
            <Calendar className="w-3.5 h-3.5 text-[#F4B8C4]" />
            <span>{data.event.dateDisplay}</span>
          </div>
          <span className="text-[#D4A96A]">•</span>
          <div className="flex items-center gap-2">
            <MapPin className="w-3.5 h-3.5 text-[#F4B8C4]" />
            <span>The Glasshouse SCBD, Jakarta</span>
          </div>
        </div>
      </div>

      {/* Bottom Footer */}
      <div className="relative z-20 flex items-center justify-between px-8 border-t border-[#EAD0A2]/20 pt-4 text-[10px] font-sans tracking-[0.3em] text-[#E6D1D5] uppercase">
        <span>FELICYA ANGELISTA &amp; CAESAR HITO</span>
        <span>PRO TIER • N° 09</span>
      </div>
    </div>
  );
};
