"use client";

import React from 'react';
import { ChineseImperialData } from '../types';
import {
  ChineseLatticeBg,
  ChineseLatticeCorner,
  ShuangxiMedallion,
  ChineseCloudDivider,
  ChineseDragonWatermark,
} from './ChineseOrnaments';

interface ChineseDesktopCoverProps {
  data: ChineseImperialData;
}

export const ChineseDesktopCover: React.FC<ChineseDesktopCoverProps> = ({ data }) => {
  return (
    <div className="hidden lg:flex fixed top-0 left-0 bottom-0 right-[430px] z-10 overflow-hidden bg-[#3B070B] border-r border-[#E5C17B]/40 flex-col justify-between items-center p-10 select-none">
      {/* Background Prewedding Poster with Rich Imperial Red Silk Overlay */}
      <div className="absolute inset-0 pointer-events-none z-0">
        <img
          src="/assets/dea-juna/cover-poster.jpg"
          alt="Felicya & Hito Imperial Chinoiserie"
          className="w-full h-full object-cover object-center scale-105 opacity-70"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(74,9,13,0.84) 0%, rgba(114,15,21,0.52) 48%, rgba(48,5,8,0.94) 100%)',
          }}
        />
      </div>

      <ChineseLatticeBg opacity={0.11} tone="gold" />

      {/* Subtle Giant Twin Dragon Halo Aura behind Stage */}
      <ChineseDragonWatermark
        opacity={0.1}
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[560px] h-[560px] z-0"
      />

      <ChineseLatticeCorner position="top-left" tone="gold" className="absolute top-6 left-6" />
      <ChineseLatticeCorner position="top-right" tone="gold" className="absolute top-6 right-6" />
      <ChineseLatticeCorner position="bottom-left" tone="gold" className="absolute bottom-6 left-6" />
      <ChineseLatticeCorner position="bottom-right" tone="gold" className="absolute bottom-6 right-6" />

      {/* Top Ornamental Header */}
      <div className="relative z-10 pt-1">
        <ChineseCloudDivider tone="gold" />
      </div>

      {/* Center Hero Showcase with Coiled Twin Golden Dragons around 囍 */}
      <div className="relative z-10 max-w-xl text-center flex flex-col items-center my-auto px-4">
        <ShuangxiMedallion initials="F & H" variant="dark" size="md" showDragonHalo className="mb-3" />

        <div className="inline-flex items-center px-5 py-1.5 rounded-full border border-[#E5C17B]/65 bg-[#7A1016]/85 backdrop-blur-md text-[#F5DFB0] font-sans text-xs tracking-[0.28em] uppercase font-semibold mb-4 shadow-lg">
          <span>{data.editionLabel}</span>
        </div>

        <h1 className="font-serif text-6xl xl:text-7xl text-[#FAF3E8] font-normal tracking-wide leading-tight drop-shadow-[0_4px_24px_rgba(0,0,0,0.85)] mb-2.5">
          <span>{data.bride.nickname}</span>
          <span className="font-serif italic text-5xl xl:text-6xl text-[#E5C17B] mx-4">&amp;</span>
          <span>{data.groom.nickname}</span>
        </h1>

        <ChineseCloudDivider tone="gold" className="my-3" />

        <p className="font-sans text-xs tracking-[0.26em] text-[#F5DFB0] uppercase font-semibold mb-5">
          Tea Pai &bull; Holy Matrimony &bull; {data.event.dateDisplay}
        </p>

        <div
          className="max-w-md rounded-2xl p-5 border border-[#E5C17B]/45 backdrop-blur-md shadow-xl text-center"
          style={{ backgroundColor: 'rgba(66, 8, 12, 0.78)' }}
        >
          <p className="font-serif italic text-sm text-[#FAF3E8]/95 leading-relaxed mb-2">
            &ldquo;Demikianlah mereka bukan lagi dua, melainkan satu. Karena itu, apa yang telah dipersatukan Allah, tidak boleh diceraikan manusia.&rdquo;
          </p>
          <span className="font-sans text-[11px] font-semibold text-[#E5C17B] tracking-[0.25em] uppercase">
            Matius 19 : 6
          </span>
        </div>

        <p className="mt-4 font-serif italic text-xs text-[#F5DFB0]/85">{data.tagline}</p>
      </div>

      {/* Bottom Ornamental Footer */}
      <div className="relative z-10 pb-1">
        <ChineseCloudDivider tone="gold" />
      </div>
    </div>
  );
};
