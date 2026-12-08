"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePartner } from "@/context/PartnerContext";

interface PackagePlanCard {
  id: "basic" | "medium" | "pro";
  tierLabel: string;
  name: string;
  price: string;
  quota: number;
  features: { text: string; muted?: boolean }[];
}

const PACKAGE_PLANS: PackagePlanCard[] = [
  {
    id: "basic",
    tierLabel: "TIER 1",
    name: "Basic",
    price: "Rp 150.000",
    quota: 10,
    features: [
      { text: "Template Tier 1" },
      { text: "Preview Tier 2 dan 3 (terkunci)", muted: true },
      { text: "Undangan aktif 1 bulan sejak publish" },
      { text: "Edit konten tidak memotong quota" },
    ],
  },
  {
    id: "medium",
    tierLabel: "TIER 2",
    name: "Medium",
    price: "Rp 250.000",
    quota: 15,
    features: [
      { text: "Template Tier 1 dan 2" },
      { text: "Preview Tier 3 (terkunci)", muted: true },
      { text: "Undangan aktif 1 bulan sejak publish" },
      { text: "Edit konten tidak memotong quota" },
    ],
  },
  {
    id: "pro",
    tierLabel: "TIER 3",
    name: "Pro",
    price: "Rp 350.000",
    quota: 20,
    features: [
      { text: "Semua template Tier 1, 2, dan 3" },
      { text: "Undangan aktif 1 bulan sejak publish" },
      { text: "Edit konten tidak memotong quota" },
    ],
  },
];

export default function PartnerPackagesPage() {
  const { activePackage } = usePartner();
  const [lang, setLang] = useState<"ID" | "EN">("ID");

  const activeName =
    activePackage === "basic"
      ? "Basic"
      : activePackage === "medium"
      ? "Medium"
      : activePackage === "pro" || activePackage === "premium"
      ? "Pro"
      : null;

  return (
    <div className="space-y-5 max-w-6xl mx-auto pb-10 select-none text-[#24140b]">
      {/* ============================================================== */}
      {/* 1. TOP HEADER (Package Title, Subtitle & ID | EN Switcher)     */}
      {/* ============================================================== */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 pt-0.5">
        <div>
          <h1 className="font-serif text-2xl sm:text-[28px] font-bold text-[#24140b] tracking-tight leading-tight">
            Package
          </h1>
          <p className="text-xs text-[#7c6f65] font-normal mt-1">
            Pilih package sesuai jumlah undangan yang kamu kerjakan.
          </p>
        </div>

        {/* Language Toggle: ID | EN */}
        <div className="inline-flex items-center rounded-lg border border-[#e5dcd0] bg-white overflow-hidden self-start sm:self-center">
          <button
            type="button"
            onClick={() => setLang("ID")}
            className={`px-3 py-1.5 text-[11px] font-bold transition-colors cursor-pointer ${
              lang === "ID"
                ? "bg-[#3b2111] text-white"
                : "bg-white text-[#5e544d] hover:bg-[#faf6f0]"
            }`}
          >
            ID
          </button>
          <button
            type="button"
            onClick={() => setLang("EN")}
            className={`px-3 py-1.5 text-[11px] font-bold transition-colors cursor-pointer ${
              lang === "EN"
                ? "bg-[#3b2111] text-white"
                : "bg-white text-[#5e544d] hover:bg-[#faf6f0]"
            }`}
          >
            EN
          </button>
        </div>
      </div>

      {/* ============================================================== */}
      {/* 2. TOP NOTICE BANNER (Matches Gambar 1)                        */}
      {/* ============================================================== */}
      <div className="bg-[#fce8bf] border border-[#f5d89e] rounded-lg px-4 py-2.5 text-xs text-[#4a3219] font-medium">
        {!activeName
          ? "Kamu belum punya package aktif. Pilih salah satu untuk mulai. Video Greeting dibeli terpisah per undangan."
          : `Package aktif kamu saat ini: ${activeName}. Kamu tetap dapat membeli package baru kapan saja untuk top-up quota. Video Greeting dibeli terpisah per undangan.`}
      </div>

      {/* ============================================================== */}
      {/* 3. THREE PACKAGE CARDS (TIER 1 Basic, TIER 2 Medium, TIER 3 Pro) */}
      {/* ============================================================== */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-stretch">
        {PACKAGE_PLANS.map((plan) => {
          const isCurrent = activePackage === plan.id;

          return (
            <div
              key={plan.id}
              className={`bg-white rounded-xl p-6 border flex flex-col justify-between transition-shadow ${
                isCurrent
                  ? "border-[#f5a638] ring-1 ring-[#f5a638]"
                  : "border-[#ece4da]"
              }`}
            >
              <div>
                {/* Tier & Name */}
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-semibold tracking-wider text-[#8c827a] uppercase">
                    {plan.tierLabel}
                  </span>
                  {isCurrent && (
                    <span className="bg-[#f5a638] text-[#24140b] text-[10px] font-bold px-2.5 py-0.5 rounded-full">
                      Aktif
                    </span>
                  )}
                </div>

                <h2 className="font-serif text-lg font-bold text-[#24140b] mt-0.5">
                  {plan.name}
                </h2>

                {/* Price */}
                <div className="mt-2.5 flex items-baseline gap-1.5 flex-wrap">
                  <span className="text-2xl sm:text-[26px] font-extrabold text-[#24140b] tracking-tight">
                    {plan.price}
                  </span>
                  <span className="text-[11px] text-[#8c827a] font-normal">
                    sekali bayar
                  </span>
                </div>

                <div className="border-t border-[#f0e8df] my-4" />

                {/* Quota */}
                <div className="flex items-baseline gap-1.5">
                  <span className="text-2xl font-extrabold text-[#24140b] tracking-tight">
                    {plan.quota}
                  </span>
                  <span className="text-[11px] text-[#7c6f65] font-normal">
                    quota publish
                  </span>
                </div>

                <div className="border-t border-[#f0e8df] my-4" />

                {/* Features Checklist */}
                <ul className="space-y-2.5 text-xs">
                  {plan.features.map((feat, idx) => (
                    <li
                      key={idx}
                      className={`flex items-start gap-2.5 ${
                        feat.muted ? "text-[#9a9087]" : "text-[#24140b]"
                      }`}
                    >
                      <span
                        className={`text-xs font-bold leading-snug shrink-0 ${
                          feat.muted ? "text-[#b0a69d]" : "text-[#24140b]"
                        }`}
                      >
                        ✓
                      </span>
                      <span className="leading-snug">{feat.text}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Action Buttons: Lihat template (white bordered) & Pilih package (dark brown) */}
              <div className="space-y-2.5 mt-7">
                <Link
                  href={`/templates?tier=${plan.id}`}
                  className="block w-full text-center bg-white hover:bg-[#faf6f0] border border-[#3b2111] text-[#24140b] text-xs font-bold py-2.5 rounded-lg transition-colors"
                >
                  Lihat template
                </Link>
                <Link
                  href={`/packages/payment?pkg=${plan.id}`}
                  className="block w-full text-center bg-[#3b2111] hover:bg-[#24140b] text-white text-xs font-bold py-2.5 rounded-lg transition-colors"
                >
                  Pilih package
                </Link>
              </div>
            </div>
          );
        })}
      </div>

      {/* Bottom Footnote */}
      <p className="text-[11px] text-[#8c827a] font-normal">
        Nama, harga, dan quota mengikuti pengaturan Admin. Angka di atas hanya contoh.
      </p>
    </div>
  );
}
