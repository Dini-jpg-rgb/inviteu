"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { showAppToast } from "@/components/ui/GlobalToast";
import {
  PackageItemData,
  getPackageById,
  updatePackage,
} from "../data";

export default function AdminPackageDetailPage() {
  const router = useRouter();
  const params = useParams();
  const rawId = (params?.id as string) || "pro";

  const [pkg, setPkg] = useState<PackageItemData | null>(null);
  const [isDeactivateModalOpen, setIsDeactivateModalOpen] = useState(false);
  const [deactivateReason, setDeactivateReason] = useState("");

  const loadPkg = () => {
    const data = getPackageById(rawId);
    setPkg(data);
  };

  useEffect(() => {
    loadPkg();
    window.addEventListener("inviteu_admin_packages_updated", loadPkg);
    return () => {
      window.removeEventListener("inviteu_admin_packages_updated", loadPkg);
    };
  }, [rawId]);

  if (!pkg) {
    return (
      <div className="p-8 text-center text-xs text-neutral-500">
        Memuat detail package...
      </div>
    );
  }

  const handleConfirmDeactivate = () => {
    const newStatus = pkg.status === "Aktif" ? "Nonaktif" : "Aktif";
    const updatedHistory = [
      {
        title: `Package ${pkg.name} ${newStatus === "Nonaktif" ? "dinonaktifkan" : "diaktifkan kembali"}${
          deactivateReason ? `: ${deactivateReason}` : ""
        }`,
        time: "Baru saja oleh Admin InviteU",
      },
      ...pkg.history,
    ];

    const updated: PackageItemData = {
      ...pkg,
      status: newStatus,
      history: updatedHistory,
    };

    updatePackage(updated);
    setPkg(updated);
    setIsDeactivateModalOpen(false);
    setDeactivateReason("");
    showAppToast({
      title:
        newStatus === "Nonaktif"
          ? `Package ${pkg.name} dinonaktifkan`
          : `Package ${pkg.name} diaktifkan kembali`,
      subtitle:
        newStatus === "Nonaktif"
          ? "Package tidak lagi tersedia untuk pembelian baru oleh Partner"
          : "Package kini kembali tersedia dan dapat dibeli oleh Partner",
      variant: newStatus === "Nonaktif" ? "warning" : "success",
    });
  };

  // Count total accessible templates
  const totalTemplatesCount = pkg.accessibleTemplates.reduce(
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
              Package {pkg.name}
            </h1>
            {pkg.status === "Nonaktif" && (
              <span className="bg-neutral-200 text-neutral-700 text-[10px] font-bold px-2 py-0.5 rounded-none">
                Nonaktif
              </span>
            )}
          </div>
          <p className="text-xs text-neutral-400 font-normal mt-1">
            Dibuat {pkg.createdAt} • terakhir diubah {pkg.updatedAt}
          </p>
        </div>

        {/* Top Right Buttons: Nonaktifkan / Aktifkan & Edit Package (Orange) */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsDeactivateModalOpen(true)}
            className={`text-white text-xs font-bold px-4 py-2 rounded-none transition-colors shadow-2xs cursor-pointer ${
              pkg.status === "Aktif"
                ? "bg-[#c5221f] hover:bg-[#b01e1b]"
                : "bg-[#15803d] hover:bg-[#166534]"
            }`}
          >
            {pkg.status === "Aktif" ? "Nonaktifkan" : "Aktifkan"}
          </button>

          {/* Edit Package Button (Orange #f5a638) */}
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
        {/* Harga */}
        <div className="bg-white rounded-none border border-[#e5e0db] p-4 shadow-none flex flex-col justify-between">
          <span className="text-xs text-neutral-500 font-medium block">
            Harga
          </span>
          <div className="text-2xl sm:text-3xl font-extrabold text-[#24140b] mt-1 tracking-tight">
            {pkg.priceText}
          </div>
        </div>

        {/* Quota invitation */}
        <div className="bg-white rounded-none border border-[#e5e0db] p-4 shadow-none flex flex-col justify-between">
          <span className="text-xs text-neutral-500 font-medium block">
            Quota invitation
          </span>
          <div className="flex items-baseline justify-between mt-1">
            <span className="text-2xl sm:text-3xl font-extrabold text-[#24140b] tracking-tight">
              {pkg.quota}
            </span>
            <span className="text-[11px] text-neutral-400 font-normal">
              per package
            </span>
          </div>
        </div>

        {/* Tier template */}
        <div className="bg-white rounded-none border border-[#e5e0db] p-4 shadow-none flex flex-col justify-between">
          <span className="text-xs text-neutral-500 font-medium block">
            Tier template
          </span>
          <div className="text-2xl sm:text-3xl font-extrabold text-[#24140b] mt-1 tracking-tight">
            {pkg.tierTemplateLabel}
          </div>
        </div>

        {/* Partner aktif */}
        <div className="bg-white rounded-none border border-[#e5e0db] p-4 shadow-none flex flex-col justify-between">
          <span className="text-xs text-neutral-500 font-medium block">
            Partner aktif
          </span>
          <div className="text-2xl sm:text-3xl font-extrabold text-[#24140b] mt-1 tracking-tight">
            {pkg.id === "pro" ? 15 : pkg.activePartners}
          </div>
        </div>
      </div>

      {/* ============================================================== */}
      {/* 3. ROW 2: INFORMASI PACKAGE & TEMPLATE YANG BISA DIAKSES       */}
      {/* ============================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 sm:gap-4 items-start">
        {/* Left Card: Informasi package (~45% width) */}
        <div className="lg:col-span-5 bg-white rounded-none border border-[#e5e0db] p-4 shadow-none">
          <h3 className="text-sm font-bold text-[#24140b] mb-4">
            Informasi package
          </h3>

          <div className="space-y-3.5 text-xs">
            <div className="flex items-center justify-between pb-2 border-b border-neutral-100">
              <span className="text-neutral-500">Nama package</span>
              <span className="font-bold text-[#24140b]">Package {pkg.name}</span>
            </div>

            <div className="flex items-center justify-between pb-2 border-b border-neutral-100">
              <span className="text-neutral-500">Kode tier</span>
              <span className="font-bold text-[#24140b]">{pkg.tierCode}</span>
            </div>

            <div className="flex items-center justify-between pb-2 border-b border-neutral-100">
              <span className="text-neutral-500">Harga</span>
              <span className="font-bold text-[#24140b]">{pkg.priceText}</span>
            </div>

            <div className="flex items-center justify-between pb-2 border-b border-neutral-100">
              <span className="text-neutral-500">Quota invitation</span>
              <span className="font-bold text-[#24140b]">{pkg.quota} invitation</span>
            </div>

            <div className="flex items-center justify-between pb-2 border-b border-neutral-100">
              <span className="text-neutral-500">Status</span>
              <span className="font-bold text-[#24140b]">{pkg.status}</span>
            </div>

            <div className="flex items-start justify-between gap-4 pt-1">
              <span className="text-neutral-500 shrink-0">Deskripsi</span>
              <ul className="space-y-1 text-right max-w-[260px]">
                {(pkg.descriptions && pkg.descriptions.length > 0
                  ? pkg.descriptions
                  : [pkg.description]
                ).map((desc, idx) => (
                  <li key={idx} className="font-bold text-[#24140b] leading-snug">
                    ✓ {desc}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Right Card: Template yang bisa diakses (~55% width) */}
        <div className="lg:col-span-7 bg-white rounded-none border border-[#e5e0db] p-4 shadow-none">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-[#24140b]">
              Template yang bisa diakses
            </h3>
            <span className="text-xs text-neutral-400 font-medium">
              {totalTemplatesCount} template
            </span>
          </div>

          <div className="space-y-4">
            {pkg.accessibleTemplates.map((group) => (
              <div key={group.level} className="space-y-2">
                <span className="text-xs font-bold text-[#24140b] block">
                  {group.level}
                </span>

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
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ============================================================== */}
      {/* 4. ROW 3: PARTNER PENGGUNA & RIWAYAT PERUBAHAN                 */}
      {/* ============================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 sm:gap-4 items-start">
        {/* Left Card: Partner pengguna (~60% width) */}
        <div className="lg:col-span-7 bg-white rounded-none border border-[#e5e0db] p-4 shadow-none">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold text-[#24140b]">
              Partner pengguna
            </h3>
            <span className="text-xs text-neutral-400 font-medium">
              {pkg.partners.length} partner
            </span>
          </div>

          <div className="overflow-x-auto no-scrollbar rounded-none border border-[#e5e0db]">
            <table className="w-full text-center border-collapse text-xs">
              <thead>
                <tr className="bg-[#f5a638] text-[#24140b] font-bold text-[11px] rounded-none">
                  <th className="py-2.5 px-3.5 text-center">Partner</th>
                  <th className="py-2.5 px-3.5 text-center">Quota terpakai</th>
                  <th className="py-2.5 px-3.5 text-center">Aktif sejak</th>
                  <th className="py-2.5 px-3.5 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e5e0db] font-medium text-neutral-700 bg-white">
                {pkg.partners.map((partner, idx) => {
                  const pct = Math.min(100, Math.round((partner.quotaUsed / partner.quotaMax) * 100));
                  const isExhausted = partner.status === "Quota habis";
                  const isPending = partner.status === "Menunggu bayar";

                  return (
                    <tr key={idx} className="hover:bg-[#faf7f3] transition-colors">
                      <td className="py-3 px-3.5 font-bold text-[#24140b]">
                        {partner.name}
                      </td>

                      {/* Quota Progress Bar + text */}
                      <td className="py-3 px-3.5">
                        <div className="flex items-center gap-2 min-w-[130px]">
                          <div className="flex-1 h-2 bg-[#f3efe9] rounded-none overflow-hidden">
                            <div
                              className={`h-full rounded-none ${
                                isExhausted
                                  ? "bg-[#c5221f]"
                                  : isPending
                                  ? "bg-[#f5a638]"
                                  : "bg-[#24140b]"
                              }`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <span className="text-[11px] font-semibold text-[#24140b] shrink-0">
                            {partner.quotaUsed}/{partner.quotaMax}
                          </span>
                        </div>
                      </td>

                      <td className="py-3 px-3.5 text-neutral-500 font-medium">
                        {partner.activeSince}
                      </td>

                      <td className="py-3 px-3.5">
                        <span className="inline-flex items-center gap-1.5 text-xs text-neutral-700">
                          <span
                            className={`w-2 h-2 rounded-full ${
                              isExhausted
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
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Card: Riwayat perubahan (~40% width) */}
        <div className="lg:col-span-5 bg-white rounded-none border border-[#e5e0db] p-4 shadow-none">
          <h3 className="text-sm font-bold text-[#24140b] mb-4">
            Riwayat perubahan
          </h3>

          <div className="space-y-4 text-xs">
            {pkg.history.map((hist, idx) => (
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
        </div>
      </div>

      {/* ============================================================== */}
      {/* 5. MODAL NONAKTIFKAN / AKTIFKAN PACKAGE                        */}
      {/* ============================================================== */}
      {isDeactivateModalOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-[1px] animate-fadeIn">
          <div className="bg-white rounded-none border border-[#e5e0db] max-w-md w-full p-6 shadow-2xl space-y-4">
            {/* Modal Title & Close */}
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-[#24140b]">
                {pkg.status === "Aktif"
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

            {pkg.status === "Aktif" ? (
              <>
                {/* Bullet Points */}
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

                {/* Alasan (opsional) */}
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

            {/* Footer Buttons */}
            <div className="flex justify-end gap-2.5 pt-3">
              <button
                type="button"
                onClick={() => setIsDeactivateModalOpen(false)}
                className="bg-white hover:bg-neutral-50 border border-[#e5e0db] text-[#24140b] font-bold text-xs px-5 py-2 rounded-none transition-colors cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleConfirmDeactivate}
                className={`text-white font-bold text-xs px-5 py-2 rounded-none transition-colors shadow-2xs cursor-pointer ${
                  pkg.status === "Aktif"
                    ? "bg-[#c5221f] hover:bg-[#b01e1b]"
                    : "bg-[#15803d] hover:bg-[#166534]"
                }`}
              >
                {pkg.status === "Aktif" ? "Nonaktifkan" : "Aktifkan"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
