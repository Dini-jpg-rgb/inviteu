"use client";

import React, { useState, useEffect } from 'react';
const Instagram: React.FC<{ className?: string }> = ({ className }) => (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><rect width="20" height="20" x="2" y="2" rx="5" ry="5" /><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" /><line x1="17.5" x2="17.51" y1="6.5" y2="6.5" /></svg>);
import { TuscanTerracottaData } from '../types';
import {
  TuscanPlasterBg,
  TuscanCornerArch,
  TuscanDivider,
  TuscanOliveBranch,
} from './TuscanOrnaments';
import { TuscanReveal } from './TuscanReveal';

interface TuscanCoupleProps {
  groom: TuscanTerracottaData['groom'];
  bride: TuscanTerracottaData['bride'];
  tagline?: string;
  title?: string;
}

const BACKGROUND_PHOTOS = [
  { url: '/assets/dea-juna/couple-bg-3.jpg', position: 'object-center' },
  { url: '/assets/dea-juna/gallery-1.png', position: 'object-center' },
  { url: '/assets/dea-juna/couple-bg-2.jpg', position: 'object-[center_30%]' },
  { url: '/assets/dea-juna/gallery-2.png', position: 'object-[center_20%]' },
  { url: '/assets/dea-juna/couple-bg-1.jpg', position: 'object-center' },
];

export const TuscanCouple: React.FC<TuscanCoupleProps> = ({ groom, bride, tagline, title }) => {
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
      className="relative w-full -mt-6 pt-16 pb-28 px-5 bg-[#FAF5EE] text-[#2C1A12] overflow-hidden rounded-t-[44px] border-t-2 border-[#A84A2E]/65 shadow-[0_-16px_40px_rgba(0,0,0,0.45)] z-20"
    >
      {/* Sunlit Warm Travertine Slideshow Backdrop */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-0 bg-[#FAF5EE]">
        {BACKGROUND_PHOTOS.map((photo, idx) => {
          const isActive = idx === currentBgIndex;
          return (
            <div
              key={photo.url}
              className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
                isActive ? 'opacity-20' : 'opacity-0'
              }`}
            >
              <img
                src={photo.url}
                alt="Prewedding Backdrop"
                className={`w-full h-full object-cover ${photo.position} filter sepia-[0.2] brightness-105 transition-transform duration-[7000ms] ease-out ${
                  isActive ? 'scale-110' : 'scale-100'
                }`}
              />
            </div>
          );
        })}
        <div className="absolute inset-0 bg-gradient-to-b from-[#FAF5EE]/90 via-[#FAF5EE]/70 to-[#F3E8DC]/95" />
      </div>

      <TuscanPlasterBg opacity={0.13} />
      <TuscanCornerArch position="top-left" tone="terracotta" className="absolute top-6 left-4 opacity-70" />
      <TuscanCornerArch position="top-right" tone="terracotta" className="absolute top-6 right-4 opacity-70" />
      <TuscanCornerArch position="bottom-left" tone="terracotta" className="absolute bottom-8 left-4 opacity-55" />
      <TuscanCornerArch position="bottom-right" tone="terracotta" className="absolute bottom-8 right-4 opacity-55" />
      <TuscanOliveBranch variant="left" className="absolute -left-2 top-24 opacity-55" />
      <TuscanOliveBranch variant="right" className="absolute -right-2 bottom-24 opacity-55" />

      <TuscanReveal className="relative z-10 max-w-[380px] mx-auto flex flex-col items-center">
        <div className="inline-flex items-center gap-2 px-4 py-1 rounded-full border border-[#A84A2E]/35 bg-white/85 backdrop-blur-md text-[#8C3B23] font-sans text-[10px] tracking-[0.25em] uppercase font-semibold mb-3 shadow-xs">
          <span>{tagline ?? "THE BRIDE & GROOM"}</span>
        </div>

        <h2 className="font-serif text-3xl sm:text-4xl text-[#2C1A12] font-normal tracking-wide mb-2 text-center">{title ?? (<>
          Sang Mempelai
        </>)}</h2>

        <TuscanDivider tone="terracotta" className="mb-3" />

        <p className="font-sans text-xs text-[#6E4F3D] text-center leading-relaxed max-w-[300px] mb-5">
          Dua insan yang dipersatukan dalam ikatan janji suci dan restu keluarga.
        </p>

        {/* Clickable Background Slideshow Indicator Dots */}
        <div className="flex items-center justify-center gap-2 mb-7">
          {BACKGROUND_PHOTOS.map((photo, idx) => (
            <button
              key={photo.url}
              type="button"
              onClick={() => setCurrentBgIndex(idx)}
              aria-label={`Slide ${idx + 1}`}
              className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                idx === currentBgIndex
                  ? 'w-6 bg-[#A84A2E]'
                  : 'w-1.5 bg-[#A84A2E]/35 hover:bg-[#A84A2E]/65'
              }`}
            />
          ))}
        </div>

        {/* Groom Card */}
        <div className="w-full bg-white/85 border border-[#A84A2E]/30 backdrop-blur-md rounded-[32px] p-6 shadow-xl relative mb-6 text-center">
          <div className="flex items-center justify-between text-[10px] font-sans tracking-[0.25em] text-[#A84A2E] uppercase mb-4 pb-2 border-b border-[#A84A2E]/15">
            <span>THE GROOM</span>
            <span>VILLA N° 08</span>
          </div>

          <div className="relative w-44 h-60 mx-auto mb-5 rounded-t-full rounded-b-2xl overflow-hidden border-2 border-[#A84A2E]/70 shadow-lg bg-[#F3E8DC]">
            <img
              src={groom.photoUrl}
              alt={groom.fullName}
              className="w-full h-full object-cover object-top scale-105"
            />
          </div>

          <h3 className="font-serif text-2xl text-[#2C1A12] font-semibold tracking-wide mb-1">
            {groom.fullName}
          </h3>

          <p className="font-sans text-xs text-[#6E4F3D] leading-relaxed max-w-[270px] mx-auto mb-5">
            {groom.parents}
            <br />
            <span className="text-[11px] text-[#5C6B4B] font-semibold">{groom.address}</span>
          </p>

          {groom.instagram && (
            <a
              href={`https://instagram.com/${groom.instagram.replace('@', '')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full border border-[#A84A2E]/40 bg-[#FAF5EE] text-[#8C3B23] hover:bg-[#A84A2E] hover:text-[#FAF5EE] font-sans text-xs font-semibold tracking-wider transition-all duration-300 shadow-xs active:scale-95"
            >
              <Instagram className="w-3.5 h-3.5" />
              <span>{groom.instagram}</span>
            </a>
          )}
        </div>

        <TuscanDivider tone="terracotta" className="my-2" />

        {/* Bride Card */}
        <div className="w-full bg-white/85 border border-[#A84A2E]/30 backdrop-blur-md rounded-[32px] p-6 shadow-xl relative mt-4 text-center">
          <div className="flex items-center justify-between text-[10px] font-sans tracking-[0.25em] text-[#A84A2E] uppercase mb-4 pb-2 border-b border-[#A84A2E]/15">
            <span>THE BRIDE</span>
            <span>VILLA N° 08</span>
          </div>

          <div className="relative w-44 h-60 mx-auto mb-5 rounded-t-full rounded-b-2xl overflow-hidden border-2 border-[#A84A2E]/70 shadow-lg bg-[#F3E8DC]">
            <img
              src={bride.photoUrl}
              alt={bride.fullName}
              className="w-full h-full object-cover object-[8%_top] scale-105"
            />
          </div>

          <h3 className="font-serif text-2xl text-[#2C1A12] font-semibold tracking-wide mb-1">
            {bride.fullName}
          </h3>

          <p className="font-sans text-xs text-[#6E4F3D] leading-relaxed max-w-[270px] mx-auto mb-5">
            {bride.parents}
            <br />
            <span className="text-[11px] text-[#5C6B4B] font-semibold">{bride.address}</span>
          </p>

          {bride.instagram && (
            <a
              href={`https://instagram.com/${bride.instagram.replace('@', '')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full border border-[#A84A2E]/40 bg-[#FAF5EE] text-[#8C3B23] hover:bg-[#A84A2E] hover:text-[#FAF5EE] font-sans text-xs font-semibold tracking-wider transition-all duration-300 shadow-xs active:scale-95"
            >
              <Instagram className="w-3.5 h-3.5" />
              <span>{bride.instagram}</span>
            </a>
          )}
        </div>
      </TuscanReveal>
    </section>
  );
};
