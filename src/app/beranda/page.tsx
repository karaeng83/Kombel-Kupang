import type { Metadata } from "next";
import { LandingPage } from "@/components/landing/LandingPage";

export const metadata: Metadata = {
  title: "Beranda Publik — Kombel Diskominfo Kupang",
  description:
    "Halaman publik Komunitas Belajar (CoP) Dinas Komunikasi dan Informatika Kabupaten Kupang.",
};

export default function BerandaPublikPage() {
  return <LandingPage />;
}
