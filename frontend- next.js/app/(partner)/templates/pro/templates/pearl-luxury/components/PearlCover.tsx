"use client";

import React, { useState, useRef, useEffect } from 'react';
import confetti from 'canvas-confetti';
import { MailOpen } from 'lucide-react';
import { PearlLuxuryData } from '../types';
import { PearlWaxSeal, PearlDove, PearlBotanical, PearlCornerFiligree } from './PearlOrnaments';

interface PearlCoverProps {
  data: PearlLuxuryData;
  guestName: string;
  onOpen: () => void;
}

export const PearlCover: React.FC<PearlCoverProps> = ({ data, guestName, onOpen }) => {
  const [isExiting, setIsExiting] = useState(false);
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
  }, []);

  const handleOpenClick = () => {
    try {
      confetti({
        particleCount: 85,
        spread: 75,
        origin: { y: 0.65 },
        colors: ['#B89352', '#E5D3B3', '#FAF7F2', '#F4D5CE', '#C9A66B'],
      });
    } catch {}

    setIsExiting(true);
    setTimeout(() => {
      onOpen();
    }, 650);
  };

  return (
    <div
      className={`fixed lg:left-[calc(100%-430px)] inset-0 z-40 bg-[#FAF7F2] text-[#2C2621] flex flex-col justify-between p-6 overflow-hidden transition-all duration-700 ease-in-out ${
        isExiting ? 'opacity-0 -translate-y-8 pointer-events-none' : 'opacity-100 translate-y-0'
      }`}
    >
      {/* Ambient Video Background with Soft Pearl Alabaster Veil */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        <video
          ref={videoRef}
          autoPlay
          loop
          muted
          playsInline
          onLoadedData={(e) => {
            e.currentTarget.playbackRate = 0.6;
          }}
          src="/assets/dea-juna/cover-video.mp4"
          className="w-full h-full object-cover opacity-35 filter saturate-[0.85] brightness-105 scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#FAF7F2]/85 via-[#FAF7F2]/65 to-[#FAF7F2]/95" />
      </div>

      {/* Double Hairline Cotton Stationery Border & Corner Filigree */}
      <div className="absolute inset-4 border border-[#B89352]/35 rounded-[30px] pointer-events-none z-10" />
      <div className="absolute inset-5.5 border border-[#B89352]/15 rounded-[24px] pointer-events-none z-10" />
      <PearlCornerFiligree position="top-left" className="absolute top-3.5 left-3.5 z-10 opacity-75" />
      <PearlCornerFiligree position="top-right" className="absolute top-3.5 right-3.5 z-10 opacity-75" />
      <PearlCornerFiligree position="bottom-left" className="absolute bottom-3.5 left-3.5 z-10 opacity-75" />
      <PearlCornerFiligree position="bottom-right" className="absolute bottom-3.5 right-3.5 z-10 opacity-75" />

      {/* Subtle Botanicals & Doves */}
      <PearlBotanical variant="left" size="sm" opacity={0.25} className="absolute -left-5 top-16" />
      <PearlBotanical variant="right" size="sm" opacity={0.25} className="absolute -right-5 bottom-20" />
      <PearlDove size="md" variant="fly-left" pose="olive" flip className="absolute top-12 right-6" />

      {/* Top Edition Label */}
      <div className="relative z-20 pt-4 text-center">
        <span className="font-sans text-[10px] tracking-[0.35em] text-[#9A783D] uppercase font-semibold">
          THE WEDDING OF
        </span>
      </div>

      {/* Center Monogram & Names */}
      <div className="relative z-20 flex flex-col items-center text-center my-auto px-4">
        <PearlWaxSeal className="mb-5" />

        <h1 className="font-serif text-4xl sm:text-5xl text-[#2C2621] font-normal tracking-wide leading-tight mb-2">
          {data.bride.nickname}
          <span className="font-serif italic text-3xl text-[#B89352] mx-2 font-light">&amp;</span>
          {data.groom.nickname}
        </h1>

        <p className="font-sans text-[11px] tracking-[0.25em] text-[#6E6459] uppercase mb-8">
          {data.event.dateDisplay}
        </p>

        {/* Guest Card */}
        <div className="w-full max-w-[290px] bg-white/80 backdrop-blur-md border border-[#B89352]/35 rounded-2xl px-5 py-4 shadow-[0_8px_24px_rgba(44,38,33,0.06)] mb-6">
          <span className="block font-sans text-[9px] tracking-[0.25em] text-[#9A783D] uppercase font-semibold mb-1">
            Kepada Yth. Bapak/Ibu/Saudara/i
          </span>
          <span className="font-serif text-lg text-[#2C2621] font-semibold tracking-wide">
            {guestName}
          </span>
        </div>

        {/* Open Invitation Button */}
        <button
          onClick={handleOpenClick}
          className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-gradient-to-r from-[#B89352] via-[#C9A66B] to-[#B89352] text-white font-sans text-xs font-semibold tracking-[0.2em] uppercase shadow-[0_10px_25px_rgba(184,147,82,0.35)] hover:brightness-105 active:scale-95 transition-all cursor-pointer"
        >
          <MailOpen className="w-4 h-4" />
          <span>Buka Undangan</span>
        </button>
      </div>

      {/* Bottom Note */}
      <div className="relative z-20 pb-3 text-center">
        <p className="font-serif italic text-xs text-[#6E6459]">
          &ldquo;With love &amp; gratitude, we invite you to celebrate with us.&rdquo;
        </p>
      </div>
    </div>
  );
};
