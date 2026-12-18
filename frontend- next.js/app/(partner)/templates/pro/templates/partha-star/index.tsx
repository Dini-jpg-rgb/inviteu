"use client";

import React, { useState, useEffect } from 'react';
import { ArrowLeft } from 'lucide-react';
import { ParthaStarCover } from './components/ParthaStarCover';
import { ParthaStarGreeting } from './components/ParthaStarGreeting';
import { ParthaStarCouple } from './components/ParthaStarCouple';
import { ParthaStarCountdown } from './components/ParthaStarCountdown';
import { ParthaStarEvent } from './components/ParthaStarEvent';
import { ParthaStarStory } from './components/ParthaStarStory';
import { ParthaStarGallery } from './components/ParthaStarGallery';
import { ParthaStarRsvp } from './components/ParthaStarRsvp';
import { ParthaStarPersonalMessage } from './components/ParthaStarPersonalMessage';
import { ParthaStarGift } from './components/ParthaStarGift';
import { ParthaStarClosing } from './components/ParthaStarClosing';
import { ParthaStarDock } from './components/ParthaStarDock';
import { ParthaStarDesktopCover } from './components/ParthaStarDesktopCover';
import { ParthaStarPetals } from './components/ParthaStarPetals';
import { ParthaStarData, DEFAULT_PARTHA_STAR_DATA } from './types';
import { weddingAudio } from '../../utils/audio';

export interface TemplateParthaStarProps {
  data?: Partial<ParthaStarData>;
  sectionOrder?: string[];
  onBackToCatalog?: () => void;
}

const DEFAULT_SECTION_ORDER = [
  'greeting',
  'couple',
  'countdown',
  'event',
  'story',
  'gallery',
  'rsvp',
  'personal-message',
  'gift',
  'closing',
];

export const TemplateParthaStar: React.FC<TemplateParthaStarProps> = ({
  data = {},
  sectionOrder = DEFAULT_SECTION_ORDER,
  onBackToCatalog,
}) => {
  // Merge default data with customized dashboard props
  const weddingData: ParthaStarData = {
    ...DEFAULT_PARTHA_STAR_DATA,
    ...data,
    groom: { ...DEFAULT_PARTHA_STAR_DATA.groom, ...data.groom },
    bride: { ...DEFAULT_PARTHA_STAR_DATA.bride, ...data.bride },
    event: { ...DEFAULT_PARTHA_STAR_DATA.event, ...data.event },
    story: data.story || DEFAULT_PARTHA_STAR_DATA.story,
    gallery: data.gallery || DEFAULT_PARTHA_STAR_DATA.gallery,
    giftAccounts: data.giftAccounts || DEFAULT_PARTHA_STAR_DATA.giftAccounts,
  };

  const [isCoverMounted, setIsCoverMounted] = useState<boolean>(true);
  const [isTransitioning, setIsTransitioning] = useState<boolean>(false);
  const [isAudioPlaying, setIsAudioPlaying] = useState<boolean>(false);
  const [guestName, setGuestName] = useState<string>('Tim Undiksha');

  const songUrl = '/assets/audio/song-partha-star.mp3?v=1';

  // Lock body scroll while cover is mounted to prevent any unwanted scrolling
  useEffect(() => {
    if (isCoverMounted) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isCoverMounted]);

  useEffect(() => {
    // Preload romantic audio
    weddingAudio.setTrack(songUrl);

    // Read URL parameters for personalized guest name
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

  const handleTransitionStart = () => {
    setIsTransitioning(true);
  };

  const handleToggleAudio = () => {
    const newState = weddingAudio.toggle(songUrl);
    setIsAudioPlaying(newState);
  };

  // Dynamic Section Renderer based on sectionOrder prop
  const renderSection = (sectionKey: string) => {
    switch (sectionKey) {
      case 'greeting':
        return <ParthaStarGreeting key="greeting" />;
      case 'couple':
        return (
          <ParthaStarCouple
            key="couple"
            groom={weddingData.groom}
            bride={weddingData.bride}
          />
        );
      case 'countdown':
        return (
          <ParthaStarCountdown
            key="countdown"
            targetDateIso={weddingData.event.isoDate}
          />
        );
      case 'event':
        return <ParthaStarEvent key="event" event={weddingData.event} />;
      case 'story':
        return <ParthaStarStory key="story" story={weddingData.story} />;
      case 'gallery':
        return <ParthaStarGallery key="gallery" gallery={weddingData.gallery} />;
      case 'rsvp':
        return <ParthaStarRsvp key="rsvp" guestName={guestName} />;
      case 'personal-message':
        return <ParthaStarPersonalMessage key="personal-message" />;
      case 'gift':
        return (
          <ParthaStarGift
            key="gift"
            giftAccounts={weddingData.giftAccounts}
          />
        );
      case 'closing':
        return <ParthaStarClosing key="closing" />;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-[#050e17] text-[#fbf8f3] selection:bg-[#cfa866] selection:text-[#07131e] relative w-full flex flex-col lg:flex-row items-start justify-start">
      
      {/* Back to Catalog Floating Button */}
      {onBackToCatalog && (
        <button
          onClick={onBackToCatalog}
          className="fixed top-5 left-5 z-50 flex items-center gap-1.5 px-3.5 py-2 bg-[#07131e]/90 hover:bg-[#0d233a] text-[#f4cf68] rounded-full shadow-lg border border-[#cfa866]/40 font-sans text-xs font-semibold backdrop-blur-md transition-all active:scale-95 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Katalog</span>
        </button>
      )}

      {/* ============================================================ */}
      {/* COLUMN 1: Desktop Hero Cover Showcase (Fixed on Desktop Left) */}
      {/* ============================================================ */}
      <div className="hidden lg:flex lg:w-[calc(100%-430px)] fixed top-0 left-0 h-screen z-10 overflow-hidden border-r border-[#cfa866]/30">
        <ParthaStarDesktopCover guestName={guestName} />
      </div>

      {/* ============================================================ */}
      {/* COLUMN 2: Mobile Invitation Frame (Right Column on Desktop)  */}
      {/* ============================================================ */}
      <div
        className={`w-full lg:w-[430px] lg:min-w-[430px] lg:ml-auto shrink-0 relative flex flex-col items-center bg-[#07131e] shadow-[-10px_0_60px_rgba(0,0,0,0.9)] z-20 ${
          isCoverMounted ? 'h-screen overflow-hidden' : 'min-h-screen'
        }`}
      >
        {/* 1. Opening Cover (locked in place until opened) */}
        {isCoverMounted && (
          <ParthaStarCover
            guestName={guestName}
            onOpen={handleOpenInvitation}
            onTransitionStart={handleTransitionStart}
          />
        )}

        {/* Main Scrollable Content Container (Clamped when cover is active) */}
        <div
          className={`w-full relative transition-all duration-1000 ease-in-out ${
            isTransitioning
              ? 'opacity-100 scale-100'
              : 'opacity-0 scale-98 pointer-events-none max-h-screen overflow-hidden'
          }`}
        >
          {/* Dynamic Sections ordered by sectionOrder */}
          <div className="w-full flex flex-col relative z-10">
            {sectionOrder.map((sectionKey) => renderSection(sectionKey))}
          </div>
        </div>

        {/* Viewport-Fixed Petals, Floating Dock & Music Vinyl (Only visible after opening) */}
        {!isCoverMounted && (
          <>
            <ParthaStarPetals />
            <ParthaStarDock
              isPlaying={isAudioPlaying}
              onToggleMusic={handleToggleAudio}
            />
          </>
        )}
      </div>

    </div>
  );
};
export default TemplateParthaStar;
