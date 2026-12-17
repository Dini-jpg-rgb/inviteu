"use client";

import React from 'react';
import { SakuraKyotoData } from '../types';
import {
  SakuraSeigaihaBg,
  SakuraHankoCrest,
  SakuraCornerKintsugi,
  SakuraDivider,
  SakuraBranch,
  SakuraSlidingBackdrop,
} from './SakuraOrnaments';
import { SakuraReveal } from './SakuraReveal';

interface SakuraClosingProps {
  data: SakuraKyotoData;
  title?: string;
  message?: string;
}

export const SakuraClosing: React.FC<SakuraClosingProps> = ({ data, title, message }) => {
  return (
    <footer className="relative w-full -mt-6 pt-16 pb-64 px-6 bg-[#1E1518] text-[#FDF8F5] overflow-hidden rounded-t-[44px] border-t-2 border-[#EAD0A2]/60 shadow-[0_-16px_40px_rgba(30,21,24,0.75)] z-20 text-center">
      <SakuraSlidingBackdrop tone="dark-lacquer" startOffset={0} intervalMs={5200} />
      <SakuraSeigaihaBg opacity={0.12} tone="gold" />
      <SakuraCornerKintsugi position="top-left" tone="gold" className="absolute top-6 left-4 opacity-65" />
      <SakuraCornerKintsugi position="top-right" tone="gold" className="absolute top-6 right-4 opacity-65" />
      <SakuraBranch variant="left" className="absolute -left-2 top-24 opacity-50" />
      <SakuraBranch variant="right" className="absolute -right-2 top-24 opacity-50" />

      <SakuraReveal className="relative z-20 max-w-[360px] mx-auto flex flex-col items-center">
        <SakuraHankoCrest variant="dark" className="mb-4" />

        <span className="inline-block px-4 py-1 rounded-full bg-[#2B1B20]/90 border border-[#EAD0A2]/35 font-sans text-[10px] tracking-[0.3em] text-[#F4B8C4] uppercase font-semibold mb-4">
          ARIGATOU GOZAIMASU
        </span>

        <p className="font-serif italic text-sm text-[#E6D1D5] leading-relaxed max-w-[300px] mx-auto mb-6">{message ?? "Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu."}</p>

        <h3 className="font-serif text-3xl text-[#FDF8F5] font-normal tracking-wide mb-2">
          {data.bride.nickname}
          <span className="font-serif italic text-2xl text-[#F4B8C4] mx-2">&amp;</span>
          {data.groom.nickname}
        </h3>

        <SakuraDivider tone="gold" className="my-2.5" />

        <span className="font-sans text-[10px] tracking-[0.25em] text-[#E6D1D5] uppercase">
          {data.event.dateDisplay}
        </span>

        <div className="mt-6 flex flex-col items-center gap-1 opacity-85">
          <span className="font-sans text-[9px] tracking-[0.28em] text-[#EAD0A2] uppercase font-semibold">
            SAKURA KYOTO · PRO TEMPLATE
          </span>
          <span className="font-sans text-[10px] text-[#E6D1D5]/80">
            Dibuat dengan penuh cinta oleh INVITEU
          </span>
        </div>
      </SakuraReveal>

      {/* Bespoke Kyoto Sakura Blossom Garden Bottom Artwork */}
      <div className="absolute bottom-0 left-0 right-0 w-full pointer-events-none select-none z-10 overflow-hidden">
        <div
          className="absolute inset-x-0 bottom-0 h-28 z-10"
          style={{
            background:
              'linear-gradient(0deg, rgba(20,14,16,0.92) 0%, rgba(30,21,24,0.58) 55%, rgba(30,21,24,0) 100%)',
          }}
        />
        <img
          src="/assets/sakura-kyoto/sakura-closing-garden.png"
          alt="Kyoto Sakura Blossom Garden"
          className="w-full h-auto block object-bottom animate-nusantara-sway drop-shadow-[0_-10px_28px_rgba(0,0,0,0.85)]"
        />
      </div>
    </footer>
  );
};
