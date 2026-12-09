"use client";

import React, { useState, useEffect, useRef, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AdminNotification,
  getAdminNotifications,
  markAdminNotificationAsRead,
  markAllAdminNotificationsAsRead,
} from "../notifications/data";
import {
  DateRangeSelection,
  DEFAULT_RANGE,
  FilterMode,
  MONTHS_FULL,
  MONTHS_SHORT,
  formatDateShort,
  formatRupiahShort,
  formatSelectionLabel,
  generateDashboardDataForRange,
} from "./calendarData";

// Smooth Catmull-Rom to Cubic Bezier SVG path generator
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

const WEEKDAYS = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];

function startOfDayTime(d: Date): number {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
}

function endOfMonthDate(year: number, month: number): Date {
  return new Date(year, month + 1, 0);
}

export default function AdminDashboardPage() {
  const router = useRouter();

  // =========================================================================
  // 1. UNIFIED CALENDAR FILTER STATE (Date / Month / Year — Single or Range)
  // =========================================================================
  const [appliedRange, setAppliedRange] = useState<DateRangeSelection>(DEFAULT_RANGE);
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const calendarRef = useRef<HTMLDivElement>(null);

  // Draft states inside popover before clicking "Terapkan"
  const [pickerMode, setPickerMode] = useState<FilterMode>("date");
  const [viewYear, setViewYear] = useState<number>(2026);
  const [viewMonth, setViewMonth] = useState<number>(10); // Nov (0-indexed)
  const [decadeStart, setDecadeStart] = useState<number>(2020);
  const [draftStart, setDraftStart] = useState<Date>(DEFAULT_RANGE.start);
  const [draftEnd, setDraftEnd] = useState<Date | null>(DEFAULT_RANGE.end);

  const openCalendarPopover = () => {
    if (!isCalendarOpen) {
      setPickerMode(appliedRange.mode);
      setDraftStart(appliedRange.start);
      setDraftEnd(appliedRange.end);
      setViewYear(appliedRange.end.getFullYear());
      setViewMonth(appliedRange.end.getMonth());
      setDecadeStart(Math.floor(appliedRange.end.getFullYear() / 12) * 12);
    }
    setIsCalendarOpen((prev) => !prev);
  };

  // Compute dynamic dashboard data for any applied date/month/year range
  const dataset = useMemo(
    () => generateDashboardDataForRange(appliedRange),
    [appliedRange]
  );

  // Interactive draggable marker state for Pendapatan line chart
  const [activePointIndex, setActivePointIndex] = useState<number>(
    dataset.defaultPointIndex
  );
  const [isDraggingChart, setIsDraggingChart] = useState<boolean>(false);
  const chartSvgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    setActivePointIndex(dataset.defaultPointIndex);
  }, [dataset]);

  // =========================================================================
  // 2. NOTIFICATION POPOVER STATE
  // =========================================================================
  const [notifications, setNotifications] = useState<AdminNotification[]>([]);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [showAllNotifs, setShowAllNotifs] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);

  const loadNotifications = () => {
    setNotifications(getAdminNotifications());
  };

  useEffect(() => {
    loadNotifications();
    const handleNotifUpdate = () => loadNotifications();
    const handleStorage = (e: StorageEvent) => {
      if (!e.key || e.key === "inviteu_admin_notifications_v1") {
        loadNotifications();
      }
    };
    window.addEventListener("inviteu_admin_notifications_updated", handleNotifUpdate);
    window.addEventListener("storage", handleStorage);
    return () => {
      window.removeEventListener("inviteu_admin_notifications_updated", handleNotifUpdate);
      window.removeEventListener("storage", handleStorage);
    };
  }, []);

  // Click outside listener for notification & calendar popovers
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setIsNotifOpen(false);
      }
      if (calendarRef.current && !calendarRef.current.contains(event.target as Node)) {
        setIsCalendarOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const unreadCount = notifications.filter((n) => n.unread).length;

  const handleNotificationClick = (notif: AdminNotification) => {
    markAdminNotificationAsRead(notif.id);
    setIsNotifOpen(false);
    router.push(notif.targetUrl);
  };

  const handleMarkAllAsRead = (e: React.MouseEvent) => {
    e.stopPropagation();
    markAllAdminNotificationsAsRead();
  };

  // =========================================================================
  // 3. CALENDAR POPOVER INTERACTION HANDLERS (NO DATE LIMIT)
  // =========================================================================
  const handleSelectDay = (day: number) => {
    const clicked = new Date(viewYear, viewMonth, day);
    if (draftEnd !== null) {
      // Start fresh single-date selection
      setDraftStart(clicked);
      setDraftEnd(null);
    } else {
      // Complete range (or single date if clicked same day)
      const startMs = startOfDayTime(draftStart);
      const clickMs = startOfDayTime(clicked);
      if (clickMs < startMs) {
        setDraftEnd(draftStart);
        setDraftStart(clicked);
      } else {
        setDraftEnd(clicked);
      }
    }
  };

  const handleSelectMonth = (monthIdx: number) => {
    const clickedStart = new Date(viewYear, monthIdx, 1);
    const clickedEnd = endOfMonthDate(viewYear, monthIdx);

    if (draftEnd !== null) {
      setDraftStart(clickedStart);
      setDraftEnd(null);
    } else {
      const firstMonthStart = new Date(draftStart.getFullYear(), draftStart.getMonth(), 1);
      if (clickedStart.getTime() < firstMonthStart.getTime()) {
        setDraftEnd(endOfMonthDate(draftStart.getFullYear(), draftStart.getMonth()));
        setDraftStart(clickedStart);
      } else {
        setDraftStart(firstMonthStart);
        setDraftEnd(clickedEnd);
      }
    }
  };

  const handleSelectYear = (yearVal: number) => {
    const clickedStart = new Date(yearVal, 0, 1);
    const clickedEnd = new Date(yearVal, 11, 31);

    if (draftEnd !== null) {
      setDraftStart(clickedStart);
      setDraftEnd(null);
    } else {
      const firstYearStart = new Date(draftStart.getFullYear(), 0, 1);
      if (yearVal < draftStart.getFullYear()) {
        setDraftEnd(new Date(draftStart.getFullYear(), 11, 31));
        setDraftStart(clickedStart);
      } else {
        setDraftStart(firstYearStart);
        setDraftEnd(clickedEnd);
      }
    }
  };

  const handleSwitchMode = (nextMode: FilterMode) => {
    setPickerMode(nextMode);
    if (nextMode === "month") {
      const s = new Date(draftStart.getFullYear(), draftStart.getMonth(), 1);
      const e = draftEnd
        ? endOfMonthDate(draftEnd.getFullYear(), draftEnd.getMonth())
        : null;
      setDraftStart(s);
      setDraftEnd(e);
    } else if (nextMode === "year") {
      const s = new Date(draftStart.getFullYear(), 0, 1);
      const e = draftEnd ? new Date(draftEnd.getFullYear(), 11, 31) : null;
      setDraftStart(s);
      setDraftEnd(e);
      setDecadeStart(Math.floor(viewYear / 12) * 12);
    }
  };

  const handleApplyCalendar = () => {
    let finalStart = draftStart;
    let finalEnd = draftEnd;

    if (pickerMode === "month") {
      finalStart = new Date(draftStart.getFullYear(), draftStart.getMonth(), 1);
      finalEnd = draftEnd
        ? endOfMonthDate(draftEnd.getFullYear(), draftEnd.getMonth())
        : endOfMonthDate(draftStart.getFullYear(), draftStart.getMonth());
    } else if (pickerMode === "year") {
      finalStart = new Date(draftStart.getFullYear(), 0, 1);
      finalEnd = draftEnd
        ? new Date(draftEnd.getFullYear(), 11, 31)
        : new Date(draftStart.getFullYear(), 11, 31);
    } else {
      finalEnd = draftEnd ?? draftStart;
    }

    setAppliedRange({
      mode: pickerMode,
      start: finalStart,
      end: finalEnd,
    });
    setIsCalendarOpen(false);
  };

  const handleResetCalendar = () => {
    setAppliedRange(DEFAULT_RANGE);
    setPickerMode(DEFAULT_RANGE.mode);
    setDraftStart(DEFAULT_RANGE.start);
    setDraftEnd(DEFAULT_RANGE.end);
    setViewYear(DEFAULT_RANGE.end.getFullYear());
    setViewMonth(DEFAULT_RANGE.end.getMonth());
    setIsCalendarOpen(false);
  };

  // Calendar day cells for viewYear & viewMonth
  const firstDayOfWeek = new Date(viewYear, viewMonth, 1).getDay();
  const daysInViewMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const calendarCells: (number | null)[] = [
    ...Array(firstDayOfWeek).fill(null),
    ...Array.from({ length: daysInViewMonth }, (_, i) => i + 1),
  ];

  // Draft readout summary text
  const draftSummaryStart =
    pickerMode === "year"
      ? String(draftStart.getFullYear())
      : pickerMode === "month"
      ? `${MONTHS_SHORT[draftStart.getMonth()]} ${draftStart.getFullYear()}`
      : formatDateShort(draftStart, true);

  const draftSummaryEnd = draftEnd
    ? pickerMode === "year"
      ? String(draftEnd.getFullYear())
      : pickerMode === "month"
      ? `${MONTHS_SHORT[draftEnd.getMonth()]} ${draftEnd.getFullYear()}`
      : formatDateShort(draftEnd, true)
    : draftSummaryStart;

  // =========================================================================
  // 4. CHART COORDINATE MATH (Wider SVG viewBox: 0 0 540 175)
  // =========================================================================
  const svgW = 540;
  const svgH = 175;
  const plotLeft = 46;
  const plotRight = 526;
  const plotTop = 18;
  const plotBottom = 152;
  const plotWidth = plotRight - plotLeft;
  const plotHeight = plotBottom - plotTop;

  const pointsCount = dataset.revenuePoints.length;
  const safeIndex = Math.min(activePointIndex, Math.max(0, pointsCount - 1));

  const chartCoords = dataset.revenuePoints.map((pt, idx) => {
    const x =
      pointsCount > 1
        ? plotLeft + (idx / (pointsCount - 1)) * plotWidth
        : plotLeft + plotWidth / 2;
    const pkgY =
      plotBottom - Math.min(1, pt.packageVal / dataset.yMax) * plotHeight;
    const addonY =
      plotBottom - Math.min(1, pt.addonVal / dataset.yMax) * plotHeight;
    return {
      ...pt,
      x,
      pkgY,
      addonY,
    };
  });

  const packagePath = buildSmoothPath(
    chartCoords.map((p) => ({ x: p.x, y: p.pkgY }))
  );
  const addonPath = buildSmoothPath(
    chartCoords.map((p) => ({ x: p.x, y: p.addonY }))
  );

  const activePoint = chartCoords[safeIndex] || chartCoords[0];

  const updatePointFromClientX = (clientX: number) => {
    const svg = chartSvgRef.current;
    if (!svg) return;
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

  // Tooltip horizontal positioning so it never overflows left or right
  const tooltipLeftPct = (activePoint.x / svgW) * 100;
  const tooltipTopPct = Math.max(2, Math.min(56, (activePoint.pkgY / svgH) * 100 - 10));
  const alignRight = tooltipLeftPct > 68;

  // Gauge arc calculation (semicircle length = PI * 60 ≈ 188.4)
  const gaugeCircumference = 188.4;
  const gaugeDashOffset =
    gaugeCircumference * (1 - Math.min(100, Math.max(0, dataset.quotaPct)) / 100);

  // Donut chart calculation (circle r = 38, circumference ≈ 238.76)
  const donutC = 2 * Math.PI * 38;
  const proLen = (dataset.penjualanPackage.proPct / 100) * donutC;
  const mediumLen = (dataset.penjualanPackage.mediumPct / 100) * donutC;
  const basicLen = (dataset.penjualanPackage.basicPct / 100) * donutC;

  // Status transaksi vertical bar heights
  const maxStatusVal = Math.max(1, dataset.statusTransaksi.dibuat);
  const barHeightPct = (val: number, minPct: number) =>
    Math.max(minPct, Math.round((val / maxStatusVal) * 95));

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

        {/* Top Right: Notification Bell & Single Unified Calendar Filter */}
        <div className="flex items-center gap-2.5 self-start sm:self-auto flex-wrap">
          {/* Notification Bell Button with Popover Dropdown (Matching Partner Notification Design) */}
          <div className="relative" ref={notifRef}>
            <button
              type="button"
              onClick={() => {
                setIsCalendarOpen(false);
                setIsNotifOpen((prev) => !prev);
              }}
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

            {/* Popover Dropdown Menu */}
            {isNotifOpen && (
              <div className="absolute right-0 mt-2 w-[330px] sm:w-[375px] bg-white border border-[#e6ddd1] rounded-[4px] shadow-xl z-50 overflow-hidden animate-fadeIn text-left">
                {/* Header */}
                <div className="px-4 py-3 flex items-center justify-between gap-2 border-b border-[#efe7dc] bg-white">
                  <h3 className="text-sm font-bold text-[#24140b]">Notifikasi</h3>
                  <button
                    type="button"
                    onClick={handleMarkAllAsRead}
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

                {/* Body grouped by HARI INI & SEBELUMNYA */}
                <div
                  className={`overflow-y-auto transition-all ${
                    showAllNotifs ? "max-h-[480px]" : "max-h-[380px]"
                  }`}
                >
                  {notifications.length === 0 ? (
                    <div className="px-4 py-10 text-center">
                      <p className="text-xs font-semibold text-[#24140b]">
                        Tidak ada notifikasi saat ini
                      </p>
                      <p className="text-[11px] text-[#8c827a] mt-1">
                        Notifikasi pembayaran partner dan review template dari designer akan muncul di sini.
                      </p>
                    </div>
                  ) : (
                    (() => {
                      const visibleNotifs = showAllNotifs
                        ? notifications
                        : notifications.slice(0, 4);
                      const isTodayNotif = (n: AdminNotification) => {
                        const t = n.time.toLowerCase();
                        return (
                          t.includes("menit") ||
                          t.includes("jam") ||
                          t.includes("baru") ||
                          t.includes("hari ini")
                        );
                      };
                      const todayNotifs = visibleNotifs.filter(isTodayNotif);
                      const earlierNotifs = visibleNotifs.filter((n) => !isTodayNotif(n));

                      const renderAdminNotifRow = (notif: AdminNotification) => {
                        const isPayment = notif.type === "payment";
                        return (
                          <button
                            key={notif.id}
                            type="button"
                            onClick={() => handleNotificationClick(notif)}
                            className={`w-full text-left px-4 py-3 flex items-start gap-3 transition-colors cursor-pointer border-b border-[#f0e8de] last:border-b-0 ${
                              notif.unread
                                ? "bg-[#fffaf2] hover:bg-[#fef4e4] border-l-[3px] border-l-[#f5a638]"
                                : "bg-white hover:bg-[#fdfbf8] border-l-[3px] border-l-transparent"
                            }`}
                          >
                            {/* Keep Admin payment & template review icons inside Partner-style circle */}
                            <div
                              className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                                isPayment
                                  ? "bg-[#e3f4e8] text-[#1f7a3f]"
                                  : "bg-[#fcebd0] text-[#b46a14]"
                              }`}
                            >
                              {isPayment ? (
                                <svg
                                  className="w-4 h-4"
                                  fill="none"
                                  viewBox="0 0 24 24"
                                  stroke="currentColor"
                                  strokeWidth={2}
                                >
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                                  />
                                </svg>
                              ) : (
                                <svg
                                  className="w-4 h-4"
                                  fill="none"
                                  viewBox="0 0 24 24"
                                  stroke="currentColor"
                                  strokeWidth={2}
                                >
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                                  />
                                </svg>
                              )}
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
                              <p className="text-[11px] text-[#6d6259] leading-snug mt-0.5 line-clamp-2">
                                {notif.subtitle}
                              </p>
                              <span className="text-[10px] text-[#9a8f85] block mt-1">
                                {notif.time}
                              </span>
                            </div>
                          </button>
                        );
                      };

                      return (
                        <>
                          {todayNotifs.length > 0 && (
                            <div>
                              <div className="px-4 py-1.5 bg-[#f5efe6] text-[10px] font-bold tracking-wider uppercase text-[#7c6f65]">
                                HARI INI
                              </div>
                              <div>{todayNotifs.map(renderAdminNotifRow)}</div>
                            </div>
                          )}

                          {earlierNotifs.length > 0 && (
                            <div>
                              <div className="px-4 py-1.5 bg-[#f5efe6] text-[10px] font-bold tracking-wider uppercase text-[#7c6f65]">
                                SEBELUMNYA
                              </div>
                              <div>{earlierNotifs.map(renderAdminNotifRow)}</div>
                            </div>
                          )}
                        </>
                      );
                    })()
                  )}
                </div>

                {/* Footer */}
                {notifications.length > 4 && (
                  <div className="px-4 py-2.5 border-t border-[#efe7dc] bg-white text-center">
                    <button
                      type="button"
                      onClick={() => setShowAllNotifs((prev) => !prev)}
                      className="text-xs font-bold text-[#24140b] hover:text-[#5e544d] underline underline-offset-2 transition-colors cursor-pointer"
                    >
                      {showAllNotifs ? "Tampilkan lebih sedikit" : "Lihat semua"}
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Single Unified Calendar Filter Button + Anchored Popover */}
          <div className="relative" ref={calendarRef}>
            <button
              type="button"
              onClick={() => {
                setIsNotifOpen(false);
                openCalendarPopover();
              }}
              className={`bg-white border rounded-none px-3.5 py-1.5 flex items-center gap-2 text-xs font-semibold transition-colors shadow-2xs cursor-pointer ${
                isCalendarOpen
                  ? "border-[#24140b] text-[#24140b] bg-[#faf7f3]"
                  : "border-[#e5e0db] text-[#24140b] hover:bg-[#faf7f3]"
              }`}
            >
              <svg className="w-3.5 h-3.5 text-[#f5a638] shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                />
              </svg>
              <span className="whitespace-nowrap">{formatSelectionLabel(appliedRange)}</span>
              <svg
                className={`w-3.5 h-3.5 text-neutral-400 transition-transform ${
                  isCalendarOpen ? "rotate-180" : ""
                }`}
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>

            {/* Anchored Calendar Popover (Right underneath the filter button, NOT centered) */}
            {isCalendarOpen && (
              <div className="absolute right-0 mt-2 w-[320px] sm:w-[348px] bg-white border border-[#e5e0db] rounded-none shadow-xl z-50 overflow-hidden animate-fadeIn">
                {/* Mode Tabs: Tanggal | Bulan | Tahun */}
                <div className="grid grid-cols-3 border-b border-[#e5e0db] bg-[#faf7f3]">
                  {(
                    [
                      { key: "date", label: "Tanggal" },
                      { key: "month", label: "Bulan" },
                      { key: "year", label: "Tahun" },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.key}
                      type="button"
                      onClick={() => handleSwitchMode(tab.key)}
                      className={`py-2 text-xs font-bold transition-colors cursor-pointer border-b-2 ${
                        pickerMode === tab.key
                          ? "bg-white text-[#24140b] border-[#f5a638]"
                          : "text-neutral-500 border-transparent hover:text-[#24140b]"
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                {/* Calendar Body */}
                <div className="p-3.5 space-y-3">
                  {/* ================================================== */}
                  {/* MODE 1: TANGGAL (Calendar Day Grid - Single/Range) */}
                  {/* ================================================== */}
                  {pickerMode === "date" && (
                    <>
                      {/* Month & Year Navigation Header */}
                      <div className="flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            if (viewMonth === 0) {
                              setViewMonth(11);
                              setViewYear((y) => y - 1);
                            } else {
                              setViewMonth((m) => m - 1);
                            }
                          }}
                          className="w-7 h-7 border border-[#e5e0db] bg-white hover:bg-[#faf7f3] flex items-center justify-center text-xs font-bold text-[#24140b] rounded-none cursor-pointer"
                          aria-label="Bulan sebelumnya"
                        >
                          &lt;
                        </button>

                        <div className="flex items-center gap-1.5">
                          <select
                            value={viewMonth}
                            onChange={(e) => setViewMonth(Number(e.target.value))}
                            className="border border-[#e5e0db] rounded-none px-2 py-1 text-xs font-bold text-[#24140b] bg-white focus:outline-none focus:border-[#f5a638] cursor-pointer"
                          >
                            {MONTHS_FULL.map((mName, idx) => (
                              <option key={mName} value={idx}>
                                {mName}
                              </option>
                            ))}
                          </select>

                          <input
                            type="number"
                            value={viewYear}
                            onChange={(e) => {
                              const val = parseInt(e.target.value, 10);
                              if (!Number.isNaN(val) && val >= 1 && val <= 9999) {
                                setViewYear(val);
                              }
                            }}
                            className="w-[68px] border border-[#e5e0db] rounded-none px-2 py-1 text-xs font-bold text-[#24140b] text-center bg-white focus:outline-none focus:border-[#f5a638]"
                            aria-label="Tahun"
                          />
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            if (viewMonth === 11) {
                              setViewMonth(0);
                              setViewYear((y) => y + 1);
                            } else {
                              setViewMonth((m) => m + 1);
                            }
                          }}
                          className="w-7 h-7 border border-[#e5e0db] bg-white hover:bg-[#faf7f3] flex items-center justify-center text-xs font-bold text-[#24140b] rounded-none cursor-pointer"
                          aria-label="Bulan berikutnya"
                        >
                          &gt;
                        </button>
                      </div>

                      {/* Weekday Header */}
                      <div className="grid grid-cols-7 gap-1 text-center">
                        {WEEKDAYS.map((wd) => (
                          <span
                            key={wd}
                            className="text-[10px] font-bold text-neutral-400 py-1"
                          >
                            {wd}
                          </span>
                        ))}

                        {/* Day Cells */}
                        {calendarCells.map((day, idx) => {
                          if (day === null) {
                            return <div key={`empty-${idx}`} className="h-7" />;
                          }
                          const cellTime = new Date(viewYear, viewMonth, day).getTime();
                          const startTime = startOfDayTime(draftStart);
                          const endTime = draftEnd ? startOfDayTime(draftEnd) : startTime;
                          const isEdge = cellTime === startTime || cellTime === endTime;
                          const isInRange =
                            draftEnd !== null && cellTime > startTime && cellTime < endTime;

                          return (
                            <button
                              key={`d-${day}`}
                              type="button"
                              onClick={() => handleSelectDay(day)}
                              className={`h-7 text-xs font-semibold rounded-none transition-colors cursor-pointer ${
                                isEdge
                                  ? "bg-[#24140b] text-white font-bold"
                                  : isInRange
                                  ? "bg-[#f5a638]/25 text-[#24140b]"
                                  : "text-[#24140b] hover:bg-[#faf7f3]"
                              }`}
                            >
                              {day}
                            </button>
                          );
                        })}
                      </div>
                    </>
                  )}

                  {/* ================================================== */}
                  {/* MODE 2: BULAN (12-Month Grid + Any Year)           */}
                  {/* ================================================== */}
                  {pickerMode === "month" && (
                    <>
                      <div className="flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => setViewYear((y) => y - 1)}
                          className="w-7 h-7 border border-[#e5e0db] bg-white hover:bg-[#faf7f3] flex items-center justify-center text-xs font-bold text-[#24140b] rounded-none cursor-pointer"
                          aria-label="Tahun sebelumnya"
                        >
                          &lt;
                        </button>

                        <input
                          type="number"
                          value={viewYear}
                          onChange={(e) => {
                            const val = parseInt(e.target.value, 10);
                            if (!Number.isNaN(val) && val >= 1 && val <= 9999) {
                              setViewYear(val);
                            }
                          }}
                          className="w-24 border border-[#e5e0db] rounded-none px-2 py-1 text-xs font-bold text-[#24140b] text-center bg-white focus:outline-none focus:border-[#f5a638]"
                          aria-label="Tahun"
                        />

                        <button
                          type="button"
                          onClick={() => setViewYear((y) => y + 1)}
                          className="w-7 h-7 border border-[#e5e0db] bg-white hover:bg-[#faf7f3] flex items-center justify-center text-xs font-bold text-[#24140b] rounded-none cursor-pointer"
                          aria-label="Tahun berikutnya"
                        >
                          &gt;
                        </button>
                      </div>

                      <div className="grid grid-cols-3 gap-1.5">
                        {MONTHS_SHORT.map((mLabel, mIdx) => {
                          const cellMonthKey = viewYear * 12 + mIdx;
                          const startKey =
                            draftStart.getFullYear() * 12 + draftStart.getMonth();
                          const endKey = draftEnd
                            ? draftEnd.getFullYear() * 12 + draftEnd.getMonth()
                            : startKey;
                          const isEdge =
                            cellMonthKey === startKey || cellMonthKey === endKey;
                          const isInRange =
                            draftEnd !== null &&
                            cellMonthKey > startKey &&
                            cellMonthKey < endKey;

                          return (
                            <button
                              key={mLabel}
                              type="button"
                              onClick={() => handleSelectMonth(mIdx)}
                              className={`py-2 text-xs font-semibold rounded-none border transition-colors cursor-pointer ${
                                isEdge
                                  ? "bg-[#24140b] text-white border-[#24140b] font-bold"
                                  : isInRange
                                  ? "bg-[#f5a638]/25 text-[#24140b] border-[#f5a638]/40"
                                  : "bg-white text-[#24140b] border-[#e5e0db] hover:bg-[#faf7f3]"
                              }`}
                            >
                              {mLabel}
                            </button>
                          );
                        })}
                      </div>
                    </>
                  )}

                  {/* ================================================== */}
                  {/* MODE 3: TAHUN (Unlimited 12-Year Grid)             */}
                  {/* ================================================== */}
                  {pickerMode === "year" && (
                    <>
                      <div className="flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => setDecadeStart((d) => d - 12)}
                          className="w-7 h-7 border border-[#e5e0db] bg-white hover:bg-[#faf7f3] flex items-center justify-center text-xs font-bold text-[#24140b] rounded-none cursor-pointer"
                          aria-label="Dekade sebelumnya"
                        >
                          &lt;
                        </button>

                        <span className="text-xs font-bold text-[#24140b]">
                          {decadeStart} - {decadeStart + 11}
                        </span>

                        <button
                          type="button"
                          onClick={() => setDecadeStart((d) => d + 12)}
                          className="w-7 h-7 border border-[#e5e0db] bg-white hover:bg-[#faf7f3] flex items-center justify-center text-xs font-bold text-[#24140b] rounded-none cursor-pointer"
                          aria-label="Dekade berikutnya"
                        >
                          &gt;
                        </button>
                      </div>

                      <div className="grid grid-cols-3 gap-1.5">
                        {Array.from({ length: 12 }, (_, i) => decadeStart + i).map(
                          (yr) => {
                            const startY = draftStart.getFullYear();
                            const endY = draftEnd ? draftEnd.getFullYear() : startY;
                            const isEdge = yr === startY || yr === endY;
                            const isInRange =
                              draftEnd !== null && yr > startY && yr < endY;

                            return (
                              <button
                                key={yr}
                                type="button"
                                onClick={() => handleSelectYear(yr)}
                                className={`py-2 text-xs font-semibold rounded-none border transition-colors cursor-pointer ${
                                  isEdge
                                    ? "bg-[#24140b] text-white border-[#24140b] font-bold"
                                    : isInRange
                                    ? "bg-[#f5a638]/25 text-[#24140b] border-[#f5a638]/40"
                                    : "bg-white text-[#24140b] border-[#e5e0db] hover:bg-[#faf7f3]"
                                }`}
                              >
                                {yr}
                              </button>
                            );
                          }
                        )}
                      </div>
                    </>
                  )}

                  {/* Selected Range Readout */}
                  <div className="pt-2.5 border-t border-[#f0ece7] space-y-1">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-neutral-400">Periode dipilih:</span>
                      <span className="font-bold text-[#24140b]">
                        {draftSummaryStart === draftSummaryEnd
                          ? draftSummaryStart
                          : `${draftSummaryStart} – ${draftSummaryEnd}`}
                      </span>
                    </div>
                    <p className="text-[10px] text-neutral-400">
                      {draftEnd === null
                        ? "Klik lagi pada tanggal/bulan/tahun lain untuk memilih rentang, atau langsung Terapkan."
                        : "Klik 1× untuk satuan, atau klik 2× untuk rentang periode bebas."}
                    </p>
                  </div>
                </div>

                {/* Footer Actions */}
                <div className="px-3.5 py-2.5 border-t border-[#e5e0db] bg-[#faf7f3] flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={handleResetCalendar}
                    className="px-3 py-1.5 text-xs font-semibold text-neutral-600 hover:text-[#24140b] bg-white border border-[#e5e0db] rounded-none transition-colors cursor-pointer"
                  >
                    Reset
                  </button>
                  <button
                    type="button"
                    onClick={handleApplyCalendar}
                    className="px-4 py-1.5 text-xs font-bold text-[#24140b] bg-[#f5a638] hover:bg-[#e09228] border border-[#e09228] rounded-none transition-colors cursor-pointer"
                  >
                    Terapkan
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ============================================================== */}
      {/* 2. MAIN GRID (2 COLUMNS: LEFT 72% / RIGHT 28%)                */}
      {/* ============================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 sm:gap-4 items-start">
        {/* ============================================================ */}
        {/* LEFT COLUMN: 8 of 12 cols (~68-72%)                          */}
        {/* ============================================================ */}
        <div className="lg:col-span-8 space-y-3.5 sm:space-y-4">
          {/* ROW 1: 3 METRIC SUMMARY CARDS (KOTAK / SHARP) */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            {/* Card 1: Partner aktif */}
            <div className="bg-white rounded-none border border-[#e5e0db] p-3.5 sm:p-4 shadow-none flex flex-col justify-between">
              <div>
                <span className="text-xs text-neutral-500 font-medium block">
                  Partner aktif
                </span>
                <div className="text-2xl sm:text-3xl font-extrabold text-[#24140b] mt-0.5 tracking-tight">
                  {dataset.partnerAktif}
                </div>
              </div>
              <span className="text-[11px] text-neutral-400 font-normal mt-1 block">
                {dataset.partnerNonaktif} nonaktif
              </span>
            </div>

            {/* Card 2: Transaksi berhasil */}
            <div className="bg-white rounded-none border border-[#e5e0db] p-3.5 sm:p-4 shadow-none flex flex-col justify-between">
              <div>
                <span className="text-xs text-neutral-500 font-medium block">
                  Transaksi berhasil
                </span>
                <div className="text-2xl sm:text-3xl font-extrabold text-[#24140b] mt-0.5 tracking-tight">
                  {dataset.transaksiBerhasil}
                </div>
              </div>
              <span className="text-[11px] text-neutral-400 font-normal mt-1 block">
                dari {dataset.totalTransaksi} transaksi
              </span>
            </div>

            {/* Card 3: Pendapatan tercatat */}
            <div className="bg-white rounded-none border border-[#e5e0db] p-3.5 sm:p-4 shadow-none flex flex-col justify-between">
              <div>
                <span className="text-xs text-neutral-500 font-medium block">
                  Pendapatan tercatat
                </span>
                <div className="text-2xl sm:text-3xl font-extrabold text-[#24140b] mt-0.5 tracking-tight">
                  {dataset.pendapatanTercatat}
                </div>
              </div>
              <span className="text-[11px] text-neutral-400 font-normal mt-1 block">
                package dan add-on
              </span>
            </div>
          </div>

          {/* ROW 2: PENDAPATAN (WIDER 8/12) & PEMAKAIAN QUOTA (COMPACT 4/12) */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5 sm:gap-4 items-stretch">
            {/* Left Card: Pendapatan (Wider Line Chart with Draggable Marker) */}
            <div className="md:col-span-8 bg-white rounded-none border border-[#e5e0db] p-4 shadow-none flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-[#24140b]">
                    Pendapatan
                  </h3>
                  <span className="text-[10px] text-neutral-400 font-normal">
                    Geser titik untuk lihat detail
                  </span>
                </div>
                {/* Legend */}
                <div className="flex items-center gap-3.5 mt-1.5">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-none bg-[#24140b]" />
                    <span className="text-[11px] text-neutral-500 font-medium">Package</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-none bg-[#f5a638]" />
                    <span className="text-[11px] text-neutral-500 font-medium">Add-on</span>
                  </div>
                </div>
              </div>

              {/* Interactive Draggable Line Chart Graphic with Callout */}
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
                  {/* Y-Axis Labels & Horizontal Gridlines */}
                  {dataset.yTicks.map((tick, idx) => {
                    const yPos =
                      plotBottom - (tick.value / dataset.yMax) * plotHeight;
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

                  {/* Vertical dashed guide line at active scrubbed point */}
                  <line
                    x1={activePoint.x}
                    y1={plotTop}
                    x2={activePoint.x}
                    y2={plotBottom}
                    stroke="#d6c8bb"
                    strokeWidth="1.2"
                    strokeDasharray="2 2"
                  />

                  {/* Add-on Dashed Line (Orange) */}
                  <path
                    d={addonPath}
                    stroke="#f5a638"
                    strokeWidth="1.8"
                    strokeDasharray="3 2.5"
                    strokeLinecap="round"
                  />

                  {/* Package Solid Line (Black / Dark Brown) */}
                  <path
                    d={packagePath}
                    stroke="#24140b"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />

                  {/* Add-on active dot */}
                  <circle
                    cx={activePoint.x}
                    cy={activePoint.addonY}
                    r="3.2"
                    fill="#ffffff"
                    stroke="#f5a638"
                    strokeWidth="2"
                  />

                  {/* Draggable Marker Halo & Circle Node on Package Curve */}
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

                  {/* X-Axis Labels (Clickable to jump directly) */}
                  {chartCoords.map((pt, idx) => {
                    const isSelected = idx === safeIndex;
                    return (
                      <text
                        key={`${pt.date}-${idx}`}
                        x={pt.x}
                        y="168"
                        fill={isSelected ? "#24140b" : "#a3a3a3"}
                        fontSize={pointsCount > 10 ? "8" : "9"}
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

                {/* Dynamic Callout Card following the draggable circle (Kotak / Sharp) */}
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
                    {activePoint.tooltipLabel || activePoint.date}
                  </span>
                  <span className="text-[11px] font-bold text-[#24140b] block leading-tight whitespace-nowrap">
                    {formatRupiahShort(activePoint.packageVal)}
                  </span>
                  <span className="text-[9px] text-[#b45309] font-medium block leading-tight whitespace-nowrap mt-0.5">
                    Add-on: {formatRupiahShort(activePoint.addonVal)}
                  </span>
                </div>
              </div>
            </div>

            {/* Right Card: Pemakaian quota (Proportionally Compact 4/12) */}
            <div className="md:col-span-4 bg-white rounded-none border border-[#e5e0db] p-4 shadow-none flex flex-col justify-between">
              <h3 className="text-sm font-bold text-[#24140b]">
                Pemakaian quota
              </h3>

              {/* Gauge Semi-circle */}
              <div className="flex flex-col items-center justify-center my-1 relative">
                <div className="w-32 h-[84px] relative flex items-end justify-center">
                  <svg viewBox="0 0 160 100" className="w-full h-full">
                    {/* Background Arc */}
                    <path
                      d="M 20 85 A 60 60 0 0 1 140 85"
                      fill="none"
                      stroke="#f3efe9"
                      strokeWidth="15"
                      strokeLinecap="round"
                    />
                    {/* Active Orange Arc */}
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
                  {/* Gauge Center Text */}
                  <div className="absolute inset-x-0 bottom-0.5 flex flex-col items-center justify-center text-center">
                    <span className="text-xl font-black text-[#24140b] leading-tight">
                      {dataset.quotaPct}%
                    </span>
                    <span className="text-[9px] text-neutral-400 font-medium leading-none">
                      published aktif
                    </span>
                  </div>
                </div>

                <span className="text-[10.5px] text-neutral-500 font-medium text-center mt-2">
                  {dataset.quotaUsed} dari {dataset.quotaTotal} quota terpakai
                </span>
              </div>

              {/* Bottom 2 Boxes: Published & Expired (Kotak / Sharp) */}
              <div className="grid grid-cols-2 gap-1.5 mt-2">
                <div className="border border-[#e5e0db] rounded-none p-1.5 text-center bg-white">
                  <span className="text-[9.5px] text-neutral-400 block font-medium">Published</span>
                  <span className="text-xs sm:text-sm font-extrabold text-[#24140b] block mt-0.5">
                    {dataset.quotaPublished}
                  </span>
                </div>
                <div className="border border-[#e5e0db] rounded-none p-1.5 text-center bg-white">
                  <span className="text-[9.5px] text-neutral-400 block font-medium">Expired</span>
                  <span className="text-xs sm:text-sm font-extrabold text-[#24140b] block mt-0.5">
                    {dataset.quotaExpired}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* ROW 3: PARTNER PER PACKAGE & STATUS TRANSAKSI (KOTAK / SHARP) */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5 sm:gap-4 items-stretch">
            {/* Left Card: Partner per package */}
            <div className="md:col-span-5 bg-white rounded-none border border-[#e5e0db] p-4 shadow-none flex flex-col justify-between">
              <div>
                <h3 className="text-sm font-bold text-[#24140b]">
                  Partner per package
                </h3>
                <span className="text-[10px] text-neutral-400 block -mt-0.5">
                  {dataset.partnerCompareLabel}
                </span>

                <div className="flex items-baseline gap-1.5 mt-2 mb-3">
                  <span className="text-2xl font-black text-[#24140b]">
                    {dataset.partnerAktif}
                  </span>
                  <span className="text-xs text-neutral-600 font-medium">partner aktif</span>
                </div>

                {/* 3 Progress Bars (Kotak / Sharp) */}
                <div className="space-y-2.5">
                  {/* Basic */}
                  <div>
                    <div className="flex justify-between text-xs font-semibold mb-1">
                      <span className="text-neutral-600">Basic</span>
                      <span className="text-[#24140b]">
                        {dataset.partnerPerPackage.basicCount} ({dataset.partnerPerPackage.basicPct}%)
                      </span>
                    </div>
                    <div className="w-full h-2.5 bg-[#f3efe9] overflow-hidden rounded-none">
                      <div
                        className="h-full bg-[#24140b] rounded-none transition-all duration-300"
                        style={{ width: `${dataset.partnerPerPackage.basicPct}%` }}
                      />
                    </div>
                  </div>

                  {/* Medium */}
                  <div>
                    <div className="flex justify-between text-xs font-semibold mb-1">
                      <span className="text-neutral-600">Medium</span>
                      <span className="text-[#24140b]">
                        {dataset.partnerPerPackage.mediumCount} ({dataset.partnerPerPackage.mediumPct}%)
                      </span>
                    </div>
                    <div className="w-full h-2.5 bg-[#f3efe9] overflow-hidden rounded-none">
                      <div
                        className="h-full bg-[#24140b] rounded-none transition-all duration-300"
                        style={{ width: `${dataset.partnerPerPackage.mediumPct}%` }}
                      />
                    </div>
                  </div>

                  {/* Pro */}
                  <div>
                    <div className="flex justify-between text-xs font-semibold mb-1">
                      <span className="text-neutral-600">Pro</span>
                      <span className="text-[#24140b]">
                        {dataset.partnerPerPackage.proCount} ({dataset.partnerPerPackage.proPct}%)
                      </span>
                    </div>
                    <div className="w-full h-2.5 bg-[#f3efe9] overflow-hidden rounded-none">
                      <div
                        className="h-full bg-[#f5a638] rounded-none transition-all duration-300"
                        style={{ width: `${dataset.partnerPerPackage.proPct}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Card: Status transaksi (Kotak / Sharp) */}
            <div className="md:col-span-7 bg-white rounded-none border border-[#e5e0db] p-4 shadow-none flex flex-col justify-between">
              <div>
                <h3 className="text-sm font-bold text-[#24140b] mb-2">
                  Status transaksi
                </h3>

                {/* 4 Metrics in a row */}
                <div className="grid grid-cols-4 gap-2 text-left mb-2">
                  <div>
                    <span className="text-[11px] text-neutral-400 block font-medium">Dibuat</span>
                    <span className="text-lg sm:text-xl font-black text-[#24140b] block mt-0.5">
                      {dataset.statusTransaksi.dibuat}
                    </span>
                  </div>
                  <div>
                    <span className="text-[11px] text-neutral-400 block font-medium">Berhasil</span>
                    <span className="text-lg sm:text-xl font-black text-[#24140b] block mt-0.5">
                      {dataset.statusTransaksi.berhasil}
                    </span>
                  </div>
                  <div>
                    <span className="text-[11px] text-neutral-400 block font-medium">Menunggu</span>
                    <span className="text-lg sm:text-xl font-black text-[#24140b] block mt-0.5">
                      {dataset.statusTransaksi.menunggu}
                    </span>
                  </div>
                  <div>
                    <span className="text-[11px] text-neutral-400 block font-medium">Gagal</span>
                    <span className="text-lg sm:text-xl font-black text-[#24140b] block mt-0.5">
                      {dataset.statusTransaksi.gagal}
                    </span>
                  </div>
                </div>
              </div>

              {/* 4 Vertical Bar Charts matching screenshot colors & Kotak/Sharp */}
              <div className="grid grid-cols-4 gap-3 items-end h-[95px] pt-2">
                {/* Bar 1: Dibuat - Lightest cream */}
                <div className="h-full flex items-end">
                  <div
                    className="w-full bg-[#fff1d6] border border-[#edd8bc] rounded-none transition-all duration-300"
                    style={{ height: `${barHeightPct(dataset.statusTransaksi.dibuat, 95)}%` }}
                  />
                </div>
                {/* Bar 2: Berhasil - Cream Gold */}
                <div className="h-full flex items-end">
                  <div
                    className="w-full bg-[#ffe3a2] border border-[#dfc699] rounded-none transition-all duration-300"
                    style={{ height: `${barHeightPct(dataset.statusTransaksi.berhasil, 70)}%` }}
                  />
                </div>
                {/* Bar 3: Menunggu - Vibrant Orange */}
                <div className="h-full flex items-end">
                  <div
                    className="w-full bg-[#fcb040] rounded-none transition-all duration-300"
                    style={{ height: `${barHeightPct(dataset.statusTransaksi.menunggu, 26)}%` }}
                  />
                </div>
                {/* Bar 4: Gagal - Dark Espresso */}
                <div className="h-full flex items-end">
                  <div
                    className="w-full bg-[#3c2213] rounded-none transition-all duration-300"
                    style={{ height: `${barHeightPct(dataset.statusTransaksi.gagal, 16)}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* ROW 4: TRANSAKSI TERBARU TABLE (KOTAK / SHARP) */}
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

            {/* Table with Orange Header Bar & Kotak / Sharp Edges */}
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
                  {dataset.recentTransactions.map((trx) => (
                    <tr key={trx.id} className="hover:bg-[#faf7f3] transition-colors">
                      <td className="py-2.5 px-3.5 font-bold text-[#24140b]">{trx.id}</td>
                      <td className="py-2.5 px-3.5">{trx.partner}</td>
                      <td className="py-2.5 px-3.5">{trx.item}</td>
                      <td className="py-2.5 px-3.5 text-[#24140b]">{trx.nominal}</td>
                      <td className="py-2.5 px-3.5">
                        <span className="inline-flex items-center gap-1.5 text-neutral-700 text-xs">
                          <span
                            className={`w-2 h-2 rounded-full ${
                              trx.status === "Berhasil"
                                ? "bg-[#15803d]"
                                : trx.status === "Menunggu"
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
        </div>

        {/* ============================================================ */}
        {/* RIGHT COLUMN: 4 of 12 cols (~28-32%)                         */}
        {/* ============================================================ */}
        <div className="lg:col-span-4 space-y-3.5 sm:space-y-4">
          {/* Card 1: Penjualan package (Donut Chart) (KOTAK / SHARP) */}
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

            {/* Donut Chart */}
            <div className="flex justify-center my-3 relative">
              <div className="w-32 h-32 relative flex items-center justify-center">
                <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
                  {/* Pro (Dark brown) */}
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
                  {/* Medium (Orange) */}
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
                  {/* Basic (Light Cream Yellow) */}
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
                </svg>

                {/* Donut Center Text */}
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="text-[10px] text-neutral-400 font-medium leading-none">
                    Total package
                  </span>
                  <span className="text-2xl font-black text-[#24140b] leading-tight mt-0.5">
                    {dataset.penjualanPackage.total}
                  </span>
                </div>
              </div>
            </div>

            {/* Legend breakdown */}
            <div className="space-y-1.5 text-xs font-semibold mt-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-none bg-[#fde68a]" />
                  <span className="text-neutral-600">Basic</span>
                </div>
                <span className="text-[#24140b]">
                  {dataset.penjualanPackage.basicCount} ({dataset.penjualanPackage.basicPct}%)
                </span>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-none bg-[#f5a638]" />
                  <span className="text-neutral-600">Medium</span>
                </div>
                <span className="text-[#24140b]">
                  {dataset.penjualanPackage.mediumCount} ({dataset.penjualanPackage.mediumPct}%)
                </span>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-none bg-[#3a2313]" />
                  <span className="text-neutral-600">Pro</span>
                </div>
                <span className="text-[#24140b]">
                  {dataset.penjualanPackage.proCount} ({dataset.penjualanPackage.proPct}%)
                </span>
              </div>
            </div>

            {/* Bottom Note */}
            <div className="pt-2.5 mt-2.5 border-t border-[#e5e0db] text-[11px] text-neutral-400 font-normal">
              Add-on Video Greeting: {dataset.penjualanPackage.addonCount} terjual
            </div>
          </div>

          {/* Card 2: Sumber pendapatan (KOTAK / SHARP) */}
          <div className="bg-white rounded-none border border-[#e5e0db] p-4 shadow-none">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-bold text-[#24140b]">
                Sumber pendapatan
              </h3>
              <span className="text-xs font-bold text-[#24140b]">
                {dataset.sumberPendapatan.totalLabel}
              </span>
            </div>

            {/* Horizontal Segmented Bar with Subtle Gap & Sharp Edges */}
            <div className="w-full h-3 rounded-none flex gap-0.5 overflow-hidden my-2">
              <div
                className="h-full bg-[#fde68a] rounded-none transition-all duration-300"
                style={{ width: `${dataset.sumberPendapatan.basicPct}%` }}
              />
              <div
                className="h-full bg-[#fed7aa] rounded-none transition-all duration-300"
                style={{ width: `${dataset.sumberPendapatan.mediumPct}%` }}
              />
              <div
                className="h-full bg-[#f5a638] rounded-none transition-all duration-300"
                style={{ width: `${dataset.sumberPendapatan.proPct}%` }}
              />
              <div
                className="h-full bg-[#3a2313] rounded-none transition-all duration-300"
                style={{ width: `${dataset.sumberPendapatan.videoGreetingPct}%` }}
              />
            </div>

            {/* Legend List */}
            <div className="space-y-1.5 text-xs font-semibold mt-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-none bg-[#fde68a]" />
                  <span className="text-neutral-600">Basic</span>
                </div>
                <span className="text-[#24140b]">{dataset.sumberPendapatan.basicPct}%</span>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-none bg-[#fed7aa]" />
                  <span className="text-neutral-600">Medium</span>
                </div>
                <span className="text-[#24140b]">{dataset.sumberPendapatan.mediumPct}%</span>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-none bg-[#f5a638]" />
                  <span className="text-neutral-600">Pro</span>
                </div>
                <span className="text-[#24140b]">{dataset.sumberPendapatan.proPct}%</span>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-none bg-[#3a2313]" />
                  <span className="text-neutral-600">Video Greeting</span>
                </div>
                <span className="text-[#24140b]">{dataset.sumberPendapatan.videoGreetingPct}%</span>
              </div>
            </div>
          </div>

          {/* Card 3: Perlu perhatian (KOTAK / SHARP) */}
          <div className="bg-white rounded-none border border-[#e5e0db] p-4 shadow-none">
            <h3 className="text-sm font-bold text-[#24140b] mb-3">
              Perlu perhatian
            </h3>

            <div className="space-y-3 text-xs">
              {/* Item 1 */}
              <Link
                href="/admin/templates"
                className="flex items-start gap-2.5 group cursor-pointer"
              >
                <span className="w-2.5 h-2.5 rounded-full bg-[#f5a638]/40 border border-[#f5a638] shrink-0 mt-0.5 group-hover:scale-110 transition-transform" />
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-[#24140b] group-hover:text-[#f5a638] transition-colors leading-snug">
                    Template Green Sage V2 menunggu review
                  </p>
                  <span className="text-[10px] text-neutral-400 block mt-0.5">09.10</span>
                </div>
              </Link>

              {/* Item 2 */}
              <Link
                href="/admin/user-management"
                className="flex items-start gap-2.5 group cursor-pointer"
              >
                <span className="w-2.5 h-2.5 rounded-full bg-[#f5a638]/40 border border-[#f5a638] shrink-0 mt-0.5 group-hover:scale-110 transition-transform" />
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-[#24140b] group-hover:text-[#f5a638] transition-colors leading-snug">
                    Akun Ben akan dinonaktifkan 8 hari lagi
                  </p>
                  <span className="text-[10px] text-neutral-400 block mt-0.5">08.40</span>
                </div>
              </Link>

              {/* Item 3 */}
              <Link
                href="/admin/transactions?id=ORD-0053"
                className="flex items-start gap-2.5 group cursor-pointer"
              >
                <span className="w-2.5 h-2.5 rounded-full bg-[#f5a638]/40 border border-[#f5a638] shrink-0 mt-0.5 group-hover:scale-110 transition-transform" />
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-[#24140b] group-hover:text-[#f5a638] transition-colors leading-snug">
                    ORD-0053 belum dibayar sejak 10 Nov
                  </p>
                  <span className="text-[10px] text-neutral-400 block mt-0.5">08.05</span>
                </div>
              </Link>

              {/* Item 4 */}
              <Link
                href="/admin/user-management"
                className="flex items-start gap-2.5 group cursor-pointer"
              >
                <span className="w-2.5 h-2.5 rounded-full bg-[#f5a638]/40 border border-[#f5a638] shrink-0 mt-0.5 group-hover:scale-110 transition-transform" />
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-[#24140b] group-hover:text-[#f5a638] transition-colors leading-snug">
                    Partner baru: Jack & Timothy
                  </p>
                  <span className="text-[10px] text-neutral-400 block mt-0.5">07.30</span>
                </div>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
