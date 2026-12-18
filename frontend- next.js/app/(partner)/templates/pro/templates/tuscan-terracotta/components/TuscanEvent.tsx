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
import { TuscanTerracottaData } from '../types';
import {
  TuscanPlasterBg,
  TuscanCornerArch,
  TuscanDivider,
  TuscanOliveBranch,
  TuscanSlidingBackdrop,
} from './TuscanOrnaments';
import { TuscanReveal } from './TuscanReveal';

interface TuscanEventProps {
  event: TuscanTerracottaData['event'];
  tagline?: string;
  title?: string;
  akadTitle?: string;
  resepsiTitle?: string;
}

export const TuscanEvent: React.FC<TuscanEventProps> = ({ event, tagline, title, akadTitle, resepsiTitle }) => {
  const [copiedAddress, setCopiedAddress] = useState(false);

  const handleCopyAddress = () => {
    navigator.clipboard.writeText(`${event.venueName}, ${event.address}`);
    setCopiedAddress(true);
    setTimeout(() => setCopiedAddress(false), 2500);
  };

  return (
    <section
      id="event"
      className="relative w-full -mt-6 pt-16 pb-24 px-5 bg-[#F3E8DC] text-[#2C1A12] overflow-hidden rounded-t-[44px] border-t-2 border-[#A84A2E]/65 shadow-[0_-16px_40px_rgba(44,26,18,0.4)] z-20"
    >
      <TuscanSlidingBackdrop tone="light-sand" startOffset={1} intervalMs={4800} />
      <TuscanPlasterBg opacity={0.13} />
      <TuscanCornerArch position="top-left" tone="terracotta" className="absolute top-6 left-4 opacity-70" />
      <TuscanCornerArch position="top-right" tone="terracotta" className="absolute top-6 right-4 opacity-70" />
      <TuscanCornerArch position="bottom-left" tone="terracotta" className="absolute bottom-8 left-4 opacity-55" />
      <TuscanCornerArch position="bottom-right" tone="terracotta" className="absolute bottom-8 right-4 opacity-55" />
      <TuscanOliveBranch variant="left" className="absolute -left-2 top-24 opacity-55" />
      <TuscanOliveBranch variant="right" className="absolute -right-2 bottom-20 opacity-55" />

      <TuscanReveal className="relative z-10 max-w-[380px] mx-auto flex flex-col items-center">
        <div className="inline-flex items-center gap-2 px-4 py-1 rounded-full border border-[#A84A2E]/35 bg-white/85 backdrop-blur-md text-[#8C3B23] font-sans text-[10px] tracking-[0.25em] uppercase font-semibold mb-3 shadow-xs">
          <span>{tagline ?? "THE CELEBRATION"}</span>
        </div>

        <h2 className="font-serif text-3xl sm:text-4xl text-[#2C1A12] font-normal tracking-wide text-center mb-2">{title ?? (<>
          Rangkaian Acara
        </>)}</h2>

        <TuscanDivider tone="terracotta" className="mb-3" />

        <p className="font-sans text-xs text-[#6E4F3D] tracking-wider uppercase text-center mb-8">
          {event.dateDisplay}
        </p>

        {/* Warm Tuscan Villa Event Card */}
        <div className="w-full bg-white/92 border border-[#A84A2E]/30 backdrop-blur-md rounded-[32px] p-6 shadow-xl space-y-6">
          {/* Pemberkatan Nikah */}
          <div className="pb-6 border-b border-[#A84A2E]/15">
            <div className="flex items-start gap-3.5 mb-3">
              <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#FAF5EE] via-[#F3E2D0] to-[#E2B996] border border-[#A84A2E]/55 flex items-center justify-center shrink-0 shadow-[0_4px_14px_rgba(168,74,46,0.2)]">
                <Gem className="w-5 h-5 text-[#8C3B23]" />
              </div>
              <div className="flex-1 text-left">
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#FAF5EE] border border-[#A84A2E]/35 text-[#8C3B23] text-[9px] font-sans font-semibold tracking-[0.18em] uppercase mb-1">
                  Holy Matrimony
                </span>
                <h3 className="font-serif text-xl font-semibold text-[#2C1A12] tracking-wide leading-snug">{akadTitle ?? "Pemberkatan Nikah"}</h3>
              </div>
            </div>

            <div className="pl-[58px] space-y-1.5">
              <div className="flex items-center gap-2 text-xs text-[#6E4F3D]">
                <Calendar className="w-3.5 h-3.5 text-[#A84A2E] shrink-0" />
                <span>{event.dateDisplay}</span>
              </div>

              <div className="flex items-center gap-2 text-xs text-[#5C6B4B]">
                <Clock className="w-3.5 h-3.5 text-[#A84A2E] shrink-0" />
                <span className="font-mono font-semibold">{event.blessingTime}</span>
              </div>
            </div>
          </div>

          {/* Resepsi Pernikahan */}
          <div className="pb-6 border-b border-[#A84A2E]/15">
            <div className="flex items-start gap-3.5 mb-3">
              <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#EEF2E8] via-[#DCE4D0] to-[#B7C7A3] border border-[#5C6B4B]/55 flex items-center justify-center shrink-0 shadow-[0_4px_14px_rgba(92,107,75,0.2)]">
                <Wine className="w-5 h-5 text-[#49573B]" />
              </div>
              <div className="flex-1 text-left">
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#EEF2E8] border border-[#5C6B4B]/40 text-[#49573B] text-[9px] font-sans font-semibold tracking-[0.18em] uppercase mb-1">
                  Sunset Soirée
                </span>
                <h3 className="font-serif text-xl font-semibold text-[#2C1A12] tracking-wide leading-snug">{resepsiTitle ?? "Resepsi Pernikahan"}</h3>
              </div>
            </div>

            <div className="pl-[58px] space-y-1.5">
              <div className="flex items-center gap-2 text-xs text-[#6E4F3D]">
                <Calendar className="w-3.5 h-3.5 text-[#A84A2E] shrink-0" />
                <span>{event.dateDisplay}</span>
              </div>

              <div className="flex items-center gap-2 text-xs text-[#5C6B4B]">
                <Clock className="w-3.5 h-3.5 text-[#A84A2E] shrink-0" />
                <span className="font-mono font-semibold">{event.receptionTime}</span>
              </div>
            </div>
          </div>

          {/* Venue & Actions */}
          <div>
            <div className="flex items-center gap-2 text-[#A84A2E] mb-2">
              <MapPin className="w-4 h-4 text-[#8C3B23] shrink-0" />
              <span className="font-serif text-lg font-semibold text-[#2C1A12]">
                {event.venueName}
              </span>
            </div>

            <p className="font-sans text-xs text-[#6E4F3D] leading-relaxed mb-5 pl-6 text-left">
              {event.address}
            </p>

            <div className="space-y-2.5">
              <a
                href={event.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl bg-gradient-to-r from-[#8C3B23] via-[#C86242] to-[#8C3B23] text-[#FAF5EE] font-sans text-xs font-bold tracking-widest uppercase shadow-lg hover:brightness-105 active:scale-95 transition-all"
              >
                <Navigation className="w-4 h-4" />
                <span>Petunjuk Arah (Google Maps)</span>
                <ExternalLink className="w-3.5 h-3.5 ml-0.5" />
              </a>

              <button
                type="button"
                onClick={handleCopyAddress}
                className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl border border-[#A84A2E]/40 bg-[#FAF5EE] hover:bg-[#F3E8DC] text-[#8C3B23] font-sans text-xs font-bold tracking-widest uppercase transition-all active:scale-95 cursor-pointer"
              >
                {copiedAddress ? (
                  <>
                    <Check className="w-4 h-4 text-[#5C6B4B]" />
                    <span className="text-[#49573B]">Alamat Lokasi Tersalin!</span>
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
      </TuscanReveal>
    </section>
  );
};
