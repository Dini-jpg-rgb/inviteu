"use client";

import React from 'react';

interface EmeraldFoliageProps {
  variant?: 'left' | 'right';
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  opacity?: number;
}

export const EmeraldFoliage: React.FC<EmeraldFoliageProps> = ({
  variant = 'left',
  className = '',
  size = 'md',
  opacity = 0.78,
}) => {
  const sizeClasses = {
    sm: 'w-28 h-28',
    md: 'w-36 h-36',
    lg: 'w-52 h-52',
  }[size];

  const animClass = variant === 'left' ? 'animate-sway-left' : 'animate-sway';

  return (
    <div
      style={{ opacity }}
      className={`pointer-events-none select-none z-10 ${sizeClasses} ${animClass} ${className}`}
    >
      <img
        src="/assets/emerald-garden/orchid-eucalyptus.png"
        alt="Botanical White Blossom Branch"
        className={`w-full h-full object-contain filter drop-shadow-[0_6px_16px_rgba(0,0,0,0.65)] ${
          variant === 'left' ? '-scale-x-100' : ''
        }`}
      />
    </div>
  );
};

export const EmeraldCrest: React.FC<{ initials?: string; className?: string }> = ({
  initials = 'F & H',
  className = '',
}) => (
  <div
    className={`relative inline-flex items-center justify-center w-16 h-16 rounded-full border border-[#D4AF6A]/65 bg-[#0F2920]/90 shadow-[0_8px_24px_rgba(0,0,0,0.5),inset_0_0_12px_rgba(212,175,106,0.2)] ${className}`}
  >
    <div className="w-12 h-12 rounded-full border border-[#D4AF6A]/35 flex items-center justify-center">
      <span className="font-serif italic text-sm tracking-wider text-[#E8C988] font-medium">
        {initials}
      </span>
    </div>
  </div>
);

const FIREFLY_POSITIONS = [
  { top: '14%', left: '16%', size: 4, delay: '0s', duration: '5.2s' },
  { top: '26%', right: '18%', size: 3, delay: '1.1s', duration: '6.4s' },
  { top: '48%', left: '12%', size: 3, delay: '2.2s', duration: '5.8s' },
  { top: '64%', right: '14%', size: 4, delay: '0.6s', duration: '6.8s' },
  { top: '80%', left: '24%', size: 3, delay: '1.8s', duration: '5.5s' },
];

export const EmeraldFireflies: React.FC = () => (
  <div className="absolute inset-0 pointer-events-none overflow-hidden z-10">
    {FIREFLY_POSITIONS.map((dot, idx) => (
      <span
        key={idx}
        style={{
          top: dot.top,
          left: dot.left,
          right: dot.right,
          width: `${dot.size}px`,
          height: `${dot.size}px`,
          animationDelay: dot.delay,
          animationDuration: dot.duration,
        }}
        className="absolute rounded-full bg-[#E8C988] opacity-60 animate-pulse shadow-[0_0_8px_rgba(232,201,136,0.85)]"
      />
    ))}
  </div>
);

/**
 * Botanical Glasshouse Conservatory Trellis Lattice Pattern.
 * Eliminates plain/flat backgrounds across dark emerald and light botanical cream sections.
 */
export const EmeraldGlasshouseBg: React.FC<{
  theme?: 'dark' | 'light';
  opacity?: number;
}> = ({ theme = 'dark', opacity = 0.12 }) => {
  const stroke = theme === 'dark' ? '#D4AF6A' : '#2C5443';
  const patternId = `emerald-trellis-${theme}`;

  return (
    <div
      className="absolute inset-0 pointer-events-none select-none z-0 overflow-hidden"
      style={{ opacity }}
    >
      <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern
            id={patternId}
            width="60"
            height="60"
            patternUnits="userSpaceOnUse"
          >
            {/* Glasshouse conservatory diamond trellis */}
            <path
              d="M30 0 L60 30 L30 60 L0 30 Z"
              fill="none"
              stroke={stroke}
              strokeWidth="0.65"
              strokeOpacity="0.6"
            />
            <path
              d="M30 12 C34 20, 40 26, 48 30 C40 34, 34 40, 30 48 C26 40, 20 34, 12 30 C20 26, 26 20, 30 12 Z"
              fill="none"
              stroke={stroke}
              strokeWidth="0.55"
              strokeOpacity="0.45"
            />
            <circle cx="30" cy="30" r="1.5" fill={stroke} fillOpacity="0.65" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${patternId})`} />
      </svg>
    </div>
  );
};

interface EmeraldCornerArchProps {
  position: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
  theme?: 'dark' | 'light';
  className?: string;
}

/**
 * Conservatory Botanical Corner Arch with Tiny Leaf Accent.
 */
export const EmeraldCornerArch: React.FC<EmeraldCornerArchProps> = ({
  position,
  theme = 'dark',
  className = '',
}) => {
  const color = theme === 'dark' ? '#D4AF6A' : '#8A692C';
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
        stroke={color}
        strokeWidth="1.2"
        strokeOpacity="0.8"
      />
      <path
        d="M10 28V16C10 12.7 12.7 10 16 10H28"
        stroke={color}
        strokeWidth="0.75"
        strokeOpacity="0.45"
      />
      {/* Tiny stylized eucalyptus leaf bud */}
      <path
        d="M9 9C13.5 9 16 11.5 16 16C11.5 16 9 13.5 9 9Z"
        fill={color}
        fillOpacity="0.75"
      />
    </svg>
  );
};

export const EmeraldDivider: React.FC<{
  theme?: 'dark' | 'light';
  className?: string;
}> = ({ theme = 'dark', className = '' }) => {
  const color = theme === 'dark' ? '#D4AF6A' : '#8A692C';
  return (
    <div className={`flex items-center justify-center gap-2.5 ${className}`}>
      <div
        className="w-12 h-[1px]"
        style={{ background: `linear-gradient(to right, transparent, ${color})` }}
      />
      <svg viewBox="0 0 28 16" className="w-6 h-3.5 shrink-0" fill="none">
        <path
          d="M14 8C10 3 5 2 2 5C5 10 9 11 14 8Z"
          fill={color}
          fillOpacity="0.85"
        />
        <path
          d="M14 8C18 3 23 2 26 5C23 10 19 11 14 8Z"
          fill={color}
          fillOpacity="0.85"
        />
        <circle cx="14" cy="8" r="2" fill={color} />
      </svg>
      <div
        className="w-12 h-[1px]"
        style={{ background: `linear-gradient(to left, transparent, ${color})` }}
      />
    </div>
  );
};

const EUCALYPTUS_LEAVES = [
  { id: 'el1', left: '8%', size: 22, delay: '-2.2s', duration: '15.5s', variant: 0 },
  { id: 'el2', left: '85%', size: 24, delay: '-6.8s', duration: '17s', variant: 1 },
  { id: 'el3', left: '23%', size: 19, delay: '-11.2s', duration: '14.5s', variant: 1 },
  { id: 'el4', left: '72%', size: 21, delay: '-4.5s', duration: '16.5s', variant: 0 },
  { id: 'el5', left: '47%', size: 18, delay: '-9.4s', duration: '18s', variant: 0 },
];

const DRIFTING_FIREFLIES = [
  { id: 'ff1', left: '14%', size: 10, delay: '-1.5s', duration: '12s' },
  { id: 'ff2', left: '88%', size: 12, delay: '-5.2s', duration: '13.5s' },
  { id: 'ff3', left: '34%', size: 9, delay: '-8.6s', duration: '11.8s' },
  { id: 'ff4', left: '64%', size: 11, delay: '-3.4s', duration: '14s' },
  { id: 'ff5', left: '78%', size: 10, delay: '-10.5s', duration: '12.5s' },
  { id: 'ff6', left: '6%', size: 9, delay: '-6.4s', duration: '13s' },
];

/**
 * Viewport-fixed Floating Botanical Eucalyptus Leaves & Glowing Golden Glasshouse Fireflies.
 * Mounted outside transformed containers for smooth continuous flight across all sections.
 */
export const EmeraldFloatingAmbience: React.FC = () => (
  <div className="fixed inset-y-0 right-0 w-full lg:w-[430px] pointer-events-none overflow-hidden z-30 select-none">
    {/* 1. Floating Sage & Gold-Veined Eucalyptus Botanical Leaves */}
    {EUCALYPTUS_LEAVES.map((leaf) => (
      <div
        key={leaf.id}
        className="absolute top-0 animate-vogue-petal-fall"
        style={{
          left: leaf.left,
          animationDelay: leaf.delay,
          animationDuration: leaf.duration,
        }}
      >
        <svg
          width={leaf.size}
          height={leaf.size}
          viewBox="0 0 32 32"
          fill="none"
          className="drop-shadow-[0_4px_8px_rgba(0,0,0,0.4)]"
        >
          <defs>
            <linearGradient id={`emerald-leaf-grad-${leaf.id}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#cce0cf" />
              <stop offset="50%" stopColor="#6ea082" />
              <stop offset="100%" stopColor="#2f5d47" />
            </linearGradient>
          </defs>
          {leaf.variant === 0 ? (
            <>
              <path
                d="M16 3C22 7 26 14 23 22C21 26 18 28 16 29C14 28 11 26 9 22C6 14 10 7 16 3Z"
                fill={`url(#emerald-leaf-grad-${leaf.id})`}
                stroke="#d4af6a"
                strokeWidth="0.65"
                strokeOpacity="0.7"
              />
              <path
                d="M16 6V27M16 13L12 16M16 17L20 20"
                stroke="#e8c988"
                strokeWidth="0.6"
                strokeOpacity="0.6"
                strokeLinecap="round"
              />
            </>
          ) : (
            <>
              <path
                d="M7 6C15 4 24 9 26 17C27 22 23 27 17 27C11 27 5 21 5 14C5 10 6 8 7 6Z"
                fill={`url(#emerald-leaf-grad-${leaf.id})`}
                stroke="#d4af6a"
                strokeWidth="0.65"
                strokeOpacity="0.7"
              />
              <path
                d="M9 9C14 14 17 19 20 24"
                stroke="#e8c988"
                strokeWidth="0.6"
                strokeOpacity="0.6"
                strokeLinecap="round"
              />
            </>
          )}
        </svg>
      </div>
    ))}

    {/* 2. Glowing Golden Glasshouse Fireflies drifting smoothly across viewport */}
    {DRIFTING_FIREFLIES.map((fly) => (
      <div
        key={fly.id}
        className="absolute top-0 animate-vogue-foil-fall"
        style={{
          left: fly.left,
          animationDelay: fly.delay,
          animationDuration: fly.duration,
        }}
      >
        <svg
          width={fly.size}
          height={fly.size}
          viewBox="0 0 16 16"
          fill="none"
          className="drop-shadow-[0_0_8px_rgba(232,201,136,0.9)]"
        >
          <defs>
            <radialGradient id={`emerald-firefly-${fly.id}`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#fff9dc" stopOpacity="1" />
              <stop offset="55%" stopColor="#e8c988" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#d4af6a" stopOpacity="0" />
            </radialGradient>
          </defs>
          <circle cx="8" cy="8" r="7" fill={`url(#emerald-firefly-${fly.id})`} />
        </svg>
      </div>
    ))}
  </div>
);
