"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { showAppToast } from "@/components/ui/GlobalToast";
import { ApiError } from "@/lib/api-client";
import {
  fetchAdminAddons,
  fetchAdminAddonById,
  mapAdminStatusToBackendStatus,
  mapBackendAddonToAdminItem,
  updateAdminAddonApi,
  updateAdminAddonStatusApi,
} from "@/lib/widgets-addons-api";
import {
  AddonItemData,
  AddonStatus,
  formatRupiah,
  getAddonById,
  updateAddon,
} from "../../data";

const ALL_VIDEO_FORMATS = ["MP4", "MOV", "WebM"] as const;

export default function AdminEditAddonPage() {
  const params = useParams();
  const router = useRouter();
  const rawId = (params?.id as string) || "video-greeting";

  const [addon, setAddon] = useState<AddonItemData | null>(null);

  // Editable form states matching Gambar 2
  const [name, setName] = useState("Video Greeting");
  const [status, setStatus] = useState<AddonStatus>("Aktif");
  const [partnerDesc, setPartnerDesc] = useState("");
  const [priceInput, setPriceInput] = useState("100.000");
  const [formats, setFormats] = useState<string[]>(["MP4", "MOV"]);
  const [maxSizeMb, setMaxSizeMb] = useState<number>(50);
  const [maxDurationSec, setMaxDurationSec] = useState<number>(60);
  const [maxVideos, setMaxVideos] = useState<number>(1);
  const [videoSource, setVideoSource] = useState<string>("Unggah file");
  const [partnerTermsText, setPartnerTermsText] = useState<string>("");

  useEffect(() => {
    const applyFormData = (data: AddonItemData) => {
      setAddon(data);
      setName(data.name);
      setStatus(data.status);
      setPartnerDesc(data.partnerDesc);
      setPriceInput(data.price.toLocaleString("id-ID"));
      setFormats([...data.formats]);
      setMaxSizeMb(data.maxSizeMb);
      setMaxDurationSec(data.maxDurationSec);
      setMaxVideos(data.maxVideosPerInvitation);
      setVideoSource(data.videoSource);
      setPartnerTermsText(data.partnerTermsText);
    };

    const localData = getAddonById(rawId);
    applyFormData(localData);

    const controller = new AbortController();
    let active = true;

    const syncFromBackend = async () => {
      try {
        const numericId = Number(rawId);
        if (Number.isInteger(numericId) && numericId > 0) {
          const remote = await fetchAdminAddonById(numericId, controller.signal);
          if (!active) return;
          applyFormData(mapBackendAddonToAdminItem(remote, localData));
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
          applyFormData(mapBackendAddonToAdminItem(matched, localData));
        }
      } catch (err) {
        if (!active || controller.signal.aborted) return;
        showAppToast({
          title: "Gagal memuat data add-on dari server",
          subtitle: err instanceof ApiError ? err.message : undefined,
          variant: "danger",
        });
      }
    };

    void syncFromBackend();
    return () => {
      active = false;
      controller.abort();
    };
  }, [rawId]);

  if (!addon) {
    return (
      <div className="p-8 text-center text-xs text-neutral-500">
        Memuat form edit add-on...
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
    setPriceInput(parseInt(digits, 10).toLocaleString("id-ID"));
  };

  const toggleFormat = (fmt: string) => {
    setFormats((prev) => {
      if (prev.includes(fmt)) {
        if (prev.length === 1) return prev; // Keep at least one format selected
        return prev.filter((f) => f !== fmt);
      }
      return [...prev, fmt];
    });
  };

  const handleSave = async () => {
    const cleanName = name.trim() || addon.name;
    const finalPrice = numericPrice || addon.price;

    if (addon.backendId) {
      try {
        await updateAdminAddonApi(addon.backendId, {
          name: cleanName,
          description: partnerDesc.trim() || null,
          price: finalPrice,
        });
        if (status !== addon.status) {
          await updateAdminAddonStatusApi(
            addon.backendId,
            mapAdminStatusToBackendStatus(status)
          );
        }
      } catch (err) {
        showAppToast({
          title: "Gagal menyimpan perubahan add-on",
          subtitle: err instanceof ApiError ? err.message : undefined,
          variant: "danger",
        });
        return;
      }
    }

    const updated: AddonItemData = {
      ...addon,
      name: cleanName,
      status,
      partnerDesc,
      price: finalPrice,
      formats,
      maxSizeMb: Number(maxSizeMb) || 50,
      maxDurationSec: Number(maxDurationSec) || 60,
      maxVideosPerInvitation: Number(maxVideos) || 1,
      videoSource,
      partnerTermsText,
      lastModified: "Hari ini",
      lastModifiedEditCard: "Hari ini",
    };

    updateAddon(updated);
    showAppToast({
      title: "Perubahan add-on berhasil disimpan",
      subtitle: `${updated.name} · ${formatRupiah(updated.price)} per undangan`,
      variant: "success",
    });
    setTimeout(() => {
      router.push(`/admin/add-on/${addon.id}`);
    }, 600);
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
        {/* LEFT COLUMN: Single Unified Form Card (Informasi + Ketentuan) */}
        <div className="lg:col-span-8 bg-white border border-[#e5e0db] rounded-none p-5 space-y-6">
          {/* Section A: Informasi add-on */}
          <div className="space-y-4">
            <h2 className="text-sm font-bold text-[#24140b]">
              Informasi add-on
            </h2>

            {/* Row 1: Nama add-on & Status */}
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

            {/* Row 2: Deskripsi untuk Partner */}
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

            {/* Row 3: Harga (IDR) */}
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

            {/* Format video Checkboxes */}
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

            {/* Ukuran maksimum (MB) & Durasi maksimum (detik) */}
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

            {/* Jumlah video per invitation & Sumber video */}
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

            {/* Teks ketentuan untuk Partner */}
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

        {/* RIGHT COLUMN: Pratinjau di Invitation Builder & Dampak perubahan */}
        <div className="lg:col-span-4 flex flex-col gap-4">
          {/* Card 1: Pratinjau di Invitation Builder */}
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
                      {name || "Video Greeting"}
                    </div>
                    <div className="text-[11px] text-[#8c6b48] mt-0.5">
                      Add-on {formatRupiah(numericPrice)}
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

          {/* Card 2: Dampak perubahan */}
          <div className="bg-white border border-[#e5e0db] rounded-none p-5 flex-1">
            <h2 className="text-sm font-bold text-[#24140b] mb-3">
              Dampak perubahan
            </h2>

            <div className="divide-y divide-[#f0ece7] text-xs">
              <div className="py-2.5 flex items-center justify-between gap-4">
                <span className="text-[#5e544d]">Dibeli (30 hari)</span>
                <span className="font-bold text-[#24140b]">
                  {addon.paid30Days}
                </span>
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
                <span className="text-[#5e544d]">Terakhir diubah</span>
                <span className="font-bold text-[#24140b]">
                  {addon.lastModifiedEditCard}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ============================================================== */}
      {/* 3. BOTTOM FOOTER BAR (Batal & Simpan Perubahan)                */}
      {/* ============================================================== */}
      <div className="bg-white border border-[#e5e0db] rounded-none px-5 py-3 flex flex-col sm:flex-row items-center justify-between gap-3">
        <span className="text-xs text-[#8c827a]">
          Ada perubahan yang belum disimpan.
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
            onClick={handleSave}
            className="bg-[#f5a638] hover:bg-[#e09228] border border-[#e09228] text-[#24140b] text-xs font-bold px-6 py-2 rounded-none transition-colors cursor-pointer"
          >
            Simpan Perubahan
          </button>
        </div>
      </div>
    </div>
  );
}
