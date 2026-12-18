"use client";

import React, { useState, useEffect } from 'react';
const Instagram: React.FC<{ className?: string }> = ({ className }) => (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><rect width="20" height="20" x="2" y="2" rx="5" ry="5" /><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" /><line x1="17.5" x2="17.51" y1="6.5" y2="6.5" /></svg>);
import { EmeraldGardenData } from '../types';
import {
  EmeraldFoliage,
  EmeraldFireflies,
  EmeraldCornerArch,
  EmeraldDivider,
} from './EmeraldOrnaments';

interface EmeraldCoupleProps {
  groom: EmeraldGardenData['groom'];
  bride: EmeraldGardenData['bride'];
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

export const EmeraldCouple: React.FC<EmeraldCoupleProps> = ({ groom, bride, tagline, title }) => {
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
      className="relative w-full -mt-6 pt-16 pb-20 px-5 bg-[#0F2920] text-[#F4F1EA] overflow-hidden rounded-t-[44px] border-t-2 border-[#D4AF6A]/65 shadow-[0_-16px_40px_rgba(0,0,0,0.65)] z-20"
    >
      {/* Clearly Visible Sliding Prewedding Slideshow Backdrop */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-0 bg-[#0A1F18]">
        {BACKGROUND_PHOTOS.map((photo, idx) => {
          const isActive = idx === currentBgIndex;
          return (
            <div
              key={photo.url}
              className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
                isActive ? 'opacity-55' : 'opacity-0'
              }`}
            >
              <img
                src={photo.url}
                alt="Prewedding Backdrop"
                className={`w-full h-full object-cover ${photo.position} filter brightness-90 saturate-105 transition-transform duration-[7000ms] ease-out ${
                  isActive ? 'scale-110' : 'scale-100'
                }`}
              />
            </div>
          );
        })}
        <div className="absolute inset-0 bg-gradient-to-b from-[#0F2920]/85 via-[#0A1F18]/45 to-[#0F2920]/90" />
      </div>

      <EmeraldCornerArch position="top-left" className="absolute top-6 left-4 z-10 opacity-75" />
      <EmeraldCornerArch position="top-right" className="absolute top-6 right-4 z-10 opacity-75" />
      <EmeraldFoliage variant="left" size="md" opacity={0.72} className="absolute -left-6 top-20" />
      <EmeraldFoliage variant="right" size="md" opacity={0.72} className="absolute -right-6 bottom-28" />
      <EmeraldFireflies />

      <div className="relative z-10 max-w-[380px] mx-auto flex flex-col items-center">
        <div className="inline-flex items-center gap-2 px-4 py-1 rounded-full border border-[#D4AF6A]/40 bg-[#0A1F18]/80 backdrop-blur-md text-[#E8C988] font-sans text-[10px] tracking-[0.25em] uppercase font-semibold mb-3 shadow-lg">
          <span>{tagline ?? "THE BRIDE & GROOM"}</span>
        </div>

        <h2 className="font-serif text-3xl sm:text-4xl text-[#F4F1EA] font-normal tracking-wide mb-2 text-center drop-shadow-[0_4px_14px_rgba(0,0,0,0.85)]">{title ?? (<>
          Sang Mempelai
        </>)}</h2>

        <EmeraldDivider className="mb-3" />

        <p className="font-sans text-xs text-[#A7C4B5] text-center leading-relaxed max-w-[300px] mb-5">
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
                  ? 'w-6 bg-[#E8C988] shadow-[0_0_8px_rgba(232,201,136,0.75)]'
                  : 'w-1.5 bg-white/35 hover:bg-white/60'
              }`}
            />
          ))}
        </div>

        {/* Groom Card */}
        <div className="w-full bg-[#0A1F18]/82 border border-[#D4AF6A]/35 backdrop-blur-md rounded-[32px] p-6 shadow-2xl relative mb-6 text-center">
          <div className="flex items-center justify-between text-[10px] font-sans tracking-[0.25em] text-[#E8C988] uppercase mb-4 pb-2 border-b border-[#D4AF6A]/20">
            <span>THE GROOM</span>
            <span>GLASSHOUSE N° 05</span>
          </div>

          <div className="relative w-44 h-60 mx-auto mb-6">
            <div className="relative w-full h-full rounded-t-full rounded-b-2xl overflow-hidden border-2 border-[#D4AF6A]/80 shadow-[0_8px_28px_rgba(0,0,0,0.75)] bg-[#0F2920]">
              <img
                src={groom.photoUrl}
                alt={groom.fullName}
                className="w-full h-full object-cover object-top scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0A1F18]/45 via-transparent to-transparent pointer-events-none" />
            </div>

            {/* Natural Swaying Watercolor Floral Wrapping Groom Frame Corner (Bottom-Right over suit shoulder, face 100% clear) */}
            <div className="absolute -bottom-4 -right-10 w-28 h-36 pointer-events-none select-none z-20 animate-frame-sway-left">
              <img
                src="/assets/emerald-garden/frame-floral-user.png"
                alt="Frame Botanical Floral"
                className="w-full h-full object-contain -scale-x-100 filter drop-shadow-[0_6px_14px_rgba(0,0,0,0.65)]"
              />
            </div>
          </div>

          <h3 className="font-serif text-2xl text-[#F4F1EA] font-semibold tracking-wide mb-1">
            {groom.fullName}
          </h3>

          <p className="font-sans text-xs text-[#A7C4B5] leading-relaxed max-w-[270px] mx-auto mb-5">
            {groom.parents}
            <br />
            <span className="text-[11px] text-[#E8C988] font-medium">{groom.address}</span>
          </p>

          {groom.instagram && (
            <a
              href={`https://instagram.com/${groom.instagram.replace('@', '')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full border border-[#D4AF6A]/45 bg-[#0F2920]/80 text-[#E8C988] hover:bg-[#D4AF6A] hover:text-[#0A1F18] font-sans text-xs font-semibold tracking-wider transition-all duration-300 shadow-md active:scale-95"
            >
              <Instagram className="w-3.5 h-3.5" />
              <span>{groom.instagram}</span>
            </a>
          )}
        </div>

        {/* Ampersand Interlude */}
        <div className="flex items-center justify-center gap-4 my-2 text-[#D4AF6A]">
          <div className="w-16 h-[1px] bg-gradient-to-r from-transparent to-[#D4AF6A]/60" />
          <span className="font-serif italic text-3xl text-[#E8C988] font-light">&amp;</span>
          <div className="w-16 h-[1px] bg-gradient-to-l from-transparent to-[#D4AF6A]/60" />
        </div>

        {/* Bride Card */}
        <div className="w-full bg-[#0A1F18]/82 border border-[#D4AF6A]/35 backdrop-blur-md rounded-[32px] p-6 shadow-2xl relative mt-4 text-center">
          <div className="flex items-center justify-between text-[10px] font-sans tracking-[0.25em] text-[#E8C988] uppercase mb-4 pb-2 border-b border-[#D4AF6A]/20">
            <span>THE BRIDE</span>
            <span>GLASSHOUSE N° 05</span>
          </div>

          <div className="relative w-44 h-60 mx-auto mb-6">
            <div className="relative w-full h-full rounded-t-full rounded-b-2xl overflow-hidden border-2 border-[#D4AF6A]/80 shadow-[0_8px_28px_rgba(0,0,0,0.75)] bg-[#0F2920]">
              <img
                src={bride.photoUrl}
                alt={bride.fullName}
                className="w-full h-full object-cover object-[8%_top] scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0A1F18]/45 via-transparent to-transparent pointer-events-none" />
            </div>

            {/* Natural Swaying Watercolor Floral Wrapping Bride Frame Corner (Bottom-Left behind hair/shoulder, face 100% clear) */}
            <div className="absolute -bottom-4 -left-10 w-28 h-36 pointer-events-none select-none z-20 animate-frame-sway-right">
              <img
                src="/assets/emerald-garden/frame-floral-user.png"
                alt="Frame Botanical Floral"
                className="w-full h-full object-contain filter drop-shadow-[0_6px_14px_rgba(0,0,0,0.65)]"
              />
            </div>
          </div>

          <h3 className="font-serif text-2xl text-[#F4F1EA] font-semibold tracking-wide mb-1">
            {bride.fullName}
          </h3>

          <p className="font-sans text-xs text-[#A7C4B5] leading-relaxed max-w-[270px] mx-auto mb-5">
            {bride.parents}
            <br />
            <span className="text-[11px] text-[#E8C988] font-medium">{bride.address}</span>
          </p>

          {bride.instagram && (
            <a
              href={`https://instagram.com/${bride.instagram.replace('@', '')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full border border-[#D4AF6A]/45 bg-[#0F2920]/80 text-[#E8C988] hover:bg-[#D4AF6A] hover:text-[#0A1F18] font-sans text-xs font-semibold tracking-wider transition-all duration-300 shadow-md active:scale-95"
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
