"use client";

import React, { useMemo } from 'react';

export const DeaJunaPetals: React.FC = () => {
  // Generate a fixed set of realistic drifting petals
  const petals = useMemo(() => {
    return Array.from({ length: 9 }).map((_, i) => ({
      id: i,
      left: `${(i * 11 + 5) % 95}%`,
      delay: `${i * 1.1}s`,
      duration: `${7.5 + (i % 4) * 1.5}s`,
      size: `${14 + (i % 3) * 6}px`,
      isCream: i % 3 === 0,
    }));
  }, []);

  return (
    <div className="pointer-events-none fixed inset-0 z-30 overflow-hidden max-w-[430px] mx-auto select-none">
      {/* Falling Rose Petals */}
      {petals.map((petal) => (
        <div
          key={petal.id}
          style={{
            left: petal.left,
            top: '-20px',
            width: petal.size,
            height: petal.size,
            animationDelay: petal.delay,
            animationDuration: petal.duration,
          }}
          className="absolute animate-petal-fall opacity-0"
        >
          <svg viewBox="0 0 30 30" className="w-full h-full drop-shadow-[0_2px_4px_rgba(142,18,32,0.3)]">
            <path
              d="M15 3 C22 3 27 10 27 17 C27 24 20 28 15 28 C10 28 3 24 3 17 C3 10 8 3 15 3 Z"
              fill={petal.isCream ? '#f6e7c6' : '#a81c2e'}
              opacity={petal.isCream ? '0.75' : '0.65'}
            />
          </svg>
        </div>
      ))}

      {/* Floating Golden Butterfly flying across sections */}
      <div className="absolute top-[28%] right-[8%] w-10 h-10 animate-flutter opacity-75 drop-shadow-[0_4px_8px_rgba(198,163,106,0.4)]">
        <img
          src="/assets/dea-juna/butterfly.png"
          alt="Golden Butterfly"
          className="w-full h-full object-contain filter hue-rotate-[-10deg] brightness-110"
        />
      </div>

      <div className="absolute top-[68%] left-[6%] w-8 h-8 animate-flutter-mirror opacity-60 drop-shadow-[0_4px_8px_rgba(198,163,106,0.4)]">
        <img
          src="/assets/dea-juna/butterfly.png"
          alt="Golden Butterfly"
          className="w-full h-full object-contain filter hue-rotate-[15deg] brightness-105"
        />
      </div>
    </div>
  );
};
