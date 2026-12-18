"use client";

import React from 'react';
import { BatakUlosData } from '../types';
import {
  BatakUlosBg,
  BatakBolonCrest,
  BatakGorgaCorner,
  BatakDivider,
  BatakUlosAccent,
  BatakSlidingBackdrop,
} from './BatakOrnaments';
import { BatakReveal } from './BatakReveal';

interface BatakClosingProps {
  data: BatakUlosData;
  title?: string;
  message?: string;
}

export const BatakClosing: React.FC<BatakClosingProps> = ({ data, title, message }) => {
  return (
    <footer className="relative w-full -mt-6 pt-16 pb-64 px-6 bg-[#141111] text-[#F9F4EE] overflow-hidden rounded-t-[44px] border-t-2 border-[#ECC986]/65 shadow-[0_-16px_40px_rgba(0,0,0,0.8)] z-20 text-center">
      <BatakSlidingBackdrop tone="dark-ebony" startOffset={0} intervalMs={5200} />
      <BatakUlosBg opacity={0.12} tone="gold" />
      <BatakGorgaCorner position="top-left" tone="gold" className="absolute top-6 left-4 opacity-65" />
      <BatakGorgaCorner position="top-right" tone="gold" className="absolute top-6 right-4 opacity-65" />
      <BatakUlosAccent variant="left" className="absolute left-2 top-24 opacity-50" />
      <BatakUlosAccent variant="right" className="absolute right-2 top-24 opacity-50" />

      <BatakReveal className="relative z-20 max-w-[360px] mx-auto flex flex-col items-center">
        <BatakBolonCrest variant="dark" className="mb-4" />

        <span className="inline-block px-4 py-1 rounded-full bg-[#2B1216]/90 border border-[#ECC986]/40 font-sans text-[10px] tracking-[0.3em] text-[#ECC986] uppercase font-semibold mb-4">
          MAULIATE GODANG • HORAS
        </span>

        <p className="font-serif italic text-sm text-[#E8D5C4] leading-relaxed max-w-[300px] mx-auto mb-6">{message ?? "Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu."}</p>

        <h3 className="font-serif text-3xl text-[#F9F4EE] font-normal tracking-wide mb-2">
          {data.bride.nickname}
          <span className="font-serif italic text-2xl text-[#ECC986] mx-2">&amp;</span>
          {data.groom.nickname}
        </h3>

        <BatakDivider tone="gold" className="my-2.5" />

        <span className="font-sans text-[10px] tracking-[0.25em] text-[#E8D5C4] uppercase">
          {data.event.dateDisplay}
        </span>

        <div className="mt-6 flex flex-col items-center gap-1 opacity-85">
          <span className="font-sans text-[9px] tracking-[0.28em] text-[#ECC986] uppercase font-semibold">
            ROYAL BATAK ULOS · PRO TEMPLATE
          </span>
          <span className="font-sans text-[10px] text-[#E8D5C4]/80">
            Dibuat dengan penuh cinta oleh INVITEU
          </span>
        </div>
      </BatakReveal>

      {/* Bespoke Royal Batak Crimson & Sortali Gold Floral Bottom Artwork */}
      <div className="absolute bottom-0 left-0 right-0 w-full pointer-events-none select-none z-10 overflow-hidden">
        <div
          className="absolute inset-x-0 bottom-0 h-28 z-10"
          style={{
            background:
              'linear-gradient(0deg, rgba(14,11,11,0.92) 0%, rgba(20,17,17,0.58) 55%, rgba(20,17,17,0) 100%)',
          }}
        />
        <img
          src="/assets/batak-ulos/batak-closing-garden.png"
          alt="Royal Batak Ulos Crimson & Gold Floral Garden"
          className="w-full h-auto block object-bottom animate-nusantara-sway drop-shadow-[0_-10px_28px_rgba(0,0,0,0.9)]"
        />
      </div>
    </footer>
  );
};
