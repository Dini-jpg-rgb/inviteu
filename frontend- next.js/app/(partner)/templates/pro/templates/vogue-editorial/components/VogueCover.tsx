"use client";

import React, { useState, useRef, useEffect } from 'react';
import confetti from 'canvas-confetti';
import { MailOpen, ArrowRight } from 'lucide-react';
import { VogueCornerBracket } from './VogueOrnaments';

interface VogueCoverProps {
  onOpen: () => void;
  guestName?: string;
  theWeddingOf?: string;
  coupleTitle?: string;
  inviteeBadge?: string;
  openButtonText?: string;
}

export const VogueCover: React.FC<VogueCoverProps> = ({
  onOpen,
  guestName = 'Tamu Undangan',
  theWeddingOf = 'THE UNION',
  coupleTitle = 'Felicya Angelista & Immanuel Caesar Hito',
  inviteeBadge = 'Honored Guest / Kepada Yth:',
  openButtonText = 'Buka Undangan',
}) => {
  const [isOpening, setIsOpening] = useState(false);
  const [videoLoaded, setVideoLoaded] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.defaultMuted = true;
      videoRef.current.muted = true;
      videoRef.current.playbackRate = 0.6;
      videoRef.current
        .play()
        .then(() => {
          if (videoRef.current) videoRef.current.playbackRate = 0.6;
          setVideoLoaded(true);
        })
        .catch(() => {});
    }
  }, []);

  const handleOpenClick = () => {
    try {
      confetti({
        particleCount: 90,
        spread: 80,
        origin: { y: 0.65 },
        colors: ['#cfa866', '#f4cf68', '#f8f6f0', '#e5c378', '#111215'],
      });
    } catch {}

    setIsOpening(true);
    setTimeout(() => {
      onOpen();
    }, 700);
  };

  return (
    <div
      className={`fixed inset-0 lg:left-auto lg:right-0 lg:w-[430px] z-50 flex items-center justify-center bg-[#111215] text-[#f8f6f0] transition-all duration-700 ${
        isOpening ? 'opacity-0 scale-95 pointer-events-none' : 'opacity-100 scale-100'
      }`}
    >
      {/* Background Prewedding Video with Smart Scrim */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <video
          ref={videoRef}
          autoPlay
          muted
          loop
          playsInline
          onLoadedData={(e) => {
            e.currentTarget.playbackRate = 0.6;
          }}
          src="/assets/dea-juna/cover-video.mp4"
          className="w-full h-full object-cover opacity-85 filter brightness-95 contrast-105 scale-105 transition-opacity duration-700"
        />
        {/* Soft Vignette Gradient: clear in the center to view Hito & Felicya clearly, shaded top and bottom for typography readability */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#111215]/75 via-transparent to-[#111215]/90 pointer-events-none" />
      </div>

      {/* Magazine Editorial Frame Lines & Architectural Corner Brackets */}
      <div className="absolute inset-4 sm:inset-5 border border-[#cfa866]/30 pointer-events-none z-10" />
      <VogueCornerBracket position="top-left" className="absolute top-3 left-3 z-10 opacity-75" />
      <VogueCornerBracket position="top-right" className="absolute top-3 right-3 z-10 opacity-75" />
      <VogueCornerBracket position="bottom-left" className="absolute bottom-3 left-3 z-10 opacity-75" />
      <VogueCornerBracket position="bottom-right" className="absolute bottom-3 right-3 z-10 opacity-75" />

      {/* Main Cover Content */}
      <div className="relative z-20 w-full max-w-[420px] px-6 py-8 sm:py-10 flex flex-col items-center justify-between min-h-screen sm:min-h-[640px] text-center">
        
        {/* Magazine Header / Masthead */}
        <div className="w-full pt-2">
          <div className="flex items-center justify-between text-[10px] font-sans tracking-[0.3em] uppercase text-[#cfa866] border-b border-[#cfa866]/30 pb-2 mb-3">
            <span>ISSUE N° 03</span>
            <span>WEDDING EDITORIAL</span>
            <span>2026</span>
          </div>

          <h1 className="font-serif text-4xl sm:text-5xl tracking-[0.18em] uppercase font-light text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.8)]">
            {theWeddingOf}
          </h1>

          <p className="font-sans text-[10px] tracking-[0.25em] uppercase text-[#f8f6f0]/80 mt-1 drop-shadow-md">
            {coupleTitle}
          </p>
        </div>

        {/* Center Editorial Monogram */}
        <div className="my-auto py-4 flex flex-col items-center">
          <div className="relative w-20 h-20 rounded-full border border-[#cfa866]/70 flex items-center justify-center bg-[#111215]/60 backdrop-blur-md mb-3 shadow-[0_8px_30px_rgba(0,0,0,0.6)]">
            <span className="font-serif text-2xl font-light tracking-widest text-[#f4cf68]">
              F&amp;H
            </span>
            <div className="absolute -inset-1 rounded-full border border-[#cfa866]/20 pointer-events-none" />
          </div>

          <p className="font-serif italic text-base sm:text-lg text-[#f8f6f0] font-light max-w-[280px] drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]">
            &ldquo;Two souls, one timeless journey of love.&rdquo;
          </p>
        </div>

        {/* Bottom Guest Pill & Open Button */}
        <div className="w-full pb-2">
          <div className="bg-[#111216]/85 border border-[#cfa866]/40 backdrop-blur-md rounded-2xl p-4 mb-4 shadow-2xl">
            <p className="text-[10px] font-sans tracking-[0.25em] uppercase text-[#cfa866] mb-1 font-medium">
              {inviteeBadge}
            </p>
            <h3 className="font-serif text-xl sm:text-2xl text-white font-medium tracking-wide">
              {guestName}
            </h3>
          </div>

          <button
            onClick={handleOpenClick}
            className="w-full flex items-center justify-center gap-3 py-3.5 px-6 rounded-full bg-gradient-to-r from-[#cfa866] via-[#dfb658] to-[#f4cf68] text-[#111215] font-sans text-xs font-bold tracking-[0.2em] uppercase shadow-[0_4px_25px_rgba(207,168,102,0.4)] hover:brightness-110 active:scale-95 transition-all cursor-pointer"
          >
            <MailOpen className="w-4 h-4" />
            <span>{openButtonText}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

      </div>
    </div>
  );
};
