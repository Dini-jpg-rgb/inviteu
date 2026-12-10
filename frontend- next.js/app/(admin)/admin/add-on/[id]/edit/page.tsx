"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { showAppToast } from "@/components/ui/GlobalToast";
import {
  BackendAddonDTO,
  getAdminAddonByIdApi,
  listAdminAddonsApi,
  updateAdminAddonApi,
  updateAdminAddonStatusApi,
  listAdminTransactionsApi,
  formatIDR,
  formatNumberID,
  mapAdminApiError,
} from "@/lib/admin-api";
import { AddonStatus } from "../../data";

const ALL_VIDEO_FORMATS = ["MP4", "MOV", "WebM"] as const;
const ADDON_META_STORAGE_KEY = "inviteu_admin_addon_meta_v1";

interface LocalAddonUiMeta {
  formats: string[];
  maxSizeMb: number;
  maxDurationSec: number;
  maxVideosPerInvitation: number;
  videoSource: string;
  partnerTermsText: string;
}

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
    return entry ? { ...DEFAULT_VIDEO_META, ...entry } : DEFAULT_VIDEO_META;
  } catch {
    return DEFAULT_VIDEO_META;
  }
}

function saveAddonUiMeta(addonId: number, meta: LocalAddonUiMeta): void {
  if (typeof window === "undefined") return;
  try {
    const raw = localStorage.getItem(ADDON_META_STORAGE_KEY);
    const map = raw ? (JSON.parse(raw) as Record<string, LocalAddonUiMeta>) : {};
    map[String(addonId)] = meta;
    localStorage.setItem(ADDON_META_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // ignore
  }
}

function isWithinLast30Days(iso: string): boolean {
  const ts = new Date(iso).getTime();
  if (Number.isNaN(ts)) return false;
  return ts >= Date.now() - 30 * 24 * 60 * 60 * 1000;
}

export default function AdminEditAddonPage() {
  const params = useParams();
  const router = useRouter();
  const rawId = (params?.id as string) || "";

  const [addon, setAddon] = useState<BackendAddonDTO | null>(null);
  const [paid30Days, setPaid30Days] = useState(0);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  // Editable form states
  const [name, setName] = useState("");
  const [status, setStatus] = useState<AddonStatus>("Aktif");
  const [partnerDesc, setPartnerDesc] = useState("");
  const [priceInput, setPriceInput] = useState("0");
  const [formats, setFormats] = useState<string[]>(["MP4", "MOV"]);
  const [maxSizeMb, setMaxSizeMb] = useState<number>(50);
  const [maxDurationSec, setMaxDurationSec] = useState<number>(60);
  const [maxVideos, setMaxVideos] = useState<number>(1);
  const [videoSource, setVideoSource] = useState<string>("Unggah file");
  const [partnerTermsText, setPartnerTermsText] = useState<string>("");

  const loadData = useCallback(async () => {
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
      setName(resolved.name);
      setStatus(
        resolved.status.toLowerCase() === "active" ? "Aktif" : "Nonaktif"
      );
      setPartnerDesc(resolved.description || "");
      setPriceInput(formatNumberID(Math.round(Number(resolved.price) || 0)));

      const meta = readAddonUiMeta(resolved.id);
      setFormats([...meta.formats]);
      setMaxSizeMb(meta.maxSizeMb);
      setMaxDurationSec(meta.maxDurationSec);
      setMaxVideos(meta.maxVideosPerInvitation);
      setVideoSource(meta.videoSource);
      setPartnerTermsText(meta.partnerTermsText);

      // Count real paid purchases in last 30 days
      try {
        const txRes = await listAdminTransactionsApi({
          item_type: "addon",
          limit: 100,
        });
        const lowerName = resolved.name.trim().toLowerCase();
        let count = 0;
        for (const tx of txRes.transactions) {
          if (tx.status.toLowerCase() !== "paid") continue;
          if (!isWithinLast30Days(tx.payment?.paid_at || tx.created_at)) continue;
          for (const item of tx.items || []) {
            if (
              item.item_type === "addon" &&
              (item.item_reference_id === resolved!.id ||
                item.item_name.trim().toLowerCase() === lowerName)
            ) {
              count += item.quantity || 1;
            }
          }
        }
        setPaid30Days(count);
      } catch {
        setPaid30Days(0);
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
    void loadData();
  }, [loadData]);

  if (loading) {
    return (
      <div className="p-8 text-center text-xs text-neutral-500">
        Memuat form edit add-on...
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

  const numericPrice = parseInt(priceInput.replace(/\D/g, ""), 10) || 0;

  const handlePriceChange = (val: string) => {
    const digits = val.replace(/\D/g, "");
    if (!digits) {
      setPriceInput("");
      return;
    }
    setPriceInput(formatNumberID(parseInt(digits, 10)));
  };

  const toggleFormat = (fmt: string) => {
    setFormats((prev) => {
      if (prev.includes(fmt)) {
        if (prev.length === 1) return prev;
        return prev.filter((f) => f !== fmt);
      }
      return [...prev, fmt];
    });
  };

  const handleSave = async () => {
    if (isSaving) return;

    const trimmedName = name.trim();
    if (!trimmedName) {
      showAppToast({
        title: "Nama add-on wajib diisi",
        subtitle: "Masukkan nama add-on yang valid.",
        variant: "warning",
      });
      return;
    }

    setIsSaving(true);
    try {
      await updateAdminAddonApi(addon.id, {
        name: trimmedName,
        description: partnerDesc.trim() || null,
        price: numericPrice,
      });

      const currentActive = addon.status.toLowerCase() === "active";
      const wantActive = status === "Aktif";
      if (currentActive !== wantActive) {
        await updateAdminAddonStatusApi(
          addon.id,
          wantActive ? "active" : "inactive"
        );
      }

      saveAddonUiMeta(addon.id, {
        formats,
        maxSizeMb: Number(maxSizeMb) || 50,
        maxDurationSec: Number(maxDurationSec) || 60,
        maxVideosPerInvitation: Number(maxVideos) || 1,
        videoSource,
        partnerTermsText,
      });

      showAppToast({
        title: "Perubahan add-on berhasil disimpan",
        subtitle: `${trimmedName} · ${formatIDR(numericPrice)} tersimpan di database`,
        variant: "success",
      });

      if (!wantActive) {
        router.push("/admin/add-on");
      } else {
        router.push(`/admin/add-on/${addon.id}`);
      }
    } catch (err) {
      showAppToast({
        title: "Gagal menyimpan perubahan add-on",
        subtitle: mapAdminApiError(
          err,
          "Periksa kembali data add-on dan coba lagi."
        ),
        variant: "danger",
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-4 max-w-[1400px] mx-auto select-none pb-12 text-[#24140b]">
      {/* ============================================================== */}
      {/* 1. TOP HEADER                                                  */}
      {/* ============================================================== */}
      <div className="pt-0.5 pb-0.5">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#24140b] tracking-tight">
          Edit Add-on
        </h1>
        <p className="text-xs text-[#8c827a] font-normal mt-1">
          {addon.name}. Perubahan harga berlaku untuk pembelian berikutnya.
        </p>
      </div>

      {/* ============================================================== */}
      {/* 2. TWO MAIN COLUMNS: LEFT FORM (8 cols) & RIGHT PREVIEW (4)    */}
      {/* ============================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        <div className="lg:col-span-8 bg-white border border-[#e5e0db] rounded-none p-5 space-y-6">
          {/* Section A: Informasi add-on */}
          <div className="space-y-4">
            <h2 className="text-sm font-bold text-[#24140b]">
              Informasi add-on
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-[#24140b] block mb-1.5">
                  Nama add-on
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full border border-[#cfc6be] rounded-none px-3 py-2 text-xs text-[#24140b] focus:outline-none focus:border-[#f5a638]"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-[#24140b] block mb-1.5">
                  Status
                </label>
                <div className="relative">
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as AddonStatus)}
                    className="w-full appearance-none border border-[#cfc6be] rounded-none px-3 pr-8 py-2 text-xs text-[#24140b] bg-white focus:outline-none focus:border-[#f5a638] cursor-pointer"
                  >
                    <option value="Aktif">Aktif</option>
                    <option value="Nonaktif">Nonaktif</option>
                  </select>
                  <svg
                    className="w-3.5 h-3.5 text-[#5e544d] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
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
                </div>
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-[#24140b] block mb-1.5">
                Deskripsi untuk Partner
              </label>
              <textarea
                rows={2}
                value={partnerDesc}
                onChange={(e) => setPartnerDesc(e.target.value)}
                className="w-full border border-[#cfc6be] rounded-none px-3 py-2 text-xs text-[#24140b] focus:outline-none focus:border-[#f5a638] resize-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-[#24140b] block mb-1.5">
                  Harga (IDR)
                </label>
                <input
                  type="text"
                  value={priceInput}
                  onChange={(e) => handlePriceChange(e.target.value)}
                  className="w-full border border-[#cfc6be] rounded-none px-3 py-2 text-xs text-[#24140b] focus:outline-none focus:border-[#f5a638]"
                />
              </div>
            </div>
          </div>

          <hr className="border-[#f0ece7]" />

          {/* Section B: Ketentuan penggunaan */}
          <div className="space-y-4">
            <h2 className="text-sm font-bold text-[#24140b]">
              Ketentuan penggunaan
            </h2>

            <div>
              <label className="text-xs font-bold text-[#24140b] block mb-2">
                Format video
              </label>
              <div className="flex items-center gap-5">
                {ALL_VIDEO_FORMATS.map((fmt) => {
                  const checked = formats.includes(fmt);
                  return (
                    <label
                      key={fmt}
                      className="flex items-center gap-2 text-xs text-[#24140b] cursor-pointer"
                    >
                      <button
                        type="button"
                        role="checkbox"
                        aria-checked={checked}
                        onClick={() => toggleFormat(fmt)}
                        className={`w-4 h-4 rounded-none flex items-center justify-center text-[10px] font-bold transition-colors cursor-pointer ${
                          checked
                            ? "bg-[#3c2213] text-white border border-[#3c2213]"
                            : "bg-white text-transparent border border-[#cfc6be]"
                        }`}
                      >
                        ✓
                      </button>
                      <span>{fmt}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-[#24140b] block mb-1.5">
                  Ukuran maksimum (MB)
                </label>
                <input
                  type="number"
                  min={1}
                  value={maxSizeMb}
                  onChange={(e) => setMaxSizeMb(Number(e.target.value))}
                  className="w-full border border-[#cfc6be] rounded-none px-3 py-2 text-xs text-[#24140b] focus:outline-none focus:border-[#f5a638]"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-[#24140b] block mb-1.5">
                  Durasi maksimum (detik)
                </label>
                <input
                  type="number"
                  min={1}
                  value={maxDurationSec}
                  onChange={(e) => setMaxDurationSec(Number(e.target.value))}
                  className="w-full border border-[#cfc6be] rounded-none px-3 py-2 text-xs text-[#24140b] focus:outline-none focus:border-[#f5a638]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-[#24140b] block mb-1.5">
                  Jumlah video per invitation
                </label>
                <input
                  type="number"
                  min={1}
                  value={maxVideos}
                  onChange={(e) => setMaxVideos(Number(e.target.value))}
                  className="w-full border border-[#cfc6be] rounded-none px-3 py-2 text-xs text-[#24140b] focus:outline-none focus:border-[#f5a638]"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-[#24140b] block mb-1.5">
                  Sumber video
                </label>
                <div className="relative">
                  <select
                    value={videoSource}
                    onChange={(e) => setVideoSource(e.target.value)}
                    className="w-full appearance-none border border-[#cfc6be] rounded-none px-3 pr-8 py-2 text-xs text-[#24140b] bg-white focus:outline-none focus:border-[#f5a638] cursor-pointer"
                  >
                    <option value="Unggah file">Unggah file</option>
                    <option value="Tautan URL">Tautan URL</option>
                  </select>
                  <svg
                    className="w-3.5 h-3.5 text-[#5e544d] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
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
                </div>
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-[#24140b] block mb-1.5">
                Teks ketentuan untuk Partner
              </label>
              <textarea
                rows={2}
                value={partnerTermsText}
                onChange={(e) => setPartnerTermsText(e.target.value)}
                className="w-full border border-[#cfc6be] rounded-none px-3 py-2 text-xs text-[#24140b] focus:outline-none focus:border-[#f5a638] resize-none"
              />
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN */}
        <div className="lg:col-span-4 flex flex-col gap-4">
          <div className="bg-white border border-[#e5e0db] rounded-none p-5 flex-1">
            <h2 className="text-sm font-bold text-[#24140b] mb-3.5">
              Pratinjau di Invitation Builder
            </h2>

            <div className="border border-[#a8a098] rounded-none p-3.5 bg-white">
              <div className="text-xs font-bold text-[#24140b] mb-2.5">
                Digital Gift
              </div>

              <div className="bg-[#fcecd2] rounded-none p-3.5 space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-[#f5a638] flex items-center justify-center shrink-0">
                    <svg
                      className="w-3.5 h-3.5 text-[#24140b] ml-0.5"
                      viewBox="0 0 24 24"
                      fill="currentColor"
                    >
                      <path d="M8 5v14l11-7z" />
                    </svg>
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-[#24140b] truncate">
                      {name || addon.name}
                    </div>
                    <div className="text-[11px] text-[#8c6b48] mt-0.5">
                      Add-on {formatIDR(numericPrice)}
                    </div>
                  </div>
                </div>

                <div className="flex justify-end">
                  <span className="bg-[#f5a638] text-[#24140b] text-[11px] font-bold px-4 py-1.5 rounded-none inline-block">
                    Tambah
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white border border-[#e5e0db] rounded-none p-5 flex-1">
            <h2 className="text-sm font-bold text-[#24140b] mb-3">
              Dampak perubahan
            </h2>

            <div className="divide-y divide-[#f0ece7] text-xs">
              <div className="py-2.5 flex items-center justify-between gap-4">
                <span className="text-[#5e544d]">Dibeli (30 hari)</span>
                <span className="font-bold text-[#24140b]">{paid30Days}</span>
              </div>
              <div className="py-2.5 flex items-center justify-between gap-4">
                <span className="text-[#5e544d]">Berlaku untuk</span>
                <span className="font-bold text-[#24140b]">
                  Pembelian berikutnya
                </span>
              </div>
              <div className="py-2.5 flex items-center justify-between gap-4">
                <span className="text-[#5e544d]">Pembelian yang ada</span>
                <span className="font-bold text-[#24140b]">Tidak berubah</span>
              </div>
              <div className="py-2.5 flex items-center justify-between gap-4">
                <span className="text-[#5e544d]">Slug add-on</span>
                <span className="font-bold text-[#24140b]">{addon.slug}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ============================================================== */}
      {/* 3. BOTTOM FOOTER BAR                                           */}
      {/* ============================================================== */}
      <div className="bg-white border border-[#e5e0db] rounded-none px-5 py-3 flex flex-col sm:flex-row items-center justify-between gap-3">
        <span className="text-xs text-[#8c827a]">
          Perubahan nama, deskripsi, harga, dan status akan disimpan langsung ke server.
        </span>

        <div className="flex items-center gap-2.5">
          <Link
            href={`/admin/add-on/${addon.id}`}
            className="bg-white hover:bg-neutral-50 border border-[#e5e0db] text-[#24140b] text-xs font-bold px-6 py-2 rounded-none transition-colors"
          >
            Batal
          </Link>
          <button
            type="button"
            disabled={isSaving}
            onClick={() => void handleSave()}
            className="bg-[#f5a638] hover:bg-[#e09228] border border-[#e09228] text-[#24140b] text-xs font-bold px-6 py-2 rounded-none transition-colors cursor-pointer disabled:opacity-50"
          >
            {isSaving ? "Menyimpan..." : "Simpan Perubahan"}
          </button>
        </div>
      </div>
    </div>
  );
}
