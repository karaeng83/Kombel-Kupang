"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Award,
  BookOpen,
  CalendarClock,
  ChevronDown,
  CloudOff,
  FolderKanban,
  Globe,
  IdCard,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  QrCode,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  WifiOff,
  X,
} from "lucide-react";
import { useKombelStore } from "@/lib/store";
import {
  getInitials,
  ROLE_BADGE_CLASSES,
  ROLE_SHORT_LABELS,
} from "@/lib/format";
import { AuthGate } from "@/components/layout/AuthGate";
import { ToastContainer } from "@/components/ui/ToastContainer";
import { DigitalIdCardModal } from "@/components/presensi/DigitalIdCardModal";
import { ParticipantQrScannerModal } from "@/components/presensi/ParticipantQrScannerModal";
import { DiskominfoLogo } from "@/components/ui/DiskominfoLogo";

interface NavItem {
  href: string;
  label: string;
  shortLabel: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  adminOnly?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  {
    href: "/",
    label: "Dashboard Kombel",
    shortLabel: "Dashboard",
    icon: LayoutDashboard,
  },
  {
    href: "/kelompok",
    label: "Direktori Kelompok Kombel",
    shortLabel: "Kelompok",
    icon: FolderKanban,
  },
  {
    href: "/sesi",
    label: "Jadwal & Sesi Belajar",
    shortLabel: "Sesi Belajar",
    icon: CalendarClock,
  },
  {
    href: "/forum",
    label: "Forum Diskusi & Tanya Jawab",
    shortLabel: "Forum",
    icon: MessageSquare,
  },
  {
    href: "/repositori",
    label: "Bank Pengetahuan",
    shortLabel: "Repositori",
    icon: BookOpen,
  },
  {
    href: "/sertifikat",
    label: "Sertifikat & Rekap JP Saya",
    shortLabel: "Sertifikat",
    icon: Award,
  },
  {
    href: "/admin",
    label: "Panel Pengelola & Verifikasi",
    shortLabel: "Panel Admin",
    icon: ShieldCheck,
    adminOnly: true,
  },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const {
    data,
    currentUser,
    canAccessAdmin,
    loginAsUser,
    logout,
    resetDemoData,
    isOnline,
    offlineQrQueue,
    syncOfflineQrQueue,
  } = useKombelStore();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [roleSwitcherOpen, setRoleSwitcherOpen] = useState(false);
  const [idCardOpen, setIdCardOpen] = useState(false);
  const [qrScannerOpen, setQrScannerOpen] = useState(false);

  const isPublicLayoutRoute =
    pathname.startsWith("/verifikasi") ||
    pathname.startsWith("/beranda") ||
    pathname.startsWith("/login") ||
    pathname.startsWith("/offline") ||
    (pathname === "/" && !currentUser);

  useEffect(() => {
    setMobileMenuOpen(false);
    setRoleSwitcherOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileMenuOpen(false);
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [mobileMenuOpen]);

  // Public routes (Landing Page on `/` when unauthenticated, `/beranda`, `/login`, `/offline`, `/verifikasi/*`)
  if (isPublicLayoutRoute) {
    return (
      <>
        {children}
        <ToastContainer />
      </>
    );
  }

  // Protected app routes require sign-in
  if (!currentUser) {
    return (
      <>
        <AuthGate redirectTo={pathname} />
        <ToastContainer />
      </>
    );
  }

  const visibleNav = NAV_ITEMS.filter(
    (item) => !item.adminOnly || canAccessAdmin
  );

  const pendingApprovalsCount =
    data.kombel_groups.filter((g) => g.approval_status === "MENUNGGU").length +
    data.kombel_sessions.filter(
      (s) => s.status_laporan === "MENUNGGU_VERIFIKASI"
    ).length;

  const liveSessionsCount = data.kombel_sessions.filter(
    (s) => s.status_sesi === "BERLANGSUNG"
  ).length;

  const activeNav =
    visibleNav.find((n) =>
      n.href === "/" ? pathname === "/" : pathname.startsWith(n.href)
    ) ?? visibleNav[0];

  const isPathActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-hidden bg-slate-50 text-slate-900">
      {/* Desktop Left Sidebar: 300px fixed width */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[300px] flex-col border-r border-slate-200/80 bg-white lg:flex">
        {/* Brand Header with Blue Gradient */}
        <div className="bg-gradient-to-br from-blue-700 via-blue-600 to-cyan-600 px-5 py-4 text-white">
          <Link href="/" className="flex items-center gap-3 focus:outline-none">
            <DiskominfoLogo size="lg" framed />
            <div className="min-w-0">
              <p className="truncate text-sm font-bold leading-tight tracking-tight">
                Kombel Diskominfo
              </p>
              <p className="truncate text-[11px] font-medium text-blue-100">
                Kabupaten Kupang • WITA
              </p>
            </div>
          </Link>
        </div>

        {/* Navigation Links */}
        <nav
          aria-label="Navigasi Utama"
          className="flex-1 space-y-1 overflow-y-auto px-3 py-4"
        >
          {visibleNav.map((item) => {
            const isActive = isPathActive(item.href);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`group flex items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-blue-600 ${
                  isActive
                    ? "bg-blue-50 font-semibold text-blue-700 ring-1 ring-inset ring-blue-200"
                    : "text-slate-700 hover:bg-slate-100/80 hover:text-slate-900"
                }`}
              >
                <span className="flex min-w-0 items-center gap-2.5">
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      isActive
                        ? "text-blue-600"
                        : "text-slate-400 group-hover:text-slate-600"
                    }`}
                    strokeWidth={isActive ? 1.75 : 1.5}
                  />
                  <span className="truncate">{item.label}</span>
                </span>

                {item.href === "/sesi" && liveSessionsCount > 0 && (
                  <span
                    title="Sesi sedang berlangsung"
                    className="flex h-2 w-2 shrink-0 rounded-full bg-emerald-500 ring-2 ring-emerald-100"
                  />
                )}
                {item.href === "/admin" && pendingApprovalsCount > 0 && (
                  <span className="inline-flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-amber-100 px-1.5 text-[10px] font-bold text-amber-800 tabular-nums">
                    {pendingApprovalsCount}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Bottom Profile & Quick Role Switcher */}
        <div className="space-y-2 border-t border-slate-200/80 bg-slate-50/70 p-3">
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => setIdCardOpen(true)}
              className="flex cursor-pointer items-center justify-center gap-1 rounded-xl border border-blue-200 bg-blue-50/70 px-2 py-1.5 text-[11px] font-semibold text-blue-700 transition hover:bg-blue-100"
            >
              <IdCard className="h-3.5 w-3.5" />
              <span>ID Digital</span>
            </button>
            <Link
              href="/beranda"
              className="flex items-center justify-center gap-1 rounded-xl border border-slate-200 bg-white px-2 py-1.5 text-[11px] font-semibold text-slate-600 transition hover:border-blue-200 hover:text-blue-700"
            >
              <Globe className="h-3.5 w-3.5" />
              <span>Beranda</span>
            </Link>
          </div>

          <div className="relative">
            <button
              type="button"
              onClick={() => setRoleSwitcherOpen((v) => !v)}
              className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl border border-slate-200 bg-white p-2.5 text-left transition hover:border-blue-300"
            >
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-700 to-cyan-600 text-xs font-bold text-white">
                {getInitials(currentUser.nama_lengkap)}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-semibold text-slate-900">
                  {currentUser.nama_lengkap}
                </p>
                <div className="mt-0.5 flex items-center gap-1.5">
                  <span
                    className={`inline-flex rounded px-1.5 py-0.5 text-[10px] font-medium ${ROLE_BADGE_CLASSES[currentUser.role]}`}
                  >
                    {ROLE_SHORT_LABELS[currentUser.role]}
                  </span>
                </div>
              </div>
              <ChevronDown
                className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${
                  roleSwitcherOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {roleSwitcherOpen && (
              <div className="absolute bottom-full left-0 right-0 z-40 mb-2 max-h-72 overflow-y-auto rounded-xl border border-slate-200 bg-white p-2 shadow-xl">
                <p className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  Ganti Peran RBAC Demo
                </p>
                <div className="mt-1 space-y-1">
                  {data.users.map((u) => {
                    const selected = u.id === currentUser.id;
                    return (
                      <button
                        key={u.id}
                        type="button"
                        onClick={() => {
                          loginAsUser(u.id);
                          setRoleSwitcherOpen(false);
                        }}
                        className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-left text-[11px] transition ${
                          selected
                            ? "bg-blue-50 font-semibold text-blue-700"
                            : "text-slate-700 hover:bg-slate-100"
                        }`}
                      >
                        <span className="truncate">{u.nama_lengkap}</span>
                        <span className="shrink-0 text-[10px] text-slate-500">
                          {ROLE_SHORT_LABELS[u.role]}
                        </span>
                      </button>
                    );
                  })}
                </div>
                <div className="mt-2 flex items-center gap-1 border-t border-slate-100 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      resetDemoData();
                      setRoleSwitcherOpen(false);
                    }}
                    className="flex flex-1 cursor-pointer items-center justify-center gap-1 rounded-lg px-2 py-1.5 text-[11px] font-medium text-slate-600 hover:bg-slate-100"
                  >
                    <RotateCcw className="h-3 w-3" />
                    <span>Reset Demo</span>
                  </button>
                  <button
                    type="button"
                    onClick={logout}
                    className="flex flex-1 cursor-pointer items-center justify-center gap-1 rounded-lg px-2 py-1.5 text-[11px] font-medium text-rose-600 hover:bg-rose-50"
                  >
                    <LogOut className="h-3 w-3" />
                    <span>Keluar</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </aside>

      {/* Mobile Top Header (< lg) */}
      <header className="sticky top-0 left-0 right-0 z-30 flex w-full max-w-full items-center justify-between gap-2 border-b border-slate-200/90 bg-white/95 px-3 py-2 backdrop-blur-md lg:hidden">
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            aria-expanded={mobileMenuOpen}
            aria-label="Buka menu navigasi samping"
            className="flex min-h-[44px] min-w-[44px] shrink-0 cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-800 transition hover:bg-slate-100"
          >
            <Menu className="h-5 w-5" />
          </button>

          <Link href="/" className="flex min-w-0 flex-1 items-center gap-2">
            <DiskominfoLogo size="sm" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-bold leading-tight text-slate-900">
                {activeNav.shortLabel}
              </p>
              <p className="truncate text-[10px] text-slate-500">
                Kombel Diskominfo Kupang
              </p>
            </div>
          </Link>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          {!isOnline && (
            <span
              title="Mode Offline"
              className="inline-flex min-h-[36px] items-center gap-1 rounded-xl border border-amber-200 bg-amber-50 px-2 py-1 text-[10px] font-bold text-amber-800"
            >
              <WifiOff className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Offline</span>
            </span>
          )}
          <button
            type="button"
            onClick={() => setIdCardOpen(true)}
            aria-label="Buka Kartu ID Digital"
            className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700 transition hover:bg-blue-100"
          >
            <IdCard className="h-4 w-4" />
            <span className="hidden xs:inline sm:inline">ID Digital</span>
          </button>
        </div>
      </header>

      {/* Mobile Slide-Over Drawer Sidebar (< lg) */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 flex bg-slate-900/45 backdrop-blur-[2px] lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Menu navigasi Kombel Diskominfo Kupang"
          onClick={(e) => {
            if (e.target === e.currentTarget) setMobileMenuOpen(false);
          }}
        >
          <aside className="animate-slide-in-left flex h-full w-[300px] max-w-[85vw] flex-col bg-white shadow-2xl">
            {/* Drawer Header with Blue Gradient */}
            <div className="flex items-center justify-between gap-2 bg-gradient-to-br from-blue-700 via-blue-600 to-cyan-600 px-4 py-4 text-white">
              <div className="flex min-w-0 items-center gap-2.5">
                <DiskominfoLogo size="md" framed />
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold leading-tight">
                    Kombel Diskominfo
                  </p>
                  <p className="truncate text-[11px] text-blue-100">
                    Kabupaten Kupang • WITA
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Tutup menu navigasi"
                className="flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-xl text-white/90 hover:bg-white/15"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Drawer Navigation Links */}
            <nav
              aria-label="Navigasi Seluler"
              className="flex-1 space-y-1 overflow-y-auto px-3 py-3"
            >
              {visibleNav.map((item) => {
                const isActive = isPathActive(item.href);
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex min-h-[44px] items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-xs font-medium transition ${
                      isActive
                        ? "bg-blue-50 font-semibold text-blue-700 ring-1 ring-inset ring-blue-200"
                        : "text-slate-700 hover:bg-slate-100"
                    }`}
                  >
                    <span className="flex min-w-0 items-center gap-2.5">
                      <Icon
                        className={`h-4 w-4 shrink-0 ${
                          isActive ? "text-blue-600" : "text-slate-400"
                        }`}
                      />
                      <span className="truncate">{item.label}</span>
                    </span>
                    {item.href === "/admin" && pendingApprovalsCount > 0 && (
                      <span className="inline-flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-amber-100 px-1.5 text-[10px] font-bold text-amber-800 tabular-nums">
                        {pendingApprovalsCount}
                      </span>
                    )}
                  </Link>
                );
              })}

              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setQrScannerOpen(true);
                }}
                className="mt-2 flex min-h-[44px] w-full cursor-pointer items-center gap-2.5 rounded-xl bg-gradient-to-r from-blue-700 via-blue-600 to-cyan-600 px-3 py-2.5 text-xs font-semibold text-white shadow-xs"
              >
                <QrCode className="h-4 w-4 shrink-0" />
                <span>Scan QR Presensi Sesi</span>
              </button>
            </nav>

            {/* Drawer Footer Profile & Quick Controls */}
            <div className="space-y-2.5 border-t border-slate-200 bg-slate-50/80 p-3.5 pb-safe">
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    setIdCardOpen(true);
                  }}
                  className="flex min-h-[44px] cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50 px-2.5 py-2 text-xs font-semibold text-blue-700"
                >
                  <IdCard className="h-4 w-4" />
                  <span>ID Digital</span>
                </button>
                <Link
                  href="/beranda"
                  className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs font-semibold text-slate-700"
                >
                  <Globe className="h-4 w-4" />
                  <span>Beranda</span>
                </Link>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-2.5">
                <p className="truncate text-xs font-semibold text-slate-900">
                  {currentUser.nama_lengkap}
                </p>
                <p className="truncate text-[10px] text-slate-500">
                  {ROLE_SHORT_LABELS[currentUser.role]} •{" "}
                  {currentUser.bidang_unit_kerja}
                </p>
                <label className="mt-2 block text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  Ganti Akun / Peran Demo
                </label>
                <select
                  value={currentUser.id}
                  onChange={(e) => {
                    loginAsUser(e.target.value);
                    setMobileMenuOpen(false);
                  }}
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs text-slate-800"
                >
                  {data.users.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.nama_lengkap} ({ROLE_SHORT_LABELS[u.role]})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    resetDemoData();
                    setMobileMenuOpen(false);
                  }}
                  className="flex min-h-[44px] cursor-pointer items-center justify-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs font-semibold text-slate-700"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Reset Demo</span>
                </button>
                <button
                  type="button"
                  onClick={logout}
                  className="flex min-h-[44px] cursor-pointer items-center justify-center gap-1 rounded-xl bg-rose-50 px-2.5 py-2 text-xs font-semibold text-rose-700"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>Keluar</span>
                </button>
              </div>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area offset by 300px sidebar on desktop */}
      <div className="w-full max-w-full min-w-0 overflow-x-hidden lg:pl-[300px]">
        {(!isOnline || offlineQrQueue.length > 0) && (
          <div className="w-full max-w-full border-b border-amber-200 bg-amber-50 px-4 py-2 text-xs text-amber-900 sm:px-6 lg:px-8">
            <div className="mx-auto flex w-full max-w-[1600px] min-w-0 flex-wrap items-center justify-between gap-2">
              <div className="flex min-w-0 flex-1 items-center gap-2">
                <CloudOff className="h-4 w-4 shrink-0 text-amber-700" />
                <span className="min-w-0 break-words">
                  {!isOnline
                    ? "Anda sedang offline. Bank Pengetahuan tersimpan tetap dapat dibuka & Scan QR masuk antrean lokal."
                    : `${offlineQrQueue.length} presensi QR offline menunggu sinkronisasi.`}
                </span>
              </div>
              {isOnline && offlineQrQueue.length > 0 && (
                <button
                  type="button"
                  onClick={() => syncOfflineQrQueue()}
                  className="inline-flex min-h-[36px] shrink-0 cursor-pointer items-center gap-1.5 rounded-lg bg-amber-600 px-3 py-1 text-[11px] font-semibold text-white hover:bg-amber-700"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  <span>Sinkronkan Sekarang</span>
                </button>
              )}
            </div>
          </div>
        )}

        <main className="mx-auto w-full max-w-[1600px] min-w-0 overflow-x-hidden px-3.5 py-4 pb-24 sm:px-6 md:pb-7 lg:px-8 lg:py-7">
          {children}
        </main>
      </div>

      {/* Mobile Fixed Bottom Navigation Bar (< md) */}
      <nav
        aria-label="Navigasi Cepat Bawah"
        className="pb-safe fixed inset-x-0 bottom-0 z-30 border-t border-slate-200/90 bg-white/95 backdrop-blur-md md:hidden"
      >
        <div className="mx-auto grid max-w-lg grid-cols-5 items-center px-1 pt-1">
          <Link
            href="/"
            className={`flex min-h-[48px] flex-col items-center justify-center gap-0.5 rounded-xl px-1 text-[10px] transition ${
              isPathActive("/")
                ? "font-semibold text-blue-700"
                : "font-medium text-slate-500 hover:text-slate-900"
            }`}
          >
            <LayoutDashboard className="h-4 w-4" strokeWidth={isPathActive("/") ? 2 : 1.6} />
            <span>Beranda</span>
          </Link>

          <Link
            href="/kelompok"
            className={`flex min-h-[48px] flex-col items-center justify-center gap-0.5 rounded-xl px-1 text-[10px] transition ${
              isPathActive("/kelompok")
                ? "font-semibold text-blue-700"
                : "font-medium text-slate-500 hover:text-slate-900"
            }`}
          >
            <FolderKanban
              className="h-4 w-4"
              strokeWidth={isPathActive("/kelompok") ? 2 : 1.6}
            />
            <span>Kelompok</span>
          </Link>

          <button
            type="button"
            onClick={() => setQrScannerOpen(true)}
            aria-label="Scan QR Presensi"
            className="-mt-4 flex min-h-[52px] cursor-pointer flex-col items-center justify-center gap-0.5"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-700 via-blue-600 to-cyan-600 text-white shadow-lg ring-4 ring-white">
              <QrCode className="h-5 w-5" />
            </span>
            <span className="text-[10px] font-bold text-blue-700">Scan QR</span>
          </button>

          <Link
            href="/forum"
            className={`flex min-h-[48px] flex-col items-center justify-center gap-0.5 rounded-xl px-1 text-[10px] transition ${
              isPathActive("/forum")
                ? "font-semibold text-blue-700"
                : "font-medium text-slate-500 hover:text-slate-900"
            }`}
          >
            <MessageSquare
              className="h-4 w-4"
              strokeWidth={isPathActive("/forum") ? 2 : 1.6}
            />
            <span>Forum</span>
          </Link>

          <Link
            href="/sertifikat"
            className={`flex min-h-[48px] flex-col items-center justify-center gap-0.5 rounded-xl px-1 text-[10px] transition ${
              isPathActive("/sertifikat")
                ? "font-semibold text-blue-700"
                : "font-medium text-slate-500 hover:text-slate-900"
            }`}
          >
            <Award
              className="h-4 w-4"
              strokeWidth={isPathActive("/sertifikat") ? 2 : 1.6}
            />
            <span>Sertifikat</span>
          </Link>
        </div>
      </nav>

      <ToastContainer />
      <DigitalIdCardModal
        open={idCardOpen}
        onClose={() => setIdCardOpen(false)}
      />
      <ParticipantQrScannerModal
        open={qrScannerOpen}
        onClose={() => setQrScannerOpen(false)}
      />
    </div>
  );
}
