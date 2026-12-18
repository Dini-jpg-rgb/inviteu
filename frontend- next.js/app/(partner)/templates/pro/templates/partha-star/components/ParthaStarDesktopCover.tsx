"use client";

import React from 'react';
import { Calendar, MapPin } from 'lucide-react';
import { BalineseWaveDivider, FrangipaniIcon, NauticalWheelIcon } from './ParthaStarIcons';
import { ParthaStarPetals } from './ParthaStarPetals';

interface ParthaStarDesktopCoverProps {
  guestName?: string;
}

export const ParthaStarDesktopCover: React.FC<ParthaStarDesktopCoverProps> = ({ guestName }) => {
  return (
    <div className="relative w-full h-full min-h-screen flex flex-col justify-between items-center p-10 sm:p-14 overflow-hidden select-none bg-[#07131e]">
      
      {/* Background Image with Deep Vignette */}
      <div className="absolute inset-0 pointer-events-none z-0">
        <img
          src="/assets/partha-star/photo-3.jpg"
          alt="Partha & Star Sunset"
          className="w-full h-full object-cover object-center scale-105 transition-transform duration-[12000ms] ease-out hover:scale-110"
        />
        {/* Cinematic Oceanic Gradient Overlays */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#07131e] via-[#07131e]/50 to-[#07131e]/85" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#07131e]/70 via-transparent to-[#07131e]/75" />
        <div className="absolute inset-0 backdrop-blur-[0.4px]" />
      </div>

      {/* Floating Petals Layer */}
      <div className="absolute inset-0 pointer-events-none z-10 overflow-hidden">
        <ParthaStarPetals count={8} />
      </div>

      {/* Top Header Badge */}
      <div className="relative z-10 w-full max-w-xl flex items-center justify-center gap-4 pt-4">
        <div className="h-[1px] flex-1 bg-gradient-to-r from-transparent via-[#cfa866] to-[#cfa866]" />
        <NauticalWheelIcon className="w-5 h-5 text-[#f4cf68]" />
        <div className="h-[1px] flex-1 bg-gradient-to-l from-transparent via-[#cfa866] to-[#cfa866]" />
      </div>

      {/* Center Hero Information */}
      <div className="relative z-10 max-w-xl text-center flex flex-col items-center my-auto px-4 py-8">
        
        {/* Badge 'The Wedding of' */}
        <div className="inline-flex items-center px-5 py-1.5 rounded-full border border-[#cfa866]/50 bg-[#0d233a]/70 backdrop-blur-md text-[#f4cf68] font-sans text-xs tracking-[0.3em] uppercase font-semibold mb-6 shadow-xl">
          <span>The Wedding of</span>
        </div>

        {/* Couple Names Display */}
        <h1 className="font-serif text-5xl sm:text-6xl lg:text-7xl text-white font-normal tracking-wide drop-shadow-[0_4px_24px_rgba(0,0,0,0.9)] leading-tight mb-4">
          <span>Partha</span>
          <span className="text-[#cfa866] mx-4 font-serif italic text-4xl sm:text-5xl lg:text-6xl">&</span>
          <span>Star</span>
        </h1>

        {/* Balinese Wave Divider */}
        <div className="my-3 w-full max-w-[280px]">
          <BalineseWaveDivider className="w-full h-5 text-[#cfa866]" />
        </div>

        {/* Date & Location */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 text-[#fbf8f3] text-xs tracking-[0.25em] uppercase font-medium mb-6">
          <div className="flex items-center gap-1.5">
            <Calendar className="w-4 h-4 text-[#f4cf68]" />
            <span>Minggu, 18 Juli 2027</span>
          </div>
          <span className="hidden sm:inline text-[#cfa866]">•</span>
          <div className="flex items-center gap-1.5">
            <MapPin className="w-4 h-4 text-[#f4cf68]" />
            <span>Jimbaran, Bali</span>
          </div>
        </div>

        {/* Balinese Veda Scripture Box */}
        <div className="max-w-md bg-[#07131e]/75 border border-[#cfa866]/35 rounded-2xl p-5 backdrop-blur-md shadow-2xl text-center mb-6">
          <p className="font-serif italic text-sm text-[#fbf8f3]/90 leading-relaxed mb-2">
            &ldquo;Ihaiva stam ma vi yaustam visvam ayur vyasnutam kridantau putrair naptrbhih modamanau sve grhe.&rdquo;
          </p>
          <span className="font-sans text-[11px] font-semibold text-[#f4cf68] tracking-widest uppercase">
            Rg Veda X.85.42
          </span>
          <p className="font-sans text-[11px] text-[#fbf8f3]/70 mt-1 italic">
            Tetaplah bersatu, nikmatilah hidup seutuhnya dalam kedamaian dan kebahagiaan abadi.
          </p>
        </div>

        {/* Guest Personalized Card */}
        {guestName && (
          <div className="text-center bg-[#0d233a]/60 border border-[#cfa866]/30 px-6 py-3 rounded-2xl backdrop-blur-md shadow-lg">
            <p className="text-[10px] text-[#f4cf68]/80 uppercase tracking-widest mb-0.5">
              Tertuju Istimewa Kepada:
            </p>
            <p className="text-white font-serif text-lg font-medium text-[#fbf8f3]">
              {guestName}
            </p>
          </div>
        )}
      </div>

      {/* Bottom Ornamental Frame Footer */}
      <div className="relative z-10 w-full max-w-xl flex items-center justify-center gap-4 pb-4">
        <div className="h-[1px] flex-1 bg-gradient-to-r from-transparent via-[#cfa866] to-[#cfa866]" />
        <NauticalWheelIcon className="w-5 h-5 text-[#f4cf68]" />
        <div className="h-[1px] flex-1 bg-gradient-to-l from-transparent via-[#cfa866] to-[#cfa866]" />
      </div>
    </div>
  );
};
