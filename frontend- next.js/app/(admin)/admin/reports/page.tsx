"use client";

import React, { useState, useMemo, useRef, useEffect, useCallback } from "react";
import { showAppToast } from "@/components/ui/GlobalToast";
import { AdminCalendarFilter } from "../components/AdminCalendarFilter";
import {
  DateRangeSelection,
  MONTHS_SHORT,
  formatDateShort,
  formatSelectionLabel,
} from "../dashboard/calendarData";
import {
  AdminSalesRevenueReportDTO,
  AdminDashboardSummaryDTO,
  AdminTransactionDTO,
  BackendPackageDTO,
  BackendTemplateCatalogDTO,
  BackendUserDTO,
  getAdminSalesRevenueApi,
  getAdminDashboardSummaryApi,
  listAdminTransactionsApi,
  listPackagesApi,
  listPublishedTemplatesApi,
  listAdminUsersApi,
  exportAdminTransactionsCsvApi,
  formatIDR,
  formatIDRCompact,
  formatDateID,
  toISODateLocal,
  mapAdminApiError,
} from "@/lib/admin-api";

type ReportTab = "penjualan" | "partner" | "penggunaan";

// Stable static fallback for SSR so Node & Safari never mismatch on hydration.
const SSR_SAFE_FALLBACK_RANGE: DateRangeSelection = {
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

function getNormalizedDateBounds(sel: DateRangeSelection): {
  startDate: Date;
  endDate: Date;
  fromISO: string;
  toISO: string;
  daySpan: number;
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
    startDate,
    endDate,
    fromISO: toISODateLocal(startDate),
    toISO: toISODateLocal(endDate),
    daySpan,
    groupBy,
  };
}

function getPreviousPeriodLabel(sel: DateRangeSelection): string {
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

  const { startDate, daySpan } = getNormalizedDateBounds(sel);
  const prevEnd = new Date(startDate.getTime() - 86400000);
  const prevStart = new Date(startDate.getTime() - daySpan * 86400000);

  if (daySpan === 1) {
    return formatDateShort(prevStart, true);
  }
  const sameYear = prevStart.getFullYear() === prevEnd.getFullYear();
  return sameYear
    ? `${formatDateShort(prevStart, false)} - ${formatDateShort(prevEnd, false)}`
    : `${formatDateShort(prevStart, true)} - ${formatDateShort(prevEnd, true)}`;
}

// Smooth cubic bezier SVG curve builder
function clampNum(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function getSegmentControlPoints(
  pts: { x: number; y: number }[],
  i: number,
  minY?: number,
  maxY?: number
) {
  const p0 = pts[Math.max(0, i - 1)];
  const p1 = pts[i];
  const p2 = pts[i + 1];
  const p3 = pts[Math.min(pts.length - 1, i + 2)];
  const cp1x = p1.x + (p2.x - p0.x) / 6;
  let cp1y = p1.y + (p2.y - p0.y) / 6;
  const cp2x = p2.x - (p3.x - p1.x) / 6;
  let cp2y = p2.y - (p3.y - p1.y) / 6;
  if (minY !== undefined && maxY !== undefined) {
    cp1y = clampNum(cp1y, minY, maxY);
    cp2y = clampNum(cp2y, minY, maxY);
  }
  return { p1, p2, cp1x, cp1y, cp2x, cp2y };
}

function buildSmoothCurve(
  pts: { x: number; y: number }[],
  minY?: number,
  maxY?: number
): string {
  if (pts.length === 0) return "";
  if (pts.length === 1) return `M ${pts[0].x} ${pts[0].y}`;
  let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const { p2, cp1x, cp1y, cp2x, cp2y } = getSegmentControlPoints(pts, i, minY, maxY);
    d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }
  return d;
}

function evaluateSmoothCurveAt(
  pts: { x: number; y: number }[],
  pos: number,
  minY?: number,
  maxY?: number
): { x: number; y: number } {
  if (pts.length === 0) return { x: 0, y: 0 };
  if (pts.length === 1) return pts[0];
  const clamped = clampNum(pos, 0, pts.length - 1);
  const segIdx = Math.min(Math.floor(clamped), pts.length - 2);
  const t = clamped - segIdx;
  const { p1, p2, cp1x, cp1y, cp2x, cp2y } = getSegmentControlPoints(
    pts,
    segIdx,
    minY,
    maxY
  );
  const mt = 1 - t;
  const x =
    mt * mt * mt * p1.x +
    3 * mt * mt * t * cp1x +
    3 * mt * t * t * cp2x +
    t * t * t * p2.x;
  const y =
    mt * mt * mt * p1.y +
    3 * mt * mt * t * cp1y +
    3 * mt * t * t * cp2y +
    t * t * t * p2.y;
  return { x, y };
}

function niceYMaxJt(rawJt: number): number {
  if (rawJt <= 0.2) return 0.2;
  if (rawJt <= 0.5) return 0.5;
  if (rawJt <= 1) return 1;
  if (rawJt <= 2) return 2;
  if (rawJt <= 4) return 4;
  if (rawJt <= 8) return 8;
  if (rawJt <= 12) return 12;
  if (rawJt <= 20) return 20;
  if (rawJt <= 40) return 40;
  if (rawJt <= 80) return 80;
  return Math.ceil(rawJt / 20) * 20;
}

function formatChangeBadge(pct: number | null | undefined): string | null {
  if (pct === null || pct === undefined || !Number.isFinite(pct)) return null;
  const rounded = Math.round(pct * 10) / 10;
  const sign = rounded > 0 ? "+" : "";
  return `${sign}${String(rounded).replace(".", ",")}%`;
}

function formatMethodLabel(tx: AdminTransactionDTO): string {
  const m = (tx.payment?.payment_method || "").toLowerCase();
  const p = (tx.payment?.payment_provider || "").trim();
  if (!m && !p) return "Lainnya";
  if (m === "qris") return "QRIS";
  if (m === "gopay") return "GoPay";
  if (m === "bank_transfer" || m === "va") {
    return p ? `${p.toUpperCase()} Virtual Account` : "Virtual Account";
  }
  if (m === "credit_card") return "Kartu Kredit";
  if (m === "manual") return "Manual";
  return p ? `${m} (${p})` : m;
}

export default function AdminReportsPage() {
  const [activeTab, setActiveTab] = useState<ReportTab>("penjualan");
  const [mounted, setMounted] = useState(false);

  const [defaultRange, setDefaultRange] = useState<DateRangeSelection>(
    SSR_SAFE_FALLBACK_RANGE
  );
  const [rangeByTab, setRangeByTab] = useState<Record<ReportTab, DateRangeSelection>>({
    penjualan: SSR_SAFE_FALLBACK_RANGE,
    partner: SSR_SAFE_FALLBACK_RANGE,
    penggunaan: SSR_SAFE_FALLBACK_RANGE,
  });

  // Secondary filters
  const [salesTypeFilter, setSalesTypeFilter] = useState<string>("Semua jenis");
  const [partnerStatusFilter, setPartnerStatusFilter] = useState<string>("Semua status");
  const [usageStatusFilter, setUsageStatusFilter] = useState<string>("Semua status");
  const [packageFilter, setPackageFilter] = useState<string>("Semua package");
  const [comparePrev, setComparePrev] = useState<boolean>(true);

  const [activeSalesPointIndex, setActiveSalesPointIndex] = useState<number>(0);
  const [isDraggingSalesChart, setIsDraggingSalesChart] = useState<boolean>(false);
  const salesChartSvgRef = useRef<SVGSVGElement>(null);

  // Export modal states
  const [isExportModalOpen, setIsExportModalOpen] = useState<boolean>(false);
  const [exportFormat, setExportFormat] = useState<"CSV" | "PDF">("CSV");
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [includeSections, setIncludeSections] = useState<Record<string, boolean>>({
    ringkasan: true,
    rincian: true,
    metode: true,
    perbandingan: true,
  });

  // Backend data states
  const [salesReport, setSalesReport] = useState<AdminSalesRevenueReportDTO | null>(null);
  const [dashboardSummary, setDashboardSummary] =
    useState<AdminDashboardSummaryDTO | null>(null);
  const [transactions, setTransactions] = useState<AdminTransactionDTO[]>([]);
  const [packages, setPackages] = useState<BackendPackageDTO[]>([]);
  const [templates, setTemplates] = useState<BackendTemplateCatalogDTO[]>([]);
  const [users, setUsers] = useState<BackendUserDTO[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Hydrate real local 30-day default range after client mount
  useEffect(() => {
    const local30 = makeLocalLast30DaysRange();
    setDefaultRange(local30);
    setRangeByTab({
      penjualan: local30,
      partner: local30,
      penggunaan: local30,
    });
    setMounted(true);
  }, []);

  const activeRange = rangeByTab[activeTab];

  const handleRangeChange = (next: DateRangeSelection) => {
    setRangeByTab((prev) => ({ ...prev, [activeTab]: next }));
  };

  // Load static reference lists once (packages, published templates, users)
  useEffect(() => {
    if (!mounted) return;
    Promise.allSettled([
      listPackagesApi(),
      listPublishedTemplatesApi({ limit: 100 }),
      listAdminUsersApi(),
    ]).then(([pkgRes, tplRes, usrRes]) => {
      if (pkgRes.status === "fulfilled") setPackages(pkgRes.value);
      if (tplRes.status === "fulfilled") setTemplates(tplRes.value.templates);
      if (usrRes.status === "fulfilled") setUsers(usrRes.value);
    });
  }, [mounted]);

  // Fetch period-dependent analytics whenever range or filters change
  const fetchReportData = useCallback(async () => {
    if (!mounted) return;
    setLoading(true);
    setErrorMsg(null);

    try {
      const bounds = getNormalizedDateBounds(activeRange);
      const itemTypeParam: "all" | "package" | "addon" =
        salesTypeFilter === "Package"
          ? "package"
          : salesTypeFilter === "Add-on"
          ? "addon"
          : "all";
      const qParam =
        packageFilter !== "Semua package" ? packageFilter : undefined;

      // sales-revenue endpoint caps range at 366 days; clamp fromISO only if > 366 days
      let salesFromISO = bounds.fromISO;
      if (bounds.daySpan > 366) {
        const clamped = new Date(bounds.endDate);
        clamped.setDate(clamped.getDate() - 365);
        salesFromISO = toISODateLocal(clamped);
      }

      const [salesRes, summaryRes, txRes] = await Promise.allSettled([
        getAdminSalesRevenueApi({
          from: salesFromISO,
          to: bounds.toISO,
          group_by: bounds.groupBy,
          type: itemTypeParam,
          q: qParam,
        }),
        getAdminDashboardSummaryApi({
          start_date: bounds.fromISO,
          end_date: bounds.toISO,
          group_by: bounds.groupBy,
          item_type: itemTypeParam,
        }),
        listAdminTransactionsApi({
          page: 1,
          limit: 100,
          start_date: bounds.fromISO,
          end_date: bounds.toISO,
          item_type: itemTypeParam !== "all" ? itemTypeParam : undefined,
        }),
      ]);

      if (salesRes.status === "rejected" && summaryRes.status === "rejected") {
        throw salesRes.reason;
      }

      if (salesRes.status === "fulfilled") {
        setSalesReport(salesRes.value);
      } else {
        setSalesReport(null);
      }

      if (summaryRes.status === "fulfilled") {
        setDashboardSummary(summaryRes.value);
      }

      if (txRes.status === "fulfilled") {
        setTransactions(txRes.value.transactions);
      } else {
        setTransactions([]);
      }
    } catch (err) {
      setErrorMsg(
        mapAdminApiError(err, "Gagal memuat data laporan dari server.")
      );
    } finally {
      setLoading(false);
    }
  }, [mounted, activeRange, salesTypeFilter, packageFilter]);

  useEffect(() => {
    void fetchReportData();
  }, [fetchReportData]);

  const activePeriodLabel = formatSelectionLabel(activeRange);
  const prevPeriodLabel = getPreviousPeriodLabel(activeRange);
  const activeTabDisplayName =
    activeTab === "penjualan"
      ? "Penjualan"
      : activeTab === "partner"
      ? "Partner"
      : "Penggunaan";

  // ============================================================================
  // TAB 1 (PENJUALAN) DERIVED DATA FROM REAL BACKEND RESPONSES
  // ============================================================================
  const paidTransactions = useMemo(
    () => transactions.filter((tx) => tx.status.toLowerCase() === "paid"),
    [transactions]
  );

  // Sales chart series from real backend buckets (salesReport.periods or dashboardSummary.financial.trend)
  const salesChart = useMemo(() => {
    const rawPeriods =
      salesReport?.periods && salesReport.periods.length > 0
        ? salesReport.periods.map((p) => ({
            label: p.label,
            amountIDR: p.total,
            transactions: p.transactions,
          }))
        : (dashboardSummary?.financial.trend || []).map((b) => ({
            label: b.label,
            amountIDR: b.total_revenue,
            transactions: b.transactions_count,
          }));

    const labels = rawPeriods.map((p) => p.label);
    const currentJt = rawPeriods.map((p) => p.amountIDR / 1_000_000);
    const currentIDR = rawPeriods.map((p) => p.amountIDR);

    // Flat reference average line from previous period total revenue
    const prevTotalRev =
      dashboardSummary?.financial.previous_period.total_revenue ?? 0;
    const prevPerBucketJt =
      rawPeriods.length > 0 ? prevTotalRev / rawPeriods.length / 1_000_000 : 0;
    const prevJt = rawPeriods.map(() => prevPerBucketJt);

    const maxJt = Math.max(...currentJt, ...(comparePrev ? prevJt : [0]), 0.1);
    return {
      labels,
      currentJt,
      currentIDR,
      prevJt,
      prevPerBucketIDR:
        rawPeriods.length > 0 ? Math.round(prevTotalRev / rawPeriods.length) : 0,
      yMax: niceYMaxJt(maxJt * 1.15),
    };
  }, [salesReport, dashboardSummary, comparePrev]);

  useEffect(() => {
    if (salesChart.currentJt.length === 0) {
      setActiveSalesPointIndex(0);
      return;
    }
    let peakIdx = 0;
    for (let i = 1; i < salesChart.currentJt.length; i++) {
      if (salesChart.currentJt[i] > salesChart.currentJt[peakIdx]) {
        peakIdx = i;
      }
    }
    setActiveSalesPointIndex(peakIdx);
  }, [salesChart]);

  // Aggregate real payment methods from paid transactions
  const paymentMethods = useMemo(() => {
    const counts = new Map<string, number>();
    for (const tx of paidTransactions) {
      const label = formatMethodLabel(tx);
      counts.set(label, (counts.get(label) || 0) + 1);
    }
    const total = paidTransactions.length;
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([name, count]) => ({
        name,
        count,
        pct: total > 0 ? Math.round((count / total) * 100) : 0,
      }));
  }, [paidTransactions]);

  const maxPaymentCount = Math.max(...paymentMethods.map((p) => p.count), 1);
  const totalPaymentTx = paymentMethods.reduce((a, b) => a + b.count, 0);

  // Aggregate real item breakdown from paid transactions
  const itemBreakdown = useMemo(() => {
    const map = new Map<
      string,
      { item: string; type: string; transaksi: number; pendapatan: number }
    >();

    for (const tx of paidTransactions) {
      for (const it of tx.items || []) {
        const typeLabel = it.item_type === "addon" ? "Add-on" : "Package";
        if (salesTypeFilter !== "Semua jenis" && typeLabel !== salesTypeFilter) {
          continue;
        }
        if (
          packageFilter !== "Semua package" &&
          !it.item_name.toLowerCase().includes(packageFilter.toLowerCase())
        ) {
          continue;
        }
        const key = `${typeLabel}::${it.item_name}`;
        const existing = map.get(key) || {
          item: it.item_name,
          type: typeLabel,
          transaksi: 0,
          pendapatan: 0,
        };
        existing.transaksi += it.quantity || 1;
        existing.pendapatan += Number(it.subtotal) || 0;
        map.set(key, existing);
      }
    }

    const list = Array.from(map.values()).sort(
      (a, b) => b.pendapatan - a.pendapatan
    );
    const totalRev = list.reduce((acc, r) => acc + r.pendapatan, 0);
    return list.map((r) => ({
      ...r,
      kontribusi: totalRev > 0 ? Math.round((r.pendapatan / totalRev) * 100) : 0,
      avg: r.transaksi > 0 ? Math.round(r.pendapatan / r.transaksi) : 0,
    }));
  }, [paidTransactions, salesTypeFilter, packageFilter]);

  const addonSoldCount = useMemo(() => {
    let count = 0;
    for (const tx of paidTransactions) {
      for (const it of tx.items || []) {
        if (it.item_type === "addon") {
          count += it.quantity || 1;
        }
      }
    }
    return count;
  }, [paidTransactions]);

  const kpiTotalRevenue =
    salesReport?.summary.total_amount ??
    dashboardSummary?.financial.total_revenue ??
    0;
  const kpiSuccessfulTx =
    salesReport?.summary.successful_transactions ??
    dashboardSummary?.financial.successful_transactions ??
    0;
  const kpiAvgTx =
    salesReport?.summary.average_amount ??
    Math.round(dashboardSummary?.financial.average_order_value ?? 0);
  const kpiRevenueBadge = formatChangeBadge(
    salesReport?.summary.previous_period.amount_change_percent ??
      dashboardSummary?.financial.previous_period.revenue_change_percent
  );
  const kpiTxBadge = formatChangeBadge(
    salesReport?.summary.previous_period.transactions_change_percent ??
      dashboardSummary?.financial.previous_period.transactions_change_percent
  );

  // ============================================================================
  // TAB 2 (PARTNER) DERIVED DATA FROM REAL BACKEND RESPONSES
  // ============================================================================
  const partnerUsers = useMemo(
    () => users.filter((u) => u.role.toLowerCase() === "partner"),
    [users]
  );

  const filteredPartnerUsers = useMemo(() => {
    return partnerUsers.filter((u) => {
      if (partnerStatusFilter === "Aktif") {
        return u.status.toLowerCase() === "active";
      }
      if (partnerStatusFilter === "Nonaktif") {
        return u.status.toLowerCase() !== "active";
      }
      return true;
    });
  }, [partnerUsers, partnerStatusFilter]);

  const totalPartners =
    dashboardSummary?.operational.total_partners ?? partnerUsers.length;
  const activePartners =
    dashboardSummary?.operational.active_partners ??
    partnerUsers.filter((u) => u.status.toLowerCase() === "active").length;
  const inactivePartners =
    dashboardSummary?.operational.inactive_partners ??
    partnerUsers.filter((u) => u.status.toLowerCase() !== "active").length;

  const partnerPerPackage = useMemo(() => {
    const pkgPartnerMap = new Map<string, Set<number>>();
    for (const tx of paidTransactions) {
      for (const it of tx.items || []) {
        if (it.item_type !== "package") continue;
        if (
          packageFilter !== "Semua package" &&
          !it.item_name.toLowerCase().includes(packageFilter.toLowerCase())
        ) {
          continue;
        }
        const set = pkgPartnerMap.get(it.item_name) || new Set<number>();
        if (tx.partner?.id) set.add(tx.partner.id);
        pkgPartnerMap.set(it.item_name, set);
      }
    }
    const rows = Array.from(pkgPartnerMap.entries())
      .map(([name, set]) => ({ name, count: set.size }))
      .sort((a, b) => b.count - a.count);
    const sum = rows.reduce((acc, r) => acc + r.count, 0);
    return rows.map((r) => ({
      ...r,
      pct: sum > 0 ? Math.round((r.count / sum) * 100) : 0,
    }));
  }, [paidTransactions, packageFilter]);

  const uniqueBuyingPartnersCount = useMemo(() => {
    const ids = new Set<number>();
    for (const tx of paidTransactions) {
      if (tx.partner?.id) ids.add(tx.partner.id);
    }
    return ids.size;
  }, [paidTransactions]);

  const conversionPct =
    totalPartners > 0
      ? Math.round((uniqueBuyingPartnersCount / totalPartners) * 100)
      : 0;

  const partnerTransactionSummary = useMemo(() => {
    const map = new Map<
      number,
      { partner: string; email: string; pkg: string; txCount: number; totalPaid: number }
    >();
    for (const tx of paidTransactions) {
      if (!tx.partner?.id) continue;
      const pkgItem = (tx.items || []).find((i) => i.item_type === "package");
      const existing = map.get(tx.partner.id) || {
        partner: tx.partner.name,
        email: tx.partner.email,
        pkg: pkgItem?.item_name || tx.items?.[0]?.item_name || "-",
        txCount: 0,
        totalPaid: 0,
      };
      if (pkgItem) existing.pkg = pkgItem.item_name;
      existing.txCount += 1;
      existing.totalPaid += Number(tx.total) || 0;
      map.set(tx.partner.id, existing);
    }
    return Array.from(map.values()).sort((a, b) => b.totalPaid - a.totalPaid);
  }, [paidTransactions]);

  const inactivePartnerList = useMemo(
    () => partnerUsers.filter((u) => u.status.toLowerCase() !== "active"),
    [partnerUsers]
  );

  // ============================================================================
  // TAB 3 (PENGGUNAAN) DERIVED DATA FROM REAL BACKEND RESPONSES
  // ============================================================================
  const ops = dashboardSummary?.operational;
  const invPublished = ops?.published_invitations ?? 0;
  const invDraft = ops?.draft_invitations ?? 0;
  const invExpired = ops?.expired_invitations ?? 0;
  const invTotal = ops?.total_invitations ?? 0;
  const videoGreetingAdoptions = ops?.video_greeting_adoptions ?? 0;

  const usageBars = useMemo(() => {
    const list = (salesReport?.periods || []).map((p) => ({
      label: p.label,
      value: p.transactions,
    }));
    const maxV = Math.max(0, ...list.map((b) => b.value));
    const yMax = Math.max(4, Math.ceil((maxV * 1.25) / 4) * 4);
    return {
      bars: list.map((b) => ({
        ...b,
        highlight: maxV > 0 && b.value === maxV,
      })),
      yMax,
    };
  }, [salesReport]);

  const filteredTemplates = useMemo(() => {
    return templates.slice(0, 8).map((t, idx) => ({
      rank: idx + 1,
      name: t.name,
      tier: t.tier ? `Tier ${t.tier}` : "-",
      category: t.category?.name || "-",
    }));
  }, [templates]);

  const widgetStats = useMemo(() => {
    const counts = new Map<string, number>();
    for (const pkg of packages) {
      for (const w of pkg.widgets || []) {
        if (!w.is_enabled) continue;
        counts.set(w.widget_key, (counts.get(w.widget_key) || 0) + 1);
      }
    }
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([name, count], idx) => ({
        name,
        count,
        dark: idx === 0,
      }));
  }, [packages]);

  // ============================================================================
  // SALES SVG CHART GEOMETRY & SCRUBBING
  // ============================================================================
  const chartSvgW = 540;
  const chartSvgH = 185;
  const plotL = 34;
  const plotR = 524;
  const plotT = 24;
  const plotB = 156;
  const yMaxSales = salesChart.yMax;

  const currentPts = salesChart.currentJt.map((val, i) => ({
    x:
      salesChart.currentJt.length > 1
        ? plotL + (i / (salesChart.currentJt.length - 1)) * (plotR - plotL)
        : (plotL + plotR) / 2,
    y: plotB - (Math.min(yMaxSales, val) / yMaxSales) * (plotB - plotT),
  }));

  const prevPts = salesChart.prevJt.map((val, i) => ({
    x:
      salesChart.prevJt.length > 1
        ? plotL + (i / (salesChart.prevJt.length - 1)) * (plotR - plotL)
        : (plotL + plotR) / 2,
    y: plotB - (Math.min(yMaxSales, val) / yMaxSales) * (plotB - plotT),
  }));

  const currentPath = buildSmoothCurve(currentPts, plotT, plotB);
  const prevPath = buildSmoothCurve(prevPts, plotT, plotB);

  const salesPointsCount = currentPts.length;
  const clampedSalesPos = Math.max(
    0,
    Math.min(Math.max(0, salesPointsCount - 1), activeSalesPointIndex)
  );
  const safeSalesIdx = Math.round(clampedSalesPos);
  const activeSalesCurrPt =
    salesPointsCount > 0
      ? evaluateSmoothCurveAt(currentPts, clampedSalesPos, plotT, plotB)
      : { x: plotL, y: plotB };
  const activeSalesCurrIDR = salesChart.currentIDR[safeSalesIdx] ?? 0;
  const activeSalesLabel = salesChart.labels[safeSalesIdx] ?? "";

  const updateSalesPointFromClientX = (clientX: number) => {
    const svg = salesChartSvgRef.current;
    if (!svg || salesPointsCount <= 1) return;

    let svgX: number;
    const ctm = svg.getScreenCTM();
    if (ctm) {
      const pt = svg.createSVGPoint();
      pt.x = clientX;
      pt.y = 0;
      svgX = pt.matrixTransform(ctm.inverse()).x;
    } else {
      const rect = svg.getBoundingClientRect();
      if (rect.width <= 0) return;
      svgX = ((clientX - rect.left) / rect.width) * chartSvgW;
    }

    const clampedX = Math.max(plotL, Math.min(plotR, svgX));
    const ratio = (clampedX - plotL) / (plotR - plotL);
    const continuousPos = ratio * (salesPointsCount - 1);
    setActiveSalesPointIndex(
      Math.max(0, Math.min(salesPointsCount - 1, continuousPos))
    );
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
      setActiveSalesPointIndex((prev) =>
        Math.max(0, Math.min(Math.max(0, salesPointsCount - 1), Math.round(prev)))
      );
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // ignore
      }
    }
  };

  const tooltipBoxW = 162;
  const tooltipBoxH = comparePrev ? 54 : 40;
  const alignSalesTooltipRight = activeSalesCurrPt.x > chartSvgW * 0.62;
  const salesTooltipSvgX = alignSalesTooltipRight
    ? Math.max(plotL, activeSalesCurrPt.x - tooltipBoxW - 12)
    : Math.min(plotR - tooltipBoxW, activeSalesCurrPt.x + 12);
  const salesTooltipSvgY = Math.max(
    4,
    Math.min(plotB - tooltipBoxH - 4, activeSalesCurrPt.y - tooltipBoxH / 2)
  );

  // ============================================================================
  // CSV & EXPORT HANDLERS
  // ============================================================================
  const triggerCsvDownload = (filename: string, csvContent: string) => {
    const blob = new Blob(["\uFEFF" + csvContent], {
      type: "text/csv;charset=utf-8;",
    });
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
      "Item,Jenis,Transaksi,Pendapatan,Kontribusi,Rata-rata per transaksi\n";
    const rows = itemBreakdown
      .map(
        (r) =>
          `"${r.item}","${r.type}",${r.transaksi},"${formatIDR(r.pendapatan)}","${r.kontribusi}%","${formatIDR(r.avg)}"`
      )
      .join("\n");
    const totalLine = `\n"Total","Semua",${kpiSuccessfulTx},"${formatIDR(kpiTotalRevenue)}","100%","${formatIDR(kpiAvgTx)}"`;
    const bounds = getNormalizedDateBounds(activeRange);
    triggerCsvDownload(
      `rincian_penjualan_${bounds.fromISO}_${bounds.toISO}.csv`,
      header + rows + totalLine
    );
    showAppToast({
      title: "Tabel Rincian per item berhasil diunduh",
      subtitle: `Format CSV · Periode ${activePeriodLabel}`,
      variant: "success",
    });
  };

  const handleConfirmExport = async () => {
    if (isExporting) return;
    setIsExporting(true);
    try {
      const bounds = getNormalizedDateBounds(activeRange);
      if (exportFormat === "CSV") {
        if (activeTab === "penjualan") {
          const itemTypeParam =
            salesTypeFilter === "Package"
              ? "package"
              : salesTypeFilter === "Add-on"
              ? "addon"
              : undefined;
          await exportAdminTransactionsCsvApi(
            {
              start_date: bounds.fromISO,
              end_date: bounds.toISO,
              item_type: itemTypeParam,
            },
            `laporan-penjualan-${bounds.fromISO}-${bounds.toISO}.csv`
          );
        } else if (activeTab === "partner") {
          const csv =
            "Partner,Email,Status\n" +
            filteredPartnerUsers
              .map((u) => `"${u.name}","${u.email}","${u.status}"`)
              .join("\n");
          triggerCsvDownload(
            `laporan_partner_${bounds.fromISO}_${bounds.toISO}.csv`,
            csv
          );
        } else {
          const csv =
            "Rank,Template,Tier,Kategori\n" +
            filteredTemplates
              .map((t) => `${t.rank},"${t.name}","${t.tier}","${t.category}"`)
              .join("\n");
          triggerCsvDownload(
            `laporan_penggunaan_${bounds.fromISO}_${bounds.toISO}.csv`,
            csv
          );
        }
        setIsExportModalOpen(false);
        showAppToast({
          title: `Laporan ${activeTabDisplayName} berhasil diexport`,
          subtitle: `Format CSV · Periode ${activePeriodLabel}`,
          variant: "success",
        });
      } else {
        setIsExportModalOpen(false);
        setTimeout(() => window.print(), 150);
        showAppToast({
          title: `Laporan ${activeTabDisplayName} siap dicetak sebagai PDF`,
          subtitle: `Periode ${activePeriodLabel}`,
          variant: "success",
        });
      }
    } catch (err) {
      showAppToast({
        title: "Gagal mengexport laporan",
        subtitle: mapAdminApiError(
          err,
          "Terjadi kesalahan saat mengunduh berkas laporan."
        ),
        variant: "danger",
      });
    } finally {
      setIsExporting(false);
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
          { key: "rincian", label: "Alur Partner & Partner per package" },
          { key: "metode", label: "Partner bertransaksi & Partner nonaktif" },
          { key: "perbandingan", label: "Perbandingan periode sebelumnya" },
        ]
      : [
          { key: "ringkasan", label: "Ringkasan angka utama" },
          { key: "rincian", label: "Aktivitas & Status invitation" },
          { key: "metode", label: "Template & Widget tersedia" },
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
    Math.round(usageBars.yMax * r)
  );

  const maxPartnerPkg = Math.max(...partnerPerPackage.map((p) => p.count), 1);
  const maxInvStatus = Math.max(invDraft, invPublished, invExpired, 1);

  return (
    <div className="space-y-4 max-w-[1400px] mx-auto select-none pb-12 text-[#24140b]">
      {/* ============================================================== */}
      {/* 1. TOP HEADER                                                  */}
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

      {/* Error banner */}
      {errorMsg && (
        <div className="bg-[#fef2f2] border border-[#fecaca] rounded-none px-4 py-3 flex items-center justify-between gap-3 text-xs text-[#991b1b]">
          <span>{errorMsg}</span>
          <button
            type="button"
            onClick={() => void fetchReportData()}
            className="bg-white border border-[#fecaca] px-3 py-1 font-bold text-[#991b1b] hover:bg-[#fee2e2] rounded-none cursor-pointer shrink-0"
          >
            Coba lagi
          </button>
        </div>
      )}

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
      {/* 3. FILTER BAR                                                  */}
      {/* ============================================================== */}
      <div className="flex flex-wrap items-center gap-2.5">
        <AdminCalendarFilter
          key={`${activeTab}-${mounted ? "ready" : "ssr"}`}
          value={activeRange}
          defaultValue={defaultRange}
          onChange={handleRangeChange}
          align="left"
          showIcon={true}
        />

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

        <div className="relative">
          <select
            value={packageFilter}
            onChange={(e) => setPackageFilter(e.target.value)}
            className="appearance-none bg-white border border-[#e5e0db] rounded-none pl-3 pr-8 py-1.5 text-xs font-medium text-[#24140b] focus:outline-none focus:border-[#f5a638] cursor-pointer min-w-[145px]"
          >
            <option value="Semua package">Semua package</option>
            {packages.map((p) => (
              <option key={p.id} value={p.name}>
                {p.name}
              </option>
            ))}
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
      {/* TAB 1: PENJUALAN                                               */}
      {/* ============================================================== */}
      {activeTab === "penjualan" && (
        <div className="space-y-4">
          {/* Row 1: 4 KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            <div className="bg-white border border-[#e5e0db] rounded-none p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs text-[#5e544d] font-normal">Pendapatan</span>
                {comparePrev && kpiRevenueBadge && (
                  <span
                    className={`text-[10px] font-bold px-2.5 py-0.5 rounded-none ${
                      kpiRevenueBadge.startsWith("-")
                        ? "bg-[#3c2213] text-white"
                        : "bg-[#fdf0d5] text-[#24140b]"
                    }`}
                  >
                    {kpiRevenueBadge}
                  </span>
                )}
              </div>
              <div className="text-2xl sm:text-[26px] font-extrabold text-[#24140b] mt-1.5 tracking-tight">
                {loading ? "..." : formatIDRCompact(kpiTotalRevenue)}
              </div>
            </div>

            <div className="bg-white border border-[#e5e0db] rounded-none p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs text-[#5e544d] font-normal">
                  Transaksi berhasil
                </span>
                {comparePrev && kpiTxBadge && (
                  <span
                    className={`text-[10px] font-bold px-2.5 py-0.5 rounded-none ${
                      kpiTxBadge.startsWith("-")
                        ? "bg-[#3c2213] text-white"
                        : "bg-[#fdf0d5] text-[#24140b]"
                    }`}
                  >
                    {kpiTxBadge}
                  </span>
                )}
              </div>
              <div className="text-2xl sm:text-[26px] font-extrabold text-[#24140b] mt-1.5 tracking-tight">
                {loading ? "..." : kpiSuccessfulTx}
              </div>
            </div>

            <div className="bg-white border border-[#e5e0db] rounded-none p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs text-[#5e544d] font-normal">
                  Rata-rata per transaksi
                </span>
              </div>
              <div className="text-2xl sm:text-[26px] font-extrabold text-[#24140b] mt-1.5 tracking-tight">
                {loading ? "..." : formatIDRCompact(kpiAvgTx)}
              </div>
            </div>

            <div className="bg-white border border-[#e5e0db] rounded-none p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs text-[#5e544d] font-normal">
                  Add-on terjual
                </span>
              </div>
              <div className="text-2xl sm:text-[26px] font-extrabold text-[#24140b] mt-1.5 tracking-tight">
                {loading ? "..." : addonSoldCount}
              </div>
            </div>
          </div>

          {/* Row 2: Pendapatan Line Chart + Metode Pembayaran */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-stretch">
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
                      <span>Rata-rata periode sblm</span>
                    </div>
                  )}
                </div>
              </div>

              {salesChart.labels.length === 0 ? (
                <div className="w-full h-[205px] flex items-center justify-center text-xs text-[#8c827a] border border-dashed border-[#e5e0db]">
                  {loading
                    ? "Memuat grafik pendapatan..."
                    : "Belum ada data pendapatan pada periode ini."}
                </div>
              ) : (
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

                    <line
                      x1={activeSalesCurrPt.x}
                      y1={plotT}
                      x2={activeSalesCurrPt.x}
                      y2={plotB}
                      stroke="#d6c8bb"
                      strokeWidth="1.2"
                      strokeDasharray="2 2"
                    />

                    {comparePrev && prevPath && (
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

                    <foreignObject
                      x={salesTooltipSvgX}
                      y={salesTooltipSvgY}
                      width={tooltipBoxW}
                      height={tooltipBoxH}
                      className="pointer-events-none overflow-visible"
                    >
                      <div className="bg-white border border-[#e5e0db] rounded-none px-2 py-1 shadow-2xs w-fit">
                        <span className="text-[8.5px] text-neutral-400 block leading-tight whitespace-nowrap">
                          {activeSalesLabel}
                        </span>
                        <span className="text-[10.5px] font-bold text-[#24140b] block leading-tight whitespace-nowrap mt-0.5">
                          Periode ini: {formatIDR(activeSalesCurrIDR)}
                        </span>
                        {comparePrev && (
                          <span className="text-[9px] text-[#7a7068] font-medium block leading-tight whitespace-nowrap mt-0.5">
                            Rata-rata sblm: {formatIDR(salesChart.prevPerBucketIDR)}
                          </span>
                        )}
                      </div>
                    </foreignObject>

                    {salesChart.labels.map((lbl, idx) => {
                      const isSelected = idx === safeSalesIdx;
                      const skipStep =
                        salesChart.labels.length > 12
                          ? Math.ceil(salesChart.labels.length / 8)
                          : 1;
                      if (idx % skipStep !== 0 && !isSelected) return null;
                      return (
                        <text
                          key={`${lbl}-${idx}`}
                          x={currentPts[idx].x}
                          y="174"
                          fill={isSelected ? "#24140b" : "#8c827a"}
                          fontSize={salesChart.labels.length > 8 ? "8" : "9"}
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
                </div>
              )}
            </div>

            {/* Metode pembayaran */}
            <div className="lg:col-span-4 bg-white border border-[#e5e0db] rounded-none p-4 sm:p-5 flex flex-col justify-between">
              <div className="flex items-center justify-between mb-3.5">
                <h2 className="text-sm font-bold text-[#24140b]">
                  Metode pembayaran
                </h2>
                <span className="text-[11px] text-[#8c827a]">
                  {totalPaymentTx} transaksi
                </span>
              </div>

              {paymentMethods.length === 0 ? (
                <div className="my-auto py-8 text-center text-xs text-[#8c827a]">
                  {loading
                    ? "Memuat metode pembayaran..."
                    : "Belum ada transaksi lunas pada periode ini."}
                </div>
              ) : (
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
              )}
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
                    <th className="py-2.5 px-4 text-center">Jenis</th>
                    <th className="py-2.5 px-4 text-center">Transaksi</th>
                    <th className="py-2.5 px-4 text-center">Pendapatan</th>
                    <th className="py-2.5 px-4 text-center">Kontribusi</th>
                    <th className="py-2.5 px-4 text-center">Rata-rata per transaksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e5e0db] bg-white text-[#24140b]">
                  {loading ? (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-xs text-[#8c827a]">
                        Memuat rincian penjualan...
                      </td>
                    </tr>
                  ) : itemBreakdown.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-xs text-[#8c827a]">
                        Belum ada item terjual pada rentang tanggal ini.
                      </td>
                    </tr>
                  ) : (
                    itemBreakdown.map((row) => (
                      <tr
                        key={`${row.type}-${row.item}`}
                        className="hover:bg-[#faf8f5] transition-colors"
                      >
                        <td className="py-3 px-4 text-left font-bold">{row.item}</td>
                        <td className="py-3 px-4 text-center text-[#5e544d]">
                          {row.type}
                        </td>
                        <td className="py-3 px-4 text-center">{row.transaksi}</td>
                        <td className="py-3 px-4 text-center">
                          {formatIDR(row.pendapatan)}
                        </td>
                        <td className="py-3 px-4 text-center">{row.kontribusi}%</td>
                        <td className="py-3 px-4 text-center">
                          {formatIDR(row.avg)}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
                <tfoot>
                  <tr className="bg-[#c8c4c0] text-[#24140b] font-bold border-t border-[#b8b3ae]">
                    <td className="py-3 px-4 text-left">Total</td>
                    <td className="py-3 px-4 text-center">-</td>
                    <td className="py-3 px-4 text-center">{kpiSuccessfulTx}</td>
                    <td className="py-3 px-4 text-center">
                      {formatIDR(kpiTotalRevenue)}
                    </td>
                    <td className="py-3 px-4 text-center">
                      {itemBreakdown.length > 0 ? "100%" : "0%"}
                    </td>
                    <td className="py-3 px-4 text-center">
                      {formatIDR(kpiAvgTx)}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* TAB 2: PARTNER                                                 */}
      {/* ============================================================== */}
      {activeTab === "partner" && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            <div className="bg-white border border-[#e5e0db] rounded-none p-4">
              <span className="text-xs text-[#5e544d] font-normal block">
                Total Partner
              </span>
              <div className="text-2xl sm:text-[26px] font-extrabold text-[#24140b] mt-1.5 tracking-tight">
                {loading ? "..." : totalPartners}
              </div>
            </div>

            <div className="bg-white border border-[#e5e0db] rounded-none p-4">
              <span className="text-xs text-[#5e544d] font-normal block">
                Partner aktif
              </span>
              <div className="text-2xl sm:text-[26px] font-extrabold text-[#24140b] mt-1.5 tracking-tight">
                {loading ? "..." : activePartners}
              </div>
            </div>

            <div className="bg-white border border-[#e5e0db] rounded-none p-4">
              <span className="text-xs text-[#5e544d] font-normal block">
                Konversi daftar ke beli
              </span>
              <div className="text-2xl sm:text-[26px] font-extrabold text-[#24140b] mt-1.5 tracking-tight">
                {loading ? "..." : `${conversionPct}%`}
              </div>
            </div>

            <div className="bg-white border border-[#e5e0db] rounded-none p-4">
              <span className="text-xs text-[#5e544d] font-normal block">
                Partner nonaktif
              </span>
              <div className="text-2xl sm:text-[26px] font-extrabold text-[#24140b] mt-1.5 tracking-tight">
                {loading ? "..." : inactivePartners}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-stretch">
            <div className="lg:col-span-8 bg-white border border-[#e5e0db] rounded-none p-4 sm:p-5 flex flex-col justify-between">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-sm font-bold text-[#24140b]">
                  Alur Partner
                </h2>
                <span className="text-[11px] text-[#8c827a]">data aktual</span>
              </div>

              {(() => {
                const base = Math.max(totalPartners, 1);
                const steps = [
                  {
                    label: "Terdaftar",
                    val: totalPartners,
                    pct: totalPartners > 0 ? 100 : 0,
                    cls: "bg-[#fff1d6] border border-[#e2d2b8]",
                  },
                  {
                    label: "Akun aktif",
                    val: activePartners,
                    pct: Math.round((activePartners / base) * 100),
                    cls: "bg-[#ffe3a2] border border-[#d6c29d]",
                  },
                  {
                    label: "Bertransaksi",
                    val: uniqueBuyingPartnersCount,
                    pct: Math.round((uniqueBuyingPartnersCount / base) * 100),
                    cls: "bg-[#fcb040] border border-[#df9a30]",
                  },
                  {
                    label: "Invitation published",
                    val: invPublished,
                    pct: Math.min(100, Math.round((invPublished / base) * 100)),
                    cls: "bg-[#3c2213]",
                  },
                ];
                return (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 items-end">
                    {steps.map((st) => (
                      <div key={st.label} className="flex flex-col">
                        <span className="text-[11px] text-[#5e544d] font-normal">
                          {st.label}
                        </span>
                        <div className="flex items-baseline justify-between mb-2">
                          <span className="text-lg font-extrabold text-[#24140b]">
                            {st.val}
                          </span>
                          <span className="text-[10px] font-bold text-[#24140b]">
                            {st.pct}%
                          </span>
                        </div>
                        <div className="h-[132px] flex items-end">
                          <div
                            className={`w-full rounded-none ${st.cls}`}
                            style={{
                              height: `${Math.max(st.val > 0 ? 12 : 4, st.pct)}%`,
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                );
              })()}
            </div>

            <div className="lg:col-span-4 bg-white border border-[#e5e0db] rounded-none p-4 sm:p-5 flex flex-col">
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-sm font-bold text-[#24140b]">
                  Partner per package
                </h2>
                <span className="text-[11px] text-[#8c827a]">
                  {partnerPerPackage.reduce((a, b) => a + b.count, 0)} pembelian
                </span>
              </div>

              {partnerPerPackage.length === 0 ? (
                <div className="my-auto py-8 text-center text-xs text-[#8c827a]">
                  Belum ada pembelian package pada periode ini.
                </div>
              ) : (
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
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-stretch">
            <div className="lg:col-span-7 bg-white border border-[#e5e0db] rounded-none p-4 sm:p-5">
              <h2 className="text-sm font-bold text-[#24140b] mb-3">
                Partner bertransaksi di periode ini
              </h2>

              <div className="overflow-x-auto border border-[#e5e0db] rounded-none">
                <table className="w-full border-collapse text-xs">
                  <thead>
                    <tr className="bg-[#f5a638] text-[#24140b] font-bold text-[11px]">
                      <th className="py-2.5 px-4 text-left">Partner</th>
                      <th className="py-2.5 px-4 text-left">Item terakhir</th>
                      <th className="py-2.5 px-4 text-right">Total dibayar</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#e5e0db] bg-white text-[#24140b]">
                    {partnerTransactionSummary.length === 0 ? (
                      <tr>
                        <td colSpan={3} className="py-6 text-center text-xs text-[#8c827a]">
                          Belum ada transaksi Partner lunas pada periode ini.
                        </td>
                      </tr>
                    ) : (
                      partnerTransactionSummary.map((row) => (
                        <tr
                          key={row.email}
                          className="hover:bg-[#faf8f5] transition-colors"
                        >
                          <td className="py-3.5 px-4 font-bold">
                            {row.partner}
                            <span className="block text-[10px] font-normal text-[#8c827a]">
                              {row.email}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 text-[#5e544d]">
                            {row.pkg} ({row.txCount}x)
                          </td>
                          <td className="py-3.5 px-4 text-right font-bold">
                            {formatIDR(row.totalPaid)}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="lg:col-span-5 bg-white border border-[#e5e0db] rounded-none p-4 sm:p-5">
              <h2 className="text-sm font-bold text-[#24140b] mb-3">
                Partner nonaktif
              </h2>

              <div className="overflow-x-auto border border-[#e5e0db] rounded-none">
                <table className="w-full border-collapse text-xs">
                  <thead>
                    <tr className="bg-[#f5a638] text-[#24140b] font-bold text-[11px]">
                      <th className="py-2.5 px-4 text-left">Partner</th>
                      <th className="py-2.5 px-4 text-left">Email</th>
                      <th className="py-2.5 px-4 text-left">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#e5e0db] bg-white text-[#24140b]">
                    {inactivePartnerList.length === 0 ? (
                      <tr>
                        <td colSpan={3} className="py-6 text-center text-xs text-[#8c827a]">
                          Semua akun Partner saat ini berstatus aktif.
                        </td>
                      </tr>
                    ) : (
                      inactivePartnerList.map((u) => (
                        <tr
                          key={u.id}
                          className="hover:bg-[#faf8f5] transition-colors"
                        >
                          <td className="py-3.5 px-4 font-bold">{u.name}</td>
                          <td className="py-3.5 px-4 text-[#5e544d]">{u.email}</td>
                          <td className="py-3.5 px-4 font-bold text-[#c5221f]">
                            {u.status}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* TAB 3: PENGGUNAAN                                              */}
      {/* ============================================================== */}
      {activeTab === "penggunaan" && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            <div className="bg-white border border-[#e5e0db] rounded-none p-4">
              <span className="text-xs text-[#5e544d] font-normal block">
                Invitation published
              </span>
              <div className="text-2xl sm:text-[26px] font-extrabold text-[#24140b] mt-1.5 tracking-tight">
                {loading ? "..." : invPublished}
              </div>
            </div>

            <div className="bg-white border border-[#e5e0db] rounded-none p-4">
              <span className="text-xs text-[#5e544d] font-normal block">
                Total invitation
              </span>
              <div className="text-2xl sm:text-[26px] font-extrabold text-[#24140b] mt-1.5 tracking-tight">
                {loading ? "..." : invTotal}
              </div>
            </div>

            <div className="bg-white border border-[#e5e0db] rounded-none p-4">
              <span className="text-xs text-[#5e544d] font-normal block">
                Adopsi Video Greeting
              </span>
              <div className="text-2xl sm:text-[26px] font-extrabold text-[#24140b] mt-1.5 tracking-tight">
                {loading ? "..." : videoGreetingAdoptions}
              </div>
            </div>

            <div className="bg-white border border-[#e5e0db] rounded-none p-4">
              <span className="text-xs text-[#5e544d] font-normal block">
                Expired
              </span>
              <div className="text-2xl sm:text-[26px] font-extrabold text-[#24140b] mt-1.5 tracking-tight">
                {loading ? "..." : invExpired}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-stretch">
            <div className="lg:col-span-8 bg-white border border-[#e5e0db] rounded-none p-4 sm:p-5 flex flex-col justify-between">
              <h2 className="text-sm font-bold text-[#24140b] mb-3">
                Transaksi lunas per periode
              </h2>

              {usageBars.bars.length === 0 ? (
                <div className="w-full h-[195px] flex items-center justify-center text-xs text-[#8c827a] border border-dashed border-[#e5e0db]">
                  Belum ada aktivitas transaksi pada periode ini.
                </div>
              ) : (
                <div className="w-full h-[195px]">
                  <svg
                    viewBox="0 0 540 185"
                    className="w-full h-full overflow-visible"
                    fill="none"
                  >
                    {yUsageTicks.map((val) => {
                      const y = 152 - (val / usageBars.yMax) * 130;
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

                    {usageBars.bars.map((bar, idx) => {
                      const slotW = (528 - 34) / usageBars.bars.length;
                      const barW = Math.min(58, Math.max(22, slotW * 0.55));
                      const cx = 34 + slotW * idx + slotW / 2;
                      const x = cx - barW / 2;
                      const h = (bar.value / usageBars.yMax) * 130;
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
                            height={Math.max(0, h)}
                            fill={bar.highlight ? "#fcb040" : "#ffe3a2"}
                            stroke={bar.highlight ? "#d99228" : "#d6c29d"}
                            strokeWidth="1"
                          />
                          <text
                            x={cx}
                            y="170"
                            fill="#8c827a"
                            fontSize={usageBars.bars.length > 5 ? "8" : "9.5"}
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

            <div className="lg:col-span-4 bg-white border border-[#e5e0db] rounded-none p-4 sm:p-5 flex flex-col">
              <h2 className="text-sm font-bold text-[#24140b] mb-5">
                Status invitation
              </h2>

              <div className="space-y-5">
                {[
                  {
                    label: "Draft",
                    count: invDraft,
                    pct: invDraft > 0 ? Math.round((invDraft / maxInvStatus) * 100) : 0,
                    color: "bg-[#8c8580]",
                  },
                  {
                    label: "Published",
                    count: invPublished,
                    pct:
                      invPublished > 0
                        ? Math.round((invPublished / maxInvStatus) * 100)
                        : 0,
                    color: "bg-[#f5a638]",
                  },
                  {
                    label: "Expired",
                    count: invExpired,
                    pct:
                      invExpired > 0
                        ? Math.round((invExpired / maxInvStatus) * 100)
                        : 0,
                    color: "bg-[#3c2213]",
                  },
                ]
                  .filter(
                    (it) =>
                      usageStatusFilter === "Semua status" ||
                      it.label === usageStatusFilter
                  )
                  .map((item) => (
                    <div key={item.label}>
                      <div className="flex items-center justify-between text-xs mb-2">
                        <span className="text-[#24140b] font-medium">
                          {item.label}
                        </span>
                        <span className="font-bold text-[#24140b]">
                          {item.count}
                        </span>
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

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-stretch">
            <div className="lg:col-span-8 bg-white border border-[#e5e0db] rounded-none p-4 sm:p-5">
              <h2 className="text-sm font-bold text-[#24140b] mb-3">
                Template terpublikasi
              </h2>

              <div className="overflow-x-auto border border-[#e5e0db] rounded-none">
                <table className="w-full border-collapse text-xs">
                  <thead>
                    <tr className="bg-[#f5a638] text-[#24140b] font-bold text-[11px]">
                      <th className="py-2.5 px-3.5 text-left w-10">#</th>
                      <th className="py-2.5 px-3.5 text-left">Template</th>
                      <th className="py-2.5 px-3.5 text-left">Tier</th>
                      <th className="py-2.5 px-3.5 text-left">Kategori</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#e5e0db] bg-white text-[#24140b]">
                    {filteredTemplates.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="py-6 text-center text-xs text-[#8c827a]">
                          Belum ada template berstatus publish.
                        </td>
                      </tr>
                    ) : (
                      filteredTemplates.map((tpl) => (
                        <tr
                          key={`${tpl.rank}-${tpl.name}`}
                          className="hover:bg-[#faf8f5] transition-colors"
                        >
                          <td className="py-3 px-3.5 font-bold">{tpl.rank}</td>
                          <td className="py-3 px-3.5 font-bold">{tpl.name}</td>
                          <td className="py-3 px-3.5 text-[#5e544d]">{tpl.tier}</td>
                          <td className="py-3 px-3.5 text-[#5e544d]">
                            {tpl.category}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="lg:col-span-4 bg-white border border-[#e5e0db] rounded-none p-4 sm:p-5 flex flex-col justify-between">
              <h2 className="text-sm font-bold text-[#24140b] mb-3.5">
                Widget aktif di package
              </h2>

              {widgetStats.length === 0 ? (
                <div className="my-auto py-8 text-center text-xs text-[#8c827a]">
                  Belum ada konfigurasi widget pada package aktif.
                </div>
              ) : (
                <div className="space-y-3.5 my-auto">
                  {widgetStats.map((w) => {
                    const maxW = Math.max(widgetStats[0]?.count || 1, 1);
                    const pct = Math.round((w.count / maxW) * 100);
                    return (
                      <div key={w.name}>
                        <div className="flex items-center justify-between text-xs mb-1.5">
                          <span className="text-[#24140b] font-medium">
                            {w.name}
                          </span>
                          <span className="font-bold text-[#24140b]">
                            {w.count} package
                          </span>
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
              )}
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* 4. MODAL EXPORT LAPORAN                                        */}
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
                disabled={isExporting}
                onClick={() => setIsExportModalOpen(false)}
                className="bg-white hover:bg-neutral-50 border border-[#e5e0db] text-[#24140b] font-bold text-xs px-6 py-2 rounded-none transition-colors cursor-pointer disabled:opacity-50"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={isExporting}
                onClick={() => void handleConfirmExport()}
                className="bg-[#f5a638] hover:bg-[#e09228] border border-[#e09228] text-[#24140b] font-bold text-xs px-7 py-2 rounded-none transition-colors cursor-pointer disabled:opacity-50"
              >
                {isExporting ? "Mengexport..." : "Export"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
