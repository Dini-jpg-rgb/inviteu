"use client";

import React, { useRef, useEffect } from 'react';
import { EmeraldFoliage, EmeraldFireflies } from './EmeraldOrnaments';

interface EmeraldGreetingProps {
  tagline?: string;
  salamTitle?: string;
  salamBody?: string;
}

export const EmeraldGreeting: React.FC<EmeraldGreetingProps> = ({ tagline, salamTitle, salamBody }) => {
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
      className="relative w-full min-h-[94vh] flex flex-col justify-end pt-56 pb-16 px-6 bg-[#0A1F18] text-[#F4F1EA] overflow-hidden text-center z-10"
    >
      {/* Clear Cinematic Altar Video Background */}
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
          className="w-full h-full object-cover opacity-85 filter brightness-95 scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0A1F18]/35 via-transparent to-[#0A1F18]" />
        <div className="absolute bottom-0 left-0 right-0 h-[430px] bg-gradient-to-t from-[#0A1F18] via-[#0A1F18]/90 via-50% to-transparent" />
      </div>

      <EmeraldFoliage variant="left" size="sm" opacity={0.7} className="absolute -left-4 top-20" />
      <EmeraldFireflies />

      <div className="relative z-10 max-w-[380px] mx-auto flex flex-col items-center">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-[#D4AF6A]/40 bg-[#0F2920]/80 backdrop-blur-md text-[10px] font-sans tracking-[0.25em] uppercase text-[#E8C988] font-semibold mb-3 shadow-sm">
          <span>{tagline ?? "PROLOGUE • HOLY MATRIMONY"}</span>
        </div>

        <h2 className="font-serif text-3xl sm:text-4xl text-[#F4F1EA] font-normal tracking-wide leading-tight mb-4 drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)]">{salamTitle ?? (<>
          Janji Suci Abadi
        </>)}</h2>

        <div className="relative my-2 px-6 py-5 border border-[#D4AF6A]/35 bg-[#0F2920]/80 backdrop-blur-md rounded-3xl max-w-[330px] shadow-xl">
          <p className="font-serif italic text-sm sm:text-[15px] text-[#F4F1EA]/95 leading-relaxed">
            &ldquo;Demikianlah mereka bukan lagi dua, melainkan satu. Karena itu, apa yang telah dipersatukan Allah, tidak boleh diceraikan manusia.&rdquo;
          </p>
          <span className="block font-sans text-[11px] tracking-[0.25em] text-[#E8C988] font-semibold mt-3 uppercase">
            Matius 19:6
          </span>
        </div>

        <p className="font-sans text-xs text-[#A7C4B5] leading-relaxed max-w-[305px] mt-5 mb-6">{salamBody ?? "Dengan penuh rasa syukur atas berkat serta kasih karunia Tuhan, kami mengundang Anda untuk menjadi saksi pengikrar janji suci kami."}</p>

        <div className="flex items-center justify-center gap-3 text-[#D4AF6A]">
          <div className="w-12 h-[1px] bg-[#D4AF6A]/40" />
          <span className="font-serif italic text-base tracking-widest text-[#E8C988]">F &amp; H</span>
          <div className="w-12 h-[1px] bg-[#D4AF6A]/40" />
        </div>
      </div>
    </section>
  );
};
