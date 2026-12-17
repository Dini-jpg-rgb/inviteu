"use client";

import React, { useState, useEffect, useRef } from "react";
import { PartnerLang } from "@/context/PartnerContext";

export type PartnerFilterMode = "date" | "month" | "year";

export interface PartnerDateRangeSelection {
  mode: PartnerFilterMode;
  start: Date;
  end: Date;
}

const MONTHS_FULL_ID = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

const MONTHS_FULL_EN = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const MONTHS_SHORT_ID = [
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

const MONTHS_SHORT_EN = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

const WEEKDAYS_ID = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];
const WEEKDAYS_EN = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function startOfDayTime(d: Date): number {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
}

function endOfMonthDate(year: number, month: number): Date {
  return new Date(year, month + 1, 0);
}

function formatDateShort(d: Date, isEn: boolean, includeYear: boolean): string {
  const months = isEn ? MONTHS_SHORT_EN : MONTHS_SHORT_ID;
  const base = `${d.getDate()} ${months[d.getMonth()]}`;
  return includeYear ? `${base} ${d.getFullYear()}` : base;
}

function formatSelectionLabel(
  sel: PartnerDateRangeSelection,
  isEn: boolean
): string {
  const months = isEn ? MONTHS_SHORT_EN : MONTHS_SHORT_ID;
  const s = sel.start;
  const e = sel.end;

  if (sel.mode === "year") {
    if (s.getFullYear() === e.getFullYear()) return String(s.getFullYear());
    return `${s.getFullYear()} - ${e.getFullYear()}`;
  }

  if (sel.mode === "month") {
    const sameYear = s.getFullYear() === e.getFullYear();
    const sameMonth = sameYear && s.getMonth() === e.getMonth();
    if (sameMonth) return `${months[s.getMonth()]} ${s.getFullYear()}`;
    if (sameYear) {
      return `${months[s.getMonth()]} - ${months[e.getMonth()]} ${e.getFullYear()}`;
    }
    return `${months[s.getMonth()]} ${s.getFullYear()} - ${months[e.getMonth()]} ${e.getFullYear()}`;
  }

  const sameDay = startOfDayTime(s) === startOfDayTime(e);
  if (sameDay) return formatDateShort(s, isEn, true);
  if (s.getFullYear() === e.getFullYear()) {
    return `${formatDateShort(s, isEn, false)} - ${formatDateShort(e, isEn, true)}`;
  }
  return `${formatDateShort(s, isEn, true)} - ${formatDateShort(e, isEn, true)}`;
}

interface PartnerCalendarFilterProps {
  value: PartnerDateRangeSelection | null;
  onChange: (next: PartnerDateRangeSelection | null) => void;
  lang: PartnerLang;
  align?: "left" | "right";
}

export function PartnerCalendarFilter({
  value,
  onChange,
  lang,
  align = "left",
}: PartnerCalendarFilterProps) {
  const isEn = lang === "EN";
  const monthsFull = isEn ? MONTHS_FULL_EN : MONTHS_FULL_ID;
  const monthsShort = isEn ? MONTHS_SHORT_EN : MONTHS_SHORT_ID;
  const weekdays = isEn ? WEEKDAYS_EN : WEEKDAYS_ID;

  const fallbackDate = new Date(2026, 11, 4); // 4 Des 2026
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const [pickerMode, setPickerMode] = useState<PartnerFilterMode>(
    value?.mode || "date"
  );
  const [viewYear, setViewYear] = useState<number>(
    (value?.end || fallbackDate).getFullYear()
  );
  const [viewMonth, setViewMonth] = useState<number>(
    (value?.end || fallbackDate).getMonth()
  );
  const [decadeStart, setDecadeStart] = useState<number>(
    Math.floor((value?.end || fallbackDate).getFullYear() / 12) * 12
  );
  const [draftStart, setDraftStart] = useState<Date>(
    value?.start || new Date(2026, 11, 1)
  );
  const [draftEnd, setDraftEnd] = useState<Date | null>(
    value?.end || new Date(2026, 11, 4)
  );

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleToggle = () => {
    if (!isOpen) {
      const refEnd = value?.end || fallbackDate;
      const refStart = value?.start || new Date(2026, 11, 1);
      setPickerMode(value?.mode || "date");
      setDraftStart(refStart);
      setDraftEnd(value ? value.end : fallbackDate);
      setViewYear(refEnd.getFullYear());
      setViewMonth(refEnd.getMonth());
      setDecadeStart(Math.floor(refEnd.getFullYear() / 12) * 12);
    }
    setIsOpen((prev) => !prev);
  };

  const handleSelectDay = (day: number) => {
    const clicked = new Date(viewYear, viewMonth, day);
    if (draftEnd !== null) {
      setDraftStart(clicked);
      setDraftEnd(null);
    } else {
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
      const firstMonthStart = new Date(
        draftStart.getFullYear(),
        draftStart.getMonth(),
        1
      );
      if (clickedStart.getTime() < firstMonthStart.getTime()) {
        setDraftEnd(
          endOfMonthDate(draftStart.getFullYear(), draftStart.getMonth())
        );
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

  const handleSwitchMode = (nextMode: PartnerFilterMode) => {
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

  const handleApply = () => {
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

    onChange({
      mode: pickerMode,
      start: finalStart,
      end: finalEnd,
    });
    setIsOpen(false);
  };

  const handleReset = () => {
    onChange(null);
    setIsOpen(false);
  };

  const firstDayOfWeek = new Date(viewYear, viewMonth, 1).getDay();
  const daysInViewMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const calendarCells: (number | null)[] = [
    ...Array(firstDayOfWeek).fill(null),
    ...Array.from({ length: daysInViewMonth }, (_, i) => i + 1),
  ];

  const draftSummaryStart =
    pickerMode === "year"
      ? String(draftStart.getFullYear())
      : pickerMode === "month"
      ? `${monthsShort[draftStart.getMonth()]} ${draftStart.getFullYear()}`
      : formatDateShort(draftStart, isEn, true);

  const draftSummaryEnd = draftEnd
    ? pickerMode === "year"
      ? String(draftEnd.getFullYear())
      : pickerMode === "month"
      ? `${monthsShort[draftEnd.getMonth()]} ${draftEnd.getFullYear()}`
      : formatDateShort(draftEnd, isEn, true)
    : draftSummaryStart;

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={handleToggle}
        className={`bg-white border rounded-[4px] px-3.5 py-2 flex items-center gap-2 text-xs font-medium transition-colors cursor-pointer min-w-[185px] justify-between ${
          isOpen || value
            ? "border-[#3b2111] text-[#24140b]"
            : "border-[#e5dcd0] text-[#7c6f65] hover:border-[#c8bba9]"
        }`}
      >
        <span className="flex items-center gap-2 truncate">
          <svg
            className="w-3.5 h-3.5 text-[#f5a638] shrink-0"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
            />
          </svg>
          <span className="whitespace-nowrap">
            {value
              ? formatSelectionLabel(value, isEn)
              : isEn
              ? "Date range"
              : "Rentang tanggal"}
          </span>
        </span>
        <svg
          className={`w-3.5 h-3.5 text-[#5e5045] shrink-0 transition-transform ${
            isOpen ? "rotate-180" : ""
          }`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M19 9l-7 7-7-7"
          />
        </svg>
      </button>

      {/* Anchored Calendar Popover (Partner Design System - rounded-[4px]) */}
      {isOpen && (
        <div
          className={`absolute ${
            align === "right" ? "right-0" : "left-0"
          } mt-1.5 w-[316px] sm:w-[344px] bg-white border border-[#e5dcd0] rounded-[4px] shadow-xl z-50 overflow-hidden`}
        >
          {/* Mode Tabs: Tanggal | Bulan | Tahun */}
          <div className="grid grid-cols-3 border-b border-[#ece4da] bg-[#faf6f0]">
            {(
              [
                { key: "date", label: isEn ? "Date" : "Tanggal" },
                { key: "month", label: isEn ? "Month" : "Bulan" },
                { key: "year", label: isEn ? "Year" : "Tahun" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => handleSwitchMode(tab.key)}
                className={`py-2 text-xs font-bold transition-colors cursor-pointer border-b-2 ${
                  pickerMode === tab.key
                    ? "bg-white text-[#24140b] border-[#f5a638]"
                    : "text-[#7c6f65] border-transparent hover:text-[#24140b]"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="p-3.5 space-y-3">
            {/* MODE 1: TANGGAL */}
            {pickerMode === "date" && (
              <>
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
                    className="w-7 h-7 border border-[#e5dcd0] bg-white hover:bg-[#faf6f0] flex items-center justify-center text-xs font-bold text-[#24140b] rounded-[4px] cursor-pointer"
                    aria-label={isEn ? "Previous month" : "Bulan sebelumnya"}
                  >
                    &lt;
                  </button>

                  <div className="flex items-center gap-1.5">
                    <select
                      value={viewMonth}
                      onChange={(e) => setViewMonth(Number(e.target.value))}
                      className="border border-[#e5dcd0] rounded-[4px] px-2 py-1 text-xs font-bold text-[#24140b] bg-white focus:outline-none focus:border-[#3b2111] cursor-pointer"
                    >
                      {monthsFull.map((mName, idx) => (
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
                      className="w-[68px] border border-[#e5dcd0] rounded-[4px] px-2 py-1 text-xs font-bold text-[#24140b] text-center bg-white focus:outline-none focus:border-[#3b2111]"
                      aria-label={isEn ? "Year" : "Tahun"}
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
                    className="w-7 h-7 border border-[#e5dcd0] bg-white hover:bg-[#faf6f0] flex items-center justify-center text-xs font-bold text-[#24140b] rounded-[4px] cursor-pointer"
                    aria-label={isEn ? "Next month" : "Bulan berikutnya"}
                  >
                    &gt;
                  </button>
                </div>

                <div className="grid grid-cols-7 gap-1 text-center">
                  {weekdays.map((wd) => (
                    <span
                      key={wd}
                      className="text-[10px] font-bold text-[#8c827a] py-1"
                    >
                      {wd}
                    </span>
                  ))}

                  {calendarCells.map((day, idx) => {
                    if (day === null) {
                      return <div key={`empty-${idx}`} className="h-7" />;
                    }
                    const cellTime = new Date(viewYear, viewMonth, day).getTime();
                    const startTime = startOfDayTime(draftStart);
                    const endTime = draftEnd
                      ? startOfDayTime(draftEnd)
                      : startTime;
                    const isEdge = cellTime === startTime || cellTime === endTime;
                    const isInRange =
                      draftEnd !== null &&
                      cellTime > startTime &&
                      cellTime < endTime;

                    return (
                      <button
                        key={`d-${day}`}
                        type="button"
                        onClick={() => handleSelectDay(day)}
                        className={`h-7 text-xs font-semibold rounded-[4px] transition-colors cursor-pointer ${
                          isEdge
                            ? "bg-[#3b2111] text-white font-bold"
                            : isInRange
                            ? "bg-[#f5a638]/25 text-[#24140b]"
                            : "text-[#24140b] hover:bg-[#faf6f0]"
                        }`}
                      >
                        {day}
                      </button>
                    );
                  })}
                </div>
              </>
            )}

            {/* MODE 2: BULAN */}
            {pickerMode === "month" && (
              <>
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setViewYear((y) => y - 1)}
                    className="w-7 h-7 border border-[#e5dcd0] bg-white hover:bg-[#faf6f0] flex items-center justify-center text-xs font-bold text-[#24140b] rounded-[4px] cursor-pointer"
                    aria-label={isEn ? "Previous year" : "Tahun sebelumnya"}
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
                    className="w-24 border border-[#e5dcd0] rounded-[4px] px-2 py-1 text-xs font-bold text-[#24140b] text-center bg-white focus:outline-none focus:border-[#3b2111]"
                    aria-label={isEn ? "Year" : "Tahun"}
                  />

                  <button
                    type="button"
                    onClick={() => setViewYear((y) => y + 1)}
                    className="w-7 h-7 border border-[#e5dcd0] bg-white hover:bg-[#faf6f0] flex items-center justify-center text-xs font-bold text-[#24140b] rounded-[4px] cursor-pointer"
                    aria-label={isEn ? "Next year" : "Tahun berikutnya"}
                  >
                    &gt;
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-1.5">
                  {monthsShort.map((mLabel, mIdx) => {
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
                        className={`py-2 text-xs font-semibold rounded-[4px] border transition-colors cursor-pointer ${
                          isEdge
                            ? "bg-[#3b2111] text-white border-[#3b2111] font-bold"
                            : isInRange
                            ? "bg-[#f5a638]/25 text-[#24140b] border-[#f5a638]/40"
                            : "bg-white text-[#24140b] border-[#e5dcd0] hover:bg-[#faf6f0]"
                        }`}
                      >
                        {mLabel}
                      </button>
                    );
                  })}
                </div>
              </>
            )}

            {/* MODE 3: TAHUN */}
            {pickerMode === "year" && (
              <>
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setDecadeStart((d) => d - 12)}
                    className="w-7 h-7 border border-[#e5dcd0] bg-white hover:bg-[#faf6f0] flex items-center justify-center text-xs font-bold text-[#24140b] rounded-[4px] cursor-pointer"
                    aria-label={isEn ? "Previous decade" : "Dekade sebelumnya"}
                  >
                    &lt;
                  </button>

                  <span className="text-xs font-bold text-[#24140b]">
                    {decadeStart} - {decadeStart + 11}
                  </span>

                  <button
                    type="button"
                    onClick={() => setDecadeStart((d) => d + 12)}
                    className="w-7 h-7 border border-[#e5dcd0] bg-white hover:bg-[#faf6f0] flex items-center justify-center text-xs font-bold text-[#24140b] rounded-[4px] cursor-pointer"
                    aria-label={isEn ? "Next decade" : "Dekade berikutnya"}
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
                          className={`py-2 text-xs font-semibold rounded-[4px] border transition-colors cursor-pointer ${
                            isEdge
                              ? "bg-[#3b2111] text-white border-[#3b2111] font-bold"
                              : isInRange
                              ? "bg-[#f5a638]/25 text-[#24140b] border-[#f5a638]/40"
                              : "bg-white text-[#24140b] border-[#e5dcd0] hover:bg-[#faf6f0]"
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

            {/* Selected Range Summary */}
            <div className="pt-2.5 border-t border-[#f0e8df] space-y-1">
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-[#8c827a]">
                  {isEn ? "Selected period:" : "Periode dipilih:"}
                </span>
                <span className="font-bold text-[#24140b]">
                  {draftSummaryStart === draftSummaryEnd
                    ? draftSummaryStart
                    : `${draftSummaryStart} – ${draftSummaryEnd}`}
                </span>
              </div>
              <p className="text-[10px] text-[#8c827a]">
                {draftEnd === null
                  ? isEn
                    ? "Click another date/month/year to pick a range, or click Apply."
                    : "Klik lagi pada tanggal/bulan/tahun lain untuk memilih rentang, atau langsung Terapkan."
                  : isEn
                  ? "Click once for a single period, or twice for a custom range."
                  : "Klik 1× untuk satuan, atau klik 2× untuk rentang periode bebas."}
              </p>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="px-3.5 py-2.5 border-t border-[#ece4da] bg-[#faf6f0] flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={handleReset}
              className="px-3 py-1.5 text-xs font-semibold text-[#5e544d] hover:text-[#24140b] bg-white border border-[#e5dcd0] rounded-[4px] transition-colors cursor-pointer"
            >
              Reset
            </button>
            <button
              type="button"
              onClick={handleApply}
              className="px-4 py-1.5 text-xs font-bold text-[#24140b] bg-[#f5a638] hover:bg-[#e59528] rounded-[4px] transition-colors cursor-pointer"
            >
              {isEn ? "Apply" : "Terapkan"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
