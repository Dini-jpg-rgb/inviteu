"use client";

import React, { useRef, useEffect } from 'react';

interface DeaJunaGreetingProps {
  tagline?: string;
  salamTitle?: string;
  salamBody?: string;
}

export const DeaJunaGreeting: React.FC<DeaJunaGreetingProps> = ({
  tagline = 'dalam Kasih Tuhan',
  salamTitle = 'Salam Sejahtera',
  salamBody = 'Dengan penuh rasa syukur atas kasih dan karunia Tuhan Yesus Kristus, kami bermaksud menyelenggarakan Pemberkatan Pernikahan putra-putri kami:',
}) => {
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

    // Ensure playback starts on user interaction if autoplay was initially restricted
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
    <section className="relative w-full min-h-[92vh] flex flex-col justify-end pt-56 pb-14 px-5 bg-[#1c0205] text-white overflow-hidden">
      
      {/* 0. Cinematic Ambient Video Background */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
        <video
          ref={videoRef}
          autoPlay
          loop
          muted
          playsInline
          src="/assets/dea-juna/greeting-video.mp4"
          className="w-full h-full object-cover opacity-85 filter saturate-100 brightness-100 scale-102"
        />

        {/* Neutral Balanced Scrim: Keeps the top open and clear for video, while providing contrast at the bottom for text */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#1c0205]/40 via-transparent to-[#1c0205]" />
        <div className="absolute bottom-0 left-0 right-0 h-96 bg-gradient-to-t from-[#1c0205] via-[#1c0205]/80 to-transparent" />
      </div>

      {/* ================= GREETING CONTENT (PLACED AT BOTTOM OF SECTION 1) ================= */}
      <div className="relative z-20 max-w-[390px] w-full mx-auto flex flex-col items-center">
        
        {/* Floating Butterfly near Greeting Header */}
        <div className="absolute -top-10 right-4 w-11 h-11 pointer-events-none z-30 animate-butterfly-hover drop-shadow-lg">
          <div className="w-full h-full animate-butterfly-flap">
            <img
              src="/assets/dea-juna/butterfly-1.png"
              alt="Crimson Butterfly"
              className="w-full h-full object-contain"
            />
          </div>
        </div>

        {/* 1. Welcoming Salam Section */}
        <div className="flex flex-col items-center text-center pt-2 mb-2">
          {/* Greeting Title in Champagne Gold */}
          <h2 className="font-serif text-3xl sm:text-[34px] text-[#f6e7c6] font-normal tracking-wide leading-tight drop-shadow-[0_4px_16px_rgba(0,0,0,0.9)] mb-2">
            {salamTitle}<br />
            <span className="text-2xl sm:text-[26px] italic text-[#e8cca0]">{tagline}</span>
          </h2>

          {/* Gold Diamond Divider */}
          <div className="flex items-center justify-center gap-3 my-3 w-full max-w-[240px]">
            <div className="h-[1px] flex-1 bg-gradient-to-r from-transparent to-[#c6a36a]" />
            <div className="w-2.5 h-2.5 rotate-45 border border-[#c6a36a] bg-[#8e1220] shadow-sm" />
            <div className="h-[1px] flex-1 bg-gradient-to-l from-transparent to-[#c6a36a]" />
          </div>

          {/* Welcoming Paragraph */}
          <p className="font-sans text-xs sm:text-[13px] text-white/95 leading-relaxed max-w-[320px] font-normal drop-shadow-[0_2px_12px_rgba(0,0,0,0.95)]">
            {salamBody}
          </p>
        </div>

      </div>

      {/* Seamless Soft Fade to Solid Burgundy Background (#1c0205) */}
      <div className="absolute bottom-0 left-0 right-0 h-24 pointer-events-none z-10 bg-gradient-to-b from-transparent to-[#1c0205]" />
    </section>
  );
};
