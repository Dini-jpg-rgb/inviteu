"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  PackageItemData,
  getPackageById,
  updatePackage,
} from "../../data";

export default function AdminEditPackagePage() {
  const router = useRouter();
  const params = useParams();
  const rawId = (params?.id as string) || "pro";

  const [pkg, setPkg] = useState<PackageItemData | null>(null);

  // Form states matching Gambar 2
  const [packageName, setPackageName] = useState("Package Pro");
  const [tierCode, setTierCode] = useState<"Basic" | "Medium" | "Pro">("Pro");
  const [price, setPrice] = useState("500.000");
  const [status, setStatus] = useState<"Aktif" | "Nonaktif">("Aktif");
  const [description, setDescription] = useState("Untuk vendor volume tinggi");
  const [quota, setQuota] = useState(20);
  const [allowedTiers, setAllowedTiers] = useState<string[]>(["Basic", "Medium", "Pro"]);
  const [isSavedToast, setIsSavedToast] = useState(false);

  useEffect(() => {
    const data = getPackageById(rawId);
    if (data) {
      setPkg(data);
      setPackageName(`Package ${data.name}`);
      setTierCode(data.tierCode);
      setPrice(data.rawPrice.toLocaleString("id-ID"));
      setStatus(data.status);
      setDescription(data.description);
      setQuota(data.quota);
      setAllowedTiers(data.allowedTiers || ["Basic", "Medium", "Pro"]);
    }
  }, [rawId]);

  if (!pkg) {
    return (
      <div className="p-8 text-center text-xs text-neutral-500">
        Memuat form edit package...
      </div>
    );
  }

  const toggleTier = (tier: string) => {
    if (allowedTiers.includes(tier)) {
      if (allowedTiers.length > 1) {
        setAllowedTiers(allowedTiers.filter((t) => t !== tier));
      }
    } else {
      setAllowedTiers([...allowedTiers, tier]);
    }
  };

  const handleSave = () => {
    const numericPrice = parseInt(price.replace(/\D/g, ""), 10) || pkg.rawPrice;
    const cleanName = packageName.replace(/^Package\s+/i, "").trim() || pkg.name;

    let tierTemplateLabel = "Level 1";
    if (allowedTiers.includes("Pro")) {
      tierTemplateLabel = "Semua tier";
    } else if (allowedTiers.includes("Medium")) {
      tierTemplateLabel = "Level 1 - 2";
    }

    const updated: PackageItemData = {
      ...pkg,
      name: cleanName,
      tierCode: tierCode,
      priceText: `Rp ${numericPrice.toLocaleString("id-ID")}`,
      rawPrice: numericPrice,
      pricePerUnit: `Rp ${(Math.round(numericPrice / (quota || 1))).toLocaleString("id-ID")} / undangan`,
      status: status,
      description: description,
      quota: Number(quota) || 1,
      tierTemplateLabel: tierTemplateLabel,
      allowedTiers: allowedTiers,
      updatedAt: "Baru saja",
      history: [
        {
          title: `Detail package ${cleanName} diperbarui`,
          time: "Baru saja oleh Admin InviteU",
        },
        ...pkg.history,
      ],
    };

    updatePackage(updated);
    setIsSavedToast(true);

    setTimeout(() => {
      router.push(`/admin/packages/${pkg.id}`);
    }, 800);
  };

  // Format tier list for the live preview bullet
  const formattedTiers =
    allowedTiers.length === 3
      ? "Basic, Medium, dan Pro"
      : allowedTiers.length === 2
      ? `${allowedTiers[0]} dan ${allowedTiers[1]}`
      : allowedTiers[0] || "Basic";

  return (
    <div className="space-y-4 max-w-[1400px] mx-auto select-none pb-12 text-[#24140b]">
      {/* ============================================================== */}
      {/* 1. TOP HEADER                                                  */}
      {/* ============================================================== */}
      <div className="pt-0.5 pb-0.5">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#24140b] tracking-tight">
          Edit Package
        </h1>
        <p className="text-xs text-neutral-500 font-normal mt-1">
          Perubahan berlaku untuk pembelian berikutnya dan tidak mengubah transaksi yang sudah ada.
        </p>
      </div>

      {/* ============================================================== */}
      {/* 2. TWO MAIN COLUMNS: FORM (65%) & SIDEBAR PREVIEW (35%)       */}
      {/* ============================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 sm:gap-4 items-start">
        {/* ============================================================ */}
        {/* LEFT COLUMN: 8 of 12 cols (~65%)                             */}
        {/* ============================================================ */}
        <div className="lg:col-span-8 space-y-3.5 sm:space-y-4">
          {/* Card 1: Informasi dasar */}
          <div className="bg-white rounded-none border border-[#e5e0db] p-4 sm:p-5 shadow-none space-y-4">
            <h3 className="text-sm font-bold text-[#24140b]">
              Informasi dasar
            </h3>

            {/* Row 1: Nama package & Kode tier */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="text-xs font-bold text-[#24140b] block mb-1">
                  Nama package
                </label>
                <input
                  type="text"
                  value={packageName}
                  onChange={(e) => setPackageName(e.target.value)}
                  className="w-full border border-[#e5e0db] rounded-none px-3 py-2 text-xs font-semibold text-[#24140b] focus:outline-none focus:border-[#f5a638]"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-[#24140b] block mb-1">
                  Kode tier
                </label>
                <select
                  value={tierCode}
                  onChange={(e) => setTierCode(e.target.value as "Basic" | "Medium" | "Pro")}
                  className="w-full border border-[#e5e0db] rounded-none px-3 py-2 text-xs font-semibold text-[#24140b] focus:outline-none focus:border-[#f5a638] bg-white cursor-pointer"
                >
                  <option value="Basic">Basic</option>
                  <option value="Medium">Medium</option>
                  <option value="Pro">Pro</option>
                </select>
              </div>
            </div>

            {/* Row 2: Harga (IDR) & Status */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="text-xs font-bold text-[#24140b] block mb-1">
                  Harga (IDR)
                </label>
                <input
                  type="text"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  className="w-full border border-[#e5e0db] rounded-none px-3 py-2 text-xs font-semibold text-[#24140b] focus:outline-none focus:border-[#f5a638]"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-[#24140b] block mb-1">
                  Status
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as "Aktif" | "Nonaktif")}
                  className="w-full border border-[#e5e0db] rounded-none px-3 py-2 text-xs font-semibold text-[#24140b] focus:outline-none focus:border-[#f5a638] bg-white cursor-pointer"
                >
                  <option value="Aktif">Aktif</option>
                  <option value="Nonaktif">Nonaktif</option>
                </select>
              </div>
            </div>

            {/* Row 3: Deskripsi singkat */}
            <div>
              <label className="text-xs font-bold text-[#24140b] block mb-1">
                Deskripsi singkat
              </label>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full border border-[#e5e0db] rounded-none px-3 py-2 text-xs text-[#24140b] focus:outline-none focus:border-[#f5a638]"
              />
            </div>
          </div>

          {/* Card 2: Batasan */}
          <div className="bg-white rounded-none border border-[#e5e0db] p-4 sm:p-5 shadow-none space-y-3">
            <h3 className="text-sm font-bold text-[#24140b]">
              Batasan
            </h3>

            <div>
              <label className="text-xs font-bold text-[#24140b] block mb-1">
                Quota invitation (jumlah publish)
              </label>
              <input
                type="number"
                min={1}
                value={quota}
                onChange={(e) => setQuota(Number(e.target.value))}
                className="w-full max-w-sm border border-[#e5e0db] rounded-none px-3 py-2 text-xs font-semibold text-[#24140b] focus:outline-none focus:border-[#f5a638]"
              />
              <span className="text-[11px] text-neutral-400 block mt-1.5 font-normal">
                Quota berkurang 1 saat invitation pertama kali dipublish.
              </span>
            </div>
          </div>

          {/* Card 3: Template yang bisa diakses */}
          <div className="bg-white rounded-none border border-[#e5e0db] p-4 sm:p-5 shadow-none space-y-3">
            <h3 className="text-sm font-bold text-[#24140b]">
              Template yang bisa diakses
            </h3>

            <div className="space-y-2">
              {/* Basic */}
              <div
                onClick={() => toggleTier("Basic")}
                className="border border-[#e5e0db] rounded-none p-3 flex items-center gap-3 cursor-pointer hover:bg-[#faf7f3] transition-colors"
              >
                <div
                  className={`w-4 h-4 rounded-none flex items-center justify-center text-[10px] font-bold text-white shrink-0 ${
                    allowedTiers.includes("Basic")
                      ? "bg-[#24140b] border border-[#24140b]"
                      : "bg-white border border-[#e5e0db]"
                  }`}
                >
                  {allowedTiers.includes("Basic") && "✓"}
                </div>
                <div>
                  <span className="text-xs font-bold text-[#24140b] block">
                    Basic
                  </span>
                  <span className="text-[11px] text-neutral-400 block font-normal">
                    10 template
                  </span>
                </div>
              </div>

              {/* Medium */}
              <div
                onClick={() => toggleTier("Medium")}
                className="border border-[#e5e0db] rounded-none p-3 flex items-center gap-3 cursor-pointer hover:bg-[#faf7f3] transition-colors"
              >
                <div
                  className={`w-4 h-4 rounded-none flex items-center justify-center text-[10px] font-bold text-white shrink-0 ${
                    allowedTiers.includes("Medium")
                      ? "bg-[#24140b] border border-[#24140b]"
                      : "bg-white border border-[#e5e0db]"
                  }`}
                >
                  {allowedTiers.includes("Medium") && "✓"}
                </div>
                <div>
                  <span className="text-xs font-bold text-[#24140b] block">
                    Medium
                  </span>
                  <span className="text-[11px] text-neutral-400 block font-normal">
                    20 template
                  </span>
                </div>
              </div>

              {/* Pro */}
              <div
                onClick={() => toggleTier("Pro")}
                className="border border-[#e5e0db] rounded-none p-3 flex items-center gap-3 cursor-pointer hover:bg-[#faf7f3] transition-colors"
              >
                <div
                  className={`w-4 h-4 rounded-none flex items-center justify-center text-[10px] font-bold text-white shrink-0 ${
                    allowedTiers.includes("Pro")
                      ? "bg-[#24140b] border border-[#24140b]"
                      : "bg-white border border-[#e5e0db]"
                  }`}
                >
                  {allowedTiers.includes("Pro") && "✓"}
                </div>
                <div>
                  <span className="text-xs font-bold text-[#24140b] block">
                    Pro
                  </span>
                  <span className="text-[11px] text-neutral-400 block font-normal">
                    30 template
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ============================================================ */}
        {/* RIGHT COLUMN: 4 of 12 cols (~35%)                            */}
        {/* ============================================================ */}
        <div className="lg:col-span-4 space-y-3.5 sm:space-y-4">
          {/* Card 1: Pratinjau untuk Partner */}
          <div className="bg-white rounded-none border border-[#e5e0db] p-4 sm:p-5 shadow-none space-y-3">
            <h3 className="text-sm font-bold text-[#24140b]">
              Pratinjau untuk Partner
            </h3>

            {/* Orange Card Preview Matching Gambar 2 Exactly */}
            <div className="bg-[#f5a638] rounded-none p-5 sm:p-6 text-[#24140b] space-y-4 shadow-none">
              <div>
                <h4 className="text-2xl font-black text-[#24140b] tracking-tight">
                  {tierCode}
                </h4>
                <p className="text-xs text-[#24140b]/80 font-medium mt-0.5">
                  {description || "Untuk vendor volume tinggi"}
                </p>
              </div>

              <div className="text-2xl sm:text-3xl font-black text-[#24140b] tracking-tight">
                Rp {price || "500.000"}
              </div>

              {/* Bullet Features */}
              <div className="space-y-2 text-xs font-semibold text-[#24140b]">
                <div className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#24140b] shrink-0" />
                  <span>{quota} invitation</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#24140b] shrink-0" />
                  <span>Template {formattedTiers}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#24140b] shrink-0" />
                  <span>Add-on Video Greeting tersedia</span>
                </div>
              </div>

              {/* 2 Buttons Inside Orange Card: Pilih Package & Lihat Detail */}
              <div className="flex items-center gap-2.5 pt-2">
                <button
                  type="button"
                  className="flex-1 bg-[#24140b] hover:bg-black text-white text-xs font-bold py-2.5 px-3 rounded-none transition-colors shadow-2xs text-center cursor-pointer"
                >
                  Pilih Package
                </button>
                <button
                  type="button"
                  className="flex-1 bg-white hover:bg-neutral-50 text-[#24140b] text-xs font-bold py-2.5 px-3 rounded-none transition-colors shadow-2xs text-center cursor-pointer"
                >
                  Lihat Detail
                </button>
              </div>
            </div>
          </div>

          {/* Card 2: Dampak perubahan */}
          <div className="bg-white rounded-none border border-[#e5e0db] p-4 sm:p-5 shadow-none space-y-2">
            <h3 className="text-sm font-bold text-[#24140b] mb-3">
              Dampak perubahan
            </h3>

            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between py-1.5 border-b border-neutral-100">
                <span className="text-neutral-500">Partner aktif memakai package ini</span>
                <span className="font-bold text-[#24140b]">
                  {pkg.id === "pro" ? 5 : pkg.activePartners}
                </span>
              </div>

              <div className="flex items-center justify-between py-1.5 border-b border-neutral-100">
                <span className="text-neutral-500">Transaksi tercatat tidak berubah</span>
                <span className="font-bold text-[#24140b]">Ya</span>
              </div>

              <div className="flex items-center justify-between py-1.5 border-b border-neutral-100">
                <span className="text-neutral-500">Berlaku untuk</span>
                <span className="font-bold text-[#24140b]">Pembelian berikutnya</span>
              </div>

              <div className="flex items-center justify-between py-1.5">
                <span className="text-neutral-500">Terakhir diubah</span>
                <span className="font-bold text-[#24140b]">12 Nov 2026</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ============================================================== */}
      {/* 3. BOTTOM FOOTER ACTION BAR (KOTAK / SHARP)                    */}
      {/* ============================================================== */}
      <div className="bg-white border border-[#e5e0db] rounded-none p-3.5 flex flex-col sm:flex-row items-center justify-between gap-3 shadow-none">
        <span className="text-xs text-neutral-400 font-medium">
          Ada perubahan yang belum disimpan.
        </span>

        <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
          <Link
            href={`/admin/packages/${pkg.id}`}
            className="bg-white hover:bg-neutral-50 border border-[#e5e0db] text-[#24140b] font-bold text-xs px-5 py-2 rounded-none transition-colors shadow-2xs text-center"
          >
            Batal
          </Link>

          <button
            type="button"
            onClick={handleSave}
            className="bg-[#f5a638] hover:bg-[#e09228] text-[#24140b] font-bold text-xs px-5 py-2 rounded-none border border-[#e09228] transition-colors shadow-2xs cursor-pointer"
          >
            Simpan Perubahan
          </button>
        </div>
      </div>

      {/* Toast Notification */}
      {isSavedToast && (
        <div className="fixed bottom-6 right-6 bg-[#24140b] text-white px-4 py-2.5 rounded-none shadow-lg text-xs font-bold animate-fadeIn z-50 flex items-center gap-2">
          <span className="text-emerald-400">✓</span>
          <span>Perubahan package berhasil disimpan!</span>
        </div>
      )}
    </div>
  );
}
