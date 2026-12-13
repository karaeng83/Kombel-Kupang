"use client";

import React, { useMemo, useState } from "react";
import { formatJp } from "@/lib/format";

export interface MonthlyMetricPoint {
  label: string;
  sessions: number;
  jp: number;
  prevSessions: number;
  prevJp: number;
}

export function ActivityChart({
  data,
  rangeLabel,
}: {
  data: MonthlyMetricPoint[];
  rangeLabel: string;
}) {
  const [metric, setMetric] = useState<"jp" | "sessions">("jp");
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const totalCurrent = useMemo(
    () =>
      data.reduce(
        (acc, pt) => acc + (metric === "jp" ? pt.jp : pt.sessions),
        0
      ),
    [data, metric]
  );

  const maxVal = useMemo(() => {
    const rawMax = Math.max(
      1,
      ...data.map((d) =>
        Math.max(
          metric === "jp" ? d.jp : d.sessions,
          metric === "jp" ? d.prevJp : d.prevSessions
        )
      )
    );
    const step = rawMax <= 8 ? 2 : rawMax <= 20 ? 5 : 10;
    return Math.ceil(rawMax / step) * step;
  }, [data, metric]);

  const yTicks = [0, maxVal * 0.25, maxVal * 0.5, maxVal * 0.75, maxVal];

  const chartW = 560;
  const chartH = 210;
  const padL = 34;
  const padR = 14;
  const padT = 14;
  const padB = 28;
  const innerW = chartW - padL - padR;
  const innerH = chartH - padT - padB;
  const colW = innerW / Math.max(1, data.length);
  const barW = Math.min(34, colW * 0.56);

  const prevLinePoints = data
    .map((pt, i) => {
      const val = metric === "jp" ? pt.prevJp : pt.prevSessions;
      const x = padL + colW * i + colW / 2;
      const y = padT + innerH - (val / maxVal) * innerH;
      return `${x},${y}`;
    })
    .join(" ");

  const hoveredPoint = hoveredIdx !== null ? data[hoveredIdx] : null;

  return (
    <div className="box-border flex h-full w-full max-w-full min-w-0 flex-col justify-between overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-slate-500">
            {metric === "jp"
              ? `Akumulasi Jam Pelajaran (${rangeLabel})`
              : `Frekuensi Sharing Session (${rangeLabel})`}
          </p>
          <p className="mt-0.5 text-xl font-bold tracking-tight text-slate-900 tabular-nums">
            {metric === "jp" ? `${formatJp(totalCurrent)} JP` : `${totalCurrent} Sesi`}
          </p>
        </div>

        <div
          role="group"
          aria-label="Pilih metrik grafik"
          className="inline-flex rounded-xl bg-slate-100 p-1 text-[11px] font-medium"
        >
          <button
            type="button"
            onClick={() => setMetric("jp")}
            className={`cursor-pointer rounded-lg px-2.5 py-1 transition ${
              metric === "jp"
                ? "bg-white font-semibold text-blue-700 shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Total JP
          </button>
          <button
            type="button"
            onClick={() => setMetric("sessions")}
            className={`cursor-pointer rounded-lg px-2.5 py-1 transition ${
              metric === "sessions"
                ? "bg-white font-semibold text-blue-700 shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Jumlah Sesi
          </button>
        </div>
      </div>

      {/* SVG Chart */}
      <div className="relative mt-4 w-full touch-pan-y">
        <svg
          viewBox={`0 0 ${chartW} ${chartH}`}
          className="h-52 w-full overflow-visible"
          role="img"
          aria-label="Grafik aktivitas bulanan Kombel Diskominfo Kupang"
        >
          {/* Horizontal gridlines & Y ticks */}
          {yTicks.map((t, idx) => {
            const y = padT + innerH - (t / maxVal) * innerH;
            return (
              <g key={idx}>
                <line
                  x1={padL}
                  x2={chartW - padR}
                  y1={y}
                  y2={y}
                  stroke="#e2e8f0"
                  strokeDasharray={idx === 0 ? undefined : "3 3"}
                  strokeWidth="1"
                />
                <text
                  x={padL - 8}
                  y={y + 3.5}
                  textAnchor="end"
                  className="fill-slate-400 text-[10px] tabular-nums"
                >
                  {Number.isInteger(t) ? t : t.toFixed(1)}
                </text>
              </g>
            );
          })}

          {/* Pastel Bars with Solid Top Cap */}
          {data.map((pt, i) => {
            const val = metric === "jp" ? pt.jp : pt.sessions;
            const barH = Math.max(2, (val / maxVal) * innerH);
            const x = padL + colW * i + (colW - barW) / 2;
            const y = padT + innerH - barH;
            const isHovered = hoveredIdx === i;

            return (
              <g
                key={pt.label}
                onMouseEnter={() => setHoveredIdx(i)}
                onMouseLeave={() => setHoveredIdx(null)}
                className="cursor-pointer"
              >
                {/* Hit area column */}
                <rect
                  x={padL + colW * i}
                  y={padT}
                  width={colW}
                  height={innerH}
                  fill="transparent"
                />
                {/* Column highlight outline */}
                {isHovered && (
                  <rect
                    x={x - 3}
                    y={padT}
                    width={barW + 6}
                    height={innerH}
                    rx={6}
                    fill="#eff6ff"
                  />
                )}
                {/* Pastel bar body */}
                <rect
                  x={x}
                  y={y}
                  width={barW}
                  height={barH}
                  rx={5}
                  fill={isHovered ? "#93c5fd" : "#bfdbfe"}
                />
                {/* Solid 5px top cap */}
                {val > 0 && (
                  <rect
                    x={x}
                    y={y}
                    width={barW}
                    height={Math.min(6, barH)}
                    rx={3}
                    fill={isHovered ? "#1d4ed8" : "#2563eb"}
                  />
                )}
                {/* X axis label */}
                <text
                  x={padL + colW * i + colW / 2}
                  y={chartH - 6}
                  textAnchor="middle"
                  className={`text-[10.5px] font-medium ${
                    isHovered ? "fill-blue-700 font-semibold" : "fill-slate-500"
                  }`}
                >
                  {pt.label}
                </text>
              </g>
            );
          })}

          {/* Previous Period Dashed Comparison Line */}
          {data.length > 1 && (
            <polyline
              fill="none"
              stroke="#94a3b8"
              strokeWidth="1.75"
              strokeDasharray="4 4"
              points={prevLinePoints}
              className="pointer-events-none"
            />
          )}
        </svg>

        {/* Dark Tooltip */}
        {hoveredPoint && hoveredIdx !== null && (
          <div
            className="pointer-events-none absolute top-0 z-10 rounded-xl bg-slate-900 px-3 py-2 text-white shadow-lg"
            style={{
              left: `${Math.min(72, Math.max(4, (hoveredIdx / Math.max(1, data.length - 1)) * 70))}%`,
            }}
          >
            <p className="text-[10px] font-medium text-slate-300">
              {hoveredPoint.label} 2026
            </p>
            <p className="text-xs font-bold tabular-nums">
              {metric === "jp"
                ? `${formatJp(hoveredPoint.jp)} JP`
                : `${hoveredPoint.sessions} Sesi`}
            </p>
            <p className="text-[10px] text-slate-400 tabular-nums">
              Periode lalu:{" "}
              {metric === "jp"
                ? `${formatJp(hoveredPoint.prevJp)} JP`
                : `${hoveredPoint.prevSessions} Sesi`}
            </p>
          </div>
        )}
      </div>

      {/* Legend */}
      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2.5 text-[11px] text-slate-500">
        <div className="flex items-center gap-4">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-xs bg-blue-600" />
            <span>Periode berjalan</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-0.5 w-4 border-t-2 border-dashed border-slate-400" />
            <span>Periode pembanding</span>
          </span>
        </div>
        <span className="tabular-nums">Zona waktu WITA (UTC+8)</span>
      </div>
    </div>
  );
}
