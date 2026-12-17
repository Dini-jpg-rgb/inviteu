"use client";

import React, { useState, useRef, useEffect } from 'react';
import confetti from 'canvas-confetti';
import { MailOpen } from 'lucide-react';
import { JavaneseRoyalData } from '../types';
import {
  JavaneseKawungBg,
  JavaneseGununganCrest,
  JavaneseCornerCarving,
  JavaneseWayang,
} from './JavaneseOrnaments';

interface JavaneseCoverProps {
  data: JavaneseRoyalData;
  guestName: string;
  onOpen: () => void;
}

export const JavaneseCover: React.FC<JavaneseCoverProps> = ({ data, guestName, onOpen }) => {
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
        colors: ['#D4A656', '#ECC87E', '#F5EDE0', '#9A6E31', '#6E4722'],
      });
    } catch {}

    setIsExiting(true);
    setTimeout(() => {
      onOpen();
    }, 650);
  };

  return (
    <div
      className={`fixed lg:left-[calc(100%-430px)] inset-0 z-40 bg-[#170E0A] text-[#F5EDE0] flex flex-col justify-between p-6 overflow-hidden transition-all duration-700 ease-in-out ${
        isExiting ? 'opacity-0 -translate-y-8 pointer-events-none' : 'opacity-100 translate-y-0'
      }`}
    >
      {/* Ambient Video Background */}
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
          className="w-full h-full object-cover opacity-40 filter sepia-[0.2] brightness-75 scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#170E0A]/85 via-[#21150F]/65 to-[#170E0A]/95" />
      </div>

      <JavaneseKawungBg opacity={0.07} />

      {/* Kraton Corner Carvings */}
      <JavaneseCornerCarving position="top-left" className="absolute top-4 left-4" />
      <JavaneseCornerCarving position="top-right" className="absolute top-4 right-4" />
      <JavaneseCornerCarving position="bottom-left" className="absolute bottom-4 left-4" />
      <JavaneseCornerCarving position="bottom-right" className="absolute bottom-4 right-4" />
      <JavaneseWayang variant="left" size="sm" opacity={0.65} className="absolute left-3 bottom-0" />
      <JavaneseWayang variant="right" size="sm" opacity={0.65} className="absolute right-3 bottom-0" />

      <div className="relative z-20 pt-5 text-center">
        <span className="font-sans text-[10px] tracking-[0.35em] text-[#ECC87E] uppercase font-semibold">
          PAWIWAHAN AGUNG
        </span>
      </div>

      <div className="relative z-20 flex flex-col items-center text-center my-auto px-4">
        <JavaneseGununganCrest className="mb-4" />

        <h1 className="font-serif text-4xl sm:text-5xl text-[#F5EDE0] font-normal tracking-wide leading-tight mb-2 drop-shadow-md">
          {data.bride.nickname}
          <span className="font-serif italic text-3xl text-[#ECC87E] mx-2 font-light">&amp;</span>
          {data.groom.nickname}
        </h1>

        <p className="font-sans text-[11px] tracking-[0.25em] text-[#C9B59C] uppercase mb-8">
          {data.event.dateDisplay}
        </p>

        {/* Guest Card */}
        <div className="w-full max-w-[290px] bg-[#21150F]/85 backdrop-blur-md border border-[#D4A656]/40 rounded-2xl px-5 py-4 shadow-xl mb-6">
          <span className="block font-sans text-[9px] tracking-[0.25em] text-[#D4A656] uppercase font-semibold mb-1">
            Kepada Yth. Bapak/Ibu/Saudara/i
          </span>
          <span className="font-serif text-lg text-[#F5EDE0] font-semibold tracking-wide">
            {guestName}
          </span>
        </div>

        <button
          onClick={handleOpenClick}
          className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-gradient-to-r from-[#B8893A] via-[#ECC87E] to-[#B8893A] text-[#170E0A] font-sans text-xs font-bold tracking-[0.2em] uppercase shadow-[0_10px_25px_rgba(212,166,86,0.3)] hover:brightness-105 active:scale-95 transition-all cursor-pointer"
        >
          <MailOpen className="w-4 h-4" />
          <span>Buka Undangan</span>
        </button>
      </div>

      <div className="relative z-20 pb-4 px-16 text-center">
        <p className="font-serif italic text-[11px] leading-relaxed text-[#C9B59C]">
          &ldquo;Katresnan suci ingkang tansah kinanthi ing berkah.&rdquo;
        </p>
      </div>
    </div>
  );
};
