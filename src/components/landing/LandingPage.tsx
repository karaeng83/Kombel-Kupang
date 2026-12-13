"use client";

import React, { useEffect, useState } from "react";
import { useKombelStore } from "@/lib/store";
import {
  fetchPublicLandingData,
  type PublicLandingPayload,
} from "@/lib/public-data";
import { PublicNavbar } from "@/components/landing/PublicNavbar";
import { HeroSection } from "@/components/landing/HeroSection";
import { PublicGroupsSection } from "@/components/landing/PublicGroupsSection";
import { PublicAgendaSection } from "@/components/landing/PublicAgendaSection";
import { PublicRepoSection } from "@/components/landing/PublicRepoSection";
import {
  CertificateVerifierForm,
  CertificateVerifierSection,
} from "@/components/landing/CertificateVerifierSection";
import { PublicFooter } from "@/components/landing/PublicFooter";
import { Modal } from "@/components/ui/Modal";
import type { KombelKnowledgeDoc } from "@/types/database";

export function LandingPage() {
  const { data, currentUser, incrementDownloadCount, pushToast } =
    useKombelStore();
  const [payload, setPayload] = useState<PublicLandingPayload | null>(null);
  const [verifyModalOpen, setVerifyModalOpen] = useState(false);

  useEffect(() => {
    let active = true;
    fetchPublicLandingData(data).then((res) => {
      if (active) setPayload(res);
    });
    return () => {
      active = false;
    };
  }, [data]);

  const handlePublicDownload = (doc: KombelKnowledgeDoc) => {
    incrementDownloadCount(doc.id);
    pushToast({
      type: "success",
      title: "Materi publik siap diunduh",
      description: `${doc.judul_dokumen} (${doc.file_url})`,
    });
  };

  if (!payload) {
    return (
      <div className="min-h-screen w-full max-w-full overflow-x-hidden bg-slate-50">
        <PublicNavbar
          isLoggedIn={Boolean(currentUser)}
          onOpenVerifyModal={() => setVerifyModalOpen(true)}
        />
        <div className="mx-auto max-w-[1440px] px-4 py-16 text-center text-xs text-slate-500">
          Memuat data Komunitas Belajar Diskominfo Kupang...
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-hidden bg-slate-50 text-slate-900">
      <PublicNavbar
        isLoggedIn={Boolean(currentUser)}
        onOpenVerifyModal={() => setVerifyModalOpen(true)}
      />

      <main className="w-full max-w-full min-w-0 overflow-x-hidden">
        <HeroSection
          stats={payload.stats}
          nextSession={payload.upcomingSessions[0]}
          isLoggedIn={Boolean(currentUser)}
        />

        <PublicGroupsSection
          groups={payload.groups}
          isLoggedIn={Boolean(currentUser)}
        />

        <PublicAgendaSection
          sessions={payload.upcomingSessions}
          isLoggedIn={Boolean(currentUser)}
        />

        <PublicRepoSection
          docs={payload.publicDocs}
          isLoggedIn={Boolean(currentUser)}
          onDownloadDoc={handlePublicDownload}
        />

        <CertificateVerifierSection />
      </main>

      <PublicFooter />

      {/* Quick Verification Modal from Navbar */}
      <Modal
        open={verifyModalOpen}
        onClose={() => setVerifyModalOpen(false)}
        title="Verifikasi Keaslian Sertifikat Kombel"
        subtitle="Masukkan nomor sertifikat resmi Diskominfo Kabupaten Kupang."
        maxWidthClass="max-w-2xl"
      >
        <CertificateVerifierForm variant="modal" />
      </Modal>
    </div>
  );
}
