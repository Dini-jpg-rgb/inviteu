"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  BackendAddonDTO,
  AdminTransactionDTO,
  AdminRevenueTrendBucketDTO,
  listAdminAddonsApi,
  listAdminTransactionsApi,
  getAdminDashboardSummaryApi,
  formatIDR,
  formatIDRCompact,
  formatDateID,
  mapAdminApiError,
} from "@/lib/admin-api";

interface AddonRowView {
  id: number;
  name: string;
  slug: string;
  shortDesc: string;
  price: number;
  sold30Days: number;
  statusLabel: "Aktif" | "Nonaktif";
}

interface AddonPurchaseRow {
  orderId: string;
  partner: string;
  invitation: string;
  nominal: string;
  statusMain: "Menunggu" | "Dibayar" | "Gagal";
  date: string;
}

function isWithinLast30Days(iso: string): boolean {
  const ts = new Date(iso).getTime();
  if (Number.isNaN(ts)) return false;
  const cutoff = Date.now() - 30 * 24 * 60 * 60 * 1000;
  return ts >= cutoff;
}

function mapTxStatus(status: string): "Menunggu" | "Dibayar" | "Gagal" {
  const s = status.toLowerCase();
  if (s === "paid") return "Dibayar";
  if (s === "pending") return "Menunggu";
  return "Gagal";
}

function countAddonSold30Days(
  addon: BackendAddonDTO,
  transactions: AdminTransactionDTO[]
): number {
  const lowerName = addon.name.trim().toLowerCase();
  let count = 0;
  for (const tx of transactions) {
    if (tx.status.toLowerCase() !== "paid") continue;
    if (!isWithinLast30Days(tx.payment?.paid_at || tx.created_at)) continue;
    for (const item of tx.items || []) {
      if (
        item.item_type === "addon" &&
        (item.item_reference_id === addon.id ||
          item.item_name.trim().toLowerCase() === lowerName)
      ) {
        count += item.quantity || 1;
      }
    }
  }
  return count;
}

export default function AdminAddonManagementPage() {
  const [addons, setAddons] = useState<AddonRowView[]>([]);
  const [totalSold30Days, setTotalSold30Days] = useState(0);
  const [addonRevenue30Days, setAddonRevenue30Days] = useState(0);
  const [weeklySales, setWeeklySales] = useState<
    { label: string; value: number; highlight?: boolean }[]
  >([]);
  const [purchaseStatus, setPurchaseStatus] = useState({
    paid: 0,
    pending: 0,
    failed: 0,
  });
  const [recentPurchases, setRecentPurchases] = useState<AddonPurchaseRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const [addonsRes, txRes, summaryRes] = await Promise.allSettled([
        listAdminAddonsApi(),
        listAdminTransactionsApi({ item_type: "addon", limit: 100 }),
        getAdminDashboardSummaryApi({ group_by: "week", item_type: "addon" }),
      ]);

      if (addonsRes.status === "rejected") {
        throw addonsRes.reason;
      }

      const rawAddons = addonsRes.value;
      const txList = txRes.status === "fulfilled" ? txRes.value.transactions : [];
      const txSummary = txRes.status === "fulfilled" ? txRes.value.summary : null;

      const mappedAddons: AddonRowView[] = rawAddons.map((addon) => ({
        id: addon.id,
        name: addon.name,
        slug: addon.slug,
        shortDesc:
          addon.description?.trim() ||
          `${addon.addon_type} · ${addon.billing_type.replace("_", " ")}`,
        price: Math.round(Number(addon.price) || 0),
        sold30Days: countAddonSold30Days(addon, txList),
        statusLabel:
          addon.status.toLowerCase() === "active" ? "Aktif" : "Nonaktif",
      }));
      setAddons(mappedAddons);

      // Summary metrics (30 hari terakhir)
      if (summaryRes.status === "fulfilled") {
        const fin = summaryRes.value.financial;
        setTotalSold30Days(fin.successful_transactions || 0);
        setAddonRevenue30Days(fin.addon_revenue || 0);

        const trend: AdminRevenueTrendBucketDTO[] = fin.trend || [];
        const maxVal = Math.max(0, ...trend.map((b) => b.transactions_count));
        setWeeklySales(
          trend.map((b) => ({
            label: b.label,
            value: b.transactions_count,
            highlight: maxVal > 0 && b.transactions_count === maxVal,
          }))
        );
      } else {
        const paid30 = txList.filter(
          (tx) =>
            tx.status.toLowerCase() === "paid" &&
            isWithinLast30Days(tx.payment?.paid_at || tx.created_at)
        );
        setTotalSold30Days(paid30.length);
        setAddonRevenue30Days(
          paid30.reduce((sum, tx) => sum + (Number(tx.total) || 0), 0)
        );
        setWeeklySales([]);
      }

      if (txSummary) {
        setPurchaseStatus({
          paid: txSummary.paid_count || 0,
          pending: txSummary.pending_count || 0,
          failed: txSummary.failed_or_expired_count || 0,
        });
      } else {
        setPurchaseStatus({ paid: 0, pending: 0, failed: 0 });
      }

      // Recent addon purchases
      const rows: AddonPurchaseRow[] = txList.slice(0, 10).map((tx) => {
        const addonItem =
          (tx.items || []).find((i) => i.item_type === "addon") || tx.items?.[0];
        const invLabel = addonItem?.invitation_id
          ? `${addonItem.item_name} (Undangan #${addonItem.invitation_id})`
          : addonItem?.item_name || "-";
        return {
          orderId: tx.order_number,
          partner: tx.partner?.name || "Partner",
          invitation: invLabel,
          nominal: formatIDR(tx.total),
          statusMain: mapTxStatus(tx.status),
          date: formatDateID(tx.created_at),
        };
      });
      setRecentPurchases(rows);
    } catch (err) {
      setErrorMsg(mapAdminApiError(err, "Gagal memuat daftar add-on dari server."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const activeCount = addons.filter((a) => a.statusLabel === "Aktif").length;
  const purchaseTotal =
    purchaseStatus.paid + purchaseStatus.pending + purchaseStatus.failed;
  const maxPurchaseStat = Math.max(
    purchaseStatus.paid,
    purchaseStatus.pending,
    purchaseStatus.failed,
    1
  );

  // Dynamic Y-axis scale for weekly sales chart
  const maxBarValue = Math.max(0, ...weeklySales.map((b) => b.value));
  const yAxisMax = Math.max(6, Math.ceil(maxBarValue / 3) * 3);
  const yAxisTicks = [
    yAxisMax,
    Math.round((yAxisMax * 2) / 3),
    Math.round(yAxisMax / 3),
    0,
  ];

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

      {/* Error banner */}
      {errorMsg && (
        <div className="bg-[#fef2f2] border border-[#fecaca] rounded-none px-4 py-3 flex items-center justify-between gap-3 text-xs text-[#991b1b]">
          <span>{errorMsg}</span>
          <button
            type="button"
            onClick={() => void loadData()}
            className="bg-white border border-[#fecaca] px-3 py-1 font-bold text-[#991b1b] hover:bg-[#fee2e2] rounded-none cursor-pointer shrink-0"
          >
            Coba lagi
          </button>
        </div>
      )}

      {/* ============================================================== */}
      {/* 2. ROW 1: 4 METRIC SUMMARY CARDS (KOTAK / SHARP)               */}
      {/* ============================================================== */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="bg-white border border-[#e5e0db] rounded-none p-4 flex flex-col justify-between">
          <span className="text-xs text-neutral-500 font-medium block">Total add-on</span>
          <div className="text-2xl sm:text-3xl font-extrabold text-[#24140b] mt-1 tracking-tight whitespace-nowrap">
            {loading ? "..." : addons.length}
          </div>
        </div>

        <div className="bg-white border border-[#e5e0db] rounded-none p-4 flex flex-col justify-between">
          <span className="text-xs text-neutral-500 font-medium block">Add-on aktif</span>
          <div className="text-2xl sm:text-3xl font-extrabold text-[#24140b] mt-1 tracking-tight whitespace-nowrap">
            {loading ? "..." : activeCount}
          </div>
        </div>

        <div className="bg-white border border-[#e5e0db] rounded-none p-4 flex flex-col justify-between">
          <span className="text-xs text-neutral-500 font-medium block">
            Terjual (30 hari)
          </span>
          <div className="text-2xl sm:text-3xl font-extrabold text-[#24140b] mt-1 tracking-tight whitespace-nowrap">
            {loading ? "..." : totalSold30Days}
          </div>
        </div>

        <div className="bg-white border border-[#e5e0db] rounded-none p-4 flex flex-col justify-between">
          <span className="text-xs text-neutral-500 font-medium block">
            Pendapatan add-on
          </span>
          <div className="mt-1">
            <div className="text-2xl sm:text-3xl font-extrabold text-[#24140b] tracking-tight whitespace-nowrap">
              {loading ? "..." : formatIDRCompact(addonRevenue30Days)}
            </div>
            <span className="text-[10px] text-[#8c827a] font-normal block mt-0.5 whitespace-nowrap">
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
              {loading ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-xs text-neutral-400">
                    Memuat daftar add-on dari server...
                  </td>
                </tr>
              ) : addons.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-xs text-neutral-400">
                    Belum ada add-on aktif yang terdaftar di server.
                  </td>
                </tr>
              ) : (
                addons.map((item) => {
                  const isActive = item.statusLabel === "Aktif";
                  return (
                    <tr
                      key={item.id}
                      className="hover:bg-[#faf8f5] transition-colors"
                    >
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

                      <td className="py-3.5 px-4 font-medium text-[#24140b]">
                        {formatIDR(item.price)}
                      </td>

                      <td className="py-3.5 px-4 font-medium text-[#24140b]">
                        {item.sold30Days}
                      </td>

                      <td className="py-3.5 px-4">
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#24140b]">
                          <span
                            className={`w-2 h-2 rounded-full ${
                              isActive ? "bg-[#15803d]" : "bg-[#dc2626]"
                            }`}
                          />
                          {item.statusLabel}
                        </span>
                      </td>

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
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ============================================================== */}
      {/* 4. ROW 3: PENJUALAN PER MINGGU & STATUS PEMBELIAN              */}
      {/* ============================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-stretch">
        {/* Left Card: Penjualan per minggu */}
        <div className="lg:col-span-8 bg-white border border-[#e5e0db] rounded-none p-4 sm:p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-bold text-[#24140b]">
              Penjualan per minggu
            </h2>
            <span className="text-[11px] text-[#8c827a]">jumlah add-on</span>
          </div>

          {weeklySales.length === 0 ? (
            <div className="w-full h-[185px] flex items-center justify-center text-xs text-[#8c827a] border border-dashed border-[#e5e0db]">
              {loading
                ? "Memuat grafik penjualan add-on..."
                : "Belum ada transaksi add-on pada 30 hari terakhir."}
            </div>
          ) : (
            <div className="w-full h-[185px]">
              <svg
                viewBox="0 0 540 175"
                className="w-full h-full overflow-visible"
                fill="none"
              >
                {yAxisTicks.map((val) => {
                  const y = 144 - (val / yAxisMax) * 120;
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

                {weeklySales.map((bar, idx) => {
                  const slotW = (526 - 34) / weeklySales.length;
                  const barW = Math.min(54, Math.max(24, slotW * 0.55));
                  const cx = 34 + slotW * idx + slotW / 2;
                  const x = cx - barW / 2;
                  const h = (bar.value / yAxisMax) * 120;
                  const y = 144 - h;

                  return (
                    <g key={`${bar.label}-${idx}`}>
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
                        height={Math.max(0, h)}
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
          )}
        </div>

        {/* Right Card: Status pembelian */}
        <div className="lg:col-span-4 bg-white border border-[#e5e0db] rounded-none p-4 sm:p-5 flex flex-col">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-sm font-bold text-[#24140b]">Status pembelian</h2>
            <span className="text-[11px] text-[#8c827a]">
              {purchaseTotal} pembelian
            </span>
          </div>

          <div className="space-y-5">
            <div>
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="font-bold text-[#24140b]">Dibayar</span>
                <span className="font-bold text-[#24140b]">
                  {purchaseStatus.paid}
                </span>
              </div>
              <div className="w-full h-2 bg-[#c8c4c0] rounded-none overflow-hidden">
                <div
                  className="h-full bg-[#3c2213] rounded-none transition-all"
                  style={{
                    width: `${
                      purchaseStatus.paid > 0
                        ? Math.round((purchaseStatus.paid / maxPurchaseStat) * 100)
                        : 0
                    }%`,
                  }}
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="font-bold text-[#24140b]">Menunggu</span>
                <span className="font-bold text-[#24140b]">
                  {purchaseStatus.pending}
                </span>
              </div>
              <div className="w-full h-2 bg-[#c8c4c0] rounded-none overflow-hidden">
                <div
                  className="h-full bg-[#f5a638] rounded-none transition-all"
                  style={{
                    width: `${
                      purchaseStatus.pending > 0
                        ? Math.round(
                            (purchaseStatus.pending / maxPurchaseStat) * 100
                          )
                        : 0
                    }%`,
                  }}
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="font-bold text-[#24140b]">Gagal</span>
                <span className="font-bold text-[#24140b]">
                  {purchaseStatus.failed}
                </span>
              </div>
              <div className="w-full h-2 bg-[#c8c4c0] rounded-none overflow-hidden">
                <div
                  className="h-full bg-[#8c8580] rounded-none transition-all"
                  style={{
                    width: `${
                      purchaseStatus.failed > 0
                        ? Math.round(
                            (purchaseStatus.failed / maxPurchaseStat) * 100
                          )
                        : 0
                    }%`,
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
                <th className="py-2.5 px-4 text-left">Add-on / Invitation</th>
                <th className="py-2.5 px-4 text-left">Nominal</th>
                <th className="py-2.5 px-4 text-left">Status pembayaran</th>
                <th className="py-2.5 px-4 text-left">Tanggal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e5e0db] bg-white text-[#24140b]">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-xs text-neutral-400">
                    Memuat transaksi add-on terbaru...
                  </td>
                </tr>
              ) : recentPurchases.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-xs text-neutral-400">
                    Belum ada transaksi add-on yang tercatat.
                  </td>
                </tr>
              ) : (
                recentPurchases.map((trx) => {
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
                      <td className="py-3.5 px-4 text-[#24140b]">
                        {trx.partner}
                      </td>
                      <td className="py-3.5 px-4 text-[#24140b]">
                        {trx.invitation}
                      </td>
                      <td className="py-3.5 px-4 text-[#24140b]">
                        {trx.nominal}
                      </td>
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
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
