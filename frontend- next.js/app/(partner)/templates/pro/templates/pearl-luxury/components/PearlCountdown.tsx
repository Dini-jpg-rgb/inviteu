"use client";

import React, { useState, useEffect } from 'react';
import { Bell } from 'lucide-react';
import { PearlBotanical, PearlDove, PearlDivider, PearlCornerFiligree } from './PearlOrnaments';

interface PearlCountdownProps {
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

export const PearlCountdown: React.FC<PearlCountdownProps> = ({ targetDateIso, tagline, title }) => {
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
      className="relative w-full -mt-6 pt-16 pb-20 px-5 bg-[#FAF7F2] text-[#2C2621] overflow-hidden rounded-t-[44px] border-t border-[#B89352]/40 shadow-[0_-12px_32px_rgba(44,38,33,0.06)] z-20 text-center"
    >
      {/* Airy Sliding Background */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
        {COUNTDOWN_BG_PHOTOS.map((photo, idx) => {
          const isActive = idx === currentBgIndex;
          return (
            <div
              key={photo.url}
              className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
                isActive ? 'opacity-25' : 'opacity-0'
              }`}
            >
              <img
                src={photo.url}
                alt="Countdown Backdrop"
                className={`w-full h-full object-cover ${photo.position} filter saturate-[0.8] brightness-105 transition-transform duration-[7000ms] ease-out ${
                  isActive ? 'scale-110' : 'scale-100'
                }`}
              />
            </div>
          );
        })}
        <div className="absolute inset-0 bg-gradient-to-b from-[#FAF7F2]/90 via-[#FAF7F2]/75 to-[#FAF7F2]/95" />
      </div>

      {/* Botanicals, Corner Filigree & Doves */}
      <PearlCornerFiligree position="top-left" className="absolute top-6 left-4 z-10 opacity-75" />
      <PearlCornerFiligree position="top-right" className="absolute top-6 right-4 z-10 opacity-75" />
      <PearlBotanical variant="right" size="sm" opacity={0.24} className="absolute -right-5 top-16" />
      <PearlBotanical variant="left" size="sm" opacity={0.24} className="absolute -left-5 bottom-12" />
      <PearlDove size="md" variant="fly-left" pose="olive" flip className="absolute top-11 right-5" />
      <PearlDove size="sm" variant="hover" pose="soaring" className="absolute bottom-14 left-5" />

      <div className="relative z-10 max-w-[380px] mx-auto flex flex-col items-center">
        <div className="inline-flex items-center gap-2 px-4 py-1 rounded-full border border-[#B89352]/35 bg-white/80 backdrop-blur-md text-[#9A783D] font-sans text-[10px] tracking-[0.25em] uppercase font-semibold mb-3 shadow-xs">
          <span>{tagline ?? "SAVE THE DATE"}</span>
        </div>

        <h2 className="font-serif text-3xl sm:text-4xl text-[#2C2621] font-normal tracking-wide mb-2">{title ?? (<>
          Menghitung Hari
        </>)}</h2>

        <PearlDivider className="mb-3" />

        <p className="font-sans text-xs text-[#6E6459] tracking-wider uppercase mb-5">
          Sabtu, 12 Desember 2026 • Menuju Hari Bahagia
        </p>

        {/* Slideshow Indicator Dots */}
        <div className="flex items-center justify-center gap-1.5 mb-7">
          {COUNTDOWN_BG_PHOTOS.map((_, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setCurrentBgIndex(idx)}
              aria-label={`Slide ${idx + 1}`}
              className={`h-1.5 rounded-full transition-all duration-500 cursor-pointer ${
                idx === currentBgIndex
                  ? 'w-6 bg-[#9A783D] shadow-xs'
                  : 'w-1.5 bg-[#B89352]/40 hover:bg-[#B89352]/70'
              }`}
            />
          ))}
        </div>

        {/* 4 Silk Pearl Timer Cards */}
        <div className="grid grid-cols-4 gap-2.5 w-full max-w-[340px] mb-8">
          {[
            { label: 'HARI', value: timeLeft.days },
            { label: 'JAM', value: timeLeft.hours },
            { label: 'MENIT', value: timeLeft.minutes },
            { label: 'DETIK', value: timeLeft.seconds },
          ].map((item, idx) => (
            <div
              key={idx}
              className="flex flex-col items-center justify-center p-3 rounded-2xl bg-white/85 border border-[#B89352]/35 backdrop-blur-md shadow-[0_8px_20px_rgba(44,38,33,0.06)]"
            >
              <span className="font-serif text-2xl sm:text-3xl font-semibold text-[#9A783D] tracking-tight">
                {String(item.value).padStart(2, '0')}
              </span>
              <span className="font-sans text-[9px] tracking-widest text-[#6E6459] uppercase mt-1 font-medium">
                {item.label}
              </span>
            </div>
          ))}
        </div>

        <button
          onClick={handleAddToCalendar}
          className="inline-flex items-center gap-2 py-3 px-6 rounded-full border border-[#B89352]/50 bg-white/90 hover:bg-[#B89352] hover:text-white text-[#9A783D] font-sans text-xs font-semibold tracking-widest uppercase transition-all duration-300 active:scale-95 cursor-pointer shadow-sm"
        >
          <Bell className="w-4 h-4" />
          <span>Simpan ke Kalender</span>
        </button>
      </div>
    </section>
  );
};
