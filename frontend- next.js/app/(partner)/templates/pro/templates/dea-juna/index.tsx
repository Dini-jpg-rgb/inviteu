"use client";

import React, { useState, useEffect } from 'react';
import { ArrowLeft, AlertCircle } from 'lucide-react';
import { DeaJunaCover } from './components/DeaJunaCover';
import { DeaJunaGreeting } from './components/DeaJunaGreeting';
import { DeaJunaCouple } from './components/DeaJunaCouple';
import { DeaJunaCountdown } from './components/DeaJunaCountdown';
import { DeaJunaEvent } from './components/DeaJunaEvent';
import { DeaJunaStory } from './components/DeaJunaStory';
import { DeaJunaGallery } from './components/DeaJunaGallery';
import { DeaJunaRsvpWishes } from './components/DeaJunaRsvpWishes';
import { DeaJunaPersonalMessage } from './components/DeaJunaPersonalMessage';
import { DeaJunaGift } from './components/DeaJunaGift';
import { DeaJunaClosing } from './components/DeaJunaClosing';
import { DeaJunaDock } from './components/DeaJunaDock';
import { DeaJunaButterflies } from './components/DeaJunaButterflies';
import { DeaJunaDesktopCover } from './components/DeaJunaDesktopCover';
import { weddingAudio } from '../../utils/audio';

interface TemplateDeaJunaProps {
  onBackToCatalog?: () => void;
}

export const TemplateDeaJuna: React.FC<TemplateDeaJunaProps> = ({ onBackToCatalog }) => {
  const [isCoverMounted, setIsCoverMounted] = useState<boolean>(true);
  const [isTransitioning, setIsTransitioning] = useState<boolean>(false);
  const [isAudioPlaying, setIsAudioPlaying] = useState<boolean>(false);
  const [guestName, setGuestName] = useState<string>('Tim Undiksha');
  const [isExpired, setIsExpired] = useState<boolean>(false);

  useEffect(() => {
    // Preload romantic audio (exclusive user-chosen song for Template 6)
    weddingAudio.setTrack('/assets/audio/song-dea-juna.m4a?v=darling');

    const params = new URLSearchParams(window.location.search);
    const toParam = params.get('to') || params.get('u') || params.get('guest') || params.get('nama');
    if (toParam) {
      setGuestName(decodeURIComponent(toParam));
    }

    // Check expired condition query parameter (?expired=true)
    if (params.get('expired') === 'true') {
      setIsExpired(true);
    }

    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  const handleOpenInvitation = () => {
    weddingAudio.play('/assets/audio/song-dea-juna.m4a?v=darling', 0);
    setIsAudioPlaying(true);
    setIsCoverMounted(false);
  };

  const handleTransitionStart = () => {
    setIsTransitioning(true);
  };

  const handleToggleAudio = () => {
    const newState = weddingAudio.toggle('/assets/audio/song-dea-juna.m4a?v=darling');
    setIsAudioPlaying(newState);
  };

  return (
    <div className="min-h-screen bg-[#140103] text-[#1a1414] selection:bg-[#8e1220] selection:text-white relative w-full flex flex-col lg:flex-row items-start justify-start">
      
      {/* Back to Catalog Floating Button */}
      {onBackToCatalog && (
        <button
          onClick={onBackToCatalog}
          className="fixed top-5 left-5 z-50 flex items-center gap-1.5 px-3.5 py-2 bg-[#8e1220]/90 hover:bg-[#8e1220] text-white rounded-full shadow-lg border border-[#c6a36a]/40 font-sans text-xs font-semibold backdrop-blur-xs transition-all active:scale-95 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Katalog</span>
        </button>
      )}

      {/* ============================================================ */}
      {/* COLUMN 1: Desktop Hero Cover Showcase (Fixed Left Column)    */}
      {/* ============================================================ */}
      <div className="hidden lg:flex fixed top-0 left-0 bottom-0 right-[430px] z-10 overflow-hidden border-r border-[#c6a36a]/30">
        <DeaJunaDesktopCover guestName={guestName} />
      </div>

      {/* ============================================================ */}
      {/* COLUMN 2: Mobile Invitation Frame (Right Column on Desktop)  */}
      {/* ============================================================ */}
      <div className={`w-full lg:w-[430px] lg:min-w-[430px] lg:ml-auto shrink-0 relative flex flex-col items-center bg-[#fffdf9] shadow-[-10px_0_60px_rgba(0,0,0,0.85)] z-20 overflow-x-hidden ${
        isCoverMounted ? 'h-screen overflow-hidden' : 'min-h-screen'
      }`}>
        
        {/* 1. Opening Cover (scoped to mobile frame on desktop, fullscreen on mobile) */}
        {isCoverMounted && (
          <DeaJunaCover
            guestName={guestName}
            onOpen={handleOpenInvitation}
            onTransitionStart={handleTransitionStart}
          />
        )}

        {/* Viewport-Fixed Floating Dock & Ambient Butterflies (Outside Transformed Container) */}
        {isTransitioning && (
          <>
            <DeaJunaDock
              isPlaying={isAudioPlaying}
              onToggleMusic={handleToggleAudio}
              onBackToCatalog={onBackToCatalog}
            />
            <DeaJunaButterflies />
          </>
        )}

        {/* Main Responsive Mobile Frame (390px - 430px) */}
        <div
          style={{
            transitionDuration: '1000ms',
            transitionTimingFunction: 'cubic-bezier(0.4, 0, 0.2, 1)',
          }}
          className={`w-full bg-[#fffdf9] min-h-screen relative overflow-x-hidden transition-all duration-[1000ms] ease-in-out ${
            isTransitioning
              ? 'opacity-100 scale-100'
              : 'opacity-0 scale-98 pointer-events-none max-h-screen overflow-hidden'
          }`}
        >
          {/* Expired Invitation Banner (if ?expired=true) */}
          {isExpired && (
            <div className="w-full bg-amber-600 text-white px-4 py-2.5 text-xs flex items-center justify-center gap-2 sticky top-0 z-40 shadow-md">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>Masa aktif undangan ini telah berakhir (Arsip Preview)</span>
            </div>
          )}

          {/* Ambient Crimson Side Floral Branches Framing the Invitation */}
          {isTransitioning && (
            <>
              <div className="absolute top-[850px] -left-12 w-40 h-80 pointer-events-none z-10 opacity-70 animate-branch-left">
                <img src="/assets/dea-juna/side-flower-left.png" alt="" className="w-full h-full object-contain drop-shadow-sm" />
              </div>
              <div className="absolute top-[1850px] -right-12 w-40 h-80 pointer-events-none z-10 opacity-70 animate-branch-right">
                <img src="/assets/dea-juna/side-flower-right.png" alt="" className="w-full h-full object-contain drop-shadow-sm" />
              </div>
              <div className="absolute top-[3100px] -left-12 w-40 h-80 pointer-events-none z-10 opacity-70 animate-branch-left">
                <img src="/assets/dea-juna/side-flower-left.png" alt="" className="w-full h-full object-contain drop-shadow-sm" />
              </div>
              <div className="absolute top-[4300px] -right-12 w-40 h-80 pointer-events-none z-10 opacity-70 animate-branch-right">
                <img src="/assets/dea-juna/side-flower-right.png" alt="" className="w-full h-full object-contain drop-shadow-sm" />
              </div>
            </>
          )}

          {/* Section 2: Greeting & Holy Matrimony */}
          <div id="section-greeting">
            <DeaJunaGreeting />
          </div>

          {/* Section 3: Mempelai */}
          <div id="section-couple">
            <DeaJunaCouple />
          </div>

          {/* Section 4: Save The Date / Countdown (3 States) */}
          <div id="section-countdown">
            <DeaJunaCountdown targetDate="2026-12-12T08:00:00+07:00" />
          </div>

          {/* Section 5: Akad & Resepsi (Rundown & Maps) */}
          <div id="section-event">
            <DeaJunaEvent />
          </div>

          {/* Section 6: Love Story Timeline */}
          <div id="section-story">
            <DeaJunaStory />
          </div>

          {/* Section 7: Galeri Foto & Prewedding Video */}
          <div id="section-gallery">
            <DeaJunaGallery />
          </div>

          {/* Section 8: RSVP & Ucapan Doa */}
          <div id="section-rsvp">
            <DeaJunaRsvpWishes />
          </div>

          {/* Section 9: Pesan Pribadi (Voice & Video Message) */}
          <div id="section-personal-message">
            <DeaJunaPersonalMessage />
          </div>

          {/* Section 10: Hadiah Digital & Fisik */}
          <div id="section-gift">
            <DeaJunaGift />
          </div>

          {/* Section 11: Penutup & Monogram */}
          <div id="section-closing">
            <DeaJunaClosing />
          </div>
        </div>
      </div>
    </div>
  );
};
