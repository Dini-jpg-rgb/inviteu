"use client";

import React from 'react';
import { Heart, Calendar, BookOpen, Image, MessageSquare, Mic, Gift, Disc } from 'lucide-react';

interface EmeraldDockProps {
  isAudioPlaying: boolean;
  onToggleAudio: () => void;
}

export const EmeraldDock: React.FC<EmeraldDockProps> = ({ isAudioPlaying, onToggleAudio }) => {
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
        className="fixed bottom-20 right-4 lg:right-5 z-40 w-11 h-11 rounded-full bg-[#0F2920]/95 border border-[#D4AF6A]/65 text-[#E8C988] shadow-xl backdrop-blur-md flex items-center justify-center cursor-pointer active:scale-95 transition-all"
      >
        <Disc className={`w-5 h-5 ${isAudioPlaying ? 'animate-spin' : ''}`} />
      </button>

      {/* High-contrast Deep Emerald Capsule (valid Tailwind /95 opacity so crisp over both dark emerald and light cream sections) */}
      <nav className="fixed bottom-3 left-1/2 lg:left-[calc(100%-215px)] -translate-x-1/2 z-40 w-[92%] max-w-[390px] px-2.5 py-2 rounded-full bg-[#0A1F18]/95 backdrop-blur-md border border-[#D4AF6A]/50 shadow-[0_10px_30px_rgba(0,0,0,0.6)] flex items-center justify-around">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              onClick={() => scrollTo(item.id)}
              className="flex flex-col items-center gap-0.5 text-[#D8E7DE] hover:text-[#E8C988] transition-colors cursor-pointer px-1.5 py-0.5"
            >
              <Icon className="w-3.5 h-3.5 text-[#E8C988]" />
              <span className="font-sans text-[9px] font-medium tracking-wide">{item.label}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
};
