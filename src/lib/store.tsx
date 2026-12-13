"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { INITIAL_SEED_DATA } from "@/lib/seed-data";
import { getSupabaseClient } from "@/lib/supabase";
import type {
  KategoriDokumen,
  KategoriTagForum,
  KombelCertificate,
  KombelChatMessage,
  KombelDatabaseState,
  KombelForumReply,
  KombelForumThread,
  KombelGroup,
  KombelKnowledgeDoc,
  KombelMember,
  KombelPresensi,
  KombelSession,
  MasterBidang,
  MetodeSesi,
  PeranKombel,
  SesiQrToken,
  StatusHadir,
  StatusKelulusan,
  StatusSesi,
  TipePresensi,
  UserProfile,
} from "@/types/database";

const STORAGE_KEY = "kombel_diskominfo_kupang_v2";
const AUTH_USER_KEY = "kombel_diskominfo_active_user_v1";
const REALTIME_CHANNEL = "kombel_diskominfo_realtime_v1";
const OFFLINE_QR_QUEUE_KEY = "kombel_offline_qr_queue_v1";

export interface OfflineQrAttendanceItem {
  id: string;
  session_id: string;
  user_id: string;
  tokenOrCode: string;
  koordinat_gps?: string;
  perangkat_info?: string;
  catatan_refleksi?: string;
  scanned_at: string;
}

export interface ToastMessage {
  id: string;
  type: "success" | "error" | "info";
  title: string;
  description?: string;
}

interface ProposeGroupInput {
  kode_kombel: string;
  nama_kombel: string;
  deskripsi: string;
  bidang_fokus: string;
  kuota_maksimal: number;
}

interface CreateSessionInput {
  kombel_id: string;
  judul_topik: string;
  deskripsi_materi: string;
  narasumber_id: string;
  metode: MetodeSesi;
  lokasi_atau_link_meeting: string;
  waktu_mulai: string;
  waktu_selesai: string;
  bobot_jp: number;
  kode_presensi: string;
}

interface CheckInInput {
  session_id: string;
  kode_presensi: string;
  status_hadir: StatusHadir;
  catatan_refleksi: string;
}

interface CreateForumInput {
  kombel_id: string | null;
  judul: string;
  konten: string;
  tag_bidang: string;
  kategori_tag: KategoriTagForum;
  tags: string[];
  attachment_name?: string;
}

interface SendChatInput {
  kombel_id: string;
  pesan: string;
  file_attachment_url?: string;
  file_attachment_name?: string;
  reply_to_message_id?: string | null;
}

interface QrCheckInInput {
  session_id: string;
  tokenOrCode: string;
  koordinat_gps?: string;
  perangkat_info?: string;
}

interface BarcodeKioskInput {
  session_id: string;
  nipOrPayload: string;
}

interface BarcodeKioskResult {
  ok: boolean;
  user?: UserProfile;
  alreadyCheckedIn?: boolean;
  error?: string;
}

interface AddKnowledgeInput {
  kombel_id: string;
  session_id: string | null;
  judul_dokumen: string;
  kategori: KategoriDokumen;
  file_url: string;
  ringkasan_eksekutif: string;
}

interface MasterBidangInput {
  kode_bidang: string;
  nama_bidang: string;
  kepala_bidang: string;
  jumlah_pegawai: number;
}

interface KombelContextValue {
  data: KombelDatabaseState;
  currentUser: UserProfile | null;
  isHydrated: boolean;
  toasts: ToastMessage[];
  dismissToast: (id: string) => void;
  pushToast: (toast: Omit<ToastMessage, "id">) => void;

  // Auth & RBAC
  loginAsUser: (userId: string) => void;
  loginWithCredentials: (identifier: string) => boolean;
  logout: () => void;
  canAccessAdmin: boolean;
  isSuperadmin: boolean;
  canCreateSessionOrRepo: boolean;

  // Groups
  joinGroup: (kombelId: string) => void;
  leaveGroup: (kombelId: string) => void;
  proposeGroup: (input: ProposeGroupInput) => void;
  approveGroup: (kombelId: string) => void;
  rejectGroup: (kombelId: string) => void;
  toggleArchiveGroup: (kombelId: string) => void;
  updateMemberRole: (memberId: string, peran: PeranKombel) => void;

  // Sessions & Presensi
  createSession: (input: CreateSessionInput) => void;
  updateSessionStatus: (sessionId: string, status: StatusSesi) => void;
  checkInPresensi: (input: CheckInInput) => boolean;
  generateQrToken: (
    sessionId: string,
    tipe: TipePresensi,
    durationSeconds?: number
  ) => SesiQrToken;
  checkInViaQrToken: (input: QrCheckInInput) => {
    ok: boolean;
    tipe?: TipePresensi;
    error?: string;
  };
  savePresensiRefleksi: (sessionId: string, catatanRefleksi: string) => boolean;
  isOnline: boolean;
  offlineQrQueue: OfflineQrAttendanceItem[];
  queueOfflineQrCheckIn: (
    input: QrCheckInInput & { catatan_refleksi?: string }
  ) => { ok: boolean; queueId?: string; error?: string };
  updateOfflineQrRefleksi: (
    queueId: string,
    catatanRefleksi: string
  ) => boolean;
  syncOfflineQrQueue: () => number;
  checkInViaBarcodeKiosk: (input: BarcodeKioskInput) => BarcodeKioskResult;
  updatePresensiByManager: (
    presensiId: string,
    statusHadir: StatusHadir,
    kelulusan: StatusKelulusan
  ) => void;
  submitSessionReport: (sessionId: string) => void;
  verifySessionReport: (
    sessionId: string,
    approved: boolean,
    catatan?: string
  ) => void;

  // Forum & Live Chat
  createForumThread: (input: CreateForumInput) => string;
  addForumReply: (
    forumId: string,
    konten: string,
    attachmentName?: string,
    lampiranUrl?: string
  ) => void;
  markReplyAsSolution: (forumId: string, replyId: string) => void;
  upvoteReply: (replyId: string) => void;
  togglePinThread: (threadId: string) => void;
  incrementThreadViews: (threadId: string) => void;
  sendChatMessage: (input: SendChatInput) => void;
  realtimeConnected: boolean;

  // Knowledge Repo
  addKnowledgeDoc: (input: AddKnowledgeInput) => void;
  incrementDownloadCount: (docId: string) => void;

  // Certificates & Survey & SIMPEG
  issueCollectiveCertificates: (sessionId: string) => number;
  submitEvaluationSurvey: (
    certId: string,
    rating: number,
    feedback: string
  ) => void;
  syncSimpegCertificate: (certId: string) => void;
  syncAllSimpegForUser: (userId: string) => void;

  // Master Bidang
  addMasterBidang: (input: MasterBidangInput) => void;
  updateMasterBidang: (id: string, input: MasterBidangInput) => void;

  // Reset
  resetDemoData: () => void;
}

const KombelContext = createContext<KombelContextValue | undefined>(undefined);

function makeId(prefix: string): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function KombelStoreProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [data, setData] = useState<KombelDatabaseState>(INITIAL_SEED_DATA);
  const [activeUserId, setActiveUserId] = useState<string | null>(null);
  const [isHydrated, setIsHydrated] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [realtimeConnected, setRealtimeConnected] = useState(false);
  const [isOnline, setIsOnline] = useState(true);
  const [offlineQrQueue, setOfflineQrQueue] = useState<
    OfflineQrAttendanceItem[]
  >([]);
  const offlineQueueRef = useRef<OfflineQrAttendanceItem[]>([]);

  useEffect(() => {
    offlineQueueRef.current = offlineQrQueue;
  }, [offlineQrQueue]);

  const broadcastStateUpdate = useCallback((nextState: KombelDatabaseState) => {
    try {
      if (typeof window !== "undefined" && "BroadcastChannel" in window) {
        const ch = new BroadcastChannel(REALTIME_CHANNEL);
        ch.postMessage({ type: "STATE_SYNC", payload: nextState });
        ch.close();
      }
    } catch {
      // Ignore BroadcastChannel errors
    }
  }, []);

  useEffect(() => {
    try {
      const savedData = window.localStorage.getItem(STORAGE_KEY);
      if (savedData) {
        const parsed = JSON.parse(savedData) as KombelDatabaseState;
        if (
          parsed &&
          Array.isArray(parsed.users) &&
          Array.isArray(parsed.kombel_groups) &&
          Array.isArray(parsed.kombel_chat_messages) &&
          Array.isArray(parsed.sesi_qr_tokens)
        ) {
          setData(parsed);
        }
      }
      const savedUser = window.localStorage.getItem(AUTH_USER_KEY);
      if (savedUser === "SIGNED_OUT") {
        setActiveUserId(null);
      } else if (savedUser) {
        setActiveUserId(savedUser);
      }
      const savedQueue = window.localStorage.getItem(OFFLINE_QR_QUEUE_KEY);
      if (savedQueue) {
        const parsedQueue = JSON.parse(savedQueue) as OfflineQrAttendanceItem[];
        if (Array.isArray(parsedQueue)) {
          setOfflineQrQueue(parsedQueue);
          offlineQueueRef.current = parsedQueue;
        }
      }
      setIsOnline(typeof navigator !== "undefined" ? navigator.onLine : true);
    } catch {
      // Fall back to seed data
    } finally {
      setIsHydrated(true);
    }
  }, []);

  // Multi-tab real-time sync (BroadcastChannel) + Supabase Realtime when configured
  useEffect(() => {
    if (!isHydrated) return;

    let bc: BroadcastChannel | null = null;
    try {
      if (typeof window !== "undefined" && "BroadcastChannel" in window) {
        bc = new BroadcastChannel(REALTIME_CHANNEL);
        bc.onmessage = (event) => {
          if (event.data?.type === "STATE_SYNC" && event.data?.payload) {
            setData(event.data.payload as KombelDatabaseState);
          }
        };
        setRealtimeConnected(true);
      }
    } catch {
      // BroadcastChannel unavailable
    }

    const supabase = getSupabaseClient();
    const channel = supabase
      ? supabase
          .channel("kombel-realtime-sync")
          .on(
            "postgres_changes",
            { event: "INSERT", schema: "public", table: "kombel_chat_messages" },
            (payload) => {
              const row = payload.new as KombelChatMessage;
              setData((prev) =>
                prev.kombel_chat_messages.some((m) => m.id === row.id)
                  ? prev
                  : {
                      ...prev,
                      kombel_chat_messages: [...prev.kombel_chat_messages, row],
                    }
              );
            }
          )
          .on(
            "postgres_changes",
            { event: "*", schema: "public", table: "kombel_presensi" },
            (payload) => {
              const row = payload.new as KombelPresensi;
              if (!row?.id) return;
              setData((prev) => {
                const exists = prev.kombel_presensi.some((p) => p.id === row.id);
                return {
                  ...prev,
                  kombel_presensi: exists
                    ? prev.kombel_presensi.map((p) => (p.id === row.id ? row : p))
                    : [...prev.kombel_presensi, row],
                };
              });
            }
          )
          .subscribe((status) => {
            if (status === "SUBSCRIBED") {
              setRealtimeConnected(true);
            }
          })
      : null;

    return () => {
      if (bc) bc.close();
      if (supabase && channel) {
        supabase.removeChannel(channel);
      }
    };
  }, [isHydrated]);

  useEffect(() => {
    if (!isHydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Ignore storage quota errors
    }
  }, [data, isHydrated]);

  useEffect(() => {
    if (!isHydrated) return;
    try {
      window.localStorage.setItem(
        AUTH_USER_KEY,
        activeUserId ? activeUserId : "SIGNED_OUT"
      );
    } catch {
      // Ignore storage errors
    }
  }, [activeUserId, isHydrated]);

  useEffect(() => {
    if (!isHydrated) return;
    try {
      window.localStorage.setItem(
        OFFLINE_QR_QUEUE_KEY,
        JSON.stringify(offlineQrQueue)
      );
    } catch {
      // Ignore storage errors
    }
  }, [offlineQrQueue, isHydrated]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback(
    (toast: Omit<ToastMessage, "id">) => {
      const id = makeId("toast");
      setToasts((prev) => [...prev.slice(-3), { ...toast, id }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4500);
    },
    []
  );

  const currentUser = useMemo(() => {
    if (!activeUserId) return null;
    return data.users.find((u) => u.id === activeUserId) ?? null;
  }, [activeUserId, data.users]);

  const isSuperadmin = currentUser?.role === "SUPERADMIN_DISKOMINFO";
  const canAccessAdmin =
    currentUser?.role === "SUPERADMIN_DISKOMINFO" ||
    currentUser?.role === "KOORDINATOR_KOMBEL";
  const canCreateSessionOrRepo =
    currentUser?.role === "SUPERADMIN_DISKOMINFO" ||
    currentUser?.role === "KOORDINATOR_KOMBEL" ||
    currentUser?.role === "NOTULIS_ADMINISTRATOR";

  const loginAsUser = useCallback(
    (userId: string) => {
      const target = data.users.find((u) => u.id === userId);
      if (!target) return;
      setActiveUserId(target.id);
      pushToast({
        type: "info",
        title: `Masuk sebagai ${target.nama_lengkap}`,
        description: `Peran aktif: ${target.role}`,
      });
    },
    [data.users, pushToast]
  );

  const loginWithCredentials = useCallback(
    (identifier: string) => {
      const needle = identifier.trim().toLowerCase();
      if (!needle) return false;
      const found = data.users.find(
        (u) =>
          u.email.toLowerCase() === needle ||
          u.nip_atau_nik.toLowerCase() === needle
      );
      if (!found) {
        pushToast({
          type: "error",
          title: "Akun tidak ditemukan",
          description: "Gunakan email @kupangkab.go.id atau NIP/NIK terdaftar.",
        });
        return false;
      }
      setActiveUserId(found.id);
      pushToast({
        type: "success",
        title: "Autentikasi berhasil",
        description: `Selamat datang, ${found.nama_lengkap}`,
      });
      return true;
    },
    [data.users, pushToast]
  );

  const logout = useCallback(() => {
    setActiveUserId(null);
  }, []);

  const joinGroup = useCallback(
    (kombelId: string) => {
      if (!currentUser) return;
      const group = data.kombel_groups.find((g) => g.id === kombelId);
      if (!group) return;
      const existing = data.kombel_members.find(
        (m) => m.kombel_id === kombelId && m.user_id === currentUser.id
      );
      if (existing) return;

      const count = data.kombel_members.filter(
        (m) => m.kombel_id === kombelId
      ).length;
      if (count >= group.kuota_maksimal) {
        pushToast({
          type: "error",
          title: "Kuota kelompok penuh",
          description: `Maksimal ${group.kuota_maksimal} anggota telah tercapai.`,
        });
        return;
      }

      const newMember: KombelMember = {
        id: makeId("m"),
        kombel_id: kombelId,
        user_id: currentUser.id,
        peran_kombel: "ANGGOTA",
        joined_at: new Date().toISOString(),
      };
      setData((prev) => ({
        ...prev,
        kombel_members: [...prev.kombel_members, newMember],
      }));
      pushToast({
        type: "success",
        title: "Berhasil bergabung ke Kombel",
        description: group.nama_kombel,
      });
    },
    [currentUser, data.kombel_groups, data.kombel_members, pushToast]
  );

  const leaveGroup = useCallback(
    (kombelId: string) => {
      if (!currentUser) return;
      setData((prev) => ({
        ...prev,
        kombel_members: prev.kombel_members.filter(
          (m) => !(m.kombel_id === kombelId && m.user_id === currentUser.id)
        ),
      }));
      pushToast({
        type: "info",
        title: "Keanggotaan diperbarui",
        description: "Anda telah keluar dari kelompok Kombel.",
      });
    },
    [currentUser, pushToast]
  );

  const proposeGroup = useCallback(
    (input: ProposeGroupInput) => {
      if (!currentUser) return;
      const autoApproved = currentUser.role === "SUPERADMIN_DISKOMINFO";
      const newGroupId = makeId("kombel");
      const newGroup: KombelGroup = {
        id: newGroupId,
        kode_kombel: input.kode_kombel.trim().toUpperCase(),
        nama_kombel: input.nama_kombel.trim(),
        deskripsi: input.deskripsi.trim(),
        bidang_fokus: input.bidang_fokus,
        kuota_maksimal: input.kuota_maksimal || 40,
        status: "AKTIF",
        approval_status: autoApproved ? "DISETUJUI" : "MENUNGGU",
        banner_url: "",
        created_by: currentUser.id,
        created_at: new Date().toISOString(),
      };
      const creatorMembership: KombelMember = {
        id: makeId("m"),
        kombel_id: newGroupId,
        user_id: currentUser.id,
        peran_kombel: "KOORDINATOR",
        joined_at: new Date().toISOString(),
      };
      setData((prev) => ({
        ...prev,
        kombel_groups: [newGroup, ...prev.kombel_groups],
        kombel_members: [...prev.kombel_members, creatorMembership],
      }));
      pushToast({
        type: "success",
        title: autoApproved
          ? "Kelompok Kombel berhasil dibuat"
          : "Usulan Kombel dikirim ke Superadmin",
        description: autoApproved
          ? `${newGroup.nama_kombel} langsung aktif.`
          : "Menunggu persetujuan Superadmin Diskominfo.",
      });
    },
    [currentUser, pushToast]
  );

  const approveGroup = useCallback(
    (kombelId: string) => {
      setData((prev) => ({
        ...prev,
        kombel_groups: prev.kombel_groups.map((g) =>
          g.id === kombelId
            ? { ...g, approval_status: "DISETUJUI", status: "AKTIF" }
            : g
        ),
      }));
      pushToast({
        type: "success",
        title: "Kelompok Kombel disetujui",
        description: "Kelompok kini aktif dan terbuka untuk pendaftaran anggota.",
      });
    },
    [pushToast]
  );

  const rejectGroup = useCallback(
    (kombelId: string) => {
      setData((prev) => ({
        ...prev,
        kombel_groups: prev.kombel_groups.map((g) =>
          g.id === kombelId ? { ...g, approval_status: "DITOLAK" } : g
        ),
      }));
      pushToast({
        type: "info",
        title: "Usulan Kombel ditolak",
      });
    },
    [pushToast]
  );

  const toggleArchiveGroup = useCallback(
    (kombelId: string) => {
      setData((prev) => ({
        ...prev,
        kombel_groups: prev.kombel_groups.map((g) =>
          g.id === kombelId
            ? { ...g, status: g.status === "AKTIF" ? "ARSIP" : "AKTIF" }
            : g
        ),
      }));
      pushToast({
        type: "info",
        title: "Status kelompok diperbarui",
      });
    },
    [pushToast]
  );

  const updateMemberRole = useCallback(
    (memberId: string, peran: PeranKombel) => {
      setData((prev) => ({
        ...prev,
        kombel_members: prev.kombel_members.map((m) =>
          m.id === memberId ? { ...m, peran_kombel: peran } : m
        ),
      }));
      pushToast({
        type: "success",
        title: "Peran anggota diperbarui",
      });
    },
    [pushToast]
  );

  const createSession = useCallback(
    (input: CreateSessionInput) => {
      const newSession: KombelSession = {
        id: makeId("sesi"),
        kombel_id: input.kombel_id,
        judul_topik: input.judul_topik.trim(),
        deskripsi_materi: input.deskripsi_materi.trim(),
        narasumber_id: input.narasumber_id,
        metode: input.metode,
        lokasi_atau_link_meeting: input.lokasi_atau_link_meeting.trim(),
        waktu_mulai: input.waktu_mulai,
        waktu_selesai: input.waktu_selesai,
        bobot_jp: Number(input.bobot_jp) || 2,
        status_sesi: "TERJADWAL",
        kode_presensi: input.kode_presensi.trim().toUpperCase(),
        status_laporan: "BELUM_DILAPORKAN",
        created_at: new Date().toISOString(),
      };
      setData((prev) => ({
        ...prev,
        kombel_sessions: [newSession, ...prev.kombel_sessions],
      }));
      pushToast({
        type: "success",
        title: "Sesi Sharing Session dijadwalkan",
        description: `${newSession.judul_topik} (${newSession.bobot_jp} JP)`,
      });
    },
    [pushToast]
  );

  const updateSessionStatus = useCallback(
    (sessionId: string, status: StatusSesi) => {
      setData((prev) => ({
        ...prev,
        kombel_sessions: prev.kombel_sessions.map((s) =>
          s.id === sessionId ? { ...s, status_sesi: status } : s
        ),
      }));
      pushToast({
        type: "info",
        title: `Status sesi diubah ke ${status}`,
      });
    },
    [pushToast]
  );

  const checkInPresensi = useCallback(
    (input: CheckInInput) => {
      if (!currentUser) return false;
      const session = data.kombel_sessions.find(
        (s) => s.id === input.session_id
      );
      if (!session) return false;

      if (
        input.kode_presensi.trim().toUpperCase() !==
        session.kode_presensi.trim().toUpperCase()
      ) {
        pushToast({
          type: "error",
          title: "Kode presensi tidak sesuai",
          description: `Periksa kembali kode sesi dari fasilitator (contoh: ${session.kode_presensi}).`,
        });
        return false;
      }

      if (input.catatan_refleksi.trim().length < 10) {
        pushToast({
          type: "error",
          title: "Refleksi belajar terlalu singkat",
          description: "Tuliskan minimal 10 karakter hal baru yang dipelajari.",
        });
        return false;
      }

      const existing = data.kombel_presensi.find(
        (p) =>
          p.session_id === input.session_id && p.user_id === currentUser.id
      );

      if (existing) {
        setData((prev) => ({
          ...prev,
          kombel_presensi: prev.kombel_presensi.map((p) =>
            p.id === existing.id
              ? {
                  ...p,
                  status_hadir: input.status_hadir,
                  catatan_refleksi: input.catatan_refleksi.trim(),
                  waktu_check_in: new Date().toISOString(),
                  metode_presensi: "INPUT_MANUAL_NOTULIS",
                  kode_token_terpakai: input.kode_presensi.trim().toUpperCase(),
                }
              : p
          ),
        }));
      } else {
        const record: KombelPresensi = {
          id: makeId("pres"),
          session_id: input.session_id,
          user_id: currentUser.id,
          waktu_check_in: new Date().toISOString(),
          status_hadir: input.status_hadir,
          catatan_refleksi: input.catatan_refleksi.trim(),
          status_kelulusan: "BELUM_DINILAI",
          metode_presensi: "INPUT_MANUAL_NOTULIS",
          kode_token_terpakai: input.kode_presensi.trim().toUpperCase(),
          perangkat_info: "Input Kode Sesi",
        };
        setData((prev) => ({
          ...prev,
          kombel_presensi: [...prev.kombel_presensi, record],
        }));
      }

      pushToast({
        type: "success",
        title: "Check-In & Refleksi tercatat",
        description: "Presensi Anda telah tersimpan pada sesi ini.",
      });
      return true;
    },
    [currentUser, data.kombel_presensi, data.kombel_sessions, pushToast]
  );

  const generateQrToken = useCallback(
    (sessionId: string, tipe: TipePresensi, durationSeconds = 60): SesiQrToken => {
      const sixDigit = String(Math.floor(100000 + Math.random() * 900000));
      const shortSession = sessionId.slice(-4);
      const token: SesiQrToken = {
        id: makeId("qr"),
        session_id: sessionId,
        token_unik: `KOMBEL-QR-${shortSession}-${sixDigit}`,
        kode_cadangan: sixDigit,
        tipe_presensi: tipe,
        expires_at: new Date(Date.now() + durationSeconds * 1000).toISOString(),
        created_by: currentUser?.id ?? data.users[0].id,
        created_at: new Date().toISOString(),
      };
      setData((prev) => {
        const next: KombelDatabaseState = {
          ...prev,
          sesi_qr_tokens: [
            token,
            ...prev.sesi_qr_tokens.filter(
              (t) => !(t.session_id === sessionId && t.tipe_presensi === tipe)
            ),
          ],
        };
        broadcastStateUpdate(next);
        return next;
      });
      return token;
    },
    [broadcastStateUpdate, currentUser?.id, data.users]
  );

  const checkInViaQrToken = useCallback(
    (input: QrCheckInInput) => {
      if (!currentUser) {
        return { ok: false, error: "Silakan login terlebih dahulu." };
      }

      const raw = input.tokenOrCode.trim();
      const needle = raw.toUpperCase();
      const session = data.kombel_sessions.find(
        (s) => s.id === input.session_id
      );

      // Match active dynamic QR token, 6-digit backup code, or session code
      const matchedToken = data.sesi_qr_tokens.find(
        (t) =>
          (t.session_id === input.session_id || !input.session_id) &&
          (t.token_unik.toUpperCase() === needle ||
            t.kode_cadangan.toUpperCase() === needle)
      );

      const targetSession =
        session ??
        (matchedToken
          ? data.kombel_sessions.find((s) => s.id === matchedToken.session_id)
          : undefined);

      if (!targetSession) {
        return { ok: false, error: "Sesi belajar tidak ditemukan." };
      }

      const isBackupSessionCode =
        targetSession.kode_presensi.toUpperCase() === needle;

      if (!matchedToken && !isBackupSessionCode) {
        return {
          ok: false,
          error: "QR Code atau kode token 6-digit tidak valid untuk sesi ini.",
        };
      }

      if (matchedToken && new Date(matchedToken.expires_at).getTime() < Date.now()) {
        return {
          ok: false,
          error:
            "Token QR telah kedaluwarsa (rotasi 60 detik). Pindai QR terbaru di layar.",
        };
      }

      const tipe: TipePresensi = matchedToken?.tipe_presensi ?? "CHECK_IN";
      const nowIso = new Date().toISOString();
      const deviceInfo =
        input.perangkat_info ||
        (typeof navigator !== "undefined"
          ? navigator.userAgent.slice(0, 64)
          : "Web Client");

      setData((prev) => {
        const existing = prev.kombel_presensi.find(
          (p) =>
            p.session_id === targetSession.id && p.user_id === currentUser.id
        );
        const nextPresensi = existing
          ? prev.kombel_presensi.map((p) =>
              p.id === existing.id
                ? {
                    ...p,
                    status_hadir: "HADIR" as StatusHadir,
                    waktu_check_in:
                      tipe === "CHECK_IN" ? nowIso : p.waktu_check_in,
                    waktu_check_out:
                      tipe === "CHECK_OUT" ? nowIso : p.waktu_check_out,
                    metode_presensi: "SCAN_QR_PESERTA" as const,
                    kode_token_terpakai:
                      matchedToken?.kode_cadangan ?? needle,
                    koordinat_gps: input.koordinat_gps ?? p.koordinat_gps,
                    perangkat_info: deviceInfo,
                  }
                : p
            )
          : [
              ...prev.kombel_presensi,
              {
                id: makeId("pres"),
                session_id: targetSession.id,
                user_id: currentUser.id,
                waktu_check_in: nowIso,
                waktu_check_out: tipe === "CHECK_OUT" ? nowIso : undefined,
                status_hadir: "HADIR" as StatusHadir,
                catatan_refleksi: "",
                status_kelulusan: "BELUM_DINILAI" as StatusKelulusan,
                metode_presensi: "SCAN_QR_PESERTA" as const,
                kode_token_terpakai: matchedToken?.kode_cadangan ?? needle,
                koordinat_gps: input.koordinat_gps,
                perangkat_info: deviceInfo,
              },
            ];
        const next = { ...prev, kombel_presensi: nextPresensi };
        broadcastStateUpdate(next);
        return next;
      });

      pushToast({
        type: "success",
        title:
          tipe === "CHECK_OUT"
            ? "Check-Out QR tercatat"
            : "Presensi QR berhasil dicatat",
        description: "Silakan lengkapi catatan refleksi belajar singkat.",
      });
      return { ok: true, tipe };
    },
    [
      broadcastStateUpdate,
      currentUser,
      data.kombel_sessions,
      data.sesi_qr_tokens,
      pushToast,
    ]
  );

  const savePresensiRefleksi = useCallback(
    (sessionId: string, catatanRefleksi: string) => {
      if (!currentUser) return false;
      if (catatanRefleksi.trim().length < 10) {
        pushToast({
          type: "error",
          title: "Refleksi terlalu singkat",
          description: "Tuliskan minimal 10 karakter ringkasan pembelajaran.",
        });
        return false;
      }

      setData((prev) => {
        const next = {
          ...prev,
          kombel_presensi: prev.kombel_presensi.map((p) =>
            p.session_id === sessionId && p.user_id === currentUser.id
              ? { ...p, catatan_refleksi: catatanRefleksi.trim() }
              : p
          ),
        };
        broadcastStateUpdate(next);
        return next;
      });

      pushToast({
        type: "success",
        title: "Refleksi belajar tersimpan",
        description: "Syarat refleksi klaim JP telah dilengkapi.",
      });
      return true;
    },
    [broadcastStateUpdate, currentUser, pushToast]
  );

  const queueOfflineQrCheckIn = useCallback(
    (input: QrCheckInInput & { catatan_refleksi?: string }) => {
      if (!currentUser) {
        return { ok: false, error: "Silakan login terlebih dahulu." };
      }

      const raw = input.tokenOrCode.trim();
      if (!raw) {
        return { ok: false, error: "Kode token atau QR Code kosong." };
      }

      const matchedToken = data.sesi_qr_tokens.find(
        (t) =>
          (t.session_id === input.session_id || !input.session_id) &&
          (t.token_unik.toUpperCase() === raw.toUpperCase() ||
            t.kode_cadangan.toUpperCase() === raw.toUpperCase())
      );

      const targetSession =
        data.kombel_sessions.find((s) => s.id === input.session_id) ??
        (matchedToken
          ? data.kombel_sessions.find((s) => s.id === matchedToken.session_id)
          : data.kombel_sessions[0]);

      if (!targetSession) {
        return { ok: false, error: "Sesi belajar tidak ditemukan." };
      }

      const queueItem: OfflineQrAttendanceItem = {
        id: makeId("offline-qr"),
        session_id: targetSession.id,
        user_id: currentUser.id,
        tokenOrCode: raw,
        koordinat_gps: input.koordinat_gps,
        perangkat_info:
          input.perangkat_info ||
          (typeof navigator !== "undefined"
            ? navigator.userAgent.slice(0, 64)
            : "PWA Offline Client"),
        catatan_refleksi: input.catatan_refleksi,
        scanned_at: new Date().toISOString(),
      };

      setOfflineQrQueue((prev) => {
        const next = [
          ...prev.filter(
            (q) =>
              !(
                q.session_id === targetSession.id &&
                q.user_id === currentUser.id
              )
          ),
          queueItem,
        ];
        offlineQueueRef.current = next;
        return next;
      });

      if (typeof navigator !== "undefined" && "serviceWorker" in navigator) {
        navigator.serviceWorker.ready
          .then((reg) => {
            const regWithSync = reg as ServiceWorkerRegistration & {
              sync?: { register: (tag: string) => Promise<void> };
            };
            if (regWithSync.sync) {
              return regWithSync.sync.register("kombel-qr-presensi-sync");
            }
          })
          .catch(() => {});
      }

      pushToast({
        type: "info",
        title: "Presensi QR disimpan ke antrean offline",
        description:
          "Akan tersinkronisasi otomatis saat koneksi internet kembali.",
      });
      return { ok: true, queueId: queueItem.id };
    },
    [currentUser, data.kombel_sessions, data.sesi_qr_tokens, pushToast]
  );

  const updateOfflineQrRefleksi = useCallback(
    (queueId: string, catatanRefleksi: string) => {
      if (catatanRefleksi.trim().length < 10) {
        pushToast({
          type: "error",
          title: "Refleksi terlalu singkat",
          description: "Tuliskan minimal 10 karakter ringkasan pembelajaran.",
        });
        return false;
      }

      setOfflineQrQueue((prev) => {
        const next = prev.map((q) =>
          q.id === queueId
            ? { ...q, catatan_refleksi: catatanRefleksi.trim() }
            : q
        );
        offlineQueueRef.current = next;
        return next;
      });

      pushToast({
        type: "success",
        title: "Refleksi & presensi offline tersimpan",
        description:
          "Antrean akan disinkronkan otomatis saat perangkat kembali online.",
      });
      return true;
    },
    [pushToast]
  );

  const syncOfflineQrQueue = useCallback(() => {
    const pending = offlineQueueRef.current;
    if (pending.length === 0) return 0;

    let syncedCount = 0;

    setData((prev) => {
      let updatedPresensi = [...prev.kombel_presensi];

      for (const item of pending) {
        const needle = item.tokenOrCode.trim().toUpperCase();
        const matchedToken = prev.sesi_qr_tokens.find(
          (t) =>
            (t.session_id === item.session_id || !item.session_id) &&
            (t.token_unik.toUpperCase() === needle ||
              t.kode_cadangan.toUpperCase() === needle)
        );

        const targetSession =
          prev.kombel_sessions.find((s) => s.id === item.session_id) ??
          (matchedToken
            ? prev.kombel_sessions.find((s) => s.id === matchedToken.session_id)
            : undefined);

        if (!targetSession) continue;

        const isValidOfflineToken =
          Boolean(matchedToken) ||
          targetSession.kode_presensi.toUpperCase() === needle ||
          needle.startsWith("KOMBEL-QR-") ||
          /^\d{6}$/.test(needle);

        if (!isValidOfflineToken) continue;

        syncedCount += 1;
        const existingIdx = updatedPresensi.findIndex(
          (p) =>
            p.session_id === targetSession.id && p.user_id === item.user_id
        );
        const deviceInfo = `${item.perangkat_info || "PWA Mobile"} (Offline Queue Sync)`;
        const reflection = item.catatan_refleksi?.trim() ?? "";

        if (existingIdx >= 0) {
          const existing = updatedPresensi[existingIdx];
          updatedPresensi[existingIdx] = {
            ...existing,
            status_hadir: "HADIR",
            waktu_check_in: item.scanned_at,
            catatan_refleksi: reflection || existing.catatan_refleksi,
            metode_presensi: "SCAN_QR_PESERTA",
            kode_token_terpakai: matchedToken?.kode_cadangan ?? needle,
            koordinat_gps: item.koordinat_gps ?? existing.koordinat_gps,
            perangkat_info: deviceInfo,
          };
        } else {
          updatedPresensi.push({
            id: makeId("pres"),
            session_id: targetSession.id,
            user_id: item.user_id,
            waktu_check_in: item.scanned_at,
            status_hadir: "HADIR",
            catatan_refleksi: reflection,
            status_kelulusan: "BELUM_DINILAI",
            metode_presensi: "SCAN_QR_PESERTA",
            kode_token_terpakai: matchedToken?.kode_cadangan ?? needle,
            koordinat_gps: item.koordinat_gps,
            perangkat_info: deviceInfo,
          });
        }
      }

      const next = { ...prev, kombel_presensi: updatedPresensi };
      broadcastStateUpdate(next);
      return next;
    });

    offlineQueueRef.current = [];
    setOfflineQrQueue([]);

    if (syncedCount > 0) {
      pushToast({
        type: "success",
        title: `${syncedCount} presensi QR offline berhasil disinkronkan`,
        description: "Data kehadiran dan refleksi kini tercatat di server.",
      });
    }
    return syncedCount;
  }, [broadcastStateUpdate, pushToast]);

  useEffect(() => {
    if (!isHydrated || typeof window === "undefined") return;

    if (navigator.onLine && offlineQueueRef.current.length > 0) {
      syncOfflineQrQueue();
    }

    const handleOnline = () => {
      setIsOnline(true);
      if (offlineQueueRef.current.length > 0) {
        syncOfflineQrQueue();
      } else {
        pushToast({
          type: "success",
          title: "Koneksi internet tersambung kembali",
        });
      }
    };

    const handleOffline = () => {
      setIsOnline(false);
      pushToast({
        type: "info",
        title: "Anda sedang offline",
        description:
          "Bank Pengetahuan tersimpan tetap dapat dibaca & scan QR masuk antrean lokal.",
      });
    };

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, [isHydrated, pushToast, syncOfflineQrQueue]);

  const checkInViaBarcodeKiosk = useCallback(
    (input: BarcodeKioskInput): BarcodeKioskResult => {
      const raw = input.nipOrPayload.trim();
      if (!raw) {
        return { ok: false, error: "Kode barcode / NIP kosong." };
      }

      // Support either raw NIP/NIK or QR payload format `KOMBEL-ID|<nip>|<id>`
      const parts = raw.split("|");
      const needle = (parts[0] === "KOMBEL-ID" && parts[1] ? parts[1] : raw)
        .trim()
        .toLowerCase();

      const user = data.users.find(
        (u) =>
          u.nip_atau_nik.toLowerCase() === needle ||
          u.id.toLowerCase() === needle
      );

      if (!user) {
        return {
          ok: false,
          error: `Pegawai dengan NIP/NIK "${raw}" tidak ditemukan.`,
        };
      }

      const existing = data.kombel_presensi.find(
        (p) => p.session_id === input.session_id && p.user_id === user.id
      );

      if (existing && existing.status_hadir === "HADIR") {
        return {
          ok: true,
          user,
          alreadyCheckedIn: true,
        };
      }

      const nowIso = new Date().toISOString();
      setData((prev) => {
        const nextPresensi = existing
          ? prev.kombel_presensi.map((p) =>
              p.id === existing.id
                ? {
                    ...p,
                    status_hadir: "HADIR" as StatusHadir,
                    waktu_check_in: nowIso,
                    metode_presensi: "SCAN_BARCODE_PANITIA" as const,
                    kode_token_terpakai: user.nip_atau_nik,
                    perangkat_info: "Scanner Panitia (Kiosk Mode)",
                  }
                : p
            )
          : [
              ...prev.kombel_presensi,
              {
                id: makeId("pres"),
                session_id: input.session_id,
                user_id: user.id,
                waktu_check_in: nowIso,
                status_hadir: "HADIR" as StatusHadir,
                catatan_refleksi:
                  "Hadir via pemindaian Barcode ID Card di meja registrasi panitia.",
                status_kelulusan: "BELUM_DINILAI" as StatusKelulusan,
                metode_presensi: "SCAN_BARCODE_PANITIA" as const,
                kode_token_terpakai: user.nip_atau_nik,
                perangkat_info: "Scanner Panitia (Kiosk Mode)",
              },
            ];
        const next = { ...prev, kombel_presensi: nextPresensi };
        broadcastStateUpdate(next);
        return next;
      });

      return { ok: true, user, alreadyCheckedIn: false };
    },
    [broadcastStateUpdate, data.kombel_presensi, data.users]
  );

  const updatePresensiByManager = useCallback(
    (
      presensiId: string,
      statusHadir: StatusHadir,
      kelulusan: StatusKelulusan
    ) => {
      setData((prev) => ({
        ...prev,
        kombel_presensi: prev.kombel_presensi.map((p) =>
          p.id === presensiId
            ? { ...p, status_hadir: statusHadir, status_kelulusan: kelulusan }
            : p
        ),
      }));
    },
    []
  );

  const submitSessionReport = useCallback(
    (sessionId: string) => {
      setData((prev) => ({
        ...prev,
        kombel_sessions: prev.kombel_sessions.map((s) =>
          s.id === sessionId
            ? {
                ...s,
                status_sesi: "SELESAI",
                status_laporan: "MENUNGGU_VERIFIKASI",
              }
            : s
        ),
        kombel_presensi: prev.kombel_presensi.map((p) =>
          p.session_id === sessionId &&
          p.status_hadir === "HADIR" &&
          p.status_kelulusan === "BELUM_DINILAI"
            ? { ...p, status_kelulusan: "LULUS" }
            : p
        ),
      }));
      pushToast({
        type: "success",
        title: "Laporan sesi dikirim",
        description: "Menunggu verifikasi Superadmin Diskominfo.",
      });
    },
    [pushToast]
  );

  const verifySessionReport = useCallback(
    (sessionId: string, approved: boolean, catatan?: string) => {
      setData((prev) => ({
        ...prev,
        kombel_sessions: prev.kombel_sessions.map((s) =>
          s.id === sessionId
            ? {
                ...s,
                status_laporan: approved ? "TERVERIFIKASI" : "DITOLAK",
                catatan_verifikasi: catatan ?? s.catatan_verifikasi,
              }
            : s
        ),
      }));
      pushToast({
        type: approved ? "success" : "info",
        title: approved
          ? "Laporan sesi diverifikasi"
          : "Laporan dikembalikan untuk revisi",
      });
    },
    [pushToast]
  );

  const createForumThread = useCallback(
    (input: CreateForumInput) => {
      const id = makeId("forum");
      if (!currentUser) return id;
      const thread: KombelForumThread = {
        id,
        kombel_id: input.kombel_id,
        author_id: currentUser.id,
        judul: input.judul.trim(),
        konten: input.konten.trim(),
        tag_bidang: input.tag_bidang,
        kategori_tag: input.kategori_tag,
        tags: input.tags,
        is_solved: false,
        pinned: false,
        solved_reply_id: null,
        attachment_name: input.attachment_name,
        views_count: 1,
        created_at: new Date().toISOString(),
      };
      setData((prev) => {
        const next = {
          ...prev,
          kombel_forums: [thread, ...prev.kombel_forums],
        };
        broadcastStateUpdate(next);
        return next;
      });
      pushToast({
        type: "success",
        title: "Topik diskusi dipublikasikan",
      });
      return id;
    },
    [broadcastStateUpdate, currentUser, pushToast]
  );

  const addForumReply = useCallback(
    (
      forumId: string,
      konten: string,
      attachmentName?: string,
      lampiranUrl?: string
    ) => {
      if (!currentUser || !konten.trim()) return;
      const reply: KombelForumReply = {
        id: makeId("reply"),
        forum_id: forumId,
        author_id: currentUser.id,
        konten: konten.trim(),
        attachment_name: attachmentName,
        lampiran_url: lampiranUrl,
        is_accepted_solution: false,
        upvotes: 0,
        created_at: new Date().toISOString(),
      };
      setData((prev) => {
        const next = {
          ...prev,
          kombel_forum_replies: [...prev.kombel_forum_replies, reply],
        };
        broadcastStateUpdate(next);
        return next;
      });
      pushToast({
        type: "success",
        title: "Tanggapan ditambahkan",
      });
    },
    [broadcastStateUpdate, currentUser, pushToast]
  );

  const togglePinThread = useCallback(
    (threadId: string) => {
      setData((prev) => ({
        ...prev,
        kombel_forums: prev.kombel_forums.map((f) =>
          f.id === threadId ? { ...f, pinned: !f.pinned } : f
        ),
      }));
      pushToast({
        type: "info",
        title: "Status pin topik diperbarui",
      });
    },
    [pushToast]
  );

  const incrementThreadViews = useCallback((threadId: string) => {
    setData((prev) => ({
      ...prev,
      kombel_forums: prev.kombel_forums.map((f) =>
        f.id === threadId ? { ...f, views_count: f.views_count + 1 } : f
      ),
    }));
  }, []);

  const sendChatMessage = useCallback(
    (input: SendChatInput) => {
      if (!currentUser || (!input.pesan.trim() && !input.file_attachment_url)) {
        return;
      }
      const msg: KombelChatMessage = {
        id: makeId("chat"),
        kombel_id: input.kombel_id,
        sender_id: currentUser.id,
        pesan: input.pesan.trim(),
        file_attachment_url: input.file_attachment_url,
        file_attachment_name: input.file_attachment_name,
        reply_to_message_id: input.reply_to_message_id ?? null,
        created_at: new Date().toISOString(),
      };
      setData((prev) => {
        const next = {
          ...prev,
          kombel_chat_messages: [...prev.kombel_chat_messages, msg],
        };
        broadcastStateUpdate(next);
        return next;
      });
    },
    [broadcastStateUpdate, currentUser]
  );

  const markReplyAsSolution = useCallback(
    (forumId: string, replyId: string) => {
      setData((prev) => ({
        ...prev,
        kombel_forums: prev.kombel_forums.map((f) =>
          f.id === forumId
            ? { ...f, is_solved: true, solved_reply_id: replyId }
            : f
        ),
        kombel_forum_replies: prev.kombel_forum_replies.map((r) =>
          r.forum_id === forumId
            ? { ...r, is_accepted_solution: r.id === replyId }
            : r
        ),
      }));
      pushToast({
        type: "success",
        title: "Topik ditandai Terpecahkan (Solved)",
      });
    },
    [pushToast]
  );

  const upvoteReply = useCallback((replyId: string) => {
    setData((prev) => ({
      ...prev,
      kombel_forum_replies: prev.kombel_forum_replies.map((r) =>
        r.id === replyId ? { ...r, upvotes: r.upvotes + 1 } : r
      ),
    }));
  }, []);

  const addKnowledgeDoc = useCallback(
    (input: AddKnowledgeInput) => {
      if (!currentUser) return;
      const doc: KombelKnowledgeDoc = {
        id: makeId("doc"),
        kombel_id: input.kombel_id,
        session_id: input.session_id,
        judul_dokumen: input.judul_dokumen.trim(),
        kategori: input.kategori,
        file_url: input.file_url.trim() || "/docs/materi-kombel.pdf",
        ringkasan_eksekutif: input.ringkasan_eksekutif.trim(),
        uploaded_by: currentUser.id,
        download_count: 0,
        created_at: new Date().toISOString(),
      };
      setData((prev) => ({
        ...prev,
        kombel_knowledge_repo: [doc, ...prev.kombel_knowledge_repo],
      }));
      pushToast({
        type: "success",
        title: "Dokumen ditambahkan ke Bank Pengetahuan",
      });
    },
    [currentUser, pushToast]
  );

  const incrementDownloadCount = useCallback((docId: string) => {
    setData((prev) => ({
      ...prev,
      kombel_knowledge_repo: prev.kombel_knowledge_repo.map((d) =>
        d.id === docId ? { ...d, download_count: d.download_count + 1 } : d
      ),
    }));
  }, []);

  const issueCollectiveCertificates = useCallback(
    (sessionId: string) => {
      const session = data.kombel_sessions.find((s) => s.id === sessionId);
      if (!session) return 0;

      const eligiblePresensi = data.kombel_presensi.filter(
        (p) =>
          p.session_id === sessionId &&
          p.status_hadir === "HADIR" &&
          p.status_kelulusan !== "TIDAK_LULUS"
      );

      const existingUserIds = new Set(
        data.kombel_certificates
          .filter((c) => c.session_id === sessionId)
          .map((c) => c.user_id)
      );

      let nextSeq = data.kombel_certificates.length + 1;
      const issuedAt = new Date().toISOString();
      const newCerts: KombelCertificate[] = [];

      // Ensure narasumber receives NARASUMBER certificate if not already issued
      if (!existingUserIds.has(session.narasumber_id)) {
        const seqStr = String(nextSeq++).padStart(3, "0");
        newCerts.push({
          id: makeId("cert"),
          session_id: sessionId,
          user_id: session.narasumber_id,
          nomor_sertifikat: `893.3/KOMBEL-DKI/${seqStr}/XII/2026`,
          peran_penerima: "NARASUMBER",
          jumlah_jp: Number((session.bobot_jp * 1.5).toFixed(1)),
          file_pdf_url: `/api/sertifikat/${seqStr}`,
          survey_completed: true,
          survey_rating: 5,
          survey_feedback: "Narasumber internal sesi Kombel.",
          simpeg_synced: false,
          issued_at: issuedAt,
        });
        existingUserIds.add(session.narasumber_id);
      }

      for (const pres of eligiblePresensi) {
        if (existingUserIds.has(pres.user_id)) continue;
        const seqStr = String(nextSeq++).padStart(3, "0");
        newCerts.push({
          id: makeId("cert"),
          session_id: sessionId,
          user_id: pres.user_id,
          nomor_sertifikat: `893.3/KOMBEL-DKI/${seqStr}/XII/2026`,
          peran_penerima: "PESERTA",
          jumlah_jp: session.bobot_jp,
          file_pdf_url: `/api/sertifikat/${seqStr}`,
          survey_completed: false,
          simpeg_synced: false,
          issued_at: issuedAt,
        });
        existingUserIds.add(pres.user_id);
      }

      if (newCerts.length === 0) {
        pushToast({
          type: "info",
          title: "Semua sertifikat sudah diterbitkan",
          description: "Tidak ada peserta baru yang perlu diterbitkan sertifikatnya.",
        });
        return 0;
      }

      setData((prev) => ({
        ...prev,
        kombel_sessions: prev.kombel_sessions.map((s) =>
          s.id === sessionId ? { ...s, status_laporan: "TERVERIFIKASI" } : s
        ),
        kombel_presensi: prev.kombel_presensi.map((p) =>
          p.session_id === sessionId && p.status_hadir === "HADIR"
            ? { ...p, status_kelulusan: "LULUS" }
            : p
        ),
        kombel_certificates: [...prev.kombel_certificates, ...newCerts],
      }));

      pushToast({
        type: "success",
        title: `${newCerts.length} sertifikat TTE diterbitkan`,
        description: "Peserta dapat mengisi survey evaluasi untuk mengunduh PDF.",
      });
      return newCerts.length;
    },
    [data.kombel_certificates, data.kombel_presensi, data.kombel_sessions, pushToast]
  );

  const submitEvaluationSurvey = useCallback(
    (certId: string, rating: number, feedback: string) => {
      setData((prev) => ({
        ...prev,
        kombel_certificates: prev.kombel_certificates.map((c) =>
          c.id === certId
            ? {
                ...c,
                survey_completed: true,
                survey_rating: rating,
                survey_feedback: feedback.trim(),
              }
            : c
        ),
      }));
      pushToast({
        type: "success",
        title: "Survey evaluasi tersimpan",
        description: "Sertifikat PDF & QR Verifikasi kini siap diunduh.",
      });
    },
    [pushToast]
  );

  const syncSimpegCertificate = useCallback(
    (certId: string) => {
      setData((prev) => ({
        ...prev,
        kombel_certificates: prev.kombel_certificates.map((c) =>
          c.id === certId ? { ...c, simpeg_synced: true } : c
        ),
      }));
      pushToast({
        type: "success",
        title: "Sinkronisasi SIMPEG-NG berhasil",
        description: "Riwayat JP telah dikirim ke layanan kepegawaian.",
      });
    },
    [pushToast]
  );

  const syncAllSimpegForUser = useCallback(
    (userId: string) => {
      setData((prev) => ({
        ...prev,
        kombel_certificates: prev.kombel_certificates.map((c) =>
          c.user_id === userId ? { ...c, simpeg_synced: true } : c
        ),
      }));
      pushToast({
        type: "success",
        title: "Semua sertifikat tersinkron ke SIMPEG-NG",
      });
    },
    [pushToast]
  );

  const addMasterBidang = useCallback(
    (input: MasterBidangInput) => {
      const item: MasterBidang = {
        id: makeId("bid"),
        kode_bidang: input.kode_bidang.trim().toUpperCase(),
        nama_bidang: input.nama_bidang.trim(),
        kepala_bidang: input.kepala_bidang.trim(),
        jumlah_pegawai: Number(input.jumlah_pegawai) || 0,
        created_at: new Date().toISOString(),
      };
      setData((prev) => ({
        ...prev,
        master_bidang: [...prev.master_bidang, item],
      }));
      pushToast({
        type: "success",
        title: "Bidang unit kerja ditambahkan",
      });
    },
    [pushToast]
  );

  const updateMasterBidang = useCallback(
    (id: string, input: MasterBidangInput) => {
      setData((prev) => ({
        ...prev,
        master_bidang: prev.master_bidang.map((b) =>
          b.id === id
            ? {
                ...b,
                kode_bidang: input.kode_bidang.trim().toUpperCase(),
                nama_bidang: input.nama_bidang.trim(),
                kepala_bidang: input.kepala_bidang.trim(),
                jumlah_pegawai: Number(input.jumlah_pegawai) || 0,
              }
            : b
        ),
      }));
      pushToast({
        type: "success",
        title: "Master bidang diperbarui",
      });
    },
    [pushToast]
  );

  const resetDemoData = useCallback(() => {
    setData(INITIAL_SEED_DATA);
    setActiveUserId(INITIAL_SEED_DATA.users[0].id);
    window.localStorage.removeItem(STORAGE_KEY);
    pushToast({
      type: "info",
      title: "Data demo dipulihkan ke kondisi awal",
    });
  }, [pushToast]);

  const value: KombelContextValue = {
    data,
    currentUser,
    isHydrated,
    toasts,
    dismissToast,
    pushToast,
    loginAsUser,
    loginWithCredentials,
    logout,
    canAccessAdmin,
    isSuperadmin,
    canCreateSessionOrRepo,
    joinGroup,
    leaveGroup,
    proposeGroup,
    approveGroup,
    rejectGroup,
    toggleArchiveGroup,
    updateMemberRole,
    createSession,
    updateSessionStatus,
    checkInPresensi,
    generateQrToken,
    checkInViaQrToken,
    savePresensiRefleksi,
    isOnline,
    offlineQrQueue,
    queueOfflineQrCheckIn,
    updateOfflineQrRefleksi,
    syncOfflineQrQueue,
    checkInViaBarcodeKiosk,
    updatePresensiByManager,
    submitSessionReport,
    verifySessionReport,
    createForumThread,
    addForumReply,
    markReplyAsSolution,
    upvoteReply,
    togglePinThread,
    incrementThreadViews,
    sendChatMessage,
    realtimeConnected,
    addKnowledgeDoc,
    incrementDownloadCount,
    issueCollectiveCertificates,
    submitEvaluationSurvey,
    syncSimpegCertificate,
    syncAllSimpegForUser,
    addMasterBidang,
    updateMasterBidang,
    resetDemoData,
  };

  return (
    <KombelContext.Provider value={value}>{children}</KombelContext.Provider>
  );
}

export function useKombelStore(): KombelContextValue {
  const ctx = useContext(KombelContext);
  if (!ctx) {
    throw new Error("useKombelStore must be used inside KombelStoreProvider");
  }
  return ctx;
}
