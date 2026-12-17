"use client";

import React from 'react';
import { Calendar, MapPin } from 'lucide-react';
import { CelestialMidnightData } from '../types';
import {
  CelestialStarfieldBg,
  CelestialMoonCrest,
  CelestialCornerFrame,
  CelestialConstellation,
} from './CelestialOrnaments';

interface CelestialDesktopCoverProps {
  data: CelestialMidnightData;
}

export const CelestialDesktopCover: React.FC<CelestialDesktopCoverProps> = ({ data }) => {
  return (
    <div className="hidden lg:flex fixed top-0 left-0 bottom-0 right-[430px] z-10 overflow-hidden bg-[#070B19] select-none flex-col justify-between p-12 border-r border-[#94A3B8]/25">
      {/* Background Photo with Deep Sapphire & Starlight Scrim */}
      <div className="absolute inset-0 z-0 overflow-hidden">
        <img
          src="/assets/dea-juna/couple-bg-1.jpg"
          alt="Felicya & Hito Celestial Midnight"
          className="w-full h-full object-cover object-center opacity-35 filter saturate-[0.65] contrast-[1.05] brightness-75 scale-105 animate-[pulse_18s_ease-in-out_infinite]"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-[#070B19]/92 via-[#0D152E]/75 to-[#040711]/95" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(56,189,248,0.08)_0%,rgba(4,7,17,0.9)_75%)]" />
      </div>

      <CelestialStarfieldBg opacity={0.28} />

      {/* Platinum Double Frame & Art-Deco Corner Geometry */}
      <div className="absolute inset-7 border border-[#CBD5E1]/25 pointer-events-none z-10" />
      <CelestialCornerFrame position="top-left" className="absolute top-6 left-6" />
      <CelestialCornerFrame position="top-right" className="absolute top-6 right-6" />
      <CelestialCornerFrame position="bottom-left" className="absolute bottom-6 left-6" />
      <CelestialCornerFrame position="bottom-right" className="absolute bottom-6 right-6" />
      <CelestialConstellation variant="left" className="absolute left-10 bottom-14 opacity-75" />
      <CelestialConstellation variant="right" className="absolute right-10 bottom-14 opacity-75" />

      {/* Top Header */}
      <div className="relative z-20 flex items-center justify-between pt-4 px-8 border-b border-[#94A3B8]/20 pb-4">
        <span className="font-sans text-[11px] tracking-[0.35em] text-[#E2E8F0] uppercase font-semibold">
          {data.editionLabel}
        </span>
        <span className="font-serif italic text-sm text-[#94A3B8]">
          Midnight Starlight Gala
        </span>
      </div>

      {/* Center Content */}
      <div className="relative z-20 max-w-xl mx-auto text-center flex flex-col items-center">
        <CelestialMoonCrest className="mb-5" />

        <span className="font-sans text-[10px] tracking-[0.35em] text-[#CBD5E1] uppercase font-semibold mb-4">
          THE CELESTIAL WEDDING OF
        </span>

        <h1 className="font-serif text-6xl xl:text-7xl font-normal tracking-tight text-[#F8FAFC] leading-[1.02] mb-5 drop-shadow-[0_6px_24px_rgba(0,0,0,0.75)]">
          {data.bride.nickname}
          <span className="block font-serif italic text-4xl xl:text-5xl text-[#E2E8F0] my-2 font-light">
            &amp;
          </span>
          {data.groom.nickname}
        </h1>

        <p className="font-serif italic text-lg text-[#CBD5E1] max-w-md leading-relaxed mb-8">
          &ldquo;{data.tagline}&rdquo;
        </p>

        <div className="inline-flex flex-wrap items-center justify-center gap-5 px-6 py-3 rounded-full bg-[#0D152E]/85 backdrop-blur-md border border-[#CBD5E1]/35 shadow-lg text-xs text-[#F8FAFC] font-sans">
          <div className="flex items-center gap-2">
            <Calendar className="w-3.5 h-3.5 text-[#E2E8F0]" />
            <span>{data.event.dateDisplay}</span>
          </div>
          <span className="text-[#94A3B8]">•</span>
          <div className="flex items-center gap-2">
            <MapPin className="w-3.5 h-3.5 text-[#E2E8F0]" />
            <span>The Glasshouse SCBD, Jakarta</span>
          </div>
        </div>
      </div>

      {/* Bottom Footer */}
      <div className="relative z-20 flex items-center justify-between px-8 border-t border-[#94A3B8]/20 pt-4 text-[10px] font-sans tracking-[0.3em] text-[#94A3B8] uppercase">
        <span>FELICYA ANGELISTA &amp; CAESAR HITO</span>
        <span>PRO TIER • N° 07</span>
      </div>
    </div>
  );
};
