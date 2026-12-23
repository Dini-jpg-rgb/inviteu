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
import { PearlLuxuryData } from '../types';
import {
  PearlBotanical,
  PearlDove,
  PearlStationeryBg,
  PearlCornerFiligree,
  PearlDivider,
} from './PearlOrnaments';

interface PearlEventProps {
  event: PearlLuxuryData['event'];
  tagline?: string;
  title?: string;
  akadTitle?: string;
  resepsiTitle?: string;
}

export const PearlEvent: React.FC<PearlEventProps> = ({ event, tagline, title, akadTitle, resepsiTitle }) => {
  const [copiedAddress, setCopiedAddress] = useState(false);

  const handleCopyAddress = () => {
    navigator.clipboard.writeText(`${event.venueName}, ${event.address}`);
    setCopiedAddress(true);
    setTimeout(() => setCopiedAddress(false), 2500);
  };

  return (
    <section
      id="event"
      className="relative w-full -mt-6 pt-16 pb-24 px-5 bg-[#F3EDE3] text-[#2C2621] overflow-hidden rounded-t-[44px] border-t border-[#B89352]/40 shadow-[0_-12px_32px_rgba(44,38,33,0.06)] z-20"
    >
      <PearlStationeryBg opacity={0.14} />
      <PearlCornerFiligree position="top-left" className="absolute top-6 left-4 z-10 opacity-75" />
      <PearlCornerFiligree position="top-right" className="absolute top-6 right-4 z-10 opacity-75" />
      <PearlBotanical variant="left" size="md" opacity={0.25} className="absolute -left-6 top-16" />
      <PearlBotanical variant="right" size="md" opacity={0.25} className="absolute -right-6 bottom-20" />
      <PearlDove size="sm" variant="hover" pose="soaring" className="absolute top-12 right-6" />

      <div className="relative z-10 max-w-[380px] mx-auto flex flex-col items-center">
        <div className="inline-flex items-center gap-2 px-4 py-1 rounded-full border border-[#B89352]/35 bg-white/85 backdrop-blur-md text-[#9A783D] font-sans text-[10px] tracking-[0.25em] uppercase font-semibold mb-3 shadow-xs">
          <span>{tagline ?? "THE CELEBRATION"}</span>
        </div>

        <h2 className="font-serif text-3xl sm:text-4xl text-[#2C2621] font-normal tracking-wide text-center mb-2">{title ?? (<>
          Rangkaian Acara
        </>)}</h2>

        <PearlDivider className="mb-3" />

        <p className="font-sans text-xs text-[#6E6459] tracking-wider uppercase text-center mb-8">
          {event.dateDisplay}
        </p>

        {/* Master Stationery Event Card */}
        <div className="w-full bg-white/92 border border-[#B89352]/35 backdrop-blur-md rounded-[32px] p-6 shadow-[0_14px_36px_rgba(44,38,33,0.07)] space-y-6">
          {/* Pemberkatan Nikah */}
          <div className="pb-6 border-b border-[#B89352]/20">
            <div className="flex items-start gap-3.5 mb-3">
              <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#faf4e8] via-[#f1e4cb] to-[#dfc696] border border-[#B89352]/65 flex items-center justify-center shrink-0 shadow-[0_4px_14px_rgba(184,147,82,0.22)]">
                <Gem className="w-5 h-5 text-[#8a6a32]" />
              </div>
              <div className="flex-1 text-left">
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#FAF7F2] border border-[#B89352]/35 text-[#9A783D] text-[9px] font-sans font-semibold tracking-[0.18em] uppercase mb-1">
                  Holy Matrimony
                </span>
                <h3 className="font-serif text-xl font-semibold text-[#2C2621] tracking-wide leading-snug">{akadTitle ?? "Pemberkatan Nikah"}</h3>
              </div>
            </div>

            <div className="pl-[58px] space-y-1.5">
              <div className="flex items-center gap-2 text-xs text-[#6E6459]">
                <Calendar className="w-3.5 h-3.5 text-[#B89352] shrink-0" />
                <span>{event.dateDisplay}</span>
              </div>

              <div className="flex items-center gap-2 text-xs text-[#9A783D] font-medium">
                <Clock className="w-3.5 h-3.5 text-[#B89352] shrink-0" />
                <span>{event.blessingTime}</span>
              </div>
            </div>
          </div>

          {/* Resepsi Pernikahan */}
          <div className="pb-6 border-b border-[#B89352]/20">
            <div className="flex items-start gap-3.5 mb-3">
              <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#faf4e8] via-[#f1e4cb] to-[#dfc696] border border-[#B89352]/65 flex items-center justify-center shrink-0 shadow-[0_4px_14px_rgba(184,147,82,0.22)]">
                <Wine className="w-5 h-5 text-[#8a6a32]" />
              </div>
              <div className="flex-1 text-left">
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#FAF7F2] border border-[#B89352]/35 text-[#9A783D] text-[9px] font-sans font-semibold tracking-[0.18em] uppercase mb-1">
                  Wedding Reception
                </span>
                <h3 className="font-serif text-xl font-semibold text-[#2C2621] tracking-wide leading-snug">{resepsiTitle ?? "Resepsi Pernikahan"}</h3>
              </div>
            </div>

            <div className="pl-[58px] space-y-1.5">
              <div className="flex items-center gap-2 text-xs text-[#6E6459]">
                <Calendar className="w-3.5 h-3.5 text-[#B89352] shrink-0" />
                <span>{event.dateDisplay}</span>
              </div>

              <div className="flex items-center gap-2 text-xs text-[#9A783D] font-medium">
                <Clock className="w-3.5 h-3.5 text-[#B89352] shrink-0" />
                <span>{event.receptionTime}</span>
              </div>
            </div>
          </div>

          {/* Venue, Copy Address & Maps */}
          <div>
            <div className="flex items-center gap-2 text-[#9A783D] mb-2">
              <MapPin className="w-4 h-4 text-[#B89352] shrink-0" />
              <span className="font-serif text-lg font-semibold text-[#2C2621] text-left">
                {event.venueName}
              </span>
            </div>

            <p className="font-sans text-xs text-[#6E6459] leading-relaxed mb-5 pl-6 text-left">
              {event.address}
            </p>

            <div className="flex flex-col gap-2.5">
              <a
                href={event.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl bg-gradient-to-r from-[#B89352] via-[#C9A66B] to-[#B89352] text-white font-sans text-xs font-semibold tracking-widest uppercase shadow-[0_8px_22px_rgba(184,147,82,0.3)] hover:brightness-105 active:scale-95 transition-all"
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
                    ? 'bg-emerald-600 text-white border-emerald-500'
                    : 'bg-[#FAF7F2] text-[#8a6a32] border-[#B89352]/45 hover:bg-[#F3EDE3]'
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
