"use client";

import React, { useState } from "react";

interface WeeklyPublishLineChartProps {
  // Optional custom data
  customData?: number[];
}

export function WeeklyPublishLineChart({}: WeeklyPublishLineChartProps) {
  const [period, setPeriod] = useState<"7d" | "30d">("7d");
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);

  // 7 weeks of data matching the curve in Image:
  // Minggu 1: ~2.5
  // Minggu 2: ~3.8
  // Minggu 3: ~1.8
  // Minggu 4: ~7.0
  // Minggu 5: ~11.2
  // Minggu 6: ~8.2
  // Minggu 7: ~13.8
  const data7d = [2.5, 3.8, 1.8, 7.0, 11.2, 8.2, 13.8];
  const data30d = [3.2, 4.5, 2.8, 8.0, 10.5, 9.0, 14.5];

  const data = period === "7d" ? data7d : data30d;
  const labels = [
    "Minggu 1",
    "Minggu 2",
    "Minggu 3",
    "Minggu 4",
    "Minggu 5",
    "Minggu 6",
    "Minggu 7",
  ];

  // Chart coordinate space
  const svgWidth = 620;
  const svgHeight = 220;
  const paddingLeft = 32;
  const paddingRight = 24;
  const paddingTop = 25;
  const paddingBottom = 35;

  const chartWidth = svgWidth - paddingLeft - paddingRight;
  const chartHeight = svgHeight - paddingTop - paddingBottom;
  const maxVal = 15;

  const getX = (index: number) =>
    paddingLeft + (index / (data.length - 1)) * chartWidth;
  const getY = (val: number) =>
    paddingTop + chartHeight - (val / maxVal) * chartHeight;

  // Build SVG path
  const points = data.map((val, idx) => ({ x: getX(idx), y: getY(val) }));

  // Create smooth bezier or straight lines
  const linePath = points.reduce((acc, pt, i, arr) => {
    if (i === 0) return `M ${pt.x} ${pt.y}`;
    // Catmull-Rom or smooth control point
    const prev = arr[i - 1];
    const cpX1 = prev.x + (pt.x - prev.x) / 2;
    const cpY1 = prev.y;
    const cpX2 = prev.x + (pt.x - prev.x) / 2;
    const cpY2 = pt.y;
    return `${acc} C ${cpX1} ${cpY1}, ${cpX2} ${cpY2}, ${pt.x} ${pt.y}`;
  }, "");

  // Area fill below line
  const areaPath = `${linePath} L ${points[points.length - 1].x} ${
    paddingTop + chartHeight
  } L ${points[0].x} ${paddingTop + chartHeight} Z`;

  const gridLevels = [15, 11, 7, 3, 0];

  return (
    <div className="bg-white rounded-2xl p-5 border border-[#ede5dc] shadow-xs flex flex-col justify-between h-full">
      {/* Top Header & 7 hari / 30 hari toggle */}
      <div className="flex items-center justify-between gap-3 mb-2">
        <h3 className="text-sm sm:text-base font-bold text-[#2d1b11] tracking-tight">
          Invitation publish per minggu
        </h3>

        <div className="inline-flex items-center gap-1 bg-[#f6efe6] p-0.5 rounded-full border border-[#ede5dc]">
          <button
            type="button"
            onClick={() => setPeriod("7d")}
            className={`text-[11px] font-semibold px-3 py-1 rounded-full transition-all cursor-pointer ${
              period === "7d"
                ? "bg-[#24140b] text-white shadow-xs"
                : "text-neutral-600 hover:text-[#2d1b11]"
            }`}
          >
            7 hari
          </button>
          <button
            type="button"
            onClick={() => setPeriod("30d")}
            className={`text-[11px] font-semibold px-3 py-1 rounded-full transition-all cursor-pointer ${
              period === "30d"
                ? "bg-[#24140b] text-white shadow-xs"
                : "text-neutral-600 hover:text-[#2d1b11]"
            }`}
          >
            30 hari
          </button>
        </div>
      </div>

      {/* SVG Line Chart */}
      <div className="relative w-full overflow-hidden mt-1 select-none">
        <svg
          viewBox={`0 0 ${svgWidth} ${svgHeight}`}
          className="w-full h-auto overflow-visible"
        >
          <defs>
            <linearGradient id="publishLineGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#f5a638" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#f5a638" stopOpacity="0.0" />
            </linearGradient>
          </defs>

          {/* Grid lines and Y-axis labels */}
          {gridLevels.map((lvl) => {
            const y = getY(lvl);
            return (
              <g key={lvl}>
                <line
                  x1={paddingLeft}
                  y1={y}
                  x2={svgWidth - paddingRight}
                  y2={y}
                  stroke="#f1ebe4"
                  strokeWidth="1"
                  strokeDasharray={lvl === 0 ? "0" : "3 3"}
                />
                <text
                  x={paddingLeft - 8}
                  y={y + 3.5}
                  textAnchor="end"
                  className="fill-neutral-400 text-[10px] font-medium"
                >
                  {lvl}
                </text>
              </g>
            );
          })}

          {/* Area under line */}
          <path d={areaPath} fill="url(#publishLineGrad)" />

          {/* Golden Line */}
          <path
            d={linePath}
            fill="none"
            stroke="#f5a638"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Data Points */}
          {points.map((pt, i) => (
            <g
              key={i}
              className="cursor-pointer"
              onMouseEnter={() => setHoverIndex(i)}
              onMouseLeave={() => setHoverIndex(null)}
            >
              {/* Invisible larger hover circle */}
              <circle cx={pt.x} cy={pt.y} r={12} fill="transparent" />

              {/* Point outer ring */}
              <circle
                cx={pt.x}
                cy={pt.y}
                r={hoverIndex === i ? 5.5 : 4}
                fill="#ffffff"
                stroke="#f5a638"
                strokeWidth={hoverIndex === i ? 3 : 2}
                className="transition-all duration-150 shadow-sm"
              />

              {/* Hover Tooltip */}
              {hoverIndex === i && (
                <g>
                  <rect
                    x={pt.x - 30}
                    y={pt.y - 30}
                    width={60}
                    height={20}
                    rx={5}
                    fill="#24140b"
                    className="shadow-md"
                  />
                  <text
                    x={pt.x}
                    y={pt.y - 17}
                    textAnchor="middle"
                    className="fill-white text-[10px] font-bold"
                  >
                    {Math.round(data[i])} publish
                  </text>
                </g>
              )}
            </g>
          ))}

          {/* X-axis labels */}
          {labels.map((lbl, i) => {
            const x = getX(i);
            return (
              <text
                key={lbl}
                x={x}
                y={svgHeight - 10}
                textAnchor="middle"
                className="fill-neutral-400 text-[10px] font-medium"
              >
                {lbl}
              </text>
            );
          })}
        </svg>
      </div>
    </div>
  );
}
