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
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 min-w-0 pb-3 border-b border-[#E4DDD4]">
      <div className="min-w-0">
        <h1 className="text-xl sm:text-2xl font-bold text-[#24140B] tracking-tight leading-tight m-0">
          {title}
        </h1>
        {description && (
          <p className="text-xs sm:text-[13px] text-[#7A6C61] leading-snug mt-0.5 mb-0 font-normal">
            {description}
          </p>
        )}
      </div>
      {actions && (
        <div className="flex items-center sm:shrink-0 gap-2 min-w-0 flex-wrap">
          {actions}
        </div>
      )}
    </div>
  );
}
