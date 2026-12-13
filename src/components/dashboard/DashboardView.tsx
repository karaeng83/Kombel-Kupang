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
    <div className="w-full max-w-full min-w-0 space-y-5 overflow-x-hidden">
      <header className="flex w-full max-w-full min-w-0 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
            Dashboard Kombel
          </h1>
          <p className="mt-0.5 break-words text-xs text-slate-500">
            Dinas Komunikasi dan Informatika Kabupaten Kupang
          </p>
        </div>

        <div className="flex w-full min-w-0 flex-col gap-2 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center">
          <div className="flex min-h-[42px] w-full min-w-0 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700 shadow-xs sm:min-h-0 sm:w-auto">
            <Filter className="h-3.5 w-3.5 shrink-0 text-slate-400" />
            <select
              aria-label="Filter bidang Diskominfo"
              value={selectedBidang}
              onChange={(e) => setSelectedBidang(e.target.value)}
              className="w-full min-w-0 cursor-pointer truncate bg-transparent text-xs font-medium text-slate-800 focus:outline-none"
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
            className="flex w-full rounded-xl border border-slate-200 bg-white p-1 text-xs shadow-xs sm:inline-flex sm:w-auto"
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
                className={`flex-1 cursor-pointer rounded-lg px-2.5 py-1.5 text-[11px] font-medium transition sm:flex-none sm:py-1 ${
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
          className="grid w-full max-w-full grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3"
        >
          {liveSession && (
            <div className="flex w-full max-w-full min-w-0 flex-col justify-between gap-3 overflow-hidden rounded-2xl border border-emerald-200 bg-emerald-50/70 px-4 py-3 sm:flex-row sm:items-center">
              <div className="flex min-w-0 flex-1 items-start gap-2.5 sm:items-center">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white">
                  <Radio className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-800">
                    Sesi Sedang Berlangsung
                  </p>
                  <p className="min-w-0 break-words text-xs font-semibold leading-snug text-slate-900">
                    {liveSession.judul_topik}
                  </p>
                </div>
              </div>
              <Link
                href="/sesi"
                className="inline-flex min-h-[40px] w-full shrink-0 items-center justify-center rounded-xl bg-emerald-600 px-3 py-2 text-center text-[11px] font-semibold text-white transition hover:bg-emerald-700 sm:min-h-0 sm:w-auto sm:py-1.5"
              >
                Check-In
              </Link>
            </div>
          )}

          {canAccessAdmin &&
            (pendingGroupCount > 0 || pendingReportCount > 0) && (
              <div className="flex w-full max-w-full min-w-0 flex-col justify-between gap-3 overflow-hidden rounded-2xl border border-amber-200 bg-amber-50/70 px-4 py-3 sm:flex-row sm:items-center">
                <div className="flex min-w-0 flex-1 items-start gap-2.5 sm:items-center">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-amber-500 text-white">
                    <ShieldAlert className="h-4 w-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-amber-800">
                      Antrean Verifikasi
                    </p>
                    <p className="min-w-0 break-words text-xs font-semibold leading-snug text-slate-900">
                      {pendingGroupCount} usulan kelompok • {pendingReportCount}{" "}
                      laporan sesi
                    </p>
                  </div>
                </div>
                <Link
                  href="/admin"
                  className="inline-flex min-h-[40px] w-full shrink-0 items-center justify-center rounded-xl bg-amber-600 px-3 py-2 text-center text-[11px] font-semibold text-white transition hover:bg-amber-700 sm:min-h-0 sm:w-auto sm:py-1.5"
                >
                  Tinjau
                </Link>
              </div>
            )}

          {pendingSurveyCount > 0 && (
            <div className="flex w-full max-w-full min-w-0 flex-col justify-between gap-3 overflow-hidden rounded-2xl border border-blue-200 bg-blue-50/70 px-4 py-3 sm:flex-row sm:items-center">
              <div className="flex min-w-0 flex-1 items-start gap-2.5 sm:items-center">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white">
                  <CheckCircle2 className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-blue-800">
                    Survey Evaluasi Sertifikat
                  </p>
                  <p className="min-w-0 break-words text-xs font-semibold leading-snug text-slate-900">
                    {pendingSurveyCount} sertifikat menunggu evaluasi
                  </p>
                </div>
              </div>
              <Link
                href="/sertifikat"
                className="inline-flex min-h-[40px] w-full shrink-0 items-center justify-center rounded-xl bg-blue-600 px-3 py-2 text-center text-[11px] font-semibold text-white transition hover:bg-blue-700 sm:min-h-0 sm:w-auto sm:py-1.5"
              >
                Lengkapi
              </Link>
            </div>
          )}
        </section>
      )}

      <KpiStrip items={kpiItems} />

      <div className="grid w-full max-w-full grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="w-full max-w-full min-w-0 lg:col-span-7">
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

        <div className="flex w-full max-w-full min-w-0 flex-col gap-4 lg:col-span-5">
          <JpTargetTile currentJp={myTotalJp} targetJp={20} />

          <div className="flex w-full max-w-full min-w-0 flex-1 flex-col justify-between overflow-hidden rounded-2xl bg-gradient-to-br from-blue-700 via-blue-600 to-cyan-600 p-4 text-white shadow-xs sm:p-5">
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-blue-100">
                Alur Pengembangan Kompetensi
              </p>
              <h2 className="mt-1 break-words text-base font-bold leading-snug">
                Ikuti Sharing Session, catat refleksi belajar, dan klaim JP
                terintegrasi SIMPEG-NG
              </h2>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <Link
                href="/sesi"
                className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-white px-3.5 py-2 text-xs font-semibold text-blue-700 transition hover:bg-blue-50 sm:min-h-0 sm:flex-none"
              >
                <CalendarClock className="h-3.5 w-3.5" />
                <span>Jadwal Sesi</span>
              </Link>
              <Link
                href="/forum"
                className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-white/15 px-3.5 py-2 text-xs font-semibold text-white ring-1 ring-white/25 transition hover:bg-white/25 sm:min-h-0 sm:flex-none"
              >
                <span>Forum Teknis</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="grid w-full max-w-full grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="w-full max-w-full min-w-0 lg:col-span-6">
          <RankedKombelList items={rankedKombel} />
        </div>

        <section className="box-border w-full max-w-full min-w-0 overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs sm:p-6 lg:col-span-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="min-w-0 flex-1">
              <h2 className="text-sm font-semibold text-slate-900">
                Agenda Sharing Session Terdekat
              </h2>
              <p className="text-[11px] text-slate-500">
                Jadwal kegiatan dalam zona waktu WITA (UTC+8)
              </p>
            </div>
            <Link
              href="/sesi"
              className="shrink-0 text-xs font-semibold text-blue-600 hover:text-blue-700"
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
                  className="flex min-w-0 flex-col gap-1.5 py-3"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex rounded-md px-2 py-0.5 text-[10px] font-semibold ${STATUS_SESI_CLASSES[sesi.status_sesi]}`}
                      >
                        {STATUS_SESI_LABELS[sesi.status_sesi]}
                      </span>
                      <span className="text-[11px] font-medium text-blue-700 tabular-nums">
                        {formatJp(sesi.bobot_jp)} JP
                      </span>
                      <span className="min-w-0 break-words text-[11px] text-slate-500">
                        • {group?.kode_kombel}
                      </span>
                    </div>
                    <p className="mt-1 min-w-0 break-words text-xs font-semibold leading-snug text-slate-900">
                      {sesi.judul_topik}
                    </p>
                    <div className="mt-1.5 flex flex-col gap-1 text-[11px] text-slate-500 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-3 sm:gap-y-1">
                      <span className="inline-flex min-w-0 items-center gap-1 tabular-nums">
                        <Clock className="h-3 w-3 shrink-0" />
                        <span className="min-w-0 break-words">
                          {formatDateWita(sesi.waktu_mulai)},{" "}
                          {formatTimeRangeWita(
                            sesi.waktu_mulai,
                            sesi.waktu_selesai
                          )}
                        </span>
                      </span>
                      <span className="flex min-w-0 flex-1 items-start gap-1">
                        <MapPin className="mt-0.5 h-3 w-3 shrink-0" />
                        <span className="min-w-0 flex-1 break-words">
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
