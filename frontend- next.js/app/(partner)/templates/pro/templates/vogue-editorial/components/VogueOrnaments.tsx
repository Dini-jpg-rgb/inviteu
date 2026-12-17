"use client";

import React from 'react';

interface VogueEditorialBgProps {
  theme?: 'dark' | 'light';
  opacity?: number;
}

/**
 * Subtle high-fashion Vogue editorial geometric grid & fine diamond monogram watermark.
 * Eliminates plain/flat backgrounds on both obsidian and ivory sections.
 */
export const VogueEditorialBg: React.FC<VogueEditorialBgProps> = ({
  theme = 'dark',
  opacity = 0.08,
}) => {
  const strokeColor = theme === 'dark' ? '#cfa866' : '#9e7d3b';
  const patternId = `vogue-editorial-grid-${theme}`;

  return (
    <div
      className="absolute inset-0 pointer-events-none select-none z-0 overflow-hidden"
      style={{ opacity }}
    >
      <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern
            id={patternId}
            width="64"
            height="64"
            patternUnits="userSpaceOnUse"
          >
            {/* Editorial fine vertical & horizontal hairlines */}
            <path
              d="M 64 0 L 0 0 0 64"
              fill="none"
              stroke={strokeColor}
              strokeWidth="0.6"
              strokeOpacity="0.45"
            />
            {/* Delicate couture diamond lattice */}
            <path
              d="M 32 8 L 56 32 L 32 56 L 8 32 Z"
              fill="none"
              stroke={strokeColor}
              strokeWidth="0.55"
              strokeOpacity="0.55"
            />
            <circle cx="32" cy="32" r="1.4" fill={strokeColor} fillOpacity="0.7" />
            <circle cx="0" cy="0" r="1.2" fill={strokeColor} fillOpacity="0.5" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${patternId})`} />
      </svg>
    </div>
  );
};

interface VogueCornerBracketProps {
  position: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
  theme?: 'dark' | 'light';
  className?: string;
}

/**
 * Architectural magazine corner bracket with micro champagne-gold diamond accent.
 */
export const VogueCornerBracket: React.FC<VogueCornerBracketProps> = ({
  position,
  theme = 'dark',
  className = '',
}) => {
  const color = theme === 'dark' ? '#cfa866' : '#9e7d3b';
  const rotateClass = {
    'top-left': 'rotate-0',
    'top-right': 'rotate-90',
    'bottom-right': 'rotate-180',
    'bottom-left': '-rotate-90',
  }[position];

  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`w-10 h-10 pointer-events-none select-none ${rotateClass} ${className}`}
    >
      <path
        d="M3 32V3H32"
        stroke={color}
        strokeWidth="1.2"
        strokeOpacity="0.85"
      />
      <path
        d="M9 24V9H24"
        stroke={color}
        strokeWidth="0.8"
        strokeOpacity="0.45"
      />
      <path
        d="M9 6L12 9L9 12L6 9L9 6Z"
        fill={color}
        fillOpacity="0.85"
      />
    </svg>
  );
};

export const VogueEditorialDivider: React.FC<{
  theme?: 'dark' | 'light';
  className?: string;
}> = ({ theme = 'dark', className = '' }) => {
  const color = theme === 'dark' ? '#cfa866' : '#9e7d3b';
  return (
    <div className={`flex items-center justify-center gap-3 ${className}`}>
      <div
        className="w-14 h-[1px]"
        style={{
          background: `linear-gradient(to right, transparent, ${color})`,
        }}
      />
      <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 shrink-0" fill="none">
        <polygon
          points="12,3 20,12 12,21 4,12"
          fill={color}
          fillOpacity="0.9"
        />
        <polygon
          points="12,7 16,12 12,17 8,12"
          fill="#111216"
          fillOpacity="0.35"
        />
      </svg>
      <div
        className="w-14 h-[1px]"
        style={{
          background: `linear-gradient(to left, transparent, ${color})`,
        }}
      />
    </div>
  );
};

const IVORY_PETALS = [
  { id: 'p1', left: '7%', size: 22, delay: '-2s', duration: '15s', variant: 0 },
  { id: 'p2', left: '84%', size: 25, delay: '-6.5s', duration: '17s', variant: 1 },
  { id: 'p3', left: '22%', size: 19, delay: '-11s', duration: '14s', variant: 1 },
  { id: 'p4', left: '72%', size: 23, delay: '-4s', duration: '16.5s', variant: 0 },
  { id: 'p5', left: '46%', size: 18, delay: '-9.5s', duration: '18s', variant: 0 },
];

const GOLD_FOILS = [
  { id: 'f1', left: '14%', size: 13, delay: '-1.5s', duration: '11.5s', shape: 0 },
  { id: 'f2', left: '89%', size: 11, delay: '-4.8s', duration: '13s', shape: 1 },
  { id: 'f3', left: '34%', size: 10, delay: '-8.2s', duration: '12.5s', shape: 2 },
  { id: 'f4', left: '63%', size: 14, delay: '-3.1s', duration: '14s', shape: 0 },
  { id: 'f5', left: '79%', size: 12, delay: '-10.2s', duration: '12s', shape: 1 },
  { id: 'f6', left: '6%', size: 10, delay: '-6.8s', duration: '13.5s', shape: 2 },
];

const STAR_GLINTS = [
  { id: 's1', top: '18%', left: '10%', size: 12, delay: '0s' },
  { id: 's2', top: '46%', left: '88%', size: 14, delay: '1.4s' },
  { id: 's3', top: '74%', left: '9%', size: 11, delay: '2.3s' },
];

/**
 * Viewport-fixed High-Fashion Ivory Rose Petals, Metallic Champagne-Gold Foil Leaf
 * & subtle Editorial Starlight Glints.
 * Mounted outside transformed containers to stay smoothly viewport-fixed across all sections.
 */
export const VogueShimmerParticles: React.FC = () => {
  return (
    <div className="fixed inset-y-0 right-0 w-full lg:w-[430px] pointer-events-none overflow-hidden z-30 select-none">
      {/* 1. Sculptural Ivory Silk Rose Petals */}
      {IVORY_PETALS.map((petal) => (
        <div
          key={petal.id}
          className="absolute top-0 animate-vogue-petal-fall"
          style={{
            left: petal.left,
            animationDelay: petal.delay,
            animationDuration: petal.duration,
          }}
        >
          <svg
            width={petal.size}
            height={petal.size}
            viewBox="0 0 32 32"
            fill="none"
            className="drop-shadow-[0_4px_10px_rgba(0,0,0,0.45)]"
          >
            <defs>
              <radialGradient id={`vogue-petal-grad-${petal.id}`} cx="35%" cy="28%" r="72%">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="55%" stopColor="#f6f0e4" />
                <stop offset="100%" stopColor="#d8c39b" />
              </radialGradient>
            </defs>
            {petal.variant === 0 ? (
              <>
                <path
                  d="M16 3C22.5 5.5 28 11.5 26.5 18.8C25.2 25.1 19.5 28.5 15.6 29.2C11.4 28.1 5.2 24.4 5.5 17.5C5.8 10.6 10.6 5.2 16 3Z"
                  fill={`url(#vogue-petal-grad-${petal.id})`}
                  stroke="#e7d6b5"
                  strokeWidth="0.6"
                />
                <path
                  d="M16 6.5C15.6 13.5 15.8 20.5 16 26.5"
                  stroke="#cbb07e"
                  strokeWidth="0.55"
                  strokeOpacity="0.45"
                  strokeLinecap="round"
                />
              </>
            ) : (
              <>
                <path
                  d="M9 5C17 3.5 25.5 8.5 26.8 16.5C27.9 23.2 22.5 27.8 16.5 28C9.8 28.2 4.5 22.5 4.8 15.4C5 10.2 6.8 6.8 9 5Z"
                  fill={`url(#vogue-petal-grad-${petal.id})`}
                  stroke="#e5d2ae"
                  strokeWidth="0.6"
                />
                <path
                  d="M11 8.5C14.5 14 16.8 19.5 17.5 25.5"
                  stroke="#cbb07e"
                  strokeWidth="0.55"
                  strokeOpacity="0.4"
                  strokeLinecap="round"
                />
              </>
            )}
          </svg>
        </div>
      ))}

      {/* 2. Metallic Champagne-Gold Foil Leaf Flakes */}
      {GOLD_FOILS.map((foil) => (
        <div
          key={foil.id}
          className="absolute top-0 animate-vogue-foil-fall"
          style={{
            left: foil.left,
            animationDelay: foil.delay,
            animationDuration: foil.duration,
          }}
        >
          <svg
            width={foil.size}
            height={foil.size}
            viewBox="0 0 20 20"
            fill="none"
            className="drop-shadow-[0_0_7px_rgba(244,207,104,0.55)]"
          >
            <defs>
              <linearGradient id={`vogue-foil-grad-${foil.id}`} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#fff4ca" />
                <stop offset="48%" stopColor="#e6bf67" />
                <stop offset="100%" stopColor="#aa7e2f" />
              </linearGradient>
            </defs>
            {foil.shape === 0 && (
              <polygon
                points="3,5 13,2 18,9 12,17 4,14"
                fill={`url(#vogue-foil-grad-${foil.id})`}
                stroke="#fff2c2"
                strokeWidth="0.4"
                strokeOpacity="0.6"
              />
            )}
            {foil.shape === 1 && (
              <polygon
                points="2,9 10,2 17,6 15,15 6,18"
                fill={`url(#vogue-foil-grad-${foil.id})`}
                stroke="#fff2c2"
                strokeWidth="0.4"
                strokeOpacity="0.6"
              />
            )}
            {foil.shape === 2 && (
              <polygon
                points="5,2 16,4 18,13 9,17 2,11"
                fill={`url(#vogue-foil-grad-${foil.id})`}
                stroke="#fff2c2"
                strokeWidth="0.4"
                strokeOpacity="0.6"
              />
            )}
          </svg>
        </div>
      ))}

      {/* 3. Subtle Champagne Editorial Starlight Glints */}
      {STAR_GLINTS.map((star) => (
        <div
          key={star.id}
          className="absolute animate-vogue-star-twinkle"
          style={{
            top: star.top,
            left: star.left,
            animationDelay: star.delay,
          }}
        >
          <svg
            width={star.size}
            height={star.size}
            viewBox="0 0 16 16"
            fill="none"
            className="drop-shadow-[0_0_6px_rgba(244,207,104,0.85)]"
          >
            <circle cx="8" cy="8" r="6" fill="#f4cf68" fillOpacity="0.22" />
            <circle cx="8" cy="8" r="2.6" fill="#f4cf68" />
          </svg>
        </div>
      ))}
    </div>
  );
};
