"use client";

import React, { useMemo, useState } from "react";
import {
  Award,
  CheckCircle2,
  Eye,
  MessageSquarePlus,
  Paperclip,
  Pin,
  Search,
  Send,
  ThumbsUp,
} from "lucide-react";
import { useKombelStore } from "@/lib/store";
import {
  formatDateTimeWita,
  getInitials,
  KATEGORI_TAG_CLASSES,
  KATEGORI_TAG_LABELS,
} from "@/lib/format";
import { Modal } from "@/components/ui/Modal";
import type { KategoriTagForum } from "@/types/database";

export function ForumThreadsTab() {
  const {
    data,
    currentUser,
    canAccessAdmin,
    createForumThread,
    addForumReply,
    markReplyAsSolution,
    upvoteReply,
    togglePinThread,
    incrementThreadViews,
  } = useKombelStore();

  const [search, setSearch] = useState("");
  const [kombelFilter, setKombelFilter] = useState("SEMUA");
  const [kategoriFilter, setKategoriFilter] = useState<"SEMUA" | KategoriTagForum>(
    "SEMUA"
  );
  const [statusFilter, setStatusFilter] = useState<"SEMUA" | "SOLVED" | "OPEN">(
    "SEMUA"
  );
  const [selectedId, setSelectedId] = useState<string>(
    data.kombel_forums[0]?.id ?? ""
  );

  // Reply input
  const [replyText, setReplyText] = useState("");
  const [replyAttachment, setReplyAttachment] = useState("");

  // Create thread modal
  const [createOpen, setCreateOpen] = useState(false);
  const [judul, setJudul] = useState("");
  const [konten, setKonten] = useState("");
  const [kategoriTag, setKategoriTag] =
    useState<KategoriTagForum>("TEKNIS_SPBE");
  const [tagBidang, setTagBidang] = useState(
    data.master_bidang[2]?.nama_bidang ?? "Bidang E-Government / Aptika"
  );
  const [kombelId, setKombelId] = useState<string>("");
  const [tagsRaw, setTagsRaw] = useState("SPBE, Teknis");
  const [attachmentName, setAttachmentName] = useState("");

  const filteredThreads = useMemo(() => {
    const q = search.trim().toLowerCase();
    return data.kombel_forums
      .filter((t) => {
        if (kombelFilter === "UMUM") {
          if (t.kombel_id !== null) return false;
        } else if (kombelFilter !== "SEMUA" && t.kombel_id !== kombelFilter) {
          return false;
        }
        if (kategoriFilter !== "SEMUA" && t.kategori_tag !== kategoriFilter) {
          return false;
        }
        if (statusFilter === "SOLVED" && !t.is_solved) return false;
        if (statusFilter === "OPEN" && t.is_solved) return false;
        if (!q) return true;
        return (
          t.judul.toLowerCase().includes(q) ||
          t.konten.toLowerCase().includes(q) ||
          t.tags.some((tg) => tg.toLowerCase().includes(q))
        );
      })
      .sort((a, b) => {
        if (a.pinned !== b.pinned) return Number(b.pinned) - Number(a.pinned);
        return b.created_at.localeCompare(a.created_at);
      });
  }, [
    data.kombel_forums,
    kategoriFilter,
    kombelFilter,
    search,
    statusFilter,
  ]);

  const activeThread = useMemo(
    () =>
      filteredThreads.find((t) => t.id === selectedId) ??
      filteredThreads[0] ??
      null,
    [filteredThreads, selectedId]
  );

  const activeReplies = useMemo(() => {
    if (!activeThread) return [];
    return data.kombel_forum_replies
      .filter((r) => r.forum_id === activeThread.id)
      .sort(
        (a, b) =>
          Number(b.is_accepted_solution) - Number(a.is_accepted_solution) ||
          b.upvotes - a.upvotes
      );
  }, [activeThread, data.kombel_forum_replies]);

  const handleSelectThread = (id: string) => {
    setSelectedId(id);
    incrementThreadViews(id);
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!judul.trim() || !konten.trim()) return;
    const createdId = createForumThread({
      kombel_id: kombelId || null,
      judul,
      konten,
      tag_bidang: tagBidang,
      kategori_tag: kategoriTag,
      tags: tagsRaw
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      attachment_name: attachmentName.trim() || undefined,
    });
    setSelectedId(createdId);
    setJudul("");
    setKonten("");
    setAttachmentName("");
    setCreateOpen(false);
  };

  const handleReplySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeThread || !replyText.trim()) return;
    addForumReply(
      activeThread.id,
      replyText,
      replyAttachment.trim() || undefined,
      replyAttachment.trim() ? `/docs/${replyAttachment.trim()}` : undefined
    );
    setReplyText("");
    setReplyAttachment("");
  };

  return (
    <div className="w-full max-w-full min-w-0 space-y-4">
      {/* Toolbar & Filters */}
      <section className="box-border w-full max-w-full min-w-0 space-y-3 overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
        <div className="flex min-w-0 flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative min-w-0 flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari kendala SPBE, jaringan, keamanan siber, CMS, atau statistik..."
              className="min-h-[44px] w-full min-w-0 rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-xs text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none sm:min-h-0"
            />
          </div>

          <div className="flex min-w-0 flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
            <select
              aria-label="Filter kelompok Kombel"
              value={kombelFilter}
              onChange={(e) => setKombelFilter(e.target.value)}
              className="min-h-[44px] w-full max-w-full min-w-0 cursor-pointer rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 focus:border-blue-600 focus:outline-none sm:min-h-0 sm:w-auto"
            >
              <option value="SEMUA">Semua Kelompok</option>
              <option value="UMUM">Umum Lintas Bidang</option>
              {data.kombel_groups
                .filter((g) => g.approval_status === "DISETUJUI")
                .map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.kode_kombel} — {g.nama_kombel}
                  </option>
                ))}
            </select>

            <button
              type="button"
              onClick={() => setCreateOpen(true)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-700 via-blue-600 to-cyan-600 px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition hover:opacity-95"
            >
              <MessageSquarePlus className="h-4 w-4" />
              <span>+ Buat Topik Diskusi</span>
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
          {/* Category Tags */}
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
              Semua Tag
            </button>
            {(Object.keys(KATEGORI_TAG_LABELS) as KategoriTagForum[]).map(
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
                  {KATEGORI_TAG_LABELS[kat]}
                </button>
              )
            )}
          </div>

          {/* Status Segmented Tabs */}
          <div className="inline-flex rounded-xl bg-slate-100 p-1 text-[11px] font-medium">
            {(
              [
                { key: "SEMUA", label: "Semua" },
                { key: "OPEN", label: "Belum Terjawab" },
                { key: "SOLVED", label: "Terpecahkan" },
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

      {/* Master-Detail Forum Grid */}
      <div className="grid w-full max-w-full grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left Thread List */}
        <div className="w-full max-w-full min-w-0 space-y-2.5 lg:col-span-5">
          {filteredThreads.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-xs text-slate-500">
              Belum ada topik diskusi pada filter ini.
            </div>
          ) : (
            filteredThreads.map((thread) => {
              const author = data.users.find((u) => u.id === thread.author_id);
              const replyCount = data.kombel_forum_replies.filter(
                (r) => r.forum_id === thread.id
              ).length;
              const isSelected = activeThread?.id === thread.id;

              return (
                <button
                  key={thread.id}
                  type="button"
                  onClick={() => handleSelectThread(thread.id)}
                  className={`w-full cursor-pointer rounded-2xl border p-4 text-left transition ${
                    isSelected
                      ? "border-blue-400 bg-blue-50/40 ring-1 ring-blue-200"
                      : "border-slate-200/80 bg-white hover:border-slate-300"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {thread.pinned && (
                        <span className="inline-flex items-center gap-0.5 rounded-md bg-blue-600 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                          <Pin className="h-2.5 w-2.5" />
                          <span>Disematkan</span>
                        </span>
                      )}
                      <span
                        className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[10px] font-semibold ${
                          thread.is_solved
                            ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200"
                            : "bg-amber-50 text-amber-700 ring-1 ring-amber-200"
                        }`}
                      >
                        {thread.is_solved ? (
                          <>
                            <CheckCircle2 className="h-3 w-3" />
                            <span>Terpecahkan</span>
                          </>
                        ) : (
                          <span>Belum Terjawab</span>
                        )}
                      </span>
                    </div>
                    <span className="text-[11px] text-slate-500 tabular-nums">
                      {replyCount} balasan
                    </span>
                  </div>

                  <h2 className="mt-2 text-xs font-bold leading-snug text-slate-900">
                    {thread.judul}
                  </h2>
                  <p className="mt-1 line-clamp-2 text-[11px] text-slate-600">
                    {thread.konten}
                  </p>

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[10px] text-slate-500">
                    <span className="truncate font-medium text-slate-700">
                      {author?.nama_lengkap}
                    </span>
                    <span
                      className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${KATEGORI_TAG_CLASSES[thread.kategori_tag]}`}
                    >
                      {KATEGORI_TAG_LABELS[thread.kategori_tag]}
                    </span>
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Right Thread Detail */}
        <section className="box-border w-full max-w-full min-w-0 overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs sm:p-5 lg:col-span-7">
          {activeThread ? (
            (() => {
              const author = data.users.find(
                (u) => u.id === activeThread.author_id
              );
              const group = activeThread.kombel_id
                ? data.kombel_groups.find(
                    (g) => g.id === activeThread.kombel_id
                  )
                : null;
              const canMarkSolved =
                currentUser?.id === activeThread.author_id || canAccessAdmin;

              return (
                <div className="space-y-5">
                  <div className="border-b border-slate-100 pb-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[10px] font-semibold ${
                            activeThread.is_solved
                              ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200"
                              : "bg-amber-50 text-amber-700 ring-1 ring-amber-200"
                          }`}
                        >
                          {activeThread.is_solved
                            ? "Terpecahkan (Solusi Terpilih)"
                            : "Diskusi Terbuka"}
                        </span>
                        <span
                          className={`rounded-md px-2 py-0.5 text-[10px] font-semibold ${KATEGORI_TAG_CLASSES[activeThread.kategori_tag]}`}
                        >
                          {KATEGORI_TAG_LABELS[activeThread.kategori_tag]}
                        </span>
                        {group && (
                          <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600">
                            {group.kode_kombel}
                          </span>
                        )}
                      </div>

                      {canAccessAdmin && (
                        <button
                          type="button"
                          onClick={() => togglePinThread(activeThread.id)}
                          className={`inline-flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                            activeThread.pinned
                              ? "bg-blue-600 text-white"
                              : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                          }`}
                        >
                          <Pin className="h-3 w-3" />
                          <span>
                            {activeThread.pinned ? "Lepas Pin" : "Sematkan"}
                          </span>
                        </button>
                      )}
                    </div>

                    <h2 className="mt-2.5 text-base font-bold text-slate-900">
                      {activeThread.judul}
                    </h2>

                    <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-600 text-[10px] font-bold text-white">
                        {getInitials(author?.nama_lengkap ?? "DK")}
                      </span>
                      <span className="font-semibold text-slate-800">
                        {author?.nama_lengkap}
                      </span>
                      <span>•</span>
                      <span>{formatDateTimeWita(activeThread.created_at)}</span>
                      <span>•</span>
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <Eye className="h-3 w-3" />
                        {activeThread.views_count} dilihat
                      </span>
                    </div>

                    <p className="mt-3 text-xs leading-relaxed text-slate-700">
                      {activeThread.konten}
                    </p>

                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      {activeThread.tags.map((tg) => (
                        <span
                          key={tg}
                          className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600"
                        >
                          #{tg}
                        </span>
                      ))}
                      {activeThread.attachment_name && (
                        <span className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono text-[10px] text-slate-700">
                          <Paperclip className="h-3 w-3 text-blue-600" />
                          {activeThread.attachment_name}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Replies */}
                  <div className="space-y-3">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Tanggapan & Solusi ({activeReplies.length})
                    </h3>

                    {activeReplies.length === 0 ? (
                      <p className="rounded-xl bg-slate-50 p-4 text-center text-xs text-slate-500">
                        Belum ada tanggapan. Jadilah yang pertama membantu rekan
                        kerja Anda.
                      </p>
                    ) : (
                      activeReplies.map((reply) => {
                        const rAuthor = data.users.find(
                          (u) => u.id === reply.author_id
                        );
                        return (
                          <div
                            key={reply.id}
                            className={`rounded-xl border p-4 ${
                              reply.is_accepted_solution
                                ? "border-emerald-300 bg-emerald-50/50"
                                : "border-slate-200 bg-slate-50/40"
                            }`}
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div className="flex items-center gap-2">
                                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-200 text-[10px] font-bold text-slate-700">
                                  {getInitials(rAuthor?.nama_lengkap ?? "DK")}
                                </span>
                                <span className="text-xs font-semibold text-slate-900">
                                  {rAuthor?.nama_lengkap}
                                </span>
                                <span className="text-[10px] text-slate-500">
                                  {formatDateTimeWita(reply.created_at)}
                                </span>
                              </div>

                              {reply.is_accepted_solution && (
                                <span className="inline-flex items-center gap-1 rounded-md bg-emerald-600 px-2 py-0.5 text-[10px] font-semibold text-white">
                                  <Award className="h-3 w-3" />
                                  Jawaban Terbaik (Solusi)
                                </span>
                              )}
                            </div>

                            <p className="mt-2 text-xs leading-relaxed text-slate-700">
                              {reply.konten}
                            </p>

                            {(reply.attachment_name || reply.lampiran_url) && (
                              <span className="mt-2 inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-0.5 font-mono text-[10px] text-slate-700">
                                <Paperclip className="h-3 w-3 text-blue-600" />
                                {reply.attachment_name ?? reply.lampiran_url}
                              </span>
                            )}

                            <div className="mt-3 flex flex-wrap items-center gap-2">
                              <button
                                type="button"
                                onClick={() => upvoteReply(reply.id)}
                                className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-600 hover:bg-slate-100 tabular-nums"
                              >
                                <ThumbsUp className="h-3 w-3" />
                                <span>Membantu ({reply.upvotes})</span>
                              </button>

                              {canMarkSolved && !reply.is_accepted_solution && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    markReplyAsSolution(
                                      activeThread.id,
                                      reply.id
                                    )
                                  }
                                  className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 ring-1 ring-emerald-200 hover:bg-emerald-100"
                                >
                                  <CheckCircle2 className="h-3 w-3" />
                                  <span>Jawaban Terbaik (Solusi)</span>
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>

                  {/* Reply Composer */}
                  <form
                    onSubmit={handleReplySubmit}
                    className="space-y-2.5 border-t border-slate-100 pt-4"
                  >
                    <label className="block text-xs font-semibold text-slate-700">
                      Tulis Tanggapan / Langkah Solusi
                    </label>
                    <textarea
                      required
                      rows={3}
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      placeholder="Bagikan analisis teknis, perintah konfigurasi, atau referensi solusi..."
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
                    />
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex items-center gap-2">
                        <Paperclip className="h-3.5 w-3.5 text-slate-400" />
                        <input
                          type="text"
                          value={replyAttachment}
                          onChange={(e) => setReplyAttachment(e.target.value)}
                          placeholder="Nama lampiran opsional (misal: config-fix.txt)"
                          className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-[11px] text-slate-700 focus:border-blue-600 focus:outline-none sm:w-64"
                        />
                      </div>
                      <button
                        type="submit"
                        className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                      >
                        <Send className="h-3.5 w-3.5" />
                        <span>Kirim Balasan</span>
                      </button>
                    </div>
                  </form>
                </div>
              );
            })()
          ) : (
            <p className="py-12 text-center text-xs text-slate-500">
              Pilih topik diskusi di sebelah kiri untuk melihat detail.
            </p>
          )}
        </section>
      </div>

      {/* Modal Create Thread */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Buat Topik Diskusi Baru"
        subtitle="Diskusi teknis terstruktur antar-pegawai Diskominfo Kabupaten Kupang."
      >
        <form onSubmit={handleCreateSubmit} className="space-y-3.5">
          <div>
            <label className="block text-xs font-medium text-slate-700">
              Judul Pertanyaan / Topik
            </label>
            <input
              type="text"
              required
              value={judul}
              onChange={(e) => setJudul(e.target.value)}
              placeholder="Contoh: Sinkronisasi LDAP ke Portal Layanan Kecamatan"
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-slate-700">
                Kategori Tag
              </label>
              <select
                value={kategoriTag}
                onChange={(e) =>
                  setKategoriTag(e.target.value as KategoriTagForum)
                }
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
              >
                {(Object.keys(KATEGORI_TAG_LABELS) as KategoriTagForum[]).map(
                  (kat) => (
                    <option key={kat} value={kat}>
                      {KATEGORI_TAG_LABELS[kat]}
                    </option>
                  )
                )}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700">
                Kelompok Kombel (Opsional)
              </label>
              <select
                value={kombelId}
                onChange={(e) => setKombelId(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
              >
                <option value="">Umum (Lintas Bidang)</option>
                {data.kombel_groups
                  .filter((g) => g.approval_status === "DISETUJUI")
                  .map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.nama_kombel}
                    </option>
                  ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700">
              Bidang / Unit Terkait
            </label>
            <select
              value={tagBidang}
              onChange={(e) => setTagBidang(e.target.value)}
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
              Detail Permasalahan / Pertanyaan
            </label>
            <textarea
              required
              rows={4}
              value={konten}
              onChange={(e) => setKonten(e.target.value)}
              placeholder="Jelaskan kronologi, pesan galat, atau langkah yang sudah dicoba..."
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-slate-700">
                Label / Tag (pisahkan koma)
              </label>
              <input
                type="text"
                value={tagsRaw}
                onChange={(e) => setTagsRaw(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700">
                Lampiran Log / Gambar (Opsional)
              </label>
              <input
                type="text"
                value={attachmentName}
                onChange={(e) => setAttachmentName(e.target.value)}
                placeholder="screenshot-error.png"
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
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
              Publikasikan Diskusi
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
