"use client";

import React from 'react';

const FALLING_STARS = [
  { id: 'cs1', left: '8%', size: 18, delay: '-2s', duration: '14.5s', kind: 'star' },
  { id: 'cs2', left: '85%', size: 17, delay: '-6.2s', duration: '16.5s', kind: 'moon' },
  { id: 'cs3', left: '24%', size: 15, delay: '-10.5s', duration: '13.8s', kind: 'star' },
  { id: 'cs4', left: '72%', size: 16, delay: '-4.1s', duration: '15.5s', kind: 'moon' },
  { id: 'cs5', left: '48%', size: 14, delay: '-8.8s', duration: '17s', kind: 'star' },
];

const ICE_STARDUST = [
  { id: 'id1', left: '14%', size: 11, delay: '-1.4s', duration: '11.5s', isIce: true },
  { id: 'id2', left: '90%', size: 10, delay: '-4.9s', duration: '13s', isIce: false },
  { id: 'id3', left: '34%', size: 9, delay: '-8.1s', duration: '12.2s', isIce: true },
  { id: 'id4', left: '63%', size: 12, delay: '-3.2s', duration: '13.8s', isIce: false },
  { id: 'id5', left: '79%', size: 10, delay: '-10.1s', duration: '12s', isIce: true },
  { id: 'id6', left: '6%', size: 9, delay: '-6.6s', duration: '13.2s', isIce: false },
];

const TWINKLE_DOTS = [
  { id: 0, top: '16%', left: '12%', size: 'w-1.5 h-1.5', delay: '0s' },
  { id: 1, top: '34%', left: '86%', size: 'w-2 h-2', delay: '1.1s' },
  { id: 2, top: '58%', left: '15%', size: 'w-1.5 h-1.5', delay: '2.2s' },
  { id: 3, top: '76%', left: '88%', size: 'w-1.5 h-1.5', delay: '0.7s' },
];

/**
 * Viewport-fixed Drifting Silver Starlight, Mini Crescent Moons & Ice-Blue Stardust.
 * Uses negative delays so stars & moons are visibly drifting across the screen immediately.
 */
export const CelestialAmbientParticles: React.FC = () => {
  return (
    <div className="pointer-events-none fixed inset-y-0 right-0 w-full lg:w-[430px] z-30 overflow-hidden select-none">
      {/* 1. Drifting 4-Point Silver Stars & Mini Crescent Moons */}
      {FALLING_STARS.map((item) => (
        <div
          key={item.id}
          style={{
            left: item.left,
            animationDelay: item.delay,
            animationDuration: item.duration,
          }}
          className="absolute top-0 animate-vogue-petal-fall"
        >
          {item.kind === 'moon' ? (
            <svg
              width={item.size}
              height={item.size}
              viewBox="0 0 24 24"
              fill="none"
              className="drop-shadow-[0_0_8px_rgba(186,230,253,0.75)]"
            >
              <path
                d="M15.5 3.5C10.5 4.2 6.8 8.4 6.8 13.5C6.8 18.6 10.5 22.2 15.5 22.8C12.2 21.1 10.2 17.6 10.2 13.5C10.2 9.4 12.2 5.4 15.5 3.5Z"
                fill="#E2E8F0"
                stroke="#BAE6FD"
                strokeWidth="0.6"
              />
            </svg>
          ) : (
            <svg
              width={item.size}
              height={item.size}
              viewBox="0 0 24 24"
              fill="none"
              className="drop-shadow-[0_0_10px_rgba(226,232,240,0.85)]"
            >
              <path
                d="M12 2L14.9 8.26L21.8 9.27L16.8 14.14L18 21L12 17.77L6 21L7.2 14.14L2.2 9.27L9.1 8.26L12 2Z"
                fill="#F8FAFC"
              />
            </svg>
          )}
        </div>
      ))}

      {/* 2. Shimmering Ice-Blue & Platinum Stardust Orbs */}
      {ICE_STARDUST.map((dust) => (
        <div
          key={dust.id}
          style={{
            left: dust.left,
            animationDelay: dust.delay,
            animationDuration: dust.duration,
          }}
          className="absolute top-0 animate-vogue-foil-fall"
        >
          <svg
            width={dust.size}
            height={dust.size}
            viewBox="0 0 18 18"
            fill="none"
            className="drop-shadow-[0_0_7px_rgba(125,211,252,0.8)]"
          >
            <circle cx="9" cy="9" r="6.5" fill={dust.isIce ? '#7DD3FC' : '#CBD5E1'} fillOpacity="0.24" />
            <circle cx="9" cy="9" r="3" fill={dust.isIce ? '#BAE6FD' : '#F1F5F9'} />
          </svg>
        </div>
      ))}

      {/* 3. Soft Twinkling Starlight Anchors */}
      {TWINKLE_DOTS.map((dot) => (
        <div
          key={dot.id}
          style={{
            top: dot.top,
            left: dot.left,
            animationDelay: dot.delay,
          }}
          className={`absolute ${dot.size} rounded-full bg-[#E2E8F0]/85 shadow-[0_0_12px_rgba(226,232,240,0.9)] animate-float`}
        />
      ))}
    </div>
  );
};
