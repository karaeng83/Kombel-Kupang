import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Kombel Diskominfo Kupang",
    short_name: "Kombel Kupang",
    description:
      "Komunitas Belajar (Community of Practice) ASN & Talenta Digital Dinas Komunikasi dan Informatika Kabupaten Kupang",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    theme_color: "#1d4ed8",
    background_color: "#f8fafc",
    lang: "id",
    categories: ["education", "productivity", "government"],
    icons: [
      {
        src: "/icons/icon-192x192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-512x512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-maskable-512x512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
    shortcuts: [
      {
        name: "Scan QR Presensi",
        short_name: "Scan QR",
        description: "Buka pemindai QR Code presensi sesi belajar",
        url: "/sesi?scan=1",
        icons: [{ src: "/icons/icon-192x192.png", sizes: "192x192" }],
      },
      {
        name: "Bank Pengetahuan",
        short_name: "Repositori",
        description: "Baca materi dan notulensi Kombel (dukungan offline)",
        url: "/repositori",
        icons: [{ src: "/icons/icon-192x192.png", sizes: "192x192" }],
      },
      {
        name: "Forum Diskusi",
        short_name: "Forum",
        description: "Ruang tanya jawab & obrolan teknis kelompok Kombel",
        url: "/forum",
        icons: [{ src: "/icons/icon-192x192.png", sizes: "192x192" }],
      },
    ],
  };
}
