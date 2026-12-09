"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import dynamic from "next/dynamic";
import { AlertCircle, Play, Upload } from "lucide-react";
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
}> = [
  { key: "7d", label: "7 Hari", compareLabel: "7 hari terakhir" },
  { key: "30d", label: "30 Hari", compareLabel: "30 hari terakhir" },
  { key: "90d", label: "90 Hari", compareLabel: "90 hari terakhir" },
  { key: "1y", label: "Tahun Ini", compareLabel: "tahun ini" },
];

const CHART_SERIES: Record<
  ChartRangeKey,
  { labels: string[]; values: number[]; peakIndex: number }
> = {
  "7d": {
    labels: ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"],
    values: [4, 6, 5, 8, 7, 11, 10],
    peakIndex: 5,
  },
  "30d": {
    labels: ["15 Okt", "23 Okt", "30 Okt", "5 Nov", "13 Nov"],
    values: [9, 13, 12, 18, 17],
    peakIndex: 3,
  },
  "1y": {
    labels: ["Jan", "Mar", "Mei", "Jul", "Sep", "Nov"],
    values: [6, 10, 14, 15, 19, 22],
    peakIndex: 5,
  },
};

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
  const { templates, importTemplate, reuploadRejectedTemplate } =
    useDesignerTemplates();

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
    // Baseline initial seed items all have dates <= 2026-11-12; real workflow actions
    // (newly submitted, rejected, or approved by Admin) always appear at top newest-first.
    const liveCutoffMs = new Date("2026-11-20T00:00:00Z").getTime();

    const prioritized = [...templates].sort((a, b) => {
      const aTime = new Date(a.updated_at).getTime();
      const bTime = new Date(b.updated_at).getTime();
      const aIsLive = !Number.isNaN(aTime) && aTime > liveCutoffMs;
      const bIsLive = !Number.isNaN(bTime) && bTime > liveCutoffMs;

      if (aIsLive !== bIsLive) return aIsLive ? -1 : 1;
      if (aIsLive && bIsLive && aTime !== bTime) {
        return bTime - aTime;
      }

      const rank = (t: LocalDesignerTemplate) => {
        const s = normalizeDesignerStatus(t.status);
        if (s === "rejected" || Boolean(t.rejection_note)) return 0;
        if (s === "in_review") return 1;
        if (s === "draft") return 2;
        return 3;
      };
      const diff = rank(a) - rank(b);
      if (diff !== 0) return diff;
      return bTime - aTime;
    });
    return prioritized.slice(0, 5);
  }, [templates]);

  const periodMultiplier =
    period === "7d" ? 0.45 : period === "30d" ? 1 : period === "90d" ? 2.2 : 4.5;
  const activityTotal = Math.max(
    metrics.total,
    Math.round((metrics.total * 3 + metrics.approved * 2) * periodMultiplier)
  );

  const radius = 34;
  const circumference = 2 * Math.PI * radius;
  const approvedDash = circumference * metrics.approvedRatio;
  const miniBars = [34, 42, 48, 40, 56, 62, 72, 68, 84, 96];

  const series = CHART_SERIES[chartRange];
  const chartWidth = 560;
  const chartHeight = 190;
  const padX = 24;
  const padTop = 26;
  const padBottom = 26;
  const maxVal = Math.max(...series.values, 20);

  const chartPoints = series.values.map((val, idx) => {
    const x =
      padX +
      (idx / Math.max(1, series.values.length - 1)) * (chartWidth - padX * 2);
    const y =
      padTop + (1 - val / (maxVal * 1.15)) * (chartHeight - padTop - padBottom);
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
              pembaruan · {PERIOD_OPTIONS.find((p) => p.key === period)?.compareLabel}
            </div>
          </div>

          <div className="mt-2.5 flex items-end justify-between gap-1.5 h-11">
            {miniBars.map((heightPct, i) => {
              const isLast = i === miniBars.length - 1;
              const isHigh = i >= 6 && !isLast;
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
                const labelVal = Math.round(maxVal * 1.15 * (1 - ratio));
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
                          src={item.thumbnail || "/templates/wedding/couple-main.jpg"}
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
          onImportComplete={(imported, mode) => {
            if (reuploadTarget) {
              reuploadRejectedTemplate(
                reuploadTarget.id,
                imported,
                mode === "submit"
              );
              message.success(
                mode === "submit"
                  ? `Template "${imported.name}" diunggah ulang dan diajukan ke Admin.`
                  : `Perbaikan "${imported.name}" disimpan sebagai Draft.`
              );
            } else {
              const nextStatus = mode === "submit" ? "in_review" : "draft";
              importTemplate({
                ...imported,
                status: nextStatus,
              });
              message.success(
                mode === "submit"
                  ? `Template "${imported.name}" berhasil diajukan ke Admin untuk direview.`
                  : `Template "${imported.name}" disimpan sebagai Draft.`
              );
            }
            setIsImportModalOpen(false);
            setReuploadTarget(null);
          }}
        />
      )}
    </div>
  );
}
