"use client";

import React from 'react';
import { BatakUlosData } from '../types';
import {
  BatakUlosBg,
  BatakGorgaCorner,
  BatakDivider,
  BatakUlosAccent,
  BatakSlidingBackdrop,
} from './BatakOrnaments';
import { BatakReveal } from './BatakReveal';

interface BatakStoryProps {
  story: BatakUlosData['story'];
  tagline?: string;
  heading?: string;
}

export const BatakStory: React.FC<BatakStoryProps> = ({ story, tagline, heading }) => {
  return (
    <section
      id="story"
      className="relative w-full -mt-6 pt-16 pb-20 px-5 bg-[#F1E8DD] text-[#1E1717] overflow-hidden rounded-t-[44px] border-t-2 border-[#8B1E28]/60 shadow-[0_-16px_40px_rgba(20,17,17,0.22)] z-20"
    >
      <BatakSlidingBackdrop tone="light-parchment" startOffset={3} intervalMs={5000} />
      <BatakUlosBg opacity={0.11} tone="maroon" />
      <BatakGorgaCorner position="top-left" tone="maroon" className="absolute top-6 left-4 opacity-65" />
      <BatakGorgaCorner position="top-right" tone="maroon" className="absolute top-6 right-4 opacity-65" />
      <BatakGorgaCorner position="bottom-left" tone="maroon" className="absolute bottom-8 left-4 opacity-50" />
      <BatakGorgaCorner position="bottom-right" tone="maroon" className="absolute bottom-8 right-4 opacity-50" />
      <BatakUlosAccent variant="left" className="absolute left-1 top-28 opacity-35" />
      <BatakUlosAccent variant="right" className="absolute right-1 bottom-24 opacity-35" />

      <div className="relative z-10 max-w-[380px] mx-auto flex flex-col items-center">
        <BatakReveal className="flex flex-col items-center">
          <div className="inline-flex items-center gap-2 px-4 py-1 rounded-full border border-[#8B1E28]/35 bg-white/90 text-[#6E1820] font-sans text-[10px] tracking-[0.25em] uppercase font-semibold mb-3 shadow-xs">
            <span>{tagline ?? "OUR JOURNEY"}</span>
          </div>

          <h2 className="font-serif text-3xl sm:text-4xl text-[#1E1717] font-normal tracking-wide text-center mb-2">{heading ?? (<>
            Kisah Kasih Kami
          </>)}</h2>

          <BatakDivider tone="maroon" className="my-2" />

          <p className="font-sans text-xs text-[#6B504C] text-center max-w-[290px] mt-1 mb-9">
            Perjalanan sepuluh tahun merajut cinta, komitmen, dan restu keluarga besar.
          </p>
        </BatakReveal>

        <div className="w-full space-y-7">
          {story.map((item, idx) => (
            <BatakReveal key={idx} delayMs={idx * 90}>
              <div className="w-full bg-white border border-[#D4A459]/45 rounded-[28px] p-5 sm:p-6 shadow-md hover:shadow-xl hover:border-[#8B1E28]/55 transition-all duration-300 relative overflow-hidden">
                <div className="flex items-center justify-between gap-2 mb-3 pb-2 border-b border-[#8B1E28]/15">
                  <span className="font-sans text-[10px] font-bold tracking-[0.22em] text-[#6E1820] uppercase whitespace-nowrap shrink-0">
                    {item.chapter}
                  </span>
                  <span className="px-3 py-0.5 rounded-full bg-[#F9F4EE] border border-[#8B1E28]/30 text-[#6E1820] font-sans text-[10px] font-semibold whitespace-nowrap shrink-0">
                    {item.date}
                  </span>
                </div>

                <h3 className="font-serif text-xl sm:text-2xl text-[#1E1717] font-semibold mb-2">
                  {item.title}
                </h3>

                <p className="font-sans text-xs text-[#6B504C] leading-relaxed mb-4">
                  {item.story}
                </p>

                <div className="relative w-full aspect-[4/3] rounded-2xl overflow-hidden border border-[#D4A459]/40 shadow-xs bg-[#1E1717]">
                  <img
                    src={item.photoUrl}
                    alt={item.title}
                    className="w-full h-full object-cover object-center transition-transform duration-500 hover:scale-105"
                  />
                </div>
              </div>
            </BatakReveal>
          ))}
        </div>
      </div>
    </section>
  );
};
