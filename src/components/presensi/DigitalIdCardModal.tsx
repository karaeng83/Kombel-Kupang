"use client";

import React, { useEffect, useRef, useState } from "react";
import QRCode from "qrcode";
import JsBarcode from "jsbarcode";
import { Printer } from "lucide-react";
import { useKombelStore } from "@/lib/store";
import { getInitials, ROLE_LABELS } from "@/lib/format";
import { Modal } from "@/components/ui/Modal";
import { DiskominfoLogo } from "@/components/ui/DiskominfoLogo";

export function DigitalIdCardModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const { currentUser } = useKombelStore();
  const barcodeSvgRef = useRef<SVGSVGElement | null>(null);
  const [identityQrUrl, setIdentityQrUrl] = useState<string>("");

  useEffect(() => {
    if (!open || !currentUser) return;

    if (barcodeSvgRef.current) {
      try {
        JsBarcode(barcodeSvgRef.current, currentUser.nip_atau_nik, {
          format: "CODE128",
          width: 1.8,
          height: 52,
          displayValue: true,
          fontSize: 12,
          font: "monospace",
          margin: 6,
          lineColor: "#0f172a",
        });
      } catch {
        // Ignore invalid characters
      }
    }

    const qrPayload = `KOMBEL-ID|${currentUser.nip_atau_nik}|${currentUser.id}`;
    QRCode.toDataURL(qrPayload, {
      width: 180,
      margin: 1,
      color: { dark: "#0f172a", light: "#ffffff" },
    }).then(setIdentityQrUrl);
  }, [open, currentUser]);

  if (!currentUser) return null;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Kartu ID Digital Pegawai"
      subtitle="Tunjukkan Barcode NIP atau QR Identitas kepada Panitia / Kiosk Scanner saat hadir di ruang kegiatan."
    >
      <div className="space-y-4">
        {/* Official Card Preview */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-md">
          <div className="bg-gradient-to-r from-blue-800 via-blue-600 to-cyan-600 px-5 py-4 text-white">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 text-[11px] font-semibold">
                <DiskominfoLogo size="sm" framed />
                <span>DISKOMINFO KABUPATEN KUPANG</span>
              </div>
              <span className="rounded-md bg-white/15 px-2 py-0.5 text-[10px] font-bold">
                {currentUser.status_pegawai}
              </span>
            </div>
          </div>

          <div className="p-5">
            <div className="flex items-center gap-3.5">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-700 to-cyan-600 text-base font-bold text-white">
                {getInitials(currentUser.nama_lengkap)}
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="truncate text-base font-bold text-slate-900">
                  {currentUser.nama_lengkap}
                </h3>
                <p className="truncate text-xs text-slate-600">
                  {currentUser.jabatan}
                </p>
                <p className="mt-0.5 truncate text-[11px] font-semibold text-blue-700">
                  {currentUser.bidang_unit_kerja} •{" "}
                  {ROLE_LABELS[currentUser.role]}
                </p>
              </div>
            </div>

            {/* Barcode 1D Code128 + Identity QR */}
            <div className="mt-5 grid items-center gap-4 rounded-2xl border border-slate-200 bg-slate-50/80 p-4 sm:grid-cols-12">
              <div className="flex flex-col items-center justify-center rounded-xl bg-white p-2 sm:col-span-8">
                <span className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  Barcode 1D (Code128 NIP/NIK)
                </span>
                <svg
                  ref={barcodeSvgRef}
                  className="max-w-full"
                  aria-label={`Barcode NIP ${currentUser.nip_atau_nik}`}
                />
              </div>

              <div className="flex flex-col items-center justify-center rounded-xl bg-white p-2 sm:col-span-4">
                {identityQrUrl && (
                  <img
                    src={identityQrUrl}
                    alt="QR Identitas Pegawai"
                    className="h-24 w-24"
                  />
                )}
                <span className="mt-1 text-[10px] font-semibold text-slate-500">
                  QR Identitas
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Printer className="h-3.5 w-3.5" />
            <span>Cetak Kartu</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
          >
            Tutup
          </button>
        </div>
      </div>
    </Modal>
  );
}
