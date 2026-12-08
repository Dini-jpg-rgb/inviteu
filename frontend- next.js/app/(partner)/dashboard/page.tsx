"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePartner } from "@/context/PartnerContext";
import { WeeklyPublishLineChart } from "@/components/dashboard/WeeklyPublishLineChart";
import { EventMendatangCard } from "@/components/dashboard/EventMendatangCard";
import { StatusInvitationDonutCard } from "@/components/dashboard/StatusInvitationDonutCard";
import { SegeraExpiredCard } from "@/components/dashboard/SegeraExpiredCard";
import { InvitationTerbaruTable } from "@/components/dashboard/InvitationTerbaruTable";

export default function PartnerDashboardPage() {
  const { activePackage } = usePartner();
  const [partnerName, setPartnerName] = useState("Undiksha Team");
  const [lang, setLang] = useState<"ID" | "EN">("ID");

  useEffect(() => {
    const syncName = () => {
      try {
        const saved = localStorage.getItem("inviteu_partner_name");
        if (saved) setPartnerName(saved);
      } catch {
        // ignore
      }
    };
    syncName();
    window.addEventListener("inviteu_profile_updated", syncName);
    return () => window.removeEventListener("inviteu_profile_updated", syncName);
  }, []);

  // =========================================================================
  // STATE 1: PARTNER BELUM BELI PACKAGE (GAMBAR 2 - DEFAULT)
  // =========================================================================
  if (!activePackage) {
    return (
      <div className="space-y-5 max-w-6xl mx-auto pb-10 select-none text-[#24140b]">
        {/* Top Header: Greeting, Subtitle, ID|EN Toggle, Disabled + Create Invitation */}
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 pt-0.5">
          <div>
            <h1 className="font-serif text-2xl sm:text-[28px] font-bold text-[#24140b] tracking-tight leading-tight">
              Halo, {partnerName}
            </h1>
            <p className="text-xs text-[#7c6f65] font-normal mt-1">
              Ringkasan package, quota, dan undangan kamu.
            </p>
          </div>

          <div className="flex items-center gap-2.5 self-start sm:self-center">
            {/* Language Toggle: ID | EN */}
            <div className="inline-flex items-center rounded-lg border border-[#e5dcd0] bg-white overflow-hidden">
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

            {/* Disabled + Create Invitation Button */}
            <button
              type="button"
              disabled
              className="bg-[#e8e1d7] text-[#9c9288] text-xs font-semibold px-4 py-2 rounded-lg cursor-not-allowed"
            >
              + Create Invitation
            </button>
          </div>
        </div>

        {/* Soft Yellow Info Banner */}
        <div className="bg-[#fce8bf] border border-[#f5d89e] rounded-lg px-4 py-2.5 text-xs text-[#4a3219] font-medium">
          Kamu belum punya package aktif. Pilih package dulu supaya bisa mulai membuat undangan.
        </div>

        {/* 4 Summary Stat Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white rounded-xl border border-[#ece4da] p-4 sm:p-5 flex flex-col justify-between">
            <span className="text-[11px] text-[#7c6f65] font-medium">
              Package aktif
            </span>
            <div className="text-2xl sm:text-[28px] font-extrabold text-[#24140b] my-1.5 leading-none">
              -
            </div>
            <span className="text-[11px] text-[#8c827a]">Belum ada</span>
          </div>

          <div className="bg-white rounded-xl border border-[#ece4da] p-4 sm:p-5 flex flex-col justify-between">
            <span className="text-[11px] text-[#7c6f65] font-medium">
              Sisa quota
            </span>
            <div className="text-2xl sm:text-[28px] font-extrabold text-[#24140b] my-1.5 leading-none">
              0
            </div>
            <span className="text-[11px] text-[#8c827a]">Quota publish</span>
          </div>

          <div className="bg-white rounded-xl border border-[#ece4da] p-4 sm:p-5 flex flex-col justify-between">
            <span className="text-[11px] text-[#7c6f65] font-medium">
              Draft
            </span>
            <div className="text-2xl sm:text-[28px] font-extrabold text-[#24140b] my-1.5 leading-none">
              0
            </div>
            <span className="text-[11px] text-[#8c827a]">Belum dipublish</span>
          </div>

          <div className="bg-white rounded-xl border border-[#ece4da] p-4 sm:p-5 flex flex-col justify-between">
            <span className="text-[11px] text-[#7c6f65] font-medium">
              Published
            </span>
            <div className="text-2xl sm:text-[28px] font-extrabold text-[#24140b] my-1.5 leading-none">
              0
            </div>
            <span className="text-[11px] text-[#8c827a]">Sedang aktif</span>
          </div>
        </div>

        {/* Onboarding Card: Mulai dalam 4 langkah */}
        <div className="bg-white rounded-xl border border-[#ece4da] p-5 sm:p-6">
          <h2 className="text-sm sm:text-[15px] font-bold text-[#24140b]">
            Mulai dalam 4 langkah
          </h2>
          <p className="text-xs text-[#7c6f65] mt-1">
            Sisa quota tidak hangus saat kamu membeli package baru, jadi aman untuk top-up kapan saja.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mt-6">
            {/* Step 1 */}
            <div className="flex flex-col items-start">
              <div className="w-7 h-7 rounded-full bg-[#f5a638] text-[#24140b] font-bold text-xs flex items-center justify-center">
                1
              </div>
              <h3 className="text-xs font-bold text-[#24140b] mt-3">
                Pilih package
              </h3>
              <p className="text-[11px] text-[#7c6f65] leading-relaxed mt-1">
                Beli package untuk mendapat quota publish dan akses template.
              </p>
              <Link
                href="/packages"
                className="mt-4 bg-[#f5a638] hover:bg-[#e09228] text-[#24140b] text-xs font-bold px-5 py-2.5 rounded-lg transition-colors inline-block"
              >
                Lihat package
              </Link>
            </div>

            {/* Step 2 */}
            <div className="flex flex-col items-start">
              <div className="w-7 h-7 rounded-full border border-[#d6ccc0] bg-white text-[#7c6f65] font-semibold text-xs flex items-center justify-center">
                2
              </div>
              <h3 className="text-xs font-bold text-[#24140b] mt-3">
                Pilih template
              </h3>
              <p className="text-[11px] text-[#7c6f65] leading-relaxed mt-1">
                Telusuri template berdasarkan tema, warna, dan tier.
              </p>
            </div>

            {/* Step 3 */}
            <div className="flex flex-col items-start">
              <div className="w-7 h-7 rounded-full border border-[#d6ccc0] bg-white text-[#7c6f65] font-semibold text-xs flex items-center justify-center">
                3
              </div>
              <h3 className="text-xs font-bold text-[#24140b] mt-3">
                Isi dan publish
              </h3>
              <p className="text-[11px] text-[#7c6f65] leading-relaxed mt-1">
                Lengkapi data acara. Publish memotong{" "}
                <span className="font-bold text-[#24140b]">1</span> quota.
              </p>
            </div>

            {/* Step 4 */}
            <div className="flex flex-col items-start">
              <div className="w-7 h-7 rounded-full border border-[#d6ccc0] bg-white text-[#7c6f65] font-semibold text-xs flex items-center justify-center">
                4
              </div>
              <h3 className="text-xs font-bold text-[#24140b] mt-3">
                Bagikan ke tamu
              </h3>
              <p className="text-[11px] text-[#7c6f65] leading-relaxed mt-1">
                Buat link personal, lalu pantau RSVP dan ucapan.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // STATE 2: PARTNER SUDAH PUNYA PACKAGE AKTIF
  // =========================================================================
  return (
    <div className="space-y-4 max-w-7xl mx-auto pb-8 select-none">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-0.5">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#2d1b11] tracking-tight">
            Halo, {partnerName}
          </h1>
          <p className="text-xs sm:text-[13px] text-neutral-500 font-normal mt-0.5">
            Ringkasan package, quota, dan undangan kamu.
          </p>
        </div>

        <Link href="/templates">
          <button
            type="button"
            className="bg-[#f5a638] hover:bg-[#e09228] text-[#2d1b11] text-xs sm:text-[13px] font-bold px-5 py-2.5 rounded-lg shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <span>+ Create Invitation</span>
          </button>
        </Link>
      </div>

      <div className="bg-[#fef3d6] rounded-xl p-3.5 sm:p-4 px-4 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border border-[#fde68a] shadow-2xs">
        <div className="flex items-start sm:items-center gap-3">
          <div className="w-6 h-6 rounded-full bg-[#f5a638] text-white flex items-center justify-center font-bold text-xs shrink-0 shadow-2xs mt-0.5 sm:mt-0">
            !
          </div>
          <div className="text-xs leading-relaxed">
            <span className="font-bold text-[#78350f] block sm:inline sm:mr-1.5">
              Sisa quota tinggal 2 invitation
            </span>
            <span className="text-[#92400e] font-normal">
              Setelah quota habis, Anda tidak dapat mempublikasikan invitation baru. Beli package baru untuk melanjutkan.
            </span>
          </div>
        </div>

        <Link href="/packages" className="shrink-0 self-end sm:self-auto">
          <button
            type="button"
            className="bg-[#24140b] hover:bg-black text-white text-xs font-bold px-4 py-2 rounded-lg shadow-xs transition-colors cursor-pointer"
          >
            Lihat Package
          </button>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        <div className="lg:col-span-7 flex flex-col">
          <WeeklyPublishLineChart />
        </div>
        <div className="lg:col-span-5 flex flex-col">
          <EventMendatangCard />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        <div className="lg:col-span-5 flex flex-col">
          <StatusInvitationDonutCard
            total={17}
            published={10}
            draft={5}
            expired={2}
          />
        </div>
        <div className="lg:col-span-7 flex flex-col">
          <SegeraExpiredCard />
        </div>
      </div>

      <InvitationTerbaruTable />
    </div>
  );
}
