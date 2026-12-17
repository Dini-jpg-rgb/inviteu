"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { showAppToast } from "@/components/ui/GlobalToast";
import {
  BackendAddonDTO,
  AdminTransactionDTO,
  getAdminAddonByIdApi,
  listAdminAddonsApi,
  updateAdminAddonStatusApi,
  listAdminTransactionsApi,
  formatIDR,
  formatIDRCompact,
  formatDateID,
  mapAdminApiError,
} from "@/lib/admin-api";

interface LocalAddonUiMeta {
  formats: string[];
  maxSizeMb: number;
  maxDurationSec: number;
  maxVideosPerInvitation: number;
  videoSource: string;
  partnerTermsText: string;
}

const ADDON_META_STORAGE_KEY = "inviteu_admin_addon_meta_v1";

const DEFAULT_VIDEO_META: LocalAddonUiMeta = {
  formats: ["MP4", "MOV"],
  maxSizeMb: 50,
  maxDurationSec: 60,
  maxVideosPerInvitation: 1,
  videoSource: "Unggah file",
  partnerTermsText: "Video maksimal 60 detik dan 50 MB, format MP4 atau MOV.",
};

function readAddonUiMeta(addonId: number): LocalAddonUiMeta {
  if (typeof window === "undefined") return DEFAULT_VIDEO_META;
  try {
    const raw = localStorage.getItem(ADDON_META_STORAGE_KEY);
    if (!raw) return DEFAULT_VIDEO_META;
    const map = JSON.parse(raw) as Record<string, Partial<LocalAddonUiMeta>>;
    const entry = map[String(addonId)];
    if (!entry) return DEFAULT_VIDEO_META;
    return { ...DEFAULT_VIDEO_META, ...entry };
  } catch {
    return DEFAULT_VIDEO_META;
  }
}

function isWithinLast30Days(iso: string): boolean {
  const ts = new Date(iso).getTime();
  if (Number.isNaN(ts)) return false;
  return ts >= Date.now() - 30 * 24 * 60 * 60 * 1000;
}

export default function AdminAddonDetailPage() {
  const params = useParams();
  const router = useRouter();
  const rawId = (params?.id as string) || "";

  const [addon, setAddon] = useState<BackendAddonDTO | null>(null);
  const [statusLabel, setStatusLabel] = useState<"Aktif" | "Nonaktif">("Aktif");
  const [uiMeta, setUiMeta] = useState<LocalAddonUiMeta>(DEFAULT_VIDEO_META);
  const [sold30Days, setSold30Days] = useState(0);
  const [revenueTotal, setRevenueTotal] = useState(0);
  const [recentPurchases, setRecentPurchases] = useState<
    {
      orderId: string;
      partner: string;
      invitation: string;
      nominal: string;
      statusDetail: "Berhasil" | "Menunggu" | "Gagal";
      date: string;
    }[]
  >([]);

  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isDeactivateModalOpen, setIsDeactivateModalOpen] = useState(false);
  const [isActivateModalOpen, setIsActivateModalOpen] = useState(false);
  const [deactivateReason, setDeactivateReason] = useState("");
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);

  const loadAddon = useCallback(async () => {
    if (!rawId) return;
    setLoading(true);
    setErrorMsg(null);
    try {
      let resolved: BackendAddonDTO | null = null;
      if (/^\d+$/.test(rawId)) {
        resolved = await getAdminAddonByIdApi(rawId);
      } else {
        const all = await listAdminAddonsApi();
        resolved =
          all.find((a) => a.slug.toLowerCase() === rawId.toLowerCase()) || null;
        if (!resolved) {
          throw new Error("Add-on tidak ditemukan di server.");
        }
      }

      setAddon(resolved);
      setStatusLabel(
        resolved.status.toLowerCase() === "active" ? "Aktif" : "Nonaktif"
      );
      setUiMeta(readAddonUiMeta(resolved.id));

      // Fetch real addon transactions to calculate stats for this addon
      try {
        const txRes = await listAdminTransactionsApi({
          item_type: "addon",
          limit: 100,
        });
        const lowerName = resolved.name.trim().toLowerCase();
        const matching: AdminTransactionDTO[] = txRes.transactions.filter((tx) =>
          (tx.items || []).some(
            (item) =>
              item.item_type === "addon" &&
              (item.item_reference_id === resolved!.id ||
                item.item_name.trim().toLowerCase() === lowerName)
          )
        );

        let sold = 0;
        let rev = 0;
        for (const tx of matching) {
          if (tx.status.toLowerCase() !== "paid") continue;
          const paidDate = tx.payment?.paid_at || tx.created_at;
          for (const item of tx.items || []) {
            if (
              item.item_type === "addon" &&
              (item.item_reference_id === resolved!.id ||
                item.item_name.trim().toLowerCase() === lowerName)
            ) {
              rev += Number(item.subtotal) || 0;
              if (isWithinLast30Days(paidDate)) {
                sold += item.quantity || 1;
              }
            }
          }
        }

        setSold30Days(sold);
        setRevenueTotal(rev);
        setRecentPurchases(
          matching.slice(0, 6).map((tx) => {
            const matchedItem = (tx.items || []).find(
              (item) =>
                item.item_type === "addon" &&
                (item.item_reference_id === resolved!.id ||
                  item.item_name.trim().toLowerCase() === lowerName)
            );
            const s = tx.status.toLowerCase();
            const statusDetail: "Berhasil" | "Menunggu" | "Gagal" =
              s === "paid" ? "Berhasil" : s === "pending" ? "Menunggu" : "Gagal";
            return {
              orderId: tx.order_number,
              partner: tx.partner?.name || "Partner",
              invitation: matchedItem?.invitation_id
                ? `Undangan #${matchedItem.invitation_id}`
                : matchedItem?.item_name || resolved!.name,
              nominal: formatIDR(matchedItem?.subtotal ?? tx.total),
              statusDetail,
              date: formatDateID(tx.created_at),
            };
          })
        );
      } catch {
        setSold30Days(0);
        setRevenueTotal(0);
        setRecentPurchases([]);
      }
    } catch (err) {
      setErrorMsg(
        mapAdminApiError(
          err,
          "Add-on tidak ditemukan atau sedang berstatus nonaktif di server."
        )
      );
    } finally {
      setLoading(false);
    }
  }, [rawId]);

  useEffect(() => {
    void loadAddon();
  }, [loadAddon]);

  if (loading) {
    return (
      <div className="p-8 text-center text-xs text-neutral-500">
        Memuat detail add-on dari server...
      </div>
    );
  }

  if (errorMsg || !addon) {
    return (
      <div className="max-w-[1400px] mx-auto space-y-4 pb-12 text-[#24140b]">
        <div className="bg-white border border-[#e5e0db] rounded-none p-6 text-center space-y-3">
          <p className="text-sm font-bold text-[#24140b]">
            {errorMsg || "Add-on tidak ditemukan."}
          </p>
          <button
            type="button"
            onClick={() => router.push("/admin/add-on")}
            className="bg-[#f5a638] hover:bg-[#e09228] text-[#24140b] text-xs font-bold px-4 py-2 rounded-none border border-[#e09228] cursor-pointer"
          >
            Kembali ke Daftar Add-on
          </button>
        </div>
      </div>
    );
  }

  const isActive = statusLabel === "Aktif";
  const numericPrice = Math.round(Number(addon.price) || 0);
  const billingLabel =
    addon.billing_type === "one_time"
      ? "Sekali bayar (per invitation)"
      : addon.billing_type === "monthly"
      ? "Bulanan"
      : addon.billing_type === "yearly"
      ? "Tahunan"
      : addon.billing_type;

  const handleConfirmToggleStatus = async () => {
    if (isUpdatingStatus) return;
    const nextBackendStatus: "active" | "inactive" = isActive
      ? "inactive"
      : "active";

    setIsUpdatingStatus(true);
    try {
      await updateAdminAddonStatusApi(addon.id, nextBackendStatus);
      window.dispatchEvent(new Event("inviteu_admin_addons_updated"));
      const nextLabel: "Aktif" | "Nonaktif" = isActive ? "Nonaktif" : "Aktif";
      setStatusLabel(nextLabel);
      setIsDeactivateModalOpen(false);
      setIsActivateModalOpen(false);
      setDeactivateReason("");
      showAppToast({
        title:
          nextLabel === "Nonaktif"
            ? `Add-on ${addon.name} dinonaktifkan`
            : `Add-on ${addon.name} diaktifkan kembali`,
        subtitle:
          nextLabel === "Nonaktif"
            ? "Add-on tidak lagi ditawarkan pada pembelian undangan baru"
            : "Add-on kini kembali tersedia untuk dibeli oleh Partner",
        variant: nextLabel === "Nonaktif" ? "warning" : "success",
      });
    } catch (err) {
      showAppToast({
        title: "Gagal mengubah status add-on",
        subtitle: mapAdminApiError(
          err,
          "Terjadi kesalahan saat menyimpan status add-on."
        ),
        variant: "danger",
      });
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  return (
    <div className="space-y-4 max-w-[1400px] mx-auto select-none pb-12 text-[#24140b]">
      {/* ============================================================== */}
      {/* 1. TOP HEADER                                                  */}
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
                {statusLabel}
              </span>
            </div>
          </div>
          <p className="text-xs text-[#8c827a] font-normal mt-1">
            {addon.description?.trim() ||
              `Add-on tipe ${addon.addon_type} (${addon.slug}) · ${billingLabel}`}
          </p>
        </div>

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
      {/* 2. ROW 1: 3 METRIC CARDS                                       */}
      {/* ============================================================== */}
      <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-4 gap-3.5">
        <div className="bg-white border border-[#e5e0db] rounded-none p-4">
          <span className="text-xs text-[#5e544d] font-normal block">Harga</span>
          <div className="text-2xl sm:text-[26px] font-extrabold text-[#24140b] mt-1.5 tracking-tight">
            {formatIDR(numericPrice)}
          </div>
        </div>

        <div className="bg-white border border-[#e5e0db] rounded-none p-4">
          <span className="text-xs text-[#5e544d] font-normal block">
            Terjual (30 hari)
          </span>
          <div className="text-2xl sm:text-[26px] font-extrabold text-[#24140b] mt-1.5 tracking-tight">
            {sold30Days}
          </div>
        </div>

        <div className="bg-white border border-[#e5e0db] rounded-none p-4">
          <span className="text-xs text-[#5e544d] font-normal block">
            Pendapatan
          </span>
          <div className="text-2xl sm:text-[26px] font-extrabold text-[#24140b] mt-1.5 tracking-tight">
            {formatIDRCompact(revenueTotal)}
          </div>
        </div>
      </div>

      {/* ============================================================== */}
      {/* 3. ROW 2: INFORMASI ADD-ON & ALUR ADD-ON                       */}
      {/* ============================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-stretch">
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
              <span className="text-[#5e544d]">Slug / ID</span>
              <span className="font-bold text-[#24140b]">
                {addon.slug} (#{addon.id})
              </span>
            </div>
            <div className="py-3 flex items-center justify-between gap-4">
              <span className="text-[#5e544d]">Tipe & Billing</span>
              <span className="font-bold text-[#24140b]">
                {addon.addon_type} · {billingLabel}
              </span>
            </div>
            <div className="py-3 flex items-center justify-between gap-4">
              <span className="text-[#5e544d]">Harga</span>
              <span className="font-bold text-[#24140b]">
                {formatIDR(numericPrice)}
              </span>
            </div>
            <div className="py-3 flex items-center justify-between gap-4">
              <span className="text-[#5e544d]">Status</span>
              <span className="font-bold text-[#24140b]">{statusLabel}</span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-6 bg-white border border-[#e5e0db] rounded-none p-5">
          <h2 className="text-sm font-bold text-[#24140b] mb-4">Alur add-on</h2>

          <div className="relative pl-1 space-y-5">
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
      {/* 4. ROW 3: KETENTUAN PENGGUNAAN & PEMBELIAN TERBARU             */}
      {/* ============================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-stretch">
        <div className="lg:col-span-8 bg-white border border-[#e5e0db] rounded-none p-5">
          <h2 className="text-sm font-bold text-[#24140b] mb-3">
            Ketentuan penggunaan
          </h2>

          <div className="divide-y divide-[#f0ece7] text-xs">
            <div className="py-3 flex items-center justify-between gap-4">
              <span className="text-[#5e544d]">Format video</span>
              <span className="font-bold text-[#24140b]">
                {uiMeta.formats.join(", ")}
              </span>
            </div>
            <div className="py-3 flex items-center justify-between gap-4">
              <span className="text-[#5e544d]">Ukuran maksimum</span>
              <span className="font-bold text-[#24140b]">
                {uiMeta.maxSizeMb} MB
              </span>
            </div>
            <div className="py-3 flex items-center justify-between gap-4">
              <span className="text-[#5e544d]">Durasi maksimum</span>
              <span className="font-bold text-[#24140b]">
                {uiMeta.maxDurationSec} detik
              </span>
            </div>
            <div className="py-3 flex items-center justify-between gap-4">
              <span className="text-[#5e544d]">Jumlah video</span>
              <span className="font-bold text-[#24140b]">
                {uiMeta.maxVideosPerInvitation} per invitation
              </span>
            </div>
            <div className="py-3 flex items-center justify-between gap-4">
              <span className="text-[#5e544d]">Sumber video</span>
              <span className="font-bold text-[#24140b]">
                {uiMeta.videoSource}
              </span>
            </div>
            <div className="py-3 flex items-center justify-between gap-4">
              <span className="text-[#5e544d]">Berlaku untuk</span>
              <span className="font-bold text-[#24140b]">
                Invitation yang membeli add-on
              </span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-4 bg-white border border-[#e5e0db] rounded-none p-5">
          <h2 className="text-sm font-bold text-[#24140b] mb-3">
            Pembelian terbaru
          </h2>

          {recentPurchases.length === 0 ? (
            <p className="text-xs text-[#8c827a] py-6 text-center">
              Belum ada pembelian untuk add-on ini.
            </p>
          ) : (
            <div className="divide-y divide-[#e5e0db]">
              {recentPurchases.map((trx) => {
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
          )}
        </div>
      </div>

      {/* ============================================================== */}
      {/* 5. MODAL NONAKTIFKAN ADD-ON                                    */}
      {/* ============================================================== */}
      {isDeactivateModalOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-[1px] animate-fadeIn">
          <div className="bg-white rounded-none border border-[#e5e0db] max-w-[460px] w-full p-6 shadow-2xl space-y-4">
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

            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                disabled={isUpdatingStatus}
                onClick={() => setIsDeactivateModalOpen(false)}
                className="bg-white hover:bg-neutral-50 border border-[#e5e0db] text-[#24140b] font-bold text-xs px-6 py-2 rounded-none transition-colors cursor-pointer disabled:opacity-50"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={isUpdatingStatus}
                onClick={() => void handleConfirmToggleStatus()}
                className="bg-[#3c2213] hover:bg-[#24140b] text-white font-bold text-xs px-7 py-2 rounded-none transition-colors cursor-pointer disabled:opacity-50"
              >
                {isUpdatingStatus ? "Memproses..." : "Nonaktifkan"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* 6. MODAL AKTIFKAN ADD-ON                                       */}
      {/* ============================================================== */}
      {isActivateModalOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-[1px] animate-fadeIn">
          <div className="bg-white rounded-none border border-[#e5e0db] max-w-[460px] w-full p-6 shadow-2xl space-y-4">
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

            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                disabled={isUpdatingStatus}
                onClick={() => setIsActivateModalOpen(false)}
                className="bg-white hover:bg-neutral-50 border border-[#e5e0db] text-[#24140b] font-bold text-xs px-6 py-2 rounded-none transition-colors cursor-pointer disabled:opacity-50"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={isUpdatingStatus}
                onClick={() => void handleConfirmToggleStatus()}
                className="bg-[#15803d] hover:bg-[#166534] text-white font-bold text-xs px-7 py-2 rounded-none transition-colors cursor-pointer disabled:opacity-50"
              >
                {isUpdatingStatus ? "Memproses..." : "Aktifkan"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
