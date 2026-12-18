"use client";

import React from 'react';
import { Calendar, MapPin } from 'lucide-react';
import { BatakUlosData } from '../types';
import {
  BatakUlosBg,
  BatakBolonCrest,
  BatakGorgaCorner,
  BatakUlosAccent,
} from './BatakOrnaments';

interface BatakDesktopCoverProps {
  data: BatakUlosData;
}

export const BatakDesktopCover: React.FC<BatakDesktopCoverProps> = ({ data }) => {
  return (
    <div className="hidden lg:flex fixed top-0 left-0 bottom-0 right-[430px] z-10 overflow-hidden bg-[#141111] select-none flex-col justify-between p-12 border-r border-[#D4A459]/25">
      {/* Background Photo with Deep Ebony & Royal Ulos Maroon Scrim */}
      <div className="absolute inset-0 z-0 overflow-hidden">
        <img
          src="/assets/dea-juna/couple-bg-1.jpg"
          alt="Felicya & Hito Royal Batak Ulos"
          className="w-full h-full object-cover object-center opacity-32 filter contrast-[1.06] brightness-75 scale-105 animate-[pulse_18s_ease-in-out_infinite]"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-[#141111]/92 via-[#2B1216]/72 to-[#0E0A0A]/95" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(139,30,40,0.16)_0%,rgba(14,10,10,0.9)_75%)]" />
      </div>

      <BatakUlosBg opacity={0.11} tone="gold" />

      {/* Woven Ulos Gold Double Frame & Gorga Corners */}
      <div className="absolute inset-7 border border-[#ECC986]/30 pointer-events-none z-10" />
      <BatakGorgaCorner position="top-left" tone="gold" className="absolute top-6 left-6" />
      <BatakGorgaCorner position="top-right" tone="gold" className="absolute top-6 right-6" />
      <BatakGorgaCorner position="bottom-left" tone="gold" className="absolute bottom-6 left-6" />
      <BatakGorgaCorner position="bottom-right" tone="gold" className="absolute bottom-6 right-6" />
      <BatakUlosAccent variant="left" className="absolute left-12 bottom-16 opacity-90" />
      <BatakUlosAccent variant="right" className="absolute right-12 bottom-16 opacity-90" />

      {/* Top Header */}
      <div className="relative z-20 flex items-center justify-between pt-4 px-8 border-b border-[#ECC986]/20 pb-4">
        <span className="font-sans text-[11px] tracking-[0.35em] text-[#ECC986] uppercase font-semibold">
          {data.editionLabel}
        </span>
        <span className="font-serif italic text-sm text-[#E8D5C4]">
          Horas • Ulaon Unjuk
        </span>
      </div>

      {/* Center Content */}
      <div className="relative z-20 max-w-xl mx-auto text-center flex flex-col items-center">
        <BatakBolonCrest variant="dark" className="mb-5" />

        <span className="font-sans text-[10px] tracking-[0.35em] text-[#ECC986] uppercase font-semibold mb-4">
          HORAS • THE ROYAL BATAK WEDDING OF
        </span>

        <h1 className="font-serif text-6xl xl:text-7xl font-normal tracking-tight text-[#F9F4EE] leading-[1.02] mb-5 drop-shadow-[0_6px_24px_rgba(0,0,0,0.75)]">
          {data.bride.nickname}
          <span className="block font-serif italic text-4xl xl:text-5xl text-[#ECC986] my-2 font-light">
            &amp;
          </span>
          {data.groom.nickname}
        </h1>

        <p className="font-serif italic text-lg text-[#E8D5C4] max-w-md leading-relaxed mb-8">
          &ldquo;{data.tagline}&rdquo;
        </p>

        <div className="inline-flex flex-wrap items-center justify-center gap-5 px-6 py-3 rounded-full bg-[#2B1216]/85 backdrop-blur-md border border-[#ECC986]/40 shadow-lg text-xs text-[#F9F4EE] font-sans">
          <div className="flex items-center gap-2">
            <Calendar className="w-3.5 h-3.5 text-[#ECC986]" />
            <span>{data.event.dateDisplay}</span>
          </div>
          <span className="text-[#D4A459]">•</span>
          <div className="flex items-center gap-2">
            <MapPin className="w-3.5 h-3.5 text-[#ECC986]" />
            <span>The Glasshouse SCBD, Jakarta</span>
          </div>
        </div>
      </div>

      {/* Bottom Footer */}
      <div className="relative z-20 flex items-center justify-between px-8 border-t border-[#ECC986]/20 pt-4 text-[10px] font-sans tracking-[0.3em] text-[#E8D5C4] uppercase">
        <span>FELICYA ANGELISTA &amp; CAESAR HITO</span>
        <span>PRO TIER • N° 10</span>
      </div>
    </div>
  );
};
