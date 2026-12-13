"use client";

import React from "react";
import { Award, BookOpen, CalendarClock, FolderKanban } from "lucide-react";

export interface KpiItem {
  id: string;
  label: string;
  value: string;
  baseline: string;
  baselineTone?: "up" | "neutral" | "warn";
  tooltip: string;
  icon: "groups" | "sessions" | "jp" | "docs";
}

const ICONS = {
  groups: FolderKanban,
  sessions: CalendarClock,
  jp: Award,
  docs: BookOpen,
};

export function KpiStrip({ items }: { items: KpiItem[] }) {
  return (
    <section
      aria-label="Ringkasan Statistik Kombel"
      className="grid grid-cols-1 divide-y divide-slate-200/80 rounded-2xl border border-slate-200/80 bg-white shadow-xs sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x"
    >
      {items.map((item, idx) => {
        const Icon = ICONS[item.icon];
        const toneClass =
          item.baselineTone === "up"
            ? "text-emerald-700 bg-emerald-50"
            : item.baselineTone === "warn"
            ? "text-amber-700 bg-amber-50"
            : "text-slate-600 bg-slate-100";

        return (
          <div
            key={item.id}
            title={item.tooltip}
            className={`flex flex-col justify-between p-4 sm:p-5 ${
              idx >= 2 ? "sm:border-t sm:border-slate-200/80 lg:border-t-0" : ""
            } ${idx % 2 === 1 ? "sm:border-l sm:border-slate-200/80 lg:border-l-0" : ""}`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-slate-600">
                {item.label}
              </span>
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                <Icon className="h-3.5 w-3.5" strokeWidth={1.6} />
              </span>
            </div>

            <div className="mt-2.5 flex items-baseline justify-between gap-2">
              <span className="text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
                {item.value}
              </span>
              <span
                className={`inline-flex shrink-0 items-center rounded-md px-2 py-0.5 text-[11px] font-medium tabular-nums ${toneClass}`}
              >
                {item.baseline}
              </span>
            </div>
          </div>
        );
      })}
    </section>
  );
}
