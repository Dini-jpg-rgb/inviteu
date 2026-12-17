"use client";

import React, { useState, useEffect, useRef } from 'react';

const TUSCAN_BACKDROP_POOL = [
  { url: '/assets/dea-juna/couple-bg-1.jpg', position: 'object-center' },
  { url: '/assets/dea-juna/gallery-1.png', position: 'object-center' },
  { url: '/assets/dea-juna/couple-bg-2.jpg', position: 'object-[center_30%]' },
  { url: '/assets/dea-juna/gallery-2.png', position: 'object-[center_20%]' },
  { url: '/assets/dea-juna/couple-bg-3.jpg', position: 'object-center' },
  { url: '/assets/dea-juna/gallery-3.png', position: 'object-center' },
  { url: '/assets/dea-juna/gallery-4.png', position: 'object-[center_25%]' },
  { url: '/assets/dea-juna/gallery-5.png', position: 'object-center' },
];

export const TuscanSlidingBackdrop: React.FC<{
  tone: 'light-cream' | 'light-sand' | 'dark-espresso' | 'dark-terracotta';
  startOffset?: number;
  intervalMs?: number;
}> = ({ tone, startOffset = 0, intervalMs = 4600 }) => {
  const slides = Array.from({ length: 4 }, (_, i) =>
    TUSCAN_BACKDROP_POOL[(startOffset + i) % TUSCAN_BACKDROP_POOL.length]
  );

  const containerRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [inView, setInView] = useState(true);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { rootMargin: '150px 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!inView) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, intervalMs);
    return () => clearInterval(timer);
  }, [inView, slides.length, intervalMs]);

  const isLight = tone === 'light-cream' || tone === 'light-sand';
  const baseBg =
    tone === 'light-cream'
      ? '#FAF5EE'
      : tone === 'light-sand'
        ? '#F3E8DC'
        : tone === 'dark-terracotta'
          ? '#3B2117'
          : '#2C1A12';

  const scrimGradient =
    tone === 'light-cream'
      ? 'linear-gradient(180deg, rgba(250,245,238,0.88) 0%, rgba(250,245,238,0.72) 50%, rgba(250,245,238,0.92) 100%)'
      : tone === 'light-sand'
        ? 'linear-gradient(180deg, rgba(243,232,220,0.88) 0%, rgba(243,232,220,0.70) 50%, rgba(243,232,220,0.92) 100%)'
        : tone === 'dark-terracotta'
          ? 'linear-gradient(180deg, rgba(59,33,23,0.86) 0%, rgba(44,26,18,0.68) 50%, rgba(59,33,23,0.92) 100%)'
          : 'linear-gradient(180deg, rgba(44,26,18,0.86) 0%, rgba(44,26,18,0.68) 50%, rgba(44,26,18,0.94) 100%)';

  const activeOpacity = isLight ? 0.24 : 0.3;
  const filterClass = isLight
    ? 'filter sepia-[0.22] saturate-[0.9] brightness-105'
    : 'filter sepia-[0.22] saturate-[1.05] brightness-85';

  return (
    <div
      ref={containerRef}
      style={{ backgroundColor: baseBg }}
      className="absolute inset-0 pointer-events-none overflow-hidden z-0"
    >
      {slides.map((photo, idx) => {
        const isActive = idx === activeIndex;
        return (
          <div
            key={`${photo.url}-${idx}`}
            style={{ opacity: isActive ? activeOpacity : 0 }}
            className="absolute inset-0 transition-opacity duration-1000 ease-in-out"
          >
            <img
              src={photo.url}
              alt=""
              aria-hidden="true"
              loading="lazy"
              className={`w-full h-full object-cover ${photo.position} ${filterClass} transition-transform duration-[7000ms] ease-out ${
                isActive ? 'scale-110' : 'scale-100'
              }`}
            />
          </div>
        );
      })}
      <div className="absolute inset-0" style={{ background: scrimGradient }} />
    </div>
  );
};

export const TuscanPlasterBg: React.FC<{ opacity?: number }> = ({ opacity = 0.08 }) => (
  <div
    style={{
      opacity,
      backgroundImage: `url("data:image/svg+xml,%3Csvg width='80' height='80' viewBox='0 0 80 80' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' stroke='%23A84A2E' stroke-width='0.9'%3E%3Cpath d='M0 40 C20 20, 60 20, 80 40' opacity='0.5'/%3E%3Cpath d='M0 80 C20 60, 60 60, 80 80' opacity='0.5'/%3E%3Ccircle cx='40' cy='20' r='2.5' stroke='%23C89654' opacity='0.6'/%3E%3Ccircle cx='40' cy='60' r='2.5' stroke='%235C6B4B' opacity='0.6'/%3E%3C/g%3E%3C/svg%3E")`,
      backgroundSize: '80px 80px',
    }}
    className="absolute inset-0 pointer-events-none z-0"
  />
);

export const TuscanOliveCrest: React.FC<{
  initials?: string;
  variant?: 'dark' | 'light';
  className?: string;
}> = ({ initials = 'F & H', variant = 'dark', className = '' }) => (
  <div className={`relative inline-flex flex-col items-center justify-center ${className}`}>
    <div className="relative w-24 h-24 flex items-center justify-center animate-tree-breeze">
      <svg viewBox="0 0 120 120" className="w-full h-full drop-shadow-md" fill="none">
        {/* Sunburst Arch Halo */}
        <path
          d="M28 84 V56 C28 38.3 42.3 24 60 24 C77.7 24 92 38.3 92 56 V84"
          stroke={variant === 'light' ? '#A84A2E' : '#E8B878'}
          strokeWidth="1.2"
          opacity="0.8"
        />
        <path
          d="M35 84 V58 C35 44.2 46.2 33 60 33 C73.8 33 85 44.2 85 58 V84"
          stroke={variant === 'light' ? '#C89654' : '#D49B5E'}
          strokeWidth="0.9"
          strokeDasharray="2 3"
          opacity="0.7"
        />
        {/* Golden Hour Sun Circle */}
        <circle
          cx="60"
          cy="56"
          r="14"
          fill={variant === 'light' ? '#C89654' : '#E8B878'}
          fillOpacity="0.22"
          stroke={variant === 'light' ? '#A84A2E' : '#E8B878'}
          strokeWidth="1.1"
        />
        {/* Olive Leaves Wreath Left */}
        <path
          d="M36 92 C24 76 24 54 36 38"
          stroke="#5C6B4B"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        <ellipse cx="28" cy="74" rx="5" ry="2.6" transform="rotate(-35 28 74)" fill="#7A8A65" />
        <ellipse cx="26" cy="58" rx="5" ry="2.6" transform="rotate(-15 26 58)" fill="#5C6B4B" />
        <ellipse cx="32" cy="44" rx="4.5" ry="2.4" transform="rotate(15 32 44)" fill="#7A8A65" />
        {/* Olive Leaves Wreath Right */}
        <path
          d="M84 92 C96 76 96 54 84 38"
          stroke="#5C6B4B"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        <ellipse cx="92" cy="74" rx="5" ry="2.6" transform="rotate(35 92 74)" fill="#7A8A65" />
        <ellipse cx="94" cy="58" rx="5" ry="2.6" transform="rotate(15 94 58)" fill="#5C6B4B" />
        <ellipse cx="88" cy="44" rx="4.5" ry="2.4" transform="rotate(-15 88 44)" fill="#7A8A65" />
      </svg>
    </div>
    <span
      className={`-mt-2 px-3.5 py-0.5 rounded-full border font-serif italic text-xs tracking-widest font-semibold shadow-sm ${
        variant === 'light'
          ? 'bg-[#FAF5EE] border-[#A84A2E]/40 text-[#8C3B23]'
          : 'bg-[#2C1A12]/90 border-[#E8B878]/45 text-[#F6DFB8]'
      }`}
    >
      {initials}
    </span>
  </div>
);

export const TuscanCornerArch: React.FC<{
  position: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
  tone?: 'terracotta' | 'brass';
  className?: string;
}> = ({ position, tone = 'terracotta', className = '' }) => {
  const transforms = {
    'top-left': '',
    'top-right': '-scale-x-100',
    'bottom-left': '-scale-y-100',
    'bottom-right': '-scale-x-100 -scale-y-100',
  }[position];

  const mainStroke = tone === 'brass' ? '#E8B878' : '#A84A2E';
  const accentFill = tone === 'brass' ? '#7A8A65' : '#5C6B4B';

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
        d="M6 62V26C6 14.9543 14.9543 6 26 6H62"
        stroke={mainStroke}
        strokeOpacity="0.6"
        strokeWidth="1.3"
      />
      <path
        d="M13 52V28C13 19.7157 19.7157 13 28 13H52"
        stroke={mainStroke}
        strokeOpacity="0.35"
        strokeWidth="0.9"
      />
      <ellipse cx="22" cy="18" rx="4.5" ry="2.2" transform="rotate(-35 22 18)" fill={accentFill} fillOpacity="0.7" />
      <ellipse cx="18" cy="27" rx="4" ry="2" transform="rotate(-70 18 27)" fill={accentFill} fillOpacity="0.6" />
      <circle cx="32" cy="15" r="1.8" fill={mainStroke} fillOpacity="0.7" />
    </svg>
  );
};

export const TuscanDivider: React.FC<{
  tone?: 'terracotta' | 'brass';
  className?: string;
}> = ({ tone = 'terracotta', className = '' }) => {
  const lineGrad =
    tone === 'brass' ? 'to-[#E8B878]/65' : 'to-[#A84A2E]/55';
  const leafColor = tone === 'brass' ? '#95A87E' : '#5C6B4B';
  const dotColor = tone === 'brass' ? '#F6DFB8' : '#A84A2E';

  return (
    <div className={`flex items-center justify-center gap-3 ${className}`}>
      <div className={`w-14 h-[1px] bg-gradient-to-r from-transparent ${lineGrad}`} />
      <svg width="28" height="16" viewBox="0 0 28 16" fill="none">
        <ellipse cx="8" cy="8" rx="4" ry="2.1" transform="rotate(-18 8 8)" fill={leafColor} opacity="0.85" />
        <ellipse cx="20" cy="8" rx="4" ry="2.1" transform="rotate(18 20 8)" fill={leafColor} opacity="0.85" />
        <circle cx="14" cy="8" r="2.2" fill={dotColor} opacity="0.9" />
      </svg>
      <div className={`w-14 h-[1px] bg-gradient-to-l from-transparent ${lineGrad}`} />
    </div>
  );
};

export const TuscanOliveBranch: React.FC<{
  variant?: 'left' | 'right';
  className?: string;
}> = ({ variant = 'left', className = '' }) => (
  <svg
    width="88"
    height="120"
    viewBox="0 0 88 120"
    fill="none"
    className={`pointer-events-none select-none z-10 ${
      variant === 'left' ? 'animate-branch-left' : 'animate-branch-right -scale-x-100'
    } ${className}`}
  >
    <path
      d="M14 112 C24 84 36 52 64 16"
      stroke="#7A8A65"
      strokeWidth="1.5"
      strokeLinecap="round"
    />
    <ellipse cx="24" cy="88" rx="8" ry="3.8" transform="rotate(-25 24 88)" fill="#5C6B4B" opacity="0.85" />
    <ellipse cx="38" cy="76" rx="7.5" ry="3.5" transform="rotate(28 38 76)" fill="#7A8A65" opacity="0.85" />
    <ellipse cx="34" cy="58" rx="7.5" ry="3.5" transform="rotate(-30 34 58)" fill="#7A8A65" opacity="0.9" />
    <ellipse cx="52" cy="48" rx="7" ry="3.2" transform="rotate(25 52 48)" fill="#5C6B4B" opacity="0.85" />
    <ellipse cx="48" cy="30" rx="6.5" ry="3" transform="rotate(-28 48 30)" fill="#95A87E" opacity="0.9" />
    <ellipse cx="64" cy="18" rx="5.5" ry="2.6" transform="rotate(15 64 18)" fill="#7A8A65" opacity="0.85" />
    {/* Terracotta Buds */}
    <circle cx="30" cy="68" r="2.6" fill="#C86242" opacity="0.85" />
    <circle cx="46" cy="40" r="2.4" fill="#E8B878" opacity="0.9" />
  </svg>
);
