"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  Clock,
  Filter,
  MapPin,
  Radio,
  ShieldAlert,
} from "lucide-react";
import { useKombelStore } from "@/lib/store";
import {
  formatDateWita,
  formatJp,
  formatTimeRangeWita,
  STATUS_SESI_CLASSES,
  STATUS_SESI_LABELS,
} from "@/lib/format";
import { KpiStrip, type KpiItem } from "@/components/dashboard/KpiStrip";
import {
  ActivityChart,
  type MonthlyMetricPoint,
} from "@/components/dashboard/ActivityChart";
import { JpTargetTile } from "@/components/dashboard/JpTargetTile";
import { RankedKombelList } from "@/components/dashboard/RankedKombelList";

export function DashboardView() {
  const { data, currentUser, canAccessAdmin } = useKombelStore();
  const [selectedBidang, setSelectedBidang] = useState<string>("SEMUA");
  const [periodRange, setPeriodRange] = useState<"Q4" | "SEMESTER" | "TAHUN">(
    "Q4"
  );

  const activeGroups = useMemo(
    () =>
      data.kombel_groups.filter(
        (g) =>
          g.status === "AKTIF" &&
          g.approval_status === "DISETUJUI" &&
          (selectedBidang === "SEMUA" || g.bidang_fokus === selectedBidang)
      ),
    [data.kombel_groups, selectedBidang]
  );

  const filteredGroupIds = useMemo(
    () => new Set(activeGroups.map((g) => g.id)),
    [activeGroups]
  );

  const filteredSessions = useMemo(
    () =>
      data.kombel_sessions.filter((s) =>
        selectedBidang === "SEMUA" ? true : filteredGroupIds.has(s.kombel_id)
      ),
    [data.kombel_sessions, filteredGroupIds, selectedBidang]
  );

  const myCertificates = useMemo(
    () =>
      data.kombel_certificates.filter((c) => c.user_id === currentUser?.id),
    [data.kombel_certificates, currentUser?.id]
  );

  const myTotalJp = useMemo(
    () => myCertificates.reduce((sum, c) => sum + c.jumlah_jp, 0),
    [myCertificates]
  );

  const sessionsThisWeek = useMemo(
    () =>
      filteredSessions.filter(
        (s) => s.status_sesi === "BERLANGSUNG" || s.status_sesi === "TERJADWAL"
      ).length,
    [filteredSessions]
  );

  const docsCount = useMemo(
    () =>
      data.kombel_knowledge_repo.filter((d) =>
        selectedBidang === "SEMUA" ? true : filteredGroupIds.has(d.kombel_id)
      ).length,
    [data.kombel_knowledge_repo, filteredGroupIds, selectedBidang]
  );

  const kpiItems: KpiItem[] = [
    {
      id: "groups",
      label: "Kelompok Kombel Aktif",
      value: String(activeGroups.length),
      baseline: "Terverifikasi",
      baselineTone: "up",
      tooltip: "Jumlah kelompok Komunitas Belajar aktif yang telah disetujui",
      icon: "groups",
    },
    {
      id: "sessions",
      label: "Agenda Sharing Minggu Ini",
      value: String(sessionsThisWeek),
      baseline: "WITA (UTC+8)",
      baselineTone: "neutral",
      tooltip: "Sesi belajar yang sedang berlangsung atau terjadwal minggu ini",
      icon: "sessions",
    },
    {
      id: "jp",
      label: "Akumulasi JP Saya",
      value: `${formatJp(myTotalJp)} JP`,
      baseline: `${myCertificates.length} sertifikat`,
      baselineTone: myTotalJp >= 20 ? "up" : "neutral",
      tooltip: "Total Jam Pelajaran terverifikasi yang telah Anda kumpulkan",
      icon: "jp",
    },
    {
      id: "docs",
      label: "Bank Pengetahuan",
      value: String(docsCount),
      baseline: "Terindeks",
      baselineTone: "neutral",
      tooltip: "Total slide materi, notulensi, SOP, dan rekaman tersimpan",
      icon: "docs",
    },
  ];

  const chartSeries: MonthlyMetricPoint[] = useMemo(() => {
    const months = [
      { key: "2026-08", label: "Agu", prevSessions: 1, prevJp: 2 },
      { key: "2026-09", label: "Sep", prevSessions: 1, prevJp: 2.5 },
      { key: "2026-10", label: "Okt", prevSessions: 2, prevJp: 4 },
      { key: "2026-11", label: "Nov", prevSessions: 1, prevJp: 3 },
      { key: "2026-12", label: "Des", prevSessions: 2, prevJp: 5 },
    ];

    const sliceCount = periodRange === "Q4" ? 3 : 5;
    const selectedMonths = months.slice(months.length - sliceCount);

    return selectedMonths.map((m) => {
      const monthSessions = filteredSessions.filter((s) =>
        s.waktu_mulai.startsWith(m.key)
      );
      const baseSessions =
        m.key === "2026-09" ? 1 : m.key === "2026-10" ? 2 : monthSessions.length;
      const baseJp =
        m.key === "2026-09"
          ? 2.5
          : m.key === "2026-10"
          ? 5.0
          : monthSessions.reduce((sum, s) => sum + s.bobot_jp, 0);

      return {
        label: m.label,
        sessions: baseSessions,
        jp: baseJp,
        prevSessions: m.prevSessions,
        prevJp: m.prevJp,
      };
    });
  }, [filteredSessions, periodRange]);

  const rankedKombel = useMemo(() => {
    return activeGroups
      .map((g) => {
        const membersCount = data.kombel_members.filter(
          (m) => m.kombel_id === g.id
        ).length;
        const groupSessions = data.kombel_sessions.filter(
          (s) => s.kombel_id === g.id && s.status_sesi !== "DIBATALKAN"
        );
        const totalJp = groupSessions.reduce((sum, s) => sum + s.bobot_jp, 0);
        return {
          id: g.id,
          kode: g.kode_kombel,
          nama: g.nama_kombel,
          bidang: g.bidang_fokus,
          sessionsCount: groupSessions.length,
          membersCount,
          totalJp,
        };
      })
      .sort((a, b) => b.totalJp - a.totalJp || b.sessionsCount - a.sessionsCount);
  }, [activeGroups, data.kombel_members, data.kombel_sessions]);

  const liveSession = data.kombel_sessions.find(
    (s) => s.status_sesi === "BERLANGSUNG"
  );
  const pendingGroupCount = data.kombel_groups.filter(
    (g) => g.approval_status === "MENUNGGU"
  ).length;
  const pendingReportCount = data.kombel_sessions.filter(
    (s) => s.status_laporan === "MENUNGGU_VERIFIKASI"
  ).length;
  const pendingSurveyCount = myCertificates.filter(
    (c) => !c.survey_completed
  ).length;

  const upcomingSessions = useMemo(
    () =>
      filteredSessions
        .filter((s) => s.status_sesi !== "DIBATALKAN")
        .sort((a, b) => a.waktu_mulai.localeCompare(b.waktu_mulai))
        .slice(0, 4),
    [filteredSessions]
  );

  return (
    <div className="space-y-5">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
            Dashboard Kombel
          </h1>
          <p className="mt-0.5 text-xs text-slate-500">
            Dinas Komunikasi dan Informatika Kabupaten Kupang
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700 shadow-xs">
            <Filter className="h-3.5 w-3.5 text-slate-400" />
            <select
              aria-label="Filter bidang Diskominfo"
              value={selectedBidang}
              onChange={(e) => setSelectedBidang(e.target.value)}
              className="cursor-pointer bg-transparent text-xs font-medium text-slate-800 focus:outline-none"
            >
              <option value="SEMUA">Semua Bidang</option>
              {data.master_bidang.map((b) => (
                <option key={b.id} value={b.nama_bidang}>
                  {b.nama_bidang}
                </option>
              ))}
            </select>
          </div>

          <div
            role="group"
            aria-label="Rentang waktu"
            className="inline-flex rounded-xl border border-slate-200 bg-white p-1 text-xs shadow-xs"
          >
            {(
              [
                { key: "Q4", label: "Triwulan IV" },
                { key: "SEMESTER", label: "Semester II" },
                { key: "TAHUN", label: "2026" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.key}
                type="button"
                onClick={() => setPeriodRange(opt.key)}
                className={`cursor-pointer rounded-lg px-2.5 py-1 text-[11px] font-medium transition ${
                  periodRange === opt.key
                    ? "bg-blue-600 text-white"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      {(liveSession ||
        (canAccessAdmin && (pendingGroupCount > 0 || pendingReportCount > 0)) ||
        pendingSurveyCount > 0) && (
        <section
          aria-label="Perlu Perhatian"
          className="grid gap-3 md:grid-cols-2 xl:grid-cols-3"
        >
          {liveSession && (
            <div className="flex items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/70 px-4 py-3">
              <div className="flex min-w-0 items-center gap-2.5">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white">
                  <Radio className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-800">
                    Sesi Sedang Berlangsung
                  </p>
                  <p className="truncate text-xs font-semibold text-slate-900">
                    {liveSession.judul_topik}
                  </p>
                </div>
              </div>
              <Link
                href="/sesi"
                className="shrink-0 rounded-xl bg-emerald-600 px-3 py-1.5 text-[11px] font-semibold text-white transition hover:bg-emerald-700"
              >
                Check-In
              </Link>
            </div>
          )}

          {canAccessAdmin &&
            (pendingGroupCount > 0 || pendingReportCount > 0) && (
              <div className="flex items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50/70 px-4 py-3">
                <div className="flex min-w-0 items-center gap-2.5">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-amber-500 text-white">
                    <ShieldAlert className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-amber-800">
                      Antrean Verifikasi
                    </p>
                    <p className="truncate text-xs font-semibold text-slate-900">
                      {pendingGroupCount} usulan kelompok • {pendingReportCount}{" "}
                      laporan sesi
                    </p>
                  </div>
                </div>
                <Link
                  href="/admin"
                  className="shrink-0 rounded-xl bg-amber-600 px-3 py-1.5 text-[11px] font-semibold text-white transition hover:bg-amber-700"
                >
                  Tinjau
                </Link>
              </div>
            )}

          {pendingSurveyCount > 0 && (
            <div className="flex items-center justify-between gap-3 rounded-2xl border border-blue-200 bg-blue-50/70 px-4 py-3">
              <div className="flex min-w-0 items-center gap-2.5">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white">
                  <CheckCircle2 className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-blue-800">
                    Survey Evaluasi Sertifikat
                  </p>
                  <p className="truncate text-xs font-semibold text-slate-900">
                    {pendingSurveyCount} sertifikat menunggu evaluasi
                  </p>
                </div>
              </div>
              <Link
                href="/sertifikat"
                className="shrink-0 rounded-xl bg-blue-600 px-3 py-1.5 text-[11px] font-semibold text-white transition hover:bg-blue-700"
              >
                Lengkapi
              </Link>
            </div>
          )}
        </section>
      )}

      <KpiStrip items={kpiItems} />

      <div className="grid gap-5 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <ActivityChart
            data={chartSeries}
            rangeLabel={
              periodRange === "Q4"
                ? "Okt – Des 2026"
                : periodRange === "SEMESTER"
                ? "Agu – Des 2026"
                : "Tahun 2026"
            }
          />
        </div>

        <div className="flex flex-col gap-4 lg:col-span-5">
          <JpTargetTile currentJp={myTotalJp} targetJp={20} />

          <div className="flex flex-1 flex-col justify-between rounded-2xl bg-gradient-to-br from-blue-700 via-blue-600 to-cyan-600 p-5 text-white shadow-xs">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-blue-100">
                Alur Pengembangan Kompetensi
              </p>
              <h2 className="mt-1 text-base font-bold leading-snug">
                Ikuti Sharing Session, catat refleksi belajar, dan klaim JP
                terintegrasi SIMPEG-NG
              </h2>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <Link
                href="/sesi"
                className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3.5 py-2 text-xs font-semibold text-blue-700 transition hover:bg-blue-50"
              >
                <CalendarClock className="h-3.5 w-3.5" />
                <span>Jadwal Sesi</span>
              </Link>
              <Link
                href="/forum"
                className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 px-3.5 py-2 text-xs font-semibold text-white ring-1 ring-white/25 transition hover:bg-white/25"
              >
                <span>Forum Teknis</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <RankedKombelList items={rankedKombel} />
        </div>

        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs lg:col-span-6">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                Agenda Sharing Session Terdekat
              </h2>
              <p className="text-[11px] text-slate-500">
                Jadwal kegiatan dalam zona waktu WITA (UTC+8)
              </p>
            </div>
            <Link
              href="/sesi"
              className="text-xs font-semibold text-blue-600 hover:text-blue-700"
            >
              Kelola Jadwal
            </Link>
          </div>

          <div className="mt-3 divide-y divide-slate-100">
            {upcomingSessions.map((sesi) => {
              const group = data.kombel_groups.find(
                (g) => g.id === sesi.kombel_id
              );
              return (
                <div
                  key={sesi.id}
                  className="flex flex-col gap-1.5 py-3 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`inline-flex rounded-md px-2 py-0.5 text-[10px] font-semibold ${STATUS_SESI_CLASSES[sesi.status_sesi]}`}
                      >
                        {STATUS_SESI_LABELS[sesi.status_sesi]}
                      </span>
                      <span className="text-[11px] font-medium text-blue-700 tabular-nums">
                        {formatJp(sesi.bobot_jp)} JP
                      </span>
                      <span className="truncate text-[11px] text-slate-500">
                        • {group?.kode_kombel}
                      </span>
                    </div>
                    <p className="mt-1 truncate text-xs font-semibold text-slate-900">
                      {sesi.judul_topik}
                    </p>
                    <div className="mt-1 flex flex-wrap items-center gap-3 text-[11px] text-slate-500">
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <Clock className="h-3 w-3" />
                        {formatDateWita(sesi.waktu_mulai)},{" "}
                        {formatTimeRangeWita(
                          sesi.waktu_mulai,
                          sesi.waktu_selesai
                        )}
                      </span>
                      <span className="inline-flex items-center gap-1 truncate">
                        <MapPin className="h-3 w-3 shrink-0" />
                        <span className="truncate">
                          {sesi.lokasi_atau_link_meeting}
                        </span>
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
