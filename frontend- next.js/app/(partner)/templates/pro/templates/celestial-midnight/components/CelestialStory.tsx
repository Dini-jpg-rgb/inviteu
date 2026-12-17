"use client";

import React from 'react';
import { CelestialMidnightData } from '../types';
import {
  CelestialStarfieldBg,
  CelestialCornerFrame,
  CelestialDivider,
  CelestialConstellation,
} from './CelestialOrnaments';
import { CelestialReveal } from './CelestialReveal';

interface CelestialStoryProps {
  story: CelestialMidnightData['story'];
  tagline?: string;
  heading?: string;
}

export const CelestialStory: React.FC<CelestialStoryProps> = ({ story, tagline, heading }) => {
  return (
    <section
      id="story"
      className="relative w-full -mt-6 pt-16 pb-22 px-5 bg-[#F1F5F9] text-[#0F172A] overflow-hidden rounded-t-[44px] border-t-2 border-[#CBD5E1]/80 shadow-[0_-16px_40px_rgba(0,0,0,0.3)] z-20"
    >
      <CelestialStarfieldBg theme="light" opacity={0.18} />
      <CelestialCornerFrame position="top-left" theme="light" className="absolute top-6 left-4 opacity-70" />
      <CelestialCornerFrame position="top-right" theme="light" className="absolute top-6 right-4 opacity-70" />
      <CelestialCornerFrame position="bottom-left" theme="light" className="absolute bottom-8 left-4 opacity-55" />
      <CelestialCornerFrame position="bottom-right" theme="light" className="absolute bottom-8 right-4 opacity-55" />
      <CelestialConstellation variant="left" theme="light" className="absolute left-1 top-24 opacity-40" />
      <CelestialConstellation variant="right" theme="light" className="absolute right-1 bottom-24 opacity-40" />

      <div className="relative z-10 max-w-[380px] mx-auto flex flex-col items-center">
        <CelestialReveal className="flex flex-col items-center">
          <div className="inline-flex items-center gap-2 px-4 py-1 rounded-full border border-[#334155]/30 bg-white/85 text-[#1E293B] font-sans text-[10px] tracking-[0.25em] uppercase font-semibold mb-3 shadow-xs">
            <span>{tagline ?? "OUR JOURNEY"}</span>
          </div>

          <h2 className="font-serif text-3xl sm:text-4xl text-[#0F172A] font-normal tracking-wide text-center mb-2">{heading ?? (<>
            Kisah Kasih Kami
          </>)}</h2>

          <CelestialDivider theme="light" className="my-2" />

          <p className="font-sans text-xs text-[#475569] text-center max-w-[290px] mt-1 mb-9">
            Perjalanan sepuluh tahun merajut cinta, komitmen, dan rasa syukur di bawah bintang.
          </p>
        </CelestialReveal>

        <div className="w-full space-y-7">
          {story.map((item, idx) => (
            <CelestialReveal key={idx} delayMs={idx * 90}>
              <div className="w-full bg-white/95 border border-[#94A3B8]/40 rounded-[28px] p-5 sm:p-6 shadow-md hover:shadow-xl hover:border-[#64748B]/70 transition-all duration-300 relative overflow-hidden">
                <div className="flex items-center justify-between gap-2 mb-3 pb-2 border-b border-[#CBD5E1]/50">
                  <span className="font-sans text-[10px] font-bold tracking-[0.22em] text-[#334155] uppercase whitespace-nowrap">
                    {item.chapter}
                  </span>
                  <span className="px-3 py-0.5 rounded-full bg-[#F1F5F9] border border-[#94A3B8]/50 text-[#1E293B] font-sans text-[10px] font-semibold whitespace-nowrap shrink-0">
                    {item.date}
                  </span>
                </div>

                <h3 className="font-serif text-xl sm:text-2xl text-[#0F172A] font-semibold mb-2">
                  {item.title}
                </h3>

                <p className="font-sans text-xs text-[#475569] leading-relaxed mb-4">
                  {item.story}
                </p>

                <div className="relative w-full aspect-[4/3] rounded-2xl overflow-hidden border border-[#CBD5E1]/60 shadow-xs bg-[#0D152E]">
                  <img
                    src={item.photoUrl}
                    alt={item.title}
                    className="w-full h-full object-cover object-center transition-transform duration-500 hover:scale-105"
                  />
                </div>
              </div>
            </CelestialReveal>
          ))}
        </div>
      </div>
    </section>
  );
};
