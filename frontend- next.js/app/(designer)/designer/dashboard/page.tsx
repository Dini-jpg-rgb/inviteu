"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import dynamic from "next/dynamic";
import { AlertCircle, Play, RefreshCw, Upload } from "lucide-react";
import { App as AntdApp } from "antd";
import {
  LocalDesignerTemplate,
  useDesignerTemplates,
} from "../DesignerTemplatesContext";
import { getTierLabel } from "../utils/tierUtils";
import {
  DesignerStatusTag,
  normalizeDesignerStatus,
} from "../components/DesignerStatusTag";

const importWizardLoader = () =>
  import("../templates/components/TemplateImportWizardModal").then(
    (mod) => mod.TemplateImportWizardModal
  );

const TemplateImportWizardModal = dynamic(importWizardLoader, { ssr: false });

type PeriodKey = "7d" | "30d" | "90d" | "1y";
type ChartRangeKey = "7d" | "30d" | "1y";

const PERIOD_OPTIONS: Array<{
  key: PeriodKey;
  label: string;
  compareLabel: string;
  days: number;
}> = [
  { key: "7d", label: "7 Hari", compareLabel: "7 hari terakhir", days: 7 },
  { key: "30d", label: "30 Hari", compareLabel: "30 hari terakhir", days: 30 },
  { key: "90d", label: "90 Hari", compareLabel: "90 hari terakhir", days: 90 },
  { key: "1y", label: "Tahun Ini", compareLabel: "tahun ini", days: 365 },
];

const SHORT_DAY_NAMES = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];
const SHORT_MONTH_NAMES = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Agu",
  "Sep",
  "Okt",
  "Nov",
  "Des",
];

function getTemplateTimestampMs(t: LocalDesignerTemplate): number {
  const updated = new Date(t.updated_at || t.created_at || 0).getTime();
  if (!Number.isNaN(updated) && updated > 0) return updated;
  const created = new Date(t.created_at || 0).getTime();
  return !Number.isNaN(created) && created > 0 ? created : Date.now();
}

function buildTrendSeriesFromTemplates(
  templates: LocalDesignerTemplate[],
  range: ChartRangeKey
): { labels: string[]; values: number[]; peakIndex: number } {
  const now = new Date();
  const endOfToday = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
    23,
    59,
    59,
    999
  ).getTime();

  const timestamps = templates.map(getTemplateTimestampMs);

  if (range === "7d") {
    const labels: string[] = [];
    const values: number[] = [];
    const dayMs = 24 * 60 * 60 * 1000;
    for (let i = 6; i >= 0; i--) {
      const bucketEnd = endOfToday - i * dayMs;
      const bucketStart = bucketEnd - dayMs + 1;
      const d = new Date(bucketEnd);
      labels.push(SHORT_DAY_NAMES[d.getDay()]);
      values.push(
        timestamps.filter((ts) => ts >= bucketStart && ts <= bucketEnd).length
      );
    }
    const peakIndex = values.reduce(
      (best, v, idx, arr) => (v >= arr[best] ? idx : best),
      values.length - 1
    );
    return { labels, values, peakIndex };
  }

  if (range === "30d") {
    const labels: string[] = [];
    const values: number[] = [];
    const bucketDays = 5;
    const bucketMs = bucketDays * 24 * 60 * 60 * 1000;
    for (let i = 5; i >= 0; i--) {
      const bucketEnd = endOfToday - i * bucketMs;
      const bucketStart = bucketEnd - bucketMs + 1;
      const d = new Date(bucketEnd);
      labels.push(`${d.getDate()} ${SHORT_MONTH_NAMES[d.getMonth()]}`);
      values.push(
        timestamps.filter((ts) => ts >= bucketStart && ts <= bucketEnd).length
      );
    }
    const peakIndex = values.reduce(
      (best, v, idx, arr) => (v >= arr[best] ? idx : best),
      values.length - 1
    );
    return { labels, values, peakIndex };
  }

  // 1y: 6 bucket per 2 bulan
  const labels: string[] = [];
  const values: number[] = [];
  for (let i = 5; i >= 0; i--) {
    const endMonthDate = new Date(now.getFullYear(), now.getMonth() - i * 2 + 1, 0, 23, 59, 59, 999);
    const startMonthDate = new Date(now.getFullYear(), now.getMonth() - i * 2 - 1, 1, 0, 0, 0, 0);
    labels.push(SHORT_MONTH_NAMES[endMonthDate.getMonth()]);
    values.push(
      timestamps.filter(
        (ts) => ts >= startMonthDate.getTime() && ts <= endMonthDate.getTime()
      ).length
    );
  }
  const peakIndex = values.reduce(
    (best, v, idx, arr) => (v >= arr[best] ? idx : best),
    values.length - 1
  );
  return { labels, values, peakIndex };
}

function buildActivityBarsFromTemplates(
  templates: LocalDesignerTemplate[],
  days: number
): { totalInPeriod: number; bars: number[] } {
  const now = Date.now();
  const windowMs = days * 24 * 60 * 60 * 1000;
  const startMs = now - windowMs;
  const bucketCount = 10;
  const bucketMs = windowMs / bucketCount;
  const counts = Array.from({ length: bucketCount }, () => 0);

  let totalInPeriod = 0;
  templates.forEach((t) => {
    const ts = getTemplateTimestampMs(t);
    if (ts >= startMs && ts <= now + 60_000) {
      totalInPeriod++;
      const idx = Math.min(
        bucketCount - 1,
        Math.max(0, Math.floor((ts - startMs) / bucketMs))
      );
      counts[idx]++;
    }
  });

  const maxCount = Math.max(...counts, 1);
  const bars = counts.map((c) =>
    c === 0 ? 14 : Math.max(24, Math.round((c / maxCount) * 100))
  );
  return { totalInPeriod, bars };
}

function formatRelativeDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Baru saja";
  const diffMs = Date.now() - date.getTime();
  const diffDays = Math.max(0, Math.floor(diffMs / (1000 * 60 * 60 * 24)));
  if (diffDays === 0) return "Hari ini";
  if (diffDays === 1) return "1 hari lalu";
  if (diffDays < 30) return `${diffDays} hari lalu`;
  return date.toLocaleDateString("id-ID", { day: "numeric", month: "short" });
}

function buildSmoothPath(points: Array<{ x: number; y: number }>) {
  if (points.length === 0) return "";
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i];
    const p1 = points[i + 1];
    const cx = (p0.x + p1.x) / 2;
    d += ` C ${cx} ${p0.y}, ${cx} ${p1.y}, ${p1.x} ${p1.y}`;
  }
  return d;
}

export default function DesignerDashboardPage() {
  const { message } = AntdApp.useApp();
  const {
    templates,
    isInitialized,
    isRefreshing,
    apiError,
    refreshWorkspace,
    importTemplate,
    reuploadRejectedTemplate,
  } = useDesignerTemplates();

  const [period, setPeriod] = useState<PeriodKey>("30d");
  const [chartRange, setChartRange] = useState<ChartRangeKey>("30d");
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [reuploadTarget, setReuploadTarget] =
    useState<LocalDesignerTemplate | null>(null);

  const metrics = useMemo(() => {
    let approved = 0;
    let draft = 0;
    let inReview = 0;
    let rejected = 0;
    let tier1 = 0;
    let tier2 = 0;
    let tier3 = 0;

    templates.forEach((t) => {
      const st = normalizeDesignerStatus(t.status);
      if (st === "approved") approved++;
      else if (st === "in_review") inReview++;
      else if (st === "rejected" || Boolean(t.rejection_note)) rejected++;
      else draft++;

      const tier = getTierLabel(t.packageTier);
      if (tier === "Tier 3") tier3++;
      else if (tier === "Tier 2") tier2++;
      else tier1++;
    });

    const total = templates.length;
    const nonApproved = total - approved;
    const approvedRatio = total > 0 ? approved / total : 0;

    return {
      total,
      approved,
      draft,
      inReview,
      rejected,
      nonApproved,
      approvedRatio,
      tier1,
      tier2,
      tier3,
      tier2And3: tier2 + tier3,
    };
  }, [templates]);

  const rejectedTemplates = useMemo(
    () =>
      templates.filter(
        (t) =>
          normalizeDesignerStatus(t.status) === "rejected" ||
          Boolean(t.rejection_note)
      ),
    [templates]
  );

  const queueTemplates = useMemo(() => {
    const prioritized = [...templates].sort((a, b) => {
      const rank = (t: LocalDesignerTemplate) => {
        const s = normalizeDesignerStatus(t.status);
        if (s === "rejected" || Boolean(t.rejection_note)) return 0;
        if (s === "in_review") return 1;
        if (s === "draft") return 2;
        return 3;
      };
      const diff = rank(a) - rank(b);
      if (diff !== 0) return diff;
      return new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime();
    });
    return prioritized.slice(0, 5);
  }, [templates]);

  const activePeriodMeta =
    PERIOD_OPTIONS.find((p) => p.key === period) || PERIOD_OPTIONS[1];

  const { totalInPeriod: activityTotal, bars: miniBars } = useMemo(
    () => buildActivityBarsFromTemplates(templates, activePeriodMeta.days),
    [templates, activePeriodMeta.days]
  );

  const radius = 34;
  const circumference = 2 * Math.PI * radius;
  const approvedDash = circumference * metrics.approvedRatio;

  const series = useMemo(
    () => buildTrendSeriesFromTemplates(templates, chartRange),
    [templates, chartRange]
  );

  const chartWidth = 560;
  const chartHeight = 190;
  const padX = 24;
  const padTop = 26;
  const padBottom = 26;
  const maxVal = Math.max(...series.values, 4);

  const chartPoints = series.values.map((val, idx) => {
    const x =
      padX +
      (idx / Math.max(1, series.values.length - 1)) * (chartWidth - padX * 2);
    const y =
      padTop + (1 - val / (maxVal * 1.2)) * (chartHeight - padTop - padBottom);
    return { x, y, val, label: series.labels[idx] };
  });

  const linePath = buildSmoothPath(chartPoints);
  const areaPath =
    chartPoints.length > 0
      ? `${linePath} L ${chartPoints[chartPoints.length - 1].x} ${
          chartHeight - padBottom
        } L ${chartPoints[0].x} ${chartHeight - padBottom} Z`
      : "";

  const activePointIdx = hoveredIdx ?? series.peakIndex;
  const activePoint = chartPoints[activePointIdx] || chartPoints[0];

  const todayFormatted = useMemo(() => {
    return new Date().toLocaleDateString("id-ID", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  }, []);

  const openReuploadModal = (template: LocalDesignerTemplate) => {
    setReuploadTarget(template);
    setIsImportModalOpen(true);
  };

  if (!isInitialized && templates.length === 0) {
    return (
      <div className="space-y-3.5 animate-pulse">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-2.5 border-b border-[#E4DDD4]">
          <div className="space-y-1.5">
            <div className="h-6 w-32 rounded bg-[#E4DDD4]" />
            <div className="h-3.5 w-52 rounded bg-[#ECE6DE]" />
          </div>
          <div className="h-8 w-68 rounded-md bg-[#E4DDD4]" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-[1.45fr_1fr_1fr] gap-3.5">
          <div className="h-36 rounded-md bg-[#361E10]/85" />
          <div className="h-36 rounded-md bg-white border border-[#E4DDD4]" />
          <div className="h-36 rounded-md bg-white border border-[#E4DDD4]" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          <div className="h-24 rounded-md bg-white border border-[#E4DDD4]" />
          <div className="h-24 rounded-md bg-white border border-[#E4DDD4]" />
          <div className="h-24 rounded-md bg-white border border-[#E4DDD4]" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-[1.75fr_1fr] gap-3.5">
          <div className="h-64 rounded-md bg-white border border-[#E4DDD4]" />
          <div className="h-64 rounded-md bg-white border border-[#E4DDD4]" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3.5">
      {/* 1. Header & Period Switcher */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-2.5 pb-2.5 border-b border-[#E4DDD4]">
        <div>
          <h1 className="text-xl font-bold text-[#24140B] tracking-tight m-0">
            Dashboard
          </h1>
          <p
            suppressHydrationWarning
            className="text-xs text-[#7A6C61] mt-0.5 mb-0"
          >
            Ringkasan katalog template · {todayFormatted}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center rounded-md bg-white border border-[#DFD7CD] p-0.5">
            {PERIOD_OPTIONS.map((opt) => {
              const active = period === opt.key;
              return (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => setPeriod(opt.key)}
                  className={`px-2.5 py-1 rounded text-xs font-semibold transition-colors cursor-pointer ${
                    active
                      ? "bg-[#361E10] text-white"
                      : "text-[#7A6C61] hover:text-[#24140B]"
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => void refreshWorkspace()}
            disabled={isRefreshing}
            title="Sinkronkan ulang data dari server"
            className="h-8 w-8 rounded-md border border-[#DFD7CD] bg-white hover:border-[#D98218] text-[#5A4B40] hover:text-[#24140B] inline-flex items-center justify-center transition-colors cursor-pointer disabled:opacity-60"
          >
            <RefreshCw size={13} className={isRefreshing ? "animate-spin" : ""} />
          </button>

          <button
            type="button"
            onMouseEnter={() => {
              void importWizardLoader();
            }}
            onClick={() => {
              setReuploadTarget(null);
              setIsImportModalOpen(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-md bg-[#F5A638] hover:bg-[#E39422] px-3 py-1.5 text-xs font-bold text-[#24140B] transition-colors cursor-pointer"
          >
            <Upload size={14} strokeWidth={2.2} />
            <span>Upload Template</span>
          </button>
        </div>
      </div>

      {apiError && (
        <div className="rounded-md border border-[#F5C2C0] bg-[#FDECEC] px-3.5 py-2.5 text-xs text-[#B42318] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <AlertCircle size={15} className="shrink-0" />
            <span className="truncate">{apiError}</span>
          </div>
          <button
            type="button"
            onClick={() => void refreshWorkspace()}
            className="shrink-0 rounded bg-[#B42318] hover:bg-[#961D13] px-2.5 py-1 text-[11px] font-semibold text-white cursor-pointer"
          >
            Coba Lagi
          </button>
        </div>
      )}

      {/* 2. Top Row: Dark Espresso Hero + Status Donut + Activity Bars */}
      <div className="grid grid-cols-1 lg:grid-cols-[1.45fr_1fr_1fr] gap-3.5">
        {/* Card 1: Total Template */}
        <div className="relative overflow-hidden rounded-md bg-[#361E10] border border-[#2B170B] p-4 text-white flex flex-col justify-between min-h-[144px]">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[#D2B9A5]">
              TOTAL TEMPLATE
            </div>
            <div className="mt-1 text-2xl sm:text-[28px] font-extrabold tracking-tight leading-none tabular-nums">
              {metrics.total}{" "}
              <span className="text-sm font-semibold text-[#F5A638]">
                Template
              </span>
            </div>
            <div className="mt-1.5 text-[11px] text-[#C7B2A1]">
              {metrics.approved} published · {metrics.draft + metrics.inReview}{" "}
              dalam proses · {metrics.rejected} ditolak
            </div>
          </div>

          <svg
            viewBox="0 0 320 56"
            className="w-full h-10 mt-1.5"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="heroSparkFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#F5A638" stopOpacity="0.32" />
                <stop offset="100%" stopColor="#F5A638" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path
              d="M 0 50 C 48 44, 78 40, 122 33 C 168 26, 204 29, 248 18 C 276 11, 298 13, 314 7 L 314 56 L 0 56 Z"
              fill="url(#heroSparkFill)"
            />
            <path
              d="M 0 50 C 48 44, 78 40, 122 33 C 168 26, 204 29, 248 18 C 276 11, 298 13, 314 7"
              fill="none"
              stroke="#F5A638"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            <circle cx="314" cy="7" r="3" fill="#FFCE73" />
          </svg>
        </div>

        {/* Card 2: Status Donut */}
        <div className="rounded-md bg-white border border-[#E4DDD4] p-4 flex flex-col justify-between min-h-[144px]">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[#7A6C61]">
            STATUS TEMPLATE
          </div>

          <div className="mt-2 flex items-center justify-between gap-3.5">
            <div className="relative w-20 h-20 shrink-0">
              <svg viewBox="0 0 88 88" className="w-full h-full -rotate-90">
                <circle
                  cx="44"
                  cy="44"
                  r={radius}
                  fill="none"
                  stroke="#EFEAE2"
                  strokeWidth="9"
                />
                <circle
                  cx="44"
                  cy="44"
                  r={radius}
                  fill="none"
                  stroke="#F5A638"
                  strokeWidth="9"
                  strokeDasharray={`${approvedDash} ${circumference}`}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-base font-extrabold text-[#24140B] leading-none tabular-nums">
                  {metrics.total}
                </span>
                <span className="text-[9.5px] text-[#7A6C61] mt-0.5">total</span>
              </div>
            </div>

            <div className="flex-1 space-y-2">
              <div>
                <div className="flex items-center gap-1.5 text-[11px] text-[#7A6C61]">
                  <span className="w-2 h-2 rounded-xs bg-[#F5A638]" />
                  <span>Published</span>
                </div>
                <div className="text-base font-bold text-[#24140B] leading-tight mt-0.5 pl-3.5 tabular-nums">
                  {metrics.approved}
                </div>
              </div>
              <div>
                <div className="flex items-center gap-1.5 text-[11px] text-[#7A6C61]">
                  <span className="w-2 h-2 rounded-xs bg-[#D8CFC4]" />
                  <span>Draft, Review &amp; Ditolak</span>
                </div>
                <div className="text-base font-bold text-[#24140B] leading-tight mt-0.5 pl-3.5 tabular-nums">
                  {metrics.nonApproved}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Card 3: Activity Bars */}
        <div className="rounded-md bg-white border border-[#E4DDD4] p-4 flex flex-col justify-between min-h-[144px]">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[#7A6C61]">
              AKTIVITAS TEMPLATE
            </div>
            <div className="mt-1 text-2xl font-extrabold text-[#24140B] leading-none tabular-nums">
              {activityTotal}
            </div>
            <div className="mt-1 text-[11px] text-[#7A6C61]">
              pembaruan · {activePeriodMeta.compareLabel}
            </div>
          </div>

          <div className="mt-2.5 flex items-end justify-between gap-1.5 h-11">
            {miniBars.map((heightPct, i) => {
              const isLast = i === miniBars.length - 1;
              const isHigh = heightPct >= 60 && !isLast;
              return (
                <div
                  key={i}
                  className="flex-1 rounded-t-xs transition-all"
                  style={{
                    height: `${heightPct}%`,
                    backgroundColor: isLast
                      ? "#361E10"
                      : isHigh
                      ? "#F5A638"
                      : "#FCE1B1",
                  }}
                />
              );
            })}
          </div>
        </div>
      </div>

      {/* 3. Middle Row: 3 Crisp Metric Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
        <Link
          href="/designer/templates"
          className="group rounded-md bg-white border border-[#E4DDD4] hover:border-[#D98218] p-4 transition-colors flex items-center justify-between gap-4"
        >
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[#7A6C61]">
              DRAFT &amp; MENUNGGU REVIEW
            </div>
            <div className="mt-1.5 flex items-baseline gap-1.5">
              <span className="text-2xl font-extrabold text-[#24140B] leading-none tabular-nums">
                {metrics.draft + metrics.inReview}
              </span>
              <span className="text-xs text-[#7A6C61]">template</span>
            </div>
            <div className="mt-1 text-[11px] text-[#7A6C61]">
              {metrics.draft} draft · {metrics.inReview} menunggu review
            </div>
          </div>

          <svg viewBox="0 0 104 48" className="w-22 h-11 shrink-0" aria-hidden="true">
            <path
              d="M 4 38 C 16 28, 24 38, 38 26 C 52 14, 62 24, 76 14 C 86 7, 94 12, 98 7"
              fill="none"
              stroke="#F5A638"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            <circle cx="98" cy="7" r="3.5" fill="#F5A638" />
          </svg>
        </Link>

        <Link
          href="/designer/templates"
          className="group rounded-md bg-white border border-[#E4DDD4] hover:border-[#D98218] p-4 transition-colors flex items-center justify-between gap-4"
        >
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[#7A6C61]">
              KOLEKSI TIER 2 &amp; 3
            </div>
            <div className="mt-1.5 flex items-baseline gap-1.5">
              <span className="text-2xl font-extrabold text-[#24140B] leading-none tabular-nums">
                {metrics.tier2And3}
              </span>
              <span className="text-xs text-[#7A6C61]">template</span>
            </div>
            <div className="mt-1 text-[11px] text-[#7A6C61]">
              Tier 1: {metrics.tier1} · Tier 2: {metrics.tier2} · Tier 3:{" "}
              {metrics.tier3}
            </div>
          </div>

          <svg viewBox="0 0 72 72" className="w-14 h-14 shrink-0" aria-hidden="true">
            <path d="M 34 38 L 34 10 A 28 28 0 1 0 62 38 Z" fill="#F5A638" />
            <path d="M 39 33 L 39 7 A 26 26 0 0 1 65 33 Z" fill="#F8BA5C" />
          </svg>
        </Link>

        <a
          href="#perlu-tindakan"
          className="group rounded-md bg-white border border-[#E4DDD4] hover:border-[#D98218] p-4 transition-colors flex items-center justify-between gap-4"
        >
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[#7A6C61]">
              DUKUNGAN VIDEO BG (TIER 3)
            </div>
            <div className="mt-1.5 flex items-baseline gap-1.5">
              <span className="text-2xl font-extrabold text-[#24140B] leading-none tabular-nums">
                {metrics.tier3}
              </span>
              <span className="text-xs text-[#7A6C61]">Tier 3</span>
            </div>
            <div className="mt-1 text-[11px] font-medium text-[#5A3D28]">
              Status ditolak saat ini: {metrics.rejected} template
            </div>
          </div>

          <div className="w-12 h-12 rounded-md bg-[#F5A638] flex items-center justify-center shrink-0">
            <Play size={18} className="text-[#24140B] fill-[#24140B] ml-0.5" />
          </div>
        </a>
      </div>

      {/* 4. Perlu Tindakan — Daftar Template Ditolak & Feedback Admin */}
      {rejectedTemplates.length > 0 && (
        <section
          id="perlu-tindakan"
          aria-label="Template Ditolak Perlu Tindakan"
          className="rounded-md border border-[#E2C8A4] bg-[#FAF1E2] p-4 space-y-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[#E2C8A4]">
            <div className="flex items-center gap-2">
              <AlertCircle size={16} className="text-[#B42318] shrink-0" />
              <h2 className="text-sm font-bold text-[#24140B] m-0">
                Perlu Tindakan: {rejectedTemplates.length} Template Ditolak
              </h2>
            </div>
            <span className="text-[11px] font-medium text-[#5A3D28]">
              Perbaiki berdasarkan feedback Admin, lalu upload ulang dan ajukan kembali.
            </span>
          </div>

          <div className="space-y-2.5">
            {rejectedTemplates.map((item) => (
              <div
                key={item.id}
                className="flex flex-col md:flex-row md:items-center justify-between gap-3 rounded-md bg-white border border-[#E4DDD4] p-3"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <div className="relative w-12 h-12 rounded overflow-hidden border border-[#E4DDD4] bg-[#F7F5F2] shrink-0">
                    <Image
                      src={item.thumbnail || "/templates/wedding/couple-main.jpg"}
                      alt={item.name}
                      fill
                      sizes="48px"
                      className="object-cover"
                      unoptimized
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        href={`/designer/templates/${item.id}`}
                        className="text-xs font-bold text-[#24140B] hover:text-[#C97614] truncate"
                      >
                        {item.name}
                      </Link>
                      <span className="rounded bg-[#FAF1E2] border border-[#E5CFAF] px-1.5 py-0.5 text-[10px] font-semibold text-[#6E4411]">
                        {getTierLabel(item.packageTier)}
                      </span>
                      <DesignerStatusTag status={item.status} />
                    </div>
                    <div className="mt-1.5 rounded bg-[#FDECEC] border-l-2 border-[#B42318] px-2.5 py-1.5 text-[11px] text-[#24140B]">
                      <span className="font-bold text-[#B42318]">Feedback Admin: </span>
                      {item.rejection_note ||
                        "Perlu penyesuaian tampilan sebelum diajukan ulang."}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0 self-end md:self-center">
                  <Link
                    href={`/designer/templates/${item.id}`}
                    className="rounded border border-[#DFD7CD] bg-white hover:bg-[#FAF6F0] px-3 py-1.5 text-xs font-semibold text-[#24140B] transition-colors"
                  >
                    Detail
                  </Link>
                  <button
                    type="button"
                    onMouseEnter={() => {
                      void importWizardLoader();
                    }}
                    onClick={() => openReuploadModal(item)}
                    className="inline-flex items-center gap-1.5 rounded bg-[#B42318] hover:bg-[#961D13] px-3 py-1.5 text-xs font-semibold text-white transition-colors cursor-pointer"
                  >
                    <Upload size={12} />
                    <span>Upload Ulang</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 5. Bottom Row: Area Chart (Left) + Queue & Latest List (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-[1.75fr_1fr] gap-3.5">
        {/* Left: Area Chart */}
        <div className="rounded-md bg-white border border-[#E4DDD4] p-4 flex flex-col justify-between">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-sm font-bold text-[#24140B] m-0">
                Tren Publikasi Template
              </h2>
              <p className="text-xs text-[#7A6C61] mt-0.5 mb-0">
                Pembaruan dan pengajuan template ke katalog
              </p>
            </div>

            <div className="inline-flex items-center gap-0.5 rounded bg-[#F7F5F2] border border-[#DFD7CD] p-0.5">
              {(
                [
                  { key: "7d", label: "7 hari" },
                  { key: "30d", label: "30 hari" },
                  { key: "1y", label: "1 tahun" },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => {
                    setChartRange(opt.key);
                    setHoveredIdx(null);
                  }}
                  className={`px-2.5 py-1 rounded-xs text-[11px] font-semibold transition-colors cursor-pointer ${
                    chartRange === opt.key
                      ? "bg-[#361E10] text-white"
                      : "text-[#7A6C61] hover:text-[#24140B]"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-3 relative w-full">
            <svg
              viewBox={`0 0 ${chartWidth} ${chartHeight}`}
              className="w-full h-[185px] overflow-visible"
              role="img"
              aria-label="Grafik tren publikasi template"
            >
              <defs>
                <linearGradient id="trendAreaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#F5A638" stopOpacity="0.3" />
                  <stop offset="100%" stopColor="#F5A638" stopOpacity="0.02" />
                </linearGradient>
              </defs>

              {[0, 0.5, 1].map((ratio, idx) => {
                const y = padTop + ratio * (chartHeight - padTop - padBottom);
                const labelVal = Math.round(maxVal * 1.2 * (1 - ratio));
                return (
                  <g key={idx}>
                    <line
                      x1={padX}
                      x2={chartWidth - padX}
                      y1={y}
                      y2={y}
                      stroke="#EFEAE2"
                      strokeDasharray={idx === 2 ? undefined : "3 3"}
                    />
                    <text x={4} y={y + 3} fontSize="10" fill="#93857A">
                      {labelVal}
                    </text>
                  </g>
                );
              })}

              <path d={areaPath} fill="url(#trendAreaGrad)" />
              <path
                d={linePath}
                fill="none"
                stroke="#F5A638"
                strokeWidth="2.4"
                strokeLinecap="round"
              />

              {activePoint && (
                <g>
                  <line
                    x1={activePoint.x}
                    x2={activePoint.x}
                    y1={activePoint.y}
                    y2={chartHeight - padBottom}
                    stroke="#D9CBB9"
                    strokeDasharray="3 3"
                  />
                  <circle
                    cx={activePoint.x}
                    cy={activePoint.y}
                    r="5"
                    fill="#FFFFFF"
                    stroke="#F5A638"
                    strokeWidth="2.5"
                  />
                  <g
                    transform={`translate(${Math.min(
                      chartWidth - 96,
                      Math.max(24, activePoint.x - 42)
                    )}, ${Math.max(2, activePoint.y - 40)})`}
                  >
                    <rect width="84" height="30" rx="4" fill="#361E10" />
                    <text
                      x="42"
                      y="12"
                      textAnchor="middle"
                      fontSize="9"
                      fill="#D2C2B6"
                    >
                      {activePoint.label}
                    </text>
                    <text
                      x="42"
                      y="24"
                      textAnchor="middle"
                      fontSize="10"
                      fontWeight="700"
                      fill="#FFFFFF"
                    >
                      {activePoint.val} template
                    </text>
                  </g>
                </g>
              )}

              {chartPoints.map((pt, idx) => (
                <g key={idx}>
                  <text
                    x={pt.x}
                    y={chartHeight - 6}
                    textAnchor="middle"
                    fontSize="10"
                    fill="#7A6C61"
                  >
                    {pt.label}
                  </text>
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r="16"
                    fill="transparent"
                    className="cursor-pointer"
                    onMouseEnter={() => setHoveredIdx(idx)}
                  />
                </g>
              ))}
            </svg>
          </div>
        </div>

        {/* Right: Template Queue & Recent */}
        <div className="rounded-md bg-white border border-[#E4DDD4] p-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 mb-2.5">
              <h2 className="text-sm font-bold text-[#24140B] m-0">
                Antrean &amp; Template Terbaru
              </h2>
              <Link
                href="/designer/templates"
                prefetch={true}
                className="text-xs font-semibold text-[#361E10] hover:text-[#C97614] transition-colors shrink-0"
              >
                Lihat semua →
              </Link>
            </div>

            {queueTemplates.length === 0 ? (
              <div className="rounded border border-dashed border-[#DFD7CD] bg-[#FAF6F0] py-8 px-4 text-center text-xs text-[#7A6C61]">
                Belum ada template di katalog. Unggah template pertama Anda.
              </div>
            ) : (
              <div className="space-y-2">
                {queueTemplates.map((item) => {
                  const st = normalizeDesignerStatus(item.status);
                  const isRejected =
                    st === "rejected" || Boolean(item.rejection_note);
                  const tierLabel = getTierLabel(item.packageTier);

                  return (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-2.5 rounded bg-[#FAF6F0] px-2.5 py-2 border border-[#ECE4D9]"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="relative w-9 h-9 rounded-xs overflow-hidden bg-[#EFEAE2] border border-[#E4DDD4] shrink-0">
                          <Image
                            src={
                              item.thumbnail || "/templates/wedding/couple-main.jpg"
                            }
                            alt={item.name}
                            fill
                            sizes="36px"
                            className="object-cover"
                            unoptimized
                          />
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-[#24140B] truncate">
                            {item.name}
                          </div>
                          <div
                            suppressHydrationWarning
                            className="text-[11px] text-[#7A6C61] truncate"
                          >
                            {tierLabel} · {item.category_name} ·{" "}
                            {formatRelativeDate(item.updated_at)}
                          </div>
                        </div>
                      </div>

                      {isRejected ? (
                        <button
                          type="button"
                          onClick={() => openReuploadModal(item)}
                          className="shrink-0 rounded bg-[#B42318] hover:bg-[#961D13] px-2.5 py-1 text-[11px] font-semibold text-white transition-colors cursor-pointer"
                        >
                          Ditolak
                        </button>
                      ) : (
                        <Link
                          href={`/designer/templates/${item.id}`}
                          className="shrink-0 rounded bg-[#F5A638] hover:bg-[#E39422] px-2.5 py-1 text-[11px] font-bold text-[#24140B] transition-colors"
                        >
                          Detail
                        </Link>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Upload / Re-upload Template Modal */}
      {isImportModalOpen && (
        <TemplateImportWizardModal
          open={isImportModalOpen}
          onCancel={() => {
            setIsImportModalOpen(false);
            setReuploadTarget(null);
          }}
          existingTemplates={templates}
          reuploadTemplate={reuploadTarget}
          onImportComplete={async (imported, mode, rawPayload) => {
            try {
              if (reuploadTarget) {
                await reuploadRejectedTemplate(
                  reuploadTarget.id,
                  imported,
                  mode === "submit",
                  {
                    rawJsonFile: rawPayload?.rawJsonFile,
                    rawJsonText: rawPayload?.rawJsonText,
                    mode,
                  }
                );
                message.success(
                  mode === "submit"
                    ? `Template "${imported.name}" diunggah ulang ke server dan diajukan ke Admin.`
                    : `Perbaikan "${imported.name}" disimpan sebagai Draft di server.`
                );
              } else {
                const created = await importTemplate(imported, {
                  rawJsonFile: rawPayload?.rawJsonFile,
                  rawJsonText: rawPayload?.rawJsonText,
                  mode,
                });
                message.success(
                  `Template "${created.name}" berhasil disimpan ke server.`
                );
              }
              setIsImportModalOpen(false);
              setReuploadTarget(null);
            } catch (err: unknown) {
              const msg =
                err instanceof Error
                  ? err.message
                  : "Gagal menyimpan template ke server.";
              message.error(msg);
              throw err;
            }
          }}
        />
      )}
    </div>
  );
}
