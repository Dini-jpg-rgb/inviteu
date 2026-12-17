"use client";

import React from "react";

export interface ExpiringInvitationItem {
  title: string;
  endDate: string;
  daysLeft: number;
  badgeText: string;
  isUrgent?: boolean; // <= 3 days
}

const DEFAULT_EXPIRING: ExpiringInvitationItem[] = [
  {
    title: "Ulang Tahun Bima ke-5",
    endDate: "Berakhir 16 Nov 2026",
    daysLeft: 3,
    badgeText: "3 hari lagi",
    isUrgent: true,
  },
  {
    title: "Syukuran Rumah Pak Anton",
    endDate: "Berakhir 18 Nov 2026",
    daysLeft: 5,
    badgeText: "5 hari lagi",
    isUrgent: false,
  },
  {
    title: "Tasyakuran Kelahiran Zahra",
    endDate: "Berakhir 20 Nov 2026",
    daysLeft: 7,
    badgeText: "7 hari lagi",
    isUrgent: false,
  },
];

export function SegeraExpiredCard() {
  return (
    <div className="bg-white rounded-2xl p-5 border border-[#ede5dc] shadow-xs flex flex-col justify-between h-full">
      {/* Header */}
      <div className="mb-3.5">
        <h3 className="text-sm sm:text-base font-bold text-[#2d1b11] tracking-tight">
          Segera Expired
        </h3>
        <p className="text-[11px] text-neutral-400 mt-0.5">
          Invitation berlaku maksimal satu bulan sejak publish
        </p>
      </div>

      {/* List of Expiring Items */}
      <div className="space-y-3 my-auto">
        {DEFAULT_EXPIRING.map((item, idx) => (
          <div
            key={idx}
            className="flex items-center justify-between gap-3 p-1 rounded-xl transition-colors hover:bg-neutral-50/70"
          >
            <div className="flex items-center gap-3 min-w-0">
              {/* Clock Icon Circle */}
              <div
                className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 border ${
                  item.isUrgent
                    ? "bg-[#fef2f2] border-[#fecaca] text-[#ef4444]"
                    : "bg-[#fffbeb] border-[#fde68a] text-[#f59e0b]"
                }`}
              >
                <svg
                  className="w-4 h-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </div>

              {/* Text Info */}
              <div className="min-w-0">
                <h4 className="text-xs font-bold text-[#2d1b11] truncate">
                  {item.title}
                </h4>
                <p className="text-[11px] text-neutral-400 mt-0.5 truncate">
                  {item.endDate}
                </p>
              </div>
            </div>

            {/* Badge on Right */}
            <span
              className={`shrink-0 font-bold text-[10px] px-3 py-1 rounded-full border ${
                item.isUrgent
                  ? "bg-[#fef2f2] text-[#dc2626] border-[#fecaca]"
                  : "bg-[#fffbeb] text-[#b45309] border-[#fde68a]"
              }`}
            >
              {item.badgeText}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
