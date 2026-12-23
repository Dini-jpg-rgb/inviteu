"use client";

import React, { useState, useRef, useEffect } from 'react';
import { MailOpen } from 'lucide-react';
import confetti from 'canvas-confetti';
import { BatakUlosData } from '../types';
import {
  BatakUlosBg,
  BatakBolonCrest,
  BatakGorgaCorner,
  BatakUlosAccent,
} from './BatakOrnaments';

interface BatakCoverProps {
  data: BatakUlosData;
  guestName: string;
  onOpen: () => void;
}

export const BatakCover: React.FC<BatakCoverProps> = ({ data, guestName, onOpen }) => {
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
      colors: ['#A62833', '#ECC986', '#D4A459', '#F9F4EE', '#6E1820'],
    });
    setIsExiting(true);
    setTimeout(() => {
      onOpen();
    }, 650);
  };

  return (
    <div
      className={`fixed lg:left-[calc(100%-430px)] inset-0 z-40 bg-[#141111] text-[#F9F4EE] flex flex-col justify-between p-6 overflow-hidden transition-all duration-700 ease-in-out ${
        isExiting ? 'opacity-0 -translate-y-8 pointer-events-none' : 'opacity-100 translate-y-0'
      }`}
    >
      {/* Clear Cinematic Video Background with Balanced Ebony-Maroon Scrim */}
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
          className="w-full h-full object-cover opacity-70 filter brightness-90 scale-105"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(20,17,17,0.74) 0%, rgba(43,18,22,0.52) 48%, rgba(20,17,17,0.84) 100%)',
          }}
        />
      </div>

      <BatakUlosBg opacity={0.11} tone="gold" />

      <BatakGorgaCorner position="top-left" tone="gold" className="absolute top-4 left-4" />
      <BatakGorgaCorner position="top-right" tone="gold" className="absolute top-4 right-4" />
      <BatakGorgaCorner position="bottom-left" tone="gold" className="absolute bottom-4 left-4" />
      <BatakGorgaCorner position="bottom-right" tone="gold" className="absolute bottom-4 right-4" />
      <BatakUlosAccent variant="left" className="absolute left-3 bottom-12 opacity-80" />
      <BatakUlosAccent variant="right" className="absolute right-3 bottom-12 opacity-80" />

      <div className="relative z-20 pt-5 text-center">
        <span className="font-sans text-[10px] tracking-[0.35em] text-[#ECC986] uppercase font-semibold">
          HORAS • ULAON UNJUK
        </span>
      </div>

      <div className="relative z-20 flex flex-col items-center text-center my-auto px-4">
        <BatakBolonCrest variant="dark" className="mb-4" />

        <h1 className="font-serif text-4xl sm:text-5xl text-[#F9F4EE] font-normal tracking-wide leading-tight mb-2 drop-shadow-md">
          {data.bride.nickname}
          <span className="font-serif italic text-3xl text-[#ECC986] mx-2 font-light">&amp;</span>
          {data.groom.nickname}
        </h1>

        <p className="font-sans text-[11px] tracking-[0.25em] text-[#E8D5C4] uppercase mb-8">
          {data.event.dateDisplay}
        </p>

        {/* Guest Card */}
        <div className="w-full max-w-[290px] bg-[#2B1216]/90 backdrop-blur-md border border-[#ECC986]/45 rounded-2xl px-5 py-4 shadow-xl mb-6">
          <span className="block font-sans text-[9px] tracking-[0.25em] text-[#ECC986] uppercase font-semibold mb-1">
            Kepada Yth. Bapak/Ibu/Saudara/i
          </span>
          <span className="font-serif text-lg text-[#F9F4EE] font-semibold tracking-wide">
            {guestName}
          </span>
        </div>

        <button
          onClick={handleOpenClick}
          className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-gradient-to-r from-[#B8893A] via-[#ECC986] to-[#B8893A] text-[#141111] font-sans text-xs font-bold tracking-[0.2em] uppercase shadow-[0_10px_25px_rgba(212,164,89,0.3)] hover:brightness-105 active:scale-95 transition-all cursor-pointer"
        >
          <MailOpen className="w-4 h-4" />
          <span>Buka Undangan</span>
        </button>
      </div>

      <div className="relative z-20 pb-3 text-center">
        <p className="font-serif italic text-xs text-[#E8D5C4]">
          &ldquo;Sai gabe ma jala horas, dipasupasu Tuhan.&rdquo;
        </p>
      </div>
    </div>
  );
};
