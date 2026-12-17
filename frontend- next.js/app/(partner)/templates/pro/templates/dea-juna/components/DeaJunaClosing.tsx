"use client";

import React from 'react';
import { Heart } from 'lucide-react';

interface DeaJunaClosingProps {
  title?: string;
  message?: string;
  coupleName?: string;
  familyTitle?: string;
  familyNames?: string;
  footerSubtitle?: string;
  footerCredit?: string;
}

export const DeaJunaClosing: React.FC<DeaJunaClosingProps> = ({
  title = 'Terima Kasih',
  message = 'Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir untuk memberikan doa restu bagi kami berdua.',
  coupleName = 'Felicya & Hito',
  familyTitle = 'Sampai jumpa di hari bahagia kami.',
  familyNames = '12 . 12 . 2026',
  footerSubtitle = 'Crimson Floral · Pro Template',
  footerCredit = 'Dibuat dengan penuh cinta oleh INVITEU',
}) => {
  const parts = coupleName.includes('&') ? coupleName.split('&').map((s) => s.trim()) : null;
  const init1 = parts?.[0]?.[0]?.toUpperCase() || 'F';
  const init2 = parts?.[1]?.[0]?.toUpperCase() || 'H';
  return (
    <section className="relative w-full pt-16 pb-40 px-6 bg-[#2b050a] text-white overflow-hidden text-center">
      {/* 1. Top Left Floating Crimson Butterfly */}
      <div className="absolute top-7 left-6 w-12 h-12 pointer-events-none drop-shadow-lg z-10 animate-butterfly-hover">
        <div className="w-full h-full animate-butterfly-flap">
          <img
            src="/assets/dea-juna/butterfly-1.png"
            alt="Crimson Butterfly"
            className="w-full h-full object-contain"
          />
        </div>
      </div>

      {/* 2. Top Right Floating Crimson Butterfly */}
      <div className="absolute top-7 right-6 w-12 h-12 pointer-events-none drop-shadow-lg z-10 animate-butterfly-right">
        <div className="w-full h-full animate-butterfly-flap">
          <img
            src="/assets/dea-juna/butterfly-2.png"
            alt="Crimson Butterfly"
            className="w-full h-full object-contain"
          />
        </div>
      </div>

      <div className="relative z-10 max-w-[360px] mx-auto flex flex-col items-center">
        
        {/* Monogram Emblem F | H */}
        <div className="relative w-20 h-20 rounded-2xl border-2 border-[#c6a36a] bg-gradient-to-br from-[#5a0c16] to-[#1a0205] shadow-[0_8px_25px_rgba(0,0,0,0.5)] flex items-center justify-center gap-2 mb-4">
          <span className="font-serif text-3xl font-bold text-[#e3cfa0] leading-none">{init1}</span>
          <div className="w-[1.5px] h-8 bg-[#c6a36a]/60" />
          <span className="font-serif text-3xl font-bold text-[#e3cfa0] leading-none">{init2}</span>

          {/* Perched Mini Butterfly on Monogram */}
          <div className="absolute -top-3 -right-3 w-8 h-8 pointer-events-none animate-butterfly-hover">
            <img
              src="/assets/dea-juna/butterfly-2.png"
              alt="Mini Butterfly"
              className="w-full h-full object-contain"
            />
          </div>
        </div>

        {/* Clean Elegant Gold Divider */}
        <div className="flex items-center justify-center gap-2 mb-5">
          <div className="w-12 h-[1px] bg-gradient-to-r from-transparent to-[#c6a36a]" />
          <div className="w-1.5 h-1.5 rotate-45 border border-[#c6a36a] bg-[#c6a36a]/60" />
          <div className="w-12 h-[1px] bg-gradient-to-l from-transparent to-[#c6a36a]" />
        </div>

        {/* Heading */}
        <h2 className="font-serif text-3xl md:text-4xl text-[#f6e7c6] font-normal tracking-wide mb-3">{title ?? (<>
          Terima Kasih
        </>)}</h2>

        {/* Closing Message */}
        <p className="font-sans text-xs md:text-sm text-[#f6e7c6]/80 leading-relaxed max-w-[320px] mb-4">{message ?? "Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir untuk memberikan doa restu bagi kami berdua."}</p>

        <p className="font-sans text-xs text-[#f6e7c6]/60 leading-relaxed max-w-[300px] mb-8">
          {familyTitle}
        </p>

        {/* Couple Signoff */}
        <div className="flex flex-col items-center mb-10">
          <p className="font-serif text-2xl text-white font-normal tracking-wide">
            {coupleName}
          </p>
          <div className="flex items-center gap-2 my-2">
            <div className="h-[1px] w-8 bg-[#c6a36a]" />
            <Heart className="w-3.5 h-3.5 text-[#c6a36a] fill-current" />
            <div className="h-[1px] w-8 bg-[#c6a36a]" />
          </div>
          <span className="font-sans text-xs tracking-[0.25em] text-[#c6a36a] uppercase">
            {familyNames}
          </span>
        </div>

        {/* Footnote & Credits */}
        <div className="w-full pt-6 border-t border-white/10 text-[10px] text-white/40 tracking-wider">
          <p className="uppercase font-semibold tracking-widest text-[#c6a36a]/70 mb-1">
            {footerSubtitle}
          </p>
          <p>{footerCredit}</p>
        </div>
      </div>

      {/* Lush Floral Garden Border at Base */}
      <div className="absolute -bottom-4 left-0 right-0 w-full pointer-events-none z-0 overflow-hidden">
        <img
          src="/assets/dea-juna/floral-garden-border.png"
          alt="Lush Floral Garden"
          className="w-full h-auto object-cover object-bottom opacity-75 drop-shadow-[0_-6px_20px_rgba(0,0,0,0.8)] animate-garden-breeze"
        />
      </div>
    </section>
  );
};
