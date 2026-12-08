"use client";

import React, { useState, useEffect, useMemo, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import {
  AdminTransactionItem,
  getAdminTransactions,
  getAdminTransactionById,
  syncTransactionStatus,
} from "./data";

function AdminTransactionsContent() {
  const searchParams = useSearchParams();
  const targetId = searchParams.get("id") || searchParams.get("order");

  const [transactions, setTransactions] = useState<AdminTransactionItem[]>([]);
  const [selectedTransaction, setSelectedTransaction] = useState<AdminTransactionItem | null>(null);

  // Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [methodFilter, setMethodFilter] = useState("all");
  const [timeFilter, setTimeFilter] = useState("30_days");

  // Top header states
  const [topSearch, setTopSearch] = useState("");
  const [lastSyncTime, setLastSyncTime] = useState("09.41");
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const loadData = () => {
    const list = getAdminTransactions();
    setTransactions(list);
  };

  useEffect(() => {
    loadData();

    const handleUpdated = () => {
      loadData();
    };

    window.addEventListener("inviteu_admin_transactions_updated", handleUpdated);
    return () => {
      window.removeEventListener("inviteu_admin_transactions_updated", handleUpdated);
    };
  }, []);

  // Handle URL param to open specific transaction modal
  useEffect(() => {
    if (targetId && transactions.length > 0) {
      const found = getAdminTransactionById(targetId);
      if (found) {
        setSelectedTransaction(found);
      }
    }
  }, [targetId, transactions]);

  // Metric counts
  const metrics = useMemo(() => {
    const total = transactions.length;
    const settlement = transactions.filter((t) => t.status === "settlement").length;
    const pending = transactions.filter((t) => t.status === "pending").length;
    const failed = transactions.filter((t) => t.status === "deny" || t.status === "expire").length;
    return { total, settlement, pending, failed };
  }, [transactions]);

  // Filtering
  const filteredList = useMemo(() => {
    return transactions.filter((trx) => {
      // Type filter
      if (typeFilter !== "all" && trx.itemType.toLowerCase() !== typeFilter.toLowerCase()) {
        return false;
      }

      // Status filter
      if (statusFilter !== "all" && trx.status.toLowerCase() !== statusFilter.toLowerCase()) {
        return false;
      }

      // Method filter
      if (methodFilter !== "all") {
        const lowerMethod = trx.metode.toLowerCase();
        if (methodFilter === "va" && !lowerMethod.includes("virtual account")) return false;
        if (methodFilter === "qris" && !lowerMethod.includes("qris")) return false;
        if (methodFilter === "gopay" && !lowerMethod.includes("gopay")) return false;
        if (methodFilter === "cc" && !lowerMethod.includes("kartu")) return false;
      }

      // Search query (from filter row or top search)
      const q = (searchQuery || topSearch).trim().toLowerCase();
      if (q) {
        const matchId = trx.id.toLowerCase().includes(q);
        const matchPartner = trx.partner.toLowerCase().includes(q);
        const matchEmail = trx.partnerEmail.toLowerCase().includes(q);
        const matchItem = trx.item.toLowerCase().includes(q);
        if (!matchId && !matchPartner && !matchEmail && !matchItem) {
          return false;
        }
      }

      return true;
    });
  }, [transactions, typeFilter, statusFilter, methodFilter, searchQuery, topSearch]);

  // Reset page on filter changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, typeFilter, statusFilter, methodFilter, timeFilter, topSearch]);

  // Pagination slice
  const totalItems = filteredList.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage) || 1;
  const startIndex = (currentPage - 1) * itemsPerPage;
  const displayedItems = filteredList.slice(startIndex, startIndex + itemsPerPage);
  const startNumber = totalItems > 0 ? startIndex + 1 : 0;
  const endNumber = Math.min(startIndex + itemsPerPage, totalItems);

  // Sync action inside modal or top bar
  const handleSync = (id?: string) => {
    const now = new Date();
    const timeStr = `${now.getHours().toString().padStart(2, "0")}.${now.getMinutes().toString().padStart(2, "0")}`;
    setLastSyncTime(timeStr);

    if (id) {
      const updated = syncTransactionStatus(id);
      if (updated) {
        setSelectedTransaction(updated);
        setToastMessage(`Status transaksi ${id} berhasil disinkronkan`);
      }
    } else {
      setToastMessage("Semua status transaksi berhasil disinkronkan dengan Midtrans");
    }

    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  // Export to CSV
  const handleExport = () => {
    const headers = "Order ID,Partner,Email,Item,Nominal,Metode,Waktu,Status\n";
    const rows = filteredList
      .map(
        (t) =>
          `"${t.id}","${t.partner}","${t.partnerEmail}","${t.item}","${t.nominal}","${t.metode}","${t.waktu}","${t.status}"`
      )
      .join("\n");
    const blob = new Blob([headers + rows], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `transaction_monitoring_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-4 max-w-[1400px] mx-auto select-none pb-12 text-[#24140b]">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-5 right-5 z-50 bg-[#24140b] text-white px-4 py-2.5 rounded-none shadow-lg text-xs flex items-center gap-2 animate-in fade-in slide-in-from-top-2">
          <svg className="w-4 h-4 text-[#16a34a]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
          <span>{toastMessage}</span>
        </div>
      )}

      {/* ============================================================== */}
      {/* 1. TOP HEADER (Title, Sandbox Pill, Subtitle, Flag, Actions)  */}
      {/* ============================================================== */}
      <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-3 pt-0.5 pb-0.5">
        <div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#24140b] tracking-tight">
              Transaction Monitoring
            </h1>
            <span className="px-3 py-0.5 rounded-full text-xs font-semibold bg-[#fdf0e0] text-[#b45309] border border-[#f5dfc6]">
              Midtrans Sandbox
            </span>
          </div>
          <p className="text-xs text-[#8c827a] mt-1">
            Pantau pembayaran package dan add-on yang diproses lewat Midtrans.
          </p>
        </div>

        {/* Right side controls: Export, Sinkronkan status, Search */}
        <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap justify-start lg:justify-end">
          {/* Action buttons: Export, Sinkronkan status */}
          <button
            onClick={handleExport}
            className="px-3.5 py-1.5 bg-white border border-[#e5e0db] text-[#24140b] text-xs font-semibold rounded-none hover:bg-neutral-50 transition-colors shrink-0"
          >
            Export
          </button>

          <button
            onClick={() => handleSync()}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-[#e5e0db] text-[#24140b] text-xs font-semibold rounded-none hover:bg-neutral-50 transition-colors shrink-0"
          >
            <svg className="w-3.5 h-3.5 text-[#5e544d]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            <span>Sinkronkan status</span>
          </button>

          {/* Search box on the far right */}
          <div className="relative shrink-0">
            <input
              type="text"
              placeholder="Cari order atau partner"
              value={topSearch}
              onChange={(e) => setTopSearch(e.target.value)}
              className="w-44 sm:w-56 px-3 py-1.5 pr-8 border border-[#e5e0db] rounded-none bg-white text-xs text-[#24140b] placeholder:text-[#8c827a] focus:outline-none focus:border-[#f5a638]"
            />
            <svg className="w-3.5 h-3.5 text-[#8c827a] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
        </div>
      </div>

      {/* ============================================================== */}
      {/* 2. 4 METRIC CARDS (Square / rounded-none, border-[#e5e0db])    */}
      {/* ============================================================== */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {/* Card 1: Total transaksi */}
        <div className="bg-white border border-[#e5e0db] rounded-none p-4">
          <p className="text-xs text-[#5e544d] font-normal">Total transaksi</p>
          <p className="text-2xl sm:text-3xl font-extrabold text-[#24140b] mt-1 tracking-tight">
            {metrics.total}
          </p>
        </div>

        {/* Card 2: Berhasil (settlement) */}
        <div className="bg-white border border-[#e5e0db] rounded-none p-4">
          <p className="text-xs text-[#5e544d] font-normal">Berhasil (settlement)</p>
          <p className="text-2xl sm:text-3xl font-extrabold text-[#24140b] mt-1 tracking-tight">
            {metrics.settlement}
          </p>
        </div>

        {/* Card 3: Menunggu (pending) */}
        <div className="bg-white border border-[#e5e0db] rounded-none p-4">
          <p className="text-xs text-[#5e544d] font-normal">Menunggu (pending)</p>
          <p className="text-2xl sm:text-3xl font-extrabold text-[#24140b] mt-1 tracking-tight">
            {metrics.pending}
          </p>
        </div>

        {/* Card 4: Tidak berhasil */}
        <div className="bg-white border border-[#e5e0db] rounded-none p-4">
          <p className="text-xs text-[#5e544d] font-normal">Tidak berhasil</p>
          <p className="text-2xl sm:text-3xl font-extrabold text-[#24140b] mt-1 tracking-tight">
            {metrics.failed}
          </p>
        </div>
      </div>

      {/* ============================================================== */}
      {/* 3. TABLE CONTAINER (Filter Row, Table, Pagination Footer)      */}
      {/* ============================================================== */}
      <div className="bg-white border border-[#e5e0db] rounded-none">
        {/* A. FILTER ROW */}
        <div className="p-4 flex flex-wrap items-center justify-between gap-3 border-b border-[#f0ece7]">
          <div className="flex flex-wrap items-center gap-3">
            {/* Dropdown: Semua jenis */}
            <div className="relative min-w-[120px]">
              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="w-full appearance-none px-3 py-2 pr-8 border border-[#e5e0db] rounded-none bg-white text-xs text-[#24140b] focus:outline-none focus:border-[#f5a638] cursor-pointer"
              >
                <option value="all">Semua jenis</option>
                <option value="package">Package</option>
                <option value="add-on">Add-on</option>
              </select>
              <svg className="w-3.5 h-3.5 text-[#5e544d] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </div>

            {/* Dropdown: Semua status */}
            <div className="relative min-w-[130px]">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full appearance-none px-3 py-2 pr-8 border border-[#e5e0db] rounded-none bg-white text-xs text-[#24140b] focus:outline-none focus:border-[#f5a638] cursor-pointer"
              >
                <option value="all">Semua status</option>
                <option value="settlement">Berhasil (settlement)</option>
                <option value="pending">Menunggu (pending)</option>
                <option value="deny">Ditolak (deny)</option>
                <option value="expire">Kedaluwarsa (expire)</option>
              </select>
              <svg className="w-3.5 h-3.5 text-[#5e544d] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </div>

            {/* Dropdown: Semua metode */}
            <div className="relative min-w-[130px]">
              <select
                value={methodFilter}
                onChange={(e) => setMethodFilter(e.target.value)}
                className="w-full appearance-none px-3 py-2 pr-8 border border-[#e5e0db] rounded-none bg-white text-xs text-[#24140b] focus:outline-none focus:border-[#f5a638] cursor-pointer"
              >
                <option value="all">Semua metode</option>
                <option value="va">Virtual Account</option>
                <option value="qris">QRIS</option>
                <option value="gopay">GoPay</option>
                <option value="cc">Kartu kredit</option>
              </select>
              <svg className="w-3.5 h-3.5 text-[#5e544d] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </div>

            {/* Dropdown: 30 hari terakhir */}
            <div className="relative min-w-[130px]">
              <select
                value={timeFilter}
                onChange={(e) => setTimeFilter(e.target.value)}
                className="w-full appearance-none px-3 py-2 pr-8 border border-[#e5e0db] rounded-none bg-white text-xs text-[#24140b] focus:outline-none focus:border-[#f5a638] cursor-pointer"
              >
                <option value="30_days">30 hari terakhir</option>
                <option value="7_days">7 hari terakhir</option>
                <option value="today">Hari ini</option>
                <option value="all">Semua waktu</option>
              </select>
              <svg className="w-3.5 h-3.5 text-[#5e544d] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </div>
          </div>

          {/* Right Indicator: Notifikasi terakhir */}
          <div className="flex items-center gap-1.5 text-xs text-[#5e544d]">
            <span className="w-2 h-2 bg-neutral-900 rounded-none inline-block" />
            <span>Notifikasi terakhir {lastSyncTime}</span>
          </div>
        </div>

        {/* B. TABLE */}
        <div className="overflow-x-auto">
          <table className="w-full text-center text-xs text-[#24140b]">
            <thead className="bg-[#f5a638] text-[#24140b] font-bold">
              <tr>
                <th className="px-4 py-3 text-center font-bold text-xs">Order ID</th>
                <th className="px-4 py-3 text-center font-bold text-xs">Partner</th>
                <th className="px-4 py-3 text-center font-bold text-xs">Item</th>
                <th className="px-4 py-3 text-center font-bold text-xs">Nominal</th>
                <th className="px-4 py-3 text-center font-bold text-xs">Metode</th>
                <th className="px-4 py-3 text-center font-bold text-xs">Waktu</th>
                <th className="px-4 py-3 text-center font-bold text-xs">Status Midtrans</th>
                <th className="px-4 py-3 text-center font-bold text-xs">Manage</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f0ece7]">
              {displayedItems.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-12 text-center text-xs text-[#8c827a]">
                    Tidak ada transaksi yang sesuai dengan filter.
                  </td>
                </tr>
              ) : (
                displayedItems.map((trx) => {
                  const isSettlement = trx.status === "settlement";
                  const isPending = trx.status === "pending";
                  const isDeny = trx.status === "deny";
                  const isExpire = trx.status === "expire";

                  return (
                    <tr
                      key={trx.id}
                      className="hover:bg-[#faf8f5] transition-colors"
                    >
                      {/* Order ID */}
                      <td className="px-4 py-3.5 font-bold text-xs text-[#24140b]">
                        {trx.id}
                      </td>

                      {/* Partner */}
                      <td className="px-4 py-3.5 text-xs text-[#24140b]">
                        {trx.partner}
                      </td>

                      {/* Item */}
                      <td className="px-4 py-3.5 text-xs text-[#24140b]">
                        {trx.item}
                      </td>

                      {/* Nominal */}
                      <td className="px-4 py-3.5 text-xs text-[#24140b]">
                        {trx.nominalFormatted}
                      </td>

                      {/* Metode */}
                      <td className="px-4 py-3.5 text-xs text-[#24140b]">
                        {trx.metode}
                      </td>

                      {/* Waktu */}
                      <td className="px-4 py-3.5 text-xs text-[#24140b]">
                        {trx.waktu}
                      </td>

                      {/* Status Midtrans */}
                      <td className="px-4 py-3.5 text-xs font-medium">
                        {isSettlement && (
                          <div className="inline-flex flex-col items-center">
                            <div className="flex items-center justify-center gap-1.5 text-[#16a34a]">
                              <span className="w-2 h-2 rounded-full bg-[#16a34a]" />
                              <span>Berhasil</span>
                            </div>
                            <span className="text-[10px] text-[#8c827a] font-normal block">
                              settlement
                            </span>
                          </div>
                        )}
                        {isPending && (
                          <div className="inline-flex flex-col items-center">
                            <div className="flex items-center justify-center gap-1.5 text-[#e68a00]">
                              <span className="w-2 h-2 rounded-full bg-[#e68a00]" />
                              <span>Menunggu</span>
                            </div>
                            <span className="text-[10px] text-[#8c827a] font-normal block">
                              pending
                            </span>
                          </div>
                        )}
                        {isDeny && (
                          <div className="inline-flex flex-col items-center">
                            <div className="flex items-center justify-center gap-1.5 text-[#dc2626]">
                              <span className="w-2 h-2 rounded-full bg-[#dc2626]" />
                              <span>Ditolak</span>
                            </div>
                            <span className="text-[10px] text-[#8c827a] font-normal block">
                              deny
                            </span>
                          </div>
                        )}
                        {isExpire && (
                          <div className="inline-flex flex-col items-center">
                            <div className="flex items-center justify-center gap-1.5 text-[#78716c]">
                              <span className="w-2 h-2 rounded-full bg-[#78716c]" />
                              <span>Kedaluwarsa</span>
                            </div>
                            <span className="text-[10px] text-[#8c827a] font-normal block">
                              expire
                            </span>
                          </div>
                        )}
                      </td>

                      {/* Manage */}
                      <td className="px-4 py-3.5 text-center">
                        <button
                          onClick={() => setSelectedTransaction(trx)}
                          className="px-5 py-1 bg-white border border-[#e5e0db] text-[#24140b] text-xs font-semibold rounded-none hover:bg-neutral-50 transition-colors"
                        >
                          Detail
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* C. PAGINATION FOOTER */}
        <div className="px-4 py-3 flex items-center justify-between border-t border-[#f0ece7] text-xs">
          <p className="text-[#8c827a]">
            Menampilkan {totalItems === 0 ? "0" : `${startNumber}-${endNumber}`} dari {totalItems}
          </p>

          <div className="flex items-center gap-1">
            {/* Prev button */}
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage <= 1}
              className={`px-2.5 py-1 border border-[#e5e0db] rounded-none text-xs bg-white ${
                currentPage <= 1
                  ? "text-neutral-300 cursor-not-allowed"
                  : "text-[#24140b] hover:bg-neutral-50"
              }`}
            >
              &lt;
            </button>

            {/* Page 1 */}
            <button
              onClick={() => setCurrentPage(1)}
              className={`px-3 py-1 border rounded-none text-xs font-bold ${
                currentPage === 1
                  ? "bg-[#f5a638] text-white border-[#f5a638]"
                  : "bg-white border-[#e5e0db] text-[#24140b] hover:bg-neutral-50"
              }`}
            >
              1
            </button>

            {/* Page 2 */}
            {totalPages >= 2 && (
              <button
                onClick={() => setCurrentPage(2)}
                className={`px-3 py-1 border rounded-none text-xs ${
                  currentPage === 2
                    ? "bg-[#f5a638] text-white border-[#f5a638] font-bold"
                    : "bg-white border-[#e5e0db] text-[#24140b] hover:bg-neutral-50"
                }`}
              >
                2
              </button>
            )}

            {/* Page 3 */}
            {totalPages >= 3 && (
              <button
                onClick={() => setCurrentPage(3)}
                className={`px-3 py-1 border rounded-none text-xs ${
                  currentPage === 3
                    ? "bg-[#f5a638] text-white border-[#f5a638] font-bold"
                    : "bg-white border-[#e5e0db] text-[#24140b] hover:bg-neutral-50"
                }`}
              >
                3
              </button>
            )}

            {/* Next button */}
            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage >= totalPages}
              className={`px-2.5 py-1 border border-[#e5e0db] rounded-none text-xs bg-white ${
                currentPage >= totalPages
                  ? "text-neutral-300 cursor-not-allowed"
                  : "text-[#24140b] hover:bg-neutral-50"
              }`}
            >
              &gt;
            </button>
          </div>
        </div>
      </div>

      {/* ============================================================== */}
      {/* 4. MODAL DETAIL TRANSAKSI (Gambar 1, 2, 3)                     */}
      {/* ============================================================== */}
      {selectedTransaction && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="bg-white border border-[#e5e0db] rounded-none max-w-lg w-full shadow-2xl p-6 relative animate-in fade-in zoom-in-95 duration-150 max-h-[90vh] overflow-y-auto">
            {/* Close Button */}
            <button
              onClick={() => setSelectedTransaction(null)}
              className="absolute top-5 right-5 text-neutral-400 hover:text-neutral-700"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            {/* Header: Detail Transaksi ORD-XXXX */}
            <div className="flex items-center gap-2">
              <h3 className="text-base font-bold text-[#24140b] tracking-tight">
                Detail Transaksi
              </h3>
              <span className="text-sm font-bold text-[#24140b]">
                {selectedTransaction.id}
              </span>
            </div>

            {/* Key-Value Details */}
            <div className="mt-4 divide-y divide-[#f0ece7] text-xs">
              {/* Midtrans transaction ID */}
              <div className="py-2 flex items-center justify-between">
                <span className="text-[#5e544d]">Midtrans transaction ID</span>
                <span className="font-mono text-[#24140b] text-[11px]">
                  {selectedTransaction.midtransId}
                </span>
              </div>

              {/* Partner */}
              <div className="py-2 flex items-center justify-between">
                <span className="text-[#5e544d]">Partner</span>
                <span className="text-[#24140b]">
                  {selectedTransaction.partner} - {selectedTransaction.partnerEmail}
                </span>
              </div>

              {/* Item */}
              <div className="py-2 flex items-center justify-between">
                <span className="text-[#5e544d]">Item</span>
                <span className="text-[#24140b]">{selectedTransaction.item}</span>
              </div>

              {/* Nominal */}
              <div className="py-2 flex items-center justify-between">
                <span className="text-[#5e544d]">Nominal</span>
                <span className="font-bold text-[#24140b]">
                  {selectedTransaction.nominalFormatted}
                </span>
              </div>

              {/* Metode */}
              <div className="py-2 flex items-center justify-between">
                <span className="text-[#5e544d]">Metode</span>
                <span className="text-[#24140b]">{selectedTransaction.metode}</span>
              </div>

              {/* Nomor VA (if exists) */}
              {selectedTransaction.nomorVa && (
                <div className="py-2 flex items-center justify-between">
                  <span className="text-[#5e544d]">Nomor VA</span>
                  <span className="font-bold text-[#24140b]">
                    {selectedTransaction.nomorVa}
                  </span>
                </div>
              )}

              {/* Waktu transaksi */}
              <div className="py-2 flex items-center justify-between">
                <span className="text-[#5e544d]">Waktu transaksi</span>
                <span className="text-[#24140b]">{selectedTransaction.waktu}</span>
              </div>

              {/* Waktu pembayaran (if settlement) */}
              {selectedTransaction.waktuPembayaran && (
                <div className="py-2 flex items-center justify-between">
                  <span className="text-[#5e544d]">Waktu pembayaran</span>
                  <span className="text-[#24140b]">
                    {selectedTransaction.waktuPembayaran}
                  </span>
                </div>
              )}

              {/* Batas pembayaran (if pending) */}
              {selectedTransaction.batasPembayaran && (
                <div className="py-2 flex items-center justify-between">
                  <span className="text-[#5e544d]">Batas pembayaran</span>
                  <span className="text-[#24140b]">
                    {selectedTransaction.batasPembayaran}
                  </span>
                </div>
              )}

              {/* Fraud status (if exists) */}
              {selectedTransaction.fraudStatus && (
                <div className="py-2 flex items-center justify-between">
                  <span className="text-[#5e544d]">Fraud status</span>
                  <span className="text-[#24140b]">
                    {selectedTransaction.fraudStatus}
                  </span>
                </div>
              )}

              {/* Alasan (if deny) */}
              {selectedTransaction.alasan && (
                <div className="py-2 flex items-center justify-between">
                  <span className="text-[#5e544d]">Alasan</span>
                  <span className="text-[#24140b]">{selectedTransaction.alasan}</span>
                </div>
              )}

              {/* Nomor invoice / receipt (if settlement) */}
              {selectedTransaction.invoiceReceiptNumber && (
                <div className="py-2 flex items-center justify-between">
                  <span className="text-[#5e544d]">Nomor invoice / receipt</span>
                  <span className="text-[#24140b] font-mono text-[11px]">
                    {selectedTransaction.invoiceReceiptNumber}
                  </span>
                </div>
              )}

              {/* Status Midtrans */}
              <div className="py-2 flex items-center justify-between">
                <span className="text-[#5e544d]">Status Midtrans</span>
                <div>
                  {selectedTransaction.status === "settlement" && (
                    <span className="px-3 py-0.5 rounded-full text-xs font-semibold bg-[#dcfce7] text-[#15803d]">
                      settlement
                    </span>
                  )}
                  {selectedTransaction.status === "pending" && (
                    <span className="px-3 py-0.5 rounded-full text-xs font-semibold bg-[#fef3c7] text-[#b45309]">
                      pending
                    </span>
                  )}
                  {selectedTransaction.status === "deny" && (
                    <span className="px-3 py-0.5 rounded-full text-xs font-semibold bg-[#fee2e2] text-[#b91c1c]">
                      deny
                    </span>
                  )}
                  {selectedTransaction.status === "expire" && (
                    <span className="px-3 py-0.5 rounded-full text-xs font-semibold bg-[#f5f5f4] text-[#78716c]">
                      expire
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Riwayat Notifikasi Midtrans Sub-section */}
            <div className="mt-4 pt-3 border-t border-[#f0ece7]">
              <h4 className="font-bold text-xs text-[#24140b] mb-2.5">
                Riwayat notifikasi Midtrans
              </h4>
              <div className="space-y-2">
                {selectedTransaction.riwayatNotifikasi.map((notif, idx) => (
                  <div key={idx} className="flex items-start gap-2 text-xs">
                    <span
                      className={`w-2 h-2 rounded-full mt-1 shrink-0 ${
                        notif.dot === "orange"
                          ? "bg-[#f5a638]"
                          : notif.dot === "green"
                          ? "bg-[#16a34a]"
                          : notif.dot === "red"
                          ? "bg-[#dc2626]"
                          : "bg-[#78716c]"
                      }`}
                    />
                    <div className="flex items-baseline gap-3">
                      <span className="font-bold text-[#24140b] shrink-0">
                        {notif.time}
                      </span>
                      <span className="text-[#5e544d]">{notif.text}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Modal Actions */}
            <div className="mt-6 flex items-center justify-between gap-2.5 pt-3 border-t border-[#f0ece7]">
              {/* Left Button: Cetak / Simpan PDF */}
              <button
                onClick={() => window.print()}
                className="px-4 py-2 bg-white border border-[#e5e0db] text-[#24140b] text-xs font-semibold rounded-none hover:bg-neutral-50 transition-colors"
              >
                Cetak / Simpan PDF
              </button>

              {/* Right Buttons: Sinkronkan status, Tutup */}
              <div className="flex items-center gap-2">
                {/* 
                  Per Gambar 1 (pending): button is solid dark brown/black.
                  Per Gambar 2 & 3 (deny & settlement): button is white with border.
                */}
                <button
                  onClick={() => handleSync(selectedTransaction.id)}
                  className={`px-4 py-2 text-xs font-semibold rounded-none transition-colors ${
                    selectedTransaction.status === "pending"
                      ? "bg-[#2b1810] text-white hover:bg-black"
                      : "bg-white border border-[#e5e0db] text-[#24140b] hover:bg-neutral-50"
                  }`}
                >
                  Sinkronkan status
                </button>

                <button
                  onClick={() => setSelectedTransaction(null)}
                  className="px-5 py-2 bg-white border border-[#e5e0db] text-[#24140b] text-xs font-semibold rounded-none hover:bg-neutral-50 transition-colors"
                >
                  Tutup
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function AdminTransactionsPage() {
  return (
    <Suspense
      fallback={
        <div className="p-8 text-center text-xs text-neutral-500">
          Memuat monitoring transaksi...
        </div>
      }
    >
      <AdminTransactionsContent />
    </Suspense>
  );
}
