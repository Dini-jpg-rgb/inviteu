"use client";

import React, { useState, useEffect } from 'react';
import { Bell } from 'lucide-react';
import {
  BatakUlosBg,
  BatakGorgaCorner,
  BatakDivider,
  BatakUlosAccent,
} from './BatakOrnaments';
import { BatakReveal } from './BatakReveal';

interface BatakCountdownProps {
  targetDateIso: string;
  tagline?: string;
  title?: string;
}

const COUNTDOWN_BG_PHOTOS = [
  { url: '/assets/dea-juna/couple-bg-2.jpg', position: 'object-[center_30%]' },
  { url: '/assets/dea-juna/gallery-3.png', position: 'object-center' },
  { url: '/assets/dea-juna/couple-bg-3.jpg', position: 'object-[center_20%]' },
  { url: '/assets/dea-juna/gallery-4.png', position: 'object-[center_25%]' },
];

export const BatakCountdown: React.FC<BatakCountdownProps> = ({ targetDateIso, tagline, title }) => {
  const [currentBgIndex, setCurrentBgIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
  });

  useEffect(() => {
    const bgTimer = setInterval(() => {
      setCurrentBgIndex((prev) => (prev + 1) % COUNTDOWN_BG_PHOTOS.length);
    }, 4200);
    return () => clearInterval(bgTimer);
  }, []);

  useEffect(() => {
    const calculateTimeLeft = () => {
      const difference = +new Date(targetDateIso) - +new Date();
      if (difference > 0) {
        setTimeLeft({
          days: Math.floor(difference / (1000 * 60 * 60 * 24)),
          hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
          minutes: Math.floor((difference / 1000 / 60) % 60),
          seconds: Math.floor((difference / 1000) % 60),
        });
      }
    };
    calculateTimeLeft();
    const timer = setInterval(calculateTimeLeft, 1000);
    return () => clearInterval(timer);
  }, [targetDateIso]);

  const handleAddToCalendar = () => {
    const title = encodeURIComponent('The Wedding of Felicya & Hito (Ulaon Unjuk)');
    const details = encodeURIComponent(
      'Pamasu-masuon (Pemberkatan Nikah) & Ulaon Unjuk (Pesta Adat) Felicya Angelista & Immanuel Caesar Hito'
    );
    const location = encodeURIComponent('The Glasshouse & Grand Ballroom SCBD, Jakarta');
    window.open(
      `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&details=${details}&location=${location}&dates=20261212T020000Z/20261212T150000Z`,
      '_blank'
    );
  };

  return (
    <section
      id="countdown"
      className="relative w-full -mt-6 pt-16 pb-20 px-5 bg-[#2B1216] text-[#F9F4EE] overflow-hidden rounded-t-[44px] border-t-2 border-[#ECC986]/65 shadow-[0_-16px_40px_rgba(0,0,0,0.7)] z-20 text-center"
    >
      {/* Sliding Prewedding Backdrop */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-0 bg-[#141111]">
        {COUNTDOWN_BG_PHOTOS.map((photo, idx) => {
          const isActive = idx === currentBgIndex;
          return (
            <div
              key={photo.url}
              style={{ opacity: isActive ? 0.36 : 0 }}
              className="absolute inset-0 transition-opacity duration-1000 ease-in-out"
            >
              <img
                src={photo.url}
                alt="Countdown Backdrop"
                className={`w-full h-full object-cover ${photo.position} filter brightness-80 transition-transform duration-[7000ms] ease-out ${
                  isActive ? 'scale-110' : 'scale-100'
                }`}
              />
            </div>
          );
        })}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(43,18,22,0.88) 0%, rgba(20,17,17,0.58) 50%, rgba(43,18,22,0.94) 100%)',
          }}
        />
      </div>

      <BatakUlosBg opacity={0.12} tone="gold" />
      <BatakGorgaCorner position="top-left" tone="gold" className="absolute top-6 left-4 opacity-60" />
      <BatakGorgaCorner position="top-right" tone="gold" className="absolute top-6 right-4 opacity-60" />
      <BatakGorgaCorner position="bottom-left" tone="gold" className="absolute bottom-8 left-4 opacity-50" />
      <BatakGorgaCorner position="bottom-right" tone="gold" className="absolute bottom-8 right-4 opacity-50" />
      <BatakUlosAccent variant="left" className="absolute left-1 bottom-10 opacity-45" />
      <BatakUlosAccent variant="right" className="absolute right-1 bottom-10 opacity-45" />

      <BatakReveal className="relative z-10 max-w-[380px] mx-auto flex flex-col items-center">
        <div className="inline-flex items-center gap-2 px-4 py-1 rounded-full border border-[#ECC986]/45 bg-[#141111]/85 backdrop-blur-md text-[#ECC986] font-sans text-[10px] tracking-[0.25em] uppercase font-semibold mb-3 shadow-lg">
          <span>{tagline ?? "SAVE THE DATE"}</span>
        </div>

        <h2 className="font-serif text-3xl sm:text-4xl text-[#F9F4EE] font-normal tracking-wide mb-2 drop-shadow-[0_4px_14px_rgba(0,0,0,0.85)]">{title ?? (<>
          Menghitung Hari
        </>)}</h2>

        <BatakDivider tone="gold" className="mb-3" />

        <p className="font-sans text-xs text-[#E8D5C4] tracking-wider uppercase mb-7">
          Sabtu, 12 Desember 2026 • Menuju Ulaon Unjuk
        </p>

        <div className="grid grid-cols-4 gap-2.5 w-full max-w-[340px] mb-6">
          {[
            { label: 'HARI', value: timeLeft.days },
            { label: 'JAM', value: timeLeft.hours },
            { label: 'MENIT', value: timeLeft.minutes },
            { label: 'DETIK', value: timeLeft.seconds },
          ].map((item, idx) => (
            <div
              key={idx}
              className="flex flex-col items-center justify-center py-4 px-2 rounded-2xl bg-[#141111]/90 border border-[#ECC986]/40 backdrop-blur-md shadow-xl"
            >
              <span className="font-serif text-3xl text-[#F9F4EE] font-semibold tracking-tight">
                {String(item.value).padStart(2, '0')}
              </span>
              <span className="font-sans text-[9px] tracking-[0.2em] text-[#ECC986] uppercase mt-1">
                {item.label}
              </span>
            </div>
          ))}
        </div>

        {/* Clickable Slideshow Indicator Dots */}
        <div className="flex items-center justify-center gap-2 mb-6">
          {COUNTDOWN_BG_PHOTOS.map((photo, idx) => (
            <button
              key={photo.url}
              type="button"
              onClick={() => setCurrentBgIndex(idx)}
              aria-label={`Slide ${idx + 1}`}
              className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                idx === currentBgIndex
                  ? 'w-6 bg-[#ECC986]'
                  : 'w-1.5 bg-[#ECC986]/35 hover:bg-[#ECC986]/70'
              }`}
            />
          ))}
        </div>

        <button
          onClick={handleAddToCalendar}
          className="inline-flex items-center gap-2 py-3 px-6 rounded-full border border-[#ECC986]/55 bg-[#141111]/90 hover:bg-gradient-to-r hover:from-[#B8893A] hover:via-[#ECC986] hover:to-[#B8893A] hover:text-[#141111] text-[#ECC986] font-sans text-xs font-semibold tracking-widest uppercase transition-all duration-300 active:scale-95 cursor-pointer shadow-xl"
        >
          <Bell className="w-4 h-4" />
          <span>Simpan ke Kalender</span>
        </button>
      </BatakReveal>
    </section>
  );
};
