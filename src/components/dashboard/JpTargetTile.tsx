"use client";

import React from "react";
import { formatJp } from "@/lib/format";

interface JpTargetTileProps {
  currentJp: number;
  targetJp?: number;
  label?: string;
  periodLabel?: string;
}

export function JpTargetTile({
  currentJp,
  targetJp = 20,
  label = "Capaian JP Tahunan Saya",
  periodLabel = "Target ASN 2026",
}: JpTargetTileProps) {
  const totalTicks = 44;
  const pct = Math.min(100, Math.round((currentJp / targetJp) * 100));
  const filledTicks = Math.round((Math.min(currentJp, targetJp) / targetJp) * totalTicks);
  const remaining = Math.max(0, targetJp - currentJp);

  return (
    <div className="box-border w-full max-w-full min-w-0 overflow-hidden rounded-2xl border border-slate-200/80 bg-slate-100/80 p-3.5">
      <div className="mb-2.5 flex items-center justify-between gap-2 px-1 text-xs font-medium text-slate-600">
        <span>{label}</span>
        <span className="text-[11px] text-slate-500">{periodLabel}</span>
      </div>

      <div className="rounded-xl border border-slate-200/80 bg-white p-4 shadow-xs">
        <div className="flex flex-wrap items-baseline gap-1.5">
          <span className="text-3xl font-bold tracking-tight text-slate-900 tabular-nums">
            {formatJp(currentJp)} JP
          </span>
          <span className="text-xs font-medium text-slate-500 tabular-nums">
            dari {formatJp(targetJp)} JP
          </span>
        </div>

        {/* Tick bar (44 thin vertical ticks) */}
        <div
          className="mt-4 flex h-6 w-full items-center justify-between gap-[2px] overflow-hidden sm:gap-[3px]"
          aria-label={`Progres JP ${pct} persen`}
        >
          {Array.from({ length: totalTicks }).map((_, idx) => {
            const active = idx < filledTicks;
            return (
              <span
                key={idx}
                className={`h-full w-[3px] rounded-full transition-colors ${
                  active ? "bg-blue-600" : "bg-slate-200"
                }`}
              />
            );
          })}
        </div>

        <div className="mt-3 flex items-center justify-between gap-2 text-xs tabular-nums">
          <span className="text-slate-600">
            {remaining === 0
              ? "Target minimal tercapai"
              : `${formatJp(remaining)} JP lagi menuju target`}
          </span>
          <span className="font-semibold text-blue-700">{pct}%</span>
        </div>
      </div>
    </div>
  );
}
