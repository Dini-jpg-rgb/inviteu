"use client";

import React, { useState, useEffect } from 'react';
const Instagram: React.FC<{ className?: string }> = ({ className }) => (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><rect width="20" height="20" x="2" y="2" rx="5" ry="5" /><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" /><line x1="17.5" x2="17.51" y1="6.5" y2="6.5" /></svg>);
import { VogueEditorialData } from '../types';
import { VogueFloral } from './VogueFloral';
import { VogueCornerBracket, VogueEditorialDivider } from './VogueOrnaments';

interface VogueCoupleProps {
  groom: VogueEditorialData['groom'];
  bride: VogueEditorialData['bride'];
  tagline?: string;
  title?: string;
}

const BACKGROUND_PHOTOS = [
  {
    url: '/assets/dea-juna/couple-bg-1.jpg',
    position: 'object-[center_25%]',
    title: 'Hito & Felicya Prewedding 1',
  },
  {
    url: '/assets/dea-juna/gallery-1.png',
    position: 'object-center',
    title: 'Hito & Felicya Prewedding 2',
  },
  {
    url: '/assets/dea-juna/couple-bg-2.jpg',
    position: 'object-[center_30%]',
    title: 'Hito & Felicya Prewedding 3',
  },
  {
    url: '/assets/dea-juna/gallery-2.png',
    position: 'object-[center_20%]',
    title: 'Hito & Felicya Prewedding 4',
  },
  {
    url: '/assets/dea-juna/couple-bg-3.jpg',
    position: 'object-center',
    title: 'Hito & Felicya Prewedding 5',
  },
];

export const VogueCouple: React.FC<VogueCoupleProps> = ({ groom, bride, tagline, title }) => {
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
      className="relative w-full -mt-8 pt-16 pb-20 px-5 bg-[#111216] text-white overflow-hidden rounded-t-[46px] sm:rounded-t-[50px] border-t-2 border-[#cfa866] shadow-[0_-16px_40px_rgba(0,0,0,0.85)] z-20"
    >
      {/* ================= CINEMATIC PREWEDDING SLIDESHOW BACKGROUND ================= */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-0 bg-[#0d0e11]">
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

      {/* Dynamic Swaying White Floral Branches */}
      <VogueFloral
        variant="left"
        size="md"
        opacity={0.38}
        className="absolute -left-6 top-28"
      />
      <VogueFloral
        variant="right"
        size="md"
        opacity={0.38}
        className="absolute -right-6 bottom-40"
      />

      <div className="relative z-10 max-w-[390px] mx-auto flex flex-col items-center">
        
        {/* Section Badge */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-[#cfa866]/40 bg-[#16171d]/80 backdrop-blur-md text-[#f4cf68] font-sans text-[10px] tracking-[0.25em] uppercase font-semibold mb-3 shadow-lg">
          <span>{tagline ?? "PORTRAIT OF THE COUPLE"}</span>
        </div>

        <h2 className="font-serif text-3xl sm:text-4xl text-white font-normal tracking-wide drop-shadow-[0_4px_16px_rgba(0,0,0,0.9)] mb-2">{title ?? (<>
          Sang Mempelai
        </>)}</h2>

        <VogueEditorialDivider className="mb-3" />

        <p className="font-sans text-xs text-[#f8f6f0]/85 text-center leading-relaxed max-w-[300px] mb-5 drop-shadow-sm">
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
                  ? 'w-6 bg-[#f4cf68] shadow-[0_0_8px_rgba(244,207,104,0.8)]'
                  : 'w-1.5 bg-white/35 hover:bg-white/60'
              }`}
            />
          ))}
        </div>

        {/* ================= GROOM CARD ================= */}
        <div className="w-full bg-[#16171d]/80 border border-[#cfa866]/35 backdrop-blur-md rounded-[32px] p-6 shadow-2xl relative mb-8 overflow-hidden text-center">
          {/* Magazine Tag */}
          <div className="flex items-center justify-between text-[10px] font-sans tracking-widest text-[#f4cf68] uppercase mb-4 pb-2 border-b border-[#cfa866]/20">
            <span>THE GROOM</span>
            <span>ISSUE N° 03</span>
          </div>

          {/* Portrait Photo with Arch */}
          <div className="relative w-48 h-64 mx-auto mb-6 rounded-t-full rounded-b-2xl overflow-hidden border-2 border-[#cfa866] shadow-[0_8px_30px_rgba(0,0,0,0.8)] bg-[#111216]">
            <img
              src={groom.photoUrl}
              alt={groom.fullName}
              className="w-full h-full object-cover object-top scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent pointer-events-none" />
          </div>

          {/* Groom Details */}
          <h3 className="font-serif text-2xl text-white font-semibold tracking-wide mb-1 drop-shadow-sm">
            {groom.fullName}
          </h3>

          <p className="font-sans text-xs text-[#f8f6f0]/80 leading-relaxed max-w-[270px] mx-auto mb-5">
            {groom.parents}
            <br />
            <span className="text-[11px] text-[#f4cf68] font-medium">{groom.address}</span>
          </p>

          {groom.instagram && (
            <a
              href={`https://instagram.com/${groom.instagram.replace('@', '')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full border border-[#cfa866]/50 bg-[#111216]/80 text-[#f4cf68] hover:bg-[#cfa866] hover:text-[#111216] font-sans text-xs font-semibold tracking-wider transition-all duration-300 shadow-md active:scale-95"
            >
              <Instagram className="w-3.5 h-3.5" />
              <span>{groom.instagram}</span>
            </a>
          )}
        </div>

        {/* Ampersand Interlude */}
        <div className="relative flex items-center justify-center gap-4 my-3 text-[#cfa866]/60">
          <div className="w-16 h-[1px] bg-gradient-to-r from-transparent to-[#cfa866]/60" />
          <span className="font-serif italic text-3xl text-[#f4cf68] font-light">&amp;</span>
          <div className="w-16 h-[1px] bg-gradient-to-l from-transparent to-[#cfa866]/60" />
        </div>

        {/* ================= BRIDE CARD ================= */}
        <div className="w-full bg-[#16171d]/80 border border-[#cfa866]/35 backdrop-blur-md rounded-[32px] p-6 shadow-2xl relative mt-6 overflow-hidden text-center">
          {/* Magazine Tag */}
          <div className="flex items-center justify-between text-[10px] font-sans tracking-widest text-[#f4cf68] uppercase mb-4 pb-2 border-b border-[#cfa866]/20">
            <span>THE BRIDE</span>
            <span>ISSUE N° 03</span>
          </div>

          {/* Portrait Photo with Arch (Focused cleanly on Felicya without slicing partner) */}
          <div className="relative w-48 h-64 mx-auto mb-6 rounded-t-full rounded-b-2xl overflow-hidden border-2 border-[#cfa866] shadow-[0_8px_30px_rgba(0,0,0,0.8)] bg-[#111216]">
            <img
              src={bride.photoUrl}
              alt={bride.fullName}
              className="w-full h-full object-cover object-[8%_top] scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent pointer-events-none" />
          </div>

          {/* Bride Details */}
          <h3 className="font-serif text-2xl text-white font-semibold tracking-wide mb-1 drop-shadow-sm">
            {bride.fullName}
          </h3>

          <p className="font-sans text-xs text-[#f8f6f0]/80 leading-relaxed max-w-[270px] mx-auto mb-5">
            {bride.parents}
            <br />
            <span className="text-[11px] text-[#f4cf68] font-medium">{bride.address}</span>
          </p>

          {bride.instagram && (
            <a
              href={`https://instagram.com/${bride.instagram.replace('@', '')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full border border-[#cfa866]/50 bg-[#111216]/80 text-[#f4cf68] hover:bg-[#cfa866] hover:text-[#111216] font-sans text-xs font-semibold tracking-wider transition-all duration-300 shadow-md active:scale-95"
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
