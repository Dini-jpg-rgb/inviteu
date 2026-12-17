"use client";

import React, { useState } from 'react';
import {
  Calendar,
  Clock,
  MapPin,
  ExternalLink,
  Navigation,
  Gem,
  Wine,
  Copy,
  Check,
} from 'lucide-react';
import { VogueEditorialData } from '../types';
import { VogueFloral } from './VogueFloral';
import {
  VogueEditorialBg,
  VogueCornerBracket,
  VogueEditorialDivider,
} from './VogueOrnaments';

interface VogueEventProps {
  event: VogueEditorialData['event'];
  tagline?: string;
  title?: string;
  akadTitle?: string;
  resepsiTitle?: string;
}

export const VogueEvent: React.FC<VogueEventProps> = ({ event, tagline, title, akadTitle, resepsiTitle }) => {
  const [copiedAddress, setCopiedAddress] = useState(false);

  const handleCopyAddress = () => {
    const fullAddress = `${event.venueName}, ${event.address}`;
    navigator.clipboard.writeText(fullAddress);
    setCopiedAddress(true);
    setTimeout(() => setCopiedAddress(false), 2500);
  };

  return (
    <section
      id="event"
      className="relative w-full -mt-8 pt-16 pb-24 px-5 bg-[#16171d] text-white overflow-hidden rounded-t-[46px] sm:rounded-t-[50px] border-t-2 border-[#cfa866] shadow-[0_-16px_40px_rgba(0,0,0,0.85)] z-20"
    >
      {/* Editorial Grid Watermark & Architectural Corner Brackets */}
      <VogueEditorialBg theme="dark" opacity={0.11} />
      <VogueCornerBracket position="top-left" className="absolute top-6 left-4 z-10 opacity-70" />
      <VogueCornerBracket position="top-right" className="absolute top-6 right-4 z-10 opacity-70" />

      {/* Dynamic Swaying White Floral Branches */}
      <VogueFloral
        variant="left"
        size="md"
        opacity={0.34}
        className="absolute -left-6 top-20"
      />
      <VogueFloral
        variant="right"
        size="md"
        opacity={0.34}
        className="absolute -right-6 bottom-20"
      />

      <div className="relative z-10 max-w-[390px] mx-auto flex flex-col items-center">
        
        {/* Section Badge */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-[#cfa866]/40 bg-[#111216]/80 backdrop-blur-md text-[#f4cf68] font-sans text-[10px] tracking-[0.25em] uppercase font-semibold mb-3 shadow-sm">
          <span>{tagline ?? "THE CELEBRATION"}</span>
        </div>

        <h2 className="font-serif text-3xl sm:text-4xl text-white font-normal tracking-wide text-center mb-2">{title ?? (<>
          Rangkaian Acara
        </>)}</h2>

        <VogueEditorialDivider className="mb-3" />

        <p className="font-sans text-xs text-[#f8f6f0]/75 tracking-wider uppercase text-center mb-8">
          {event.dateDisplay}
        </p>

        {/* Master Luxury Event Card */}
        <div className="w-full bg-[#111216]/88 border border-[#cfa866]/35 backdrop-blur-md rounded-[32px] p-6 shadow-2xl space-y-6">
          
          {/* Item 1: Pemberkatan Nikah */}
          <div className="pb-6 border-b border-[#cfa866]/20">
            <div className="flex items-start gap-3.5 mb-3">
              {/* Gold Circular Medallion Icon */}
              <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#cfa866]/25 to-[#16171d] border border-[#cfa866]/60 flex items-center justify-center shrink-0 shadow-[0_0_16px_rgba(207,168,102,0.2)]">
                <Gem className="w-5 h-5 text-[#f4cf68]" />
              </div>

              <div className="flex-1 text-left">
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#cfa866]/15 border border-[#cfa866]/30 text-[#f4cf68] text-[9px] font-sans font-semibold tracking-[0.18em] uppercase mb-1">
                  Holy Matrimony
                </span>
                <h3 className="font-serif text-xl font-medium text-white tracking-wide leading-snug">{akadTitle ?? "Pemberkatan Nikah"}</h3>
              </div>
            </div>

            <div className="pl-[58px] space-y-1.5">
              <div className="flex items-center gap-2 text-xs text-[#f8f6f0]/80">
                <Calendar className="w-3.5 h-3.5 text-[#cfa866] shrink-0" />
                <span>{event.dateDisplay}</span>
              </div>

              <div className="flex items-center gap-2 text-xs text-[#f4cf68]">
                <Clock className="w-3.5 h-3.5 text-[#cfa866] shrink-0" />
                <span className="font-mono font-medium">{event.blessingTime}</span>
              </div>
            </div>
          </div>

          {/* Item 2: Resepsi Pernikahan */}
          <div className="pb-6 border-b border-[#cfa866]/20">
            <div className="flex items-start gap-3.5 mb-3">
              {/* Gold Circular Medallion Icon */}
              <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#cfa866]/25 to-[#16171d] border border-[#cfa866]/60 flex items-center justify-center shrink-0 shadow-[0_0_16px_rgba(207,168,102,0.2)]">
                <Wine className="w-5 h-5 text-[#f4cf68]" />
              </div>

              <div className="flex-1 text-left">
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#cfa866]/15 border border-[#cfa866]/30 text-[#f4cf68] text-[9px] font-sans font-semibold tracking-[0.18em] uppercase mb-1">
                  Wedding Reception
                </span>
                <h3 className="font-serif text-xl font-medium text-white tracking-wide leading-snug">{resepsiTitle ?? "Resepsi Pernikahan"}</h3>
              </div>
            </div>

            <div className="pl-[58px] space-y-1.5">
              <div className="flex items-center gap-2 text-xs text-[#f8f6f0]/80">
                <Calendar className="w-3.5 h-3.5 text-[#cfa866] shrink-0" />
                <span>{event.dateDisplay}</span>
              </div>

              <div className="flex items-center gap-2 text-xs text-[#f4cf68]">
                <Clock className="w-3.5 h-3.5 text-[#cfa866] shrink-0" />
                <span className="font-mono font-medium">{event.receptionTime}</span>
              </div>
            </div>
          </div>

          {/* Item 3: Lokasi, Copy Address & Maps */}
          <div>
            <div className="flex items-center gap-2 text-[#cfa866] mb-2">
              <MapPin className="w-4 h-4 text-[#f4cf68] shrink-0" />
              <span className="font-serif text-lg font-medium text-white text-left">
                {event.venueName}
              </span>
            </div>

            <p className="font-sans text-xs text-[#f8f6f0]/75 leading-relaxed mb-5 pl-6 text-left">
              {event.address}
            </p>

            <div className="flex flex-col gap-2.5">
              <a
                href={event.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-gradient-to-r from-[#cfa866] via-[#dfb658] to-[#f4cf68] text-[#111216] font-sans text-xs font-bold tracking-widest uppercase shadow-lg hover:brightness-110 active:scale-95 transition-all"
              >
                <Navigation className="w-4 h-4" />
                <span>Petunjuk Arah (Google Maps)</span>
                <ExternalLink className="w-3.5 h-3.5 ml-1" />
              </a>

              <button
                type="button"
                onClick={handleCopyAddress}
                className={`w-full flex items-center justify-center gap-2 py-2.5 rounded-xl font-sans text-xs font-semibold tracking-widest uppercase transition-all active:scale-95 cursor-pointer border ${
                  copiedAddress
                    ? 'bg-emerald-600/90 text-white border-emerald-400'
                    : 'bg-[#1a1b22] text-[#f4cf68] border-[#cfa866]/45 hover:bg-[#cfa866]/15'
                }`}
              >
                {copiedAddress ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>Alamat Lokasi Tersalin!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Salin Alamat</span>
                  </>
                )}
              </button>
            </div>
          </div>

        </div>

      </div>
    </section>
  );
};
