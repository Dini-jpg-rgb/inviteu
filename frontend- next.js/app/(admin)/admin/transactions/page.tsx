"use client";

import React, { useState, useEffect, useMemo, useCallback, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { showAppToast } from "@/components/ui/GlobalToast";
import {
  AdminTransactionDTO,
  listAdminTransactionsApi,
  getAdminTransactionByIdApi,
  exportAdminTransactionsCsvApi,
  formatIDR,
  formatDateTimeID,
  toISODateLocal,
  mapAdminApiError,
} from "@/lib/admin-api";

type UiMidtransStatus = "settlement" | "pending" | "deny" | "expire";

interface UiTransactionRow {
  numericId: number;
  orderNumber: string;
  invoiceNumber: string | null;
  partner: string;
  partnerEmail: string;
  item: string;
  itemType: "Package" | "Add-on" | "Lainnya";
  nominal: number;
  nominalFormatted: string;
  metode: string;
  waktu: string;
  waktuPembayaran: string | null;
  status: UiMidtransStatus;
  rawStatus: string;
  paymentNumber: string;
  paymentProvider: string | null;
  riwayatNotifikasi: {
    dot: "orange" | "green" | "red" | "gray";
    time: string;
    text: string;
  }[];
  raw: AdminTransactionDTO;
}

function mapBackendStatusToUi(status: string): UiMidtransStatus {
  const s = status.toLowerCase();
  if (s === "paid") return "settlement";
  if (s === "pending") return "pending";
  if (s === "expired") return "expire";
  return "deny";
}

function mapUiStatusToBackendQuery(statusFilter: string): string | undefined {
  if (statusFilter === "settlement") return "paid";
  if (statusFilter === "pending") return "pending";
  if (statusFilter === "deny") return "failed";
  if (statusFilter === "expire") return "expired";
  return undefined;
}

function mapUiTypeToBackendQuery(typeFilter: string): string | undefined {
  if (typeFilter === "package") return "package";
  if (typeFilter === "add-on") return "addon";
  return undefined;
}

function formatPaymentMethod(tx: AdminTransactionDTO): string {
  const method = tx.payment?.payment_method?.trim();
  const provider = tx.payment?.payment_provider?.trim();
  if (!method && !provider) return "-";
  const normalized = (method || "").toLowerCase();
  if (!normalized || normalized === "other") {
    const rawStatus = (tx.payment?.status || tx.status || "").toLowerCase();
    return rawStatus === "pending" ? "Belum dipilih" : "-";
  }
  if (normalized === "qris") return "QRIS";
  if (normalized === "gopay") return "GoPay";
  if (normalized === "shopeepay") return "ShopeePay";
  if (normalized === "dana") return "DANA";
  if (normalized === "ovo") return "OVO";
  if (normalized === "e_wallet" || normalized === "ewallet") return "E-Wallet";
  if (
    normalized === "bank_transfer" ||
    normalized === "virtual_account" ||
    normalized === "va" ||
    normalized === "echannel" ||
    normalized === "permata" ||
    normalized.endsWith("_va")
  ) {
    return "Virtual Account";
  }
  if (normalized === "credit_card") return "Kartu Kredit";
  if (normalized === "cstore" || normalized === "indomaret" || normalized === "alfamart") {
    return "Minimarket";
  }
  if (normalized === "manual") return "Manual";
  return method || "-";
}

function mapDtoToUiRow(tx: AdminTransactionDTO): UiTransactionRow {
  const items = tx.items || [];
  const primaryItem = items[0];
  const itemSummary =
    items.length === 0
      ? "-"
      : items.length === 1
      ? primaryItem.item_name
      : `${primaryItem.item_name} (+${items.length - 1} lainnya)`;

  const hasPackage = items.some((i) => i.item_type === "package");
  const hasAddon = items.some((i) => i.item_type === "addon");
  const itemType: UiTransactionRow["itemType"] = hasPackage
    ? "Package"
    : hasAddon
    ? "Add-on"
    : "Lainnya";

  const uiStatus = mapBackendStatusToUi(tx.status);

  const notifications: UiTransactionRow["riwayatNotifikasi"] = [
    {
      dot: "orange",
      time: formatDateTimeID(tx.created_at),
      text: `Order ${tx.order_number} dibuat oleh ${tx.partner?.name || "Partner"}`,
    },
  ];

  if (tx.payment?.paid_at) {
    notifications.unshift({
      dot: "green",
      time: formatDateTimeID(tx.payment.paid_at),
      text: `Pembayaran berhasil (${formatPaymentMethod(tx)}) · status paid`,
    });
  } else if (uiStatus === "settlement") {
    notifications.unshift({
      dot: "green",
      time: formatDateTimeID(tx.updated_at),
      text: "Pembayaran terkonfirmasi berhasil (settlement)",
    });
  } else if (uiStatus === "deny") {
    notifications.unshift({
      dot: "red",
      time: formatDateTimeID(tx.updated_at),
      text: `Transaksi tidak berhasil (${tx.status})`,
    });
  } else if (uiStatus === "expire") {
    notifications.unshift({
      dot: "gray",
      time: formatDateTimeID(tx.updated_at),
      text: "Batas waktu pembayaran berakhir (expired)",
    });
  }

  return {
    numericId: tx.id,
    orderNumber: tx.order_number,
    invoiceNumber: tx.invoice_number,
    partner: tx.partner?.name || "Partner",
    partnerEmail: tx.partner?.email || "-",
    item: itemSummary,
    itemType,
    nominal: Number(tx.total) || 0,
    nominalFormatted: formatIDR(tx.total),
    metode: formatPaymentMethod(tx),
    waktu: formatDateTimeID(tx.created_at),
    waktuPembayaran: tx.payment?.paid_at ? formatDateTimeID(tx.payment.paid_at) : null,
    status: uiStatus,
    rawStatus: tx.status,
    paymentNumber: tx.payment?.payment_number || "-",
    paymentProvider: tx.payment?.payment_provider || null,
    riwayatNotifikasi: notifications,
    raw: tx,
  };
}

function getDateFilterBounds(timeFilter: string): {
  start_date?: string;
  end_date?: string;
} {
  if (timeFilter === "all") return {};
  const today = new Date();
  const end_date = toISODateLocal(today);
  if (timeFilter === "today") {
    return { start_date: end_date, end_date };
  }
  if (timeFilter === "7_days") {
    const start = new Date(today);
    start.setDate(start.getDate() - 6);
    return { start_date: toISODateLocal(start), end_date };
  }
  // 30_days
  const start = new Date(today);
  start.setDate(start.getDate() - 29);
  return { start_date: toISODateLocal(start), end_date };
}

function formatCurrentClock(): string {
  const now = new Date();
  return `${String(now.getHours()).padStart(2, "0")}.${String(
    now.getMinutes()
  ).padStart(2, "0")}`;
}

function AdminTransactionsContent() {
  const searchParams = useSearchParams();
  const targetId = searchParams.get("id") || searchParams.get("order");

  const [transactions, setTransactions] = useState<UiTransactionRow[]>([]);
  const [summaryCounts, setSummaryCounts] = useState({
    total: 0,
    settlement: 0,
    pending: 0,
    failed: 0,
  });
  const [selectedTransaction, setSelectedTransaction] =
    useState<UiTransactionRow | null>(null);
  const [loadingDetail, setLoadingDetail] = useState(false);

  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);

  // Filters
  const [typeFilter, setTypeFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [methodFilter, setMethodFilter] = useState("all");
  const [timeFilter, setTimeFilter] = useState("all");
  const [topSearch, setTopSearch] = useState("");
  const [lastSyncTime, setLastSyncTime] = useState("--.--");

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const loadTransactions = useCallback(
    async (silent = false) => {
      if (!silent) setLoading(true);
      setErrorMsg(null);
      try {
        const { start_date, end_date } = getDateFilterBounds(timeFilter);
        const res = await listAdminTransactionsApi({
          page: 1,
          limit: 100,
          status: mapUiStatusToBackendQuery(statusFilter),
          item_type: mapUiTypeToBackendQuery(typeFilter),
          start_date,
          end_date,
          search: topSearch.trim() || undefined,
        });

        const mapped = res.transactions.map(mapDtoToUiRow);
        setTransactions(mapped);
        setSummaryCounts({
          total: res.summary.total_matching,
          settlement: res.summary.paid_count,
          pending: res.summary.pending_count,
          failed: res.summary.failed_or_expired_count,
        });
        setLastSyncTime(formatCurrentClock());
      } catch (err) {
        setErrorMsg(
          mapAdminApiError(err, "Gagal memuat data transaksi dari server.")
        );
      } finally {
        if (!silent) setLoading(false);
      }
    },
    [statusFilter, typeFilter, timeFilter, topSearch]
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadTransactions(false);
    }, 150);
    return () => clearTimeout(timer);
  }, [loadTransactions]);

  // Open detail modal automatically if ?id= or ?order= query param is present
  useEffect(() => {
    if (!targetId || transactions.length === 0) return;
    const found = transactions.find(
      (t) =>
        String(t.numericId) === targetId ||
        t.orderNumber.toLowerCase() === targetId.toLowerCase()
    );
    if (found) {
      setSelectedTransaction(found);
    }
  }, [targetId, transactions]);

  // Client-side payment method filter (backend filters status/type/date/search)
  const filteredList = useMemo(() => {
    if (methodFilter === "all") return transactions;
    return transactions.filter((trx) => {
      const lowerMethod = trx.metode.toLowerCase();
      if (methodFilter === "va") return lowerMethod.includes("virtual account") || lowerMethod.includes("va");
      if (methodFilter === "qris") return lowerMethod.includes("qris");
      if (methodFilter === "gopay") {
        return (
          lowerMethod.includes("gopay") ||
          lowerMethod.includes("e-wallet") ||
          lowerMethod.includes("shopeepay") ||
          lowerMethod.includes("dana") ||
          lowerMethod.includes("ovo")
        );
      }
      if (methodFilter === "cc") return lowerMethod.includes("kartu") || lowerMethod.includes("credit");
      if (methodFilter === "midtrans") {
        return (
          lowerMethod.includes("belum dipilih") ||
          lowerMethod.includes("lainnya") ||
          lowerMethod === "-"
        );
      }
      return true;
    });
  }, [transactions, methodFilter]);

  useEffect(() => {
    setCurrentPage(1);
  }, [typeFilter, statusFilter, methodFilter, timeFilter, topSearch]);

  const totalItems = filteredList.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / itemsPerPage));
  const startIndex = (currentPage - 1) * itemsPerPage;
  const displayedItems = filteredList.slice(startIndex, startIndex + itemsPerPage);
  const startNumber = totalItems > 0 ? startIndex + 1 : 0;
  const endNumber = Math.min(startIndex + itemsPerPage, totalItems);

  const openDetailModal = async (row: UiTransactionRow) => {
    setSelectedTransaction(row);
    setLoadingDetail(true);
    try {
      const fresh = await getAdminTransactionByIdApi(row.numericId);
      setSelectedTransaction(mapDtoToUiRow(fresh));
    } catch {
      // Keep row snapshot if detail fetch fails
    } finally {
      setLoadingDetail(false);
    }
  };

  const handleSync = async (numericId?: number, orderNumber?: string) => {
    if (isSyncing) return;
    setIsSyncing(true);
    try {
      if (numericId) {
        const fresh = await getAdminTransactionByIdApi(numericId);
        const mapped = mapDtoToUiRow(fresh);
        setSelectedTransaction(mapped);
        await loadTransactions(true);
        showAppToast({
          title: `Status transaksi ${orderNumber || mapped.orderNumber} diperbarui`,
          subtitle: `Tersinkron dengan server · ${formatCurrentClock()}`,
          variant: "success",
        });
      } else {
        await loadTransactions(true);
        showAppToast({
          title: "Semua status transaksi berhasil disinkronkan",
          subtitle: `Data terbaru dari server · ${formatCurrentClock()}`,
          variant: "success",
        });
      }
    } catch (err) {
      showAppToast({
        title: "Gagal menyinkronkan status transaksi",
        subtitle: mapAdminApiError(err, "Periksa koneksi ke server."),
        variant: "danger",
      });
    } finally {
      setIsSyncing(false);
    }
  };

  const handleExport = async () => {
    if (isExporting) return;
    setIsExporting(true);
    try {
      const { start_date, end_date } = getDateFilterBounds(timeFilter);
      const todayISO = toISODateLocal(new Date());
      await exportAdminTransactionsCsvApi(
        {
          status: mapUiStatusToBackendQuery(statusFilter),
          item_type: mapUiTypeToBackendQuery(typeFilter),
          start_date,
          end_date,
          search: topSearch.trim() || undefined,
        },
        `inviteu-transactions-${todayISO}.csv`
      );
      showAppToast({
        title: "Data transaksi berhasil diunduh",
        subtitle: "File CSV langsung dari backend siap dibuka di Excel / Sheets",
        variant: "success",
      });
    } catch (err) {
      showAppToast({
        title: "Gagal mengexport CSV transaksi",
        subtitle: mapAdminApiError(err, "Terjadi kesalahan saat mengunduh berkas CSV."),
        variant: "danger",
      });
    } finally {
      setIsExporting(false);
    }
  };

  const pageNumbers = useMemo(() => {
    const pages: number[] = [];
    const startP = Math.max(1, currentPage - 1);
    const endP = Math.min(totalPages, startP + 2);
    for (let p = startP; p <= endP; p++) {
      pages.push(p);
    }
    return pages;
  }, [currentPage, totalPages]);

  return (
    <div className="space-y-4 max-w-[1400px] mx-auto select-none pb-12 text-[#24140b]">
      {/* ============================================================== */}
      {/* 1. TOP HEADER                                                  */}
      {/* ============================================================== */}
      <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-3 pt-0.5 pb-0.5">
        <div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#24140b] tracking-tight">
              Transaction Monitoring
            </h1>
          </div>
          <p className="text-xs text-[#8c827a] mt-1">
            Pantau pembayaran package dan add-on yang diproses lewat Midtrans.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap justify-start lg:justify-end">
          <button
            type="button"
            disabled={isExporting}
            onClick={() => void handleExport()}
            className="px-3.5 py-1.5 bg-white border border-[#e5e0db] text-[#24140b] text-xs font-semibold rounded-none hover:bg-neutral-50 transition-colors shrink-0 cursor-pointer disabled:opacity-50"
          >
            {isExporting ? "Mengunduh..." : "Export"}
          </button>

          <button
            type="button"
            disabled={isSyncing}
            onClick={() => void handleSync()}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-[#e5e0db] text-[#24140b] text-xs font-semibold rounded-none hover:bg-neutral-50 transition-colors shrink-0 cursor-pointer disabled:opacity-50"
          >
            <svg
              className={`w-3.5 h-3.5 text-[#5e544d] ${isSyncing ? "animate-spin" : ""}`}
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
              />
            </svg>
            <span>{isSyncing ? "Menyinkronkan..." : "Sinkronkan status"}</span>
          </button>

          <div className="relative shrink-0">
            <input
              type="text"
              placeholder="Cari order atau partner"
              value={topSearch}
              onChange={(e) => setTopSearch(e.target.value)}
              className="w-44 sm:w-56 px-3 py-1.5 pr-8 border border-[#e5e0db] rounded-none bg-white text-xs text-[#24140b] placeholder:text-[#8c827a] focus:outline-none focus:border-[#f5a638]"
            />
            <svg
              className="w-3.5 h-3.5 text-[#8c827a] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
          </div>
        </div>
      </div>

      {/* Error Banner */}
      {errorMsg && (
        <div className="bg-[#fef2f2] border border-[#fecaca] rounded-none px-4 py-3 flex items-center justify-between gap-3 text-xs text-[#991b1b]">
          <span>{errorMsg}</span>
          <button
            type="button"
            onClick={() => void loadTransactions(false)}
            className="bg-white border border-[#fecaca] px-3 py-1 font-bold text-[#991b1b] hover:bg-[#fee2e2] rounded-none cursor-pointer shrink-0"
          >
            Coba lagi
          </button>
        </div>
      )}

      {/* ============================================================== */}
      {/* 2. 4 METRIC CARDS                                              */}
      {/* ============================================================== */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="bg-white border border-[#e5e0db] rounded-none p-4">
          <p className="text-xs text-[#5e544d] font-normal">Total transaksi</p>
          <p className="text-2xl sm:text-3xl font-extrabold text-[#24140b] mt-1 tracking-tight">
            {loading ? "..." : summaryCounts.total}
          </p>
        </div>

        <div className="bg-white border border-[#e5e0db] rounded-none p-4">
          <p className="text-xs text-[#5e544d] font-normal">
            Berhasil (settlement)
          </p>
          <p className="text-2xl sm:text-3xl font-extrabold text-[#24140b] mt-1 tracking-tight">
            {loading ? "..." : summaryCounts.settlement}
          </p>
        </div>

        <div className="bg-white border border-[#e5e0db] rounded-none p-4">
          <p className="text-xs text-[#5e544d] font-normal">Menunggu (pending)</p>
          <p className="text-2xl sm:text-3xl font-extrabold text-[#24140b] mt-1 tracking-tight">
            {loading ? "..." : summaryCounts.pending}
          </p>
        </div>

        <div className="bg-white border border-[#e5e0db] rounded-none p-4">
          <p className="text-xs text-[#5e544d] font-normal">Tidak berhasil</p>
          <p className="text-2xl sm:text-3xl font-extrabold text-[#24140b] mt-1 tracking-tight">
            {loading ? "..." : summaryCounts.failed}
          </p>
        </div>
      </div>

      {/* ============================================================== */}
      {/* 3. TABLE CONTAINER                                             */}
      {/* ============================================================== */}
      <div className="bg-white border border-[#e5e0db] rounded-none">
        {/* A. FILTER ROW */}
        <div className="p-4 flex flex-wrap items-center justify-between gap-3 border-b border-[#f0ece7]">
          <div className="flex flex-wrap items-center gap-3">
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
              <svg
                className="w-3.5 h-3.5 text-[#5e544d] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </div>

            <div className="relative min-w-[130px]">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full appearance-none px-3 py-2 pr-8 border border-[#e5e0db] rounded-none bg-white text-xs text-[#24140b] focus:outline-none focus:border-[#f5a638] cursor-pointer"
              >
                <option value="all">Semua status</option>
                <option value="settlement">Berhasil (settlement)</option>
                <option value="pending">Menunggu (pending)</option>
                <option value="deny">Ditolak (failed)</option>
                <option value="expire">Kedaluwarsa (expired)</option>
              </select>
              <svg
                className="w-3.5 h-3.5 text-[#5e544d] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </div>

            <div className="relative min-w-[130px]">
              <select
                value={methodFilter}
                onChange={(e) => setMethodFilter(e.target.value)}
                className="w-full appearance-none px-3 py-2 pr-8 border border-[#e5e0db] rounded-none bg-white text-xs text-[#24140b] focus:outline-none focus:border-[#f5a638] cursor-pointer"
              >
                <option value="all">Semua metode</option>
                <option value="va">Virtual Account</option>
                <option value="qris">QRIS</option>
                <option value="gopay">GoPay / E-Wallet</option>
                <option value="cc">Kartu kredit</option>
                <option value="midtrans">Belum dipilih / Lainnya</option>
              </select>
              <svg
                className="w-3.5 h-3.5 text-[#5e544d] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </div>

            <div className="relative min-w-[130px]">
              <select
                value={timeFilter}
                onChange={(e) => setTimeFilter(e.target.value)}
                className="w-full appearance-none px-3 py-2 pr-8 border border-[#e5e0db] rounded-none bg-white text-xs text-[#24140b] focus:outline-none focus:border-[#f5a638] cursor-pointer"
              >
                <option value="all">Semua waktu</option>
                <option value="30_days">30 hari terakhir</option>
                <option value="7_days">7 hari terakhir</option>
                <option value="today">Hari ini</option>
              </select>
              <svg
                className="w-3.5 h-3.5 text-[#5e544d] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </div>
          </div>

          <div className="flex items-center gap-1.5 text-xs text-[#5e544d]">
            <span className="w-2 h-2 bg-neutral-900 rounded-none inline-block" />
            <span>Sinkron terakhir {lastSyncTime}</span>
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
              {loading ? (
                <tr>
                  <td colSpan={8} className="px-4 py-12 text-center text-xs text-[#8c827a]">
                    Memuat transaksi dari server...
                  </td>
                </tr>
              ) : displayedItems.length === 0 ? (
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
                      key={trx.numericId}
                      className="hover:bg-[#faf8f5] transition-colors"
                    >
                      <td className="px-4 py-3.5 font-bold text-xs text-[#24140b]">
                        {trx.orderNumber}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-[#24140b]">
                        {trx.partner}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-[#24140b]">
                        {trx.item}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-[#24140b]">
                        {trx.nominalFormatted}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-[#24140b]">
                        {trx.metode}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-[#24140b]">
                        {trx.waktu}
                      </td>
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
                              {trx.rawStatus}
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
                      <td className="px-4 py-3.5 text-center">
                        <button
                          type="button"
                          onClick={() => void openDetailModal(trx)}
                          className="px-5 py-1 bg-white border border-[#e5e0db] text-[#24140b] text-xs font-semibold rounded-none hover:bg-neutral-50 transition-colors cursor-pointer"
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
            Menampilkan {totalItems === 0 ? "0" : `${startNumber}-${endNumber}`} dari{" "}
            {totalItems}
          </p>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage <= 1}
              className={`px-2.5 py-1 border border-[#e5e0db] rounded-none text-xs bg-white ${
                currentPage <= 1
                  ? "text-neutral-300 cursor-not-allowed"
                  : "text-[#24140b] hover:bg-neutral-50 cursor-pointer"
              }`}
            >
              &lt;
            </button>

            {pageNumbers.map((pageNum) => (
              <button
                key={pageNum}
                type="button"
                onClick={() => setCurrentPage(pageNum)}
                className={`px-3 py-1 border rounded-none text-xs cursor-pointer ${
                  currentPage === pageNum
                    ? "bg-[#f5a638] text-white border-[#f5a638] font-bold"
                    : "bg-white border-[#e5e0db] text-[#24140b] hover:bg-neutral-50"
                }`}
              >
                {pageNum}
              </button>
            ))}

            <button
              type="button"
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage >= totalPages}
              className={`px-2.5 py-1 border border-[#e5e0db] rounded-none text-xs bg-white ${
                currentPage >= totalPages
                  ? "text-neutral-300 cursor-not-allowed"
                  : "text-[#24140b] hover:bg-neutral-50 cursor-pointer"
              }`}
            >
              &gt;
            </button>
          </div>
        </div>
      </div>

      {/* ============================================================== */}
      {/* 4. MODAL DETAIL TRANSAKSI                                      */}
      {/* ============================================================== */}
      {selectedTransaction && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="bg-white border border-[#e5e0db] rounded-none max-w-lg w-full shadow-2xl p-6 relative animate-in fade-in zoom-in-95 duration-150 max-h-[90vh] overflow-y-auto">
            <button
              type="button"
              onClick={() => setSelectedTransaction(null)}
              className="absolute top-5 right-5 text-neutral-400 hover:text-neutral-700 cursor-pointer"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            <div className="flex items-center gap-2">
              <h3 className="text-base font-bold text-[#24140b] tracking-tight">
                Detail Transaksi
              </h3>
              <span className="text-sm font-bold text-[#24140b]">
                {selectedTransaction.orderNumber}
              </span>
              {loadingDetail && (
                <span className="text-[10px] text-[#8c827a]">(memuat...)</span>
              )}
            </div>

            <div className="mt-4 divide-y divide-[#f0ece7] text-xs">
              <div className="py-2 flex items-center justify-between gap-4">
                <span className="text-[#5e544d]">Payment Number</span>
                <span className="font-mono text-[#24140b] text-[11px]">
                  {selectedTransaction.paymentNumber}
                </span>
              </div>

              <div className="py-2 flex items-center justify-between gap-4">
                <span className="text-[#5e544d]">Partner</span>
                <span className="text-[#24140b] text-right">
                  {selectedTransaction.partner} - {selectedTransaction.partnerEmail}
                </span>
              </div>

              <div className="py-2 flex items-center justify-between gap-4">
                <span className="text-[#5e544d]">Item</span>
                <span className="text-[#24140b] text-right">
                  {selectedTransaction.item}
                </span>
              </div>

              <div className="py-2 flex items-center justify-between gap-4">
                <span className="text-[#5e544d]">Nominal</span>
                <span className="font-bold text-[#24140b]">
                  {selectedTransaction.nominalFormatted}
                </span>
              </div>

              <div className="py-2 flex items-center justify-between gap-4">
                <span className="text-[#5e544d]">Metode</span>
                <span className="text-[#24140b]">
                  {selectedTransaction.metode}
                </span>
              </div>

              <div className="py-2 flex items-center justify-between gap-4">
                <span className="text-[#5e544d]">Waktu transaksi</span>
                <span className="text-[#24140b]">{selectedTransaction.waktu}</span>
              </div>

              {selectedTransaction.waktuPembayaran && (
                <div className="py-2 flex items-center justify-between gap-4">
                  <span className="text-[#5e544d]">Waktu pembayaran</span>
                  <span className="text-[#24140b]">
                    {selectedTransaction.waktuPembayaran}
                  </span>
                </div>
              )}

              {selectedTransaction.invoiceNumber && (
                <div className="py-2 flex items-center justify-between gap-4">
                  <span className="text-[#5e544d]">Nomor invoice / receipt</span>
                  <span className="text-[#24140b] font-mono text-[11px]">
                    {selectedTransaction.invoiceNumber}
                  </span>
                </div>
              )}

              <div className="py-2 flex items-center justify-between gap-4">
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
                      {selectedTransaction.rawStatus}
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

            {/* Riwayat Notifikasi */}
            <div className="mt-4 pt-3 border-t border-[#f0ece7]">
              <h4 className="font-bold text-xs text-[#24140b] mb-2.5">
                Riwayat status transaksi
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
              <button
                type="button"
                onClick={() => window.print()}
                className="px-4 py-2 bg-white border border-[#e5e0db] text-[#24140b] text-xs font-semibold rounded-none hover:bg-neutral-50 transition-colors cursor-pointer"
              >
                Cetak / Simpan PDF
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={isSyncing}
                  onClick={() =>
                    void handleSync(
                      selectedTransaction.numericId,
                      selectedTransaction.orderNumber
                    )
                  }
                  className={`px-4 py-2 text-xs font-semibold rounded-none transition-colors cursor-pointer disabled:opacity-50 ${
                    selectedTransaction.status === "pending"
                      ? "bg-[#2b1810] text-white hover:bg-black"
                      : "bg-white border border-[#e5e0db] text-[#24140b] hover:bg-neutral-50"
                  }`}
                >
                  {isSyncing ? "Menyinkronkan..." : "Sinkronkan status"}
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedTransaction(null)}
                  className="px-5 py-2 bg-white border border-[#e5e0db] text-[#24140b] text-xs font-semibold rounded-none hover:bg-neutral-50 transition-colors cursor-pointer"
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
