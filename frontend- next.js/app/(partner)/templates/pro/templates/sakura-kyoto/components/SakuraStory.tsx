"use client";

import React from 'react';
import { SakuraKyotoData } from '../types';
import {
  SakuraSeigaihaBg,
  SakuraCornerKintsugi,
  SakuraDivider,
  SakuraBranch,
  SakuraSlidingBackdrop,
} from './SakuraOrnaments';
import { SakuraReveal } from './SakuraReveal';

interface SakuraStoryProps {
  story: SakuraKyotoData['story'];
  tagline?: string;
  heading?: string;
}

export const SakuraStory: React.FC<SakuraStoryProps> = ({ story, tagline, heading }) => {
  return (
    <section
      id="story"
      className="relative w-full -mt-6 pt-16 pb-20 px-5 bg-[#FDF8F5] text-[#2B1B20] overflow-hidden rounded-t-[44px] border-t-2 border-[#B8333B]/60 shadow-[0_-16px_40px_rgba(30,21,24,0.25)] z-20"
    >
      <SakuraSlidingBackdrop tone="light-ivory" startOffset={3} intervalMs={5000} />
      <SakuraSeigaihaBg opacity={0.12} tone="blush" />
      <SakuraCornerKintsugi position="top-left" tone="vermilion" className="absolute top-6 left-4 opacity-65" />
      <SakuraCornerKintsugi position="top-right" tone="vermilion" className="absolute top-6 right-4 opacity-65" />
      <SakuraCornerKintsugi position="bottom-left" tone="vermilion" className="absolute bottom-8 left-4 opacity-50" />
      <SakuraCornerKintsugi position="bottom-right" tone="vermilion" className="absolute bottom-8 right-4 opacity-50" />
      <SakuraBranch variant="left" className="absolute -left-2 top-28 opacity-50" />
      <SakuraBranch variant="right" className="absolute -right-2 bottom-24 opacity-50" />

      <div className="relative z-10 max-w-[380px] mx-auto flex flex-col items-center">
        <SakuraReveal className="flex flex-col items-center">
          <div className="inline-flex items-center gap-2 px-4 py-1 rounded-full border border-[#B8333B]/35 bg-white/85 text-[#96232B] font-sans text-[10px] tracking-[0.25em] uppercase font-semibold mb-3 shadow-xs">
            <span>{tagline ?? "OUR JOURNEY"}</span>
          </div>

          <h2 className="font-serif text-3xl sm:text-4xl text-[#2B1B20] font-normal tracking-wide text-center mb-2">{heading ?? (<>
            Kisah Kasih Kami
          </>)}</h2>

          <SakuraDivider tone="vermilion" className="my-2" />

          <p className="font-sans text-xs text-[#7A545C] text-center max-w-[290px] mt-1 mb-9">
            Perjalanan sepuluh tahun merajut cinta, komitmen, dan keteduhan rasa syukur.
          </p>
        </SakuraReveal>

        <div className="w-full space-y-7">
          {story.map((item, idx) => (
            <SakuraReveal key={idx} delayMs={idx * 90}>
              <div className="w-full bg-white border border-[#D4A96A]/40 rounded-[28px] p-5 sm:p-6 shadow-md hover:shadow-xl hover:border-[#B8333B]/55 transition-all duration-300 relative overflow-hidden">
                <div className="flex items-center justify-between gap-2 mb-3 pb-2 border-b border-[#B8333B]/15">
                  <span className="font-sans text-[10px] font-bold tracking-[0.22em] text-[#96232B] uppercase whitespace-nowrap shrink-0">
                    {item.chapter}
                  </span>
                  <span className="px-3 py-0.5 rounded-full bg-[#FDF8F5] border border-[#B8333B]/30 text-[#96232B] font-sans text-[10px] font-semibold whitespace-nowrap shrink-0">
                    {item.date}
                  </span>
                </div>

                <h3 className="font-serif text-xl sm:text-2xl text-[#2B1B20] font-semibold mb-2">
                  {item.title}
                </h3>

                <p className="font-sans text-xs text-[#7A545C] leading-relaxed mb-4">
                  {item.story}
                </p>

                <div className="relative w-full aspect-[4/3] rounded-2xl overflow-hidden border border-[#D4A96A]/35 shadow-xs bg-[#2B1B20]">
                  <img
                    src={item.photoUrl}
                    alt={item.title}
                    className="w-full h-full object-cover object-center transition-transform duration-500 hover:scale-105"
                  />
                </div>
              </div>
            </SakuraReveal>
          ))}
        </div>
      </div>
    </section>
  );
};
