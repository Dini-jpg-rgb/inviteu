"use client";

import React, { useState, useEffect } from 'react';
const Instagram: React.FC<{ className?: string }> = ({ className }) => (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><rect width="20" height="20" x="2" y="2" rx="5" ry="5" /><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" /><line x1="17.5" x2="17.51" y1="6.5" y2="6.5" /></svg>);

const BACKGROUND_PHOTOS = [
  {
    url: '/assets/dea-juna/couple-bg-1.jpg',
    position: 'object-[center_20%]',
    title: 'Felicya & Hito'
  },
  {
    url: '/assets/dea-juna/couple-bg-2.jpg',
    position: 'object-center',
    title: 'Felicya & Hito'
  },
  {
    url: '/assets/dea-juna/couple-bg-3.jpg',
    position: 'object-[center_35%]',
    title: 'Felicya & Hito'
  },
];

interface DeaJunaCoupleProps {
  tagline?: string;
  title?: string;
  subtitle?: string;
  groom?: {
    nickname?: string;
    fullName?: string;
    parents?: string;
    instagram?: string;
    photoUrl?: string;
  };
  bride?: {
    nickname?: string;
    fullName?: string;
    parents?: string;
    instagram?: string;
    photoUrl?: string;
  };
}

export const DeaJunaCouple: React.FC<DeaJunaCoupleProps> = ({
  tagline = 'MATIUS 19 : 6',
  subtitle = '“Demikianlah mereka bukan lagi dua, melainkan satu. Karena itu, apa yang telah dipersatukan Allah, tidak boleh diceraikan manusia.”',
  groom,
  bride,
}) => {
  const brideNickname = bride?.nickname ?? 'Felicya';
  const brideFullName = bride?.fullName ?? 'Felicya Angelista, S.E.';
  const brideParents = bride?.parents ?? 'Bapak Michael Pattimahu & Ibu Novita Ratumbusyang';
  const brideInstagram = bride?.instagram ?? '@felicyangelista_';
  const groomNickname = groom?.nickname ?? 'Hito';
  const groomFullName = groom?.fullName ?? 'Immanuel Caesar Hito, S.E.';
  const groomParents = groom?.parents ?? 'Bapak Pratikto Honggo Prasetyo & Ibu Happy Mustikasari';
  const groomInstagram = groom?.instagram ?? '@hitocaesar';
  const [currentBgIndex, setCurrentBgIndex] = useState(0);
  const [hoveredBride, setHoveredBride] = useState(false);
  const [hoveredGroom, setHoveredGroom] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentBgIndex((prev) => (prev + 1) % BACKGROUND_PHOTOS.length);
    }, 3800);

    return () => clearInterval(timer);
  }, []);

  return (
    <section className="relative w-full py-16 px-6 bg-[#1c0205] text-white overflow-hidden">
      
      {/* 0. Cinematic Ambient Prewedding Slideshow Background */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-0 bg-[#1c0205]">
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
                className={`w-full h-full object-cover ${photo.position} filter brightness-95 saturate-105 transition-transform duration-[6000ms] ease-out ${
                  isActive ? 'scale-108' : 'scale-100'
                }`}
              />
            </div>
          );
        })}

        {/* Soft Warm Cinematic Scrim & Vignette: Balanced for photo clarity + text legibility */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#1c0205] via-[#1c0205]/65 to-[#1c0205]/85 backdrop-blur-[0.5px]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(28,2,5,0.3)_0%,rgba(28,2,5,0.85)_100%)]" />
      </div>
      
      {/* 1. Top Right Floating Crimson Butterfly */}
      <div className="absolute top-6 right-6 w-12 h-12 pointer-events-none drop-shadow-md z-10 animate-butterfly-hover">
        <div className="w-full h-full animate-butterfly-flap">
          <img
            src="/assets/dea-juna/butterfly-1.png"
            alt="Crimson Butterfly"
            className="w-full h-full object-contain"
          />
        </div>
      </div>

      {/* 2. Bottom Left Floating Crimson Butterfly */}
      <div className="absolute bottom-14 left-6 w-12 h-12 pointer-events-none drop-shadow-md z-10 animate-butterfly-left">
        <div className="w-full h-full animate-butterfly-flap">
          <img
            src="/assets/dea-juna/butterfly-2.png"
            alt="Crimson Butterfly"
            className="w-full h-full object-contain"
          />
        </div>
      </div>

      <div className="relative z-10 max-w-[390px] mx-auto flex flex-col items-center">
        
        {/* Sacred Matrimony Scripture Verse (Matius 19:6) */}
        <div className="relative w-full flex flex-col items-center text-center pt-2 pb-6 mb-4">
          {/* Gold Diamond Divider */}
          <div className="flex items-center justify-center gap-2.5 mb-3.5">
            <div className="w-10 h-[1px] bg-gradient-to-r from-transparent to-[#c6a36a]" />
            <div className="w-2 h-2 rotate-45 border border-[#c6a36a] bg-[#c6a36a]/60" />
            <div className="w-10 h-[1px] bg-gradient-to-l from-transparent to-[#c6a36a]" />
          </div>

          {/* Scripture Verse */}
          <p className="font-serif italic text-sm sm:text-[15px] text-[#fbf6ef] leading-[1.85] max-w-[340px] drop-shadow-[0_3px_14px_rgba(0,0,0,0.95)] mb-3 px-2">
            {subtitle}
          </p>

          {/* Citation */}
          <div className="flex items-center justify-center gap-2.5">
            <div className="h-[1px] w-8 bg-[#c6a36a]/80" />
            <span className="font-sans font-bold text-xs tracking-[0.25em] text-[#e3cfa0] uppercase drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]">
              {tagline}
            </span>
            <div className="h-[1px] w-8 bg-[#c6a36a]/80" />
          </div>
        </div>

        {/* Subtle Slideshow Indicator Dots */}
        <div className="flex items-center justify-center gap-1.5 mb-6 z-20">
          {BACKGROUND_PHOTOS.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrentBgIndex(i)}
              className={`h-1 rounded-full transition-all duration-500 cursor-pointer ${
                i === currentBgIndex
                  ? 'w-5 bg-[#c6a36a] shadow-[0_0_8px_rgba(198,163,106,0.7)]'
                  : 'w-1.5 bg-white/30 hover:bg-white/50'
              }`}
              aria-label={`Foto Prewedding ${i + 1}`}
            />
          ))}
        </div>
        {/* 1. Bride: FELICYA */}
        <div className="w-full flex flex-col items-center text-center mb-10">
          {/* Interactive Cathedral Arch Photo Frame */}
          <div
            className="relative w-52 h-[290px] cursor-pointer select-none mb-6 flex items-center justify-center group"
            onMouseEnter={() => setHoveredBride(true)}
            onMouseLeave={() => setHoveredBride(false)}
            onTouchStart={() => setHoveredBride(true)}
            onTouchEnd={() => setTimeout(() => setHoveredBride(false), 1200)}
          >
            {/* Outer Subtle Dashed Cathedral Arch Halo */}
            <div
              className={`absolute -inset-2.5 rounded-t-full rounded-b-2xl border border-[#c6a36a]/50 border-dashed transition-all duration-700 pointer-events-none ${
                hoveredBride ? 'scale-104 border-[#c6a36a]' : 'scale-100'
              }`}
            />

            {/* Main Arch Frame: Cathedral Arch Window Silhouette */}
            <div className="relative w-full h-full rounded-t-full rounded-b-2xl border-2 border-[#c6a36a] shadow-[0_16px_40px_rgba(0,0,0,0.85)] overflow-hidden bg-[#2b050a] z-10">
              {/* Inner Delicate Gold Hairline Border */}
              <div className="absolute inset-1.5 rounded-t-full rounded-b-xl border border-[#c6a36a]/40 pointer-events-none z-20" />
              
              <img
                src={bride?.photoUrl || "/assets/dea-juna/feli-profile.png"}
                alt="Felicya Angelista - Mempelai Wanita"
                className={`w-full h-full object-cover object-[8%_top] transition-transform duration-700 ease-out ${
                  hoveredBride ? 'scale-112' : 'scale-105'
                }`}
              />
              
              {/* Soft Warm Bottom Fade on Arch Photo */}
              <div className="absolute inset-0 bg-gradient-to-t from-[#1c0205]/60 via-transparent to-transparent pointer-events-none z-10" />
            </div>

            {/* Delicate Corner Floral Kiss Accent (Bottom Right) */}
            <div
              className={`absolute -bottom-3 -right-3 w-16 h-16 pointer-events-none z-20 transition-transform duration-700 ease-out drop-shadow-lg ${
                hoveredBride ? 'scale-115 rotate-6' : 'scale-100 rotate-0'
              }`}
            >
              <img
                src="/assets/dea-juna/side-flower-right.png"
                alt="Floral Accent"
                className="w-full h-full object-contain"
              />
            </div>
          </div>

          {/* Name & Details */}
          <h3 className="font-serif text-3xl font-normal text-[#f6e7c6] tracking-wide mb-1 drop-shadow-[0_2px_10px_rgba(0,0,0,0.8)]">
            {brideNickname}
          </h3>

          <p className="font-sans font-medium text-sm text-[#fbf6ef] mb-2 tracking-wide">
            {brideFullName}
          </p>
          <div className="w-10 h-[1px] bg-[#c6a36a]/70 mx-auto my-1.5" />
          <p className="font-sans text-xs text-[#c6a36a] mb-1 font-normal tracking-wide">Putri tercinta dari:</p>
          <p className="font-sans text-xs text-white/90 font-medium leading-relaxed max-w-[260px]">
            {brideParents}
          </p>

          {brideInstagram && (
            <a
              href={`https://instagram.com/${brideInstagram.replace('@', '')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 mt-3.5 px-3.5 py-1.5 rounded-full border border-[#c6a36a]/50 bg-[#8e1220]/40 text-[#f6e7c6] text-xs font-medium hover:bg-[#8e1220] hover:text-white transition-all cursor-pointer backdrop-blur-xs shadow-sm"
            >
              <Instagram className="w-3.5 h-3.5 text-[#c6a36a]" />
              <span>{brideInstagram}</span>
            </a>
          )}
        </div>

        {/* Romantic Floral Flourish Divider */}
        <div className="flex items-center justify-center gap-3 my-2 w-full max-w-[220px]">
          <div className="h-[1px] flex-1 bg-gradient-to-r from-transparent to-[#c6a36a]" />
          <div className="w-8 h-8 flex items-center justify-center">
            <span className="font-serif italic text-3xl text-[#c6a36a] select-none">&amp;</span>
          </div>
          <div className="h-[1px] flex-1 bg-gradient-to-l from-transparent to-[#c6a36a]" />
        </div>

        {/* 2. Groom: HITO */}
        <div className="w-full flex flex-col items-center text-center mt-6">
          {/* Interactive Cathedral Arch Photo Frame */}
          <div
            className="relative w-52 h-[290px] cursor-pointer select-none mb-6 flex items-center justify-center group"
            onMouseEnter={() => setHoveredGroom(true)}
            onMouseLeave={() => setHoveredGroom(false)}
            onTouchStart={() => setHoveredGroom(true)}
            onTouchEnd={() => setTimeout(() => setHoveredGroom(false), 1200)}
          >
            {/* Outer Subtle Dashed Cathedral Arch Halo */}
            <div
              className={`absolute -inset-2.5 rounded-t-full rounded-b-2xl border border-[#c6a36a]/50 border-dashed transition-all duration-700 pointer-events-none ${
                hoveredGroom ? 'scale-104 border-[#c6a36a]' : 'scale-100'
              }`}
            />

            {/* Main Arch Frame: Cathedral Arch Window Silhouette */}
            <div className="relative w-full h-full rounded-t-full rounded-b-2xl border-2 border-[#c6a36a] shadow-[0_16px_40px_rgba(0,0,0,0.85)] overflow-hidden bg-[#2b050a] z-10">
              {/* Inner Delicate Gold Hairline Border */}
              <div className="absolute inset-1.5 rounded-t-full rounded-b-xl border border-[#c6a36a]/40 pointer-events-none z-20" />
              
              <img
                src={groom?.photoUrl || "/assets/dea-juna/hito-profile.png"}
                alt="Immanuel Caesar Hito - Mempelai Pria"
                className={`w-full h-full object-cover object-top transition-transform duration-700 ease-out ${
                  hoveredGroom ? 'scale-108' : 'scale-100'
                }`}
              />
              
              {/* Soft Warm Bottom Fade on Arch Photo */}
              <div className="absolute inset-0 bg-gradient-to-t from-[#1c0205]/60 via-transparent to-transparent pointer-events-none z-10" />
            </div>

            {/* Delicate Corner Floral Kiss Accent (Bottom Left) */}
            <div
              className={`absolute -bottom-3 -left-3 w-16 h-16 pointer-events-none z-20 transition-transform duration-700 ease-out drop-shadow-lg ${
                hoveredGroom ? 'scale-115 -rotate-6' : 'scale-100 rotate-0'
              }`}
            >
              <img
                src="/assets/dea-juna/side-flower-left.png"
                alt="Floral Accent"
                className="w-full h-full object-contain"
              />
            </div>
          </div>

          {/* Name & Details */}
          <h3 className="font-serif text-3xl font-normal text-[#f6e7c6] tracking-wide mb-1 drop-shadow-[0_2px_10px_rgba(0,0,0,0.8)]">
            {groomNickname}
          </h3>

          <p className="font-sans font-medium text-sm text-[#fbf6ef] mb-2 tracking-wide">
            {groomFullName}
          </p>
          <div className="w-10 h-[1px] bg-[#c6a36a]/70 mx-auto my-1.5" />
          <p className="font-sans text-xs text-[#c6a36a] mb-1 font-normal tracking-wide">Putra tercinta dari:</p>
          <p className="font-sans text-xs text-white/90 font-medium leading-relaxed max-w-[260px]">
            {groomParents}
          </p>

          {groomInstagram && (
            <a
              href={`https://instagram.com/${groomInstagram.replace('@', '')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 mt-3.5 px-3.5 py-1.5 rounded-full border border-[#c6a36a]/50 bg-[#8e1220]/40 text-[#f6e7c6] text-xs font-medium hover:bg-[#8e1220] hover:text-white transition-all cursor-pointer backdrop-blur-xs shadow-sm"
            >
              <Instagram className="w-3.5 h-3.5 text-[#c6a36a]" />
              <span>{groomInstagram}</span>
            </a>
          )}
        </div>
      </div>
    </section>
  );
};
