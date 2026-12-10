"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { showAppToast } from "@/components/ui/GlobalToast";
import {
  BackendPackageDTO,
  BackendTemplateCatalogDTO,
  AdminTransactionDTO,
  getPackageByIdApi,
  updatePackageStatusApi,
  listPublishedTemplatesApi,
  listAdminTransactionsApi,
  formatIDR,
  formatDateID,
  formatDateTimeID,
  mapAdminApiError,
} from "@/lib/admin-api";
import {
  PackageTierCode,
  sortPackageTiers,
  formatTierTemplateLabel,
} from "../data";

interface PackagePartnerRow {
  partnerName: string;
  orderNumber: string;
  quotaMax: number;
  activeSince: string;
  status: "Aktif" | "Menunggu bayar" | "Gagal";
}

interface AccessibleTemplateGroup {
  level: string;
  templates: string[];
}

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

function splitDescriptions(description: string | null | undefined): string[] {
  if (!description || !description.trim()) return [];
  const parts = description.includes("\n")
    ? description.split("\n")
    : description.split("•");
  return parts.map((p) => p.trim()).filter(Boolean);
}

function formatPackageHeading(name: string): string {
  return /^(package|paket)\s+/i.test(name.trim()) ? name.trim() : `Package ${name.trim()}`;
}

export default function AdminPackageDetailPage() {
  const router = useRouter();
  const params = useParams();
  const rawId = (params?.id as string) || "";

  const [pkg, setPkg] = useState<BackendPackageDTO | null>(null);
  const [statusLabel, setStatusLabel] = useState<"Aktif" | "Nonaktif">("Aktif");
  const [accessibleTemplates, setAccessibleTemplates] = useState<AccessibleTemplateGroup[]>([]);
  const [partners, setPartners] = useState<PackagePartnerRow[]>([]);
  const [activePartnerCount, setActivePartnerCount] = useState(0);
  const [history, setHistory] = useState<{ title: string; time: string }[]>([]);

  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isDeactivateModalOpen, setIsDeactivateModalOpen] = useState(false);
  const [deactivateReason, setDeactivateReason] = useState("");
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);

  const loadPkg = useCallback(async () => {
    if (!rawId) return;
    setLoading(true);
    setErrorMsg(null);

    try {
      const [pkgData, tplRes, txRes] = await Promise.allSettled([
        getPackageByIdApi(rawId),
        listPublishedTemplatesApi({ limit: 100 }),
        listAdminTransactionsApi({ item_type: "package", limit: 100 }),
      ]);

      if (pkgData.status === "rejected") {
        throw pkgData.reason;
      }

      const loadedPkg = pkgData.value;
      setPkg(loadedPkg);
      setStatusLabel("Aktif");

      // Accessible published templates grouped by allowed_template_tiers
      const templates: BackendTemplateCatalogDTO[] =
        tplRes.status === "fulfilled" ? tplRes.value.templates : [];
      const allowedNums =
        loadedPkg.allowed_template_tiers && loadedPkg.allowed_template_tiers.length > 0
          ? [...loadedPkg.allowed_template_tiers].sort((a, b) => a - b)
          : [1];

      const groups: AccessibleTemplateGroup[] = allowedNums.map((tierNum) => {
        const matched = templates
          .filter((t) => t.tier === tierNum)
          .map((t) => t.name);
        return {
          level: `Tier ${tierNum} (${matched.length})`,
          templates: matched,
        };
      });
      setAccessibleTemplates(groups);

      // Partner pengguna from real transactions
      const transactions: AdminTransactionDTO[] =
        txRes.status === "fulfilled" ? txRes.value.transactions : [];
      const lowerPkgName = loadedPkg.name.trim().toLowerCase();

      const matchingTx = transactions.filter((tx) =>
        (tx.items || []).some(
          (item) =>
            item.item_type === "package" &&
            (item.item_reference_id === loadedPkg.id ||
              item.item_name.trim().toLowerCase() === lowerPkgName)
        )
      );

      const paidPartnerIds = new Set<number>();
      const partnerRows: PackagePartnerRow[] = matchingTx.map((tx) => {
        const lowerStatus = tx.status.toLowerCase();
        if (lowerStatus === "paid" && tx.partner?.id) {
          paidPartnerIds.add(tx.partner.id);
        }
        const rowStatus: PackagePartnerRow["status"] =
          lowerStatus === "paid"
            ? "Aktif"
            : lowerStatus === "pending"
            ? "Menunggu bayar"
            : "Gagal";
        return {
          partnerName: tx.partner?.name || "Partner",
          orderNumber: tx.order_number,
          quotaMax: loadedPkg.invitation_quota,
          activeSince: formatDateID(tx.payment?.paid_at || tx.created_at),
          status: rowStatus,
        };
      });
      setPartners(partnerRows);
      setActivePartnerCount(paidPartnerIds.size);

      setHistory(
        matchingTx.slice(0, 6).map((tx) => ({
          title: `Order ${tx.order_number} oleh ${tx.partner?.name || "Partner"} (${formatIDR(tx.total)})`,
          time: formatDateTimeID(tx.created_at),
        }))
      );
    } catch (err) {
      setErrorMsg(
        mapAdminApiError(
          err,
          "Package tidak ditemukan atau sedang berstatus nonaktif di server."
        )
      );
    } finally {
      setLoading(false);
    }
  }, [rawId]);

  useEffect(() => {
    void loadPkg();
  }, [loadPkg]);

  const handleConfirmToggleStatus = async () => {
    if (!pkg || isUpdatingStatus) return;
    const isDeactivating = statusLabel === "Aktif";
    const nextBackendStatus: "active" | "inactive" = isDeactivating
      ? "inactive"
      : "active";

    setIsUpdatingStatus(true);
    try {
      await updatePackageStatusApi(pkg.id, nextBackendStatus);
      const nextLabel: "Aktif" | "Nonaktif" = isDeactivating ? "Nonaktif" : "Aktif";
      setStatusLabel(nextLabel);
      setHistory((prev) => [
        {
          title: `${formatPackageHeading(pkg.name)} ${
            isDeactivating ? "dinonaktifkan" : "diaktifkan kembali"
          }${deactivateReason.trim() ? `: ${deactivateReason.trim()}` : ""}`,
          time: `${formatDateTimeID(new Date().toISOString())} oleh Admin`,
        },
        ...prev,
      ]);

      setIsDeactivateModalOpen(false);
      setDeactivateReason("");
      showAppToast({
        title: isDeactivating
          ? `Package ${pkg.name} dinonaktifkan`
          : `Package ${pkg.name} diaktifkan kembali`,
        subtitle: isDeactivating
          ? "Package tidak lagi tersedia untuk pembelian baru oleh Partner"
          : "Package kini kembali tersedia dan dapat dibeli oleh Partner",
        variant: isDeactivating ? "warning" : "success",
      });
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

  if (loading) {
    return (
      <div className="p-8 text-center text-xs text-neutral-500">
        Memuat detail package dari server...
      </div>
    );
  }

  if (errorMsg || !pkg) {
    return (
      <div className="max-w-[1400px] mx-auto space-y-4 pb-12 text-[#24140b]">
        <div className="bg-white border border-[#e5e0db] rounded-none p-6 text-center space-y-3">
          <p className="text-sm font-bold text-[#24140b]">
            {errorMsg || "Package tidak ditemukan."}
          </p>
          <div className="flex items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => router.push("/admin/packages")}
              className="bg-[#f5a638] hover:bg-[#e09228] text-[#24140b] text-xs font-bold px-4 py-2 rounded-none border border-[#e09228] cursor-pointer"
            >
              Kembali ke Daftar Package
            </button>
          </div>
        </div>
      </div>
    );
  }

  const allowedTiers = parseTierNumbersToCodes(pkg.allowed_template_tiers);
  const tierCode = getHighestTierCode(allowedTiers);
  const tierTemplateLabel = formatTierTemplateLabel(allowedTiers);
  const priceText = formatIDR(pkg.price);
  const descriptions = splitDescriptions(pkg.description);
  const totalTemplatesCount = accessibleTemplates.reduce(
    (acc, curr) => acc + curr.templates.length,
    0
  );

  return (
    <div className="space-y-4 max-w-[1400px] mx-auto select-none pb-12 text-[#24140b]">
      {/* ============================================================== */}
      {/* 1. TOP HEADER (Title, Dates, Action Buttons)                   */}
      {/* ============================================================== */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-0.5 pb-0.5">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#24140b] tracking-tight">
              {formatPackageHeading(pkg.name)}
            </h1>
            {statusLabel === "Nonaktif" && (
              <span className="bg-neutral-200 text-neutral-700 text-[10px] font-bold px-2 py-0.5 rounded-none">
                Nonaktif
              </span>
            )}
          </div>
          <p className="text-xs text-neutral-400 font-normal mt-1">
            Package ID #{pkg.id} • Durasi aktif {pkg.duration_months || 1} bulan
          </p>
        </div>

        {/* Top Right Buttons */}
        <div className="flex items-center gap-2">
          <Link
            href="/admin/packages"
            className="bg-white hover:bg-neutral-50 text-[#24140b] border border-[#e5e0db] text-xs font-bold px-4 py-2 rounded-none transition-colors shadow-2xs"
          >
            Kembali
          </Link>

          <button
            type="button"
            onClick={() => setIsDeactivateModalOpen(true)}
            className={`text-white text-xs font-bold px-4 py-2 rounded-none transition-colors shadow-2xs cursor-pointer ${
              statusLabel === "Aktif"
                ? "bg-[#c5221f] hover:bg-[#b01e1b]"
                : "bg-[#15803d] hover:bg-[#166534]"
            }`}
          >
            {statusLabel === "Aktif" ? "Nonaktifkan" : "Aktifkan"}
          </button>

          <Link
            href={`/admin/packages/${pkg.id}/edit`}
            className="bg-[#f5a638] hover:bg-[#e09228] text-[#24140b] text-xs font-bold px-4 py-2 rounded-none border border-[#e09228] transition-colors shadow-2xs"
          >
            Edit Package
          </Link>
        </div>
      </div>

      {/* ============================================================== */}
      {/* 2. ROW 1: 4 METRIC CARDS (KOTAK / SHARP)                       */}
      {/* ============================================================== */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="bg-white rounded-none border border-[#e5e0db] p-4 shadow-none flex flex-col justify-between">
          <span className="text-xs text-neutral-500 font-medium block">Harga</span>
          <div className="text-2xl sm:text-3xl font-extrabold text-[#24140b] mt-1 tracking-tight">
            {priceText}
          </div>
        </div>

        <div className="bg-white rounded-none border border-[#e5e0db] p-4 shadow-none flex flex-col justify-between">
          <span className="text-xs text-neutral-500 font-medium block">
            Quota invitation
          </span>
          <div className="flex items-baseline justify-between mt-1">
            <span className="text-2xl sm:text-3xl font-extrabold text-[#24140b] tracking-tight">
              {pkg.invitation_quota}
            </span>
            <span className="text-[11px] text-neutral-400 font-normal">
              per package
            </span>
          </div>
        </div>

        <div className="bg-white rounded-none border border-[#e5e0db] p-4 shadow-none flex flex-col justify-between">
          <span className="text-xs text-neutral-500 font-medium block">
            Tier template
          </span>
          <div className="text-2xl sm:text-3xl font-extrabold text-[#24140b] mt-1 tracking-tight">
            {tierTemplateLabel}
          </div>
        </div>

        <div className="bg-white rounded-none border border-[#e5e0db] p-4 shadow-none flex flex-col justify-between">
          <span className="text-xs text-neutral-500 font-medium block">
            Partner aktif
          </span>
          <div className="text-2xl sm:text-3xl font-extrabold text-[#24140b] mt-1 tracking-tight">
            {activePartnerCount}
          </div>
        </div>
      </div>

      {/* ============================================================== */}
      {/* 3. ROW 2: INFORMASI PACKAGE & TEMPLATE YANG BISA DIAKSES       */}
      {/* ============================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 sm:gap-4 items-start">
        <div className="lg:col-span-5 bg-white rounded-none border border-[#e5e0db] p-4 shadow-none">
          <h3 className="text-sm font-bold text-[#24140b] mb-4">
            Informasi package
          </h3>

          <div className="space-y-3.5 text-xs">
            <div className="flex items-center justify-between pb-2 border-b border-neutral-100">
              <span className="text-neutral-500">Nama package</span>
              <span className="font-bold text-[#24140b]">{pkg.name}</span>
            </div>

            <div className="flex items-center justify-between pb-2 border-b border-neutral-100">
              <span className="text-neutral-500">Kode tier tertinggi</span>
              <span className="font-bold text-[#24140b]">{tierCode}</span>
            </div>

            <div className="flex items-center justify-between pb-2 border-b border-neutral-100">
              <span className="text-neutral-500">Harga</span>
              <span className="font-bold text-[#24140b]">{priceText}</span>
            </div>

            <div className="flex items-center justify-between pb-2 border-b border-neutral-100">
              <span className="text-neutral-500">Quota invitation</span>
              <span className="font-bold text-[#24140b]">
                {pkg.invitation_quota} invitation
              </span>
            </div>

            <div className="flex items-center justify-between pb-2 border-b border-neutral-100">
              <span className="text-neutral-500">Durasi aktif</span>
              <span className="font-bold text-[#24140b]">
                {pkg.duration_months || 1} bulan
              </span>
            </div>

            <div className="flex items-center justify-between pb-2 border-b border-neutral-100">
              <span className="text-neutral-500">Status</span>
              <span className="font-bold text-[#24140b]">{statusLabel}</span>
            </div>

            <div className="flex items-start justify-between gap-4 pt-1">
              <span className="text-neutral-500 shrink-0">Deskripsi</span>
              {descriptions.length > 0 ? (
                <ul className="space-y-1 text-right max-w-[260px]">
                  {descriptions.map((desc, idx) => (
                    <li key={idx} className="font-bold text-[#24140b] leading-snug">
                      ✓ {desc}
                    </li>
                  ))}
                </ul>
              ) : (
                <span className="text-neutral-400">Belum ada deskripsi</span>
              )}
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 bg-white rounded-none border border-[#e5e0db] p-4 shadow-none">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-[#24140b]">
              Template yang bisa diakses
            </h3>
            <span className="text-xs text-neutral-400 font-medium">
              {totalTemplatesCount} template terpublikasi
            </span>
          </div>

          <div className="space-y-4">
            {accessibleTemplates.map((group) => (
              <div key={group.level} className="space-y-2">
                <span className="text-xs font-bold text-[#24140b] block">
                  {group.level}
                </span>

                {group.templates.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {group.templates.map((tpl) => (
                      <span
                        key={tpl}
                        className="bg-[#f5a638] text-[#24140b] font-semibold text-[11px] px-3 py-1 rounded-none shadow-2xs"
                      >
                        {tpl}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-[11px] text-neutral-400">
                    Belum ada template terpublikasi pada tier ini.
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ============================================================== */}
      {/* 4. ROW 3: PARTNER PENGGUNA & RIWAYAT PERUBAHAN                 */}
      {/* ============================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 sm:gap-4 items-start">
        <div className="lg:col-span-7 bg-white rounded-none border border-[#e5e0db] p-4 shadow-none">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold text-[#24140b]">
              Partner pengguna
            </h3>
            <span className="text-xs text-neutral-400 font-medium">
              {partners.length} transaksi
            </span>
          </div>

          <div className="overflow-x-auto no-scrollbar rounded-none border border-[#e5e0db]">
            <table className="w-full text-center border-collapse text-xs">
              <thead>
                <tr className="bg-[#f5a638] text-[#24140b] font-bold text-[11px] rounded-none">
                  <th className="py-2.5 px-3.5 text-center">Partner</th>
                  <th className="py-2.5 px-3.5 text-center">Order ID</th>
                  <th className="py-2.5 px-3.5 text-center">Tanggal</th>
                  <th className="py-2.5 px-3.5 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e5e0db] font-medium text-neutral-700 bg-white">
                {partners.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-6 text-center text-xs text-neutral-400">
                      Belum ada Partner yang memesan package ini.
                    </td>
                  </tr>
                ) : (
                  partners.map((partner, idx) => {
                    const isFailed = partner.status === "Gagal";
                    const isPending = partner.status === "Menunggu bayar";
                    return (
                      <tr key={idx} className="hover:bg-[#faf7f3] transition-colors">
                        <td className="py-3 px-3.5 font-bold text-[#24140b]">
                          {partner.partnerName}
                        </td>
                        <td className="py-3 px-3.5 text-neutral-600 font-semibold">
                          {partner.orderNumber}
                        </td>
                        <td className="py-3 px-3.5 text-neutral-500 font-medium">
                          {partner.activeSince}
                        </td>
                        <td className="py-3 px-3.5">
                          <span className="inline-flex items-center gap-1.5 text-xs text-neutral-700">
                            <span
                              className={`w-2 h-2 rounded-full ${
                                isFailed
                                  ? "bg-[#c5221f]"
                                  : isPending
                                  ? "bg-[#f59e0b]"
                                  : "bg-[#15803d]"
                              }`}
                            />
                            {partner.status}
                          </span>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="lg:col-span-5 bg-white rounded-none border border-[#e5e0db] p-4 shadow-none">
          <h3 className="text-sm font-bold text-[#24140b] mb-4">
            Riwayat aktivitas
          </h3>

          {history.length === 0 ? (
            <p className="text-xs text-neutral-400 py-4 text-center">
              Belum ada riwayat aktivitas untuk package ini.
            </p>
          ) : (
            <div className="space-y-4 text-xs">
              {history.map((hist, idx) => (
                <div key={idx} className="flex items-start gap-2.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#f5a638]/40 border border-[#f5a638] shrink-0 mt-0.5" />
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-[#24140b] leading-snug">
                      {hist.title}
                    </p>
                    <span className="text-[10px] text-neutral-400 block mt-0.5">
                      {hist.time}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ============================================================== */}
      {/* 5. MODAL NONAKTIFKAN / AKTIFKAN PACKAGE                        */}
      {/* ============================================================== */}
      {isDeactivateModalOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-[1px] animate-fadeIn">
          <div className="bg-white rounded-none border border-[#e5e0db] max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-[#24140b]">
                {statusLabel === "Aktif"
                  ? `Nonaktifkan package ${pkg.name}?`
                  : `Aktifkan kembali package ${pkg.name}?`}
              </h3>
              <button
                type="button"
                onClick={() => setIsDeactivateModalOpen(false)}
                className="text-neutral-400 hover:text-neutral-800 text-sm cursor-pointer"
              >
                ✕
              </button>
            </div>

            {statusLabel === "Aktif" ? (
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
                    <p>Package bisa diaktifkan kembali kapan saja.</p>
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
                onClick={() => setIsDeactivateModalOpen(false)}
                className="bg-white hover:bg-neutral-50 border border-[#e5e0db] text-[#24140b] font-bold text-xs px-5 py-2 rounded-none transition-colors cursor-pointer disabled:opacity-50"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={isUpdatingStatus}
                onClick={() => void handleConfirmToggleStatus()}
                className={`text-white font-bold text-xs px-5 py-2 rounded-none transition-colors shadow-2xs cursor-pointer disabled:opacity-50 ${
                  statusLabel === "Aktif"
                    ? "bg-[#c5221f] hover:bg-[#b01e1b]"
                    : "bg-[#15803d] hover:bg-[#166534]"
                }`}
              >
                {isUpdatingStatus
                  ? "Memproses..."
                  : statusLabel === "Aktif"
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
