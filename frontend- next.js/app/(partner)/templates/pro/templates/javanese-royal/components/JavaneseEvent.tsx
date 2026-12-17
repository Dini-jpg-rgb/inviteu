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
import { JavaneseRoyalData } from '../types';
import {
  JavaneseKawungBg,
  JavaneseCornerCarving,
  JavaneseDivider,
  JavaneseWayang,
} from './JavaneseOrnaments';
import { JavaneseReveal } from './JavaneseReveal';

interface JavaneseEventProps {
  event: JavaneseRoyalData['event'];
  tagline?: string;
  title?: string;
  akadTitle?: string;
  resepsiTitle?: string;
}

export const JavaneseEvent: React.FC<JavaneseEventProps> = ({ event, tagline, title, akadTitle, resepsiTitle }) => {
  const [copiedAddress, setCopiedAddress] = useState(false);

  const handleCopyAddress = () => {
    navigator.clipboard.writeText(`${event.venueName}, ${event.address}`);
    setCopiedAddress(true);
    setTimeout(() => setCopiedAddress(false), 2500);
  };

  return (
    <section
      id="event"
      className="relative w-full -mt-6 pt-16 pb-24 px-5 bg-[#21150F] text-[#F5EDE0] overflow-hidden rounded-t-[44px] border-t-2 border-[#D4A656]/70 shadow-[0_-16px_40px_rgba(0,0,0,0.75)] z-20"
    >
      <JavaneseKawungBg opacity={0.1} />
      <JavaneseCornerCarving position="top-left" className="absolute top-6 left-4 opacity-65" />
      <JavaneseCornerCarving position="top-right" className="absolute top-6 right-4 opacity-65" />
      <JavaneseCornerCarving position="bottom-left" className="absolute bottom-10 left-4 opacity-55" />
      <JavaneseCornerCarving position="bottom-right" className="absolute bottom-10 right-4 opacity-55" />
      <JavaneseWayang variant="left" size="sm" opacity={0.32} className="absolute left-1 bottom-2" />
      <JavaneseWayang variant="right" size="sm" opacity={0.32} className="absolute right-1 bottom-2" />

      <JavaneseReveal className="relative z-10 max-w-[380px] mx-auto flex flex-col items-center">
        <div className="inline-flex items-center gap-2 px-4 py-1 rounded-full border border-[#D4A656]/40 bg-[#170E0A]/85 backdrop-blur-md text-[#ECC87E] font-sans text-[10px] tracking-[0.25em] uppercase font-semibold mb-3 shadow-sm">
          <span>{tagline ?? "THE CELEBRATION"}</span>
        </div>

        <h2 className="font-serif text-3xl sm:text-4xl text-[#F5EDE0] font-normal tracking-wide text-center mb-2">{title ?? (<>
          Rangkaian Acara
        </>)}</h2>

        <JavaneseDivider className="mb-3" />

        <p className="font-sans text-xs text-[#C9B59C] tracking-wider uppercase text-center mb-8">
          {event.dateDisplay}
        </p>

        {/* Kraton Event Card */}
        <div className="w-full bg-[#170E0A]/88 border border-[#D4A656]/40 backdrop-blur-md rounded-[32px] p-6 shadow-2xl space-y-6">
          {/* Pemberkatan Nikah */}
          <div className="pb-6 border-b border-[#D4A656]/20">
            <div className="flex items-start gap-3.5 mb-3">
              <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#D4A656]/30 to-[#21150F] border border-[#D4A656]/65 flex items-center justify-center shrink-0 shadow-[0_0_16px_rgba(212,166,86,0.22)]">
                <Gem className="w-5 h-5 text-[#ECC87E]" />
              </div>
              <div className="flex-1 text-left">
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#D4A656]/15 border border-[#D4A656]/35 text-[#ECC87E] text-[9px] font-sans font-semibold tracking-[0.18em] uppercase mb-1">
                  Holy Matrimony
                </span>
                <h3 className="font-serif text-xl font-medium text-[#F5EDE0] tracking-wide leading-snug">{akadTitle ?? "Pemberkatan Nikah"}</h3>
              </div>
            </div>

            <div className="pl-[58px] space-y-1.5">
              <div className="flex items-center gap-2 text-xs text-[#C9B59C]">
                <Calendar className="w-3.5 h-3.5 text-[#D4A656] shrink-0" />
                <span>{event.dateDisplay}</span>
              </div>

              <div className="flex items-center gap-2 text-xs text-[#ECC87E]">
                <Clock className="w-3.5 h-3.5 text-[#D4A656] shrink-0" />
                <span className="font-mono font-medium">{event.blessingTime}</span>
              </div>
            </div>
          </div>

          {/* Resepsi Pernikahan / Pawiwahan */}
          <div className="pb-6 border-b border-[#D4A656]/20">
            <div className="flex items-start gap-3.5 mb-3">
              <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#D4A656]/30 to-[#21150F] border border-[#D4A656]/65 flex items-center justify-center shrink-0 shadow-[0_0_16px_rgba(212,166,86,0.22)]">
                <Wine className="w-5 h-5 text-[#ECC87E]" />
              </div>
              <div className="flex-1 text-left">
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#D4A656]/15 border border-[#D4A656]/35 text-[#ECC87E] text-[9px] font-sans font-semibold tracking-[0.18em] uppercase mb-1">
                  Pawiwahan
                </span>
                <h3 className="font-serif text-xl font-medium text-[#F5EDE0] tracking-wide leading-snug">{resepsiTitle ?? "Resepsi Pernikahan"}</h3>
              </div>
            </div>

            <div className="pl-[58px] space-y-1.5">
              <div className="flex items-center gap-2 text-xs text-[#C9B59C]">
                <Calendar className="w-3.5 h-3.5 text-[#D4A656] shrink-0" />
                <span>{event.dateDisplay}</span>
              </div>

              <div className="flex items-center gap-2 text-xs text-[#ECC87E]">
                <Clock className="w-3.5 h-3.5 text-[#D4A656] shrink-0" />
                <span className="font-mono font-medium">{event.receptionTime}</span>
              </div>
            </div>
          </div>

          {/* Venue, Copy Address & Maps */}
          <div>
            <div className="flex items-center gap-2 text-[#D4A656] mb-2">
              <MapPin className="w-4 h-4 text-[#ECC87E] shrink-0" />
              <span className="font-serif text-lg font-medium text-[#F5EDE0] text-left">
                {event.venueName}
              </span>
            </div>

            <p className="font-sans text-xs text-[#C9B59C] leading-relaxed mb-5 pl-6 text-left">
              {event.address}
            </p>

            <div className="flex flex-col gap-2.5">
              <a
                href={event.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl bg-gradient-to-r from-[#B8893A] via-[#ECC87E] to-[#B8893A] text-[#170E0A] font-sans text-xs font-bold tracking-widest uppercase shadow-lg hover:brightness-105 active:scale-95 transition-all"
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
                    : 'bg-[#21150F] text-[#ECC87E] border-[#D4A656]/45 hover:bg-[#2E1E15]'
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
      </JavaneseReveal>
    </section>
  );
};
