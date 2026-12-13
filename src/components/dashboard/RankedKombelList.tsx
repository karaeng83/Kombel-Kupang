"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight, Users } from "lucide-react";
import { formatJp } from "@/lib/format";

export interface RankedKombelItem {
  id: string;
  kode: string;
  nama: string;
  bidang: string;
  sessionsCount: number;
  membersCount: number;
  totalJp: number;
}

export function RankedKombelList({ items }: { items: RankedKombelItem[] }) {
  const maxScore = Math.max(
    1,
    ...items.map((item) => item.totalJp + item.sessionsCount * 2)
  );

  return (
    <section className="box-border w-full max-w-full min-w-0 overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0 flex-1">
          <h2 className="text-sm font-semibold text-slate-900">
            Peringkat Kelompok Paling Aktif
          </h2>
          <p className="text-[11px] text-slate-500">
            Berdasarkan sesi terlaksana & total JP
          </p>
        </div>
        <Link
          href="/kelompok"
          className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700"
        >
          <span>Semua</span>
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="mt-3 divide-y divide-slate-100">
        {items.map((item, idx) => {
          const score = item.totalJp + item.sessionsCount * 2;
          const pct = Math.max(8, Math.round((score / maxScore) * 100));

          return (
            <div key={item.id} className="group min-w-0 py-2.5">
              <div className="flex min-w-0 items-center justify-between gap-3">
                <div className="flex min-w-0 flex-1 items-center gap-2.5">
                  <span
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-[11px] font-bold tabular-nums ${
                      idx === 0
                        ? "bg-blue-600 text-white"
                        : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {idx + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="min-w-0 break-words text-xs font-semibold leading-snug text-slate-900">
                      {item.nama}
                    </p>
                    <p className="min-w-0 break-words text-[11px] text-slate-500">
                      {item.bidang}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-3 text-right tabular-nums">
                  <span className="hidden items-center gap-1 text-[11px] text-slate-500 sm:inline-flex">
                    <Users className="h-3 w-3" />
                    {item.membersCount}
                  </span>
                  <div>
                    <p className="text-xs font-bold text-slate-900">
                      {formatJp(item.totalJp)} JP
                    </p>
                    <p className="text-[10px] text-slate-500">
                      {item.sessionsCount} sesi
                    </p>
                  </div>
                </div>
              </div>

              {/* 3px slim bottom share bar */}
              <div className="mt-2 h-[3px] w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-blue-600/80 transition-all group-hover:bg-blue-600"
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
