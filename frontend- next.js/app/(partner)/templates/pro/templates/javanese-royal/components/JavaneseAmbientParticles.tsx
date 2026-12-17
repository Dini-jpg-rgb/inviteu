"use client";

import React from 'react';

const MELATI_PETALS = [
  { id: 'jm1', left: '8%', size: 20, delay: '-2.1s', duration: '15s', variant: 0 },
  { id: 'jm2', left: '84%', size: 22, delay: '-6.4s', duration: '16.5s', variant: 1 },
  { id: 'jm3', left: '22%', size: 17, delay: '-10.8s', duration: '14s', variant: 1 },
  { id: 'jm4', left: '71%', size: 19, delay: '-4.2s', duration: '16s', variant: 0 },
  { id: 'jm5', left: '46%', size: 16, delay: '-9.1s', duration: '17.5s', variant: 0 },
];

const KRATON_GOLD_FLAKES = [
  { id: 'kg1', left: '14%', size: 12, delay: '-1.5s', duration: '11.5s', shape: 0 },
  { id: 'kg2', left: '89%', size: 11, delay: '-5.0s', duration: '13s', shape: 1 },
  { id: 'kg3', left: '34%', size: 10, delay: '-8.2s', duration: '12.5s', shape: 2 },
  { id: 'kg4', left: '63%', size: 13, delay: '-3.3s', duration: '14s', shape: 0 },
  { id: 'kg5', left: '78%', size: 11, delay: '-10.4s', duration: '12s', shape: 1 },
  { id: 'kg6', left: '6%', size: 10, delay: '-6.7s', duration: '13.5s', shape: 2 },
];

const KRATON_FIREFLIES = [
  { id: 0, top: '18%', left: '11%', size: 'w-1.5 h-1.5', delay: '0s' },
  { id: 1, top: '38%', left: '86%', size: 'w-2 h-2', delay: '1.2s' },
  { id: 2, top: '62%', left: '14%', size: 'w-1.5 h-1.5', delay: '2.4s' },
  { id: 3, top: '78%', left: '88%', size: 'w-1.5 h-1.5', delay: '0.8s' },
];

/**
 * Viewport-fixed Floating Javanese White Melati Petals, Kraton Gold Foil Shards & Fireflies.
 * Uses negative delays so petals & gold leaf are immediately drifting on open.
 */
export const JavaneseAmbientParticles: React.FC = () => {
  return (
    <div className="pointer-events-none fixed inset-y-0 right-0 w-full lg:w-[430px] z-30 overflow-hidden select-none">
      {/* 1. Kelopak Bunga Melati Putih Jawa Melayang Lembut */}
      {MELATI_PETALS.map((petal) => (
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
            viewBox="0 0 28 28"
            fill="none"
            className="drop-shadow-[0_3px_8px_rgba(0,0,0,0.45)]"
          >
            <defs>
              <radialGradient id={`melati-grad-${petal.id}`} cx="38%" cy="32%" r="70%">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="60%" stopColor="#f5ede0" />
                <stop offset="100%" stopColor="#d8c39b" />
              </radialGradient>
            </defs>
            {petal.variant === 0 ? (
              <path
                d="M14 2C19.5 5 23 11 21 18C19.5 23 16 25.5 14 26C12 25.5 8.5 23 7 18C5 11 8.5 5 14 2Z"
                fill={`url(#melati-grad-${petal.id})`}
                stroke="#e8d4b0"
                strokeWidth="0.6"
              />
            ) : (
              <path
                d="M14 3C16.5 8.5 22 9.5 24 14C19.5 16.5 17 21 14 25C11 21 8.5 16.5 4 14C6 9.5 11.5 8.5 14 3Z"
                fill={`url(#melati-grad-${petal.id})`}
                stroke="#e8d4b0"
                strokeWidth="0.6"
              />
            )}
          </svg>
        </div>
      ))}

      {/* 2. Serpihan Emas Kraton Melayang Berkilau */}
      {KRATON_GOLD_FLAKES.map((foil) => (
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
            viewBox="0 0 20 20"
            fill="none"
            className="drop-shadow-[0_0_7px_rgba(236,200,126,0.65)]"
          >
            <defs>
              <linearGradient id={`kraton-gold-${foil.id}`} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#fff3c4" />
                <stop offset="50%" stopColor="#ecc87e" />
                <stop offset="100%" stopColor="#b8893a" />
              </linearGradient>
            </defs>
            {foil.shape === 0 && (
              <path
                d="M10 1L12.2 7.8L19 10L12.2 12.2L10 19L7.8 12.2L1 10L7.8 7.8L10 1Z"
                fill={`url(#kraton-gold-${foil.id})`}
              />
            )}
            {foil.shape === 1 && (
              <polygon
                points="3,6 13,2 18,10 11,17 4,14"
                fill={`url(#kraton-gold-${foil.id})`}
              />
            )}
            {foil.shape === 2 && (
              <polygon
                points="5,2 16,5 17,14 8,18 2,10"
                fill={`url(#kraton-gold-${foil.id})`}
              />
            )}
          </svg>
        </div>
      ))}

      {/* 3. Kunang-Kunang Emas Malam Kraton */}
      {KRATON_FIREFLIES.map((fly) => (
        <div
          key={fly.id}
          style={{
            top: fly.top,
            left: fly.left,
            animationDelay: fly.delay,
          }}
          className={`absolute ${fly.size} rounded-full bg-[#ECC87E]/80 shadow-[0_0_10px_rgba(236,200,126,0.85)] animate-float`}
        />
      ))}
    </div>
  );
};
