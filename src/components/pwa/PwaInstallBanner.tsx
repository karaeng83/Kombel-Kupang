"use client";

import React, { useEffect, useState } from "react";
import { Download, PlusSquare, Share, Smartphone, X } from "lucide-react";
import { DiskominfoLogo } from "@/components/ui/DiskominfoLogo";

const DISMISS_STORAGE_KEY = "kombel_pwa_install_dismissed_v1";
const DISMISS_COOLDOWN_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

export function PwaInstallBanner() {
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [isIosSafari, setIsIosSafari] = useState(false);
  const [visible, setVisible] = useState(false);
  const [installing, setInstalling] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const nav = window.navigator as Navigator & { standalone?: boolean };
    const isStandalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      nav.standalone === true;
    if (isStandalone) return;

    try {
      const rawDismissed = window.localStorage.getItem(DISMISS_STORAGE_KEY);
      if (rawDismissed) {
        const dismissedAt = Number(rawDismissed);
        if (!Number.isNaN(dismissedAt) && Date.now() - dismissedAt < DISMISS_COOLDOWN_MS) {
          return;
        }
      }
    } catch {
      // Ignore storage read errors
    }

    const ua = nav.userAgent || "";
    const isIos = /iPhone|iPad|iPod/i.test(ua);
    const isSafari = /Safari/i.test(ua) && !/CriOS|FxiOS|EdgiOS/i.test(ua);
    if (isIos && isSafari) {
      setIsIosSafari(true);
      setVisible(true);
    }

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      setVisible(true);
    };

    const handleAppInstalled = () => {
      setVisible(false);
      setDeferredPrompt(null);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    window.addEventListener("appinstalled", handleAppInstalled);

    return () => {
      window.removeEventListener(
        "beforeinstallprompt",
        handleBeforeInstallPrompt
      );
      window.removeEventListener("appinstalled", handleAppInstalled);
    };
  }, []);

  const handleDismiss = () => {
    setVisible(false);
    try {
      window.localStorage.setItem(DISMISS_STORAGE_KEY, String(Date.now()));
    } catch {
      // Ignore storage write errors
    }
  };

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    setInstalling(true);
    try {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === "accepted") {
        setVisible(false);
        setDeferredPrompt(null);
      } else {
        handleDismiss();
      }
    } catch {
      handleDismiss();
    } finally {
      setInstalling(false);
    }
  };

  if (!visible || (!deferredPrompt && !isIosSafari)) {
    return null;
  }

  return (
    <aside
      aria-label="Pasang aplikasi Kombel Diskominfo Kupang"
      className="fixed inset-x-3 bottom-20 z-40 rounded-2xl border border-blue-200/90 bg-white/95 p-3.5 shadow-2xl backdrop-blur-md md:inset-x-auto md:bottom-5 md:right-5 md:w-[390px]"
    >
      <div className="flex items-start gap-3">
        <div className="shrink-0 rounded-xl bg-gradient-to-br from-blue-700 via-blue-600 to-cyan-600 p-1.5 shadow-xs">
          <DiskominfoLogo size="md" framed />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-blue-700">
                <Smartphone className="h-3 w-3" />
                <span>Aplikasi Mobile PWA</span>
              </p>
              <h2 className="text-xs font-bold text-slate-900">
                Pasang Kombel Diskominfo Kupang
              </h2>
            </div>

            <button
              type="button"
              onClick={handleDismiss}
              aria-label="Tutup banner pasang aplikasi"
              className="flex min-h-[44px] min-w-[44px] -mr-2 -mt-2 cursor-pointer items-center justify-center rounded-xl text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {deferredPrompt ? (
            <>
              <p className="mt-0.5 text-[11px] leading-relaxed text-slate-600">
                Akses cepat dari Layar Utama HP, dukungan baca Bank Pengetahuan
                offline, dan scan QR presensi instan.
              </p>
              <div className="mt-2.5 flex items-center gap-2">
                <button
                  type="button"
                  disabled={installing}
                  onClick={handleInstallClick}
                  className="inline-flex min-h-[44px] flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-700 via-blue-600 to-cyan-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition hover:opacity-95 disabled:opacity-60"
                >
                  <Download className="h-4 w-4" />
                  <span>
                    {installing ? "Memasang..." : "Pasang Aplikasi"}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={handleDismiss}
                  className="min-h-[44px] cursor-pointer rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Nanti
                </button>
              </div>
            </>
          ) : (
            <>
              <p className="mt-1 text-[11px] leading-relaxed text-slate-600">
                Untuk memasang di iPhone/iPad (Safari):
              </p>
              <ol className="mt-1.5 space-y-1 rounded-xl border border-blue-100 bg-blue-50/70 p-2.5 text-[11px] text-blue-950">
                <li className="flex items-center gap-1.5">
                  <Share className="h-3.5 w-3.5 shrink-0 text-blue-700" />
                  <span>
                    1. Ketuk ikon <strong>Bagikan (Share)</strong> di bilah
                    Safari.
                  </span>
                </li>
                <li className="flex items-center gap-1.5">
                  <PlusSquare className="h-3.5 w-3.5 shrink-0 text-blue-700" />
                  <span>
                    2. Pilih <strong>Add to Home Screen</strong> (Tambah ke
                    Layar Utama).
                  </span>
                </li>
              </ol>
              <button
                type="button"
                onClick={handleDismiss}
                className="mt-2.5 inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center rounded-xl bg-gradient-to-r from-blue-700 via-blue-600 to-cyan-600 px-3.5 py-2 text-xs font-semibold text-white"
              >
                Mengerti
              </button>
            </>
          )}
        </div>
      </div>
    </aside>
  );
}
