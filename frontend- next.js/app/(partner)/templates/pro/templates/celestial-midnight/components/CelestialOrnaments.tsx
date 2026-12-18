"use client";

import React from 'react';

export const CelestialStarfieldBg: React.FC<{
  opacity?: number;
  theme?: 'dark' | 'light';
}> = ({ opacity = 0.22, theme = 'dark' }) => {
  const fillHex = theme === 'dark' ? '%23CBD5E1' : '%23334155';
  return (
    <div
      style={{
        opacity,
        backgroundImage: `url("data:image/svg+xml,%3Csvg width='120' height='120' viewBox='0 0 120 120' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='${fillHex}'%3E%3Ccircle cx='18' cy='22' r='1.1' opacity='0.7'/%3E%3Ccircle cx='78' cy='14' r='0.8' opacity='0.5'/%3E%3Ccircle cx='102' cy='46' r='1.2' opacity='0.8'/%3E%3Ccircle cx='44' cy='68' r='0.9' opacity='0.6'/%3E%3Ccircle cx='92' cy='96' r='1' opacity='0.65'/%3E%3Ccircle cx='24' cy='104' r='0.7' opacity='0.45'/%3E%3Ccircle cx='60' cy='37' r='1.6' opacity='0.75'/%3E%3Ccircle cx='60' cy='37' r='3.6' opacity='0.2'/%3E%3C/g%3E%3C/svg%3E")`,
        backgroundSize: '120px 120px',
      }}
      className="absolute inset-0 pointer-events-none z-0"
    />
  );
};

export const CelestialMoonCrest: React.FC<{ initials?: string; className?: string }> = ({
  initials = 'F & H',
  className = '',
}) => (
  <div className={`relative inline-flex flex-col items-center justify-center ${className}`}>
    <div className="relative w-24 h-24 flex items-center justify-center animate-tree-breeze">
      <svg
        viewBox="0 0 120 120"
        className="w-full h-full drop-shadow-[0_0_16px_rgba(148,163,184,0.35)]"
        fill="none"
      >
        <defs>
          <linearGradient id="silverMoonGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F8FAFC" />
            <stop offset="50%" stopColor="#CBD5E1" />
            <stop offset="100%" stopColor="#64748B" />
          </linearGradient>
        </defs>
        <circle
          cx="60"
          cy="60"
          r="52"
          stroke="url(#silverMoonGrad)"
          strokeWidth="0.9"
          strokeDasharray="3 4"
          opacity="0.7"
        />
        <circle
          cx="60"
          cy="60"
          r="44"
          stroke="url(#silverMoonGrad)"
          strokeWidth="1.2"
          opacity="0.9"
        />
        <path
          d="M68 30C53.5 32.5 43 45 43 60C43 75 53.5 87.5 68 90C58.5 84.5 53 73 53 60C53 47 58.5 35.5 68 30Z"
          fill="url(#silverMoonGrad)"
        />
        <path
          d="M78 42L80.1 47.4L85.8 47.9L81.4 51.6L82.8 57.2L78 54.1L73.2 57.2L74.6 51.6L70.2 47.9L75.9 47.4L78 42Z"
          fill="#F8FAFC"
        />
        <circle cx="84" cy="70" r="1.6" fill="#E2E8F0" />
        <circle cx="60" cy="12" r="2" fill="#F8FAFC" />
        <circle cx="60" cy="108" r="2" fill="#F8FAFC" />
      </svg>
    </div>
    <span className="mt-1 px-3.5 py-0.5 rounded-full bg-[#070B19]/90 border border-[#94A3B8]/45 font-serif italic text-xs tracking-widest text-[#E2E8F0] font-semibold shadow-sm">
      {initials}
    </span>
  </div>
);

export const CelestialCornerFrame: React.FC<{
  position: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
  theme?: 'dark' | 'light';
  className?: string;
}> = ({ position, theme = 'dark', className = '' }) => {
  const transforms = {
    'top-left': '',
    'top-right': '-scale-x-100',
    'bottom-left': '-scale-y-100',
    'bottom-right': '-scale-x-100 -scale-y-100',
  }[position];

  const primary = theme === 'dark' ? '#CBD5E1' : '#334155';
  const secondary = theme === 'dark' ? '#94A3B8' : '#64748B';
  const star = theme === 'dark' ? '#F8FAFC' : '#1E293B';

  return (
    <svg
      width="68"
      height="68"
      viewBox="0 0 68 68"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`pointer-events-none select-none z-10 ${transforms} ${className}`}
    >
      <path d="M6 60V18L18 6H60" stroke={primary} strokeOpacity="0.65" strokeWidth="1.2" />
      <path d="M13 50V22L22 13H50" stroke={secondary} strokeOpacity="0.45" strokeWidth="0.9" />
      <path d="M16 16L22 16L16 22Z" fill={primary} fillOpacity="0.45" />
      <path
        d="M32 10L33.4 13.4L37 13.7L34.2 16.1L35.1 19.6L32 17.7L28.9 19.6L29.8 16.1L27 13.7L30.6 13.4L32 10Z"
        fill={star}
        fillOpacity="0.75"
      />
      <circle cx="14" cy="34" r="1.4" fill={primary} fillOpacity="0.65" />
    </svg>
  );
};

export const CelestialDivider: React.FC<{
  theme?: 'dark' | 'light';
  className?: string;
}> = ({ theme = 'dark', className = '' }) => {
  const lineColor = theme === 'dark' ? '#CBD5E1' : '#475569';
  const starColor = theme === 'dark' ? '#E2E8F0' : '#1E293B';
  const dotColor = theme === 'dark' ? '#94A3B8' : '#64748B';
  return (
    <div className={`flex items-center justify-center gap-3 ${className}`}>
      <div
        className="w-14 h-[1px]"
        style={{ background: `linear-gradient(to right, transparent, ${lineColor})` }}
      />
      <svg width="24" height="16" viewBox="0 0 24 16" fill="none">
        <path
          d="M12 1.5L13.9 5.9L18.6 6.3L15 9.4L16.1 14L12 11.5L7.9 14L9 9.4L5.4 6.3L10.1 5.9L12 1.5Z"
          fill={starColor}
          fillOpacity="0.85"
        />
        <circle cx="2" cy="8" r="1.3" fill={dotColor} fillOpacity="0.75" />
        <circle cx="22" cy="8" r="1.3" fill={dotColor} fillOpacity="0.75" />
      </svg>
      <div
        className="w-14 h-[1px]"
        style={{ background: `linear-gradient(to left, transparent, ${lineColor})` }}
      />
    </div>
  );
};

export const CelestialConstellation: React.FC<{
  variant?: 'left' | 'right';
  theme?: 'dark' | 'light';
  className?: string;
}> = ({ variant = 'left', theme = 'dark', className = '' }) => {
  const line = theme === 'dark' ? '#94A3B8' : '#475569';
  const star = theme === 'dark' ? '#F8FAFC' : '#1E293B';
  const accent = theme === 'dark' ? '#7DD3FC' : '#0284C7';

  return (
    <svg
      width="86"
      height="110"
      viewBox="0 0 86 110"
      fill="none"
      className={`pointer-events-none select-none z-10 animate-wayang-sway ${
        variant === 'right' ? '-scale-x-100' : ''
      } ${className}`}
    >
      <path
        d="M16 92 L34 66 L22 40 L48 22 L68 38"
        stroke={line}
        strokeOpacity="0.45"
        strokeWidth="0.9"
        strokeDasharray="2 3"
      />
      <circle cx="16" cy="92" r="2" fill={line} opacity="0.75" />
      <circle cx="34" cy="66" r="2.4" fill={star} opacity="0.85" />
      <circle cx="22" cy="40" r="1.8" fill={line} opacity="0.75" />
      <path
        d="M48 14L50.1 19.2L55.6 19.7L51.4 23.3L52.7 28.8L48 25.8L43.3 28.8L44.6 23.3L40.4 19.7L45.9 19.2L48 14Z"
        fill={star}
        opacity="0.9"
      />
      <circle cx="68" cy="38" r="1.8" fill={accent} opacity="0.8" />
    </svg>
  );
};
