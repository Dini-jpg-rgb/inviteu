"use client";

import React, { useState, useRef, useEffect } from 'react';
import confetti from 'canvas-confetti';
import { Mail } from 'lucide-react';
import { ChineseImperialData } from '../types';
import {
  ChineseLatticeBg,
  ChineseLatticeCorner,
  ShuangxiMedallion,
  ChineseCloudDivider,
  ChineseLanternAccent,
} from './ChineseOrnaments';

interface ChineseCoverProps {
  data: ChineseImperialData;
  guestName: string;
  onOpen: () => void;
}

export const ChineseCover: React.FC<ChineseCoverProps> = ({ data, guestName, onOpen }) => {
  const [isOpening, setIsOpening] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.defaultMuted = true;
      videoRef.current.muted = true;
      videoRef.current.playbackRate = 0.6;
      videoRef.current.play().catch(() => {});
    }
  }, []);

  const handleOpen = () => {
    try {
      confetti({
        particleCount: 85,
        spread: 75,
        origin: { x: 0.78, y: 0.65 },
        colors: ['#A8181D', '#7A1016', '#E5C17B', '#F5DFB0', '#FAF3E8'],
      });
    } catch {
      // ignore confetti fallback
    }
    setIsOpening(true);
    setTimeout(() => {
      onOpen();
    }, 650);
  };

  return (
    <div
      className={`fixed lg:left-[calc(100%-430px)] inset-0 z-40 h-[100dvh] bg-[#3B070B] text-[#FAF3E8] flex flex-col justify-between items-center px-6 py-6 overflow-hidden transition-all duration-700 ease-in-out ${
        isOpening ? 'opacity-0 -translate-y-8 pointer-events-none' : 'opacity-100 translate-y-0'
      }`}
    >
      {/* Slow-mo Prewedding Video Background with Imperial Red Lacquer Scrim */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
        <video
          ref={videoRef}
          src="/assets/dea-juna/cover-video.mp4"
          poster="/assets/dea-juna/cover-poster.jpg"
          autoPlay
          loop
          muted
          playsInline
          onLoadedData={(e) => {
            e.currentTarget.playbackRate = 0.6;
          }}
          className="w-full h-full object-cover opacity-70 filter brightness-90 scale-105"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(74,9,13,0.78) 0%, rgba(118,16,22,0.48) 46%, rgba(56,6,10,0.92) 100%)',
          }}
        />
      </div>

      <ChineseLatticeBg opacity={0.11} tone="gold" />
      <ChineseLatticeCorner position="top-left" tone="gold" className="absolute top-4 left-4" />
      <ChineseLatticeCorner position="top-right" tone="gold" className="absolute top-4 right-4" />
      <ChineseLatticeCorner position="bottom-left" tone="gold" className="absolute bottom-4 left-4" />
      <ChineseLatticeCorner position="bottom-right" tone="gold" className="absolute bottom-4 right-4" />
      <ChineseLanternAccent variant="left" className="absolute top-12 left-2 opacity-85" />
      <ChineseLanternAccent variant="right" className="absolute top-12 right-2 opacity-85" />

      {/* Top Edition Tag */}
      <div className="relative z-20 pt-2 flex flex-col items-center">
        <div className="px-4 py-1 rounded-full bg-[#5C0D12]/90 border border-[#E5C17B]/65 backdrop-blur-md text-[10px] font-sans tracking-[0.26em] uppercase text-[#F5DFB0] font-semibold shadow-md">
          {data.editionLabel}
        </div>
      </div>

      {/* Center Hero Title & Twin Imperial Golden Dragon Shuangxi Medallion */}
      <div className="relative z-20 flex flex-col items-center text-center my-auto px-2">
        <ShuangxiMedallion initials="" variant="dark" size="sm" showDragonHalo className="mb-2" />

        <p className="font-sans text-[10px] tracking-[0.3em] uppercase text-[#F5DFB0] font-semibold mb-1.5">
          THE IMPERIAL WEDDING OF
        </p>

        <h1 className="font-serif text-4xl sm:text-5xl text-[#FAF3E8] font-normal tracking-wide leading-tight drop-shadow-[0_4px_14px_rgba(0,0,0,0.85)]">
          <span>{data.bride.nickname}</span>
          <span className="font-serif italic text-3xl sm:text-4xl text-[#E5C17B] mx-2.5">&amp;</span>
          <span>{data.groom.nickname}</span>
        </h1>

        <ChineseCloudDivider tone="gold" className="my-2.5" />

        <div
          className="px-4 py-1.5 rounded-full border border-[#E5C17B]/50 backdrop-blur-md text-[#F5DFB0] font-sans text-xs tracking-[0.2em] uppercase font-medium"
          style={{ backgroundColor: 'rgba(66, 8, 12, 0.76)' }}
        >
          {data.event.dateDisplay}
        </div>
      </div>

      {/* Bottom Guest Card & CTA */}
      <div className="relative z-20 w-full flex flex-col items-center pb-1">
        <div
          className="w-full max-w-[310px] rounded-2xl px-4 py-3 text-center border border-[#E5C17B]/55 backdrop-blur-md shadow-xl mb-3"
          style={{ backgroundColor: 'rgba(66, 8, 12, 0.80)' }}
        >
          <p className="text-[10px] tracking-[0.2em] uppercase text-[#F5DFB0]/90 font-semibold mb-1">
            Kepada Yth. Bapak/Ibu/Saudara/i
          </p>
          <h2 className="font-serif text-xl text-white font-medium tracking-wide line-clamp-2">
            {guestName || 'Tamu Undangan'}
          </h2>
        </div>

        <button
          onClick={handleOpen}
          disabled={isOpening}
          className="flex items-center justify-center gap-2.5 w-full max-w-[270px] py-3.5 px-6 rounded-full bg-gradient-to-r from-[#C8963E] via-[#F2D28B] to-[#C8963E] hover:brightness-105 active:scale-95 text-[#3B070B] font-sans font-bold text-xs tracking-[0.18em] uppercase border border-[#FFF1C7]/90 shadow-[0_8px_28px_rgba(229,193,123,0.4)] transition-all cursor-pointer"
        >
          <Mail className="w-4 h-4 text-[#4A090D]" />
          <span>Buka Undangan</span>
        </button>

        <p className="text-[10px] text-[#F5DFB0]/70 mt-2 text-center">
          *Mohon maaf apabila ada kesalahan penulisan nama &amp; gelar
        </p>
      </div>
    </div>
  );
};
