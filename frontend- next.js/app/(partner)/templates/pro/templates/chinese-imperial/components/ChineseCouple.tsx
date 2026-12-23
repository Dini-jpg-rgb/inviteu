"use client";

import React from 'react';
const Instagram: React.FC<{ className?: string }> = ({ className }) => (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><rect width="20" height="20" x="2" y="2" rx="5" ry="5" /><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" /><line x1="17.5" x2="17.51" y1="6.5" y2="6.5" /></svg>);
import { ChineseImperialData } from '../types';
import {
  ChineseSlidingBackdrop,
  ChineseLatticeBg,
  ChineseLatticeCorner,
  ChineseDragonDivider,
  ChineseDragonWatermark,
} from './ChineseOrnaments';
import { ChineseReveal } from './ChineseReveal';

interface ChineseCoupleProps {
  groom: ChineseImperialData['groom'];
  bride: ChineseImperialData['bride'];
  tagline?: string;
  title?: string;
}

export const ChineseCouple: React.FC<ChineseCoupleProps> = ({ groom, bride, tagline, title }) => {
  const profiles = [
    { ...bride, role: 'THE BRIDE • 新娘 (凤)', parentPrefix: 'Putri tercinta dari:' },
    { ...groom, role: 'THE GROOM • 新郎 (龙)', parentPrefix: 'Putra tercinta dari:' },
  ];

  return (
    <section
      id="couple"
      className="relative w-full py-16 px-6 bg-[#5C0D12] text-[#FAF3E8] overflow-hidden"
    >
      <ChineseSlidingBackdrop tone="dark-cinnabar" startOffset={1} intervalMs={4800} />
      <ChineseLatticeBg opacity={0.09} tone="gold" />
      <ChineseLatticeCorner position="top-left" tone="gold" className="absolute top-6 left-4 opacity-65" />
      <ChineseLatticeCorner position="top-right" tone="gold" className="absolute top-6 right-4 opacity-65" />

      {/* Subtle Royal Golden Dragon Watermark behind Section Center */}
      <ChineseDragonWatermark
        opacity={0.18}
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[370px] h-[370px] z-0"
      />

      <div className="relative z-10 max-w-[370px] mx-auto flex flex-col items-center text-center">
        <ChineseReveal className="mb-9 flex flex-col items-center">
          <span className="font-sans text-[10px] tracking-[0.3em] uppercase text-[#E5C17B] font-semibold mb-1.5">
            SANG MEMPELAI • 龙凤呈祥
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl text-[#FAF3E8] font-normal tracking-wide">{title ?? (<>
            Mempelai Berbahagia
          </>)}</h2>
          <ChineseDragonDivider tone="gold" size="md" className="mt-3" />
        </ChineseReveal>

        {profiles.map((person, idx) => (
          <React.Fragment key={person.nickname}>
            <ChineseReveal delay={idx * 140} className="w-full flex flex-col items-center mb-8">
              {/* Imperial Moon-Gate Arch Portrait */}
              <div className="relative w-52 h-[284px] mb-5 flex items-center justify-center group">
                <div className="absolute -inset-2.5 rounded-t-full rounded-b-2xl border border-[#E5C17B]/60 border-dashed pointer-events-none" />
                <div className="relative w-full h-full rounded-t-full rounded-b-2xl border-2 border-[#E5C17B] bg-[#3B070B] overflow-hidden shadow-[0_16px_40px_rgba(0,0,0,0.65)]">
                  <img
                    src={person.photoUrl}
                    alt={person.fullName}
                    className="w-full h-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
                  />
                  <div
                    className="absolute inset-0 pointer-events-none"
                    style={{
                      background:
                        'linear-gradient(180deg, rgba(74,9,13,0) 58%, rgba(59,7,11,0.78) 100%)',
                    }}
                  />
                </div>
                <div className="absolute -bottom-3 px-3.5 py-1 rounded-full bg-gradient-to-r from-[#8C1616] via-[#A8181D] to-[#8C1616] border border-[#E5C17B]/80 text-[10px] font-sans tracking-[0.18em] uppercase text-[#F5DFB0] font-semibold shadow-md">
                  {person.role}
                </div>
              </div>

              <h3 className="font-serif text-3xl text-[#F5DFB0] font-normal tracking-wide mt-2 mb-1">
                {person.nickname}
              </h3>
              <p className="font-sans text-sm font-medium text-[#FAF3E8] mb-2">{person.fullName}</p>
              <div className="w-10 h-[1px] bg-[#E5C17B]/75 my-1.5" />
              <p className="font-sans text-[11px] text-[#E5C17B] tracking-wide mb-1">
                {person.parentPrefix}
              </p>
              <p className="font-sans text-xs text-[#FAF3E8]/90 leading-relaxed max-w-[270px] mb-3.5">
                {person.parents}
              </p>

              {person.instagram && (
                <a
                  href={`https://instagram.com/${person.instagram.replace('@', '')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#3B070B]/85 hover:bg-[#7A1016] border border-[#E5C17B]/65 text-[#F5DFB0] text-xs font-medium transition-all shadow-sm"
                >
                  <Instagram className="w-3.5 h-3.5 text-[#E5C17B]" />
                  <span>{person.instagram}</span>
                </a>
              )}
            </ChineseReveal>

            {idx === 0 && (
              <div className="flex items-center justify-center gap-3 my-2 mb-8 w-full max-w-[220px]">
                <div className="h-[1px] flex-1 bg-gradient-to-r from-transparent to-[#E5C17B]" />
                <span className="font-serif italic text-3xl text-[#E5C17B]">&amp;</span>
                <div className="h-[1px] flex-1 bg-gradient-to-l from-transparent to-[#E5C17B]" />
              </div>
            )}
          </React.Fragment>
        ))}
      </div>
    </section>
  );
};
