"use client";

import React from 'react';

const FALLING_SAKURA = [
  { id: 'sk1', left: '8%', size: 22, delay: '-2.1s', duration: '14.2s', tone: 'blush' },
  { id: 'sk2', left: '84%', size: 20, delay: '-6.2s', duration: '16.0s', tone: 'silk' },
  { id: 'sk3', left: '24%', size: 18, delay: '-10.4s', duration: '13.5s', tone: 'blush' },
  { id: 'sk4', left: '72%', size: 21, delay: '-3.9s', duration: '15.4s', tone: 'deep' },
  { id: 'sk5', left: '48%', size: 19, delay: '-8.5s', duration: '16.8s', tone: 'silk' },
];

const KINTSUGI_PETALS = [
  { id: 'kp1', left: '14%', size: 13, delay: '-1.4s', duration: '11.4s', isGold: true },
  { id: 'kp2', left: '90%', size: 12, delay: '-4.8s', duration: '12.8s', isGold: false },
  { id: 'kp3', left: '34%', size: 11, delay: '-8.1s', duration: '12.0s', isGold: true },
  { id: 'kp4', left: '63%', size: 13, delay: '-3.0s', duration: '13.6s', isGold: false },
  { id: 'kp5', left: '79%', size: 11, delay: '-9.9s', duration: '11.8s', isGold: true },
  { id: 'kp6', left: '6%', size: 12, delay: '-6.4s', duration: '13.0s', isGold: false },
];

const GOLD_MOTES = [
  { id: 0, top: '18%', left: '14%', size: 'w-1.5 h-1.5', delay: '0s' },
  { id: 1, top: '36%', left: '85%', size: 'w-2 h-2', delay: '1.2s' },
  { id: 2, top: '56%', left: '15%', size: 'w-1.5 h-1.5', delay: '2.4s' },
  { id: 3, top: '76%', left: '86%', size: 'w-1.5 h-1.5', delay: '0.9s' },
];

/**
 * Viewport-fixed Drifting Notched Cherry Blossom Petals & Kintsugi Gold Leaf Flakes.
 * Uses battle-tested voguePetalFall / vogueFoilFall keyframes with negative delays so sakura
 * petals are visibly drifting across the screen immediately upon opening.
 */
export const SakuraAmbientParticles: React.FC = () => {
  return (
    <div className="pointer-events-none fixed inset-y-0 right-0 w-full lg:w-[430px] z-30 overflow-hidden select-none">
      {/* 1. Drifting Notched Cherry Blossom Petals */}
      {FALLING_SAKURA.map((petal) => {
        const fill =
          petal.tone === 'silk'
            ? '#FCE4EC'
            : petal.tone === 'deep'
              ? '#E892A5'
              : '#F4B8C4';
        return (
          <div
            key={petal.id}
            style={{
              left: petal.left,
              animationDelay: petal.delay,
              animationDuration: petal.duration,
            }}
            className="absolute top-0 animate-vogue-petal-fall"
          >
            <svg
              width={petal.size}
              height={petal.size}
              viewBox="0 0 24 24"
              fill="none"
              className="drop-shadow-[0_2px_6px_rgba(184,51,59,0.3)]"
            >
              <path
                d="M12 21 C5.8 15.8 3.6 9.4 7.3 4.5 C9.1 2.8 10.9 4.7 12 7.2 C13.1 4.7 14.9 2.8 16.7 4.5 C20.4 9.4 18.2 15.8 12 21 Z"
                fill={fill}
                stroke="#FDF8F5"
                strokeWidth="0.6"
              />
            </svg>
          </div>
        );
      })}

      {/* 2. Drifting Kintsugi Gold Leaf & Mini Blush Sakura Petals */}
      {KINTSUGI_PETALS.map((flake) => (
        <div
          key={flake.id}
          style={{
            left: flake.left,
            animationDelay: flake.delay,
            animationDuration: flake.duration,
          }}
          className="absolute top-0 animate-vogue-foil-fall"
        >
          <svg
            width={flake.size}
            height={flake.size}
            viewBox="0 0 18 18"
            fill="none"
            className="drop-shadow-[0_0_6px_rgba(234,208,162,0.75)]"
          >
            {flake.isGold ? (
              <polygon
                points="3,8 10,2 16,7 13,15 5,14"
                fill="#EAD0A2"
                fillOpacity="0.9"
                stroke="#FDF8F5"
                strokeWidth="0.4"
              />
            ) : (
              <path
                d="M9 16 C4.8 12.2 3.4 7.6 5.8 4.2 C7.1 3 8.2 4.3 9 6 C9.8 4.3 10.9 3 12.2 4.2 C14.6 7.6 13.2 12.2 9 16 Z"
                fill="#F4B8C4"
                fillOpacity="0.88"
              />
            )}
          </svg>
        </div>
      ))}

      {/* 3. Subtle Kintsugi Gold Leaf Motes */}
      {GOLD_MOTES.map((mote) => (
        <div
          key={mote.id}
          style={{
            top: mote.top,
            left: mote.left,
            animationDelay: mote.delay,
          }}
          className={`absolute ${mote.size} rounded-full bg-[#EAD0A2]/85 shadow-[0_0_12px_rgba(234,208,162,0.9)] animate-float`}
        />
      ))}
    </div>
  );
};
