"use client";

import React, { useState, useEffect } from 'react';
const Instagram: React.FC<{ className?: string }> = ({ className }) => (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><rect width="20" height="20" x="2" y="2" rx="5" ry="5" /><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" /><line x1="17.5" x2="17.51" y1="6.5" y2="6.5" /></svg>);
import { CelestialMidnightData } from '../types';
import {
  CelestialStarfieldBg,
  CelestialCornerFrame,
  CelestialDivider,
} from './CelestialOrnaments';
import { CelestialReveal } from './CelestialReveal';

interface CelestialCoupleProps {
  groom: CelestialMidnightData['groom'];
  bride: CelestialMidnightData['bride'];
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

export const CelestialCouple: React.FC<CelestialCoupleProps> = ({ groom, bride, tagline, title }) => {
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
      className="relative w-full -mt-6 pt-16 pb-32 px-5 bg-[#0D152E] text-[#F8FAFC] overflow-hidden rounded-t-[44px] border-t-2 border-[#CBD5E1]/55 shadow-[0_-16px_40px_rgba(0,0,0,0.75)] z-20"
    >
      {/* Sliding Prewedding Slideshow Backdrop */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-0 bg-[#070B19]">
        {BACKGROUND_PHOTOS.map((photo, idx) => {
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
                alt="Prewedding Backdrop"
                className={`w-full h-full object-cover ${photo.position} filter saturate-[0.7] brightness-85 transition-transform duration-[7000ms] ease-out ${
                  isActive ? 'scale-110' : 'scale-100'
                }`}
              />
            </div>
          );
        })}
        <div className="absolute inset-0 bg-gradient-to-b from-[#0D152E]/88 via-[#070B19]/50 to-[#0D152E]/92" />
      </div>

      <CelestialStarfieldBg opacity={0.2} />
      <CelestialCornerFrame position="top-left" className="absolute top-6 left-4 opacity-70" />
      <CelestialCornerFrame position="top-right" className="absolute top-6 right-4 opacity-70" />
      <CelestialCornerFrame position="bottom-left" className="absolute bottom-10 left-4 opacity-55" />
      <CelestialCornerFrame position="bottom-right" className="absolute bottom-10 right-4 opacity-55" />

      <CelestialReveal className="relative z-10 max-w-[380px] mx-auto flex flex-col items-center">
        <div className="inline-flex items-center gap-2 px-4 py-1 rounded-full border border-[#CBD5E1]/35 bg-[#070B19]/85 backdrop-blur-md text-[#E2E8F0] font-sans text-[10px] tracking-[0.25em] uppercase font-semibold mb-3 shadow-lg">
          <span>{tagline ?? "THE BRIDE & GROOM"}</span>
        </div>

        <h2 className="font-serif text-3xl sm:text-4xl text-[#F8FAFC] font-normal tracking-wide mb-2 text-center drop-shadow-[0_4px_14px_rgba(0,0,0,0.85)]">{title ?? (<>
          Sang Mempelai
        </>)}</h2>

        <CelestialDivider className="mb-3" />

        <p className="font-sans text-xs text-[#94A3B8] text-center leading-relaxed max-w-[300px] mb-5">
          Dua insan yang dipersatukan dalam ikatan janji suci dan restu keluarga.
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
                  ? 'w-6 bg-[#E2E8F0] shadow-[0_0_8px_rgba(226,232,240,0.85)]'
                  : 'w-1.5 bg-white/30 hover:bg-white/60'
              }`}
            />
          ))}
        </div>

        {/* Groom Card */}
        <div className="w-full bg-[#070B19]/85 border border-[#CBD5E1]/30 backdrop-blur-md rounded-[32px] p-6 shadow-2xl relative mb-6 text-center">
          <div className="flex items-center justify-between text-[10px] font-sans tracking-[0.25em] text-[#E2E8F0] uppercase mb-4 pb-2 border-b border-[#94A3B8]/20">
            <span>THE GROOM</span>
            <span>CELESTIAL N° 07</span>
          </div>

          <div className="relative w-44 h-60 mx-auto mb-5 rounded-t-full rounded-b-2xl overflow-hidden border-2 border-[#CBD5E1]/75 shadow-[0_8px_28px_rgba(0,0,0,0.75)] bg-[#0D152E]">
            <img
              src={groom.photoUrl}
              alt={groom.fullName}
              className="w-full h-full object-cover object-top scale-105"
            />
          </div>

          <h3 className="font-serif text-2xl text-[#F8FAFC] font-semibold tracking-wide mb-1">
            {groom.fullName}
          </h3>

          <p className="font-sans text-xs text-[#94A3B8] leading-relaxed max-w-[270px] mx-auto mb-5">
            {groom.parents}
            <br />
            <span className="text-[11px] text-[#E2E8F0] font-medium">{groom.address}</span>
          </p>

          {groom.instagram && (
            <a
              href={`https://instagram.com/${groom.instagram.replace('@', '')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full border border-[#CBD5E1]/40 bg-[#0D152E]/85 text-[#E2E8F0] hover:bg-[#E2E8F0] hover:text-[#070B19] font-sans text-xs font-semibold tracking-wider transition-all duration-300 shadow-md active:scale-95"
            >
              <Instagram className="w-3.5 h-3.5" />
              <span>{groom.instagram}</span>
            </a>
          )}
        </div>

        <CelestialDivider className="my-2" />

        {/* Bride Card */}
        <div className="w-full bg-[#070B19]/85 border border-[#CBD5E1]/30 backdrop-blur-md rounded-[32px] p-6 shadow-2xl relative mt-4 text-center">
          <div className="flex items-center justify-between text-[10px] font-sans tracking-[0.25em] text-[#E2E8F0] uppercase mb-4 pb-2 border-b border-[#94A3B8]/20">
            <span>THE BRIDE</span>
            <span>CELESTIAL N° 07</span>
          </div>

          <div className="relative w-44 h-60 mx-auto mb-5 rounded-t-full rounded-b-2xl overflow-hidden border-2 border-[#CBD5E1]/75 shadow-[0_8px_28px_rgba(0,0,0,0.75)] bg-[#0D152E]">
            <img
              src={bride.photoUrl}
              alt={bride.fullName}
              className="w-full h-full object-cover object-[8%_top] scale-105"
            />
          </div>

          <h3 className="font-serif text-2xl text-[#F8FAFC] font-semibold tracking-wide mb-1">
            {bride.fullName}
          </h3>

          <p className="font-sans text-xs text-[#94A3B8] leading-relaxed max-w-[270px] mx-auto mb-5">
            {bride.parents}
            <br />
            <span className="text-[11px] text-[#E2E8F0] font-medium">{bride.address}</span>
          </p>

          {bride.instagram && (
            <a
              href={`https://instagram.com/${bride.instagram.replace('@', '')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full border border-[#CBD5E1]/40 bg-[#0D152E]/85 text-[#E2E8F0] hover:bg-[#E2E8F0] hover:text-[#070B19] font-sans text-xs font-semibold tracking-wider transition-all duration-300 shadow-md active:scale-95"
            >
              <Instagram className="w-3.5 h-3.5" />
              <span>{bride.instagram}</span>
            </a>
          )}
        </div>
      </CelestialReveal>
    </section>
  );
};
