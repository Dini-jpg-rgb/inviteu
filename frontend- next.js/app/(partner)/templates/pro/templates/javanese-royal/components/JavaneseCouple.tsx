"use client";

import React, { useState, useEffect } from 'react';
const Instagram: React.FC<{ className?: string }> = ({ className }) => (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><rect width="20" height="20" x="2" y="2" rx="5" ry="5" /><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" /><line x1="17.5" x2="17.51" y1="6.5" y2="6.5" /></svg>);
import { JavaneseRoyalData } from '../types';
import {
  JavaneseKawungBg,
  JavaneseCornerCarving,
  JavaneseDivider,
} from './JavaneseOrnaments';
import { JavaneseReveal } from './JavaneseReveal';

interface JavaneseCoupleProps {
  groom: JavaneseRoyalData['groom'];
  bride: JavaneseRoyalData['bride'];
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

export const JavaneseCouple: React.FC<JavaneseCoupleProps> = ({ groom, bride, tagline, title }) => {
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
      className="relative w-full -mt-6 pt-16 pb-36 px-5 bg-[#21150F] text-[#F5EDE0] overflow-hidden rounded-t-[44px] border-t-2 border-[#D4A656]/70 shadow-[0_-16px_40px_rgba(0,0,0,0.75)] z-20"
    >
      {/* Clearly Visible Sliding Prewedding Slideshow Backdrop */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-0 bg-[#170E0A]">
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
                className={`w-full h-full object-cover ${photo.position} filter sepia-[0.2] brightness-85 transition-transform duration-[7000ms] ease-out ${
                  isActive ? 'scale-110' : 'scale-100'
                }`}
              />
            </div>
          );
        })}
        <div className="absolute inset-0 bg-gradient-to-b from-[#21150F]/85 via-[#170E0A]/45 to-[#21150F]/90" />
      </div>

      <JavaneseKawungBg opacity={0.09} />
      <JavaneseCornerCarving position="top-left" className="absolute top-6 left-4 opacity-70" />
      <JavaneseCornerCarving position="top-right" className="absolute top-6 right-4 opacity-70" />
      <JavaneseCornerCarving position="bottom-left" className="absolute bottom-10 left-4 opacity-55" />
      <JavaneseCornerCarving position="bottom-right" className="absolute bottom-10 right-4 opacity-55" />

      <JavaneseReveal className="relative z-10 max-w-[380px] mx-auto flex flex-col items-center">
        <div className="inline-flex items-center gap-2 px-4 py-1 rounded-full border border-[#D4A656]/40 bg-[#170E0A]/85 backdrop-blur-md text-[#ECC87E] font-sans text-[10px] tracking-[0.25em] uppercase font-semibold mb-3 shadow-lg">
          <span>{tagline ?? "THE BRIDE & GROOM"}</span>
        </div>

        <h2 className="font-serif text-3xl sm:text-4xl text-[#F5EDE0] font-normal tracking-wide mb-2 text-center drop-shadow-[0_4px_14px_rgba(0,0,0,0.85)]">{title ?? (<>
          Sang Mempelai
        </>)}</h2>

        <JavaneseDivider className="mb-3" />

        <p className="font-sans text-xs text-[#C9B59C] text-center leading-relaxed max-w-[300px] mb-5">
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
                  ? 'w-6 bg-[#ECC87E] shadow-[0_0_8px_rgba(236,200,126,0.75)]'
                  : 'w-1.5 bg-white/35 hover:bg-white/60'
              }`}
            />
          ))}
        </div>

        {/* Groom Card */}
        <div className="w-full bg-[#170E0A]/85 border border-[#D4A656]/35 backdrop-blur-md rounded-[32px] p-6 shadow-2xl relative mb-6 text-center">
          <div className="flex items-center justify-between text-[10px] font-sans tracking-[0.25em] text-[#ECC87E] uppercase mb-4 pb-2 border-b border-[#D4A656]/20">
            <span>THE GROOM</span>
            <span>KRATON N° 06</span>
          </div>

          <div className="relative w-44 h-60 mx-auto mb-5 rounded-t-full rounded-b-2xl overflow-hidden border-2 border-[#D4A656]/80 shadow-[0_8px_28px_rgba(0,0,0,0.75)] bg-[#21150F]">
            <img
              src={groom.photoUrl}
              alt={groom.fullName}
              className="w-full h-full object-cover object-top scale-105"
            />
          </div>

          <h3 className="font-serif text-2xl text-[#F5EDE0] font-semibold tracking-wide mb-1">
            {groom.fullName}
          </h3>

          <p className="font-sans text-xs text-[#C9B59C] leading-relaxed max-w-[270px] mx-auto mb-5">
            {groom.parents}
            <br />
            <span className="text-[11px] text-[#ECC87E] font-medium">{groom.address}</span>
          </p>

          {groom.instagram && (
            <a
              href={`https://instagram.com/${groom.instagram.replace('@', '')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full border border-[#D4A656]/45 bg-[#21150F]/85 text-[#ECC87E] hover:bg-[#D4A656] hover:text-[#170E0A] font-sans text-xs font-semibold tracking-wider transition-all duration-300 shadow-md active:scale-95"
            >
              <Instagram className="w-3.5 h-3.5" />
              <span>{groom.instagram}</span>
            </a>
          )}
        </div>

        <JavaneseDivider className="my-2" />

        {/* Bride Card */}
        <div className="w-full bg-[#170E0A]/85 border border-[#D4A656]/35 backdrop-blur-md rounded-[32px] p-6 shadow-2xl relative mt-4 text-center">
          <div className="flex items-center justify-between text-[10px] font-sans tracking-[0.25em] text-[#ECC87E] uppercase mb-4 pb-2 border-b border-[#D4A656]/20">
            <span>THE BRIDE</span>
            <span>KRATON N° 06</span>
          </div>

          <div className="relative w-44 h-60 mx-auto mb-5 rounded-t-full rounded-b-2xl overflow-hidden border-2 border-[#D4A656]/80 shadow-[0_8px_28px_rgba(0,0,0,0.75)] bg-[#21150F]">
            <img
              src={bride.photoUrl}
              alt={bride.fullName}
              className="w-full h-full object-cover object-[8%_top] scale-105"
            />
          </div>

          <h3 className="font-serif text-2xl text-[#F5EDE0] font-semibold tracking-wide mb-1">
            {bride.fullName}
          </h3>

          <p className="font-sans text-xs text-[#C9B59C] leading-relaxed max-w-[270px] mx-auto mb-5">
            {bride.parents}
            <br />
            <span className="text-[11px] text-[#ECC87E] font-medium">{bride.address}</span>
          </p>

          {bride.instagram && (
            <a
              href={`https://instagram.com/${bride.instagram.replace('@', '')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full border border-[#D4A656]/45 bg-[#21150F]/85 text-[#ECC87E] hover:bg-[#D4A656] hover:text-[#170E0A] font-sans text-xs font-semibold tracking-wider transition-all duration-300 shadow-md active:scale-95"
            >
              <Instagram className="w-3.5 h-3.5" />
              <span>{bride.instagram}</span>
            </a>
          )}
        </div>
      </JavaneseReveal>
    </section>
  );
};
