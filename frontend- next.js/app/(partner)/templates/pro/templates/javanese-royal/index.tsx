"use client";

import React, { useState, useEffect } from 'react';
import { ArrowLeft } from 'lucide-react';
import { JavaneseDesktopCover } from './components/JavaneseDesktopCover';
import { JavaneseCover } from './components/JavaneseCover';
import { JavaneseGreeting } from './components/JavaneseGreeting';
import { JavaneseCouple } from './components/JavaneseCouple';
import { JavaneseCountdown } from './components/JavaneseCountdown';
import { JavaneseEvent } from './components/JavaneseEvent';
import { JavaneseStory } from './components/JavaneseStory';
import { JavaneseGallery } from './components/JavaneseGallery';
import { JavaneseRsvp } from './components/JavaneseRsvp';
import { JavanesePersonalMessage } from './components/JavanesePersonalMessage';
import { JavaneseGift } from './components/JavaneseGift';
import { JavaneseClosing } from './components/JavaneseClosing';
import { JavaneseDock } from './components/JavaneseDock';
import { JavaneseAmbientParticles } from './components/JavaneseAmbientParticles';
import { JavaneseRoyalData, DEFAULT_JAVANESE_DATA } from './types';
import { weddingAudio } from '../../utils/audio';

export interface TemplateJavaneseRoyalProps {
  data?: Partial<JavaneseRoyalData>;
  onBackToCatalog?: () => void;
}

export const TemplateJavaneseRoyal: React.FC<TemplateJavaneseRoyalProps> = ({
  data = {},
  onBackToCatalog,
}) => {
  const weddingData: JavaneseRoyalData = {
    ...DEFAULT_JAVANESE_DATA,
    ...data,
    groom: { ...DEFAULT_JAVANESE_DATA.groom, ...data.groom },
    bride: { ...DEFAULT_JAVANESE_DATA.bride, ...data.bride },
    event: { ...DEFAULT_JAVANESE_DATA.event, ...data.event },
    story: data.story || DEFAULT_JAVANESE_DATA.story,
    gallery: data.gallery || DEFAULT_JAVANESE_DATA.gallery,
    giftAccounts: data.giftAccounts || DEFAULT_JAVANESE_DATA.giftAccounts,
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
    <div className="min-h-screen bg-[#170E0A] text-[#F5EDE0] selection:bg-[#D4A656] selection:text-[#170E0A] relative w-full flex flex-col lg:flex-row items-start justify-start">
      {onBackToCatalog && (
        <button
          onClick={onBackToCatalog}
          className="fixed top-5 left-5 z-50 flex items-center gap-1.5 px-3.5 py-2 bg-[#21150F]/90 hover:bg-[#2F1E16] text-[#ECC87E] rounded-full shadow-lg border border-[#D4A656]/45 font-sans text-xs font-semibold backdrop-blur-md transition-all active:scale-95 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Katalog</span>
        </button>
      )}

      <JavaneseDesktopCover data={weddingData} />

      <div className="w-full lg:w-[430px] lg:ml-auto min-h-screen relative bg-[#170E0A] shadow-[-16px_0_40px_rgba(0,0,0,0.75)]">
        {isCoverMounted && (
          <JavaneseCover
            data={weddingData}
            guestName={guestName}
            onOpen={handleOpenInvitation}
          />
        )}

        <main className="w-full">
          <JavaneseGreeting />
          <JavaneseCouple groom={weddingData.groom} bride={weddingData.bride} />
          <JavaneseCountdown targetDateIso={weddingData.event.isoDate} />
          <JavaneseEvent event={weddingData.event} />
          <JavaneseStory story={weddingData.story} />
          <JavaneseGallery gallery={weddingData.gallery} />
          <JavaneseRsvp guestName={guestName} />
          <JavanesePersonalMessage />
          <JavaneseGift accounts={weddingData.giftAccounts} />
          <JavaneseClosing data={weddingData} />
        </main>
      </div>

      {/* Viewport-Fixed Ambient Melati & Gold Leaf + Navigation Dock */}
      {!isCoverMounted && (
        <>
          <JavaneseAmbientParticles />
          <JavaneseDock
            isAudioPlaying={isAudioPlaying}
            onToggleAudio={handleToggleAudio}
          />
        </>
      )}
    </div>
  );
};
