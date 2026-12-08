"use client";

import React from "react";

export interface StatusInvitationDonutCardProps {
  total?: number;
  published?: number;
  draft?: number;
  expired?: number;
}

export function StatusInvitationDonutCard({
  total = 17,
  published = 10,
  draft = 5,
  expired = 2,
}: StatusInvitationDonutCardProps) {
  const radius = 38;
  const strokeWidth = 14;
  const circumference = 2 * Math.PI * radius;

  const publishedFrac = published / total;
  const draftFrac = draft / total;
  const expiredFrac = expired / total;

  const publishedStroke = publishedFrac * circumference;
  const draftStroke = draftFrac * circumference;
  const expiredStroke = expiredFrac * circumference;

  const offsetPublished = 0;
  const offsetDraft = -publishedStroke;
  const offsetExpired = -(publishedStroke + draftStroke);

  return (
    <div className="bg-white rounded-2xl p-5 border border-[#ede5dc] shadow-xs flex flex-col justify-between h-full">
      {/* Header */}
      <div>
        <h3 className="text-sm sm:text-base font-bold text-[#2d1b11] tracking-tight">
          Status Invitation
        </h3>
        <p className="text-[11px] text-neutral-400 mt-0.5">
          {total} invitation seluruhnya
        </p>
      </div>

      {/* Main Content: Donut on Left, Progress Bars on Right */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5 my-auto pt-3 pb-1">
        {/* Donut Chart SVG */}
        <div className="relative w-32 h-32 shrink-0 mx-auto sm:mx-0 flex items-center justify-center">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
            {/* Background track */}
            <circle
              cx="50"
              cy="50"
              r={radius}
              fill="transparent"
              stroke="#f6efe6"
              strokeWidth={strokeWidth}
            />

            {/* Segment 1: Published (Orange) */}
            <circle
              cx="50"
              cy="50"
              r={radius}
              fill="transparent"
              stroke="#f5a638"
              strokeWidth={strokeWidth}
              strokeDasharray={`${publishedStroke} ${circumference}`}
              strokeDashoffset={offsetPublished}
              strokeLinecap="butt"
              className="transition-all duration-500"
            />

            {/* Segment 2: Draft (Beige) */}
            <circle
              cx="50"
              cy="50"
              r={radius}
              fill="transparent"
              stroke="#c4b5a5"
              strokeWidth={strokeWidth}
              strokeDasharray={`${draftStroke} ${circumference}`}
              strokeDashoffset={offsetDraft}
              strokeLinecap="butt"
              className="transition-all duration-500"
            />

            {/* Segment 3: Expired (Dark Brown) */}
            <circle
              cx="50"
              cy="50"
              r={radius}
              fill="transparent"
              stroke="#24140b"
              strokeWidth={strokeWidth}
              strokeDasharray={`${expiredStroke} ${circumference}`}
              strokeDashoffset={offsetExpired}
              strokeLinecap="butt"
              className="transition-all duration-500"
            />
          </svg>

          {/* Center Text */}
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center select-none pointer-events-none">
            <span className="text-xl sm:text-2xl font-extrabold text-[#2d1b11] leading-none">
              {total}
            </span>
            <span className="text-[10px] text-neutral-400 font-medium leading-none mt-1">
              total
            </span>
          </div>
        </div>

        {/* Legend with Horizontal Progress Bars */}
        <div className="flex-1 space-y-3 min-w-0">
          {/* Row 1: Published */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 w-20 shrink-0">
              <span className="w-2.5 h-2.5 rounded-full bg-[#f5a638] shrink-0" />
              <span className="text-xs font-medium text-neutral-700 truncate">
                Published
              </span>
            </div>
            <div className="flex-1 bg-[#f6efe6] h-2 rounded-full overflow-hidden">
              <div
                className="h-full bg-[#f5a638] rounded-full transition-all duration-500"
                style={{ width: `${Math.round(publishedFrac * 100)}%` }}
              />
            </div>
            <span className="text-xs font-bold text-[#2d1b11] w-5 text-right shrink-0">
              {published}
            </span>
          </div>

          {/* Row 2: Draft */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 w-20 shrink-0">
              <span className="w-2.5 h-2.5 rounded-full bg-[#c4b5a5] shrink-0" />
              <span className="text-xs font-medium text-neutral-700 truncate">
                Draft
              </span>
            </div>
            <div className="flex-1 bg-[#f6efe6] h-2 rounded-full overflow-hidden">
              <div
                className="h-full bg-[#c4b5a5] rounded-full transition-all duration-500"
                style={{ width: `${Math.round(draftFrac * 100)}%` }}
              />
            </div>
            <span className="text-xs font-bold text-[#2d1b11] w-5 text-right shrink-0">
              {draft}
            </span>
          </div>

          {/* Row 3: Expired */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 w-20 shrink-0">
              <span className="w-2.5 h-2.5 rounded-full bg-[#24140b] shrink-0" />
              <span className="text-xs font-medium text-neutral-700 truncate">
                Expired
              </span>
            </div>
            <div className="flex-1 bg-[#f6efe6] h-2 rounded-full overflow-hidden">
              <div
                className="h-full bg-[#24140b] rounded-full transition-all duration-500"
                style={{ width: `${Math.round(expiredFrac * 100)}%` }}
              />
            </div>
            <span className="text-xs font-bold text-[#2d1b11] w-5 text-right shrink-0">
              {expired}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
