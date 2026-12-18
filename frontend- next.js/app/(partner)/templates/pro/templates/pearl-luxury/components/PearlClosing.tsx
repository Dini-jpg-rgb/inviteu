"use client";

import React from 'react';
import { PearlLuxuryData } from '../types';
import {
  PearlWaxSeal,
  PearlDove,
  PearlStationeryBg,
  PearlCornerFiligree,
  PearlDivider,
} from './PearlOrnaments';

interface PearlClosingProps {
  data: PearlLuxuryData;
  title?: string;
  message?: string;
}

export const PearlClosing: React.FC<PearlClosingProps> = ({ data, title, message }) => {
  return (
    <footer className="relative w-full -mt-6 pt-20 pb-64 px-6 bg-gradient-to-b from-[#F3EDE3] via-[#F6F1E9] to-[#EDE4D5] text-[#2C2621] overflow-hidden rounded-t-[44px] border-t border-[#B89352]/40 shadow-[0_-12px_32px_rgba(44,38,33,0.06)] z-20 text-center">
      {/* Subtle Alabaster Stationery Pattern & Corner Frames */}
      <PearlStationeryBg opacity={0.15} />
      <PearlCornerFiligree position="top-left" className="absolute top-6 left-4 z-10 opacity-80" />
      <PearlCornerFiligree position="top-right" className="absolute top-6 right-4 z-10 opacity-80" />

      {/* Twin White Doves with Roses */}
      <PearlDove size="md" variant="fly-right" pose="olive" className="absolute top-12 left-5" />
      <PearlDove size="md" variant="fly-left" pose="olive" flip className="absolute top-12 right-5" />

      <div className="relative z-10 max-w-[360px] mx-auto flex flex-col items-center">
        <PearlWaxSeal className="mb-5" />

        <div className="inline-flex items-center gap-2 px-4 py-1 rounded-full border border-[#B89352]/35 bg-white/80 text-[#9A783D] font-sans text-[10px] tracking-[0.28em] uppercase font-semibold mb-4 shadow-xs">
          <span>{title ?? "WITH GRATITUDE"}</span>
        </div>

        <p className="font-serif italic text-sm text-[#595046] leading-relaxed max-w-[310px] mb-7">{message ?? "Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu."}</p>

        <h3 className="font-serif text-3xl sm:text-4xl text-[#2C2621] font-normal tracking-wide mb-2">
          {data.bride.nickname}
          <span className="font-serif italic text-2xl sm:text-3xl text-[#B89352] mx-2">&amp;</span>
          {data.groom.nickname}
        </h3>

        <PearlDivider className="my-2.5" />

        <span className="font-sans text-[10px] tracking-[0.25em] text-[#6E6459] uppercase font-semibold mb-2">
          {data.event.dateDisplay}
        </span>

        <span className="font-sans text-[9.5px] tracking-[0.22em] text-[#9A783D]/80 uppercase">
          Digital Wedding Invitation • Pearl Luxury
        </span>
      </div>

      {/* Bespoke Alabaster Pearl & Champagne-Sage Closing Botanical Garden */}
      <div className="absolute inset-x-0 bottom-0 pointer-events-none select-none z-[5] overflow-hidden">
        <div className="w-full animate-nusantara-sway origin-bottom">
          <img
            src="/assets/pearl-luxury/pearl-closing-garden.png"
            alt="Pearl Luxury Botanical & Pearl Closing Garden"
            className="w-full h-auto object-cover object-bottom block drop-shadow-[0_-4px_16px_rgba(120,96,56,0.14)]"
          />
        </div>
        {/* Soft alabaster veil at very bottom for ultra-clean Dock legibility */}
        <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#EDE4D5]/80 via-[#EDE4D5]/30 to-transparent" />
      </div>
    </footer>
  );
};
