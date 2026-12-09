"use client";

import React, { useState, useMemo, useRef, useEffect } from "react";
import { showAppToast } from "@/components/ui/GlobalToast";
import { AdminCalendarFilter } from "../components/AdminCalendarFilter";
import {
  DateRangeSelection,
  MONTHS_SHORT,
  formatDateShort,
  formatSelectionLabel,
} from "../dashboard/calendarData";

type ReportTab = "penjualan" | "partner" | "penggunaan";

const DEFAULT_REPORT_RANGE: DateRangeSelection = {
  mode: "date",
  start: new Date(2026, 9, 13), // 13 Okt 2026
  end: new Date(2026, 10, 12), // 12 Nov 2026
};

function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function isDefaultReportRange(sel: DateRangeSelection): boolean {
  return (
    sel.mode === "date" &&
    isSameDay(sel.start, DEFAULT_REPORT_RANGE.start) &&
    isSameDay(sel.end, DEFAULT_REPORT_RANGE.end)
  );
}

function getPreviousPeriodLabel(sel: DateRangeSelection): string {
  if (isDefaultReportRange(sel)) {
    return "13 Sep - 12 Okt";
  }

  const { mode, start, end } = sel;

  if (mode === "year") {
    const yearSpan = end.getFullYear() - start.getFullYear() + 1;
    const prevEnd = start.getFullYear() - 1;
    const prevStart = prevEnd - yearSpan + 1;
    return prevStart === prevEnd
      ? `Tahun ${prevStart}`
      : `${prevStart} - ${prevEnd}`;
  }

  if (mode === "month") {
    const monthSpan =
      (end.getFullYear() - start.getFullYear()) * 12 +
      (end.getMonth() - start.getMonth()) +
      1;
    const prevEndDate = new Date(start.getFullYear(), start.getMonth() - 1, 1);
    const prevStartDate = new Date(
      start.getFullYear(),
      start.getMonth() - monthSpan,
      1
    );
    if (monthSpan === 1) {
      return `${MONTHS_SHORT[prevStartDate.getMonth()]} ${prevStartDate.getFullYear()}`;
    }
    const sameY = prevStartDate.getFullYear() === prevEndDate.getFullYear();
    return sameY
      ? `${MONTHS_SHORT[prevStartDate.getMonth()]} - ${MONTHS_SHORT[prevEndDate.getMonth()]} ${prevEndDate.getFullYear()}`
      : `${MONTHS_SHORT[prevStartDate.getMonth()]} ${prevStartDate.getFullYear()} - ${MONTHS_SHORT[prevEndDate.getMonth()]} ${prevEndDate.getFullYear()}`;
  }

  const startMs = new Date(
    start.getFullYear(),
    start.getMonth(),
    start.getDate()
  ).getTime();
  const endMs = new Date(
    end.getFullYear(),
    end.getMonth(),
    end.getDate()
  ).getTime();
  const days = Math.max(1, Math.round((endMs - startMs) / 86400000) + 1);
  const prevEnd = new Date(startMs - 86400000);
  const prevStart = new Date(startMs - days * 86400000);

  if (days === 1) {
    return formatDateShort(prevStart, true);
  }
  const sameYear = prevStart.getFullYear() === prevEnd.getFullYear();
  return sameYear
    ? `${formatDateShort(prevStart, false)} - ${formatDateShort(prevEnd, false)}`
    : `${formatDateShort(prevStart, true)} - ${formatDateShort(prevEnd, true)}`;
}

function createSeededRng(seedStr: string) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < seedStr.length; i++) {
    h ^= seedStr.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return () => {
    h += 0x6d2b79f5;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Smooth cubic bezier SVG curve builder
function buildSmoothCurve(pts: { x: number; y: number }[]): string {
  if (pts.length === 0) return "";
  if (pts.length === 1) return `M ${pts[0].x} ${pts[0].y}`;
  let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];
    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;
    d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }
  return d;
}

function formatJt(valJt: number): string {
  if (valJt >= 1000) {
    return `Rp ${(valJt / 1000).toFixed(1).replace(".", ",")} M`;
  }
  if (valJt < 1) {
    return `Rp ${Math.round(valJt * 1000)} rb`;
  }
  return `Rp ${valJt.toFixed(1).replace(".", ",")} jt`;
}

function formatRb(valRb: number): string {
  return `Rp ${Math.round(valRb)} rb`;
}

function niceYMaxJt(raw: number): number {
  if (raw <= 1) return 1;
  if (raw <= 2) return 2;
  if (raw <= 4) return 4;
  if (raw <= 8) return 8;
  if (raw <= 12) return 12;
  if (raw <= 20) return 20;
  if (raw <= 40) return 40;
  if (raw <= 80) return 80;
  return Math.ceil(raw / 20) * 20;
}

// ============================================================================
// BASELINE DATA (Matches Gambar 1, 2, 3, 4 100% exactly for default range)
// ============================================================================
const DEFAULT_SALES_DATES = [
  "13 Okt",
  "16 Okt",
  "19 Okt",
  "22 Okt",
  "25 Okt",
  "28 Okt",
  "31 Okt",
  "3 Nov",
  "6 Nov",
  "9 Nov",
];

const DEFAULT_SALES_CURRENT = [0.7, 1.1, 0.9, 1.3, 1.1, 1.7, 1.4, 1.8, 1.3, 1.5];
const DEFAULT_SALES_PREV = [0.6, 0.9, 0.8, 1.1, 1.0, 1.4, 1.2, 1.5, 1.1, 1.3];

const BASE_PAYMENT_METHODS = [
  { name: "QRIS", count: 25, pct: 38 },
  { name: "BCA Virtual Account", count: 15, pct: 23 },
  { name: "GoPay", count: 9, pct: 14 },
  { name: "BNI Virtual Account", count: 7, pct: 11 },
  { name: "Lainnya", count: 9, pct: 14 },
];

const BASE_ITEM_BREAKDOWN = [
  {
    item: "Package Basic",
    type: "Package",
    pkg: "Basic",
    transaksi: 22,
    pendapatanJt: 3.3,
    kontribusi: 23,
    vsPrev: "+10%",
    avgRb: 150,
  },
  {
    item: "Package Medium",
    type: "Package",
    pkg: "Medium",
    transaksi: 14,
    pendapatanJt: 3.5,
    kontribusi: 24,
    vsPrev: "+4%",
    avgRb: 250,
  },
  {
    item: "Package Pro",
    type: "Package",
    pkg: "Pro",
    transaksi: 12,
    pendapatanJt: 6.0,
    kontribusi: 41,
    vsPrev: "+9%",
    avgRb: 500,
  },
  {
    item: "Add-on Video Greeting",
    type: "Add-on",
    pkg: "Add-on",
    transaksi: 17,
    pendapatanJt: 1.7,
    kontribusi: 12,
    vsPrev: "-5%",
    avgRb: 100,
  },
];

const BASE_PARTNER_PER_PACKAGE = [
  { name: "Basic", count: 9, pct: 43 },
  { name: "Medium", count: 7, pct: 33 },
  { name: "Pro", count: 5, pct: 24 },
];

const BASE_QUOTA_NEAR_LIMIT = [
  { partner: "Satu Hari Organizer", pkg: "Pro", used: 20, max: 20, dark: true },
  { partner: "Sanur Photo", pkg: "Basic", used: 10, max: 10, dark: true },
  { partner: "Bali Wedding Co", pkg: "Pro", used: 18, max: 20, dark: false },
];

const BASE_SOON_DEACTIVATED = [
  { partner: "Kala Studio", lastActive: "20 Mei 2026", remaining: "8 hari" },
  { partner: "Bayu Foto", lastActive: "28 Mei 2026", remaining: "16 hari" },
  { partner: "Ayu Decor", lastActive: "5 Jun 2026", remaining: "24 hari" },
];

const DEFAULT_WEEKLY_PUBLISHED = [
  { label: "13-19 Okt", value: 20, highlight: false },
  { label: "20-26 Okt", value: 28, highlight: false },
  { label: "27 Okt-2 Nov", value: 25, highlight: false },
  { label: "3-9 Nov", value: 32, highlight: false },
  { label: "10-12 Nov", value: 17, highlight: true },
];

const BASE_TOP_TEMPLATES = [
  { rank: 1, name: "Rustic Cream", level: "Basic", used: 31 },
  { rank: 2, name: "Golden Floral", level: "Pro", used: 24 },
  { rank: 3, name: "Classic Bali", level: "Medium", used: 19 },
  { rank: 4, name: "Minimal Ivory", level: "Medium", used: 16 },
  { rank: 5, name: "Soft Floral", level: "Basic", used: 12 },
];

const BASE_TOP_WIDGETS = [
  { name: "Event Details", count: 156, dark: true },
  { name: "RSVP", count: 149, dark: false },
  { name: "Gallery", count: 121, dark: false },
  { name: "Location / Maps", count: 98, dark: false },
  { name: "Countdown", count: 87, dark: false },
];

// Build dynamic X-axis & series for Penjualan line chart based on any selected date range
function buildSalesChartSeries(sel: DateRangeSelection) {
  if (isDefaultReportRange(sel)) {
    return {
      labels: DEFAULT_SALES_DATES,
      current: DEFAULT_SALES_CURRENT,
      prev: DEFAULT_SALES_PREV,
      yMax: 2,
    };
  }

  const startMs = new Date(
    sel.start.getFullYear(),
    sel.start.getMonth(),
    sel.start.getDate()
  ).getTime();
  const endMs = new Date(
    sel.end.getFullYear(),
    sel.end.getMonth(),
    sel.end.getDate()
  ).getTime();
  const minMs = Math.min(startMs, endMs);
  const maxMs = Math.max(startMs, endMs);
  const startDate = new Date(minMs);
  const endDate = new Date(maxMs);
  const daySpan = Math.max(1, Math.round((maxMs - minMs) / 86400000) + 1);

  const rand = createSeededRng(
    `sales|${sel.mode}|${startDate.toISOString().slice(0, 10)}|${endDate.toISOString().slice(0, 10)}`
  );

  const labels: string[] = [];
  const current: number[] = [];
  const prev: number[] = [];

  if (daySpan === 1) {
    const hours = ["08:00", "10:00", "12:00", "14:00", "16:00", "18:00", "20:00", "22:00"];
    hours.forEach((h) => {
      const c = Number((0.15 + rand() * 0.65).toFixed(2));
      const p = Number((c * (0.75 + rand() * 0.2)).toFixed(2));
      labels.push(h);
      current.push(c);
      prev.push(p);
    });
  } else if (daySpan <= 12) {
    const crossYear = startDate.getFullYear() !== endDate.getFullYear();
    for (let i = 0; i < daySpan; i++) {
      const d = new Date(minMs + i * 86400000);
      labels.push(
        crossYear
          ? `${d.getDate()} ${MONTHS_SHORT[d.getMonth()]} '${String(d.getFullYear()).slice(2)}`
          : `${d.getDate()} ${MONTHS_SHORT[d.getMonth()]}`
      );
      const c = Number((0.4 + rand() * 1.1).toFixed(2));
      const p = Number((c * (0.78 + rand() * 0.18)).toFixed(2));
      current.push(c);
      prev.push(p);
    }
  } else if (daySpan <= 62 && sel.mode !== "year") {
    const count = 10;
    const crossYear = startDate.getFullYear() !== endDate.getFullYear();
    for (let i = 0; i < count; i++) {
      const d = new Date(minMs + Math.round((i / (count - 1)) * (daySpan - 1)) * 86400000);
      labels.push(
        crossYear
          ? `${d.getDate()} ${MONTHS_SHORT[d.getMonth()]} '${String(d.getFullYear()).slice(2)}`
          : `${d.getDate()} ${MONTHS_SHORT[d.getMonth()]}`
      );
      const c = Number((0.55 + rand() * 1.35).toFixed(2));
      const p = Number((c * (0.78 + rand() * 0.16)).toFixed(2));
      current.push(c);
      prev.push(p);
    }
  } else {
    const totalMonths =
      (endDate.getFullYear() - startDate.getFullYear()) * 12 +
      (endDate.getMonth() - startDate.getMonth()) +
      1;
    if (totalMonths <= 12) {
      const crossYear = startDate.getFullYear() !== endDate.getFullYear();
      for (let i = 0; i < totalMonths; i++) {
        const d = new Date(startDate.getFullYear(), startDate.getMonth() + i, 1);
        labels.push(
          crossYear
            ? `${MONTHS_SHORT[d.getMonth()]} '${String(d.getFullYear()).slice(2)}`
            : MONTHS_SHORT[d.getMonth()]
        );
        const c = Number((5 + rand() * 13).toFixed(1));
        const p = Number((c * (0.78 + rand() * 0.18)).toFixed(1));
        current.push(c);
        prev.push(p);
      }
    } else if (totalMonths <= 36) {
      const count = 10;
      for (let i = 0; i < count; i++) {
        const mOffset = Math.round((i / (count - 1)) * (totalMonths - 1));
        const d = new Date(startDate.getFullYear(), startDate.getMonth() + mOffset, 1);
        labels.push(`${MONTHS_SHORT[d.getMonth()]} '${String(d.getFullYear()).slice(2)}`);
        const c = Number((7 + rand() * 16).toFixed(1));
        const p = Number((c * (0.78 + rand() * 0.18)).toFixed(1));
        current.push(c);
        prev.push(p);
      }
    } else {
      const startY = startDate.getFullYear();
      const endY = endDate.getFullYear();
      const count = Math.min(Math.max(2, endY - startY + 1), 10);
      for (let i = 0; i < count; i++) {
        const y = startY + Math.round((i / (count - 1)) * (endY - startY));
        labels.push(String(y));
        const c = Number((40 + rand() * 100).toFixed(1));
        const p = Number((c * (0.78 + rand() * 0.18)).toFixed(1));
        current.push(c);
        prev.push(p);
      }
    }
  }

  const maxVal = Math.max(...current, ...prev, 1);
  return {
    labels,
    current,
    prev,
    yMax: niceYMaxJt(maxVal * 1.12),
  };
}

// Build dynamic bar chart buckets for Penggunaan tab based on any selected date range
function buildUsageBars(sel: DateRangeSelection) {
  if (isDefaultReportRange(sel)) {
    return {
      bars: DEFAULT_WEEKLY_PUBLISHED,
      yMax: 40,
    };
  }

  const startMs = new Date(
    sel.start.getFullYear(),
    sel.start.getMonth(),
    sel.start.getDate()
  ).getTime();
  const endMs = new Date(
    sel.end.getFullYear(),
    sel.end.getMonth(),
    sel.end.getDate()
  ).getTime();
  const minMs = Math.min(startMs, endMs);
  const maxMs = Math.max(startMs, endMs);
  const startDate = new Date(minMs);
  const endDate = new Date(maxMs);
  const daySpan = Math.max(1, Math.round((maxMs - minMs) / 86400000) + 1);

  const rand = createSeededRng(
    `usage|${sel.mode}|${startDate.toISOString().slice(0, 10)}|${endDate.toISOString().slice(0, 10)}`
  );

  const bars: { label: string; value: number; highlight: boolean }[] = [];

  if (daySpan === 1) {
    ["08-11", "11-14", "14-17", "17-20", "20-23"].forEach((slot, idx, arr) => {
      bars.push({
        label: slot,
        value: Math.round(2 + rand() * 8),
        highlight: idx === arr.length - 1,
      });
    });
  } else if (daySpan <= 7) {
    for (let i = 0; i < daySpan; i++) {
      const d = new Date(minMs + i * 86400000);
      bars.push({
        label: `${d.getDate()} ${MONTHS_SHORT[d.getMonth()]}`,
        value: Math.round(4 + rand() * 14),
        highlight: i === daySpan - 1,
      });
    }
  } else if (daySpan <= 62 && sel.mode !== "year") {
    const bucketCount = 5;
    const stepMs = (maxMs - minMs) / bucketCount;
    for (let i = 0; i < bucketCount; i++) {
      const bStart = new Date(minMs + Math.round(i * stepMs));
      const bEnd = new Date(
        i === bucketCount - 1
          ? maxMs
          : minMs + Math.round((i + 1) * stepMs) - 86400000
      );
      const sameMon = bStart.getMonth() === bEnd.getMonth();
      const lbl = sameMon
        ? `${bStart.getDate()}-${bEnd.getDate()} ${MONTHS_SHORT[bEnd.getMonth()]}`
        : `${bStart.getDate()} ${MONTHS_SHORT[bStart.getMonth()]}-${bEnd.getDate()} ${MONTHS_SHORT[bEnd.getMonth()]}`;
      bars.push({
        label: lbl,
        value: Math.round((12 + rand() * 24) * Math.max(0.6, daySpan / 30)),
        highlight: i === bucketCount - 1,
      });
    }
  } else {
    const totalMonths =
      (endDate.getFullYear() - startDate.getFullYear()) * 12 +
      (endDate.getMonth() - startDate.getMonth()) +
      1;
    const count = Math.min(Math.max(2, totalMonths), 6);
    for (let i = 0; i < count; i++) {
      const mOffset = Math.round((i / (count - 1)) * (totalMonths - 1));
      const d = new Date(startDate.getFullYear(), startDate.getMonth() + mOffset, 1);
      bars.push({
        label: `${MONTHS_SHORT[d.getMonth()]} '${String(d.getFullYear()).slice(2)}`,
        value: Math.round(65 + rand() * 90),
        highlight: i === count - 1,
      });
    }
  }

  const maxV = Math.max(...bars.map((b) => b.value), 10);
  const niceMax = Math.ceil((maxV * 1.2) / 10) * 10;
  return { bars, yMax: niceMax };
}

export default function AdminReportsPage() {
  // Default tab is Penjualan (Gambar 3)
  const [activeTab, setActiveTab] = useState<ReportTab>("penjualan");

  // Independent calendar range filter per tab (all initialized to 13 Okt - 12 Nov 2026)
  const [rangeByTab, setRangeByTab] = useState<Record<ReportTab, DateRangeSelection>>({
    penjualan: DEFAULT_REPORT_RANGE,
    partner: DEFAULT_REPORT_RANGE,
    penggunaan: DEFAULT_REPORT_RANGE,
  });

  // Secondary filters
  const [salesTypeFilter, setSalesTypeFilter] = useState<string>("Semua jenis");
  const [partnerStatusFilter, setPartnerStatusFilter] = useState<string>("Semua status");
  const [usageStatusFilter, setUsageStatusFilter] = useState<string>("Semua status");
  const [packageFilter, setPackageFilter] = useState<string>("Semua package");
  const [comparePrev, setComparePrev] = useState<boolean>(true);
  const [activeSalesPointIndex, setActiveSalesPointIndex] = useState<number>(7);
  const [isDraggingSalesChart, setIsDraggingSalesChart] = useState<boolean>(false);
  const salesChartSvgRef = useRef<SVGSVGElement>(null);

  // Export modal states (Gambar 4)
  const [isExportModalOpen, setIsExportModalOpen] = useState<boolean>(false);
  const [exportFormat, setExportFormat] = useState<"CSV" | "PDF">("CSV");
  const [includeSections, setIncludeSections] = useState<Record<string, boolean>>({
    ringkasan: true,
    rincian: true,
    metode: true,
    perbandingan: true,
  });

  const activeRange = rangeByTab[activeTab];
  const isDefault = isDefaultReportRange(activeRange);

  const handleRangeChange = (next: DateRangeSelection) => {
    setRangeByTab((prev) => ({ ...prev, [activeTab]: next }));
  };

  // Scale multiplier derived from selected range duration relative to 30 days
  const m = useMemo(() => {
    if (isDefault) return 1;
    const startMs = new Date(
      activeRange.start.getFullYear(),
      activeRange.start.getMonth(),
      activeRange.start.getDate()
    ).getTime();
    const endMs = new Date(
      activeRange.end.getFullYear(),
      activeRange.end.getMonth(),
      activeRange.end.getDate()
    ).getTime();
    const days = Math.max(1, Math.round(Math.abs(endMs - startMs) / 86400000) + 1);
    const rand = createSeededRng(
      `mult|${activeTab}|${activeRange.start.toISOString().slice(0, 10)}|${activeRange.end.toISOString().slice(0, 10)}`
    );
    const jitter = 0.85 + rand() * 0.3;
    return Math.max(0.12, (days / 30) * jitter);
  }, [activeRange, activeTab, isDefault]);

  const activePeriodLabel = formatSelectionLabel(activeRange);
  const prevPeriodLabel = getPreviousPeriodLabel(activeRange);

  const activeTabDisplayName =
    activeTab === "penjualan"
      ? "Penjualan"
      : activeTab === "partner"
      ? "Partner"
      : "Penggunaan";

  // Dynamic Sales Chart Series
  const salesChart = useMemo(
    () => buildSalesChartSeries(rangeByTab.penjualan),
    [rangeByTab.penjualan]
  );

  // Dynamic Usage Bar Chart
  const usageChart = useMemo(
    () => buildUsageBars(rangeByTab.penggunaan),
    [rangeByTab.penggunaan]
  );

  // Dynamic filtered Sales Breakdown
  const filteredSalesItems = useMemo(() => {
    return BASE_ITEM_BREAKDOWN.filter((row) => {
      if (salesTypeFilter !== "Semua jenis" && row.type !== salesTypeFilter) {
        return false;
      }
      if (packageFilter !== "Semua package" && row.pkg !== packageFilter) {
        return false;
      }
      return true;
    }).map((row) => {
      const scaledTransaksi = Math.max(1, Math.round(row.transaksi * m));
      const scaledPendapatan = Number((row.pendapatanJt * m).toFixed(1));
      return {
        ...row,
        transaksi: scaledTransaksi,
        pendapatanJt: scaledPendapatan,
      };
    });
  }, [salesTypeFilter, packageFilter, m]);

  const salesTotals = useMemo(() => {
    const totalTransaksi = filteredSalesItems.reduce((a, b) => a + b.transaksi, 0);
    const totalPendapatan = filteredSalesItems.reduce((a, b) => a + b.pendapatanJt, 0);
    const addonRow = filteredSalesItems.find((i) => i.type === "Add-on");
    const avgRb =
      totalTransaksi > 0
        ? Math.round((totalPendapatan * 1000) / totalTransaksi)
        : 0;
    return {
      totalTransaksi,
      totalPendapatan,
      avgRb:
        isDefault &&
        salesTypeFilter === "Semua jenis" &&
        packageFilter === "Semua package"
          ? 223
          : avgRb,
      addonCount: addonRow ? addonRow.transaksi : 0,
    };
  }, [filteredSalesItems, isDefault, salesTypeFilter, packageFilter]);

  const paymentMethods = useMemo(() => {
    return BASE_PAYMENT_METHODS.map((pm) => ({
      ...pm,
      count: Math.max(1, Math.round(pm.count * m)),
    }));
  }, [m]);

  const maxPaymentCount = Math.max(...paymentMethods.map((p) => p.count), 1);
  const totalPaymentTx = paymentMethods.reduce((a, b) => a + b.count, 0);

  // Filtered Partner rows
  const filteredQuotaNearLimit = useMemo(() => {
    return BASE_QUOTA_NEAR_LIMIT.filter((row) => {
      if (packageFilter !== "Semua package" && row.pkg !== packageFilter) {
        return false;
      }
      return true;
    });
  }, [packageFilter]);

  const partnerPerPackage = useMemo(() => {
    const pMult = isDefault ? 1 : m > 1 ? Math.sqrt(m) : Math.max(0.4, m);
    return BASE_PARTNER_PER_PACKAGE.map((row) => ({
      ...row,
      count: Math.max(1, Math.round(row.count * pMult)),
    }));
  }, [m, isDefault]);

  const maxPartnerPkg = Math.max(...partnerPerPackage.map((p) => p.count), 1);

  // Filtered Templates on Usage tab
  const filteredTopTemplates = useMemo(() => {
    return BASE_TOP_TEMPLATES.filter((t) => {
      if (packageFilter !== "Semua package" && t.level !== packageFilter) {
        return false;
      }
      return true;
    }).map((t, idx) => ({
      ...t,
      rank: idx + 1,
      used: Math.max(1, Math.round(t.used * m)),
    }));
  }, [packageFilter, m]);

  const maxTemplateUsed = Math.max(...filteredTopTemplates.map((t) => t.used), 1);

  // Sales SVG chart coordinates
  const chartSvgW = 540;
  const chartSvgH = 185;
  const plotL = 34;
  const plotR = 524;
  const plotT = 24;
  const plotB = 156;
  const yMaxSales = salesChart.yMax;

  const currentPts = salesChart.current.map((val, i) => ({
    x:
      salesChart.current.length > 1
        ? plotL + (i / (salesChart.current.length - 1)) * (plotR - plotL)
        : (plotL + plotR) / 2,
    y: plotB - (Math.min(yMaxSales, val) / yMaxSales) * (plotB - plotT),
  }));

  const prevPts = salesChart.prev.map((val, i) => ({
    x:
      salesChart.prev.length > 1
        ? plotL + (i / (salesChart.prev.length - 1)) * (plotR - plotL)
        : (plotL + plotR) / 2,
    y: plotB - (Math.min(yMaxSales, val) / yMaxSales) * (plotB - plotT),
  }));

  const currentPath = buildSmoothCurve(currentPts);
  const prevPath = buildSmoothCurve(prevPts);

  const salesPointsCount = currentPts.length;
  const safeSalesIdx = Math.min(activeSalesPointIndex, Math.max(0, salesPointsCount - 1));
  const activeSalesCurrPt = currentPts[safeSalesIdx] || { x: plotL, y: plotB };
  const activeSalesPrevPt = prevPts[safeSalesIdx] || { x: plotL, y: plotB };
  const activeSalesCurrVal = salesChart.current[safeSalesIdx] ?? 0;
  const activeSalesPrevVal = salesChart.prev[safeSalesIdx] ?? 0;
  const activeSalesLabel = salesChart.labels[safeSalesIdx] ?? "";

  useEffect(() => {
    // Select peak point whenever date range series updates
    if (salesChart.current.length === 0) return;
    let peakIdx = 0;
    for (let i = 1; i < salesChart.current.length; i++) {
      if (salesChart.current[i] > salesChart.current[peakIdx]) {
        peakIdx = i;
      }
    }
    setActiveSalesPointIndex(peakIdx);
  }, [salesChart]);

  const formatJutaShort = (val: number) => {
    if (val <= 0) return "Rp 0";
    if (val < 1) return `Rp ${Math.round(val * 1000)} rb`;
    return `Rp ${val.toFixed(1).replace(".", ",")} jt`;
  };

  const updateSalesPointFromClientX = (clientX: number) => {
    const svg = salesChartSvgRef.current;
    if (!svg || salesPointsCount <= 1) return;
    const rect = svg.getBoundingClientRect();
    if (rect.width <= 0) return;

    const svgX = ((clientX - rect.left) / rect.width) * chartSvgW;
    const clampedX = Math.max(plotL, Math.min(plotR, svgX));
    const ratio = (clampedX - plotL) / (plotR - plotL);
    const nearestIdx = Math.round(ratio * (salesPointsCount - 1));
    setActiveSalesPointIndex(Math.max(0, Math.min(salesPointsCount - 1, nearestIdx)));
  };

  const handleSalesPointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDraggingSalesChart(true);
    updateSalesPointFromClientX(e.clientX);
  };

  const handleSalesPointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!isDraggingSalesChart) return;
    updateSalesPointFromClientX(e.clientX);
  };

  const handleSalesPointerUp = (e: React.PointerEvent<SVGSVGElement>) => {
    if (isDraggingSalesChart) {
      setIsDraggingSalesChart(false);
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // ignore
      }
    }
  };

  const salesTooltipLeftPct = (activeSalesCurrPt.x / chartSvgW) * 100;
  const salesTooltipTopPct = Math.max(
    4,
    Math.min(54, (activeSalesCurrPt.y / chartSvgH) * 100 - 12)
  );
  const alignSalesTooltipRight = salesTooltipLeftPct > 68;

  // CSV Download helper
  const triggerCsvDownload = (filename: string, csvContent: string) => {
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleDownloadSalesTableCsv = () => {
    const header =
      "Item,Transaksi,Pendapatan,Kontribusi,vs periode lalu,Rata-rata per transaksi\n";
    const rows = filteredSalesItems
      .map(
        (r) =>
          `"${r.item}",${r.transaksi},"${formatJt(r.pendapatanJt)}","${r.kontribusi}%","${r.vsPrev}","${formatRb(r.avgRb)}"`
      )
      .join("\n");
    const totalLine = `\n"Total",${salesTotals.totalTransaksi},"${formatJt(salesTotals.totalPendapatan)}","100%","+8%","${formatRb(salesTotals.avgRb)}"`;
    triggerCsvDownload(
      `laporan_penjualan_${activePeriodLabel.replace(/\s+/g, "_")}.csv`,
      header + rows + totalLine
    );
    showAppToast({
      title: "Tabel Rincian per item berhasil diunduh",
      subtitle: `Format CSV · Periode ${activePeriodLabel}`,
      variant: "success",
    });
  };

  const handleConfirmExport = () => {
    setIsExportModalOpen(false);
    if (exportFormat === "CSV") {
      if (activeTab === "penjualan") {
        handleDownloadSalesTableCsv();
      } else if (activeTab === "partner") {
        const csv =
          "Partner,Package,Kuota Terpakai,Kuota Maks\n" +
          filteredQuotaNearLimit
            .map((r) => `"${r.partner}","${r.pkg}",${r.used},${r.max}`)
            .join("\n");
        triggerCsvDownload(
          `laporan_partner_${activePeriodLabel.replace(/\s+/g, "_")}.csv`,
          csv
        );
      } else {
        const csv =
          "Rank,Template,Level,Dipakai\n" +
          filteredTopTemplates
            .map((r) => `${r.rank},"${r.name}","${r.level}",${r.used}`)
            .join("\n");
        triggerCsvDownload(
          `laporan_penggunaan_${activePeriodLabel.replace(/\s+/g, "_")}.csv`,
          csv
        );
      }
      showAppToast({
        title: `Laporan ${activeTabDisplayName} berhasil diexport`,
        subtitle: `Format CSV · Periode ${activePeriodLabel}`,
        variant: "success",
      });
    } else {
      showAppToast({
        title: `Laporan ${activeTabDisplayName} siap sebagai PDF`,
        subtitle: `Periode ${activePeriodLabel} · siap disimpan atau dicetak`,
        variant: "success",
      });
    }
  };

  const toggleInclude = (key: string) => {
    setIncludeSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const exportSectionOptions =
    activeTab === "penjualan"
      ? [
          { key: "ringkasan", label: "Ringkasan angka utama" },
          { key: "rincian", label: "Rincian per item" },
          { key: "metode", label: "Metode pembayaran" },
          { key: "perbandingan", label: "Perbandingan periode sebelumnya" },
        ]
      : activeTab === "partner"
      ? [
          { key: "ringkasan", label: "Ringkasan angka utama" },
          { key: "rincian", label: "Alur Partner baru & Partner per package" },
          { key: "metode", label: "Kuota hampir habis & Segera dinonaktifkan" },
          { key: "perbandingan", label: "Perbandingan periode sebelumnya" },
        ]
      : [
          { key: "ringkasan", label: "Ringkasan angka utama" },
          { key: "rincian", label: "Invitation dipublish & Status invitation" },
          { key: "metode", label: "Template & Widget paling banyak dipakai" },
          { key: "perbandingan", label: "Perbandingan periode sebelumnya" },
        ];

  const ySalesTicks = [1, 0.75, 0.5, 0.25, 0].map((r) => {
    const v = Number((yMaxSales * r).toFixed(2));
    return {
      val: v,
      label: Number.isInteger(v) ? String(v) : String(v).replace(".", ","),
    };
  });

  const yUsageTicks = [1, 0.75, 0.5, 0.25, 0].map((r) =>
    Math.round(usageChart.yMax * r)
  );

  return (
    <div className="space-y-4 max-w-[1400px] mx-auto select-none pb-12 text-[#24140b]">
      {/* ============================================================== */}
      {/* 1. TOP HEADER (Title, Subtitle, Orange Export Button)          */}
      {/* ============================================================== */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 pt-0.5">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#24140b] tracking-tight">
            Reports
          </h1>
          <p className="text-xs text-[#8c827a] font-normal mt-1">
            {activeTab === "penggunaan"
              ? "Analisis tren dan perbandingan antarperiode. Data agregat, isi undangan Partner tidak ditampilkan."
              : "Analisis tren dan perbandingan antarperiode. Kondisi hari ini ada di Dashboard."}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsExportModalOpen(true)}
          className="self-start sm:self-center bg-[#f5a638] hover:bg-[#e09228] text-[#24140b] text-xs font-bold px-7 py-2 rounded-none border border-[#e09228] transition-colors cursor-pointer shrink-0"
        >
          Export
        </button>
      </div>

      {/* ============================================================== */}
      {/* 2. NAVIGATION TABS (Penjualan | Partner | Penggunaan)          */}
      {/* ============================================================== */}
      <div className="border-b border-[#e5e0db] flex items-center gap-6 text-xs pt-1">
        {(
          [
            { key: "penjualan", label: "Penjualan" },
            { key: "partner", label: "Partner" },
            { key: "penggunaan", label: "Penggunaan" },
          ] as const
        ).map((tab) => {
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`pb-2.5 transition-colors relative cursor-pointer ${
                isActive
                  ? "text-[#24140b] font-bold"
                  : "text-[#8c827a] font-medium hover:text-[#24140b]"
              }`}
            >
              {tab.label}
              {isActive && (
                <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#24140b]" />
              )}
            </button>
          );
        })}
      </div>

      {/* ============================================================== */}
      {/* 3. FILTER BAR (Calendar Filter, Type/Status, Package, Compare) */}
      {/* ============================================================== */}
      <div className="flex flex-wrap items-center gap-2.5">
        {/* Unified Calendar Filter (Tanggal / Bulan / Tahun — Single or Unlimited Range) */}
        <AdminCalendarFilter
          key={activeTab}
          value={activeRange}
          defaultValue={DEFAULT_REPORT_RANGE}
          onChange={handleRangeChange}
          align="left"
          showIcon={true}
        />

        {/* Second Dropdown (Jenis for Penjualan, Status for Partner & Penggunaan) */}
        <div className="relative">
          {activeTab === "penjualan" ? (
            <select
              value={salesTypeFilter}
              onChange={(e) => setSalesTypeFilter(e.target.value)}
              className="appearance-none bg-white border border-[#e5e0db] rounded-none pl-3 pr-8 py-1.5 text-xs font-medium text-[#24140b] focus:outline-none focus:border-[#f5a638] cursor-pointer min-w-[125px]"
            >
              <option value="Semua jenis">Semua jenis</option>
              <option value="Package">Package</option>
              <option value="Add-on">Add-on</option>
            </select>
          ) : activeTab === "partner" ? (
            <select
              value={partnerStatusFilter}
              onChange={(e) => setPartnerStatusFilter(e.target.value)}
              className="appearance-none bg-white border border-[#e5e0db] rounded-none pl-3 pr-8 py-1.5 text-xs font-medium text-[#24140b] focus:outline-none focus:border-[#f5a638] cursor-pointer min-w-[125px]"
            >
              <option value="Semua status">Semua status</option>
              <option value="Aktif">Aktif</option>
              <option value="Nonaktif">Nonaktif</option>
            </select>
          ) : (
            <select
              value={usageStatusFilter}
              onChange={(e) => setUsageStatusFilter(e.target.value)}
              className="appearance-none bg-white border border-[#e5e0db] rounded-none pl-3 pr-8 py-1.5 text-xs font-medium text-[#24140b] focus:outline-none focus:border-[#f5a638] cursor-pointer min-w-[125px]"
            >
              <option value="Semua status">Semua status</option>
              <option value="Published">Published</option>
              <option value="Draft">Draft</option>
              <option value="Expired">Expired</option>
            </select>
          )}
          <svg
            className="w-3.5 h-3.5 text-[#5e544d] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </div>

        {/* Third Dropdown: Semua package */}
        <div className="relative">
          <select
            value={packageFilter}
            onChange={(e) => setPackageFilter(e.target.value)}
            className="appearance-none bg-white border border-[#e5e0db] rounded-none pl-3 pr-8 py-1.5 text-xs font-medium text-[#24140b] focus:outline-none focus:border-[#f5a638] cursor-pointer min-w-[135px]"
          >
            <option value="Semua package">Semua package</option>
            <option value="Basic">Basic</option>
            <option value="Medium">Medium</option>
            <option value="Pro">Pro</option>
          </select>
          <svg
            className="w-3.5 h-3.5 text-[#5e544d] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </div>

        {/* Comparison Checkbox */}
        <label className="flex items-center gap-2 text-xs text-[#24140b] cursor-pointer ml-1">
          <button
            type="button"
            role="checkbox"
            aria-checked={comparePrev}
            onClick={() => setComparePrev((prev) => !prev)}
            className={`w-4 h-4 rounded-none flex items-center justify-center text-[10px] font-bold transition-colors cursor-pointer ${
              comparePrev
                ? "bg-[#3c2213] text-white border border-[#3c2213]"
                : "bg-white text-transparent border border-[#cfc6be]"
            }`}
          >
            ✓
          </button>
          <span className="font-normal">
            Bandingkan dengan periode sebelumnya ({prevPeriodLabel})
          </span>
        </label>
      </div>

      {/* ============================================================== */}
      {/* TAB 1: PENJUALAN (GAMBAR 3 - DEFAULT)                          */}
      {/* ============================================================== */}
      {activeTab === "penjualan" && (
        <div className="space-y-4">
          {/* Row 1: 4 KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            <div className="bg-white border border-[#e5e0db] rounded-none p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs text-[#5e544d] font-normal">Pendapatan</span>
                {comparePrev && (
                  <span className="bg-[#fdf0d5] text-[#24140b] text-[10px] font-bold px-2.5 py-0.5 rounded-none">
                    +8%
                  </span>
                )}
              </div>
              <div className="text-2xl sm:text-[26px] font-extrabold text-[#24140b] mt-1.5 tracking-tight">
                {formatJt(salesTotals.totalPendapatan)}
              </div>
            </div>

            <div className="bg-white border border-[#e5e0db] rounded-none p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs text-[#5e544d] font-normal">Transaksi berhasil</span>
                {comparePrev && (
                  <span className="bg-[#fdf0d5] text-[#24140b] text-[10px] font-bold px-2.5 py-0.5 rounded-none">
                    +12%
                  </span>
                )}
              </div>
              <div className="text-2xl sm:text-[26px] font-extrabold text-[#24140b] mt-1.5 tracking-tight">
                {salesTotals.totalTransaksi}
              </div>
            </div>

            <div className="bg-white border border-[#e5e0db] rounded-none p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs text-[#5e544d] font-normal">Rata-rata per transaksi</span>
                {comparePrev && (
                  <span className="bg-[#3c2213] text-white text-[10px] font-bold px-2.5 py-0.5 rounded-none">
                    -3%
                  </span>
                )}
              </div>
              <div className="text-2xl sm:text-[26px] font-extrabold text-[#24140b] mt-1.5 tracking-tight">
                {formatRb(salesTotals.avgRb)}
              </div>
            </div>

            <div className="bg-white border border-[#e5e0db] rounded-none p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs text-[#5e544d] font-normal">Add-on terjual</span>
                {comparePrev && (
                  <span className="bg-[#3c2213] text-white text-[10px] font-bold px-2.5 py-0.5 rounded-none">
                    -5%
                  </span>
                )}
              </div>
              <div className="text-2xl sm:text-[26px] font-extrabold text-[#24140b] mt-1.5 tracking-tight">
                {salesTotals.addonCount}
              </div>
            </div>
          </div>

          {/* Row 2: Pendapatan Line Chart (8 cols) + Metode Pembayaran (4 cols) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-stretch">
            {/* Pendapatan Line Chart Card */}
            <div className="lg:col-span-8 bg-white border border-[#e5e0db] rounded-none p-4 sm:p-5 flex flex-col justify-between">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <div className="flex items-center gap-2.5">
                  <h2 className="text-sm font-bold text-[#24140b]">Pendapatan</h2>
                  <span className="text-[10px] text-neutral-400 font-normal">
                    Geser titik untuk lihat detail
                  </span>
                </div>

                <div className="flex items-center gap-4 text-[11px] text-[#5e544d]">
                  <div className="flex items-center gap-1.5">
                    <span className="w-3 h-[2px] bg-[#3c2213] inline-block" />
                    <span>Periode ini</span>
                  </div>
                  {comparePrev && (
                    <div className="flex items-center gap-1.5">
                      <span className="w-3 h-[2px] bg-[#e6c78c] inline-block" />
                      <span>Periode sebelumnya</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="relative w-full h-[205px] touch-none select-none">
                <svg
                  ref={salesChartSvgRef}
                  viewBox={`0 0 ${chartSvgW} ${chartSvgH}`}
                  className={`w-full h-full overflow-visible ${
                    isDraggingSalesChart ? "cursor-grabbing" : "cursor-grab"
                  }`}
                  fill="none"
                  onPointerDown={handleSalesPointerDown}
                  onPointerMove={handleSalesPointerMove}
                  onPointerUp={handleSalesPointerUp}
                  onPointerCancel={handleSalesPointerUp}
                >
                  <text x="6" y="12" fill="#8c827a" fontSize="9.5" fontWeight="400">
                    juta Rp
                  </text>

                  {ySalesTicks.map((tick) => {
                    const y = plotB - (tick.val / yMaxSales) * (plotB - plotT);
                    return (
                      <g key={tick.label}>
                        <text
                          x="26"
                          y={y + 3}
                          fill="#8c827a"
                          fontSize="9.5"
                          textAnchor="end"
                        >
                          {tick.label}
                        </text>
                        <line
                          x1={plotL}
                          y1={y}
                          x2={plotR}
                          y2={y}
                          stroke={tick.val === 0 ? "#d9d2cb" : "#ece7e1"}
                          strokeWidth="1"
                        />
                      </g>
                    );
                  })}

                  {/* Vertical dashed guide line at active scrubbed point */}
                  <line
                    x1={activeSalesCurrPt.x}
                    y1={plotT}
                    x2={activeSalesCurrPt.x}
                    y2={plotB}
                    stroke="#d6c8bb"
                    strokeWidth="1.2"
                    strokeDasharray="2 2"
                  />

                  {comparePrev && (
                    <path
                      d={prevPath}
                      stroke="#b5aca4"
                      strokeWidth="1.5"
                      strokeDasharray="3 3"
                      strokeLinecap="round"
                    />
                  )}

                  <path
                    d={currentPath}
                    stroke="#3c2213"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />

                  {/* Previous Period Active Dot */}
                  {comparePrev && (
                    <circle
                      cx={activeSalesPrevPt.x}
                      cy={activeSalesPrevPt.y}
                      r="3.2"
                      fill="#ffffff"
                      stroke="#9e958d"
                      strokeWidth="1.8"
                    />
                  )}

                  {/* Draggable Marker Halo & Circle Node on Current Period Curve */}
                  <circle
                    cx={activeSalesCurrPt.x}
                    cy={activeSalesCurrPt.y}
                    r={isDraggingSalesChart ? "10.5" : "8.5"}
                    fill="#3c2213"
                    fillOpacity={isDraggingSalesChart ? "0.14" : "0.08"}
                  />
                  <circle
                    cx={activeSalesCurrPt.x}
                    cy={activeSalesCurrPt.y}
                    r="5"
                    fill="#ffffff"
                    stroke="#3c2213"
                    strokeWidth="2.5"
                  />

                  {salesChart.labels.map((lbl, idx) => {
                    const isSelected = idx === safeSalesIdx;
                    return (
                      <text
                        key={`${lbl}-${idx}`}
                        x={currentPts[idx].x}
                        y="174"
                        fill={isSelected ? "#24140b" : "#8c827a"}
                        fontSize={salesChart.labels.length > 10 ? "8" : "9"}
                        fontWeight={isSelected ? "700" : "400"}
                        textAnchor="middle"
                        className="cursor-pointer"
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveSalesPointIndex(idx);
                        }}
                      >
                        {lbl}
                      </text>
                    );
                  })}
                </svg>

                {/* Dynamic Callout Card following the draggable circle */}
                <div
                  className="absolute bg-white border border-[#e5e0db] rounded-none px-2.5 py-1.5 shadow-2xs pointer-events-none transition-[left,top] duration-75"
                  style={{
                    left: alignSalesTooltipRight
                      ? `calc(${salesTooltipLeftPct}% - 10px)`
                      : `calc(${salesTooltipLeftPct}% + 10px)`,
                    top: `${salesTooltipTopPct}%`,
                    transform: alignSalesTooltipRight ? "translateX(-100%)" : "none",
                  }}
                >
                  <span className="text-[9px] text-neutral-400 block leading-tight whitespace-nowrap">
                    {activeSalesLabel}
                  </span>
                  <span className="text-[11px] font-bold text-[#24140b] block leading-tight whitespace-nowrap mt-0.5">
                    Periode ini: {formatJutaShort(activeSalesCurrVal)}
                  </span>
                  {comparePrev && (
                    <span className="text-[9.5px] text-[#7a7068] font-medium block leading-tight whitespace-nowrap mt-0.5">
                      Periode sblm: {formatJutaShort(activeSalesPrevVal)}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Metode pembayaran Card */}
            <div className="lg:col-span-4 bg-white border border-[#e5e0db] rounded-none p-4 sm:p-5 flex flex-col justify-between">
              <div className="flex items-center justify-between mb-3.5">
                <h2 className="text-sm font-bold text-[#24140b]">Metode pembayaran</h2>
                <span className="text-[11px] text-[#8c827a]">{totalPaymentTx} transaksi</span>
              </div>

              <div className="space-y-3.5 my-auto">
                {paymentMethods.map((pm) => {
                  const barWidth = Math.round((pm.count / maxPaymentCount) * 100);
                  return (
                    <div key={pm.name}>
                      <div className="flex items-center justify-between text-xs mb-1.5">
                        <span className="text-[#24140b] font-medium">{pm.name}</span>
                        <span className="font-bold text-[#24140b]">
                          {pm.count} ({pm.pct}%)
                        </span>
                      </div>
                      <div className="w-full h-2 bg-[#c8c4c0] rounded-none overflow-hidden">
                        <div
                          className="h-full bg-[#f5a638] rounded-none transition-all duration-300"
                          style={{ width: `${barWidth}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Row 3: Rincian per item Table Card */}
          <div className="bg-white border border-[#e5e0db] rounded-none p-4 sm:p-5">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-bold text-[#24140b]">Rincian per item</h2>
              <button
                type="button"
                onClick={handleDownloadSalesTableCsv}
                className="text-xs font-bold text-[#24140b] hover:text-[#f5a638] transition-colors cursor-pointer"
              >
                Download tabel (CSV) &gt;
              </button>
            </div>

            <div className="overflow-x-auto border border-[#e5e0db] rounded-none">
              <table className="w-full border-collapse text-xs">
                <thead>
                  <tr className="bg-[#f5a638] text-[#24140b] font-bold text-[11px]">
                    <th className="py-2.5 px-4 text-left">Item</th>
                    <th className="py-2.5 px-4 text-center">Transaksi</th>
                    <th className="py-2.5 px-4 text-center">Pendapatan</th>
                    <th className="py-2.5 px-4 text-center">Kontribusi</th>
                    <th className="py-2.5 px-4 text-center">vs periode lalu</th>
                    <th className="py-2.5 px-4 text-center">Rata-rata per transaksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e5e0db] bg-white text-[#24140b]">
                  {filteredSalesItems.map((row) => (
                    <tr key={row.item} className="hover:bg-[#faf8f5] transition-colors">
                      <td className="py-3 px-4 text-left font-bold">{row.item}</td>
                      <td className="py-3 px-4 text-center">{row.transaksi}</td>
                      <td className="py-3 px-4 text-center">{formatJt(row.pendapatanJt)}</td>
                      <td className="py-3 px-4 text-center">{row.kontribusi}%</td>
                      <td className="py-3 px-4 text-center font-bold">{row.vsPrev}</td>
                      <td className="py-3 px-4 text-center">{formatRb(row.avgRb)}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="bg-[#c8c4c0] text-[#24140b] font-bold border-t border-[#b8b3ae]">
                    <td className="py-3 px-4 text-left">Total</td>
                    <td className="py-3 px-4 text-center">{salesTotals.totalTransaksi}</td>
                    <td className="py-3 px-4 text-center">{formatJt(salesTotals.totalPendapatan)}</td>
                    <td className="py-3 px-4 text-center">100%</td>
                    <td className="py-3 px-4 text-center">+8%</td>
                    <td className="py-3 px-4 text-center">{formatRb(salesTotals.avgRb)}</td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* TAB 2: PARTNER (GAMBAR 1)                                      */}
      {/* ============================================================== */}
      {activeTab === "partner" && (
        <div className="space-y-4">
          {/* Row 1: 4 KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            <div className="bg-white border border-[#e5e0db] rounded-none p-4">
              <div className="flex items-baseline gap-1.5">
                <span className="text-xs text-[#5e544d] font-normal">Partner baru</span>
                {comparePrev && (
                  <span className="text-[10px] font-bold text-[#24140b]">+2</span>
                )}
              </div>
              <div className="text-2xl sm:text-[26px] font-extrabold text-[#24140b] mt-1.5 tracking-tight">
                {Math.max(1, Math.round(6 * m))}
              </div>
            </div>

            <div className="bg-white border border-[#e5e0db] rounded-none p-4">
              <div className="flex items-baseline gap-1.5">
                <span className="text-xs text-[#5e544d] font-normal">Partner aktif</span>
                {comparePrev && (
                  <span className="text-[10px] font-bold text-[#24140b]">+3</span>
                )}
              </div>
              <div className="text-2xl sm:text-[26px] font-extrabold text-[#24140b] mt-1.5 tracking-tight">
                {Math.max(1, Math.round(21 * (isDefault ? 1 : m > 1 ? Math.sqrt(m) : Math.max(0.4, m))))}
              </div>
            </div>

            <div className="bg-white border border-[#e5e0db] rounded-none p-4">
              <div className="flex items-baseline gap-1.5">
                <span className="text-xs text-[#5e544d] font-normal">Konversi daftar ke beli</span>
                {comparePrev && (
                  <span className="text-[10px] font-bold text-[#24140b]">+5%</span>
                )}
              </div>
              <div className="text-2xl sm:text-[26px] font-extrabold text-[#24140b] mt-1.5 tracking-tight">
                83%
              </div>
            </div>

            <div className="bg-white border border-[#e5e0db] rounded-none p-4">
              <span className="text-xs text-[#5e544d] font-normal block">Partner nonaktif</span>
              <div className="text-2xl sm:text-[26px] font-extrabold text-[#24140b] mt-1.5 tracking-tight">
                2
              </div>
            </div>
          </div>

          {/* Row 2: Alur Partner baru (8 cols) + Partner per package (4 cols) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-stretch">
            <div className="lg:col-span-8 bg-white border border-[#e5e0db] rounded-none p-4 sm:p-5 flex flex-col justify-between">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-sm font-bold text-[#24140b]">Alur Partner baru</h2>
                <span className="text-[11px] text-[#8c827a]">periode ini</span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 items-end">
                <div className="flex flex-col">
                  <span className="text-[11px] text-[#5e544d] font-normal">Daftar</span>
                  <div className="flex items-baseline justify-between mb-2">
                    <span className="text-lg font-extrabold text-[#24140b]">
                      {Math.max(1, Math.round(6 * m))}
                    </span>
                  </div>
                  <div className="h-[132px] flex items-end">
                    <div className="w-full h-full bg-[#fff1d6] border border-[#e2d2b8] rounded-none" />
                  </div>
                </div>

                <div className="flex flex-col">
                  <span className="text-[11px] text-[#5e544d] font-normal">Verifikasi akun</span>
                  <div className="flex items-baseline justify-between mb-2">
                    <span className="text-lg font-extrabold text-[#24140b]">
                      {Math.max(1, Math.round(6 * m))}
                    </span>
                    <span className="text-[10px] font-bold text-[#24140b]">100%</span>
                  </div>
                  <div className="h-[132px] flex items-end">
                    <div className="w-full h-full bg-[#ffe3a2] border border-[#d6c29d] rounded-none" />
                  </div>
                </div>

                <div className="flex flex-col">
                  <span className="text-[11px] text-[#5e544d] font-normal">Beli package</span>
                  <div className="flex items-baseline justify-between mb-2">
                    <span className="text-lg font-extrabold text-[#24140b]">
                      {Math.max(1, Math.round(5 * m))}
                    </span>
                  </div>
                  <div className="h-[132px] flex flex-col justify-end">
                    <span className="text-[10px] font-bold text-[#24140b] text-right mb-1">
                      83%
                    </span>
                    <div className="w-full h-[108px] bg-[#fcb040] border border-[#df9a30] rounded-none" />
                  </div>
                </div>

                <div className="flex flex-col">
                  <span className="text-[11px] text-[#5e544d] font-normal">Publish pertama</span>
                  <div className="flex items-baseline justify-between mb-2">
                    <span className="text-lg font-extrabold text-[#24140b]">
                      {Math.max(1, Math.round(4 * m))}
                    </span>
                  </div>
                  <div className="h-[132px] flex flex-col justify-end">
                    <span className="text-[10px] font-bold text-[#24140b] text-right mb-1">
                      80%
                    </span>
                    <div className="w-full h-[86px] bg-[#3c2213] rounded-none" />
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-4 bg-white border border-[#e5e0db] rounded-none p-4 sm:p-5 flex flex-col">
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-sm font-bold text-[#24140b]">Partner per package</h2>
                <span className="text-[11px] text-[#8c827a]">
                  {partnerPerPackage.reduce((a, b) => a + b.count, 0)} aktif
                </span>
              </div>

              <div className="space-y-5">
                {partnerPerPackage.map((row) => {
                  const widthPct = Math.round((row.count / maxPartnerPkg) * 100);
                  return (
                    <div key={row.name}>
                      <div className="flex items-center justify-between text-xs mb-2">
                        <span className="text-[#24140b] font-medium">{row.name}</span>
                        <span className="font-bold text-[#24140b]">
                          {row.count} ({row.pct}%)
                        </span>
                      </div>
                      <div className="w-full h-2 bg-[#c8c4c0] rounded-none overflow-hidden">
                        <div
                          className="h-full bg-[#f5a638] rounded-none transition-all duration-300"
                          style={{ width: `${widthPct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Row 3: Kuota hampir habis (7 cols) + Segera dinonaktifkan (5 cols) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-stretch">
            <div className="lg:col-span-7 bg-white border border-[#e5e0db] rounded-none p-4 sm:p-5">
              <h2 className="text-sm font-bold text-[#24140b] mb-3">Kuota hampir habis</h2>

              <div className="overflow-x-auto border border-[#e5e0db] rounded-none">
                <table className="w-full border-collapse text-xs">
                  <thead>
                    <tr className="bg-[#f5a638] text-[#24140b] font-bold text-[11px]">
                      <th className="py-2.5 px-4 text-left">Partner</th>
                      <th className="py-2.5 px-4 text-left">Package</th>
                      <th className="py-2.5 px-4 text-left">Kuota</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#e5e0db] bg-white text-[#24140b]">
                    {filteredQuotaNearLimit.map((row) => {
                      const pct = Math.min(100, Math.round((row.used / row.max) * 100));
                      return (
                        <tr key={row.partner} className="hover:bg-[#faf8f5] transition-colors">
                          <td className="py-3.5 px-4 font-bold">{row.partner}</td>
                          <td className="py-3.5 px-4 text-[#5e544d]">{row.pkg}</td>
                          <td className="py-3.5 px-4">
                            <div className="flex items-center gap-3 min-w-[140px]">
                              <div className="flex-1 h-1.5 bg-[#e5e0db] rounded-none overflow-hidden">
                                <div
                                  className={`h-full rounded-none ${
                                    row.dark ? "bg-[#3c2213]" : "bg-[#f5a638]"
                                  }`}
                                  style={{ width: `${pct}%` }}
                                />
                              </div>
                              <span className="text-xs font-medium text-[#24140b] shrink-0">
                                {row.used}/{row.max}
                              </span>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="lg:col-span-5 bg-white border border-[#e5e0db] rounded-none p-4 sm:p-5">
              <h2 className="text-sm font-bold text-[#24140b] mb-3">Segera dinonaktifkan</h2>

              <div className="overflow-x-auto border border-[#e5e0db] rounded-none">
                <table className="w-full border-collapse text-xs">
                  <thead>
                    <tr className="bg-[#f5a638] text-[#24140b] font-bold text-[11px]">
                      <th className="py-2.5 px-4 text-left">Partner</th>
                      <th className="py-2.5 px-4 text-left">Aktivitas terakhir</th>
                      <th className="py-2.5 px-4 text-left">Sisa waktu</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#e5e0db] bg-white text-[#24140b]">
                    {BASE_SOON_DEACTIVATED.map((row) => (
                      <tr key={row.partner} className="hover:bg-[#faf8f5] transition-colors">
                        <td className="py-3.5 px-4 font-bold">{row.partner}</td>
                        <td className="py-3.5 px-4 text-[#5e544d]">{row.lastActive}</td>
                        <td className="py-3.5 px-4 font-bold text-[#24140b]">{row.remaining}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* TAB 3: PENGGUNAAN (GAMBAR 2)                                   */}
      {/* ============================================================== */}
      {activeTab === "penggunaan" && (
        <div className="space-y-4">
          {/* Row 1: 4 KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            <div className="bg-white border border-[#e5e0db] rounded-none p-4">
              <div className="flex items-baseline gap-1.5">
                <span className="text-xs text-[#5e544d] font-normal">Invitation published</span>
                {comparePrev && (
                  <span className="text-[10px] font-bold text-[#24140b]">+9%</span>
                )}
              </div>
              <div className="text-2xl sm:text-[26px] font-extrabold text-[#24140b] mt-1.5 tracking-tight">
                {Math.max(1, Math.round(156 * m))}
              </div>
            </div>

            <div className="bg-white border border-[#e5e0db] rounded-none p-4">
              <div className="flex items-baseline gap-1.5">
                <span className="text-xs text-[#5e544d] font-normal">Quota terpakai</span>
                {comparePrev && (
                  <span className="text-[10px] font-bold text-[#24140b]">+14%</span>
                )}
              </div>
              <div className="text-2xl sm:text-[26px] font-extrabold text-[#24140b] mt-1.5 tracking-tight">
                {Math.max(1, Math.round(214 * m))}
              </div>
            </div>

            <div className="bg-white border border-[#e5e0db] rounded-none p-4">
              <div className="flex items-baseline gap-1.5">
                <span className="text-xs text-[#5e544d] font-normal">Dipublish periode ini</span>
                {comparePrev && (
                  <span className="text-[10px] font-bold text-[#24140b]">+11%</span>
                )}
              </div>
              <div className="text-2xl sm:text-[26px] font-extrabold text-[#24140b] mt-1.5 tracking-tight">
                {Math.max(1, Math.round(122 * m))}
              </div>
            </div>

            <div className="bg-white border border-[#e5e0db] rounded-none p-4">
              <span className="text-xs text-[#5e544d] font-normal block">Expired</span>
              <div className="text-2xl sm:text-[26px] font-extrabold text-[#24140b] mt-1.5 tracking-tight">
                {Math.max(1, Math.round(58 * m))}
              </div>
            </div>
          </div>

          {/* Row 2: Invitation dipublish per minggu (8 cols) + Status invitation (4 cols) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-stretch">
            <div className="lg:col-span-8 bg-white border border-[#e5e0db] rounded-none p-4 sm:p-5 flex flex-col justify-between">
              <h2 className="text-sm font-bold text-[#24140b] mb-3">
                Invitation dipublish per minggu
              </h2>

              <div className="w-full h-[195px]">
                <svg viewBox="0 0 540 185" className="w-full h-full overflow-visible" fill="none">
                  {yUsageTicks.map((val) => {
                    const y = 152 - (val / usageChart.yMax) * 130;
                    return (
                      <g key={val}>
                        <text
                          x="26"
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
                          x2="528"
                          y2={y}
                          stroke={val === 0 ? "#d9d2cb" : "#ece7e1"}
                          strokeWidth="1"
                        />
                      </g>
                    );
                  })}

                  {usageChart.bars.map((bar, idx) => {
                    const slotW = (528 - 34) / usageChart.bars.length;
                    const barW = Math.min(58, Math.max(30, slotW * 0.58));
                    const cx = 34 + slotW * idx + slotW / 2;
                    const x = cx - barW / 2;
                    const h = Math.max(4, (bar.value / usageChart.yMax) * 130);
                    const y = 152 - h;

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
                          height={h}
                          fill={bar.highlight ? "#fcb040" : "#ffe3a2"}
                          stroke={bar.highlight ? "#d99228" : "#d6c29d"}
                          strokeWidth="1"
                        />
                        <text
                          x={cx}
                          y="170"
                          fill="#8c827a"
                          fontSize={usageChart.bars.length > 5 ? "8.5" : "9.5"}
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

            <div className="lg:col-span-4 bg-white border border-[#e5e0db] rounded-none p-4 sm:p-5 flex flex-col">
              <h2 className="text-sm font-bold text-[#24140b] mb-5">Status invitation</h2>

              <div className="space-y-5">
                {[
                  { label: "Draft", count: Math.max(1, Math.round(28 * m)), pct: 18, color: "bg-[#8c8580]" },
                  { label: "Published", count: Math.max(1, Math.round(156 * m)), pct: 100, color: "bg-[#f5a638]" },
                  { label: "Expired", count: Math.max(1, Math.round(58 * m)), pct: 37, color: "bg-[#3c2213]" },
                ].map((item) => (
                  <div key={item.label}>
                    <div className="flex items-center justify-between text-xs mb-2">
                      <span className="text-[#24140b] font-medium">{item.label}</span>
                      <span className="font-bold text-[#24140b]">{item.count}</span>
                    </div>
                    <div className="w-full h-2 bg-[#c8c4c0] rounded-none overflow-hidden">
                      <div
                        className={`h-full rounded-none transition-all duration-300 ${item.color}`}
                        style={{ width: `${item.pct}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Row 3: Template paling banyak dipakai (8 cols) + Widget paling banyak dipakai (4 cols) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-stretch">
            <div className="lg:col-span-8 bg-white border border-[#e5e0db] rounded-none p-4 sm:p-5">
              <h2 className="text-sm font-bold text-[#24140b] mb-3">
                Template paling banyak dipakai
              </h2>

              <div className="overflow-x-auto border border-[#e5e0db] rounded-none">
                <table className="w-full border-collapse text-xs">
                  <thead>
                    <tr className="bg-[#f5a638] text-[#24140b] font-bold text-[11px]">
                      <th className="py-2.5 px-3.5 text-left w-10">#</th>
                      <th className="py-2.5 px-3.5 text-left">Template</th>
                      <th className="py-2.5 px-3.5 text-left">Level</th>
                      <th className="py-2.5 px-3.5 text-left">Dipakai</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#e5e0db] bg-white text-[#24140b]">
                    {filteredTopTemplates.map((tpl) => {
                      const pct = Math.round((tpl.used / maxTemplateUsed) * 100);
                      return (
                        <tr key={tpl.name} className="hover:bg-[#faf8f5] transition-colors">
                          <td className="py-3 px-3.5 font-bold">{tpl.rank}</td>
                          <td className="py-3 px-3.5 font-bold">{tpl.name}</td>
                          <td className="py-3 px-3.5 text-[#5e544d]">{tpl.level}</td>
                          <td className="py-3 px-3.5">
                            <div className="flex items-center gap-3 min-w-[160px]">
                              <div className="flex-1 h-1.5 bg-[#c8c4c0] rounded-none overflow-hidden">
                                <div
                                  className="h-full bg-[#f5a638] rounded-none"
                                  style={{ width: `${pct}%` }}
                                />
                              </div>
                              <span className="font-bold text-[#24140b] w-7 text-right shrink-0">
                                {tpl.used}
                              </span>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="lg:col-span-4 bg-white border border-[#e5e0db] rounded-none p-4 sm:p-5 flex flex-col justify-between">
              <h2 className="text-sm font-bold text-[#24140b] mb-3.5">
                Widget paling banyak dipakai
              </h2>

              <div className="space-y-3.5 my-auto">
                {BASE_TOP_WIDGETS.map((w) => {
                  const scaled = Math.max(1, Math.round(w.count * m));
                  const maxW = Math.max(1, Math.round(BASE_TOP_WIDGETS[0].count * m));
                  const pct = Math.round((scaled / maxW) * 100);
                  return (
                    <div key={w.name}>
                      <div className="flex items-center justify-between text-xs mb-1.5">
                        <span className="text-[#24140b] font-medium">{w.name}</span>
                        <span className="font-bold text-[#24140b]">{scaled}</span>
                      </div>
                      <div className="w-full h-1.5 bg-[#c8c4c0] rounded-none overflow-hidden">
                        <div
                          className={`h-full rounded-none ${
                            w.dark ? "bg-[#3c2213]" : "bg-[#f5a638]"
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* 4. MODAL EXPORT LAPORAN (GAMBAR 4)                             */}
      {/* ============================================================== */}
      {isExportModalOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-[1px] animate-fadeIn">
          <div className="bg-white rounded-none border border-[#e5e0db] max-w-[430px] w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#f0ece7] pb-3">
              <h3 className="text-base font-bold text-[#24140b]">Export laporan</h3>
              <button
                type="button"
                onClick={() => setIsExportModalOpen(false)}
                className="text-neutral-500 hover:text-[#24140b] text-sm cursor-pointer"
                aria-label="Tutup"
              >
                ✕
              </button>
            </div>

            <div>
              <label className="text-xs font-bold text-[#24140b] block mb-1.5">
                Laporan
              </label>
              <input
                type="text"
                readOnly
                value={activeTabDisplayName}
                className="w-full border border-[#e5e0db] rounded-none px-3 py-2 text-xs text-[#24140b] bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-[#24140b] block mb-1.5">
                Periode
              </label>
              <input
                type="text"
                readOnly
                value={activePeriodLabel}
                className="w-full border border-[#e5e0db] rounded-none px-3 py-2 text-xs text-[#24140b] bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-[#24140b] block mb-1.5">
                Format
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setExportFormat("CSV")}
                  className={`p-3 border rounded-none flex items-center gap-2.5 text-xs font-bold transition-colors cursor-pointer ${
                    exportFormat === "CSV"
                      ? "bg-[#f5a638] border-[#e09228] text-[#24140b]"
                      : "bg-white border-[#e5e0db] text-[#24140b] hover:bg-[#faf8f5]"
                  }`}
                >
                  <span
                    className={`w-3.5 h-3.5 rounded-full border-2 flex items-center justify-center ${
                      exportFormat === "CSV"
                        ? "border-[#24140b] bg-white"
                        : "border-[#5e544d] bg-white"
                    }`}
                  >
                    {exportFormat === "CSV" && (
                      <span className="w-1.5 h-1.5 rounded-full bg-[#24140b]" />
                    )}
                  </span>
                  <span>CSV</span>
                </button>

                <button
                  type="button"
                  onClick={() => setExportFormat("PDF")}
                  className={`p-3 border rounded-none flex items-center gap-2.5 text-xs font-bold transition-colors cursor-pointer ${
                    exportFormat === "PDF"
                      ? "bg-[#f5a638] border-[#e09228] text-[#24140b]"
                      : "bg-white border-[#e5e0db] text-[#24140b] hover:bg-[#faf8f5]"
                  }`}
                >
                  <span
                    className={`w-3.5 h-3.5 rounded-full border-2 flex items-center justify-center ${
                      exportFormat === "PDF"
                        ? "border-[#24140b] bg-white"
                        : "border-[#5e544d] bg-white"
                    }`}
                  >
                    {exportFormat === "PDF" && (
                      <span className="w-1.5 h-1.5 rounded-full bg-[#24140b]" />
                    )}
                  </span>
                  <span>PDF</span>
                </button>
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-[#24140b] block mb-2">
                Sertakan
              </label>
              <div className="space-y-2.5">
                {exportSectionOptions.map((opt) => {
                  const checked = Boolean(includeSections[opt.key]);
                  return (
                    <label
                      key={opt.key}
                      className="flex items-center gap-2.5 text-xs text-[#24140b] cursor-pointer"
                    >
                      <button
                        type="button"
                        role="checkbox"
                        aria-checked={checked}
                        onClick={() => toggleInclude(opt.key)}
                        className={`w-4 h-4 rounded-none flex items-center justify-center text-[10px] font-bold transition-colors cursor-pointer ${
                          checked
                            ? "bg-[#3c2213] text-white border border-[#3c2213]"
                            : "bg-white text-transparent border border-[#cfc6be]"
                        }`}
                      >
                        ✓
                      </button>
                      <span>{opt.label}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            <div className="flex justify-end gap-2.5 pt-3">
              <button
                type="button"
                onClick={() => setIsExportModalOpen(false)}
                className="bg-white hover:bg-neutral-50 border border-[#e5e0db] text-[#24140b] font-bold text-xs px-6 py-2 rounded-none transition-colors cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleConfirmExport}
                className="bg-[#f5a638] hover:bg-[#e09228] border border-[#e09228] text-[#24140b] font-bold text-xs px-7 py-2 rounded-none transition-colors cursor-pointer"
              >
                Export
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
