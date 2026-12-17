"use client";

import React, { useState, useEffect, useRef } from 'react';

const BATAK_BACKDROP_POOL = [
  { url: '/assets/dea-juna/couple-bg-1.jpg', position: 'object-[center_25%]' },
  { url: '/assets/dea-juna/gallery-1.png', position: 'object-center' },
  { url: '/assets/dea-juna/couple-bg-2.jpg', position: 'object-[center_30%]' },
  { url: '/assets/dea-juna/gallery-2.png', position: 'object-[center_20%]' },
  { url: '/assets/dea-juna/couple-bg-3.jpg', position: 'object-center' },
  { url: '/assets/dea-juna/gallery-3.png', position: 'object-center' },
  { url: '/assets/dea-juna/gallery-4.png', position: 'object-[center_25%]' },
  { url: '/assets/dea-juna/gallery-5.png', position: 'object-center' },
];

export const BatakSlidingBackdrop: React.FC<{
  tone: 'light-ivory' | 'light-parchment' | 'dark-ebony' | 'dark-charcoal' | 'dark-maroon';
  startOffset?: number;
  intervalMs?: number;
}> = ({ tone, startOffset = 0, intervalMs = 4600 }) => {
  const slides = Array.from({ length: 4 }, (_, i) =>
    BATAK_BACKDROP_POOL[(startOffset + i) % BATAK_BACKDROP_POOL.length]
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

  const isLight = tone === 'light-ivory' || tone === 'light-parchment';
  const baseBg =
    tone === 'light-ivory'
      ? '#F9F4EE'
      : tone === 'light-parchment'
        ? '#F1E8DD'
        : tone === 'dark-maroon'
          ? '#2B1216'
          : tone === 'dark-charcoal'
            ? '#1E1717'
            : '#141111';

  const scrimGradient =
    tone === 'light-ivory'
      ? 'linear-gradient(180deg, rgba(249,244,238,0.88) 0%, rgba(249,244,238,0.72) 50%, rgba(249,244,238,0.92) 100%)'
      : tone === 'light-parchment'
        ? 'linear-gradient(180deg, rgba(241,232,221,0.88) 0%, rgba(241,232,221,0.70) 50%, rgba(241,232,221,0.92) 100%)'
        : tone === 'dark-maroon'
          ? 'linear-gradient(180deg, rgba(43,18,22,0.86) 0%, rgba(20,17,17,0.68) 50%, rgba(43,18,22,0.92) 100%)'
          : tone === 'dark-charcoal'
            ? 'linear-gradient(180deg, rgba(30,23,23,0.86) 0%, rgba(20,17,17,0.68) 50%, rgba(30,23,23,0.92) 100%)'
            : 'linear-gradient(180deg, rgba(20,17,17,0.86) 0%, rgba(20,17,17,0.68) 50%, rgba(20,17,17,0.94) 100%)';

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

export const BatakUlosBg: React.FC<{ opacity?: number; tone?: 'gold' | 'maroon' }> = ({
  opacity = 0.08,
  tone = 'gold',
}) => {
  const stroke = tone === 'maroon' ? '%238B1E28' : '%23D4A459';
  return (
    <div
      style={{
        opacity,
        backgroundImage: `url("data:image/svg+xml,%3Csvg width='64' height='64' viewBox='0 0 64 64' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' stroke='${stroke}' stroke-width='0.9'%3E%3Cpath d='M32 4 L60 32 L32 60 L4 32 Z'/%3E%3Cpath d='M32 14 L50 32 L32 50 L14 32 Z' stroke-dasharray='2 2'/%3E%3Cpath d='M0 0 L12 12 M64 0 L52 12 M0 64 L12 52 M64 64 L52 52'/%3E%3Ccircle cx='32' cy='32' r='3' fill='${stroke}' opacity='0.5'/%3E%3C/g%3E%3C/svg%3E")`,
        backgroundSize: '64px 64px',
      }}
      className="absolute inset-0 pointer-events-none z-0"
    />
  );
};

export const BatakBolonCrest: React.FC<{
  initials?: string;
  variant?: 'dark' | 'light';
  className?: string;
}> = ({ initials = 'F & H', variant = 'dark', className = '' }) => (
  <div className={`relative inline-flex flex-col items-center justify-center ${className}`}>
    <div className="relative w-24 h-24 flex items-center justify-center animate-tree-breeze">
      <svg viewBox="0 0 120 120" className="w-full h-full drop-shadow-md" fill="none">
        {/* Woven Ulos Diamond Halo */}
        <path
          d="M60 10 L108 60 L60 110 L12 60 Z"
          stroke={variant === 'light' ? '#8B1E28' : '#ECC986'}
          strokeWidth="1.2"
          opacity="0.85"
        />
        <path
          d="M60 18 L100 60 L60 102 L20 60 Z"
          stroke={variant === 'light' ? '#D4A459' : '#8B1E28'}
          strokeWidth="1"
          strokeDasharray="3 3"
          opacity="0.75"
        />
        {/* Iconic Curved Rumah Bolon Saddle Roof Emblem */}
        <path
          d="M28 54 Q60 72 92 54 L84 68 Q60 79 36 68 Z"
          fill="#8B1E28"
          stroke="#ECC986"
          strokeWidth="1.2"
        />
        {/* Rumah Bolon Finial Tips */}
        <path
          d="M28 54 L23 44 L33 50 Z M92 54 L97 44 L87 50 Z"
          fill="#ECC986"
        />
        {/* Golden Sortali / Gorga Crown Accent Above Roof */}
        <path
          d="M60 32 L68 44 L60 52 L52 44 Z"
          fill="#D4A459"
          stroke="#F9F4EE"
          strokeWidth="0.8"
        />
        {/* Carved Bolon Pillars Below Roof */}
        <rect x="44" y="72" width="32" height="12" rx="2" fill="#1E1717" stroke="#ECC986" strokeWidth="1" />
        <line x1="52" y1="72" x2="52" y2="84" stroke="#D4A459" strokeWidth="0.9" />
        <line x1="60" y1="72" x2="60" y2="84" stroke="#D4A459" strokeWidth="0.9" />
        <line x1="68" y1="72" x2="68" y2="84" stroke="#D4A459" strokeWidth="0.9" />
      </svg>
    </div>
    <span
      className={`-mt-1 px-3.5 py-0.5 rounded-full border font-serif italic text-xs tracking-widest font-semibold shadow-sm ${
        variant === 'light'
          ? 'bg-[#F9F4EE] border-[#8B1E28]/45 text-[#6E1820]'
          : 'bg-[#141111]/95 border-[#ECC986]/50 text-[#ECC986]'
      }`}
    >
      {initials}
    </span>
  </div>
);

export const BatakGorgaCorner: React.FC<{
  position: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
  tone?: 'gold' | 'maroon';
  className?: string;
}> = ({ position, tone = 'gold', className = '' }) => {
  const transforms = {
    'top-left': '',
    'top-right': '-scale-x-100',
    'bottom-left': '-scale-y-100',
    'bottom-right': '-scale-x-100 -scale-y-100',
  }[position];

  const mainStroke = tone === 'maroon' ? '#8B1E28' : '#ECC986';
  const accentStroke = tone === 'maroon' ? '#D4A459' : '#A62833';

  return (
    <svg
      width="70"
      height="70"
      viewBox="0 0 70 70"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`pointer-events-none select-none z-10 ${transforms} ${className}`}
    >
      {/* Gorga Batak Stepped Border & Spiral Scroll */}
      <path d="M5 64 V12 L12 5 H64" stroke={mainStroke} strokeOpacity="0.7" strokeWidth="1.3" />
      <path d="M12 54 V19 L19 12 H54" stroke={accentStroke} strokeOpacity="0.65" strokeWidth="1" />
      {/* Gorga Spiral (Ipon-ipon / S-curve) */}
      <path
        d="M18 30 C18 20 26 16 32 20 C36 23 34 29 29 29 C25 29 24 25 26 23"
        stroke={mainStroke}
        strokeOpacity="0.8"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <path
        d="M10 10 L16 10 L10 16 Z"
        fill={accentStroke}
        fillOpacity="0.75"
      />
      <circle cx="42" cy="12" r="1.8" fill={mainStroke} fillOpacity="0.75" />
      <circle cx="12" cy="42" r="1.8" fill={mainStroke} fillOpacity="0.75" />
    </svg>
  );
};

export const BatakDivider: React.FC<{
  tone?: 'gold' | 'maroon';
  className?: string;
}> = ({ tone = 'gold', className = '' }) => {
  const lineGrad = tone === 'maroon' ? 'to-[#8B1E28]/55' : 'to-[#ECC986]/65';
  const outerDiamond = tone === 'maroon' ? '#8B1E28' : '#ECC986';
  const innerDiamond = tone === 'maroon' ? '#D4A459' : '#A62833';

  return (
    <div className={`flex items-center justify-center gap-3 ${className}`}>
      <div className={`w-14 h-[1px] bg-gradient-to-r from-transparent ${lineGrad}`} />
      <svg width="28" height="16" viewBox="0 0 28 16" fill="none">
        <path d="M14 1 L21 8 L14 15 L7 8 Z" stroke={outerDiamond} strokeWidth="1.1" fill={innerDiamond} fillOpacity="0.45" />
        <path d="M4 5 L7 8 L4 11 L1 8 Z" fill={outerDiamond} fillOpacity="0.7" />
        <path d="M24 5 L27 8 L24 11 L21 8 Z" fill={outerDiamond} fillOpacity="0.7" />
      </svg>
      <div className={`w-14 h-[1px] bg-gradient-to-l from-transparent ${lineGrad}`} />
    </div>
  );
};

export const BatakUlosAccent: React.FC<{
  variant?: 'left' | 'right';
  className?: string;
}> = ({ variant = 'left', className = '' }) => (
  <svg
    width="46"
    height="126"
    viewBox="0 0 46 126"
    fill="none"
    className={`pointer-events-none select-none z-10 animate-wayang-sway ${
      variant === 'right' ? '-scale-x-100' : ''
    } ${className}`}
  >
    {/* Woven Ulos Vertical Ribbon Banner (Tri-Color Dalihan Na Tolu) */}
    <rect x="8" y="4" width="30" height="92" rx="4" fill="#1D1717" stroke="#D4A459" strokeWidth="1.1" />
    <rect x="13" y="4" width="20" height="92" fill="#7D1D24" fillOpacity="0.92" />
    {/* Woven Gold Diamond Motifs */}
    {[18, 38, 58, 78].map((cy) => (
      <g key={cy}>
        <path
          d={`M23 ${cy - 7} L30 ${cy} L23 ${cy + 7} L16 ${cy} Z`}
          stroke="#ECC986"
          strokeWidth="1"
          fill="#141111"
          fillOpacity="0.55"
        />
        <circle cx="23" cy={cy} r="1.6" fill="#F9F4EE" />
      </g>
    ))}
    {/* Traditional Ulos Rambu (Fringe Tassels at Bottom) */}
    {[12, 17, 23, 29, 34].map((x) => (
      <line
        key={x}
        x1={x}
        y1="96"
        x2={x}
        y2={x === 23 ? '122' : '116'}
        stroke="#ECC986"
        strokeWidth="1.2"
        strokeLinecap="round"
        opacity="0.85"
      />
    ))}
  </svg>
);
