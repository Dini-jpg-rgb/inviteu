"use client";

import React from 'react';
import { Heart, Calendar, BookOpen, Image, MessageSquare, Mic, Gift, Disc } from 'lucide-react';

interface TuscanDockProps {
  isAudioPlaying: boolean;
  onToggleAudio: () => void;
}

export const TuscanDock: React.FC<TuscanDockProps> = ({ isAudioPlaying, onToggleAudio }) => {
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
        className="fixed bottom-20 right-4 lg:right-5 z-40 w-11 h-11 rounded-full bg-[#3B2117]/95 border border-[#E8B878]/65 text-[#F6DFB8] shadow-xl backdrop-blur-md flex items-center justify-center cursor-pointer active:scale-95 transition-all"
      >
        <Disc className={`w-5 h-5 ${isAudioPlaying ? 'animate-spin' : ''}`} />
      </button>

      {/* Valid Tailwind /95 solid espresso dock for sharp contrast over both dark terracotta & light travertine sections */}
      <nav className="fixed bottom-3 left-1/2 lg:left-[calc(100%-215px)] -translate-x-1/2 z-40 w-[92%] max-w-[390px] px-2.5 py-2 rounded-full bg-[#2C1A12]/95 backdrop-blur-md border border-[#E8B878]/50 shadow-[0_10px_30px_rgba(0,0,0,0.65)] flex items-center justify-around">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              onClick={() => scrollTo(item.id)}
              className="flex flex-col items-center gap-0.5 text-[#E5CFC0] hover:text-[#F6DFB8] transition-colors cursor-pointer px-1.5 py-0.5"
            >
              <Icon className="w-3.5 h-3.5 text-[#E8B878]" />
              <span className="font-sans text-[9px] font-medium tracking-wide">{item.label}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
};
