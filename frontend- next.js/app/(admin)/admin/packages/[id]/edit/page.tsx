"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { showAppToast } from "@/components/ui/GlobalToast";
import {
  BackendPackageDTO,
  getPackageByIdApi,
  updatePackageApi,
  updatePackageStatusApi,
  listPublishedTemplatesApi,
  listAdminTransactionsApi,
  formatIDR,
  formatNumberID,
  formatDateTimeID,
  mapAdminApiError,
} from "@/lib/admin-api";
import {
  PackageTierCode,
  DEFAULT_PACKAGE_DESCRIPTIONS,
  sortPackageTiers,
  formatAllowedTiersBullet,
  formatLockedTiersBullet,
  getTierNumber,
} from "../../data";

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

function splitDescriptions(description: string | null | undefined): string[] {
  if (!description || !description.trim()) return [];
  const parts = description.includes("\n")
    ? description.split("\n")
    : description.split("•");
  return parts.map((p) => p.trim()).filter(Boolean);
}

function pushLocalPackageActivity(title: string): void {
  if (typeof window === "undefined") return;
  try {
    const raw = localStorage.getItem(PACKAGE_ACTIVITY_STORAGE_KEY);
    const existing = raw ? JSON.parse(raw) : [];
    const next = [
      { title, time: `${formatDateTimeID(new Date().toISOString())} oleh Admin` },
      ...(Array.isArray(existing) ? existing : []),
    ].slice(0, 10);
    localStorage.setItem(PACKAGE_ACTIVITY_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore
  }
}

export default function AdminEditPackagePage() {
  const router = useRouter();
  const params = useParams();
  const rawId = (params?.id as string) || "";

  const [pkg, setPkg] = useState<BackendPackageDTO | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const [activePartnerCount, setActivePartnerCount] = useState(0);
  const [tierTemplateCounts, setTierTemplateCounts] = useState<Record<number, number>>({
    1: 0,
    2: 0,
    3: 0,
  });

  const [packageName, setPackageName] = useState("");
  const [tierCode, setTierCode] = useState<PackageTierCode>("Tier 1");
  const [price, setPrice] = useState("150.000");
  const [status, setStatus] = useState<"Aktif" | "Nonaktif">("Aktif");
  const [descriptions, setDescriptions] = useState<string[]>([
    ...DEFAULT_PACKAGE_DESCRIPTIONS,
  ]);
  const [quota, setQuota] = useState(10);
  const [durationMonths, setDurationMonths] = useState(1);
  const [allowedTiers, setAllowedTiers] = useState<PackageTierCode[]>(["Tier 1"]);

  const loadData = useCallback(async () => {
    if (!rawId) return;
    setLoading(true);
    setErrorMsg(null);
    try {
      const [pkgRes, tplRes, txRes] = await Promise.allSettled([
        getPackageByIdApi(rawId),
        listPublishedTemplatesApi({ limit: 100 }),
        listAdminTransactionsApi({ item_type: "package", limit: 100 }),
      ]);

      if (pkgRes.status === "rejected") {
        throw pkgRes.reason;
      }

      const data = pkgRes.value;
      setPkg(data);
      setPackageName(data.name);

      const parsedTiers = parseTierNumbersToCodes(data.allowed_template_tiers);
      setAllowedTiers(parsedTiers);
      setTierCode(getHighestTierCode(parsedTiers));

      const numericPrice = Math.round(Number(data.price) || 0);
      setPrice(formatNumberID(numericPrice));
      setStatus("Aktif");

      const parsedDesc = splitDescriptions(data.description);
      setDescriptions(
        parsedDesc.length > 0 ? parsedDesc : [""]
      );
      setQuota(Number(data.invitation_quota) || 0);
      setDurationMonths(Number(data.duration_months) || 1);

      if (tplRes.status === "fulfilled") {
        const counts: Record<number, number> = { 1: 0, 2: 0, 3: 0 };
        for (const t of tplRes.value.templates) {
          if (t.tier === 1 || t.tier === 2 || t.tier === 3) {
            counts[t.tier] += 1;
          }
        }
        setTierTemplateCounts(counts);
      }

      if (txRes.status === "fulfilled") {
        const paidPartnerIds = new Set<number>();
        const lowerName = data.name.trim().toLowerCase();
        for (const tx of txRes.value.transactions) {
          if (tx.status.toLowerCase() !== "paid") continue;
          const matched = (tx.items || []).some(
            (item) =>
              item.item_type === "package" &&
              (item.item_reference_id === data.id ||
                item.item_name.trim().toLowerCase() === lowerName)
          );
          if (matched && tx.partner?.id) {
            paidPartnerIds.add(tx.partner.id);
          }
        }
        setActivePartnerCount(paidPartnerIds.size);
      }
    } catch (err) {
      setErrorMsg(
        mapAdminApiError(
          err,
          "Package tidak ditemukan atau sedang berstatus nonaktif."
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
        Memuat form edit package...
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
          <button
            type="button"
            onClick={() => router.push("/admin/packages")}
            className="bg-[#f5a638] hover:bg-[#e09228] text-[#24140b] text-xs font-bold px-4 py-2 rounded-none border border-[#e09228] cursor-pointer"
          >
            Kembali ke Daftar Package
          </button>
        </div>
      </div>
    );
  }

  const toggleTier = (tier: PackageTierCode) => {
    if (allowedTiers.includes(tier)) {
      if (allowedTiers.length > 1) {
        const next = sortPackageTiers(allowedTiers.filter((t) => t !== tier));
        setAllowedTiers(next);
        setTierCode(getHighestTierCode(next));
      }
    } else {
      const next = sortPackageTiers([...allowedTiers, tier]);
      setAllowedTiers(next);
      setTierCode(getHighestTierCode(next));
    }
  };

  const handleDescriptionChange = (index: number, value: string) => {
    setDescriptions((prev) =>
      prev.map((item, idx) => (idx === index ? value : item))
    );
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

  const handleSave = async () => {
    if (isSaving) return;

    const cleanName = packageName.trim();
    if (!cleanName) {
      showAppToast({
        title: "Nama package wajib diisi",
        subtitle: "Silakan masukkan nama package yang valid.",
        variant: "warning",
      });
      return;
    }

    const numericPrice = parseInt(price.replace(/\D/g, ""), 10);
    if (!Number.isFinite(numericPrice) || numericPrice < 0) {
      showAppToast({
        title: "Harga tidak valid",
        subtitle: "Masukkan nominal harga berupa angka >= 0.",
        variant: "warning",
      });
      return;
    }

    const quotaVal = Math.max(0, Number(quota) || 0);
    const durationVal = Math.max(1, Number(durationMonths) || 1);
    const sortedTiers = sortPackageTiers(allowedTiers);
    const tierNumbers = sortedTiers.map(getTierNumber);
    const cleanedDescriptions = descriptions
      .map((d) => d.trim())
      .filter((d) => d.length > 0);
    const descriptionPayload =
      cleanedDescriptions.length > 0 ? cleanedDescriptions.join(" • ") : null;

    setIsSaving(true);
    try {
      await updatePackageApi(pkg.id, {
        name: cleanName,
        description: descriptionPayload,
        price: String(numericPrice),
        invitation_quota: quotaVal,
        duration_months: durationVal,
        allowed_template_tiers: tierNumbers,
      });

      if (status === "Nonaktif") {
        await updatePackageStatusApi(pkg.id, "inactive");
      }

      pushLocalPackageActivity(
        `Package ${cleanName} diperbarui (${formatIDR(numericPrice)}, ${quotaVal} kuota, ${durationVal} bulan)`
      );

      showAppToast({
        title: "Perubahan package berhasil disimpan",
        subtitle: `${cleanName} · ${formatIDR(numericPrice)} · ${quotaVal} kuota telah tersimpan di database`,
        variant: "success",
      });

      if (status === "Nonaktif") {
        router.push("/admin/packages");
      } else {
        router.push(`/admin/packages/${pkg.id}`);
      }
    } catch (err) {
      showAppToast({
        title: "Gagal menyimpan perubahan package",
        subtitle: mapAdminApiError(err, "Periksa kembali data dan coba lagi."),
        variant: "danger",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const displayName = packageName.trim() || pkg.name;
  const numericPreviewPrice = parseInt(price.replace(/\D/g, ""), 10);
  const formattedPreviewPrice =
    Number.isFinite(numericPreviewPrice) && numericPreviewPrice >= 0
      ? formatIDR(numericPreviewPrice)
      : formatIDR(pkg.price);

  const allowedBullet = formatAllowedTiersBullet(allowedTiers, false);
  const lockedBullet = formatLockedTiersBullet(allowedTiers, false);
  const previewDescriptions = descriptions
    .map((d) => d.trim())
    .filter((d) => d.length > 0);

  const tierCheckboxOptions: { tier: PackageTierCode; subtitle: string }[] = [
    { tier: "Tier 1", subtitle: `${tierTemplateCounts[1]} template terpublikasi` },
    { tier: "Tier 2", subtitle: `${tierTemplateCounts[2]} template terpublikasi` },
    { tier: "Tier 3", subtitle: `${tierTemplateCounts[3]} template terpublikasi` },
  ];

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
        <div className="lg:col-span-8 space-y-3.5 sm:space-y-4">
          {/* Card 1: Informasi dasar */}
          <div className="bg-white rounded-none border border-[#e5e0db] p-4 sm:p-5 shadow-none space-y-4">
            <h3 className="text-sm font-bold text-[#24140b]">Informasi dasar</h3>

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
                  Level tier tertinggi
                </label>
                <input
                  type="text"
                  readOnly
                  value={tierCode}
                  className="w-full border border-[#e5e0db] bg-[#faf7f3] rounded-none px-3 py-2 text-xs font-semibold text-neutral-600 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="text-xs font-bold text-[#24140b] block mb-1">
                  Harga (IDR)
                </label>
                <input
                  type="text"
                  value={price}
                  onChange={(e) => {
                    const digits = e.target.value.replace(/\D/g, "");
                    setPrice(digits ? formatNumberID(Number(digits)) : "");
                  }}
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

            {/* Deskripsi */}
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
                Setiap baris deskripsi akan disimpan dan tampil sebagai poin keuntungan di kartu package Partner.
              </span>
            </div>
          </div>

          {/* Card 2: Batasan */}
          <div className="bg-white rounded-none border border-[#e5e0db] p-4 sm:p-5 shadow-none space-y-3">
            <h3 className="text-sm font-bold text-[#24140b]">Batasan</h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="text-xs font-bold text-[#24140b] block mb-1">
                  Quota invitation (jumlah publish)
                </label>
                <input
                  type="number"
                  min={0}
                  value={quota}
                  onChange={(e) => setQuota(Number(e.target.value))}
                  className="w-full border border-[#e5e0db] rounded-none px-3 py-2 text-xs font-semibold text-[#24140b] focus:outline-none focus:border-[#f5a638]"
                />
                <span className="text-[11px] text-neutral-400 block mt-1.5 font-normal">
                  Quota berkurang 1 saat invitation pertama kali dipublish.
                </span>
              </div>

              <div>
                <label className="text-xs font-bold text-[#24140b] block mb-1">
                  Durasi aktif (bulan)
                </label>
                <input
                  type="number"
                  min={1}
                  value={durationMonths}
                  onChange={(e) => setDurationMonths(Number(e.target.value))}
                  className="w-full border border-[#e5e0db] rounded-none px-3 py-2 text-xs font-semibold text-[#24140b] focus:outline-none focus:border-[#f5a638]"
                />
                <span className="text-[11px] text-neutral-400 block mt-1.5 font-normal">
                  Masa aktif undangan setelah dipublikasikan (minimal 1 bulan).
                </span>
              </div>
            </div>
          </div>

          {/* Card 3: Tier yang bisa dipakai */}
          <div className="bg-white rounded-none border border-[#e5e0db] p-4 sm:p-5 shadow-none space-y-3">
            <h3 className="text-sm font-bold text-[#24140b]">
              Tier yang bisa dipakai
            </h3>

            <div className="space-y-2">
              {tierCheckboxOptions.map((item) => {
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

        {/* RIGHT COLUMN */}
        <div className="lg:col-span-4 space-y-3.5 sm:space-y-4">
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
                      quota publish · {durationMonths || 1} bulan
                    </span>
                  </div>

                  <div className="border-t border-[#ece3d8] my-4" />

                  <ul className="space-y-2.5 text-xs">
                    <li className="flex items-start gap-2.5 text-[#24140b]">
                      <span className="text-xs font-bold leading-snug shrink-0 text-[#24140b]">
                        ✓
                      </span>
                      <span className="leading-snug">{allowedBullet}</span>
                    </li>

                    {lockedBullet && (
                      <li className="flex items-start gap-2.5 text-[#9a9087]">
                        <span className="text-xs font-bold leading-snug shrink-0 text-[#b0a69d]">
                          ✓
                        </span>
                        <span className="leading-snug">{lockedBullet}</span>
                      </li>
                    )}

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

          <div className="bg-white rounded-none border border-[#e5e0db] p-4 sm:p-5 shadow-none space-y-2">
            <h3 className="text-sm font-bold text-[#24140b] mb-3">
              Dampak perubahan
            </h3>

            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between py-1.5 border-b border-neutral-100">
                <span className="text-neutral-500">
                  Partner aktif memakai package ini
                </span>
                <span className="font-bold text-[#24140b]">
                  {activePartnerCount}
                </span>
              </div>

              <div className="flex items-center justify-between py-1.5 border-b border-neutral-100">
                <span className="text-neutral-500">
                  Transaksi tercatat tidak berubah
                </span>
                <span className="font-bold text-[#24140b]">Ya</span>
              </div>

              <div className="flex items-center justify-between py-1.5 border-b border-neutral-100">
                <span className="text-neutral-500">Berlaku untuk</span>
                <span className="font-bold text-[#24140b]">
                  Pembelian berikutnya
                </span>
              </div>

              <div className="flex items-center justify-between py-1.5">
                <span className="text-neutral-500">ID Package</span>
                <span className="font-bold text-[#24140b]">#{pkg.id}</span>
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
          Perubahan akan langsung disimpan ke server saat tombol simpan diklik.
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
            disabled={isSaving}
            onClick={() => void handleSave()}
            className="bg-[#f5a638] hover:bg-[#e09228] text-[#24140b] font-bold text-xs px-5 py-2 rounded-none border border-[#e09228] transition-colors shadow-2xs cursor-pointer disabled:opacity-50"
          >
            {isSaving ? "Menyimpan..." : "Simpan Perubahan"}
          </button>
        </div>
      </div>
    </div>
  );
}
