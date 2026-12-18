"use client";

import React, { useState, useEffect } from 'react';
import { Bell } from 'lucide-react';
import { VogueFloral } from './VogueFloral';
import { VogueCornerBracket, VogueEditorialDivider } from './VogueOrnaments';

interface VogueCountdownProps {
  targetDateIso: string;
  tagline?: string;
  title?: string;
}

const COUNTDOWN_BG_PHOTOS = [
  {
    url: '/assets/dea-juna/couple-bg-2.jpg',
    position: 'object-[center_30%]',
    title: 'Hito & Felicya Prewedding Countdown 1',
  },
  {
    url: '/assets/dea-juna/gallery-3.png',
    position: 'object-center',
    title: 'Hito & Felicya Prewedding Countdown 2',
  },
  {
    url: '/assets/dea-juna/couple-bg-3.jpg',
    position: 'object-[center_20%]',
    title: 'Hito & Felicya Prewedding Countdown 3',
  },
  {
    url: '/assets/dea-juna/gallery-4.png',
    position: 'object-[center_25%]',
    title: 'Hito & Felicya Prewedding Countdown 4',
  },
  {
    url: '/assets/dea-juna/gallery-5.png',
    position: 'object-center',
    title: 'Hito & Felicya Prewedding Countdown 5',
  },
];

export const VogueCountdown: React.FC<VogueCountdownProps> = ({ targetDateIso, tagline, title }) => {
  const [currentBgIndex, setCurrentBgIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
  });

  // Background slideshow timer
  useEffect(() => {
    const bgTimer = setInterval(() => {
      setCurrentBgIndex((prev) => (prev + 1) % COUNTDOWN_BG_PHOTOS.length);
    }, 4200);

    return () => clearInterval(bgTimer);
  }, []);

  // Live countdown timer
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
    const googleCalendarUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&details=${details}&location=${location}&dates=20261212T020000Z/20261212T150000Z`;
    window.open(googleCalendarUrl, '_blank');
  };

  return (
    <section
      id="countdown"
      className="relative w-full -mt-8 pt-16 pb-20 px-5 bg-[#111216] text-white overflow-hidden rounded-t-[46px] sm:rounded-t-[50px] border-t-2 border-[#cfa866] shadow-[0_-16px_40px_rgba(0,0,0,0.85)] z-20 text-center"
    >
      {/* ================= CINEMATIC PREWEDDING SLIDESHOW BACKGROUND ================= */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-0 bg-[#0d0e11]">
        {COUNTDOWN_BG_PHOTOS.map((photo, idx) => {
          const isActive = idx === currentBgIndex;
          return (
            <div
              key={photo.url}
              className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
                isActive ? 'opacity-50' : 'opacity-0'
              }`}
            >
              <img
                src={photo.url}
                alt={photo.title}
                className={`w-full h-full object-cover ${photo.position} filter brightness-90 saturate-105 transition-transform duration-[7000ms] ease-out ${
                  isActive ? 'scale-110' : 'scale-100'
                }`}
              />
            </div>
          );
        })}

        {/* Noir Editorial Scrim & Vignette */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#111216]/90 via-[#111216]/55 to-[#111216]/95" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-transparent via-[#111216]/30 to-[#111216]/85" />
      </div>

      {/* Architectural Editorial Corner Brackets */}
      <VogueCornerBracket position="top-left" className="absolute top-6 left-4 z-10 opacity-70" />
      <VogueCornerBracket position="top-right" className="absolute top-6 right-4 z-10 opacity-70" />

      {/* Dynamic Swaying White Floral Branch */}
      <VogueFloral
        variant="right"
        size="sm"
        opacity={0.35}
        className="absolute -right-5 top-20"
      />
      <VogueFloral
        variant="left"
        size="sm"
        opacity={0.35}
        className="absolute -left-5 bottom-12"
      />

      <div className="relative z-10 max-w-[390px] mx-auto flex flex-col items-center">
        
        {/* Magazine Sub-header */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-[#cfa866]/40 bg-[#16171d]/85 backdrop-blur-md text-[#f4cf68] font-sans text-[10px] tracking-[0.25em] uppercase font-semibold mb-3 shadow-lg">
          <span>{tagline ?? "SAVE THE DATE"}</span>
        </div>

        <h2 className="font-serif text-3xl sm:text-4xl text-white font-normal tracking-wide drop-shadow-[0_4px_16px_rgba(0,0,0,0.9)] mb-2">{title ?? (<>
          Menghitung Hari
        </>)}</h2>

        <VogueEditorialDivider className="mb-3" />

        <p className="font-sans text-xs text-[#f8f6f0]/85 tracking-wider uppercase mb-5 drop-shadow-sm">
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
                  ? 'w-6 bg-[#f4cf68] shadow-[0_0_8px_rgba(244,207,104,0.8)]'
                  : 'w-1.5 bg-white/35 hover:bg-white/60'
              }`}
            />
          ))}
        </div>

        {/* Countdown Timer Grid (Frosted Glassmorphism) */}
        <div className="grid grid-cols-4 gap-2.5 w-full max-w-[340px] mb-8">
          {[
            { label: 'HARI', value: timeLeft.days },
            { label: 'JAM', value: timeLeft.hours },
            { label: 'MENIT', value: timeLeft.minutes },
            { label: 'DETIK', value: timeLeft.seconds },
          ].map((item, idx) => (
            <div
              key={idx}
              className="flex flex-col items-center justify-center p-3 rounded-2xl bg-[#16171d]/85 border border-[#cfa866]/35 backdrop-blur-md shadow-xl"
            >
              <span className="font-mono text-2xl sm:text-3xl font-bold text-[#f4cf68] tracking-tight drop-shadow-sm">
                {String(item.value).padStart(2, '0')}
              </span>
              <span className="font-sans text-[9px] tracking-widest text-[#f8f6f0]/70 uppercase mt-1 font-medium">
                {item.label}
              </span>
            </div>
          ))}
        </div>

        {/* Add to Calendar Button */}
        <button
          onClick={handleAddToCalendar}
          className="inline-flex items-center gap-2 py-3 px-6 rounded-full border border-[#cfa866]/50 bg-[#111216]/90 hover:bg-[#cfa866] hover:text-[#111216] text-[#f4cf68] font-sans text-xs font-semibold tracking-widest uppercase transition-all duration-300 active:scale-95 cursor-pointer shadow-xl"
        >
          <Bell className="w-4 h-4" />
          <span>Simpan ke Kalender</span>
        </button>

      </div>
    </section>
  );
};
