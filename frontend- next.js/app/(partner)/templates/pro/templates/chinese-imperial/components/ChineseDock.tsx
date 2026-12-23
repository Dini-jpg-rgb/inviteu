"use client";

import React from 'react';
import { Heart, Calendar, BookOpen, Image, MessageSquare, Mic, Gift, Disc3 } from 'lucide-react';

interface ChineseDockProps {
  isAudioPlaying: boolean;
  onToggleAudio: () => void;
}

export const ChineseDock: React.FC<ChineseDockProps> = ({ isAudioPlaying, onToggleAudio }) => {
  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const navItems = [
    { label: 'Mempelai', id: 'couple', Icon: Heart },
    { label: 'Acara', id: 'event', Icon: Calendar },
    { label: 'Kisah', id: 'story', Icon: BookOpen },
    { label: 'Galeri', id: 'gallery', Icon: Image },
    { label: 'RSVP', id: 'rsvp', Icon: MessageSquare },
    { label: 'Pesan', id: 'personal-message', Icon: Mic },
    { label: 'Angpao', id: 'gift', Icon: Gift },
  ];

  return (
    <>
      <button
        onClick={onToggleAudio}
        aria-label={isAudioPlaying ? 'Jeda Musik' : 'Putar Musik'}
        className="fixed bottom-20 right-4 z-40 w-11 h-11 rounded-full bg-[#8C1616] border-2 border-[#E5C17B] text-[#F5DFB0] flex items-center justify-center shadow-xl active:scale-90 transition-all cursor-pointer"
      >
        <Disc3
          className={`w-6 h-6 text-[#F5DFB0] ${
            isAudioPlaying ? 'animate-[spin_4s_linear_infinite]' : ''
          }`}
        />
      </button>

      <nav
        style={{ backgroundColor: 'rgba(54, 6, 10, 0.94)' }}
        className="fixed bottom-4 left-1/2 -translate-x-1/2 lg:left-[calc(100%-215px)] z-40 w-[94%] max-w-[392px] border border-[#E5C17B]/65 backdrop-blur-md rounded-full px-2.5 py-2 shadow-[0_8px_32px_rgba(0,0,0,0.7)] flex items-center justify-around"
      >
        {navItems.map(({ label, id, Icon }) => (
          <button
            key={id}
            onClick={() => scrollTo(id)}
            className="flex flex-col items-center justify-center py-1 px-1.5 text-[#F5DFB0]/85 hover:text-[#E5C17B] active:scale-95 transition-all cursor-pointer"
          >
            <Icon className="w-4 h-4" />
            <span className="text-[9px] font-sans font-medium mt-0.5 tracking-wide">{label}</span>
          </button>
        ))}
      </nav>
    </>
  );
};
