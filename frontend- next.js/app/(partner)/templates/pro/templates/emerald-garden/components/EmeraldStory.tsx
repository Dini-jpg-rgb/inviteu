"use client";

import React from 'react';
import { EmeraldGardenData } from '../types';
import {
  EmeraldFoliage,
  EmeraldGlasshouseBg,
  EmeraldCornerArch,
  EmeraldDivider,
} from './EmeraldOrnaments';

interface EmeraldStoryProps {
  story: EmeraldGardenData['story'];
  tagline?: string;
  heading?: string;
}

export const EmeraldStory: React.FC<EmeraldStoryProps> = ({ story, tagline, heading }) => {
  return (
    <section
      id="story"
      className="relative w-full -mt-6 pt-16 pb-22 px-5 bg-[#FAF7F2] text-[#1A2E25] overflow-hidden rounded-t-[44px] border-t-2 border-[#D4AF6A]/65 shadow-[0_-16px_40px_rgba(0,0,0,0.25)] z-20"
    >
      <EmeraldGlasshouseBg theme="light" opacity={0.11} />
      <EmeraldCornerArch position="top-left" theme="light" className="absolute top-6 left-4 z-10 opacity-75" />
      <EmeraldCornerArch position="top-right" theme="light" className="absolute top-6 right-4 z-10 opacity-75" />
      <EmeraldFoliage variant="right" size="md" opacity={0.26} className="absolute -right-6 top-20" />
      <EmeraldFoliage variant="left" size="md" opacity={0.26} className="absolute -left-6 bottom-24" />

      <div className="relative z-10 max-w-[380px] mx-auto flex flex-col items-center">
        <div className="inline-flex items-center gap-2 px-4 py-1 rounded-full border border-[#2C5443]/30 bg-white/85 text-[#2C5443] font-sans text-[10px] tracking-[0.25em] uppercase font-semibold mb-3 shadow-xs">
          <span>{tagline ?? "OUR JOURNEY"}</span>
        </div>

        <h2 className="font-serif text-3xl sm:text-4xl text-[#1A2E25] font-normal tracking-wide text-center mb-2">{heading ?? (<>
          Kisah Kasih Kami
        </>)}</h2>

        <EmeraldDivider theme="light" className="mb-3" />

        <p className="font-sans text-xs text-[#4C6559] text-center max-w-[290px] mb-9">
          Perjalanan sepuluh tahun merajut cinta, komitmen, dan rasa syukur.
        </p>

        <div className="w-full space-y-7">
          {story.map((item, idx) => (
            <div
              key={idx}
              className="w-full bg-white/95 border border-[#2C5443]/20 rounded-[28px] p-5 sm:p-6 shadow-md relative overflow-hidden"
            >
              <div className="flex items-center justify-between gap-2 mb-3 pb-2 border-b border-[#2C5443]/10">
                <span className="font-sans text-[10px] font-bold tracking-[0.22em] text-[#9E7B3B] uppercase whitespace-nowrap">
                  {item.chapter}
                </span>
                <span className="px-3 py-0.5 rounded-full bg-[#F2EFE8] border border-[#D4AF6A]/45 text-[#8A692C] font-sans text-[10px] font-semibold whitespace-nowrap shrink-0">
                  {item.date}
                </span>
              </div>

              <h3 className="font-serif text-xl sm:text-2xl text-[#1A2E25] font-semibold mb-2">
                {item.title}
              </h3>

              <p className="font-sans text-xs text-[#4C6559] leading-relaxed mb-4">
                {item.story}
              </p>

              <div className="relative w-full aspect-[4/3] rounded-2xl overflow-hidden border border-[#D4AF6A]/35 shadow-xs bg-[#0F2920]">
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
