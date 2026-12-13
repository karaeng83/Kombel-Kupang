"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Download,
  Eye,
  FileText,
  Presentation,
} from "lucide-react";
import {
  formatDateWita,
  KATEGORI_DOC_CLASSES,
  KATEGORI_DOC_LABELS,
} from "@/lib/format";
import type { PublicDocShowcase } from "@/lib/public-data";
import type { KategoriDokumen, KombelKnowledgeDoc } from "@/types/database";
import { Modal } from "@/components/ui/Modal";

const KATEGORI_ICONS: Record<
  KategoriDokumen,
  React.ComponentType<{ className?: string }>
> = {
  SLIDE_MATERI: Presentation,
  NOTULENSI_DISKUSI: FileText,
  SOP_PANDUAN: BookOpen,
  REKAMAN_VIDEO: FileText,
  SOURCE_CODE_TEMPLATE: FileText,
};

interface PublicRepoSectionProps {
  docs: PublicDocShowcase[];
  isLoggedIn: boolean;
  onDownloadDoc: (doc: KombelKnowledgeDoc) => void;
}

export function PublicRepoSection({
  docs,
  isLoggedIn,
  onDownloadDoc,
}: PublicRepoSectionProps) {
  const [previewDoc, setPreviewDoc] = useState<PublicDocShowcase | null>(null);

  return (
    <section
      id="repositori"
      className="mx-auto max-w-[1440px] px-4 py-14 sm:px-6 lg:px-8"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-blue-700">
            Keterbukaan Pengetahuan Instansi
          </span>
          <h2 className="mt-1 text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
            Bank Pengetahuan Terbuka
          </h2>
          <p className="mt-1 max-w-2xl text-xs text-slate-600 sm:text-sm">
            Akses ringkasan eksekutif, slide paparan, notulensi diskusi, serta
            SOP teknis yang dibagikan secara terbuka oleh tim Diskominfo Kupang.
          </p>
        </div>

        <Link
          href={isLoggedIn ? "/repositori" : "/login?redirect=/repositori"}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:text-blue-800"
        >
          <span>Jelajahi Seluruh Arsip</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="mt-7 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        {docs.map((item) => {
          const { doc, groupName, uploaderName } = item;
          const Icon = KATEGORI_ICONS[doc.kategori] ?? FileText;

          return (
            <article
              key={doc.id}
              className="box-border flex w-full max-w-full min-w-0 flex-col justify-between overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs transition hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md sm:p-5"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-lg px-2 py-0.5 text-[10px] font-semibold ${KATEGORI_DOC_CLASSES[doc.kategori]}`}
                  >
                    <Icon className="h-3 w-3 shrink-0" />
                    <span>{KATEGORI_DOC_LABELS[doc.kategori]}</span>
                  </span>
                  <span className="text-[10px] text-slate-400 tabular-nums">
                    {doc.download_count} unduhan
                  </span>
                </div>

                <h3 className="mt-3 line-clamp-2 min-w-0 break-words text-sm font-bold leading-snug text-slate-900">
                  {doc.judul_dokumen}
                </h3>
                <p className="mt-1 min-w-0 break-words text-[11px] font-medium text-blue-700">
                  {groupName}
                </p>
                <p className="mt-2 line-clamp-3 min-w-0 break-words text-xs leading-relaxed text-slate-600">
                  {doc.ringkasan_eksekutif}
                </p>
              </div>

              <div className="mt-4 border-t border-slate-100 pt-3">
                <p className="truncate text-[10px] text-slate-500">
                  {uploaderName} • {formatDateWita(doc.created_at)}
                </p>
                <div className="mt-3 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setPreviewDoc(item)}
                    className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-[11px] font-semibold text-slate-700 hover:bg-slate-100"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    <span>Ringkasan</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onDownloadDoc(doc)}
                    className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1 rounded-xl bg-blue-600 px-2.5 py-2 text-[11px] font-semibold text-white hover:bg-blue-700"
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

      {/* Preview Modal */}
      <Modal
        open={Boolean(previewDoc)}
        onClose={() => setPreviewDoc(null)}
        title={previewDoc?.doc.judul_dokumen ?? "Ringkasan Materi"}
        subtitle={
          previewDoc
            ? `${KATEGORI_DOC_LABELS[previewDoc.doc.kategori]} • ${previewDoc.groupName}`
            : undefined
        }
      >
        {previewDoc && (
          <div className="space-y-4">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Ringkasan Eksekutif
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-800">
                {previewDoc.doc.ringkasan_eksekutif}
              </p>
            </div>
            <div className="flex items-center justify-between rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs">
              <span className="text-slate-500">Berkas Publik:</span>
              <code className="font-mono text-[11px] font-semibold text-blue-700">
                {previewDoc.doc.file_url}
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
                onClick={() => onDownloadDoc(previewDoc.doc)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Unduh Materi</span>
              </button>
            </div>
          </div>
        )}
      </Modal>
    </section>
  );
}
