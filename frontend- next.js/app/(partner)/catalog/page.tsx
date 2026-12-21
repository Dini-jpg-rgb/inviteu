"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { usePartner } from "@/context/PartnerContext";
import { showAppToast } from "@/components/ui/GlobalToast";
import {
  AdminCatalogItem,
  CATALOGS_STORAGE_KEY,
  CATALOG_ORDERS_STORAGE_KEY,
  CatalogClientOrder,
  loadCatalogOrdersFromStorage,
  loadCatalogsFromStorage,
  saveCatalogOrdersToStorage,
  slugifyPartnerSubdomain,
} from "@/lib/catalog-storage";

function formatEventDateID(iso: string): string {
  if (!iso) return "-";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function buildWhatsAppHref(contact: string, message?: string): string | null {
  const digits = contact.replace(/\D/g, "");
  if (!digits) return null;
  const intl = digits.startsWith("0")
    ? `62${digits.slice(1)}`
    : digits.startsWith("62")
    ? digits
    : digits;
  const textParam = message ? `?text=${encodeURIComponent(message)}` : "";
  return `https://wa.me/${intl}${textParam}`;
}

export default function PartnerCatalogPage() {
  const { user } = useAuth();
  const { activePackage, ownedPackages, backendPackages, lang, setLang } = usePartner();
  const isEn = lang === "EN";

  const [allCatalogs, setAllCatalogs] = useState<AdminCatalogItem[]>([]);
  const [orders, setOrders] = useState<CatalogClientOrder[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  const [activeTab, setActiveTab] = useState<"catalog" | "orders">("catalog");
  const [orderSearch, setOrderSearch] = useState("");
  const [orderStatusFilter, setOrderStatusFilter] = useState<
    "Semua" | "Baru" | "Diproses" | "Selesai"
  >("Semua");

  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [previewCatalog, setPreviewCatalog] = useState<AdminCatalogItem | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<CatalogClientOrder | null>(null);

  const syncData = useCallback(() => {
    setAllCatalogs(loadCatalogsFromStorage());
    setOrders(loadCatalogOrdersFromStorage());
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      syncData();
    }, 0);

    const handleStorage = (e: StorageEvent) => {
      if (
        !e.key ||
        e.key === CATALOGS_STORAGE_KEY ||
        e.key === CATALOG_ORDERS_STORAGE_KEY
      ) {
        syncData();
      }
    };

    window.addEventListener("inviteu_admin_catalogs_updated", syncData);
    window.addEventListener("inviteu_catalog_orders_updated", syncData);
    window.addEventListener("storage", handleStorage);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("inviteu_admin_catalogs_updated", syncData);
      window.removeEventListener("inviteu_catalog_orders_updated", syncData);
      window.removeEventListener("storage", handleStorage);
    };
  }, [syncData]);

  const partnerName = user?.name || "Partner InviteU";
  const partnerSubdomain = useMemo(
    () => slugifyPartnerSubdomain(partnerName),
    [partnerName]
  );

  // Tentukan package yang dimiliki Partner saat ini
  const ownedPackageIds = useMemo(() => {
    const ids = new Set<number>();
    ownedPackages
      .filter((op) => op.status === "active")
      .forEach((op) => ids.add(op.package_id));

    if (ids.size === 0 && activePackage) {
      const normalized = activePackage === "premium" ? "pro" : activePackage;
      backendPackages.forEach((bp) => {
        const lower = bp.name.toLowerCase();
        if (
          (normalized === "basic" && lower.includes("basic")) ||
          (normalized === "medium" && lower.includes("medium")) ||
          (normalized === "pro" && (lower.includes("pro") || lower.includes("premium")))
        ) {
          ids.add(bp.id);
        }
      });
    }
    return ids;
  }, [ownedPackages, activePackage, backendPackages]);

  const hasPurchasedPackage = ownedPackageIds.size > 0 || Boolean(activePackage);

  // Filter katalog aktif dari Admin yang sesuai package yang dibeli Partner
  const matchingCatalogs = useMemo(() => {
    const activeAdminCatalogs = allCatalogs.filter((c) => c.status === "Aktif");
    if (!hasPurchasedPackage) return [];

    return activeAdminCatalogs.filter((cat) => {
      if (ownedPackageIds.has(cat.packageId)) return true;
      if (activePackage) {
        const normalized = activePackage === "premium" ? "pro" : activePackage;
        const lowerCatPkg = cat.packageName.toLowerCase();
        if (normalized === "basic" && lowerCatPkg.includes("basic")) return true;
        if (normalized === "medium" && lowerCatPkg.includes("medium")) return true;
        if (
          normalized === "pro" &&
          (lowerCatPkg.includes("pro") || lowerCatPkg.includes("premium"))
        ) {
          return true;
        }
      }
      return false;
    });
  }, [allCatalogs, hasPurchasedPackage, ownedPackageIds, activePackage]);

  // Pesanan client yang masuk untuk Partner ini (termasuk fallback jika partnerSlug cocok)
  const partnerOrders = useMemo(() => {
    return orders.filter(
      (o) => !o.partnerSlug || o.partnerSlug === partnerSubdomain
    );
  }, [orders, partnerSubdomain]);

  const filteredOrders = useMemo(() => {
    const q = orderSearch.trim().toLowerCase();
    return partnerOrders.filter((o) => {
      if (orderStatusFilter !== "Semua" && o.status !== orderStatusFilter) {
        return false;
      }
      if (!q) return true;
      return (
        o.clientName.toLowerCase().includes(q) ||
        o.clientContact.toLowerCase().includes(q) ||
        o.brideName.toLowerCase().includes(q) ||
        o.groomName.toLowerCase().includes(q) ||
        o.location.toLowerCase().includes(q) ||
        o.catalogName.toLowerCase().includes(q)
      );
    });
  }, [partnerOrders, orderSearch, orderStatusFilter]);

  const getPublicFormPath = (catalogId: string) =>
    `/katalog/${encodeURIComponent(catalogId)}?partner=${encodeURIComponent(
      partnerSubdomain
    )}&partnerName=${encodeURIComponent(partnerName)}`;

  const getDisplaySubdomainUrl = (catalogId: string) =>
    `https://${partnerSubdomain}.inviteu.id/katalog/${catalogId}`;

  const getCopyableUrl = (catalogId: string) => {
    if (typeof window === "undefined") {
      return getDisplaySubdomainUrl(catalogId);
    }
    return `${window.location.origin}${getPublicFormPath(catalogId)}`;
  };

  const handleCopyLink = (cat: AdminCatalogItem) => {
    const url = getCopyableUrl(cat.id);
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(url).catch(() => {});
    }
    setCopiedId(cat.id);
    window.setTimeout(() => {
      setCopiedId((prev) => (prev === cat.id ? null : prev));
    }, 2000);
    showAppToast({
      title: isEn ? "Catalog link copied" : "Link catalog berhasil disalin",
      subtitle: getDisplaySubdomainUrl(cat.id),
      variant: "success",
    });
  };

  const handleShareWhatsApp = (cat: AdminCatalogItem) => {
    const url = getCopyableUrl(cat.id);
    const text = isEn
      ? `Hi! View our digital invitation catalog "${cat.name}" (${cat.packageName}) and fill out your order form here:\n${url}`
      : `Halo! Silakan lihat katalog undangan digital "${cat.name}" (${cat.packageName}) dan isi form pemesanan di sini:\n${url}`;
    window.open(
      `https://wa.me/?text=${encodeURIComponent(text)}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  const handleOrderStatusChange = (
    orderId: string,
    nextStatus: CatalogClientOrder["status"]
  ) => {
    const updated = orders.map((o) =>
      o.id === orderId ? { ...o, status: nextStatus } : o
    );
    saveCatalogOrdersToStorage(updated);
    setOrders(updated);
    if (selectedOrder?.id === orderId) {
      setSelectedOrder({ ...selectedOrder, status: nextStatus });
    }
    showAppToast({
      title: isEn ? "Order status updated" : "Status pesanan diperbarui",
      subtitle: `${nextStatus}`,
      variant: "success",
    });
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
              ? "Share your subdomain catalog link with clients and track incoming order submissions."
              : "Sebarkan link subdomain katalog sesuai package Anda dan pantau pesanan client yang masuk."}
          </p>
        </div>

        {/* Language Toggle: ID | EN */}
        <div className="inline-flex items-center rounded-[4px] border border-[#e5dcd0] bg-white overflow-hidden self-start sm:self-center shrink-0">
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
            {matchingCatalogs.length}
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
            {partnerOrders.length}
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
                ? "Catalog & Subdomain Share Link"
                : "Katalog & Bagikan Link Subdomain"}
            </h2>
            <p className="text-xs text-[#7c6f65] mt-0.5">
              {isEn
                ? "Available catalogs curated by Admin matching your active package."
                : "Katalog dari Admin yang sesuai dengan package aktif yang Anda beli."}
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 bg-[#faf6f0] border border-[#e5dcd0] px-3 py-1 rounded-[4px] text-[11px] font-semibold text-[#5e4633] self-start">
            Subdomain: <strong className="text-[#24140b]">{partnerSubdomain}.inviteu.id</strong>
          </span>
        </div>

        {!isLoaded ? (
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
        ) : matchingCatalogs.length === 0 ? (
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
            {matchingCatalogs.map((cat) => {
              const displaySubdomain = getDisplaySubdomainUrl(cat.id);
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
                        className="w-full sm:w-44 h-44 sm:h-auto bg-[#f3ece2] border-b sm:border-b-0 sm:border-r border-[#ece4da] shrink-0 overflow-hidden relative group cursor-pointer"
                      >
                        <img
                          src={cat.flyerDataUrl}
                          alt={cat.name}
                          className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform"
                        />
                        <span className="absolute bottom-2 left-2 bg-[#24140b]/80 text-white text-[10px] font-semibold px-2 py-0.5 rounded-[4px]">
                          {isEn ? "View Flyer" : "Lihat Flyer"}
                        </span>
                      </button>

                      <div className="p-4 flex-1 min-w-0 flex flex-col justify-between gap-2.5">
                        <div>
                          <div className="flex items-center justify-between gap-2 mb-1">
                            <span className="inline-block bg-[#f5a638]/20 border border-[#f5a638]/40 text-[#6e4210] text-[10px] font-bold px-2 py-0.5 rounded-[4px]">
                              {cat.packageName}
                            </span>
                            <span className="text-[11px] font-bold text-[#3b2111]">
                              {cat.packagePrice}
                            </span>
                          </div>

                          <h3 className="font-serif text-base font-bold text-[#24140b] leading-snug">
                            {cat.name}
                          </h3>
                          <p className="text-xs text-[#6d6056] mt-1 leading-relaxed line-clamp-3">
                            {cat.description}
                          </p>
                        </div>

                        {/* Subdomain Link Preview */}
                        <div className="bg-white border border-[#e6ddd0] rounded-[4px] px-2.5 py-1.5 flex items-center justify-between gap-2">
                          <span className="text-[11px] text-[#5e544d] truncate font-mono">
                            {displaySubdomain}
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
                      href={getPublicFormPath(cat.id)}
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
                isEn ? "Search client, couple, location..." : "Cari client, mempelai, lokasi..."
              }
              className="border border-[#e0d7cb] rounded-[4px] px-3 py-1.5 text-xs text-[#24140b] placeholder:text-[#8c827a] focus:outline-none focus:border-[#3b2111] w-52"
            />
            <select
              value={orderStatusFilter}
              onChange={(e) =>
                setOrderStatusFilter(
                  e.target.value as "Semua" | "Baru" | "Diproses" | "Selesai"
                )
              }
              className="border border-[#e0d7cb] rounded-[4px] bg-white px-3 py-1.5 text-xs text-[#24140b] focus:outline-none focus:border-[#3b2111] cursor-pointer"
            >
              <option value="Semua">{isEn ? "All Status" : "Semua Status"}</option>
              <option value="Baru">{isEn ? "New" : "Baru"}</option>
              <option value="Diproses">{isEn ? "In Progress" : "Diproses"}</option>
              <option value="Selesai">{isEn ? "Done" : "Selesai"}</option>
            </select>
          </div>
        </div>

        {filteredOrders.length === 0 ? (
          <div className="border border-dashed border-[#dfd6ca] bg-[#faf6f0] rounded-[4px] py-10 px-4 text-center">
            <p className="text-xs font-bold text-[#24140b]">
              {partnerOrders.length === 0
                ? isEn
                  ? "No client order submissions yet"
                  : "Belum ada pesanan client yang masuk"
                : isEn
                ? "No matching orders found"
                : "Tidak ada pesanan yang sesuai pencarian"}
            </p>
            <p className="text-[11px] text-[#7c6f65] mt-1">
              {partnerOrders.length === 0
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
                  <th className="py-2.5 px-3.5">Nama Client</th>
                  <th className="py-2.5 px-3.5">Kontak</th>
                  <th className="py-2.5 px-3.5">Mempelai</th>
                  <th className="py-2.5 px-3.5">Tanggal &amp; Lokasi</th>
                  <th className="py-2.5 px-3.5">Katalog</th>
                  <th className="py-2.5 px-3.5">Status</th>
                  <th className="py-2.5 px-3.5 text-center">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f0e9df] bg-white">
                {filteredOrders.map((order) => {
                  const waHref = buildWhatsAppHref(
                    order.clientContact,
                    `Halo ${order.clientName}, terima kasih telah mengisi form katalog "${order.catalogName}". Berikut detail lanjutannya:`
                  );

                  return (
                    <tr key={order.id} className="hover:bg-[#fcfaf7] transition-colors">
                      <td className="py-3 px-3.5">
                        <span className="font-bold text-[#24140b] block">
                          {order.clientName}
                        </span>
                        <span className="text-[10px] text-[#8c827a]">
                          {order.submittedAt}
                        </span>
                      </td>
                      <td className="py-3 px-3.5 text-[#4a392c] font-medium">
                        {order.clientContact}
                      </td>
                      <td className="py-3 px-3.5">
                        <span className="font-semibold text-[#24140b] block">
                          {order.brideName} &amp; {order.groomName}
                        </span>
                      </td>
                      <td className="py-3 px-3.5">
                        <span className="font-semibold text-[#24140b] block">
                          {formatEventDateID(order.eventDate)}
                        </span>
                        <span className="text-[11px] text-[#6d6056] block max-w-[200px] truncate">
                          {order.location}
                        </span>
                      </td>
                      <td className="py-3 px-3.5">
                        <span className="font-semibold text-[#24140b] block">
                          {order.catalogName}
                        </span>
                        <span className="text-[10px] text-[#8c827a] block">
                          {order.packageName}
                        </span>
                      </td>
                      <td className="py-3 px-3.5">
                        <select
                          value={order.status}
                          onChange={(e) =>
                            handleOrderStatusChange(
                              order.id,
                              e.target.value as CatalogClientOrder["status"]
                            )
                          }
                          className={`text-[11px] font-bold px-2 py-1 rounded-[4px] border cursor-pointer focus:outline-none ${
                            order.status === "Selesai"
                              ? "bg-[#ecfdf5] text-[#15803d] border-[#bbf7d0]"
                              : order.status === "Diproses"
                              ? "bg-[#fef3c7] text-[#92400e] border-[#fde68a]"
                              : "bg-[#eff6ff] text-[#1d4ed8] border-[#bfdbfe]"
                          }`}
                        >
                          <option value="Baru">Baru</option>
                          <option value="Diproses">Diproses</option>
                          <option value="Selesai">Selesai</option>
                        </select>
                      </td>
                      <td className="py-3 px-3.5 text-center">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setSelectedOrder(order)}
                            className="px-2.5 py-1 text-[11px] font-semibold border border-[#dcd2c4] bg-white hover:bg-[#faf6f0] text-[#24140b] rounded-[4px] cursor-pointer"
                          >
                            Detail
                          </button>
                          {waHref && (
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
                  {previewCatalog.packageName} · {previewCatalog.packagePrice}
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
              <img
                src={previewCatalog.flyerDataUrl}
                alt={previewCatalog.name}
                className="max-w-full max-h-[65vh] object-contain border border-[#ece4da] bg-white"
              />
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
                  {selectedOrder.catalogName} ({selectedOrder.packageName})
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
                <span className="text-[#7c6f65]">Nama Client</span>
                <span className="font-bold text-[#24140b] text-right">
                  {selectedOrder.clientName}
                </span>
              </div>
              <div className="flex justify-between gap-4 border-b border-[#f5efe6] pb-1.5">
                <span className="text-[#7c6f65]">Kontak Client</span>
                <span className="font-semibold text-[#24140b] text-right">
                  {selectedOrder.clientContact}
                </span>
              </div>
              <div className="flex justify-between gap-4 border-b border-[#f5efe6] pb-1.5">
                <span className="text-[#7c6f65]">Mempelai Wanita</span>
                <span className="font-semibold text-[#24140b] text-right">
                  {selectedOrder.brideName}
                </span>
              </div>
              <div className="flex justify-between gap-4 border-b border-[#f5efe6] pb-1.5">
                <span className="text-[#7c6f65]">Mempelai Pria</span>
                <span className="font-semibold text-[#24140b] text-right">
                  {selectedOrder.groomName}
                </span>
              </div>
              <div className="flex justify-between gap-4 border-b border-[#f5efe6] pb-1.5">
                <span className="text-[#7c6f65]">Tanggal Kegiatan</span>
                <span className="font-semibold text-[#24140b] text-right">
                  {formatEventDateID(selectedOrder.eventDate)}
                </span>
              </div>
              <div className="flex justify-between gap-4 border-b border-[#f5efe6] pb-1.5">
                <span className="text-[#7c6f65]">Lokasi</span>
                <span className="font-semibold text-[#24140b] text-right max-w-[60%]">
                  {selectedOrder.location}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[#7c6f65]">Dikirim Pada</span>
                <span className="text-[#5e544d] text-right">
                  {selectedOrder.submittedAt}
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
              {buildWhatsAppHref(
                selectedOrder.clientContact,
                `Halo ${selectedOrder.clientName}, kami dari ${partnerName} telah menerima data pemesanan undangan untuk ${selectedOrder.brideName} & ${selectedOrder.groomName}.`
              ) && (
                <a
                  href={
                    buildWhatsAppHref(
                      selectedOrder.clientContact,
                      `Halo ${selectedOrder.clientName}, kami dari ${partnerName} telah menerima data pemesanan undangan untuk ${selectedOrder.brideName} & ${selectedOrder.groomName}.`
                    )!
                  }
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
