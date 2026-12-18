"use client";

import React from 'react';

interface VogueButterflyProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'hover' | 'fly-left' | 'fly-right' | 'drift';
  flip?: boolean;
  index?: 1 | 2;
}

export const VogueButterfly: React.FC<VogueButterflyProps> = ({
  className = '',
  size = 'md',
  variant = 'hover',
  flip = false,
  index = 1,
}) => {
  const pixelDimensions = {
    sm: { width: 30, height: 30 },
    md: { width: 42, height: 42 },
    lg: { width: 54, height: 54 },
  }[size];

  const variantClass = {
    hover: 'animate-butterfly-hover',
    'fly-left': 'animate-butterfly-left',
    'fly-right': 'animate-butterfly-right',
    drift: 'animate-butterfly-drift',
  }[variant];

  const src = index === 2 
    ? '/assets/vogue-editorial/butterfly-white-2.png'
    : '/assets/vogue-editorial/butterfly-white-1.png';

  return (
    <div
      style={{
        width: `${pixelDimensions.width}px`,
        height: `${pixelDimensions.height}px`,
        maxWidth: `${pixelDimensions.width}px`,
        maxHeight: `${pixelDimensions.height}px`,
      }}
      className={`pointer-events-none select-none z-20 shrink-0 ${variantClass} ${className}`}
    >
      <div className={`w-full h-full animate-butterfly-flap ${flip ? '-scale-x-100' : ''}`}>
        <img
          src={src}
          alt="White Butterfly"
          className="w-full h-full object-contain filter drop-shadow-[0_4px_12px_rgba(0,0,0,0.7)] drop-shadow-[0_0_8px_rgba(255,255,255,0.25)]"
        />
      </div>
    </div>
  );
};
