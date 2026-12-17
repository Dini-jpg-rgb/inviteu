"use client";

import React, { useState, useEffect } from 'react';
import { ArrowLeft } from 'lucide-react';
import { EmeraldDesktopCover } from './components/EmeraldDesktopCover';
import { EmeraldCover } from './components/EmeraldCover';
import { EmeraldGreeting } from './components/EmeraldGreeting';
import { EmeraldCouple } from './components/EmeraldCouple';
import { EmeraldCountdown } from './components/EmeraldCountdown';
import { EmeraldEvent } from './components/EmeraldEvent';
import { EmeraldStory } from './components/EmeraldStory';
import { EmeraldGallery } from './components/EmeraldGallery';
import { EmeraldRsvp } from './components/EmeraldRsvp';
import { EmeraldPersonalMessage } from './components/EmeraldPersonalMessage';
import { EmeraldGift } from './components/EmeraldGift';
import { EmeraldClosing } from './components/EmeraldClosing';
import { EmeraldDock } from './components/EmeraldDock';
import { EmeraldFloatingAmbience } from './components/EmeraldOrnaments';
import { EmeraldGardenData, DEFAULT_EMERALD_DATA } from './types';
import { weddingAudio } from '../../utils/audio';

export interface TemplateEmeraldGardenProps {
  data?: Partial<EmeraldGardenData>;
  onBackToCatalog?: () => void;
}

export const TemplateEmeraldGarden: React.FC<TemplateEmeraldGardenProps> = ({
  data = {},
  onBackToCatalog,
}) => {
  const weddingData: EmeraldGardenData = {
    ...DEFAULT_EMERALD_DATA,
    ...data,
    groom: { ...DEFAULT_EMERALD_DATA.groom, ...data.groom },
    bride: { ...DEFAULT_EMERALD_DATA.bride, ...data.bride },
    event: { ...DEFAULT_EMERALD_DATA.event, ...data.event },
    story: data.story || DEFAULT_EMERALD_DATA.story,
    gallery: data.gallery || DEFAULT_EMERALD_DATA.gallery,
    giftAccounts: data.giftAccounts || DEFAULT_EMERALD_DATA.giftAccounts,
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
    <div className="min-h-screen bg-[#0A1F18] text-[#F4F1EA] selection:bg-[#D4AF6A] selection:text-[#0A1F18] relative w-full flex flex-col lg:flex-row items-start justify-start">
      {onBackToCatalog && (
        <button
          onClick={onBackToCatalog}
          className="fixed top-5 left-5 z-50 flex items-center gap-1.5 px-3.5 py-2 bg-[#0F2920]/90 hover:bg-[#16382C] text-[#E8C988] rounded-full shadow-lg border border-[#D4AF6A]/45 font-sans text-xs font-semibold backdrop-blur-md transition-all active:scale-95 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Katalog</span>
        </button>
      )}

      <EmeraldDesktopCover data={weddingData} />

      <div className="w-full lg:w-[430px] lg:ml-auto min-h-screen relative bg-[#0A1F18] shadow-[-16px_0_40px_rgba(0,0,0,0.65)]">
        {isCoverMounted && (
          <EmeraldCover
            data={weddingData}
            guestName={guestName}
            onOpen={handleOpenInvitation}
          />
        )}

        <main className="w-full">
          <EmeraldGreeting />
          <EmeraldCouple groom={weddingData.groom} bride={weddingData.bride} />
          <EmeraldCountdown targetDateIso={weddingData.event.isoDate} />
          <EmeraldEvent event={weddingData.event} />
          <EmeraldStory story={weddingData.story} />
          <EmeraldGallery gallery={weddingData.gallery} />
          <EmeraldRsvp guestName={guestName} />
          <EmeraldPersonalMessage />
          <EmeraldGift accounts={weddingData.giftAccounts} />
          <EmeraldClosing data={weddingData} />
        </main>
      </div>

      {/* Viewport-Fixed Floating Eucalyptus Leaves & Golden Fireflies + Navigation Dock */}
      {!isCoverMounted && (
        <>
          <EmeraldFloatingAmbience />
          <EmeraldDock
            isAudioPlaying={isAudioPlaying}
            onToggleAudio={handleToggleAudio}
          />
        </>
      )}
    </div>
  );
};
