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
    <div className="w-full max-w-full min-w-0 space-y-5 overflow-x-hidden">
      <header className="flex min-w-0 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h1 className="break-words text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
            Forum Diskusi & Obrolan Real-Time
          </h1>
          <p className="mt-0.5 break-words text-xs text-slate-500">
            Tanya jawab teknis terstruktur dan ruang obrolan langsung per
            kelompok Kombel Diskominfo Kupang.
          </p>
        </div>

        {/* Mode Switcher */}
        <div
          role="tablist"
          aria-label="Mode Forum dan Obrolan"
          className="grid w-full grid-cols-2 rounded-2xl border border-slate-200/80 bg-white p-1 shadow-xs sm:inline-flex sm:w-auto"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeMode === "THREADS"}
            onClick={() => setActiveMode("THREADS")}
            className={`inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-semibold transition sm:min-h-0 sm:px-3.5 ${
              activeMode === "THREADS"
                ? "bg-gradient-to-r from-blue-700 via-blue-600 to-cyan-600 text-white shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <MessagesSquare className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">Tanya Jawab</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeMode === "LIVE_CHAT"}
            onClick={() => setActiveMode("LIVE_CHAT")}
            className={`inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-semibold transition sm:min-h-0 sm:px-3.5 ${
              activeMode === "LIVE_CHAT"
                ? "bg-gradient-to-r from-blue-700 via-blue-600 to-cyan-600 text-white shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <Radio className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">Live Chat</span>
          </button>
        </div>
      </header>

      {activeMode === "THREADS" ? <ForumThreadsTab /> : <LiveChatTab />}
    </div>
  );
}
