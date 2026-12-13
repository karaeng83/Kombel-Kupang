import type { Metadata, Viewport } from "next";
import "./globals.css";
import { KombelStoreProvider } from "@/lib/store";
import { AppShell } from "@/components/layout/AppShell";
import { PwaRegistrar } from "@/components/pwa/PwaRegistrar";
import { PwaInstallBanner } from "@/components/pwa/PwaInstallBanner";

export const viewport: Viewport = {
  themeColor: "#1d4ed8",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export const metadata: Metadata = {
  title: {
    default: "Kombel Diskominfo Kupang — Community of Practice ASN & Talenta Digital",
    template: "%s | Kombel Diskominfo Kupang",
  },
  description:
    "Platform manajemen Komunitas Belajar (Community of Practice), Sharing Session, Bank Pengetahuan Terbuka, Forum Teknis, dan Verifikasi Sertifikat TTE Dinas Komunikasi dan Informatika Kabupaten Kupang.",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Kombel Kupang",
  },
  keywords: [
    "Kombel Diskominfo Kupang",
    "Komunitas Belajar ASN",
    "Community of Practice",
    "Diskominfo Kabupaten Kupang",
    "SPBE Kabupaten Kupang",
    "Bangkom ASN",
    "Sertifikat JP",
  ],
  openGraph: {
    type: "website",
    locale: "id_ID",
    siteName: "Kombel Diskominfo Kupang",
    title: "Kombel Diskominfo Kupang — Belajar Bersama untuk Transformasi Digital Daerah",
    description:
      "Ekosistem peer-to-peer learning, sharing session teknis, repositori pengetahuan, dan verifikasi sertifikat TTE Dinas Komunikasi dan Informatika Kabupaten Kupang.",
  },
  robots: {
    index: true,
    follow: true,
  },
  icons: {
    icon: [
      { url: "/icons/icon-192x192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512x512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [
      { url: "/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased">
        <KombelStoreProvider>
          <PwaRegistrar />
          <AppShell>{children}</AppShell>
          <PwaInstallBanner />
        </KombelStoreProvider>
      </body>
    </html>
  );
}
