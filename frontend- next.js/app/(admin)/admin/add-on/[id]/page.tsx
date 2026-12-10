"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { showAppToast } from "@/components/ui/GlobalToast";
import { ApiError } from "@/lib/api-client";
import {
  fetchAdminAddons,
  fetchAdminAddonById,
  mapAdminStatusToBackendStatus,
  mapBackendAddonToAdminItem,
  updateAdminAddonStatusApi,
} from "@/lib/widgets-addons-api";
import {
  AddonItemData,
  AddonStatus,
  formatRupiah,
  getAddonById,
  updateAddon,
} from "../data";

export default function AdminAddonDetailPage() {
  const params = useParams();
  const rawId = (params?.id as string) || "video-greeting";

  const [addon, setAddon] = useState<AddonItemData | null>(null);
  const [isDeactivateModalOpen, setIsDeactivateModalOpen] = useState(false);
  const [isActivateModalOpen, setIsActivateModalOpen] = useState(false);
  const [deactivateReason, setDeactivateReason] = useState("");

  const loadAddon = () => {
    setAddon(getAddonById(rawId));
  };

  useEffect(() => {
    loadAddon();
    const controller = new AbortController();
    let active = true;

    const syncFromBackend = async () => {
      try {
        const localItem = getAddonById(rawId);
        const numericId = Number(rawId);
        if (Number.isInteger(numericId) && numericId > 0) {
          const remote = await fetchAdminAddonById(numericId, controller.signal);
          if (!active) return;
          const mapped = mapBackendAddonToAdminItem(remote, localItem);
          setAddon(mapped);
          updateAddon(mapped);
          return;
        }

        const remoteList = await fetchAdminAddons(controller.signal);
        if (!active) return;
        const clean = rawId.toLowerCase();
        const matched = remoteList.find(
          (item) =>
            item.slug.toLowerCase() === clean ||
            String(item.id) === clean ||
            item.name.toLowerCase().replace(/\s+/g, "-") === clean
        );
        if (matched) {
          const mapped = mapBackendAddonToAdminItem(matched, localItem);
          setAddon(mapped);
          updateAddon(mapped);
        }
      } catch (err) {
        if (!active || controller.signal.aborted) return;
        showAppToast({
          title: "Gagal memuat detail add-on dari server",
          subtitle: err instanceof ApiError ? err.message : undefined,
          variant: "danger",
        });
      }
    };

    void syncFromBackend();
    window.addEventListener("inviteu_admin_addons_updated", loadAddon);
    return () => {
      active = false;
      controller.abort();
      window.removeEventListener("inviteu_admin_addons_updated", loadAddon);
    };
  }, [rawId]);

  if (!addon) {
    return (
      <div className="p-8 text-center text-xs text-neutral-500">
        Memuat detail add-on...
      </div>
    );
  }

  const isActive = addon.status === "Aktif";

  const handleConfirmToggleStatus = async () => {
    const nextStatus: AddonStatus = isActive ? "Nonaktif" : "Aktif";
    if (addon.backendId) {
      try {
        await updateAdminAddonStatusApi(
          addon.backendId,
          mapAdminStatusToBackendStatus(nextStatus)
        );
      } catch (err) {
        showAppToast({
          title: "Gagal memperbarui status add-on",
          subtitle: err instanceof ApiError ? err.message : undefined,
          variant: "danger",
        });
        return;
      }
    }

    const updated: AddonItemData = {
      ...addon,
      status: nextStatus,
      lastModified: "Hari ini",
    };
    updateAddon(updated);
    setAddon(updated);
    setIsDeactivateModalOpen(false);
    setIsActivateModalOpen(false);
    setDeactivateReason("");
    showAppToast({
      title:
        nextStatus === "Nonaktif"
          ? `Add-on ${addon.name} dinonaktifkan`
          : `Add-on ${addon.name} diaktifkan kembali`,
      subtitle:
        nextStatus === "Nonaktif"
          ? "Add-on tidak lagi ditawarkan pada pembelian undangan baru"
          : "Add-on kini kembali tersedia untuk dibeli oleh Partner",
      variant: nextStatus === "Nonaktif" ? "warning" : "success",
    });
  };

  return (
    <div className="space-y-4 max-w-[1400px] mx-auto select-none pb-12 text-[#24140b]">
      {/* ============================================================== */}
      {/* 1. TOP HEADER (Title, Add-on + Aktif Badges, 3 Action Buttons) */}
      {/* ============================================================== */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 pt-0.5 pb-0.5">
        <div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#24140b] tracking-tight">
              {addon.name}
            </h1>
            <div
              className={`inline-flex items-center rounded-full overflow-hidden border ${
                isActive ? "border-[#c78020]" : "border-[#b5ada6]"
              }`}
            >
              <span className="bg-[#3c2213] text-white text-[11px] font-bold px-3 py-0.5 leading-tight">
                Add-on
              </span>
              <span
                className={`text-[11px] font-bold px-3 py-0.5 leading-tight ${
                  isActive
                    ? "bg-[#f5a638] text-[#24140b]"
                    : "bg-neutral-200 text-neutral-700"
                }`}
              >
                {addon.status}
              </span>
            </div>
          </div>
          <p className="text-xs text-[#8c827a] font-normal mt-1">
            {addon.detailSubtitle}
          </p>
        </div>

        {/* Action Buttons: Kembali | Nonaktifkan (Red) | Edit Add-on (Orange) */}
        <div className="flex items-center gap-2 self-start sm:self-center shrink-0">
          <Link
            href="/admin/add-on"
            className="bg-white hover:bg-neutral-50 border border-[#e5e0db] text-[#24140b] text-xs font-bold px-5 py-2 rounded-none transition-colors"
          >
            Kembali
          </Link>

          <button
            type="button"
            onClick={() => {
              if (isActive) {
                setIsDeactivateModalOpen(true);
              } else {
                setIsActivateModalOpen(true);
              }
            }}
            className={`text-xs font-bold px-5 py-2 rounded-none transition-colors cursor-pointer ${
              isActive
                ? "bg-[#b91c1c] hover:bg-[#991b1b] text-white border border-[#991b1b]"
                : "bg-[#15803d] hover:bg-[#166534] text-white border border-[#166534]"
            }`}
          >
            {isActive ? "Nonaktifkan" : "Aktifkan"}
          </button>

          <Link
            href={`/admin/add-on/${addon.id}/edit`}
            className="bg-[#f5a638] hover:bg-[#e09228] border border-[#e09228] text-[#24140b] text-xs font-bold px-5 py-2 rounded-none transition-colors"
          >
            Edit Add-on
          </Link>
        </div>
      </div>

      {/* ============================================================== */}
      {/* 2. ROW 1: 3 METRIC CARDS (Matches Gambar 3 3-of-4 width)       */}
      {/* ============================================================== */}
      <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-4 gap-3.5">
        <div className="bg-white border border-[#e5e0db] rounded-none p-4">
          <span className="text-xs text-[#5e544d] font-normal block">Harga</span>
          <div className="text-2xl sm:text-[26px] font-extrabold text-[#24140b] mt-1.5 tracking-tight">
            {formatRupiah(addon.price)}
          </div>
        </div>

        <div className="bg-white border border-[#e5e0db] rounded-none p-4">
          <span className="text-xs text-[#5e544d] font-normal block">
            Terjual (30 hari)
          </span>
          <div className="text-2xl sm:text-[26px] font-extrabold text-[#24140b] mt-1.5 tracking-tight">
            {addon.sold30Days}
          </div>
        </div>

        <div className="bg-white border border-[#e5e0db] rounded-none p-4">
          <span className="text-xs text-[#5e544d] font-normal block">
            Pendapatan
          </span>
          <div className="text-2xl sm:text-[26px] font-extrabold text-[#24140b] mt-1.5 tracking-tight">
            {addon.revenueLabel}
          </div>
        </div>
      </div>

      {/* ============================================================== */}
      {/* 3. ROW 2: INFORMASI ADD-ON (7 cols) & ALUR ADD-ON (5 cols)     */}
      {/* ============================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-stretch">
        {/* Left: Informasi add-on */}
        <div className="lg:col-span-6 bg-white border border-[#e5e0db] rounded-none p-5">
          <h2 className="text-sm font-bold text-[#24140b] mb-3">
            Informasi add-on
          </h2>

          <div className="divide-y divide-[#f0ece7] text-xs">
            <div className="py-3 flex items-center justify-between gap-4">
              <span className="text-[#5e544d]">Nama add-on</span>
              <span className="font-bold text-[#24140b]">{addon.name}</span>
            </div>
            <div className="py-3 flex items-center justify-between gap-4">
              <span className="text-[#5e544d]">Section di builder</span>
              <span className="font-bold text-[#24140b]">
                {addon.sectionInBuilder}
              </span>
            </div>
            <div className="py-3 flex items-center justify-between gap-4">
              <span className="text-[#5e544d]">Harga</span>
              <span className="font-bold text-[#24140b]">
                {formatRupiah(addon.price)}
              </span>
            </div>
            <div className="py-3 flex items-center justify-between gap-4">
              <span className="text-[#5e544d]">Status</span>
              <span className="font-bold text-[#24140b]">{addon.status}</span>
            </div>
            <div className="py-3 flex items-center justify-between gap-4">
              <span className="text-[#5e544d]">Terakhir diubah</span>
              <span className="font-bold text-[#24140b]">
                {addon.lastModified}
              </span>
            </div>
          </div>
        </div>

        {/* Right: Alur add-on (4-Step Vertical Stepper) */}
        <div className="lg:col-span-6 bg-white border border-[#e5e0db] rounded-none p-5">
          <h2 className="text-sm font-bold text-[#24140b] mb-4">Alur add-on</h2>

          <div className="relative pl-1 space-y-5">
            {/* Vertical Connecting Line */}
            <div className="absolute left-[15px] top-3 bottom-3 w-[1.5px] bg-[#d9d2cb]" />

            {[
              { step: 1, label: "Partner memilih add-on", done: false },
              { step: 2, label: "Preview dengan watermark", done: false },
              { step: 3, label: "Publish pending", done: false },
              { step: 4, label: "Add-on aktif", done: true },
            ].map((item) => (
              <div key={item.step} className="relative flex items-center gap-3.5">
                <div
                  className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-bold shrink-0 z-10 ${
                    item.done
                      ? "bg-[#15803d] text-white"
                      : "bg-[#f5a638] text-[#24140b]"
                  }`}
                >
                  {item.step}
                </div>
                <span className="text-xs font-bold text-[#24140b]">
                  {item.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ============================================================== */}
      {/* 4. ROW 3: KETENTUAN PENGGUNAAN (8 cols) & PEMBELIAN TERBARU    */}
      {/* ============================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-stretch">
        {/* Left: Ketentuan penggunaan */}
        <div className="lg:col-span-8 bg-white border border-[#e5e0db] rounded-none p-5">
          <h2 className="text-sm font-bold text-[#24140b] mb-3">
            Ketentuan penggunaan
          </h2>

          <div className="divide-y divide-[#f0ece7] text-xs">
            <div className="py-3 flex items-center justify-between gap-4">
              <span className="text-[#5e544d]">Format video</span>
              <span className="font-bold text-[#24140b]">
                {addon.formats.join(", ")}
              </span>
            </div>
            <div className="py-3 flex items-center justify-between gap-4">
              <span className="text-[#5e544d]">Ukuran maksimum</span>
              <span className="font-bold text-[#24140b]">
                {addon.maxSizeMb} MB
              </span>
            </div>
            <div className="py-3 flex items-center justify-between gap-4">
              <span className="text-[#5e544d]">Durasi maksimum</span>
              <span className="font-bold text-[#24140b]">
                {addon.maxDurationSec} detik
              </span>
            </div>
            <div className="py-3 flex items-center justify-between gap-4">
              <span className="text-[#5e544d]">Jumlah video</span>
              <span className="font-bold text-[#24140b]">
                {addon.maxVideosPerInvitation} per invitation
              </span>
            </div>
            <div className="py-3 flex items-center justify-between gap-4">
              <span className="text-[#5e544d]">Sumber video</span>
              <span className="font-bold text-[#24140b]">
                {addon.videoSource}
              </span>
            </div>
            <div className="py-3 flex items-center justify-between gap-4">
              <span className="text-[#5e544d]">Berlaku untuk</span>
              <span className="font-bold text-[#24140b]">
                {addon.appliesTo}
              </span>
            </div>
          </div>
        </div>

        {/* Right: Pembelian terbaru */}
        <div className="lg:col-span-4 bg-white border border-[#e5e0db] rounded-none p-5">
          <h2 className="text-sm font-bold text-[#24140b] mb-3">
            Pembelian terbaru
          </h2>

          <div className="divide-y divide-[#e5e0db]">
            {addon.recentPurchases.map((trx) => {
              const isSuccess = trx.statusDetail === "Berhasil";
              const isPending = trx.statusDetail === "Menunggu";
              return (
                <div
                  key={trx.orderId}
                  className="py-3.5 first:pt-1 flex items-start justify-between gap-3"
                >
                  <div>
                    <div className="text-xs font-bold text-[#24140b]">
                      {trx.partner}
                    </div>
                    <div className="text-[11px] text-[#5e544d] mt-0.5">
                      {trx.invitation} - {trx.nominal}
                    </div>
                    <div className="text-[10px] text-[#8c827a] mt-0.5">
                      {trx.date}
                    </div>
                  </div>

                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#24140b] shrink-0">
                    <span
                      className={`w-2 h-2 rounded-full ${
                        isSuccess
                          ? "bg-[#15803d]"
                          : isPending
                          ? "bg-[#f5a638]"
                          : "bg-[#dc2626]"
                      }`}
                    />
                    {trx.statusDetail}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* ============================================================== */}
      {/* 5. MODAL NONAKTIFKAN ADD-ON (GAMBAR 1)                         */}
      {/* ============================================================== */}
      {isDeactivateModalOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-[1px] animate-fadeIn">
          <div className="bg-white rounded-none border border-[#e5e0db] max-w-[460px] w-full p-6 shadow-2xl space-y-4">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-[#f0ece7] pb-3">
              <h3 className="text-base font-bold text-[#24140b]">
                Nonaktifkan {addon.name}?
              </h3>
              <button
                type="button"
                onClick={() => setIsDeactivateModalOpen(false)}
                className="text-neutral-500 hover:text-[#24140b] text-sm cursor-pointer"
                aria-label="Tutup"
              >
                ✕
              </button>
            </div>

            {/* 3 Orange Bullet Points */}
            <div className="space-y-2 text-xs text-[#24140b]">
              <div className="flex items-start gap-2.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#f5a638] shrink-0 mt-1.5" />
                <p>Add-on tidak muncul di Invitation Builder.</p>
              </div>
              <div className="flex items-start gap-2.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#f5a638] shrink-0 mt-1.5" />
                <p>Invitation yang sudah membeli tetap aktif.</p>
              </div>
              <div className="flex items-start gap-2.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#f5a638] shrink-0 mt-1.5" />
                <p>Add-on bisa diaktifkan kembali kapan saja.</p>
              </div>
            </div>

            {/* Alasan (opsional) */}
            <div className="pt-1">
              <label className="text-xs font-bold text-[#24140b] block mb-1.5">
                Alasan (opsional)
              </label>
              <input
                type="text"
                placeholder="Contoh: add-on sedang dikembangkan ulang"
                value={deactivateReason}
                onChange={(e) => setDeactivateReason(e.target.value)}
                className="w-full border border-[#e5e0db] rounded-none px-3 py-2 text-xs text-[#24140b] placeholder:text-neutral-400 focus:outline-none focus:border-[#f5a638]"
              />
            </div>

            {/* Footer Buttons: Batal | Nonaktifkan (Dark Espresso #3c2213) */}
            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setIsDeactivateModalOpen(false)}
                className="bg-white hover:bg-neutral-50 border border-[#e5e0db] text-[#24140b] font-bold text-xs px-6 py-2 rounded-none transition-colors cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleConfirmToggleStatus}
                className="bg-[#3c2213] hover:bg-[#24140b] text-white font-bold text-xs px-7 py-2 rounded-none transition-colors cursor-pointer"
              >
                Nonaktifkan
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* 6. MODAL AKTIFKAN ADD-ON (TANPA INPUT ALASAN)                  */}
      {/* ============================================================== */}
      {isActivateModalOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-[1px] animate-fadeIn">
          <div className="bg-white rounded-none border border-[#e5e0db] max-w-[460px] w-full p-6 shadow-2xl space-y-4">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-[#f0ece7] pb-3">
              <h3 className="text-base font-bold text-[#24140b]">
                Aktifkan {addon.name}?
              </h3>
              <button
                type="button"
                onClick={() => setIsActivateModalOpen(false)}
                className="text-neutral-500 hover:text-[#24140b] text-sm cursor-pointer"
                aria-label="Tutup"
              >
                ✕
              </button>
            </div>

            {/* 3 Bullet Points */}
            <div className="space-y-2 text-xs text-[#24140b]">
              <div className="flex items-start gap-2.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#15803d] shrink-0 mt-1.5" />
                <p>Add-on akan kembali muncul di Invitation Builder.</p>
              </div>
              <div className="flex items-start gap-2.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#15803d] shrink-0 mt-1.5" />
                <p>Partner dapat kembali membeli add-on untuk setiap invitation.</p>
              </div>
              <div className="flex items-start gap-2.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#15803d] shrink-0 mt-1.5" />
                <p>Harga dan ketentuan penggunaan mengikuti konfigurasi terakhir.</p>
              </div>
            </div>

            {/* Footer Buttons: Batal | Aktifkan */}
            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setIsActivateModalOpen(false)}
                className="bg-white hover:bg-neutral-50 border border-[#e5e0db] text-[#24140b] font-bold text-xs px-6 py-2 rounded-none transition-colors cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleConfirmToggleStatus}
                className="bg-[#15803d] hover:bg-[#166534] text-white font-bold text-xs px-7 py-2 rounded-none transition-colors cursor-pointer"
              >
                Aktifkan
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
