"use client";

import React from "react";
import Link from "next/link";
import {
  BarChart3,
  Check,
  ClipboardCheck,
  Smartphone,
  Zap,
} from "lucide-react";
import { LandingPricingPlan } from "./types";

interface PricingAndBenefitsSectionProps {
  plans: LandingPricingPlan[];
  isLoading: boolean;
}

const VALUE_PROPOSITIONS = [
  {
    icon: Zap,
    title: "Aktivasi Instan",
    description:
      "Siap dipakai dalam hitungan menit. Pilih paket, sesuaikan detail acara, lalu publikasikan undangan Anda dengan cepat.",
  },
  {
    icon: ClipboardCheck,
    title: "RSVP & Buku Tamu Otomatis",
    description:
      "Konfirmasi kehadiran serta ucapan doa tamu tercatat rapi secara otomatis sehingga mudah ditinjau kapan saja.",
  },
  {
    icon: Smartphone,
    title: "Responsif di Semua Layar",
    description:
      "Tampilan undangan menyesuaikan layar smartphone, tablet, maupun desktop tanpa perlu menginstal aplikasi tambahan.",
  },
  {
    icon: BarChart3,
    title: "Statistik Real-time",
    description:
      "Pantau jumlah konfirmasi hadir, ucapan yang masuk, serta daftar undangan aktif langsung dari satu dashboard.",
  },
];

export function PricingAndBenefitsSection({
  plans,
  isLoading,
}: PricingAndBenefitsSectionProps) {
  return (
    <section
      id="harga"
      className="relative overflow-hidden bg-[#FAF5EE] text-[#24140B] py-16 lg:py-24 border-b border-[#EADFD0]"
    >
      {/* Subtle Top-Right Decorative Botanical Filigree */}
      <svg
        aria-hidden="true"
        viewBox="0 0 260 260"
        fill="none"
        className="pointer-events-none absolute -top-8 -right-8 w-56 h-56 sm:w-72 sm:h-72 text-[#3B2111]/[0.07]"
      >
        <path
          d="M240 20C190 40 160 95 170 155C180 205 135 235 85 240M235 70C195 85 150 75 120 45M210 130C165 135 125 115 95 85"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <circle cx="120" cy="45" r="7" fill="currentColor" />
        <circle cx="95" cy="85" r="6" fill="currentColor" />
      </svg>

      <div className="relative max-w-6xl mx-auto px-6 lg:px-8">
        {/* Pricing Header (Tanpa Eyebrow di atas H2) */}
        <div className="max-w-2xl mb-10 sm:mb-12">
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#24140B] tracking-tight leading-tight">
            Harga Transparan,{" "}
            <span className="text-[#B8731E]">Hasil Memuaskan.</span>
          </h2>
          <p className="mt-3.5 text-sm sm:text-base text-[#57463A] leading-relaxed">
            Sesuaikan paket kuota dengan jumlah acara yang Anda kelola. Cukup sekali bayar
            dengan rincian fitur yang jelas di setiap tier.
          </p>
        </div>

        {/* Pricing Cards Grid */}
        {isLoading && plans.length === 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3].map((idx) => (
              <div
                key={idx}
                className="rounded-2xl bg-white border border-[#EAE0D2] p-7 animate-pulse h-[430px]"
              />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
            {plans.map((plan) => {
              const popular = plan.isPopular;
              return (
                <article
                  key={plan.id}
                  className={`relative rounded-2xl p-6 sm:p-7 flex flex-col justify-between overflow-hidden transition-all duration-200 ${
                    popular
                      ? "bg-white border-2 border-[#E59A38] shadow-xl shadow-[#3B2111]/10 md:-translate-y-1.5"
                      : "bg-white border border-[#E5D9C7] hover:border-[#C9A87C] hover:shadow-md hover:-translate-y-0.5"
                  }`}
                >
                  {/* Popular Badge Ribbon */}
                  {popular && (
                    <div className="absolute top-0 right-0">
                      <span className="inline-flex items-center px-3.5 py-1.5 rounded-bl-xl bg-[#F5A638] text-[#1E1007] text-[11px] font-bold uppercase tracking-wider shadow-xs">
                        Paling Populer
                      </span>
                    </div>
                  )}

                  {/* Subtle Decorative Leaf Accent at Bottom Right */}
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 120 120"
                    fill="none"
                    className={`pointer-events-none absolute -bottom-3 -right-3 w-28 h-28 ${
                      popular ? "text-[#F5A638]/14" : "text-[#3B2111]/[0.06]"
                    }`}
                  >
                    <path
                      d="M110 110C80 95 62 72 52 38C45 14 25 8 12 10C15 36 32 62 58 80C76 92 94 102 110 110Z"
                      fill="currentColor"
                    />
                  </svg>

                  <div className="relative z-10 flex flex-col flex-1">
                    <h3 className="font-serif text-2xl font-bold text-[#24140B]">
                      {plan.name}
                    </h3>
                    <p className="mt-2 text-xs sm:text-[13px] text-[#57463A] leading-relaxed min-h-[44px]">
                      {plan.subtitle}
                    </p>

                    <div className="mt-4 flex items-baseline gap-1.5 flex-wrap">
                      <span className="text-3xl sm:text-[32px] font-extrabold tracking-tight text-[#24140B]">
                        {plan.priceText}
                      </span>
                      <span className="text-xs text-[#665446] font-medium whitespace-nowrap">
                        / sekali bayar
                      </span>
                    </div>

                    <div className="my-5 border-t border-[#EFE5D8]" />

                    {/* Quota Highlight: Satu Baris Rapi & Sejajar */}
                    <div className="mb-5 h-11 flex items-center justify-between gap-2 flex-nowrap rounded-xl bg-[#FAF5EE] border border-[#ECE1D1] px-3.5">
                      <div className="flex items-baseline gap-1.5 whitespace-nowrap">
                        <span className="text-xl font-extrabold text-[#24140B] leading-none">
                          {plan.quota}
                        </span>
                        <span className="text-xs font-medium text-[#57463A]">
                          kuota publish
                        </span>
                      </div>
                      <span className="text-[11px] font-semibold text-[#9E5E12] whitespace-nowrap">
                        {plan.badgeText}
                      </span>
                    </div>

                    {/* Features Checklist */}
                    <ul className="space-y-2.5 text-sm">
                      {plan.features.map((feat, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-2.5 text-[#3B281B]"
                        >
                          <span className="w-5 h-5 rounded-full bg-[#EAF5EE] text-[#17683B] inline-flex items-center justify-center shrink-0 mt-0.5">
                            <Check className="w-3 h-3 stroke-[2.8]" />
                          </span>
                          <span className="leading-snug text-xs sm:text-[13px]">
                            {feat.text}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Card CTA */}
                  <div className="relative z-10 mt-7 pt-2">
                    <Link
                      href="/register"
                      className={`w-full inline-flex items-center justify-center py-3 px-4 rounded-xl text-sm font-semibold transition-all duration-200 ${
                        popular
                          ? "bg-[#3B2111] hover:bg-[#24140B] text-white shadow-md shadow-[#3B2111]/20"
                          : "bg-[#FAF5EE] hover:bg-[#3B2111] text-[#24140B] hover:text-white border border-[#D8C9B5]"
                      }`}
                    >
                      Pilih {plan.name}
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Value Proposition Block (Tanpa Eyebrow di atas H2) */}
        <div className="mt-16 lg:mt-20 pt-12 lg:pt-14 border-t border-[#E6DAC8]">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#24140B] tracking-tight">
              Fitur Utama untuk Acara dan Operasional Anda
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[#57463A]">
              Dirancang agar pengantin, wedding organizer, dan vendor dapat menyajikan
              undangan digital yang rapi, cepat diakses, dan mudah dipantau.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {VALUE_PROPOSITIONS.map((item) => {
              const Icon = item.icon;
              return (
                <article
                  key={item.title}
                  className="rounded-2xl bg-white border border-[#E7DCCB] p-6 hover:border-[#D49B4B] hover:shadow-md hover:shadow-[#3B2111]/6 hover:-translate-y-0.5 transition-all duration-200"
                >
                  <div className="w-11 h-11 rounded-xl bg-[#FDF3E3] border border-[#F5D8A8] text-[#9E5E12] flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-serif text-lg font-bold text-[#24140B] leading-snug">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-xs sm:text-[13px] text-[#57463A] leading-relaxed">
                    {item.description}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
