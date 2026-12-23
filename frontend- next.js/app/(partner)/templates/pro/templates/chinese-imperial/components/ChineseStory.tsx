"use client";

import React from 'react';
import { Heart, Gem, Award } from 'lucide-react';
import { ChineseImperialData } from '../types';
import {
  ChineseSlidingBackdrop,
  ChineseLatticeBg,
  ChineseLatticeCorner,
  ChineseDragonDivider,
  ChineseDragonWatermark,
} from './ChineseOrnaments';
import { ChineseReveal } from './ChineseReveal';

interface ChineseStoryProps {
  story: ChineseImperialData['story'];
  tagline?: string;
  heading?: string;
}

export const ChineseStory: React.FC<ChineseStoryProps> = ({ story, tagline, heading }) => {
  const icons = [Heart, Gem, Award];

  return (
    <section
      id="story"
      className="relative w-full -mt-6 py-16 px-6 bg-[#F3E7D5] text-[#1E0809] rounded-t-[40px] border-t-2 border-[#D4A459]/75 z-20 overflow-hidden"
    >
      <ChineseSlidingBackdrop tone="light-parchment" startOffset={4} intervalMs={5000} />
      <ChineseLatticeBg opacity={0.07} tone="cinnabar" />
      <ChineseDragonWatermark
        opacity={0.11}
        className="absolute -top-6 left-1/2 -translate-x-1/2 w-[290px] h-[290px] z-0"
      />
      <ChineseLatticeCorner position="top-left" tone="cinnabar" className="absolute top-6 left-4 opacity-50" />
      <ChineseLatticeCorner position="top-right" tone="cinnabar" className="absolute top-6 right-4 opacity-50" />

      <div className="relative z-10 max-w-[380px] mx-auto flex flex-col items-center">
        <ChineseReveal className="text-center mb-9 flex flex-col items-center">
          <p className="font-sans text-[10px] tracking-[0.3em] text-[#8C1616] font-semibold uppercase mb-1.5">
            KISAH KASIH KAMI • 缘定三生
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl text-[#1E0809] font-normal tracking-wide">{heading ?? (<>
            Our Love Story
          </>)}</h2>
          <ChineseDragonDivider tone="ivory" size="md" className="mt-3" />
        </ChineseReveal>

        <div className="relative w-full flex flex-col gap-7">
          <div className="absolute left-[21px] top-6 bottom-10 w-[2px] bg-gradient-to-b from-[#8C1616] via-[#D4A459] to-[#8C1616]/35" />

          {story.map((item, idx) => {
            const Icon = icons[idx % icons.length];
            return (
              <ChineseReveal key={item.chapter} delay={idx * 100} className="relative flex items-start gap-3.5">
                <div className="relative z-10 w-11 h-11 rounded-full bg-gradient-to-br from-[#A8181D] to-[#5C0D12] border-2 border-[#E5C17B] text-[#F5DFB0] flex items-center justify-center shrink-0 shadow-md">
                  <Icon className="w-4 h-4" />
                </div>

                <div className="flex-1 bg-white/95 border border-[#D4A459]/50 rounded-3xl p-5 shadow-[0_8px_22px_rgba(140,22,22,0.08)]">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <span className="font-sans text-[9px] tracking-[0.16em] font-bold text-[#9E732F] uppercase">
                      {item.chapter}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-[#FAF3E8] border border-[#D4A459]/45 text-[#8C1616] font-sans text-[10px] font-semibold">
                      {item.date}
                    </span>
                  </div>
                  <h3 className="font-serif text-xl font-bold text-[#8C1616] mb-2">{item.title}</h3>
                  <p className="font-sans text-xs text-[#594442] leading-relaxed mb-3.5">
                    {item.story}
                  </p>
                  <div className="w-full aspect-[4/3] rounded-2xl overflow-hidden border border-[#D4A459]/40 bg-[#FAF3E8]">
                    <img
                      src={item.photoUrl}
                      alt={item.title}
                      loading="lazy"
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
                    />
                  </div>
                </div>
              </ChineseReveal>
            );
          })}
        </div>
      </div>
    </section>
  );
};
