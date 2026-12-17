"use client";

import React, { useState, useEffect } from 'react';
import { Calendar, Clock, CheckCircle } from 'lucide-react';

interface DeaJunaCountdownProps {
  targetDate?: string; // default "2026-12-12T08:00:00+07:00"
  tagline?: string;
  title?: string;
  akadTitle?: string;
  akadTime?: string;
  resepsiTitle?: string;
  resepsiTime?: string;
}

const BACKGROUND_PHOTOS = [
  {
    url: '/assets/dea-juna/couple-bg-1.jpg',
    caption: 'Caesar Hito & Felicya Angelista',
  },
  {
    url: '/assets/dea-juna/couple-bg-2.jpg',
    caption: 'A Promise of Forever',
  },
  {
    url: '/assets/dea-juna/couple-bg-3.jpg',
    caption: 'Two Hearts, One Journey',
  },
  {
    url: '/assets/dea-juna/gallery-4.png',
    caption: 'Hand in Hand Under God’s Grace',
  },
  {
    url: '/assets/dea-juna/gallery-5.png',
    caption: 'Forever & Always',
  },
];

export const DeaJunaCountdown: React.FC<DeaJunaCountdownProps> = ({
  targetDate = '2026-12-12T08:00:00+07:00',
  tagline = 'Menuju Hari Bahagia',
  title = 'Save The Date',
  akadTitle = 'Pemberkatan Nikah',
  akadTime = '09.00 WITA',
  resepsiTitle = 'Resepsi Pernikahan',
  resepsiTime = '12.00 WITA',
}) => {
  const parsedDate = new Date(targetDate);
  const isValidDate = !Number.isNaN(parsedDate.getTime());
  const dayNames = ['MINGGU', 'SENIN', 'SELASA', 'RABU', 'KAMIS', 'JUMAT', 'SABTU'];
  const monthNames = ['JANUARI', 'FEBRUARI', 'MARET', 'APRIL', 'MEI', 'JUNI', 'JULI', 'AGUSTUS', 'SEPTEMBER', 'OKTOBER', 'NOVEMBER', 'DESEMBER'];
  const displayDay = isValidDate ? dayNames[parsedDate.getDay()] : 'SABTU';
  const displayDateNum = isValidDate ? String(parsedDate.getDate()) : '12';
  const displayMonthYear = isValidDate ? `${monthNames[parsedDate.getMonth()]} · ${parsedDate.getFullYear()}` : 'DESEMBER · 2026';
  const [timeLeft, setTimeLeft] = useState<{
    days: number;
    hours: number;
    minutes: number;
    seconds: number;
  }>({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  const [eventStatus, setEventStatus] = useState<'before' | 'today' | 'after'>('before');
  const [currentBgIndex, setCurrentBgIndex] = useState(0);

  // Background photo slideshow (auto-slides every 4.5s)
  useEffect(() => {
    const bgTimer = setInterval(() => {
      setCurrentBgIndex((prev) => (prev + 1) % BACKGROUND_PHOTOS.length);
    }, 4500);
    return () => clearInterval(bgTimer);
  }, []);

  useEffect(() => {
    const calculateTime = () => {
      const eventTime = new Date(targetDate).getTime();
      const now = new Date().getTime();
      const difference = eventTime - now;

      const oneDayMs = 24 * 60 * 60 * 1000;
      if (difference <= 0 && Math.abs(difference) <= oneDayMs) {
        setEventStatus('today');
      } else if (difference < -oneDayMs) {
        setEventStatus('after');
      } else {
        setEventStatus('before');
        const days = Math.floor(difference / (1000 * 60 * 60 * 24));
        const hours = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((difference % (1000 * 60)) / 1000);
        setTimeLeft({ days, hours, minutes, seconds });
      }
    };

    calculateTime();
    const timer = setInterval(calculateTime, 1000);
    return () => clearInterval(timer);
  }, [targetDate]);

  const handleSaveToGoogleCalendar = () => {
    const title = encodeURIComponent('The Holy Matrimony of Felicya & Hito');
    const details = encodeURIComponent(
      'Pemberkatan Nikah: 09:00 WITA (Gereja Katedral Denpasar) & Resepsi: 12:00 WITA (Gedung Serbaguna Katedral Denpasar, Bali)'
    );
    const location = encodeURIComponent('Gereja Katedral Denpasar, Jl. Tukad Musi No. 1, Renon, Denpasar, Bali');
    const dates = '20261212T010000Z/20261212T090000Z';
    const url = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=${dates}&details=${details}&location=${location}`;
    window.open(url, '_blank');
  };

  return (
    <section className="relative w-full py-16 px-6 text-white rounded-t-[40px] -mt-8 shadow-[0_-18px_45px_rgba(0,0,0,0.7)] border-t-2 border-[#c6a36a]/80 z-20 overflow-hidden">
      
      {/* 1. Auto-sliding Prewedding Photo Background with Smooth Crossfade & Ken Burns */}
      <div className="absolute inset-0 z-0 overflow-hidden bg-[#180306]">
        {BACKGROUND_PHOTOS.map((photo, index) => (
          <div
            key={index}
            className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
              index === currentBgIndex ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <img
              src={photo.url}
              alt={photo.caption}
              className={`w-full h-full object-cover object-center transform transition-transform duration-[7000ms] ease-out ${
                index === currentBgIndex ? 'scale-105' : 'scale-100'
              }`}
            />
          </div>
        ))}

        {/* Cinematic Scrim Gradient Overlays for High Legibility */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/75 via-black/55 to-black/85 z-[1]" />
        {/* Subtle Warm Burgundy Tint to Match Royal Velvet Theme */}
        <div className="absolute inset-0 bg-[#2b050a]/25 mix-blend-multiply z-[2]" />
        {/* Subtle Radial Vignette for Depth */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_30%,rgba(0,0,0,0.65)_100%)] z-[3]" />
      </div>

      {/* 2. Top Left Floating Crimson Butterfly */}
      <div className="absolute top-6 left-5 w-12 h-12 pointer-events-none drop-shadow-[0_4px_12px_rgba(0,0,0,0.6)] z-10 animate-butterfly-hover">
        <div className="w-full h-full animate-butterfly-flap">
          <img
            src="/assets/dea-juna/butterfly-1.png"
            alt="Crimson Butterfly"
            className="w-full h-full object-contain filter drop-shadow"
          />
        </div>
      </div>

      {/* 3. Bottom Right Floating Crimson Butterfly */}
      <div className="absolute bottom-6 right-5 w-12 h-12 pointer-events-none drop-shadow-[0_4px_12px_rgba(0,0,0,0.6)] z-10 animate-butterfly-right">
        <div className="w-full h-full animate-butterfly-flap">
          <img
            src="/assets/dea-juna/butterfly-2.png"
            alt="Crimson Butterfly"
            className="w-full h-full object-contain filter drop-shadow"
          />
        </div>
      </div>

      <div className="relative z-10 max-w-[390px] mx-auto flex flex-col items-center">
        
        {/* Section Heading */}
        <div className="text-center mb-6 flex flex-col items-center">
          <p className="font-sans text-[11px] tracking-[0.3em] text-[#e3cfa0] font-semibold uppercase mb-1.5 drop-shadow-sm">
            {tagline}
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl font-normal text-white tracking-wide drop-shadow-[0_2px_10px_rgba(0,0,0,0.8)]">{title}</h2>
          
          {/* Clean Elegant Gold Divider */}
          <div className="flex items-center justify-center gap-2.5 my-3">
            <div className="w-12 h-[1px] bg-gradient-to-r from-transparent to-[#c6a36a]" />
            <div className="w-2 h-2 rotate-45 border border-[#c6a36a] bg-[#e3cfa0] shadow-sm" />
            <div className="w-12 h-[1px] bg-gradient-to-l from-transparent to-[#c6a36a]" />
          </div>

          {/* Slide Indicators (Pills / Dots) */}
          <div className="flex items-center gap-1.5 mt-1">
            {BACKGROUND_PHOTOS.map((_, dotIdx) => (
              <button
                key={dotIdx}
                onClick={() => setCurrentBgIndex(dotIdx)}
                aria-label={`Lihat foto ${dotIdx + 1}`}
                className={`h-1.5 rounded-full transition-all duration-500 cursor-pointer ${
                  dotIdx === currentBgIndex
                    ? 'w-6 bg-[#e3cfa0] shadow-[0_0_8px_rgba(227,207,160,0.8)]'
                    : 'w-1.5 bg-white/30 hover:bg-white/60'
                }`}
              />
            ))}
          </div>
        </div>

        {/* 1. Countdown Display - Frosted Glass Luxury Cards */}
        {eventStatus === 'before' && (
          <div className="w-full grid grid-cols-4 gap-2.5 mb-7">
            {[
              { label: 'Hari', value: timeLeft.days },
              { label: 'Jam', value: timeLeft.hours },
              { label: 'Menit', value: timeLeft.minutes },
              { label: 'Detik', value: timeLeft.seconds },
            ].map((item, idx) => (
              <div
                key={idx}
                className="relative flex flex-col items-center justify-center py-3.5 px-2 rounded-2xl bg-black/40 backdrop-blur-md border border-[#c6a36a]/40 shadow-[0_8px_25px_rgba(0,0,0,0.45)] overflow-hidden transition-all duration-300 hover:border-[#e3cfa0] hover:bg-black/50"
              >
                {/* Subtle Top Accent Pill */}
                <div className="w-3.5 h-[2px] rounded-full bg-[#c6a36a]/70 mb-1.5" />

                <span className="font-serif text-2xl sm:text-3xl font-bold text-white tabular-nums leading-none drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)]">
                  {String(item.value).padStart(2, '0')}
                </span>
                <span className="font-sans text-[10px] tracking-[0.15em] text-[#e3cfa0] uppercase font-semibold mt-1.5 drop-shadow-xs">
                  {item.label}
                </span>
              </div>
            ))}
          </div>
        )}

        {eventStatus === 'today' && (
          <div className="w-full mb-7 p-5 rounded-3xl bg-black/60 backdrop-blur-md border-2 border-[#e3cfa0] shadow-xl text-center animate-pulse">
            <span className="inline-block text-2xl mb-1">🎉</span>
            <h4 className="font-serif text-xl font-bold text-[#e3cfa0] mb-1 drop-shadow">
              Hari Ini Acara Berlangsung!
            </h4>
            <p className="text-xs text-white/90">
              Selamat berbahagia Felicya &amp; Hito, memohon doa restu dari seluruh keluarga dan sahabat.
            </p>
          </div>
        )}

        {eventStatus === 'after' && (
          <div className="w-full mb-7 p-5 rounded-3xl bg-black/60 backdrop-blur-md border border-[#c6a36a]/60 shadow-lg text-center">
            <CheckCircle className="w-6 h-6 text-[#e3cfa0] mx-auto mb-1.5" />
            <h4 className="font-serif text-lg font-bold text-white mb-1">
              Acara Telah Selesai
            </h4>
            <p className="text-xs text-white/80">
              Terima kasih yang tulus atas kehadiran dan doa restu Bapak/Ibu/Saudara/i sekalian.
            </p>
          </div>
        )}

        {/* 2. Hero Calendar Card - Semi-Transparent Glassmorphism */}
        <div className="relative w-full bg-black/45 backdrop-blur-md border border-[#c6a36a]/45 rounded-3xl p-6 sm:p-7 shadow-[0_12px_35px_rgba(0,0,0,0.6)] flex flex-col items-center text-center overflow-hidden">
          {/* Inner Delicate Gold Hairline Inset */}
          <div className="absolute inset-2 rounded-[20px] border border-[#c6a36a]/30 pointer-events-none" />

          <p className="font-sans text-xs tracking-[0.35em] font-bold text-[#e3cfa0] uppercase mb-1 drop-shadow-xs">
            {displayDay}
          </p>

          <div className="flex items-center justify-center gap-3 w-full my-1.5">
            <div className="h-[1px] flex-1 bg-gradient-to-r from-transparent via-[#c6a36a]/40 to-[#c6a36a]" />
            <span className="font-serif text-6xl sm:text-7xl font-bold text-white leading-none drop-shadow-[0_4px_14px_rgba(0,0,0,0.9)]">
              {displayDateNum}
            </span>
            <div className="h-[1px] flex-1 bg-gradient-to-l from-transparent via-[#c6a36a]/40 to-[#c6a36a]" />
          </div>

          <p className="font-serif text-lg tracking-[0.25em] font-semibold text-white/95 uppercase mb-2 drop-shadow-sm">
            {displayMonthYear}
          </p>

          {/* Clean Elegant Gold Accent */}
          <div className="flex items-center justify-center gap-1.5 mb-3.5">
            <div className="w-8 h-[1px] bg-[#c6a36a]/50" />
            <div className="w-1.5 h-1.5 rotate-45 border border-[#c6a36a] bg-[#e3cfa0]" />
            <div className="w-8 h-[1px] bg-[#c6a36a]/50" />
          </div>

          {/* Schedule Badges: Separated Pemberkatan Nikah & Resepsi */}
          <div className="flex flex-col gap-2 w-full mb-5">
            {/* Pemberkatan Nikah */}
            <div className="flex items-center justify-between w-full px-4 py-2.5 rounded-2xl bg-white/10 backdrop-blur-sm border border-[#c6a36a]/40 text-[#fdfaf5] shadow-inner transition-all hover:bg-white/15">
              <div className="flex items-center gap-2 text-[#e3cfa0]">
                <Clock className="w-3.5 h-3.5 text-[#e3cfa0] shrink-0" />
                <span className="font-semibold uppercase tracking-wider text-[11px]">
                  {akadTitle}
                </span>
              </div>
              <span className="font-bold text-white tracking-wide text-xs">
                {akadTime}
              </span>
            </div>

            {/* Resepsi Pernikahan */}
            <div className="flex items-center justify-between w-full px-4 py-2.5 rounded-2xl bg-white/10 backdrop-blur-sm border border-[#c6a36a]/40 text-[#fdfaf5] shadow-inner transition-all hover:bg-white/15">
              <div className="flex items-center gap-2 text-[#e3cfa0]">
                <Clock className="w-3.5 h-3.5 text-[#e3cfa0] shrink-0" />
                <span className="font-semibold uppercase tracking-wider text-[11px]">
                  {resepsiTitle}
                </span>
              </div>
              <span className="font-bold text-white tracking-wide text-xs">
                {resepsiTime}
              </span>
            </div>
          </div>

          {/* Add to Calendar Button with Rich Crimson-Gold Gradient */}
          <button
            onClick={handleSaveToGoogleCalendar}
            className="flex items-center justify-center gap-2.5 w-full py-3.5 px-5 rounded-2xl bg-gradient-to-r from-[#8e1220] via-[#a31427] to-[#8e1220] hover:brightness-115 active:scale-98 text-white font-sans text-xs font-semibold tracking-wider shadow-[0_6px_20px_rgba(142,18,32,0.5)] transition-all cursor-pointer border border-[#c6a36a]/60"
          >
            <Calendar className="w-4 h-4 text-[#e3cfa0]" />
            <span>Simpan di Kalender Google</span>
          </button>
        </div>
      </div>
    </section>
  );
};
