"use client";

import React, { useState, useRef, useEffect } from 'react';
import { MailOpen } from 'lucide-react';
import confetti from 'canvas-confetti';
import { SakuraKyotoData } from '../types';
import {
  SakuraSeigaihaBg,
  SakuraHankoCrest,
  SakuraCornerKintsugi,
  SakuraBranch,
} from './SakuraOrnaments';

interface SakuraCoverProps {
  data: SakuraKyotoData;
  guestName: string;
  onOpen: () => void;
}

export const SakuraCover: React.FC<SakuraCoverProps> = ({ data, guestName, onOpen }) => {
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
      colors: ['#F4B8C4', '#FCE4EC', '#B8333B', '#EAD0A2', '#FDF8F5'],
    });
    setIsExiting(true);
    setTimeout(() => {
      onOpen();
    }, 650);
  };

  return (
    <div
      className={`fixed lg:left-[calc(100%-430px)] inset-0 z-40 bg-[#FDF8F5] text-[#2B1B20] flex flex-col justify-between p-6 overflow-hidden transition-all duration-700 ease-in-out ${
        isExiting ? 'opacity-0 -translate-y-8 pointer-events-none' : 'opacity-100 translate-y-0'
      }`}
    >
      {/* Clear Cinematic Ivory Silk Video Backdrop */}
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
          className="w-full h-full object-cover opacity-75 filter saturate-[0.9] brightness-100 scale-105"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(253,248,245,0.62) 0%, rgba(248,236,235,0.42) 48%, rgba(253,248,245,0.72) 100%)',
          }}
        />
      </div>

      <SakuraSeigaihaBg opacity={0.1} tone="blush" />

      <SakuraCornerKintsugi position="top-left" tone="vermilion" className="absolute top-4 left-4" />
      <SakuraCornerKintsugi position="top-right" tone="vermilion" className="absolute top-4 right-4" />
      <SakuraCornerKintsugi position="bottom-left" tone="vermilion" className="absolute bottom-4 left-4" />
      <SakuraCornerKintsugi position="bottom-right" tone="vermilion" className="absolute bottom-4 right-4" />
      <SakuraBranch variant="left" className="absolute left-1 bottom-10 opacity-90" />
      <SakuraBranch variant="right" className="absolute right-1 bottom-10 opacity-90" />

      <div className="relative z-20 pt-5 text-center">
        <span className="font-sans text-[10px] tracking-[0.35em] text-[#B8333B] uppercase font-semibold">
          SAKURA KYOTO SILK
        </span>
      </div>

      <div className="relative z-20 flex flex-col items-center text-center my-auto px-4">
        <SakuraHankoCrest variant="light" className="mb-4" />

        <h1 className="font-serif text-4xl sm:text-5xl text-[#2B1B20] font-normal tracking-wide leading-tight mb-2 drop-shadow-[0_2px_12px_rgba(253,248,245,0.95)]">
          {data.bride.nickname}
          <span className="font-serif italic text-3xl text-[#B8333B] mx-2 font-light">&amp;</span>
          {data.groom.nickname}
        </h1>

        <p className="font-sans text-[11px] tracking-[0.25em] text-[#5E3E45] font-semibold uppercase mb-8 drop-shadow-[0_1px_8px_rgba(253,248,245,0.95)]">
          {data.event.dateDisplay}
        </p>

        {/* Guest Card */}
        <div className="w-full max-w-[290px] bg-white/90 backdrop-blur-md border border-[#B8333B]/30 rounded-2xl px-5 py-4 shadow-lg mb-6">
          <span className="block font-sans text-[9px] tracking-[0.25em] text-[#B8333B] uppercase font-semibold mb-1">
            Kepada Yth. Bapak/Ibu/Saudara/i
          </span>
          <span className="font-serif text-lg text-[#2B1B20] font-semibold tracking-wide">
            {guestName}
          </span>
        </div>

        <button
          onClick={handleOpenClick}
          className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-gradient-to-r from-[#96232B] via-[#C8434B] to-[#96232B] text-[#FDF8F5] font-sans text-xs font-bold tracking-[0.2em] uppercase shadow-[0_10px_25px_rgba(184,51,59,0.3)] hover:brightness-105 active:scale-95 transition-all cursor-pointer"
        >
          <MailOpen className="w-4 h-4" />
          <span>Buka Undangan</span>
        </button>
      </div>

      <div className="relative z-20 pb-3 text-center">
        <p className="font-serif italic text-xs text-[#7A545C]">
          &ldquo;Spring blossoms fade, yet our vow endures forever.&rdquo;
        </p>
      </div>
    </div>
  );
};
