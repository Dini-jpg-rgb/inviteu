"use client";

import React from "react";
import {
  BarChart3,
  LayoutGrid,
  Share2,
  SlidersHorizontal,
} from "lucide-react";

const STEPS = [
  {
    icon: LayoutGrid,
    title: "Pilih Template",
    description:
      "Jelajahi katalog desain yang tersedia dan pilih tampilan yang sesuai dengan tema acara Anda.",
  },
  {
    icon: SlidersHorizontal,
    title: "Kustomisasi",
    description:
      "Lengkapi detail jadwal, galeri foto, peta lokasi, dan musik latar langsung dari halaman editor.",
  },
  {
    icon: Share2,
    title: "Bagikan Undangan",
    description:
      "Kirim tautan undangan personal ke setiap tamu melalui WhatsApp dalam beberapa klik.",
  },
  {
    icon: BarChart3,
    title: "Pantau RSVP",
    description:
      "Lihat konfirmasi kehadiran serta ucapan doa tamu yang masuk secara real-time di dashboard.",
  },
];

export function HowItWorksSection() {
  return (
    <section
      id="cara-kerja"
      className="bg-[#F7F1E8] text-[#24140B] py-16 lg:py-24 border-b border-[#EADFD0]"
    >
      <div className="max-w-6xl mx-auto px-6 lg:px-8">
        {/* Centered Heading (Tanpa Eyebrow di atas H2) */}
        <div className="text-center max-w-2xl mx-auto mb-12 lg:mb-14">
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#24140B] tracking-tight">
            Empat Langkah Praktis Membuat Undangan
          </h2>
          <p className="mt-3.5 text-sm sm:text-base text-[#57463A] leading-relaxed">
            Alur yang ringkas dari pemilihan desain hingga pemantauan kehadiran tamu agar
            persiapan acara berjalan lebih tenang.
          </p>
        </div>

        {/* 4 Langkah Horizontal dalam 1 Baris + Garis Penghubung Tipis (Desktop) */}
        <div className="relative">
          <div
            aria-hidden="true"
            className="hidden lg:block absolute top-7 left-[12.5%] right-[12.5%] h-px bg-[#D9C7B0] pointer-events-none"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {STEPS.map((step) => {
              const Icon = step.icon;
              return (
                <article
                  key={step.title}
                  className="group relative flex flex-col items-center text-center hover:-translate-y-1 transition-all duration-200"
                >
                  {/* Wadah Ikon di Atas Garis Penghubung */}
                  <div className="relative z-10 mb-5">
                    <div className="w-14 h-14 rounded-2xl bg-[#FDF3E3] border border-[#ECCEA0] text-[#9E5E12] flex items-center justify-center shadow-xs group-hover:bg-[#3B2111] group-hover:border-[#3B2111] group-hover:text-[#F5A638] transition-all duration-200">
                      <Icon className="w-5 h-5" />
                    </div>
                  </div>

                  {/* Kartu Penjelasan Ringkas */}
                  <div className="w-full flex-1 rounded-2xl bg-white border border-[#E7DCCB] group-hover:border-[#D49B4B] group-hover:shadow-md group-hover:shadow-[#3B2111]/6 p-6 transition-all duration-200">
                    <h3 className="font-serif text-xl font-bold text-[#24140B] leading-snug">
                      {step.title}
                    </h3>
                    <p className="mt-2.5 text-sm text-[#57463A] leading-relaxed">
                      {step.description}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
