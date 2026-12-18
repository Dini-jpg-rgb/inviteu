"use client";

import React from 'react';

/**
 * Ambient fluttering butterflies floating gracefully across the screen
 * Uses the user's authentic hand-drawn red/pink crimson butterfly assets.
 * Completely unclipped with smooth 3D flapping & drifting paths.
 */
export const DeaJunaButterflies: React.FC = () => {
  return (
    <div className="fixed inset-y-0 right-0 w-full lg:w-[430px] pointer-events-none z-30 overflow-hidden">
      {/* Butterfly 1: Drifting upwards from right */}
      <div
        className="absolute bottom-20 right-8 w-12 h-12 opacity-90 animate-butterfly-drift"
        style={{ animationDelay: '0s', animationDuration: '16s' }}
      >
        <div className="w-full h-full animate-butterfly-flap drop-shadow-md">
          <img
            src="/assets/dea-juna/butterfly-1.png"
            alt="Crimson Butterfly"
            className="w-full h-full object-contain"
          />
        </div>
      </div>

      {/* Butterfly 2: Drifting upwards from left */}
      <div
        className="absolute bottom-40 left-6 w-10 h-10 opacity-85 animate-butterfly-drift"
        style={{ animationDelay: '5s', animationDuration: '18s' }}
      >
        <div className="w-full h-full animate-butterfly-flap drop-shadow-md">
          <img
            src="/assets/dea-juna/butterfly-2.png"
            alt="Crimson Butterfly"
            className="w-full h-full object-contain scale-x-[-1]"
          />
        </div>
      </div>

      {/* Butterfly 3: Drifting middle right */}
      <div
        className="absolute bottom-10 right-20 w-11 h-11 opacity-80 animate-butterfly-drift"
        style={{ animationDelay: '10s', animationDuration: '20s' }}
      >
        <div className="w-full h-full animate-butterfly-flap drop-shadow-md">
          <img
            src="/assets/dea-juna/butterfly-1.png"
            alt="Crimson Butterfly"
            className="w-full h-full object-contain rotate-[-15deg]"
          />
        </div>
      </div>
    </div>
  );
};
