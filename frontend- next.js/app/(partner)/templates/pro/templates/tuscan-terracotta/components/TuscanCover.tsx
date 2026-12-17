"use client";

import React, { useState, useRef, useEffect } from 'react';
import { MailOpen } from 'lucide-react';
import confetti from 'canvas-confetti';
import { TuscanTerracottaData } from '../types';
import {
  TuscanPlasterBg,
  TuscanOliveCrest,
  TuscanCornerArch,
  TuscanOliveBranch,
} from './TuscanOrnaments';

interface TuscanCoverProps {
  data: TuscanTerracottaData;
  guestName: string;
  onOpen: () => void;
}

export const TuscanCover: React.FC<TuscanCoverProps> = ({ data, guestName, onOpen }) => {
  const [isExiting, setIsExiting] = useState(false);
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
  }, []);

  const handleOpenClick = () => {
    confetti({
      particleCount: 55,
      spread: 70,
      origin: { x: 0.78, y: 0.65 },
      colors: ['#C86242', '#E8B878', '#7A8A65', '#FAF5EE', '#A84A2E'],
    });
    setIsExiting(true);
    setTimeout(() => {
      onOpen();
    }, 650);
  };

  return (
    <div
      className={`fixed lg:left-[calc(100%-430px)] inset-0 z-40 bg-[#FAF5EE] text-[#2C1A12] flex flex-col justify-between p-6 overflow-hidden transition-all duration-700 ease-in-out ${
        isExiting ? 'opacity-0 -translate-y-8 pointer-events-none' : 'opacity-100 translate-y-0'
      }`}
    >
      {/* Warm Sunlit Video Background */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        <video
          ref={videoRef}
          autoPlay
          loop
          muted
          playsInline
          poster="/assets/dea-juna/cover-poster.jpg"
          onLoadedData={(e) => {
            e.currentTarget.playbackRate = 0.6;
          }}
          src="/assets/dea-juna/cover-video.mp4"
          className="w-full h-full object-cover opacity-75 filter sepia-[0.18] brightness-100 scale-105"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(250,245,238,0.62) 0%, rgba(243,232,220,0.42) 48%, rgba(250,245,238,0.72) 100%)',
          }}
        />
      </div>

      <TuscanPlasterBg opacity={0.1} />

      <TuscanCornerArch position="top-left" tone="terracotta" className="absolute top-4 left-4" />
      <TuscanCornerArch position="top-right" tone="terracotta" className="absolute top-4 right-4" />
      <TuscanCornerArch position="bottom-left" tone="terracotta" className="absolute bottom-4 left-4" />
      <TuscanCornerArch position="bottom-right" tone="terracotta" className="absolute bottom-4 right-4" />
      <TuscanOliveBranch variant="left" className="absolute left-2 bottom-10 opacity-85" />
      <TuscanOliveBranch variant="right" className="absolute right-2 bottom-10 opacity-85" />

      <div className="relative z-20 pt-5 text-center">
        <span className="font-sans text-[10px] tracking-[0.35em] text-[#A84A2E] uppercase font-semibold">
          GOLDEN HOUR VILLA
        </span>
      </div>

      <div className="relative z-20 flex flex-col items-center text-center my-auto px-4">
        <TuscanOliveCrest variant="light" className="mb-4" />

        <h1 className="font-serif text-4xl sm:text-5xl text-[#2C1A12] font-normal tracking-wide leading-tight mb-2 drop-shadow-[0_2px_12px_rgba(250,245,238,0.95)]">
          {data.bride.nickname}
          <span className="font-serif italic text-3xl text-[#A84A2E] mx-2 font-light">&amp;</span>
          {data.groom.nickname}
        </h1>

        <p className="font-sans text-[11px] tracking-[0.25em] text-[#5A3E30] font-semibold uppercase mb-8 drop-shadow-[0_1px_8px_rgba(250,245,238,0.95)]">
          {data.event.dateDisplay}
        </p>

        {/* Guest Card */}
        <div className="w-full max-w-[290px] bg-white/85 backdrop-blur-md border border-[#A84A2E]/30 rounded-2xl px-5 py-4 shadow-lg mb-6">
          <span className="block font-sans text-[9px] tracking-[0.25em] text-[#A84A2E] uppercase font-semibold mb-1">
            Kepada Yth. Bapak/Ibu/Saudara/i
          </span>
          <span className="font-serif text-lg text-[#2C1A12] font-semibold tracking-wide">
            {guestName}
          </span>
        </div>

        <button
          onClick={handleOpenClick}
          className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-gradient-to-r from-[#8C3B23] via-[#C86242] to-[#8C3B23] text-[#FAF5EE] font-sans text-xs font-bold tracking-[0.2em] uppercase shadow-[0_10px_25px_rgba(168,74,46,0.3)] hover:brightness-105 active:scale-95 transition-all cursor-pointer"
        >
          <MailOpen className="w-4 h-4" />
          <span>Buka Undangan</span>
        </button>
      </div>

      <div className="relative z-20 pb-3 text-center">
        <p className="font-serif italic text-xs text-[#6E4F3D]">
          &ldquo;Warm sunlight, olive vows, and a lifetime together.&rdquo;
        </p>
      </div>
    </div>
  );
};
