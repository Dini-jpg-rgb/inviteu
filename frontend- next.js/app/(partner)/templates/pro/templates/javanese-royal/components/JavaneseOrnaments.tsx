"use client";

import React from 'react';

export const JavaneseKawungBg: React.FC<{ opacity?: number }> = ({ opacity = 0.06 }) => (
  <div
    style={{
      opacity,
      backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' stroke='%23D4A656' stroke-width='1'%3E%3Cellipse cx='30' cy='15' rx='7' ry='14'/%3E%3Cellipse cx='30' cy='45' rx='7' ry='14'/%3E%3Cellipse cx='15' cy='30' rx='14' ry='7'/%3E%3Cellipse cx='45' cy='30' rx='14' ry='7'/%3E%3Ccircle cx='30' cy='30' r='3' fill='%23D4A656'/%3E%3C/g%3E%3C/svg%3E")`,
      backgroundSize: '60px 60px',
    }}
    className="absolute inset-0 pointer-events-none z-0"
  />
);

export const JavaneseGununganCrest: React.FC<{ initials?: string; className?: string }> = ({
  initials = 'F & H',
  className = '',
}) => (
  <div className={`relative inline-flex flex-col items-center justify-center ${className}`}>
    <img
      src="/assets/javanese-royal/gunungan-gold.png"
      alt="Javanese Gunungan Crest"
      className="w-20 h-28 object-contain filter drop-shadow-[0_6px_18px_rgba(0,0,0,0.7)] animate-tree-breeze"
    />
    <span className="mt-1 px-3 py-0.5 rounded-full bg-[#170E0A]/85 border border-[#D4A656]/45 font-serif italic text-xs tracking-widest text-[#ECC87E] font-semibold shadow-sm">
      {initials}
    </span>
  </div>
);

interface JavaneseWayangProps {
  variant?: 'left' | 'right';
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  opacity?: number;
}

export const JavaneseWayang: React.FC<JavaneseWayangProps> = ({
  variant = 'left',
  className = '',
  size = 'md',
  opacity = 0.72,
}) => {
  const sizeClasses = {
    sm: 'w-20 h-28',
    md: 'w-28 h-38',
    lg: 'w-44 h-60',
  }[size];

  return (
    <div
      style={{ opacity }}
      className={`pointer-events-none select-none z-10 origin-bottom animate-wayang-sway ${sizeClasses} ${className}`}
    >
      <img
        src="/assets/javanese-royal/wayang-user.png"
        alt="Wayang Kulit Jawa"
        className={`w-full h-full object-contain object-bottom filter drop-shadow-[0_8px_20px_rgba(0,0,0,0.85)] ${
          variant === 'left' ? '-scale-x-100' : ''
        }`}
      />
    </div>
  );
};

export const JavaneseCornerCarving: React.FC<{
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
      <path
        d="M4 64V22C4 12.0589 12.0589 4 22 4H64"
        stroke="#D4A656"
        strokeOpacity="0.65"
        strokeWidth="1.4"
      />
      <path
        d="M11 54V24C11 16.8203 16.8203 11 24 11H54"
        stroke="#ECC87E"
        strokeOpacity="0.35"
        strokeWidth="0.9"
      />
      <path
        d="M14 14C19 14 23 18 23 23C18 23 14 19 14 14Z"
        fill="#D4A656"
        fillOpacity="0.4"
      />
      <circle cx="28" cy="14" r="1.8" fill="#ECC87E" fillOpacity="0.7" />
      <circle cx="14" cy="28" r="1.8" fill="#ECC87E" fillOpacity="0.7" />
    </svg>
  );
};

export const JavaneseDivider: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div className={`flex items-center justify-center gap-3 ${className}`}>
    <div className="w-14 h-[1px] bg-gradient-to-r from-transparent to-[#D4A656]/60" />
    <svg width="22" height="14" viewBox="0 0 22 14" fill="none">
      <path
        d="M11 1L14.5 7L11 13L7.5 7L11 1Z"
        stroke="#D4A656"
        strokeWidth="1.1"
        fill="#D4A656"
        fillOpacity="0.25"
      />
      <circle cx="3" cy="7" r="1.5" fill="#D4A656" fillOpacity="0.7" />
      <circle cx="19" cy="7" r="1.5" fill="#D4A656" fillOpacity="0.7" />
    </svg>
    <div className="w-14 h-[1px] bg-gradient-to-l from-transparent to-[#D4A656]/60" />
  </div>
);
