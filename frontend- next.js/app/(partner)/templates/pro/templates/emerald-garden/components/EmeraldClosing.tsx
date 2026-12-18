"use client";

import React from 'react';
import { EmeraldGardenData } from '../types';
import {
  EmeraldCrest,
  EmeraldFireflies,
  EmeraldGlasshouseBg,
  EmeraldCornerArch,
  EmeraldDivider,
} from './EmeraldOrnaments';

interface EmeraldClosingProps {
  data: EmeraldGardenData;
  title?: string;
  message?: string;
}

export const EmeraldClosing: React.FC<EmeraldClosingProps> = ({ data, title, message }) => {
  return (
    <footer className="relative w-full -mt-6 pt-20 pb-64 px-6 bg-gradient-to-b from-[#0A1F18] via-[#081913] to-[#05110D] text-[#F4F1EA] overflow-hidden rounded-t-[44px] border-t-2 border-[#D4AF6A]/65 shadow-[0_-16px_40px_rgba(0,0,0,0.65)] z-20 text-center">
      {/* Conservatory Lattice & Architectural Corner Arches */}
      <EmeraldGlasshouseBg theme="dark" opacity={0.14} />
      <EmeraldCornerArch position="top-left" className="absolute top-6 left-4 z-10 opacity-80" />
      <EmeraldCornerArch position="top-right" className="absolute top-6 right-4 z-10 opacity-80" />
      <EmeraldFireflies />

      <div className="relative z-10 max-w-[360px] mx-auto flex flex-col items-center">
        <EmeraldCrest className="mb-5" />

        <div className="inline-flex items-center gap-2 px-4 py-1 rounded-full border border-[#D4AF6A]/40 bg-[#0F2920]/85 text-[#E8C988] font-sans text-[10px] tracking-[0.28em] uppercase font-semibold mb-4 shadow-sm">
          <span>{title ?? "WITH GRATITUDE"}</span>
        </div>

        <p className="font-serif italic text-sm text-[#C6DCD0] leading-relaxed max-w-[310px] mb-7">{message ?? "Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu."}</p>

        <h3 className="font-serif text-3xl sm:text-4xl text-[#F4F1EA] font-normal tracking-wide mb-2 drop-shadow-md">
          {data.bride.nickname}
          <span className="font-serif italic text-2xl sm:text-3xl text-[#E8C988] mx-2">&amp;</span>
          {data.groom.nickname}
        </h3>

        <EmeraldDivider className="my-2.5" />

        <span className="font-sans text-[10px] tracking-[0.25em] text-[#E8C988] uppercase font-semibold mb-2">
          {data.event.dateDisplay}
        </span>

        <span className="font-sans text-[9.5px] tracking-[0.22em] text-[#A7C4B5]/75 uppercase">
          Digital Wedding Invitation • Emerald Garden
        </span>
      </div>

      {/* Bespoke Deep Emerald Botanical Conservatory Closing Garden */}
      <div className="absolute inset-x-0 bottom-0 pointer-events-none select-none z-[5] overflow-hidden">
        <div className="w-full animate-nusantara-sway origin-bottom">
          <img
            src="/assets/emerald-garden/emerald-closing-garden.png"
            alt="Emerald Garden Botanical Conservatory Closing Artwork"
            className="w-full h-auto object-cover object-bottom block drop-shadow-[0_-10px_28px_rgba(0,0,0,0.85)]"
          />
        </div>
        {/* Subtle dark emerald veil at very bottom for ultra-clean Dock legibility */}
        <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#05110D]/85 via-[#05110D]/35 to-transparent" />
      </div>
    </footer>
  );
};
