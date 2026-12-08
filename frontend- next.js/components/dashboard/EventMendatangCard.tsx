"use client";

import React, { useState } from "react";

export interface UpcomingEventItem {
  day: string;
  month: string;
  title: string;
  subtitle: string;
  badge: string;
  isDraft?: boolean;
}

const DEFAULT_EVENTS: UpcomingEventItem[] = [
  {
    day: "21",
    month: "NOV",
    title: "Pernikahan Rina & Dimas",
    subtitle: "Gedung Mawar · 10.00 WITA",
    badge: "H-8",
  },
  {
    day: "22",
    month: "NOV",
    title: "Pernikahan Sari & Bagas",
    subtitle: "Ballroom Sanur · 11.00 WITA",
    badge: "H-9",
  },
  {
    day: "5",
    month: "DES",
    title: "Ulang Tahun Kayla ke-7",
    subtitle: "Draft - belum dipublikasikan",
    badge: "H-22",
    isDraft: true,
  },
];

export function EventMendatangCard() {
  const [currentPage, setCurrentPage] = useState(1);

  return (
    <div className="bg-white rounded-2xl p-5 border border-[#ede5dc] shadow-xs flex flex-col justify-between h-full">
      <div>
        {/* Header */}
        <div className="mb-3.5">
          <h3 className="text-sm sm:text-base font-bold text-[#2d1b11] tracking-tight">
            Event Mendatang
          </h3>
          <p className="text-[11px] text-neutral-400 mt-0.5">
            Berdasarkan tanggal acara pada invitation
          </p>
        </div>

        {/* List of Events */}
        <div className="space-y-3">
          {DEFAULT_EVENTS.map((event, idx) => (
            <div
              key={idx}
              className="flex items-center justify-between gap-3 p-1 rounded-xl transition-colors hover:bg-neutral-50/70"
            >
              <div className="flex items-center gap-3 min-w-0">
                {/* Date Box */}
                <div className="w-10 h-10 rounded-xl bg-[#fef8f0] border border-[#f6e7d2] flex flex-col items-center justify-center shrink-0 text-center leading-none">
                  <span className="font-extrabold text-sm text-[#2d1b11]">
                    {event.day}
                  </span>
                  <span className="font-bold text-[8px] uppercase tracking-wider text-neutral-500 mt-0.5">
                    {event.month}
                  </span>
                </div>

                {/* Event Info */}
                <div className="min-w-0">
                  <h4 className="text-xs font-bold text-[#2d1b11] truncate">
                    {event.title}
                  </h4>
                  <p
                    className={`text-[11px] truncate mt-0.5 ${
                      event.isDraft
                        ? "text-neutral-400 italic"
                        : "text-neutral-400 font-normal"
                    }`}
                  >
                    {event.subtitle}
                  </p>
                </div>
              </div>

              {/* Countdown Badge */}
              <span className="shrink-0 bg-[#f6efe6] text-[#44230b] font-bold text-[10px] px-2.5 py-0.5 rounded-full border border-[#ede5dc]">
                {event.badge}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Footer: Pagination */}
      <div className="pt-4 mt-3 border-t border-neutral-100 flex items-center justify-between text-[11px] text-neutral-400">
        <span>Menampilkan 1-10 dari 25</span>

        <div className="flex items-center gap-1 select-none">
          <button
            type="button"
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            className="w-5 h-5 rounded-full flex items-center justify-center text-neutral-600 hover:bg-neutral-100 transition-colors cursor-pointer"
          >
            ‹
          </button>
          <button
            type="button"
            onClick={() => setCurrentPage(1)}
            className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold transition-colors cursor-pointer ${
              currentPage === 1
                ? "bg-[#24140b] text-white"
                : "text-neutral-600 hover:bg-neutral-100"
            }`}
          >
            1
          </button>
          <button
            type="button"
            onClick={() => setCurrentPage(2)}
            className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold transition-colors cursor-pointer ${
              currentPage === 2
                ? "bg-[#24140b] text-white"
                : "text-neutral-600 hover:bg-neutral-100"
            }`}
          >
            2
          </button>
          <button
            type="button"
            onClick={() => setCurrentPage(3)}
            className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold transition-colors cursor-pointer ${
              currentPage === 3
                ? "bg-[#24140b] text-white"
                : "text-neutral-600 hover:bg-neutral-100"
            }`}
          >
            3
          </button>
          <button
            type="button"
            onClick={() => setCurrentPage((p) => Math.min(3, p + 1))}
            className="w-5 h-5 rounded-full flex items-center justify-center text-neutral-600 hover:bg-neutral-100 transition-colors cursor-pointer"
          >
            ›
          </button>
        </div>
      </div>
    </div>
  );
}
