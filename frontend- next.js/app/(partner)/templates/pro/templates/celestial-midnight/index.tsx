"use client";

import React, { useState, useEffect } from 'react';
import { ArrowLeft } from 'lucide-react';
import { CelestialDesktopCover } from './components/CelestialDesktopCover';
import { CelestialCover } from './components/CelestialCover';
import { CelestialGreeting } from './components/CelestialGreeting';
import { CelestialCouple } from './components/CelestialCouple';
import { CelestialCountdown } from './components/CelestialCountdown';
import { CelestialEvent } from './components/CelestialEvent';
import { CelestialStory } from './components/CelestialStory';
import { CelestialGallery } from './components/CelestialGallery';
import { CelestialRsvp } from './components/CelestialRsvp';
import { CelestialPersonalMessage } from './components/CelestialPersonalMessage';
import { CelestialGift } from './components/CelestialGift';
import { CelestialClosing } from './components/CelestialClosing';
import { CelestialDock } from './components/CelestialDock';
import { CelestialAmbientParticles } from './components/CelestialAmbientParticles';
import { CelestialMidnightData, DEFAULT_CELESTIAL_DATA } from './types';
import { weddingAudio } from '../../utils/audio';

export interface TemplateCelestialMidnightProps {
  data?: Partial<CelestialMidnightData>;
  onBackToCatalog?: () => void;
}

export const TemplateCelestialMidnight: React.FC<TemplateCelestialMidnightProps> = ({
  data = {},
  onBackToCatalog,
}) => {
  const weddingData: CelestialMidnightData = {
    ...DEFAULT_CELESTIAL_DATA,
    ...data,
    groom: { ...DEFAULT_CELESTIAL_DATA.groom, ...data.groom },
    bride: { ...DEFAULT_CELESTIAL_DATA.bride, ...data.bride },
    event: { ...DEFAULT_CELESTIAL_DATA.event, ...data.event },
    story: data.story || DEFAULT_CELESTIAL_DATA.story,
    gallery: data.gallery || DEFAULT_CELESTIAL_DATA.gallery,
    giftAccounts: data.giftAccounts || DEFAULT_CELESTIAL_DATA.giftAccounts,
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
    <div className="min-h-screen bg-[#070B19] text-[#F8FAFC] selection:bg-[#E2E8F0] selection:text-[#070B19] relative w-full flex flex-col lg:flex-row items-start justify-start">
      {onBackToCatalog && (
        <button
          onClick={onBackToCatalog}
          className="fixed top-5 left-5 z-50 flex items-center gap-1.5 px-3.5 py-2 bg-[#0D152E]/90 hover:bg-[#1E293B] text-[#E2E8F0] rounded-full shadow-lg border border-[#CBD5E1]/40 font-sans text-xs font-semibold backdrop-blur-md transition-all active:scale-95 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Katalog</span>
        </button>
      )}

      <CelestialDesktopCover data={weddingData} />

      <div className="w-full lg:w-[430px] lg:ml-auto min-h-screen relative bg-[#070B19] shadow-[-16px_0_40px_rgba(0,0,0,0.75)]">
        {isCoverMounted && (
          <CelestialCover
            data={weddingData}
            guestName={guestName}
            onOpen={handleOpenInvitation}
          />
        )}

        <main className="w-full">
          <CelestialGreeting />
          <CelestialCouple groom={weddingData.groom} bride={weddingData.bride} />
          <CelestialCountdown targetDateIso={weddingData.event.isoDate} />
          <CelestialEvent event={weddingData.event} />
          <CelestialStory story={weddingData.story} />
          <CelestialGallery gallery={weddingData.gallery} />
          <CelestialRsvp guestName={guestName} />
          <CelestialPersonalMessage />
          <CelestialGift accounts={weddingData.giftAccounts} />
          <CelestialClosing data={weddingData} />
        </main>
      </div>

      {/* Viewport-Fixed Starlight & Crescent Moons + Navigation Dock */}
      {!isCoverMounted && (
        <>
          <CelestialAmbientParticles />
          <CelestialDock
            isAudioPlaying={isAudioPlaying}
            onToggleAudio={handleToggleAudio}
          />
        </>
      )}
    </div>
  );
};
