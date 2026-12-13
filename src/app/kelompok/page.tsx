"use client";

import React, { useMemo, useState } from "react";
import {
  Check,
  FolderPlus,
  Search,
  UserCheck,
  UserMinus,
  UserPlus,
  Users,
} from "lucide-react";
import { useKombelStore } from "@/lib/store";
import {
  APPROVAL_CLASSES,
  APPROVAL_LABELS,
  formatDateWita,
  getInitials,
  PERAN_KOMBEL_LABELS,
} from "@/lib/format";
import { Modal } from "@/components/ui/Modal";
import type { KombelGroup, PeranKombel } from "@/types/database";

export default function KelompokPage() {
  const {
    data,
    currentUser,
    isSuperadmin,
    canAccessAdmin,
    joinGroup,
    leaveGroup,
    proposeGroup,
    updateMemberRole,
  } = useKombelStore();

  const [search, setSearch] = useState("");
  const [bidangFilter, setBidangFilter] = useState("SEMUA");
  const [statusFilter, setStatusFilter] = useState<"SEMUA" | "AKTIF" | "MENUNGGU" | "ARSIP">("AKTIF");

  const [createOpen, setCreateOpen] = useState(false);
  const [kodeKombel, setKodeKombel] = useState("KBL-AI-06");
  const [namaKombel, setNamaKombel] = useState("");
  const [bidangFokus, setBidangFokus] = useState(
    data.master_bidang[2]?.nama_bidang ?? "Bidang E-Government / Aptika"
  );
  const [kuotaMaksimal, setKuotaMaksimal] = useState(40);
  const [deskripsi, setDeskripsi] = useState("");

  const [detailGroup, setDetailGroup] = useState<KombelGroup | null>(null);

  const filteredGroups = useMemo(() => {
    const q = search.trim().toLowerCase();
    return data.kombel_groups.filter((g) => {
      if (bidangFilter !== "SEMUA" && g.bidang_fokus !== bidangFilter) {
        return false;
      }
      if (statusFilter === "AKTIF") {
        if (!(g.status === "AKTIF" && g.approval_status === "DISETUJUI")) {
          return false;
        }
      } else if (statusFilter === "MENUNGGU") {
        if (g.approval_status !== "MENUNGGU") return false;
      } else if (statusFilter === "ARSIP") {
        if (g.status !== "ARSIP") return false;
      }
      if (!q) return true;
      return (
        g.nama_kombel.toLowerCase().includes(q) ||
        g.kode_kombel.toLowerCase().includes(q) ||
        g.deskripsi.toLowerCase().includes(q) ||
        g.bidang_fokus.toLowerCase().includes(q)
      );
    });
  }, [bidangFilter, data.kombel_groups, search, statusFilter]);

  const handleProposeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!namaKombel.trim() || !deskripsi.trim()) return;
    proposeGroup({
      kode_kombel: kodeKombel || `KBL-${Date.now().toString().slice(-4)}`,
      nama_kombel: namaKombel,
      deskripsi,
      bidang_fokus: bidangFokus,
      kuota_maksimal: kuotaMaksimal,
    });
    setNamaKombel("");
    setDeskripsi("");
    setCreateOpen(false);
  };

  const detailMembers = useMemo(() => {
    if (!detailGroup) return [];
    return data.kombel_members
      .filter((m) => m.kombel_id === detailGroup.id)
      .map((m) => ({
        member: m,
        user: data.users.find((u) => u.id === m.user_id),
      }))
      .filter((item) => Boolean(item.user));
  }, [data.kombel_members, data.users, detailGroup]);

  return (
    <div className="w-full max-w-full min-w-0 space-y-5 overflow-x-hidden">
      {/* Header */}
      <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
            Direktori Kelompok Kombel
          </h1>
          <p className="mt-0.5 text-xs text-slate-500">
            Bergabung ke komunitas praktisi sesuai tugas fungsi atau usulkan
            kelompok baru.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-700 via-blue-600 to-cyan-600 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:opacity-95 sm:min-h-0"
        >
          <FolderPlus className="h-4 w-4" />
          <span>
            {isSuperadmin ? "Buat Kelompok Kombel" : "Usulkan Kelompok Baru"}
          </span>
        </button>
      </header>

      {/* Filter Bar */}
      <section className="flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs lg:flex-row lg:items-center lg:justify-between">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama kelompok, kode, atau topik..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-xs text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Filter bidang"
            value={bidangFilter}
            onChange={(e) => setBidangFilter(e.target.value)}
            className="min-h-[44px] w-full cursor-pointer rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 focus:border-blue-600 focus:outline-none sm:min-h-0 sm:w-auto"
          >
            <option value="SEMUA">Semua Bidang</option>
            {data.master_bidang.map((b) => (
              <option key={b.id} value={b.nama_bidang}>
                {b.nama_bidang}
              </option>
            ))}
          </select>

          <div className="flex w-full flex-wrap rounded-xl bg-slate-100 p-1 text-[11px] font-medium sm:inline-flex sm:w-auto">
            {(
              [
                { key: "AKTIF", label: "Aktif" },
                { key: "MENUNGGU", label: "Menunggu Approval" },
                { key: "ARSIP", label: "Arsip" },
                { key: "SEMUA", label: "Semua" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setStatusFilter(tab.key)}
                className={`cursor-pointer rounded-lg px-2.5 py-1 transition ${
                  statusFilter === tab.key
                    ? "bg-white font-semibold text-blue-700 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Cards Grid */}
      {filteredGroups.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <p className="text-sm font-semibold text-slate-800">
            Tidak ada kelompok Kombel yang sesuai filter
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Ubah kata kunci pencarian atau pilih tab status lainnya.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredGroups.map((group) => {
            const members = data.kombel_members.filter(
              (m) => m.kombel_id === group.id
            );
            const myMembership = members.find(
              (m) => m.user_id === currentUser?.id
            );
            const coordinatorMember = members.find(
              (m) => m.peran_kombel === "KOORDINATOR"
            );
            const coordinator = data.users.find(
              (u) => u.id === (coordinatorMember?.user_id ?? group.created_by)
            );
            const sessionsCount = data.kombel_sessions.filter(
              (s) => s.kombel_id === group.id
            ).length;
            const fillPct = Math.min(
              100,
              Math.round((members.length / group.kuota_maksimal) * 100)
            );

            return (
              <article
                key={group.id}
                className="box-border flex w-full max-w-full min-w-0 flex-col justify-between overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs transition hover:border-blue-300"
              >
                {/* Top subtle gradient banner */}
                <div className="min-w-0">
                  <div className="h-2 w-full bg-gradient-to-r from-blue-700 via-blue-600 to-cyan-600" />
                  <div className="p-4 sm:p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[11px] font-semibold text-slate-700">
                        {group.kode_kombel}
                      </span>
                      <span
                        className={`inline-flex rounded-md px-2 py-0.5 text-[10px] font-semibold ${
                          APPROVAL_CLASSES[group.approval_status]
                        }`}
                      >
                        {group.status === "ARSIP"
                          ? "Diarsipkan"
                          : APPROVAL_LABELS[group.approval_status]}
                      </span>
                    </div>

                    <h2 className="mt-3 min-w-0 break-words text-base font-bold leading-snug text-slate-900">
                      {group.nama_kombel}
                    </h2>
                    <p className="mt-1 min-w-0 break-words text-[11px] font-semibold text-blue-700">
                      {group.bidang_fokus}
                    </p>
                    <p className="mt-2 line-clamp-3 min-w-0 break-words text-xs leading-relaxed text-slate-600">
                      {group.deskripsi}
                    </p>
                  </div>
                </div>

                <div className="border-t border-slate-100 bg-slate-50/60 px-5 py-4">
                  {/* Quota & Stats */}
                  <div className="flex items-center justify-between text-[11px] text-slate-600 tabular-nums">
                    <span className="inline-flex items-center gap-1.5 font-medium">
                      <Users className="h-3.5 w-3.5 text-blue-600" />
                      {members.length} / {group.kuota_maksimal} anggota
                    </span>
                    <span>{sessionsCount} sesi belajar</span>
                  </div>
                  <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-blue-600 to-cyan-500"
                      style={{ width: `${fillPct}%` }}
                    />
                  </div>

                  {coordinator && (
                    <div className="mt-3 flex items-center gap-2 text-[11px] text-slate-600">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blue-100 text-[10px] font-bold text-blue-700">
                        {getInitials(coordinator.nama_lengkap)}
                      </span>
                      <span className="truncate">
                        Koordinator:{" "}
                        <strong className="font-semibold text-slate-800">
                          {coordinator.nama_lengkap}
                        </strong>
                      </span>
                    </div>
                  )}

                  {/* Actions */}
                  <div className="mt-4 flex items-center gap-2">
                    {group.approval_status === "DISETUJUI" &&
                    group.status === "AKTIF" ? (
                      myMembership ? (
                        <>
                          <span className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200">
                            <Check className="h-3.5 w-3.5" />
                            <span>
                              Terdaftar (
                              {PERAN_KOMBEL_LABELS[myMembership.peran_kombel]})
                            </span>
                          </span>
                          {myMembership.peran_kombel !== "KOORDINATOR" && (
                            <button
                              type="button"
                              onClick={() => leaveGroup(group.id)}
                              title="Keluar dari kelompok"
                              className="cursor-pointer rounded-xl border border-slate-200 bg-white p-2 text-slate-500 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                            >
                              <UserMinus className="h-4 w-4" />
                            </button>
                          )}
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() => joinGroup(group.id)}
                          className="inline-flex min-h-[44px] flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-blue-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-blue-700 sm:min-h-0"
                        >
                          <UserPlus className="h-3.5 w-3.5" />
                          <span>Gabung Kelompok</span>
                        </button>
                      )
                    ) : (
                      <span className="flex-1 rounded-xl bg-slate-100 px-3 py-2 text-center text-xs font-medium text-slate-500">
                        Menunggu persetujuan
                      </span>
                    )}

                    <button
                      type="button"
                      onClick={() => setDetailGroup(group)}
                      className="min-h-[44px] cursor-pointer rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 sm:min-h-0"
                    >
                      Anggota
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Modal Propose / Create Group */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title={
          isSuperadmin
            ? "Buat Kelompok Kombel Baru"
            : "Usulkan Pembentukan Kombel Baru"
        }
        subtitle="Usulan non-Superadmin akan masuk antrean verifikasi Superadmin Diskominfo."
      >
        <form onSubmit={handleProposeSubmit} className="space-y-3.5">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-slate-700">
                Kode Kombel
              </label>
              <input
                type="text"
                required
                value={kodeKombel}
                onChange={(e) => setKodeKombel(e.target.value)}
                placeholder="KBL-DATA-06"
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 font-mono text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700">
                Kuota Maksimal Anggota
              </label>
              <input
                type="number"
                min={5}
                max={200}
                value={kuotaMaksimal}
                onChange={(e) => setKuotaMaksimal(Number(e.target.value))}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700">
              Nama Kelompok Kombel
            </label>
            <input
              type="text"
              required
              value={namaKombel}
              onChange={(e) => setNamaKombel(e.target.value)}
              placeholder="Misal: Kombel Kecerdasan Artifisial & Otomasi Layanan OPD"
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700">
              Bidang Fokus Diskominfo
            </label>
            <select
              value={bidangFokus}
              onChange={(e) => setBidangFokus(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
            >
              {data.master_bidang.map((b) => (
                <option key={b.id} value={b.nama_bidang}>
                  {b.nama_bidang}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700">
              Deskripsi & Tujuan Pembelajaran
            </label>
            <textarea
              required
              rows={3}
              value={deskripsi}
              onChange={(e) => setDeskripsi(e.target.value)}
              placeholder="Jelaskan ruang lingkup kompetensi dan target kolaborasi kelompok..."
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-2 border-t border-slate-100 pt-3">
            <button
              type="button"
              onClick={() => setCreateOpen(false)}
              className="cursor-pointer rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Batal
            </button>
            <button
              type="submit"
              className="cursor-pointer rounded-xl bg-gradient-to-r from-blue-700 via-blue-600 to-cyan-600 px-4 py-2 text-xs font-semibold text-white"
            >
              {isSuperadmin ? "Simpan & Aktifkan" : "Kirim Usulan"}
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal Members List */}
      <Modal
        open={Boolean(detailGroup)}
        onClose={() => setDetailGroup(null)}
        title={detailGroup?.nama_kombel ?? "Anggota Kelompok"}
        subtitle={`${detailGroup?.kode_kombel ?? ""} • ${detailMembers.length} anggota terdaftar`}
      >
        <div className="space-y-2.5">
          {detailMembers.map(({ member, user }) => {
            if (!user) return null;
            return (
              <div
                key={member.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50/70 p-3"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-600 text-xs font-bold text-white">
                    {getInitials(user.nama_lengkap)}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-slate-900">
                      {user.nama_lengkap}
                    </p>
                    <p className="truncate text-[11px] text-slate-500">
                      {user.jabatan} • Gabung {formatDateWita(member.joined_at)}
                    </p>
                  </div>
                </div>

                {canAccessAdmin ? (
                  <select
                    aria-label={`Ubah peran ${user.nama_lengkap}`}
                    value={member.peran_kombel}
                    onChange={(e) =>
                      updateMemberRole(
                        member.id,
                        e.target.value as PeranKombel
                      )
                    }
                    className="cursor-pointer rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700"
                  >
                    <option value="KOORDINATOR">Koordinator</option>
                    <option value="NOTULIS">Notulis</option>
                    <option value="ANGGOTA">Anggota</option>
                  </select>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-700">
                    <UserCheck className="h-3 w-3" />
                    {PERAN_KOMBEL_LABELS[member.peran_kombel]}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </Modal>
    </div>
  );
}
