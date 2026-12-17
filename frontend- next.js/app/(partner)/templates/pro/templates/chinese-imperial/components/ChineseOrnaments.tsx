"use client";

import React, { useState, useEffect, useRef } from 'react';

const CHINESE_BACKDROP_POOL = [
  { url: '/assets/dea-juna/couple-bg-1.jpg', position: 'object-[center_25%]' },
  { url: '/assets/dea-juna/gallery-1.png', position: 'object-center' },
  { url: '/assets/dea-juna/couple-bg-2.jpg', position: 'object-[center_30%]' },
  { url: '/assets/dea-juna/gallery-2.png', position: 'object-[center_20%]' },
  { url: '/assets/dea-juna/couple-bg-3.jpg', position: 'object-center' },
  { url: '/assets/dea-juna/gallery-3.png', position: 'object-center' },
  { url: '/assets/dea-juna/gallery-4.png', position: 'object-[center_25%]' },
  { url: '/assets/dea-juna/gallery-5.png', position: 'object-center' },
];

export const ChineseSlidingBackdrop: React.FC<{
  tone: 'light-silk' | 'light-parchment' | 'dark-crimson' | 'dark-cinnabar' | 'dark-lacquer';
  startOffset?: number;
  intervalMs?: number;
}> = ({ tone, startOffset = 0, intervalMs = 4600 }) => {
  const slides = Array.from({ length: 4 }, (_, i) =>
    CHINESE_BACKDROP_POOL[(startOffset + i) % CHINESE_BACKDROP_POOL.length]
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

  const isLight = tone === 'light-silk' || tone === 'light-parchment';
  const baseBg =
    tone === 'light-silk'
      ? '#FAF3E8'
      : tone === 'light-parchment'
        ? '#F4E8D6'
        : tone === 'dark-cinnabar'
          ? '#630E14'
          : tone === 'dark-lacquer'
            ? '#3B070B'
            : '#4E0A0F';

  const scrimGradient =
    tone === 'light-silk'
      ? 'linear-gradient(180deg, rgba(250,243,232,0.88) 0%, rgba(250,243,232,0.72) 50%, rgba(250,243,232,0.92) 100%)'
      : tone === 'light-parchment'
        ? 'linear-gradient(180deg, rgba(244,232,214,0.88) 0%, rgba(244,232,214,0.70) 50%, rgba(244,232,214,0.92) 100%)'
        : tone === 'dark-cinnabar'
          ? 'linear-gradient(180deg, rgba(99,14,20,0.86) 0%, rgba(74,9,13,0.68) 50%, rgba(99,14,20,0.92) 100%)'
          : tone === 'dark-lacquer'
            ? 'linear-gradient(180deg, rgba(59,7,11,0.88) 0%, rgba(52,6,10,0.70) 50%, rgba(42,5,8,0.95) 100%)'
            : 'linear-gradient(180deg, rgba(78,10,15,0.86) 0%, rgba(62,8,12,0.68) 50%, rgba(78,10,15,0.94) 100%)';

  const activeOpacity = isLight ? 0.24 : 0.3;
  const filterClass = isLight
    ? 'filter sepia-[0.16] saturate-[0.9] brightness-105'
    : 'filter saturate-[0.95] brightness-85';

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

export const ChineseLatticeBg: React.FC<{ opacity?: number; tone?: 'gold' | 'cinnabar' }> = ({
  opacity = 0.09,
  tone = 'gold',
}) => {
  const stroke = tone === 'cinnabar' ? '%238C1616' : '%23E5C17B';
  return (
    <div
      style={{
        opacity,
        backgroundImage: `url("data:image/svg+xml,%3Csvg width='64' height='64' viewBox='0 0 64 64' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' stroke='${stroke}' stroke-width='0.9'%3E%3Crect x='6' y='6' width='52' height='52'/%3E%3Cpath d='M6 20 H20 V6 M44 6 V20 H58 M58 44 H44 V58 M20 58 V44 H6'/%3E%3Ccircle cx='32' cy='32' r='10' stroke-dasharray='2 2'/%3E%3C/g%3E%3C/svg%3E")`,
        backgroundSize: '64px 64px',
      }}
      className="absolute inset-0 pointer-events-none z-0"
    />
  );
};

export const ChineseDragonWatermark: React.FC<{
  className?: string;
  opacity?: number;
}> = ({ className = '', opacity = 0.16 }) => (
  <img
    src="/assets/chinese-imperial/chinese-dragon-halo.png"
    alt=""
    aria-hidden="true"
    loading="lazy"
    style={{ opacity }}
    className={`pointer-events-none select-none object-contain ${className}`}
  />
);

export const ChineseDragonDivider: React.FC<{
  tone?: 'gold' | 'ivory';
  size?: 'sm' | 'md';
  className?: string;
}> = ({ tone = 'gold', size = 'md', className = '' }) => {
  const widthClass = size === 'sm' ? 'w-[215px]' : 'w-[258px]';
  const toneClass =
    tone === 'ivory'
      ? 'filter contrast-[1.08] brightness-[0.88] saturate-[1.12] drop-shadow-[0_2px_6px_rgba(92,13,18,0.22)]'
      : 'drop-shadow-[0_3px_12px_rgba(0,0,0,0.65)]';

  return (
    <div className={`flex items-center justify-center ${className}`}>
      <img
        src="/assets/chinese-imperial/chinese-dragon-divider.png"
        alt="Imperial Twin Golden Dragons Ornament"
        loading="lazy"
        className={`${widthClass} max-w-[85%] h-auto object-contain pointer-events-none select-none ${toneClass}`}
      />
    </div>
  );
};

export const ShuangxiMedallion: React.FC<{
  initials?: string;
  variant?: 'dark' | 'light';
  size?: 'sm' | 'md';
  showDragonHalo?: boolean;
  className?: string;
}> = ({
  initials = 'F & H',
  variant = 'dark',
  size = 'md',
  showDragonHalo = false,
  className = '',
}) => {
  const boxSize = size === 'sm' ? 'w-16 h-16' : 'w-24 h-24';
  const haloFrameSize = size === 'sm' ? 'w-40 h-40' : 'w-52 h-52';
  const charSize = size === 'sm' ? 'text-2xl' : 'text-4xl';

  if (showDragonHalo) {
    return (
      <div className={`relative inline-flex flex-col items-center justify-center ${className}`}>
        <div className={`relative ${haloFrameSize} flex items-center justify-center`}>
          <img
            src="/assets/chinese-imperial/chinese-dragon-halo.png"
            alt="Imperial Twin Golden Dragons"
            className="absolute inset-0 w-full h-full object-contain pointer-events-none select-none drop-shadow-[0_6px_22px_rgba(0,0,0,0.65)] animate-tree-breeze"
          />
          <div
            className={`relative z-10 ${boxSize} rounded-full flex items-center justify-center shadow-[0_8px_28px_rgba(0,0,0,0.55)]`}
            style={{
              background:
                variant === 'light'
                  ? 'linear-gradient(135deg, #A3171B 0%, #680C10 100%)'
                  : 'linear-gradient(135deg, #A8181D 0%, #6E0F14 55%, #3B070B 100%)',
              border: '2px solid #E5C17B',
            }}
          >
            <div className="absolute inset-1.5 rounded-full border border-[#F5DFB0]/60 border-dashed pointer-events-none" />
            <span className={`font-serif font-bold ${charSize} text-[#F5DFB0] leading-none select-none drop-shadow-sm`}>
              囍
            </span>
          </div>
        </div>
        {initials && (
          <span
            className={`-mt-3 z-20 px-3.5 py-0.5 rounded-full border font-serif italic text-xs tracking-widest font-semibold shadow-sm ${
              variant === 'light'
                ? 'bg-[#FAF3E8] border-[#8C1616]/50 text-[#7A1414]'
                : 'bg-[#4A090D] border-[#E5C17B]/75 text-[#F5DFB0]'
            }`}
          >
            {initials}
          </span>
        )}
      </div>
    );
  }

  return (
    <div className={`relative inline-flex flex-col items-center justify-center ${className}`}>
      <div
        className={`relative z-10 ${boxSize} rounded-full flex items-center justify-center shadow-[0_8px_28px_rgba(0,0,0,0.55)] animate-tree-breeze`}
        style={{
          background:
            variant === 'light'
              ? 'linear-gradient(135deg, #A3171B 0%, #680C10 100%)'
              : 'linear-gradient(135deg, #A8181D 0%, #6E0F14 55%, #3B070B 100%)',
          border: '2px solid #E5C17B',
        }}
      >
        <div className="absolute inset-1.5 rounded-full border border-[#F5DFB0]/60 border-dashed pointer-events-none" />
        <span className={`font-serif font-bold ${charSize} text-[#F5DFB0] leading-none select-none drop-shadow-sm`}>
          囍
        </span>
      </div>
      {initials && (
        <span
          className={`-mt-2.5 z-20 px-3.5 py-0.5 rounded-full border font-serif italic text-xs tracking-widest font-semibold shadow-sm ${
            variant === 'light'
              ? 'bg-[#FAF3E8] border-[#8C1616]/50 text-[#7A1414]'
              : 'bg-[#4A090D] border-[#E5C17B]/75 text-[#F5DFB0]'
          }`}
        >
          {initials}
        </span>
      )}
    </div>
  );
};

export const ChineseLatticeCorner: React.FC<{
  position: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
  tone?: 'gold' | 'cinnabar';
  className?: string;
}> = ({ position, tone = 'gold', className = '' }) => {
  const transforms = {
    'top-left': '',
    'top-right': '-scale-x-100',
    'bottom-left': '-scale-y-100',
    'bottom-right': '-scale-x-100 -scale-y-100',
  }[position];

  const mainStroke = tone === 'cinnabar' ? '#8C1616' : '#E5C17B';
  const accentStroke = tone === 'cinnabar' ? '#D4A459' : '#C8282E';

  return (
    <svg
      width="68"
      height="68"
      viewBox="0 0 68 68"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`pointer-events-none select-none z-10 ${transforms} ${className}`}
    >
      {/* Classic Chinese Huiwen (Key-Fret) Lattice Corner */}
      <path d="M5 62 V5 H62" stroke={mainStroke} strokeOpacity="0.82" strokeWidth="1.4" />
      <path d="M12 52 V12 H52" stroke={mainStroke} strokeOpacity="0.58" strokeWidth="1" />
      <path d="M5 24 H24 V5" stroke={accentStroke} strokeOpacity="0.78" strokeWidth="1.2" />
      <path d="M12 18 H18 V12" stroke={mainStroke} strokeOpacity="0.88" strokeWidth="1.2" />
      <circle cx="34" cy="12" r="1.8" fill={mainStroke} fillOpacity="0.8" />
      <circle cx="12" cy="34" r="1.8" fill={mainStroke} fillOpacity="0.8" />
    </svg>
  );
};

export const ChineseCloudDivider: React.FC<{
  tone?: 'gold' | 'cinnabar';
  className?: string;
}> = ({ tone = 'gold', className = '' }) => {
  const lineGrad = tone === 'cinnabar' ? 'to-[#8C1616]/55' : 'to-[#E5C17B]/70';
  const main = tone === 'cinnabar' ? '#8C1616' : '#E5C17B';
  const fill = tone === 'cinnabar' ? '#E5C17B' : '#9E141B';

  return (
    <div className={`flex items-center justify-center gap-3 ${className}`}>
      <div className={`w-14 h-[1px] bg-gradient-to-r from-transparent ${lineGrad}`} />
      <svg width="36" height="16" viewBox="0 0 36 16" fill="none">
        {/* Stylized Xiangyun Auspicious Knot */}
        <path
          d="M4 8 C6 4, 11 4, 13 8 C15 12, 21 12, 23 8 C25 4, 30 4, 32 8"
          stroke={main}
          strokeWidth="1.3"
          strokeLinecap="round"
        />
        <circle cx="18" cy="8" r="3.2" fill={fill} stroke={main} strokeWidth="1.1" />
      </svg>
      <div className={`w-14 h-[1px] bg-gradient-to-l from-transparent ${lineGrad}`} />
    </div>
  );
};

export const ChineseLanternAccent: React.FC<{
  variant?: 'left' | 'right';
  className?: string;
}> = ({ variant = 'left', className = '' }) => (
  <svg
    width="42"
    height="120"
    viewBox="0 0 42 120"
    fill="none"
    className={`pointer-events-none select-none z-10 animate-wayang-sway ${
      variant === 'right' ? '-scale-x-100' : ''
    } ${className}`}
  >
    {/* Hanging Gold Cord */}
    <line x1="21" y1="0" x2="21" y2="24" stroke="#E5C17B" strokeWidth="1.4" />
    {/* Top Cap */}
    <rect x="13" y="23" width="16" height="5" rx="1.5" fill="#E5C17B" />
    {/* Silk Vermilion Lantern Body */}
    <ellipse cx="21" cy="52" rx="15" ry="24" fill="#A8181D" stroke="#E5C17B" strokeWidth="1.4" />
    <ellipse cx="21" cy="52" rx="7.5" ry="23" stroke="#E5C17B" strokeWidth="0.85" strokeOpacity="0.65" />
    <circle cx="21" cy="52" r="5" fill="#F5DFB0" fillOpacity="0.28" />
    {/* Bottom Cap */}
    <rect x="14" y="75" width="14" height="5" rx="1.5" fill="#E5C17B" />
    {/* Subtle Imperial Jade Bead & Silk Gold Tassel */}
    <circle cx="21" cy="84" r="2.8" fill="#123C34" stroke="#E5C17B" strokeWidth="1.1" />
    <line x1="18" y1="87" x2="17" y2="112" stroke="#E5C17B" strokeWidth="1.1" opacity="0.88" />
    <line x1="21" y1="87" x2="21" y2="118" stroke="#E5C17B" strokeWidth="1.35" />
    <line x1="24" y1="87" x2="25" y2="112" stroke="#E5C17B" strokeWidth="1.1" opacity="0.88" />
  </svg>
);
