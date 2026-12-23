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
import { BatakUlosData } from '../types';
import {
  BatakUlosBg,
  BatakGorgaCorner,
  BatakDivider,
  BatakUlosAccent,
  BatakSlidingBackdrop,
} from './BatakOrnaments';
import { BatakReveal } from './BatakReveal';

interface BatakEventProps {
  event: BatakUlosData['event'];
  tagline?: string;
  title?: string;
  akadTitle?: string;
  resepsiTitle?: string;
}

export const BatakEvent: React.FC<BatakEventProps> = ({ event, tagline, title, akadTitle, resepsiTitle }) => {
  const [copiedAddress, setCopiedAddress] = useState(false);

  const handleCopyAddress = () => {
    navigator.clipboard.writeText(`${event.venueName}, ${event.address}`);
    setCopiedAddress(true);
    setTimeout(() => setCopiedAddress(false), 2500);
  };

  return (
    <section
      id="event"
      className="relative w-full -mt-6 pt-16 pb-24 px-5 bg-[#F9F4EE] text-[#1E1717] overflow-hidden rounded-t-[44px] border-t-2 border-[#8B1E28]/65 shadow-[0_-16px_40px_rgba(20,17,17,0.45)] z-20"
    >
      <BatakSlidingBackdrop tone="light-ivory" startOffset={1} intervalMs={4800} />
      <BatakUlosBg opacity={0.11} tone="maroon" />
      <BatakGorgaCorner position="top-left" tone="maroon" className="absolute top-6 left-4 opacity-70" />
      <BatakGorgaCorner position="top-right" tone="maroon" className="absolute top-6 right-4 opacity-70" />
      <BatakGorgaCorner position="bottom-left" tone="maroon" className="absolute bottom-8 left-4 opacity-55" />
      <BatakGorgaCorner position="bottom-right" tone="maroon" className="absolute bottom-8 right-4 opacity-55" />
      <BatakUlosAccent variant="left" className="absolute left-1 top-24 opacity-40" />
      <BatakUlosAccent variant="right" className="absolute right-1 bottom-20 opacity-40" />

      <BatakReveal className="relative z-10 max-w-[380px] mx-auto flex flex-col items-center">
        <div className="inline-flex items-center gap-2 px-4 py-1 rounded-full border border-[#8B1E28]/35 bg-white/90 text-[#6E1820] font-sans text-[10px] tracking-[0.25em] uppercase font-semibold mb-3 shadow-xs">
          <span>{tagline ?? "THE CELEBRATION"}</span>
        </div>

        <h2 className="font-serif text-3xl sm:text-4xl text-[#1E1717] font-normal tracking-wide text-center mb-2">{title ?? (<>
          Rangkaian Acara
        </>)}</h2>

        <BatakDivider tone="maroon" className="mb-3" />

        <p className="font-sans text-xs text-[#6B504C] tracking-wider uppercase text-center mb-8">
          {event.dateDisplay}
        </p>

        {/* Royal Batak Event Card */}
        <div className="w-full bg-white/95 border border-[#D4A459]/50 rounded-[32px] p-6 shadow-xl space-y-6">
          {/* Pemberkatan Nikah */}
          <div className="pb-6 border-b border-[#8B1E28]/15">
            <div className="flex items-start gap-3.5 mb-3">
              <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#F9F4EE] via-[#F2DADB] to-[#D99B9F] border border-[#8B1E28]/55 flex items-center justify-center shrink-0 shadow-[0_4px_14px_rgba(139,30,40,0.2)]">
                <Gem className="w-5 h-5 text-[#6E1820]" />
              </div>
              <div className="flex-1 text-left">
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#F9F4EE] border border-[#8B1E28]/35 text-[#6E1820] text-[9px] font-sans font-semibold tracking-[0.18em] uppercase mb-1">
                  Pamasu-masuon
                </span>
                <h3 className="font-serif text-xl font-semibold text-[#1E1717] tracking-wide leading-snug">{akadTitle ?? "Pemberkatan Nikah"}</h3>
              </div>
            </div>

            <div className="pl-[58px] space-y-1.5">
              <div className="flex items-center gap-2 text-xs text-[#6B504C]">
                <Calendar className="w-3.5 h-3.5 text-[#8B1E28] shrink-0" />
                <span>{event.dateDisplay}</span>
              </div>

              <div className="flex items-center gap-2 text-xs text-[#6E1820]">
                <Clock className="w-3.5 h-3.5 text-[#D4A459] shrink-0" />
                <span className="font-mono font-semibold">{event.blessingTime}</span>
              </div>
            </div>
          </div>

          {/* Pesta Adat & Resepsi */}
          <div className="pb-6 border-b border-[#8B1E28]/15">
            <div className="flex items-start gap-3.5 mb-3">
              <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#F9F4EE] via-[#F5E6C8] to-[#DFBC7B] border border-[#D4A459]/70 flex items-center justify-center shrink-0 shadow-[0_4px_14px_rgba(212,164,89,0.25)]">
                <Wine className="w-5 h-5 text-[#7A531C]" />
              </div>
              <div className="flex-1 text-left">
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#F9F4EE] border border-[#D4A459]/60 text-[#8F6525] text-[9px] font-sans font-semibold tracking-[0.18em] uppercase mb-1">
                  Ulaon Unjuk
                </span>
                <h3 className="font-serif text-xl font-semibold text-[#1E1717] tracking-wide leading-snug">{resepsiTitle ?? "Pesta Adat & Resepsi"}</h3>
              </div>
            </div>

            <div className="pl-[58px] space-y-1.5">
              <div className="flex items-center gap-2 text-xs text-[#6B504C]">
                <Calendar className="w-3.5 h-3.5 text-[#8B1E28] shrink-0" />
                <span>{event.dateDisplay}</span>
              </div>

              <div className="flex items-center gap-2 text-xs text-[#6E1820]">
                <Clock className="w-3.5 h-3.5 text-[#D4A459] shrink-0" />
                <span className="font-mono font-semibold">{event.receptionTime}</span>
              </div>
            </div>
          </div>

          {/* Venue & Actions */}
          <div>
            <div className="flex items-center gap-2 text-[#8B1E28] mb-2">
              <MapPin className="w-4 h-4 text-[#6E1820] shrink-0" />
              <span className="font-serif text-lg font-semibold text-[#1E1717]">
                {event.venueName}
              </span>
            </div>

            <p className="font-sans text-xs text-[#6B504C] leading-relaxed mb-5 pl-6 text-left">
              {event.address}
            </p>

            <div className="space-y-2.5">
              <a
                href={event.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl bg-gradient-to-r from-[#6E1820] via-[#9E242F] to-[#6E1820] text-[#F9F4EE] font-sans text-xs font-bold tracking-widest uppercase shadow-lg hover:brightness-105 active:scale-95 transition-all"
              >
                <Navigation className="w-4 h-4" />
                <span>Petunjuk Arah (Google Maps)</span>
                <ExternalLink className="w-3.5 h-3.5 ml-0.5" />
              </a>

              <button
                type="button"
                onClick={handleCopyAddress}
                className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl border border-[#8B1E28]/40 bg-[#F9F4EE] hover:bg-[#F1E8DD] text-[#6E1820] font-sans text-xs font-bold tracking-widest uppercase transition-all active:scale-95 cursor-pointer"
              >
                {copiedAddress ? (
                  <>
                    <Check className="w-4 h-4 text-[#8F6525]" />
                    <span className="text-[#8F6525]">Alamat Lokasi Tersalin!</span>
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
      </BatakReveal>
    </section>
  );
};
