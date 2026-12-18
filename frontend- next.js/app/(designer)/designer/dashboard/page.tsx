"use client";

import React, { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import dynamic from "next/dynamic";
import { AlertCircle, Play, Upload } from "lucide-react";
import { App as AntdApp } from "antd";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  LocalDesignerTemplate,
  useDesignerTemplates,
} from "../DesignerTemplatesContext";
import { getTierLabel } from "../utils/tierUtils";
import {
  DesignerStatusTag,
  normalizeDesignerStatus,
} from "../components/DesignerStatusTag";
import {
  DesignerDashboardAnalytics,
  fetchDesignerDashboardApi,
} from "@/lib/templates-api";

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
  { key: "1y", label: "Tahun Ini", compareLabel: "1 tahun terakhir" },
];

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

interface ChartTooltipEntry {
  name?: string;
  value?: number;
  color?: string;
  dataKey?: string;
  payload?: {
    label?: string;
    date?: string;
    created?: number;
    updated?: number;
    published?: number;
    cumulative?: number;
  };
}

function TrendCustomTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: ChartTooltipEntry[];
}) {
  if (!active || !payload || payload.length === 0) return null;
  const pt = payload[0]?.payload;
  if (!pt) return null;

  return (
    <div className="rounded-md bg-[#361E10] text-white px-3 py-2 shadow-md border border-[#4E2E1A] text-[11px] space-y-1">
      <div className="font-semibold text-[#F5C77E] flex items-center justify-between gap-3">
        <span>{pt.label}</span>
        {pt.date && <span className="text-[10px] text-[#C7B2A1]">{pt.date}</span>}
      </div>
      <div className="flex items-center justify-between gap-4">
        <span className="text-[#E9DDD2]">Diperbarui</span>
        <span className="font-bold tabular-nums">{pt.updated ?? 0} template</span>
      </div>
      <div className="flex items-center justify-between gap-4">
        <span className="text-[#E9DDD2]">Dibuat baru</span>
        <span className="font-bold tabular-nums">{pt.created ?? 0} template</span>
      </div>
      <div className="flex items-center justify-between gap-4">
        <span className="text-[#E9DDD2]">Published</span>
        <span className="font-bold tabular-nums">{pt.published ?? 0} template</span>
      </div>
    </div>
  );
}

function MiniTooltip({
  active,
  payload,
  unit = "template",
}: {
  active?: boolean;
  payload?: ChartTooltipEntry[];
  unit?: string;
}) {
  if (!active || !payload || payload.length === 0) return null;
  const item = payload[0];
  const label = item.payload?.label || item.name || "";
  return (
    <div className="rounded bg-[#361E10] text-white px-2 py-1 text-[10.5px] shadow-sm border border-[#4E2E1A]">
      <span className="text-[#D2C2B6]">{label}: </span>
      <span className="font-bold tabular-nums">
        {item.value ?? 0} {unit}
      </span>
    </div>
  );
}

export default function DesignerDashboardPage() {
  const { message } = AntdApp.useApp();
  const { templates, persistImportedTemplateToDb } = useDesignerTemplates();
  const dbTemplates = useMemo(
    () => templates.filter((t) => !t.isSampleTemplate),
    [templates]
  );

  const [period, setPeriod] = useState<PeriodKey>("30d");
  const [chartRange, setChartRange] = useState<ChartRangeKey>("7d");
  const [analytics, setAnalytics] = useState<DesignerDashboardAnalytics | null>(
    null
  );
  const [analyticsRefreshNonce, setAnalyticsRefreshNonce] = useState(0);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [reuploadTarget, setReuploadTarget] =
    useState<LocalDesignerTemplate | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    fetchDesignerDashboardApi(
      { period, trendRange: chartRange },
      controller.signal
    )
      .then((data) => {
        if (!controller.signal.aborted) {
          setAnalytics(data);
        }
      })
      .catch(() => {
        // Fallback smoothly to live DB templates already loaded in context
      });

    return () => controller.abort();
  }, [period, chartRange, templates.length, analyticsRefreshNonce]);

  const metrics = useMemo(() => {
    if (analytics?.kpi) {
      const k = analytics.kpi;
      return {
        total: k.total,
        approved: k.published,
        draft: k.draft,
        inReview: k.in_review,
        rejected: k.rejected,
        nonApproved: k.total - k.published,
        tier1: k.tier_1,
        tier2: k.tier_2,
        tier3: k.tier_3,
        tier2And3: k.tier_2_and_3,
        videoGreetingSupported: k.video_greeting_supported,
        activityInPeriod: k.activity_in_period,
      };
    }

    let approved = 0;
    let draft = 0;
    let inReview = 0;
    let rejected = 0;
    let tier1 = 0;
    let tier2 = 0;
    let tier3 = 0;
    let videoGreetingSupported = 0;

    dbTemplates.forEach((t) => {
      const st = normalizeDesignerStatus(t.status);
      if (st === "approved") approved++;
      else if (st === "in_review") inReview++;
      else if (st === "rejected" || Boolean(t.rejection_note)) rejected++;
      else draft++;

      const tier = getTierLabel(t.packageTier);
      if (tier === "Tier 3") tier3++;
      else if (tier === "Tier 2") tier2++;
      else tier1++;

      if (t.supportVideoGreeting) videoGreetingSupported++;
    });

    const total = dbTemplates.length;
    return {
      total,
      approved,
      draft,
      inReview,
      rejected,
      nonApproved: total - approved,
      tier1,
      tier2,
      tier3,
      tier2And3: tier2 + tier3,
      videoGreetingSupported,
      activityInPeriod: total,
    };
  }, [analytics, dbTemplates]);

  const statusChartData = useMemo(() => {
    const source = analytics?.status_breakdown || [
      { key: "published", label: "Published", value: metrics.approved, color: "#1F6F3D" },
      { key: "in_review", label: "Menunggu Review", value: metrics.inReview, color: "#F5A638" },
      { key: "draft", label: "Draft", value: metrics.draft, color: "#B7A696" },
      { key: "rejected", label: "Ditolak", value: metrics.rejected, color: "#B42318" },
    ];
    const nonZero = source.filter((item) => item.value > 0);
    return nonZero.length > 0
      ? nonZero
      : [{ key: "empty", label: "Belum ada data", value: 1, color: "#EFEAE2" }];
  }, [analytics, metrics]);

  const tierChartData = useMemo(() => {
    const source = analytics?.tier_breakdown || [
      { key: "tier_1", label: "Tier 1", value: metrics.tier1, color: "#E5CFAF" },
      { key: "tier_2", label: "Tier 2", value: metrics.tier2, color: "#F5A638" },
      { key: "tier_3", label: "Tier 3", value: metrics.tier3, color: "#361E10" },
    ];
    const nonZero = source.filter((item) => item.value > 0);
    return nonZero.length > 0
      ? nonZero
      : [{ key: "empty", label: "Belum ada data", value: 1, color: "#EFEAE2" }];
  }, [analytics, metrics]);

  const activitySeries = useMemo(() => {
    return analytics?.activity_series || [];
  }, [analytics]);

  const trendSeries = useMemo(() => {
    return analytics?.trend_series || [];
  }, [analytics]);

  const rejectedTemplates = useMemo(
    () =>
      dbTemplates.filter(
        (t) =>
          normalizeDesignerStatus(t.status) === "rejected" ||
          Boolean(t.rejection_note)
      ),
    [dbTemplates]
  );

  const queueTemplates = useMemo(() => {
    const prioritized = [...dbTemplates].sort((a, b) => {
      const rank = (t: LocalDesignerTemplate) => {
        const s = normalizeDesignerStatus(t.status);
        if (s === "rejected" || Boolean(t.rejection_note)) return 0;
        if (s === "in_review") return 1;
        if (s === "draft") return 2;
        return 3;
      };
      const diff = rank(a) - rank(b);
      if (diff !== 0) return diff;
      const aTime = new Date(a.updated_at).getTime() || 0;
      const bTime = new Date(b.updated_at).getTime() || 0;
      return bTime - aTime;
    });
    return prioritized.slice(0, 5);
  }, [dbTemplates]);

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

  const hasTrendActivity = trendSeries.some(
    (pt) => pt.updated > 0 || pt.created > 0 || pt.published > 0
  );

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

      {/* 2. Top Row: Dark Espresso Hero + Status Donut + Activity Bars (All Live DB + Recharts) */}
      <div className="grid grid-cols-1 lg:grid-cols-[1.45fr_1fr_1fr] gap-3.5">
        {/* Card 1: Total Template + Cumulative Sparkline */}
        <div className="relative overflow-hidden rounded-md bg-[#361E10] border border-[#2B170B] p-4 text-white flex flex-col justify-between min-h-[156px]">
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

          <div className="w-full h-12 mt-2">
            {activitySeries.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={activitySeries}
                  margin={{ top: 4, right: 4, left: 4, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="heroCumFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#F5A638" stopOpacity={0.38} />
                      <stop offset="100%" stopColor="#F5A638" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <Tooltip
                    content={<MiniTooltip unit="total" />}
                    cursor={{ stroke: "#F5A638", strokeOpacity: 0.35 }}
                  />
                  <Area
                    type="monotone"
                    dataKey="cumulative"
                    stroke="#F5A638"
                    strokeWidth={2}
                    fill="url(#heroCumFill)"
                    dot={false}
                    activeDot={{ r: 3.5, fill: "#FFCE73", stroke: "#361E10" }}
                    isAnimationActive={false}
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-end">
                <div className="w-full h-[2px] bg-[#F5A638]/40 rounded" />
              </div>
            )}
          </div>
        </div>

        {/* Card 2: Status Donut (Recharts PieChart) */}
        <div className="rounded-md bg-white border border-[#E4DDD4] p-4 flex flex-col justify-between min-h-[156px]">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[#7A6C61]">
            STATUS TEMPLATE
          </div>

          <div className="mt-2 flex items-center justify-between gap-3.5">
            <div className="relative w-22 h-22 shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusChartData}
                    dataKey="value"
                    nameKey="label"
                    innerRadius={28}
                    outerRadius={39}
                    paddingAngle={statusChartData.length > 1 ? 2 : 0}
                    stroke="none"
                    isAnimationActive={false}
                  >
                    {statusChartData.map((entry) => (
                      <Cell key={entry.key} fill={entry.color} />
                    ))}
                  </Pie>
                  {metrics.total > 0 && <Tooltip content={<MiniTooltip />} />}
                </PieChart>
              </ResponsiveContainer>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-base font-extrabold text-[#24140B] leading-none tabular-nums">
                  {metrics.total}
                </span>
                <span className="text-[9.5px] text-[#7A6C61] mt-0.5">total</span>
              </div>
            </div>

            <div className="flex-1 space-y-1.5 text-[11px]">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-[#7A6C61]">
                  <span className="w-2 h-2 rounded-xs bg-[#1F6F3D]" />
                  Published
                </span>
                <span className="font-bold text-[#24140B] tabular-nums">
                  {metrics.approved}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-[#7A6C61]">
                  <span className="w-2 h-2 rounded-xs bg-[#F5A638]" />
                  Review
                </span>
                <span className="font-bold text-[#24140B] tabular-nums">
                  {metrics.inReview}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-[#7A6C61]">
                  <span className="w-2 h-2 rounded-xs bg-[#B7A696]" />
                  Draft
                </span>
                <span className="font-bold text-[#24140B] tabular-nums">
                  {metrics.draft}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-[#7A6C61]">
                  <span className="w-2 h-2 rounded-xs bg-[#B42318]" />
                  Ditolak
                </span>
                <span className="font-bold text-[#24140B] tabular-nums">
                  {metrics.rejected}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Card 3: Aktivitas Template (Recharts BarChart from Real DB Timestamps) */}
        <div className="rounded-md bg-white border border-[#E4DDD4] p-4 flex flex-col justify-between min-h-[156px]">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[#7A6C61]">
              AKTIVITAS TEMPLATE
            </div>
            <div className="mt-1 text-2xl font-extrabold text-[#24140B] leading-none tabular-nums">
              {metrics.activityInPeriod}
            </div>
            <div className="mt-1 text-[11px] text-[#7A6C61]">
              template aktif ·{" "}
              {PERIOD_OPTIONS.find((p) => p.key === period)?.compareLabel}
            </div>
          </div>

          <div className="w-full h-14 mt-2">
            {activitySeries.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={activitySeries}
                  margin={{ top: 4, right: 2, left: 2, bottom: 0 }}
                >
                  <Tooltip
                    content={<MiniTooltip unit="pembaruan" />}
                    cursor={{ fill: "#FAF6F0" }}
                  />
                  <Bar
                    dataKey="updated"
                    radius={[3, 3, 0, 0]}
                    maxBarSize={18}
                    isAnimationActive={false}
                  >
                    {activitySeries.map((entry, idx) => {
                      const isLast = idx === activitySeries.length - 1;
                      const fill =
                        entry.updated === 0
                          ? "#F0E9E0"
                          : isLast
                          ? "#361E10"
                          : "#F5A638";
                      return <Cell key={`${entry.date}-${idx}`} fill={fill} />;
                    })}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-[11px] text-[#93857A]">
                Memuat aktivitas...
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 3. Middle Row: 3 Crisp Metric Cards with Live Recharts Mini Visualizations */}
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

          <div className="w-24 h-12 shrink-0">
            {activitySeries.length > 0 && (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={activitySeries}
                  margin={{ top: 6, right: 6, left: 6, bottom: 4 }}
                >
                  <Line
                    type="monotone"
                    dataKey="created"
                    stroke="#F5A638"
                    strokeWidth={2.2}
                    dot={false}
                    isAnimationActive={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>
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

          <div className="w-16 h-16 shrink-0">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={tierChartData}
                  dataKey="value"
                  nameKey="label"
                  outerRadius={28}
                  paddingAngle={tierChartData.length > 1 ? 2 : 0}
                  stroke="#FFFFFF"
                  strokeWidth={1.5}
                  isAnimationActive={false}
                >
                  {tierChartData.map((entry) => (
                    <Cell key={entry.key} fill={entry.color} />
                  ))}
                </Pie>
                {metrics.total > 0 && <Tooltip content={<MiniTooltip />} />}
              </PieChart>
            </ResponsiveContainer>
          </div>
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
              Video Greeting: {metrics.videoGreetingSupported} · Ditolak:{" "}
              {metrics.rejected}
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
                  <div className="relative w-12 h-12 rounded overflow-hidden border border-[#E4DDD4] bg-[#F7F5F2] shrink-0 flex items-center justify-center text-xs font-bold text-[#7A6C61]">
                    {item.thumbnail ? (
                      <Image
                        src={item.thumbnail}
                        alt={item.name}
                        fill
                        sizes="48px"
                        className="object-cover"
                        unoptimized
                      />
                    ) : (
                      <span>{item.name.slice(0, 2).toUpperCase()}</span>
                    )}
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
                      <span className="font-bold text-[#B42318]">
                        Feedback Admin:{" "}
                      </span>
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

      {/* 5. Bottom Row: Live Recharts AreaChart (Left) + Queue & Latest List (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-[1.75fr_1fr] gap-3.5">
        {/* Left: Real Database Trend Chart */}
        <div className="rounded-md bg-white border border-[#E4DDD4] p-4 flex flex-col justify-between">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-sm font-bold text-[#24140B] m-0">
                Tren Publikasi &amp; Pembaruan Template
              </h2>
              <p className="text-xs text-[#7A6C61] mt-0.5 mb-0">
                Data langsung dari database berdasarkan aktivitas template
              </p>
            </div>

            <div className="flex items-center gap-3 flex-wrap">
              <div className="hidden sm:flex items-center gap-3 text-[11px] text-[#7A6C61]">
                <span className="flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-xs bg-[#F5A638]" />
                  Diperbarui
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-xs bg-[#361E10]" />
                  Dibuat Baru
                </span>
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
                    onClick={() => setChartRange(opt.key)}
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
          </div>

          <div className="mt-4 w-full h-[215px]">
            {trendSeries.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={trendSeries}
                  margin={{ top: 10, right: 12, left: -18, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="trendUpdatedFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#F5A638" stopOpacity={0.32} />
                      <stop offset="100%" stopColor="#F5A638" stopOpacity={0.02} />
                    </linearGradient>
                    <linearGradient id="trendCreatedFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#361E10" stopOpacity={0.18} />
                      <stop offset="100%" stopColor="#361E10" stopOpacity={0.01} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    stroke="#EFEAE2"
                    strokeDasharray="3 3"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="label"
                    tick={{ fontSize: 11, fill: "#7A6C61" }}
                    axisLine={{ stroke: "#EFEAE2" }}
                    tickLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    domain={[0, (dataMax: number) => Math.max(dataMax + 1, 4)]}
                    tick={{ fontSize: 11, fill: "#93857A" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip content={<TrendCustomTooltip />} />
                  <Area
                    type="monotone"
                    dataKey="updated"
                    name="Diperbarui"
                    stroke="#F5A638"
                    strokeWidth={2.4}
                    fill="url(#trendUpdatedFill)"
                    dot={{ r: 3, fill: "#FFFFFF", stroke: "#F5A638", strokeWidth: 2 }}
                    activeDot={{ r: 5, fill: "#FFFFFF", stroke: "#F5A638", strokeWidth: 2.5 }}
                    isAnimationActive={false}
                  />
                  <Area
                    type="monotone"
                    dataKey="created"
                    name="Dibuat Baru"
                    stroke="#361E10"
                    strokeWidth={2}
                    fill="url(#trendCreatedFill)"
                    dot={false}
                    activeDot={{ r: 4, fill: "#361E10", stroke: "#FFFFFF", strokeWidth: 1.5 }}
                    isAnimationActive={false}
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-[#7A6C61]">
                Memuat grafik dari database...
              </div>
            )}
          </div>

          {!hasTrendActivity && trendSeries.length > 0 && (
            <p className="text-[11px] text-[#93857A] text-center mt-1 mb-0">
              Belum ada aktivitas template pada rentang waktu ini.
            </p>
          )}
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
              <div className="rounded border border-dashed border-[#DFD7CD] bg-[#FAF6F0] p-6 text-center text-xs text-[#7A6C61]">
                Belum ada template di database. Klik <strong>Upload Template</strong> untuk mulai.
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
                        <div className="relative w-9 h-9 rounded-xs overflow-hidden bg-[#EFEAE2] border border-[#E4DDD4] shrink-0 flex items-center justify-center text-[10px] font-bold text-[#7A6C61]">
                          {item.thumbnail ? (
                            <Image
                              src={item.thumbnail}
                              alt={item.name}
                              fill
                              sizes="36px"
                              className="object-cover"
                              unoptimized
                            />
                          ) : (
                            <span>{item.name.slice(0, 2).toUpperCase()}</span>
                          )}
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
          onImportComplete={async (imported, mode, artifacts) => {
            const saved = await persistImportedTemplateToDb({
              targetId: reuploadTarget ? reuploadTarget.id : null,
              name: imported.name,
              categoryName: imported.category_name,
              categoryId: artifacts?.categoryId || reuploadTarget?.category_id,
              style: imported.style || imported.themeCategory,
              description: imported.description,
              tier: imported.packageTier || "tier_1",
              color: imported.color || undefined,
              thumbnailDataUrl:
                artifacts?.thumbnailDataUrl &&
                artifacts.thumbnailDataUrl !== reuploadTarget?.thumbnail
                  ? artifacts.thumbnailDataUrl
                  : undefined,
              bgImageFile: artifacts?.bgImageFile,
              bgVideoFile: artifacts?.bgVideoFile,
              attachedAssetFiles: artifacts?.attachedAssetFiles,
              rawJsonFile: artifacts?.rawJsonFile,
              rawJsonText: artifacts?.rawJsonText,
              mode: mode === "submit" ? "submit" : "draft",
            });
            setAnalyticsRefreshNonce((n) => n + 1);
            message.success(
              reuploadTarget
                ? mode === "submit"
                  ? `Template "${saved.name}" diunggah ulang ke database dan diajukan ke Admin.`
                  : `Perbaikan "${saved.name}" disimpan di database sebagai Draft.`
                : mode === "submit"
                ? `Template "${saved.name}" tersimpan di database dan diajukan ke Admin.`
                : `Template "${saved.name}" disimpan di database sebagai Draft.`
            );
            setIsImportModalOpen(false);
            setReuploadTarget(null);
          }}
        />
      )}
    </div>
  );
}
