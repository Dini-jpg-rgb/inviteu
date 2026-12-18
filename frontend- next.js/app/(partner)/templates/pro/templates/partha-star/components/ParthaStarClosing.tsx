"use client";

import React from 'react';
import {
  BalineseWaveDivider,
  NauticalWheelIcon,
  BalinesePatternBg,
  BalineseCornerCarving,
} from './ParthaStarIcons';

interface ParthaStarClosingProps {
  title?: string;
  message?: string;
  coupleName?: string;
  familyTitle?: string;
  familyNames?: string;
  footerSubtitle?: string;
  footerCredit?: string;
}

export const ParthaStarClosing: React.FC<ParthaStarClosingProps> = ({
  title = 'Om Shanti Shanti Shanti Om',
  message = 'Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir serta memberikan doa restu kepada kedua mempelai demi kelanggengan bahtera rumah tangga kami.',
  coupleName = 'Partha & Star',
  familyTitle = 'Beserta Keluarga Besar',
  familyNames = 'Keluarga I Ketut Wijaya & Keluarga I Wayan Pratista',
  footerSubtitle = 'BALINESE COASTAL ROMANCE · PRO TEMPLATE',
  footerCredit = 'Dibuat dengan penuh cinta oleh INVITEU',
}) => {
  const nameParts = coupleName.includes('&') ? coupleName.split('&').map((s) => s.trim()) : null;
  const monogram = nameParts && nameParts[0] && nameParts[1]
    ? `${nameParts[0][0].toUpperCase()}&${nameParts[1][0].toUpperCase()}`
    : 'P&S';
  return (
    <section
      id="closing"
      className="relative w-full -mt-8 pt-16 pb-64 px-5 bg-gradient-to-b from-[#07131e] via-[#050e17] to-[#030910] text-white overflow-hidden rounded-t-[46px] sm:rounded-t-[50px] border-t-2 border-[#c5a059] shadow-[0_-16px_40px_rgba(0,0,0,0.85)] z-20 text-center"
    >
      {/* Background Banner Image with Gradient Scrim */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden opacity-20">
        <img
          src="/assets/partha-star/photo-2.jpg"
          alt="Partha & Star Sailing"
          className="w-full h-full object-cover object-center scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#07131e] via-[#07131e]/80 to-[#030910]" />
      </div>

      <BalinesePatternBg opacity={0.1} />
      <BalineseCornerCarving position="top-left" className="absolute top-6 left-4 opacity-70" />
      <BalineseCornerCarving position="top-right" className="absolute top-6 right-4 opacity-70" />

      <div className="relative z-20 max-w-[390px] w-full mx-auto flex flex-col items-center">
        
        {/* Balinese Om Shanti Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[#cfa866]/40 bg-[#0d233a]/80 backdrop-blur-md text-[#f4cf68] font-sans text-[11px] tracking-[0.25em] uppercase font-semibold mb-4 shadow-lg">
          <span>{title}</span>
        </div>

        {/* Closing Narrative */}
        <p className="font-sans text-xs sm:text-[13px] text-[#fbf8f3]/90 leading-relaxed max-w-[320px] mb-8">
          {message}
        </p>

        {/* Monogram Seal */}
        <div className="relative flex items-center justify-center w-20 h-20 rounded-full border-2 border-[#cfa866]/60 bg-gradient-to-br from-[#0d233a] to-[#07131e] shadow-[0_4px_20px_rgba(0,0,0,0.5)] mb-4">
          <span className="font-serif text-2xl text-[#f4cf68] font-bold tracking-widest">
            {monogram}
          </span>
          <div className="absolute -inset-1 rounded-full border border-[#cfa866]/25 pointer-events-none" />
        </div>

        {/* Couple Signature Names */}
        <h3 className="font-serif text-3xl sm:text-4xl text-white font-normal tracking-wide mb-1">
          {nameParts ? (
            <>
              {nameParts[0]} <span className="text-[#cfa866] italic">&amp;</span> {nameParts[1]}
            </>
          ) : (
            coupleName
          )}
        </h3>

        <div className="my-3 w-full max-w-[200px]">
          <BalineseWaveDivider className="w-full h-4 text-[#cfa866]" />
        </div>

        <p className="font-sans text-xs text-[#cfa866] tracking-wider uppercase font-medium mb-1">
          {familyTitle}
        </p>

        <p className="font-sans text-[11px] text-[#fbf8f3]/70 mb-8">
          {familyNames}
        </p>

        {/* Nautical Anchor / Wheel Divider */}
        <div className="flex items-center justify-center gap-2 text-[#cfa866]/55 mb-5">
          <div className="w-16 h-[1px] bg-gradient-to-r from-transparent to-[#cfa866]/55" />
          <NauticalWheelIcon className="w-4 h-4 text-[#cfa866]" />
          <div className="w-16 h-[1px] bg-gradient-to-l from-transparent to-[#cfa866]/55" />
        </div>

        {/* Footer info nested cleanly inside the open U-frame above the floral garden */}
        <p className="text-[10px] text-[#f4cf68]/85 font-sans font-semibold tracking-widest uppercase mb-1">
          {footerSubtitle}
        </p>
        <p className="text-[10px] text-white/60 font-sans tracking-wider">
          {footerCredit}
        </p>
      </div>

      {/* Full-Width Lush Balinese Frangipani, Blue Hydrangea & Orchid Floral Garden Anchored at Bottom */}
      <div className="absolute bottom-0 left-0 right-0 w-full pointer-events-none select-none z-10">
        <img
          src="/assets/partha-star/balinese-closing-garden.png"
          alt="Balinese Coastal Frangipani & Hydrangea Garden"
          className="w-full h-auto block object-contain object-bottom animate-nusantara-sway"
        />
      </div>
    </section>
  );
};
