"use client";

import React, { useState, useEffect } from 'react';
import { ArrowLeft } from 'lucide-react';
import { SakuraDesktopCover } from './components/SakuraDesktopCover';
import { SakuraCover } from './components/SakuraCover';
import { SakuraGreeting } from './components/SakuraGreeting';
import { SakuraCouple } from './components/SakuraCouple';
import { SakuraCountdown } from './components/SakuraCountdown';
import { SakuraEvent } from './components/SakuraEvent';
import { SakuraStory } from './components/SakuraStory';
import { SakuraGallery } from './components/SakuraGallery';
import { SakuraRsvp } from './components/SakuraRsvp';
import { SakuraPersonalMessage } from './components/SakuraPersonalMessage';
import { SakuraGift } from './components/SakuraGift';
import { SakuraClosing } from './components/SakuraClosing';
import { SakuraDock } from './components/SakuraDock';
import { SakuraAmbientParticles } from './components/SakuraAmbientParticles';
import { SakuraKyotoData, DEFAULT_SAKURA_DATA } from './types';
import { weddingAudio } from '../../utils/audio';

export interface TemplateSakuraKyotoProps {
  data?: Partial<SakuraKyotoData>;
  onBackToCatalog?: () => void;
}

export const TemplateSakuraKyoto: React.FC<TemplateSakuraKyotoProps> = ({
  data = {},
  onBackToCatalog,
}) => {
  const weddingData: SakuraKyotoData = {
    ...DEFAULT_SAKURA_DATA,
    ...data,
    groom: { ...DEFAULT_SAKURA_DATA.groom, ...data.groom },
    bride: { ...DEFAULT_SAKURA_DATA.bride, ...data.bride },
    event: { ...DEFAULT_SAKURA_DATA.event, ...data.event },
    story: data.story || DEFAULT_SAKURA_DATA.story,
    gallery: data.gallery || DEFAULT_SAKURA_DATA.gallery,
    giftAccounts: data.giftAccounts || DEFAULT_SAKURA_DATA.giftAccounts,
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
    <div className="min-h-screen bg-[#1E1518] text-[#FDF8F5] selection:bg-[#B8333B] selection:text-[#FDF8F5] relative w-full flex flex-col lg:flex-row items-start justify-start">
      {onBackToCatalog && (
        <button
          onClick={onBackToCatalog}
          className="fixed top-5 left-5 z-50 flex items-center gap-1.5 px-3.5 py-2 bg-[#2B1B20]/90 hover:bg-[#3F242D] text-[#F4B8C4] rounded-full shadow-lg border border-[#EAD0A2]/45 font-sans text-xs font-semibold backdrop-blur-md transition-all active:scale-95 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Katalog</span>
        </button>
      )}

      <SakuraDesktopCover data={weddingData} />

      <div className="w-full lg:w-[430px] lg:ml-auto min-h-screen relative bg-[#1E1518] shadow-[-16px_0_40px_rgba(0,0,0,0.65)]">
        {isCoverMounted && (
          <SakuraCover
            data={weddingData}
            guestName={guestName}
            onOpen={handleOpenInvitation}
          />
        )}

        <main className="w-full">
          <SakuraGreeting />
          <SakuraCouple groom={weddingData.groom} bride={weddingData.bride} />
          <SakuraCountdown targetDateIso={weddingData.event.isoDate} />
          <SakuraEvent event={weddingData.event} />
          <SakuraStory story={weddingData.story} />
          <SakuraGallery gallery={weddingData.gallery} />
          <SakuraRsvp guestName={guestName} />
          <SakuraPersonalMessage />
          <SakuraGift accounts={weddingData.giftAccounts} />
          <SakuraClosing data={weddingData} />
        </main>
      </div>

      {/* Mounted outside right-column container so fixed particles & dock remain cleanly viewport-anchored */}
      {!isCoverMounted && (
        <>
          <SakuraAmbientParticles />
          <SakuraDock
            isAudioPlaying={isAudioPlaying}
            onToggleAudio={handleToggleAudio}
          />
        </>
      )}
    </div>
  );
};
