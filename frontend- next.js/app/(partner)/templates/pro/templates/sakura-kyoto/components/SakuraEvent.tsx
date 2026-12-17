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
import { SakuraKyotoData } from '../types';
import {
  SakuraSeigaihaBg,
  SakuraCornerKintsugi,
  SakuraDivider,
  SakuraBranch,
  SakuraSlidingBackdrop,
} from './SakuraOrnaments';
import { SakuraReveal } from './SakuraReveal';

interface SakuraEventProps {
  event: SakuraKyotoData['event'];
  tagline?: string;
  title?: string;
  akadTitle?: string;
  resepsiTitle?: string;
}

export const SakuraEvent: React.FC<SakuraEventProps> = ({ event, tagline, title, akadTitle, resepsiTitle }) => {
  const [copiedAddress, setCopiedAddress] = useState(false);

  const handleCopyAddress = () => {
    navigator.clipboard.writeText(`${event.venueName}, ${event.address}`);
    setCopiedAddress(true);
    setTimeout(() => setCopiedAddress(false), 2500);
  };

  return (
    <section
      id="event"
      className="relative w-full -mt-6 pt-16 pb-24 px-5 bg-[#F8ECEB] text-[#2B1B20] overflow-hidden rounded-t-[44px] border-t-2 border-[#B8333B]/60 shadow-[0_-16px_40px_rgba(30,21,24,0.4)] z-20"
    >
      <SakuraSlidingBackdrop tone="light-blush" startOffset={1} intervalMs={4800} />
      <SakuraSeigaihaBg opacity={0.12} tone="blush" />
      <SakuraCornerKintsugi position="top-left" tone="vermilion" className="absolute top-6 left-4 opacity-70" />
      <SakuraCornerKintsugi position="top-right" tone="vermilion" className="absolute top-6 right-4 opacity-70" />
      <SakuraCornerKintsugi position="bottom-left" tone="vermilion" className="absolute bottom-8 left-4 opacity-55" />
      <SakuraCornerKintsugi position="bottom-right" tone="vermilion" className="absolute bottom-8 right-4 opacity-55" />
      <SakuraBranch variant="left" className="absolute -left-2 top-24 opacity-55" />
      <SakuraBranch variant="right" className="absolute -right-2 bottom-20 opacity-55" />

      <SakuraReveal className="relative z-10 max-w-[380px] mx-auto flex flex-col items-center">
        <div className="inline-flex items-center gap-2 px-4 py-1 rounded-full border border-[#B8333B]/35 bg-white/90 backdrop-blur-md text-[#96232B] font-sans text-[10px] tracking-[0.25em] uppercase font-semibold mb-3 shadow-xs">
          <span>{tagline ?? "THE CELEBRATION"}</span>
        </div>

        <h2 className="font-serif text-3xl sm:text-4xl text-[#2B1B20] font-normal tracking-wide text-center mb-2">{title ?? (<>
          Rangkaian Acara
        </>)}</h2>

        <SakuraDivider tone="vermilion" className="mb-3" />

        <p className="font-sans text-xs text-[#7A545C] tracking-wider uppercase text-center mb-8">
          {event.dateDisplay}
        </p>

        {/* Kyoto Pavilion Event Card */}
        <div className="w-full bg-white/95 border border-[#D4A96A]/45 backdrop-blur-md rounded-[32px] p-6 shadow-xl space-y-6">
          {/* Pemberkatan Nikah */}
          <div className="pb-6 border-b border-[#B8333B]/15">
            <div className="flex items-start gap-3.5 mb-3">
              <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#FDF8F5] via-[#FCE4EC] to-[#F4B8C4] border border-[#B8333B]/50 flex items-center justify-center shrink-0 shadow-[0_4px_14px_rgba(184,51,59,0.2)]">
                <Gem className="w-5 h-5 text-[#96232B]" />
              </div>
              <div className="flex-1 text-left">
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#FDF8F5] border border-[#B8333B]/35 text-[#96232B] text-[9px] font-sans font-semibold tracking-[0.18em] uppercase mb-1">
                  Holy Matrimony
                </span>
                <h3 className="font-serif text-xl font-semibold text-[#2B1B20] tracking-wide leading-snug">{akadTitle ?? "Pemberkatan Nikah"}</h3>
              </div>
            </div>

            <div className="pl-[58px] space-y-1.5">
              <div className="flex items-center gap-2 text-xs text-[#7A545C]">
                <Calendar className="w-3.5 h-3.5 text-[#B8333B] shrink-0" />
                <span>{event.dateDisplay}</span>
              </div>

              <div className="flex items-center gap-2 text-xs text-[#96232B]">
                <Clock className="w-3.5 h-3.5 text-[#D4A96A] shrink-0" />
                <span className="font-mono font-semibold">{event.blessingTime}</span>
              </div>
            </div>
          </div>

          {/* Resepsi Pernikahan */}
          <div className="pb-6 border-b border-[#B8333B]/15">
            <div className="flex items-start gap-3.5 mb-3">
              <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#FDF8F5] via-[#F7EBD5] to-[#EAD0A2] border border-[#D4A96A]/65 flex items-center justify-center shrink-0 shadow-[0_4px_14px_rgba(212,169,106,0.22)]">
                <Wine className="w-5 h-5 text-[#8F6831]" />
              </div>
              <div className="flex-1 text-left">
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#FDF8F5] border border-[#D4A96A]/60 text-[#8F6831] text-[9px] font-sans font-semibold tracking-[0.18em] uppercase mb-1">
                  Sakura Banquet
                </span>
                <h3 className="font-serif text-xl font-semibold text-[#2B1B20] tracking-wide leading-snug">{resepsiTitle ?? "Resepsi Pernikahan"}</h3>
              </div>
            </div>

            <div className="pl-[58px] space-y-1.5">
              <div className="flex items-center gap-2 text-xs text-[#7A545C]">
                <Calendar className="w-3.5 h-3.5 text-[#B8333B] shrink-0" />
                <span>{event.dateDisplay}</span>
              </div>

              <div className="flex items-center gap-2 text-xs text-[#96232B]">
                <Clock className="w-3.5 h-3.5 text-[#D4A96A] shrink-0" />
                <span className="font-mono font-semibold">{event.receptionTime}</span>
              </div>
            </div>
          </div>

          {/* Venue & Actions */}
          <div>
            <div className="flex items-center gap-2 text-[#B8333B] mb-2">
              <MapPin className="w-4 h-4 text-[#96232B] shrink-0" />
              <span className="font-serif text-lg font-semibold text-[#2B1B20]">
                {event.venueName}
              </span>
            </div>

            <p className="font-sans text-xs text-[#7A545C] leading-relaxed mb-5 pl-6 text-left">
              {event.address}
            </p>

            <div className="space-y-2.5">
              <a
                href={event.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl bg-gradient-to-r from-[#96232B] via-[#C8434B] to-[#96232B] text-[#FDF8F5] font-sans text-xs font-bold tracking-widest uppercase shadow-lg hover:brightness-105 active:scale-95 transition-all"
              >
                <Navigation className="w-4 h-4" />
                <span>Petunjuk Arah (Google Maps)</span>
                <ExternalLink className="w-3.5 h-3.5 ml-0.5" />
              </a>

              <button
                type="button"
                onClick={handleCopyAddress}
                className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl border border-[#B8333B]/40 bg-[#FDF8F5] hover:bg-[#F8ECEB] text-[#96232B] font-sans text-xs font-bold tracking-widest uppercase transition-all active:scale-95 cursor-pointer"
              >
                {copiedAddress ? (
                  <>
                    <Check className="w-4 h-4 text-[#8F6831]" />
                    <span className="text-[#8F6831]">Alamat Lokasi Tersalin!</span>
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
      </SakuraReveal>
    </section>
  );
};
