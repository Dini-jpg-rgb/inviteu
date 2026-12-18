"use client";

import React, { useState, useRef, useEffect } from 'react';
import confetti from 'canvas-confetti';
import { MailOpen } from 'lucide-react';
import { EmeraldGardenData } from '../types';
import { EmeraldCrest, EmeraldFoliage, EmeraldFireflies } from './EmeraldOrnaments';

interface EmeraldCoverProps {
  data: EmeraldGardenData;
  guestName: string;
  onOpen: () => void;
}

export const EmeraldCover: React.FC<EmeraldCoverProps> = ({ data, guestName, onOpen }) => {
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
        spread: 78,
        origin: { y: 0.65 },
        colors: ['#D4AF6A', '#E8C988', '#6EA082', '#F4F1EA', '#2C5443'],
      });
    } catch {}

    setIsExiting(true);
    setTimeout(() => {
      onOpen();
    }, 650);
  };

  return (
    <div
      className={`fixed lg:left-[calc(100%-430px)] inset-0 z-40 bg-[#0A1F18] text-[#F4F1EA] flex flex-col justify-between p-6 overflow-hidden transition-all duration-700 ease-in-out ${
        isExiting ? 'opacity-0 -translate-y-8 pointer-events-none' : 'opacity-100 translate-y-0'
      }`}
    >
      {/* Ambient Video Background with Deep Emerald Glasshouse Scrim */}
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
          className="w-full h-full object-cover opacity-45 filter brightness-75 saturate-[0.9] scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0A1F18]/85 via-[#0F2920]/60 to-[#0A1F18]/95" />
      </div>

      {/* Glasshouse Arch Frame */}
      <div className="absolute inset-4 border border-[#D4AF6A]/40 rounded-t-[130px] rounded-b-[28px] pointer-events-none z-10" />
      <div className="absolute inset-5.5 border border-[#D4AF6A]/15 rounded-t-[122px] rounded-b-[22px] pointer-events-none z-10" />

      <EmeraldFoliage variant="left" size="sm" opacity={0.72} className="absolute -left-4 top-14" />
      <EmeraldFoliage variant="right" size="sm" opacity={0.72} className="absolute -right-4 bottom-16" />
      <EmeraldFireflies />

      {/* Top Edition Label */}
      <div className="relative z-20 pt-5 text-center">
        <span className="font-sans text-[10px] tracking-[0.35em] text-[#E8C988] uppercase font-semibold">
          THE WEDDING OF
        </span>
      </div>

      {/* Center Names & Guest Card */}
      <div className="relative z-20 flex flex-col items-center text-center my-auto px-4">
        <EmeraldCrest className="mb-5" />

        <h1 className="font-serif text-4xl sm:text-5xl text-[#F4F1EA] font-normal tracking-wide leading-tight mb-2 drop-shadow-md">
          {data.bride.nickname}
          <span className="font-serif italic text-3xl text-[#E8C988] mx-2 font-light">&amp;</span>
          {data.groom.nickname}
        </h1>

        <p className="font-sans text-[11px] tracking-[0.25em] text-[#A7C4B5] uppercase mb-8">
          {data.event.dateDisplay}
        </p>

        {/* Guest Card */}
        <div className="w-full max-w-[290px] bg-[#0F2920]/80 backdrop-blur-md border border-[#D4AF6A]/40 rounded-2xl px-5 py-4 shadow-xl mb-6">
          <span className="block font-sans text-[9px] tracking-[0.25em] text-[#D4AF6A] uppercase font-semibold mb-1">
            Kepada Yth. Bapak/Ibu/Saudara/i
          </span>
          <span className="font-serif text-lg text-[#F4F1EA] font-semibold tracking-wide">
            {guestName}
          </span>
        </div>

        {/* Open Button */}
        <button
          onClick={handleOpenClick}
          className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-gradient-to-r from-[#C69F58] via-[#E8C988] to-[#C69F58] text-[#0A1F18] font-sans text-xs font-bold tracking-[0.2em] uppercase shadow-[0_10px_25px_rgba(212,175,106,0.3)] hover:brightness-105 active:scale-95 transition-all cursor-pointer"
        >
          <MailOpen className="w-4 h-4" />
          <span>Buka Undangan</span>
        </button>
      </div>

      {/* Bottom Note */}
      <div className="relative z-20 pb-3 text-center">
        <p className="font-serif italic text-xs text-[#A7C4B5]">
          &ldquo;Underneath the emerald canopy, two souls unite as one.&rdquo;
        </p>
      </div>
    </div>
  );
};
