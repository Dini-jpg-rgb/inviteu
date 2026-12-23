"use client";

import React from 'react';
import { JavaneseRoyalData } from '../types';
import {
  JavaneseKawungBg,
  JavaneseGununganCrest,
  JavaneseCornerCarving,
  JavaneseWayang,
} from './JavaneseOrnaments';

interface JavaneseClosingProps {
  data: JavaneseRoyalData;
  title?: string;
  message?: string;
}

export const JavaneseClosing: React.FC<JavaneseClosingProps> = ({ data, title, message }) => {
  return (
    <footer className="relative w-full -mt-6 pt-16 pb-[336px] px-6 bg-[#170E0A] text-[#F5EDE0] overflow-hidden rounded-t-[44px] border-t-2 border-[#D4A656]/70 shadow-[0_-16px_40px_rgba(0,0,0,0.75)] z-20 text-center">
      <JavaneseKawungBg opacity={0.08} />
      <JavaneseCornerCarving position="top-left" className="absolute top-6 left-4 opacity-60" />
      <JavaneseCornerCarving position="top-right" className="absolute top-6 right-4 opacity-60" />

      {/* Main Closing Content in Upper Clean Espresso Area (Matches PRO 1 Reference) */}
      <div className="relative z-20 max-w-[360px] mx-auto flex flex-col items-center">
        <JavaneseGununganCrest className="mb-4" />

        <span className="inline-block font-sans text-[10px] tracking-[0.3em] text-[#ECC87E] uppercase font-semibold mb-3">
          MATUR NUWUN
        </span>

        <p className="font-serif italic text-sm text-[#C9B59C] leading-relaxed max-w-[300px] mx-auto mb-6">{message ?? "Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu."}</p>

        <h3 className="font-serif text-3xl text-[#F5EDE0] font-normal tracking-wide mb-2">
          {data.bride.nickname}
          <span className="font-serif italic text-2xl text-[#ECC87E] mx-2">&amp;</span>
          {data.groom.nickname}
        </h3>

        <div className="flex items-center justify-center gap-3 my-2 text-[#D4A656]/60">
          <div className="w-10 h-[1px] bg-[#D4A656]/40" />
          <span className="text-[10px] text-[#ECC87E]">♦</span>
          <div className="w-10 h-[1px] bg-[#D4A656]/40" />
        </div>

        <span className="font-sans text-[10px] tracking-[0.25em] text-[#C9B59C] uppercase">
          {data.event.dateDisplay}
        </span>

        <div className="mt-6 flex flex-col items-center gap-1 opacity-75">
          <span className="font-sans text-[9px] tracking-[0.28em] text-[#ECC87E] uppercase font-semibold">
            MODERN JAVANESE · PRO TEMPLATE
          </span>
          <span className="font-sans text-[10px] text-[#C9B59C]/80">
            Dibuat dengan penuh cinta oleh INVITEU
          </span>
        </div>
      </div>

      {/* Wayang Figures Resting Cleanly Above the Bottom Nusantara Panorama */}
      <JavaneseWayang
        variant="left"
        size="sm"
        opacity={0.75}
        className="absolute left-3 bottom-[316px] z-10"
      />
      <JavaneseWayang
        variant="right"
        size="sm"
        opacity={0.75}
        className="absolute right-3 bottom-[316px] z-10"
      />

      {/* Full-Width Uncropped Nusantara Heritage Asset (Lifted Clear Above Floating Dock) */}
      <div className="absolute bottom-[74px] left-0 right-0 w-full pointer-events-none select-none z-10">
        <img
          src="/assets/javanese-royal/closing-nusantara-transparent.png"
          alt="Nusantara Heritage Garden & Rafflesia"
          className="w-full h-auto block object-contain object-bottom animate-nusantara-sway"
        />
      </div>
    </footer>
  );
};
