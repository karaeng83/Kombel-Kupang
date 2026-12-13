"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Award,
  BookOpen,
  CalendarClock,
  ChevronDown,
  FolderKanban,
  Globe,
  IdCard,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  RotateCcw,
  ShieldCheck,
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
  } = useKombelStore();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [roleSwitcherOpen, setRoleSwitcherOpen] = useState(false);
  const [idCardOpen, setIdCardOpen] = useState(false);

  const isPublicLayoutRoute =
    pathname.startsWith("/verifikasi") ||
    pathname.startsWith("/beranda") ||
    pathname.startsWith("/login") ||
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

  // Public routes (Landing Page on `/` when unauthenticated, `/beranda`, `/login`, `/verifikasi/*`)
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

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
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
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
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
        <div className="border-t border-slate-200/80 bg-slate-50/70 p-3 space-y-2">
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
      <header className="sticky top-0 z-30 flex items-center justify-between gap-2 border-b border-slate-200 bg-white px-3 py-2.5 lg:hidden">
        <div className="flex min-w-0 items-center gap-2.5">
          <DiskominfoLogo size="md" />
          <div className="min-w-0">
            <p className="truncate text-xs font-bold text-slate-900">
              {activeNav.shortLabel}
            </p>
            <p className="truncate text-[10px] text-slate-500">
              Kombel Diskominfo Kupang
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setMobileMenuOpen((v) => !v)}
          aria-expanded={mobileMenuOpen}
          aria-label="Buka menu navigasi"
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-100"
        >
          {mobileMenuOpen ? (
            <X className="h-4 w-4" />
          ) : (
            <Menu className="h-4 w-4" />
          )}
          <span>Menu</span>
        </button>
      </header>

      {/* Mobile 3-column Menu Grid Popover */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/40 pt-14 backdrop-blur-[2px] lg:hidden"
          onClick={(e) => {
            if (e.target === e.currentTarget) setMobileMenuOpen(false);
          }}
        >
          <div className="mx-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xl">
            <div className="grid grid-cols-3 gap-2">
              {visibleNav.map((item) => {
                const isActive =
                  item.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(item.href);
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex flex-col items-center justify-center gap-1.5 rounded-xl p-2.5 text-center text-[11px] font-medium transition ${
                      isActive
                        ? "bg-blue-50 font-semibold text-blue-700 ring-1 ring-blue-200"
                        : "bg-slate-50 text-slate-700 hover:bg-slate-100"
                    }`}
                  >
                    <Icon className="h-4 w-4" strokeWidth={1.6} />
                    <span className="line-clamp-2 leading-tight">
                      {item.shortLabel}
                    </span>
                  </Link>
                );
              })}
            </div>

            <div className="mt-4 border-t border-slate-200 pt-3">
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-slate-900">
                    {currentUser.nama_lengkap}
                  </p>
                  <p className="text-[10px] text-slate-500">
                    {ROLE_SHORT_LABELS[currentUser.role]} •{" "}
                    {currentUser.bidang_unit_kerja}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={logout}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-rose-50 px-2.5 py-1.5 text-[11px] font-semibold text-rose-700"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>Keluar</span>
                </button>
              </div>
              <label className="mt-2.5 block text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Ganti Akun / Peran Demo
              </label>
              <select
                value={currentUser.id}
                onChange={(e) => {
                  loginAsUser(e.target.value);
                  setMobileMenuOpen(false);
                }}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-800"
              >
                {data.users.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.nama_lengkap} ({ROLE_SHORT_LABELS[u.role]})
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Area offset by 300px sidebar on desktop */}
      <div className="lg:pl-[300px]">
        <main className="mx-auto w-full max-w-[1600px] px-4 py-5 sm:px-6 lg:px-8 lg:py-7">
          {children}
        </main>
      </div>

      <ToastContainer />
      <DigitalIdCardModal
        open={idCardOpen}
        onClose={() => setIdCardOpen(false)}
      />
    </div>
  );
}
