"use client";

import React from 'react';

interface PearlBotanicalProps {
  variant?: 'left' | 'right';
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  opacity?: number;
}

export const PearlBotanical: React.FC<PearlBotanicalProps> = ({
  variant = 'left',
  className = '',
  size = 'md',
  opacity = 0.28,
}) => {
  const sizeClasses = {
    sm: 'w-24 h-48',
    md: 'w-32 h-64',
    lg: 'w-44 h-80',
  }[size];

  const src =
    variant === 'left'
      ? '/assets/vogue-editorial/floral-white-left.png'
      : '/assets/vogue-editorial/floral-white-right.png';

  const animClass = variant === 'left' ? 'animate-sway-left' : 'animate-sway';

  return (
    <div
      style={{ opacity }}
      className={`pointer-events-none select-none z-10 ${sizeClasses} ${animClass} ${className}`}
    >
      {/* Tinted warm champagne-taupe on light alabaster paper */}
      <img
        src={src}
        alt="Botanical Accent"
        className="w-full h-full object-contain filter sepia-[0.55] saturate-[0.75] brightness-[0.82] contrast-[1.05]"
      />
    </div>
  );
};

interface PearlDoveProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'hover' | 'fly-left' | 'fly-right';
  pose?: 'soaring' | 'olive';
  flip?: boolean;
}

export const PearlDove: React.FC<PearlDoveProps> = ({
  className = '',
  size = 'md',
  variant = 'hover',
  flip = false,
}) => {
  const dims = {
    sm: { width: 48, height: 48 },
    md: { width: 64, height: 64 },
    lg: { width: 82, height: 82 },
  }[size];

  const variantClass = {
    hover: 'animate-dove-hover',
    'fly-left': 'animate-dove-left',
    'fly-right': 'animate-dove-right',
  }[variant];

  return (
    <div
      style={{
        width: `${dims.width}px`,
        height: `${dims.height}px`,
        maxWidth: `${dims.width}px`,
        maxHeight: `${dims.height}px`,
      }}
      className={`pointer-events-none select-none z-20 shrink-0 ${variantClass} ${className}`}
    >
      <div className={`w-full h-full ${flip ? '-scale-x-100' : ''}`}>
        <img
          src="/assets/pearl-luxury/dove-user.png"
          alt="White Dove with Rose"
          className="w-full h-full object-contain animate-dove-wing filter drop-shadow-[0_6px_14px_rgba(120,96,56,0.28)]"
        />
      </div>
    </div>
  );
};

export const PearlWaxSeal: React.FC<{ initials?: string; className?: string }> = ({
  initials = 'F & H',
  className = '',
}) => (
  <div
    className={`relative inline-flex items-center justify-center w-14 h-14 rounded-full bg-gradient-to-br from-[#e7d6b6] via-[#c9a96e] to-[#a78446] shadow-[0_6px_18px_rgba(167,132,70,0.35),inset_0_2px_4px_rgba(255,255,255,0.6)] border border-[#f5ebd6] ${className}`}
  >
    <div className="w-11 h-11 rounded-full border border-[#fdfaf4]/60 flex items-center justify-center">
      <span className="font-serif italic text-xs tracking-wider text-[#fdfaf4] font-semibold drop-shadow-sm">
        {initials}
      </span>
    </div>
  </div>
);

/**
 * Fine Quiet-Luxury Cotton Stationery Damask / Pearl Dot Watermark Background.
 * Eliminates flat plain backgrounds across Story, Event, RSVP, Personal Message, Gift & Closing.
 */
export const PearlStationeryBg: React.FC<{ opacity?: number }> = ({ opacity = 0.14 }) => (
  <div
    className="absolute inset-0 pointer-events-none select-none z-0 overflow-hidden"
    style={{ opacity }}
  >
    <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <pattern
          id="pearl-stationery-pattern"
          width="56"
          height="56"
          patternUnits="userSpaceOnUse"
        >
          {/* Delicate scalloped pearl diamond */}
          <path
            d="M28 6 C35 16, 40 21, 50 28 C40 35, 35 40, 28 50 C21 40, 16 35, 6 28 C16 21, 21 16, 28 6 Z"
            fill="none"
            stroke="#B89352"
            strokeWidth="0.65"
            strokeOpacity="0.55"
          />
          <circle cx="28" cy="28" r="2.2" fill="#B89352" fillOpacity="0.45" />
          <circle cx="0" cy="0" r="1.4" fill="#B89352" fillOpacity="0.4" />
          <circle cx="56" cy="0" r="1.4" fill="#B89352" fillOpacity="0.4" />
          <circle cx="0" cy="56" r="1.4" fill="#B89352" fillOpacity="0.4" />
          <circle cx="56" cy="56" r="1.4" fill="#B89352" fillOpacity="0.4" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#pearl-stationery-pattern)" />
    </svg>
  </div>
);

interface PearlCornerFiligreeProps {
  position: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
  className?: string;
}

/**
 * Refined Stationery Corner Arch & Pearl Bead Ornament.
 */
export const PearlCornerFiligree: React.FC<PearlCornerFiligreeProps> = ({
  position,
  className = '',
}) => {
  const rotateClass = {
    'top-left': 'rotate-0',
    'top-right': 'rotate-90',
    'bottom-right': 'rotate-180',
    'bottom-left': '-rotate-90',
  }[position];

  return (
    <svg
      viewBox="0 0 56 56"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`w-11 h-11 pointer-events-none select-none ${rotateClass} ${className}`}
    >
      <path
        d="M4 38V14C4 8.5 8.5 4 14 4H38"
        stroke="#B89352"
        strokeWidth="1.15"
        strokeOpacity="0.7"
      />
      <path
        d="M10 30V16C10 12.7 12.7 10 16 10H30"
        stroke="#B89352"
        strokeWidth="0.7"
        strokeOpacity="0.45"
      />
      <circle cx="10" cy="10" r="2.6" fill="#FAF7F2" stroke="#B89352" strokeWidth="1" />
      <circle cx="18" cy="6" r="1.3" fill="#B89352" fillOpacity="0.7" />
      <circle cx="6" cy="18" r="1.3" fill="#B89352" fillOpacity="0.7" />
    </svg>
  );
};

export const PearlDivider: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div className={`flex items-center justify-center gap-2.5 ${className}`}>
    <div className="w-12 h-[1px] bg-gradient-to-r from-transparent to-[#B89352]/70" />
    <div className="w-1.5 h-1.5 rounded-full bg-[#e8d7b7] border border-[#B89352]" />
    <div className="w-2.5 h-2.5 rounded-full bg-gradient-to-br from-white via-[#f7efe0] to-[#c9a66b] border border-[#B89352] shadow-xs" />
    <div className="w-1.5 h-1.5 rounded-full bg-[#e8d7b7] border border-[#B89352]" />
    <div className="w-12 h-[1px] bg-gradient-to-l from-transparent to-[#B89352]/70" />
  </div>
);

const BLUSH_PETALS = [
  { id: 'bp1', left: '8%', size: 22, delay: '-2.5s', duration: '15.5s', variant: 0 },
  { id: 'bp2', left: '85%', size: 24, delay: '-7s', duration: '17s', variant: 1 },
  { id: 'bp3', left: '24%', size: 19, delay: '-11.5s', duration: '14.5s', variant: 1 },
  { id: 'bp4', left: '72%', size: 21, delay: '-4.2s', duration: '16s', variant: 0 },
  { id: 'bp5', left: '48%', size: 18, delay: '-9.8s', duration: '18s', variant: 0 },
];

const LUMINOUS_PEARLS = [
  { id: 'lp1', left: '14%', size: 11, delay: '-1.8s', duration: '13s' },
  { id: 'lp2', left: '88%', size: 13, delay: '-5.4s', duration: '14.5s' },
  { id: 'lp3', left: '35%', size: 9, delay: '-9.1s', duration: '12.5s' },
  { id: 'lp4', left: '66%', size: 12, delay: '-3.6s', duration: '15s' },
  { id: 'lp5', left: '79%', size: 10, delay: '-11s', duration: '13.5s' },
];

/**
 * Viewport-fixed Luminous Pearls & Soft Blush-Rose Silk Petals floating smoothly across the invitation.
 * Mounted outside transformed containers for true viewport-fixed persistence.
 */
export const PearlFloatingAmbience: React.FC = () => (
  <div className="fixed inset-y-0 right-0 w-full lg:w-[430px] pointer-events-none overflow-hidden z-30 select-none">
    {/* 1. Soft Blush-Rose & Ivory Silk Petals (matching the rose carried by the white dove) */}
    {BLUSH_PETALS.map((petal) => (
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
          className="drop-shadow-[0_4px_8px_rgba(140,108,74,0.22)]"
        >
          <defs>
            <radialGradient id={`pearl-blush-grad-${petal.id}`} cx="35%" cy="30%" r="72%">
              <stop offset="0%" stopColor="#fff9f6" />
              <stop offset="55%" stopColor="#f4d5ce" />
              <stop offset="100%" stopColor="#d99a94" />
            </radialGradient>
          </defs>
          {petal.variant === 0 ? (
            <path
              d="M16 3C22.5 5.5 28 11.5 26.5 18.8C25.2 25.1 19.5 28.5 15.6 29.2C11.4 28.1 5.2 24.4 5.5 17.5C5.8 10.6 10.6 5.2 16 3Z"
              fill={`url(#pearl-blush-grad-${petal.id})`}
              stroke="#dfb1a6"
              strokeWidth="0.6"
            />
          ) : (
            <path
              d="M9 5C17 3.5 25.5 8.5 26.8 16.5C27.9 23.2 22.5 27.8 16.5 28C9.8 28.2 4.5 22.5 4.8 15.4C5 10.2 6.8 6.8 9 5Z"
              fill={`url(#pearl-blush-grad-${petal.id})`}
              stroke="#dfb1a6"
              strokeWidth="0.6"
            />
          )}
        </svg>
      </div>
    ))}

    {/* 2. Drifting Luminous Pearl Orbs & Champagne Sparkle */}
    {LUMINOUS_PEARLS.map((orb) => (
      <div
        key={orb.id}
        className="absolute top-0 animate-vogue-foil-fall"
        style={{
          left: orb.left,
          animationDelay: orb.delay,
          animationDuration: orb.duration,
        }}
      >
        <svg
          width={orb.size}
          height={orb.size}
          viewBox="0 0 16 16"
          fill="none"
          className="drop-shadow-[0_2px_6px_rgba(184,147,82,0.45)]"
        >
          <defs>
            <radialGradient id={`pearl-orb-grad-${orb.id}`} cx="32%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="55%" stopColor="#f5ead4" />
              <stop offset="100%" stopColor="#c5a162" />
            </radialGradient>
          </defs>
          <circle
            cx="8"
            cy="8"
            r="6.2"
            fill={`url(#pearl-orb-grad-${orb.id})`}
            stroke="#d4b375"
            strokeWidth="0.7"
          />
          <circle cx="5.8" cy="5.5" r="1.4" fill="#ffffff" fillOpacity="0.9" />
        </svg>
      </div>
    ))}
  </div>
);
