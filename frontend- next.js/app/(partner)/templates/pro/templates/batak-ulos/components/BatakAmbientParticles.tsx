"use client";

import React from 'react';

const ULOS_DIAMONDS = [
  { id: 'bd1', left: '8%', size: 20, delay: '-2.0s', duration: '14.5s', isCrimson: false },
  { id: 'bd2', left: '85%', size: 19, delay: '-6.2s', duration: '16.0s', isCrimson: true },
  { id: 'bd3', left: '24%', size: 17, delay: '-10.5s', duration: '13.8s', isCrimson: false },
  { id: 'bd4', left: '72%', size: 20, delay: '-4.1s', duration: '15.4s', isCrimson: true },
  { id: 'bd5', left: '48%', size: 18, delay: '-8.6s', duration: '16.8s', isCrimson: false },
];

const SORTALI_FOILS = [
  { id: 'sf1', left: '14%', size: 13, delay: '-1.5s', duration: '11.6s', isGold: true },
  { id: 'sf2', left: '90%', size: 12, delay: '-4.9s', duration: '13.0s', isGold: false },
  { id: 'sf3', left: '35%', size: 11, delay: '-8.2s', duration: '12.2s', isGold: true },
  { id: 'sf4', left: '63%', size: 13, delay: '-3.1s', duration: '13.6s', isGold: false },
  { id: 'sf5', left: '79%', size: 11, delay: '-10.0s', duration: '12.0s', isGold: true },
  { id: 'sf6', left: '6%', size: 11, delay: '-6.5s', duration: '13.2s', isGold: false },
];

const GOLD_MOTES = [
  { id: 0, top: '18%', left: '12%', size: 'w-1.5 h-1.5', delay: '0s' },
  { id: 1, top: '34%', left: '84%', size: 'w-2 h-2', delay: '1.1s' },
  { id: 2, top: '54%', left: '16%', size: 'w-1.5 h-1.5', delay: '2.3s' },
  { id: 3, top: '76%', left: '86%', size: 'w-1.5 h-1.5', delay: '0.8s' },
];

/**
 * Viewport-fixed Drifting Woven Ulos Diamonds, Crimson Embers & Sortali Gold Flakes.
 * Uses battle-tested voguePetalFall / vogueFoilFall keyframes with negative delays so woven
 * Batak gold & crimson accents drift visibly across the screen immediately upon opening.
 */
export const BatakAmbientParticles: React.FC = () => {
  return (
    <div className="pointer-events-none fixed inset-y-0 right-0 w-full lg:w-[430px] z-30 overflow-hidden select-none">
      {/* 1. Drifting Woven Ulos Gold & Crimson Diamonds */}
      {ULOS_DIAMONDS.map((spark) => (
        <div
          key={spark.id}
          style={{
            left: spark.left,
            animationDelay: spark.delay,
            animationDuration: spark.duration,
          }}
          className="absolute top-0 animate-vogue-petal-fall"
        >
          <svg
            width={spark.size}
            height={spark.size}
            viewBox="0 0 24 24"
            fill="none"
            className="drop-shadow-[0_2px_6px_rgba(139,30,40,0.45)]"
          >
            <path
              d="M12 2 L20 12 L12 22 L4 12 Z"
              fill={spark.isCrimson ? '#A62833' : '#ECC986'}
              stroke={spark.isCrimson ? '#ECC986' : '#F9F4EE'}
              strokeWidth="0.7"
            />
            <path
              d="M12 7 L16 12 L12 17 L8 12 Z"
              fill={spark.isCrimson ? '#ECC986' : '#8B1E28'}
              fillOpacity="0.65"
            />
          </svg>
        </div>
      ))}

      {/* 2. Shimmering Sortali Gold Leaf & Crimson Ulos Shards */}
      {SORTALI_FOILS.map((foil) => (
        <div
          key={foil.id}
          style={{
            left: foil.left,
            animationDelay: foil.delay,
            animationDuration: foil.duration,
          }}
          className="absolute top-0 animate-vogue-foil-fall"
        >
          <svg
            width={foil.size}
            height={foil.size}
            viewBox="0 0 18 18"
            fill="none"
            className="drop-shadow-[0_0_6px_rgba(236,201,134,0.75)]"
          >
            <polygon
              points="9,2 15,9 9,16 3,9"
              fill={foil.isGold ? '#ECC986' : '#9E242F'}
              fillOpacity="0.88"
              stroke="#F9F4EE"
              strokeWidth="0.4"
            />
          </svg>
        </div>
      ))}

      {/* 3. Warm Woven Gold Fireflies */}
      {GOLD_MOTES.map((mote) => (
        <div
          key={mote.id}
          style={{
            top: mote.top,
            left: mote.left,
            animationDelay: mote.delay,
          }}
          className={`absolute ${mote.size} rounded-full bg-[#ECC986]/85 shadow-[0_0_12px_rgba(236,201,134,0.9)] animate-float`}
        />
      ))}
    </div>
  );
};
