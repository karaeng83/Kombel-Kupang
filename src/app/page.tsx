"use client";

import React from "react";
import { useKombelStore } from "@/lib/store";
import { DashboardView } from "@/components/dashboard/DashboardView";
import { LandingPage } from "@/components/landing/LandingPage";

export default function HomePage() {
  const { currentUser } = useKombelStore();

  if (!currentUser) {
    return <LandingPage />;
  }

  return <DashboardView />;
}
