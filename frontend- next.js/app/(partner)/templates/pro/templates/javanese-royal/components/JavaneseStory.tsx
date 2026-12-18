"use client";

import React from 'react';
import { JavaneseRoyalData } from '../types';
import { JavaneseKawungBg, JavaneseCornerCarving, JavaneseDivider } from './JavaneseOrnaments';
import { JavaneseReveal } from './JavaneseReveal';

interface JavaneseStoryProps {
  story: JavaneseRoyalData['story'];
  tagline?: string;
  heading?: string;
}

export const JavaneseStory: React.FC<JavaneseStoryProps> = ({ story, tagline, heading }) => {
  return (
    <section
      id="story"
      className="relative w-full -mt-6 pt-16 pb-20 px-5 bg-[#F5EDE0] text-[#2B1B13] overflow-hidden rounded-t-[44px] border-t-2 border-[#D4A656]/70 shadow-[0_-16px_40px_rgba(0,0,0,0.3)] z-20"
    >
      <JavaneseKawungBg opacity={0.11} />
      <JavaneseCornerCarving position="top-left" className="absolute top-6 left-4 opacity-65" />
      <JavaneseCornerCarving position="top-right" className="absolute top-6 right-4 opacity-65" />
      <JavaneseCornerCarving position="bottom-left" className="absolute bottom-8 left-4 opacity-55" />
      <JavaneseCornerCarving position="bottom-right" className="absolute bottom-8 right-4 opacity-55" />
      {/* Subtle Kraton Gunungan Watermark Accent */}
      <img
        src="/assets/javanese-royal/gunungan-gold.png"
        alt=""
        className="absolute -right-8 top-28 w-28 h-40 object-contain opacity-15 pointer-events-none select-none z-0"
      />
      <img
        src="/assets/javanese-royal/gunungan-gold.png"
        alt=""
        className="absolute -left-8 bottom-28 w-28 h-40 object-contain opacity-15 pointer-events-none select-none z-0"
      />

      <div className="relative z-10 max-w-[380px] mx-auto flex flex-col items-center">
        <JavaneseReveal className="flex flex-col items-center">
          <div className="inline-flex items-center gap-2 px-4 py-1 rounded-full border border-[#8A6228]/30 bg-white/80 text-[#8A6228] font-sans text-[10px] tracking-[0.25em] uppercase font-semibold mb-3 shadow-xs">
            <span>{tagline ?? "OUR JOURNEY"}</span>
          </div>

          <h2 className="font-serif text-3xl sm:text-4xl text-[#2B1B13] font-normal tracking-wide text-center mb-2">{heading ?? (<>
            Kisah Kasih Kami
          </>)}</h2>

          <JavaneseDivider className="my-2" />

          <p className="font-sans text-xs text-[#6B5344] text-center max-w-[290px] mt-1 mb-9">
            Perjalanan sepuluh tahun merajut cinta, komitmen, dan rasa syukur.
          </p>
        </JavaneseReveal>

        <div className="w-full space-y-7">
          {story.map((item, idx) => (
            <JavaneseReveal key={idx} delayMs={idx * 90}>
              <div className="w-full bg-white border border-[#D4A656]/35 rounded-[28px] p-5 sm:p-6 shadow-md hover:shadow-xl hover:border-[#D4A656]/70 transition-all duration-300 relative overflow-hidden">
              <div className="flex items-center justify-between gap-2 mb-3 pb-2 border-b border-[#D4A656]/15">
                <span className="font-sans text-[10px] font-bold tracking-[0.22em] text-[#8A6228] uppercase whitespace-nowrap">
                  {item.chapter}
                </span>
                <span className="px-3 py-0.5 rounded-full bg-[#F5EDE0] border border-[#D4A656]/40 text-[#8A6228] font-sans text-[10px] font-semibold whitespace-nowrap shrink-0">
                  {item.date}
                </span>
              </div>

              <h3 className="font-serif text-xl sm:text-2xl text-[#2B1B13] font-semibold mb-2">
                {item.title}
              </h3>

              <p className="font-sans text-xs text-[#6B5344] leading-relaxed mb-4">
                {item.story}
              </p>

              <div className="relative w-full aspect-[4/3] rounded-2xl overflow-hidden border border-[#D4A656]/30 shadow-xs bg-[#21150F]">
                <img
                  src={item.photoUrl}
                  alt={item.title}
                  className="w-full h-full object-cover object-center transition-transform duration-500 hover:scale-105"
                />
              </div>
            </div>
            </JavaneseReveal>
          ))}
        </div>
      </div>
    </section>
  );
};
