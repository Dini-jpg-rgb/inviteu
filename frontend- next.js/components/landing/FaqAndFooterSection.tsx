"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ChevronDown, Mail, X } from "lucide-react";

const FAQ_ITEMS = [
  {
    question: "Apakah isi undangan masih bisa diubah setelah dipublikasikan?",
    answer:
      "Ya, Anda tetap dapat memperbarui teks, jadwal acara, peta lokasi, galeri foto, maupun musik latar setelah undangan terbit tanpa memotong kuota paket Anda.",
  },
  {
    question: "Bagaimana sistem paket Basic, Medium, dan Pro di InviteU?",
    answer:
      "InviteU menggunakan sistem paket kuota sekali bayar. Setelah memilih paket Basic, Medium, atau Pro, Anda akan memperoleh kuota publish undangan dan akses koleksi template sesuai cakupan paket tersebut.",
  },
  {
    question: "Apakah add-on Video Greetings dapat digunakan di semua paket?",
    answer:
      "Ya, Video Greetings tersedia sebagai add-on opsional yang dapat diaktifkan per undangan. Video sapaan akan tampil menyatu dengan tata letak tema yang Anda pilih.",
  },
  {
    question: "Apakah tamu harus menginstal aplikasi untuk membuka undangan?",
    answer:
      "Tidak perlu. Undangan digital InviteU berbasis web sehingga dapat langsung dibuka melalui browser di ponsel, tablet, maupun komputer lewat tautan yang dibagikan di WhatsApp.",
  },
  {
    question: "Apakah fitur RSVP dan buku tamu tersedia di setiap paket?",
    answer:
      "Ya, fitur konfirmasi kehadiran (RSVP), buku ucapan tamu, hitung mundur acara, dan peta lokasi terintegrasi sudah tersedia serta dapat dipantau dari dashboard.",
  },
  {
    question: "Apakah InviteU bisa digunakan oleh wedding organizer atau vendor?",
    answer:
      "Bisa. InviteU dirancang untuk memudahkan pengelolaan beberapa proyek undangan klien secara bersamaan dalam satu akun dan satu dashboard.",
  },
];

type LegalModalType = "privacy" | "terms" | null;

export function FaqAndFooterSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const [legalModal, setLegalModal] = useState<LegalModalType>(null);

  return (
    <>
      {/* FAQ Accordion Section */}
      <section
        id="faq"
        className="bg-[#FAF5EE] text-[#24140B] py-16 lg:py-24 border-b border-[#EADFD0]"
      >
        <div className="max-w-6xl mx-auto px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-12">
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#24140B] tracking-tight">
              Pertanyaan yang Sering Diajukan
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[#57463A] leading-relaxed">
              Ringkasan informasi seputar pembuatan undangan digital, kuota paket, add-on
              Video Greetings, dan pengelolaan daftar tamu di InviteU.
            </p>
          </div>

          <div className="max-w-3xl mx-auto space-y-3">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openIndex === idx;
              return (
                <div
                  key={item.question}
                  className={`rounded-2xl border transition-all duration-200 ${
                    isOpen
                      ? "bg-white border-[#D9A760] shadow-sm"
                      : "bg-white/90 border-[#E6DAC8] hover:border-[#D2BFA6]"
                  }`}
                >
                  <h3>
                    <button
                      type="button"
                      onClick={() => setOpenIndex(isOpen ? null : idx)}
                      aria-expanded={isOpen}
                      className="w-full px-5 sm:px-6 py-4 sm:py-5 text-left flex items-center justify-between gap-4 cursor-pointer"
                    >
                      <span className="text-sm sm:text-base font-semibold text-[#24140B] leading-snug">
                        {item.question}
                      </span>
                      <ChevronDown
                        className={`w-5 h-5 text-[#755A44] shrink-0 transition-transform duration-200 ${
                          isOpen ? "rotate-180 text-[#9E5E12]" : ""
                        }`}
                      />
                    </button>
                  </h3>
                  {isOpen && (
                    <div className="px-5 sm:px-6 pb-5 pt-0 text-sm text-[#57463A] leading-relaxed border-t border-[#F4ECE0]">
                      <p className="pt-3.5">{item.answer}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Final CTA Banner */}
      <section className="bg-[#F7F1E8] py-16 lg:py-24">
        <div className="max-w-6xl mx-auto px-6 lg:px-8">
          <div className="relative rounded-3xl overflow-hidden bg-[#1D110A] text-white px-6 py-12 sm:px-12 sm:py-16 text-center shadow-xl">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  "radial-gradient(circle at 50% 0%, rgba(245, 166, 56, 0.24) 0%, rgba(29, 17, 10, 0.96) 72%)",
              }}
            />
            <div className="relative z-10 max-w-2xl mx-auto">
              <h2 className="font-serif text-3xl sm:text-4xl font-bold tracking-tight text-[#FFFBF5] leading-tight">
                Siap Menyiapkan Undangan Digital Anda?
              </h2>
              <p className="mt-4 text-sm sm:text-base text-[#EFE3D5] leading-relaxed">
                Buat akun, pilih desain yang sesuai dengan tema acara, dan mulai kelola
                undangan digital Anda dalam satu platform yang rapi.
              </p>
              <div className="mt-7 flex flex-wrap items-center justify-center gap-3.5">
                <Link
                  href="/register"
                  className="inline-flex items-center justify-center px-6 py-3 rounded-xl bg-[#F5A638] hover:bg-[#E59626] text-[#1E1007] font-semibold text-sm sm:text-base shadow-lg shadow-[#F5A638]/20 transition-all duration-200 hover:-translate-y-0.5"
                >
                  Mulai Gratis Sekarang
                </Link>
                <Link
                  href="/login"
                  className="inline-flex items-center justify-center px-6 py-3 rounded-xl border border-white/25 hover:border-[#F5B04C]/70 text-[#FFFBF5] hover:text-[#F5B04C] font-medium text-sm sm:text-base transition-all duration-200"
                >
                  Masuk ke Akun
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer: 3 Kolom Simetris & Sejajar */}
      <footer className="bg-[#160D08] text-[#E4D5C6] border-t border-white/10">
        <div className="max-w-6xl mx-auto px-6 lg:px-8 py-14">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b border-white/10">
            {/* Kolom 1: Brand, Deskripsi Singkat 2 Kalimat, & Email Resmi */}
            <div className="md:col-span-5">
              <Link
                href="#beranda"
                className="inline-flex items-center gap-2.5 transition-all duration-200"
              >
                <span className="w-9 h-9 rounded-full bg-white flex items-center justify-center p-1 shrink-0">
                  <img
                    src="/logo-inviteu.svg"
                    alt="Logo InviteU"
                    width={28}
                    height={28}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-contain"
                  />
                </span>
                <span className="font-serif text-lg font-bold text-white tracking-wide">
                  Invite<span className="text-[#F5A638]">U</span>
                </span>
              </Link>
              <p className="mt-3.5 text-sm text-[#D8C7B6] leading-relaxed">
                Platform undangan digital untuk membuat dan membagikan undangan online
                yang rapi dalam hitungan menit. Kelola daftar tamu, RSVP, serta ucapan
                langsung dari satu dashboard.
              </p>

              <div className="mt-4">
                <a
                  href="mailto:inviteudigital@gmail.com"
                  className="inline-flex items-center gap-2 text-sm font-medium text-[#F5B04C] hover:text-[#FFCA78] transition-colors duration-200"
                >
                  <Mail className="w-4 h-4 shrink-0" />
                  <span>inviteudigital@gmail.com</span>
                </a>
              </div>
            </div>

            {/* Kolom 2: Navigasi (1 Daftar Vertikal Rapi) */}
            <div className="md:col-span-3 md:col-start-7">
              <p className="text-xs font-semibold uppercase tracking-wider text-white mb-4">
                Navigasi
              </p>
              <ul className="space-y-2.5 text-sm">
                <li>
                  <a
                    href="#beranda"
                    className="text-[#E4D5C6] hover:text-[#F5B04C] transition-colors duration-200"
                  >
                    Beranda
                  </a>
                </li>
                <li>
                  <a
                    href="#katalog"
                    className="text-[#E4D5C6] hover:text-[#F5B04C] transition-colors duration-200"
                  >
                    Template
                  </a>
                </li>
                <li>
                  <a
                    href="#harga"
                    className="text-[#E4D5C6] hover:text-[#F5B04C] transition-colors duration-200"
                  >
                    Harga
                  </a>
                </li>
                <li>
                  <a
                    href="#cara-kerja"
                    className="text-[#E4D5C6] hover:text-[#F5B04C] transition-colors duration-200"
                  >
                    Cara Kerja
                  </a>
                </li>
                <li>
                  <a
                    href="#faq"
                    className="text-[#E4D5C6] hover:text-[#F5B04C] transition-colors duration-200"
                  >
                    FAQ
                  </a>
                </li>
              </ul>
            </div>

            {/* Kolom 3: Akses & Legal (1 Daftar Vertikal Rapi) */}
            <div className="md:col-span-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-white mb-4">
                Akses &amp; Legal
              </p>
              <ul className="space-y-2.5 text-sm">
                <li>
                  <Link
                    href="/register"
                    className="text-[#E4D5C6] hover:text-[#F5B04C] transition-colors duration-200"
                  >
                    Daftar Akun Baru
                  </Link>
                </li>
                <li>
                  <Link
                    href="/login"
                    className="text-[#E4D5C6] hover:text-[#F5B04C] transition-colors duration-200"
                  >
                    Masuk ke Dashboard
                  </Link>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setLegalModal("privacy")}
                    className="text-[#E4D5C6] hover:text-[#F5B04C] transition-colors duration-200 cursor-pointer"
                  >
                    Kebijakan Privasi
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setLegalModal("terms")}
                    className="text-[#E4D5C6] hover:text-[#F5B04C] transition-colors duration-200 cursor-pointer"
                  >
                    Syarat &amp; Ketentuan
                  </button>
                </li>
              </ul>
            </div>
          </div>

          {/* Baris Bawah Sejajar Lurus dengan Kontainer */}
          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#C7B4A2]">
            <p>&copy; 2026 InviteU. Seluruh hak cipta dilindungi.</p>
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => setLegalModal("privacy")}
                className="hover:text-[#F5B04C] transition-colors duration-200 cursor-pointer"
              >
                Kebijakan Privasi
              </button>
              <span aria-hidden="true">|</span>
              <button
                type="button"
                onClick={() => setLegalModal("terms")}
                className="hover:text-[#F5B04C] transition-colors duration-200 cursor-pointer"
              >
                Syarat &amp; Ketentuan
              </button>
            </div>
          </div>
        </div>
      </footer>

      {/* Lightweight Legal Info Modal */}
      {legalModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="legal-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-xs"
          onClick={() => setLegalModal(null)}
        >
          <div
            className="relative w-full max-w-lg rounded-2xl bg-[#FAF5EE] border border-[#E2D4C0] shadow-2xl p-6 sm:p-7 text-[#24140B]"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLegalModal(null)}
              aria-label="Tutup jendela informasi"
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-[#EFE5D7] hover:bg-[#E2D4C0] text-[#24140B] flex items-center justify-center transition-colors duration-200 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <h3
              id="legal-modal-title"
              className="font-serif text-2xl font-bold text-[#24140B] pr-8"
            >
              {legalModal === "privacy"
                ? "Kebijakan Privasi"
                : "Syarat & Ketentuan"}
            </h3>

            <div className="mt-4 space-y-3 text-sm text-[#57463A] leading-relaxed">
              {legalModal === "privacy" ? (
                <>
                  <p>
                    InviteU mengumpulkan data akun, konten undangan, serta respon RSVP
                    tamu semata-mata untuk menjalankan layanan pembuatan dan pengelolaan
                    undangan digital Anda.
                  </p>
                  <p>
                    Kami tidak menjual atau membagikan data pribadi pengguna kepada pihak
                    ketiga di luar kebutuhan operasional layanan. Untuk permintaan terkait
                    data akun, silakan hubungi{" "}
                    <a
                      href="mailto:inviteudigital@gmail.com"
                      className="font-semibold text-[#3B2111] underline"
                    >
                      inviteudigital@gmail.com
                    </a>
                    .
                  </p>
                </>
              ) : (
                <>
                  <p>
                    Dengan menggunakan layanan InviteU, pengguna bertanggung jawab atas
                    keakuratan materi teks, foto, video, dan tautan yang dimuat pada setiap
                    undangan digital yang diterbitkan.
                  </p>
                  <p>
                    Kuota publish undangan dan akses template mengikuti cakupan paket
                    Basic, Medium, atau Pro yang aktif pada akun pengguna. Pertanyaan resmi
                    dapat dikirimkan melalui{" "}
                    <a
                      href="mailto:inviteudigital@gmail.com"
                      className="font-semibold text-[#3B2111] underline"
                    >
                      inviteudigital@gmail.com
                    </a>
                    .
                  </p>
                </>
              )}
            </div>

            <div className="mt-6 text-right">
              <button
                type="button"
                onClick={() => setLegalModal(null)}
                className="px-5 py-2.5 rounded-xl bg-[#3B2111] hover:bg-[#24140B] text-white text-sm font-semibold transition-colors duration-200 cursor-pointer"
              >
                Mengerti
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
