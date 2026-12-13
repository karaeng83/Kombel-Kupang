import { getSupabaseClient } from "@/lib/supabase";
import type {
  KombelCertificate,
  KombelDatabaseState,
  KombelGroup,
  KombelKnowledgeDoc,
  KombelSession,
  UserProfile,
} from "@/types/database";

export interface PublicLandingStats {
  activeGroupsCount: number;
  registeredMembersCount: number;
  completedSessionsCount: number;
  publicDocsCount: number;
}

export interface PublicGroupShowcase {
  group: KombelGroup;
  membersCount: number;
  coordinatorName: string;
}

export interface PublicSessionShowcase {
  session: KombelSession;
  groupName: string;
  groupCode: string;
  speakerName: string;
}

export interface PublicDocShowcase {
  doc: KombelKnowledgeDoc;
  groupName: string;
  uploaderName: string;
}

export interface PublicLandingPayload {
  stats: PublicLandingStats;
  groups: PublicGroupShowcase[];
  upcomingSessions: PublicSessionShowcase[];
  publicDocs: PublicDocShowcase[];
  source: "supabase" | "local";
}

export interface VerifiedCertificateResult {
  found: boolean;
  certificate?: KombelCertificate;
  recipient?: Pick<
    UserProfile,
    "id" | "nama_lengkap" | "nip_atau_nik" | "jabatan" | "bidang_unit_kerja"
  >;
  sessionTitle?: string;
  groupName?: string;
  source: "supabase" | "local";
}

function buildLocalLandingPayload(
  data: KombelDatabaseState
): PublicLandingPayload {
  const activeGroups = data.kombel_groups.filter(
    (g) => g.status === "AKTIF" && g.approval_status === "DISETUJUI"
  );

  const uniqueMemberUserIds = new Set(data.kombel_members.map((m) => m.user_id));

  const completedOrLiveSessions = data.kombel_sessions.filter(
    (s) => s.status_sesi === "SELESAI" || s.status_sesi === "BERLANGSUNG"
  );

  const publicDocsRaw = data.kombel_knowledge_repo.filter((d) =>
    ["SLIDE_MATERI", "NOTULENSI_DISKUSI", "SOP_PANDUAN"].includes(d.kategori)
  );

  const groups: PublicGroupShowcase[] = activeGroups.map((g) => {
    const members = data.kombel_members.filter((m) => m.kombel_id === g.id);
    const coordMember = members.find((m) => m.peran_kombel === "KOORDINATOR");
    const coordinator = data.users.find(
      (u) => u.id === (coordMember?.user_id ?? g.created_by)
    );
    return {
      group: g,
      membersCount: members.length,
      coordinatorName: coordinator?.nama_lengkap ?? "Koordinator Kombel",
    };
  });

  const upcomingSessions: PublicSessionShowcase[] = data.kombel_sessions
    .filter(
      (s) => s.status_sesi === "BERLANGSUNG" || s.status_sesi === "TERJADWAL"
    )
    .sort((a, b) => a.waktu_mulai.localeCompare(b.waktu_mulai))
    .slice(0, 4)
    .map((session) => {
      const grp = data.kombel_groups.find((g) => g.id === session.kombel_id);
      const speaker = data.users.find((u) => u.id === session.narasumber_id);
      return {
        session,
        groupName: grp?.nama_kombel ?? "Komunitas Belajar Diskominfo",
        groupCode: grp?.kode_kombel ?? "KOMBEL",
        speakerName: speaker?.nama_lengkap ?? "Narasumber Internal",
      };
    });

  const publicDocs: PublicDocShowcase[] = publicDocsRaw
    .slice()
    .sort((a, b) => b.created_at.localeCompare(a.created_at))
    .slice(0, 4)
    .map((doc) => {
      const grp = data.kombel_groups.find((g) => g.id === doc.kombel_id);
      const uploader = data.users.find((u) => u.id === doc.uploaded_by);
      return {
        doc,
        groupName: grp?.nama_kombel ?? "Diskominfo Kupang",
        uploaderName: uploader?.nama_lengkap ?? "Notulis Kombel",
      };
    });

  return {
    stats: {
      activeGroupsCount: activeGroups.length,
      registeredMembersCount: uniqueMemberUserIds.size,
      completedSessionsCount: completedOrLiveSessions.length,
      publicDocsCount: publicDocsRaw.length,
    },
    groups,
    upcomingSessions,
    publicDocs,
    source: "local",
  };
}

export async function fetchPublicLandingData(
  fallbackData: KombelDatabaseState
): Promise<PublicLandingPayload> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    return buildLocalLandingPayload(fallbackData);
  }

  try {
    const [groupsRes, membersRes, sessionsRes, docsRes, usersRes] =
      await Promise.all([
        supabase
          .from("kombel_groups")
          .select("*")
          .eq("status", "AKTIF")
          .eq("approval_status", "DISETUJUI")
          .order("created_at", { ascending: true }),
        supabase.from("kombel_members").select("*"),
        supabase
          .from("kombel_sessions")
          .select("*")
          .in("status_sesi", ["TERJADWAL", "BERLANGSUNG", "SELESAI"])
          .order("waktu_mulai", { ascending: true }),
        supabase
          .from("kombel_knowledge_repo")
          .select("*")
          .in("kategori", ["SLIDE_MATERI", "NOTULENSI_DISKUSI", "SOP_PANDUAN"])
          .order("created_at", { ascending: false }),
        supabase
          .from("v_public_pegawai_names")
          .select("id, nama_lengkap, jabatan, bidang_unit_kerja"),
      ]);

    if (
      groupsRes.error ||
      membersRes.error ||
      sessionsRes.error ||
      docsRes.error ||
      usersRes.error
    ) {
      return buildLocalLandingPayload(fallbackData);
    }

    const dbGroups = (groupsRes.data ?? []) as KombelGroup[];
    const dbMembers = (membersRes.data ?? []) as Array<{
      kombel_id: string;
      user_id: string;
      peran_kombel: string;
    }>;
    const dbSessions = (sessionsRes.data ?? []) as KombelSession[];
    const dbDocs = (docsRes.data ?? []) as KombelKnowledgeDoc[];
    const dbUsers = (usersRes.data ?? []) as Array<{
      id: string;
      nama_lengkap: string;
    }>;

    const userMap = new Map(dbUsers.map((u) => [u.id, u.nama_lengkap]));
    const groupMap = new Map(dbGroups.map((g) => [g.id, g]));
    const uniqueUsers = new Set(dbMembers.map((m) => m.user_id));

    const groups: PublicGroupShowcase[] = dbGroups.map((g) => {
      const members = dbMembers.filter((m) => m.kombel_id === g.id);
      const coord = members.find((m) => m.peran_kombel === "KOORDINATOR");
      return {
        group: g,
        membersCount: members.length,
        coordinatorName:
          userMap.get(coord?.user_id ?? g.created_by) ?? "Koordinator Kombel",
      };
    });

    const upcomingSessions: PublicSessionShowcase[] = dbSessions
      .filter(
        (s) => s.status_sesi === "BERLANGSUNG" || s.status_sesi === "TERJADWAL"
      )
      .slice(0, 4)
      .map((session) => {
        const grp = groupMap.get(session.kombel_id);
        return {
          session,
          groupName: grp?.nama_kombel ?? "Komunitas Belajar Diskominfo",
          groupCode: grp?.kode_kombel ?? "KOMBEL",
          speakerName:
            userMap.get(session.narasumber_id) ?? "Narasumber Internal",
        };
      });

    const publicDocs: PublicDocShowcase[] = dbDocs.slice(0, 4).map((doc) => {
      const grp = groupMap.get(doc.kombel_id);
      return {
        doc,
        groupName: grp?.nama_kombel ?? "Diskominfo Kupang",
        uploaderName: userMap.get(doc.uploaded_by) ?? "Notulis Kombel",
      };
    });

    return {
      stats: {
        activeGroupsCount: dbGroups.length,
        registeredMembersCount: uniqueUsers.size,
        completedSessionsCount: dbSessions.filter(
          (s) => s.status_sesi === "SELESAI" || s.status_sesi === "BERLANGSUNG"
        ).length,
        publicDocsCount: dbDocs.length,
      },
      groups,
      upcomingSessions,
      publicDocs,
      source: "supabase",
    };
  } catch {
    return buildLocalLandingPayload(fallbackData);
  }
}

export async function verifyPublicCertificate(
  nomorInput: string,
  fallbackData: KombelDatabaseState
): Promise<VerifiedCertificateResult> {
  const needle = nomorInput.trim().toLowerCase();
  if (!needle) {
    return { found: false, source: "local" };
  }

  const supabase = getSupabaseClient();
  if (supabase) {
    try {
      const { data: certRow, error } = await supabase
        .from("kombel_certificates")
        .select("*")
        .ilike("nomor_sertifikat", needle)
        .maybeSingle();

      if (!error && certRow) {
        const cert = certRow as KombelCertificate;
        const [userRes, sessionRes] = await Promise.all([
          supabase
            .from("users")
            .select(
              "id, nama_lengkap, nip_atau_nik, jabatan, bidang_unit_kerja"
            )
            .eq("id", cert.user_id)
            .maybeSingle(),
          supabase
            .from("kombel_sessions")
            .select("id, judul_topik, kombel_id")
            .eq("id", cert.session_id)
            .maybeSingle(),
        ]);

        let groupName = "Komunitas Belajar Diskominfo Kupang";
        if (sessionRes.data?.kombel_id) {
          const { data: grp } = await supabase
            .from("kombel_groups")
            .select("nama_kombel")
            .eq("id", sessionRes.data.kombel_id)
            .maybeSingle();
          if (grp?.nama_kombel) groupName = grp.nama_kombel;
        }

        return {
          found: true,
          certificate: cert,
          recipient: userRes.data ?? undefined,
          sessionTitle: sessionRes.data?.judul_topik,
          groupName,
          source: "supabase",
        };
      }
    } catch {
      // Fall back to local dataset
    }
  }

  const matched = fallbackData.kombel_certificates.find(
    (c) => c.nomor_sertifikat.toLowerCase() === needle
  );

  if (!matched) {
    return { found: false, source: "local" };
  }

  const recipient = fallbackData.users.find((u) => u.id === matched.user_id);
  const session = fallbackData.kombel_sessions.find(
    (s) => s.id === matched.session_id
  );
  const group = session
    ? fallbackData.kombel_groups.find((g) => g.id === session.kombel_id)
    : undefined;

  return {
    found: true,
    certificate: matched,
    recipient: recipient
      ? {
          id: recipient.id,
          nama_lengkap: recipient.nama_lengkap,
          nip_atau_nik: recipient.nip_atau_nik,
          jabatan: recipient.jabatan,
          bidang_unit_kerja: recipient.bidang_unit_kerja,
        }
      : undefined,
    sessionTitle: session?.judul_topik,
    groupName: group?.nama_kombel,
    source: "local",
  };
}
