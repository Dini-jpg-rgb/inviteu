"use client";

import React, { useRef, useEffect } from 'react';
import {
  ChineseDragonDivider,
  ChineseLatticeCorner,
  ChineseDragonWatermark,
} from './ChineseOrnaments';
import { ChineseReveal } from './ChineseReveal';

interface ChineseGreetingProps {
  tagline?: string;
  salamTitle?: string;
  salamBody?: string;
}

export const ChineseGreeting: React.FC<ChineseGreetingProps> = ({ tagline, salamTitle, salamBody }) => {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const playVideo = () => {
      if (videoRef.current) {
        videoRef.current.defaultMuted = true;
        videoRef.current.muted = true;
        videoRef.current.play().catch(() => {});
      }
    };
    playVideo();
    const onInteract = () => playVideo();
    window.addEventListener('click', onInteract, { once: true });
    window.addEventListener('touchstart', onInteract, { once: true });
    return () => {
      window.removeEventListener('click', onInteract);
      window.removeEventListener('touchstart', onInteract);
    };
  }, []);

  return (
    <section
      id="greeting"
      className="relative w-full min-h-[94vh] flex flex-col justify-end pt-56 pb-16 px-6 bg-[#4E0A0F] text-[#FAF3E8] overflow-hidden text-center z-10"
    >
      {/* Cinematic Greeting Video with Warm Imperial Red Bottom Transition */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
        <video
          ref={videoRef}
          autoPlay
          loop
          muted
          playsInline
          poster="/assets/dea-juna/gallery-1.png"
          src="/assets/dea-juna/greeting-video.mp4"
          className="w-full h-full object-cover opacity-80 scale-102"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(78,10,15,0.42) 0%, rgba(78,10,15,0.14) 45%, rgba(78,10,15,0.92) 82%, rgba(78,10,15,1) 100%)',
          }}
        />
      </div>

      <ChineseLatticeCorner position="top-left" tone="gold" className="absolute top-5 left-4 opacity-75" />
      <ChineseLatticeCorner position="top-right" tone="gold" className="absolute top-5 right-4 opacity-75" />

      {/* Subtle Golden Dragon Aura behind Greeting Blessing */}
      <ChineseDragonWatermark
        opacity={0.2}
        className="absolute bottom-14 left-1/2 -translate-x-1/2 w-[330px] h-[330px] z-10"
      />

      <ChineseReveal className="relative z-20 max-w-[360px] mx-auto flex flex-col items-center">
        <div className="inline-flex items-center gap-2 px-4 py-1 rounded-full border border-[#E5C17B]/60 bg-[#7A1016]/90 backdrop-blur-md text-[10px] font-sans tracking-[0.24em] uppercase text-[#F5DFB0] font-semibold mb-3 shadow-md">
          <span>{tagline ?? "囍 • 龙凤呈祥 • SHUANGXI BLESSING"}</span>
        </div>

        <h2 className="font-serif text-3xl sm:text-4xl text-[#FAF3E8] font-normal tracking-wide leading-tight mb-2.5 drop-shadow-[0_3px_14px_rgba(0,0,0,0.85)]">{salamTitle ?? (<>
          Salam Sejahtera
          <span className="block font-serif italic text-2xl text-[#E5C17B] mt-0.5">
            dalam Kasih &amp; Harmoni
          </span>
        </>)}</h2>

        <ChineseDragonDivider tone="gold" size="sm" className="mb-4" />

        <div
          className="relative px-6 py-5 border border-[#E5C17B]/45 backdrop-blur-md rounded-3xl max-w-[335px] shadow-xl mb-5"
          style={{ backgroundColor: 'rgba(66, 8, 12, 0.84)' }}
        >
          <p className="font-serif italic text-sm sm:text-[15px] text-[#FAF3E8]/95 leading-relaxed">
            &ldquo;Demikianlah mereka bukan lagi dua, melainkan satu. Karena itu, apa yang telah dipersatukan Allah, tidak boleh diceraikan manusia.&rdquo;
          </p>
          <span className="block font-sans text-[11px] tracking-[0.25em] text-[#E5C17B] font-semibold mt-3 uppercase">
            Matius 19 : 6
          </span>
        </div>

        <p className="font-sans text-xs text-[#F2E4D4] leading-relaxed max-w-[310px]">{salamBody ?? "Dengan mengucap syukur kepada Tuhan Yang Maha Esa, kami bermaksud menyelenggarakan upacara Tea Pai, Pemberkatan Pernikahan, dan Wedding Banquet putra-putri kami:"}</p>
      </ChineseReveal>
    </section>
  );
};
