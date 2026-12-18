"use client";

import React from 'react';
import { Heart, Calendar, BookOpen, Image, MessageSquare, Gift, Disc3, Mic } from 'lucide-react';

interface ParthaStarDockProps {
  isPlaying: boolean;
  onToggleMusic: () => void;
}

export const ParthaStarDock: React.FC<ParthaStarDockProps> = ({
  isPlaying,
  onToggleMusic,
}) => {
  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <>
      {/* Floating Rotating Vinyl Music Button */}
      <button
        onClick={onToggleMusic}
        aria-label={isPlaying ? 'Jeda Musik Latar' : 'Putar Musik Latar'}
        className="fixed bottom-20 right-4 z-40 w-11 h-11 rounded-full bg-[#0d233a] border-2 border-[#cfa866] text-[#f4cf68] flex items-center justify-center shadow-xl active:scale-90 transition-all cursor-pointer overflow-hidden group"
      >
        <Disc3
          className={`w-6 h-6 text-[#f4cf68] transition-transform duration-700 ${
            isPlaying ? 'animate-[spin_4s_linear_infinite]' : 'rotate-0'
          }`}
        />
        <div className="absolute inset-0 rounded-full border border-white/20 pointer-events-none" />
      </button>

      {/* Floating Bottom Navigation Dock (Centered over mobile frame on desktop) */}
      <nav className="fixed bottom-4 left-1/2 -translate-x-1/2 lg:left-auto lg:right-[215px] lg:translate-x-1/2 z-40 w-[92%] max-w-[380px] bg-[#07131e]/90 border border-[#cfa866]/40 backdrop-blur-md rounded-full px-2 py-2 shadow-[0_8px_32px_rgba(0,0,0,0.7)] flex items-center justify-around">
        {[
          { label: 'Mempelai', id: 'couple', icon: Heart },
          { label: 'Acara', id: 'event', icon: Calendar },
          { label: 'Kisah', id: 'story', icon: BookOpen },
          { label: 'Galeri', id: 'gallery', icon: Image },
          { label: 'RSVP', id: 'rsvp', icon: MessageSquare },
          { label: 'Pesan', id: 'personal-message', icon: Mic },
          { label: 'Kado', id: 'gift', icon: Gift },
        ].map((item, idx) => {
          const Icon = item.icon;
          return (
            <button
              key={idx}
              onClick={() => scrollTo(item.id)}
              className="flex flex-col items-center justify-center py-1 px-1.5 text-[#fbf8f3]/75 hover:text-[#f4cf68] active:scale-95 transition-all cursor-pointer group"
            >
              <Icon className="w-3.5 h-3.5 transition-transform group-hover:scale-115 text-[#f4cf68]" />
              <span className="text-[9px] font-sans font-medium mt-0.5 tracking-wider">
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>
    </>
  );
};
