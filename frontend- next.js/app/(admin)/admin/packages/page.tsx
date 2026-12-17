"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { showAppToast } from "@/components/ui/GlobalToast";
import {
  BackendPackageDTO,
  AdminTransactionDTO,
  listPackagesApi,
  createPackageApi,
  updatePackageStatusApi,
  listAdminTransactionsApi,
  getAdminDashboardSummaryApi,
  formatIDR,
  formatIDRCompact,
  formatNumberID,
  formatDateTimeID,
  toISODateLocal,
  mapAdminApiError,
} from "@/lib/admin-api";
import {
  PackageTierCode,
  sortPackageTiers,
  formatAllowedTiersBullet,
  formatTierTemplateLabel,
} from "./data";

interface AdminPackageView {
  id: number;
  name: string;
  tagline: string;
  tierCode: PackageTierCode;
  accessLevel: string;
  accessLevelSubtitle: string;
  quota: number;
  durationMonths: number;
  rawPrice: number;
  priceText: string;
  pricePerUnit: string;
  activePartners: number;
  status: "Aktif" | "Nonaktif";
  description: string;
  descriptions: string[];
  tierTemplateLabel: string;
  allowedTiers: PackageTierCode[];
}

interface PackageActivityItem {
  title: string;
  time: string;
}

const PACKAGE_ACTIVITY_STORAGE_KEY = "inviteu_admin_package_activity_v1";

function parseTierNumbersToCodes(tiers: number[] | null | undefined): PackageTierCode[] {
  const mapped: PackageTierCode[] = [];
  for (const t of tiers || []) {
    if (t === 1) mapped.push("Tier 1");
    else if (t === 2) mapped.push("Tier 2");
    else if (t === 3) mapped.push("Tier 3");
  }
  return mapped.length > 0 ? sortPackageTiers(mapped) : ["Tier 1"];
}

function getHighestTierCode(tiers: PackageTierCode[]): PackageTierCode {
  if (tiers.includes("Tier 3")) return "Tier 3";
  if (tiers.includes("Tier 2")) return "Tier 2";
  return "Tier 1";
}

function splitPackageDescriptions(description: string | null | undefined): string[] {
  if (!description || !description.trim()) return [];
  const raw = description.includes("\n")
    ? description.split("\n")
    : description.split("•");
  return raw.map((item) => item.trim()).filter(Boolean);
}

function readLocalPackageActivity(): PackageActivityItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(PACKAGE_ACTIVITY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.slice(0, 10) : [];
  } catch {
    return [];
  }
}

function pushLocalPackageActivity(title: string): PackageActivityItem[] {
  const next: PackageActivityItem[] = [
    { title, time: `${formatDateTimeID(new Date().toISOString())} oleh Admin` },
    ...readLocalPackageActivity(),
  ].slice(0, 10);
  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(PACKAGE_ACTIVITY_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore storage quota errors
    }
  }
  return next;
}

function countUniquePaidPartnersForPackage(
  pkg: BackendPackageDTO,
  transactions: AdminTransactionDTO[]
): number {
  const partnerIds = new Set<number>();
  const lowerName = pkg.name.trim().toLowerCase();
  for (const tx of transactions) {
    if (tx.status.toLowerCase() !== "paid") continue;
    const matched = (tx.items || []).some(
      (item) =>
        item.item_type === "package" &&
        (item.item_reference_id === pkg.id ||
          item.item_name.trim().toLowerCase() === lowerName)
    );
    if (matched && tx.partner?.id) {
      partnerIds.add(tx.partner.id);
    }
  }
  return partnerIds.size;
}

function mapBackendPackageToView(
  pkg: BackendPackageDTO,
  transactions: AdminTransactionDTO[]
): AdminPackageView {
  const allowedTiers = parseTierNumbersToCodes(pkg.allowed_template_tiers);
  const tierCode = getHighestTierCode(allowedTiers);
  const rawPrice = Math.round(Number(pkg.price) || 0);
  const quota = Number(pkg.invitation_quota) || 0;
  const durationMonths = Number(pkg.duration_months) || 1;
  const descriptions = splitPackageDescriptions(pkg.description);
  const perUnit = quota > 0 ? Math.round(rawPrice / quota) : rawPrice;

  return {
    id: pkg.id,
    name: pkg.name,
    tagline:
      descriptions[0] ||
      `Aktif ${durationMonths} bulan · ${quota} invitation`,
    tierCode,
    accessLevel: tierCode,
    accessLevelSubtitle: formatAllowedTiersBullet(allowedTiers, false),
    quota,
    durationMonths,
    rawPrice,
    priceText: formatIDR(rawPrice),
    pricePerUnit: `${formatIDR(perUnit)} / undangan`,
    activePartners: countUniquePaidPartnersForPackage(pkg, transactions),
    status: pkg.status === "inactive" ? "Nonaktif" : "Aktif",
    description: pkg.description || "",
    descriptions,
    tierTemplateLabel: formatTierTemplateLabel(allowedTiers),
    allowedTiers,
  };
}

export default function AdminPackagesPage() {
  const [packages, setPackages] = useState<AdminPackageView[]>([]);
  const [subscribedPartnersCount, setSubscribedPartnersCount] = useState(0);
  const [packageRevenue, setPackageRevenue] = useState(0);
  const [recentActivities, setRecentActivities] = useState<PackageActivityItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [statusFilter, setStatusFilter] = useState<"Semua status" | "Aktif" | "Nonaktif">(
    "Semua status"
  );
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  // Add Package Modal
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newPkgName, setNewPkgName] = useState("");
  const [newPkgQuota, setNewPkgQuota] = useState(10);
  const [newPkgPrice, setNewPkgPrice] = useState("200.000");
  const [newPkgDuration, setNewPkgDuration] = useState(1);
  const [newPkgTiers, setNewPkgTiers] = useState<number[]>([1, 2]);
  const [newPkgDesc, setNewPkgDesc] = useState("");
  const [isCreating, setIsCreating] = useState(false);

  // Deactivate / Activate Modal
  const [statusModalPkg, setStatusModalPkg] = useState<AdminPackageView | null>(null);
  const [deactivateReason, setDeactivateReason] = useState("");
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);

    try {
      const todayISO = toISODateLocal(new Date());
      const [pkgsRes, txRes, summaryRes] = await Promise.allSettled([
        listPackagesApi(),
        listAdminTransactionsApi({ item_type: "package", limit: 100 }),
        getAdminDashboardSummaryApi({
          start_date: "2020-01-01",
          end_date: todayISO,
          item_type: "package",
        }),
      ]);

      if (pkgsRes.status === "rejected") {
        throw pkgsRes.reason;
      }

      const rawPackages = pkgsRes.value;
      const transactions =
        txRes.status === "fulfilled" ? txRes.value.transactions : [];

      const mapped = rawPackages.map((pkg) =>
        mapBackendPackageToView(pkg, transactions)
      );
      setPackages(mapped);

      // Unique partners with paid package transactions
      const paidPartnerIds = new Set<number>();
      let fallbackPackageRevenue = 0;
      for (const tx of transactions) {
        if (tx.status.toLowerCase() === "paid") {
          if (tx.partner?.id) paidPartnerIds.add(tx.partner.id);
          fallbackPackageRevenue += Number(tx.total) || 0;
        }
      }
      setSubscribedPartnersCount(paidPartnerIds.size);

      if (summaryRes.status === "fulfilled") {
        setPackageRevenue(summaryRes.value.financial.package_revenue || 0);
      } else {
        setPackageRevenue(fallbackPackageRevenue);
      }

      // Build honest recent activity list from real admin actions + real package orders
      const localLogs = readLocalPackageActivity();
      const orderLogs: PackageActivityItem[] = transactions.slice(0, 5).map((tx) => {
        const pkgItem = (tx.items || []).find((i) => i.item_type === "package");
        const statusText =
          tx.status.toLowerCase() === "paid"
            ? "lunas"
            : tx.status.toLowerCase() === "pending"
            ? "menunggu pembayaran"
            : tx.status.toLowerCase();
        return {
          title: `Order ${tx.order_number} · ${pkgItem?.item_name || "Package"} (${statusText}) oleh ${tx.partner?.name || "Partner"}`,
          time: formatDateTimeID(tx.created_at),
        };
      });
      setRecentActivities([...localLogs, ...orderLogs].slice(0, 6));
    } catch (err) {
      setErrorMsg(mapAdminApiError(err, "Gagal memuat daftar package dari server."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  // Filtered packages
  const filteredPackages = packages.filter((p) => {
    if (statusFilter !== "Semua status" && p.status !== statusFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        p.name.toLowerCase().includes(q) ||
        p.tierCode.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.descriptions.some((d) => d.toLowerCase().includes(q))
      );
    }
    return true;
  });

  const openStatusModal = (pkg: AdminPackageView) => {
    setStatusModalPkg(pkg);
    setDeactivateReason("");
  };

  const handleConfirmToggleStatus = async () => {
    if (!statusModalPkg || isUpdatingStatus) return;
    const isDeactivating = statusModalPkg.status === "Aktif";
    const nextBackendStatus: "active" | "inactive" = isDeactivating
      ? "inactive"
      : "active";

    setIsUpdatingStatus(true);
    try {
      await updatePackageStatusApi(statusModalPkg.id, nextBackendStatus);
      const reasonSuffix =
        isDeactivating && deactivateReason.trim()
          ? `: ${deactivateReason.trim()}`
          : "";
      pushLocalPackageActivity(
        `Package ${statusModalPkg.name} ${
          isDeactivating ? "dinonaktifkan" : "diaktifkan kembali"
        }${reasonSuffix}`
      );

      showAppToast({
        title: isDeactivating
          ? `Package ${statusModalPkg.name} dinonaktifkan`
          : `Package ${statusModalPkg.name} diaktifkan kembali`,
        subtitle: isDeactivating
          ? "Status diperbarui di database dan package tidak lagi tersedia untuk pembelian baru"
          : "Package kini kembali tersedia dan dapat dibeli oleh Partner",
        variant: isDeactivating ? "warning" : "success",
      });

      setStatusModalPkg(null);
      setDeactivateReason("");
      await loadData();
    } catch (err) {
      showAppToast({
        title: "Gagal mengubah status package",
        subtitle: mapAdminApiError(err, "Terjadi kesalahan saat menyimpan status package."),
        variant: "danger",
      });
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  const toggleNewPkgTier = (tier: number) => {
    setNewPkgTiers((prev) => {
      if (prev.includes(tier)) {
        if (prev.length <= 1) return prev;
        return prev.filter((t) => t !== tier);
      }
      return [...prev, tier].sort((a, b) => a - b);
    });
  };

  const handleAddPackage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPkgName.trim() || isCreating) return;

    const numericPrice = parseInt(newPkgPrice.replace(/\D/g, ""), 10);
    if (!Number.isFinite(numericPrice) || numericPrice < 0) {
      showAppToast({
        title: "Harga tidak valid",
        subtitle: "Masukkan nominal harga yang valid (angka >= 0).",
        variant: "warning",
      });
      return;
    }

    const quotaVal = Math.max(0, Number(newPkgQuota) || 0);
    const durationVal = Math.max(1, Number(newPkgDuration) || 1);

    setIsCreating(true);
    try {
      const created = await createPackageApi({
        name: newPkgName.trim(),
        description: newPkgDesc.trim() || null,
        price: String(numericPrice),
        invitation_quota: quotaVal,
        duration_months: durationVal,
        allowed_template_tiers: newPkgTiers.length > 0 ? newPkgTiers : [1],
        status: "active",
      });

      pushLocalPackageActivity(
        `Package ${created.name} ditambahkan (${formatIDR(numericPrice)}, ${quotaVal} kuota)`
      );

      showAppToast({
        title: `Package ${created.name} berhasil ditambahkan`,
        subtitle: `${formatIDR(numericPrice)} · ${quotaVal} invitation · ${durationVal} bulan`,
        variant: "success",
      });

      setIsAddModalOpen(false);
      setNewPkgName("");
      setNewPkgQuota(10);
      setNewPkgPrice("200.000");
      setNewPkgDuration(1);
      setNewPkgTiers([1, 2]);
      setNewPkgDesc("");
      await loadData();
    } catch (err) {
      showAppToast({
        title: "Gagal menambahkan package",
        subtitle: mapAdminApiError(err, "Periksa kembali data package dan coba lagi."),
        variant: "danger",
      });
    } finally {
      setIsCreating(false);
    }
  };

  const activeCount = packages.filter((p) => p.status === "Aktif").length;

  return (
    <div className="space-y-4 max-w-[1400px] mx-auto select-none pb-10 text-[#24140b]">
      {/* ============================================================== */}
      {/* 1. TOP HEADER                                                  */}
      {/* ============================================================== */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-0.5 pb-0.5">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#24140b] tracking-tight">
            Package Management
          </h1>
          <p className="text-xs text-neutral-500 font-normal mt-1">
            Kelola nama package, kuota, level akses template, dan harga yang dijual ke Partner.
          </p>
        </div>

        {/* Top Right: Search, and + Tambah Package Button */}
        <div className="flex items-center gap-2.5 flex-wrap justify-end">
          <div className="relative">
            <input
              type="text"
              placeholder="Cari package"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-white border border-[#e5e0db] rounded-none pl-3 pr-8 py-1.5 text-xs text-[#24140b] placeholder:text-neutral-400 focus:outline-none focus:border-[#f5a638] shadow-2xs w-[180px] sm:w-[220px]"
            />
            <svg
              className="w-3.5 h-3.5 text-neutral-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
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

          <button
            type="button"
            onClick={() => setIsAddModalOpen(true)}
            className="bg-[#f5a638] hover:bg-[#e09228] text-[#24140b] text-xs font-bold px-4 py-2 rounded-none border border-[#e09228] transition-colors shadow-2xs flex items-center gap-1.5 cursor-pointer shrink-0"
          >
            <span>+</span>
            <span>Tambah Package</span>
          </button>
        </div>
      </div>

      {/* Error banner */}
      {errorMsg && (
        <div className="bg-[#fef2f2] border border-[#fecaca] rounded-none px-4 py-3 flex items-center justify-between gap-3 text-xs text-[#991b1b]">
          <span>{errorMsg}</span>
          <button
            type="button"
            onClick={() => void loadData()}
            className="bg-white border border-[#fecaca] px-3 py-1 font-bold text-[#991b1b] hover:bg-[#fee2e2] rounded-none cursor-pointer shrink-0"
          >
            Coba lagi
          </button>
        </div>
      )}

      {/* ============================================================== */}
      {/* 2. ROW 1: 4 METRIC SUMMARY CARDS (KOTAK / SHARP)               */}
      {/* ============================================================== */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="bg-white rounded-none border border-[#e5e0db] p-4 shadow-none flex flex-col justify-between">
          <span className="text-xs text-neutral-500 font-medium block">
            Total package
          </span>
          <div className="text-2xl sm:text-3xl font-extrabold text-[#24140b] mt-1 tracking-tight">
            {loading ? "..." : packages.length}
          </div>
        </div>

        <div className="bg-white rounded-none border border-[#e5e0db] p-4 shadow-none flex flex-col justify-between">
          <span className="text-xs text-neutral-500 font-medium block">
            Package aktif
          </span>
          <div className="text-2xl sm:text-3xl font-extrabold text-[#24140b] mt-1 tracking-tight">
            {loading ? "..." : activeCount}
          </div>
        </div>

        <div className="bg-white rounded-none border border-[#e5e0db] p-4 shadow-none flex flex-col justify-between">
          <span className="text-xs text-neutral-500 font-medium block">
            Partner berlangganan
          </span>
          <div className="text-2xl sm:text-3xl font-extrabold text-[#24140b] mt-1 tracking-tight">
            {loading ? "..." : subscribedPartnersCount}
          </div>
        </div>

        <div className="bg-white rounded-none border border-[#e5e0db] p-4 shadow-none flex flex-col justify-between">
          <span className="text-xs text-neutral-500 font-medium block">
            Pendapatan package
          </span>
          <div className="text-2xl sm:text-3xl font-extrabold text-[#24140b] mt-1 tracking-tight">
            {loading ? "..." : formatIDRCompact(packageRevenue)}
          </div>
        </div>
      </div>

      {/* ============================================================== */}
      {/* 3. ROW 2: DAFTAR PACKAGE TABLE (KOTAK / SHARP)                  */}
      {/* ============================================================== */}
      <div className="bg-white rounded-none border border-[#e5e0db] p-4 shadow-none space-y-3.5">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-[#24140b]">Daftar package</h3>

          {/* Filter Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setIsFilterOpen(!isFilterOpen)}
              className="bg-white border border-[#e5e0db] rounded-none px-3 py-1.5 text-xs font-semibold text-neutral-700 hover:bg-[#faf7f3] transition-colors flex items-center gap-2 cursor-pointer shadow-2xs"
            >
              <span>{statusFilter}</span>
              <svg
                className="w-3 h-3 text-neutral-400"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 9l-7 7-7-7"
                />
              </svg>
            </button>

            {isFilterOpen && (
              <div className="absolute right-0 mt-1 w-36 bg-white border border-[#e5e0db] rounded-none shadow-lg z-30 py-1 text-xs">
                {(["Semua status", "Aktif", "Nonaktif"] as const).map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => {
                      setStatusFilter(opt);
                      setIsFilterOpen(false);
                    }}
                    className={`w-full text-left px-3 py-1.5 font-medium transition-colors cursor-pointer ${
                      statusFilter === opt
                        ? "bg-[#faf7f3] text-[#24140b] font-bold"
                        : "text-neutral-600 hover:bg-neutral-50"
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto no-scrollbar rounded-none border border-[#e5e0db]">
          <table className="w-full text-center border-collapse text-xs">
            <thead>
              <tr className="bg-[#f5a638] text-[#24140b] font-bold text-[11px] rounded-none">
                <th className="py-2.5 px-3.5 text-center">Package</th>
                <th className="py-2.5 px-3.5 text-center">Level akses</th>
                <th className="py-2.5 px-3.5 text-center">Quota</th>
                <th className="py-2.5 px-3.5 text-center">Harga</th>
                <th className="py-2.5 px-3.5 text-center">Partner aktif</th>
                <th className="py-2.5 px-3.5 text-center">Status</th>
                <th className="py-2.5 px-3.5 text-center">Manage</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e5e0db] font-medium text-neutral-700 bg-white">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-xs text-neutral-400">
                    Memuat daftar package dari server...
                  </td>
                </tr>
              ) : filteredPackages.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-xs text-neutral-400">
                    {statusFilter === "Nonaktif"
                      ? "Endpoint backend (/packages) saat ini hanya menampilkan package berstatus Aktif."
                      : "Tidak ada package yang cocok dengan filter."}
                  </td>
                </tr>
              ) : (
                filteredPackages.map((pkg) => (
                  <tr key={pkg.id} className="hover:bg-[#faf7f3] transition-colors">
                    <td className="py-3 px-3.5">
                      <span className="font-bold text-[#24140b] block text-xs">
                        {pkg.name}
                      </span>
                      <span className="text-[10px] text-neutral-400 block mt-0.5">
                        {pkg.tagline}
                      </span>
                    </td>

                    <td className="py-3 px-3.5">
                      <span className="font-bold text-[#24140b] block text-xs">
                        {pkg.accessLevel}
                      </span>
                      <span className="text-[10px] text-neutral-400 block mt-0.5">
                        {pkg.accessLevelSubtitle}
                      </span>
                    </td>

                    <td className="py-3 px-3.5 font-semibold text-[#24140b]">
                      {pkg.quota} invitation
                    </td>

                    <td className="py-3 px-3.5">
                      <span className="font-bold text-[#24140b] block text-xs">
                        {pkg.priceText}
                      </span>
                      <span className="text-[10px] text-neutral-400 block mt-0.5">
                        {pkg.pricePerUnit}
                      </span>
                    </td>

                    <td className="py-3 px-3.5 font-bold text-[#24140b]">
                      {pkg.activePartners}
                    </td>

                    <td className="py-3 px-3.5">
                      <span className="inline-flex items-center gap-1.5 text-xs text-neutral-700">
                        <span
                          className={`w-2 h-2 rounded-full ${
                            pkg.status === "Aktif" ? "bg-[#15803d]" : "bg-neutral-400"
                          }`}
                        />
                        {pkg.status}
                      </span>
                    </td>

                    <td className="py-3 px-3.5">
                      <div className="flex items-center justify-center gap-1.5">
                        <Link
                          href={`/admin/packages/${pkg.id}`}
                          className="bg-white hover:bg-neutral-50 text-[#24140b] border border-[#e5e0db] rounded-none px-3 py-1 text-xs font-semibold transition-colors shadow-2xs"
                        >
                          Detail
                        </Link>

                        <Link
                          href={`/admin/packages/${pkg.id}/edit`}
                          className="bg-white hover:bg-neutral-50 text-[#24140b] border border-[#e5e0db] rounded-none px-3 py-1 text-xs font-semibold transition-colors shadow-2xs"
                        >
                          Edit
                        </Link>

                        <button
                          type="button"
                          onClick={() => openStatusModal(pkg)}
                          className={`rounded-none px-3 py-1 text-xs font-semibold transition-colors shadow-2xs cursor-pointer ${
                            pkg.status === "Aktif"
                              ? "bg-[#24140b] hover:bg-black text-white"
                              : "bg-[#15803d] hover:bg-[#166534] text-white"
                          }`}
                        >
                          {pkg.status === "Aktif" ? "Nonaktifkan" : "Aktifkan"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ============================================================== */}
      {/* 4. ROW 3: TWO COLUMNS (PERBANDINGAN PACKAGE & PERUBAHAN)       */}
      {/* ============================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 sm:gap-4 items-start">
        {/* Left Card: Perbandingan package */}
        <div className="lg:col-span-7 bg-white rounded-none border border-[#e5e0db] p-4 shadow-none">
          <h3 className="text-sm font-bold text-[#24140b] mb-3">
            Perbandingan package
          </h3>

          {packages.length === 0 ? (
            <div className="border border-[#e5e0db] py-8 text-center text-xs text-neutral-400">
              {loading ? "Memuat perbandingan..." : "Belum ada package aktif untuk dibandingkan."}
            </div>
          ) : (
            <div className="overflow-x-auto no-scrollbar rounded-none border border-[#e5e0db]">
              <table className="w-full text-center border-collapse text-xs">
                <thead>
                  <tr className="bg-[#f5a638] text-[#24140b] font-bold text-[11px] rounded-none">
                    <th className="py-2.5 px-3.5 text-center">Jenis Package</th>
                    {packages.slice(0, 3).map((p) => (
                      <th key={p.id} className="py-2.5 px-3.5 text-center">
                        {p.name}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e5e0db] font-medium text-neutral-700 bg-white">
                  <tr className="hover:bg-[#faf7f3] transition-colors">
                    <td className="py-2.5 px-3.5 text-neutral-600 font-medium">
                      Quota invitation
                    </td>
                    {packages.slice(0, 3).map((p) => (
                      <td key={p.id} className="py-2.5 px-3.5 font-bold text-[#24140b]">
                        {p.quota}
                      </td>
                    ))}
                  </tr>

                  <tr className="hover:bg-[#faf7f3] transition-colors">
                    <td className="py-2.5 px-3.5 text-neutral-600 font-medium">Harga</td>
                    {packages.slice(0, 3).map((p) => (
                      <td key={p.id} className="py-2.5 px-3.5 font-bold text-[#24140b]">
                        {p.priceText}
                      </td>
                    ))}
                  </tr>

                  <tr className="hover:bg-[#faf7f3] transition-colors">
                    <td className="py-2.5 px-3.5 text-neutral-600 font-medium">
                      Harga per undangan
                    </td>
                    {packages.slice(0, 3).map((p) => (
                      <td key={p.id} className="py-2.5 px-3.5 font-bold text-[#24140b]">
                        {p.pricePerUnit.replace(/\s*\/\s*undangan$/i, "")}
                      </td>
                    ))}
                  </tr>

                  <tr className="hover:bg-[#faf7f3] transition-colors">
                    <td className="py-2.5 px-3.5 text-neutral-600 font-medium">
                      Durasi aktif
                    </td>
                    {packages.slice(0, 3).map((p) => (
                      <td key={p.id} className="py-2.5 px-3.5 font-bold text-[#24140b]">
                        {p.durationMonths} bulan
                      </td>
                    ))}
                  </tr>

                  {(["Tier 1", "Tier 2", "Tier 3"] as const).map((tier) => (
                    <tr key={tier} className="hover:bg-[#faf7f3] transition-colors">
                      <td className="py-2.5 px-3.5 text-neutral-600 font-medium">
                        Template {tier}
                      </td>
                      {packages.slice(0, 3).map((p) => (
                        <td key={p.id} className="py-2.5 px-3.5">
                          {p.allowedTiers.includes(tier) ? (
                            <span className="inline-flex items-center justify-center w-4 h-4 bg-[#24140b] text-white rounded-none text-[10px] font-bold">
                              ✓
                            </span>
                          ) : (
                            <span className="text-neutral-400 font-normal">Terkunci</span>
                          )}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Right Card: Perubahan terbaru */}
        <div className="lg:col-span-5 bg-white rounded-none border border-[#e5e0db] p-4 shadow-none">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold text-[#24140b]">Aktivitas terbaru</h3>
            <span className="text-xs text-neutral-400 font-medium">
              {recentActivities.length} catatan
            </span>
          </div>

          {recentActivities.length === 0 ? (
            <p className="text-xs text-neutral-400 py-4 text-center">
              Belum ada aktivitas perubahan atau transaksi package terbaru.
            </p>
          ) : (
            <div className="space-y-3.5 text-xs">
              {recentActivities.map((item, idx) => (
                <div key={idx} className="flex items-start gap-2.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#f5a638]/40 border border-[#f5a638] shrink-0 mt-0.5" />
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-[#24140b] leading-snug">
                      {item.title}
                    </p>
                    <span className="text-[10px] text-neutral-400 block mt-0.5">
                      {item.time}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ============================================================== */}
      {/* 5. MODAL TAMBAH PACKAGE                                         */}
      {/* ============================================================== */}
      {isAddModalOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-[1px] animate-fadeIn">
          <div className="bg-white rounded-none border border-[#e5e0db] max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#e5e0db] pb-3">
              <h3 className="text-base font-bold text-[#24140b]">
                Tambah Package Baru
              </h3>
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                className="text-neutral-400 hover:text-neutral-800 text-sm cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddPackage} className="space-y-3.5">
              <div>
                <label className="text-xs font-bold text-[#24140b] block mb-1">
                  Nama Package
                </label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Package Pro"
                  value={newPkgName}
                  onChange={(e) => setNewPkgName(e.target.value)}
                  className="w-full border border-[#e5e0db] rounded-none px-3 py-2 text-xs text-[#24140b] focus:outline-none focus:border-[#f5a638]"
                />
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                <div>
                  <label className="text-xs font-bold text-[#24140b] block mb-1">
                    Quota
                  </label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={newPkgQuota}
                    onChange={(e) => setNewPkgQuota(Number(e.target.value))}
                    className="w-full border border-[#e5e0db] rounded-none px-3 py-2 text-xs text-[#24140b] focus:outline-none focus:border-[#f5a638]"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-[#24140b] block mb-1">
                    Durasi (Bulan)
                  </label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={newPkgDuration}
                    onChange={(e) => setNewPkgDuration(Number(e.target.value))}
                    className="w-full border border-[#e5e0db] rounded-none px-3 py-2 text-xs text-[#24140b] focus:outline-none focus:border-[#f5a638]"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-[#24140b] block mb-1">
                    Harga (IDR)
                  </label>
                  <input
                    type="text"
                    required
                    value={newPkgPrice}
                    onChange={(e) => {
                      const digits = e.target.value.replace(/\D/g, "");
                      setNewPkgPrice(digits ? formatNumberID(Number(digits)) : "");
                    }}
                    className="w-full border border-[#e5e0db] rounded-none px-3 py-2 text-xs text-[#24140b] focus:outline-none focus:border-[#f5a638]"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-[#24140b] block mb-1.5">
                  Akses Tier Template
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[1, 2, 3].map((tier) => {
                    const checked = newPkgTiers.includes(tier);
                    return (
                      <button
                        key={tier}
                        type="button"
                        onClick={() => toggleNewPkgTier(tier)}
                        className={`border px-2.5 py-2 rounded-none text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                          checked
                            ? "border-[#24140b] bg-[#faf7f3] text-[#24140b]"
                            : "border-[#e5e0db] bg-white text-neutral-500 hover:bg-neutral-50"
                        }`}
                      >
                        <span
                          className={`w-3.5 h-3.5 rounded-none flex items-center justify-center text-[9px] font-bold ${
                            checked
                              ? "bg-[#24140b] text-white"
                              : "border border-[#d4cec8] text-transparent"
                          }`}
                        >
                          ✓
                        </span>
                        <span>Tier {tier}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-[#24140b] block mb-1">
                  Deskripsi (opsional)
                </label>
                <textarea
                  rows={2}
                  placeholder="Pisahkan beberapa poin dengan tanda • atau baris baru"
                  value={newPkgDesc}
                  onChange={(e) => setNewPkgDesc(e.target.value)}
                  className="w-full border border-[#e5e0db] rounded-none px-3 py-2 text-xs text-[#24140b] focus:outline-none focus:border-[#f5a638] resize-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-[#e5e0db]">
                <button
                  type="button"
                  disabled={isCreating}
                  onClick={() => setIsAddModalOpen(false)}
                  className="bg-white hover:bg-neutral-50 border border-[#e5e0db] text-[#24140b] font-bold text-xs px-4 py-2 rounded-none cursor-pointer disabled:opacity-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isCreating}
                  className="bg-[#f5a638] hover:bg-[#e09228] text-[#24140b] font-bold text-xs px-4 py-2 rounded-none border border-[#e09228] cursor-pointer disabled:opacity-50"
                >
                  {isCreating ? "Menyimpan..." : "Simpan Package"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* 6. MODAL NONAKTIFKAN / AKTIFKAN PACKAGE                         */}
      {/* ============================================================== */}
      {statusModalPkg && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-[1px] animate-fadeIn">
          <div className="bg-white rounded-none border border-[#e5e0db] max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-[#24140b]">
                {statusModalPkg.status === "Aktif"
                  ? `Nonaktifkan package ${statusModalPkg.name}?`
                  : `Aktifkan kembali package ${statusModalPkg.name}?`}
              </h3>
              <button
                type="button"
                onClick={() => setStatusModalPkg(null)}
                className="text-neutral-400 hover:text-neutral-800 text-sm cursor-pointer"
              >
                ✕
              </button>
            </div>

            {statusModalPkg.status === "Aktif" ? (
              <>
                <div className="space-y-2 text-xs text-neutral-600">
                  <div className="flex items-start gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#f5a638] shrink-0 mt-1.5" />
                    <p>Package tidak lagi bisa dibeli oleh Partner baru.</p>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#f5a638] shrink-0 mt-1.5" />
                    <p>Riwayat transaksi dan data package tidak dihapus.</p>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#f5a638] shrink-0 mt-1.5" />
                    <p>Package dapat diaktifkan kembali melalui backend kapan saja.</p>
                  </div>
                </div>

                <div className="pt-1">
                  <label className="text-xs font-bold text-[#24140b] block mb-1">
                    Alasan (opsional)
                  </label>
                  <input
                    type="text"
                    placeholder="Contoh: package diganti dengan tier baru"
                    value={deactivateReason}
                    onChange={(e) => setDeactivateReason(e.target.value)}
                    className="w-full border border-[#e5e0db] rounded-none px-3 py-2 text-xs text-[#24140b] placeholder:text-neutral-400 focus:outline-none focus:border-[#f5a638]"
                  />
                </div>
              </>
            ) : (
              <div className="space-y-2 text-xs text-neutral-600">
                <div className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#15803d] shrink-0 mt-1.5" />
                  <p>Package akan kembali tersedia dan bisa dibeli oleh Partner.</p>
                </div>
                <div className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#15803d] shrink-0 mt-1.5" />
                  <p>Pengaturan harga, kuota, dan tier template tetap sesuai konfigurasi terakhir.</p>
                </div>
              </div>
            )}

            <div className="flex justify-end gap-2.5 pt-3">
              <button
                type="button"
                disabled={isUpdatingStatus}
                onClick={() => setStatusModalPkg(null)}
                className="bg-white hover:bg-neutral-50 border border-[#e5e0db] text-[#24140b] font-bold text-xs px-5 py-2 rounded-none transition-colors cursor-pointer disabled:opacity-50"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={isUpdatingStatus}
                onClick={() => void handleConfirmToggleStatus()}
                className={`text-white font-bold text-xs px-5 py-2 rounded-none transition-colors shadow-2xs cursor-pointer disabled:opacity-50 ${
                  statusModalPkg.status === "Aktif"
                    ? "bg-[#c5221f] hover:bg-[#b01e1b]"
                    : "bg-[#15803d] hover:bg-[#166534]"
                }`}
              >
                {isUpdatingStatus
                  ? "Memproses..."
                  : statusModalPkg.status === "Aktif"
                  ? "Nonaktifkan"
                  : "Aktifkan"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
