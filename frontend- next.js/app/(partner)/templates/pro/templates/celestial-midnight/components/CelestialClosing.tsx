"use client";

import React from 'react';
import { CelestialMidnightData } from '../types';
import {
  CelestialStarfieldBg,
  CelestialMoonCrest,
  CelestialCornerFrame,
  CelestialConstellation,
  CelestialDivider,
} from './CelestialOrnaments';
import { CelestialReveal } from './CelestialReveal';

interface CelestialClosingProps {
  data: CelestialMidnightData;
  title?: string;
  message?: string;
}

export const CelestialClosing: React.FC<CelestialClosingProps> = ({ data, title, message }) => {
  return (
    <footer className="relative w-full -mt-6 pt-20 pb-64 px-6 bg-gradient-to-b from-[#070B19] via-[#060916] to-[#04060F] text-[#F8FAFC] overflow-hidden rounded-t-[44px] border-t-2 border-[#CBD5E1]/55 shadow-[0_-16px_40px_rgba(0,0,0,0.75)] z-20 text-center">
      <CelestialStarfieldBg opacity={0.3} />
      <CelestialCornerFrame position="top-left" className="absolute top-6 left-4 opacity-70" />
      <CelestialCornerFrame position="top-right" className="absolute top-6 right-4 opacity-70" />

      <CelestialReveal className="relative z-20 max-w-[360px] mx-auto flex flex-col items-center">
        <CelestialMoonCrest className="mb-4" />

        <div className="inline-flex items-center gap-2 px-4 py-1 rounded-full border border-[#CBD5E1]/35 bg-[#0D152E]/85 text-[#E2E8F0] font-sans text-[10px] tracking-[0.28em] uppercase font-semibold mb-4 shadow-sm">
          <span>{title ?? "THANK YOU"}</span>
        </div>

        <p className="font-serif italic text-sm text-[#CBD5E1] leading-relaxed max-w-[310px] mx-auto mb-6">{message ?? "Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu."}</p>

        <h3 className="font-serif text-3xl sm:text-4xl text-[#F8FAFC] font-normal tracking-wide mb-2 drop-shadow-md">
          {data.bride.nickname}
          <span className="font-serif italic text-2xl sm:text-3xl text-[#CBD5E1] mx-2">&amp;</span>
          {data.groom.nickname}
        </h3>

        <CelestialDivider className="my-2.5" />

        <span className="font-sans text-[10px] tracking-[0.25em] text-[#E2E8F0] uppercase font-semibold">
          {data.event.dateDisplay}
        </span>

        <div className="mt-5 flex flex-col items-center gap-1 opacity-80">
          <span className="font-sans text-[9px] tracking-[0.28em] text-[#BAE6FD] uppercase font-semibold">
            CELESTIAL MIDNIGHT · PRO TEMPLATE
          </span>
          <span className="font-sans text-[10px] text-[#94A3B8]">
            Dibuat dengan penuh cinta oleh INVITEU
          </span>
        </div>
      </CelestialReveal>

      {/* Constellations Flanking Above the Moonlit Floral Horizon */}
      <CelestialConstellation variant="left" className="absolute left-2 bottom-[210px] opacity-65" />
      <CelestialConstellation variant="right" className="absolute right-2 bottom-[210px] opacity-65" />

      {/* Bespoke Moonlit Midnight Sapphire & Frosted-Silver Botanical Closing Horizon */}
      <div className="absolute inset-x-0 bottom-0 pointer-events-none select-none z-[5] overflow-hidden">
        <div className="w-full animate-nusantara-sway origin-bottom">
          <img
            src="/assets/celestial-midnight/celestial-closing-garden.png"
            alt="Celestial Midnight Moonlit Silver Botanical Closing Artwork"
            className="w-full h-auto object-cover object-bottom block drop-shadow-[0_-10px_28px_rgba(0,0,0,0.9)]"
          />
        </div>
        {/* Subtle midnight veil at very bottom for ultra-clean Dock legibility */}
        <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#04060F]/85 via-[#04060F]/35 to-transparent" />
      </div>
    </footer>
  );
};
