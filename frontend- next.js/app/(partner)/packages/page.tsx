"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { usePartner } from "@/context/PartnerContext";
import { getPartnerTemplateBySlug } from "../templates/data";
import {
  INITIAL_PACKAGE_ITEMS,
  PackageItemData,
  PackageTierCode,
  PACKAGES_STORAGE_KEY,
  formatAllowedTiersBullet,
  formatLockedTiersBullet,
  getPackagesFromStorage,
  getTierNumber,
  translatePackageDescription,
} from "../../(admin)/admin/packages/data";

function getTemplateTierCode(tier?: string): PackageTierCode {
  if (tier === "medium") return "Tier 2";
  if (tier === "pro" || tier === "premium") return "Tier 3";
  return "Tier 1";
}

function PartnerPackagesContent() {
  const searchParams = useSearchParams();
  const templateParam = searchParams.get("template") || "";
  const selectedTemplate = templateParam
    ? getPartnerTemplateBySlug(templateParam)
    : undefined;

  const { activePackage, backendPackages, lang, setLang } = usePartner();
  const isEn = lang === "EN";

  const [storagePackages, setStoragePackages] = useState<PackageItemData[]>(
    INITIAL_PACKAGE_ITEMS
  );

  useEffect(() => {
    const syncPackages = () => {
      setStoragePackages(getPackagesFromStorage());
    };

    syncPackages();

    const handleStorage = (e: StorageEvent) => {
      if (!e.key || e.key === PACKAGES_STORAGE_KEY) {
        syncPackages();
      }
    };

    window.addEventListener("inviteu_admin_packages_updated", syncPackages);
    window.addEventListener("storage", handleStorage);
    return () => {
      window.removeEventListener("inviteu_admin_packages_updated", syncPackages);
      window.removeEventListener("storage", handleStorage);
    };
  }, []);

  // Gabungkan package live dari GET /api/v1/packages dengan fallback metadata tampilan
  const adminPackages = useMemo<(PackageItemData & { backendId?: number })[]>(() => {
    return storagePackages.map((pkg) => {
      const matchedBackend = backendPackages.find((bp) => {
        const lower = bp.name.toLowerCase();
        if (pkg.id === "basic") return lower.includes("basic");
        if (pkg.id === "medium") return lower.includes("medium");
        return lower.includes("pro") || lower.includes("premium");
      });
      if (!matchedBackend) return pkg;

      const numericPrice = parseFloat(matchedBackend.price || "0") || pkg.rawPrice;
      const tierNums = matchedBackend.allowed_template_tiers;
      const allowedTiers: PackageTierCode[] =
        tierNums && tierNums.length > 0
          ? tierNums.map((t) => (t === 3 ? "Tier 3" : t === 2 ? "Tier 2" : "Tier 1"))
          : pkg.allowedTiers;

      return {
        ...pkg,
        backendId: matchedBackend.id,
        name: matchedBackend.name.replace(/^Paket\s+/i, "") || pkg.name,
        rawPrice: numericPrice,
        priceText: `Rp ${Math.round(numericPrice).toLocaleString("id-ID")}`,
        quota: matchedBackend.invitation_quota || pkg.quota,
        allowedTiers,
        status: "Aktif",
      };
    });
  }, [storagePackages, backendPackages]);

  const activeName = useMemo(() => {
    if (!activePackage) return null;
    const normalizedId = activePackage === "premium" ? "pro" : activePackage;
    const found = adminPackages.find((p) => p.id === normalizedId);
    if (found) return found.name;
    if (activePackage === "basic") return "Basic";
    if (activePackage === "medium") return "Medium";
    if (activePackage === "pro" || activePackage === "premium") return "Pro";
    return null;
  }, [activePackage, adminPackages]);

  const templateTierCode = selectedTemplate
    ? getTemplateTierCode(selectedTemplate.tier)
    : null;
  const templateTierLevel = templateTierCode
    ? getTierNumber(templateTierCode)
    : null;

  // Determine the lowest-priced compatible ACTIVE package for recommendation badge
  const recommendedPackageId = useMemo(() => {
    if (!templateTierCode) return null;
    const activeOnes = adminPackages.filter((p) => p.status === "Aktif");
    const exactMatch = activeOnes.find(
      (p) =>
        p.allowedTiers.includes(templateTierCode) &&
        p.tierCode === templateTierCode
    );
    if (exactMatch) return exactMatch.id;
    const compatible = activeOnes
      .filter((p) => p.allowedTiers.includes(templateTierCode))
      .sort((a, b) => a.rawPrice - b.rawPrice);
    return compatible[0]?.id ?? null;
  }, [adminPackages, templateTierCode]);

  const templateBannerDescription = useMemo(() => {
    if (!templateTierCode) return "";
    const compatibleActive = adminPackages
      .filter(
        (p) => p.status === "Aktif" && p.allowedTiers.includes(templateTierCode)
      )
      .map((p) => p.name);

    if (compatibleActive.length === adminPackages.length) {
      return isEn
        ? `All packages (${compatibleActive.join(", ")}) can use this template.`
        : `Semua paket (${compatibleActive.join(", ")}) bisa memakai template ini.`;
    }
    if (compatibleActive.length > 1) {
      const last = compatibleActive[compatibleActive.length - 1];
      const rest = compatibleActive.slice(0, -1).join(", ");
      return isEn
        ? `${rest} and ${last} packages can use this template.`
        : `Paket ${rest} dan ${last} bisa memakai template ini.`;
    }
    if (compatibleActive.length === 1) {
      return isEn
        ? `Only the ${compatibleActive[0]} package can use this template.`
        : `Hanya Paket ${compatibleActive[0]} yang bisa memakai template ini.`;
    }
    return isEn
      ? "The package for this template tier is currently deactivated by Admin and cannot be purchased."
      : "Package untuk tier template ini sedang dinonaktifkan oleh Admin dan sementara tidak tersedia.";
  }, [adminPackages, templateTierCode, isEn]);

  return (
    <div className="space-y-5 max-w-6xl mx-auto pb-10 select-none text-[#24140b]">
      {/* 1. TOP HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 pt-0.5">
        <div>
          {selectedTemplate && (
            <Link
              href="/templates"
              className="inline-block text-xs text-[#7c6f65] hover:text-[#24140b] underline underline-offset-2 mb-1.5 transition-colors"
            >
              {isEn ? "← Back to Templates" : "← Kembali ke Template"}
            </Link>
          )}
          <h1 className="font-serif text-2xl sm:text-[28px] font-bold text-[#24140b] tracking-tight leading-tight">
            {isEn ? "Packages" : "Package"}
          </h1>
          <p className="text-xs text-[#7c6f65] font-normal mt-1">
            {selectedTemplate
              ? isEn
                ? "Choose a package that includes your selected template."
                : "Pilih package yang bisa memakai template pilihanmu."
              : isEn
              ? "Choose a package that fits the number of invitations you handle."
              : "Pilih package sesuai jumlah undangan yang kamu kerjakan."}
          </p>
        </div>

        {/* Language Toggle: ID | EN */}
        <div className="inline-flex items-center rounded-[4px] border border-[#e5dcd0] bg-white overflow-hidden self-start sm:self-center">
          <button
            type="button"
            onClick={() => setLang("ID")}
            className={`px-3 py-1.5 text-[11px] font-bold transition-colors cursor-pointer ${
              lang === "ID"
                ? "bg-[#3b2111] text-white"
                : "bg-white text-[#5e544d] hover:bg-[#faf6f0]"
            }`}
          >
            ID
          </button>
          <button
            type="button"
            onClick={() => setLang("EN")}
            className={`px-3 py-1.5 text-[11px] font-bold transition-colors cursor-pointer ${
              lang === "EN"
                ? "bg-[#3b2111] text-white"
                : "bg-white text-[#5e544d] hover:bg-[#faf6f0]"
            }`}
          >
            EN
          </button>
        </div>
      </div>

      {/* 2. CONTEXT BANNER */}
      {selectedTemplate && templateTierLevel ? (
        <div className="bg-[#fce8bf] border border-[#f5d89e] rounded-[4px] px-4 py-3 flex items-center gap-3.5">
          <div className="w-8 h-12 rounded-[4px] border-2 border-[#24140b] bg-white overflow-hidden shrink-0 shadow-2xs">
            <img
              src={selectedTemplate.thumbnail}
              alt={selectedTemplate.name}
              className="w-full h-full object-cover object-top"
            />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-bold text-[#24140b] leading-snug">
              {isEn ? "Selected template:" : "Template dipilih:"}{" "}
              {selectedTemplate.name} (Tier {templateTierLevel})
            </p>
            <p className="text-xs text-[#594429] font-normal mt-0.5 leading-snug">
              {templateBannerDescription}
            </p>
          </div>
        </div>
      ) : !activeName ? (
        <div className="bg-[#fce8bf] border border-[#f5d89e] rounded-[4px] px-4 py-2.5 text-xs text-[#4a3219] font-medium">
          {isEn
            ? "You don't have an active package yet. Pick one to get started. Video Greeting is purchased separately per invitation."
            : "Kamu belum punya package aktif. Pilih salah satu untuk mulai. Video Greeting dibeli terpisah per undangan."}
        </div>
      ) : null}

      {/* 3. THREE PACKAGE CARDS (Synced with Admin Package Settings) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-stretch">
        {adminPackages.slice(0, 3).map((plan) => {
          const normalizedActive =
            activePackage === "premium" ? "pro" : activePackage;
          const isCurrent = normalizedActive === plan.id;
          const isDeactivated = plan.status === "Nonaktif";
          const isIncompatible =
            !isDeactivated &&
            templateTierCode !== null &&
            !plan.allowedTiers.includes(templateTierCode);
          const isRecommended =
            !isDeactivated &&
            templateTierCode !== null &&
            recommendedPackageId === plan.id;
          const isMutedCard = isDeactivated || isIncompatible;

          const tierLabel = plan.tierCode.toUpperCase();
          const allowedBullet = formatAllowedTiersBullet(
            plan.allowedTiers,
            isEn
          );
          const lockedBullet = formatLockedTiersBullet(plan.allowedTiers, isEn);

          const features: { text: string; muted?: boolean }[] = [
            { text: allowedBullet },
            ...(lockedBullet ? [{ text: lockedBullet, muted: true }] : []),
            ...(plan.descriptions || [])
              .filter((d) => d.trim().length > 0)
              .map((d) => ({
                text: translatePackageDescription(d, isEn),
              })),
          ];

          const backendParam = plan.backendId ? `&backendPkgId=${plan.backendId}` : "";
          const paymentHref = selectedTemplate
            ? `/packages/payment?pkg=${plan.id}${backendParam}&template=${encodeURIComponent(
                selectedTemplate.slug
              )}`
            : `/packages/payment?pkg=${plan.id}${backendParam}`;

          return (
            <div
              key={plan.id}
              className={`rounded-[4px] p-6 flex flex-col justify-between transition-all ${
                isDeactivated
                  ? "bg-[#f3eee7] border border-[#ddd3c6] opacity-90"
                  : isRecommended
                  ? "bg-white border-2 border-[#3b2111] shadow-sm"
                  : isIncompatible
                  ? "bg-[#f5efe6] border border-[#e6ddd0]"
                  : isCurrent
                  ? "bg-white border border-[#f5a638] ring-1 ring-[#f5a638]"
                  : "bg-white border border-[#ece4da]"
              }`}
            >
              <div>
                {isDeactivated && (
                  <div className="mb-2.5">
                    <span className="inline-flex items-center gap-1.5 bg-[#fde8e6] border border-[#f5c2be] text-[#a51c19] text-[10px] font-bold px-2.5 py-1 rounded-[4px]">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#c5221f]" />
                      {isEn
                        ? "Deactivated by Admin"
                        : "Dinonaktifkan oleh Admin"}
                    </span>
                  </div>
                )}

                {isRecommended && (
                  <div className="mb-2.5">
                    <span className="inline-block bg-[#3b2111] text-white text-[10px] font-semibold px-3 py-1 rounded-[4px]">
                      {isEn
                        ? "Recommended for this template"
                        : "Cocok untuk template ini"}
                    </span>
                  </div>
                )}

                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`text-[10px] font-semibold tracking-wider uppercase ${
                      isMutedCard ? "text-[#92857a]" : "text-[#8c827a]"
                    }`}
                  >
                    {isDeactivated
                      ? `${tierLabel} · ${isEn ? "INACTIVE" : "NONAKTIF"}`
                      : isIncompatible
                      ? `${tierLabel} · ${
                          isEn
                            ? "DOES NOT INCLUDE THIS TEMPLATE"
                            : "TIDAK MENCAKUP TEMPLATE INI"
                        }`
                      : tierLabel}
                  </span>
                  {isDeactivated ? (
                    <span className="bg-[#e7dfd5] text-[#6d6259] text-[10px] font-bold px-2.5 py-0.5 rounded-[4px]">
                      {isEn ? "Inactive" : "Nonaktif"}
                    </span>
                  ) : (
                    isCurrent &&
                    !isRecommended && (
                      <span className="bg-[#f5a638] text-[#24140b] text-[10px] font-bold px-2.5 py-0.5 rounded-[4px]">
                        {isEn ? "Active" : "Aktif"}
                      </span>
                    )
                  )}
                </div>

                <h2
                  className={`font-serif text-lg font-bold mt-0.5 ${
                    isMutedCard ? "text-[#5f5349]" : "text-[#24140b]"
                  }`}
                >
                  {plan.name}
                </h2>

                <div className="mt-2.5 flex items-baseline gap-1.5 flex-wrap">
                  <span
                    className={`text-2xl sm:text-[26px] font-extrabold tracking-tight ${
                      isMutedCard ? "text-[#4c4037]" : "text-[#24140b]"
                    }`}
                  >
                    {plan.priceText}
                  </span>
                  <span className="text-[11px] text-[#8c827a] font-normal">
                    {isEn ? "one-time payment" : "sekali bayar"}
                  </span>
                </div>

                <div className="border-t border-[#ece3d8] my-4" />

                <div className="flex items-baseline gap-1.5">
                  <span
                    className={`text-2xl font-extrabold tracking-tight ${
                      isMutedCard ? "text-[#4c4037]" : "text-[#24140b]"
                    }`}
                  >
                    {plan.quota}
                  </span>
                  <span className="text-[11px] text-[#7c6f65] font-normal">
                    {isEn ? "publish quota" : "quota publish"}
                  </span>
                </div>

                <div className="border-t border-[#ece3d8] my-4" />

                <ul className="space-y-2.5 text-xs">
                  {features.map((feat, idx) => (
                    <li
                      key={idx}
                      className={`flex items-start gap-2.5 ${
                        feat.muted || isMutedCard
                          ? "text-[#9a9087]"
                          : "text-[#24140b]"
                      }`}
                    >
                      <span
                        className={`text-xs font-bold leading-snug shrink-0 ${
                          feat.muted || isMutedCard
                            ? "text-[#b0a69d]"
                            : "text-[#24140b]"
                        }`}
                      >
                        ✓
                      </span>
                      <span className="leading-snug">{feat.text}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-2.5 mt-7">
                <Link
                  href={`/templates?tier=${plan.id}`}
                  className={`block w-full text-center text-xs font-bold py-2.5 rounded-[4px] transition-colors border ${
                    isDeactivated
                      ? "bg-[#faf7f2] border-[#cfc4b6] text-[#7c6f65] hover:bg-white"
                      : "bg-white hover:bg-[#faf6f0] border-[#3b2111] text-[#24140b]"
                  }`}
                >
                  {isEn ? "View templates" : "Lihat template"}
                </Link>

                {isDeactivated ? (
                  <button
                    type="button"
                    disabled
                    className="block w-full text-center bg-[#e4dcd1] text-[#8d8277] text-xs font-semibold py-2.5 rounded-[4px] cursor-not-allowed"
                  >
                    {isEn ? "Package inactive" : "Package nonaktif"}
                  </button>
                ) : isIncompatible ? (
                  <button
                    type="button"
                    disabled
                    className="block w-full text-center bg-[#e4dcd1] text-[#9b9085] text-xs font-semibold py-2.5 rounded-[4px] cursor-not-allowed"
                  >
                    {isEn ? "Unavailable" : "Tidak tersedia"}
                  </button>
                ) : (
                  <Link
                    href={paymentHref}
                    className="block w-full text-center bg-[#3b2111] hover:bg-[#24140b] text-white text-xs font-bold py-2.5 rounded-[4px] transition-colors"
                  >
                    {isEn ? "Choose package" : "Pilih package"}
                  </Link>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <p className="text-[11px] text-[#8c827a] font-normal">
        {isEn
          ? "Names, prices, and quotas follow Admin settings. Figures above are sample values."
          : "Nama, harga, dan quota mengikuti pengaturan Admin. Angka di atas hanya contoh."}
      </p>
    </div>
  );
}

export default function PartnerPackagesPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-6xl mx-auto py-8 text-xs text-[#7c6f65]">
          Memuat daftar package...
        </div>
      }
    >
      <PartnerPackagesContent />
    </Suspense>
  );
}
