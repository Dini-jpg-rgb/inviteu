"use client";

import React, { useState, useEffect } from 'react';
import { ArrowLeft } from 'lucide-react';
import { ChineseDesktopCover } from './components/ChineseDesktopCover';
import { ChineseCover } from './components/ChineseCover';
import { ChineseGreeting } from './components/ChineseGreeting';
import { ChineseCouple } from './components/ChineseCouple';
import { ChineseCountdown } from './components/ChineseCountdown';
import { ChineseEvent } from './components/ChineseEvent';
import { ChineseStory } from './components/ChineseStory';
import { ChineseGallery } from './components/ChineseGallery';
import { ChineseRsvp } from './components/ChineseRsvp';
import { ChinesePersonalMessage } from './components/ChinesePersonalMessage';
import { ChineseGift } from './components/ChineseGift';
import { ChineseClosing } from './components/ChineseClosing';
import { ChineseDock } from './components/ChineseDock';
import { ChineseAmbientParticles } from './components/ChineseAmbientParticles';
import { ChineseImperialData, DEFAULT_CHINESE_DATA } from './types';
import { weddingAudio } from '../../utils/audio';

export interface TemplateChineseImperialProps {
  data?: Partial<ChineseImperialData>;
  onBackToCatalog?: () => void;
}

export const TemplateChineseImperial: React.FC<TemplateChineseImperialProps> = ({
  data = {},
  onBackToCatalog,
}) => {
  const weddingData: ChineseImperialData = {
    ...DEFAULT_CHINESE_DATA,
    ...data,
    groom: { ...DEFAULT_CHINESE_DATA.groom, ...data.groom },
    bride: { ...DEFAULT_CHINESE_DATA.bride, ...data.bride },
    event: { ...DEFAULT_CHINESE_DATA.event, ...data.event },
    story: data.story || DEFAULT_CHINESE_DATA.story,
    gallery: data.gallery || DEFAULT_CHINESE_DATA.gallery,
    giftAccounts: data.giftAccounts || DEFAULT_CHINESE_DATA.giftAccounts,
  };

  const [isCoverMounted, setIsCoverMounted] = useState<boolean>(true);
  const [isAudioPlaying, setIsAudioPlaying] = useState<boolean>(false);
  const [guestName, setGuestName] = useState<string>('Tim Undiksha');

  const songUrl = '/assets/audio/song-partha-star.mp3?v=1';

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

  useEffect(() => {
    document.body.style.overflow = isCoverMounted ? 'hidden' : 'unset';
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isCoverMounted]);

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
    <div className="min-h-screen bg-[#3B070B] text-[#FAF3E8] selection:bg-[#A8181D] selection:text-[#FAF3E8] relative w-full flex flex-col lg:flex-row items-start justify-start">
      {onBackToCatalog && (
        <button
          onClick={onBackToCatalog}
          className="fixed top-5 left-5 z-50 flex items-center gap-1.5 px-3.5 py-2 bg-[#5C0D12]/90 hover:bg-[#8C1616] text-[#F5DFB0] rounded-full shadow-lg border border-[#E5C17B]/65 font-sans text-xs font-semibold backdrop-blur-md transition-all active:scale-95 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Katalog</span>
        </button>
      )}

      <ChineseDesktopCover data={weddingData} />

      <div className="w-full lg:w-[430px] lg:ml-auto min-h-screen relative bg-[#3B070B] shadow-[-16px_0_40px_rgba(0,0,0,0.75)]">
        {isCoverMounted && (
          <ChineseCover
            data={weddingData}
            guestName={guestName}
            onOpen={handleOpenInvitation}
          />
        )}

        <main className="w-full">
          <ChineseGreeting />
          <ChineseCouple groom={weddingData.groom} bride={weddingData.bride} />
          <ChineseCountdown targetDateIso={weddingData.event.isoDate} />
          <ChineseEvent event={weddingData.event} />
          <ChineseStory story={weddingData.story} />
          <ChineseGallery gallery={weddingData.gallery} />
          <ChineseRsvp guestName={guestName} />
          <ChinesePersonalMessage />
          <ChineseGift accounts={weddingData.giftAccounts} />
          <ChineseClosing data={weddingData} />
        </main>
      </div>

      {!isCoverMounted && (
        <>
          <ChineseAmbientParticles />
          <ChineseDock isAudioPlaying={isAudioPlaying} onToggleAudio={handleToggleAudio} />
        </>
      )}
    </div>
  );
};
