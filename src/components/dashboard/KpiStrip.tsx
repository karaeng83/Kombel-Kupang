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
      className="grid w-full max-w-full grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4"
    >
      {items.map((item) => {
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
            className="box-border flex w-full max-w-full min-w-0 flex-col justify-between overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs sm:p-5"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="min-w-0 flex-1 break-words text-xs font-medium text-slate-600">
                {item.label}
              </span>
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                <Icon className="h-3.5 w-3.5" strokeWidth={1.6} />
              </span>
            </div>

            <div className="mt-2.5 flex flex-wrap items-baseline justify-between gap-2">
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
