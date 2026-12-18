"use client";

import React, { useState, useEffect } from 'react';
const Instagram: React.FC<{ className?: string }> = ({ className }) => (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><rect width="20" height="20" x="2" y="2" rx="5" ry="5" /><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" /><line x1="17.5" x2="17.51" y1="6.5" y2="6.5" /></svg>);
import { SakuraKyotoData } from '../types';
import {
  SakuraSeigaihaBg,
  SakuraCornerKintsugi,
  SakuraDivider,
  SakuraBranch,
} from './SakuraOrnaments';
import { SakuraReveal } from './SakuraReveal';

interface SakuraCoupleProps {
  groom: SakuraKyotoData['groom'];
  bride: SakuraKyotoData['bride'];
  tagline?: string;
  title?: string;
}

const BACKGROUND_PHOTOS = [
  { url: '/assets/dea-juna/couple-bg-2.jpg', position: 'object-[center_30%]' },
  { url: '/assets/dea-juna/gallery-1.png', position: 'object-center' },
  { url: '/assets/dea-juna/couple-bg-3.jpg', position: 'object-center' },
  { url: '/assets/dea-juna/gallery-2.png', position: 'object-[center_20%]' },
  { url: '/assets/dea-juna/couple-bg-1.jpg', position: 'object-center' },
];

export const SakuraCouple: React.FC<SakuraCoupleProps> = ({ groom, bride, tagline, title }) => {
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
      className="relative w-full -mt-6 pt-16 pb-28 px-5 bg-[#FDF8F5] text-[#2B1B20] overflow-hidden rounded-t-[44px] border-t-2 border-[#B8333B]/60 shadow-[0_-16px_40px_rgba(30,21,24,0.45)] z-20"
    >
      {/* Luminous Silk Slideshow Backdrop */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-0 bg-[#FDF8F5]">
        {BACKGROUND_PHOTOS.map((photo, idx) => {
          const isActive = idx === currentBgIndex;
          return (
            <div
              key={photo.url}
              style={{ opacity: isActive ? 0.22 : 0 }}
              className="absolute inset-0 transition-opacity duration-1000 ease-in-out"
            >
              <img
                src={photo.url}
                alt="Prewedding Backdrop"
                className={`w-full h-full object-cover ${photo.position} filter brightness-105 transition-transform duration-[7000ms] ease-out ${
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
              'linear-gradient(180deg, rgba(253,248,245,0.9) 0%, rgba(253,248,245,0.72) 50%, rgba(248,236,235,0.94) 100%)',
          }}
        />
      </div>

      <SakuraSeigaihaBg opacity={0.12} tone="blush" />
      <SakuraCornerKintsugi position="top-left" tone="vermilion" className="absolute top-6 left-4 opacity-70" />
      <SakuraCornerKintsugi position="top-right" tone="vermilion" className="absolute top-6 right-4 opacity-70" />
      <SakuraCornerKintsugi position="bottom-left" tone="vermilion" className="absolute bottom-8 left-4 opacity-55" />
      <SakuraCornerKintsugi position="bottom-right" tone="vermilion" className="absolute bottom-8 right-4 opacity-55" />
      <SakuraBranch variant="left" className="absolute -left-2 top-24 opacity-55" />
      <SakuraBranch variant="right" className="absolute -right-2 bottom-24 opacity-55" />

      <SakuraReveal className="relative z-10 max-w-[380px] mx-auto flex flex-col items-center">
        <div className="inline-flex items-center gap-2 px-4 py-1 rounded-full border border-[#B8333B]/35 bg-white/90 backdrop-blur-md text-[#96232B] font-sans text-[10px] tracking-[0.25em] uppercase font-semibold mb-3 shadow-xs">
          <span>{tagline ?? "THE BRIDE & GROOM"}</span>
        </div>

        <h2 className="font-serif text-3xl sm:text-4xl text-[#2B1B20] font-normal tracking-wide mb-2 text-center">{title ?? (<>
          Sang Mempelai
        </>)}</h2>

        <SakuraDivider tone="vermilion" className="mb-3" />

        <p className="font-sans text-xs text-[#7A545C] text-center leading-relaxed max-w-[300px] mb-5">
          Dua insan yang dipersatukan dalam ikatan janji suci dan restu keluarga.
        </p>

        {/* Clickable Slideshow Indicator Dots */}
        <div className="flex items-center justify-center gap-2 mb-7">
          {BACKGROUND_PHOTOS.map((photo, idx) => (
            <button
              key={photo.url}
              type="button"
              onClick={() => setCurrentBgIndex(idx)}
              aria-label={`Slide ${idx + 1}`}
              className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                idx === currentBgIndex
                  ? 'w-6 bg-[#B8333B]'
                  : 'w-1.5 bg-[#B8333B]/35 hover:bg-[#B8333B]/65'
              }`}
            />
          ))}
        </div>

        {/* Groom Card */}
        <div className="w-full bg-white/90 border border-[#D4A96A]/45 backdrop-blur-md rounded-[32px] p-6 shadow-xl relative mb-6 text-center">
          <div className="flex items-center justify-between text-[10px] font-sans tracking-[0.25em] text-[#B8333B] uppercase mb-4 pb-2 border-b border-[#B8333B]/15">
            <span>THE GROOM</span>
            <span>KYOTO N° 09</span>
          </div>

          <div className="relative w-44 h-60 mx-auto mb-5 rounded-t-full rounded-b-2xl overflow-hidden border-2 border-[#D4A96A]/85 shadow-lg bg-[#F8ECEB]">
            <img
              src={groom.photoUrl}
              alt={groom.fullName}
              className="w-full h-full object-cover object-top scale-105"
            />
          </div>

          <h3 className="font-serif text-2xl text-[#2B1B20] font-semibold tracking-wide mb-1">
            {groom.fullName}
          </h3>

          <p className="font-sans text-xs text-[#7A545C] leading-relaxed max-w-[270px] mx-auto mb-5">
            {groom.parents}
            <br />
            <span className="text-[11px] text-[#96232B] font-semibold">{groom.address}</span>
          </p>

          {groom.instagram && (
            <a
              href={`https://instagram.com/${groom.instagram.replace('@', '')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full border border-[#B8333B]/40 bg-[#FDF8F5] text-[#96232B] hover:bg-[#B8333B] hover:text-[#FDF8F5] font-sans text-xs font-semibold tracking-wider transition-all duration-300 shadow-xs active:scale-95"
            >
              <Instagram className="w-3.5 h-3.5" />
              <span>{groom.instagram}</span>
            </a>
          )}
        </div>

        <SakuraDivider tone="vermilion" className="my-2" />

        {/* Bride Card */}
        <div className="w-full bg-white/90 border border-[#D4A96A]/45 backdrop-blur-md rounded-[32px] p-6 shadow-xl relative mt-4 text-center">
          <div className="flex items-center justify-between text-[10px] font-sans tracking-[0.25em] text-[#B8333B] uppercase mb-4 pb-2 border-b border-[#B8333B]/15">
            <span>THE BRIDE</span>
            <span>KYOTO N° 09</span>
          </div>

          <div className="relative w-44 h-60 mx-auto mb-5 rounded-t-full rounded-b-2xl overflow-hidden border-2 border-[#D4A96A]/85 shadow-lg bg-[#F8ECEB]">
            <img
              src={bride.photoUrl}
              alt={bride.fullName}
              className="w-full h-full object-cover object-[8%_top] scale-105"
            />
          </div>

          <h3 className="font-serif text-2xl text-[#2B1B20] font-semibold tracking-wide mb-1">
            {bride.fullName}
          </h3>

          <p className="font-sans text-xs text-[#7A545C] leading-relaxed max-w-[270px] mx-auto mb-5">
            {bride.parents}
            <br />
            <span className="text-[11px] text-[#96232B] font-semibold">{bride.address}</span>
          </p>

          {bride.instagram && (
            <a
              href={`https://instagram.com/${bride.instagram.replace('@', '')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full border border-[#B8333B]/40 bg-[#FDF8F5] text-[#96232B] hover:bg-[#B8333B] hover:text-[#FDF8F5] font-sans text-xs font-semibold tracking-wider transition-all duration-300 shadow-xs active:scale-95"
            >
              <Instagram className="w-3.5 h-3.5" />
              <span>{bride.instagram}</span>
            </a>
          )}
        </div>
      </SakuraReveal>
    </section>
  );
};
