"use client";

import React from 'react';
import { ChineseImperialData } from '../types';
import {
  ChineseSlidingBackdrop,
  ChineseLatticeBg,
  ChineseLatticeCorner,
  ShuangxiMedallion,
  ChineseCloudDivider,
  ChineseLanternAccent,
} from './ChineseOrnaments';
import { ChineseReveal } from './ChineseReveal';

interface ChineseClosingProps {
  data: ChineseImperialData;
  title?: string;
  message?: string;
}

export const ChineseClosing: React.FC<ChineseClosingProps> = ({ data, title, message }) => {
  return (
    <footer className="relative w-full -mt-6 pt-16 pb-72 px-6 bg-[#3B070B] text-[#FAF3E8] overflow-hidden rounded-t-[44px] border-t-2 border-[#E5C17B]/75 shadow-[0_-16px_40px_rgba(0,0,0,0.8)] z-20 text-center">
      <ChineseSlidingBackdrop tone="dark-lacquer" startOffset={0} intervalMs={5200} />
      <ChineseLatticeBg opacity={0.1} tone="gold" />
      <ChineseLatticeCorner position="top-left" tone="gold" className="absolute top-6 left-4 opacity-70" />
      <ChineseLatticeCorner position="top-right" tone="gold" className="absolute top-6 right-4 opacity-70" />
      <ChineseLanternAccent variant="left" className="absolute left-2 top-24 opacity-75" />
      <ChineseLanternAccent variant="right" className="absolute right-2 top-24 opacity-75" />

      <ChineseReveal className="relative z-20 max-w-[360px] mx-auto flex flex-col items-center">
        <ShuangxiMedallion initials="F & H" variant="dark" size="md" showDragonHalo className="mb-3" />

        <span className="inline-block px-4 py-1 rounded-full bg-[#8C1616]/90 border border-[#E5C17B]/60 font-sans text-[10px] tracking-[0.28em] text-[#F5DFB0] uppercase font-semibold mb-4 shadow-md">
          谢谢 • XIÈXIE • TERIMA KASIH
        </span>

        <p className="font-serif italic text-sm text-[#FAF3E8]/90 leading-relaxed max-w-[305px] mx-auto mb-6">{message ?? "Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu bagi kedua mempelai."}</p>

        <h3 className="font-serif text-3xl text-[#FAF3E8] font-normal tracking-wide mb-2">
          {data.bride.nickname}
          <span className="font-serif italic text-2xl text-[#E5C17B] mx-2">&amp;</span>
          {data.groom.nickname}
        </h3>

        <ChineseCloudDivider tone="gold" className="my-2.5" />

        <span className="font-sans text-[10px] tracking-[0.25em] text-[#F5DFB0] uppercase">
          {data.event.dateDisplay}
        </span>

        <div className="mt-6 flex flex-col items-center gap-1 opacity-90">
          <span className="font-sans text-[9px] tracking-[0.26em] text-[#E5C17B] uppercase font-semibold">
            IMPERIAL CHINOISERIE · PRO 11 TEMPLATE
          </span>
          <span className="font-sans text-[10px] text-[#FAF3E8]/75">
            Dibuat dengan penuh cinta oleh INVITEU
          </span>
        </div>
      </ChineseReveal>

      {/* Bespoke Transparent Imperial Golden Dragon & Crimson Peony Bottom Artwork */}
      <div className="absolute bottom-14 left-0 right-0 w-full pointer-events-none select-none z-10 overflow-hidden">
        <div
          className="absolute inset-x-0 bottom-0 h-16 z-10"
          style={{
            background:
              'linear-gradient(0deg, rgba(59,7,11,0.92) 0%, rgba(59,7,11,0.4) 55%, rgba(59,7,11,0) 100%)',
          }}
        />
        <img
          src="/assets/chinese-imperial/chinese-dragon-footer.png"
          alt="Imperial Golden Dragon & Crimson Peony Floral Border"
          className="w-full h-auto block object-bottom animate-nusantara-sway drop-shadow-[0_-10px_28px_rgba(0,0,0,0.85)]"
        />
      </div>
    </footer>
  );
};
