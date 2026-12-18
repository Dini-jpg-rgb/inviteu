"use client";

import React, { useState, useEffect } from 'react';
import { ArrowLeft } from 'lucide-react';
import { PearlDesktopCover } from './components/PearlDesktopCover';
import { PearlCover } from './components/PearlCover';
import { PearlGreeting } from './components/PearlGreeting';
import { PearlCouple } from './components/PearlCouple';
import { PearlCountdown } from './components/PearlCountdown';
import { PearlEvent } from './components/PearlEvent';
import { PearlStory } from './components/PearlStory';
import { PearlGallery } from './components/PearlGallery';
import { PearlRsvp } from './components/PearlRsvp';
import { PearlPersonalMessage } from './components/PearlPersonalMessage';
import { PearlGift } from './components/PearlGift';
import { PearlClosing } from './components/PearlClosing';
import { PearlDock } from './components/PearlDock';
import { PearlFloatingAmbience } from './components/PearlOrnaments';
import { PearlLuxuryData, DEFAULT_PEARL_DATA } from './types';
import { weddingAudio } from '../../utils/audio';

export interface TemplatePearlLuxuryProps {
  data?: Partial<PearlLuxuryData>;
  onBackToCatalog?: () => void;
}

export const TemplatePearlLuxury: React.FC<TemplatePearlLuxuryProps> = ({
  data = {},
  onBackToCatalog,
}) => {
  const weddingData: PearlLuxuryData = {
    ...DEFAULT_PEARL_DATA,
    ...data,
    groom: { ...DEFAULT_PEARL_DATA.groom, ...data.groom },
    bride: { ...DEFAULT_PEARL_DATA.bride, ...data.bride },
    event: { ...DEFAULT_PEARL_DATA.event, ...data.event },
    story: data.story || DEFAULT_PEARL_DATA.story,
    gallery: data.gallery || DEFAULT_PEARL_DATA.gallery,
    giftAccounts: data.giftAccounts || DEFAULT_PEARL_DATA.giftAccounts,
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
    <div className="min-h-screen bg-[#FAF7F2] text-[#2C2621] selection:bg-[#B89352] selection:text-white relative w-full flex flex-col lg:flex-row items-start justify-start">
      {onBackToCatalog && (
        <button
          onClick={onBackToCatalog}
          className="fixed top-5 left-5 z-50 flex items-center gap-1.5 px-3.5 py-2 bg-white/90 hover:bg-white text-[#9A783D] rounded-full shadow-md border border-[#B89352]/40 font-sans text-xs font-semibold backdrop-blur-md transition-all active:scale-95 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Katalog</span>
        </button>
      )}

      {/* Desktop Left Fixed Stationery Panel */}
      <PearlDesktopCover data={weddingData} />

      {/* Mobile & Right Invitation Column */}
      <div className="w-full lg:w-[430px] lg:ml-auto min-h-screen relative bg-[#FAF7F2] shadow-[-16px_0_40px_rgba(44,38,33,0.08)]">
        {isCoverMounted && (
          <PearlCover
            data={weddingData}
            guestName={guestName}
            onOpen={handleOpenInvitation}
          />
        )}

        <main className="w-full">
          <PearlGreeting />
          <PearlCouple groom={weddingData.groom} bride={weddingData.bride} />
          <PearlCountdown targetDateIso={weddingData.event.isoDate} />
          <PearlEvent event={weddingData.event} />
          <PearlStory story={weddingData.story} />
          <PearlGallery gallery={weddingData.gallery} />
          <PearlRsvp guestName={guestName} />
          <PearlPersonalMessage />
          <PearlGift accounts={weddingData.giftAccounts} />
          <PearlClosing data={weddingData} />
        </main>
      </div>

      {/* Viewport-Fixed Floating Pearl & Blush Petals Ambience + Navigation Dock */}
      {!isCoverMounted && (
        <>
          <PearlFloatingAmbience />
          <PearlDock
            isAudioPlaying={isAudioPlaying}
            onToggleAudio={handleToggleAudio}
          />
        </>
      )}
    </div>
  );
};
