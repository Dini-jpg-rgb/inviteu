"use client";

import React from 'react';
import { FrangipaniIcon } from './ParthaStarIcons';

export const ParthaStarPetals: React.FC<{ count?: number }> = () => {
  return (
    <div className="fixed inset-y-0 right-0 w-full lg:w-[430px] pointer-events-none z-30 overflow-hidden">
      {/* Floating Frangipani Petal 1 */}
      <div className="absolute top-[15%] left-[8%] w-7 h-7 opacity-75 animate-petal-drift-1">
        <FrangipaniIcon className="w-full h-full rotate-12 drop-shadow-sm" />
      </div>

      {/* Floating Frangipani Petal 2 */}
      <div className="absolute top-[42%] right-[10%] w-6 h-6 opacity-70 animate-petal-drift-2">
        <FrangipaniIcon className="w-full h-full -rotate-45 drop-shadow-sm" />
      </div>

      {/* Floating Frangipani Petal 3 */}
      <div className="absolute top-[75%] left-[12%] w-8 h-8 opacity-65 animate-petal-drift-3">
        <FrangipaniIcon className="w-full h-full rotate-45 drop-shadow-sm" />
      </div>

      {/* Subtle Ocean Shimmer Sparkles */}
      <div className="absolute top-[28%] right-[18%] w-1.5 h-1.5 rounded-full bg-[#f4cf68] animate-ping opacity-60" />
      <div className="absolute top-[65%] left-[22%] w-2 h-2 rounded-full bg-[#cfa866] animate-pulse opacity-50" />
      <div className="absolute top-[88%] right-[15%] w-1.5 h-1.5 rounded-full bg-[#62b5d4] animate-ping opacity-40" />
    </div>
  );
};
