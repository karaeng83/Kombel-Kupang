"use client";

import React, { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { AuthGate } from "@/components/layout/AuthGate";

function LoginContent() {
  const searchParams = useSearchParams();
  const redirectParam = searchParams.get("redirect");
  const safeRedirect =
    redirectParam && redirectParam.startsWith("/") ? redirectParam : "/";

  return <AuthGate redirectTo={safeRedirect} />;
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-slate-50 text-xs text-slate-500">
          Memuat portal masuk...
        </div>
      }
    >
      <LoginContent />
    </Suspense>
  );
}
