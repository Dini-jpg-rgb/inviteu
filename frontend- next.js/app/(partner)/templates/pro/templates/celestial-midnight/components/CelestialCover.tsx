"use client";

import React, { useState, useRef, useEffect } from 'react';
import confetti from 'canvas-confetti';
import { MailOpen } from 'lucide-react';
import { CelestialMidnightData } from '../types';
import {
  CelestialStarfieldBg,
  CelestialMoonCrest,
  CelestialCornerFrame,
  CelestialConstellation,
} from './CelestialOrnaments';

interface CelestialCoverProps {
  data: CelestialMidnightData;
  guestName: string;
  onOpen: () => void;
}

export const CelestialCover: React.FC<CelestialCoverProps> = ({ data, guestName, onOpen }) => {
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
        colors: ['#F8FAFC', '#CBD5E1', '#7DD3FC', '#38BDF8', '#1E3A8A'],
      });
    } catch {}

    setIsExiting(true);
    setTimeout(() => {
      onOpen();
    }, 650);
  };

  return (
    <div
      className={`fixed lg:left-[calc(100%-430px)] inset-0 z-40 bg-[#070B19] text-[#F8FAFC] flex flex-col justify-between p-6 overflow-hidden transition-all duration-700 ease-in-out ${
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
          className="w-full h-full object-cover opacity-40 filter saturate-[0.7] brightness-75 scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#070B19]/88 via-[#0D152E]/65 to-[#070B19]/95" />
      </div>

      <CelestialStarfieldBg opacity={0.28} />

      <CelestialCornerFrame position="top-left" className="absolute top-4 left-4" />
      <CelestialCornerFrame position="top-right" className="absolute top-4 right-4" />
      <CelestialCornerFrame position="bottom-left" className="absolute bottom-4 left-4" />
      <CelestialCornerFrame position="bottom-right" className="absolute bottom-4 right-4" />
      <CelestialConstellation variant="left" className="absolute left-2 bottom-12 opacity-65" />
      <CelestialConstellation variant="right" className="absolute right-2 bottom-12 opacity-65" />

      <div className="relative z-20 pt-5 text-center">
        <span className="font-sans text-[10px] tracking-[0.35em] text-[#E2E8F0] uppercase font-semibold">
          MIDNIGHT STARLIGHT GALA
        </span>
      </div>

      <div className="relative z-20 flex flex-col items-center text-center my-auto px-4">
        <CelestialMoonCrest className="mb-4" />

        <h1 className="font-serif text-4xl sm:text-5xl text-[#F8FAFC] font-normal tracking-wide leading-tight mb-2 drop-shadow-md">
          {data.bride.nickname}
          <span className="font-serif italic text-3xl text-[#CBD5E1] mx-2 font-light">&amp;</span>
          {data.groom.nickname}
        </h1>

        <p className="font-sans text-[11px] tracking-[0.25em] text-[#94A3B8] uppercase mb-8">
          {data.event.dateDisplay}
        </p>

        {/* Guest Card */}
        <div className="w-full max-w-[290px] bg-[#0D152E]/85 backdrop-blur-md border border-[#CBD5E1]/35 rounded-2xl px-5 py-4 shadow-xl mb-6">
          <span className="block font-sans text-[9px] tracking-[0.25em] text-[#CBD5E1] uppercase font-semibold mb-1">
            Kepada Yth. Bapak/Ibu/Saudara/i
          </span>
          <span className="font-serif text-lg text-[#F8FAFC] font-semibold tracking-wide">
            {guestName}
          </span>
        </div>

        <button
          onClick={handleOpenClick}
          className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-gradient-to-r from-[#94A3B8] via-[#F1F5F9] to-[#94A3B8] text-[#070B19] font-sans text-xs font-bold tracking-[0.2em] uppercase shadow-[0_10px_25px_rgba(203,213,225,0.28)] hover:brightness-105 active:scale-95 transition-all cursor-pointer"
        >
          <MailOpen className="w-4 h-4" />
          <span>Buka Undangan</span>
        </button>
      </div>

      <div className="relative z-20 pb-3 text-center">
        <p className="font-serif italic text-xs text-[#94A3B8]">
          &ldquo;Written in the stars, united forever in grace.&rdquo;
        </p>
      </div>
    </div>
  );
};
