"use client";

import React from 'react';

const IMPERIAL_BLOSSOMS = [
  { id: 'cb1', left: '9%', size: 22, delay: '-2.2s', duration: '14.4s', kind: 'plum', tone: 'gold' },
  { id: 'cb2', left: '84%', size: 20, delay: '-6.4s', duration: '15.8s', kind: 'petal', tone: 'blush' },
  { id: 'cb3', left: '24%', size: 19, delay: '-10.1s', duration: '13.6s', kind: 'petal', tone: 'pearl' },
  { id: 'cb4', left: '72%', size: 21, delay: '-3.8s', duration: '15.2s', kind: 'plum', tone: 'blush' },
  { id: 'cb5', left: '48%', size: 19, delay: '-8.6s', duration: '16.5s', kind: 'petal', tone: 'gold' },
];

const GOLD_LEAF_FOILS = [
  { id: 'gf1', left: '15%', size: 13, delay: '-1.5s', duration: '11.4s', isGold: true },
  { id: 'gf2', left: '89%', size: 12, delay: '-4.9s', duration: '12.9s', isGold: false },
  { id: 'gf3', left: '34%', size: 12, delay: '-8.0s', duration: '12.1s', isGold: true },
  { id: 'gf4', left: '62%', size: 13, delay: '-3.1s', duration: '13.5s', isGold: false },
  { id: 'gf5', left: '78%', size: 11, delay: '-9.8s', duration: '11.9s', isGold: true },
  { id: 'gf6', left: '6%', size: 12, delay: '-6.3s', duration: '13.1s', isGold: true },
];

const LANTERN_MOTES = [
  { id: 0, top: '18%', left: '13%', size: 'w-1.5 h-1.5', delay: '0s' },
  { id: 1, top: '36%', left: '85%', size: 'w-2 h-2', delay: '1.2s' },
  { id: 2, top: '57%', left: '14%', size: 'w-1.5 h-1.5', delay: '2.3s' },
  { id: 3, top: '76%', left: '86%', size: 'w-1.5 h-1.5', delay: '0.9s' },
];

/**
 * Viewport-fixed Imperial Chinese Falling Ambient Particles:
 * 1. Drifting Plum Blossoms (梅花) & Champagne/Blush Peony Petals (high contrast on Imperial Red & Warm Ivory)
 * 2. Shimmering Imperial Gold Leaf Flakes (金箔)
 * 3. Soft Golden Lantern Motes (zero Gemini 4-point stars)
 */
export const ChineseAmbientParticles: React.FC = () => {
  return (
    <div className="pointer-events-none fixed inset-y-0 right-0 w-full lg:w-[430px] z-30 overflow-hidden select-none">
      {/* 1. Drifting Plum Blossoms & Peony Petals */}
      {IMPERIAL_BLOSSOMS.map((item) => {
        const fill =
          item.tone === 'gold'
            ? '#F5DFB0'
            : item.tone === 'pearl'
              ? '#FAF3E8'
              : '#FAD4D8';
        return (
          <div
            key={item.id}
            style={{
              left: item.left,
              animationDelay: item.delay,
              animationDuration: item.duration,
            }}
            className="absolute top-0 animate-vogue-petal-fall"
          >
            <svg
              width={item.size}
              height={item.size}
              viewBox="0 0 24 24"
              fill="none"
              className="drop-shadow-[0_2px_6px_rgba(74,9,13,0.45)]"
            >
              {item.kind === 'plum' ? (
                <>
                  {/* 5-Petal Imperial Plum Blossom (梅花) */}
                  <circle cx="12" cy="6.2" r="3.6" fill={fill} stroke="#B8862D" strokeWidth="0.65" />
                  <circle cx="17.5" cy="10.2" r="3.6" fill={fill} stroke="#B8862D" strokeWidth="0.65" />
                  <circle cx="15.4" cy="16.6" r="3.6" fill={fill} stroke="#B8862D" strokeWidth="0.65" />
                  <circle cx="8.6" cy="16.6" r="3.6" fill={fill} stroke="#B8862D" strokeWidth="0.65" />
                  <circle cx="6.5" cy="10.2" r="3.6" fill={fill} stroke="#B8862D" strokeWidth="0.65" />
                  <circle cx="12" cy="12" r="2.2" fill="#9E141B" stroke="#E5C17B" strokeWidth="0.7" />
                </>
              ) : (
                <>
                  {/* Graceful Silk Peony Petal */}
                  <path
                    d="M12 21 C5.6 16.2 3.8 9.6 7.4 4.8 C9.2 3.2 10.9 4.8 12 6.8 C13.1 4.8 14.8 3.2 16.6 4.8 C20.2 9.6 18.4 16.2 12 21 Z"
                    fill={fill}
                    stroke="#B8862D"
                    strokeWidth="0.65"
                  />
                  <path
                    d="M12 7.5 L12 18"
                    stroke="#C9963B"
                    strokeOpacity="0.45"
                    strokeWidth="0.75"
                    strokeLinecap="round"
                  />
                </>
              )}
            </svg>
          </div>
        );
      })}

      {/* 2. Drifting Imperial Gold Leaf Flakes (金箔) & Mini Silk Petals */}
      {GOLD_LEAF_FOILS.map((flake) => (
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
            className="drop-shadow-[0_0_6px_rgba(229,193,123,0.8)]"
          >
            {flake.isGold ? (
              <polygon
                points="3,7 10,2 16,7 13,15 5,14"
                fill="#E5C17B"
                fillOpacity="0.92"
                stroke="#FFF3D1"
                strokeWidth="0.45"
              />
            ) : (
              <path
                d="M9 16 C4.8 12.2 3.5 7.6 5.9 4.2 C7.2 3.1 8.2 4.3 9 5.9 C9.8 4.3 10.8 3.1 12.1 4.2 C14.5 7.6 13.2 12.2 9 16 Z"
                fill="#FAD4D8"
                fillOpacity="0.9"
                stroke="#C9963B"
                strokeWidth="0.45"
              />
            )}
          </svg>
        </div>
      ))}

      {/* 3. Subtle Golden Lantern Motes */}
      {LANTERN_MOTES.map((mote) => (
        <div
          key={mote.id}
          style={{
            top: mote.top,
            left: mote.left,
            animationDelay: mote.delay,
          }}
          className={`absolute ${mote.size} rounded-full bg-[#F5DFB0]/85 shadow-[0_0_12px_rgba(229,193,123,0.95)] animate-float`}
        />
      ))}
    </div>
  );
};
