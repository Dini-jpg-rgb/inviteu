"use client";

import React from 'react';
import { TuscanTerracottaData } from '../types';
import {
  TuscanPlasterBg,
  TuscanCornerArch,
  TuscanDivider,
  TuscanOliveBranch,
  TuscanSlidingBackdrop,
} from './TuscanOrnaments';
import { TuscanReveal } from './TuscanReveal';

interface TuscanStoryProps {
  story: TuscanTerracottaData['story'];
  tagline?: string;
  heading?: string;
}

export const TuscanStory: React.FC<TuscanStoryProps> = ({ story, tagline, heading }) => {
  return (
    <section
      id="story"
      className="relative w-full -mt-6 pt-16 pb-20 px-5 bg-[#FAF5EE] text-[#2C1A12] overflow-hidden rounded-t-[44px] border-t-2 border-[#A84A2E]/65 shadow-[0_-16px_40px_rgba(44,26,18,0.25)] z-20"
    >
      <TuscanSlidingBackdrop tone="light-cream" startOffset={3} intervalMs={5000} />
      <TuscanPlasterBg opacity={0.12} />
      <TuscanCornerArch position="top-left" tone="terracotta" className="absolute top-6 left-4 opacity-65" />
      <TuscanCornerArch position="top-right" tone="terracotta" className="absolute top-6 right-4 opacity-65" />
      <TuscanCornerArch position="bottom-left" tone="terracotta" className="absolute bottom-8 left-4 opacity-50" />
      <TuscanCornerArch position="bottom-right" tone="terracotta" className="absolute bottom-8 right-4 opacity-50" />
      <TuscanOliveBranch variant="left" className="absolute -left-2 top-28 opacity-50" />
      <TuscanOliveBranch variant="right" className="absolute -right-2 bottom-24 opacity-50" />

      <div className="relative z-10 max-w-[380px] mx-auto flex flex-col items-center">
        <TuscanReveal className="flex flex-col items-center">
          <div className="inline-flex items-center gap-2 px-4 py-1 rounded-full border border-[#A84A2E]/35 bg-white/85 text-[#8C3B23] font-sans text-[10px] tracking-[0.25em] uppercase font-semibold mb-3 shadow-xs">
            <span>{tagline ?? "OUR JOURNEY"}</span>
          </div>

          <h2 className="font-serif text-3xl sm:text-4xl text-[#2C1A12] font-normal tracking-wide text-center mb-2">{heading ?? (<>
            Kisah Kasih Kami
          </>)}</h2>

          <TuscanDivider tone="terracotta" className="my-2" />

          <p className="font-sans text-xs text-[#6E4F3D] text-center max-w-[290px] mt-1 mb-9">
            Perjalanan sepuluh tahun merajut cinta, komitmen, dan hangatnya rasa syukur.
          </p>
        </TuscanReveal>

        <div className="w-full space-y-7">
          {story.map((item, idx) => (
            <TuscanReveal key={idx} delayMs={idx * 90}>
              <div className="w-full bg-white border border-[#A84A2E]/25 rounded-[28px] p-5 sm:p-6 shadow-md hover:shadow-xl hover:border-[#A84A2E]/60 transition-all duration-300 relative overflow-hidden">
                <div className="flex items-center justify-between gap-2 mb-3 pb-2 border-b border-[#A84A2E]/15">
                  <span className="font-sans text-[10px] font-bold tracking-[0.22em] text-[#8C3B23] uppercase whitespace-nowrap shrink-0">
                    {item.chapter}
                  </span>
                  <span className="px-3 py-0.5 rounded-full bg-[#FAF5EE] border border-[#A84A2E]/30 text-[#8C3B23] font-sans text-[10px] font-semibold whitespace-nowrap shrink-0">
                    {item.date}
                  </span>
                </div>

                <h3 className="font-serif text-xl sm:text-2xl text-[#2C1A12] font-semibold mb-2">
                  {item.title}
                </h3>

                <p className="font-sans text-xs text-[#6E4F3D] leading-relaxed mb-4">
                  {item.story}
                </p>

                <div className="relative w-full aspect-[4/3] rounded-2xl overflow-hidden border border-[#A84A2E]/25 shadow-xs bg-[#3B2117]">
                  <img
                    src={item.photoUrl}
                    alt={item.title}
                    className="w-full h-full object-cover object-center transition-transform duration-500 hover:scale-105"
                  />
                </div>
              </div>
            </TuscanReveal>
          ))}
        </div>
      </div>
    </section>
  );
};
