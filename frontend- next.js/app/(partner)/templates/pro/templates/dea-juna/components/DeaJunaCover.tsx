"use client";

import React, { useState, useRef, useEffect } from 'react';
import confetti from 'canvas-confetti';
import { Mail } from 'lucide-react';

interface DeaJunaCoverProps {
  guestName: string;
  onOpen: () => void;
  onTransitionStart: () => void;
  theWeddingOf?: string;
  coupleTitle?: string;
  eventDate?: string;
  inviteeBadge?: string;
  openButtonText?: string;
}

export const DeaJunaCover: React.FC<DeaJunaCoverProps> = ({
  guestName,
  onOpen,
  onTransitionStart,
  theWeddingOf = 'The Wedding of',
  coupleTitle = 'Felicya & Hito',
  eventDate = 'Sabtu, 12 Desember 2026',
  inviteeBadge = 'Kepada Yth. Bapak/Ibu/Saudara/i',
  openButtonText = 'Buka Undangan',
}) => {
  const coupleParts = coupleTitle.includes('&') ? coupleTitle.split('&').map((s) => s.trim()) : null;
  const [isOpen, setIsOpen] = useState(false);
  const [videoLoaded, setVideoLoaded] = useState(false);
  const [videoError, setVideoError] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  // Auto attempt play on mount
  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.defaultMuted = true;
      videoRef.current.muted = true;
      videoRef.current
        .play()
        .then(() => setVideoLoaded(true))
        .catch(() => {
          setVideoError(true);
        });
    }
  }, []);

  // Limit and loop playback within the first 8 seconds naturally
  const handleTimeUpdate = () => {
    if (videoRef.current && videoRef.current.currentTime >= 8.0) {
      videoRef.current.currentTime = 0;
      videoRef.current.play().catch(() => {});
    }
  };

  const handleOpenClick = () => {
    // Celebratory confetti in Crimson Burgundy & Champagne Gold tones
    try {
      confetti({
        particleCount: 85,
        spread: 75,
        origin: { y: 0.65 },
        colors: ['#8e1220', '#c6a36a', '#e3cfa0', '#fcf8f2', '#5a0c16'],
      });
      setTimeout(() => {
        confetti({
          particleCount: 45,
          angle: 60,
          spread: 60,
          origin: { x: 0 },
          colors: ['#8e1220', '#c6a36a', '#e3cfa0'],
        });
        confetti({
          particleCount: 45,
          angle: 120,
          spread: 60,
          origin: { x: 1 },
          colors: ['#8e1220', '#c6a36a', '#e3cfa0'],
        });
      }, 300);
    } catch {
      // Confetti fallback
    }

    onTransitionStart();
    setIsOpen(true);
    setTimeout(() => {
      onOpen();
    }, 950);
  };

  return (
    <div
      className={`fixed lg:absolute inset-0 z-50 flex items-center justify-center overflow-hidden transition-all duration-1000 ease-in-out ${
        isOpen ? 'opacity-0 pointer-events-none scale-105' : 'opacity-100 scale-100'
      }`}
    >
      {/* Main Cover Container (Max 430px mobile canvas) */}
      <div className="relative w-full h-full min-h-[100dvh] bg-[#2b050a] flex flex-col justify-between items-center px-6 py-10 z-30 overflow-hidden shadow-2xl">
        
        {/* Background Video with Poster Fallback */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
          {!videoError ? (
            <video
              ref={videoRef}
              src="/assets/dea-juna/cover-video.mp4#t=0,8"
              poster="/assets/dea-juna/cover-poster.jpg"
              autoPlay
              loop
              muted
              playsInline
              onTimeUpdate={handleTimeUpdate}
              onLoadedData={() => setVideoLoaded(true)}
              onError={() => setVideoError(true)}
              className={`w-full h-full object-cover transition-opacity duration-1000 ${
                videoLoaded ? 'opacity-65 scale-105' : 'opacity-40'
              }`}
            />
          ) : (
            <img
              src="/assets/dea-juna/cover-poster.jpg"
              alt="Felicya & Hito Prewedding Poster"
              className="w-full h-full object-cover opacity-55 scale-105"
            />
          )}

          {/* Automatic Scrim Layer: Guaranteed contrast safe zone & natural depth */}
          <div className="absolute inset-0 bg-gradient-to-b from-[#2b050a]/80 via-[#5a0c16]/45 to-[#1a0205]/90 backdrop-blur-[0.5px]" />
        </div>

        {/* ================= NATURAL SIDE FLORAL ASSETS (Framed Cleanly Outside Couple Name) ================= */}
        
        {/* Left Side Flower Branch */}
        <div className="absolute -left-14 top-[36%] -translate-y-1/2 w-36 sm:w-40 h-72 pointer-events-none z-10 opacity-85 animate-branch-left drop-shadow-[0_4px_16px_rgba(0,0,0,0.6)]">
          <img
            src="/assets/dea-juna/side-flower-left.png"
            alt="Crimson Floral Branch Left"
            className="w-full h-full object-contain"
          />
        </div>

        {/* Right Side Flower Branch */}
        <div className="absolute -right-14 top-[36%] -translate-y-1/2 w-36 sm:w-40 h-72 pointer-events-none z-10 opacity-85 animate-branch-right drop-shadow-[0_4px_16px_rgba(0,0,0,0.6)]">
          <img
            src="/assets/dea-juna/side-flower-right.png"
            alt="Crimson Floral Branch Right"
            className="w-full h-full object-contain"
          />
        </div>

        {/* Top Floating Crimson Butterflies */}
        <div className="relative z-10 w-full flex justify-between items-start pointer-events-none px-2 pt-2">
          <div className="w-14 h-14 animate-butterfly-hover drop-shadow-lg">
            <div className="w-full h-full animate-butterfly-flap">
              <img
                src="/assets/dea-juna/butterfly-1.png"
                alt="Crimson Butterfly"
                className="w-full h-full object-contain"
              />
            </div>
          </div>
          <div className="w-12 h-12 animate-butterfly-right drop-shadow-lg">
            <div className="w-full h-full animate-butterfly-flap">
              <img
                src="/assets/dea-juna/butterfly-2.png"
                alt="Crimson Butterfly"
                className="w-full h-full object-contain"
              />
            </div>
          </div>
        </div>

        {/* Center Title & Couple Information */}
        <div className="relative z-20 flex flex-col items-center text-center my-auto w-full px-2">
          {/* Badge 'The Wedding of' (Clean, without Gemini stars) */}
          <div className="inline-flex items-center px-4 py-1 rounded-full border border-[#c6a36a]/40 bg-[#8e1220]/40 backdrop-blur-sm text-[#e3cfa0] font-sans text-[11px] tracking-[0.25em] uppercase font-semibold mb-3">
            <span>{theWeddingOf}</span>
          </div>

          {/* Couple Names */}
          <h1 className="font-serif text-4xl sm:text-5xl text-white font-normal tracking-wide drop-shadow-[0_4px_12px_rgba(0,0,0,0.8)] leading-tight">
            {coupleParts ? (
              <>
                <span>{coupleParts[0]}</span>
                <span className="text-[#c6a36a] mx-2 font-serif italic text-3xl sm:text-4xl">&amp;</span>
                <span>{coupleParts[1]}</span>
              </>
            ) : (
              <span>{coupleTitle}</span>
            )}
          </h1>

          {/* Gold Decorative Divider */}
          <div className="flex items-center justify-center gap-3 my-4 w-full max-w-[260px]">
            <div className="h-[1px] flex-1 bg-gradient-to-r from-transparent to-[#c6a36a]" />
            <div className="w-2.5 h-2.5 rotate-45 border border-[#c6a36a] bg-[#8e1220]" />
            <div className="h-[1px] flex-1 bg-gradient-to-l from-transparent to-[#c6a36a]" />
          </div>

          {/* Date Badge */}
          <div className="px-4 py-1.5 rounded-lg border border-[#c6a36a]/30 bg-black/30 backdrop-blur-sm text-[#f6e7c6] font-sans text-xs tracking-[0.2em] font-medium uppercase">
            {eventDate}
          </div>
        </div>

        {/* Bottom Section: Guest Badge & Open Button */}
        <div className="relative z-10 w-full flex flex-col items-center">
          {/* Guest Personalization Card */}
          <div className="w-full max-w-[320px] bg-black/40 border border-[#c6a36a]/30 backdrop-blur-md rounded-2xl p-4 text-center shadow-xl mb-4">
            <p className="text-[#f6e7c6]/80 text-[11px] tracking-wider uppercase mb-1">
              {inviteeBadge}
            </p>
            <h2 className="text-white font-serif text-xl font-medium tracking-wide break-words max-w-full px-1 line-clamp-2">
              {guestName || 'Tim Undiksha'}
            </h2>
          </div>

          {/* Buka Undangan CTA Button */}
          <button
            onClick={handleOpenClick}
            disabled={isOpen}
            className="group relative flex items-center justify-center gap-2.5 w-full max-w-[280px] py-3.5 px-6 rounded-full bg-gradient-to-r from-[#c6a36a] via-[#e3cfa0] to-[#c6a36a] text-[#4d0b13] font-sans font-semibold text-sm tracking-wider shadow-[0_8px_20px_rgba(198,163,106,0.35)] hover:shadow-[0_12px_28px_rgba(198,163,106,0.5)] active:scale-95 transition-all duration-300 cursor-pointer overflow-hidden"
          >
            {/* Shimmer effect */}
            <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full duration-1000 bg-gradient-to-r from-transparent via-white/40 to-transparent transition-transform" />
            
            <Mail className="w-4 h-4 text-[#4d0b13] transition-transform group-hover:scale-110" />
            <span className="font-semibold uppercase tracking-wider">{openButtonText}</span>
          </button>

          <p className="text-[10px] text-[#f6e7c6]/60 mt-3 text-center">
            *Mohon maaf jika ada kesalahan penulisan nama/gelar
          </p>
        </div>
      </div>
    </div>
  );
};
