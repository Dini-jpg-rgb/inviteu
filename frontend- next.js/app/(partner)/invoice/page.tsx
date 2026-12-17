"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { usePartner } from "@/context/PartnerContext";
import {
  PartnerCalendarFilter,
  PartnerDateRangeSelection,
} from "./components/PartnerCalendarFilter";

function toLocalIso(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export default function PartnerInvoicePage() {
  const { invoices, lang, setLang } = usePartner();
  const isEn = lang === "EN";

  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState<
    "all" | "paid" | "unpaid" | "cancelled"
  >("all");
  const [dateSelection, setDateSelection] =
    useState<PartnerDateRangeSelection | null>(null);

  const filteredInvoices = useMemo(() => {
    const startIso = dateSelection ? toLocalIso(dateSelection.start) : "";
    const endIso = dateSelection ? toLocalIso(dateSelection.end) : "";

    return invoices.filter((inv) => {
      if (filterStatus !== "all" && inv.status !== filterStatus) return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchId = inv.id.toLowerCase().includes(q);
        const matchItem = inv.packageName.toLowerCase().includes(q);
        const matchDate = inv.date.toLowerCase().includes(q);
        const matchAmount = inv.amount.toLowerCase().includes(q);
        if (!matchId && !matchItem && !matchDate && !matchAmount) {
          return false;
        }
      }

      if ((startIso || endIso) && inv.isoDate) {
        if (startIso && inv.isoDate < startIso) return false;
        if (endIso && inv.isoDate > endIso) return false;
      }

      return true;
    });
  }, [invoices, filterStatus, searchQuery, dateSelection]);

  const handleExportCsv = () => {
    const headers = isEn
      ? [
        "Type",
        "Document No.",
        "Item",
        "Date",
        "Amount",
        "Payment Method",
        "Status",
      ]
      : [
        "Tipe",
        "Nomor Dokumen",
        "Item",
        "Tanggal",
        "Nominal",
        "Metode Pembayaran",
        "Status",
      ];
    const rows = filteredInvoices.map((inv) => {
      const tipe =
        inv.docType === "receipt" || inv.status === "paid"
          ? "Receipt"
          : "Invoice";
      const statusText =
        inv.status === "paid"
          ? isEn
            ? "Paid"
            : "Lunas"
          : inv.status === "unpaid"
            ? isEn
              ? "Awaiting payment"
              : "Menunggu pembayaran"
            : isEn
              ? "Cancelled"
              : "Batal";
      return [
        tipe,
        inv.id,
        inv.packageName,
        inv.date,
        inv.amount,
        inv.paymentMethod,
        statusText,
      ]
        .map((v) => `"${String(v).replace(/"/g, '""')}"`)
        .join(",");
    });

    const csvContent = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "invoice-riwayat-pembayaran-inviteu.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5 max-w-6xl mx-auto pb-12 select-none text-[#24140b]">
      {/* 1. PAGE HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 pt-0.5">
        <div>
          <h1 className="font-serif text-2xl sm:text-[28px] font-bold text-[#24140b] tracking-tight leading-tight">
            {isEn
              ? "Invoices & Payment History"
              : "Invoice & Riwayat Pembayaran"}
          </h1>
          <p className="text-xs text-[#7c6f65] font-normal mt-1">
            {isEn
              ? "History of invoices and payment receipts for packages and add-ons."
              : "Riwayat invoice dan bukti pembayaran untuk package dan add-on."}
          </p>
        </div>

        <div className="inline-flex items-center rounded-[4px] border border-[#e5dcd0] bg-white overflow-hidden self-start sm:self-center">
          <button
            type="button"
            onClick={() => setLang("ID")}
            className={`px-3 py-1.5 text-[11px] font-bold transition-colors cursor-pointer ${lang === "ID"
              ? "bg-[#3b2111] text-white"
              : "bg-white text-[#5e544d] hover:bg-[#faf6f0]"
              }`}
          >
            ID
          </button>
          <button
            type="button"
            onClick={() => setLang("EN")}
            className={`px-3 py-1.5 text-[11px] font-bold transition-colors cursor-pointer ${lang === "EN"
              ? "bg-[#3b2111] text-white"
              : "bg-white text-[#5e544d] hover:bg-[#faf6f0]"
              }`}
          >
            EN
          </button>
        </div>
      </div>

      {/* 2. FILTER BAR & EXPORT CSV */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={
              isEn ? "Search document number" : "Cari nomor dokumen"
            }
            className="w-full sm:w-52 bg-white border border-[#e5dcd0] rounded-[4px] px-3.5 py-2 text-xs text-[#24140b] placeholder:text-[#9c9085] focus:outline-none focus:border-[#3b2111] transition-colors"
          />

          {/* Full Calendar Filter (Tanggal | Bulan | Tahun + Range, Partner Style) */}
          <PartnerCalendarFilter
            value={dateSelection}
            onChange={setDateSelection}
            lang={lang}
          />

          <div className="relative">
            <select
              value={filterStatus}
              onChange={(e) =>
                setFilterStatus(
                  e.target.value as "all" | "paid" | "unpaid" | "cancelled"
                )
              }
              aria-label={
                isEn ? "Filter document status" : "Filter status dokumen"
              }
              className="appearance-none bg-white border border-[#e5dcd0] rounded-[4px] pl-3.5 pr-8 py-2 text-xs font-medium text-[#24140b] focus:outline-none focus:border-[#3b2111] transition-colors cursor-pointer"
            >
              <option value="all">
                {isEn ? "All statuses" : "Semua status"}
              </option>
              <option value="paid">{isEn ? "Paid" : "Lunas"}</option>
              <option value="unpaid">
                {isEn ? "Awaiting payment" : "Menunggu pembayaran"}
              </option>
              <option value="cancelled">{isEn ? "Cancelled" : "Batal"}</option>
            </select>
            <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-[#5e5045]">
              <svg
                className="w-3.5 h-3.5"
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path
                  fillRule="evenodd"
                  d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
                  clipRule="evenodd"
                />
              </svg>
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          className="self-start md:self-auto px-4 py-2 rounded-[4px] border border-[#3b2111] bg-white hover:bg-[#faf6f0] text-xs font-bold text-[#24140b] transition-colors cursor-pointer shrink-0"
        >
          Export CSV
        </button>
      </div>

      {/* 3. DOCUMENT TABLE */}
      <div className="bg-white rounded-[4px] border border-[#ece4da] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#ece4da] text-[10px] font-semibold uppercase tracking-wider text-[#8c827a]">
                <th className="py-3.5 px-5">{isEn ? "Type" : "Tipe"}</th>
                <th className="py-3.5 px-4">
                  {isEn ? "Document No." : "Nomor Dokumen"}
                </th>
                <th className="py-3.5 px-4">Item</th>
                <th className="py-3.5 px-4">{isEn ? "Date" : "Tanggal"}</th>
                <th className="py-3.5 px-4">{isEn ? "Amount" : "Nominal"}</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-5 text-right"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f2eae0]">
              {filteredInvoices.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-[#7c6f65]">
                    <p className="font-semibold text-xs text-[#24140b]">
                      {isEn
                        ? "No matching documents found"
                        : "Tidak ada dokumen transaksi yang sesuai"}
                    </p>
                    <p className="text-[11px] text-[#8c827a] mt-1">
                      {isEn
                        ? "Try adjusting your search query, date range, or status filter."
                        : "Coba ubah kata kunci pencarian, rentang tanggal, atau filter status."}
                    </p>
                  </td>
                </tr>
              ) : (
                filteredInvoices.map((inv) => {
                  const isReceipt =
                    inv.docType === "receipt" || inv.status === "paid";
                  const isCancelled = inv.status === "cancelled";

                  return (
                    <tr
                      key={inv.id}
                      className="hover:bg-[#fdfbf8] transition-colors"
                    >
                      <td className="py-4 px-5">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-[4px] bg-[#f2ebe0] text-[#594636] text-[11px] font-semibold">
                          {isReceipt ? "Receipt" : "Invoice"}
                        </span>
                      </td>

                      <td className="py-4 px-4 font-bold text-[#24140b] whitespace-nowrap">
                        {inv.id}
                      </td>

                      <td className="py-4 px-4 text-[#24140b]">
                        {inv.packageName}
                      </td>

                      <td className="py-4 px-4 text-[#7c6f65] whitespace-nowrap">
                        {inv.date}
                      </td>

                      <td className="py-4 px-4 font-bold text-[#24140b] whitespace-nowrap">
                        {inv.amount}
                      </td>

                      <td className="py-4 px-4 whitespace-nowrap">
                        {isReceipt ? (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-[4px] bg-[#dff2e6] text-[#1f6e43] text-[11px] font-semibold">
                            {isEn ? "Paid" : "Lunas"}
                          </span>
                        ) : isCancelled ? (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-[4px] bg-[#f8e1e1] text-[#a32a2a] text-[11px] font-semibold">
                            {isEn ? "Cancelled" : "Batal"}
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-[4px] bg-[#fce8bf] text-[#7a4f0a] text-[11px] font-semibold">
                            {isEn ? "Awaiting payment" : "Menunggu pembayaran"}
                          </span>
                        )}
                      </td>

                      <td className="py-4 px-5 text-right whitespace-nowrap">
                        <Link
                          href={`/invoice/${encodeURIComponent(inv.id)}`}
                          className="inline-block px-4 py-1.5 rounded-[4px] border border-[#3b2111] bg-white hover:bg-[#faf6f0] text-[#24140b] text-xs font-bold transition-colors"
                        >
                          {isEn ? "Details" : "Detail"}
                        </Link>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      <p className="text-[11px] text-[#8c827a] font-normal">
        {isEn
          ? `Showing ${filteredInvoices.length} document${filteredInvoices.length === 1 ? "" : "s"
          }. Sample amounts and document numbers.`
          : `Menampilkan ${filteredInvoices.length} dokumen. Nominal dan nomor dokumen contoh.`}
      </p>
    </div>
  );
}
