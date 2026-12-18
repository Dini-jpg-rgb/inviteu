"use client";

import React, { useState, useEffect } from 'react';
const Instagram: React.FC<{ className?: string }> = ({ className }) => (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><rect width="20" height="20" x="2" y="2" rx="5" ry="5" /><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" /><line x1="17.5" x2="17.51" y1="6.5" y2="6.5" /></svg>);
import { ParthaStarData } from '../types';
import { BalineseWaveDivider, FrangipaniIcon } from './ParthaStarIcons';

interface ParthaStarCoupleProps {
  groom: ParthaStarData['groom'];
  bride: ParthaStarData['bride'];
  tagline?: string;
  title?: string;
  subtitle?: string;
}

const BACKGROUND_PHOTOS = [
  {
    url: '/assets/partha-star/photo-1.jpg',
    position: 'object-[center_20%]',
    title: 'Partha & Star Prewedding'
  },
  {
    url: '/assets/partha-star/photo-3.jpg',
    position: 'object-center',
    title: 'Partha & Star Prewedding'
  },
  {
    url: '/assets/partha-star/photo-5.jpg',
    position: 'object-[center_35%]',
    title: 'Partha & Star Prewedding'
  },
  {
    url: '/assets/partha-star/photo-7.jpg',
    position: 'object-[center_25%]',
    title: 'Partha & Star Prewedding'
  },
];

export const ParthaStarCouple: React.FC<ParthaStarCoupleProps> = ({
  groom,
  bride,
  tagline = 'Sang Mempelai',
  title = 'Mempelai Bahagia',
  subtitle = 'Dua jiwa yang dipersatukan oleh semesta, berlayar bersama mengarungi samudera kasih nan abadi.',
}) => {
  const [currentBgIndex, setCurrentBgIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentBgIndex((prev) => (prev + 1) % BACKGROUND_PHOTOS.length);
    }, 4200);

    return () => clearInterval(timer);
  }, []);

  return (
    <section id="couple" className="relative w-full py-16 px-5 bg-[#07131e] text-white overflow-hidden">
      
      {/* ================= CINEMATIC PREWEDDING SLIDESHOW BACKGROUND ================= */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-0 bg-[#07131e]">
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
                alt={photo.title}
                className={`w-full h-full object-cover ${photo.position} filter brightness-95 saturate-110 transition-transform duration-[7000ms] ease-out ${
                  isActive ? 'scale-110' : 'scale-100'
                }`}
              />
            </div>
          );
        })}

        {/* Deep Coastal Marine Scrim & Vignette for Premium Contrast */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#07131e]/90 via-[#07131e]/60 to-[#07131e]/95" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-transparent via-[#07131e]/30 to-[#07131e]/85" />
      </div>

      {/* Floating Frangipani Petals */}
      <div className="absolute top-20 left-4 w-7 h-7 opacity-75 animate-petal-drift-1 pointer-events-none z-10">
        <FrangipaniIcon className="w-full h-full drop-shadow-md" />
      </div>
      <div className="absolute bottom-32 right-4 w-8 h-8 opacity-70 animate-petal-drift-3 pointer-events-none z-10">
        <FrangipaniIcon className="w-full h-full drop-shadow-md" />
      </div>

      <div className="relative z-10 max-w-[390px] w-full mx-auto flex flex-col items-center">
        
        {/* Top Coastal Floral Ornament (Animated Breeze) */}
        <div className="w-36 sm:w-44 mb-1 pointer-events-none">
          <img
            src="/assets/partha-star/blue-floral.png"
            alt="Coastal Floral Ornament"
            className="w-full h-auto object-contain drop-shadow-[0_8px_24px_rgba(0,0,0,0.7)] animate-floral-breeze"
          />
        </div>

        {/* Section Tag */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-[#cfa866]/40 bg-[#0d233a]/80 backdrop-blur-md text-[#f4cf68] font-sans text-[10px] tracking-[0.25em] uppercase font-semibold mb-2 shadow-lg">
          <span>{tagline}</span>
        </div>

        <h2 className="font-serif text-3xl sm:text-4xl text-center text-white font-normal tracking-wide drop-shadow-[0_4px_16px_rgba(0,0,0,0.9)] mb-2">
          {title}
        </h2>

        <div className="my-2 w-full max-w-[200px]">
          <BalineseWaveDivider className="w-full h-4 text-[#cfa866]" />
        </div>

        <p className="font-sans text-xs text-center text-[#fbf8f3] leading-relaxed max-w-[310px] mb-8 drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)]">
          {subtitle}
        </p>

        {/* ================= MEMPELAI PRIA (GROOM - PARTHA) ================= */}
        <div className="w-full text-center relative py-2 group">
          {/* Arch Photo Frame with Floral Accent */}
          <div className="relative mx-auto w-48 h-60 rounded-t-full rounded-b-2xl overflow-visible mb-4">
            {/* The Photo Card */}
            <div className="w-full h-full rounded-t-full rounded-b-2xl overflow-hidden border-2 border-[#cfa866] shadow-[0_12px_36px_rgba(0,0,0,0.85)] group-hover:scale-[1.02] transition-transform duration-500 relative z-10">
              <img
                src={groom.photoUrl}
                alt="Partha"
                className="w-full h-full object-cover object-top"
                loading="lazy"
              />
              {/* Subtle inner gold rim */}
              <div className="absolute inset-0 ring-1 ring-inset ring-[#f4cf68]/40 rounded-t-full rounded-b-2xl pointer-events-none" />
            </div>

            {/* Floral Accent Corner (Left Bottom - Animated Sway) */}
            <div className="absolute -bottom-5 -left-8 w-24 sm:w-28 h-auto pointer-events-none z-20 animate-frame-sway-left drop-shadow-[0_6px_16px_rgba(0,0,0,0.8)]">
              <img
                src="/assets/partha-star/blue-floral.png"
                alt="Floral"
                className="w-full h-auto object-contain opacity-95"
              />
            </div>
          </div>

          {/* Groom Name (Partha) */}
          <h3 className="font-serif text-3xl sm:text-4xl text-white font-medium tracking-wide mb-1.5 drop-shadow-[0_3px_12px_rgba(0,0,0,0.95)]">
            {groom.nickname || 'Partha'}
          </h3>

          <div className="inline-block px-3.5 py-0.5 rounded-full bg-[#0d2438]/80 border border-[#cfa866]/40 backdrop-blur-md text-[#f4cf68] font-sans text-[11px] font-semibold tracking-wider mb-2.5 shadow-md">
            Mempelai Pria
          </div>

          <p className="font-sans text-xs sm:text-[13px] text-[#fbf8f3] leading-relaxed max-w-[290px] mx-auto mb-1 drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)]">
            {groom.parents}
          </p>

          <p className="font-sans text-[11px] text-[#f4cf68] font-medium mb-3.5 drop-shadow-[0_2px_6px_rgba(0,0,0,0.95)]">
            {groom.address}
          </p>

          {groom.instagram && (
            <a
              href={`https://instagram.com/${groom.instagram.replace('@', '')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full border border-[#cfa866]/50 bg-[#07131e]/80 backdrop-blur-md text-[#f4cf68] text-xs font-sans hover:bg-[#cfa866] hover:text-[#07131e] transition-all duration-300 shadow-lg active:scale-95"
            >
              <Instagram className="w-3.5 h-3.5" />
              <span>{groom.instagram}</span>
            </a>
          )}
        </div>

        {/* Elegant Ampersand Divider (Yellow Heart Badge Removed) */}
        <div className="my-5 flex items-center justify-center">
          <span className="font-serif italic text-3xl sm:text-4xl text-[#cfa866] drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]">
            &
          </span>
        </div>

        {/* ================= MEMPELAI WANITA (BRIDE - STAR) ================= */}
        <div className="w-full text-center relative py-2 group">
          {/* Arch Photo Frame with Floral Accent */}
          <div className="relative mx-auto w-48 h-60 rounded-t-full rounded-b-2xl overflow-visible mb-4">
            {/* The Photo Card */}
            <div className="w-full h-full rounded-t-full rounded-b-2xl overflow-hidden border-2 border-[#cfa866] shadow-[0_12px_36px_rgba(0,0,0,0.85)] group-hover:scale-[1.02] transition-transform duration-500 relative z-10">
              <img
                src={bride.photoUrl}
                alt="Star"
                className="w-full h-full object-cover object-top"
                loading="lazy"
              />
              <div className="absolute inset-0 ring-1 ring-inset ring-[#f4cf68]/40 rounded-t-full rounded-b-2xl pointer-events-none" />
            </div>

            {/* Floral Accent Corner (Right Bottom - Animated Sway, Flipped) */}
            <div className="absolute -bottom-5 -right-8 w-24 sm:w-28 h-auto pointer-events-none z-20 scale-x-[-1] animate-frame-sway-right drop-shadow-[0_6px_16px_rgba(0,0,0,0.8)]">
              <img
                src="/assets/partha-star/blue-floral.png"
                alt="Floral"
                className="w-full h-auto object-contain opacity-95"
              />
            </div>
          </div>

          {/* Bride Name (Star) */}
          <h3 className="font-serif text-3xl sm:text-4xl text-white font-medium tracking-wide mb-1.5 drop-shadow-[0_3px_12px_rgba(0,0,0,0.95)]">
            {bride.nickname || 'Star'}
          </h3>

          <div className="inline-block px-3.5 py-0.5 rounded-full bg-[#0d2438]/80 border border-[#cfa866]/40 backdrop-blur-md text-[#f4cf68] font-sans text-[11px] font-semibold tracking-wider mb-2.5 shadow-md">
            Mempelai Wanita
          </div>

          <p className="font-sans text-xs sm:text-[13px] text-[#fbf8f3] leading-relaxed max-w-[290px] mx-auto mb-1 drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)]">
            {bride.parents}
          </p>

          <p className="font-sans text-[11px] text-[#f4cf68] font-medium mb-3.5 drop-shadow-[0_2px_6px_rgba(0,0,0,0.95)]">
            {bride.address}
          </p>

          {bride.instagram && (
            <a
              href={`https://instagram.com/${bride.instagram.replace('@', '')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full border border-[#cfa866]/50 bg-[#07131e]/80 backdrop-blur-md text-[#f4cf68] text-xs font-sans hover:bg-[#cfa866] hover:text-[#07131e] transition-all duration-300 shadow-lg active:scale-95"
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
