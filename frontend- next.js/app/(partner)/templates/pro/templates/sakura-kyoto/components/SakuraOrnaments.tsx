"use client";

import React, { useState, useEffect, useRef } from 'react';

const SAKURA_BACKDROP_POOL = [
  { url: '/assets/dea-juna/couple-bg-2.jpg', position: 'object-[center_30%]' },
  { url: '/assets/dea-juna/gallery-1.png', position: 'object-center' },
  { url: '/assets/dea-juna/couple-bg-1.jpg', position: 'object-center' },
  { url: '/assets/dea-juna/gallery-2.png', position: 'object-[center_20%]' },
  { url: '/assets/dea-juna/couple-bg-3.jpg', position: 'object-center' },
  { url: '/assets/dea-juna/gallery-3.png', position: 'object-center' },
  { url: '/assets/dea-juna/gallery-4.png', position: 'object-[center_25%]' },
  { url: '/assets/dea-juna/gallery-5.png', position: 'object-center' },
];

export const SakuraSlidingBackdrop: React.FC<{
  tone: 'light-ivory' | 'light-blush' | 'dark-lacquer' | 'dark-plum';
  startOffset?: number;
  intervalMs?: number;
}> = ({ tone, startOffset = 0, intervalMs = 4600 }) => {
  const slides = Array.from({ length: 4 }, (_, i) =>
    SAKURA_BACKDROP_POOL[(startOffset + i) % SAKURA_BACKDROP_POOL.length]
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

  const isLight = tone === 'light-ivory' || tone === 'light-blush';
  const baseBg =
    tone === 'light-ivory'
      ? '#FDF8F5'
      : tone === 'light-blush'
        ? '#F8ECEB'
        : tone === 'dark-plum'
          ? '#2B1B20'
          : '#1E1518';

  const scrimGradient =
    tone === 'light-ivory'
      ? 'linear-gradient(180deg, rgba(253,248,245,0.88) 0%, rgba(253,248,245,0.72) 50%, rgba(253,248,245,0.92) 100%)'
      : tone === 'light-blush'
        ? 'linear-gradient(180deg, rgba(248,236,235,0.88) 0%, rgba(248,236,235,0.70) 50%, rgba(248,236,235,0.92) 100%)'
        : tone === 'dark-plum'
          ? 'linear-gradient(180deg, rgba(43,27,32,0.86) 0%, rgba(30,21,24,0.68) 50%, rgba(43,27,32,0.92) 100%)'
          : 'linear-gradient(180deg, rgba(30,21,24,0.86) 0%, rgba(30,21,24,0.68) 50%, rgba(30,21,24,0.94) 100%)';

  const activeOpacity = isLight ? 0.24 : 0.3;
  const filterClass = isLight
    ? 'filter saturate-[0.88] brightness-105'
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

export const SakuraSeigaihaBg: React.FC<{ opacity?: number; tone?: 'gold' | 'blush' }> = ({
  opacity = 0.08,
  tone = 'gold',
}) => {
  const stroke = tone === 'blush' ? '%23B8333B' : '%23D4A96A';
  return (
    <div
      style={{
        opacity,
        backgroundImage: `url("data:image/svg+xml,%3Csvg width='72' height='36' viewBox='0 0 72 36' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' stroke='${stroke}' stroke-width='0.9'%3E%3Cpath d='M0 36 A18 18 0 0 1 36 36 M6 36 A12 12 0 0 1 30 36 M12 36 A6 6 0 0 1 24 36'/%3E%3Cpath d='M36 36 A18 18 0 0 1 72 36 M42 36 A12 12 0 0 1 66 36 M48 36 A6 6 0 0 1 60 36'/%3E%3Cpath d='M-18 18 A18 18 0 0 1 18 18 M-12 18 A12 12 0 0 1 12 18 M-6 18 A6 6 0 0 1 6 18'/%3E%3Cpath d='M18 18 A18 18 0 0 1 54 18 M24 18 A12 12 0 0 1 48 18 M30 18 A6 6 0 0 1 42 18'/%3E%3Cpath d='M54 18 A18 18 0 0 1 90 18 M60 18 A12 12 0 0 1 84 18 M66 18 A6 6 0 0 1 78 18'/%3E%3C/g%3E%3C/svg%3E")`,
        backgroundSize: '72px 36px',
      }}
      className="absolute inset-0 pointer-events-none z-0"
    />
  );
};

export const SakuraHankoCrest: React.FC<{
  initials?: string;
  variant?: 'dark' | 'light';
  className?: string;
}> = ({ initials = 'F & H', variant = 'dark', className = '' }) => (
  <div className={`relative inline-flex flex-col items-center justify-center ${className}`}>
    <div className="relative w-24 h-24 flex items-center justify-center animate-tree-breeze">
      <svg viewBox="0 0 120 120" className="w-full h-full drop-shadow-md" fill="none">
        {/* Outer Gold Leaf Halo Ring */}
        <circle
          cx="60"
          cy="60"
          r="50"
          stroke={variant === 'light' ? '#D4A96A' : '#EAD0A2'}
          strokeWidth="1.1"
          strokeDasharray="3 4"
          opacity="0.75"
        />
        <circle
          cx="60"
          cy="60"
          r="42"
          stroke={variant === 'light' ? '#B8333B' : '#D4A96A'}
          strokeWidth="1.2"
          opacity="0.85"
        />
        {/* Traditional Vermilion Hanko Square Seal */}
        <rect
          x="36"
          y="36"
          width="48"
          height="48"
          rx="10"
          fill="#B8333B"
          fillOpacity={variant === 'light' ? '0.94' : '0.88'}
          stroke="#EAD0A2"
          strokeWidth="1.3"
        />
        <rect
          x="41"
          y="41"
          width="38"
          height="38"
          rx="6"
          stroke="#FDF8F5"
          strokeOpacity="0.45"
          strokeWidth="0.8"
        />
        {/* 5-Petal Sakura Emblem Inside Seal */}
        <g transform="translate(60 60)">
          {[0, 72, 144, 216, 288].map((deg) => (
            <path
              key={deg}
              d="M0 -3 C-4 -9 -5 -14 -1.5 -15.5 L0 -12.8 L1.5 -15.5 C5 -14 4 -9 0 -3 Z"
              fill="#FDF8F5"
              fillOpacity="0.92"
              transform={`rotate(${deg})`}
            />
          ))}
          <circle cx="0" cy="0" r="2.6" fill="#EAD0A2" />
        </g>
        {/* Corner Mini Blossoms */}
        <circle cx="24" cy="36" r="3" fill="#F4B8C4" opacity="0.9" />
        <circle cx="96" cy="84" r="3" fill="#F4B8C4" opacity="0.9" />
        <circle cx="94" cy="34" r="1.8" fill="#EAD0A2" opacity="0.85" />
      </svg>
    </div>
    <span
      className={`-mt-2 px-3.5 py-0.5 rounded-full border font-serif italic text-xs tracking-widest font-semibold shadow-sm ${
        variant === 'light'
          ? 'bg-[#FDF8F5] border-[#B8333B]/40 text-[#96232B]'
          : 'bg-[#1E1518]/95 border-[#EAD0A2]/45 text-[#F4D9A6]'
      }`}
    >
      {initials}
    </span>
  </div>
);

export const SakuraCornerKintsugi: React.FC<{
  position: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
  tone?: 'vermilion' | 'gold';
  className?: string;
}> = ({ position, tone = 'vermilion', className = '' }) => {
  const transforms = {
    'top-left': '',
    'top-right': '-scale-x-100',
    'bottom-left': '-scale-y-100',
    'bottom-right': '-scale-x-100 -scale-y-100',
  }[position];

  const mainStroke = tone === 'gold' ? '#EAD0A2' : '#B8333B';
  const secondaryStroke = tone === 'gold' ? '#F4B8C4' : '#D4A96A';

  return (
    <svg
      width="68"
      height="68"
      viewBox="0 0 68 68"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`pointer-events-none select-none z-10 ${transforms} ${className}`}
    >
      {/* Kumiko Japanese Corner Lattice */}
      <path d="M6 62V14H14V6H62" stroke={mainStroke} strokeOpacity="0.6" strokeWidth="1.2" />
      <path d="M13 50V20H20V13H50" stroke={secondaryStroke} strokeOpacity="0.45" strokeWidth="0.9" />
      <rect x="9" y="9" width="7" height="7" stroke={mainStroke} strokeOpacity="0.55" strokeWidth="1" />
      <circle cx="28" cy="14" r="2" fill="#F4B8C4" fillOpacity="0.75" />
      <circle cx="14" cy="28" r="2" fill="#F4B8C4" fillOpacity="0.75" />
    </svg>
  );
};

export const SakuraDivider: React.FC<{
  tone?: 'vermilion' | 'gold';
  className?: string;
}> = ({ tone = 'vermilion', className = '' }) => {
  const lineGrad = tone === 'gold' ? 'to-[#EAD0A2]/65' : 'to-[#B8333B]/50';
  const petalFill = tone === 'gold' ? '#F4B8C4' : '#E892A5';
  const centerFill = tone === 'gold' ? '#EAD0A2' : '#B8333B';

  return (
    <div className={`flex items-center justify-center gap-3 ${className}`}>
      <div className={`w-14 h-[1px] bg-gradient-to-r from-transparent ${lineGrad}`} />
      <svg width="24" height="20" viewBox="0 0 24 20" fill="none">
        <g transform="translate(12 10)">
          {[0, 72, 144, 216, 288].map((deg) => (
            <path
              key={deg}
              d="M0 -1.5 C-2.4 -5 -3 -8 -0.8 -8.8 L0 -7.2 L0.8 -8.8 C3 -8 2.4 -5 0 -1.5 Z"
              fill={petalFill}
              transform={`rotate(${deg})`}
            />
          ))}
          <circle cx="0" cy="0" r="1.8" fill={centerFill} />
        </g>
      </svg>
      <div className={`w-14 h-[1px] bg-gradient-to-l from-transparent ${lineGrad}`} />
    </div>
  );
};

export const SakuraBranch: React.FC<{
  variant?: 'left' | 'right';
  className?: string;
}> = ({ variant = 'left', className = '' }) => (
  <svg
    width="94"
    height="126"
    viewBox="0 0 94 126"
    fill="none"
    className={`pointer-events-none select-none z-10 ${
      variant === 'left' ? 'animate-branch-left' : 'animate-branch-right -scale-x-100'
    } ${className}`}
  >
    {/* Dark Lacquer Cherry Wood Branch */}
    <path
      d="M10 118 C22 90 36 62 72 18"
      stroke="#6B4A4A"
      strokeWidth="2"
      strokeLinecap="round"
    />
    <path
      d="M32 76 C44 70 56 68 68 58"
      stroke="#6B4A4A"
      strokeWidth="1.3"
      strokeLinecap="round"
    />
    <path
      d="M44 52 C42 40 46 30 52 22"
      stroke="#6B4A4A"
      strokeWidth="1.2"
      strokeLinecap="round"
    />
    {/* Layered Sakura Blossoms */}
    {[
      { cx: 28, cy: 84, scale: 0.9 },
      { cx: 46, cy: 62, scale: 1.05 },
      { cx: 66, cy: 56, scale: 0.85 },
      { cx: 52, cy: 26, scale: 0.8 },
      { cx: 70, cy: 20, scale: 0.95 },
    ].map((flower, idx) => (
      <g
        key={idx}
        transform={`translate(${flower.cx} ${flower.cy}) scale(${flower.scale})`}
      >
        {[0, 72, 144, 216, 288].map((deg) => (
          <path
            key={deg}
            d="M0 -2 C-3.5 -7 -4.5 -11 -1.2 -12.2 L0 -10 L1.2 -12.2 C4.5 -11 3.5 -7 0 -2 Z"
            fill={idx % 2 === 0 ? '#F4B8C4' : '#FCE4EC'}
            stroke="#E892A5"
            strokeWidth="0.5"
            transform={`rotate(${deg})`}
          />
        ))}
        <circle cx="0" cy="0" r="2.2" fill="#D4A96A" />
      </g>
    ))}
    {/* Vermilion & Blush Buds */}
    <circle cx="18" cy="100" r="3" fill="#E892A5" opacity="0.85" />
    <circle cx="60" cy="36" r="2.6" fill="#B8333B" opacity="0.8" />
  </svg>
);
