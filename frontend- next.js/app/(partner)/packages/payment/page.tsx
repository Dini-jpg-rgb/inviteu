"use client";

import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import Script from "next/script";
import { usePartner, PackageId } from "@/context/PartnerContext";

// Tahapan alur pembayaran
export type PaymentFlowStage =
  | "SELECT_METHOD"     // Tahap 1: Pemilihan metode (QRIS, ATM/Bank Transfer, dll.) + Ringkasan Pesanan
  | "ACTIVE_PAYMENT"    // Tahap 2: Layar instruksi bayar sesuai metode (VA untuk ATM, Barcode untuk QRIS, dsb.)
  | "SUCCESS"           // Tahap 3: Pembayaran Berhasil (Gambar 4)
  | "FAILED"            // Tahap 4: Pembayaran Gagal (Gambar 5)
  | "EXPIRED";          // Tahap 5: Waktu Pembayaran Habis (Gambar 2)

export type BankCode = "BCA" | "BNI" | "BRI" | "Mandiri" | "Permata";
export type MethodCategory =
  | "qris"
  | "bank_transfer"
  | "gopay"
  | "shopeepay"
  | "card"
  | "klikbca"
  | "bca_klikpay"
  | "octo"
  | "danamon"
  | "epay_bri"
  | "indomaret"
  | "alfamart";

export type GuideTab = "ATM" | "m-Banking" | "Internet Banking";

function PaymentContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pkgParam = (searchParams.get("pkg") as PackageId) || "pro";

  const { payInvoice, cancelInvoice } = usePartner();

  // Konfigurasi paket
  const packageData: Record<
    string,
    { name: string; priceText: string; numericPrice: number; quota: number }
  > = {
    basic: { name: "Basic", priceText: "Rp 149.000", numericPrice: 149000, quota: 10 },
    medium: { name: "Medium", priceText: "Rp 249.000", numericPrice: 249000, quota: 15 },
    pro: { name: "Pro", priceText: "Rp 349.000", numericPrice: 349000, quota: 20 },
    premium: { name: "Pro", priceText: "Rp 349.000", numericPrice: 349000, quota: 20 },
  };

  const selectedPkg = packageData[pkgParam] || packageData.pro;
  const orderId = "INV-0097";
  const orderDate = "12 Nov 2026, 14.20";
  const partnerName = "Undiksha Team";

  // State Alur Pembayaran
  const [stage, setStage] = useState<PaymentFlowStage>("SELECT_METHOD");

  // Selection states pada Tahap 1
  const [selectedMethodCategory, setSelectedMethodCategory] = useState<MethodCategory>("bank_transfer");
  const [selectedBank, setSelectedBank] = useState<BankCode>("BCA");
  const [openDropdown, setOpenDropdown] = useState<"bank" | null>("bank");

  // Modals
  const [isConfirmMethodModalOpen, setIsConfirmMethodModalOpen] = useState(false);
  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);

  // Instruksi & Timers
  const [guideTab, setGuideTab] = useState<GuideTab>("ATM");
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [secondsRemaining, setSecondsRemaining] = useState<number>(86390); // 23:59:50
  const [successCountdown, setSuccessCountdown] = useState<number>(3);

  // Timer hitung mundur untuk Midtrans bar
  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsRemaining((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Timer otomatis saat SUCCESS (Menutup dalam 3 detik)
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (stage === "SUCCESS") {
      setSuccessCountdown(3);
      interval = setInterval(() => {
        setSuccessCountdown((prev) => {
          if (prev <= 1) {
            clearInterval(interval);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [stage]);

  const formatTimer = (totalSecs: number) => {
    const hours = Math.floor(totalSecs / 3600);
    const minutes = Math.floor((totalSecs % 3600) / 60);
    const seconds = totalSecs % 60;
    return `${hours.toString().padStart(2, "0")}:${minutes
      .toString()
      .padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;
  };

  const handleCopy = (text: string, fieldName: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(fieldName);
    setTimeout(() => setCopiedField(null), 2000);
  };

  // Label nama metode yang terpilih
  const getSelectedMethodLabel = () => {
    switch (selectedMethodCategory) {
      case "qris":
        return "QRIS (Semua Bank & E-Wallet)";
      case "bank_transfer":
        return `ATM / Bank Transfer (${selectedBank} Virtual Account)`;
      case "gopay":
        return "GoPay";
      case "shopeepay":
        return "ShopeePay";
      case "card":
        return "Credit/Debit Card (Visa / Mastercard)";
      case "klikbca":
        return "KlikBCA";
      case "bca_klikpay":
        return "BCA KlikPay";
      case "octo":
        return "OCTO Clicks (CIMB Niaga)";
      case "danamon":
        return "Danamon Online Banking";
      case "epay_bri":
        return "e-Pay BRI";
      case "indomaret":
        return "Indomaret";
      case "alfamart":
        return "Alfa Group (Alfamart / Alfamidi)";
      default:
        return "QRIS";
    }
  };

  // Navigasi konfirmasi dari pop-up modal ke halaman Menunggu Pembayaran
  const handleProceedAfterConfirmation = () => {
    setIsConfirmMethodModalOpen(false);
    setStage("ACTIVE_PAYMENT");
  };

  // Navigasi setelah sukses bayar
  const handleSuccessOk = () => {
    payInvoice("REC-2026-10-001");
    router.push("/dashboard");
  };

  // Konfirmasi pembatalan dari modal
  const handleConfirmCancel = () => {
    cancelInvoice(orderId);
    setIsCancelModalOpen(false);
    setStage("FAILED");
  };

  // Virtual Account number map
  const vaNumbers: Record<BankCode, string> = {
    BCA: "8077 7012 3456 7890",
    BNI: "8808 7012 3456 7890",
    BRI: "1280 7012 3456 7890",
    Mandiri: "7001 7012 3456 7890",
    Permata: "8472 7012 3456 7890",
  };

  return (
    <>
      {/* Midtrans Snap Script (Preserving integration capabilities) */}
      <Script
        src="https://app.sandbox.midtrans.com/snap/snap.js"
        data-client-key="SB-Mid-client-inviteu-sandbox"
        strategy="lazyOnload"
      />

      <div className="-m-4 sm:-m-6 md:-m-10 min-h-screen bg-[#f6efe6] text-zinc-900 select-none pb-14">
        {/* ============================================================== */}
        {/* TOPMOST ESPRESSO BAR: INVITEU BRAND & MIDTRANS SECURE BADGE    */}
        {/* ============================================================== */}
        <header className="bg-[#24140b] text-white px-5 sm:px-8 py-2.5 flex items-center justify-between border-b border-[#3e2417] shadow-xs">
          <Link href="/dashboard" className="flex items-center gap-2.5 group">
            <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center p-1 shadow-md shrink-0 group-hover:scale-105 transition-transform">
              <Image
                src="/logo-inviteu.svg.svg"
                alt="InviteU Logo"
                width={26}
                height={26}
                priority
                unoptimized
                className="w-full h-full object-contain"
              />
            </div>
            <div>
              <span className="font-serif font-bold text-base text-white tracking-wide block leading-tight">
                Invite<span className="text-[#f5a638]">U</span>
              </span>
              <span className="text-[9px] text-[#d8c2b3] block leading-tight font-light truncate">
                Undangan Digital Online
              </span>
            </div>
          </Link>

          {/* Secure lock indicator */}
          <div className="flex items-center gap-1.5 text-xs text-white/90 font-medium">
            <span className="text-emerald-400">🔒</span>
            <span className="text-[11px] sm:text-xs">
              Pembayaran aman · diproses Midtrans
            </span>
          </div>
        </header>

        {/* ============================================================== */}
        {/* PAGE TITLE & STEPPER NAVIGATION (Hanya pengingat visual, bukan tombol) */}
        {/* ============================================================== */}
        <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-5 pb-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-xl sm:text-2xl font-extrabold text-[#2d1b11] tracking-tight">
                Pembayaran Package
              </h1>
              <Link
                href="/packages"
                className="text-xs text-neutral-500 hover:text-[#2d1b11] transition-colors flex items-center gap-1 mt-0.5 group"
              >
                <span>‹</span>
                <span className="group-hover:underline">Kembali ke Package</span>
              </Link>
            </div>

            {/* Stepper Pills - Hanya pengingat alur transaksi dari desain */}
            <div className="flex items-center gap-1.5 sm:gap-2 select-none overflow-x-auto pb-1 sm:pb-0">
              <span className="bg-[#24140b] text-white text-[11px] font-bold px-3 py-1 rounded-full whitespace-nowrap shadow-2xs">
                1 Pilih package
              </span>
              <span className="bg-[#24140b] text-white text-[11px] font-bold px-3 py-1 rounded-full whitespace-nowrap shadow-2xs">
                2 Ringkasan
              </span>
              <span
                className={`text-[11px] font-bold px-3 py-1 rounded-full whitespace-nowrap transition-colors shadow-2xs ${
                  stage === "SELECT_METHOD" || stage === "ACTIVE_PAYMENT"
                    ? "bg-[#24140b] text-white"
                    : "bg-[#24140b] text-white"
                }`}
              >
                3 Pembayaran
              </span>
              <span
                className={`text-[11px] font-bold px-3 py-1 rounded-full whitespace-nowrap transition-colors shadow-2xs ${
                  stage === "SUCCESS"
                    ? "bg-[#24140b] text-white"
                    : "bg-[#ede5dc] text-neutral-700"
                }`}
              >
                4 Selesai
              </span>
            </div>
          </div>
        </div>

        {/* ============================================================== */}
        {/* MAIN TWO-COLUMN CONTAINER                                      */}
        {/* ============================================================== */}
        <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-2">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* ---------------------------------------------------------- */}
            {/* SISI KIRI (lg:col-span-5): RINGKASAN PESANAN ATAU STATUS  */}
            {/* ---------------------------------------------------------- */}
            <div className="lg:col-span-5 space-y-2">
              {stage === "SELECT_METHOD" || stage === "ACTIVE_PAYMENT" ? (
                /* --- VARIANT A: RINGKASAN PESANAN (Persis Gambar 6 & 7) --- */
                <div className="bg-white rounded-2xl p-5 sm:p-6 border border-[#ede5dc] shadow-xs space-y-4">
                  <div className="flex items-center justify-between pb-1 border-b border-neutral-100">
                    <h2 className="text-base font-bold text-[#2d1b11] tracking-tight">
                      Ringkasan pesanan
                    </h2>
                    {stage === "ACTIVE_PAYMENT" && (
                      <span className="bg-[#fef3c7] text-[#b45309] font-bold text-[10px] px-2.5 py-0.5 rounded-full border border-[#fde68a]">
                        Menunggu bayar
                      </span>
                    )}
                  </div>

                  <div className="space-y-2 text-xs divide-y divide-neutral-100">
                    <div className="flex items-center justify-between pt-1">
                      <span className="text-neutral-500 font-medium">Order ID</span>
                      <span className="font-bold text-[#2d1b11] font-mono">{orderId}</span>
                    </div>
                    <div className="flex items-center justify-between pt-2">
                      <span className="text-neutral-500 font-medium">Tanggal</span>
                      <span className="font-semibold text-[#2d1b11]">{orderDate}</span>
                    </div>
                    <div className="flex items-center justify-between pt-2">
                      <span className="text-neutral-500 font-medium">Partner</span>
                      <span className="font-semibold text-[#2d1b11]">{partnerName}</span>
                    </div>
                  </div>

                  {/* Yellow Package Card */}
                  <div className="bg-[#f5a638] text-[#2d1b11] rounded-xl p-4 shadow-2xs">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#44230b] block">
                      Package
                    </span>
                    <h3 className="text-3xl font-extrabold text-[#2d1b11] tracking-tight leading-tight mt-0.5">
                      {selectedPkg.name}
                    </h3>
                    <p className="text-xs font-semibold text-[#44230b] mt-0.5">
                      Quota {selectedPkg.quota} invitation published
                    </p>
                  </div>

                  {/* Price Breakdown */}
                  <div className="space-y-2 text-xs divide-y divide-neutral-100 pt-1">
                    <div className="flex items-center justify-between pt-1">
                      <span className="text-neutral-600">Package {selectedPkg.name}</span>
                      <span className="font-semibold text-[#2d1b11]">{selectedPkg.priceText}</span>
                    </div>
                    <div className="flex items-center justify-between pt-2">
                      <span className="text-neutral-600">Pajak &amp; biaya</span>
                      <span className="font-semibold text-[#2d1b11]">Rp 0</span>
                    </div>
                    <div className="flex items-center justify-between pt-2">
                      <span className="text-neutral-600">Diskon</span>
                      <span className="text-neutral-400 font-semibold">-</span>
                    </div>
                  </div>

                  {/* Total */}
                  <div className="pt-2 border-t border-[#ede5dc] flex items-baseline justify-between">
                    <span className="text-xs font-bold text-[#2d1b11]">Total</span>
                    <span className="text-2xl font-extrabold text-[#2d1b11] tracking-tight">
                      {selectedPkg.priceText}
                    </span>
                  </div>

                  {/* Activation Notice Box */}
                  <div className="bg-[#fef5e7] border border-[#fae2c0] rounded-xl p-3 text-xs text-[#8a520e] flex items-center gap-2.5 shadow-2xs">
                    <span className="w-4 h-4 rounded-full bg-[#f5a638] text-[#2d1b11] flex items-center justify-center font-bold text-[10px] shrink-0">
                      ✓
                    </span>
                    <span className="leading-snug text-[11px] font-medium">
                      Package aktif otomatis setelah pembayaran berhasil.
                    </span>
                  </div>

                  {/* Help */}
                  <div className="pt-2 text-[11px] text-neutral-400">
                    <p className="font-semibold text-neutral-700">Butuh bantuan?</p>
                    <p>Hubungi support@inviteu.id</p>
                  </div>
                </div>
              ) : (
                /* --- VARIANT B: STATUS PEMBAYARAN & RIWAYAT (Gambar 3, 4, 5) --- */
                <div className="bg-white rounded-2xl p-5 sm:p-6 border border-[#ede5dc] shadow-xs space-y-4">
                  <div className="flex items-center justify-between pb-1 border-b border-neutral-100">
                    <h2 className="text-base font-bold text-[#2d1b11] tracking-tight">
                      Status pembayaran
                    </h2>
                    {stage === "SUCCESS" && (
                      <span className="bg-[#dcfce7] text-[#15803d] font-bold text-[10px] px-3 py-1 rounded-full border border-[#bbf7d0]">
                        Lunas
                      </span>
                    )}
                    {stage === "FAILED" && (
                      <span className="bg-[#fef2f2] text-[#dc2626] font-bold text-[10px] px-3 py-1 rounded-full border border-[#fecaca]">
                        Gagal
                      </span>
                    )}
                    {stage === "EXPIRED" && (
                      <span className="bg-[#f4f4f5] text-neutral-600 font-bold text-[10px] px-3 py-1 rounded-full border border-neutral-200">
                        Kedaluwarsa
                      </span>
                    )}
                  </div>

                  <div className="space-y-2 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-neutral-500 font-medium">Order ID</span>
                      <span className="font-bold text-[#2d1b11] font-mono">{orderId}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-neutral-500 font-medium">Package</span>
                      <span className="font-semibold text-[#2d1b11]">
                        {selectedPkg.name} · {selectedPkg.priceText}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-neutral-500 font-medium">Metode</span>
                      <span className="font-semibold text-[#2d1b11]">
                        {getSelectedMethodLabel()}
                      </span>
                    </div>
                  </div>

                  {/* Vertical Timeline */}
                  <div className="pt-2">
                    <p className="text-xs font-bold text-[#2d1b11] mb-3">Riwayat</p>
                    <div className="relative pl-6 space-y-3.5 text-xs">
                      <div className="absolute left-[7px] top-2 bottom-2 w-[2px] bg-neutral-200" />

                      {/* Timeline Item 1 */}
                      <div className="relative flex items-start gap-2">
                        <div className="w-4 h-4 rounded-full bg-[#f5a638] text-white flex items-center justify-center text-[9px] font-bold ring-4 ring-white shrink-0 -ml-[25px] mt-0.5">
                          ✓
                        </div>
                        <div>
                          <p className="font-bold text-[#2d1b11] leading-tight">Invoice dibuat</p>
                          <p className="text-[11px] text-neutral-400">12 Nov 2026, 14.20</p>
                        </div>
                      </div>

                      {/* Timeline Item 2 */}
                      {stage === "SUCCESS" && (
                        <div className="relative flex items-start gap-2">
                          <div className="w-4 h-4 rounded-full bg-[#f5a638] text-white flex items-center justify-center text-[9px] font-bold ring-4 ring-white shrink-0 -ml-[25px] mt-0.5">
                            ✓
                          </div>
                          <div>
                            <p className="font-bold text-[#2d1b11] leading-tight">Pembayaran diterima</p>
                            <p className="text-[11px] text-neutral-400">12 Nov 2026, 14.23</p>
                          </div>
                        </div>
                      )}
                      {stage === "FAILED" && (
                        <div className="relative flex items-start gap-2">
                          <div className="w-4 h-4 rounded-full bg-red-500 text-white flex items-center justify-center text-[9px] font-bold ring-4 ring-white shrink-0 -ml-[25px] mt-0.5">
                            ✕
                          </div>
                          <div>
                            <p className="font-bold text-[#2d1b11] leading-tight">Pembayaran gagal</p>
                            <p className="text-[11px] text-neutral-400">12 Nov 2026, 14.31</p>
                          </div>
                        </div>
                      )}
                      {stage === "EXPIRED" && (
                        <div className="relative flex items-start gap-2">
                          <div className="w-4 h-4 rounded-full bg-red-500 text-white flex items-center justify-center text-[9px] font-bold ring-4 ring-white shrink-0 -ml-[25px] mt-0.5">
                            ✕
                          </div>
                          <div>
                            <p className="font-bold text-[#2d1b11] leading-tight">Waktu habis</p>
                            <p className="text-[11px] text-neutral-400">13 Nov 2026, 14.20</p>
                          </div>
                        </div>
                      )}

                      {/* Timeline Item 3 */}
                      <div className="relative flex items-start gap-2">
                        <div
                          className={`w-4 h-4 rounded-full flex items-center justify-center text-[9px] font-bold ring-4 ring-white shrink-0 -ml-[25px] mt-0.5 ${
                            stage === "SUCCESS"
                              ? "bg-[#f5a638] text-white"
                              : "bg-neutral-300 text-neutral-600"
                          }`}
                        >
                          {stage === "SUCCESS" ? "✓" : "•"}
                        </div>
                        <div>
                          <p className="font-bold text-[#2d1b11] leading-tight">Package aktif</p>
                          <p className="text-[11px] text-neutral-400">
                            {stage === "SUCCESS"
                              ? "Kuota dan template diperbarui"
                              : "Tidak diaktifkan"}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Alert Box */}
                  <div
                    className={`rounded-xl p-3 text-xs leading-relaxed flex items-start gap-2 ${
                      stage === "SUCCESS"
                        ? "bg-[#eaf7f0] border border-[#bbf7d0] text-emerald-800"
                        : "bg-[#fef2f2] border border-[#fecaca] text-red-700"
                    }`}
                  >
                    <span>{stage === "SUCCESS" ? "✓" : "⚠️"}</span>
                    <span>
                      {stage === "SUCCESS"
                        ? "Package aktif otomatis. Anda sekarang dapat mempublikasikan undangan dengan fitur baru."
                        : "Package belum aktif. Tidak ada tagihan yang dikenakan ke rekening Anda."}
                    </span>
                  </div>

                  {/* Tombol aksi */}
                  <div className="space-y-2 pt-2">
                    <Link href="/dashboard" className="block w-full">
                      <button
                        type="button"
                        className="w-full bg-[#24140b] hover:bg-black text-white font-bold text-xs sm:text-sm py-2.5 rounded-xl shadow-xs transition-colors cursor-pointer"
                      >
                        Ke Dashboard
                      </button>
                    </Link>

                    <button
                      type="button"
                      onClick={() => alert(`Faktur Invoice #${orderId}\nTotal: ${selectedPkg.priceText}`)}
                      className="w-full bg-white hover:bg-neutral-50 border border-neutral-300 text-neutral-800 font-bold text-xs sm:text-sm py-2 rounded-xl shadow-2xs transition-colors cursor-pointer"
                    >
                      Lihat invoice
                    </button>
                  </div>
                </div>
              )}

              <p className="text-[11px] text-neutral-500 pt-1 px-1">
                Dengan membayar, kamu menyetujui Syarat &amp; Ketentuan InviteU.
              </p>
            </div>

            {/* ---------------------------------------------------------- */}
            {/* SISI KANAN (lg:col-span-7): CONTAINER METODE MIDTRANS      */}
            {/* ---------------------------------------------------------- */}
            <div className="lg:col-span-7 space-y-4">
              <div className="bg-white rounded-2xl border border-[#ede5dc] shadow-xs overflow-hidden">
                {/* Midtrans Yellow Header Bar */}
                <div className="bg-[#f5a638] px-4 py-2.5 flex items-center justify-between">
                  <div className="flex items-center gap-1.5 font-bold text-xs tracking-tight text-[#24140b]">
                    <span className="text-sm font-black font-mono">III</span>
                    <span className="font-sans font-extrabold uppercase tracking-wider text-xs">
                      midtrans
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsCancelModalOpen(true)}
                    className="text-lg leading-none font-bold text-[#24140b] hover:text-black cursor-pointer px-1"
                    title="Batalkan atau tutup"
                  >
                    ×
                  </button>
                </div>

                {/* Midtrans Dark Bar */}
                <div className="bg-[#24140b] text-white px-4 py-2.5 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] text-neutral-400 block font-medium">Total</span>
                    <span className="text-base sm:text-lg font-extrabold text-[#f5a638] tracking-tight">
                      {selectedPkg.priceText}
                    </span>
                    <span className="text-[10px] text-neutral-400 block font-mono">
                      Order ID #{orderId}
                    </span>
                  </div>

                  <div className="text-right">
                    <span className="text-[10px] text-neutral-300 block font-medium">
                      Bayar dalam{" "}
                      <strong className="text-white font-mono">{formatTimer(secondsRemaining)}</strong>
                    </span>
                    <button
                      type="button"
                      onClick={() => alert(`Rincian Order ${orderId}: ${selectedPkg.name} - ${selectedPkg.priceText}`)}
                      className="text-[10px] text-neutral-300 hover:text-white underline mt-0.5 cursor-pointer"
                    >
                      Details
                    </button>
                  </div>
                </div>

                {/* ======================================================== */}
                {/* TAHAP 1: PILIHAN METODE PEMBAYARAN + DROPDOWN LENGKAP     */}
                {/* (QRIS bersatu dalam list & ada tombol konfirmasi metode) */}
                {/* ======================================================== */}
                {stage === "SELECT_METHOD" && (
                  <div className="flex flex-col">
                    <div className="p-3 sm:p-5 divide-y divide-neutral-100 max-h-[520px] overflow-y-auto">
                      {/* ---------------- 1. QRIS (METODE STANDALONE UTAMA) ---------------- */}
                      <div className="py-2.5">
                        <div
                          onClick={() => {
                            setSelectedMethodCategory("qris");
                            setOpenDropdown(null);
                          }}
                          className={`p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between ${
                            selectedMethodCategory === "qris"
                              ? "bg-[#fffaf2] border-[#f5a638] ring-1 ring-[#f5a638]/50 shadow-2xs"
                              : "border-transparent hover:bg-neutral-50"
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            {/* Radio Circle */}
                            <div
                              className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                                selectedMethodCategory === "qris"
                                  ? "border-[#f5a638] bg-[#f5a638]"
                                  : "border-neutral-300 bg-white"
                              }`}
                            >
                              {selectedMethodCategory === "qris" && (
                                <div className="w-1.5 h-1.5 rounded-full bg-white" />
                              )}
                            </div>

                            {/* QRIS Logo Badge */}
                            <div className="w-9 h-7 rounded bg-[#e8f5e9] border border-emerald-300 flex items-center justify-center text-emerald-800 font-extrabold text-[9px] tracking-tight shrink-0 shadow-2xs">
                              QRIS
                            </div>
                            <div className="min-w-0">
                              <h4 className="text-xs sm:text-sm font-bold text-[#2d1b11] truncate">
                                QRIS
                              </h4>
                              <p className="text-[11px] text-neutral-400 truncate">
                                Bayar dengan GoPay, OVO, DANA, ShopeePay, atau BCA Mobile
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <span className="text-[10px] font-bold text-emerald-800 bg-[#eaf7f0] border border-[#bbf7d0] px-2 py-0.5 rounded-full uppercase">
                              QRIS
                            </span>
                            <span className="text-neutral-400 font-bold">›</span>
                          </div>
                        </div>
                      </div>

                      {/* ---------------- 2. ATM / BANK TRANSFER (DENGAN DROPDOWN BANK) ---------------- */}
                      <div className="py-2.5">
                        <div
                          onClick={() => {
                            setSelectedMethodCategory("bank_transfer");
                            setOpenDropdown(openDropdown === "bank" ? null : "bank");
                          }}
                          className={`p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between ${
                            selectedMethodCategory === "bank_transfer"
                              ? "bg-[#fffaf2] border-[#f5a638] ring-1 ring-[#f5a638]/50 shadow-2xs"
                              : "border-transparent hover:bg-neutral-50"
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            {/* Radio Circle */}
                            <div
                              className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                                selectedMethodCategory === "bank_transfer"
                                  ? "border-[#f5a638] bg-[#f5a638]"
                                  : "border-neutral-300 bg-white"
                              }`}
                            >
                              {selectedMethodCategory === "bank_transfer" && (
                                <div className="w-1.5 h-1.5 rounded-full bg-white" />
                              )}
                            </div>

                            <div className="w-9 h-7 rounded bg-[#eef2ff] border border-blue-200 flex items-center justify-center text-blue-700 text-sm shrink-0">
                              🏦
                            </div>
                            <div className="min-w-0">
                              <h4 className="text-xs sm:text-sm font-bold text-[#2d1b11] truncate">
                                ATM / Bank Transfer
                              </h4>
                              <p className="text-[11px] text-neutral-400 truncate">
                                Bayar dari ATM BCA, BNI, BRI, Mandiri, atau Permata
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <span className="text-[10px] font-bold text-amber-800 bg-[#fef5e7] border border-[#fae2c0] px-2 py-0.5 rounded-full">
                              {selectedBank}
                            </span>
                            <span className={`text-neutral-400 font-bold transition-transform ${openDropdown === "bank" ? "rotate-90 text-[#f5a638]" : ""}`}>
                              ›
                            </span>
                          </div>
                        </div>

                        {/* Dropdown Pilihan Bank ATM */}
                        {openDropdown === "bank" && (
                          <div className="mt-2.5 ml-7 sm:ml-9 p-3 bg-[#faf6f0] border border-[#ede3d5] rounded-xl space-y-2 animate-in fade-in duration-100">
                            <p className="text-[11px] font-bold text-[#2d1b11]">
                              Pilih Bank untuk Virtual Account:
                            </p>
                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                              {(["BCA", "BNI", "BRI", "Mandiri", "Permata"] as BankCode[]).map((bank) => (
                                <button
                                  key={bank}
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setSelectedBank(bank);
                                    setSelectedMethodCategory("bank_transfer");
                                  }}
                                  className={`py-2 px-3 text-left rounded-lg border text-xs font-semibold flex items-center justify-between transition-all cursor-pointer ${
                                    selectedBank === bank && selectedMethodCategory === "bank_transfer"
                                      ? "bg-[#f5a638] text-[#2d1b11] border-[#e09228] font-bold shadow-xs"
                                      : "bg-white text-neutral-700 border-neutral-200 hover:bg-neutral-50"
                                  }`}
                                >
                                  <span>{bank}</span>
                                  {selectedBank === bank && selectedMethodCategory === "bank_transfer" && (
                                    <span className="text-[10px]">✓</span>
                                  )}
                                </button>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>

                      {/* ---------------- 3. GOPAY / OTHER E-WALLETS ---------------- */}
                      <div className="py-2.5">
                        <div
                          onClick={() => {
                            setSelectedMethodCategory("gopay");
                            setOpenDropdown(null);
                          }}
                          className={`p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between ${
                            selectedMethodCategory === "gopay"
                              ? "bg-[#fffaf2] border-[#f5a638] ring-1 ring-[#f5a638]/50 shadow-2xs"
                              : "border-transparent hover:bg-neutral-50"
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div
                              className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                                selectedMethodCategory === "gopay"
                                  ? "border-[#f5a638] bg-[#f5a638]"
                                  : "border-neutral-300 bg-white"
                              }`}
                            >
                              {selectedMethodCategory === "gopay" && (
                                <div className="w-1.5 h-1.5 rounded-full bg-white" />
                              )}
                            </div>

                            <div className="w-9 h-7 rounded bg-[#00aed6]/10 border border-[#00aed6]/30 flex items-center justify-center text-[#00aed6] font-bold text-[9px] shrink-0">
                              gopay
                            </div>
                            <div className="min-w-0">
                              <h4 className="text-xs sm:text-sm font-bold text-[#2d1b11] truncate">
                                GoPay / other e-Wallets
                              </h4>
                              <p className="text-[11px] text-neutral-400 truncate">
                                Scan QR dengan GoPay atau e-wallet lain
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <span className="text-[10px] font-bold text-[#0081a7] bg-cyan-50 border border-cyan-200 px-2 py-0.5 rounded-full uppercase">
                              GOPAY
                            </span>
                            <span className="text-neutral-400 font-bold">›</span>
                          </div>
                        </div>
                      </div>

                      {/* ---------------- 4. SHOPEEPAY / OTHER E-WALLETS ---------------- */}
                      <div className="py-2.5">
                        <div
                          onClick={() => {
                            setSelectedMethodCategory("shopeepay");
                            setOpenDropdown(null);
                          }}
                          className={`p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between ${
                            selectedMethodCategory === "shopeepay"
                              ? "bg-[#fffaf2] border-[#f5a638] ring-1 ring-[#f5a638]/50 shadow-2xs"
                              : "border-transparent hover:bg-neutral-50"
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div
                              className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                                selectedMethodCategory === "shopeepay"
                                  ? "border-[#f5a638] bg-[#f5a638]"
                                  : "border-neutral-300 bg-white"
                              }`}
                            >
                              {selectedMethodCategory === "shopeepay" && (
                                <div className="w-1.5 h-1.5 rounded-full bg-white" />
                              )}
                            </div>

                            <div className="w-9 h-7 rounded bg-[#ee4d2d]/10 border border-[#ee4d2d]/30 flex items-center justify-center text-[#ee4d2d] font-bold text-[8px] shrink-0">
                              Shopee
                            </div>
                            <div className="min-w-0">
                              <h4 className="text-xs sm:text-sm font-bold text-[#2d1b11] truncate">
                                ShopeePay / other e-Wallets
                              </h4>
                              <p className="text-[11px] text-neutral-400 truncate">
                                Scan QR dengan ShopeePay atau e-wallet lain
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <span className="text-[10px] font-bold text-[#ee4d2d] bg-orange-50 border border-orange-200 px-2 py-0.5 rounded-full uppercase">
                              SHOPEEPAY
                            </span>
                            <span className="text-neutral-400 font-bold">›</span>
                          </div>
                        </div>
                      </div>

                      {/* ---------------- 5. CREDIT / DEBIT CARD ---------------- */}
                      <div className="py-2.5">
                        <div
                          onClick={() => {
                            setSelectedMethodCategory("card");
                            setOpenDropdown(null);
                          }}
                          className={`p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between ${
                            selectedMethodCategory === "card"
                              ? "bg-[#fffaf2] border-[#f5a638] ring-1 ring-[#f5a638]/50 shadow-2xs"
                              : "border-transparent hover:bg-neutral-50"
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div
                              className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                                selectedMethodCategory === "card"
                                  ? "border-[#f5a638] bg-[#f5a638]"
                                  : "border-neutral-300 bg-white"
                              }`}
                            >
                              {selectedMethodCategory === "card" && (
                                <div className="w-1.5 h-1.5 rounded-full bg-white" />
                              )}
                            </div>
                            <div className="w-9 h-7 rounded bg-neutral-100 border border-neutral-200 flex items-center justify-center font-bold text-[9px] text-blue-800 shrink-0">
                              VISA
                            </div>
                            <div className="min-w-0">
                              <h4 className="text-xs sm:text-sm font-bold text-[#2d1b11] truncate">
                                Credit/Debit Card
                              </h4>
                              <p className="text-[11px] text-neutral-400 truncate">
                                Bayar dengan Visa, MasterCard, JCB, atau Amex
                              </p>
                            </div>
                          </div>
                          <span className="text-neutral-400 font-bold">›</span>
                        </div>
                      </div>

                      {/* ---------------- 6. KLIKBCA ---------------- */}
                      <div className="py-2.5">
                        <div
                          onClick={() => {
                            setSelectedMethodCategory("klikbca");
                            setOpenDropdown(null);
                          }}
                          className={`p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between ${
                            selectedMethodCategory === "klikbca"
                              ? "bg-[#fffaf2] border-[#f5a638] ring-1 ring-[#f5a638]/50 shadow-2xs"
                              : "border-transparent hover:bg-neutral-50"
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div
                              className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                                selectedMethodCategory === "klikbca"
                                  ? "border-[#f5a638] bg-[#f5a638]"
                                  : "border-neutral-300 bg-white"
                              }`}
                            >
                              {selectedMethodCategory === "klikbca" && (
                                <div className="w-1.5 h-1.5 rounded-full bg-white" />
                              )}
                            </div>
                            <div className="w-9 h-7 rounded bg-blue-50 border border-blue-200 flex items-center justify-center font-bold text-[9px] text-blue-700 shrink-0">
                              BCA
                            </div>
                            <div className="min-w-0">
                              <h4 className="text-xs sm:text-sm font-bold text-[#2d1b11] truncate">
                                KlikBCA
                              </h4>
                              <p className="text-[11px] text-neutral-400 truncate">
                                Bayar dengan akun KlikBCA Anda
                              </p>
                            </div>
                          </div>
                          <span className="text-neutral-400 font-bold">›</span>
                        </div>
                      </div>

                      {/* ---------------- 7. BCA KLIKPAY ---------------- */}
                      <div className="py-2.5">
                        <div
                          onClick={() => {
                            setSelectedMethodCategory("bca_klikpay");
                            setOpenDropdown(null);
                          }}
                          className={`p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between ${
                            selectedMethodCategory === "bca_klikpay"
                              ? "bg-[#fffaf2] border-[#f5a638] ring-1 ring-[#f5a638]/50 shadow-2xs"
                              : "border-transparent hover:bg-neutral-50"
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div
                              className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                                selectedMethodCategory === "bca_klikpay"
                                  ? "border-[#f5a638] bg-[#f5a638]"
                                  : "border-neutral-300 bg-white"
                              }`}
                            >
                              {selectedMethodCategory === "bca_klikpay" && (
                                <div className="w-1.5 h-1.5 rounded-full bg-white" />
                              )}
                            </div>
                            <div className="w-9 h-7 rounded bg-blue-50 border border-blue-200 flex items-center justify-center font-bold text-[8px] text-blue-600 shrink-0">
                              KLIKPAY
                            </div>
                            <div className="min-w-0">
                              <h4 className="text-xs sm:text-sm font-bold text-[#2d1b11] truncate">
                                BCA KlikPay
                              </h4>
                              <p className="text-[11px] text-neutral-400 truncate">
                                Bayar dengan BCA KlikPay
                              </p>
                            </div>
                          </div>
                          <span className="text-neutral-400 font-bold">›</span>
                        </div>
                      </div>

                      {/* ---------------- 8. OCTO CLICKS ---------------- */}
                      <div className="py-2.5">
                        <div
                          onClick={() => {
                            setSelectedMethodCategory("octo");
                            setOpenDropdown(null);
                          }}
                          className={`p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between ${
                            selectedMethodCategory === "octo"
                              ? "bg-[#fffaf2] border-[#f5a638] ring-1 ring-[#f5a638]/50 shadow-2xs"
                              : "border-transparent hover:bg-neutral-50"
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div
                              className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                                selectedMethodCategory === "octo"
                                  ? "border-[#f5a638] bg-[#f5a638]"
                                  : "border-neutral-300 bg-white"
                              }`}
                            >
                              {selectedMethodCategory === "octo" && (
                                <div className="w-1.5 h-1.5 rounded-full bg-white" />
                              )}
                            </div>
                            <div className="w-9 h-7 rounded bg-red-50 border border-red-200 flex items-center justify-center font-bold text-[9px] text-red-700 shrink-0">
                              OCTO
                            </div>
                            <div className="min-w-0">
                              <h4 className="text-xs sm:text-sm font-bold text-[#2d1b11] truncate">
                                OCTO Clicks
                              </h4>
                              <p className="text-[11px] text-neutral-400 truncate">
                                Bayar dengan akun OCTO Clicks CIMB Niaga
                              </p>
                            </div>
                          </div>
                          <span className="text-neutral-400 font-bold">›</span>
                        </div>
                      </div>

                      {/* ---------------- 9. DANAMON ONLINE BANKING ---------------- */}
                      <div className="py-2.5">
                        <div
                          onClick={() => {
                            setSelectedMethodCategory("danamon");
                            setOpenDropdown(null);
                          }}
                          className={`p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between ${
                            selectedMethodCategory === "danamon"
                              ? "bg-[#fffaf2] border-[#f5a638] ring-1 ring-[#f5a638]/50 shadow-2xs"
                              : "border-transparent hover:bg-neutral-50"
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div
                              className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                                selectedMethodCategory === "danamon"
                                  ? "border-[#f5a638] bg-[#f5a638]"
                                  : "border-neutral-300 bg-white"
                              }`}
                            >
                              {selectedMethodCategory === "danamon" && (
                                <div className="w-1.5 h-1.5 rounded-full bg-white" />
                              )}
                            </div>
                            <div className="w-9 h-7 rounded bg-amber-50 border border-amber-200 flex items-center justify-center font-bold text-[8px] text-amber-700 shrink-0">
                              DANAMON
                            </div>
                            <div className="min-w-0">
                              <h4 className="text-xs sm:text-sm font-bold text-[#2d1b11] truncate">
                                Danamon Online Banking
                              </h4>
                              <p className="text-[11px] text-neutral-400 truncate">
                                Bayar dengan Danamon Online Banking
                              </p>
                            </div>
                          </div>
                          <span className="text-neutral-400 font-bold">›</span>
                        </div>
                      </div>

                      {/* ---------------- 10. E-PAY BRI ---------------- */}
                      <div className="py-2.5">
                        <div
                          onClick={() => {
                            setSelectedMethodCategory("epay_bri");
                            setOpenDropdown(null);
                          }}
                          className={`p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between ${
                            selectedMethodCategory === "epay_bri"
                              ? "bg-[#fffaf2] border-[#f5a638] ring-1 ring-[#f5a638]/50 shadow-2xs"
                              : "border-transparent hover:bg-neutral-50"
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div
                              className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                                selectedMethodCategory === "epay_bri"
                                  ? "border-[#f5a638] bg-[#f5a638]"
                                  : "border-neutral-300 bg-white"
                              }`}
                            >
                              {selectedMethodCategory === "epay_bri" && (
                                <div className="w-1.5 h-1.5 rounded-full bg-white" />
                              )}
                            </div>
                            <div className="w-9 h-7 rounded bg-blue-50 border border-blue-200 flex items-center justify-center font-bold text-[9px] text-blue-800 shrink-0">
                              BRI
                            </div>
                            <div className="min-w-0">
                              <h4 className="text-xs sm:text-sm font-bold text-[#2d1b11] truncate">
                                e-Pay BRI
                              </h4>
                              <p className="text-[11px] text-neutral-400 truncate">
                                Pay using e-Pay BRI account
                              </p>
                            </div>
                          </div>
                          <span className="text-neutral-400 font-bold">›</span>
                        </div>
                      </div>

                      {/* ---------------- 11. INDOMARET ---------------- */}
                      <div className="py-2.5">
                        <div
                          onClick={() => {
                            setSelectedMethodCategory("indomaret");
                            setOpenDropdown(null);
                          }}
                          className={`p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between ${
                            selectedMethodCategory === "indomaret"
                              ? "bg-[#fffaf2] border-[#f5a638] ring-1 ring-[#f5a638]/50 shadow-2xs"
                              : "border-transparent hover:bg-neutral-50"
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div
                              className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                                selectedMethodCategory === "indomaret"
                                  ? "border-[#f5a638] bg-[#f5a638]"
                                  : "border-neutral-300 bg-white"
                              }`}
                            >
                              {selectedMethodCategory === "indomaret" && (
                                <div className="w-1.5 h-1.5 rounded-full bg-white" />
                              )}
                            </div>
                            <div className="w-9 h-7 rounded bg-blue-50 border border-blue-200 flex items-center justify-center font-bold text-[8px] text-blue-600 shrink-0">
                              INDOMARET
                            </div>
                            <div className="min-w-0">
                              <h4 className="text-xs sm:text-sm font-bold text-[#2d1b11] truncate">
                                Indomaret
                              </h4>
                              <p className="text-[11px] text-neutral-400 truncate">
                                Bayar tunai di kasir gerai Indomaret terdekat
                              </p>
                            </div>
                          </div>
                          <span className="text-neutral-400 font-bold">›</span>
                        </div>
                      </div>

                      {/* ---------------- 12. ALFA GROUP ---------------- */}
                      <div className="py-2.5">
                        <div
                          onClick={() => {
                            setSelectedMethodCategory("alfamart");
                            setOpenDropdown(null);
                          }}
                          className={`p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between ${
                            selectedMethodCategory === "alfamart"
                              ? "bg-[#fffaf2] border-[#f5a638] ring-1 ring-[#f5a638]/50 shadow-2xs"
                              : "border-transparent hover:bg-neutral-50"
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div
                              className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                                selectedMethodCategory === "alfamart"
                                  ? "border-[#f5a638] bg-[#f5a638]"
                                  : "border-neutral-300 bg-white"
                              }`}
                            >
                              {selectedMethodCategory === "alfamart" && (
                                <div className="w-1.5 h-1.5 rounded-full bg-white" />
                              )}
                            </div>
                            <div className="w-9 h-7 rounded bg-red-50 border border-red-200 flex items-center justify-center font-bold text-[8px] text-red-600 shrink-0">
                              ALFAMART
                            </div>
                            <div className="min-w-0">
                              <h4 className="text-xs sm:text-sm font-bold text-[#2d1b11] truncate">
                                Alfa Group
                              </h4>
                              <p className="text-[11px] text-neutral-400 truncate">
                                Bayar dari outlet Alfamart, Alfamidi, atau Dan+Dan
                              </p>
                            </div>
                          </div>
                          <span className="text-neutral-400 font-bold">›</span>
                        </div>
                      </div>
                    </div>

                    {/* Tombol Konfirmasi Metode di Halaman yang Sama (Sticky di Bawah) */}
                    <div className="p-4 sm:p-5 border-t border-neutral-200 bg-[#fcfaf7] flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-inner">
                      <div>
                        <span className="text-[10px] text-neutral-500 font-medium block">
                          Metode Dipilih:
                        </span>
                        <span className="text-xs sm:text-sm font-extrabold text-[#2d1b11]">
                          {getSelectedMethodLabel()}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => setIsConfirmMethodModalOpen(true)}
                        className="bg-[#f5a638] hover:bg-[#e09228] text-[#2d1b11] font-extrabold text-xs sm:text-sm px-6 py-2.5 rounded-xl shadow-xs transition-colors cursor-pointer self-stretch sm:self-auto text-center"
                      >
                        Konfirmasi Metode
                      </button>
                    </div>
                  </div>
                )}

                {/* ======================================================== */}
                {/* TAHAP 2: INSTRUKSI BAYAR & MENUNGGU PEMBAYARAN            */}
                {/* (Muncul setelah klik konfirmasi di pop-up modal)          */}
                {/* ======================================================== */}
                {stage === "ACTIVE_PAYMENT" && (
                  <div>
                    {/* ---------------- KONDISI A: ATM / BANK TRANSFER (GAMBAR 6) ---------------- */}
                    {selectedMethodCategory === "bank_transfer" && (
                      <div className="p-4 sm:p-6 space-y-4">
                        {/* Header back button */}
                        <button
                          type="button"
                          onClick={() => setStage("SELECT_METHOD")}
                          className="text-xs sm:text-sm font-bold text-[#2d1b11] flex items-center gap-1.5 hover:text-amber-800 cursor-pointer"
                        >
                          <span>‹</span>
                          <span>ATM/Bank Transfer</span>
                        </button>

                        {/* Switcher Bank Cepat (BCA, BNI, BRI, Mandiri, Permata) */}
                        <div>
                          <p className="text-xs text-neutral-500 font-medium mb-1.5">Pilih bank:</p>
                          <div className="grid grid-cols-5 gap-1.5 sm:gap-2">
                            {(["BCA", "BNI", "BRI", "Mandiri", "Permata"] as BankCode[]).map((bank) => (
                              <button
                                key={bank}
                                type="button"
                                onClick={() => setSelectedBank(bank)}
                                className={`py-2 px-1 text-center font-bold text-xs rounded-xl border transition-all cursor-pointer ${
                                  selectedBank === bank
                                    ? "bg-[#f5a638] text-[#2d1b11] border-[#e09228] shadow-xs"
                                    : "bg-white text-neutral-700 border-neutral-200 hover:bg-neutral-50"
                                }`}
                              >
                                {bank}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Box VA & Nominal (Persis Gambar 6) */}
                        <div className="bg-[#faf6f0] border border-[#ede3d5] rounded-2xl p-4 sm:p-5 space-y-3.5">
                          <div>
                            <span className="text-[11px] text-neutral-500 font-medium">
                              Nomor Virtual Account {selectedBank}
                            </span>
                            <div className="flex items-center justify-between gap-2 mt-0.5">
                              <span className="text-base sm:text-xl font-bold font-mono tracking-wider text-[#2d1b11]">
                                {vaNumbers[selectedBank]}
                              </span>
                              <button
                                type="button"
                                onClick={() => handleCopy(vaNumbers[selectedBank].replace(/\s/g, ""), "va")}
                                className="bg-[#f5a638] hover:bg-[#e09228] text-[#2d1b11] font-bold text-xs px-3.5 py-1 rounded-full shadow-2xs transition-colors cursor-pointer shrink-0"
                              >
                                {copiedField === "va" ? "Tersalin!" : "Salin"}
                              </button>
                            </div>
                          </div>

                          <div className="pt-2 border-t border-[#ede3d5]/70">
                            <span className="text-[11px] text-neutral-500 font-medium">
                              Jumlah transfer
                            </span>
                            <div className="flex items-center justify-between gap-2 mt-0.5">
                              <span className="text-base sm:text-lg font-bold text-[#2d1b11]">
                                {selectedPkg.priceText}
                              </span>
                              <button
                                type="button"
                                onClick={() => handleCopy(selectedPkg.numericPrice.toString(), "amount")}
                                className="bg-white hover:bg-neutral-50 border border-neutral-300 text-neutral-800 font-bold text-xs px-3.5 py-1 rounded-full shadow-2xs transition-colors cursor-pointer shrink-0"
                              >
                                {copiedField === "amount" ? "Tersalin!" : "Salin"}
                              </button>
                            </div>
                          </div>
                        </div>

                        <p className="text-xs text-[#dc2626] font-medium">
                          Bayar sebelum{" "}
                          <strong className="text-neutral-800 font-semibold">
                            17 Nov 2026, 14.20 WIB
                          </strong>
                        </p>

                        {/* Yellow bottom instructions container (Persis Gambar 6) */}
                        <div className="bg-[#f5a638]/15 border border-[#f5a638]/30 rounded-2xl p-4 space-y-3">
                          <div className="flex items-center gap-1.5">
                            {(["ATM", "m-Banking", "Internet Banking"] as GuideTab[]).map((tab) => (
                              <button
                                key={tab}
                                type="button"
                                onClick={() => setGuideTab(tab)}
                                className={`px-3 py-1 text-xs font-bold rounded-full transition-all cursor-pointer ${
                                  guideTab === tab
                                    ? "bg-[#24140b] text-white"
                                    : "bg-white text-neutral-700 border border-neutral-200 hover:bg-neutral-100"
                                }`}
                              >
                                {tab}
                              </button>
                            ))}
                          </div>

                          <ol className="list-decimal list-inside space-y-1.5 text-xs text-neutral-800 leading-relaxed font-medium">
                            {guideTab === "ATM" && (
                              <>
                                <li>Masukkan kartu ATM dan PIN, pilih Transfer ke Virtual Account.</li>
                                <li>Masukkan nomor Virtual Account {selectedBank} di atas ({vaNumbers[selectedBank]}).</li>
                                <li>Cek nominal {selectedPkg.priceText}, lalu konfirmasi pembayaran.</li>
                              </>
                            )}
                            {guideTab === "m-Banking" && (
                              <>
                                <li>Buka aplikasi m-Banking {selectedBank} di smartphone Anda.</li>
                                <li>Pilih menu <strong>m-Transfer &gt; Virtual Account</strong>.</li>
                                <li>Masukkan nomor Virtual Account di atas dan bayar {selectedPkg.priceText}.</li>
                              </>
                            )}
                            {guideTab === "Internet Banking" && (
                              <>
                                <li>Login ke Internet Banking {selectedBank}.</li>
                                <li>Pilih menu Transfer Dana &gt; Transfer ke Virtual Account.</li>
                                <li>Masukkan nomor VA dan masukkan respon token pengaman untuk konfirmasi.</li>
                              </>
                            )}
                          </ol>

                          {/* Tombol Check Status (Sesuai Gambar 6) */}
                          <button
                            type="button"
                            onClick={() => setStage("SUCCESS")}
                            className="w-full bg-[#24140b] hover:bg-black text-white font-extrabold text-xs sm:text-sm py-3 rounded-xl shadow-xs transition-colors cursor-pointer mt-2"
                          >
                            Check Status
                          </button>
                        </div>
                      </div>
                    )}

                    {/* ---------------- KONDISI B: QRIS & E-WALLETS (GAMBAR 7) ---------------- */}
                    {(selectedMethodCategory === "qris" || selectedMethodCategory === "gopay" || selectedMethodCategory === "shopeepay") && (
                      <div className="p-4 sm:p-6 space-y-4">
                        {/* Header back button */}
                        <div className="flex items-center justify-between">
                          <button
                            type="button"
                            onClick={() => setStage("SELECT_METHOD")}
                            className="text-xs sm:text-sm font-bold text-[#2d1b11] flex items-center gap-1.5 hover:text-amber-800 cursor-pointer"
                          >
                            <span>‹</span>
                            <span>{selectedMethodCategory === "gopay" ? "GoPay" : selectedMethodCategory === "shopeepay" ? "ShopeePay" : "QRIS"}</span>
                          </button>
                          <div className="flex items-center gap-1.5">
                            <span className="text-[10px] font-bold bg-[#e8f5e9] text-emerald-800 border border-emerald-300 px-2 py-0.5 rounded-full">
                              QRIS
                            </span>
                          </div>
                        </div>

                        {/* QR Code Barcode Container (Persis Gambar 7) */}
                        <div className="flex flex-col items-center justify-center p-4 bg-white rounded-2xl border border-neutral-200 max-w-sm mx-auto shadow-xs">
                          {/* QR Code Barcode Image */}
                          <div className="w-56 h-56 bg-white flex items-center justify-center border-4 border-neutral-900 p-2 rounded-xl my-2 shadow-2xs">
                            <svg className="w-full h-full text-neutral-900" viewBox="0 0 100 100" fill="currentColor">
                              <path d="M0,0 h30 v30 h-30 z M5,5 h20 v20 h-20 z M10,10 h10 v10 h-10 z" />
                              <path d="M70,0 h30 v30 h-30 z M75,5 h20 v20 h-20 z M80,10 h10 v10 h-10 z" />
                              <path d="M0,70 h30 v30 h-30 z M5,75 h20 v20 h-20 z M10,80 h10 v10 h-10 z" />
                              <rect x="35" y="10" width="8" height="8" />
                              <rect x="50" y="10" width="12" height="6" />
                              <rect x="40" y="25" width="22" height="6" />
                              <rect x="10" y="40" width="15" height="15" />
                              <rect x="30" y="40" width="10" height="10" />
                              <rect x="50" y="40" width="15" height="15" />
                              <rect x="75" y="40" width="18" height="8" />
                              <rect x="40" y="60" width="12" height="12" />
                              <rect x="60" y="65" width="15" height="15" />
                              <rect x="80" y="60" width="12" height="12" />
                              <rect x="35" y="80" width="10" height="10" />
                              <rect x="55" y="85" width="20" height="8" />
                            </svg>
                          </div>

                          <div className="text-center mt-1">
                            <p className="font-extrabold text-sm text-[#2d1b11]">{selectedPkg.priceText}</p>
                            <p className="text-[10px] text-neutral-400 font-mono">NMID: ID1020084920192</p>
                          </div>
                        </div>

                        {/* Yellow bottom instructions container (Persis Gambar 7) */}
                        <div className="bg-[#f5a638]/15 border border-[#f5a638]/30 rounded-2xl p-4 space-y-3">
                          <div className="text-xs font-bold text-[#2d1b11] flex items-center justify-between">
                            <span>Cara bayar</span>
                            <span className="text-neutral-500 font-bold">^</span>
                          </div>

                          <ol className="list-decimal list-inside space-y-1.5 text-xs text-neutral-800 leading-relaxed font-medium">
                            <li>Buka aplikasi GoPay, ShopeePay, OVO, DANA, BCA Mobile, atau aplikasi e-wallet lainnya.</li>
                            <li>Pilih menu <strong>Scan QR / Bayar</strong>, lalu arahkan kamera ke kode QR di atas.</li>
                            <li>Konfirmasi nominal transfer {selectedPkg.priceText}, lalu tekan <strong>Check Status</strong> di bawah.</li>
                          </ol>

                          <div className="space-y-2 pt-1">
                            <button
                              type="button"
                              onClick={() => alert("Mengunduh gambar QRIS InviteU...")}
                              className="w-full bg-white hover:bg-neutral-50 text-neutral-800 border border-neutral-300 font-bold text-xs py-2.5 rounded-xl shadow-2xs transition-colors cursor-pointer"
                            >
                              Download QRIS
                            </button>

                            <button
                              type="button"
                              onClick={() => setStage("SUCCESS")}
                              className="w-full bg-[#24140b] hover:bg-black text-white font-extrabold text-xs sm:text-sm py-3 rounded-xl shadow-xs transition-colors cursor-pointer"
                            >
                              Check Status
                            </button>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* ---------------- KONDISI C: CREDIT / DEBIT CARD ---------------- */}
                    {selectedMethodCategory === "card" && (
                      <div className="p-4 sm:p-6 space-y-4">
                        <button
                          type="button"
                          onClick={() => setStage("SELECT_METHOD")}
                          className="text-xs sm:text-sm font-bold text-[#2d1b11] flex items-center gap-1.5 hover:text-amber-800 cursor-pointer"
                        >
                          <span>‹</span>
                          <span>Credit/Debit Card</span>
                        </button>

                        <div className="bg-[#faf6f0] border border-[#ede3d5] rounded-2xl p-4 space-y-3">
                          <p className="text-xs font-bold text-[#2d1b11]">Rincian Kartu Kredit / Debit</p>
                          <div className="space-y-2 text-xs">
                            <div className="flex justify-between">
                              <span className="text-neutral-500">Nomor Kartu:</span>
                              <span className="font-mono font-bold text-neutral-800">•••• •••• •••• 4242</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-neutral-500">Masa Berlaku:</span>
                              <span className="font-mono font-bold text-neutral-800">12/28</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-neutral-500">Nama Pemilik:</span>
                              <span className="font-bold text-neutral-800">{partnerName}</span>
                            </div>
                          </div>
                        </div>

                        <div className="bg-[#f5a638]/15 border border-[#f5a638]/30 rounded-2xl p-4 space-y-3">
                          <p className="text-xs text-neutral-800 font-medium leading-relaxed">
                            Verifikasi 3D Secure (OTP) akan dikirimkan oleh bank penerbit ke ponsel terdaftar Anda.
                          </p>

                          <button
                            type="button"
                            onClick={() => setStage("SUCCESS")}
                            className="w-full bg-[#24140b] hover:bg-black text-white font-extrabold text-xs sm:text-sm py-3 rounded-xl shadow-xs transition-colors cursor-pointer"
                          >
                            Check Status
                          </button>
                        </div>
                      </div>
                    )}

                    {/* ---------------- KONDISI D: GERAI RETAIL (INDOMARET / ALFA GROUP) ---------------- */}
                    {(selectedMethodCategory === "indomaret" || selectedMethodCategory === "alfamart") && (
                      <div className="p-4 sm:p-6 space-y-4">
                        <button
                          type="button"
                          onClick={() => setStage("SELECT_METHOD")}
                          className="text-xs sm:text-sm font-bold text-[#2d1b11] flex items-center gap-1.5 hover:text-amber-800 cursor-pointer"
                        >
                          <span>‹</span>
                          <span>{selectedMethodCategory === "indomaret" ? "Indomaret" : "Alfa Group"}</span>
                        </button>

                        <div className="bg-[#faf6f0] border border-[#ede3d5] rounded-2xl p-4 sm:p-5 space-y-3.5">
                          <div>
                            <span className="text-[11px] text-neutral-500 font-medium">
                              Kode Pembayaran {selectedMethodCategory === "indomaret" ? "Indomaret" : "Alfa Group"}
                            </span>
                            <div className="flex items-center justify-between gap-2 mt-0.5">
                              <span className="text-base sm:text-xl font-bold font-mono tracking-wider text-[#2d1b11]">
                                {selectedMethodCategory === "indomaret" ? "9928 0192 8472" : "8891 0192 8472"}
                              </span>
                              <button
                                type="button"
                                onClick={() => handleCopy(selectedMethodCategory === "indomaret" ? "992801928472" : "889101928472", "store_code")}
                                className="bg-[#f5a638] hover:bg-[#e09228] text-[#2d1b11] font-bold text-xs px-3.5 py-1 rounded-full shadow-2xs transition-colors cursor-pointer shrink-0"
                              >
                                {copiedField === "store_code" ? "Tersalin!" : "Salin"}
                              </button>
                            </div>
                          </div>

                          {/* Cashier Barcode */}
                          <div className="bg-white p-2.5 rounded-xl border border-neutral-200 flex flex-col items-center justify-center">
                            <div className="flex items-center gap-1 h-12 w-full max-w-[240px] justify-center">
                              {[3, 1, 2, 4, 1, 3, 2, 1, 4, 2, 1, 3, 2, 4, 1, 2, 3, 1, 2, 4].map((w, idx) => (
                                <div key={idx} className="bg-black h-full" style={{ width: `${w * 2}px` }} />
                              ))}
                            </div>
                            <span className="text-[10px] font-mono text-neutral-500 mt-1">
                              {selectedMethodCategory === "indomaret" ? "9928 0192 8472" : "8891 0192 8472"}
                            </span>
                          </div>
                        </div>

                        <div className="bg-[#f5a638]/15 border border-[#f5a638]/30 rounded-2xl p-4 space-y-3">
                          <ol className="list-decimal list-inside space-y-1.5 text-xs text-neutral-800 leading-relaxed font-medium">
                            <li>Kunjungi gerai {selectedMethodCategory === "indomaret" ? "Indomaret" : "Alfamart / Alfamidi / Dan+Dan"} terdekat.</li>
                            <li>Tunjukkan kode pembayaran atau barcode di atas kepada kasir.</li>
                            <li>Selesaikan pembayaran tunai sebesar {selectedPkg.priceText}.</li>
                            <li>Simpan struk pembayaran, lalu klik <strong>Check Status</strong> di bawah.</li>
                          </ol>

                          <button
                            type="button"
                            onClick={() => setStage("SUCCESS")}
                            className="w-full bg-[#24140b] hover:bg-black text-white font-extrabold text-xs sm:text-sm py-3 rounded-xl shadow-xs transition-colors cursor-pointer mt-2"
                          >
                            Check Status
                          </button>
                        </div>
                      </div>
                    )}

                    {/* ---------------- KONDISI E: DIRECT DEBIT & INTERNET BANKING ---------------- */}
                    {selectedMethodCategory !== "bank_transfer" &&
                      selectedMethodCategory !== "qris" &&
                      selectedMethodCategory !== "gopay" &&
                      selectedMethodCategory !== "shopeepay" &&
                      selectedMethodCategory !== "card" &&
                      selectedMethodCategory !== "indomaret" &&
                      selectedMethodCategory !== "alfamart" && (
                        <div className="p-4 sm:p-6 space-y-4">
                          <button
                            type="button"
                            onClick={() => setStage("SELECT_METHOD")}
                            className="text-xs sm:text-sm font-bold text-[#2d1b11] flex items-center gap-1.5 hover:text-amber-800 cursor-pointer"
                          >
                            <span>‹</span>
                            <span>{getSelectedMethodLabel()}</span>
                          </button>

                          <div className="bg-[#faf6f0] border border-[#ede3d5] rounded-2xl p-4 space-y-2 text-xs">
                            <p className="font-bold text-[#2d1b11]">Petunjuk Pembayaran Online Banking</p>
                            <p className="text-neutral-600">
                              Lakukan login ke layanan internet banking Anda dan konfirmasi pembayaran tagihan sebesar <strong>{selectedPkg.priceText}</strong>.
                            </p>
                          </div>

                          <div className="bg-[#f5a638]/15 border border-[#f5a638]/30 rounded-2xl p-4 space-y-3">
                            <button
                              type="button"
                              onClick={() => setStage("SUCCESS")}
                              className="w-full bg-[#24140b] hover:bg-black text-white font-extrabold text-xs sm:text-sm py-3 rounded-xl shadow-xs transition-colors cursor-pointer"
                            >
                              Check Status
                            </button>
                          </div>
                        </div>
                      )}
                  </div>
                )}

                {/* ======================================================== */}
                {/* TAHAP 3: PEMBAYARAN BERHASIL (Gambar 4)                  */}
                {/* ======================================================== */}
                {stage === "SUCCESS" && (
                  <div className="bg-[#eaf7f0] p-8 sm:p-12 flex flex-col items-center justify-center text-center space-y-4 min-h-[420px]">
                    <div className="w-16 h-16 rounded-2xl bg-emerald-500 text-white flex items-center justify-center text-3xl font-extrabold shadow-md rotate-3">
                      ✓
                    </div>

                    <div>
                      <h3 className="text-lg sm:text-xl font-extrabold text-[#2d1b11]">
                        Pembayaran berhasil
                      </h3>
                      <p className="text-2xl sm:text-3xl font-extrabold text-[#2d1b11] tracking-tight mt-1">
                        {selectedPkg.priceText}
                      </p>
                      <p className="text-xs text-neutral-400 font-mono mt-0.5">
                        Order ID #{orderId}
                      </p>
                    </div>

                    <p className="text-xs text-neutral-500 pt-6">
                      Menutup dalam {successCountdown} detik
                    </p>

                    <button
                      type="button"
                      onClick={handleSuccessOk}
                      className="w-full max-w-sm bg-[#f5a638] hover:bg-[#e09228] text-[#2d1b11] font-bold text-sm py-3 rounded-xl shadow-xs transition-colors cursor-pointer"
                    >
                      OK
                    </button>
                  </div>
                )}

                {/* ======================================================== */}
                {/* TAHAP 4: PEMBAYARAN GAGAL (Gambar 5)                     */}
                {/* ======================================================== */}
                {stage === "FAILED" && (
                  <div className="bg-[#fdf2f2] p-8 sm:p-12 flex flex-col items-center justify-center text-center space-y-4 min-h-[420px]">
                    <div className="w-16 h-16 rounded-2xl bg-[#dc2626] text-white flex items-center justify-center text-3xl font-extrabold shadow-md -rotate-3">
                      ✕
                    </div>

                    <div>
                      <h3 className="text-lg sm:text-xl font-extrabold text-[#2d1b11]">
                        Pembayaran gagal
                      </h3>
                      <p className="text-2xl sm:text-3xl font-extrabold text-[#2d1b11] tracking-tight mt-1">
                        {selectedPkg.priceText}
                      </p>
                      <p className="text-xs text-neutral-400 font-mono mt-0.5">
                        Order ID #{orderId}
                      </p>
                    </div>

                    <p className="text-xs text-neutral-500 max-w-sm leading-relaxed pt-2">
                      Pembayaran ditolak atau tidak dilanjutkan. Coba lagi atau batalkan transaksi.
                    </p>

                    <div className="w-full max-w-sm space-y-2 pt-4">
                      <button
                        type="button"
                        onClick={() => setStage("SELECT_METHOD")}
                        className="w-full bg-[#f5a638] hover:bg-[#e09228] text-[#2d1b11] font-bold text-xs sm:text-sm py-3 rounded-xl shadow-xs transition-colors cursor-pointer"
                      >
                        Coba lagi
                      </button>

                      <button
                        type="button"
                        onClick={() => setIsCancelModalOpen(true)}
                        className="w-full bg-[#fef2f2] hover:bg-red-100 text-[#dc2626] border border-red-200 font-bold text-xs sm:text-sm py-2.5 rounded-xl transition-colors cursor-pointer"
                      >
                        Batalkan transaksi
                      </button>
                    </div>
                  </div>
                )}

                {/* ======================================================== */}
                {/* TAHAP 5: WAKTU PEMBAYARAN HABIS (Gambar 2)               */}
                {/* ======================================================== */}
                {stage === "EXPIRED" && (
                  <div className="bg-[#fdfbf7] p-8 sm:p-12 flex flex-col items-center justify-center text-center space-y-4 min-h-[420px]">
                    <div className="w-16 h-16 rounded-2xl bg-[#713f12] text-white flex items-center justify-center text-3xl font-extrabold shadow-md">
                      ⌛
                    </div>

                    <div>
                      <h3 className="text-lg sm:text-xl font-extrabold text-[#2d1b11]">
                        Waktu pembayaran habis
                      </h3>
                      <p className="text-2xl sm:text-3xl font-extrabold text-[#2d1b11] tracking-tight mt-1">
                        {selectedPkg.priceText}
                      </p>
                      <p className="text-xs text-neutral-400 font-mono mt-0.5">
                        Order ID #{orderId}
                      </p>
                    </div>

                    <p className="text-xs text-neutral-500 max-w-sm leading-relaxed pt-2">
                      Kode pembayaran sudah kedaluwarsa. Buat pesanan baru untuk melanjutkan.
                    </p>

                    <div className="w-full max-w-sm space-y-2 pt-4">
                      <button
                        type="button"
                        onClick={() => setStage("SELECT_METHOD")}
                        className="w-full bg-[#f5a638] hover:bg-[#e09228] text-[#2d1b11] font-bold text-xs sm:text-sm py-3 rounded-xl shadow-xs transition-colors cursor-pointer"
                      >
                        Buat pesanan baru
                      </button>

                      <Link href="/packages" className="block w-full">
                        <button
                          type="button"
                          className="w-full bg-white hover:bg-neutral-50 border border-neutral-300 text-neutral-800 font-bold text-xs sm:text-sm py-2.5 rounded-xl shadow-2xs transition-colors cursor-pointer"
                        >
                          Kembali ke Package
                        </button>
                      </Link>
                    </div>
                  </div>
                )}
              </div>

              {/* Hidden placeholder for Snap embed if needed */}
              <div id="snap-container" className="empty:hidden" />
            </div>
          </div>
        </main>
      </div>

      {/* ============================================================== */}
      {/* POP-UP MODAL 1: KONFIRMASI METODE PEMBAYARAN                   */}
      {/* ============================================================== */}
      {isConfirmMethodModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl p-6 sm:p-7 max-w-md w-full shadow-2xl border border-neutral-200 text-center space-y-4 animate-in zoom-in-95 duration-150">
            {/* Payment Icon */}
            <div className="w-12 h-12 rounded-full bg-[#fef5e7] border border-[#fde68a] text-[#b45309] flex items-center justify-center mx-auto text-xl font-bold shadow-2xs">
              💳
            </div>

            <div>
              <h3 className="text-base sm:text-lg font-extrabold text-[#2d1b11]">
                Konfirmasi Metode Pembayaran
              </h3>
              <p className="text-xs sm:text-[13px] text-neutral-500 mt-1 leading-relaxed">
                Apakah Anda yakin ingin melanjutkan pembayaran package dengan metode ini?
              </p>
            </div>

            {/* Rincian Konfirmasi Box */}
            <div className="bg-[#faf6f0] border border-[#ede3d5] rounded-xl p-3.5 text-xs text-left space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-neutral-500 font-medium">Paket Dipilih:</span>
                <span className="font-bold text-[#2d1b11]">Package {selectedPkg.name}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-neutral-500 font-medium">Metode:</span>
                <span className="font-bold text-[#2d1b11]">{getSelectedMethodLabel()}</span>
              </div>
              <div className="flex items-center justify-between pt-1 border-t border-[#ede3d5]/70">
                <span className="text-neutral-700 font-bold">Total Pembayaran:</span>
                <span className="font-extrabold text-[#2d1b11] text-sm">{selectedPkg.priceText}</span>
              </div>
            </div>

            {/* Tombol Aksi Modal Konfirmasi */}
            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                type="button"
                onClick={() => setIsConfirmMethodModalOpen(false)}
                className="w-full bg-white hover:bg-neutral-50 text-neutral-700 font-bold text-xs sm:text-sm py-2.5 rounded-xl border border-neutral-300 shadow-2xs transition-colors cursor-pointer"
              >
                Ubah Metode
              </button>

              <button
                type="button"
                onClick={handleProceedAfterConfirmation}
                className="w-full bg-[#f5a638] hover:bg-[#e09228] text-[#2d1b11] font-bold text-xs sm:text-sm py-2.5 rounded-xl shadow-xs transition-colors cursor-pointer"
              >
                Ya, Konfirmasi
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* POP-UP MODAL 2: BATALKAN TRANSAKSI? (Gambar 1)                 */}
      {/* ============================================================== */}
      {isCancelModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl p-6 sm:p-7 max-w-md w-full shadow-2xl border border-neutral-200 text-center space-y-4 animate-in zoom-in-95 duration-150">
            {/* Red Warning Triangle Icon */}
            <div className="w-12 h-12 rounded-full bg-[#fef2f2] border border-[#fecaca] text-[#dc2626] flex items-center justify-center mx-auto text-xl font-bold shadow-2xs">
              ⚠️
            </div>

            <div>
              <h3 className="text-base sm:text-lg font-extrabold text-[#2d1b11]">
                Batalkan transaksi?
              </h3>
              <p className="text-xs sm:text-[13px] text-neutral-500 mt-1.5 leading-relaxed">
                Package {selectedPkg.name} tidak akan diaktifkan dan tagihan ini dibatalkan.
              </p>
            </div>

            {/* Modal Buttons */}
            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                type="button"
                onClick={() => setIsCancelModalOpen(false)}
                className="w-full bg-white hover:bg-neutral-50 text-neutral-700 font-bold text-xs sm:text-sm py-2.5 rounded-xl border border-neutral-300 shadow-2xs transition-colors cursor-pointer"
              >
                Kembali
              </button>

              <button
                type="button"
                onClick={handleConfirmCancel}
                className="w-full bg-[#fef2f2] hover:bg-red-100 text-[#dc2626] border border-[#fecaca] font-bold text-xs sm:text-sm py-2.5 rounded-xl transition-colors cursor-pointer"
              >
                Ya, batalkan
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default function PackagePaymentPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center text-xs text-neutral-500">
          Memuat halaman pembayaran...
        </div>
      }
    >
      <PaymentContent />
    </Suspense>
  );
}
