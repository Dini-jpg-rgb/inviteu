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
import { EmeraldGardenData } from '../types';
import {
  EmeraldFoliage,
  EmeraldFireflies,
  EmeraldGlasshouseBg,
  EmeraldCornerArch,
  EmeraldDivider,
} from './EmeraldOrnaments';

interface EmeraldEventProps {
  event: EmeraldGardenData['event'];
  tagline?: string;
  title?: string;
  akadTitle?: string;
  resepsiTitle?: string;
}

export const EmeraldEvent: React.FC<EmeraldEventProps> = ({ event, tagline, title, akadTitle, resepsiTitle }) => {
  const [copiedAddress, setCopiedAddress] = useState(false);

  const handleCopyAddress = () => {
    navigator.clipboard.writeText(`${event.venueName}, ${event.address}`);
    setCopiedAddress(true);
    setTimeout(() => setCopiedAddress(false), 2500);
  };

  return (
    <section
      id="event"
      className="relative w-full -mt-6 pt-16 pb-24 px-5 bg-[#0F2920] text-[#F4F1EA] overflow-hidden rounded-t-[44px] border-t-2 border-[#D4AF6A]/65 shadow-[0_-16px_40px_rgba(0,0,0,0.65)] z-20"
    >
      <EmeraldGlasshouseBg theme="dark" opacity={0.13} />
      <EmeraldCornerArch position="top-left" className="absolute top-6 left-4 z-10 opacity-75" />
      <EmeraldCornerArch position="top-right" className="absolute top-6 right-4 z-10 opacity-75" />
      <EmeraldFoliage variant="left" size="md" opacity={0.7} className="absolute -left-6 top-16" />
      <EmeraldFoliage variant="right" size="md" opacity={0.7} className="absolute -right-6 bottom-20" />
      <EmeraldFireflies />

      <div className="relative z-10 max-w-[380px] mx-auto flex flex-col items-center">
        <div className="inline-flex items-center gap-2 px-4 py-1 rounded-full border border-[#D4AF6A]/40 bg-[#0A1F18]/85 backdrop-blur-md text-[#E8C988] font-sans text-[10px] tracking-[0.25em] uppercase font-semibold mb-3 shadow-sm">
          <span>{tagline ?? "THE CELEBRATION"}</span>
        </div>

        <h2 className="font-serif text-3xl sm:text-4xl text-[#F4F1EA] font-normal tracking-wide text-center mb-2">{title ?? (<>
          Rangkaian Acara
        </>)}</h2>

        <EmeraldDivider className="mb-3" />

        <p className="font-sans text-xs text-[#A7C4B5] tracking-wider uppercase text-center mb-8">
          {event.dateDisplay}
        </p>

        {/* Glasshouse Event Card */}
        <div className="w-full bg-[#0A1F18]/86 border border-[#D4AF6A]/40 backdrop-blur-md rounded-[32px] p-6 shadow-2xl space-y-6">
          {/* Pemberkatan Nikah */}
          <div className="pb-6 border-b border-[#D4AF6A]/20">
            <div className="flex items-start gap-3.5 mb-3">
              <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#D4AF6A]/30 to-[#0F2920] border border-[#D4AF6A]/65 flex items-center justify-center shrink-0 shadow-[0_0_16px_rgba(212,175,106,0.22)]">
                <Gem className="w-5 h-5 text-[#E8C988]" />
              </div>
              <div className="flex-1 text-left">
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#D4AF6A]/15 border border-[#D4AF6A]/35 text-[#E8C988] text-[9px] font-sans font-semibold tracking-[0.18em] uppercase mb-1">
                  Holy Matrimony
                </span>
                <h3 className="font-serif text-xl font-medium text-[#F4F1EA] tracking-wide leading-snug">{akadTitle ?? "Pemberkatan Nikah"}</h3>
              </div>
            </div>

            <div className="pl-[58px] space-y-1.5">
              <div className="flex items-center gap-2 text-xs text-[#A7C4B5]">
                <Calendar className="w-3.5 h-3.5 text-[#D4AF6A] shrink-0" />
                <span>{event.dateDisplay}</span>
              </div>

              <div className="flex items-center gap-2 text-xs text-[#E8C988]">
                <Clock className="w-3.5 h-3.5 text-[#D4AF6A] shrink-0" />
                <span className="font-mono font-medium">{event.blessingTime}</span>
              </div>
            </div>
          </div>

          {/* Resepsi Pernikahan */}
          <div className="pb-6 border-b border-[#D4AF6A]/20">
            <div className="flex items-start gap-3.5 mb-3">
              <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#D4AF6A]/30 to-[#0F2920] border border-[#D4AF6A]/65 flex items-center justify-center shrink-0 shadow-[0_0_16px_rgba(212,175,106,0.22)]">
                <Wine className="w-5 h-5 text-[#E8C988]" />
              </div>
              <div className="flex-1 text-left">
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#D4AF6A]/15 border border-[#D4AF6A]/35 text-[#E8C988] text-[9px] font-sans font-semibold tracking-[0.18em] uppercase mb-1">
                  Wedding Reception
                </span>
                <h3 className="font-serif text-xl font-medium text-[#F4F1EA] tracking-wide leading-snug">{resepsiTitle ?? "Resepsi Pernikahan"}</h3>
              </div>
            </div>

            <div className="pl-[58px] space-y-1.5">
              <div className="flex items-center gap-2 text-xs text-[#A7C4B5]">
                <Calendar className="w-3.5 h-3.5 text-[#D4AF6A] shrink-0" />
                <span>{event.dateDisplay}</span>
              </div>

              <div className="flex items-center gap-2 text-xs text-[#E8C988]">
                <Clock className="w-3.5 h-3.5 text-[#D4AF6A] shrink-0" />
                <span className="font-mono font-medium">{event.receptionTime}</span>
              </div>
            </div>
          </div>

          {/* Venue, Copy Address & Maps */}
          <div>
            <div className="flex items-center gap-2 text-[#D4AF6A] mb-2">
              <MapPin className="w-4 h-4 text-[#E8C988] shrink-0" />
              <span className="font-serif text-lg font-medium text-[#F4F1EA] text-left">
                {event.venueName}
              </span>
            </div>

            <p className="font-sans text-xs text-[#A7C4B5] leading-relaxed mb-5 pl-6 text-left">
              {event.address}
            </p>

            <div className="flex flex-col gap-2.5">
              <a
                href={event.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl bg-gradient-to-r from-[#C69F58] via-[#E8C988] to-[#C69F58] text-[#0A1F18] font-sans text-xs font-bold tracking-widest uppercase shadow-lg hover:brightness-105 active:scale-95 transition-all"
              >
                <Navigation className="w-4 h-4" />
                <span>Petunjuk Arah (Google Maps)</span>
                <ExternalLink className="w-3.5 h-3.5 ml-0.5" />
              </a>

              <button
                type="button"
                onClick={handleCopyAddress}
                className={`w-full flex items-center justify-center gap-2 py-2.5 rounded-2xl font-sans text-xs font-semibold tracking-widest uppercase transition-all active:scale-95 cursor-pointer border ${
                  copiedAddress
                    ? 'bg-emerald-600 text-white border-emerald-400'
                    : 'bg-[#0F2920] text-[#E8C988] border-[#D4AF6A]/45 hover:bg-[#16382C]'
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
