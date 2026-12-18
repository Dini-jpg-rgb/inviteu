"use client";

import React, { useState, useEffect } from 'react';
import { Bell } from 'lucide-react';
import { JavaneseKawungBg, JavaneseCornerCarving, JavaneseDivider } from './JavaneseOrnaments';
import { JavaneseReveal } from './JavaneseReveal';

interface JavaneseCountdownProps {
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

export const JavaneseCountdown: React.FC<JavaneseCountdownProps> = ({ targetDateIso, tagline, title }) => {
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
      className="relative w-full -mt-6 pt-16 pb-20 px-5 bg-[#170E0A] text-[#F5EDE0] overflow-hidden rounded-t-[44px] border-t-2 border-[#D4A656]/70 shadow-[0_-16px_40px_rgba(0,0,0,0.75)] z-20 text-center"
    >
      {/* Sliding Prewedding Backdrop */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-0 bg-[#120A07]">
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
                alt="Countdown Backdrop"
                className={`w-full h-full object-cover ${photo.position} filter sepia-[0.2] brightness-85 transition-transform duration-[7000ms] ease-out ${
                  isActive ? 'scale-110' : 'scale-100'
                }`}
              />
            </div>
          );
        })}
        <div className="absolute inset-0 bg-gradient-to-b from-[#170E0A]/85 via-[#170E0A]/50 to-[#170E0A]/90" />
      </div>

      <JavaneseKawungBg opacity={0.09} />
      <JavaneseCornerCarving position="top-left" className="absolute top-6 left-4 opacity-60" />
      <JavaneseCornerCarving position="top-right" className="absolute top-6 right-4 opacity-60" />
      <JavaneseCornerCarving position="bottom-left" className="absolute bottom-10 left-4 opacity-50" />
      <JavaneseCornerCarving position="bottom-right" className="absolute bottom-10 right-4 opacity-50" />

      <JavaneseReveal className="relative z-10 max-w-[380px] mx-auto flex flex-col items-center">
        <div className="inline-flex items-center gap-2 px-4 py-1 rounded-full border border-[#D4A656]/40 bg-[#21150F]/85 backdrop-blur-md text-[#ECC87E] font-sans text-[10px] tracking-[0.25em] uppercase font-semibold mb-3 shadow-lg">
          <span>{tagline ?? "SAVE THE DATE"}</span>
        </div>

        <h2 className="font-serif text-3xl sm:text-4xl text-[#F5EDE0] font-normal tracking-wide mb-2 drop-shadow-[0_4px_14px_rgba(0,0,0,0.85)]">{title ?? (<>
          Menghitung Hari
        </>)}</h2>

        <JavaneseDivider className="mb-3" />

        <p className="font-sans text-xs text-[#C9B59C] tracking-wider uppercase mb-5">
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
                  ? 'w-6 bg-[#ECC87E] shadow-[0_0_8px_rgba(236,200,126,0.75)]'
                  : 'w-1.5 bg-white/35 hover:bg-white/60'
              }`}
            />
          ))}
        </div>

        <div className="grid grid-cols-4 gap-2.5 w-full max-w-[340px] mb-8">
          {[
            { label: 'HARI', value: timeLeft.days },
            { label: 'JAM', value: timeLeft.hours },
            { label: 'MENIT', value: timeLeft.minutes },
            { label: 'DETIK', value: timeLeft.seconds },
          ].map((item, idx) => (
            <div
              key={idx}
              className="flex flex-col items-center justify-center p-3 rounded-2xl bg-[#21150F]/85 border border-[#D4A656]/35 backdrop-blur-md shadow-xl"
            >
              <span className="font-mono text-2xl sm:text-3xl font-bold text-[#ECC87E] tracking-tight">
                {String(item.value).padStart(2, '0')}
              </span>
              <span className="font-sans text-[9px] tracking-widest text-[#C9B59C] uppercase mt-1 font-medium">
                {item.label}
              </span>
            </div>
          ))}
        </div>

        <button
          onClick={handleAddToCalendar}
          className="inline-flex items-center gap-2 py-3 px-6 rounded-full border border-[#D4A656]/50 bg-[#21150F]/90 hover:bg-[#D4A656] hover:text-[#170E0A] text-[#ECC87E] font-sans text-xs font-semibold tracking-widest uppercase transition-all duration-300 active:scale-95 cursor-pointer shadow-xl"
        >
          <Bell className="w-4 h-4" />
          <span>Simpan ke Kalender</span>
        </button>
      </JavaneseReveal>
    </section>
  );
};
