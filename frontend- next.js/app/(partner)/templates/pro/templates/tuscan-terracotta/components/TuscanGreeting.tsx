"use client";

import React, { useRef, useEffect } from 'react';
import { TuscanPlasterBg, TuscanDivider, TuscanOliveBranch } from './TuscanOrnaments';
import { TuscanReveal } from './TuscanReveal';

interface TuscanGreetingProps {
  tagline?: string;
  salamTitle?: string;
  salamBody?: string;
}

export const TuscanGreeting: React.FC<TuscanGreetingProps> = ({ tagline, salamTitle, salamBody }) => {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const playVideo = () => {
      if (videoRef.current) {
        videoRef.current.defaultMuted = true;
        videoRef.current.muted = true;
        videoRef.current.playbackRate = 0.6;
        videoRef.current.play().catch(() => {});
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
      className="relative w-full min-h-[94vh] flex flex-col justify-end pt-56 pb-16 px-6 bg-[#2C1A12] text-[#FAF5EE] overflow-hidden text-center z-10"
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
          className="w-full h-full object-cover opacity-85 filter sepia-[0.18] saturate-[1.05] brightness-95 scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#2C1A12]/35 via-transparent to-[#2C1A12]" />
        <div className="absolute bottom-0 left-0 right-0 h-[430px] bg-gradient-to-t from-[#2C1A12] via-[#2C1A12]/90 via-50% to-transparent" />
      </div>

      <TuscanPlasterBg opacity={0.08} />
      <TuscanOliveBranch variant="left" className="absolute left-1 bottom-2 opacity-75" />
      <TuscanOliveBranch variant="right" className="absolute right-1 bottom-2 opacity-75" />

      <TuscanReveal className="relative z-10 max-w-[380px] mx-auto flex flex-col items-center">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-[#E8B878]/40 bg-[#3B2117]/85 backdrop-blur-md text-[10px] font-sans tracking-[0.25em] uppercase text-[#F6DFB8] font-semibold mb-3 shadow-sm">
          <span>{tagline ?? "PROLOGUE • HOLY MATRIMONY"}</span>
        </div>

        <h2 className="font-serif text-3xl sm:text-4xl text-[#FAF5EE] font-normal tracking-wide leading-tight mb-4 drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)]">{salamTitle ?? (<>
          Janji Suci Abadi
        </>)}</h2>

        <div className="relative my-2 px-6 py-5 border border-[#E8B878]/35 bg-[#3B2117]/85 backdrop-blur-md rounded-3xl max-w-[330px] shadow-xl">
          <p className="font-serif italic text-sm sm:text-[15px] text-[#FAF5EE]/95 leading-relaxed">
            &ldquo;Demikianlah mereka bukan lagi dua, melainkan satu. Karena itu, apa yang telah dipersatukan Allah, tidak boleh diceraikan manusia.&rdquo;
          </p>
          <span className="block font-sans text-[11px] tracking-[0.25em] text-[#E8B878] font-semibold mt-3 uppercase">
            Matius 19:6
          </span>
        </div>

        <p className="font-sans text-xs text-[#E5CFC0] leading-relaxed max-w-[305px] mt-5 mb-6">{salamBody ?? "Dengan memohon rahmat dan berkat Tuhan Yang Maha Esa, kami bermaksud mengundang Bapak/Ibu/Saudara/i untuk menghadiri upacara pernikahan putra-putri kami."}</p>

        <TuscanDivider tone="brass" />
      </TuscanReveal>
    </section>
  );
};
