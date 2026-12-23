"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import {
  usePartner,
  PACKAGE_CONFIG,
  PartnerInvitation,
} from "@/context/PartnerContext";
import { useAuth } from "@/context/AuthContext";
import PartnerNotificationBell from "./components/PartnerNotificationBell";

const INDONESIAN_MONTHS: Record<string, number> = {
  jan: 0,
  januari: 0,
  feb: 1,
  februari: 1,
  mar: 2,
  maret: 2,
  apr: 3,
  april: 3,
  mei: 4,
  jun: 5,
  juni: 5,
  jul: 6,
  juli: 6,
  agu: 7,
  agustus: 7,
  sep: 8,
  september: 8,
  okt: 9,
  oktober: 9,
  nov: 10,
  november: 10,
  des: 11,
  desember: 11,
};

const SHORT_MONTHS_ID = [
  "JAN",
  "FEB",
  "MAR",
  "APR",
  "MEI",
  "JUN",
  "JUL",
  "AGU",
  "SEP",
  "OKT",
  "NOV",
  "DES",
];

const SHORT_MONTHS_EN = [
  "JAN",
  "FEB",
  "MAR",
  "APR",
  "MAY",
  "JUN",
  "JUL",
  "AUG",
  "SEP",
  "OCT",
  "NOV",
  "DEC",
];

function parseInvitationDate(iso?: string, text?: string): Date | null {
  if (iso) {
    const d = new Date(`${iso}T00:00:00`);
    if (!Number.isNaN(d.getTime())) return d;
  }
  if (!text) return null;
  const parts = text.trim().split(/\s+/);
  if (parts.length >= 3) {
    const day = parseInt(parts[0], 10);
    const month = INDONESIAN_MONTHS[parts[1].toLowerCase()];
    const year = parseInt(parts[2], 10);
    if (!Number.isNaN(day) && month !== undefined && !Number.isNaN(year)) {
      return new Date(year, month, day);
    }
  }
  const fallback = new Date(text);
  return Number.isNaN(fallback.getTime()) ? null : fallback;
}

function getTierNumber(tier?: string): number {
  if (tier === "pro" || tier === "premium") return 3;
  if (tier === "medium") return 2;
  return 1;
}

function getRealHadirCount(inv: PartnerInvitation): number {
  if (inv.rsvpEntries && inv.rsvpEntries.length > 0) {
    return inv.rsvpEntries.filter((e) => e.status === "Hadir").length;
  }
  return inv.rsvpSummary?.hadir ?? inv.rsvpCount ?? 0;
}

function getTemplateAccessText(tierNum: 1 | 2 | 3, isEn: boolean): string {
  if (tierNum === 1) return "Tier 1";
  if (tierNum === 2) return isEn ? "Tier 1 & 2" : "Tier 1 dan 2";
  return isEn ? "Tier 1, 2, & 3" : "Tier 1, 2, dan 3";
}

export default function PartnerDashboardPage() {
  const { user } = useAuth();
  const { activePackage, quotaBalance, invitations, lang, setLang } = usePartner();
  const isEn = lang === "EN";
  const [partnerName, setPartnerName] = useState(user?.name || "Partner InviteU");

  useEffect(() => {
    const syncName = () => {
      if (user?.name && user.name.trim()) {
        setPartnerName(user.name);
        return;
      }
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
  }, [user?.name]);

  const todayFormatted = useMemo(() => {
    return new Date().toLocaleDateString(isEn ? "en-US" : "id-ID", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  }, [isEn]);

  const draftCount = invitations.filter((i) => i.status === "Draft").length;
  const publishedCount = invitations.filter((i) => i.status === "Published").length;

  const upcomingEvents = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return invitations
      .map((inv) => {
        const eventDt = parseInvitationDate(inv.eventIsoDate, inv.eventDate);
        const expDt = parseInvitationDate(inv.expirationIsoDate, inv.expiration);
        const daysLeft = eventDt
          ? Math.ceil((eventDt.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
          : null;
        const expiresBeforeEvent = Boolean(
          expDt && eventDt && expDt.getTime() < eventDt.getTime()
        );
        return { inv, eventDt, daysLeft, expiresBeforeEvent };
      })
      .sort((a, b) => {
        if (a.eventDt && b.eventDt) return a.eventDt.getTime() - b.eventDt.getTime();
        if (a.eventDt) return -1;
        if (b.eventDt) return 1;
        return 0;
      })
      .slice(0, 5);
  }, [invitations]);

  const expiringSoon = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return invitations
      .filter((inv) => inv.status === "Published")
      .map((inv) => {
        const expDt = parseInvitationDate(inv.expirationIsoDate, inv.expiration);
        if (!expDt) return null;
        const daysLeft = Math.ceil(
          (expDt.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
        );
        if (daysLeft >= 0 && daysLeft <= 7) {
          return { inv, daysLeft };
        }
        return null;
      })
      .filter(Boolean) as { inv: PartnerInvitation; daysLeft: number }[];
  }, [invitations]);

  const LanguageSwitch = (
    <div className="inline-flex items-center rounded-[4px] border border-[#e5dcd0] bg-white overflow-hidden">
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
  );

  // =========================================================================
  // STATE 1: PARTNER BELUM BELI PACKAGE
  // =========================================================================
  if (!activePackage) {
    return (
      <div className="space-y-5 max-w-6xl mx-auto pb-10 select-none text-[#24140b]">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 pt-0.5">
          <div>
            <h1 className="font-serif text-2xl sm:text-[28px] font-bold text-[#24140b] tracking-tight leading-tight">
              {isEn ? `Hello, ${partnerName}` : `Halo, ${partnerName}`}
            </h1>
            <p className="text-xs text-[#7c6f65] font-normal mt-1">
              {isEn
                ? "Summary of your package, quota, and invitations."
                : "Ringkasan package, quota, dan undangan kamu."}
            </p>
          </div>

          <div className="flex items-center gap-2.5 self-start sm:self-center">
            <PartnerNotificationBell />
            {LanguageSwitch}
            <button
              type="button"
              disabled
              className="bg-[#e8e1d7] text-[#9c9288] text-xs font-semibold px-4 py-2 rounded-[4px] cursor-not-allowed"
            >
              + Create Invitation
            </button>
          </div>
        </div>

        <div className="bg-[#fce8bf] border border-[#f5d89e] rounded-[4px] px-4 py-2.5 text-xs text-[#4a3219] font-medium">
          {isEn
            ? "You don't have an active package yet. Choose a package first to start creating invitations."
            : "Kamu belum punya package aktif. Pilih package dulu supaya bisa mulai membuat undangan."}
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white rounded-[4px] border border-[#ece4da] p-4 sm:p-5 flex flex-col justify-between">
            <span className="text-[11px] text-[#7c6f65] font-medium">
              {isEn ? "Active package" : "Package aktif"}
            </span>
            <div className="text-2xl sm:text-[28px] font-extrabold text-[#24140b] my-1.5 leading-none">
              -
            </div>
            <span className="text-[11px] text-[#8c827a]">
              {isEn ? "None yet" : "Belum ada"}
            </span>
          </div>

          <div className="bg-white rounded-[4px] border border-[#ece4da] p-4 sm:p-5 flex flex-col justify-between">
            <span className="text-[11px] text-[#7c6f65] font-medium">
              {isEn ? "Remaining quota" : "Sisa quota"}
            </span>
            <div className="text-2xl sm:text-[28px] font-extrabold text-[#24140b] my-1.5 leading-none">
              0
            </div>
            <span className="text-[11px] text-[#8c827a]">
              {isEn ? "Publish quota" : "Quota publish"}
            </span>
          </div>

          <div className="bg-white rounded-[4px] border border-[#ece4da] p-4 sm:p-5 flex flex-col justify-between">
            <span className="text-[11px] text-[#7c6f65] font-medium">Draft</span>
            <div className="text-2xl sm:text-[28px] font-extrabold text-[#24140b] my-1.5 leading-none">
              0
            </div>
            <span className="text-[11px] text-[#8c827a]">
              {isEn ? "Not published yet" : "Belum dipublish"}
            </span>
          </div>

          <div className="bg-white rounded-[4px] border border-[#ece4da] p-4 sm:p-5 flex flex-col justify-between">
            <span className="text-[11px] text-[#7c6f65] font-medium">
              Published
            </span>
            <div className="text-2xl sm:text-[28px] font-extrabold text-[#24140b] my-1.5 leading-none">
              0
            </div>
            <span className="text-[11px] text-[#8c827a]">
              {isEn ? "Currently active" : "Sedang aktif"}
            </span>
          </div>
        </div>

        <div className="bg-white rounded-[4px] border border-[#ece4da] p-5 sm:p-6">
          <h2 className="text-sm sm:text-[15px] font-bold text-[#24140b]">
            {isEn ? "Get started in 4 steps" : "Mulai dalam 4 langkah"}
          </h2>
          <p className="text-xs text-[#7c6f65] mt-1">
            {isEn
              ? "Remaining quota never expires when you buy a new package, so you can safely top up anytime."
              : "Sisa quota tidak hangus saat kamu membeli package baru, jadi aman untuk top-up kapan saja."}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mt-6">
            <div className="flex flex-col items-start">
              <div className="w-7 h-7 rounded-full bg-[#f5a638] text-[#24140b] font-bold text-xs flex items-center justify-center">
                1
              </div>
              <h3 className="text-xs font-bold text-[#24140b] mt-3">
                {isEn ? "Choose a package" : "Pilih package"}
              </h3>
              <p className="text-[11px] text-[#7c6f65] leading-relaxed mt-1">
                {isEn
                  ? "Purchase a package to unlock publish quota and template access."
                  : "Beli package untuk mendapat quota publish dan akses template."}
              </p>
              <Link
                href="/packages"
                className="mt-4 bg-[#f5a638] hover:bg-[#e09228] text-[#24140b] text-xs font-bold px-5 py-2.5 rounded-[4px] transition-colors inline-block"
              >
                {isEn ? "View packages" : "Lihat package"}
              </Link>
            </div>

            <div className="flex flex-col items-start">
              <div className="w-7 h-7 rounded-full border border-[#d6ccc0] bg-white text-[#7c6f65] font-semibold text-xs flex items-center justify-center">
                2
              </div>
              <h3 className="text-xs font-bold text-[#24140b] mt-3">
                {isEn ? "Choose a template" : "Pilih template"}
              </h3>
              <p className="text-[11px] text-[#7c6f65] leading-relaxed mt-1">
                {isEn
                  ? "Browse templates by theme, color, and tier."
                  : "Telusuri template berdasarkan tema, warna, dan tier."}
              </p>
            </div>

            <div className="flex flex-col items-start">
              <div className="w-7 h-7 rounded-full border border-[#d6ccc0] bg-white text-[#7c6f65] font-semibold text-xs flex items-center justify-center">
                3
              </div>
              <h3 className="text-xs font-bold text-[#24140b] mt-3">
                {isEn ? "Fill in & publish" : "Isi dan publish"}
              </h3>
              <p className="text-[11px] text-[#7c6f65] leading-relaxed mt-1">
                {isEn ? (
                  <>
                    Complete the event details. Publishing uses{" "}
                    <span className="font-bold text-[#24140b]">1</span> quota.
                  </>
                ) : (
                  <>
                    Lengkapi data acara. Publish memotong{" "}
                    <span className="font-bold text-[#24140b]">1</span> quota.
                  </>
                )}
              </p>
            </div>

            <div className="flex flex-col items-start">
              <div className="w-7 h-7 rounded-full border border-[#d6ccc0] bg-white text-[#7c6f65] font-semibold text-xs flex items-center justify-center">
                4
              </div>
              <h3 className="text-xs font-bold text-[#24140b] mt-3">
                {isEn ? "Share with guests" : "Bagikan ke tamu"}
              </h3>
              <p className="text-[11px] text-[#7c6f65] leading-relaxed mt-1">
                {isEn
                  ? "Create personalized links, then track RSVPs and guest wishes."
                  : "Buat link personal, lalu pantau RSVP dan ucapan."}
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const pkgConfig = PACKAGE_CONFIG[activePackage] || PACKAGE_CONFIG.medium;
  const pkgDisplayName = isEn
    ? `${pkgConfig.shortName} Package`
    : pkgConfig.name;
  const accessLabel = getTemplateAccessText(pkgConfig.tierNumber, isEn);

  // =========================================================================
  // STATE 2: PACKAGE AKTIF, BELUM ADA INVITATION
  // =========================================================================
  if (invitations.length === 0) {
    return (
      <div className="space-y-5 max-w-6xl mx-auto pb-10 select-none text-[#24140b]">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 pt-0.5">
          <div>
            <h1 className="font-serif text-2xl sm:text-[28px] font-bold text-[#24140b] tracking-tight leading-tight">
              {isEn ? `Hello, ${partnerName}` : `Halo, ${partnerName}`}
            </h1>
            <p className="text-xs text-[#7c6f65] font-normal mt-1">
              {isEn
                ? "Summary of your package, quota, and invitations."
                : "Ringkasan package, quota, dan undangan kamu."}
            </p>
          </div>

          <div className="flex items-center gap-2.5 self-start sm:self-center">
            <PartnerNotificationBell />
            {LanguageSwitch}
            <Link
              href="/templates"
              className="bg-[#3b2111] hover:bg-[#24140b] text-white text-xs font-semibold px-4 py-2 rounded-[4px] transition-colors"
            >
              + Create Invitation
            </Link>
          </div>
        </div>

        <div className="bg-[#fce8bf] border border-[#f5d89e] rounded-[4px] px-4 py-2.5 text-xs text-[#4a3219] font-medium">
          {isEn
            ? `Your ${pkgDisplayName} is now active. Choose a template for your first invitation.`
            : `${pkgConfig.name} kamu sudah aktif. Sekarang pilih template untuk undangan pertamamu.`}
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white rounded-[4px] border border-[#ece4da] p-4 sm:p-5 flex flex-col justify-between">
            <span className="text-[11px] text-[#7c6f65] font-medium">
              {isEn ? "Active package" : "Package aktif"}
            </span>
            <div className="text-2xl sm:text-[26px] font-extrabold text-[#24140b] my-1.5 leading-none">
              {pkgConfig.shortName}
            </div>
            <span className="text-[11px] text-[#8c827a]">
              Tier {pkgConfig.tierNumber}
            </span>
          </div>

          <div className="bg-white rounded-[4px] border border-[#ece4da] p-4 sm:p-5 flex flex-col justify-between">
            <span className="text-[11px] text-[#7c6f65] font-medium">
              {isEn ? "Remaining quota" : "Sisa quota"}
            </span>
            <div className="text-2xl sm:text-[26px] font-extrabold text-[#24140b] my-1.5 leading-none">
              {quotaBalance}
            </div>
            <span className="text-[11px] text-[#8c827a]">
              {isEn ? "Publish quota" : "Quota publish"}
            </span>
          </div>

          <div className="bg-white rounded-[4px] border border-[#ece4da] p-4 sm:p-5 flex flex-col justify-between">
            <span className="text-[11px] text-[#7c6f65] font-medium">Draft</span>
            <div className="text-2xl sm:text-[26px] font-extrabold text-[#24140b] my-1.5 leading-none">
              0
            </div>
            <span className="text-[11px] text-[#8c827a]">
              {isEn ? "Not published yet" : "Belum dipublish"}
            </span>
          </div>

          <div className="bg-white rounded-[4px] border border-[#ece4da] p-4 sm:p-5 flex flex-col justify-between">
            <span className="text-[11px] text-[#7c6f65] font-medium">
              Published
            </span>
            <div className="text-2xl sm:text-[26px] font-extrabold text-[#24140b] my-1.5 leading-none">
              0
            </div>
            <span className="text-[11px] text-[#8c827a]">
              {isEn ? "Currently active" : "Sedang aktif"}
            </span>
          </div>
        </div>

        <div className="bg-white rounded-[4px] border border-[#ece4da] p-5 sm:p-6">
          <h2 className="text-sm sm:text-[15px] font-bold text-[#24140b]">
            {isEn ? "Next steps" : "Langkah selanjutnya"}
          </h2>
          <p className="text-xs text-[#7c6f65] mt-1">
            {isEn
              ? "Just three more steps until your first invitation is shared."
              : "Tinggal tiga langkah sampai undangan pertamamu terbagikan."}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mt-6">
            <div className="flex flex-col items-start">
              <div className="w-7 h-7 rounded-full bg-[#2f6f44] text-white flex items-center justify-center">
                <svg
                  className="w-3.5 h-3.5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={3}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              </div>
              <h3 className="text-xs font-bold text-[#24140b] mt-3">
                {isEn ? "Choose a package" : "Pilih package"}
              </h3>
              <p className="text-[11px] text-[#7c6f65] leading-relaxed mt-1">
                {isEn
                  ? `${pkgDisplayName} is active.`
                  : `${pkgConfig.name} sudah aktif.`}
              </p>
            </div>

            <div className="flex flex-col items-start">
              <div className="w-7 h-7 rounded-full bg-[#f5a638] text-[#24140b] font-bold text-xs flex items-center justify-center">
                2
              </div>
              <h3 className="text-xs font-bold text-[#24140b] mt-3">
                {isEn ? "Choose a template" : "Pilih template"}
              </h3>
              <p className="text-[11px] text-[#7c6f65] leading-relaxed mt-1">
                {isEn
                  ? `Browse ${accessLabel} templates, then click Use.`
                  : `Telusuri template ${accessLabel}, lalu klik Gunakan.`}
              </p>
              <Link
                href="/templates"
                className="mt-4 bg-[#f5a638] hover:bg-[#e09228] text-[#24140b] text-xs font-bold px-5 py-2.5 rounded-[4px] transition-colors inline-block"
              >
                {isEn ? "View templates" : "Lihat template"}
              </Link>
            </div>

            <div className="flex flex-col items-start">
              <div className="w-7 h-7 rounded-full border border-[#d6ccc0] bg-white text-[#7c6f65] font-semibold text-xs flex items-center justify-center">
                3
              </div>
              <h3 className="text-xs font-bold text-[#24140b] mt-3">
                {isEn ? "Fill in & publish" : "Isi dan publish"}
              </h3>
              <p className="text-[11px] text-[#7c6f65] leading-relaxed mt-1">
                {isEn
                  ? "Complete event details. Publishing uses 1 quota."
                  : "Lengkapi data acara. Publish memotong 1 quota."}
              </p>
            </div>

            <div className="flex flex-col items-start">
              <div className="w-7 h-7 rounded-full border border-[#d6ccc0] bg-white text-[#7c6f65] font-semibold text-xs flex items-center justify-center">
                4
              </div>
              <h3 className="text-xs font-bold text-[#24140b] mt-3">
                {isEn ? "Share with guests" : "Bagikan ke tamu"}
              </h3>
              <p className="text-[11px] text-[#7c6f65] leading-relaxed mt-1">
                {isEn
                  ? "Create personal links, then monitor RSVPs and wishes."
                  : "Buat link personal, lalu pantau RSVP dan ucapan."}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-[4px] border border-[#ece4da] p-5 sm:p-6">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm sm:text-[15px] font-bold text-[#24140b]">
              {isEn ? "Recent invitations" : "Undangan terbaru"}
            </h2>
            <Link
              href="/invitations"
              className="text-xs text-[#7c6f65] hover:text-[#24140b] underline underline-offset-2 transition-colors"
            >
              {isEn ? "View all" : "Lihat semua"}
            </Link>
          </div>

          <div className="mt-4 rounded-[4px] border border-dashed border-[#dfd6ca] bg-[#fdfbf8] py-10 px-4 text-center">
            <p className="text-xs font-bold text-[#24140b]">
              {isEn ? "No invitations yet" : "Belum ada undangan"}
            </p>
            <p className="text-[11px] text-[#7c6f65] mt-1">
              {isEn
                ? "Invitations you create will appear here."
                : "Undangan yang kamu buat akan muncul di sini."}
            </p>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // STATE 3: PACKAGE AKTIF & SUDAH ADA INVITATION
  // =========================================================================
  const monthShorts = isEn ? SHORT_MONTHS_EN : SHORT_MONTHS_ID;

  return (
    <div className="space-y-5 max-w-6xl mx-auto pb-12 select-none text-[#24140b]">
      {/* 1. Header */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 pt-0.5">
        <div>
          <h1 className="font-serif text-2xl sm:text-[28px] font-bold text-[#24140b] tracking-tight leading-tight">
            {isEn ? `Hello, ${partnerName}` : `Halo, ${partnerName}`}
          </h1>
          <p className="text-xs text-[#7c6f65] font-normal mt-1">
            {isEn
              ? `Summary of your package and invitations · ${todayFormatted}`
              : `Ringkasan package dan undanganmu · ${todayFormatted}`}
          </p>
        </div>

        <div className="flex items-center gap-2.5 self-start sm:self-center">
          <PartnerNotificationBell />
          {LanguageSwitch}
          <Link
            href="/templates"
            className="bg-[#3b2111] hover:bg-[#24140b] text-white text-xs font-semibold px-4 py-2 rounded-[4px] transition-colors"
          >
            + Create Invitation
          </Link>
        </div>
      </div>

      {/* 2. 4 Summary Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-[4px] border border-[#ece4da] p-4 sm:p-5 flex flex-col justify-between">
          <span className="text-[11px] text-[#7c6f65] font-medium">
            {isEn ? "Active package" : "Package aktif"}
          </span>
          <div className="text-2xl sm:text-[26px] font-extrabold text-[#24140b] my-1.5 leading-none">
            {pkgConfig.shortName}
          </div>
          <span className="text-[11px] text-[#8c827a]">
            Tier {pkgConfig.tierNumber}
          </span>
        </div>

        <div className="bg-white rounded-[4px] border border-[#ece4da] p-4 sm:p-5 flex flex-col justify-between">
          <span className="text-[11px] text-[#7c6f65] font-medium">
            {isEn ? "Remaining quota" : "Sisa quota"}
          </span>
          <div className="text-2xl sm:text-[26px] font-extrabold text-[#24140b] my-1.5 leading-none">
            {quotaBalance}
          </div>
          <span className="text-[11px] text-[#8c827a]">
            {isEn ? "Publish quota" : "Quota publish"}
          </span>
        </div>

        <div className="bg-white rounded-[4px] border border-[#ece4da] p-4 sm:p-5 flex flex-col justify-between">
          <span className="text-[11px] text-[#7c6f65] font-medium">Draft</span>
          <div className="text-2xl sm:text-[26px] font-extrabold text-[#24140b] my-1.5 leading-none">
            {draftCount}
          </div>
          <span className="text-[11px] text-[#8c827a]">
            {isEn ? "Not published yet" : "Belum dipublish"}
          </span>
        </div>

        <div className="bg-white rounded-[4px] border border-[#ece4da] p-4 sm:p-5 flex flex-col justify-between">
          <span className="text-[11px] text-[#7c6f65] font-medium">
            Published
          </span>
          <div className="text-2xl sm:text-[26px] font-extrabold text-[#24140b] my-1.5 leading-none">
            {publishedCount}
          </div>
          <span className="text-[11px] text-[#8c827a]">
            {isEn ? "Currently active" : "Sedang aktif"}
          </span>
        </div>
      </div>

      {/* 3. Middle Row: Event Mendatang & Segera Expired */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-7 bg-white rounded-[4px] border border-[#ece4da] p-5 sm:p-6 flex flex-col">
          <h2 className="text-sm sm:text-[15px] font-bold text-[#24140b]">
            {isEn ? "Upcoming Events" : "Event Mendatang"}
          </h2>
          <p className="text-[11px] text-[#7c6f65] mt-0.5">
            {isEn ? "Sorted by event date" : "Berdasarkan tanggal acara"}
          </p>

          {upcomingEvents.length === 0 ? (
            <div className="mt-4 flex-1 rounded-[4px] border border-dashed border-[#dfd6ca] bg-[#fdfbf8] py-8 px-4 flex items-center justify-center text-center">
              <p className="text-xs text-[#7c6f65]">
                {isEn ? "No upcoming events yet." : "Belum ada event mendatang."}
              </p>
            </div>
          ) : (
            <div className="mt-4 divide-y divide-[#f2eae0]">
              {upcomingEvents.map(
                ({ inv, eventDt, daysLeft, expiresBeforeEvent }) => {
                  const dayNum = eventDt ? eventDt.getDate() : "-";
                  const monthShort = eventDt
                    ? monthShorts[eventDt.getMonth()]
                    : "";

                  return (
                    <div
                      key={inv.id}
                      className="py-3 first:pt-1 last:pb-0 flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-10 h-11 rounded-[4px] bg-[#f2ebe0] text-[#24140b] flex flex-col items-center justify-center shrink-0">
                          <span className="text-xs font-extrabold leading-none">
                            {dayNum}
                          </span>
                          {monthShort && (
                            <span className="text-[9px] font-semibold text-[#7c6f65] mt-0.5 uppercase">
                              {monthShort}
                            </span>
                          )}
                        </div>

                        <div className="min-w-0">
                          <p className="text-xs font-bold text-[#24140b] truncate">
                            {inv.title}
                          </p>
                          <p className="text-[11px] text-[#7c6f65] truncate mt-0.5">
                            {inv.eventVenue ||
                              inv.template ||
                              (isEn ? "Invitation" : "Undangan")}
                            {inv.eventTime ? ` · ${inv.eventTime}` : ""}
                          </p>
                          {expiresBeforeEvent && inv.expiration && (
                            <p className="text-[10px] font-medium text-[#b46a14] mt-0.5">
                              {isEn
                                ? `Invitation expires on ${inv.expiration}, before the event`
                                : `Undangan berakhir ${inv.expiration}, sebelum acara`}
                            </p>
                          )}
                        </div>
                      </div>

                      <span className="inline-flex items-center px-2.5 py-1 rounded-[4px] bg-[#f2ebe0] text-[#594636] text-[10px] font-bold shrink-0">
                        {daysLeft === null
                          ? inv.status
                          : daysLeft > 0
                          ? isEn
                            ? `D-${daysLeft}`
                            : `H-${daysLeft}`
                          : daysLeft === 0
                          ? isEn
                            ? "Today"
                            : "Hari ini"
                          : isEn
                          ? "Ended"
                          : "Selesai"}
                      </span>
                    </div>
                  );
                }
              )}
            </div>
          )}
        </div>

        <div className="lg:col-span-5 bg-white rounded-[4px] border border-[#ece4da] p-5 sm:p-6 flex flex-col">
          <h2 className="text-sm sm:text-[15px] font-bold text-[#24140b]">
            {isEn ? "Expiring Soon" : "Segera Expired"}
          </h2>
          <p className="text-[11px] text-[#7c6f65] mt-0.5">
            {isEn
              ? "Invitations remain active for 1 month after publishing"
              : "Undangan berlaku 1 bulan sejak publish"}
          </p>

          {expiringSoon.length === 0 ? (
            <div className="mt-4 rounded-[4px] border border-dashed border-[#dfd6ca] bg-[#fdfbf8] py-8 px-4 text-center">
              <p className="text-xs text-[#7c6f65]">
                {isEn
                  ? "No invitations expiring within the next 7 days."
                  : "Tidak ada undangan yang berakhir dalam 7 hari ke depan."}
              </p>
            </div>
          ) : (
            <div className="mt-4 divide-y divide-[#f2eae0]">
              {expiringSoon.map(({ inv, daysLeft }) => (
                <div
                  key={inv.id}
                  className="py-3 first:pt-1 last:pb-0 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#24140b] truncate">
                      {inv.title}
                    </p>
                    <p className="text-[11px] text-[#7c6f65] mt-0.5">
                      {isEn
                        ? `Expires ${inv.expiration}`
                        : `Berakhir ${inv.expiration}`}
                    </p>
                  </div>
                  <span className="inline-flex items-center px-2.5 py-1 rounded-[4px] bg-[#fce8bf] text-[#7a4f0a] text-[10px] font-bold shrink-0">
                    {daysLeft === 0
                      ? isEn
                        ? "Today"
                        : "Hari ini"
                      : isEn
                      ? `${daysLeft}d left`
                      : `${daysLeft} hari lagi`}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* 4. Bottom Full-Width Table: Invitation Terbaru */}
      <div className="bg-white rounded-[4px] border border-[#ece4da] overflow-hidden">
        <div className="px-5 sm:px-6 pt-5 pb-3 flex items-center justify-between gap-2">
          <h2 className="text-sm sm:text-[15px] font-bold text-[#24140b]">
            {isEn ? "Recent Invitations" : "Invitation Terbaru"}
          </h2>
          <Link
            href="/invitations"
            className="text-xs font-semibold text-[#24140b] underline underline-offset-2 hover:text-[#5e5045] transition-colors"
          >
            {isEn ? "View all →" : "Lihat semua →"}
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#ece4da] text-[10px] font-semibold uppercase tracking-wider text-[#8c827a]">
                <th className="py-3 px-5 sm:px-6">
                  {isEn ? "Invitation" : "Undangan"}
                </th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">
                  {isEn ? "Publish Date" : "Tanggal Publish"}
                </th>
                <th className="py-3 px-4">
                  {isEn ? "RSVP Attending" : "RSVP Hadir"}
                </th>
                <th className="py-3 px-4">
                  {isEn ? "Valid Until" : "Berlaku Hingga"}
                </th>
                <th className="py-3 px-5 sm:px-6 text-right">
                  {isEn ? "Actions" : "Tindakan"}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f2eae0]">
              {invitations.slice(0, 5).map((inv) => {
                const isDraft = inv.status === "Draft";
                const isPublished = inv.status === "Published";
                const tierNum = getTierNumber(inv.templateTier);
                const hadirCount = getRealHadirCount(inv);

                return (
                  <tr
                    key={inv.id}
                    className="hover:bg-[#fdfbf8] transition-colors"
                  >
                    <td className="py-3.5 px-5 sm:px-6">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-10 rounded-[4px] overflow-hidden bg-[#eae3d9] border border-[#e5dcd0] shrink-0">
                          {inv.cover && (
                            <img
                              src={inv.cover}
                              alt={inv.title}
                              className="w-full h-full object-cover object-top"
                            />
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="font-bold text-[#24140b] truncate">
                            {inv.title}
                          </p>
                          <p className="text-[11px] text-[#7c6f65] truncate">
                            {inv.template || "Template"} · Tier {tierNum}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="py-3.5 px-4 whitespace-nowrap">
                      {isPublished ? (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-[4px] bg-[#dff2e6] text-[#1f6e43] text-[11px] font-semibold">
                          Published
                        </span>
                      ) : isDraft ? (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-[4px] bg-[#fce8bf] text-[#7a4f0a] text-[11px] font-semibold">
                          Draft
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-[4px] bg-[#ebe6de] text-[#6d6259] text-[11px] font-semibold">
                          Expired
                        </span>
                      )}
                    </td>

                    <td className="py-3.5 px-4 text-[#7c6f65] whitespace-nowrap">
                      {isDraft ? "-" : inv.publishedAt || inv.eventDate}
                    </td>

                    <td className="py-3.5 px-4 font-semibold text-[#24140b] whitespace-nowrap">
                      {isDraft ? "-" : hadirCount}
                    </td>

                    <td className="py-3.5 px-4 text-[#7c6f65] whitespace-nowrap">
                      {isDraft ? "-" : inv.expiration || "-"}
                    </td>

                    <td className="py-3.5 px-5 sm:px-6 text-right whitespace-nowrap">
                      {isDraft ? (
                        <Link
                          href={`/templates/builder?theme=${encodeURIComponent(
                            inv.templateSlug || "elegan-brown"
                          )}&id=${encodeURIComponent(inv.id)}${
                            inv.backendTemplateId
                              ? `&templateId=${encodeURIComponent(String(inv.backendTemplateId))}`
                              : ""
                          }`}
                          className="inline-block px-4 py-1.5 rounded-[4px] bg-[#f5a638] hover:bg-[#e59528] text-[#24140b] text-xs font-bold transition-colors"
                        >
                          {isEn ? "Continue" : "Lanjutkan"}
                        </Link>
                      ) : (
                        <Link
                          href={`/invitations/${encodeURIComponent(inv.id)}`}
                          className="inline-block px-4 py-1.5 rounded-[4px] bg-[#3b2111] hover:bg-[#24140b] text-white text-xs font-bold transition-colors"
                        >
                          {isEn ? "Manage guests" : "Kelola tamu"}
                        </Link>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
