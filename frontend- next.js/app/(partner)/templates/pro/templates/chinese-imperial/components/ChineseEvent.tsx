"use client";

import React, { useState } from 'react';
import { Coffee, Gem, Wine, Clock, MapPin, Copy, Check, Navigation, ExternalLink, Calendar } from 'lucide-react';
import { ChineseImperialData } from '../types';
import {
  ChineseSlidingBackdrop,
  ChineseLatticeBg,
  ChineseLatticeCorner,
  ChineseDragonDivider,
  ChineseDragonWatermark,
} from './ChineseOrnaments';
import { ChineseReveal } from './ChineseReveal';

interface ChineseEventProps {
  event: ChineseImperialData['event'];
  tagline?: string;
  title?: string;
  akadTitle?: string;
  resepsiTitle?: string;
}

export const ChineseEvent: React.FC<ChineseEventProps> = ({ event, tagline, title, akadTitle, resepsiTitle }) => {
  const [copied, setCopied] = useState(false);

  const handleCopyAddress = () => {
    navigator.clipboard.writeText(`${event.venueName}, ${event.address}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const eventsList = [
    {
      badge: '敬茶 • TRADITIONAL CEREMONY',
      title: 'Upacara Tea Pai',
      time: event.teapaiTime,
      venue: event.teapaiVenue,
      Icon: Coffee,
      medalBg: 'linear-gradient(135deg, #123C34 0%, #0A241F 100%)',
    },
    {
      badge: 'HOLY MATRIMONY • 婚礼',
      title: 'Pemberkatan Nikah',
      time: event.blessingTime,
      venue: event.blessingVenue,
      Icon: Gem,
      medalBg: 'linear-gradient(135deg, #8C1616 0%, #5B0C0E 100%)',
    },
    {
      badge: '喜宴 • CIATOK DINNER',
      title: 'Wedding Banquet',
      time: event.banquetTime,
      venue: event.banquetVenue,
      Icon: Wine,
      medalBg: 'linear-gradient(135deg, #D4A459 0%, #9E732F 100%)',
    },
  ];

  return (
    <section
      id="event"
      className="relative w-full -mt-6 py-16 px-6 bg-[#FAF3E8] text-[#1E0809] rounded-t-[40px] border-t-2 border-[#E5C17B]/80 shadow-[0_-16px_40px_rgba(0,0,0,0.45)] z-20 overflow-hidden"
    >
      <ChineseSlidingBackdrop tone="light-silk" startOffset={3} intervalMs={5000} />
      <ChineseLatticeBg opacity={0.07} tone="cinnabar" />
      <ChineseDragonWatermark
        opacity={0.12}
        className="absolute -top-6 left-1/2 -translate-x-1/2 w-[300px] h-[300px] z-0"
      />
      <ChineseLatticeCorner position="top-left" tone="cinnabar" className="absolute top-6 left-4 opacity-55" />
      <ChineseLatticeCorner position="top-right" tone="cinnabar" className="absolute top-6 right-4 opacity-55" />

      <div className="relative z-10 max-w-[380px] mx-auto flex flex-col items-center">
        <ChineseReveal className="text-center mb-7 flex flex-col items-center">
          <p className="font-sans text-[10px] tracking-[0.3em] text-[#8C1616] font-semibold uppercase mb-1.5">
            RANGKAIAN ACARA • 婚宴流程
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl text-[#1E0809] font-normal tracking-wide">{title ?? (<>
            Tea Pai &amp; Banquet
          </>)}</h2>

          <div className="inline-flex items-center gap-2 mt-3 px-4 py-1.5 rounded-full bg-white/90 border border-[#8C1616]/35 text-[#8C1616] font-sans text-xs font-bold tracking-wider uppercase shadow-sm">
            <Calendar className="w-3.5 h-3.5 text-[#8C1616]" />
            <span>{event.dateDisplay}</span>
          </div>

          <ChineseDragonDivider tone="ivory" size="md" className="mt-3.5" />
        </ChineseReveal>

        {/* 3 Signature Chinese Wedding Ceremonies */}
        <div className="w-full flex flex-col gap-3.5 mb-6">
          {eventsList.map((item, idx) => {
            const Icon = item.Icon;
            return (
              <ChineseReveal key={item.title} delay={idx * 100}>
                <div className="relative w-full bg-white/95 border border-[#D4A459]/50 rounded-3xl p-5 shadow-[0_8px_24px_rgba(140,22,22,0.08)] flex items-center gap-4">
                  <div
                    style={{ background: item.medalBg }}
                    className="w-13 h-13 rounded-full border-2 border-[#E5C17B] text-[#FAF3E8] flex items-center justify-center shrink-0 shadow-md"
                  >
                    <Icon className="w-5 h-5 text-[#F5DFB0]" />
                  </div>
                  <div className="flex-1 text-left">
                    <span className="font-sans text-[9px] tracking-[0.2em] uppercase text-[#9E732F] font-bold block mb-0.5">
                      {item.badge}
                    </span>
                    <h3 className="font-serif text-xl font-bold text-[#8C1616] leading-snug">
                      {item.title}
                    </h3>
                    <div className="flex items-center gap-1.5 text-xs font-bold text-[#1E0809] my-1">
                      <Clock className="w-3.5 h-3.5 text-[#8C1616] shrink-0" />
                      <span>{item.time}</span>
                    </div>
                    <p className="text-xs text-[#594442] font-medium">{item.venue}</p>
                  </div>
                </div>
              </ChineseReveal>
            );
          })}
        </div>

        {/* Unified Venue & Maps Card */}
        <ChineseReveal className="w-full">
          <div className="w-full rounded-3xl bg-white/95 border border-[#D4A459]/50 p-5 shadow-[0_8px_24px_rgba(140,22,22,0.08)] flex flex-col items-center text-center">
            <div className="flex items-center justify-center gap-2 mb-1">
              <MapPin className="w-4 h-4 text-[#8C1616] shrink-0" />
              <h4 className="font-serif text-lg font-bold text-[#1E0809]">{event.venueName}</h4>
            </div>
            <p className="text-xs text-[#594442] leading-relaxed max-w-[300px] mb-3">
              {event.address}
            </p>

            <button
              onClick={handleCopyAddress}
              className="mb-4 inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#FAF3E8] hover:bg-[#F3E7D5] border border-[#D4A459]/60 text-[#8C1616] text-[11px] font-semibold transition-all cursor-pointer active:scale-95"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-700" />
                  <span className="text-emerald-800">Alamat Berhasil Disalin!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-[#8C1616]" />
                  <span>Salin Alamat Lengkap</span>
                </>
              )}
            </button>

            <div className="w-full rounded-2xl overflow-hidden border border-[#D4A459]/40 mb-4 bg-[#FAF3E8]">
              <iframe
                title="Lokasi The Imperial Grand Ballroom"
                src="https://www.google.com/maps?q=Hotel+Mulia+Senayan+Jakarta&output=embed"
                className="w-full h-48 border-0"
                loading="lazy"
                allowFullScreen
              />
            </div>

            <a
              href={event.googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 w-full py-3.5 px-5 rounded-2xl bg-gradient-to-r from-[#8C1616] via-[#A81E1E] to-[#8C1616] hover:brightness-110 active:scale-95 text-white font-sans text-xs font-semibold tracking-wider border border-[#E5C17B]/60 shadow-md transition-all"
            >
              <Navigation className="w-4 h-4 text-[#F5DFB0]" />
              <span>Buka Petunjuk Arah (Google Maps)</span>
              <ExternalLink className="w-3.5 h-3.5 text-[#F5DFB0]/85" />
            </a>
          </div>
        </ChineseReveal>
      </div>
    </section>
  );
};
