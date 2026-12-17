"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { usePartner, PACKAGE_CONFIG } from "@/context/PartnerContext";
import { useAuth } from "@/context/AuthContext";

export default function InvoiceReceiptDetailPage() {
  const params = useParams();
  const router = useRouter();
  const rawId = (params?.id as string) || "";
  const decodedId = decodeURIComponent(rawId);

  const { user } = useAuth();
  const {
    activePackage,
    quotaBalance,
    getInvoiceById,
    cancelInvoice,
    lang,
    setLang,
  } = usePartner();
  const isEn = lang === "EN";
  const invoice = getInvoiceById(decodedId);

  const [partnerName, setPartnerName] = useState(user?.name || "Partner InviteU");
  const [partnerEmail, setPartnerEmail] = useState(user?.email || "partner@undiksha.example");
  const [secondsRemaining, setSecondsRemaining] = useState<number>(85270);
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);

  useEffect(() => {
    if (user?.name) setPartnerName(user.name);
    if (user?.email) setPartnerEmail(user.email);
    try {
      if (!user?.name) {
        const savedName = localStorage.getItem("inviteu_partner_name");
        if (savedName) setPartnerName(savedName);
      }
      if (!user?.email) {
        const savedEmail = localStorage.getItem("inviteu_partner_email");
        if (savedEmail) setPartnerEmail(savedEmail);
      }
    } catch {
      // ignore
    }
  }, [user?.name, user?.email]);

  useEffect(() => {
    if (!invoice || invoice.status !== "unpaid") return;
    const timer = setInterval(() => {
      setSecondsRemaining((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [invoice]);

  const deadlineFormatted = useMemo(() => {
    const d = new Date(Date.now() + 24 * 60 * 60 * 1000);
    return d.toLocaleDateString(isEn ? "en-US" : "id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  }, [isEn]);

  const formatTimer = (totalSecs: number) => {
    const hrs = Math.floor(totalSecs / 3600);
    const mins = Math.floor((totalSecs % 3600) / 60);
    const secs = totalSecs % 60;
    return `${hrs.toString().padStart(2, "0")}:${mins
      .toString()
      .padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  if (!invoice) {
    return (
      <div className="max-w-2xl mx-auto py-14 text-center space-y-4 text-[#24140b]">
        <div className="w-12 h-12 rounded-full bg-[#f8e1e1] text-[#a32a2a] font-bold text-lg flex items-center justify-center mx-auto">
          !
        </div>
        <h2 className="font-serif text-xl font-bold">
          {isEn ? "Document not found" : "Dokumen tidak ditemukan"}
        </h2>
        <p className="text-xs text-[#7c6f65] max-w-md mx-auto">
          {isEn
            ? `Document ${decodedId} was not found in your payment history.`
            : `Nomor dokumen ${decodedId} tidak ditemukan di riwayat pembayaran kamu.`}
        </p>
        <div className="pt-2">
          <Link
            href="/invoice"
            className="inline-block px-5 py-2.5 rounded-[4px] bg-[#3b2111] hover:bg-[#24140b] text-white text-xs font-bold transition-colors"
          >
            {isEn
              ? "← Back to Invoices & Payment History"
              : "← Kembali ke Invoice & Riwayat Pembayaran"}
          </Link>
        </div>
      </div>
    );
  }

  const isReceipt = invoice.docType === "receipt" || invoice.status === "paid";
  const isCancelled = invoice.status === "cancelled";
  const isUnpaid = invoice.status === "unpaid";
  const isAddon = invoice.itemType === "addon";

  const pkgMeta = PACKAGE_CONFIG[invoice.packageId] || PACKAGE_CONFIG.medium;
  const pkgDisplayName = isEn ? `${pkgMeta.shortName} Package` : pkgMeta.name;
  const currentActiveTier = activePackage
    ? PACKAGE_CONFIG[activePackage]?.tierNumber
    : null;
  const displayDate = invoice.fullDate || invoice.date;

  const handleContinuePayment = () => {
    router.push(
      `/packages/payment?pkg=${invoice.packageId}&invoiceId=${encodeURIComponent(
        invoice.id
      )}`
    );
  };

  const handleConfirmCancel = async () => {
    await cancelInvoice(invoice.id);
    setShowCancelConfirm(false);
  };

  return (
    <div className="space-y-5 max-w-6xl mx-auto pb-12 select-none text-[#24140b] print:max-w-none print:p-0">
      {/* 1. TOP HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 pt-0.5">
        <div>
          <Link
            href="/invoice"
            className="inline-block text-xs text-[#7c6f65] hover:text-[#24140b] underline underline-offset-2 mb-2 transition-colors print:hidden"
          >
            {isEn
              ? "← Invoices & Payment History"
              : "← Invoice & Riwayat Pembayaran"}
          </Link>

          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-serif text-2xl sm:text-[28px] font-bold text-[#24140b] tracking-tight leading-tight">
              {invoice.id}
            </h1>

            {isReceipt ? (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-[4px] bg-[#dff2e6] text-[#1f6e43] text-[11px] font-semibold">
                {isEn ? "Paid" : "Lunas"}
              </span>
            ) : isCancelled ? (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-[4px] bg-[#f8e1e1] text-[#a32a2a] text-[11px] font-semibold">
                {isEn ? "Cancelled" : "Batal"}
              </span>
            ) : (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-[4px] bg-[#fce8bf] text-[#5c3d10] text-[11px] font-semibold">
                {isEn ? "Awaiting payment" : "Menunggu pembayaran"}
              </span>
            )}
          </div>

          <p className="text-xs text-[#7c6f65] font-normal mt-1">
            {isReceipt ? "Receipt" : "Invoice"} · {displayDate}
          </p>
        </div>

        <div className="flex items-center gap-2.5 self-start sm:self-center print:hidden">
          <div className="inline-flex items-center rounded-[4px] border border-[#e5dcd0] bg-white overflow-hidden">
            <button
              type="button"
              onClick={() => setLang("ID")}
              className={`px-3 py-1.5 text-[11px] font-bold transition-colors cursor-pointer ${
                lang === "ID"
                  ? "bg-[#3b2111] text-white"
                  : "bg-white text-[#5e544d] hover:bg-[#faf6f0]"
              }`}
            >
              ID
            </button>
            <button
              type="button"
              onClick={() => setLang("EN")}
              className={`px-3 py-1.5 text-[11px] font-bold transition-colors cursor-pointer ${
                lang === "EN"
                  ? "bg-[#3b2111] text-white"
                  : "bg-white text-[#5e544d] hover:bg-[#faf6f0]"
              }`}
            >
              EN
            </button>
          </div>

          <button
            type="button"
            onClick={() => window.print()}
            className="px-4 py-2 rounded-[4px] border border-[#3b2111] bg-white hover:bg-[#faf6f0] text-xs font-bold text-[#24140b] transition-colors cursor-pointer"
          >
            {isEn ? "Download PDF" : "Unduh PDF"}
          </button>
        </div>
      </div>

      {/* 2. TWO-COLUMN LAYOUT */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* LEFT DOCUMENT CARD */}
        <div className="lg:col-span-8 bg-white rounded-[4px] border border-[#ece4da] p-6 sm:p-7 print:border-zinc-300">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-[#f0e8df]">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-[#8c827a]">
                {isEn ? "BILLED TO" : "DITAGIHKAN KEPADA"}
              </p>
              <p className="text-sm font-bold text-[#24140b] mt-1">
                {partnerName}
              </p>
              <p className="text-xs text-[#7c6f65] mt-0.5">{partnerEmail}</p>
            </div>

            <div className="sm:text-right">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-[#8c827a]">
                {isEn ? "ISSUED BY" : "DITERBITKAN OLEH"}
              </p>
              <p className="font-serif italic font-bold text-lg text-[#24140b] mt-1">
                InviteU
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-5">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-[#8c827a]">
                {isEn ? "PAYMENT METHOD" : "METODE PEMBAYARAN"}
              </p>
              <p className="text-xs font-medium text-[#24140b] mt-1">
                {invoice.paymentMethod}
              </p>
            </div>

            <div>
              {isUnpaid && (
                <>
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-[#8c827a]">
                    {isEn ? "PAY BEFORE" : "BAYAR SEBELUM"}
                  </p>
                  <p className="text-xs text-[#24140b] mt-1">
                    {deadlineFormatted} · {isEn ? "left" : "sisa"}{" "}
                    <span className="font-bold tabular-nums">
                      {formatTimer(secondsRemaining)}
                    </span>
                  </p>
                </>
              )}

              {isReceipt && (
                <>
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-[#8c827a]">
                    {isEn ? "PAID ON" : "DIBAYAR PADA"}
                  </p>
                  <p className="text-xs font-medium text-[#24140b] mt-1">
                    {invoice.paidAt || displayDate}
                  </p>
                </>
              )}

              {isCancelled && (
                <>
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-[#8c827a]">
                    {isEn ? "CANCELLED ON" : "DIBATALKAN PADA"}
                  </p>
                  <p className="text-xs font-medium text-[#a32a2a] mt-1">
                    {invoice.cancelledAt || displayDate}
                  </p>
                </>
              )}
            </div>
          </div>

          <div className="mt-2">
            <div className="grid grid-cols-12 pb-2.5 border-b border-[#ece4da] text-[10px] font-semibold uppercase tracking-wider text-[#8c827a]">
              <div className="col-span-6">ITEM</div>
              <div className="col-span-3">QUOTA</div>
              <div className="col-span-3 text-right">
                {isEn ? "PRICE" : "HARGA"}
              </div>
            </div>

            <div className="grid grid-cols-12 py-4 border-b border-[#f0e8df] text-xs items-center">
              <div className="col-span-6 font-medium text-[#24140b]">
                {isAddon ? (
                  invoice.packageName
                ) : (
                  <>
                    {pkgDisplayName}{" "}
                    <span className="text-[#8c827a] font-normal">
                      (Tier {pkgMeta.tierNumber})
                    </span>
                  </>
                )}
              </div>
              <div className="col-span-3 text-[#24140b]">
                {isAddon ? (isEn ? "1 invitation" : "1 undangan") : pkgMeta.quota}
              </div>
              <div className="col-span-3 text-right font-medium text-[#24140b]">
                {invoice.amount}
              </div>
            </div>

            <div className="pt-4 flex items-center justify-between">
              <span className="text-sm font-bold text-[#24140b]">Total</span>
              <span className="text-base sm:text-lg font-extrabold text-[#24140b]">
                {invoice.amount}
              </span>
            </div>
          </div>
        </div>

        {/* RIGHT STATUS & QUOTA CARD */}
        <div className="lg:col-span-4 bg-white rounded-[4px] border border-[#ece4da] p-5 sm:p-6 print:hidden">
          {isUnpaid && (
            <>
              <h2 className="text-sm font-bold text-[#24140b]">
                {isEn ? "Quota after payment" : "Quota setelah dibayar"}
              </h2>
              <p className="text-[11px] text-[#7c6f65] mt-1 leading-relaxed">
                {isEn
                  ? "New quota will be added once payment is confirmed."
                  : "Quota baru ditambahkan setelah pembayaran terkonfirmasi."}
              </p>

              <div className="mt-4 divide-y divide-[#f2eae0] text-xs">
                <div className="py-2.5 flex items-center justify-between gap-2">
                  <span className="text-[#7c6f65]">
                    {isEn ? "Incoming quota" : "Quota yang akan masuk"}
                  </span>
                  <span className="font-semibold text-[#24140b]">
                    + {pkgMeta.quota}
                  </span>
                </div>
                <div className="py-2.5 flex items-center justify-between gap-2">
                  <span className="text-[#7c6f65]">
                    {isEn
                      ? "Total quota after payment"
                      : "Total quota setelah bayar"}
                  </span>
                  <span className="font-semibold text-[#24140b]">
                    {quotaBalance + pkgMeta.quota}
                  </span>
                </div>
                <div className="py-2.5 flex items-center justify-between gap-2">
                  <span className="text-[#7c6f65]">
                    {isEn ? "Active tier" : "Tier aktif"}
                  </span>
                  <span className="font-semibold text-[#24140b]">
                    {currentActiveTier && currentActiveTier !== pkgMeta.tierNumber
                      ? `Tier ${currentActiveTier} → Tier ${pkgMeta.tierNumber}`
                      : `Tier ${pkgMeta.tierNumber}`}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleContinuePayment}
                className="mt-5 w-full bg-[#f5a638] hover:bg-[#e59528] text-[#24140b] text-xs font-bold py-2.5 rounded-[4px] transition-colors cursor-pointer"
              >
                {isEn ? "Continue payment" : "Lanjutkan pembayaran"}
              </button>

              {!showCancelConfirm ? (
                <button
                  type="button"
                  onClick={() => setShowCancelConfirm(true)}
                  className="mt-3 w-full text-center text-[11px] text-[#7c6f65] hover:text-[#a32a2a] underline underline-offset-2 transition-colors cursor-pointer"
                >
                  {isEn ? "Cancel invoice" : "Batalkan tagihan"}
                </button>
              ) : (
                <div className="mt-3 rounded-[4px] border border-[#f2c8c8] bg-[#fdf5f5] p-3 text-xs space-y-2.5">
                  <p className="text-[11px] text-[#7f1d1d] leading-relaxed">
                    {isEn ? (
                      <>
                        Are you sure you want to cancel invoice{" "}
                        <strong>{invoice.id}</strong>? Its status will change to{" "}
                        <strong>Cancelled</strong>.
                      </>
                    ) : (
                      <>
                        Yakin ingin membatalkan tagihan{" "}
                        <strong>{invoice.id}</strong>? Status akan berubah
                        menjadi <strong>Batal</strong>.
                      </>
                    )}
                  </p>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleConfirmCancel}
                      className="flex-1 py-1.5 rounded-[4px] bg-[#a32a2a] hover:bg-[#821f1f] text-white text-[11px] font-bold transition-colors cursor-pointer"
                    >
                      {isEn ? "Yes, Cancel" : "Ya, Batalkan"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowCancelConfirm(false)}
                      className="flex-1 py-1.5 rounded-[4px] border border-[#d6c9b8] bg-white hover:bg-[#faf6f0] text-[#24140b] text-[11px] font-semibold transition-colors cursor-pointer"
                    >
                      {isEn ? "Close" : "Tutup"}
                    </button>
                  </div>
                </div>
              )}
            </>
          )}

          {isReceipt && (
            <>
              {isAddon ? (
                <>
                  <h2 className="text-sm font-bold text-[#24140b]">
                    {isEn ? "Add-on status" : "Status add-on"}
                  </h2>
                  <p className="text-[11px] text-[#7c6f65] mt-1 leading-relaxed">
                    {isEn
                      ? "This add-on is active on the linked invitation."
                      : "Add-on sudah aktif pada undangan terkait."}
                  </p>

                  <div className="mt-4 divide-y divide-[#f2eae0] text-xs">
                    <div className="py-2.5 flex items-center justify-between gap-2">
                      <span className="text-[#7c6f65]">Add-on</span>
                      <span className="font-semibold text-[#24140b]">
                        Video Greeting
                      </span>
                    </div>
                    <div className="py-2.5 flex items-center justify-between gap-2">
                      <span className="text-[#7c6f65]">
                        {isEn ? "Applies to" : "Berlaku untuk"}
                      </span>
                      <span className="font-semibold text-[#24140b]">
                        {isEn ? "1 invitation" : "1 undangan"}
                      </span>
                    </div>
                    <div className="py-2.5 flex items-center justify-between gap-2">
                      <span className="text-[#7c6f65]">Status</span>
                      <span className="font-semibold text-[#1f6e43]">
                        {isEn ? "Active" : "Aktif"}
                      </span>
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <h2 className="text-sm font-bold text-[#24140b]">
                    {isEn ? "Your quota" : "Quota kamu"}
                  </h2>
                  <p className="text-[11px] text-[#7c6f65] mt-1 leading-relaxed">
                    {isEn
                      ? "Quota has been credited to your account."
                      : "Quota sudah masuk ke akunmu."}
                  </p>

                  <div className="mt-4 divide-y divide-[#f2eae0] text-xs">
                    <div className="py-2.5 flex items-center justify-between gap-2">
                      <span className="text-[#7c6f65]">
                        {isEn ? "Quota added" : "Quota ditambahkan"}
                      </span>
                      <span className="font-semibold text-[#24140b]">
                        + {pkgMeta.quota}
                      </span>
                    </div>
                    <div className="py-2.5 flex items-center justify-between gap-2">
                      <span className="text-[#7c6f65]">
                        {isEn
                          ? "Total quota after purchase"
                          : "Total quota setelah beli"}
                      </span>
                      <span className="font-semibold text-[#24140b]">
                        {invoice.totalQuotaAfter ??
                          (quotaBalance > 0 ? quotaBalance : pkgMeta.quota)}
                      </span>
                    </div>
                    <div className="py-2.5 flex items-center justify-between gap-2">
                      <span className="text-[#7c6f65]">
                        {isEn ? "Active tier" : "Tier aktif"}
                      </span>
                      <span className="font-semibold text-[#24140b]">
                        Tier {pkgMeta.tierNumber}
                      </span>
                    </div>
                  </div>
                </>
              )}
            </>
          )}

          {isCancelled && (
            <>
              <h2 className="text-sm font-bold text-[#24140b]">
                {isEn ? "Invoice cancelled" : "Tagihan dibatalkan"}
              </h2>
              <p className="text-[11px] text-[#7c6f65] mt-1 leading-relaxed">
                {isEn
                  ? "Payment was not completed, so no quota was added to your account."
                  : "Pembayaran tidak diselesaikan sehingga quota tidak ditambahkan ke akunmu."}
              </p>

              <div className="mt-4 divide-y divide-[#f2eae0] text-xs">
                <div className="py-2.5 flex items-center justify-between gap-2">
                  <span className="text-[#7c6f65]">
                    {isEn ? "Invoice status" : "Status tagihan"}
                  </span>
                  <span className="font-semibold text-[#a32a2a]">
                    {isEn ? "Cancelled" : "Batal"}
                  </span>
                </div>
                <div className="py-2.5 flex items-center justify-between gap-2">
                  <span className="text-[#7c6f65]">
                    {isEn ? "Quota credited" : "Quota masuk"}
                  </span>
                  <span className="font-semibold text-[#24140b]">0</span>
                </div>
                <div className="py-2.5 flex items-start justify-between gap-3">
                  <span className="text-[#7c6f65] shrink-0">
                    {isEn ? "Notes" : "Keterangan"}
                  </span>
                  <span className="font-medium text-[#24140b] text-right">
                    {isEn
                      ? "Payment was not completed before the deadline or was cancelled."
                      : invoice.notes ||
                        "Tagihan dibatalkan sebelum pembayaran diterima."}
                  </span>
                </div>
              </div>

              <Link
                href={`/packages/payment?pkg=${invoice.packageId}`}
                className="mt-5 block w-full text-center bg-[#3b2111] hover:bg-[#24140b] text-white text-xs font-bold py-2.5 rounded-[4px] transition-colors"
              >
                {isEn ? "Buy package again" : "Beli package lagi"}
              </Link>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
