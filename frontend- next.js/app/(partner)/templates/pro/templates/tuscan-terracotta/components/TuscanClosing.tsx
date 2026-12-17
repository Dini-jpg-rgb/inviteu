"use client";

import React from 'react';
import { TuscanTerracottaData } from '../types';
import {
  TuscanPlasterBg,
  TuscanOliveCrest,
  TuscanCornerArch,
  TuscanDivider,
  TuscanOliveBranch,
  TuscanSlidingBackdrop,
} from './TuscanOrnaments';
import { TuscanReveal } from './TuscanReveal';

interface TuscanClosingProps {
  data: TuscanTerracottaData;
  title?: string;
  message?: string;
}

export const TuscanClosing: React.FC<TuscanClosingProps> = ({ data, title, message }) => {
  return (
    <footer className="relative w-full -mt-6 pt-16 pb-64 px-6 bg-[#2C1A12] text-[#FAF5EE] overflow-hidden rounded-t-[44px] border-t-2 border-[#E8B878]/65 shadow-[0_-16px_40px_rgba(44,26,18,0.75)] z-20 text-center">
      <TuscanSlidingBackdrop tone="dark-espresso" startOffset={0} intervalMs={5200} />
      <TuscanPlasterBg opacity={0.12} />
      <TuscanCornerArch position="top-left" tone="brass" className="absolute top-6 left-4 opacity-65" />
      <TuscanCornerArch position="top-right" tone="brass" className="absolute top-6 right-4 opacity-65" />
      <TuscanOliveBranch variant="left" className="absolute -left-2 top-24 opacity-50" />
      <TuscanOliveBranch variant="right" className="absolute -right-2 top-24 opacity-50" />

      <TuscanReveal className="relative z-20 max-w-[360px] mx-auto flex flex-col items-center">
        <TuscanOliveCrest variant="dark" className="mb-4" />

        <span className="inline-block px-4 py-1 rounded-full bg-[#3B2117]/85 border border-[#E8B878]/35 font-sans text-[10px] tracking-[0.3em] text-[#F6DFB8] uppercase font-semibold mb-4">
          GRAZIE MILLE
        </span>

        <p className="font-serif italic text-sm text-[#E5CFC0] leading-relaxed max-w-[300px] mx-auto mb-6">{message ?? "Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu."}</p>

        <h3 className="font-serif text-3xl text-[#FAF5EE] font-normal tracking-wide mb-2">
          {data.bride.nickname}
          <span className="font-serif italic text-2xl text-[#E8B878] mx-2">&amp;</span>
          {data.groom.nickname}
        </h3>

        <TuscanDivider tone="brass" className="my-2.5" />

        <span className="font-sans text-[10px] tracking-[0.25em] text-[#E5CFC0] uppercase">
          {data.event.dateDisplay}
        </span>

        <div className="mt-6 flex flex-col items-center gap-1 opacity-85">
          <span className="font-sans text-[9px] tracking-[0.28em] text-[#F6DFB8] uppercase font-semibold">
            TUSCAN TERRACOTTA · PRO TEMPLATE
          </span>
          <span className="font-sans text-[10px] text-[#E5CFC0]/80">
            Dibuat dengan penuh cinta oleh INVITEU
          </span>
        </div>
      </TuscanReveal>

      {/* Bespoke Tuscan Terracotta & Olive Garden Bottom Artwork */}
      <div className="absolute bottom-0 left-0 right-0 w-full pointer-events-none select-none z-10 overflow-hidden">
        <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#1F120C] via-[#2C1A12]/65 to-transparent z-10" />
        <img
          src="/assets/tuscan-terracotta/tuscan-closing-garden.png"
          alt="Tuscan Olive & Terracotta Floral Garden"
          className="w-full h-auto block object-bottom animate-nusantara-sway drop-shadow-[0_-10px_28px_rgba(0,0,0,0.85)]"
        />
      </div>
    </footer>
  );
};
