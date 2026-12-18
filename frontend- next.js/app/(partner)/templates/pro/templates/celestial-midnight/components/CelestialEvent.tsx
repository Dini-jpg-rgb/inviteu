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
import { CelestialMidnightData } from '../types';
import {
  CelestialStarfieldBg,
  CelestialCornerFrame,
  CelestialDivider,
  CelestialConstellation,
} from './CelestialOrnaments';
import { CelestialReveal } from './CelestialReveal';

interface CelestialEventProps {
  event: CelestialMidnightData['event'];
  tagline?: string;
  title?: string;
  akadTitle?: string;
  resepsiTitle?: string;
}

export const CelestialEvent: React.FC<CelestialEventProps> = ({ event, tagline, title, akadTitle, resepsiTitle }) => {
  const [copiedAddress, setCopiedAddress] = useState(false);

  const handleCopyAddress = () => {
    navigator.clipboard.writeText(`${event.venueName}, ${event.address}`);
    setCopiedAddress(true);
    setTimeout(() => setCopiedAddress(false), 2500);
  };

  return (
    <section
      id="event"
      className="relative w-full -mt-6 pt-16 pb-24 px-5 bg-[#0D152E] text-[#F8FAFC] overflow-hidden rounded-t-[44px] border-t-2 border-[#CBD5E1]/55 shadow-[0_-16px_40px_rgba(0,0,0,0.75)] z-20"
    >
      <CelestialStarfieldBg opacity={0.28} />
      <CelestialCornerFrame position="top-left" className="absolute top-6 left-4 opacity-65" />
      <CelestialCornerFrame position="top-right" className="absolute top-6 right-4 opacity-65" />
      <CelestialCornerFrame position="bottom-left" className="absolute bottom-10 left-4 opacity-50" />
      <CelestialCornerFrame position="bottom-right" className="absolute bottom-10 right-4 opacity-50" />
      <CelestialConstellation variant="left" className="absolute left-1 top-24 opacity-45" />
      <CelestialConstellation variant="right" className="absolute right-1 bottom-20 opacity-45" />

      <CelestialReveal className="relative z-10 max-w-[380px] mx-auto flex flex-col items-center">
        <div className="inline-flex items-center gap-2 px-4 py-1 rounded-full border border-[#CBD5E1]/35 bg-[#070B19]/85 backdrop-blur-md text-[#E2E8F0] font-sans text-[10px] tracking-[0.25em] uppercase font-semibold mb-3 shadow-sm">
          <span>{tagline ?? "THE CELEBRATION"}</span>
        </div>

        <h2 className="font-serif text-3xl sm:text-4xl text-[#F8FAFC] font-normal tracking-wide text-center mb-2">{title ?? (<>
          Rangkaian Acara
        </>)}</h2>

        <CelestialDivider className="mb-3" />

        <p className="font-sans text-xs text-[#94A3B8] tracking-wider uppercase text-center mb-8">
          {event.dateDisplay}
        </p>

        {/* Celestial Gala Event Card */}
        <div className="w-full bg-[#070B19]/88 border border-[#CBD5E1]/35 backdrop-blur-md rounded-[32px] p-6 shadow-2xl space-y-6">
          {/* Pemberkatan Nikah */}
          <div className="pb-6 border-b border-[#94A3B8]/20">
            <div className="flex items-start gap-3.5 mb-3">
              <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#CBD5E1]/25 to-[#0D152E] border border-[#CBD5E1]/60 flex items-center justify-center shrink-0 shadow-[0_0_16px_rgba(186,230,253,0.2)]">
                <Gem className="w-5 h-5 text-[#E2E8F0]" />
              </div>
              <div className="flex-1 text-left">
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#CBD5E1]/15 border border-[#CBD5E1]/35 text-[#E2E8F0] text-[9px] font-sans font-semibold tracking-[0.18em] uppercase mb-1">
                  Holy Matrimony
                </span>
                <h3 className="font-serif text-xl font-medium text-[#F8FAFC] tracking-wide leading-snug">{akadTitle ?? "Pemberkatan Nikah"}</h3>
              </div>
            </div>

            <div className="pl-[58px] space-y-1.5">
              <div className="flex items-center gap-2 text-xs text-[#94A3B8]">
                <Calendar className="w-3.5 h-3.5 text-[#CBD5E1] shrink-0" />
                <span>{event.dateDisplay}</span>
              </div>

              <div className="flex items-center gap-2 text-xs text-[#E2E8F0]">
                <Clock className="w-3.5 h-3.5 text-[#CBD5E1] shrink-0" />
                <span className="font-mono font-medium">{event.blessingTime}</span>
              </div>
            </div>
          </div>

          {/* Resepsi Pernikahan / Starlight Gala */}
          <div className="pb-6 border-b border-[#94A3B8]/20">
            <div className="flex items-start gap-3.5 mb-3">
              <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#CBD5E1]/25 to-[#0D152E] border border-[#CBD5E1]/60 flex items-center justify-center shrink-0 shadow-[0_0_16px_rgba(186,230,253,0.2)]">
                <Wine className="w-5 h-5 text-[#E2E8F0]" />
              </div>
              <div className="flex-1 text-left">
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#CBD5E1]/15 border border-[#CBD5E1]/35 text-[#E2E8F0] text-[9px] font-sans font-semibold tracking-[0.18em] uppercase mb-1">
                  Starlight Gala
                </span>
                <h3 className="font-serif text-xl font-medium text-[#F8FAFC] tracking-wide leading-snug">{resepsiTitle ?? "Resepsi Pernikahan"}</h3>
              </div>
            </div>

            <div className="pl-[58px] space-y-1.5">
              <div className="flex items-center gap-2 text-xs text-[#94A3B8]">
                <Calendar className="w-3.5 h-3.5 text-[#CBD5E1] shrink-0" />
                <span>{event.dateDisplay}</span>
              </div>

              <div className="flex items-center gap-2 text-xs text-[#E2E8F0]">
                <Clock className="w-3.5 h-3.5 text-[#CBD5E1] shrink-0" />
                <span className="font-mono font-medium">{event.receptionTime}</span>
              </div>
            </div>
          </div>

          {/* Venue, Copy Address & Maps */}
          <div>
            <div className="flex items-center gap-2 text-[#CBD5E1] mb-2">
              <MapPin className="w-4 h-4 text-[#E2E8F0] shrink-0" />
              <span className="font-serif text-lg font-medium text-[#F8FAFC] text-left">
                {event.venueName}
              </span>
            </div>

            <p className="font-sans text-xs text-[#94A3B8] leading-relaxed mb-5 pl-6 text-left">
              {event.address}
            </p>

            <div className="flex flex-col gap-2.5">
              <a
                href={event.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl bg-gradient-to-r from-[#94A3B8] via-[#F1F5F9] to-[#94A3B8] text-[#070B19] font-sans text-xs font-bold tracking-widest uppercase shadow-lg hover:brightness-105 active:scale-95 transition-all"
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
                    : 'bg-[#0D152E] text-[#E2E8F0] border-[#CBD5E1]/45 hover:bg-[#172347]'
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
      </CelestialReveal>
    </section>
  );
};
