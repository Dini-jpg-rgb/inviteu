"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  AdminUserItem,
  getAdminUserById,
  toggleUserStatus,
} from "../data";

export default function AdminUserDetailPage() {
  const router = useRouter();
  const params = useParams();
  const rawId = (params?.id as string) || "partner-4";

  const [user, setUser] = useState<AdminUserItem | null>(null);
  const [isDeactivateModalOpen, setIsDeactivateModalOpen] = useState(false);
  const [deactivateReason, setDeactivateReason] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  const loadUser = () => {
    const data = getAdminUserById(rawId);
    setUser(data);
  };

  useEffect(() => {
    loadUser();
    window.addEventListener("inviteu_admin_users_updated", loadUser);
    return () => {
      window.removeEventListener("inviteu_admin_users_updated", loadUser);
    };
  }, [rawId]);

  if (!user) {
    return (
      <div className="p-8 text-center text-xs text-neutral-500">
        Memuat detail pengguna...
      </div>
    );
  }

  const handleConfirmDeactivate = () => {
    const newStatus = user.status === "Aktif" ? "Nonaktif" : "Aktif";
    toggleUserStatus(user.id, newStatus, deactivateReason);
    setUser({
      ...user,
      status: newStatus,
    });
    setIsDeactivateModalOpen(false);
    setDeactivateReason("");
  };

  // Quota percentage
  const quotaUsed = user.activePackage?.quotaUsed ?? 14;
  const quotaMax = user.activePackage?.quotaMax ?? 20;
  const quotaPct = Math.min(100, Math.round((quotaUsed / (quotaMax || 1)) * 100));

  return (
    <div className="space-y-4 max-w-[1400px] mx-auto select-none pb-12 text-[#24140b]">
      {/* ============================================================== */}
      {/* 1. TOP HEADER (Title, Dates, Flag, Bell, Search, Action Buttons) */}
      {/* ============================================================== */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 pt-0.5 pb-0.5">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#24140b] tracking-tight">
              {user.fullName || user.name}
            </h1>
            {user.status === "Nonaktif" && (
              <span className="bg-neutral-200 text-neutral-700 text-[10px] font-bold px-2 py-0.5 rounded-none">
                Nonaktif
              </span>
            )}
          </div>
          <p className="text-xs text-neutral-400 font-normal mt-1">
            Terdaftar {user.businessProfile?.registeredDate || user.createdAt} • aktivitas terakhir {user.lastActive}
          </p>
        </div>

        {/* Top Right: Search, and Action Buttons (Kembali & Nonaktifkan) */}
        <div className="flex flex-col items-end gap-2.5">
          <div className="flex items-center gap-2.5 flex-wrap justify-end">
            {/* Search Input on Top Header */}
            <div className="relative">
              <input
                type="text"
                placeholder="Cari pengguna atau email"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-white border border-[#e5e0db] rounded-none pl-3 pr-8 py-1.5 text-xs text-[#24140b] placeholder:text-neutral-400 focus:outline-none focus:border-[#f5a638] shadow-2xs w-[180px] sm:w-[220px]"
              />
              <svg
                className="w-3.5 h-3.5 text-neutral-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
          </div>

          {/* Action Buttons: Kembali & Nonaktifkan (Kotak / Sharp) */}
          <div className="flex items-center gap-2">
            <Link
              href="/admin/user-management"
              className="bg-white hover:bg-neutral-50 text-[#24140b] text-xs font-bold px-4 py-2 rounded-none border border-[#e5e0db] transition-colors shadow-2xs"
            >
              Kembali
            </Link>

            <button
              type="button"
              onClick={() => setIsDeactivateModalOpen(true)}
              className="bg-white hover:bg-neutral-50 text-[#24140b] text-xs font-bold px-4 py-2 rounded-none border border-[#e5e0db] transition-colors shadow-2xs cursor-pointer"
            >
              {user.status === "Aktif" ? "Nonaktifkan" : "Aktifkan"}
            </button>
          </div>
        </div>
      </div>

      {/* ============================================================== */}
      {/* 2. ROW 1: 4 METRIC CARDS (KOTAK / SHARP)                       */}
      {/* ============================================================== */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        {/* Package aktif */}
        <div className="bg-white rounded-none border border-[#e5e0db] p-4 shadow-none flex flex-col justify-between">
          <span className="text-xs text-neutral-500 font-medium block">
            Package aktif
          </span>
          <div className="text-2xl sm:text-3xl font-extrabold text-[#24140b] mt-1 tracking-tight">
            {user.activePackage?.name || user.package || "Pro"}
          </div>
        </div>

        {/* Quota terpakai */}
        <div className="bg-white rounded-none border border-[#e5e0db] p-4 shadow-none flex flex-col justify-between">
          <span className="text-xs text-neutral-500 font-medium block">
            Quota terpakai
          </span>
          <div className="text-2xl sm:text-3xl font-extrabold text-[#24140b] mt-1 tracking-tight">
            {quotaUsed} / {quotaMax}
          </div>
        </div>

        {/* Total dibayar */}
        <div className="bg-white rounded-none border border-[#e5e0db] p-4 shadow-none flex flex-col justify-between">
          <span className="text-xs text-neutral-500 font-medium block">
            Total dibayar
          </span>
          <div className="text-2xl sm:text-3xl font-extrabold text-[#24140b] mt-1 tracking-tight">
            {user.totalPaid || "Rp 750.000"}
          </div>
        </div>

        {/* Status akun */}
        <div className="bg-white rounded-none border border-[#e5e0db] p-4 shadow-none flex flex-col justify-between">
          <span className="text-xs text-neutral-500 font-medium block">
            Status akun
          </span>
          <div className="text-2xl sm:text-3xl font-extrabold text-[#24140b] mt-1 tracking-tight">
            {user.status}
          </div>
        </div>
      </div>

      {/* ============================================================== */}
      {/* 3. ROW 2: PROFIL BISNIS & PACKAGE AKTIF                        */}
      {/* ============================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 sm:gap-4 items-start">
        {/* Left Card: Profil bisnis (~45% width) */}
        <div className="lg:col-span-5 bg-white rounded-none border border-[#e5e0db] p-4 shadow-none">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-[#24140b]">
              Profil bisnis
            </h3>
            <span className="text-[11px] text-neutral-400 font-medium">
              Hanya lihat
            </span>
          </div>

          <div className="space-y-3.5 text-xs">
            <div className="flex items-center justify-between pb-2 border-b border-neutral-100">
              <span className="text-neutral-500">Nama bisnis</span>
              <span className="font-bold text-[#24140b]">
                {user.businessProfile?.businessName || "Partner 1"}
              </span>
            </div>

            <div className="flex items-center justify-between pb-2 border-b border-neutral-100">
              <span className="text-neutral-500">Penanggung jawab</span>
              <span className="font-bold text-[#24140b]">
                {user.businessProfile?.personInCharge || "Timothy Sitanggang"}
              </span>
            </div>

            <div className="flex items-center justify-between pb-2 border-b border-neutral-100">
              <span className="text-neutral-500">Email</span>
              <span className="font-bold text-[#24140b]">
                {user.businessProfile?.email || user.email}
              </span>
            </div>

            <div className="flex items-center justify-between pb-2 border-b border-neutral-100">
              <span className="text-neutral-500">Nomor kontak</span>
              <span className="font-bold text-[#24140b]">
                {user.businessProfile?.phone || "0812-3456-7890"}
              </span>
            </div>

            <div className="flex items-center justify-between pb-2 border-b border-neutral-100">
              <span className="text-neutral-500">Kota</span>
              <span className="font-bold text-[#24140b]">
                {user.businessProfile?.city || "Pererenan, Bali"}
              </span>
            </div>

            <div className="flex items-center justify-between pt-1">
              <span className="text-neutral-500">Terdaftar</span>
              <span className="font-bold text-[#24140b]">
                {user.businessProfile?.registeredDate || user.createdAt}
              </span>
            </div>
          </div>
        </div>

        {/* Right Card: Package aktif (~55% width) */}
        <div className="lg:col-span-7 bg-white rounded-none border border-[#e5e0db] p-4 shadow-none space-y-4">
          <h3 className="text-sm font-bold text-[#24140b]">
            Package aktif
          </h3>

          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-black text-[#24140b]">
              {user.activePackage?.name || "Pro"}
            </span>
            <span className="text-xs text-neutral-400 font-medium">
              {user.activePackage?.price || "Rp 500.000"}
            </span>
          </div>

          {/* Quota Progress Bar */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-semibold">
              <span className="text-neutral-500">Quota invitation</span>
              <span className="text-[#24140b]">{quotaUsed} / {quotaMax}</span>
            </div>

            <div className="w-full h-2 bg-[#f3efe9] rounded-none overflow-hidden flex">
              <div
                className="h-full bg-[#24140b] rounded-none"
                style={{ width: `${quotaPct}%` }}
              />
              <div
                className="h-full bg-[#f5a638] rounded-none"
                style={{ width: `${100 - quotaPct}%` }}
              />
            </div>

            <span className="text-[11px] text-neutral-400 block font-normal">
              {user.activePackage?.remainingText || "Sisa 6 invitation"}
            </span>
          </div>

          {/* Attributes List */}
          <div className="space-y-2.5 pt-2 text-xs border-t border-neutral-100">
            <div className="flex items-center justify-between">
              <span className="text-neutral-500">Tanggal beli</span>
              <span className="font-bold text-[#24140b]">
                {user.activePackage?.purchaseDate || "20 Nov 2026"}
              </span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-neutral-500">Tier template</span>
              <span className="font-bold text-[#24140b]">
                {user.activePackage?.tierTemplate || "Basic, Medium, Pro"}
              </span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-neutral-500">Add-on Video Greeting</span>
              <span className="font-bold text-[#24140b]">
                {user.activePackage?.addonText || "1 dibeli"}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* ============================================================== */}
      {/* 4. ROW 3: RIWAYAT TRANSAKSI & AKTIVITAS AKUN                   */}
      {/* ============================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 sm:gap-4 items-start">
        {/* Left Card: Riwayat transaksi (~60% width) */}
        <div className="lg:col-span-7 bg-white rounded-none border border-[#e5e0db] p-4 shadow-none">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold text-[#24140b]">
              Riwayat transaksi
            </h3>
            <span className="text-xs text-neutral-400 font-medium">
              {user.transactions?.length || 3} transaksi
            </span>
          </div>

          <div className="overflow-x-auto no-scrollbar rounded-none border border-[#e5e0db]">
            <table className="w-full text-center border-collapse text-xs">
              <thead>
                <tr className="bg-[#f5a638] text-[#24140b] font-bold text-[11px] rounded-none">
                  <th className="py-2.5 px-3.5 text-center">ID Order</th>
                  <th className="py-2.5 px-3.5 text-center">Item</th>
                  <th className="py-2.5 px-3.5 text-center">Tanggal</th>
                  <th className="py-2.5 px-3.5 text-center">Nominal</th>
                  <th className="py-2.5 px-3.5 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e5e0db] font-medium text-neutral-700 bg-white">
                {(user.transactions && user.transactions.length > 0
                  ? user.transactions
                  : [
                      { orderId: "ORD-0052", item: "Package Pro", date: "7 Nov 2026", nominal: "Rp 500.000", status: "Berhasil" as const },
                      { orderId: "ORD-0021", item: "Package Basic", date: "12 Sep 2026", nominal: "Rp 150.000", status: "Berhasil" as const },
                      { orderId: "ORD-0020", item: "Package Basic", date: "11 Sep 2026", nominal: "Rp 150.000", status: "Gagal" as const },
                    ]
                ).map((trx, idx) => (
                  <tr key={idx} className="hover:bg-[#faf7f3] transition-colors">
                    <td className="py-3 px-3.5 font-bold text-[#24140b]">
                      {trx.orderId}
                    </td>
                    <td className="py-3 px-3.5">
                      {trx.item}
                    </td>
                    <td className="py-3 px-3.5 text-neutral-500">
                      {trx.date}
                    </td>
                    <td className="py-3 px-3.5 font-bold text-[#24140b]">
                      {trx.nominal}
                    </td>
                    <td className="py-3 px-3.5">
                      <span className="inline-flex items-center gap-1.5 text-xs text-neutral-700">
                        <span
                          className={`w-2 h-2 rounded-full ${
                            trx.status === "Berhasil"
                              ? "bg-[#15803d]"
                              : trx.status === "Pending"
                              ? "bg-[#f59e0b]"
                              : "bg-[#dc2626]"
                          }`}
                        />
                        {trx.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Card: Aktivitas akun (~40% width) */}
        <div className="lg:col-span-5 bg-white rounded-none border border-[#e5e0db] p-4 shadow-none">
          <h3 className="text-sm font-bold text-[#24140b] mb-4">
            Aktivitas akun
          </h3>

          <div className="space-y-4 text-xs">
            {(user.activities && user.activities.length > 0
              ? user.activities
              : [
                  { title: "Login terakhir", time: "Hari ini, 09.12" },
                  { title: "Membeli package Pro", time: "7 Nov 2026, 10.05" },
                  { title: "Membeli add-on Video Greeting", time: "25 Okt 2026, 13.40" },
                  { title: "Akun dibuat", time: "12 Sep 2026, 11.15" },
                ]
            ).map((act, idx) => (
              <div key={idx} className="flex items-start gap-2.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#f5a638]/40 border border-[#f5a638] shrink-0 mt-0.5" />
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-[#24140b] leading-snug">
                    {act.title}
                  </p>
                  <span className="text-[10px] text-neutral-400 block mt-0.5">
                    {act.time}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ============================================================== */}
      {/* 5. MODAL NONAKTIFKAN AKUN PARTNER (GAMBAR 1)                    */}
      {/* ============================================================== */}
      {isDeactivateModalOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-[1px] animate-fadeIn">
          <div className="bg-white rounded-none border border-[#e5e0db] max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#e5e0db] pb-3">
              <h3 className="text-base font-bold text-[#24140b]">
                Nonaktifkan akun Partner?
              </h3>
              <button
                type="button"
                onClick={() => setIsDeactivateModalOpen(false)}
                className="text-neutral-400 hover:text-neutral-800 text-sm cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Target Partner Name */}
            <div>
              <span className="font-bold text-xs text-[#24140b] block">
                {user.businessProfile?.businessName || user.fullName || "Lumina Photography"}
              </span>
            </div>

            {/* Bullet Points */}
            <div className="space-y-2 text-xs text-neutral-600">
              <div className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#f5a638] shrink-0 mt-1.5" />
                <p>Partner tidak dapat login sampai akun diaktifkan kembali.</p>
              </div>
              <div className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#f5a638] shrink-0 mt-1.5" />
                <p>Data akun, package, dan transaksi tidak dihapus.</p>
              </div>
              <div className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#f5a638] shrink-0 mt-1.5" />
                <p>Invitation yang sudah published mengikuti masa aktifnya.</p>
              </div>
            </div>

            {/* Alasan (opsional) */}
            <div className="pt-1">
              <label className="text-xs font-bold text-[#24140b] block mb-1">
                Alasan (opsional)
              </label>
              <input
                type="text"
                placeholder="Contoh: permintaan dari Partner"
                value={deactivateReason}
                onChange={(e) => setDeactivateReason(e.target.value)}
                className="w-full border border-[#e5e0db] rounded-none px-3 py-2 text-xs text-[#24140b] placeholder:text-neutral-400 focus:outline-none focus:border-[#f5a638]"
              />
            </div>

            {/* Footer Buttons */}
            <div className="flex justify-end gap-2.5 pt-3 border-t border-[#e5e0db]">
              <button
                type="button"
                onClick={() => setIsDeactivateModalOpen(false)}
                className="bg-white hover:bg-neutral-50 border border-[#e5e0db] text-[#24140b] font-bold text-xs px-5 py-2 rounded-none transition-colors cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleConfirmDeactivate}
                className="bg-[#c5221f] hover:bg-[#b01e1b] text-white font-bold text-xs px-5 py-2 rounded-none transition-colors shadow-2xs cursor-pointer"
              >
                Nonaktifkan
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
