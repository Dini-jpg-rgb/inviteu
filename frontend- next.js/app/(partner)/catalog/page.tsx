"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { usePartner } from "@/context/PartnerContext";
import { showAppToast } from "@/components/ui/GlobalToast";
import { formatDateTimeID, formatIDR } from "@/lib/admin-api";
import { ApiError } from "@/lib/api-client";
import {
  buildClientWhatsAppUrl,
  buildPartnerCatalogShareUrl,
  ClientCatalogOrderDTO,
  ClientCatalogOrderStatus,
  listPartnerCatalogOrdersApi,
  listPartnerCatalogsApi,
  PartnerCatalogDTO,
  resolveCatalogFlyerUrl,
  updatePartnerCatalogOrderStatusApi,
} from "@/lib/catalog-api";
import { slugifyPartnerSubdomain } from "@/lib/catalog-storage";

function formatEventDateID(iso: string): string {
  if (!iso) return "-";
  const dateOnlyMatch = iso.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  const d = dateOnlyMatch
    ? new Date(
        Number(dateOnlyMatch[1]),
        Number(dateOnlyMatch[2]) - 1,
        Number(dateOnlyMatch[3])
      )
    : new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function getPartnerFlyerSrc(cat: Pick<PartnerCatalogDTO, "flyer_url" | "updated_at">): string {
  const base = resolveCatalogFlyerUrl(cat.flyer_url);
  if (!base) return "";
  if (base.startsWith("data:") || base.startsWith("blob:")) return base;
  const sep = base.includes("?") ? "&" : "?";
  const version = cat.updated_at ? encodeURIComponent(cat.updated_at) : "";
  return version ? `${base}${sep}v=${version}` : base;
}

const ORDER_STATUS_OPTIONS: Array<{
  value: ClientCatalogOrderStatus;
  labelID: string;
  labelEN: string;
  badgeClass: string;
}> = [
  {
    value: "new",
    labelID: "Baru",
    labelEN: "New",
    badgeClass: "bg-[#eff6ff] text-[#1d4ed8] border-[#bfdbfe]",
  },
  {
    value: "contacted",
    labelID: "Dihubungi",
    labelEN: "Contacted",
    badgeClass: "bg-[#f5f3ff] text-[#6d28d9] border-[#ddd6fe]",
  },
  {
    value: "in_progress",
    labelID: "Diproses",
    labelEN: "In Progress",
    badgeClass: "bg-[#fef3c7] text-[#92400e] border-[#fde68a]",
  },
  {
    value: "completed",
    labelID: "Selesai",
    labelEN: "Completed",
    badgeClass: "bg-[#ecfdf5] text-[#15803d] border-[#bbf7d0]",
  },
  {
    value: "cancelled",
    labelID: "Dibatalkan",
    labelEN: "Cancelled",
    badgeClass: "bg-[#fef2f2] text-[#b91c1c] border-[#fecaca]",
  },
];

function getStatusBadgeClass(status: string): string {
  const found = ORDER_STATUS_OPTIONS.find((opt) => opt.value === status);
  return found?.badgeClass || "bg-[#eff6ff] text-[#1d4ed8] border-[#bfdbfe]";
}

function getStatusLabel(status: string, isEn: boolean): string {
  const found = ORDER_STATUS_OPTIONS.find((opt) => opt.value === status);
  if (!found) return status;
  return isEn ? found.labelEN : found.labelID;
}

export default function PartnerCatalogPage() {
  const { user } = useAuth();
  const { activePackage, lang, setLang } = usePartner();
  const isEn = lang === "EN";

  const [catalogs, setCatalogs] = useState<PartnerCatalogDTO[]>([]);
  const [orders, setOrders] = useState<ClientCatalogOrderDTO[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [updatingOrderId, setUpdatingOrderId] = useState<number | null>(null);

  const [activeTab, setActiveTab] = useState<"catalog" | "orders">("catalog");
  const [orderSearch, setOrderSearch] = useState("");
  const [orderStatusFilter, setOrderStatusFilter] = useState<
    "all" | ClientCatalogOrderStatus
  >("all");

  const [copiedId, setCopiedId] = useState<number | null>(null);
  const [previewCatalog, setPreviewCatalog] = useState<PartnerCatalogDTO | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<ClientCatalogOrderDTO | null>(null);

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const [catalogList, ordersRes] = await Promise.all([
        listPartnerCatalogsApi(),
        listPartnerCatalogOrdersApi({ limit: 100 }),
      ]);
      setCatalogs(catalogList);
      setOrders(ordersRes.orders || []);
    } catch (err) {
      const message =
        err instanceof ApiError
          ? err.message
          : isEn
          ? "Failed to load catalog data from server."
          : "Gagal memuat data katalog dari server.";
      setLoadError(message);
    } finally {
      setIsLoading(false);
    }
  }, [isEn]);

  useEffect(() => {
    void fetchData();
  }, [fetchData]);

  const partnerName = user?.name || "Partner InviteU";
  const partnerSubdomain = useMemo(
    () => slugifyPartnerSubdomain(partnerName),
    [partnerName]
  );

  const unlockedCatalogs = useMemo(
    () => catalogs.filter((c) => c.is_unlocked),
    [catalogs]
  );

  const hasPurchasedPackage = Boolean(activePackage) || unlockedCatalogs.length > 0;

  const filteredOrders = useMemo(() => {
    const q = orderSearch.trim().toLowerCase();
    return orders.filter((o) => {
      if (orderStatusFilter !== "all" && o.status !== orderStatusFilter) {
        return false;
      }
      if (!q) return true;
      return (
        o.order_code.toLowerCase().includes(q) ||
        o.client_name.toLowerCase().includes(q) ||
        o.client_contact.toLowerCase().includes(q) ||
        o.bride_name.toLowerCase().includes(q) ||
        o.groom_name.toLowerCase().includes(q) ||
        o.event_location.toLowerCase().includes(q) ||
        o.catalog_name.toLowerCase().includes(q) ||
        (o.template_name || "").toLowerCase().includes(q)
      );
    });
  }, [orders, orderSearch, orderStatusFilter]);

  const handleCopyLink = (cat: PartnerCatalogDTO) => {
    const url = buildPartnerCatalogShareUrl(cat.share_path);
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(url).catch(() => {});
    }
    setCopiedId(cat.id);
    window.setTimeout(() => {
      setCopiedId((prev) => (prev === cat.id ? null : prev));
    }, 2000);
    showAppToast({
      title: isEn ? "Catalog link copied" : "Link catalog berhasil disalin",
      subtitle: url,
      variant: "success",
    });
  };

  const handleShareWhatsApp = (cat: PartnerCatalogDTO) => {
    const url = buildPartnerCatalogShareUrl(cat.share_path);
    const text = isEn
      ? `Hi! View our digital invitation catalog "${cat.name}" (${cat.package_name}), pick your favorite template, and fill out your order form here:\n${url}`
      : `Halo! Silakan lihat katalog undangan digital "${cat.name}" (${cat.package_name}), pilih template favorit Anda, dan isi form pemesanan di sini:\n${url}`;
    window.open(
      `https://wa.me/?text=${encodeURIComponent(text)}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  const handleOrderStatusChange = async (
    orderId: number,
    nextStatus: ClientCatalogOrderStatus
  ) => {
    setUpdatingOrderId(orderId);
    try {
      await updatePartnerCatalogOrderStatusApi(orderId, nextStatus);
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status: nextStatus } : o))
      );
      if (selectedOrder?.id === orderId) {
        setSelectedOrder({ ...selectedOrder, status: nextStatus });
      }
      showAppToast({
        title: isEn ? "Order status updated" : "Status pesanan diperbarui",
        subtitle: getStatusLabel(nextStatus, isEn),
        variant: "success",
      });
    } catch (err) {
      const message =
        err instanceof ApiError
          ? err.message
          : isEn
          ? "Failed to update order status."
          : "Gagal memperbarui status pesanan.";
      showAppToast({
        title: isEn ? "Update failed" : "Gagal memperbarui status",
        subtitle: message,
        variant: "warning",
      });
    } finally {
      setUpdatingOrderId(null);
    }
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12 select-none text-[#24140b]">
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 pt-0.5">
        <div>
          <h1 className="font-serif text-2xl sm:text-[28px] font-bold text-[#24140b] tracking-tight leading-tight">
            Catalog
          </h1>
          <p className="text-xs text-[#7c6f65] font-normal mt-1">
            {isEn
              ? "Share your catalog link with clients and track incoming order submissions."
              : "Sebarkan link katalog sesuai package Anda dan pantau pesanan client yang masuk."}
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-center shrink-0">
          <button
            type="button"
            onClick={() => void fetchData()}
            disabled={isLoading}
            className="px-3 py-1.5 text-[11px] font-bold border border-[#e5dcd0] bg-white hover:bg-[#faf6f0] text-[#5e544d] rounded-[4px] transition-colors cursor-pointer disabled:opacity-60"
          >
            {isLoading ? (isEn ? "Syncing..." : "Memuat...") : isEn ? "Refresh" : "Muat Ulang"}
          </button>

          {/* Language Toggle: ID | EN */}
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
        </div>
      </div>

      {loadError && (
        <div className="bg-[#fef2f2] border border-[#fecaca] rounded-[4px] px-4 py-3 flex items-center justify-between gap-3 text-xs text-[#b91c1c]">
          <span>{loadError}</span>
          <button
            type="button"
            onClick={() => void fetchData()}
            className="px-3 py-1 font-bold border border-[#fecaca] bg-white hover:bg-[#fef2f2] text-[#b91c1c] rounded-[4px] cursor-pointer shrink-0"
          >
            {isEn ? "Retry" : "Coba Lagi"}
          </button>
        </div>
      )}

      {/* TABS: BAGIAN 1 (KATALOG) & BAGIAN 2 (PESANAN CLIENT) */}
      <div className="border-b border-[#e5dcd0] flex items-center gap-6">
        <button
          type="button"
          onClick={() => setActiveTab("catalog")}
          className={`pb-2.5 text-xs sm:text-sm font-bold transition-colors border-b-2 -mb-px flex items-center gap-2 cursor-pointer ${
            activeTab === "catalog"
              ? "border-[#3b2111] text-[#24140b]"
              : "border-transparent text-[#8c827a] hover:text-[#24140b]"
          }`}
        >
          <span>{isEn ? "Catalog & Share Link" : "Katalog & Bagikan Link"}</span>
          <span
            className={`px-1.5 py-0.5 rounded-[4px] text-[10px] font-bold ${
              activeTab === "catalog"
                ? "bg-[#3b2111] text-white"
                : "bg-[#ede5da] text-[#5e544d]"
            }`}
          >
            {unlockedCatalogs.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("orders")}
          className={`pb-2.5 text-xs sm:text-sm font-bold transition-colors border-b-2 -mb-px flex items-center gap-2 cursor-pointer ${
            activeTab === "orders"
              ? "border-[#3b2111] text-[#24140b]"
              : "border-transparent text-[#8c827a] hover:text-[#24140b]"
          }`}
        >
          <span>{isEn ? "Incoming Client Orders" : "Pesanan Client Masuk"}</span>
          <span
            className={`px-1.5 py-0.5 rounded-[4px] text-[10px] font-bold ${
              activeTab === "orders"
                ? "bg-[#3b2111] text-white"
                : "bg-[#ede5da] text-[#5e544d]"
            }`}
          >
            {orders.length}
          </span>
        </button>
      </div>

      {/* ================================================================== */}
      {/* BAGIAN 1: SHARE LINK KATALOG (SESUAI PACKAGE YANG DIBELI PARTNER)  */}
      {/* ================================================================== */}
      {activeTab === "catalog" && (
        <section className="bg-white border border-[#ece4da] rounded-[4px] p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#f0e9df] pb-3.5">
            <div>
              <h2 className="font-serif text-lg font-bold text-[#24140b]">
                {isEn
                  ? "Catalog & Client Share Link"
                  : "Katalog & Bagikan Link Pemesanan"}
              </h2>
              <p className="text-xs text-[#7c6f65] mt-0.5">
                {isEn
                  ? "Available catalogs curated by Admin matching your active purchased packages."
                  : "Katalog dari Admin yang aktif sesuai dengan package yang sudah Anda beli."}
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 bg-[#faf6f0] border border-[#e5dcd0] px-3 py-1 rounded-[4px] text-[11px] font-semibold text-[#5e4633] self-start">
              Partner: <strong className="text-[#24140b]">{partnerSubdomain}.inviteu.id</strong>
            </span>
          </div>

          {isLoading ? (
            <div className="py-10 text-center text-xs text-[#7c6f65]">
              {isEn ? "Loading catalogs..." : "Memuat daftar katalog..."}
            </div>
          ) : !hasPurchasedPackage ? (
            <div className="bg-[#fce8bf] border border-[#f5d89e] rounded-[4px] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="text-xs font-bold text-[#24140b]">
                  {isEn
                    ? "You don't have an active package yet"
                    : "Anda belum memiliki package aktif"}
                </p>
                <p className="text-xs text-[#594429] mt-0.5">
                  {isEn
                    ? "Purchase a package first to unlock catalog links matching your package."
                    : "Beli package terlebih dahulu untuk mendapatkan akses link katalog sesuai package Anda."}
                </p>
              </div>
              <Link
                href="/packages"
                className="bg-[#3b2111] hover:bg-[#24140b] text-white text-xs font-bold px-4 py-2 rounded-[4px] transition-colors shrink-0 text-center"
              >
                {isEn ? "View Packages" : "Lihat Package"}
              </Link>
            </div>
          ) : unlockedCatalogs.length === 0 ? (
            <div className="border border-dashed border-[#dfd6ca] bg-[#faf6f0] rounded-[4px] py-10 px-4 text-center">
              <p className="text-xs font-bold text-[#24140b]">
                {isEn
                  ? "No active catalog available for your package yet"
                  : "Belum ada katalog aktif yang sesuai dengan package Anda"}
              </p>
              <p className="text-[11px] text-[#7c6f65] mt-1">
                {isEn
                  ? "Admin can create a catalog for your package in Catalog Management."
                  : "Admin dapat membuat katalog untuk package Anda melalui menu Catalog Management."}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {unlockedCatalogs.map((cat) => {
                const shareUrl = buildPartnerCatalogShareUrl(cat.share_path);
                const flyerSrc = getPartnerFlyerSrc(cat);
                const isCopied = copiedId === cat.id;

                return (
                  <div
                    key={cat.id}
                    className="border border-[#ece4da] bg-[#fcfaf7] rounded-[4px] overflow-hidden flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex flex-col sm:flex-row">
                        <button
                          type="button"
                          onClick={() => setPreviewCatalog(cat)}
                          className="w-full sm:w-44 h-44 sm:h-auto bg-[#f3ece2] border-b sm:border-b-0 sm:border-r border-[#ece4da] shrink-0 overflow-hidden relative group cursor-pointer flex items-center justify-center"
                        >
                          {flyerSrc ? (
                            <img
                              src={flyerSrc}
                              alt={cat.name}
                              className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform"
                            />
                          ) : (
                            <span className="text-xs font-semibold text-[#8c827a] px-3 text-center">
                              {isEn ? "No Flyer" : "Belum Ada Flyer"}
                            </span>
                          )}
                          <span className="absolute bottom-2 left-2 bg-[#24140b]/80 text-white text-[10px] font-semibold px-2 py-0.5 rounded-[4px]">
                            {isEn ? "View Flyer" : "Lihat Flyer"}
                          </span>
                        </button>

                        <div className="p-4 flex-1 min-w-0 flex flex-col justify-between gap-2.5">
                          <div>
                            <div className="flex items-center justify-between gap-2 mb-1">
                              <span className="inline-block bg-[#f5a638]/20 border border-[#f5a638]/40 text-[#6e4210] text-[10px] font-bold px-2 py-0.5 rounded-[4px]">
                                {cat.package_name}
                              </span>
                              <span className="text-[11px] font-bold text-[#3b2111]">
                                {formatIDR(cat.package_price)}
                              </span>
                            </div>

                            <h3 className="font-serif text-base font-bold text-[#24140b] leading-snug">
                              {cat.name}
                            </h3>
                            <p className="text-xs text-[#6d6056] mt-1 leading-relaxed line-clamp-3">
                              {cat.description ||
                                (isEn
                                  ? "Digital invitation catalog ready to share with your clients."
                                  : "Katalog undangan digital siap dibagikan ke calon pengantin.")}
                            </p>
                            {cat.orders_count > 0 && (
                              <p className="text-[10px] font-semibold text-[#6e4210] mt-1.5">
                                {cat.orders_count}{" "}
                                {isEn ? "client orders received" : "pesanan client masuk"}
                              </p>
                            )}
                          </div>

                          {/* Real Share Link Preview */}
                          <div className="bg-white border border-[#e6ddd0] rounded-[4px] px-2.5 py-1.5 flex items-center justify-between gap-2">
                            <span
                              className="text-[11px] text-[#5e544d] truncate font-mono"
                              title={shareUrl}
                            >
                              {shareUrl}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Action Bar */}
                    <div className="px-4 py-3 bg-white border-t border-[#ece4da] flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <button
                          type="button"
                          onClick={() => handleCopyLink(cat)}
                          className="bg-[#3b2111] hover:bg-[#24140b] text-white text-xs font-bold px-3 py-1.5 rounded-[4px] transition-colors cursor-pointer"
                        >
                          {isCopied
                            ? isEn
                              ? "Copied!"
                              : "Tersalin!"
                            : isEn
                            ? "Copy Link"
                            : "Salin Link"}
                        </button>

                        <button
                          type="button"
                          onClick={() => handleShareWhatsApp(cat)}
                          className="bg-[#f5a638] hover:bg-[#e59528] text-[#24140b] text-xs font-bold px-3 py-1.5 rounded-[4px] transition-colors cursor-pointer"
                        >
                          {isEn ? "Share WhatsApp" : "Kirim ke WA"}
                        </button>
                      </div>

                      <Link
                        href={cat.share_path}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs font-semibold text-[#3b2111] hover:underline underline-offset-2"
                      >
                        {isEn ? "Open Client Form →" : "Buka Form Client →"}
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* ================================================================== */}
      {/* BAGIAN 2: LIST PESANAN CLIENT YANG SUDAH MENGISI FORM KATALOG      */}
      {/* ================================================================== */}
      {activeTab === "orders" && (
        <section className="bg-white border border-[#ece4da] rounded-[4px] p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#f0e9df] pb-3.5">
            <div>
              <h2 className="font-serif text-lg font-bold text-[#24140b]">
                {isEn ? "Incoming Client Orders" : "Pesanan Client Masuk"}
              </h2>
              <p className="text-xs text-[#7c6f65] mt-0.5">
                {isEn
                  ? "Form submissions filled out by your clients from the shared catalog link."
                  : "Daftar hasil kiriman form pemesanan dari client yang mengisi link katalog Anda."}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <input
                type="text"
                value={orderSearch}
                onChange={(e) => setOrderSearch(e.target.value)}
                placeholder={
                  isEn
                    ? "Search client, couple, code, template..."
                    : "Cari client, mempelai, kode, template..."
                }
                className="border border-[#e0d7cb] rounded-[4px] px-3 py-1.5 text-xs text-[#24140b] placeholder:text-[#8c827a] focus:outline-none focus:border-[#3b2111] w-56"
              />
              <select
                value={orderStatusFilter}
                onChange={(e) =>
                  setOrderStatusFilter(
                    e.target.value as "all" | ClientCatalogOrderStatus
                  )
                }
                className="border border-[#e0d7cb] rounded-[4px] bg-white px-3 py-1.5 text-xs text-[#24140b] focus:outline-none focus:border-[#3b2111] cursor-pointer"
              >
                <option value="all">{isEn ? "All Status" : "Semua Status"}</option>
                {ORDER_STATUS_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {isEn ? opt.labelEN : opt.labelID}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {isLoading ? (
            <div className="py-10 text-center text-xs text-[#7c6f65]">
              {isEn ? "Loading client orders..." : "Memuat daftar pesanan client..."}
            </div>
          ) : filteredOrders.length === 0 ? (
            <div className="border border-dashed border-[#dfd6ca] bg-[#faf6f0] rounded-[4px] py-10 px-4 text-center">
              <p className="text-xs font-bold text-[#24140b]">
                {orders.length === 0
                  ? isEn
                    ? "No client order submissions yet"
                    : "Belum ada pesanan client yang masuk"
                  : isEn
                  ? "No matching orders found"
                  : "Tidak ada pesanan yang sesuai pencarian"}
              </p>
              <p className="text-[11px] text-[#7c6f65] mt-1">
                {orders.length === 0
                  ? isEn
                    ? "Share your catalog link above. Submissions filled by clients will automatically appear here."
                    : "Bagikan link katalog di atas ke calon client. Data form yang mereka kirim akan langsung masuk ke tabel ini."
                  : isEn
                  ? "Try changing the search keyword or status filter."
                  : "Coba ubah kata kunci atau filter status."}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto border border-[#ece4da] rounded-[4px]">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-[#faf6f0] text-[#5e4633] font-bold border-b border-[#ece4da]">
                    <th className="py-2.5 px-3.5">Client &amp; Kode</th>
                    <th className="py-2.5 px-3.5">Kontak</th>
                    <th className="py-2.5 px-3.5">Mempelai</th>
                    <th className="py-2.5 px-3.5">Tanggal &amp; Lokasi</th>
                    <th className="py-2.5 px-3.5">Katalog &amp; Template</th>
                    <th className="py-2.5 px-3.5">Status</th>
                    <th className="py-2.5 px-3.5 text-center">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#f0e9df] bg-white">
                  {filteredOrders.map((order) => {
                    const waHref = buildClientWhatsAppUrl(order.client_contact, order);
                    const isUpdating = updatingOrderId === order.id;

                    return (
                      <tr key={order.id} className="hover:bg-[#fcfaf7] transition-colors">
                        <td className="py-3 px-3.5">
                          <span className="font-bold text-[#24140b] block">
                            {order.client_name}
                          </span>
                          <span className="text-[10px] font-mono text-[#6e4210] block">
                            {order.order_code}
                          </span>
                          <span className="text-[10px] text-[#8c827a]">
                            {formatDateTimeID(order.created_at)}
                          </span>
                        </td>
                        <td className="py-3 px-3.5 text-[#4a392c] font-medium whitespace-nowrap">
                          {order.client_contact}
                        </td>
                        <td className="py-3 px-3.5">
                          <span className="font-semibold text-[#24140b] block">
                            {order.bride_name} &amp; {order.groom_name}
                          </span>
                        </td>
                        <td className="py-3 px-3.5">
                          <span className="font-semibold text-[#24140b] block whitespace-nowrap">
                            {formatEventDateID(order.event_date)}
                          </span>
                          <span className="text-[11px] text-[#6d6056] block max-w-[200px] truncate">
                            {order.event_location}
                          </span>
                        </td>
                        <td className="py-3 px-3.5">
                          <span className="font-semibold text-[#24140b] block">
                            {order.catalog_name}
                          </span>
                          <span className="text-[10px] text-[#8c827a] block">
                            {order.package_name}
                          </span>
                          {order.template_name && (
                            <span className="inline-block mt-0.5 text-[10px] font-semibold bg-[#faf6f0] border border-[#e5dcd0] text-[#5e4633] px-1.5 py-0.5 rounded-[4px]">
                              Template: {order.template_name}
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-3.5">
                          <select
                            disabled={isUpdating}
                            value={order.status}
                            onChange={(e) =>
                              void handleOrderStatusChange(
                                order.id,
                                e.target.value as ClientCatalogOrderStatus
                              )
                            }
                            className={`text-[11px] font-bold px-2 py-1 rounded-[4px] border cursor-pointer focus:outline-none disabled:opacity-60 ${getStatusBadgeClass(
                              order.status
                            )}`}
                          >
                            {ORDER_STATUS_OPTIONS.map((opt) => (
                              <option key={opt.value} value={opt.value}>
                                {isEn ? opt.labelEN : opt.labelID}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="py-3 px-3.5 text-center whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => setSelectedOrder(order)}
                              className="px-2.5 py-1 text-[11px] font-semibold border border-[#dcd2c4] bg-white hover:bg-[#faf6f0] text-[#24140b] rounded-[4px] cursor-pointer"
                            >
                              Detail
                            </button>
                            {order.client_contact.replace(/\D/g, "") && (
                              <a
                                href={waHref}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="px-2.5 py-1 text-[11px] font-bold bg-[#3b2111] hover:bg-[#24140b] text-white rounded-[4px]"
                              >
                                WA
                              </a>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {/* MODAL PREVIEW FLYER */}
      {previewCatalog && (
        <div
          className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
          onClick={() => setPreviewCatalog(null)}
        >
          <div
            className="bg-white border border-[#ece4da] rounded-[4px] w-full max-w-2xl overflow-hidden shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-3.5 border-b border-[#ece4da] flex items-center justify-between">
              <div>
                <h3 className="font-serif text-sm font-bold text-[#24140b]">
                  {previewCatalog.name}
                </h3>
                <p className="text-[11px] text-[#7c6f65]">
                  {previewCatalog.package_name} · {formatIDR(previewCatalog.package_price)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewCatalog(null)}
                className="text-xs text-[#7c6f65] hover:text-[#24140b] px-2 py-1 cursor-pointer"
              >
                ✕
              </button>
            </div>
            <div className="p-4 bg-[#faf6f0] flex items-center justify-center max-h-[75vh] overflow-auto">
              {getPartnerFlyerSrc(previewCatalog) ? (
                <img
                  src={getPartnerFlyerSrc(previewCatalog)}
                  alt={previewCatalog.name}
                  className="max-w-full max-h-[65vh] object-contain border border-[#ece4da] bg-white"
                />
              ) : (
                <div className="py-12 px-6 text-center text-xs text-[#7c6f65]">
                  {isEn
                    ? "This catalog does not have a flyer image yet."
                    : "Katalog ini belum memiliki gambar flyer."}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* MODAL DETAIL PESANAN CLIENT */}
      {selectedOrder && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
          onClick={() => setSelectedOrder(null)}
        >
          <div
            className="bg-white border border-[#ece4da] rounded-[4px] w-full max-w-md p-5 space-y-4 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-2 border-b border-[#f0e9df] pb-3">
              <div>
                <h3 className="font-serif text-base font-bold text-[#24140b]">
                  Detail Pesanan Client
                </h3>
                <p className="text-[11px] text-[#7c6f65] mt-0.5">
                  {selectedOrder.order_code} · {selectedOrder.catalog_name} (
                  {selectedOrder.package_name})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="text-xs text-[#7c6f65] hover:text-[#24140b] px-2 py-1 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="flex justify-between gap-4 border-b border-[#f5efe6] pb-1.5">
                <span className="text-[#7c6f65]">Kode Pesanan</span>
                <span className="font-mono font-bold text-[#24140b] text-right">
                  {selectedOrder.order_code}
                </span>
              </div>
              <div className="flex justify-between gap-4 border-b border-[#f5efe6] pb-1.5">
                <span className="text-[#7c6f65]">Template Dipilih</span>
                <span className="font-bold text-[#24140b] text-right">
                  {selectedOrder.template_name || "-"}
                  {selectedOrder.template_tier
                    ? ` (Tier ${selectedOrder.template_tier})`
                    : ""}
                </span>
              </div>
              <div className="flex justify-between gap-4 border-b border-[#f5efe6] pb-1.5">
                <span className="text-[#7c6f65]">Nama Client</span>
                <span className="font-bold text-[#24140b] text-right">
                  {selectedOrder.client_name}
                </span>
              </div>
              <div className="flex justify-between gap-4 border-b border-[#f5efe6] pb-1.5">
                <span className="text-[#7c6f65]">Kontak Client</span>
                <span className="font-semibold text-[#24140b] text-right">
                  {selectedOrder.client_contact}
                </span>
              </div>
              <div className="flex justify-between gap-4 border-b border-[#f5efe6] pb-1.5">
                <span className="text-[#7c6f65]">Mempelai Wanita</span>
                <span className="font-semibold text-[#24140b] text-right">
                  {selectedOrder.bride_name}
                </span>
              </div>
              <div className="flex justify-between gap-4 border-b border-[#f5efe6] pb-1.5">
                <span className="text-[#7c6f65]">Mempelai Pria</span>
                <span className="font-semibold text-[#24140b] text-right">
                  {selectedOrder.groom_name}
                </span>
              </div>
              <div className="flex justify-between gap-4 border-b border-[#f5efe6] pb-1.5">
                <span className="text-[#7c6f65]">Tanggal Kegiatan</span>
                <span className="font-semibold text-[#24140b] text-right">
                  {formatEventDateID(selectedOrder.event_date)}
                </span>
              </div>
              <div className="flex justify-between gap-4 border-b border-[#f5efe6] pb-1.5">
                <span className="text-[#7c6f65]">Lokasi</span>
                <span className="font-semibold text-[#24140b] text-right max-w-[60%]">
                  {selectedOrder.event_location}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[#7c6f65]">Dikirim Pada</span>
                <span className="text-[#5e544d] text-right">
                  {formatDateTimeID(selectedOrder.created_at)}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#f0e9df]">
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="px-3.5 py-1.5 text-xs font-semibold border border-[#dcd2c4] bg-white hover:bg-[#faf6f0] text-[#24140b] rounded-[4px] cursor-pointer"
              >
                Tutup
              </button>
              {selectedOrder.client_contact.replace(/\D/g, "") && (
                <a
                  href={buildClientWhatsAppUrl(
                    selectedOrder.client_contact,
                    selectedOrder
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3.5 py-1.5 text-xs font-bold bg-[#3b2111] hover:bg-[#24140b] text-white rounded-[4px]"
                >
                  Hubungi via WhatsApp
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
