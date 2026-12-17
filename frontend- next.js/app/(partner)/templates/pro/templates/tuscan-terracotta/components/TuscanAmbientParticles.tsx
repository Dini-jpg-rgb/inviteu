"use client";

import React from 'react';

const FALLING_LEAVES = [
  { id: 'tl1', left: '8%', size: 22, delay: '-2.2s', duration: '14.5s', kind: 'olive' },
  { id: 'tl2', left: '85%', size: 20, delay: '-6.4s', duration: '16.2s', kind: 'terracotta' },
  { id: 'tl3', left: '24%', size: 19, delay: '-10.8s', duration: '13.8s', kind: 'olive' },
  { id: 'tl4', left: '72%', size: 21, delay: '-4.0s', duration: '15.6s', kind: 'terracotta' },
  { id: 'tl5', left: '47%', size: 18, delay: '-8.6s', duration: '17s', kind: 'olive' },
];

const SUNLIT_PETALS = [
  { id: 'sp1', left: '14%', size: 13, delay: '-1.5s', duration: '11.5s', isBrass: true },
  { id: 'sp2', left: '90%', size: 12, delay: '-4.9s', duration: '13s', isBrass: false },
  { id: 'sp3', left: '35%', size: 11, delay: '-8.2s', duration: '12.2s', isBrass: true },
  { id: 'sp4', left: '63%', size: 13, delay: '-3.1s', duration: '13.8s', isBrass: false },
  { id: 'sp5', left: '79%', size: 11, delay: '-10.0s', duration: '12s', isBrass: true },
  { id: 'sp6', left: '6%', size: 11, delay: '-6.5s', duration: '13.2s', isBrass: false },
];

const SUN_MOTES = [
  { id: 0, top: '18%', left: '12%', size: 'w-2 h-2', delay: '0s' },
  { id: 1, top: '34%', left: '86%', size: 'w-1.5 h-1.5', delay: '1.1s' },
  { id: 2, top: '54%', left: '15%', size: 'w-1.5 h-1.5', delay: '2.3s' },
  { id: 3, top: '74%', left: '88%', size: 'w-2 h-2', delay: '0.8s' },
];

/**
 * Viewport-fixed Drifting Mediterranean Olive Leaves, Terracotta Petals & Golden Hour Sun Motes.
 * Uses battle-tested voguePetalFall / vogueFoilFall keyframes with negative delays so assets are
 * visibly drifting across the screen immediately upon opening.
 */
export const TuscanAmbientParticles: React.FC = () => {
  return (
    <div className="pointer-events-none fixed inset-y-0 right-0 w-full lg:w-[430px] z-30 overflow-hidden select-none">
      {/* 1. Drifting Olive Leaves & Terracotta Rose Petals */}
      {FALLING_LEAVES.map((item) => (
        <div
          key={item.id}
          style={{
            left: item.left,
            animationDelay: item.delay,
            animationDuration: item.duration,
          }}
          className="absolute top-0 animate-vogue-petal-fall"
        >
          {item.kind === 'olive' ? (
            <svg
              width={item.size}
              height={item.size}
              viewBox="0 0 24 24"
              fill="none"
              className="drop-shadow-[0_2px_6px_rgba(44,26,18,0.45)]"
            >
              <path
                d="M12 2C16.8 6.2 18.2 13.4 12 22C5.8 13.4 7.2 6.2 12 2Z"
                fill="#7A8A65"
                stroke="#A5B88E"
                strokeWidth="0.7"
              />
              <path
                d="M12 4.5V19.5"
                stroke="#49573B"
                strokeWidth="0.8"
                strokeLinecap="round"
                opacity="0.7"
              />
            </svg>
          ) : (
            <svg
              width={item.size}
              height={item.size}
              viewBox="0 0 24 24"
              fill="none"
              className="drop-shadow-[0_2px_6px_rgba(140,59,35,0.45)]"
            >
              <path
                d="M12 3C16.5 3.5 19.5 8 18 13.5C16.8 18 13.5 20.5 11.2 21C7.2 18.8 5 14 6.2 9.2C7.1 5.5 9.4 3.2 12 3Z"
                fill="#C86242"
                stroke="#F0B896"
                strokeWidth="0.6"
              />
            </svg>
          )}
        </div>
      ))}

      {/* 2. Golden Hour Brass & Sunlit Warm Petals */}
      {SUNLIT_PETALS.map((petal) => (
        <div
          key={petal.id}
          style={{
            left: petal.left,
            animationDelay: petal.delay,
            animationDuration: petal.duration,
          }}
          className="absolute top-0 animate-vogue-foil-fall"
        >
          <svg
            width={petal.size}
            height={petal.size}
            viewBox="0 0 18 18"
            fill="none"
            className="drop-shadow-[0_0_6px_rgba(232,184,120,0.75)]"
          >
            {petal.isBrass ? (
              <polygon
                points="3,8 10,2 16,7 13,15 5,14"
                fill="#E8B878"
                fillOpacity="0.88"
                stroke="#FAF5EE"
                strokeWidth="0.4"
              />
            ) : (
              <ellipse
                cx="9"
                cy="9"
                rx="3.4"
                ry="6.5"
                transform="rotate(22 9 9)"
                fill="#D97B59"
                fillOpacity="0.85"
              />
            )}
          </svg>
        </div>
      ))}

      {/* 3. Soft Golden Hour Sunlit Dust Motes */}
      {SUN_MOTES.map((mote) => (
        <div
          key={mote.id}
          style={{
            top: mote.top,
            left: mote.left,
            animationDelay: mote.delay,
          }}
          className={`absolute ${mote.size} rounded-full bg-[#E8B878]/85 shadow-[0_0_12px_rgba(232,184,120,0.9)] animate-float`}
        />
      ))}
    </div>
  );
};
