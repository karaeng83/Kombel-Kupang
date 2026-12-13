"use client";

import React from "react";
import Link from "next/link";
import { Building2, ExternalLink, Globe, Mail, MapPin, Phone } from "lucide-react";
import { DiskominfoLogo } from "@/components/ui/DiskominfoLogo";

export function PublicFooter() {
  return (
    <footer className="mt-10 border-t border-slate-200 bg-white text-slate-700">
      <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-12">
          {/* Brand & Address */}
          <div className="lg:col-span-5">
            <div className="flex items-center gap-3">
              <DiskominfoLogo size="lg" />
              <div>
                <p className="text-sm font-bold text-slate-900">
                  Dinas Komunikasi dan Informatika Kabupaten Kupang
                </p>
                <p className="text-[11px] text-slate-500">
                  Komunitas Belajar (Community of Practice) ASN & Talenta
                  Digital
                </p>
              </div>
            </div>

            <div className="mt-4 space-y-2 text-xs text-slate-600">
              <p className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
                <span>
                  Kompleks Perkantoran Civic Center Oelamasi, Jl. Timor Raya Km.
                  36, Kabupaten Kupang, Nusa Tenggara Timur 85362
                </span>
              </p>
              <p className="flex items-center gap-2">
                <Mail className="h-4 w-4 shrink-0 text-blue-600" />
                <span>kombel.diskominfo@kupangkab.go.id</span>
              </p>
              <p className="flex items-center gap-2">
                <Phone className="h-4 w-4 shrink-0 text-blue-600" />
                <span>Sekretariat Kombel: (0380) 8561-204 • Senin–Jumat (WITA)</span>
              </p>
            </div>
          </div>

          {/* Tautan Layanan */}
          <div className="lg:col-span-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
              Menu Portal Kombel
            </h3>
            <ul className="mt-3 space-y-2 text-xs text-slate-600">
              <li>
                <a href="#tentang" className="hover:text-blue-700">
                  Tentang Kombel Diskominfo
                </a>
              </li>
              <li>
                <a href="#kelompok" className="hover:text-blue-700">
                  Kelompok Belajar Aktif
                </a>
              </li>
              <li>
                <a href="#agenda" className="hover:text-blue-700">
                  Agenda Sharing Session
                </a>
              </li>
              <li>
                <a href="#repositori" className="hover:text-blue-700">
                  Bank Pengetahuan Terbuka
                </a>
              </li>
              <li>
                <a href="#verifikasi" className="hover:text-blue-700">
                  Cek Keaslian Sertifikat
                </a>
              </li>
            </ul>
          </div>

          {/* Tautan Instansi */}
          <div className="lg:col-span-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
              Tautan Resmi Pemerintah Kabupaten Kupang
            </h3>
            <ul className="mt-3 space-y-2 text-xs text-slate-600">
              <li>
                <a
                  href="https://kupangkab.go.id"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 hover:text-blue-700"
                >
                  <Globe className="h-3.5 w-3.5 text-blue-600" />
                  <span>Portal Resmi Pemkab Kupang (kupangkab.go.id)</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              </li>
              <li>
                <a
                  href="https://diskominfo.kupangkab.go.id"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 hover:text-blue-700"
                >
                  <Building2 className="h-3.5 w-3.5 text-blue-600" />
                  <span>Website Diskominfo Kab. Kupang</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              </li>
              <li>
                <Link
                  href="/login"
                  className="inline-flex items-center gap-1.5 font-semibold text-blue-700 hover:text-blue-800"
                >
                  <span>Portal Login Pegawai & Koordinator →</span>
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-2 border-t border-slate-100 pt-5 text-[11px] text-slate-500 sm:flex-row">
          <p>
            © 2026 Dinas Komunikasi dan Informatika Kabupaten Kupang. Seluruh
            hak cipta dilindungi.
          </p>
          <p>Sistem Informasi Komunitas Belajar (CoP) • Zona Waktu WITA</p>
        </div>
      </div>
    </footer>
  );
}
