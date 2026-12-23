"use client";

import React from 'react';
import { PearlLuxuryData } from '../types';
import {
  PearlBotanical,
  PearlDove,
  PearlStationeryBg,
  PearlCornerFiligree,
  PearlDivider,
} from './PearlOrnaments';

interface PearlStoryProps {
  story: PearlLuxuryData['story'];
  tagline?: string;
  heading?: string;
}

export const PearlStory: React.FC<PearlStoryProps> = ({ story, tagline, heading }) => {
  return (
    <section
      id="story"
      className="relative w-full -mt-6 pt-16 pb-22 px-5 bg-[#FAF7F2] text-[#2C2621] overflow-hidden rounded-t-[44px] border-t border-[#B89352]/40 shadow-[0_-12px_32px_rgba(44,38,33,0.06)] z-20"
    >
      <PearlStationeryBg opacity={0.14} />
      <PearlCornerFiligree position="top-left" className="absolute top-6 left-4 z-10 opacity-75" />
      <PearlCornerFiligree position="top-right" className="absolute top-6 right-4 z-10 opacity-75" />
      <PearlBotanical variant="right" size="md" opacity={0.22} className="absolute -right-6 top-20" />
      <PearlBotanical variant="left" size="md" opacity={0.22} className="absolute -left-6 bottom-24" />
      <PearlDove size="sm" variant="fly-left" pose="olive" flip className="absolute top-12 left-6" />

      <div className="relative z-10 max-w-[380px] mx-auto flex flex-col items-center">
        <div className="inline-flex items-center gap-2 px-4 py-1 rounded-full border border-[#B89352]/35 bg-white/85 text-[#9A783D] font-sans text-[10px] tracking-[0.25em] uppercase font-semibold mb-3 shadow-xs">
          <span>{tagline ?? "OUR JOURNEY"}</span>
        </div>

        <h2 className="font-serif text-3xl sm:text-4xl text-[#2C2621] font-normal tracking-wide text-center mb-2">{heading ?? (<>
          Kisah Kasih Kami
        </>)}</h2>

        <PearlDivider className="mb-3" />

        <p className="font-sans text-xs text-[#6E6459] text-center max-w-[290px] mb-9">
          Perjalanan sepuluh tahun merajut cinta, komitmen, dan rasa syukur.
        </p>

        <div className="w-full space-y-7">
          {story.map((item, idx) => (
            <div
              key={idx}
              className="w-full bg-white/92 border border-[#B89352]/30 rounded-[28px] p-5 sm:p-6 shadow-[0_10px_28px_rgba(44,38,33,0.05)] relative overflow-hidden"
            >
              <div className="flex items-center justify-between gap-2 mb-3 pb-2 border-b border-[#B89352]/15">
                <span className="font-sans text-[10px] font-bold tracking-[0.22em] text-[#9A783D] uppercase whitespace-nowrap">
                  {item.chapter}
                </span>
                <span className="px-3 py-0.5 rounded-full bg-[#FAF7F2] border border-[#B89352]/35 text-[#9A783D] font-sans text-[10px] font-semibold whitespace-nowrap shrink-0">
                  {item.date}
                </span>
              </div>

              <h3 className="font-serif text-xl sm:text-2xl text-[#2C2621] font-semibold mb-2">
                {item.title}
              </h3>

              <p className="font-sans text-xs text-[#6E6459] leading-relaxed mb-4">
                {item.story}
              </p>

              <div className="relative w-full aspect-[4/3] rounded-2xl overflow-hidden border border-[#B89352]/25 shadow-xs bg-[#F3EDE3]">
                <img
                  src={item.photoUrl}
                  alt={item.title}
                  className="w-full h-full object-cover object-center transition-transform duration-500 hover:scale-105"
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
