"use client";

import React, { useState } from "react";
import Link from "next/link";
import { LayoutDashboard, LogIn, Menu, QrCode, X } from "lucide-react";
import { DiskominfoLogo } from "@/components/ui/DiskominfoLogo";

interface PublicNavbarProps {
  isLoggedIn: boolean;
  onOpenVerifyModal: () => void;
}

const ANCHOR_LINKS = [
  { href: "#tentang", label: "Tentang Kombel" },
  { href: "#kelompok", label: "Kelompok Belajar" },
  { href: "#agenda", label: "Agenda Terdekat" },
  { href: "#repositori", label: "Bank Pengetahuan" },
  { href: "#verifikasi", label: "Cek Sertifikat" },
];

export function PublicNavbar({
  isLoggedIn,
  onOpenVerifyModal,
}: PublicNavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 left-0 right-0 z-40 w-full max-w-full border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex w-full max-w-[1440px] min-w-0 items-center justify-between gap-2 px-3.5 py-3 sm:gap-4 sm:px-6 lg:px-8">
        {/* Left: Official Kab. Kupang / Diskominfo Emblem + Title */}
        <Link href="/#tentang" className="flex min-w-0 flex-1 items-center gap-2.5 sm:gap-3">
          <DiskominfoLogo size="lg" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-bold leading-tight tracking-tight text-slate-900">
              Kombel Diskominfo Kupang
            </p>
            <p className="truncate text-[11px] font-medium text-slate-500">
              Community of Practice ASN & Talenta Digital
            </p>
          </div>
        </Link>

        {/* Center: Anchor Navigation */}
        <nav
          aria-label="Navigasi Beranda Publik"
          className="hidden items-center gap-1 xl:flex"
        >
          {ANCHOR_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="rounded-xl px-3 py-2 text-xs font-medium text-slate-600 transition hover:bg-blue-50 hover:text-blue-700"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Right: Action Buttons */}
        <div className="hidden items-center gap-2.5 sm:flex">
          <button
            type="button"
            onClick={onOpenVerifyModal}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:border-blue-300 hover:bg-blue-50/50 hover:text-blue-700"
          >
            <QrCode className="h-3.5 w-3.5 text-blue-600" />
            <span>Verifikasi Sertifikat</span>
          </button>

          {isLoggedIn ? (
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-700 via-blue-600 to-cyan-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:opacity-95"
            >
              <LayoutDashboard className="h-3.5 w-3.5" />
              <span>Buka Dashboard</span>
            </Link>
          ) : (
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-700 via-blue-600 to-cyan-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:opacity-95"
            >
              <LogIn className="h-3.5 w-3.5" />
              <span>Masuk / Login Pegawai</span>
            </Link>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          aria-expanded={mobileOpen}
          aria-label="Toggle menu navigasi"
          className="inline-flex min-h-[44px] min-w-[44px] shrink-0 cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-slate-50 p-2 text-slate-700 hover:bg-slate-100 sm:hidden"
        >
          {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </div>

      {/* Mobile Dropdown Drawer */}
      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-4 sm:hidden">
          <nav className="flex flex-col space-y-1">
            {ANCHOR_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-3 py-2 text-xs font-medium text-slate-700 hover:bg-blue-50 hover:text-blue-700"
              >
                {item.label}
              </a>
            ))}
          </nav>
          <div className="mt-3 flex flex-col gap-2 border-t border-slate-100 pt-3">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenVerifyModal();
              }}
              className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700"
            >
              <QrCode className="h-3.5 w-3.5 text-blue-600" />
              <span>Verifikasi Sertifikat</span>
            </button>
            <Link
              href={isLoggedIn ? "/" : "/login"}
              onClick={() => setMobileOpen(false)}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-700 via-blue-600 to-cyan-600 px-4 py-2 text-xs font-semibold text-white"
            >
              <LogIn className="h-3.5 w-3.5" />
              <span>{isLoggedIn ? "Buka Dashboard" : "Masuk / Login Pegawai"}</span>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
