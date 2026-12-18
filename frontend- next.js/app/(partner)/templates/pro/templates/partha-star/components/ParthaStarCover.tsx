"use client";

import React, { useState, useRef, useEffect } from 'react';
import confetti from 'canvas-confetti';
import { Mail, Calendar } from 'lucide-react';
import { BalineseWaveDivider, FrangipaniIcon } from './ParthaStarIcons';

interface ParthaStarCoverProps {
  guestName: string;
  onOpen: () => void;
  onTransitionStart: () => void;
  theWeddingOf?: string;
  coupleTitle?: string;
  eventDate?: string;
  inviteeBadge?: string;
  openButtonText?: string;
}

export const ParthaStarCover: React.FC<ParthaStarCoverProps> = ({
  guestName,
  onOpen,
  onTransitionStart,
  theWeddingOf,
  coupleTitle,
  eventDate,
  inviteeBadge,
  openButtonText,
}) => {
  const splitNames = typeof coupleTitle === 'string' && coupleTitle.includes('&') ? coupleTitle.split('&').map((s) => s.trim()) : null;
  const firstPartner = splitNames ? splitNames[0] : 'Partha';
  const secondPartner = splitNames ? (splitNames[1] ?? '') : 'Star';
  const [isOpen, setIsOpen] = useState(false);
  const [videoLoaded, setVideoLoaded] = useState(false);
  const [videoError, setVideoError] = useState(false);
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
        .catch(() => setVideoError(true));
    }
  }, []);

  const handleOpenClick = () => {
    try {
      confetti({
        particleCount: 90,
        spread: 80,
        origin: { y: 0.65 },
        colors: ['#0d233a', '#cfa866', '#f4cf68', '#fbf8f3', '#286e91', '#4ba5cb'],
      });
      setTimeout(() => {
        confetti({
          particleCount: 50,
          angle: 60,
          spread: 65,
          origin: { x: 0 },
          colors: ['#cfa866', '#286e91', '#f4cf68'],
        });
        confetti({
          particleCount: 50,
          angle: 120,
          spread: 65,
          origin: { x: 1 },
          colors: ['#cfa866', '#286e91', '#f4cf68'],
        });
      }, 250);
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
      {/* Main Mobile Frame Container */}
      <div className="relative w-full h-full min-h-[100dvh] lg:min-h-0 bg-[#07131e] flex flex-col justify-between items-center px-6 py-8 sm:py-10 z-30 overflow-hidden shadow-2xl">
        
        {/* ================= BACKGROUND VIDEO & SMART SCRIM ================= */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
          {!videoError ? (
            <video
              ref={videoRef}
              src="/assets/dea-juna/cover-video.mp4"
              poster="/assets/dea-juna/cover-poster.jpg"
              autoPlay
              loop
              muted
              playsInline
              onLoadedData={() => {
                if (videoRef.current) videoRef.current.playbackRate = 0.6;
                setVideoLoaded(true);
              }}
              onPlay={() => {
                if (videoRef.current) videoRef.current.playbackRate = 0.6;
              }}
              onError={() => setVideoError(true)}
              className={`w-full h-full object-cover scale-105 transition-opacity duration-1000 ${
                videoLoaded ? 'opacity-75' : 'opacity-45'
              }`}
            />
          ) : (
            <img
              src="/assets/dea-juna/cover-poster.jpg"
              alt="Partha & Star Prewedding"
              className="w-full h-full object-cover scale-105 opacity-60"
            />
          )}

          {/* Deep Coastal Marine Scrim Layer (Crisp, No Blur) */}
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(7,19,30,0.72) 0%, rgba(13,36,56,0.45) 50%, rgba(5,14,23,0.86) 100%)',
            }}
          />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-transparent via-[#07131e]/40 to-[#07131e]/90" />
        </div>

        {/* Ambient Floating Frangipani Petals on Cover */}
        <div className="absolute top-10 left-6 w-9 h-9 opacity-80 animate-petal-drift-1 pointer-events-none z-10">
          <FrangipaniIcon className="w-full h-full drop-shadow-md" />
        </div>
        <div className="absolute top-12 right-6 w-8 h-8 opacity-75 animate-petal-drift-2 pointer-events-none z-10">
          <FrangipaniIcon className="w-full h-full drop-shadow-md" />
        </div>

        {/* ================= TOP HEADER BADGE ================= */}
        <div className="relative z-10 w-full flex flex-col items-center pt-2">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[#cfa866]/40 bg-[#0d2438]/60 backdrop-blur-md text-[#f4cf68] font-sans text-[10px] tracking-[0.25em] uppercase font-semibold shadow-lg">
            <span>{theWeddingOf ?? 'The Wedding of'}</span>
          </div>
        </div>

        {/* ================= CENTER COUPLE & DATE ================= */}
        <div className="relative z-10 flex flex-col items-center text-center my-auto w-full px-2">
          {/* Couple Names */}
          <h1 className="font-serif text-4xl sm:text-5xl text-white font-normal tracking-wide drop-shadow-[0_4px_16px_rgba(0,0,0,0.9)] leading-tight">
            <span>{firstPartner}</span>
            <span className="text-[#cfa866] mx-2 font-serif italic text-3xl sm:text-4xl">&</span>
            <span>{secondPartner}</span>
          </h1>

          {/* Balinese Wave Gold Divider */}
          <div className="my-3 w-full max-w-[220px]">
            <BalineseWaveDivider className="w-full h-5 text-[#cfa866]" />
          </div>

          {/* Date & Save The Date Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[#cfa866]/30 bg-black/40 backdrop-blur-sm text-[#fbf8f3] font-sans text-xs tracking-widest uppercase font-medium shadow-md">
            <Calendar className="w-3.5 h-3.5 text-[#f4cf68]" />
            <span>{eventDate ?? '18.07.2027'}</span>
          </div>
        </div>

        {/* ================= BOTTOM GUEST & CTA ================= */}
        <div className="relative z-10 w-full flex flex-col items-center">
          {/* Guest Personalization Card */}
          <div className="w-full max-w-[310px] bg-black/50 border border-[#cfa866]/35 backdrop-blur-md rounded-2xl p-4 text-center shadow-2xl mb-3.5">
            <p className="text-[#f4cf68]/80 text-[10px] tracking-widest uppercase mb-1 font-sans">
              {inviteeBadge ?? 'Kepada Bpk/Ibu/Saudara/i'}
            </p>
            <h2 className="text-white font-serif text-xl font-medium tracking-wide break-words max-w-full px-1 line-clamp-2">
              {guestName || 'Tim Undiksha'}
            </h2>
            <p className="text-[#fbf8f3]/60 text-[10px] mt-0.5 tracking-wider font-sans">
              di Tempat
            </p>
          </div>

          {/* Buka Undangan CTA Button */}
          <button
            onClick={handleOpenClick}
            disabled={isOpen}
            className="group relative flex items-center justify-center gap-2.5 w-full max-w-[270px] py-3.5 px-6 rounded-full bg-gradient-to-r from-[#cfa866] via-[#f4cf68] to-[#cfa866] text-[#07131e] font-sans font-semibold text-xs tracking-widest uppercase shadow-[0_4px_16px_rgba(0,0,0,0.5)] hover:shadow-[0_6px_22px_rgba(0,0,0,0.7)] active:scale-95 transition-all duration-300 cursor-pointer overflow-hidden"
          >
            {/* Shimmer effect */}
            <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full duration-1000 bg-gradient-to-r from-transparent via-white/50 to-transparent transition-transform" />
            
            <Mail className="w-4 h-4 text-[#07131e] transition-transform group-hover:scale-110" />
            <span className="font-bold">{openButtonText ?? 'Buka Undangan'}</span>
          </button>

          <p className="text-[10px] text-[#fbf8f3]/60 mt-2.5 text-center font-sans">
            *Mohon maaf apabila ada kesalahan penulisan nama/gelar
          </p>
        </div>
      </div>
    </div>
  );
};
