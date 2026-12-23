"use client";

import React from 'react';

interface DeaJunaDesktopCoverProps {
  guestName?: string;
}

export const DeaJunaDesktopCover: React.FC<DeaJunaDesktopCoverProps> = ({ guestName }) => {
  return (
    <div className="relative w-full h-full min-h-screen flex flex-col justify-between items-center p-10 sm:p-14 overflow-hidden select-none bg-[#1c0205]">
      {/* Background Image with Deep Vignette */}
      <div className="absolute inset-0 pointer-events-none z-0">
        <img
          src="/assets/dea-juna/cover-poster.jpg"
          alt="Felicya & Hito Prewedding"
          className="w-full h-full object-cover object-center scale-105 transition-transform duration-[10000ms] ease-out hover:scale-110"
        />
        {/* Cinematic Gradient Overlays */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#140103] via-[#2b050a]/40 to-[#140103]/90" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#140103]/60 via-transparent to-[#140103]/80" />
        <div className="absolute inset-0 backdrop-blur-[0.5px]" />
      </div>

      {/* Subtle Floating Crimson Butterflies on Desktop Canvas */}
      <div className="absolute top-20 left-12 w-14 h-14 pointer-events-none z-10 opacity-70 animate-butterfly-hover">
        <img src="/assets/dea-juna/butterfly-1.png" alt="" className="w-full h-full object-contain drop-shadow-md animate-butterfly-flap" />
      </div>
      <div className="absolute bottom-16 right-16 w-16 h-16 pointer-events-none z-10 opacity-70 animate-butterfly-right">
        <img src="/assets/dea-juna/butterfly-2.png" alt="" className="w-full h-full object-contain drop-shadow-md animate-butterfly-flap" />
      </div>

      {/* Top Ornamental Frame Header (Matching User Reference) */}
      <div className="relative z-10 w-full max-w-xl flex items-center justify-center gap-4 pt-4">
        <div className="h-[1px] flex-1 bg-gradient-to-r from-transparent via-[#c6a36a] to-[#c6a36a]" />
        <div className="w-2.5 h-2.5 rotate-45 border border-[#e3cfa0] bg-[#8e1220] shadow-[0_0_10px_rgba(198,163,106,0.6)]" />
        <div className="h-[1px] flex-1 bg-gradient-to-l from-transparent via-[#c6a36a] to-[#c6a36a]" />
      </div>

      {/* Center Hero Information */}
      <div className="relative z-10 max-w-xl text-center flex flex-col items-center my-auto px-4 py-8">
        {/* Badge 'The Wedding of' */}
        <div className="inline-flex items-center px-5 py-1.5 rounded-full border border-[#c6a36a]/50 bg-[#8e1220]/50 backdrop-blur-md text-[#e3cfa0] font-sans text-xs tracking-[0.3em] uppercase font-semibold mb-6 shadow-lg">
          <span>The Wedding of</span>
        </div>

        {/* Couple Names Display */}
        <h1 className="font-serif text-5xl sm:text-6xl lg:text-7xl text-white font-normal tracking-wide drop-shadow-[0_4px_24px_rgba(0,0,0,0.9)] leading-tight mb-4">
          <span>Felicya</span>
          <span className="text-[#c6a36a] mx-4 font-serif italic text-4xl sm:text-5xl lg:text-6xl">&</span>
          <span>Hito</span>
        </h1>

        {/* Decorative Center Diamond */}
        <div className="flex items-center justify-center gap-3 my-4 w-full max-w-[280px]">
          <div className="h-[1px] flex-1 bg-gradient-to-r from-transparent to-[#c6a36a]" />
          <div className="w-2 h-2 rotate-45 border border-[#c6a36a] bg-[#8e1220]" />
          <div className="h-[1px] flex-1 bg-gradient-to-l from-transparent to-[#c6a36a]" />
        </div>

        {/* Holy Matrimony & Date */}
        <p className="font-sans text-xs tracking-[0.3em] text-[#f6e7c6] uppercase font-semibold mb-6">
          Holy Matrimony &bull; Sabtu, 12 Desember 2026
        </p>

        {/* Scripture Verse Matius 19:6 */}
        <div className="max-w-md bg-black/40 border border-[#c6a36a]/30 rounded-2xl p-5 backdrop-blur-md shadow-xl text-center">
          <p className="font-serif italic text-sm text-[#f6e7c6]/90 leading-relaxed mb-2">
            &ldquo;Demikianlah mereka bukan lagi dua, melainkan satu. Karena itu, apa yang telah dipersatukan Allah, tidak boleh diceraikan manusia.&rdquo;
          </p>
          <span className="font-sans text-[11px] font-semibold text-[#c6a36a] tracking-widest uppercase">
            Matius 19:6
          </span>
        </div>

        {guestName && (
          <div className="mt-6 text-center">
            <p className="text-[11px] text-[#f6e7c6]/70 uppercase tracking-widest mb-1">
              Tertuju Istimewa Kepada:
            </p>
            <p className="text-white font-serif text-lg font-medium text-[#e3cfa0]">
              {guestName}
            </p>
          </div>
        )}
      </div>

      {/* Bottom Ornamental Frame Footer (Matching User Reference) */}
      <div className="relative z-10 w-full max-w-xl flex items-center justify-center gap-4 pb-4">
        <div className="h-[1px] flex-1 bg-gradient-to-r from-transparent via-[#c6a36a] to-[#c6a36a]" />
        <div className="w-2.5 h-2.5 rotate-45 border border-[#e3cfa0] bg-[#8e1220] shadow-[0_0_10px_rgba(198,163,106,0.6)]" />
        <div className="h-[1px] flex-1 bg-gradient-to-l from-transparent via-[#c6a36a] to-[#c6a36a]" />
      </div>
    </div>
  );
};
