"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { showAppToast } from "@/components/ui/GlobalToast";
import { ApiError } from "@/lib/api-client";
import {
  fetchAdminAddons,
  mergeAdminAddonsWithBackend,
} from "@/lib/widgets-addons-api";
import {
  AddonItemData,
  INITIAL_ADDON_LIST,
  formatRupiah,
  getAddonsFromStorage,
  saveAddonsToStorage,
} from "./data";

export default function AdminAddonManagementPage() {
  const [addons, setAddons] = useState<AddonItemData[]>(INITIAL_ADDON_LIST);

  const loadAddons = () => {
    setAddons(getAddonsFromStorage());
  };

  useEffect(() => {
    loadAddons();
    const controller = new AbortController();
    let active = true;

    fetchAdminAddons(controller.signal)
      .then((backendList) => {
        if (!active) return;
        const merged = mergeAdminAddonsWithBackend(
          backendList,
          getAddonsFromStorage()
        );
        setAddons(merged);
        if (backendList.length > 0) {
          saveAddonsToStorage(merged);
        }
      })
      .catch((err) => {
        if (!active || controller.signal.aborted) return;
        showAppToast({
          title: "Gagal memuat daftar add-on dari server",
          subtitle: err instanceof ApiError ? err.message : undefined,
          variant: "danger",
        });
      });

    window.addEventListener("inviteu_admin_addons_updated", loadAddons);
    return () => {
      active = false;
      controller.abort();
      window.removeEventListener("inviteu_admin_addons_updated", loadAddons);
    };
  }, []);

  const primaryAddon = addons[0] || INITIAL_ADDON_LIST[0];
  const activeCount = addons.filter((a) => a.status === "Aktif").length;
  const totalSold = addons.reduce((acc, a) => acc + a.sold30Days, 0);

  const purchaseTotal =
    primaryAddon.purchaseStatus.paid +
    primaryAddon.purchaseStatus.pending +
    primaryAddon.purchaseStatus.failed;
  const maxPurchaseStat = Math.max(
    primaryAddon.purchaseStatus.paid,
    primaryAddon.purchaseStatus.pending,
    primaryAddon.purchaseStatus.failed,
    1
  );

  return (
    <div className="space-y-4 max-w-[1400px] mx-auto select-none pb-12 text-[#24140b]">
      {/* ============================================================== */}
      {/* 1. TOP HEADER                                                  */}
      {/* ============================================================== */}
      <div className="pt-0.5 pb-0.5">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#24140b] tracking-tight">
          Add-on Management
        </h1>
        <p className="text-xs text-[#8c827a] font-normal mt-1">
          Kelola add-on berbayar yang bisa dibeli Partner untuk setiap invitation.
        </p>
      </div>

      {/* ============================================================== */}
      {/* 2. ROW 1: 4 METRIC SUMMARY CARDS (KOTAK / SHARP)               */}
      {/* ============================================================== */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {/* Card 1: Total add-on */}
        <div className="bg-white border border-[#e5e0db] rounded-none p-4 flex flex-col justify-between">
          <span className="text-xs text-[#5e544d] font-normal">Total add-on</span>
          <div className="text-2xl sm:text-[26px] font-extrabold text-[#24140b] mt-1.5 tracking-tight">
            {addons.length}
          </div>
        </div>

        {/* Card 2: Add-on aktif */}
        <div className="bg-white border border-[#e5e0db] rounded-none p-4 flex flex-col justify-between">
          <span className="text-xs text-[#5e544d] font-normal">Add-on aktif</span>
          <div className="text-2xl sm:text-[26px] font-extrabold text-[#24140b] mt-1.5 tracking-tight">
            {activeCount}
          </div>
        </div>

        {/* Card 3: Terjual (30 hari) */}
        <div className="bg-white border border-[#e5e0db] rounded-none p-4 flex flex-col justify-between">
          <span className="text-xs text-[#5e544d] font-normal">Terjual (30 hari)</span>
          <div className="text-2xl sm:text-[26px] font-extrabold text-[#24140b] mt-1.5 tracking-tight">
            {totalSold}
          </div>
        </div>

        {/* Card 4: Pendapatan add-on */}
        <div className="bg-white border border-[#e5e0db] rounded-none p-4 flex flex-col justify-between">
          <span className="text-xs text-[#5e544d] font-normal">Pendapatan add-on</span>
          <div className="flex items-baseline justify-between gap-2 mt-1.5">
            <span className="text-2xl sm:text-[26px] font-extrabold text-[#24140b] tracking-tight">
              {primaryAddon.revenueLabel}
            </span>
            <span className="text-[10px] text-[#8c827a] font-normal whitespace-nowrap">
              30 hari terakhir
            </span>
          </div>
        </div>
      </div>

      {/* ============================================================== */}
      {/* 3. ROW 2: DAFTAR ADD-ON TABLE CARD                             */}
      {/* ============================================================== */}
      <div className="bg-white border border-[#e5e0db] rounded-none p-4 sm:p-5">
        <h2 className="text-sm font-bold text-[#24140b] mb-3">Daftar add-on</h2>

        <div className="overflow-x-auto border border-[#e5e0db] rounded-none">
          <table className="w-full border-collapse text-xs">
            <thead>
              <tr className="bg-[#f5a638] text-[#24140b] font-bold text-[11px]">
                <th className="py-2.5 px-4 text-left">Add-on</th>
                <th className="py-2.5 px-4 text-left">Harga</th>
                <th className="py-2.5 px-4 text-left">Terjual (30 hari)</th>
                <th className="py-2.5 px-4 text-left">Status</th>
                <th className="py-2.5 px-4 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e5e0db] bg-white text-[#24140b]">
              {addons.map((item) => {
                const isActive = item.status === "Aktif";
                return (
                  <tr key={item.id} className="hover:bg-[#faf8f5] transition-colors">
                    {/* Add-on Column with Play Icon */}
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-[#f4ede1] border border-[#e6dccb] flex items-center justify-center shrink-0">
                          <svg
                            className="w-3.5 h-3.5 text-[#3c2213] ml-0.5"
                            viewBox="0 0 24 24"
                            fill="currentColor"
                          >
                            <path d="M8 5v14l11-7z" />
                          </svg>
                        </div>
                        <div>
                          <div className="font-bold text-xs text-[#24140b]">
                            {item.name}
                          </div>
                          <div className="text-[11px] text-[#8c827a] mt-0.5">
                            {item.shortDesc}
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* Harga */}
                    <td className="py-3.5 px-4 font-medium text-[#24140b]">
                      {formatRupiah(item.price)}
                    </td>

                    {/* Terjual (30 hari) */}
                    <td className="py-3.5 px-4 font-medium text-[#24140b]">
                      {item.sold30Days}
                    </td>

                    {/* Status */}
                    <td className="py-3.5 px-4">
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#24140b]">
                        <span
                          className={`w-2 h-2 rounded-full ${
                            isActive ? "bg-[#15803d]" : "bg-[#dc2626]"
                          }`}
                        />
                        {item.status}
                      </span>
                    </td>

                    {/* Aksi: Detail | Edit */}
                    <td className="py-3.5 px-4 text-center">
                      <div className="inline-flex items-center gap-1.5">
                        <Link
                          href={`/admin/add-on/${item.id}`}
                          className="bg-white hover:bg-neutral-50 border border-[#e5e0db] text-[#24140b] text-xs font-semibold px-4 py-1.5 rounded-none transition-colors"
                        >
                          Detail
                        </Link>
                        <Link
                          href={`/admin/add-on/${item.id}/edit`}
                          className="bg-white hover:bg-neutral-50 border border-[#e5e0db] text-[#24140b] text-xs font-semibold px-4 py-1.5 rounded-none transition-colors"
                        >
                          Edit
                        </Link>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* ============================================================== */}
      {/* 4. ROW 3: PENJUALAN PER MINGGU & STATUS PEMBELIAN              */}
      {/* ============================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-stretch">
        {/* Left Card: Penjualan per minggu (8 cols) */}
        <div className="lg:col-span-8 bg-white border border-[#e5e0db] rounded-none p-4 sm:p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-bold text-[#24140b]">
              Penjualan per minggu
            </h2>
            <span className="text-[11px] text-[#8c827a]">jumlah add-on</span>
          </div>

          <div className="w-full h-[185px]">
            <svg
              viewBox="0 0 540 175"
              className="w-full h-full overflow-visible"
              fill="none"
            >
              {/* Y-axis ticks & gridlines (0, 2, 4, 6) */}
              {[6, 4, 2, 0].map((val) => {
                const y = 144 - (val / 6) * 120;
                return (
                  <g key={val}>
                    <text
                      x="22"
                      y={y + 3}
                      fill="#8c827a"
                      fontSize="9.5"
                      textAnchor="end"
                    >
                      {val}
                    </text>
                    <line
                      x1="34"
                      y1={y}
                      x2="526"
                      y2={y}
                      stroke={val === 0 ? "#d9d2cb" : "#ece7e1"}
                      strokeWidth="1"
                    />
                  </g>
                );
              })}

              {/* 5 Weekly Bars */}
              {primaryAddon.weeklySales.map((bar, idx) => {
                const slotW = (526 - 34) / primaryAddon.weeklySales.length;
                const barW = 54;
                const cx = 34 + slotW * idx + slotW / 2;
                const x = cx - barW / 2;
                const h = (bar.value / 6) * 120;
                const y = 144 - h;

                return (
                  <g key={bar.label}>
                    <text
                      x={cx}
                      y={y - 6}
                      fill="#24140b"
                      fontSize="10"
                      fontWeight="700"
                      textAnchor="middle"
                    >
                      {bar.value}
                    </text>
                    <rect
                      x={x}
                      y={y}
                      width={barW}
                      height={h}
                      fill={bar.highlight ? "#fcb040" : "#ffe3a2"}
                      stroke={bar.highlight ? "#d99228" : "#edd8ac"}
                      strokeWidth="1"
                    />
                    <text
                      x={cx}
                      y="163"
                      fill="#8c827a"
                      fontSize="9.5"
                      textAnchor="middle"
                    >
                      {bar.label}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        {/* Right Card: Status pembelian (4 cols) */}
        <div className="lg:col-span-4 bg-white border border-[#e5e0db] rounded-none p-4 sm:p-5 flex flex-col">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-sm font-bold text-[#24140b]">Status pembelian</h2>
            <span className="text-[11px] text-[#8c827a]">
              {purchaseTotal} pembelian
            </span>
          </div>

          <div className="space-y-5">
            {/* Dibayar */}
            <div>
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="font-bold text-[#24140b]">Dibayar</span>
                <span className="font-bold text-[#24140b]">
                  {primaryAddon.purchaseStatus.paid}
                </span>
              </div>
              <div className="w-full h-2 bg-[#c8c4c0] rounded-none overflow-hidden">
                <div
                  className="h-full bg-[#3c2213] rounded-none"
                  style={{
                    width: `${Math.round(
                      (primaryAddon.purchaseStatus.paid / maxPurchaseStat) * 100
                    )}%`,
                  }}
                />
              </div>
            </div>

            {/* Menunggu */}
            <div>
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="font-bold text-[#24140b]">Menunggu</span>
                <span className="font-bold text-[#24140b]">
                  {primaryAddon.purchaseStatus.pending}
                </span>
              </div>
              <div className="w-full h-2 bg-[#c8c4c0] rounded-none overflow-hidden">
                <div
                  className="h-full bg-[#f5a638] rounded-none"
                  style={{
                    width: `${Math.max(
                      12,
                      Math.round(
                        (primaryAddon.purchaseStatus.pending / maxPurchaseStat) *
                          100
                      )
                    )}%`,
                  }}
                />
              </div>
            </div>

            {/* Gagal */}
            <div>
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="font-bold text-[#24140b]">Gagal</span>
                <span className="font-bold text-[#24140b]">
                  {primaryAddon.purchaseStatus.failed}
                </span>
              </div>
              <div className="w-full h-2 bg-[#c8c4c0] rounded-none overflow-hidden">
                <div
                  className="h-full bg-[#8c8580] rounded-none"
                  style={{
                    width: `${Math.max(
                      6,
                      Math.round(
                        (primaryAddon.purchaseStatus.failed / maxPurchaseStat) *
                          100
                      )
                    )}%`,
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ============================================================== */}
      {/* 5. ROW 4: PEMBELIAN TERBARU TABLE CARD                         */}
      {/* ============================================================== */}
      <div className="bg-white border border-[#e5e0db] rounded-none p-4 sm:p-5">
        <h2 className="text-sm font-bold text-[#24140b] mb-3">
          Pembelian terbaru
        </h2>

        <div className="overflow-x-auto border border-[#e5e0db] rounded-none">
          <table className="w-full border-collapse text-xs">
            <thead>
              <tr className="bg-[#f5a638] text-[#24140b] font-bold text-[11px]">
                <th className="py-2.5 px-4 text-left">Order ID</th>
                <th className="py-2.5 px-4 text-left">Partner</th>
                <th className="py-2.5 px-4 text-left">Invitation</th>
                <th className="py-2.5 px-4 text-left">Nominal</th>
                <th className="py-2.5 px-4 text-left">Status pembayaran</th>
                <th className="py-2.5 px-4 text-left">Tanggal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e5e0db] bg-white text-[#24140b]">
              {primaryAddon.recentPurchases.map((trx) => {
                const isPaid = trx.statusMain === "Dibayar";
                const isPending = trx.statusMain === "Menunggu";
                return (
                  <tr
                    key={trx.orderId}
                    className="hover:bg-[#faf8f5] transition-colors"
                  >
                    <td className="py-3.5 px-4 font-bold text-[#24140b]">
                      {trx.orderId}
                    </td>
                    <td className="py-3.5 px-4 text-[#24140b]">{trx.partner}</td>
                    <td className="py-3.5 px-4 text-[#24140b]">
                      {trx.invitation}
                    </td>
                    <td className="py-3.5 px-4 text-[#24140b]">{trx.nominal}</td>
                    <td className="py-3.5 px-4">
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#24140b]">
                        <span
                          className={`w-2 h-2 rounded-full ${
                            isPaid
                              ? "bg-[#15803d]"
                              : isPending
                              ? "bg-[#f5a638]"
                              : "bg-[#dc2626]"
                          }`}
                        />
                        {trx.statusMain}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-[#24140b]">{trx.date}</td>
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
