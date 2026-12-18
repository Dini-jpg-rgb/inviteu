"use client";

import React from 'react';
import {
  VogueEditorialBg,
  VogueCornerBracket,
  VogueEditorialDivider,
} from './VogueOrnaments';

interface VogueClosingProps {
  title?: string;
  message?: string;
}

export const VogueClosing: React.FC<VogueClosingProps> = ({ title, message }) => {
  return (
    <section
      id="closing"
      className="relative w-full -mt-8 pt-20 pb-64 px-5 bg-gradient-to-b from-[#111216] via-[#0c0d11] to-[#07080a] text-white overflow-hidden rounded-t-[46px] sm:rounded-t-[50px] border-t-2 border-[#cfa866] shadow-[0_-16px_40px_rgba(0,0,0,0.85)] z-20 text-center"
    >
      {/* Background Banner with Dark Editorial Gradient */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden opacity-25 z-0">
        <img
          src="/assets/dea-juna/couple-bg-3.jpg"
          alt="Closing Backdrop"
          className="w-full h-full object-cover object-center scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#111216] via-[#0e0f13]/80 to-[#07080a]" />
      </div>

      {/* Editorial Grid Watermark & Architectural Corner Brackets */}
      <VogueEditorialBg theme="dark" opacity={0.12} />
      <VogueCornerBracket position="top-left" className="absolute top-6 left-4 z-10 opacity-75" />
      <VogueCornerBracket position="top-right" className="absolute top-6 right-4 z-10 opacity-75" />

      <div className="relative z-10 max-w-[390px] mx-auto flex flex-col items-center">
        
        {/* Editorial Subtitle */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[#cfa866]/45 bg-[#16171d]/85 backdrop-blur-md text-[#f4cf68] font-sans text-[10px] tracking-[0.25em] uppercase font-semibold mb-4 shadow-lg">
          <span>{title ?? "EPILOGUE • UNTUK SAHABAT & KELUARGA"}</span>
        </div>

        {/* Narrative */}
        <p className="font-sans text-xs sm:text-[13px] text-[#f8f6f0]/90 leading-relaxed max-w-[320px] mb-8 drop-shadow-sm">
          Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir serta memberikan doa restu kepada kami dalam memulai babak baru kehidupan pernikahan ini.
        </p>

        {/* Monogram Seal */}
        <div className="relative flex items-center justify-center w-20 h-20 rounded-full border-2 border-[#cfa866]/70 bg-gradient-to-br from-[#16171d] to-[#111216] shadow-[0_4px_24px_rgba(207,168,102,0.25)] mb-4">
          <span className="font-serif text-2xl text-[#f4cf68] font-light tracking-widest">
            F&amp;H
          </span>
          <div className="absolute -inset-1.5 rounded-full border border-[#cfa866]/30 pointer-events-none" />
        </div>

        {/* Couple Signature Names */}
        <h3 className="font-serif text-3xl sm:text-4xl text-white font-normal tracking-wide mb-2 drop-shadow-md">
          Felicya <span className="text-[#cfa866] italic">&amp;</span> Hito
        </h3>

        <VogueEditorialDivider className="my-2.5" />

        <p className="font-sans text-xs text-[#f4cf68] tracking-[0.2em] uppercase font-semibold mb-1">
          Beserta Keluarga Besar
        </p>

        <p className="font-sans text-[11px] text-[#f8f6f0]/75 mb-7">
          Keluarga Pratikto H.P. &amp; Keluarga Michael E.
        </p>

        {/* Magazine Footer */}
        <p className="text-[10px] text-[#f8f6f0]/55 font-sans tracking-[0.24em] uppercase">{message ?? "Digital Wedding Invitation • Modern Vogue Editorial"}</p>
      </div>

      {/* Bespoke Vogue Noir & Champagne-Gold Couture Floral Closing Garden */}
      <div className="absolute inset-x-0 bottom-0 pointer-events-none select-none z-[5] overflow-hidden">
        <div className="w-full animate-nusantara-sway origin-bottom">
          <img
            src="/assets/vogue-editorial/vogue-closing-garden.png"
            alt="Vogue Noir & Champagne Gold Closing Floral Garden"
            className="w-full h-auto object-cover object-bottom block drop-shadow-[0_-10px_28px_rgba(0,0,0,0.9)]"
          />
        </div>
        {/* Subtle bottom obsidian veil so floating dock stays ultra-legible */}
        <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#07080a]/85 via-[#07080a]/35 to-transparent" />
      </div>
    </section>
  );
};
