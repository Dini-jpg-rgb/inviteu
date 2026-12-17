"use client";

import React, { useState, useEffect } from 'react';
import { Calendar, Clock } from 'lucide-react';
import {
  ChineseSlidingBackdrop,
  ChineseLatticeBg,
  ChineseDragonDivider,
  ChineseDragonWatermark,
} from './ChineseOrnaments';
import { ChineseReveal } from './ChineseReveal';

interface ChineseCountdownProps {
  targetDateIso: string;
  tagline?: string;
  title?: string;
}

export const ChineseCountdown: React.FC<ChineseCountdownProps> = ({ targetDateIso, tagline, title }) => {
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  useEffect(() => {
    const update = () => {
      const diff = new Date(targetDateIso).getTime() - Date.now();
      if (diff <= 0) {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
        return;
      }
      setTimeLeft({
        days: Math.floor(diff / (1000 * 60 * 60 * 24)),
        hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((diff / (1000 * 60)) % 60),
        seconds: Math.floor((diff / 1000) % 60),
      });
    };
    update();
    const timer = setInterval(update, 1000);
    return () => clearInterval(timer);
  }, [targetDateIso]);

  const handleSaveCalendar = () => {
    const title = encodeURIComponent('The Wedding of Felicya & Hito (Imperial Chinoiserie)');
    const details = encodeURIComponent(
      'Tea Pai: 08:00 WIB | Holy Matrimony: 10:30 WIB | Ciatok Dinner Banquet: 18:30 WIB'
    );
    const location = encodeURIComponent('The Imperial Grand Ballroom & Jade Pavilion, Senayan, Jakarta');
    const url = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=20261212T010000Z/20261212T143000Z&details=${details}&location=${location}`;
    window.open(url, '_blank');
  };

  return (
    <section
      id="countdown"
      className="relative w-full -mt-6 py-16 px-6 bg-[#3B070B] text-[#FAF3E8] rounded-t-[40px] border-t-2 border-[#E5C17B]/75 shadow-[0_-16px_40px_rgba(0,0,0,0.65)] z-20 overflow-hidden"
    >
      <ChineseSlidingBackdrop tone="dark-lacquer" startOffset={2} intervalMs={4800} />
      <ChineseLatticeBg opacity={0.1} tone="gold" />
      <ChineseDragonWatermark
        opacity={0.22}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 w-[360px] h-[360px] z-0"
      />

      <ChineseReveal className="relative z-10 max-w-[375px] mx-auto flex flex-col items-center text-center">
        <p className="font-sans text-[10px] tracking-[0.3em] uppercase text-[#F5DFB0] font-semibold mb-1.5">
          MENGHITUNG HARI BAHAGIA • 良辰吉日
        </p>
        <h2 className="font-serif text-3xl sm:text-4xl text-[#FAF3E8] font-normal tracking-wide">{title ?? (<>
          Save The Date
        </>)}</h2>
        <ChineseDragonDivider tone="gold" size="md" className="my-3.5" />

        {/* 4 Imperial Countdown Tiles */}
        <div className="w-full grid grid-cols-4 gap-2.5 my-5">
          {[
            { label: 'Hari', value: timeLeft.days },
            { label: 'Jam', value: timeLeft.hours },
            { label: 'Menit', value: timeLeft.minutes },
            { label: 'Detik', value: timeLeft.seconds },
          ].map((item) => (
            <div
              key={item.label}
              className="flex flex-col items-center justify-center py-3.5 px-2 rounded-2xl border border-[#E5C17B]/55 backdrop-blur-md shadow-lg"
              style={{ backgroundColor: 'rgba(104, 14, 20, 0.78)' }}
            >
              <div className="w-4 h-[2px] rounded-full bg-[#E5C17B] mb-1.5" />
              <span className="font-serif text-2xl sm:text-3xl font-bold text-white tabular-nums leading-none">
                {String(item.value).padStart(2, '0')}
              </span>
              <span className="font-sans text-[10px] tracking-[0.14em] uppercase text-[#F5DFB0] font-semibold mt-1.5">
                {item.label}
              </span>
            </div>
          ))}
        </div>

        {/* Hero Calendar Card */}
        <div
          className="relative w-full rounded-3xl p-6 border border-[#E5C17B]/60 backdrop-blur-md shadow-2xl flex flex-col items-center"
          style={{ backgroundColor: 'rgba(74, 9, 13, 0.78)' }}
        >
          <span className="font-sans text-xs tracking-[0.35em] font-bold text-[#E5C17B] uppercase mb-1">
            SABTU
          </span>
          <div className="flex items-center justify-center gap-3 w-full my-1">
            <div className="h-[1px] flex-1 bg-gradient-to-r from-transparent to-[#E5C17B]" />
            <span className="font-serif text-6xl font-bold text-white leading-none">12</span>
            <div className="h-[1px] flex-1 bg-gradient-to-l from-transparent to-[#E5C17B]" />
          </div>
          <p className="font-serif text-lg tracking-[0.24em] font-semibold text-[#FAF3E8] uppercase mb-4">
            DESEMBER · 2026
          </p>

          <div className="w-full flex flex-col gap-2 mb-5">
            {[
              { label: 'Tea Pai (敬茶)', time: '08.00 WIB' },
              { label: 'Holy Matrimony', time: '10.30 WIB' },
              { label: 'Wedding Banquet', time: '18.30 WIB' },
            ].map((row) => (
              <div
                key={row.label}
                className="flex items-center justify-between px-4 py-2 rounded-xl bg-black/25 border border-[#E5C17B]/35 text-xs"
              >
                <span className="flex items-center gap-2 text-[#F5DFB0] font-semibold uppercase tracking-wider text-[11px]">
                  <Clock className="w-3.5 h-3.5 text-[#E5C17B]" />
                  {row.label}
                </span>
                <span className="font-bold text-white">{row.time}</span>
              </div>
            ))}
          </div>

          <button
            onClick={handleSaveCalendar}
            className="flex items-center justify-center gap-2 w-full py-3.5 px-5 rounded-2xl bg-gradient-to-r from-[#C8963E] via-[#F2D28B] to-[#C8963E] hover:brightness-105 active:scale-95 text-[#3B070B] font-sans text-xs font-bold tracking-wider uppercase border border-[#FFF1C7]/85 shadow-lg transition-all cursor-pointer"
          >
            <Calendar className="w-4 h-4 text-[#4A090D]" />
            <span>Simpan di Kalender Google</span>
          </button>
        </div>
      </ChineseReveal>
    </section>
  );
};
