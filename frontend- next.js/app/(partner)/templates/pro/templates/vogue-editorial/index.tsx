"use client";

import React, { useState, useEffect } from 'react';
import { ArrowLeft } from 'lucide-react';
import { VogueCover } from './components/VogueCover';
import { VogueDesktopCover } from './components/VogueDesktopCover';
import { VogueGreeting } from './components/VogueGreeting';
import { VogueCouple } from './components/VogueCouple';
import { VogueCountdown } from './components/VogueCountdown';
import { VogueEvent } from './components/VogueEvent';
import { VogueStory } from './components/VogueStory';
import { VogueGallery } from './components/VogueGallery';
import { VogueRsvp } from './components/VogueRsvp';
import { VoguePersonalMessage } from './components/VoguePersonalMessage';
import { VogueGift } from './components/VogueGift';
import { VogueClosing } from './components/VogueClosing';
import { VogueDock } from './components/VogueDock';
import { VogueShimmerParticles } from './components/VogueOrnaments';
import { VogueEditorialData, DEFAULT_VOGUE_DATA } from './types';
import { weddingAudio } from '../../utils/audio';

export interface TemplateVogueEditorialProps {
  data?: Partial<VogueEditorialData>;
  onBackToCatalog?: () => void;
}

export const TemplateVogueEditorial: React.FC<TemplateVogueEditorialProps> = ({
  data = {},
  onBackToCatalog,
}) => {
  const weddingData: VogueEditorialData = {
    ...DEFAULT_VOGUE_DATA,
    ...data,
    groom: { ...DEFAULT_VOGUE_DATA.groom, ...data.groom },
    bride: { ...DEFAULT_VOGUE_DATA.bride, ...data.bride },
    event: { ...DEFAULT_VOGUE_DATA.event, ...data.event },
    story: data.story || DEFAULT_VOGUE_DATA.story,
    gallery: data.gallery || DEFAULT_VOGUE_DATA.gallery,
    giftAccounts: data.giftAccounts || DEFAULT_VOGUE_DATA.giftAccounts,
  };

  const [isCoverMounted, setIsCoverMounted] = useState<boolean>(true);
  const [isAudioPlaying, setIsAudioPlaying] = useState<boolean>(false);
  const [guestName, setGuestName] = useState<string>('Tamu Undangan');

  const songUrl = '/assets/audio/song-dea-juna.m4a?v=darling';

  useEffect(() => {
    weddingAudio.setTrack(songUrl);

    const params = new URLSearchParams(window.location.search);
    const toParam =
      params.get('to') || params.get('u') || params.get('guest') || params.get('nama');
    if (toParam) {
      setGuestName(decodeURIComponent(toParam));
    }

    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  const handleOpenInvitation = () => {
    weddingAudio.play(songUrl, 0);
    setIsAudioPlaying(true);
    setIsCoverMounted(false);
    document.body.style.overflow = 'unset';
  };

  const handleToggleAudio = () => {
    const newState = weddingAudio.toggle(songUrl);
    setIsAudioPlaying(newState);
  };

  return (
    <div className="min-h-screen bg-[#0d0e11] text-[#f8f6f0] selection:bg-[#cfa866] selection:text-[#111216] relative w-full flex flex-col lg:flex-row items-start justify-start">
      
      {/* Back to Catalog Floating Button */}
      {onBackToCatalog && (
        <button
          onClick={onBackToCatalog}
          className="fixed top-5 left-5 z-50 flex items-center gap-1.5 px-3.5 py-2 bg-[#111216]/90 hover:bg-[#1a1b22] text-[#f4cf68] rounded-full shadow-lg border border-[#cfa866]/40 font-sans text-xs font-semibold backdrop-blur-md transition-all active:scale-95 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Katalog</span>
        </button>
      )}

      {/* ============================================================ */}
      {/* COLUMN 1: Desktop Editorial Showcase (Left Column Fixed)     */}
      {/* ============================================================ */}
      <div className="hidden lg:flex fixed top-0 left-0 bottom-0 right-[430px] z-10 overflow-hidden border-r border-[#cfa866]/20">
        <VogueDesktopCover guestName={guestName} />
      </div>

      {/* ============================================================ */}
      {/* COLUMN 2: Mobile Invitation Frame (Right Column on Desktop)  */}
      {/* ============================================================ */}
      <div
        className={`w-full lg:w-[430px] lg:min-w-[430px] lg:ml-auto shrink-0 relative flex flex-col items-center bg-[#111216] shadow-[-10px_0_60px_rgba(0,0,0,0.9)] z-20 ${
          isCoverMounted ? 'h-screen overflow-hidden' : 'min-h-screen'
        }`}
      >
        {/* Opening Cover (Scoped to Mobile Frame on Desktop) */}
        {isCoverMounted && (
          <VogueCover onOpen={handleOpenInvitation} guestName={guestName} />
        )}

        {/* Section 1: Greeting / Epilogue */}
        <VogueGreeting />

        {/* Section 2: Sang Mempelai */}
        <VogueCouple groom={weddingData.groom} bride={weddingData.bride} />

        {/* Section 3: Countdown & Save the Date */}
        <VogueCountdown targetDateIso={weddingData.event.isoDate} />

        {/* Section 4: Detail Acara */}
        <VogueEvent event={weddingData.event} />

        {/* Section 5: Kisah Cinta */}
        <VogueStory story={weddingData.story} />

        {/* Section 6: Galeri Foto & Video */}
        <VogueGallery gallery={weddingData.gallery} />

        {/* Section 7: Buku Tamu & RSVP */}
        <VogueRsvp guestName={guestName} />

        {/* Section 8: Pesan Personal (Voice & Video) */}
        <VoguePersonalMessage />

        {/* Section 9: Hadiah Pernikahan */}
        <VogueGift giftAccounts={weddingData.giftAccounts} />

        {/* Section 10: Penutup & Monogram */}
        <VogueClosing />
      </div>

      {/* Viewport-Fixed Ambient Shimmer & Navigation Dock */}
      {!isCoverMounted && (
        <>
          <VogueShimmerParticles />
          <VogueDock
            isPlaying={isAudioPlaying}
            onToggleMusic={handleToggleAudio}
          />
        </>
      )}

    </div>
  );
};
