"use client";

import React, { useRef, useEffect } from 'react';
import { VogueFloral } from './VogueFloral';
import { VogueCornerBracket, VogueEditorialDivider } from './VogueOrnaments';

interface VogueGreetingProps {
  tagline?: string;
  salamTitle?: string;
  salamBody?: string;
}

export const VogueGreeting: React.FC<VogueGreetingProps> = ({ tagline, salamTitle, salamBody }) => {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const playVideo = () => {
      if (videoRef.current) {
        videoRef.current.defaultMuted = true;
        videoRef.current.muted = true;
        videoRef.current.playbackRate = 0.6;
        videoRef.current
          .play()
          .then(() => {
            if (videoRef.current) videoRef.current.playbackRate = 0.6;
          })
          .catch(() => {});
      }
    };

    playVideo();

    // Ensure playback on user interaction if initial autoplay was held by browser
    const handleInteraction = () => {
      playVideo();
      window.removeEventListener('click', handleInteraction);
      window.removeEventListener('touchstart', handleInteraction);
    };

    window.addEventListener('click', handleInteraction, { once: true });
    window.addEventListener('touchstart', handleInteraction, { once: true });

    return () => {
      window.removeEventListener('click', handleInteraction);
      window.removeEventListener('touchstart', handleInteraction);
    };
  }, []);

  return (
    <section
      id="greeting"
      className="relative w-full min-h-[92vh] sm:min-h-[95vh] flex flex-col justify-end pt-48 pb-16 px-6 bg-[#111216] text-[#f8f6f0] overflow-hidden text-center z-10"
    >
      {/* Cinematic Ambient Video Background */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
        <video
          ref={videoRef}
          autoPlay
          loop
          muted
          playsInline
          onLoadedData={(e) => {
            e.currentTarget.playbackRate = 0.6;
          }}
          src="/assets/dea-juna/greeting-video.mp4"
          className="w-full h-full object-cover opacity-85 filter brightness-95 scale-105"
        />
        {/* Balanced Scrim: Keeps the top area open and clear for Hito & Felicya video, while bottom provides high-contrast background for editorial text */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#111216]/40 via-transparent to-[#111216]" />
        <div className="absolute bottom-0 left-0 right-0 h-96 bg-gradient-to-t from-[#111216] via-[#111216]/90 to-transparent" />
      </div>

      {/* Architectural Corner Brackets */}
      <VogueCornerBracket position="top-left" className="absolute top-6 left-4 z-10 opacity-70" />
      <VogueCornerBracket position="top-right" className="absolute top-6 right-4 z-10 opacity-70" />

      {/* Subtle Botanical Floral Accent */}
      <VogueFloral
        variant="left"
        size="sm"
        opacity={0.32}
        className="absolute -left-4 top-24"
      />
      <VogueFloral
        variant="right"
        size="sm"
        opacity={0.28}
        className="absolute -right-4 top-32"
      />

      {/* Editorial Content Container */}
      <div className="relative z-10 max-w-[390px] mx-auto flex flex-col items-center">
        
        {/* Issue Subtitle */}
        <div className="flex items-center gap-3 text-[10px] font-sans tracking-[0.3em] uppercase text-[#f4cf68] mb-3">
          <div className="w-6 h-[1px] bg-[#f4cf68]/40" />
          <span>{tagline ?? "PROLOGUE • THE OPENING"}</span>
          <div className="w-6 h-[1px] bg-[#f4cf68]/40" />
        </div>

        {/* Section Heading */}
        <h2 className="font-serif text-3xl sm:text-4xl text-white font-normal tracking-wide leading-tight mb-4 drop-shadow-[0_2px_10px_rgba(0,0,0,0.8)]">{salamTitle ?? (<>
          Holy Matrimony
        </>)}</h2>

        {/* Holy Scripture Quote Card */}
        <div className="relative my-3 px-6 py-5 border-y border-[#cfa866]/40 bg-[#111216]/60 backdrop-blur-md rounded-2xl max-w-[330px] shadow-xl">
          <p className="font-serif italic text-sm sm:text-[15px] text-[#f8f6f0]/95 leading-relaxed drop-shadow-sm">
            &ldquo;Demikianlah mereka bukan lagi dua, melainkan satu. Karena itu, apa yang telah dipersatukan Allah, tidak boleh diceraikan manusia.&rdquo;
          </p>
          <span className="block font-sans text-[11px] tracking-widest text-[#f4cf68] font-semibold mt-3 uppercase">
            Matius 19:6
          </span>
        </div>

        {/* Narrative Paragraph */}
        <p className="font-sans text-xs text-[#f8f6f0]/85 leading-relaxed max-w-[310px] mt-2 mb-6 drop-shadow-sm">{salamBody ?? "Dengan penuh rasa syukur dan sukacita atas berkat serta kasih karunia Tuhan, kami bermaksud mengundang Anda untuk menjadi saksi pengikrar janji suci kami."}</p>

        {/* Minimalist Monogram Seal */}
        <div className="flex items-center justify-center gap-3 text-[#cfa866]/70">
          <div className="w-12 h-[1px] bg-[#cfa866]/40" />
          <span className="font-serif text-sm tracking-widest text-[#f4cf68]">F &amp; H</span>
          <div className="w-12 h-[1px] bg-[#cfa866]/40" />
        </div>

      </div>
    </section>
  );
};
