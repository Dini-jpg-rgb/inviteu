"use client";

import React from 'react';
import { Heart } from 'lucide-react';
import { ParthaStarData } from '../types';
import { FrangipaniIcon } from './ParthaStarIcons';

interface ParthaStarStoryProps {
  story: ParthaStarData['story'];
  tagline?: string;
  heading?: string;
}

export const ParthaStarStory: React.FC<ParthaStarStoryProps> = ({
  story,
  tagline = 'KISAH KASIH KAMI',
  heading = 'Our Love Story',
}) => {
  return (
    <section
      id="story"
      className="relative w-full -mt-8 pt-14 pb-20 px-4 sm:px-5 bg-[#fcfbf7] text-[#221215] overflow-hidden rounded-t-[46px] sm:rounded-t-[50px] border-t-2 border-[#c5a059] shadow-[0_-16px_40px_rgba(0,0,0,0.85)] z-20"
    >
      {/* Decorative Floral Accent Top Left */}
      <div className="absolute top-4 left-4 w-12 h-12 sm:w-14 sm:h-14 pointer-events-none z-10 animate-floral-breeze">
        <img
          src="/assets/partha-star/blue-floral.png"
          alt="Bunga"
          className="w-full h-full object-contain filter drop-shadow-xs"
        />
      </div>

      {/* Floating Frangipani Petal Top Right (Enhanced Contrast on Light Ivory) */}
      <div className="absolute top-6 right-5 w-9 h-9 rounded-full bg-[#712317]/10 border border-[#c5a059]/35 p-1.5 animate-petal-drift-1 pointer-events-none z-10 shadow-xs">
        <FrangipaniIcon className="w-full h-full drop-shadow-[0_2px_6px_rgba(113,35,23,0.45)]" />
      </div>

      <div className="relative z-10 max-w-[390px] w-full mx-auto flex flex-col items-center">
        
        {/* Subtitle Badge */}
        <p className="font-sans text-[11px] font-bold tracking-[0.25em] text-[#712317] uppercase mb-1.5">
          {tagline}
        </p>

        {/* Main Title: Our Love Story */}
        <h2 className="font-serif text-4xl sm:text-5xl text-[#221215] font-normal tracking-tight mb-2">
          {heading}
        </h2>

        {/* Diamond Divider */}
        <div className="flex items-center justify-center gap-3 my-2 w-44">
          <div className="h-[1px] flex-1 bg-gradient-to-r from-transparent to-[#c5a059]" />
          <div className="w-2 h-2 rotate-45 bg-[#712317]" />
          <div className="h-[1px] flex-1 bg-gradient-to-l from-transparent to-[#c5a059]" />
        </div>

        {/* ================= TIMELINE TRACK & CARDS ================= */}
        <div className="relative w-full mt-8">
          
          {/* Vertical connecting line on left track */}
          <div className="absolute top-6 bottom-16 left-[21px] w-[2px] bg-gradient-to-b from-[#a86b4f] via-[#a86b4f]/70 to-[#a86b4f]/40 pointer-events-none" />

          <div className="space-y-8 relative">
            {story.map((item, idx) => {
              const subtitles = [
                'THE FIRST SIGHT',
                'SAILING TOGETHER',
                'ENGAGEMENT & PROMISE'
              ];
              const subtitle = subtitles[idx] || 'CHAPTER OF LOVE';

              return (
                <div key={idx} className="flex items-start gap-3 sm:gap-3.5 relative group">
                  
                  {/* Timeline Heart Circle Node */}
                  <div className="relative z-10 shrink-0 w-11 h-11 rounded-full bg-[#712317] border-2 border-white shadow-md flex items-center justify-center mt-1 group-hover:scale-105 transition-transform duration-300">
                    <Heart className="w-4 h-4 text-white stroke-[2.2] fill-none" />
                  </div>

                  {/* White Story Card */}
                  <div className="flex-1 bg-white border border-[#eadfc9] rounded-[24px] sm:rounded-[26px] p-5 shadow-[0_4px_20px_rgba(0,0,0,0.05)] hover:shadow-[0_8px_28px_rgba(0,0,0,0.08)] transition-all duration-300">
                    
                    {/* Top Row: Phase + Date Pill */}
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="font-sans text-[10px] sm:text-[11px] font-bold tracking-[0.16em] text-[#a48450] uppercase">
                        {(item as any).phaseLabel ?? `${item.phase} • ${subtitle}`}
                      </span>
                      <span className="font-sans text-[10px] sm:text-[11px] font-semibold text-[#712317] bg-[#fbf5ed] border border-[#eadfc9] px-2.5 py-0.5 rounded-full shrink-0">
                        {item.date}
                      </span>
                    </div>

                    {/* Card Title */}
                    <h3 className="font-serif text-xl sm:text-2xl font-bold text-[#712317] tracking-tight mb-2 leading-snug">
                      {item.title}
                    </h3>

                    {/* Narrative Description */}
                    <p className="font-sans text-xs sm:text-[13px] text-[#4a3f35] leading-relaxed mb-4">
                      {item.story}
                    </p>

                    {/* Photo at bottom of card */}
                    <div className="relative w-full h-44 sm:h-48 rounded-2xl overflow-hidden border border-[#eadfc9] shadow-xs">
                      <img
                        src={item.photoUrl}
                        alt={item.title}
                        className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-500"
                        loading="lazy"
                      />
                    </div>

                  </div>

                </div>
              );
            })}
          </div>

        </div>

      </div>
    </section>
  );
};
