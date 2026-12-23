"use client";

import React from 'react';
import { VogueEditorialData } from '../types';
import { VogueFloral } from './VogueFloral';
import {
  VogueEditorialBg,
  VogueCornerBracket,
  VogueEditorialDivider,
} from './VogueOrnaments';

interface VogueStoryProps {
  story: VogueEditorialData['story'];
  tagline?: string;
  heading?: string;
}

export const VogueStory: React.FC<VogueStoryProps> = ({ story, tagline, heading }) => {
  return (
    <section
      id="story"
      className="relative w-full py-20 px-5 bg-[#f8f6f0] text-[#1a1b20] overflow-hidden border-t border-[#cfa866]/35"
    >
      {/* Editorial Grid Paper Watermark & Subtle Border */}
      <VogueEditorialBg theme="light" opacity={0.14} />
      <div className="absolute inset-3.5 border border-[#9e7d3b]/20 rounded-[28px] pointer-events-none z-0" />
      <VogueCornerBracket position="top-left" theme="light" className="absolute top-5 left-5 z-10 opacity-75" />
      <VogueCornerBracket position="top-right" theme="light" className="absolute top-5 right-5 z-10 opacity-75" />
      <VogueCornerBracket position="bottom-left" theme="light" className="absolute bottom-5 left-5 z-10 opacity-75" />
      <VogueCornerBracket position="bottom-right" theme="light" className="absolute bottom-5 right-5 z-10 opacity-75" />

      {/* Subtle Monochrome Botanical Accents */}
      <VogueFloral
        variant="left"
        size="md"
        opacity={0.18}
        className="absolute -left-6 top-16"
      />
      <VogueFloral
        variant="right"
        size="md"
        opacity={0.18}
        className="absolute -right-6 bottom-24"
      />

      <div className="relative z-10 max-w-[390px] mx-auto flex flex-col items-center">
        
        {/* Section Badge */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-[#9e7d3b]/35 bg-white/80 backdrop-blur-xs text-[10px] font-sans font-bold tracking-[0.28em] uppercase text-[#8b6b2b] mb-3 shadow-xs">
          <span>{tagline ?? "THE LOVE STORY"}</span>
        </div>

        <h2 className="font-serif text-3xl sm:text-4xl text-[#1a1b20] font-normal tracking-wide text-center mb-2">{heading ?? (<>
          Kisah Kasih Kami
        </>)}</h2>

        <VogueEditorialDivider theme="light" className="mb-3" />

        <p className="font-sans text-xs text-[#55565c] text-center max-w-[290px] leading-relaxed mb-10">
          Perjalanan sepuluh tahun merajut cinta, komitmen, dan rasa syukur.
        </p>

        {/* Story Chapters List */}
        <div className="w-full space-y-8">
          {story.map((item, idx) => (
            <div
              key={idx}
              className="w-full bg-white/95 border border-[#9e7d3b]/25 rounded-[28px] p-5 sm:p-6 shadow-[0_10px_30px_rgba(26,27,32,0.08)] relative overflow-hidden"
            >
              {/* Card Header: Chapter & Date */}
              <div className="flex items-center justify-between gap-2 mb-3 pb-2.5 border-b border-[#9e7d3b]/15">
                <span className="font-sans text-[10px] font-bold tracking-[0.22em] text-[#8b6b2b] uppercase whitespace-nowrap">
                  {item.chapter}
                </span>
                <span className="px-3 py-1 rounded-full bg-[#f8f6f0] border border-[#9e7d3b]/35 text-[#8b6b2b] font-sans text-[10px] font-semibold whitespace-nowrap shrink-0">
                  {item.date}
                </span>
              </div>

              {/* Title */}
              <h3 className="font-serif text-xl sm:text-2xl text-[#1a1b20] font-semibold mb-2">
                {item.title}
              </h3>

              {/* Narrative Story */}
              <p className="font-sans text-xs text-[#55565c] leading-relaxed mb-4">
                {item.story}
              </p>

              {/* Photo Frame */}
              <div className="relative w-full aspect-[4/3] rounded-2xl overflow-hidden border border-[#9e7d3b]/25 shadow-sm bg-[#16171d]">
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
