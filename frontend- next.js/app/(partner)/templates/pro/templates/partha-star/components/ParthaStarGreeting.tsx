"use client";

import React, { useRef, useEffect, useState } from 'react';
import { BalineseWaveDivider, FrangipaniIcon, NauticalWheelIcon } from './ParthaStarIcons';

interface ParthaStarGreetingProps {
  onPlayVideo?: () => void;
  tagline?: string;
  salamTitle?: string;
  coupleTitle?: string;
  salamBody?: string;
}

export const ParthaStarGreeting: React.FC<ParthaStarGreetingProps> = ({
  tagline = 'Om Swastyastu',
  salamTitle = 'Pawiwahan & Resepsi',
  coupleTitle = 'Partha & Star',
  salamBody = 'Atas Asung Kertha Wara Nugraha Ida Sang Hyang Widhi Wasa / Tuhan Yang Maha Esa, perkenankan kami mengundang Bapak/Ibu/Saudara/i untuk menghadiri dan memberikan doa restu pada upacara pernikahan putra-putri kami:',
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isVideoPlaying, setIsVideoPlaying] = useState(true);

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.defaultMuted = true;
      videoRef.current.muted = true;
      videoRef.current.playbackRate = 0.6;
      videoRef.current
        .play()
        .then(() => {
          if (videoRef.current) videoRef.current.playbackRate = 0.6;
          setIsVideoPlaying(true);
        })
        .catch(() => setIsVideoPlaying(false));
    }
  }, []);

  const toggleVideoPlay = () => {
    if (!videoRef.current) return;
    if (videoRef.current.paused) {
      videoRef.current.play();
      setIsVideoPlaying(true);
    } else {
      videoRef.current.pause();
      setIsVideoPlaying(false);
    }
  };

  return (
    <section id="greeting" className="relative w-full min-h-[92vh] flex flex-col justify-end pt-52 pb-14 px-5 bg-[#07131e] text-white overflow-hidden">
      
      {/* ================= BACKGROUND VIDEO 2 (PIRATE SHIP ON DECK) ================= */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
        <video
          ref={videoRef}
          src="/assets/partha-star/greeting-video.mp4"
          poster="/assets/partha-star/greeting-poster.jpg"
          autoPlay
          loop
          muted
          playsInline
          onLoadedData={() => {
            if (videoRef.current) videoRef.current.playbackRate = 0.6;
          }}
          onPlay={() => {
            if (videoRef.current) videoRef.current.playbackRate = 0.6;
          }}
          className="w-full h-full object-cover scale-[1.05] transition-opacity duration-700 opacity-80"
        />

        {/* Cinematic Ocean Gradient Scrim */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#07131e]/50 via-[#07131e]/30 to-[#07131e]" />
        <div className="absolute bottom-0 left-0 right-0 h-[420px] bg-gradient-to-t from-[#07131e] via-[#07131e]/90 to-transparent" />
      </div>

      {/* Floating Frangipani Petals */}
      <div className="absolute top-16 right-5 w-8 h-8 opacity-75 animate-petal-drift-2 pointer-events-none z-10">
        <FrangipaniIcon className="w-full h-full drop-shadow-md" />
      </div>
      <div className="absolute top-36 left-4 w-7 h-7 opacity-70 animate-petal-drift-1 pointer-events-none z-10">
        <FrangipaniIcon className="w-full h-full drop-shadow-md" />
      </div>

      {/* Play/Pause subtle badge */}
      <button
        onClick={toggleVideoPlay}
        className="absolute top-6 right-5 z-20 flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/40 backdrop-blur-md border border-[#cfa866]/40 text-[#f4cf68] text-[11px] font-sans tracking-wider hover:bg-black/60 transition-all cursor-pointer shadow-lg"
      >
        <NauticalWheelIcon className={`w-3.5 h-3.5 ${isVideoPlaying ? 'animate-spin' : ''}`} style={{ animationDuration: '8s' }} />
        <span>{isVideoPlaying ? 'Live Deck' : 'Paused'}</span>
      </button>

      {/* ================= GREETING CONTENT (BALINESE BLESSING) ================= */}
      <div className="relative z-20 max-w-[390px] w-full mx-auto flex flex-col items-center text-center">
        
        {/* Sacred Sanskrit / Balinese Om Swastyastu */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[#cfa866]/40 bg-[#0d233a]/80 backdrop-blur-md text-[#f4cf68] font-sans text-[11px] tracking-[0.25em] uppercase font-semibold mb-3 shadow-lg">
          <span>{tagline}</span>
        </div>

        {/* Narrative Title */}
        <h2 className="font-serif text-3xl sm:text-4xl text-white font-normal tracking-wide leading-tight drop-shadow-[0_4px_16px_rgba(0,0,0,0.9)] mb-2">
          {salamTitle}<br />
          <span className="text-2xl sm:text-3xl italic text-[#f4cf68]">{coupleTitle}</span>
        </h2>

        {/* Balinese Wave Gold Divider */}
        <div className="my-3 w-full max-w-[220px]">
          <BalineseWaveDivider className="w-full h-5 text-[#cfa866]" />
        </div>

        {/* Blessing Narrative */}
        <p className="font-sans text-xs sm:text-[13px] text-[#fbf8f3]/90 leading-relaxed max-w-[330px] font-normal drop-shadow-[0_2px_12px_rgba(0,0,0,0.95)]">
          {salamBody}
        </p>

        {/* Coastal Compass Ornament */}
        <div className="mt-5 flex items-center justify-center gap-2 text-[#cfa866]/60">
          <div className="w-12 h-[1px] bg-gradient-to-r from-transparent to-[#cfa866]/60" />
          <NauticalWheelIcon className="w-4 h-4 text-[#cfa866]" />
          <div className="w-12 h-[1px] bg-gradient-to-l from-transparent to-[#cfa866]/60" />
        </div>

      </div>

      {/* Bottom Soft Fade */}
      <div className="absolute bottom-0 left-0 right-0 h-16 pointer-events-none z-10 bg-gradient-to-b from-transparent to-[#07131e]" />
    </section>
  );
};
