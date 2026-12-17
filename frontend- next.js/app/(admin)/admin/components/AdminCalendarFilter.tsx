"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  DateRangeSelection,
  FilterMode,
  MONTHS_FULL,
  MONTHS_SHORT,
  formatDateShort,
  formatSelectionLabel,
} from "../dashboard/calendarData";

const WEEKDAYS = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];

function startOfDayTime(d: Date): number {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
}

function endOfMonthDate(year: number, month: number): Date {
  return new Date(year, month + 1, 0);
}

interface AdminCalendarFilterProps {
  value: DateRangeSelection;
  defaultValue: DateRangeSelection;
  onChange: (next: DateRangeSelection) => void;
  align?: "left" | "right";
  showIcon?: boolean;
  className?: string;
}

export function AdminCalendarFilter({
  value,
  defaultValue,
  onChange,
  align = "left",
  showIcon = true,
  className = "",
}: AdminCalendarFilterProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const [pickerMode, setPickerMode] = useState<FilterMode>(value.mode);
  const [viewYear, setViewYear] = useState<number>(value.end.getFullYear());
  const [viewMonth, setViewMonth] = useState<number>(value.end.getMonth());
  const [decadeStart, setDecadeStart] = useState<number>(
    Math.floor(value.end.getFullYear() / 12) * 12
  );
  const [draftStart, setDraftStart] = useState<Date>(value.start);
  const [draftEnd, setDraftEnd] = useState<Date | null>(value.end);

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
      setPickerMode(value.mode);
      setDraftStart(value.start);
      setDraftEnd(value.end);
      setViewYear(value.end.getFullYear());
      setViewMonth(value.end.getMonth());
      setDecadeStart(Math.floor(value.end.getFullYear() / 12) * 12);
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
    onChange(defaultValue);
    setPickerMode(defaultValue.mode);
    setDraftStart(defaultValue.start);
    setDraftEnd(defaultValue.end);
    setViewYear(defaultValue.end.getFullYear());
    setViewMonth(defaultValue.end.getMonth());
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
      ? `${MONTHS_SHORT[draftStart.getMonth()]} ${draftStart.getFullYear()}`
      : formatDateShort(draftStart, true);

  const draftSummaryEnd = draftEnd
    ? pickerMode === "year"
      ? String(draftEnd.getFullYear())
      : pickerMode === "month"
      ? `${MONTHS_SHORT[draftEnd.getMonth()]} ${draftEnd.getFullYear()}`
      : formatDateShort(draftEnd, true)
    : draftSummaryStart;

  return (
    <div className={`relative ${className}`} ref={containerRef}>
      <button
        type="button"
        onClick={handleToggle}
        className={`bg-white border rounded-none px-3 py-1.5 flex items-center gap-2 text-xs font-medium transition-colors cursor-pointer min-w-[175px] justify-between ${
          isOpen
            ? "border-[#f5a638] text-[#24140b] bg-[#faf7f3]"
            : "border-[#e5e0db] text-[#24140b] hover:bg-[#faf7f3]"
        }`}
      >
        <span className="flex items-center gap-2 truncate">
          {showIcon && (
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
          )}
          <span className="whitespace-nowrap">{formatSelectionLabel(value)}</span>
        </span>
        <svg
          className={`w-3.5 h-3.5 text-[#5e544d] shrink-0 transition-transform ${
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

      {/* Anchored Calendar Popover */}
      {isOpen && (
        <div
          className={`absolute ${
            align === "right" ? "right-0" : "left-0"
          } mt-2 w-[320px] sm:w-[348px] bg-white border border-[#e5e0db] rounded-none shadow-xl z-50 overflow-hidden animate-fadeIn`}
        >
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

                <div className="grid grid-cols-7 gap-1 text-center">
                  {WEEKDAYS.map((wd) => (
                    <span
                      key={wd}
                      className="text-[10px] font-bold text-neutral-400 py-1"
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
                    const endTime = draftEnd ? startOfDayTime(draftEnd) : startTime;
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

            {/* MODE 2: BULAN */}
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

            {/* MODE 3: TAHUN */}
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
              onClick={handleReset}
              className="px-3 py-1.5 text-xs font-semibold text-neutral-600 hover:text-[#24140b] bg-white border border-[#e5e0db] rounded-none transition-colors cursor-pointer"
            >
              Reset
            </button>
            <button
              type="button"
              onClick={handleApply}
              className="px-4 py-1.5 text-xs font-bold text-[#24140b] bg-[#f5a638] hover:bg-[#e09228] border border-[#e09228] rounded-none transition-colors cursor-pointer"
            >
              Terapkan
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
