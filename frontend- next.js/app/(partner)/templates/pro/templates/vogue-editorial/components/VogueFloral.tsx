"use client";

import React from 'react';

interface VogueFloralProps {
  variant?: 'left' | 'right' | 'frame';
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  opacity?: number;
  animate?: boolean;
}

export const VogueFloral: React.FC<VogueFloralProps> = ({
  variant = 'left',
  className = '',
  size = 'md',
  opacity = 0.45,
  animate = true,
}) => {
  const sizeClasses = {
    sm: 'w-24 h-48',
    md: 'w-32 h-64',
    lg: 'w-44 h-80',
  }[size];

  const src = {
    left: '/assets/vogue-editorial/floral-white-left.png',
    right: '/assets/vogue-editorial/floral-white-right.png',
    frame: '/assets/vogue-editorial/floral-frame-white.png',
  }[variant];

  const animationClass = animate
    ? variant === 'left'
      ? 'animate-sway-left'
      : 'animate-sway'
    : '';

  return (
    <div
      style={{ opacity }}
      className={`pointer-events-none select-none z-10 ${sizeClasses} ${animationClass} ${className}`}
    >
      <img
        src={src}
        alt="Editorial Botanical Flower"
        className="w-full h-full object-contain filter drop-shadow-[0_4px_16px_rgba(0,0,0,0.85)] brightness-105"
      />
    </div>
  );
};
