"use client";

import React, { useMemo, useState } from "react";
import {
  BookOpen,
  Code2,
  Download,
  Eye,
  FileText,
  FileUp,
  Film,
  Presentation,
  Search,
} from "lucide-react";
import { useKombelStore } from "@/lib/store";
import {
  formatDateWita,
  KATEGORI_DOC_CLASSES,
  KATEGORI_DOC_LABELS,
} from "@/lib/format";
import { Modal } from "@/components/ui/Modal";
import type { KategoriDokumen, KombelKnowledgeDoc } from "@/types/database";

const KATEGORI_ICONS: Record<
  KategoriDokumen,
  React.ComponentType<{ className?: string }>
> = {
  SLIDE_MATERI: Presentation,
  NOTULENSI_DISKUSI: FileText,
  SOP_PANDUAN: BookOpen,
  REKAMAN_VIDEO: Film,
  SOURCE_CODE_TEMPLATE: Code2,
};

export default function RepositoriPage() {
  const {
    data,
    canCreateSessionOrRepo,
    addKnowledgeDoc,
    incrementDownloadCount,
    pushToast,
  } = useKombelStore();

  const [search, setSearch] = useState("");
  const [kategoriFilter, setKategoriFilter] = useState<"SEMUA" | KategoriDokumen>(
    "SEMUA"
  );
  const [kombelFilter, setKombelFilter] = useState("SEMUA");
  const [previewDoc, setPreviewDoc] = useState<KombelKnowledgeDoc | null>(null);

  // Upload modal
  const [uploadOpen, setUploadOpen] = useState(false);
  const [docJudul, setDocJudul] = useState("");
  const [docKombelId, setDocKombelId] = useState(
    data.kombel_groups[0]?.id ?? ""
  );
  const [docSessionId, setDocSessionId] = useState<string>("");
  const [docKategori, setDocKategori] =
    useState<KategoriDokumen>("SLIDE_MATERI");
  const [docFileUrl, setDocFileUrl] = useState("/docs/materi-baru.pdf");
  const [docRingkasan, setDocRingkasan] = useState("");

  const filteredDocs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return data.kombel_knowledge_repo
      .filter((d) => {
        if (kategoriFilter !== "SEMUA" && d.kategori !== kategoriFilter) {
          return false;
        }
        if (kombelFilter !== "SEMUA" && d.kombel_id !== kombelFilter) {
          return false;
        }
        if (!q) return true;
        return (
          d.judul_dokumen.toLowerCase().includes(q) ||
          d.ringkasan_eksekutif.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => b.created_at.localeCompare(a.created_at));
  }, [data.kombel_knowledge_repo, kategoriFilter, kombelFilter, search]);

  const handleUploadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!docJudul.trim() || !docRingkasan.trim()) return;
    addKnowledgeDoc({
      kombel_id: docKombelId,
      session_id: docSessionId || null,
      judul_dokumen: docJudul,
      kategori: docKategori,
      file_url: docFileUrl,
      ringkasan_eksekutif: docRingkasan,
    });
    setDocJudul("");
    setDocRingkasan("");
    setUploadOpen(false);
  };

  const handleDownload = (doc: KombelKnowledgeDoc) => {
    incrementDownloadCount(doc.id);
    pushToast({
      type: "success",
      title: "Dokumen siap diakses",
      description: `${doc.judul_dokumen} (${doc.file_url})`,
    });
  };

  return (
    <div className="w-full max-w-full min-w-0 space-y-5 overflow-x-hidden">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
            Bank Pengetahuan (Knowledge Base)
          </h1>
          <p className="mt-0.5 text-xs text-slate-500">
            Arsip digital slide materi, notulensi diskusi, SOP teknis, template,
            dan rekaman Sharing Session.
          </p>
        </div>

        {canCreateSessionOrRepo && (
          <button
            type="button"
            onClick={() => setUploadOpen(true)}
            className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-700 via-blue-600 to-cyan-600 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:opacity-95"
          >
            <FileUp className="h-4 w-4" />
            <span>Unggah Materi / Notulensi</span>
          </button>
        )}
      </header>

      {/* Search & Category Filter */}
      <section className="space-y-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari judul materi, notulensi, atau kata kunci teknis..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-xs text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
            />
          </div>

          <select
            aria-label="Filter kelompok Kombel"
            value={kombelFilter}
            onChange={(e) => setKombelFilter(e.target.value)}
            className="min-h-[44px] w-full max-w-full min-w-0 cursor-pointer rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 focus:border-blue-600 focus:outline-none lg:min-h-0 lg:w-auto"
          >
            <option value="SEMUA">Semua Kelompok Kombel</option>
            {data.kombel_groups
              .filter((g) => g.approval_status === "DISETUJUI")
              .map((g) => (
                <option key={g.id} value={g.id}>
                  {g.nama_kombel}
                </option>
              ))}
          </select>
        </div>

        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setKategoriFilter("SEMUA")}
            className={`cursor-pointer rounded-lg px-2.5 py-1 text-[11px] font-medium transition ${
              kategoriFilter === "SEMUA"
                ? "bg-blue-600 text-white"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            Semua Kategori
          </button>
          {(Object.keys(KATEGORI_DOC_LABELS) as KategoriDokumen[]).map(
            (kat) => (
              <button
                key={kat}
                type="button"
                onClick={() => setKategoriFilter(kat)}
                className={`cursor-pointer rounded-lg px-2.5 py-1 text-[11px] font-medium transition ${
                  kategoriFilter === kat
                    ? "bg-blue-600 text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {KATEGORI_DOC_LABELS[kat]}
              </button>
            )
          )}
        </div>
      </section>

      {/* Documents Grid */}
      {filteredDocs.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <p className="text-sm font-semibold text-slate-800">
            Dokumen tidak ditemukan
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Coba kata kunci atau kategori lain.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredDocs.map((doc) => {
            const Icon = KATEGORI_ICONS[doc.kategori];
            const group = data.kombel_groups.find(
              (g) => g.id === doc.kombel_id
            );
            const uploader = data.users.find((u) => u.id === doc.uploaded_by);

            return (
              <article
                key={doc.id}
                className="box-border flex w-full max-w-full min-w-0 flex-col justify-between overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs transition hover:border-blue-300 sm:p-5"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[10px] font-semibold ${KATEGORI_DOC_CLASSES[doc.kategori]}`}
                    >
                      <Icon className="h-3.5 w-3.5 shrink-0" />
                      <span>{KATEGORI_DOC_LABELS[doc.kategori]}</span>
                    </span>
                    <span className="text-[11px] text-slate-500 tabular-nums">
                      {doc.download_count} unduhan
                    </span>
                  </div>

                  <h2 className="mt-3 min-w-0 break-words text-sm font-bold leading-snug text-slate-900">
                    {doc.judul_dokumen}
                  </h2>
                  <p className="mt-1 min-w-0 break-words text-[11px] font-medium text-blue-700">
                    {group?.nama_kombel}
                  </p>
                  <p className="mt-2 line-clamp-3 min-w-0 break-words text-xs leading-relaxed text-slate-600">
                    {doc.ringkasan_eksekutif}
                  </p>
                </div>

                <div className="mt-4 border-t border-slate-100 pt-3">
                  <div className="flex items-center justify-between text-[10px] text-slate-500">
                    <span className="truncate">
                      Oleh: {uploader?.nama_lengkap}
                    </span>
                    <span className="shrink-0 tabular-nums">
                      {formatDateWita(doc.created_at)}
                    </span>
                  </div>

                  <div className="mt-3 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setPreviewDoc(doc)}
                      className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      <span>Ringkasan</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDownload(doc)}
                      className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-blue-600 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>Unduh</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Modal Preview */}
      <Modal
        open={Boolean(previewDoc)}
        onClose={() => setPreviewDoc(null)}
        title={previewDoc?.judul_dokumen ?? "Ringkasan Dokumen"}
        subtitle={
          previewDoc ? KATEGORI_DOC_LABELS[previewDoc.kategori] : undefined
        }
      >
        {previewDoc && (
          <div className="space-y-4">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Ringkasan Eksekutif
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-800">
                {previewDoc.ringkasan_eksekutif}
              </p>
            </div>
            <div className="flex flex-col gap-1 rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs sm:flex-row sm:items-center sm:justify-between">
              <span className="shrink-0 text-slate-500">Lokasi Berkas / Tautan:</span>
              <code className="min-w-0 break-all font-mono text-[11px] font-semibold text-blue-700">
                {previewDoc.file_url}
              </code>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setPreviewDoc(null)}
                className="cursor-pointer rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700"
              >
                Tutup
              </button>
              <button
                type="button"
                onClick={() => handleDownload(previewDoc)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Unduh Sekarang</span>
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Modal Upload Knowledge */}
      <Modal
        open={uploadOpen}
        onClose={() => setUploadOpen(false)}
        title="Unggah ke Bank Pengetahuan"
        subtitle="Knowledge Capture untuk notulensi, slide paparan, SOP, atau rekaman sesi."
      >
        <form onSubmit={handleUploadSubmit} className="space-y-3.5">
          <div>
            <label className="block text-xs font-medium text-slate-700">
              Judul Dokumen / Materi
            </label>
            <input
              type="text"
              required
              value={docJudul}
              onChange={(e) => setDocJudul(e.target.value)}
              placeholder="Contoh: Notulensi Sesi Peta Rencana SPBE 2026"
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-slate-700">
                Kelompok Kombel
              </label>
              <select
                value={docKombelId}
                onChange={(e) => setDocKombelId(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
              >
                {data.kombel_groups
                  .filter((g) => g.approval_status === "DISETUJUI")
                  .map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.nama_kombel}
                    </option>
                  ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700">
                Kategori
              </label>
              <select
                value={docKategori}
                onChange={(e) =>
                  setDocKategori(e.target.value as KategoriDokumen)
                }
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
              >
                {(Object.keys(KATEGORI_DOC_LABELS) as KategoriDokumen[]).map(
                  (kat) => (
                    <option key={kat} value={kat}>
                      {KATEGORI_DOC_LABELS[kat]}
                    </option>
                  )
                )}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700">
              Tautkan ke Sesi Belajar (Opsional)
            </label>
            <select
              value={docSessionId}
              onChange={(e) => setDocSessionId(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
            >
              <option value="">Dokumen Umum Kelompok</option>
              {data.kombel_sessions.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.judul_topik}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700">
              URL / Nama Berkas
            </label>
            <input
              type="text"
              required
              value={docFileUrl}
              onChange={(e) => setDocFileUrl(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 font-mono text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700">
              Ringkasan Eksekutif / Poin Kunci
            </label>
            <textarea
              required
              rows={3}
              value={docRingkasan}
              onChange={(e) => setDocRingkasan(e.target.value)}
              placeholder="Ringkas isi utama materi atau keputusan diskusi..."
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-2 border-t border-slate-100 pt-3">
            <button
              type="button"
              onClick={() => setUploadOpen(false)}
              className="cursor-pointer rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700"
            >
              Batal
            </button>
            <button
              type="submit"
              className="cursor-pointer rounded-xl bg-gradient-to-r from-blue-700 via-blue-600 to-cyan-600 px-4 py-2 text-xs font-semibold text-white"
            >
              Simpan Dokumen
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
