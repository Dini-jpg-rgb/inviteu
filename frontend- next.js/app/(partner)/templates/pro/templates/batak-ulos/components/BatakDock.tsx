"use client";

import React from 'react';
import { Heart, Calendar, BookOpen, Image, MessageSquare, Mic, Gift, Disc } from 'lucide-react';

interface BatakDockProps {
  isAudioPlaying: boolean;
  onToggleAudio: () => void;
}

export const BatakDock: React.FC<BatakDockProps> = ({ isAudioPlaying, onToggleAudio }) => {
  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const navItems = [
    { id: 'couple', label: 'Mempelai', icon: Heart },
    { id: 'event', label: 'Acara', icon: Calendar },
    { id: 'story', label: 'Kisah', icon: BookOpen },
    { id: 'gallery', label: 'Galeri', icon: Image },
    { id: 'rsvp', label: 'RSVP', icon: MessageSquare },
    { id: 'personal-message', label: 'Pesan', icon: Mic },
    { id: 'gift', label: 'Kado', icon: Gift },
  ];

  return (
    <>
      <button
        onClick={onToggleAudio}
        aria-label={isAudioPlaying ? 'Jeda Musik' : 'Putar Musik'}
        className="fixed bottom-20 right-4 lg:right-5 z-40 w-11 h-11 rounded-full bg-[#2B1216]/95 border border-[#ECC986]/65 text-[#ECC986] shadow-xl backdrop-blur-md flex items-center justify-center cursor-pointer active:scale-95 transition-all"
      >
        <Disc className={`w-5 h-5 ${isAudioPlaying ? 'animate-spin' : ''}`} />
      </button>

      {/* Solid Royal Ebony /95 Dock for sharp contrast across dark & light sections */}
      <nav className="fixed bottom-3 left-1/2 lg:left-[calc(100%-215px)] -translate-x-1/2 z-40 w-[92%] max-w-[390px] px-2.5 py-2 rounded-full bg-[#141111]/95 backdrop-blur-md border border-[#ECC986]/50 shadow-[0_10px_30px_rgba(0,0,0,0.7)] flex items-center justify-around">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              onClick={() => scrollTo(item.id)}
              className="flex flex-col items-center gap-0.5 text-[#E8D5C4] hover:text-[#ECC986] transition-colors cursor-pointer px-1.5 py-0.5"
            >
              <Icon className="w-3.5 h-3.5 text-[#ECC986]" />
              <span className="font-sans text-[9px] font-medium tracking-wide">{item.label}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
};
