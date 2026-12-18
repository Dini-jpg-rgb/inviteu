"use client";

import React, { useState, useEffect } from 'react';
import { ArrowLeft } from 'lucide-react';
import { BatakDesktopCover } from './components/BatakDesktopCover';
import { BatakCover } from './components/BatakCover';
import { BatakGreeting } from './components/BatakGreeting';
import { BatakCouple } from './components/BatakCouple';
import { BatakCountdown } from './components/BatakCountdown';
import { BatakEvent } from './components/BatakEvent';
import { BatakStory } from './components/BatakStory';
import { BatakGallery } from './components/BatakGallery';
import { BatakRsvp } from './components/BatakRsvp';
import { BatakPersonalMessage } from './components/BatakPersonalMessage';
import { BatakGift } from './components/BatakGift';
import { BatakClosing } from './components/BatakClosing';
import { BatakDock } from './components/BatakDock';
import { BatakAmbientParticles } from './components/BatakAmbientParticles';
import { BatakUlosData, DEFAULT_BATAK_DATA } from './types';
import { weddingAudio } from '../../utils/audio';

export interface TemplateBatakUlosProps {
  data?: Partial<BatakUlosData>;
  onBackToCatalog?: () => void;
}

export const TemplateBatakUlos: React.FC<TemplateBatakUlosProps> = ({
  data = {},
  onBackToCatalog,
}) => {
  const weddingData: BatakUlosData = {
    ...DEFAULT_BATAK_DATA,
    ...data,
    groom: { ...DEFAULT_BATAK_DATA.groom, ...data.groom },
    bride: { ...DEFAULT_BATAK_DATA.bride, ...data.bride },
    event: { ...DEFAULT_BATAK_DATA.event, ...data.event },
    story: data.story || DEFAULT_BATAK_DATA.story,
    gallery: data.gallery || DEFAULT_BATAK_DATA.gallery,
    giftAccounts: data.giftAccounts || DEFAULT_BATAK_DATA.giftAccounts,
  };

  const [isCoverMounted, setIsCoverMounted] = useState<boolean>(true);
  const [isAudioPlaying, setIsAudioPlaying] = useState<boolean>(false);
  const [guestName, setGuestName] = useState<string>('Tamu Undangan');

  const songUrl = '/assets/audio/song-batak-ulos.mp3?v=1';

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
    <div className="min-h-screen bg-[#141111] text-[#F9F4EE] selection:bg-[#8B1E28] selection:text-[#F9F4EE] relative w-full flex flex-col lg:flex-row items-start justify-start">
      {onBackToCatalog && (
        <button
          onClick={onBackToCatalog}
          className="fixed top-5 left-5 z-50 flex items-center gap-1.5 px-3.5 py-2 bg-[#2B1216]/90 hover:bg-[#471820] text-[#ECC986] rounded-full shadow-lg border border-[#ECC986]/45 font-sans text-xs font-semibold backdrop-blur-md transition-all active:scale-95 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Katalog</span>
        </button>
      )}

      <BatakDesktopCover data={weddingData} />

      <div className="w-full lg:w-[430px] lg:ml-auto min-h-screen relative bg-[#141111] shadow-[-16px_0_40px_rgba(0,0,0,0.75)]">
        {isCoverMounted && (
          <BatakCover
            data={weddingData}
            guestName={guestName}
            onOpen={handleOpenInvitation}
          />
        )}

        <main className="w-full">
          <BatakGreeting />
          <BatakCouple groom={weddingData.groom} bride={weddingData.bride} />
          <BatakCountdown targetDateIso={weddingData.event.isoDate} />
          <BatakEvent event={weddingData.event} />
          <BatakStory story={weddingData.story} />
          <BatakGallery gallery={weddingData.gallery} />
          <BatakRsvp guestName={guestName} />
          <BatakPersonalMessage />
          <BatakGift accounts={weddingData.giftAccounts} />
          <BatakClosing data={weddingData} />
        </main>
      </div>

      {/* Mounted outside right-column container so fixed particles & dock remain cleanly viewport-anchored */}
      {!isCoverMounted && (
        <>
          <BatakAmbientParticles />
          <BatakDock
            isAudioPlaying={isAudioPlaying}
            onToggleAudio={handleToggleAudio}
          />
        </>
      )}
    </div>
  );
};
