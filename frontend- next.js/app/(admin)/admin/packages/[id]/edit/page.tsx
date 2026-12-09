"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { showAppToast } from "@/components/ui/GlobalToast";
import {
  PackageItemData,
  PackageTierCode,
  DEFAULT_PACKAGE_DESCRIPTIONS,
  getPackageById,
  updatePackage,
  sortPackageTiers,
  formatAllowedTiersBullet,
  formatLockedTiersBullet,
  formatTierTemplateLabel,
  buildAccessibleTemplates,
} from "../../data";

const TIER_CHECKBOX_OPTIONS: { tier: PackageTierCode; subtitle: string }[] = [
  { tier: "Tier 1", subtitle: "10 template" },
  { tier: "Tier 2", subtitle: "20 template" },
  { tier: "Tier 3", subtitle: "30 template" },
];

export default function AdminEditPackagePage() {
  const router = useRouter();
  const params = useParams();
  const rawId = (params?.id as string) || "pro";

  const [pkg, setPkg] = useState<PackageItemData | null>(null);

  const [packageName, setPackageName] = useState("Package Basic");
  const [tierCode, setTierCode] = useState<PackageTierCode>("Tier 1");
  const [price, setPrice] = useState("150.000");
  const [status, setStatus] = useState<"Aktif" | "Nonaktif">("Aktif");
  const [descriptions, setDescriptions] = useState<string[]>([
    ...DEFAULT_PACKAGE_DESCRIPTIONS,
  ]);
  const [quota, setQuota] = useState(10);
  const [allowedTiers, setAllowedTiers] = useState<PackageTierCode[]>(["Tier 1"]);

  useEffect(() => {
    const data = getPackageById(rawId);
    if (data) {
      setPkg(data);
      setPackageName(`Package ${data.name}`);
      setTierCode(data.tierCode);
      setPrice(data.rawPrice.toLocaleString("id-ID"));
      setStatus(data.status);
      setDescriptions(
        data.descriptions && data.descriptions.length > 0
          ? [...data.descriptions]
          : [...DEFAULT_PACKAGE_DESCRIPTIONS]
      );
      setQuota(data.quota);
      setAllowedTiers(
        data.allowedTiers && data.allowedTiers.length > 0
          ? sortPackageTiers(data.allowedTiers)
          : ["Tier 1"]
      );
    }
  }, [rawId]);

  if (!pkg) {
    return (
      <div className="p-8 text-center text-xs text-neutral-500">
        Memuat form edit package...
      </div>
    );
  }

  const toggleTier = (tier: PackageTierCode) => {
    if (allowedTiers.includes(tier)) {
      if (allowedTiers.length > 1) {
        setAllowedTiers(sortPackageTiers(allowedTiers.filter((t) => t !== tier)));
      }
    } else {
      setAllowedTiers(sortPackageTiers([...allowedTiers, tier]));
    }
  };

  const handleDescriptionChange = (index: number, value: string) => {
    setDescriptions((prev) => prev.map((item, idx) => (idx === index ? value : item)));
  };

  const handleAddDescription = () => {
    setDescriptions((prev) => [...prev, ""]);
  };

  const handleRemoveDescription = (index: number) => {
    setDescriptions((prev) => {
      if (prev.length <= 1) return prev;
      return prev.filter((_, idx) => idx !== index);
    });
  };

  const handleSave = () => {
    const numericPrice = parseInt(price.replace(/\D/g, ""), 10) || pkg.rawPrice;
    const cleanName = packageName.replace(/^Package\s+/i, "").trim() || pkg.name;
    const sortedTiers = sortPackageTiers(allowedTiers);
    const cleanedDescriptions = descriptions
      .map((d) => d.trim())
      .filter((d) => d.length > 0);
    const finalDescriptions =
      cleanedDescriptions.length > 0
        ? cleanedDescriptions
        : [...DEFAULT_PACKAGE_DESCRIPTIONS];

    const changedParts: string[] = [];
    if (numericPrice !== pkg.rawPrice) {
      changedParts.push(`harga menjadi Rp ${numericPrice.toLocaleString("id-ID")}`);
    }
    if ((Number(quota) || 1) !== pkg.quota) {
      changedParts.push(`quota menjadi ${Number(quota) || 1} invitation`);
    }
    if (tierCode !== pkg.tierCode) {
      changedParts.push(`kode tier menjadi ${tierCode}`);
    }
    if (sortedTiers.join(",") !== (pkg.allowedTiers || []).join(",")) {
      changedParts.push(`akses ${formatAllowedTiersBullet(sortedTiers, false)}`);
    }
    if (finalDescriptions.join("|") !== (pkg.descriptions || []).join("|")) {
      changedParts.push("deskripsi package");
    }

    const changeSummaryTitle =
      changedParts.length > 0
        ? `Package ${cleanName}: ${changedParts.join(", ")} diperbarui`
        : `Detail package ${cleanName} diperbarui`;

    const updated: PackageItemData = {
      ...pkg,
      name: cleanName,
      tierCode,
      accessLevel: tierCode,
      accessLevelSubtitle: formatAllowedTiersBullet(sortedTiers, false),
      priceText: `Rp ${numericPrice.toLocaleString("id-ID")}`,
      rawPrice: numericPrice,
      pricePerUnit: `Rp ${Math.round(numericPrice / (quota || 1)).toLocaleString("id-ID")} / undangan`,
      status,
      descriptions: finalDescriptions,
      description: finalDescriptions.join(" • "),
      quota: Number(quota) || 1,
      tierTemplateLabel: formatTierTemplateLabel(sortedTiers),
      allowedTiers: sortedTiers,
      accessibleTemplates: buildAccessibleTemplates(sortedTiers),
      updatedAt: "Baru saja",
      history: [
        {
          title: changeSummaryTitle,
          time: "Baru saja oleh Admin InviteU",
        },
        ...pkg.history,
      ],
    };

    updatePackage(updated);
    showAppToast({
      title: "Perubahan package berhasil disimpan",
      subtitle: `Package ${cleanName} (${tierCode}) · Rp ${numericPrice.toLocaleString("id-ID")} telah diperbarui`,
      variant: "success",
    });

    setTimeout(() => {
      router.push(`/admin/packages/${pkg.id}`);
    }, 600);
  };

  const displayName = packageName.replace(/^Package\s+/i, "").trim() || pkg.name;
  const numericPreviewPrice = parseInt(price.replace(/\D/g, ""), 10);
  const formattedPreviewPrice = Number.isFinite(numericPreviewPrice) && numericPreviewPrice > 0
    ? `Rp ${numericPreviewPrice.toLocaleString("id-ID")}`
    : `Rp ${pkg.rawPrice.toLocaleString("id-ID")}`;

  const allowedBullet = formatAllowedTiersBullet(allowedTiers, false);
  const lockedBullet = formatLockedTiersBullet(allowedTiers, false);
  const previewDescriptions = descriptions
    .map((d) => d.trim())
    .filter((d) => d.length > 0);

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
                  onChange={(e) => setTierCode(e.target.value as PackageTierCode)}
                  className="w-full border border-[#e5e0db] rounded-none px-3 py-2 text-xs font-semibold text-[#24140b] focus:outline-none focus:border-[#f5a638] bg-white cursor-pointer"
                >
                  <option value="Tier 1">Tier 1</option>
                  <option value="Tier 2">Tier 2</option>
                  <option value="Tier 3">Tier 3</option>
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

            {/* Row 3: Deskripsi (multi-field + tambah field) */}
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <label className="text-xs font-bold text-[#24140b] block">
                  Deskripsi
                </label>
                <button
                  type="button"
                  onClick={handleAddDescription}
                  className="text-[11px] font-bold text-[#24140b] bg-[#faf7f3] hover:bg-[#f5a638]/20 border border-[#e5e0db] px-2.5 py-1 rounded-none transition-colors cursor-pointer"
                >
                  + Tambah deskripsi
                </button>
              </div>

              <div className="space-y-2">
                {descriptions.map((desc, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={desc}
                      onChange={(e) => handleDescriptionChange(idx, e.target.value)}
                      placeholder={`Deskripsi ${idx + 1} (contoh: Undangan aktif 1 bulan sejak publish)`}
                      className="flex-1 border border-[#e5e0db] rounded-none px-3 py-2 text-xs text-[#24140b] placeholder:text-neutral-400 focus:outline-none focus:border-[#f5a638]"
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveDescription(idx)}
                      disabled={descriptions.length <= 1}
                      title="Hapus deskripsi"
                      className={`px-2.5 py-2 border text-xs font-bold rounded-none transition-colors shrink-0 ${
                        descriptions.length <= 1
                          ? "border-[#ece7e2] text-neutral-300 bg-neutral-50 cursor-not-allowed"
                          : "border-[#e5e0db] text-neutral-500 hover:text-[#c5221f] hover:border-[#c5221f] bg-white cursor-pointer"
                      }`}
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
              <span className="text-[11px] text-neutral-400 block font-normal">
                Setiap baris deskripsi akan tampil sebagai poin keuntungan di kartu package Partner.
              </span>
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

          {/* Card 3: Tier yang bisa dipakai */}
          <div className="bg-white rounded-none border border-[#e5e0db] p-4 sm:p-5 shadow-none space-y-3">
            <h3 className="text-sm font-bold text-[#24140b]">
              Tier yang bisa dipakai
            </h3>

            <div className="space-y-2">
              {TIER_CHECKBOX_OPTIONS.map((item) => {
                const isChecked = allowedTiers.includes(item.tier);
                return (
                  <div
                    key={item.tier}
                    onClick={() => toggleTier(item.tier)}
                    className="border border-[#e5e0db] rounded-none p-3 flex items-center gap-3 cursor-pointer hover:bg-[#faf7f3] transition-colors"
                  >
                    <div
                      className={`w-4 h-4 rounded-none flex items-center justify-center text-[10px] font-bold text-white shrink-0 ${
                        isChecked
                          ? "bg-[#24140b] border border-[#24140b]"
                          : "bg-white border border-[#e5e0db]"
                      }`}
                    >
                      {isChecked && "✓"}
                    </div>
                    <div>
                      <span className="text-xs font-bold text-[#24140b] block">
                        {item.tier}
                      </span>
                      <span className="text-[11px] text-neutral-400 block font-normal">
                        {item.subtitle}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* ============================================================ */}
        {/* RIGHT COLUMN: 4 of 12 cols (~35%)                            */}
        {/* ============================================================ */}
        <div className="lg:col-span-4 space-y-3.5 sm:space-y-4">
          {/* Card 1: Pratinjau untuk Partner (Exact Partner Card Design) */}
          <div className="bg-white rounded-none border border-[#e5e0db] p-4 sm:p-5 shadow-none space-y-3">
            <h3 className="text-sm font-bold text-[#24140b]">
              Pratinjau untuk Partner
            </h3>

            <div className="bg-[#faf7f2] border border-[#eee7de] p-3.5 sm:p-4">
              <div className="bg-white border border-[#ece4da] rounded-[4px] p-5 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-semibold tracking-wider uppercase text-[#8c827a]">
                      {tierCode.toUpperCase()}
                    </span>
                    {status === "Nonaktif" && (
                      <span className="bg-neutral-200 text-neutral-700 text-[10px] font-bold px-2 py-0.5 rounded-[4px]">
                        Nonaktif
                      </span>
                    )}
                  </div>

                  <h4 className="font-serif text-lg font-bold text-[#24140b] mt-0.5">
                    {displayName}
                  </h4>

                  <div className="mt-2.5 flex items-baseline gap-1.5 flex-wrap">
                    <span className="text-2xl font-extrabold tracking-tight text-[#24140b]">
                      {formattedPreviewPrice}
                    </span>
                    <span className="text-[11px] text-[#8c827a] font-normal">
                      sekali bayar
                    </span>
                  </div>

                  <div className="border-t border-[#ece3d8] my-4" />

                  <div className="flex items-baseline gap-1.5">
                    <span className="text-2xl font-extrabold tracking-tight text-[#24140b]">
                      {quota || 0}
                    </span>
                    <span className="text-[11px] text-[#7c6f65] font-normal">
                      quota publish
                    </span>
                  </div>

                  <div className="border-t border-[#ece3d8] my-4" />

                  <ul className="space-y-2.5 text-xs">
                    {/* First checkmark: Tier yang bisa dipakai */}
                    <li className="flex items-start gap-2.5 text-[#24140b]">
                      <span className="text-xs font-bold leading-snug shrink-0 text-[#24140b]">
                        ✓
                      </span>
                      <span className="leading-snug">{allowedBullet}</span>
                    </li>

                    {/* Locked tiers preview bullet when not all 3 tiers checked */}
                    {lockedBullet && (
                      <li className="flex items-start gap-2.5 text-[#9a9087]">
                        <span className="text-xs font-bold leading-snug shrink-0 text-[#b0a69d]">
                          ✓
                        </span>
                        <span className="leading-snug">{lockedBullet}</span>
                      </li>
                    )}

                    {/* Dynamic description bullets */}
                    {previewDescriptions.map((desc, idx) => (
                      <li key={idx} className="flex items-start gap-2.5 text-[#24140b]">
                        <span className="text-xs font-bold leading-snug shrink-0 text-[#24140b]">
                          ✓
                        </span>
                        <span className="leading-snug">{desc}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-2.5 mt-6">
                  <button
                    type="button"
                    className="block w-full text-center bg-white hover:bg-[#faf6f0] border border-[#3b2111] text-[#24140b] text-xs font-bold py-2.5 rounded-[4px] transition-colors cursor-pointer"
                  >
                    Lihat template
                  </button>
                  <button
                    type="button"
                    className="block w-full text-center bg-[#3b2111] hover:bg-[#24140b] text-white text-xs font-bold py-2.5 rounded-[4px] transition-colors cursor-pointer"
                  >
                    Pilih package
                  </button>
                </div>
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
                <span className="font-bold text-[#24140b]">{pkg.updatedAt}</span>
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
    </div>
  );
}
