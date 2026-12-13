"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Clock,
  MapPin,
  Radio,
  UserCheck,
  Video,
} from "lucide-react";
import {
  formatDateWita,
  formatJp,
  formatTimeRangeWita,
  METODE_SESI_LABELS,
} from "@/lib/format";
import type { PublicSessionShowcase } from "@/lib/public-data";

interface PublicAgendaSectionProps {
  sessions: PublicSessionShowcase[];
  isLoggedIn: boolean;
}

export function PublicAgendaSection({
  sessions,
  isLoggedIn,
}: PublicAgendaSectionProps) {
  return (
    <section
      id="agenda"
      className="border-y border-slate-200/80 bg-white py-14"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-blue-700">
              Jadwal Belajar Bersama
            </span>
            <h2 className="mt-1 text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
              Agenda Sharing Session Terdekat
            </h2>
            <p className="mt-1 text-xs text-slate-600 sm:text-sm">
              Jadwal sesi berbagi pengetahuan antar-bidang Diskominfo Kabupaten
              Kupang (WITA / UTC+8).
            </p>
          </div>

          <Link
            href={isLoggedIn ? "/sesi" : "/login?redirect=/sesi"}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:text-blue-800"
          >
            <span>Lihat Kalender Lengkap</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {sessions.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center text-xs text-slate-500">
            Belum ada agenda terjadwal dalam waktu dekat.
          </div>
        ) : (
          <div className="mt-7 grid gap-4 md:grid-cols-2">
            {sessions.map(({ session, groupName, speakerName }) => {
              const isLive = session.status_sesi === "BERLANGSUNG";
              return (
                <article
                  key={session.id}
                  className={`flex flex-col justify-between rounded-2xl border p-5 transition hover:shadow-sm ${
                    isLive
                      ? "border-emerald-300 bg-emerald-50/40"
                      : "border-slate-200/80 bg-slate-50/50 hover:border-blue-200"
                  }`}
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {isLive && (
                          <span className="inline-flex items-center gap-1 rounded-md bg-emerald-600 px-2 py-0.5 text-[10px] font-bold text-white">
                            <Radio className="h-3 w-3" />
                            <span>Berlangsung</span>
                          </span>
                        )}
                        <span className="rounded-md bg-blue-100 px-2 py-0.5 text-[10px] font-semibold text-blue-800">
                          {METODE_SESI_LABELS[session.metode]}
                        </span>
                        <span className="rounded-md bg-cyan-50 px-2 py-0.5 text-[10px] font-bold text-cyan-800 ring-1 ring-cyan-200 tabular-nums">
                          {formatJp(session.bobot_jp)} JP
                        </span>
                      </div>

                      <span className="text-[11px] font-medium text-slate-500 tabular-nums">
                        {formatDateWita(session.waktu_mulai)}
                      </span>
                    </div>

                    <h3 className="mt-3 text-base font-bold leading-snug text-slate-900">
                      {session.judul_topik}
                    </h3>
                    <p className="mt-1 text-xs font-semibold text-blue-700">
                      {groupName}
                    </p>
                  </div>

                  <div className="mt-4 space-y-2 border-t border-slate-200/70 pt-3 text-[11px] text-slate-600">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 tabular-nums">
                        <Clock className="h-3.5 w-3.5 text-blue-600" />
                        <span>
                          {formatTimeRangeWita(
                            session.waktu_mulai,
                            session.waktu_selesai
                          )}
                        </span>
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <UserCheck className="h-3.5 w-3.5 text-slate-400" />
                        <span>Narasumber: {speakerName}</span>
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex min-w-0 items-center gap-1.5 truncate text-slate-500">
                        {session.metode === "DARING" ? (
                          <Video className="h-3.5 w-3.5 shrink-0 text-cyan-600" />
                        ) : (
                          <MapPin className="h-3.5 w-3.5 shrink-0 text-cyan-600" />
                        )}
                        <span className="truncate">
                          {session.lokasi_atau_link_meeting}
                        </span>
                      </span>

                      <Link
                        href={isLoggedIn ? "/sesi" : "/login?redirect=/sesi"}
                        className="shrink-0 font-semibold text-blue-700 hover:text-blue-800"
                      >
                        Ikuti Sesi →
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
