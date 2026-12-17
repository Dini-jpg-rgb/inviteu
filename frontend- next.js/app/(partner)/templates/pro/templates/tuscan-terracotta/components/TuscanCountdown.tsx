"use client";

import React, { useState, useEffect } from 'react';
import { Bell } from 'lucide-react';
import {
  TuscanPlasterBg,
  TuscanCornerArch,
  TuscanDivider,
  TuscanOliveBranch,
} from './TuscanOrnaments';
import { TuscanReveal } from './TuscanReveal';

interface TuscanCountdownProps {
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

export const TuscanCountdown: React.FC<TuscanCountdownProps> = ({ targetDateIso, tagline, title }) => {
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
    const title = encodeURIComponent('The Wedding of Felicya & Hito');
    const details = encodeURIComponent(
      'Pemberkatan Nikah & Resepsi Pernikahan Felicya Angelista & Immanuel Caesar Hito'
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
      className="relative w-full -mt-6 pt-16 pb-20 px-5 bg-[#3B2117] text-[#FAF5EE] overflow-hidden rounded-t-[44px] border-t-2 border-[#E8B878]/65 shadow-[0_-16px_40px_rgba(44,26,18,0.55)] z-20 text-center"
    >
      {/* Sliding Prewedding Backdrop */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-0 bg-[#2C1A12]">
        {COUNTDOWN_BG_PHOTOS.map((photo, idx) => {
          const isActive = idx === currentBgIndex;
          return (
            <div
              key={photo.url}
              className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
                isActive ? 'opacity-45' : 'opacity-0'
              }`}
            >
              <img
                src={photo.url}
                alt="Countdown Backdrop"
                className={`w-full h-full object-cover ${photo.position} filter sepia-[0.22] brightness-85 transition-transform duration-[7000ms] ease-out ${
                  isActive ? 'scale-110' : 'scale-100'
                }`}
              />
            </div>
          );
        })}
        <div className="absolute inset-0 bg-gradient-to-b from-[#3B2117]/88 via-[#2C1A12]/50 to-[#3B2117]/92" />
      </div>

      <TuscanPlasterBg opacity={0.12} />
      <TuscanCornerArch position="top-left" tone="brass" className="absolute top-6 left-4 opacity-60" />
      <TuscanCornerArch position="top-right" tone="brass" className="absolute top-6 right-4 opacity-60" />
      <TuscanCornerArch position="bottom-left" tone="brass" className="absolute bottom-8 left-4 opacity-50" />
      <TuscanCornerArch position="bottom-right" tone="brass" className="absolute bottom-8 right-4 opacity-50" />
      <TuscanOliveBranch variant="left" className="absolute -left-2 bottom-10 opacity-50" />
      <TuscanOliveBranch variant="right" className="absolute -right-2 bottom-10 opacity-50" />

      <TuscanReveal className="relative z-10 max-w-[380px] mx-auto flex flex-col items-center">
        <div className="inline-flex items-center gap-2 px-4 py-1 rounded-full border border-[#E8B878]/40 bg-[#2C1A12]/85 backdrop-blur-md text-[#F6DFB8] font-sans text-[10px] tracking-[0.25em] uppercase font-semibold mb-3 shadow-lg">
          <span>{tagline ?? "SAVE THE DATE"}</span>
        </div>

        <h2 className="font-serif text-3xl sm:text-4xl text-[#FAF5EE] font-normal tracking-wide mb-2 drop-shadow-[0_4px_14px_rgba(0,0,0,0.85)]">{title ?? (<>
          Menghitung Hari
        </>)}</h2>

        <TuscanDivider tone="brass" className="mb-3" />

        <p className="font-sans text-xs text-[#E5CFC0] tracking-wider uppercase mb-7">
          Sabtu, 12 Desember 2026 • Menuju Senja Bahagia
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
              className="flex flex-col items-center justify-center py-4 px-2 rounded-2xl bg-[#2C1A12]/88 border border-[#E8B878]/40 backdrop-blur-md shadow-xl"
            >
              <span className="font-serif text-3xl text-[#FAF5EE] font-semibold tracking-tight">
                {String(item.value).padStart(2, '0')}
              </span>
              <span className="font-sans text-[9px] tracking-[0.2em] text-[#E8B878] uppercase mt-1">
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
                  ? 'w-6 bg-[#E8B878]'
                  : 'w-1.5 bg-[#E8B878]/35 hover:bg-[#E8B878]/70'
              }`}
            />
          ))}
        </div>

        <button
          onClick={handleAddToCalendar}
          className="inline-flex items-center gap-2 py-3 px-6 rounded-full border border-[#E8B878]/50 bg-[#2C1A12]/90 hover:bg-gradient-to-r hover:from-[#8C3B23] hover:via-[#C86242] hover:to-[#8C3B23] hover:text-[#FAF5EE] text-[#F6DFB8] font-sans text-xs font-semibold tracking-widest uppercase transition-all duration-300 active:scale-95 cursor-pointer shadow-xl"
        >
          <Bell className="w-4 h-4" />
          <span>Simpan ke Kalender</span>
        </button>
      </TuscanReveal>
    </section>
  );
};
