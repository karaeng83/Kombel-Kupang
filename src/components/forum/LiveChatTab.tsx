"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  CornerUpLeft,
  FileText,
  Image as ImageIcon,
  Paperclip,
  Radio,
  Send,
  Users,
  X,
} from "lucide-react";
import { useKombelStore } from "@/lib/store";
import {
  formatTimeWita,
  getInitials,
  PERAN_KOMBEL_LABELS,
} from "@/lib/format";
import type { KombelChatMessage, PeranKombel } from "@/types/database";

export function LiveChatTab() {
  const { data, currentUser, sendChatMessage, realtimeConnected, pushToast } =
    useKombelStore();

  const activeGroups = useMemo(
    () =>
      data.kombel_groups.filter(
        (g) => g.status === "AKTIF" && g.approval_status === "DISETUJUI"
      ),
    [data.kombel_groups]
  );

  const [selectedKombelId, setSelectedKombelId] = useState<string>(
    activeGroups[0]?.id ?? ""
  );
  const [messageText, setMessageText] = useState("");
  const [replyToMsg, setReplyToMsg] = useState<KombelChatMessage | null>(null);
  const [attachmentName, setAttachmentName] = useState<string>("");
  const [attachmentUrl, setAttachmentUrl] = useState<string>("");

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const activeGroup = useMemo(
    () =>
      activeGroups.find((g) => g.id === selectedKombelId) ??
      activeGroups[0] ??
      null,
    [activeGroups, selectedKombelId]
  );

  const roomMessages = useMemo(() => {
    if (!activeGroup) return [];
    return data.kombel_chat_messages
      .filter((m) => m.kombel_id === activeGroup.id)
      .sort((a, b) => a.created_at.localeCompare(b.created_at));
  }, [activeGroup, data.kombel_chat_messages]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [roomMessages.length, activeGroup?.id]);

  const getMemberRoleInGroup = (
    userId: string,
    kombelId: string
  ): PeranKombel | null => {
    const member = data.kombel_members.find(
      (m) => m.kombel_id === kombelId && m.user_id === userId
    );
    return member?.peran_kombel ?? null;
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      pushToast({
        type: "error",
        title: "Ukuran lampiran terlalu besar",
        description: "Maksimal ukuran file lampiran obrolan adalah 2 MB.",
      });
      return;
    }

    setAttachmentName(file.name);
    if (file.type.startsWith("image/")) {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === "string") {
          setAttachmentUrl(reader.result);
        }
      };
      reader.readAsDataURL(file);
    } else {
      setAttachmentUrl(`/uploads/${file.name}`);
    }
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeGroup) return;
    if (!messageText.trim() && !attachmentUrl) return;
    sendChatMessage({
      kombel_id: activeGroup.id,
      pesan: messageText,
      file_attachment_url: attachmentUrl || undefined,
      file_attachment_name: attachmentName || undefined,
      reply_to_message_id: replyToMsg?.id ?? null,
    });
    setMessageText("");
    setReplyToMsg(null);
    setAttachmentName("");
    setAttachmentUrl("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <div className="grid w-full max-w-full min-w-0 grid-cols-1 overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs lg:h-[640px] lg:grid-cols-12">
      {/* Left Sidebar: Kombel Chat Rooms */}
      <aside className="flex w-full max-w-full min-w-0 flex-col border-b border-slate-200/80 bg-slate-50/70 lg:col-span-4 lg:border-b-0 lg:border-r">
        <div className="flex items-center justify-between border-b border-slate-200/80 px-4 py-3.5">
          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-700">
              Ruang Obrolan Kombel
            </h2>
            <p className="text-[10px] text-slate-500">
              Sinkronisasi instan antar-anggota
            </p>
          </div>
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
              realtimeConnected
                ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200"
                : "bg-slate-100 text-slate-600"
            }`}
          >
            <Radio className="h-2.5 w-2.5" />
            <span>{realtimeConnected ? "Realtime" : "Lokal"}</span>
          </span>
        </div>

        <div className="flex-1 divide-y divide-slate-200/60 overflow-y-auto">
          {activeGroups.map((group) => {
            const msgs = data.kombel_chat_messages.filter(
              (m) => m.kombel_id === group.id
            );
            const lastMsg = msgs[msgs.length - 1];
            const memberCount = data.kombel_members.filter(
              (m) => m.kombel_id === group.id
            ).length;
            const isSelected = activeGroup?.id === group.id;

            return (
              <button
                key={group.id}
                type="button"
                onClick={() => {
                  setSelectedKombelId(group.id);
                  setReplyToMsg(null);
                }}
                className={`flex w-full cursor-pointer flex-col gap-1 px-4 py-3 text-left transition ${
                  isSelected
                    ? "bg-blue-50/90 ring-1 ring-inset ring-blue-200"
                    : "hover:bg-white"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] font-semibold text-blue-700">
                    {group.kode_kombel}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[10px] text-slate-500 tabular-nums">
                    <Users className="h-3 w-3" />
                    {memberCount}
                  </span>
                </div>
                <p className="line-clamp-1 text-xs font-bold text-slate-900">
                  {group.nama_kombel}
                </p>
                <p className="line-clamp-1 text-[11px] text-slate-500">
                  {lastMsg
                    ? lastMsg.pesan
                    : "Belum ada pesan di ruang obrolan ini."}
                </p>
              </button>
            );
          })}
        </div>
      </aside>

      {/* Right Live Chat Window */}
      <section className="flex w-full max-w-full min-w-0 flex-col bg-white lg:col-span-8">
        {activeGroup ? (
          <>
            {/* Room Header */}
            <div className="flex items-center justify-between gap-3 border-b border-slate-200/80 bg-gradient-to-r from-blue-700 via-blue-600 to-cyan-600 px-5 py-3.5 text-white">
              <div className="min-w-0">
                <p className="truncate text-sm font-bold leading-tight">
                  {activeGroup.nama_kombel}
                </p>
                <p className="truncate text-[11px] text-blue-100">
                  {activeGroup.bidang_fokus} • Zona Waktu WITA
                </p>
              </div>
              <span className="shrink-0 rounded-lg bg-white/15 px-2.5 py-1 text-[11px] font-semibold tabular-nums">
                {roomMessages.length} pesan
              </span>
            </div>

            {/* Messages Stream */}
            <div className="flex-1 space-y-3 overflow-y-auto bg-slate-50/60 p-4 sm:p-5">
              {roomMessages.length === 0 ? (
                <div className="flex h-full items-center justify-center text-xs text-slate-500">
                  Mulai percakapan dengan anggota kelompok Kombel ini.
                </div>
              ) : (
                roomMessages.map((msg) => {
                  const sender = data.users.find((u) => u.id === msg.sender_id);
                  const isMe = msg.sender_id === currentUser?.id;
                  const roleInGroup = getMemberRoleInGroup(
                    msg.sender_id,
                    activeGroup.id
                  );
                  const quoted = msg.reply_to_message_id
                    ? data.kombel_chat_messages.find(
                        (m) => m.id === msg.reply_to_message_id
                      )
                    : null;
                  const quotedSender = quoted
                    ? data.users.find((u) => u.id === quoted.sender_id)
                    : null;
                  const isImageAttachment = Boolean(
                    msg.file_attachment_url?.startsWith("data:image/")
                  );

                  return (
                    <div
                      key={msg.id}
                      className={`flex gap-2.5 ${
                        isMe ? "flex-row-reverse" : "flex-row"
                      }`}
                    >
                      <span
                        className={`mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${
                          isMe
                            ? "bg-gradient-to-br from-blue-700 to-cyan-600 text-white"
                            : "bg-slate-200 text-slate-700"
                        }`}
                      >
                        {getInitials(sender?.nama_lengkap ?? "DK")}
                      </span>

                      <div
                        className={`group max-w-[82%] space-y-1 sm:max-w-[70%] ${
                          isMe ? "items-end text-right" : "items-start"
                        }`}
                      >
                        <div
                          className={`flex flex-wrap items-center gap-1.5 text-[10px] ${
                            isMe ? "justify-end" : "justify-start"
                          }`}
                        >
                          <span className="font-semibold text-slate-800">
                            {sender?.nama_lengkap}
                          </span>
                          {roleInGroup && (
                            <span
                              className={`rounded px-1.5 py-0.5 font-semibold ${
                                roleInGroup === "KOORDINATOR"
                                  ? "bg-cyan-100 text-cyan-800"
                                  : roleInGroup === "NOTULIS"
                                  ? "bg-indigo-100 text-indigo-800"
                                  : "bg-slate-200 text-slate-700"
                              }`}
                            >
                              {PERAN_KOMBEL_LABELS[roleInGroup]}
                            </span>
                          )}
                          <span className="text-slate-400 tabular-nums">
                            {formatTimeWita(msg.created_at)}
                          </span>
                        </div>

                        <div
                          className={`rounded-2xl px-3.5 py-2.5 text-left text-xs leading-relaxed shadow-xs ${
                            isMe
                              ? "bg-gradient-to-br from-blue-700 to-blue-600 text-white"
                              : "border border-slate-200/80 bg-white text-slate-800"
                          }`}
                        >
                          {quoted && (
                            <div
                              className={`mb-2 rounded-lg border-l-2 px-2.5 py-1.5 text-[11px] ${
                                isMe
                                  ? "border-cyan-300 bg-white/15 text-blue-50"
                                  : "border-blue-500 bg-slate-50 text-slate-600"
                              }`}
                            >
                              <p className="font-semibold">
                                {quotedSender?.nama_lengkap}
                              </p>
                              <p className="line-clamp-1">{quoted.pesan}</p>
                            </div>
                          )}

                          {msg.pesan && <p>{msg.pesan}</p>}

                          {msg.file_attachment_url && (
                            <div className="mt-2">
                              {isImageAttachment ? (
                                <img
                                  src={msg.file_attachment_url}
                                  alt={msg.file_attachment_name ?? "Lampiran"}
                                  className="max-h-48 rounded-lg border border-white/20 object-cover"
                                />
                              ) : (
                                <span
                                  className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 font-mono text-[10px] ${
                                    isMe
                                      ? "bg-white/15 text-white"
                                      : "border border-slate-200 bg-slate-50 text-blue-700"
                                  }`}
                                >
                                  <FileText className="h-3 w-3" />
                                  {msg.file_attachment_name ??
                                    msg.file_attachment_url}
                                </span>
                              )}
                            </div>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => setReplyToMsg(msg)}
                          className="inline-flex cursor-pointer items-center gap-1 text-[10px] font-medium text-slate-400 opacity-0 transition hover:text-blue-600 group-hover:opacity-100 focus:opacity-100"
                        >
                          <CornerUpLeft className="h-3 w-3" />
                          <span>Balas / Quote</span>
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Composer */}
            <form
              onSubmit={handleSend}
              className="border-t border-slate-200/80 bg-white p-3.5"
            >
              {replyToMsg && (
                <div className="mb-2 flex items-center justify-between gap-2 rounded-xl border border-blue-200 bg-blue-50/70 px-3 py-1.5 text-[11px] text-blue-900">
                  <div className="min-w-0">
                    <span className="font-semibold">
                      Membalas{" "}
                      {
                        data.users.find((u) => u.id === replyToMsg.sender_id)
                          ?.nama_lengkap
                      }
                      :
                    </span>{" "}
                    <span className="truncate text-slate-600">
                      {replyToMsg.pesan}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setReplyToMsg(null)}
                    className="cursor-pointer rounded p-0.5 text-slate-500 hover:bg-white"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}

              {attachmentName && (
                <div className="mb-2 flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px] text-slate-700">
                  <span className="inline-flex items-center gap-1.5 truncate font-mono">
                    {attachmentUrl.startsWith("data:image/") ? (
                      <ImageIcon className="h-3.5 w-3.5 text-blue-600" />
                    ) : (
                      <FileText className="h-3.5 w-3.5 text-blue-600" />
                    )}
                    {attachmentName}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setAttachmentName("");
                      setAttachmentUrl("");
                      if (fileInputRef.current) fileInputRef.current.value = "";
                    }}
                    className="cursor-pointer rounded p-0.5 text-slate-500 hover:bg-slate-200"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}

              <div className="flex items-center gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*,.pdf,.doc,.docx,.txt,.rsc"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  title="Unggah lampiran gambar atau dokumen"
                  className="cursor-pointer rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-slate-600 transition hover:bg-slate-100 hover:text-blue-700"
                >
                  <Paperclip className="h-4 w-4" />
                </button>

                <input
                  type="text"
                  value={messageText}
                  onChange={(e) => setMessageText(e.target.value)}
                  placeholder={`Kirim pesan ke ${activeGroup.kode_kombel}...`}
                  className="min-h-[44px] min-w-0 flex-1 rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2 text-xs text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none sm:min-h-0"
                />

                <button
                  type="submit"
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-700 via-blue-600 to-cyan-600 px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:opacity-95"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Kirim</span>
                </button>
              </div>
            </form>
          </>
        ) : (
          <div className="flex h-64 items-center justify-center text-xs text-slate-500">
            Tidak ada kelompok Kombel aktif.
          </div>
        )}
      </section>
    </div>
  );
}
