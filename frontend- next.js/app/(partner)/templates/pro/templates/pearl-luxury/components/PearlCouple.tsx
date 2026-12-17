"use client";

import React, { useState, useEffect } from 'react';
const Instagram: React.FC<{ className?: string }> = ({ className }) => (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><rect width="20" height="20" x="2" y="2" rx="5" ry="5" /><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" /><line x1="17.5" x2="17.51" y1="6.5" y2="6.5" /></svg>);
import { PearlLuxuryData } from '../types';
import { PearlBotanical, PearlDove, PearlDivider, PearlCornerFiligree } from './PearlOrnaments';

interface PearlCoupleProps {
  groom: PearlLuxuryData['groom'];
  bride: PearlLuxuryData['bride'];
  tagline?: string;
  title?: string;
}

const BACKGROUND_PHOTOS = [
  { url: '/assets/dea-juna/couple-bg-1.jpg', position: 'object-[center_25%]' },
  { url: '/assets/dea-juna/gallery-1.png', position: 'object-center' },
  { url: '/assets/dea-juna/couple-bg-2.jpg', position: 'object-[center_30%]' },
  { url: '/assets/dea-juna/gallery-2.png', position: 'object-[center_20%]' },
  { url: '/assets/dea-juna/couple-bg-3.jpg', position: 'object-center' },
];

export const PearlCouple: React.FC<PearlCoupleProps> = ({ groom, bride, tagline, title }) => {
  const [currentBgIndex, setCurrentBgIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentBgIndex((prev) => (prev + 1) % BACKGROUND_PHOTOS.length);
    }, 4500);
    return () => clearInterval(timer);
  }, []);

  return (
    <section
      id="couple"
      className="relative w-full -mt-6 pt-16 pb-20 px-5 bg-[#F3EDE3] text-[#2C2621] overflow-hidden rounded-t-[44px] border-t border-[#B89352]/40 shadow-[0_-12px_32px_rgba(44,38,33,0.06)] z-20"
    >
      {/* Airy Sliding Prewedding Backdrop with Balanced Pearl Veil */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
        {BACKGROUND_PHOTOS.map((photo, idx) => {
          const isActive = idx === currentBgIndex;
          return (
            <div
              key={photo.url}
              className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
                isActive ? 'opacity-65' : 'opacity-0'
              }`}
            >
              <img
                src={photo.url}
                alt="Prewedding Backdrop"
                className={`w-full h-full object-cover ${photo.position} filter saturate-[0.9] brightness-105 transition-transform duration-[7000ms] ease-out ${
                  isActive ? 'scale-110' : 'scale-100'
                }`}
              />
            </div>
          );
        })}
        {/* Soft Pearl Veil: Keeps sliding photos clearly visible around cards while preserving top & bottom contrast */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#F3EDE3]/75 via-[#FAF7F2]/35 to-[#F3EDE3]/80" />
      </div>

      {/* Botanicals, Corner Filigree & Dove */}
      <PearlCornerFiligree position="top-left" className="absolute top-6 left-4 z-10 opacity-75" />
      <PearlCornerFiligree position="top-right" className="absolute top-6 right-4 z-10 opacity-75" />
      <PearlBotanical variant="left" size="md" opacity={0.25} className="absolute -left-6 top-28" />
      <PearlBotanical variant="right" size="md" opacity={0.25} className="absolute -right-6 bottom-36" />
      <PearlDove size="md" variant="fly-right" pose="olive" className="absolute top-12 left-5" />

      <div className="relative z-10 max-w-[380px] mx-auto flex flex-col items-center">
        <div className="inline-flex items-center gap-2 px-4 py-1 rounded-full border border-[#B89352]/35 bg-white/80 backdrop-blur-md text-[#9A783D] font-sans text-[10px] tracking-[0.25em] uppercase font-semibold mb-3 shadow-xs">
          <span>{tagline ?? "THE BRIDE & GROOM"}</span>
        </div>

        <h2 className="font-serif text-3xl sm:text-4xl text-[#2C2621] font-normal tracking-wide mb-2 text-center drop-shadow-[0_1px_10px_rgba(250,247,242,0.95)]">{title ?? (<>
          Sang Mempelai
        </>)}</h2>

        <PearlDivider className="mb-3" />

        <p className="font-sans text-xs text-[#2C2621]/85 text-center leading-relaxed max-w-[300px] mb-5 px-3 py-1 rounded-full bg-[#FAF7F2]/75 backdrop-blur-xs">
          Dua insan yang dipersatukan dalam ikatan janji suci dan cinta abadi.
        </p>

        {/* Slideshow Indicator Dots */}
        <div className="flex items-center justify-center gap-1.5 mb-7">
          {BACKGROUND_PHOTOS.map((_, idx) => (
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

        {/* Groom Card */}
        <div className="w-full bg-white/85 border border-[#B89352]/30 backdrop-blur-md rounded-[32px] p-6 shadow-[0_12px_32px_rgba(44,38,33,0.06)] relative mb-6 text-center">
          <div className="flex items-center justify-between text-[10px] font-sans tracking-[0.25em] text-[#9A783D] uppercase mb-4 pb-2 border-b border-[#B89352]/15">
            <span>THE GROOM</span>
            <span>PEARL N° 04</span>
          </div>

          <div className="relative w-44 h-60 mx-auto mb-5 rounded-t-full rounded-b-2xl overflow-hidden border-2 border-[#B89352]/70 shadow-[0_8px_24px_rgba(44,38,33,0.12)] bg-[#FAF7F2]">
            <img
              src={groom.photoUrl}
              alt={groom.fullName}
              className="w-full h-full object-cover object-top scale-105"
            />
          </div>

          <h3 className="font-serif text-2xl text-[#2C2621] font-semibold tracking-wide mb-1">
            {groom.fullName}
          </h3>

          <p className="font-sans text-xs text-[#6E6459] leading-relaxed max-w-[270px] mx-auto mb-5">
            {groom.parents}
            <br />
            <span className="text-[11px] text-[#9A783D] font-medium">{groom.address}</span>
          </p>

          {groom.instagram && (
            <a
              href={`https://instagram.com/${groom.instagram.replace('@', '')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full border border-[#B89352]/40 bg-[#FAF7F2] text-[#9A783D] hover:bg-[#B89352] hover:text-white font-sans text-xs font-semibold tracking-wider transition-all duration-300 shadow-xs active:scale-95"
            >
              <Instagram className="w-3.5 h-3.5" />
              <span>{groom.instagram}</span>
            </a>
          )}
        </div>

        {/* Ampersand Interlude */}
        <div className="relative flex items-center justify-center gap-4 my-2 text-[#B89352]">
          <div className="w-16 h-[1px] bg-gradient-to-r from-transparent to-[#B89352]/50" />
          <span className="font-serif italic text-3xl text-[#9A783D] font-light">&amp;</span>
          <div className="w-16 h-[1px] bg-gradient-to-l from-transparent to-[#B89352]/50" />
          <PearlDove size="sm" variant="hover" pose="soaring" className="absolute -right-11 -top-4" />
        </div>

        {/* Bride Card */}
        <div className="w-full bg-white/85 border border-[#B89352]/30 backdrop-blur-md rounded-[32px] p-6 shadow-[0_12px_32px_rgba(44,38,33,0.06)] relative mt-4 text-center">
          <div className="flex items-center justify-between text-[10px] font-sans tracking-[0.25em] text-[#9A783D] uppercase mb-4 pb-2 border-b border-[#B89352]/15">
            <span>THE BRIDE</span>
            <span>PEARL N° 04</span>
          </div>

          <div className="relative w-44 h-60 mx-auto mb-5 rounded-t-full rounded-b-2xl overflow-hidden border-2 border-[#B89352]/70 shadow-[0_8px_24px_rgba(44,38,33,0.12)] bg-[#FAF7F2]">
            <img
              src={bride.photoUrl}
              alt={bride.fullName}
              className="w-full h-full object-cover object-[8%_top] scale-105"
            />
          </div>

          <h3 className="font-serif text-2xl text-[#2C2621] font-semibold tracking-wide mb-1">
            {bride.fullName}
          </h3>

          <p className="font-sans text-xs text-[#6E6459] leading-relaxed max-w-[270px] mx-auto mb-5">
            {bride.parents}
            <br />
            <span className="text-[11px] text-[#9A783D] font-medium">{bride.address}</span>
          </p>

          {bride.instagram && (
            <a
              href={`https://instagram.com/${bride.instagram.replace('@', '')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full border border-[#B89352]/40 bg-[#FAF7F2] text-[#9A783D] hover:bg-[#B89352] hover:text-white font-sans text-xs font-semibold tracking-wider transition-all duration-300 shadow-xs active:scale-95"
            >
              <Instagram className="w-3.5 h-3.5" />
              <span>{bride.instagram}</span>
            </a>
          )}
        </div>
      </div>
    </section>
  );
};
