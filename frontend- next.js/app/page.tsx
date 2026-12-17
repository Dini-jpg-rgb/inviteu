import type { Metadata } from "next";
import { LandingPageClient } from "@/components/landing/LandingPageClient";

export const metadata: Metadata = {
  title: "InviteU | Platform Undangan Digital & Undangan Online",
  description:
    "Buat, kelola, dan bagikan undangan digital dengan mudah bersama InviteU. Platform undangan online dan undangan pernikahan digital dengan RSVP otomatis serta pilihan paket yang transparan.",
  keywords: [
    "undangan digital",
    "undangan online",
    "undangan pernikahan digital",
    "platform undangan digital",
    "buat undangan digital",
    "RSVP online",
    "InviteU",
  ],
  openGraph: {
    type: "website",
    locale: "id_ID",
    siteName: "InviteU",
    title: "InviteU | Platform Undangan Digital & Undangan Online",
    description:
      "Momen spesial, cerita yang lebih berkesan. Buat undangan pernikahan digital dan undangan online yang rapi dengan fitur RSVP dan buku tamu dalam satu dashboard.",
  },
  twitter: {
    card: "summary_large_image",
    title: "InviteU | Platform Undangan Digital & Undangan Online",
    description:
      "Buat, kelola, dan bagikan undangan digital dengan mudah. Praktis disesuaikan kapan saja dan siap dikirim ke daftar tamu Anda.",
  },
};

export default function HomePage() {
  return <LandingPageClient />;
}
