"use client";

import React from "react";

interface DesignerPageHeaderProps {
  title: string;
  description?: string;
  actions?: React.ReactNode;
}

export function DesignerPageHeader({
  title,
  description,
  actions,
}: DesignerPageHeaderProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-2 border-b border-[#EAE5DF]/60 min-w-0">
      <div className="min-w-0">
        <h1 className="font-['Playfair_Display'] text-2xl sm:text-[26px] font-semibold text-[#422B1C] tracking-tight leading-tight mb-1">
          {title}
        </h1>
        {description && (
          <p className="font-sans text-xs sm:text-[13px] text-[#99918A] leading-relaxed mb-0 font-normal">
            {description}
          </p>
        )}
      </div>
      {actions && (
        <div className="flex items-center sm:shrink-0 gap-2.5 min-w-0">
          {actions}
        </div>
      )}
    </div>
  );
}
