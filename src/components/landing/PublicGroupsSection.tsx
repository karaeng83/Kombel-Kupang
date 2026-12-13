"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Users } from "lucide-react";
import { getInitials } from "@/lib/format";
import type { PublicGroupShowcase } from "@/lib/public-data";

interface PublicGroupsSectionProps {
  groups: PublicGroupShowcase[];
  isLoggedIn: boolean;
}

export function PublicGroupsSection({
  groups,
  isLoggedIn,
}: PublicGroupsSectionProps) {
  return (
    <section
      id="kelompok"
      className="mx-auto max-w-[1440px] px-4 py-14 sm:px-6 lg:px-8"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-blue-700">
            Community of Practice
          </span>
          <h2 className="mt-1 text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
            Kelompok Belajar Aktif
          </h2>
          <p className="mt-1 max-w-2xl text-xs text-slate-600 sm:text-sm">
            Pilih komunitas praktik sesuai bidang tugas dan minat pengembangan
            kompetensi Anda.
          </p>
        </div>

        <Link
          href={isLoggedIn ? "/kelompok" : "/login?redirect=/kelompok"}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:text-blue-800"
        >
          <span>Lihat Semua Kelompok</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="mt-7 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        {groups.map(({ group, membersCount, coordinatorName }) => {
          const fillPct = Math.min(
            100,
            Math.round((membersCount / group.kuota_maksimal) * 100)
          );

          return (
            <article
              key={group.id}
              className="box-border flex w-full max-w-full min-w-0 flex-col justify-between overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs transition hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md"
            >
              <div className="min-w-0">
                <div className="h-2 w-full bg-gradient-to-r from-blue-700 via-blue-600 to-cyan-600" />
                <div className="p-4 sm:p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="min-w-0 break-words rounded-lg bg-blue-50 px-2.5 py-1 text-[10px] font-semibold text-blue-700">
                      {group.bidang_fokus}
                    </span>
                    <span className="shrink-0 font-mono text-[10px] font-semibold text-slate-400">
                      {group.kode_kombel}
                    </span>
                  </div>

                  <h3 className="mt-3 min-w-0 break-words text-base font-bold leading-snug text-slate-900">
                    {group.nama_kombel}
                  </h3>

                  <p className="mt-2 line-clamp-3 min-w-0 break-words text-xs leading-relaxed text-slate-600">
                    {group.deskripsi}
                  </p>
                </div>
              </div>

              <div className="border-t border-slate-100 bg-slate-50/60 px-5 py-4">
                <div className="flex items-center justify-between text-[11px] font-medium text-slate-600 tabular-nums">
                  <span className="inline-flex items-center gap-1.5">
                    <Users className="h-3.5 w-3.5 text-blue-600" />
                    <span>
                      {membersCount} / {group.kuota_maksimal} Anggota
                    </span>
                  </span>
                  <span className="text-blue-700">{fillPct}%</span>
                </div>
                <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-blue-600 to-cyan-500"
                    style={{ width: `${fillPct}%` }}
                  />
                </div>

                <div className="mt-3 flex items-center gap-2 text-[11px] text-slate-600">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blue-100 text-[10px] font-bold text-blue-700">
                    {getInitials(coordinatorName)}
                  </span>
                  <span className="truncate">
                    Koordinator:{" "}
                    <strong className="font-semibold text-slate-800">
                      {coordinatorName}
                    </strong>
                  </span>
                </div>

                <Link
                  href={isLoggedIn ? "/kelompok" : "/login?redirect=/kelompok"}
                  className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50/70 px-3.5 py-2 text-xs font-semibold text-blue-700 transition hover:bg-blue-600 hover:text-white"
                >
                  <span>Lihat Detail & Gabung</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
