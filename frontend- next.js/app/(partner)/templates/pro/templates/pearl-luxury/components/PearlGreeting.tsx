"use client";

import React, { useRef, useEffect } from 'react';
import { PearlBotanical, PearlDove } from './PearlOrnaments';

interface PearlGreetingProps {
  tagline?: string;
  salamTitle?: string;
  salamBody?: string;
}

export const PearlGreeting: React.FC<PearlGreetingProps> = ({ tagline, salamTitle, salamBody }) => {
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

    const handleInteraction = () => {
      playVideo();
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
      className="relative w-full min-h-[94vh] flex flex-col justify-end pt-56 pb-16 px-6 bg-[#FAF7F2] text-[#2C2621] overflow-hidden text-center z-10"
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
          poster="/assets/dea-juna/cover-poster.jpg"
          src="/assets/dea-juna/greeting-video.mp4"
          className="w-full h-full object-cover opacity-90 filter brightness-100 saturate-[0.95] scale-105"
        />
        {/* Balanced Pearl Scrim: Keeps top ~50% open so the video plays clearly, while bottom smoothly rises into Alabaster Pearl for sharp heading & verse contrast */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#FAF7F2]/20 via-transparent to-[#FAF7F2]" />
        <div className="absolute bottom-0 left-0 right-0 h-[470px] bg-gradient-to-t from-[#FAF7F2] via-[#FAF7F2]/95 via-55% to-transparent" />
      </div>

      {/* Delicate Botanicals & Dove */}
      <PearlBotanical variant="left" size="sm" opacity={0.28} className="absolute -left-2 top-24" />
      <PearlDove size="md" variant="fly-left" pose="soaring" className="absolute top-14 right-6" />

      <div className="relative z-10 max-w-[380px] mx-auto flex flex-col items-center">
        {/* Subtitle */}
        <div className="inline-flex items-center gap-2.5 px-3.5 py-1 rounded-full bg-white/85 backdrop-blur-sm border border-[#B89352]/30 text-[10px] font-sans tracking-[0.25em] uppercase text-[#9A783D] font-semibold mb-3 shadow-xs">
          <span>{tagline ?? "PROLOGUE • HOLY MATRIMONY"}</span>
        </div>

        <h2 className="font-serif text-3xl sm:text-4xl text-[#2C2621] font-normal tracking-wide leading-tight mb-5 drop-shadow-[0_1px_10px_rgba(250,247,242,0.95)]">{salamTitle ?? (<>
          Janji Suci Abadi
        </>)}</h2>

        {/* Scripture Quote Card */}
        <div className="relative my-2 px-6 py-5 border border-[#B89352]/35 bg-white/85 backdrop-blur-md rounded-3xl max-w-[330px] shadow-[0_10px_30px_rgba(44,38,33,0.06)]">
          <p className="font-serif italic text-sm sm:text-[15px] text-[#2C2621]/90 leading-relaxed">
            &ldquo;Demikianlah mereka bukan lagi dua, melainkan satu. Karena itu, apa yang telah dipersatukan Allah, tidak boleh diceraikan manusia.&rdquo;
          </p>
          <span className="block font-sans text-[11px] tracking-[0.25em] text-[#9A783D] font-semibold mt-3 uppercase">
            Matius 19:6
          </span>
        </div>

        <p className="font-sans text-xs text-[#6E6459] leading-relaxed max-w-[305px] mt-5 mb-6">{salamBody ?? "Dengan penuh rasa syukur atas berkat serta kasih karunia Tuhan, kami mengundang Anda untuk menjadi saksi pengikrar janji suci kami."}</p>

        {/* Minimalist Monogram */}
        <div className="flex items-center justify-center gap-3 text-[#B89352]">
          <div className="w-12 h-[1px] bg-[#B89352]/40" />
          <span className="font-serif italic text-base tracking-widest text-[#9A783D]">F &amp; H</span>
          <div className="w-12 h-[1px] bg-[#B89352]/40" />
        </div>
      </div>
    </section>
  );
};
