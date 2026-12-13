"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  Building2,
  KeyRound,
  ShieldCheck,
  Users,
} from "lucide-react";
import { useKombelStore } from "@/lib/store";
import { getInitials, ROLE_BADGE_CLASSES, ROLE_LABELS } from "@/lib/format";
import { DiskominfoLogo } from "@/components/ui/DiskominfoLogo";

export function AuthGate({ redirectTo = "/" }: { redirectTo?: string }) {
  const router = useRouter();
  const { data, loginAsUser, loginWithCredentials } = useKombelStore();
  const [identifier, setIdentifier] = useState("melkianus.taneo@kupangkab.go.id");

  const demoAccounts = [
    data.users.find((u) => u.role === "SUPERADMIN_DISKOMINFO"),
    data.users.find((u) => u.role === "KOORDINATOR_KOMBEL"),
    data.users.find((u) => u.role === "NOTULIS_ADMINISTRATOR"),
    data.users.find((u) => u.role === "ANGGOTA_KOMBEL"),
  ].filter(Boolean);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const ok = loginWithCredentials(identifier);
    if (ok && redirectTo) {
      router.push(redirectTo);
    }
  };

  const handleQuickLogin = (userId: string) => {
    loginAsUser(userId);
    if (redirectTo) {
      router.push(redirectTo);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-8 sm:flex sm:items-center sm:justify-center">
      <div className="mx-auto w-full max-w-5xl space-y-4">
        <div>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 transition hover:text-blue-800"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Kembali ke Beranda Publik</span>
          </Link>
        </div>

        <div className="grid w-full overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl lg:grid-cols-12">
          {/* Left Gradient Brand Panel */}
          <div className="flex flex-col justify-between bg-gradient-to-br from-blue-800 via-blue-600 to-cyan-600 p-6 text-white lg:col-span-5 lg:p-8">
            <div>
              <div className="flex items-center gap-3">
                <DiskominfoLogo size="xl" framed />
                <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-medium backdrop-blur-sm">
                  <Building2 className="h-3.5 w-3.5" />
                  <span>Diskominfo Kab. Kupang</span>
                </div>
              </div>
              <h1 className="mt-5 text-2xl font-bold leading-tight tracking-tight">
                Kombel Diskominfo Kupang
              </h1>
              <p className="mt-2 text-xs leading-relaxed text-blue-100">
                Platform kolaborasi Komunitas Belajar (CoP) ASN & Non-ASN Dinas
                Komunikasi dan Informatika Kabupaten Kupang.
              </p>
            </div>

            <div className="mt-8 space-y-3 border-t border-white/20 pt-5 text-xs">
              <div className="flex items-center gap-2.5">
                <Users className="h-4 w-4 shrink-0 text-cyan-200" />
                <span>Kelompok Belajar per Bidang & Sharing Session</span>
              </div>
              <div className="flex items-center gap-2.5">
                <BookOpen className="h-4 w-4 shrink-0 text-cyan-200" />
                <span>Knowledge Capture & Forum Teknis Harian</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Award className="h-4 w-4 shrink-0 text-cyan-200" />
                <span>Rekap Jam Pelajaran (JP) & Sertifikat TTE QR</span>
              </div>
            </div>
          </div>

          {/* Right Login Form & Role Switcher */}
          <div className="p-6 lg:col-span-7 lg:p-8">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-blue-600">
              <ShieldCheck className="h-4 w-4" />
              <span>Akses RBAC Portal Kombel</span>
            </div>
            <h2 className="mt-1 text-lg font-bold text-slate-900">
              Masuk ke Ruang Belajar Diskominfo
            </h2>

            <form onSubmit={handleSubmit} className="mt-4 space-y-3">
              <div>
                <label
                  htmlFor="login-identifier"
                  className="block text-xs font-medium text-slate-700"
                >
                  Email Kedinasan atau NIP / NIK
                </label>
                <div className="mt-1 flex flex-col gap-2 sm:flex-row">
                  <div className="relative flex-1">
                    <KeyRound className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      id="login-identifier"
                      type="text"
                      value={identifier}
                      onChange={(e) => setIdentifier(e.target.value)}
                      placeholder="nama@kupangkab.go.id atau 1978..."
                      className="w-full rounded-xl border border-slate-300 bg-white py-2 pl-9 pr-3 text-xs text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                    />
                  </div>
                  <button
                    type="submit"
                    className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-700 via-blue-600 to-cyan-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:opacity-95"
                  >
                    <span>Masuk</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </form>

            <div className="mt-6 border-t border-slate-200 pt-5">
              <p className="text-xs font-semibold text-slate-700">
                Masuk Cepat Akun Demo (4 Peran RBAC):
              </p>
              <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                {demoAccounts.map((user) => {
                  if (!user) return null;
                  return (
                    <button
                      key={user.id}
                      type="button"
                      onClick={() => handleQuickLogin(user.id)}
                      className="flex cursor-pointer items-center gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-left transition hover:border-blue-300 hover:bg-blue-50/50 focus-visible:outline-2 focus-visible:outline-blue-600"
                    >
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-700 to-cyan-600 text-xs font-bold text-white">
                        {getInitials(user.nama_lengkap)}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-semibold text-slate-900">
                          {user.nama_lengkap}
                        </p>
                        <span
                          className={`mt-1 inline-flex rounded-md px-1.5 py-0.5 text-[10px] font-medium ${ROLE_BADGE_CLASSES[user.role]}`}
                        >
                          {ROLE_LABELS[user.role]}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
