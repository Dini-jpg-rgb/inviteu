"use client";

import React, { useState, useEffect } from 'react';
import { ArrowLeft } from 'lucide-react';
import { TuscanDesktopCover } from './components/TuscanDesktopCover';
import { TuscanCover } from './components/TuscanCover';
import { TuscanGreeting } from './components/TuscanGreeting';
import { TuscanCouple } from './components/TuscanCouple';
import { TuscanCountdown } from './components/TuscanCountdown';
import { TuscanEvent } from './components/TuscanEvent';
import { TuscanStory } from './components/TuscanStory';
import { TuscanGallery } from './components/TuscanGallery';
import { TuscanRsvp } from './components/TuscanRsvp';
import { TuscanPersonalMessage } from './components/TuscanPersonalMessage';
import { TuscanGift } from './components/TuscanGift';
import { TuscanClosing } from './components/TuscanClosing';
import { TuscanDock } from './components/TuscanDock';
import { TuscanAmbientParticles } from './components/TuscanAmbientParticles';
import { TuscanTerracottaData, DEFAULT_TUSCAN_DATA } from './types';
import { weddingAudio } from '../../utils/audio';

export interface TemplateTuscanTerracottaProps {
  data?: Partial<TuscanTerracottaData>;
  onBackToCatalog?: () => void;
}

export const TemplateTuscanTerracotta: React.FC<TemplateTuscanTerracottaProps> = ({
  data = {},
  onBackToCatalog,
}) => {
  const weddingData: TuscanTerracottaData = {
    ...DEFAULT_TUSCAN_DATA,
    ...data,
    groom: { ...DEFAULT_TUSCAN_DATA.groom, ...data.groom },
    bride: { ...DEFAULT_TUSCAN_DATA.bride, ...data.bride },
    event: { ...DEFAULT_TUSCAN_DATA.event, ...data.event },
    story: data.story || DEFAULT_TUSCAN_DATA.story,
    gallery: data.gallery || DEFAULT_TUSCAN_DATA.gallery,
    giftAccounts: data.giftAccounts || DEFAULT_TUSCAN_DATA.giftAccounts,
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
    <div className="min-h-screen bg-[#2C1A12] text-[#FAF5EE] selection:bg-[#A84A2E] selection:text-[#FAF5EE] relative w-full flex flex-col lg:flex-row items-start justify-start">
      {onBackToCatalog && (
        <button
          onClick={onBackToCatalog}
          className="fixed top-5 left-5 z-50 flex items-center gap-1.5 px-3.5 py-2 bg-[#3B2117]/90 hover:bg-[#5A291A] text-[#F6DFB8] rounded-full shadow-lg border border-[#E8B878]/45 font-sans text-xs font-semibold backdrop-blur-md transition-all active:scale-95 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Katalog</span>
        </button>
      )}

      <TuscanDesktopCover data={weddingData} />

      <div className="w-full lg:w-[430px] lg:ml-auto min-h-screen relative bg-[#2C1A12] shadow-[-16px_0_40px_rgba(0,0,0,0.65)]">
        {isCoverMounted && (
          <TuscanCover
            data={weddingData}
            guestName={guestName}
            onOpen={handleOpenInvitation}
          />
        )}

        <main className="w-full">
          <TuscanGreeting />
          <TuscanCouple groom={weddingData.groom} bride={weddingData.bride} />
          <TuscanCountdown targetDateIso={weddingData.event.isoDate} />
          <TuscanEvent event={weddingData.event} />
          <TuscanStory story={weddingData.story} />
          <TuscanGallery gallery={weddingData.gallery} />
          <TuscanRsvp guestName={guestName} />
          <TuscanPersonalMessage />
          <TuscanGift accounts={weddingData.giftAccounts} />
          <TuscanClosing data={weddingData} />
        </main>
      </div>

      {/* Mounted outside right-column container so fixed particles & dock remain cleanly viewport-anchored */}
      {!isCoverMounted && (
        <>
          <TuscanAmbientParticles />
          <TuscanDock
            isAudioPlaying={isAudioPlaying}
            onToggleAudio={handleToggleAudio}
          />
        </>
      )}
    </div>
  );
};
