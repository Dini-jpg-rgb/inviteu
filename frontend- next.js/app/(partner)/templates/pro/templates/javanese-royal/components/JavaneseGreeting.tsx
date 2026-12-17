"use client";

import React, { useRef, useEffect } from 'react';
import { JavaneseKawungBg, JavaneseDivider, JavaneseWayang } from './JavaneseOrnaments';

interface JavaneseGreetingProps {
  tagline?: string;
  salamTitle?: string;
  salamBody?: string;
}

export const JavaneseGreeting: React.FC<JavaneseGreetingProps> = ({ tagline, salamTitle, salamBody }) => {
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
      className="relative w-full min-h-[94vh] flex flex-col justify-end pt-56 pb-16 px-6 bg-[#170E0A] text-[#F5EDE0] overflow-hidden text-center z-10"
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
          className="w-full h-full object-cover opacity-85 filter sepia-[0.15] brightness-95 scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#170E0A]/35 via-transparent to-[#170E0A]" />
        <div className="absolute bottom-0 left-0 right-0 h-[430px] bg-gradient-to-t from-[#170E0A] via-[#170E0A]/90 via-50% to-transparent" />
      </div>

      <JavaneseKawungBg opacity={0.04} />
      <JavaneseWayang variant="left" size="sm" opacity={0.45} className="absolute left-2 bottom-0" />
      <JavaneseWayang variant="right" size="sm" opacity={0.45} className="absolute right-2 bottom-0" />

      <div className="relative z-10 max-w-[380px] mx-auto flex flex-col items-center">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-[#D4A656]/40 bg-[#21150F]/85 backdrop-blur-md text-[10px] font-sans tracking-[0.25em] uppercase text-[#ECC87E] font-semibold mb-3 shadow-sm">
          <span>{tagline ?? "PROLOGUE • HOLY MATRIMONY"}</span>
        </div>

        <h2 className="font-serif text-3xl sm:text-4xl text-[#F5EDE0] font-normal tracking-wide leading-tight mb-4 drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)]">{salamTitle ?? (<>
          Janji Suci Abadi
        </>)}</h2>

        <div className="relative my-2 px-6 py-5 border border-[#D4A656]/35 bg-[#21150F]/85 backdrop-blur-md rounded-3xl max-w-[330px] shadow-xl">
          <p className="font-serif italic text-sm sm:text-[15px] text-[#F5EDE0]/95 leading-relaxed">
            &ldquo;Demikianlah mereka bukan lagi dua, melainkan satu. Karena itu, apa yang telah dipersatukan Allah, tidak boleh diceraikan manusia.&rdquo;
          </p>
          <span className="block font-sans text-[11px] tracking-[0.25em] text-[#ECC87E] font-semibold mt-3 uppercase">
            Matius 19:6
          </span>
        </div>

        <p className="font-sans text-xs text-[#C9B59C] leading-relaxed max-w-[305px] mt-5 mb-6">{salamBody ?? "Dengan memohon rahmat dan berkat Tuhan Yang Maha Esa, kami bermaksud mengundang Bapak/Ibu/Saudara/i untuk menghadiri upacara pernikahan putra-putri kami."}</p>

        <JavaneseDivider />
      </div>
    </section>
  );
};
