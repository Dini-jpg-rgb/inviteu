"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";

export interface DashboardInvitationRow {
  id: string;
  title: string;
  subtitle: string;
  cover?: string;
  status: "Published" | "Draft" | "Expired";
  publishDate: string;
  rsvpHadir: string | number;
  validUntil: string;
}

const DEFAULT_ROWS: DashboardInvitationRow[] = [
  {
    id: "inv-01",
    title: "Satu and Dua",
    subtitle: "Floral Elegance · Pro",
    cover: "/templates/wedding/couple-main.jpg",
    status: "Published",
    publishDate: "8 Nov 2026",
    rsvpHadir: 80,
    validUntil: "8 Des 2026",
  },
  {
    id: "inv-02",
    title: "Tiga and Empat",
    subtitle: "Playful Confetti · Basic",
    cover: "/templates/emerald-gold-basic/thumbnail.png",
    status: "Draft",
    publishDate: "-",
    rsvpHadir: "-",
    validUntil: "-",
  },
  {
    id: "inv-03",
    title: "Lima and Enam",
    subtitle: "Golden Hour · Medium",
    cover: "/templates/bali-tropical/thumbnail.png",
    status: "Expired",
    publishDate: "29 Okt 2026",
    rsvpHadir: 15,
    validUntil: "29 Nov 2026",
  },
];

export function InvitationTerbaruTable() {
  return (
    <div className="space-y-2.5 pt-1">
      {/* Header with Title and "Lihat semua →" */}
      <div className="flex items-center justify-between">
        <h3 className="text-sm sm:text-base font-bold text-[#2d1b11] tracking-tight">
          Invitation Terbaru
        </h3>
        <Link
          href="/invitations"
          className="text-xs font-semibold text-neutral-500 hover:text-[#2d1b11] transition-colors flex items-center gap-1 group"
        >
          <span>Lihat semua</span>
          <span className="group-hover:translate-x-0.5 transition-transform">→</span>
        </Link>
      </div>

      {/* Table Container */}
      <div className="bg-white rounded-2xl overflow-hidden border border-[#ede5dc] shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse">
            {/* Orange Table Header Bar */}
            <thead className="bg-[#f5a638] text-[#2d1b11] font-bold">
              <tr>
                <th className="py-3 px-4 font-bold">Invitation</th>
                <th className="py-3 px-4 font-bold">Status</th>
                <th className="py-3 px-4 font-bold">Tanggal Publish</th>
                <th className="py-3 px-4 font-bold">RSVP Hadir</th>
                <th className="py-3 px-4 font-bold">Berlaku Hingga</th>
                <th className="py-3 px-4 font-bold text-center w-28">Tindakan</th>
              </tr>
            </thead>

            {/* Table Body */}
            <tbody className="divide-y divide-neutral-100">
              {DEFAULT_ROWS.map((row) => (
                <tr
                  key={row.id}
                  className="hover:bg-neutral-50/70 transition-colors"
                >
                  {/* Invitation (Thumbnail + Title + Subtitle) */}
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3">
                      <div className="relative w-9 h-9 sm:w-10 sm:h-10 rounded-lg overflow-hidden border border-neutral-200 shrink-0 bg-neutral-100 flex items-center justify-center shadow-2xs">
                        {row.cover ? (
                          <Image
                            src={row.cover}
                            alt={row.title}
                            fill
                            className="object-cover"
                            sizes="40px"
                          />
                        ) : (
                          <svg
                            className="w-5 h-5 text-neutral-400"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={1.5}
                              d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                            />
                          </svg>
                        )}
                      </div>

                      <div className="min-w-0">
                        <h4 className="font-bold text-xs sm:text-[13px] text-[#2d1b11] leading-tight truncate">
                          {row.title}
                        </h4>
                        <p className="text-[11px] text-neutral-400 mt-0.5 truncate">
                          {row.subtitle}
                        </p>
                      </div>
                    </div>
                  </td>

                  {/* Status */}
                  <td className="py-3 px-4">
                    {row.status === "Published" && (
                      <span className="inline-block bg-[#eaf7f0] text-[#15803d] font-bold px-3 py-0.5 rounded-full text-[10px] border border-[#bbf7d0]">
                        Published
                      </span>
                    )}
                    {row.status === "Draft" && (
                      <span className="inline-block bg-[#fffbeb] text-[#b45309] font-bold px-3 py-0.5 rounded-full text-[10px] border border-[#fde68a]">
                        Draft
                      </span>
                    )}
                    {row.status === "Expired" && (
                      <span className="inline-block bg-neutral-100 text-neutral-600 font-bold px-3 py-0.5 rounded-full text-[10px] border border-neutral-200">
                        Expired
                      </span>
                    )}
                  </td>

                  {/* Tanggal Publish */}
                  <td className="py-3 px-4 text-neutral-700 font-normal">
                    {row.publishDate}
                  </td>

                  {/* RSVP Hadir */}
                  <td className="py-3 px-4 text-neutral-800 font-semibold">
                    {row.rsvpHadir}
                  </td>

                  {/* Berlaku Hingga */}
                  <td className="py-3 px-4 text-neutral-700 font-normal">
                    {row.validUntil}
                  </td>

                  {/* Tindakan */}
                  <td className="py-3 px-4 text-center">
                    <Link href={`/invitations/${row.id}`}>
                      <button
                        type="button"
                        className="bg-white hover:bg-neutral-50 border border-neutral-300 text-neutral-800 text-[11px] font-bold px-4 py-1 rounded-full shadow-2xs transition-colors cursor-pointer"
                      >
                        Buka
                      </button>
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
