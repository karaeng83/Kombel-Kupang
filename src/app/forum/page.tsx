"use client";

import React, { useState } from "react";
import { MessagesSquare, Radio } from "lucide-react";
import { ForumThreadsTab } from "@/components/forum/ForumThreadsTab";
import { LiveChatTab } from "@/components/forum/LiveChatTab";

export default function ForumPage() {
  const [activeMode, setActiveMode] = useState<"THREADS" | "LIVE_CHAT">(
    "THREADS"
  );

  return (
    <div className="space-y-5">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
            Forum Diskusi & Obrolan Real-Time
          </h1>
          <p className="mt-0.5 text-xs text-slate-500">
            Tanya jawab teknis terstruktur dan ruang obrolan langsung per
            kelompok Kombel Diskominfo Kupang.
          </p>
        </div>

        {/* Mode Switcher */}
        <div
          role="tablist"
          aria-label="Mode Forum dan Obrolan"
          className="inline-flex rounded-2xl border border-slate-200/80 bg-white p-1 shadow-xs"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeMode === "THREADS"}
            onClick={() => setActiveMode("THREADS")}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
              activeMode === "THREADS"
                ? "bg-gradient-to-r from-blue-700 via-blue-600 to-cyan-600 text-white shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <MessagesSquare className="h-3.5 w-3.5" />
            <span>Tanya Jawab Teknis</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeMode === "LIVE_CHAT"}
            onClick={() => setActiveMode("LIVE_CHAT")}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
              activeMode === "LIVE_CHAT"
                ? "bg-gradient-to-r from-blue-700 via-blue-600 to-cyan-600 text-white shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <Radio className="h-3.5 w-3.5" />
            <span>Obrolan Kelompok (Live Chat)</span>
          </button>
        </div>
      </header>

      {activeMode === "THREADS" ? <ForumThreadsTab /> : <LiveChatTab />}
    </div>
  );
}
