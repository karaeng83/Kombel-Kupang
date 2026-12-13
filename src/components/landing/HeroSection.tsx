"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  CalendarClock,
  FolderKanban,
  Megaphone,
  Network,
  Radio,
  ShieldCheck,
  Users,
} from "lucide-react";
import { formatDateWita, formatJp, formatTimeRangeWita } from "@/lib/format";
import type {
  PublicLandingStats,
  PublicSessionShowcase,
} from "@/lib/public-data";

interface HeroSectionProps {
  stats: PublicLandingStats;
  nextSession?: PublicSessionShowcase;
  isLoggedIn: boolean;
}

export function HeroSection({
  stats,
  nextSession,
  isLoggedIn,
}: HeroSectionProps) {
  const metricCards = [
    {
      label: "Kelompok Belajar Aktif",
      value: `${stats.activeGroupsCount} Kelompok CoP`,
      icon: FolderKanban,
      accent: "bg-blue-50 text-blue-700",
    },
    {
      label: "Anggota Terdaftar",
      value: `${stats.registeredMembersCount} ASN & Pegawai`,
      icon: Users,
      accent: "bg-cyan-50 text-cyan-700",
    },
    {
      label: "Sesi Sharing Terlaksana",
      value: `${stats.completedSessionsCount} Sesi Berbagi`,
      icon: CalendarClock,
      accent: "bg-emerald-50 text-emerald-700",
    },
    {
      label: "Dokumen & Materi Publik",
      value: `${stats.publicDocsCount} Modul & Notulensi`,
      icon: BookOpen,
      accent: "bg-indigo-50 text-indigo-700",
    },
  ];

  const pillars = [
    {
      title: "Arsitektur SPBE & API",
      tag: "Aptika",
      icon: ShieldCheck,
    },
    {
      title: "NOC & Keamanan Siber",
      tag: "CSIRT",
      icon: Network,
    },
    {
      title: "Kehumasan & Media Publik",
      tag: "Bidang IKP",
      icon: Megaphone,
    },
    {
      title: "Satu Data & Persandian",
      tag: "Statistik",
      icon: BarChart3,
    },
  ];

  return (
    <section id="tentang" className="relative">
      {/* Blue Gradient Banner */}
      <div className="relative overflow-hidden bg-gradient-to-br from-blue-800 via-blue-600 to-cyan-600 pb-20 pt-12 text-white sm:pb-24 sm:pt-16 lg:pt-20">
        {/* Subtle geometric glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-cyan-400/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-blue-950/30 blur-3xl"
        />

        <div className="relative mx-auto grid w-full max-w-[1440px] min-w-0 items-center gap-8 px-4 sm:gap-10 sm:px-6 lg:grid-cols-12 lg:px-8">
          {/* Left Column */}
          <div className="animate-fade-up min-w-0 lg:col-span-7">
            <span className="inline-flex items-center gap-2 rounded-full bg-blue-950/30 px-3.5 py-1.5 text-xs font-medium text-blue-100 ring-1 ring-white/20 backdrop-blur-sm">
              <span className="h-2 w-2 rounded-full bg-cyan-300" />
              <span>
                Wadah Kolaborasi & Berbagi Pengetahuan ASN Diskominfo Kab. Kupang
              </span>
            </span>

            <h1 className="mt-5 text-2xl font-bold leading-tight tracking-tight sm:text-4xl lg:text-[2.35rem]">
              Belajar Bersama, Bertumbuh Lebih Cepat untuk Transformasi Digital
              Daerah.
            </h1>

            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-blue-100 sm:text-base">
              Ekosistem pembelajaran rekan sejawat (<em>peer-to-peer learning</em>
              ), <em>sharing session</em> teknis lintas bidang, serta repositori
              pengetahuan terstruktur di lingkungan Dinas Komunikasi dan
              Informatika Kabupaten Kupang.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                href={isLoggedIn ? "/" : "/login"}
                className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-xs font-bold text-blue-700 shadow-lg transition hover:bg-blue-50"
              >
                <span>
                  {isLoggedIn ? "Masuk ke Dashboard" : "Gabung & Masuk Portal"}
                </span>
                <ArrowRight className="h-4 w-4" />
              </Link>

              <a
                href="#agenda"
                className="inline-flex items-center gap-2 rounded-xl border border-white/70 bg-white/10 px-5 py-3 text-xs font-semibold text-white backdrop-blur-sm transition hover:bg-white/20"
              >
                <CalendarClock className="h-4 w-4" />
                <span>Jelajahi Agenda Sesi</span>
              </a>
            </div>
          </div>

          {/* Right Column: Digital Collaboration Visual Card + Floating Next Session Badge */}
          <div className="animate-fade-up min-w-0 lg:col-span-5">
            <div className="relative w-full max-w-full overflow-hidden rounded-2xl border border-white/20 bg-white/10 p-4 shadow-2xl backdrop-blur-md sm:p-5">
              <div className="flex items-center justify-between border-b border-white/15 pb-3">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-cyan-200">
                    Ekosistem CoP Diskominfo
                  </p>
                  <p className="text-sm font-bold text-white">
                    4 Pilar Kompetensi Digital
                  </p>
                </div>
                <span className="rounded-lg bg-white/15 px-2.5 py-1 font-mono text-[11px] font-semibold text-white">
                  WITA • UTC+8
                </span>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2.5">
                {pillars.map((p) => {
                  const Icon = p.icon;
                  return (
                    <div
                      key={p.title}
                      className="rounded-xl border border-white/15 bg-white/10 p-3 transition hover:bg-white/15"
                    >
                      <div className="flex items-center justify-between">
                        <Icon className="h-4 w-4 text-cyan-200" />
                        <span className="text-[10px] font-medium text-blue-100">
                          {p.tag}
                        </span>
                      </div>
                      <p className="mt-2 text-xs font-semibold leading-snug text-white">
                        {p.title}
                      </p>
                    </div>
                  );
                })}
              </div>

              {/* Floating Next Session Card */}
              {nextSession && (
                <div className="mt-4 rounded-xl bg-white p-3.5 text-slate-900 shadow-lg">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-md bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                      <Radio className="h-3 w-3" />
                      <span>
                        {nextSession.session.status_sesi === "BERLANGSUNG"
                          ? "Sesi Berlangsung"
                          : "Sesi Berikutnya"}
                      </span>
                    </span>
                    <span className="rounded-md bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-blue-700 tabular-nums">
                      {formatJp(nextSession.session.bobot_jp)} JP
                    </span>
                  </div>
                  <p className="mt-2 line-clamp-1 text-xs font-bold text-slate-900">
                    {nextSession.session.judul_topik}
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-500 tabular-nums">
                    {formatDateWita(nextSession.session.waktu_mulai)} •{" "}
                    {formatTimeRangeWita(
                      nextSession.session.waktu_mulai,
                      nextSession.session.waktu_selesai
                    )}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Floating Statistics Bar (4 Metric Cards) */}
      <div className="relative z-10 mx-auto -mt-12 max-w-[1440px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          {metricCards.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.label}
                className="flex items-center gap-3.5 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-md transition hover:-translate-y-0.5 hover:border-blue-200"
              >
                <div
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${card.accent}`}
                >
                  <Icon className="h-5 w-5" strokeWidth={1.75} />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-[11px] font-medium text-slate-500">
                    {card.label}
                  </p>
                  <p className="mt-0.5 truncate text-base font-bold text-slate-900 tabular-nums">
                    {card.value}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
