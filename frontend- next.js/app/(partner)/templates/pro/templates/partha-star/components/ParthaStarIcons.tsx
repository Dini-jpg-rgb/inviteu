"use client";

import React from 'react';

/**
 * Ornamen Pembatas Khas Bali & Ombak Emas (Balinese Wave Divider)
 */
export const BalineseWaveDivider: React.FC<{ className?: string }> = ({ className = 'w-48 h-6 text-[#cfa866]' }) => (
  <svg
    viewBox="0 0 200 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={`mx-auto drop-shadow-sm ${className}`}
  >
    {/* Left horizontal gradient line */}
    <path d="M10 12H75" stroke="currentColor" strokeWidth="1" strokeLinecap="round" opacity="0.6" />
    <circle cx="82" cy="12" r="1.5" fill="currentColor" />
    
    {/* Center Balinese Segara / Floral Crest */}
    <path
      d="M100 4C96 8 92 12 88 12C92 12 96 16 100 20C104 16 108 12 112 12C108 12 104 8 100 4Z"
      fill="currentColor"
    />
    <circle cx="100" cy="12" r="2.5" fill="#fbf8f3" />
    
    {/* Right horizontal gradient line */}
    <circle cx="118" cy="12" r="1.5" fill="currentColor" />
    <path d="M125 12H190" stroke="currentColor" strokeWidth="1" strokeLinecap="round" opacity="0.6" />
  </svg>
);

/**
 * Bunga Kamboja / Frangipani Bali (5 Petal Floral Icon)
 */
export const FrangipaniIcon: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
  <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
    <g transform="translate(50,50)">
      {[0, 72, 144, 216, 288].map((angle, i) => (
        <path
          key={i}
          d="M0,0 C-10,-20 -22,-35 0,-48 C22,-35 10,-20 0,0"
          fill="#FAF8F5"
          stroke="#E5D9C5"
          strokeWidth="1"
          transform={`rotate(${angle})`}
          filter="drop-shadow(0 2px 4px rgba(0,0,0,0.15))"
        />
      ))}
      {/* Center Golden Warm Glow */}
      <circle cx="0" cy="0" r="14" fill="#F4CF68" opacity="0.9" />
      <circle cx="0" cy="0" r="7" fill="#E2A638" />
    </g>
  </svg>
);

/**
 * Simbol Kemudi Kapal / Nautical Wheel (Maritime Accent)
 */
export const NauticalWheelIcon: React.FC<{ className?: string; style?: React.CSSProperties }> = ({
  className = 'w-5 h-5 text-[#cfa866]',
  style,
}) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className={className} style={style}>
    <circle cx="12" cy="12" r="6" />
    <circle cx="12" cy="12" r="2" fill="currentColor" />
    <line x1="12" y1="2" x2="12" y2="6" strokeLinecap="round" />
    <line x1="12" y1="18" x2="12" y2="22" strokeLinecap="round" />
    <line x1="2" y1="12" x2="6" y2="12" strokeLinecap="round" />
    <line x1="18" y1="12" x2="22" y2="12" strokeLinecap="round" />
    <line x1="4.93" y1="4.93" x2="7.76" y2="7.76" strokeLinecap="round" />
    <line x1="16.24" y1="16.24" x2="19.07" y2="19.07" strokeLinecap="round" />
    <line x1="4.93" y1="19.07" x2="7.76" y2="16.24" strokeLinecap="round" />
    <line x1="16.24" y1="7.76" x2="19.07" y2="4.93" strokeLinecap="round" />
  </svg>
);

/**
 * Pola Latar Ukiran Ombak & Patra Emas Khas Bali (Subtle Coastal Balinese Texture)
 */
export const BalinesePatternBg: React.FC<{ opacity?: number }> = ({ opacity = 0.08 }) => (
  <div
    style={{
      opacity,
      backgroundImage: `url("data:image/svg+xml,%3Csvg width='80' height='80' viewBox='0 0 80 80' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' stroke='%23CFA866' stroke-width='0.9'%3E%3Cpath d='M0 40 Q20 20 40 40 T80 40'/%3E%3Cpath d='M0 80 Q20 60 40 80 T80 80'/%3E%3Cpath d='M40 12 L46 20 L40 28 L34 20 Z' stroke-opacity='0.7'/%3E%3Ccircle cx='40' cy='20' r='2' fill='%23CFA866' fill-opacity='0.6'/%3E%3Ccircle cx='0' cy='60' r='1.5' fill='%2362B5D4' fill-opacity='0.5'/%3E%3Ccircle cx='80' cy='60' r='1.5' fill='%2362B5D4' fill-opacity='0.5'/%3E%3C/g%3E%3C/svg%3E")`,
      backgroundSize: '80px 80px',
    }}
    className="absolute inset-0 pointer-events-none z-0"
  />
);

/**
 * Ornamen Sudut Ukiran Bali & Ombak Emas
 */
export const BalineseCornerCarving: React.FC<{
  position: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
  className?: string;
}> = ({ position, className = '' }) => {
  const transforms = {
    'top-left': '',
    'top-right': '-scale-x-100',
    'bottom-left': '-scale-y-100',
    'bottom-right': '-scale-x-100 -scale-y-100',
  }[position];

  return (
    <svg
      width="68"
      height="68"
      viewBox="0 0 68 68"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`pointer-events-none select-none z-10 ${transforms} ${className}`}
    >
      <path d="M5 62V22C5 12.6 12.6 5 22 5H62" stroke="#CFA866" strokeOpacity="0.6" strokeWidth="1.2" />
      <path d="M12 52V24C12 17.4 17.4 12 24 12H52" stroke="#F4CF68" strokeOpacity="0.35" strokeWidth="0.9" />
      <path d="M16 26 C16 18 22 15 27 18 C30 20 28 24 25 24" stroke="#CFA866" strokeOpacity="0.7" strokeWidth="1.1" strokeLinecap="round" />
      <circle cx="34" cy="12" r="1.8" fill="#F4CF68" fillOpacity="0.7" />
      <circle cx="12" cy="34" r="1.8" fill="#F4CF68" fillOpacity="0.7" />
    </svg>
  );
};
