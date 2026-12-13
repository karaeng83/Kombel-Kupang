"use client";

import React from "react";
import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";
import { useKombelStore } from "@/lib/store";

export function ToastContainer() {
  const { toasts, dismissToast } = useKombelStore();

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-24 left-3 right-3 z-50 flex flex-col gap-2 sm:left-auto sm:right-4 sm:max-w-sm md:bottom-4"
    >
      {toasts.map((toast) => {
        const Icon =
          toast.type === "success"
            ? CheckCircle2
            : toast.type === "error"
            ? AlertCircle
            : Info;
        const accent =
          toast.type === "success"
            ? "border-emerald-200 bg-white text-emerald-900"
            : toast.type === "error"
            ? "border-rose-200 bg-white text-rose-900"
            : "border-blue-200 bg-white text-slate-900";
        const iconColor =
          toast.type === "success"
            ? "text-emerald-600"
            : toast.type === "error"
            ? "text-rose-600"
            : "text-blue-600";

        return (
          <div
            key={toast.id}
            className={`flex items-start gap-2.5 rounded-xl border p-3 shadow-lg transition-all ${accent}`}
          >
            <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${iconColor}`} strokeWidth={1.75} />
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold leading-snug">{toast.title}</p>
              {toast.description && (
                <p className="mt-0.5 text-[11px] leading-snug text-slate-600">
                  {toast.description}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Tutup notifikasi"
              className="cursor-pointer rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
