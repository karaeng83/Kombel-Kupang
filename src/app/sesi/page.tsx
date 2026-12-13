"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Calendar,
  CalendarPlus,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  ClipboardCheck,
  FileSpreadsheet,
  FileText,
  IdCard,
  List,
  MapPin,
  QrCode,
  ScanBarcode,
  Send,
  UserCheck,
  Video,
} from "lucide-react";
import { useKombelStore } from "@/lib/store";
import {
  formatDateWita,
  formatJp,
  formatTimeRangeWita,
  formatTimeWita,
  METODE_PRESENSI_CLASSES,
  METODE_PRESENSI_LABELS,
  METODE_SESI_LABELS,
  STATUS_HADIR_LABELS,
  STATUS_KELULUSAN_LABELS,
  STATUS_LAPORAN_CLASSES,
  STATUS_LAPORAN_LABELS,
  STATUS_SESI_CLASSES,
  STATUS_SESI_LABELS,
} from "@/lib/format";
import {
  exportSessionAttendanceExcel,
  exportSessionAttendancePdf,
} from "@/lib/export-attendance";
import { Modal } from "@/components/ui/Modal";
import { QrProjectorModal } from "@/components/presensi/QrProjectorModal";
import { ParticipantQrScannerModal } from "@/components/presensi/ParticipantQrScannerModal";
import { DigitalIdCardModal } from "@/components/presensi/DigitalIdCardModal";
import { KioskBarcodeScannerModal } from "@/components/presensi/KioskBarcodeScannerModal";
import type {
  KombelSession,
  MetodeSesi,
  StatusHadir,
  StatusKelulusan,
  StatusSesi,
} from "@/types/database";

const WEEKDAYS = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];

export default function SesiPage() {
  const {
    data,
    currentUser,
    canCreateSessionOrRepo,
    createSession,
    updateSessionStatus,
    checkInPresensi,
    updatePresensiByManager,
    submitSessionReport,
  } = useKombelStore();

  const [viewMode, setViewMode] = useState<"LIST" | "CALENDAR">("LIST");
  const [statusFilter, setStatusFilter] = useState<"SEMUA" | StatusSesi>("SEMUA");
  const [kombelFilter, setKombelFilter] = useState("SEMUA");

  // Calendar state (default Dec 2026 to match seed sessions)
  const [calYear, setCalYear] = useState(2026);
  const [calMonth, setCalMonth] = useState(11); // 0-indexed: 11 = Desember

  // Check-in modal state
  const [checkInSession, setCheckInSession] = useState<KombelSession | null>(
    null
  );
  const [kodeInput, setKodeInput] = useState("");
  const [statusHadirInput, setStatusHadirInput] = useState<StatusHadir>("HADIR");
  const [refleksiInput, setRefleksiInput] = useState("");

  // Create session modal state
  const [createOpen, setCreateOpen] = useState(false);
  const [formKombelId, setFormKombelId] = useState(
    data.kombel_groups[0]?.id ?? ""
  );
  const [formTopik, setFormTopik] = useState("");
  const [formDeskripsi, setFormDeskripsi] = useState("");
  const [formNarasumberId, setFormNarasumberId] = useState(
    data.users[1]?.id ?? data.users[0]?.id ?? ""
  );
  const [formMetode, setFormMetode] = useState<MetodeSesi>("HYBRID");
  const [formLokasi, setFormLokasi] = useState(
    "Aula Diskominfo Kab. Kupang & Zoom"
  );
  const [formTanggal, setFormTanggal] = useState("2026-12-20");
  const [formMulaiJam, setFormMulaiJam] = useState("09:00");
  const [formSelesaiJam, setFormSelesaiJam] = useState("11:30");
  const [formBobotJp, setFormBobotJp] = useState(2.5);
  const [formKodePresensi, setFormKodePresensi] = useState("DKI-1220");

  // Manage attendance & submit report modal
  const [manageSession, setManageSession] = useState<KombelSession | null>(
    null
  );

  // Dual-mode QR & Barcode modals
  const [projectorSession, setProjectorSession] =
    useState<KombelSession | null>(null);
  const [scannerOpen, setScannerOpen] = useState(false);
  const [scannerInitialSession, setScannerInitialSession] =
    useState<KombelSession | null>(null);
  const [idCardOpen, setIdCardOpen] = useState(false);
  const [kioskSession, setKioskSession] = useState<KombelSession | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    if (params.get("scan") === "1") {
      setScannerInitialSession(null);
      setScannerOpen(true);
    }
  }, []);

  const approvedGroups = useMemo(
    () =>
      data.kombel_groups.filter(
        (g) => g.approval_status === "DISETUJUI" && g.status === "AKTIF"
      ),
    [data.kombel_groups]
  );

  const filteredSessions = useMemo(() => {
    return data.kombel_sessions
      .filter((s) => {
        if (statusFilter !== "SEMUA" && s.status_sesi !== statusFilter) {
          return false;
        }
        if (kombelFilter !== "SEMUA" && s.kombel_id !== kombelFilter) {
          return false;
        }
        return true;
      })
      .sort((a, b) => b.waktu_mulai.localeCompare(a.waktu_mulai));
  }, [data.kombel_sessions, kombelFilter, statusFilter]);

  const openCheckIn = (session: KombelSession) => {
    const existing = data.kombel_presensi.find(
      (p) => p.session_id === session.id && p.user_id === currentUser?.id
    );
    setCheckInSession(session);
    setKodeInput(session.kode_presensi);
    setStatusHadirInput(existing?.status_hadir ?? "HADIR");
    setRefleksiInput(existing?.catatan_refleksi ?? "");
  };

  const handleCheckInSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!checkInSession) return;
    const ok = checkInPresensi({
      session_id: checkInSession.id,
      kode_presensi: kodeInput,
      status_hadir: statusHadirInput,
      catatan_refleksi: refleksiInput,
    });
    if (ok) {
      setCheckInSession(null);
    }
  };

  const handleCreateSessionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTopik.trim() || !formKombelId) return;
    createSession({
      kombel_id: formKombelId,
      judul_topik: formTopik,
      deskripsi_materi: formDeskripsi,
      narasumber_id: formNarasumberId,
      metode: formMetode,
      lokasi_atau_link_meeting: formLokasi,
      waktu_mulai: `${formTanggal}T${formMulaiJam}:00+08:00`,
      waktu_selesai: `${formTanggal}T${formSelesaiJam}:00+08:00`,
      bobot_jp: formBobotJp,
      kode_presensi: formKodePresensi,
    });
    setFormTopik("");
    setFormDeskripsi("");
    setCreateOpen(false);
  };

  // Build Monday-first 6-row calendar grid
  const calendarDays = useMemo(() => {
    const firstDay = new Date(calYear, calMonth, 1);
    const startOffset = (firstDay.getDay() + 6) % 7; // Monday = 0
    const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
    const cells: Array<{ day: number | null; dateStr: string | null }> = [];
    for (let i = 0; i < startOffset; i++) {
      cells.push({ day: null, dateStr: null });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const mm = String(calMonth + 1).padStart(2, "0");
      const dd = String(d).padStart(2, "0");
      cells.push({ day: d, dateStr: `${calYear}-${mm}-${dd}` });
    }
    while (cells.length % 7 !== 0) {
      cells.push({ day: null, dateStr: null });
    }
    return cells;
  }, [calMonth, calYear]);

  const monthTitle = new Intl.DateTimeFormat("id-ID", {
    month: "long",
    year: "numeric",
  }).format(new Date(calYear, calMonth, 1));

  const stepMonth = (delta: number) => {
    const next = new Date(calYear, calMonth + delta, 1);
    setCalYear(next.getFullYear());
    setCalMonth(next.getMonth());
  };

  const managePresensiRows = useMemo(() => {
    if (!manageSession) return [];
    return data.kombel_presensi.filter(
      (p) => p.session_id === manageSession.id
    );
  }, [data.kombel_presensi, manageSession]);

  return (
    <div className="w-full max-w-full min-w-0 space-y-5 overflow-x-hidden">
      {/* Header */}
      <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
            Jadwal & Sesi Belajar
          </h1>
          <p className="mt-0.5 text-xs text-slate-500">
            Agenda Sharing Session (WITA / UTC+8), Check-In Presensi Mandiri, dan
            Refleksi Belajar.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 text-xs shadow-xs">
            <button
              type="button"
              onClick={() => setViewMode("LIST")}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition ${
                viewMode === "LIST"
                  ? "bg-blue-600 text-white"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <List className="h-3.5 w-3.5" />
              <span>Daftar</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode("CALENDAR")}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition ${
                viewMode === "CALENDAR"
                  ? "bg-blue-600 text-white"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Calendar className="h-3.5 w-3.5" />
              <span>Kalender</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              setScannerInitialSession(null);
              setScannerOpen(true);
            }}
            className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-100 sm:min-h-0"
          >
            <QrCode className="h-4 w-4" />
            <span>Scan QR Presensi</span>
          </button>

          <button
            type="button"
            onClick={() => setIdCardOpen(true)}
            className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 sm:min-h-0"
          >
            <IdCard className="h-4 w-4 text-blue-600" />
            <span>Kartu ID Digital</span>
          </button>

          {canCreateSessionOrRepo && (
            <button
              type="button"
              onClick={() => setCreateOpen(true)}
              className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-700 via-blue-600 to-cyan-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition hover:opacity-95 sm:min-h-0"
            >
              <CalendarPlus className="h-4 w-4" />
              <span>Jadwalkan Sesi</span>
            </button>
          )}
        </div>
      </header>

      {/* Filters */}
      <section className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-xs">
        <div className="flex flex-wrap items-center gap-1 rounded-xl bg-slate-100 p-1 text-[11px] font-medium">
          {(
            [
              { key: "SEMUA", label: "Semua" },
              { key: "BERLANGSUNG", label: "Berlangsung" },
              { key: "TERJADWAL", label: "Terjadwal" },
              { key: "SELESAI", label: "Selesai" },
            ] as const
          ).map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setStatusFilter(t.key)}
              className={`cursor-pointer rounded-lg px-2.5 py-1 transition ${
                statusFilter === t.key
                  ? "bg-white font-semibold text-blue-700 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <select
          aria-label="Filter kelompok Kombel"
          value={kombelFilter}
          onChange={(e) => setKombelFilter(e.target.value)}
          className="min-h-[44px] w-full max-w-full min-w-0 cursor-pointer rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 focus:border-blue-600 focus:outline-none sm:min-h-0 sm:w-auto"
        >
          <option value="SEMUA">Semua Kelompok Kombel</option>
          {approvedGroups.map((g) => (
            <option key={g.id} value={g.id}>
              {g.kode_kombel} — {g.nama_kombel}
            </option>
          ))}
        </select>
      </section>

      {/* Calendar View */}
      {viewMode === "CALENDAR" ? (
        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-bold capitalize text-slate-900">
              {monthTitle} (WITA)
            </h2>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => stepMonth(-1)}
                aria-label="Bulan sebelumnya"
                className="cursor-pointer rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-50"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => stepMonth(1)}
                aria-label="Bulan berikutnya"
                className="cursor-pointer rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-50"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="-mx-2 overflow-x-auto px-2">
            <div className="min-w-[540px]">
              <div className="grid grid-cols-7 gap-1.5 text-center text-[11px] font-semibold text-slate-500">
                {WEEKDAYS.map((w) => (
                  <div key={w} className="py-1.5">
                    {w}
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-1.5">
                {calendarDays.map((cell, idx) => {
                  if (!cell.day || !cell.dateStr) {
                    return (
                      <div
                        key={idx}
                        className="min-h-20 rounded-xl bg-slate-50/50 p-1.5"
                      />
                    );
                  }
                  const daySessions = filteredSessions.filter((s) =>
                    s.waktu_mulai.startsWith(cell.dateStr ?? "")
                  );
                  const isToday = cell.dateStr === "2026-12-13";
                  return (
                    <div
                      key={cell.dateStr}
                      className={`min-h-20 rounded-xl border p-1.5 ${
                        isToday
                          ? "border-blue-400 bg-blue-50/40"
                          : "border-slate-200/80 bg-white"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span
                          className={`text-[11px] font-semibold tabular-nums ${
                            isToday ? "text-blue-700" : "text-slate-700"
                          }`}
                        >
                          {cell.day}
                        </span>
                        {isToday && (
                          <span className="h-1.5 w-1.5 rounded-full bg-blue-600" />
                        )}
                      </div>
                      <div className="mt-1 space-y-1">
                        {daySessions.map((sesi) => (
                          <button
                            key={sesi.id}
                            type="button"
                            onClick={() => openCheckIn(sesi)}
                            className="block w-full cursor-pointer truncate rounded-md bg-blue-600 px-1.5 py-0.5 text-left text-[10px] font-medium text-white hover:bg-blue-700"
                            title={sesi.judul_topik}
                          >
                            {sesi.judul_topik}
                          </button>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>
      ) : (
        /* List View */
        <div className="space-y-3.5">
          {filteredSessions.map((sesi) => {
            const group = data.kombel_groups.find(
              (g) => g.id === sesi.kombel_id
            );
            const speaker = data.users.find(
              (u) => u.id === sesi.narasumber_id
            );
            const presensiList = data.kombel_presensi.filter(
              (p) => p.session_id === sesi.id
            );
            const myPresensi = presensiList.find(
              (p) => p.user_id === currentUser?.id
            );
            const isLive = sesi.status_sesi === "BERLANGSUNG";

            return (
              <article
                key={sesi.id}
                className={`box-border w-full max-w-full min-w-0 overflow-hidden rounded-2xl border bg-white p-4 shadow-xs transition sm:p-5 ${
                  isLive
                    ? "border-emerald-300 ring-1 ring-emerald-200"
                    : "border-slate-200/80"
                }`}
              >
                <div className="flex min-w-0 flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex rounded-md px-2 py-0.5 text-[10px] font-semibold ${STATUS_SESI_CLASSES[sesi.status_sesi]}`}
                      >
                        {STATUS_SESI_LABELS[sesi.status_sesi]}
                      </span>
                      <span
                        className={`inline-flex rounded-md px-2 py-0.5 text-[10px] font-semibold ${STATUS_LAPORAN_CLASSES[sesi.status_laporan]}`}
                      >
                        {STATUS_LAPORAN_LABELS[sesi.status_laporan]}
                      </span>
                      <span className="rounded-md bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-blue-700 tabular-nums">
                        {formatJp(sesi.bobot_jp)} JP
                      </span>
                      <span className="min-w-0 break-words text-[11px] font-medium text-slate-500">
                        {group?.nama_kombel}
                      </span>
                    </div>

                    <h2 className="mt-2 min-w-0 break-words text-base font-bold leading-snug text-slate-900">
                      {sesi.judul_topik}
                    </h2>
                    <p className="mt-1 min-w-0 break-words text-xs leading-relaxed text-slate-600">
                      {sesi.deskripsi_materi}
                    </p>

                    <div className="mt-3 flex flex-col gap-1.5 text-[11px] text-slate-600 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-4">
                      <span className="flex min-w-0 items-start gap-1.5 tabular-nums">
                        <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-600" />
                        <span className="min-w-0 flex-1 break-words">
                          {formatDateWita(sesi.waktu_mulai)} •{" "}
                          {formatTimeRangeWita(
                            sesi.waktu_mulai,
                            sesi.waktu_selesai
                          )}
                        </span>
                      </span>
                      <span className="flex min-w-0 items-start gap-1.5">
                        {sesi.metode === "DARING" ? (
                          <Video className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cyan-600" />
                        ) : (
                          <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cyan-600" />
                        )}
                        <span className="min-w-0 flex-1 break-words">
                          {METODE_SESI_LABELS[sesi.metode]}:{" "}
                          {sesi.lokasi_atau_link_meeting}
                        </span>
                      </span>
                      <span className="flex min-w-0 items-start gap-1.5">
                        <UserCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-500" />
                        <span className="min-w-0 flex-1 break-words">
                          Narasumber:{" "}
                          <strong className="font-semibold text-slate-800">
                            {speaker?.nama_lengkap}
                          </strong>
                        </span>
                      </span>
                    </div>

                    {isLive && (
                      <div className="mt-3 inline-flex items-center gap-2 rounded-lg bg-emerald-50 px-2.5 py-1 text-[11px] text-emerald-800">
                        <span>Kode Presensi Sesi:</span>
                        <code className="font-mono font-bold">
                          {sesi.kode_presensi}
                        </code>
                      </div>
                    )}
                  </div>

                  {/* Right Actions */}
                  <div className="flex shrink-0 flex-col items-stretch gap-2 sm:flex-row lg:flex-col lg:items-end">
                    {myPresensi ? (
                      <button
                        type="button"
                        onClick={() => openCheckIn(sesi)}
                        className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200 hover:bg-emerald-100"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>
                          {METODE_PRESENSI_LABELS[myPresensi.metode_presensi] ??
                            STATUS_HADIR_LABELS[myPresensi.status_hadir]}
                        </span>
                      </button>
                    ) : (
                      (sesi.status_sesi === "BERLANGSUNG" ||
                        sesi.status_sesi === "TERJADWAL") && (
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setScannerInitialSession(sesi);
                              setScannerOpen(true);
                            }}
                            className="inline-flex min-h-[44px] flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-700 via-blue-600 to-cyan-600 px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition hover:opacity-95 sm:min-h-0 sm:flex-none"
                          >
                            <QrCode className="h-3.5 w-3.5" />
                            <span>Scan QR</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => openCheckIn(sesi)}
                            className="inline-flex min-h-[44px] flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-100 sm:min-h-0 sm:flex-none"
                          >
                            <ClipboardCheck className="h-3.5 w-3.5" />
                            <span>Kode Sesi</span>
                          </button>
                        </div>
                      )
                    )}

                    {canCreateSessionOrRepo && (
                      <div className="flex flex-wrap gap-1.5">
                        {(sesi.status_sesi === "BERLANGSUNG" ||
                          sesi.status_sesi === "TERJADWAL") && (
                          <>
                            <button
                              type="button"
                              onClick={() => setProjectorSession(sesi)}
                              className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-cyan-200 bg-cyan-50 px-3 py-1.5 text-[11px] font-semibold text-cyan-800 hover:bg-cyan-100"
                            >
                              <QrCode className="h-3.5 w-3.5" />
                              <span>Tampilkan QR Code Presensi</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setKioskSession(sesi)}
                              className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-[11px] font-semibold text-indigo-800 hover:bg-indigo-100"
                            >
                              <ScanBarcode className="h-3.5 w-3.5" />
                              <span>Scanner Panitia (Kiosk)</span>
                            </button>
                          </>
                        )}
                        <button
                          type="button"
                          onClick={() => setManageSession(sesi)}
                          className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
                        >
                          <span>
                            Daftar Hadir ({presensiList.length})
                          </span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Modal Check-In Presensi Mandiri & Refleksi */}
      <Modal
        open={Boolean(checkInSession)}
        onClose={() => setCheckInSession(null)}
        title="Check-In Presensi & Refleksi Belajar"
        subtitle={checkInSession?.judul_topik}
      >
        {checkInSession && (
          <form onSubmit={handleCheckInSubmit} className="space-y-4">
            <div className="rounded-xl border border-blue-100 bg-blue-50/70 p-3 text-xs text-blue-900">
              <p>
                Masukkan kode presensi dari fasilitator/notulis (
                <code className="font-mono font-bold">
                  {checkInSession.kode_presensi}
                </code>
                ) dan tuliskan refleksi singkat hal baru yang dipelajari.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-slate-700">
                  Kode Presensi Sesi
                </label>
                <input
                  type="text"
                  required
                  value={kodeInput}
                  onChange={(e) => setKodeInput(e.target.value)}
                  placeholder="Contoh: SPBE-2026A"
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 font-mono text-xs uppercase text-slate-900 focus:border-blue-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700">
                  Status Kehadiran
                </label>
                <select
                  value={statusHadirInput}
                  onChange={(e) =>
                    setStatusHadirInput(e.target.value as StatusHadir)
                  }
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
                >
                  <option value="HADIR">Hadir Mengikuti Sesi</option>
                  <option value="IZIN">Izin / Tugas Kedinasan Lain</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700">
                Catatan Refleksi Belajar (Wajib)
              </label>
              <textarea
                required
                rows={4}
                value={refleksiInput}
                onChange={(e) => setRefleksiInput(e.target.value)}
                placeholder="Tuliskan poin penting atau rencana penerapan materi di unit kerja Anda..."
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div className="flex justify-end gap-2 border-t border-slate-100 pt-3">
              <button
                type="button"
                onClick={() => setCheckInSession(null)}
                className="cursor-pointer rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Batal
              </button>
              <button
                type="submit"
                className="cursor-pointer rounded-xl bg-gradient-to-r from-blue-700 via-blue-600 to-cyan-600 px-4 py-2 text-xs font-semibold text-white"
              >
                Simpan Presensi & Refleksi
              </button>
            </div>
          </form>
        )}
      </Modal>

      {/* Modal Create Session */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Jadwalkan Sharing Session Baru"
        subtitle="Seluruh waktu dicatat dalam zona waktu WITA (UTC+8)."
      >
        <form onSubmit={handleCreateSessionSubmit} className="space-y-3.5">
          <div>
            <label className="block text-xs font-medium text-slate-700">
              Kelompok Kombel Penyelenggara
            </label>
            <select
              required
              value={formKombelId}
              onChange={(e) => setFormKombelId(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
            >
              {approvedGroups.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.nama_kombel}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700">
              Judul Topik Sharing Session
            </label>
            <input
              type="text"
              required
              value={formTopik}
              onChange={(e) => setFormTopik(e.target.value)}
              placeholder="Contoh: Pengamanan API Gateway Layanan Publik Kab. Kupang"
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700">
              Deskripsi Materi
            </label>
            <textarea
              required
              rows={2}
              value={formDeskripsi}
              onChange={(e) => setFormDeskripsi(e.target.value)}
              placeholder="Ringkasan materi yang akan dibahas..."
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-slate-700">
                Narasumber Internal
              </label>
              <select
                value={formNarasumberId}
                onChange={(e) => setFormNarasumberId(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
              >
                {data.users.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.nama_lengkap}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700">
                Metode Pelaksanaan
              </label>
              <select
                value={formMetode}
                onChange={(e) => setFormMetode(e.target.value as MetodeSesi)}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
              >
                <option value="HYBRID">Hybrid</option>
                <option value="LURING">Luring (Tatap Muka)</option>
                <option value="DARING">Daring (Online)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700">
              Lokasi atau Link Meeting
            </label>
            <input
              type="text"
              required
              value={formLokasi}
              onChange={(e) => setFormLokasi(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-medium text-slate-700">
                Tanggal
              </label>
              <input
                type="date"
                required
                value={formTanggal}
                onChange={(e) => setFormTanggal(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700">
                Mulai (WITA)
              </label>
              <input
                type="time"
                required
                value={formMulaiJam}
                onChange={(e) => setFormMulaiJam(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700">
                Selesai (WITA)
              </label>
              <input
                type="time"
                required
                value={formSelesaiJam}
                onChange={(e) => setFormSelesaiJam(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-slate-700">
                Bobot JP (Manual)
              </label>
              <input
                type="number"
                step="0.5"
                min="0.5"
                max="12"
                required
                value={formBobotJp}
                onChange={(e) => setFormBobotJp(Number(e.target.value))}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700">
                Kode Presensi Sesi
              </label>
              <input
                type="text"
                required
                value={formKodePresensi}
                onChange={(e) => setFormKodePresensi(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 font-mono text-xs uppercase text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>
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
              Simpan Jadwal
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal Manage Session & Submit Report */}
      <Modal
        open={Boolean(manageSession)}
        onClose={() => setManageSession(null)}
        title="Kelola Daftar Hadir & Pelaporan Sesi"
        subtitle={manageSession?.judul_topik}
        maxWidthClass="max-w-2xl"
      >
        {manageSession && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3">
              <div className="text-xs">
                <span className="text-slate-500">Status Sesi: </span>
                <select
                  value={manageSession.status_sesi}
                  onChange={(e) => {
                    const next = e.target.value as StatusSesi;
                    updateSessionStatus(manageSession.id, next);
                    setManageSession({ ...manageSession, status_sesi: next });
                  }}
                  className="ml-1 cursor-pointer rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs font-semibold text-slate-800"
                >
                  <option value="TERJADWAL">Terjadwal</option>
                  <option value="BERLANGSUNG">Sedang Berlangsung</option>
                  <option value="SELESAI">Selesai</option>
                  <option value="DIBATALKAN">Dibatalkan</option>
                </select>
              </div>

              {manageSession.status_laporan === "BELUM_DILAPORKAN" ||
              manageSession.status_laporan === "DITOLAK" ? (
                <button
                  type="button"
                  onClick={() => {
                    submitSessionReport(manageSession.id);
                    setManageSession(null);
                  }}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>Kirim Laporan ke Verifikator</span>
                </button>
              ) : (
                <span
                  className={`inline-flex rounded-md px-2.5 py-1 text-[11px] font-semibold ${STATUS_LAPORAN_CLASSES[manageSession.status_laporan]}`}
                >
                  {STATUS_LAPORAN_LABELS[manageSession.status_laporan]}
                </span>
              )}
            </div>

            {managePresensiRows.length > 0 && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-blue-100 bg-blue-50/60 px-3.5 py-2.5">
                <span className="text-[11px] font-semibold text-blue-900">
                  Export Daftar Hadir Resmi ({managePresensiRows.length} peserta)
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const group = data.kombel_groups.find(
                        (g) => g.id === manageSession.kombel_id
                      );
                      exportSessionAttendanceExcel({
                        session: manageSession,
                        group,
                        attendees: managePresensiRows,
                        users: data.users,
                      });
                    }}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-emerald-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-emerald-700 hover:bg-emerald-50"
                  >
                    <FileSpreadsheet className="h-3.5 w-3.5" />
                    <span>Excel</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const group = data.kombel_groups.find(
                        (g) => g.id === manageSession.kombel_id
                      );
                      const speaker = data.users.find(
                        (u) => u.id === manageSession.narasumber_id
                      );
                      exportSessionAttendancePdf({
                        session: manageSession,
                        group,
                        speaker,
                        attendees: managePresensiRows,
                        users: data.users,
                      });
                    }}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-blue-600 px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-blue-700"
                  >
                    <FileText className="h-3.5 w-3.5" />
                    <span>PDF Berstempel QR</span>
                  </button>
                </div>
              </div>
            )}

            {managePresensiRows.length === 0 ? (
              <p className="rounded-xl border border-dashed border-slate-300 p-6 text-center text-xs text-slate-500">
                Belum ada peserta yang melakukan Check-In pada sesi ini.
              </p>
            ) : (
              <div className="space-y-2.5">
                {managePresensiRows.map((p) => {
                  const user = data.users.find((u) => u.id === p.user_id);
                  return (
                    <div
                      key={p.id}
                      className="rounded-xl border border-slate-200 p-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <div className="flex flex-wrap items-center gap-1.5">
                            <p className="text-xs font-semibold text-slate-900">
                              {user?.nama_lengkap ?? "Pegawai"}
                            </p>
                            <span
                              className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                                METODE_PRESENSI_CLASSES[p.metode_presensi] ??
                                "bg-slate-100 text-slate-700"
                              }`}
                            >
                              {METODE_PRESENSI_LABELS[p.metode_presensi] ??
                                p.metode_presensi}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-500 tabular-nums">
                            {user?.bidang_unit_kerja} • Check-In{" "}
                            {formatTimeWita(p.waktu_check_in)} WITA
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <select
                            aria-label="Status hadir"
                            value={p.status_hadir}
                            onChange={(e) =>
                              updatePresensiByManager(
                                p.id,
                                e.target.value as StatusHadir,
                                p.status_kelulusan
                              )
                            }
                            className="cursor-pointer rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-medium"
                          >
                            <option value="HADIR">Hadir</option>
                            <option value="IZIN">Izin</option>
                            <option value="TIDAK_HADIR">Tidak Hadir</option>
                          </select>
                          <select
                            aria-label="Status kelulusan"
                            value={p.status_kelulusan}
                            onChange={(e) =>
                              updatePresensiByManager(
                                p.id,
                                p.status_hadir,
                                e.target.value as StatusKelulusan
                              )
                            }
                            className="cursor-pointer rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-semibold text-blue-700"
                          >
                            <option value="BELUM_DINILAI">
                              {STATUS_KELULUSAN_LABELS.BELUM_DINILAI}
                            </option>
                            <option value="LULUS">
                              {STATUS_KELULUSAN_LABELS.LULUS}
                            </option>
                            <option value="TIDAK_LULUS">
                              {STATUS_KELULUSAN_LABELS.TIDAK_LULUS}
                            </option>
                          </select>
                        </div>
                      </div>
                      {p.catatan_refleksi && (
                        <p className="mt-2 rounded-lg bg-slate-50 p-2 text-[11px] text-slate-600">
                          Refleksi: {p.catatan_refleksi}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Dynamic QR Projector Mode */}
      <QrProjectorModal
        session={projectorSession}
        onClose={() => setProjectorSession(null)}
      />

      {/* Participant QR Scanner & Reflection Modal */}
      <ParticipantQrScannerModal
        open={scannerOpen}
        initialSession={scannerInitialSession}
        onClose={() => setScannerOpen(false)}
      />

      {/* Employee Digital ID Card (Code128 Barcode + QR) */}
      <DigitalIdCardModal
        open={idCardOpen}
        onClose={() => setIdCardOpen(false)}
      />

      {/* Panitia Barcode Kiosk Scanner */}
      <KioskBarcodeScannerModal
        session={kioskSession}
        onClose={() => setKioskSession(null)}
      />
    </div>
  );
}
