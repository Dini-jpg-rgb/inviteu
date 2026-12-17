"use client";

import React, { useState, useEffect } from 'react';
import { Calendar, Clock } from 'lucide-react';

interface ParthaStarCountdownProps {
  targetDateIso?: string;
  tagline?: string;
  title?: string;
  akadTitle?: string;
  akadTime?: string;
  resepsiTitle?: string;
  resepsiTime?: string;
}

const BACKGROUND_PHOTOS = [
  {
    url: '/assets/partha-star/photo-2.jpg',
    position: 'object-center',
    title: 'Partha & Star Moments'
  },
  {
    url: '/assets/partha-star/photo-4.jpg',
    position: 'object-[center_25%]',
    title: 'Partha & Star Beach'
  },
  {
    url: '/assets/partha-star/photo-6.jpg',
    position: 'object-center',
    title: 'Partha & Star Romantic'
  },
  {
    url: '/assets/partha-star/photo-10.jpg',
    position: 'object-[center_30%]',
    title: 'Partha & Star Sunset'
  },
];

export const ParthaStarCountdown: React.FC<ParthaStarCountdownProps> = ({
  targetDateIso = '2027-07-18T09:00:00+08:00',
  tagline = 'MENUJU HARI BAHAGIA',
  title = 'Save The Date',
  akadTitle = 'UPACARA PAWIWAHAN',
  akadTime = '09.00 WITA',
  resepsiTitle = 'RESEPSI PERNIKAHAN',
  resepsiTime = '13.00 WITA',
}) => {
  const parsedDate = new Date(targetDateIso);
  const isValidDate = !Number.isNaN(parsedDate.getTime());
  const dayNames = ['MINGGU', 'SENIN', 'SELASA', 'RABU', 'KAMIS', 'JUMAT', 'SABTU'];
  const monthNames = ['JANUARI', 'FEBRUARI', 'MARET', 'APRIL', 'MEI', 'JUNI', 'JULI', 'AGUSTUS', 'SEPTEMBER', 'OKTOBER', 'NOVEMBER', 'DESEMBER'];
  const displayDay = isValidDate ? dayNames[parsedDate.getDay()].split('').join(' ') : 'M I N G G U';
  const displayDateNum = isValidDate ? String(parsedDate.getDate()) : '18';
  const displayMonthYear = isValidDate ? `${monthNames[parsedDate.getMonth()]} • ${parsedDate.getFullYear()}` : 'JULI • 2027';
  const [currentBgIndex, setCurrentBgIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
    isPassed: false,
  });

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentBgIndex((prev) => (prev + 1) % BACKGROUND_PHOTOS.length);
    }, 4500);

    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const calculateTime = () => {
      const difference = new Date(targetDateIso).getTime() - new Date().getTime();

      if (difference <= 0) {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0, isPassed: true });
        return;
      }

      const days = Math.floor(difference / (1000 * 60 * 60 * 24));
      const hours = Math.floor((difference / (1000 * 60 * 60)) % 24);
      const minutes = Math.floor((difference / 1000 / 60) % 60);
      const seconds = Math.floor((difference / 1000) % 60);

      setTimeLeft({ days, hours, minutes, seconds, isPassed: false });
    };

    calculateTime();
    const timer = setInterval(calculateTime, 1000);
    return () => clearInterval(timer);
  }, [targetDateIso]);

  const handleAddToCalendar = () => {
    const title = encodeURIComponent('The Wedding of Partha & Star');
    const details = encodeURIComponent(
      'Pawiwahan & Resepsi Pernikahan Partha & Star di The Royal Beachfront Resort Jimbaran Bali.'
    );
    const location = encodeURIComponent('The Royal Beachfront Resort Jimbaran, Badung - Bali');
    // 2027-07-18 09:00 WITA (UTC+8) -> 2027-07-18 01:00 UTC to 09:00 UTC
    const googleCalUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=20270718T010000Z/20270718T090000Z&details=${details}&location=${location}`;
    window.open(googleCalUrl, '_blank');
  };

  return (
    <section
      id="countdown"
      className="relative w-full -mt-8 pt-14 pb-16 px-5 bg-[#0f0c08] text-white overflow-hidden rounded-t-[46px] sm:rounded-t-[50px] border-t-2 border-x-0 border-b-0 border-[#c5a059] shadow-[0_-16px_40px_rgba(0,0,0,0.85)] z-20"
    >
      
      {/* ================= CINEMATIC ESPRESSO BLACK-GOLD SLIDESHOW BACKGROUND ================= */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-0 bg-[#0f0c08] rounded-t-[46px] sm:rounded-t-[50px]">
        {BACKGROUND_PHOTOS.map((photo, idx) => {
          const isActive = idx === currentBgIndex;
          return (
            <div
              key={photo.url}
              className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
                isActive ? 'opacity-70' : 'opacity-0'
              }`}
            >
              <img
                src={photo.url}
                alt={photo.title}
                className={`w-full h-full object-cover ${photo.position} filter brightness-95 contrast-105 transition-transform duration-[7500ms] ease-out ${
                  isActive ? 'scale-110' : 'scale-100'
                }`}
              />
            </div>
          );
        })}

        {/* Translucent Luxury Warm Espresso / Obsidian Scrim letting photos show through */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#0f0c08]/85 via-[#16110b]/40 to-[#0f0c08]/90" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-transparent via-[#0f0c08]/25 to-[#0f0c08]/80" />
      </div>

      <div className="relative z-10 max-w-[390px] w-full mx-auto flex flex-col items-center text-center">
        
        {/* Subtitle Badge */}
        <p className="font-sans text-[11px] text-[#c5a059] tracking-[0.3em] uppercase font-semibold mb-2 drop-shadow-sm">
          {tagline}
        </p>

        {/* Main Title: Save The Date */}
        <h2 className="font-serif text-4xl sm:text-5xl text-white font-normal tracking-wide drop-shadow-[0_4px_16px_rgba(0,0,0,0.9)] mb-1">
          {title}
        </h2>

        {/* Diamond Divider */}
        <div className="flex items-center justify-center gap-3 my-2.5 w-48 text-[#c5a059]">
          <div className="h-[1px] flex-1 bg-gradient-to-r from-transparent to-[#c5a059]/70" />
          <div className="w-2 h-2 rotate-45 bg-[#c5a059] shadow-sm" />
          <div className="h-[1px] flex-1 bg-gradient-to-l from-transparent to-[#c5a059]/70" />
        </div>

        {/* Slideshow Pagination Indicator (Pill + Dots) */}
        <div className="flex items-center justify-center gap-1.5 mb-6">
          {BACKGROUND_PHOTOS.map((_, idx) => (
            <div
              key={idx}
              className={`transition-all duration-500 rounded-full ${
                idx === currentBgIndex
                  ? 'w-7 h-1.5 bg-[#c5a059]'
                  : 'w-1.5 h-1.5 bg-[#c5a059]/30'
              }`}
            />
          ))}
        </div>

        {/* ================= 4 COUNTDOWN SQUIRCLE CARDS ================= */}
        <div className="grid grid-cols-4 gap-2 sm:gap-2.5 w-full max-w-[350px] mb-6">
          {[
            { label: 'HARI', value: timeLeft.days },
            { label: 'JAM', value: timeLeft.hours },
            { label: 'MENIT', value: timeLeft.minutes },
            { label: 'DETIK', value: timeLeft.seconds },
          ].map((item, idx) => (
            <div
              key={idx}
              className="flex flex-col items-center justify-center py-3.5 px-2 rounded-2xl bg-[#18120c]/50 border border-[#c5a059]/40 backdrop-blur-md shadow-[0_8px_24px_rgba(0,0,0,0.5)] hover:border-[#c5a059] transition-all relative overflow-hidden"
            >
              {/* Top Accent Dash */}
              <div className="w-3.5 h-[2px] bg-[#c5a059] mx-auto mb-2 opacity-80 rounded-full" />
              
              <span className="font-serif text-2xl sm:text-3xl text-white font-bold tracking-tight drop-shadow-sm leading-none">
                {String(item.value).padStart(2, '0')}
              </span>
              <span className="font-sans text-[9px] tracking-[0.2em] uppercase text-[#c5a059] font-bold mt-2">
                {item.label}
              </span>
            </div>
          ))}
        </div>

        {/* ================= DATE & EVENT SUMMARY CARD ================= */}
        <div className="w-full max-w-[350px] bg-[#18120c]/55 border border-[#c5a059]/40 backdrop-blur-md rounded-[28px] p-6 text-center shadow-[0_12px_36px_rgba(0,0,0,0.6)] relative mb-6">
          
          {/* Day Label */}
          <p className="font-sans text-xs tracking-[0.35em] text-[#c5a059] font-bold uppercase mb-1">
            {displayDay}
          </p>

          {/* Big Date Number with flanking horizontal rules */}
          <div className="flex items-center justify-center gap-4 my-2">
            <div className="h-[1px] flex-1 max-w-[65px] bg-gradient-to-r from-transparent to-[#c5a059]/60" />
            <h3 className="font-serif text-5xl sm:text-6xl text-white font-bold tracking-tight drop-shadow-[0_4px_16px_rgba(0,0,0,0.8)] px-1">
              {displayDateNum}
            </h3>
            <div className="h-[1px] flex-1 max-w-[65px] bg-gradient-to-l from-transparent to-[#c5a059]/60" />
          </div>

          {/* Month & Year */}
          <p className="font-serif text-sm sm:text-base tracking-[0.25em] text-[#f5ebd7] font-semibold uppercase mb-3">
            {displayMonthYear}
          </p>

          {/* Subtle Diamond Accent */}
          <div className="w-1.5 h-1.5 rotate-45 bg-[#c5a059] mx-auto mb-4 opacity-80 shadow-xs" />

          {/* Schedule Row 1: Pawiwahan */}
          <div className="flex items-center justify-between px-4 py-2.5 rounded-full border border-[#c5a059]/35 bg-[#0f0c08]/45 backdrop-blur-sm text-xs text-[#f5ebd7] mb-2.5 hover:border-[#c5a059]/60 transition-colors">
            <div className="flex items-center gap-2 text-[#c5a059]">
              <Clock className="w-3.5 h-3.5 text-[#c5a059]" />
              <span className="font-sans font-semibold tracking-wider text-[11px] text-[#c5a059] uppercase">
                {akadTitle}
              </span>
            </div>
            <span className="font-sans font-bold text-[11px] text-white">
              {akadTime}
            </span>
          </div>

          {/* Schedule Row 2: Resepsi */}
          <div className="flex items-center justify-between px-4 py-2.5 rounded-full border border-[#c5a059]/35 bg-[#0f0c08]/45 backdrop-blur-sm text-xs text-[#f5ebd7] hover:border-[#c5a059]/60 transition-colors">
            <div className="flex items-center gap-2 text-[#c5a059]">
              <Clock className="w-3.5 h-3.5 text-[#c5a059]" />
              <span className="font-sans font-semibold tracking-wider text-[11px] text-[#c5a059] uppercase">
                {resepsiTitle}
              </span>
            </div>
            <span className="font-sans font-bold text-[11px] text-white">
              {resepsiTime}
            </span>
          </div>

        </div>

        {/* Save to Calendar Button */}
        <button
          onClick={handleAddToCalendar}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-[#c5a059] via-[#e5c068] to-[#c5a059] text-[#0f0c08] font-sans font-bold text-xs tracking-wider uppercase shadow-[0_4px_14px_rgba(0,0,0,0.45)] hover:shadow-[0_6px_20px_rgba(0,0,0,0.65)] active:scale-95 transition-all duration-300 cursor-pointer"
        >
          <Calendar className="w-4 h-4 text-[#0f0c08]" />
          <span>Simpan Tanggal di Kalender</span>
        </button>

      </div>
    </section>
  );
};
