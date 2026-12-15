"use client";

import React, { useState, useEffect, useRef, useMemo, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AdminCalendarFilter } from "../components/AdminCalendarFilter";
import { DateRangeSelection } from "./calendarData";
import {
  AdminDashboardSummaryDTO,
  AdminTransactionDTO,
  AdminTransactionsResponseDTO,
  getAdminDashboardSummaryApi,
  listAdminTransactionsApi,
  formatIDR,
  formatIDRCompact,
  formatDateID,
  toISODateLocal,
  mapAdminApiError,
} from "@/lib/admin-api";

// Stable static fallback for SSR so Node & Safari never mismatch on hydration.
const SSR_SAFE_RANGE: DateRangeSelection = {
  mode: "date",
  start: new Date(2026, 10, 1),
  end: new Date(2026, 10, 30),
};

function makeLocalLast30DaysRange(): DateRangeSelection {
  const now = new Date();
  const end = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const start = new Date(end);
  start.setDate(start.getDate() - 29);
  return { mode: "date", start, end };
}

function getDateBounds(sel: DateRangeSelection): {
  startISO: string;
  endISO: string;
  groupBy: "day" | "week" | "month";
} {
  let startDate: Date;
  let endDate: Date;

  if (sel.mode === "year") {
    const y1 = Math.min(sel.start.getFullYear(), sel.end.getFullYear());
    const y2 = Math.max(sel.start.getFullYear(), sel.end.getFullYear());
    startDate = new Date(y1, 0, 1);
    endDate = new Date(y2, 11, 31);
  } else if (sel.mode === "month") {
    const a = new Date(sel.start.getFullYear(), sel.start.getMonth(), 1);
    const b = new Date(sel.end.getFullYear(), sel.end.getMonth(), 1);
    const first = a <= b ? a : b;
    const last = a <= b ? b : a;
    startDate = first;
    endDate = new Date(last.getFullYear(), last.getMonth() + 1, 0);
  } else {
    const a = new Date(
      sel.start.getFullYear(),
      sel.start.getMonth(),
      sel.start.getDate()
    );
    const b = new Date(
      sel.end.getFullYear(),
      sel.end.getMonth(),
      sel.end.getDate()
    );
    startDate = a <= b ? a : b;
    endDate = a <= b ? b : a;
  }

  const daySpan = Math.max(
    1,
    Math.round((endDate.getTime() - startDate.getTime()) / 86400000) + 1
  );
  const groupBy: "day" | "week" | "month" =
    daySpan <= 14 ? "day" : daySpan <= 90 ? "week" : "month";

  return {
    startISO: toISODateLocal(startDate),
    endISO: toISODateLocal(endDate),
    groupBy,
  };
}

function buildSmoothPath(points: { x: number; y: number }[]): string {
  if (points.length === 0) return "";
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
  let d = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[Math.max(0, i - 1)];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[Math.min(points.length - 1, i + 2)];

    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;

    d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }
  return d;
}

function niceYMax(raw: number): number {
  if (raw <= 100_000) return 100_000;
  if (raw <= 250_000) return 250_000;
  if (raw <= 500_000) return 500_000;
  if (raw <= 1_000_000) return 1_000_000;
  if (raw <= 2_000_000) return 2_000_000;
  if (raw <= 5_000_000) return 5_000_000;
  if (raw <= 10_000_000) return 10_000_000;
  return Math.ceil(raw / 5_000_000) * 5_000_000;
}

function formatYTickLabel(val: number): string {
  if (val === 0) return "0";
  if (val >= 1_000_000) {
    return `${(val / 1_000_000).toFixed(1).replace(/\.0$/, "").replace(".", ",")} jt`;
  }
  if (val >= 1_000) {
    return `${Math.round(val / 1_000)} rb`;
  }
  return String(val);
}

interface DashboardNotifItem {
  id: string;
  type: "payment" | "template";
  title: string;
  subtitle: string;
  badgeText: string;
  time: string;
  targetUrl: string;
}

export default function AdminDashboardPage() {
  const router = useRouter();

  const [mounted, setMounted] = useState(false);
  const [defaultRange, setDefaultRange] = useState<DateRangeSelection>(SSR_SAFE_RANGE);
  const [appliedRange, setAppliedRange] = useState<DateRangeSelection>(SSR_SAFE_RANGE);

  const [summary, setSummary] = useState<AdminDashboardSummaryDTO | null>(null);
  const [txResponse, setTxResponse] = useState<AdminTransactionsResponseDTO | null>(null);
  const [recentOrders, setRecentOrders] = useState<AdminTransactionDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Interactive draggable marker state for Pendapatan line chart
  const [activePointIndex, setActivePointIndex] = useState<number>(0);
  const [isDraggingChart, setIsDraggingChart] = useState<boolean>(false);
  const chartSvgRef = useRef<SVGSVGElement>(null);

  // Notification popover state
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [readNotifIds, setReadNotifIds] = useState<string[]>([]);
  const notifRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const local30 = makeLocalLast30DaysRange();
    setDefaultRange(local30);
    setAppliedRange(local30);
    setMounted(true);
  }, []);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setIsNotifOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const loadDashboard = useCallback(async () => {
    if (!mounted) return;
    setLoading(true);
    setErrorMsg(null);
    try {
      const { startISO, endISO, groupBy } = getDateBounds(appliedRange);
      const [summaryRes, periodTxRes, latestTxRes] = await Promise.allSettled([
        getAdminDashboardSummaryApi({
          start_date: startISO,
          end_date: endISO,
          group_by: groupBy,
        }),
        listAdminTransactionsApi({
          page: 1,
          limit: 100,
          start_date: startISO,
          end_date: endISO,
        }),
        listAdminTransactionsApi({
          page: 1,
          limit: 6,
        }),
      ]);

      if (summaryRes.status === "rejected" && periodTxRes.status === "rejected") {
        throw summaryRes.reason;
      }

      if (summaryRes.status === "fulfilled") {
        setSummary(summaryRes.value);
      }
      if (periodTxRes.status === "fulfilled") {
        setTxResponse(periodTxRes.value);
      }
      if (latestTxRes.status === "fulfilled") {
        setRecentOrders(latestTxRes.value.transactions);
      }
    } catch (err) {
      setErrorMsg(
        mapAdminApiError(err, "Gagal memuat ringkasan dashboard dari server.")
      );
    } finally {
      setLoading(false);
    }
  }, [mounted, appliedRange]);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  // Derived real metrics
  const ops = summary?.operational;
  const fin = summary?.financial;

  const partnerAktif = ops?.active_partners ?? 0;
  const partnerNonaktif = ops?.inactive_partners ?? 0;

  const txSummary = txResponse?.summary;
  const statusDibuat = txSummary?.total_matching ?? 0;
  const statusBerhasil = fin?.successful_transactions ?? txSummary?.paid_count ?? 0;
  const statusMenunggu = txSummary?.pending_count ?? 0;
  const statusGagal = txSummary?.failed_or_expired_count ?? 0;

  const totalRevenue = fin?.total_revenue ?? 0;

  // Quota / Invitations gauge
  const invPublished = ops?.published_invitations ?? 0;
  const invExpired = ops?.expired_invitations ?? 0;
  const invTotal = ops?.total_invitations ?? 0;
  const quotaPct =
    invTotal > 0 ? Math.round((invPublished / invTotal) * 100) : 0;

  // Tier breakdown for Donut & Sumber Pendapatan & Partner per package
  const tierBreakdown = useMemo(() => {
    const tiers = fin?.tier_breakdown || [];
    const t1 = tiers.find((t) => t.tier === 1) || {
      tier: 1,
      label: "Tier 1",
      transactions_count: 0,
      total_revenue: 0,
    };
    const t2 = tiers.find((t) => t.tier === 2) || {
      tier: 2,
      label: "Tier 2",
      transactions_count: 0,
      total_revenue: 0,
    };
    const t3 = tiers.find((t) => t.tier === 3) || {
      tier: 3,
      label: "Tier 3",
      transactions_count: 0,
      total_revenue: 0,
    };
    const totalPkgCount =
      t1.transactions_count + t2.transactions_count + t3.transactions_count;
    const pctOf = (n: number, denom: number) =>
      denom > 0 ? Math.round((n / denom) * 100) : 0;

    const addonRev = fin?.addon_revenue ?? 0;
    const revDenom = t1.total_revenue + t2.total_revenue + t3.total_revenue + addonRev;

    return {
      totalPkgCount,
      t1Count: t1.transactions_count,
      t2Count: t2.transactions_count,
      t3Count: t3.transactions_count,
      t1Pct: pctOf(t1.transactions_count, totalPkgCount),
      t2Pct: pctOf(t2.transactions_count, totalPkgCount),
      t3Pct: pctOf(t3.transactions_count, totalPkgCount),
      t1RevPct: pctOf(t1.total_revenue, revDenom),
      t2RevPct: pctOf(t2.total_revenue, revDenom),
      t3RevPct: pctOf(t3.total_revenue, revDenom),
      addonRevPct: pctOf(addonRev, revDenom),
    };
  }, [fin]);

  // Real Revenue Trend Chart points
  const revenueSeries = useMemo(() => {
    const trend = fin?.trend || [];
    const points = trend.map((b) => ({
      date: b.label,
      tooltipLabel: b.label,
      packageVal: b.package_revenue,
      addonVal: b.addon_revenue,
    }));
    const maxVal = Math.max(
      0,
      ...points.map((p) => Math.max(p.packageVal, p.addonVal))
    );
    const yMax = niceYMax(maxVal * 1.15);
    const yTicks = [1, 0.75, 0.5, 0.25, 0].map((r) => {
      const val = Math.round(yMax * r);
      return { value: val, label: formatYTickLabel(val) };
    });
    return { points, yMax, yTicks };
  }, [fin]);

  useEffect(() => {
    if (revenueSeries.points.length === 0) {
      setActivePointIndex(0);
      return;
    }
    let peak = 0;
    for (let i = 1; i < revenueSeries.points.length; i++) {
      const curr =
        revenueSeries.points[i].packageVal + revenueSeries.points[i].addonVal;
      const best =
        revenueSeries.points[peak].packageVal +
        revenueSeries.points[peak].addonVal;
      if (curr > best) peak = i;
    }
    setActivePointIndex(peak);
  }, [revenueSeries]);

  // Actionable Notifications & "Perlu perhatian" derived from real DB state
  const liveAlerts = useMemo<DashboardNotifItem[]>(() => {
    const list: DashboardNotifItem[] = [];
    if ((ops?.pending_template_approvals ?? 0) > 0) {
      list.push({
        id: "pending-templates",
        type: "template",
        title: `${ops?.pending_template_approvals} template menunggu review`,
        subtitle: "Periksa template yang dikirim oleh Designer.",
        badgeText: "Review",
        time: "Terkini",
        targetUrl: "/admin/templates?tab=pending_review",
      });
    }
    if ((ops?.pending_orders ?? 0) > 0) {
      list.push({
        id: "pending-orders",
        type: "payment",
        title: `${ops?.pending_orders} transaksi masih menunggu pembayaran`,
        subtitle: "Pantau status pembayaran di Transaction Monitoring.",
        badgeText: "Pending",
        time: "Terkini",
        targetUrl: "/admin/transactions",
      });
    }
    for (const tx of recentOrders.slice(0, 3)) {
      if (tx.status.toLowerCase() === "pending") {
        list.push({
          id: `order-${tx.id}`,
          type: "payment",
          title: `${tx.order_number} belum dibayar`,
          subtitle: `${tx.partner?.name || "Partner"} · ${formatIDR(tx.total)}`,
          badgeText: "Menunggu",
          time: formatDateID(tx.created_at),
          targetUrl: `/admin/transactions?id=${tx.order_number}`,
        });
      }
    }
    if (partnerNonaktif > 0) {
      list.push({
        id: "inactive-partners",
        type: "template",
        title: `${partnerNonaktif} akun Partner berstatus nonaktif`,
        subtitle: "Cek daftar pengguna di User Management.",
        badgeText: "Partner",
        time: "Terkini",
        targetUrl: "/admin/user-management",
      });
    }
    return list;
  }, [ops, recentOrders, partnerNonaktif]);

  const unreadCount = liveAlerts.filter(
    (a) => !readNotifIds.includes(a.id)
  ).length;

  // Chart SVG math
  const svgW = 540;
  const svgH = 175;
  const plotLeft = 46;
  const plotRight = 526;
  const plotTop = 18;
  const plotBottom = 152;
  const plotWidth = plotRight - plotLeft;
  const plotHeight = plotBottom - plotTop;

  const pointsCount = revenueSeries.points.length;
  const safeIndex = Math.min(activePointIndex, Math.max(0, pointsCount - 1));

  const chartCoords = revenueSeries.points.map((pt, idx) => {
    const x =
      pointsCount > 1
        ? plotLeft + (idx / (pointsCount - 1)) * plotWidth
        : plotLeft + plotWidth / 2;
    const pkgY =
      plotBottom - Math.min(1, pt.packageVal / revenueSeries.yMax) * plotHeight;
    const addonY =
      plotBottom - Math.min(1, pt.addonVal / revenueSeries.yMax) * plotHeight;
    return { ...pt, x, pkgY, addonY };
  });

  const packagePath = buildSmoothPath(
    chartCoords.map((p) => ({ x: p.x, y: p.pkgY }))
  );
  const addonPath = buildSmoothPath(
    chartCoords.map((p) => ({ x: p.x, y: p.addonY }))
  );
  const activePoint = chartCoords[safeIndex];

  const updatePointFromClientX = (clientX: number) => {
    const svg = chartSvgRef.current;
    if (!svg || pointsCount <= 1) return;
    const rect = svg.getBoundingClientRect();
    if (rect.width <= 0) return;
    const svgX = ((clientX - rect.left) / rect.width) * svgW;
    const clampedX = Math.max(plotLeft, Math.min(plotRight, svgX));
    const ratio = (clampedX - plotLeft) / plotWidth;
    const nearestIdx = Math.round(ratio * (pointsCount - 1));
    setActivePointIndex(Math.max(0, Math.min(pointsCount - 1, nearestIdx)));
  };

  const handleChartPointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDraggingChart(true);
    updatePointFromClientX(e.clientX);
  };

  const handleChartPointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!isDraggingChart) return;
    updatePointFromClientX(e.clientX);
  };

  const handleChartPointerUp = (e: React.PointerEvent<SVGSVGElement>) => {
    if (isDraggingChart) {
      setIsDraggingChart(false);
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // ignore
      }
    }
  };

  const tooltipLeftPct = activePoint ? (activePoint.x / svgW) * 100 : 50;
  const tooltipTopPct = activePoint
    ? Math.max(2, Math.min(56, (activePoint.pkgY / svgH) * 100 - 10))
    : 20;
  const alignRight = tooltipLeftPct > 68;

  // Gauge arc
  const gaugeCircumference = 188.4;
  const gaugeDashOffset =
    gaugeCircumference * (1 - Math.min(100, Math.max(0, quotaPct)) / 100);

  // Donut chart
  const donutC = 2 * Math.PI * 38;
  const proLen = (tierBreakdown.t3Pct / 100) * donutC;
  const mediumLen = (tierBreakdown.t2Pct / 100) * donutC;
  const basicLen = (tierBreakdown.t1Pct / 100) * donutC;

  // Status transaksi bar heights
  const maxStatusVal = Math.max(1, statusDibuat, statusBerhasil, statusMenunggu, statusGagal);
  const barHeightPct = (val: number) =>
    val > 0 ? Math.max(12, Math.round((val / maxStatusVal) * 95)) : 4;

  return (
    <div className="space-y-3.5 max-w-[1400px] mx-auto select-none pb-8 text-[#24140b]">
      {/* ============================================================== */}
      {/* 1. TOP HEADER                                                  */}
      {/* ============================================================== */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-0.5 pb-0.5">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#24140b] tracking-tight">
            Dashboard
          </h1>
        </div>

        <div className="flex items-center gap-2.5 self-start sm:self-auto flex-wrap">
          {/* Notification Bell Button */}
          <div className="relative" ref={notifRef}>
            <button
              type="button"
              onClick={() => setIsNotifOpen((prev) => !prev)}
              aria-label="Buka Notifikasi Admin"
              title="Notifikasi Aktivitas"
              className={`relative w-9 h-9 rounded-full border flex items-center justify-center transition-colors cursor-pointer ${
                isNotifOpen
                  ? "bg-[#faf6f0] border-[#3b2111] text-[#24140b]"
                  : "bg-white border-[#e5dcd0] text-[#24140b] hover:bg-[#faf6f0]"
              }`}
            >
              <svg
                className="w-4 h-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={1.9}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
                />
              </svg>

              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#f5a638] text-[#24140b] text-[10px] font-extrabold flex items-center justify-center border-2 border-[#fbf8f3] leading-none">
                  {unreadCount > 9 ? "9+" : unreadCount}
                </span>
              )}
            </button>

            {isNotifOpen && (
              <div className="absolute right-0 mt-2 w-[330px] sm:w-[375px] bg-white border border-[#e6ddd1] rounded-[4px] shadow-xl z-50 overflow-hidden animate-fadeIn text-left">
                <div className="px-4 py-3 flex items-center justify-between gap-2 border-b border-[#efe7dc] bg-white">
                  <h3 className="text-sm font-bold text-[#24140b]">Notifikasi</h3>
                  <button
                    type="button"
                    onClick={() => setReadNotifIds(liveAlerts.map((a) => a.id))}
                    disabled={unreadCount === 0}
                    className={`text-[11px] font-medium underline underline-offset-2 transition-colors ${
                      unreadCount === 0
                        ? "text-[#b5aba1] cursor-default no-underline"
                        : "text-[#5e544d] hover:text-[#24140b] cursor-pointer"
                    }`}
                  >
                    Tandai semua dibaca
                  </button>
                </div>

                <div className="max-h-[380px] overflow-y-auto">
                  {liveAlerts.length === 0 ? (
                    <div className="px-4 py-10 text-center">
                      <p className="text-xs font-semibold text-[#24140b]">
                        Tidak ada notifikasi saat ini
                      </p>
                      <p className="text-[11px] text-[#8c827a] mt-1">
                        Semua operasional dan pembayaran dalam kondisi terkendali.
                      </p>
                    </div>
                  ) : (
                    liveAlerts.map((notif) => {
                      const isUnread = !readNotifIds.includes(notif.id);
                      const isPayment = notif.type === "payment";
                      return (
                        <button
                          key={notif.id}
                          type="button"
                          onClick={() => {
                            setReadNotifIds((prev) =>
                              prev.includes(notif.id) ? prev : [...prev, notif.id]
                            );
                            setIsNotifOpen(false);
                            router.push(notif.targetUrl);
                          }}
                          className={`w-full text-left px-4 py-3 flex items-start gap-3 transition-colors cursor-pointer border-b border-[#f0e8de] last:border-b-0 ${
                            isUnread
                              ? "bg-[#fffaf2] hover:bg-[#fef4e4] border-l-[3px] border-l-[#f5a638]"
                              : "bg-white hover:bg-[#fdfbf8] border-l-[3px] border-l-transparent"
                          }`}
                        >
                          <div
                            className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                              isPayment
                                ? "bg-[#e3f4e8] text-[#1f7a3f]"
                                : "bg-[#fcebd0] text-[#b46a14]"
                            }`}
                          >
                            <span className="text-xs font-bold">
                              {isPayment ? "Rp" : "!"}
                            </span>
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-start justify-between gap-2">
                              <p className="text-xs font-bold text-[#24140b] leading-snug">
                                {notif.title}
                              </p>
                              <span
                                className={`text-[10px] font-semibold px-2 py-0.5 rounded-[4px] shrink-0 ${
                                  isPayment
                                    ? "bg-[#e3f4e8] text-[#1f7a3f]"
                                    : "bg-[#fce8bf] text-[#7a4f0a]"
                                }`}
                              >
                                {notif.badgeText}
                              </span>
                            </div>
                            <p className="text-[11px] text-[#6d6259] leading-snug mt-0.5">
                              {notif.subtitle}
                            </p>
                            <span className="text-[10px] text-[#9a8f85] block mt-1">
                              {notif.time}
                            </span>
                          </div>
                        </button>
                      );
                    })
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Unified Calendar Filter */}
          <AdminCalendarFilter
            key={mounted ? "dash-cal-ready" : "dash-cal-ssr"}
            value={appliedRange}
            defaultValue={defaultRange}
            onChange={(next) => setAppliedRange(next)}
            align="right"
            showIcon={true}
          />
        </div>
      </div>

      {/* Error banner */}
      {errorMsg && (
        <div className="bg-[#fef2f2] border border-[#fecaca] rounded-none px-4 py-3 flex items-center justify-between gap-3 text-xs text-[#991b1b]">
          <span>{errorMsg}</span>
          <button
            type="button"
            onClick={() => void loadDashboard()}
            className="bg-white border border-[#fecaca] px-3 py-1 font-bold text-[#991b1b] hover:bg-[#fee2e2] rounded-none cursor-pointer shrink-0"
          >
            Coba lagi
          </button>
        </div>
      )}

      {/* ============================================================== */}
      {/* 2. MAIN GRID (LEFT 8 COLS / RIGHT 4 COLS)                      */}
      {/* ============================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 sm:gap-4 items-start">
        {/* LEFT COLUMN */}
        <div className="lg:col-span-8 space-y-3.5 sm:space-y-4">
          {/* ROW 1: 3 METRIC SUMMARY CARDS */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div className="bg-white rounded-none border border-[#e5e0db] p-3.5 sm:p-4 shadow-none flex flex-col justify-between">
              <div>
                <span className="text-xs text-neutral-500 font-medium block">
                  Partner aktif
                </span>
                <div className="text-2xl sm:text-3xl font-extrabold text-[#24140b] mt-0.5 tracking-tight">
                  {loading ? "..." : partnerAktif}
                </div>
              </div>
              <span className="text-[11px] text-neutral-400 font-normal mt-1 block">
                {partnerNonaktif} nonaktif
              </span>
            </div>

            <div className="bg-white rounded-none border border-[#e5e0db] p-3.5 sm:p-4 shadow-none flex flex-col justify-between">
              <div>
                <span className="text-xs text-neutral-500 font-medium block">
                  Transaksi berhasil
                </span>
                <div className="text-2xl sm:text-3xl font-extrabold text-[#24140b] mt-0.5 tracking-tight">
                  {loading ? "..." : statusBerhasil}
                </div>
              </div>
              <span className="text-[11px] text-neutral-400 font-normal mt-1 block">
                dari {statusDibuat} transaksi di periode ini
              </span>
            </div>

            <div className="bg-white rounded-none border border-[#e5e0db] p-3.5 sm:p-4 shadow-none flex flex-col justify-between">
              <div>
                <span className="text-xs text-neutral-500 font-medium block">
                  Pendapatan tercatat
                </span>
                <div className="text-2xl sm:text-3xl font-extrabold text-[#24140b] mt-0.5 tracking-tight">
                  {loading ? "..." : formatIDRCompact(totalRevenue)}
                </div>
              </div>
              <span className="text-[11px] text-neutral-400 font-normal mt-1 block">
                package dan add-on
              </span>
            </div>
          </div>

          {/* ROW 2: PENDAPATAN LINE CHART & PEMAKAIAN QUOTA GAUGE */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5 sm:gap-4 items-stretch">
            <div className="md:col-span-8 bg-white rounded-none border border-[#e5e0db] p-4 shadow-none flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-[#24140b]">Pendapatan</h3>
                  <span className="text-[10px] text-neutral-400 font-normal">
                    Geser titik untuk lihat detail
                  </span>
                </div>
                <div className="flex items-center gap-3.5 mt-1.5">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-none bg-[#24140b]" />
                    <span className="text-[11px] text-neutral-500 font-medium">
                      Package
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-none bg-[#f5a638]" />
                    <span className="text-[11px] text-neutral-500 font-medium">
                      Add-on
                    </span>
                  </div>
                </div>
              </div>

              {chartCoords.length === 0 ? (
                <div className="w-full h-[180px] mt-2 flex items-center justify-center text-xs text-neutral-400 border border-dashed border-[#e5e0db]">
                  {loading
                    ? "Memuat grafik pendapatan..."
                    : "Belum ada transaksi lunas pada rentang tanggal ini."}
                </div>
              ) : (
                <div className="relative w-full h-[180px] mt-2 touch-none">
                  <svg
                    ref={chartSvgRef}
                    viewBox={`0 0 ${svgW} ${svgH}`}
                    className={`w-full h-full overflow-visible ${
                      isDraggingChart ? "cursor-grabbing" : "cursor-grab"
                    }`}
                    fill="none"
                    onPointerDown={handleChartPointerDown}
                    onPointerMove={handleChartPointerMove}
                    onPointerUp={handleChartPointerUp}
                    onPointerCancel={handleChartPointerUp}
                  >
                    {revenueSeries.yTicks.map((tick, idx) => {
                      const yPos =
                        plotBottom - (tick.value / revenueSeries.yMax) * plotHeight;
                      const isBase = tick.value === 0;
                      return (
                        <g key={idx}>
                          <text
                            x="4"
                            y={yPos + 3}
                            fill="#a3a3a3"
                            fontSize="9.5"
                            fontWeight="500"
                          >
                            {tick.label}
                          </text>
                          <line
                            x1="42"
                            y1={yPos}
                            x2={svgW - 6}
                            y2={yPos}
                            stroke={isBase ? "#e5dcd3" : "#f5efe9"}
                            strokeWidth="1"
                            strokeDasharray={isBase ? undefined : "3 3"}
                          />
                        </g>
                      );
                    })}

                    {activePoint && (
                      <line
                        x1={activePoint.x}
                        y1={plotTop}
                        x2={activePoint.x}
                        y2={plotBottom}
                        stroke="#d6c8bb"
                        strokeWidth="1.2"
                        strokeDasharray="2 2"
                      />
                    )}

                    <path
                      d={addonPath}
                      stroke="#f5a638"
                      strokeWidth="1.8"
                      strokeDasharray="3 2.5"
                      strokeLinecap="round"
                    />
                    <path
                      d={packagePath}
                      stroke="#24140b"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />

                    {activePoint && (
                      <>
                        <circle
                          cx={activePoint.x}
                          cy={activePoint.addonY}
                          r="3.2"
                          fill="#ffffff"
                          stroke="#f5a638"
                          strokeWidth="2"
                        />
                        <circle
                          cx={activePoint.x}
                          cy={activePoint.pkgY}
                          r={isDraggingChart ? "10.5" : "8.5"}
                          fill="#24140b"
                          fillOpacity={isDraggingChart ? "0.14" : "0.08"}
                        />
                        <circle
                          cx={activePoint.x}
                          cy={activePoint.pkgY}
                          r="5"
                          fill="#ffffff"
                          stroke="#24140b"
                          strokeWidth="2.5"
                        />
                      </>
                    )}

                    {chartCoords.map((pt, idx) => {
                      const isSelected = idx === safeIndex;
                      const step =
                        pointsCount > 10 ? Math.ceil(pointsCount / 7) : 1;
                      if (idx % step !== 0 && !isSelected) return null;
                      return (
                        <text
                          key={`${pt.date}-${idx}`}
                          x={pt.x}
                          y="168"
                          fill={isSelected ? "#24140b" : "#a3a3a3"}
                          fontSize={pointsCount > 8 ? "8" : "9"}
                          fontWeight={isSelected ? "700" : "500"}
                          textAnchor="middle"
                          className="cursor-pointer"
                          onClick={(e) => {
                            e.stopPropagation();
                            setActivePointIndex(idx);
                          }}
                        >
                          {pt.date}
                        </text>
                      );
                    })}
                  </svg>

                  {activePoint && (
                    <div
                      className="absolute bg-white border border-[#e5e0db] rounded-none px-2.5 py-1 shadow-2xs pointer-events-none transition-[left,top] duration-75"
                      style={{
                        left: alignRight
                          ? `calc(${tooltipLeftPct}% - 10px)`
                          : `calc(${tooltipLeftPct}% + 10px)`,
                        top: `${tooltipTopPct}%`,
                        transform: alignRight ? "translateX(-100%)" : "none",
                      }}
                    >
                      <span className="text-[9px] text-neutral-400 block leading-tight whitespace-nowrap">
                        {activePoint.tooltipLabel}
                      </span>
                      <span className="text-[11px] font-bold text-[#24140b] block leading-tight whitespace-nowrap">
                        Pkg: {formatIDR(activePoint.packageVal)}
                      </span>
                      <span className="text-[9px] text-[#b45309] font-medium block leading-tight whitespace-nowrap mt-0.5">
                        Add-on: {formatIDR(activePoint.addonVal)}
                      </span>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Right Card: Pemakaian quota (Invitations status) */}
            <div className="md:col-span-4 bg-white rounded-none border border-[#e5e0db] p-4 shadow-none flex flex-col justify-between">
              <h3 className="text-sm font-bold text-[#24140b]">
                Pemakaian quota
              </h3>

              <div className="flex flex-col items-center justify-center my-1 relative">
                <div className="w-32 h-[84px] relative flex items-end justify-center">
                  <svg viewBox="0 0 160 100" className="w-full h-full">
                    <path
                      d="M 20 85 A 60 60 0 0 1 140 85"
                      fill="none"
                      stroke="#f3efe9"
                      strokeWidth="15"
                      strokeLinecap="round"
                    />
                    <path
                      d="M 20 85 A 60 60 0 0 1 140 85"
                      fill="none"
                      stroke="#f5a638"
                      strokeWidth="15"
                      strokeDasharray={gaugeCircumference}
                      strokeDashoffset={gaugeDashOffset}
                      strokeLinecap="round"
                      className="transition-all duration-300"
                    />
                  </svg>
                  <div className="absolute inset-x-0 bottom-0.5 flex flex-col items-center justify-center text-center">
                    <span className="text-xl font-black text-[#24140b] leading-tight">
                      {quotaPct}%
                    </span>
                    <span className="text-[9px] text-neutral-400 font-medium leading-none">
                      published aktif
                    </span>
                  </div>
                </div>

                <span className="text-[10.5px] text-neutral-500 font-medium text-center mt-2">
                  {invPublished} dari {invTotal} invitation terpublikasi
                </span>
              </div>

              <div className="grid grid-cols-2 gap-1.5 mt-2">
                <div className="border border-[#e5e0db] rounded-none p-1.5 text-center bg-white">
                  <span className="text-[9.5px] text-neutral-400 block font-medium">
                    Published
                  </span>
                  <span className="text-xs sm:text-sm font-extrabold text-[#24140b] block mt-0.5">
                    {invPublished}
                  </span>
                </div>
                <div className="border border-[#e5e0db] rounded-none p-1.5 text-center bg-white">
                  <span className="text-[9.5px] text-neutral-400 block font-medium">
                    Expired
                  </span>
                  <span className="text-xs sm:text-sm font-extrabold text-[#24140b] block mt-0.5">
                    {invExpired}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* ROW 3: PARTNER PER TIER & STATUS TRANSAKSI */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5 sm:gap-4 items-stretch">
            <div className="md:col-span-5 bg-white rounded-none border border-[#e5e0db] p-4 shadow-none flex flex-col justify-between">
              <div>
                <h3 className="text-sm font-bold text-[#24140b]">
                  Distribusi tier package
                </h3>
                <span className="text-[10px] text-neutral-400 block -mt-0.5">
                  transaksi lunas pada periode terpilih
                </span>

                <div className="flex items-baseline gap-1.5 mt-2 mb-3">
                  <span className="text-2xl font-black text-[#24140b]">
                    {partnerAktif}
                  </span>
                  <span className="text-xs text-neutral-600 font-medium">
                    partner aktif
                  </span>
                </div>

                <div className="space-y-2.5">
                  <div>
                    <div className="flex justify-between text-xs font-semibold mb-1">
                      <span className="text-neutral-600">Tier 1 (Basic)</span>
                      <span className="text-[#24140b]">
                        {tierBreakdown.t1Count} ({tierBreakdown.t1Pct}%)
                      </span>
                    </div>
                    <div className="w-full h-2.5 bg-[#f3efe9] overflow-hidden rounded-none">
                      <div
                        className="h-full bg-[#24140b] rounded-none transition-all duration-300"
                        style={{ width: `${tierBreakdown.t1Pct}%` }}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-xs font-semibold mb-1">
                      <span className="text-neutral-600">Tier 2 (Medium)</span>
                      <span className="text-[#24140b]">
                        {tierBreakdown.t2Count} ({tierBreakdown.t2Pct}%)
                      </span>
                    </div>
                    <div className="w-full h-2.5 bg-[#f3efe9] overflow-hidden rounded-none">
                      <div
                        className="h-full bg-[#24140b] rounded-none transition-all duration-300"
                        style={{ width: `${tierBreakdown.t2Pct}%` }}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-xs font-semibold mb-1">
                      <span className="text-neutral-600">Tier 3 (Pro)</span>
                      <span className="text-[#24140b]">
                        {tierBreakdown.t3Count} ({tierBreakdown.t3Pct}%)
                      </span>
                    </div>
                    <div className="w-full h-2.5 bg-[#f3efe9] overflow-hidden rounded-none">
                      <div
                        className="h-full bg-[#f5a638] rounded-none transition-all duration-300"
                        style={{ width: `${tierBreakdown.t3Pct}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="md:col-span-7 bg-white rounded-none border border-[#e5e0db] p-4 shadow-none flex flex-col justify-between">
              <div>
                <h3 className="text-sm font-bold text-[#24140b] mb-2">
                  Status transaksi
                </h3>

                <div className="grid grid-cols-4 gap-2 text-left mb-2">
                  <div>
                    <span className="text-[11px] text-neutral-400 block font-medium">
                      Dibuat
                    </span>
                    <span className="text-lg sm:text-xl font-black text-[#24140b] block mt-0.5">
                      {statusDibuat}
                    </span>
                  </div>
                  <div>
                    <span className="text-[11px] text-neutral-400 block font-medium">
                      Berhasil
                    </span>
                    <span className="text-lg sm:text-xl font-black text-[#24140b] block mt-0.5">
                      {statusBerhasil}
                    </span>
                  </div>
                  <div>
                    <span className="text-[11px] text-neutral-400 block font-medium">
                      Menunggu
                    </span>
                    <span className="text-lg sm:text-xl font-black text-[#24140b] block mt-0.5">
                      {statusMenunggu}
                    </span>
                  </div>
                  <div>
                    <span className="text-[11px] text-neutral-400 block font-medium">
                      Gagal
                    </span>
                    <span className="text-lg sm:text-xl font-black text-[#24140b] block mt-0.5">
                      {statusGagal}
                    </span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-4 gap-3 items-end h-[95px] pt-2">
                <div className="h-full flex items-end">
                  <div
                    className="w-full bg-[#fff1d6] border border-[#edd8bc] rounded-none transition-all duration-300"
                    style={{ height: `${barHeightPct(statusDibuat)}%` }}
                  />
                </div>
                <div className="h-full flex items-end">
                  <div
                    className="w-full bg-[#ffe3a2] border border-[#dfc699] rounded-none transition-all duration-300"
                    style={{ height: `${barHeightPct(statusBerhasil)}%` }}
                  />
                </div>
                <div className="h-full flex items-end">
                  <div
                    className="w-full bg-[#fcb040] rounded-none transition-all duration-300"
                    style={{ height: `${barHeightPct(statusMenunggu)}%` }}
                  />
                </div>
                <div className="h-full flex items-end">
                  <div
                    className="w-full bg-[#3c2213] rounded-none transition-all duration-300"
                    style={{ height: `${barHeightPct(statusGagal)}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* ROW 4: TRANSAKSI TERBARU TABLE */}
          <div className="bg-white rounded-none border border-[#e5e0db] p-4 shadow-none">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-bold text-[#24140b]">
                Transaksi terbaru
              </h3>
              <Link
                href="/admin/transactions"
                className="text-xs text-neutral-500 hover:text-neutral-800 transition-colors font-medium"
              >
                Lihat semua
              </Link>
            </div>

            <div className="overflow-x-auto no-scrollbar rounded-none border border-[#e5e0db]">
              <table className="w-full text-center border-collapse text-xs">
                <thead>
                  <tr className="bg-[#f5a638] text-[#24140b] font-bold text-[11px] rounded-none">
                    <th className="py-2.5 px-3.5 text-center">ID Order</th>
                    <th className="py-2.5 px-3.5 text-center">Partner</th>
                    <th className="py-2.5 px-3.5 text-center">Item</th>
                    <th className="py-2.5 px-3.5 text-center">Nominal</th>
                    <th className="py-2.5 px-3.5 text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e5e0db] font-medium text-neutral-700 bg-white">
                  {loading ? (
                    <tr>
                      <td colSpan={5} className="py-6 text-center text-xs text-neutral-400">
                        Memuat transaksi terbaru...
                      </td>
                    </tr>
                  ) : recentOrders.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-6 text-center text-xs text-neutral-400">
                        Belum ada transaksi tercatat.
                      </td>
                    </tr>
                  ) : (
                    recentOrders.map((trx) => {
                      const s = trx.status.toLowerCase();
                      const statusText =
                        s === "paid"
                          ? "Berhasil"
                          : s === "pending"
                          ? "Menunggu"
                          : "Gagal";
                      const itemLabel =
                        trx.items && trx.items.length > 0
                          ? trx.items[0].item_name
                          : "-";
                      return (
                        <tr
                          key={trx.id}
                          onClick={() =>
                            router.push(`/admin/transactions?id=${trx.order_number}`)
                          }
                          className="hover:bg-[#faf7f3] transition-colors cursor-pointer"
                        >
                          <td className="py-2.5 px-3.5 font-bold text-[#24140b]">
                            {trx.order_number}
                          </td>
                          <td className="py-2.5 px-3.5">
                            {trx.partner?.name || "Partner"}
                          </td>
                          <td className="py-2.5 px-3.5">{itemLabel}</td>
                          <td className="py-2.5 px-3.5 text-[#24140b]">
                            {formatIDR(trx.total)}
                          </td>
                          <td className="py-2.5 px-3.5">
                            <span className="inline-flex items-center gap-1.5 text-neutral-700 text-xs">
                              <span
                                className={`w-2 h-2 rounded-full ${
                                  statusText === "Berhasil"
                                    ? "bg-[#15803d]"
                                    : statusText === "Menunggu"
                                    ? "bg-[#f59e0b]"
                                    : "bg-[#dc2626]"
                                }`}
                              />
                              {statusText}
                            </span>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN */}
        <div className="lg:col-span-4 space-y-3.5 sm:space-y-4">
          {/* Card 1: Penjualan package (Donut Chart) */}
          <div className="bg-white rounded-none border border-[#e5e0db] p-4 shadow-none">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-bold text-[#24140b]">
                Penjualan package
              </h3>
              <Link
                href="/admin/packages"
                className="text-xs text-neutral-500 hover:text-neutral-800 transition-colors font-medium"
              >
                Lihat semua
              </Link>
            </div>

            <div className="flex justify-center my-3 relative">
              <div className="w-32 h-32 relative flex items-center justify-center">
                <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
                  <circle
                    cx="50"
                    cy="50"
                    r="38"
                    fill="none"
                    stroke="#f3efe9"
                    strokeWidth="14"
                  />
                  {tierBreakdown.totalPkgCount > 0 && (
                    <>
                      <circle
                        cx="50"
                        cy="50"
                        r="38"
                        fill="none"
                        stroke="#3a2313"
                        strokeWidth="14"
                        strokeDasharray={`${proLen.toFixed(1)} ${(donutC - proLen).toFixed(1)}`}
                        strokeDashoffset="0"
                        className="transition-all duration-300"
                      />
                      <circle
                        cx="50"
                        cy="50"
                        r="38"
                        fill="none"
                        stroke="#f5a638"
                        strokeWidth="14"
                        strokeDasharray={`${mediumLen.toFixed(1)} ${(donutC - mediumLen).toFixed(1)}`}
                        strokeDashoffset={(-proLen).toFixed(1)}
                        className="transition-all duration-300"
                      />
                      <circle
                        cx="50"
                        cy="50"
                        r="38"
                        fill="none"
                        stroke="#fde68a"
                        strokeWidth="14"
                        strokeDasharray={`${basicLen.toFixed(1)} ${(donutC - basicLen).toFixed(1)}`}
                        strokeDashoffset={(-(proLen + mediumLen)).toFixed(1)}
                        className="transition-all duration-300"
                      />
                    </>
                  )}
                </svg>

                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="text-[10px] text-neutral-400 font-medium leading-none">
                    Total package
                  </span>
                  <span className="text-2xl font-black text-[#24140b] leading-tight mt-0.5">
                    {tierBreakdown.totalPkgCount}
                  </span>
                </div>
              </div>
            </div>

            <div className="space-y-1.5 text-xs font-semibold mt-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-none bg-[#fde68a]" />
                  <span className="text-neutral-600">Tier 1 (Basic)</span>
                </div>
                <span className="text-[#24140b]">
                  {tierBreakdown.t1Count} ({tierBreakdown.t1Pct}%)
                </span>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-none bg-[#f5a638]" />
                  <span className="text-neutral-600">Tier 2 (Medium)</span>
                </div>
                <span className="text-[#24140b]">
                  {tierBreakdown.t2Count} ({tierBreakdown.t2Pct}%)
                </span>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-none bg-[#3a2313]" />
                  <span className="text-neutral-600">Tier 3 (Pro)</span>
                </div>
                <span className="text-[#24140b]">
                  {tierBreakdown.t3Count} ({tierBreakdown.t3Pct}%)
                </span>
              </div>
            </div>

            <div className="pt-2.5 mt-2.5 border-t border-[#e5e0db] text-[11px] text-neutral-400 font-normal">
              Adopsi Video Greeting aktif: {ops?.video_greeting_adoptions ?? 0} undangan
            </div>
          </div>

          {/* Card 2: Sumber pendapatan */}
          <div className="bg-white rounded-none border border-[#e5e0db] p-4 shadow-none">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-bold text-[#24140b]">
                Sumber pendapatan
              </h3>
              <span className="text-xs font-bold text-[#24140b]">
                {formatIDRCompact(totalRevenue)}
              </span>
            </div>

            <div className="w-full h-3 rounded-none flex gap-0.5 overflow-hidden my-2 bg-[#f3efe9]">
              <div
                className="h-full bg-[#fde68a] rounded-none transition-all duration-300"
                style={{ width: `${tierBreakdown.t1RevPct}%` }}
              />
              <div
                className="h-full bg-[#fed7aa] rounded-none transition-all duration-300"
                style={{ width: `${tierBreakdown.t2RevPct}%` }}
              />
              <div
                className="h-full bg-[#f5a638] rounded-none transition-all duration-300"
                style={{ width: `${tierBreakdown.t3RevPct}%` }}
              />
              <div
                className="h-full bg-[#3a2313] rounded-none transition-all duration-300"
                style={{ width: `${tierBreakdown.addonRevPct}%` }}
              />
            </div>

            <div className="space-y-1.5 text-xs font-semibold mt-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-none bg-[#fde68a]" />
                  <span className="text-neutral-600">Tier 1 (Basic)</span>
                </div>
                <span className="text-[#24140b]">{tierBreakdown.t1RevPct}%</span>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-none bg-[#fed7aa]" />
                  <span className="text-neutral-600">Tier 2 (Medium)</span>
                </div>
                <span className="text-[#24140b]">{tierBreakdown.t2RevPct}%</span>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-none bg-[#f5a638]" />
                  <span className="text-neutral-600">Tier 3 (Pro)</span>
                </div>
                <span className="text-[#24140b]">{tierBreakdown.t3RevPct}%</span>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-none bg-[#3a2313]" />
                  <span className="text-neutral-600">Add-on</span>
                </div>
                <span className="text-[#24140b]">{tierBreakdown.addonRevPct}%</span>
              </div>
            </div>
          </div>

          {/* Card 3: Perlu perhatian */}
          <div className="bg-white rounded-none border border-[#e5e0db] p-4 shadow-none">
            <h3 className="text-sm font-bold text-[#24140b] mb-3">
              Perlu perhatian
            </h3>

            {liveAlerts.length === 0 ? (
              <p className="text-xs text-neutral-400 py-3 text-center">
                Tidak ada item yang memerlukan perhatian saat ini.
              </p>
            ) : (
              <div className="space-y-3 text-xs">
                {liveAlerts.slice(0, 5).map((item) => (
                  <Link
                    key={item.id}
                    href={item.targetUrl}
                    className="flex items-start gap-2.5 group cursor-pointer"
                  >
                    <span className="w-2.5 h-2.5 rounded-full bg-[#f5a638]/40 border border-[#f5a638] shrink-0 mt-0.5 group-hover:scale-110 transition-transform" />
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-[#24140b] group-hover:text-[#f5a638] transition-colors leading-snug">
                        {item.title}
                      </p>
                      <span className="text-[10px] text-neutral-400 block mt-0.5">
                        {item.subtitle} · {item.time}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
