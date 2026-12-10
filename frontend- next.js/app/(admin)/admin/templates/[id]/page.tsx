"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { showAppToast } from "@/components/ui/GlobalToast";
import {
  BackendTemplateDetailDTO,
  getTemplateByIdApi,
  updateTemplateTierApi,
  formatIDR,
  mapAdminApiError,
} from "@/lib/admin-api";
import { AdminTemplateItem, AdminTemplateTier } from "../data";
import { AdminPhoneMockup } from "../components/AdminPhoneMockup";

function tierNumToUiTier(tier: number | null | undefined): AdminTemplateTier {
  if (tier === 3) return "Pro";
  if (tier === 2) return "Medium";
  return "Basic";
}

function toPhoneMockupAdapter(detail: BackendTemplateDetailDTO): AdminTemplateItem {
  return {
    id: String(detail.id),
    designerTemplateId: detail.id,
    designerSlug: detail.slug,
    name: detail.name,
    avatarLabel: detail.name.slice(0, 2).toUpperCase(),
    thumbnail: "/templates/mogran-laura/aset preview hp mogran laura.png",
    category: detail.category?.name || "Pernikahan",
    theme: detail.style || undefined,
    tier: tierNumToUiTier(detail.tier),
    version: "v1",
    designer: "Designer InviteU",
    status: "published",
    updatedAt: "-",
    submittedAt: "-",
    widgets: (detail.sections || []).map((s) => s.name),
    versions: [],
  };
}

export default function AdminTemplateDetailPage() {
  const params = useParams();
  const router = useRouter();
  const rawId = (params?.id as string) || "";

  const [template, setTemplate] = useState<BackendTemplateDetailDTO | null>(null);
  const [previewMode, setPreviewMode] = useState<"mobile" | "desktop">("mobile");
  const [selectedTier, setSelectedTier] = useState<string>("");
  const [isSavingTier, setIsSavingTier] = useState(false);

  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadTemplate = useCallback(async () => {
    if (!rawId) return;
    setLoading(true);
    setErrorMsg(null);
    try {
      const detail = await getTemplateByIdApi(rawId);
      setTemplate(detail);
      setSelectedTier(detail.tier ? String(detail.tier) : "");
    } catch (err) {
      setErrorMsg(
        mapAdminApiError(
          err,
          "Template tidak ditemukan atau belum berstatus Published di server."
        )
      );
    } finally {
      setLoading(false);
    }
  }, [rawId]);

  useEffect(() => {
    void loadTemplate();
  }, [loadTemplate]);

  const handleSaveTier = async () => {
    if (!template || isSavingTier) return;
    const tierVal = Number(selectedTier);
    if (tierVal !== 1 && tierVal !== 2 && tierVal !== 3) {
      showAppToast({
        title: "Pilih tier terlebih dahulu",
        subtitle: "Tier harus bernilai Tier 1, Tier 2, atau Tier 3.",
        variant: "warning",
      });
      return;
    }

    setIsSavingTier(true);
    try {
      await updateTemplateTierApi(template.id, tierVal);
      setTemplate((prev) => (prev ? { ...prev, tier: tierVal } : prev));
      showAppToast({
        title: `Tier template ${template.name} disimpan`,
        subtitle: `Diperbarui ke Tier ${tierVal} di database`,
        variant: "success",
      });
    } catch (err) {
      showAppToast({
        title: "Gagal memperbarui tier template",
        subtitle: mapAdminApiError(err, "Terjadi kesalahan saat menyimpan tier."),
        variant: "danger",
      });
    } finally {
      setIsSavingTier(false);
    }
  };

  if (loading) {
    return (
      <div className="p-12 text-center text-xs text-neutral-500">
        Memuat detail template dari server...
      </div>
    );
  }

  if (errorMsg || !template) {
    return (
      <div className="max-w-[1400px] mx-auto space-y-4 pb-12 text-[#24140b]">
        <div className="bg-white border border-[#e5e0db] rounded-none p-6 text-center space-y-3">
          <p className="text-sm font-bold text-[#24140b]">
            {errorMsg || "Template tidak ditemukan."}
          </p>
          <button
            type="button"
            onClick={() => router.push("/admin/templates")}
            className="bg-[#f5a638] hover:bg-[#e09228] text-[#24140b] text-xs font-bold px-4 py-2 rounded-none border border-[#e09228] cursor-pointer"
          >
            Kembali ke Daftar Template
          </button>
        </div>
      </div>
    );
  }

  const mockupAdapter = toPhoneMockupAdapter(template);
  const totalFields = (template.sections || []).reduce(
    (acc, sec) => acc + (sec.fields?.length || 0),
    0
  );

  return (
    <div className="space-y-4 max-w-[1400px] mx-auto select-none pb-12 text-[#24140b]">
      {/* ============================================================== */}
      {/* 1. TOP HEADER                                                  */}
      {/* ============================================================== */}
      <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-3 pt-0.5 pb-0.5">
        <div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#24140b] tracking-tight">
              {template.name}
            </h1>
            <span className="px-3 py-0.5 rounded-full text-xs font-bold bg-[#16a34a] text-white">
              Published
            </span>
          </div>

          <p className="text-xs text-[#8c827a] mt-1">
            ID #{template.id} · Kategori {template.category?.name || "-"} · slug:{" "}
            {template.slug}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/admin/templates"
            className="px-4 py-1.5 bg-white border border-[#e5e0db] text-[#24140b] text-xs font-semibold rounded-none hover:bg-neutral-50 transition-colors"
          >
            Kembali
          </Link>
        </div>
      </div>

      {/* ============================================================== */}
      {/* 2. MAIN 2-COLUMN LAYOUT                                        */}
      {/* ============================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* LEFT COLUMN: Pratinjau Template */}
        <div className="lg:col-span-7 bg-white border border-[#e5e0db] rounded-none p-4 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-sm text-[#24140b]">
              Pratinjau template
            </h2>

            <div className="flex items-center border border-[#e5e0db] bg-[#faf8f5] rounded-none p-0.5">
              <button
                type="button"
                onClick={() => setPreviewMode("mobile")}
                className={`px-3 py-1 text-xs font-medium rounded-none transition-colors cursor-pointer ${
                  previewMode === "mobile"
                    ? "bg-[#2b1810] text-white shadow-xs font-semibold"
                    : "text-[#5e544d] hover:text-[#24140b]"
                }`}
              >
                Mobile
              </button>
              <button
                type="button"
                onClick={() => setPreviewMode("desktop")}
                className={`px-3 py-1 text-xs font-medium rounded-none transition-colors cursor-pointer ${
                  previewMode === "desktop"
                    ? "bg-[#2b1810] text-white shadow-xs font-semibold"
                    : "text-[#5e544d] hover:text-[#24140b]"
                }`}
              >
                Desktop
              </button>
            </div>
          </div>

          <div className="flex justify-center py-2">
            {previewMode === "mobile" ? (
              <AdminPhoneMockup template={mockupAdapter} />
            ) : (
              <div className="w-full border-2 border-neutral-800 rounded-lg p-2 bg-neutral-900 shadow-xl">
                <div className="w-full h-8 bg-neutral-800 rounded-t flex items-center px-3 gap-1.5">
                  <div className="w-2.5 h-2.5 rounded-full bg-red-500" />
                  <div className="w-2.5 h-2.5 rounded-full bg-yellow-500" />
                  <div className="w-2.5 h-2.5 rounded-full bg-green-500" />
                </div>
                <div className="w-full h-[520px] bg-white overflow-y-auto flex justify-center">
                  <AdminPhoneMockup template={mockupAdapter} />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT COLUMN: 3 Stacked Cards */}
        <div className="lg:col-span-5 space-y-4">
          {/* Card 1: Informasi template & Update Tier */}
          <div className="bg-white border border-[#e5e0db] rounded-none p-5">
            <h3 className="font-bold text-sm text-[#24140b] pb-3 border-b border-[#f0ece7]">
              Informasi template
            </h3>

            <div className="mt-3 divide-y divide-[#f0ece7] text-xs">
              <div className="py-2.5 flex items-center justify-between gap-4">
                <span className="text-[#5e544d]">Nama template</span>
                <span className="font-bold text-[#24140b] text-right">
                  {template.name}
                </span>
              </div>
              <div className="py-2.5 flex items-center justify-between gap-4">
                <span className="text-[#5e544d]">Kategori acara</span>
                <span className="text-[#24140b]">
                  {template.category?.name || "-"}
                </span>
              </div>
              <div className="py-2.5 flex items-center justify-between gap-4">
                <span className="text-[#5e544d]">Style / Warna</span>
                <span className="text-[#24140b]">
                  {template.style || "-"} / {template.color || "-"}
                </span>
              </div>
              <div className="py-2.5 flex items-center justify-between gap-4">
                <span className="text-[#5e544d]">Harga katalog</span>
                <span className="font-bold text-[#24140b]">
                  {formatIDR(template.price)}
                </span>
              </div>
              <div className="py-2.5 flex items-center justify-between gap-4">
                <span className="text-[#5e544d]">Tier akses package</span>
                <div className="flex items-center gap-2">
                  <select
                    value={selectedTier}
                    onChange={(e) => setSelectedTier(e.target.value)}
                    className="border border-[#e5e0db] rounded-none px-2.5 py-1 text-xs font-semibold text-[#24140b] bg-white focus:outline-none focus:border-[#f5a638] cursor-pointer"
                  >
                    <option value="" disabled>
                      Pilih tier
                    </option>
                    <option value="1">Tier 1 (Basic)</option>
                    <option value="2">Tier 2 (Medium)</option>
                    <option value="3">Tier 3 (Pro)</option>
                  </select>
                  <button
                    type="button"
                    disabled={isSavingTier}
                    onClick={() => void handleSaveTier()}
                    className="bg-[#f5a638] hover:bg-[#e09228] text-[#24140b] font-bold text-xs px-3 py-1 rounded-none border border-[#e09228] cursor-pointer disabled:opacity-50"
                  >
                    {isSavingTier ? "..." : "Simpan"}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Card 2: Section / Widget di Template */}
          <div className="bg-white border border-[#e5e0db] rounded-none p-5">
            <div className="flex items-center justify-between pb-3 border-b border-[#f0ece7]">
              <h3 className="font-bold text-sm text-[#24140b]">
                Section & Widget template
              </h3>
              <span className="text-xs text-[#8c827a]">
                {(template.sections || []).length} section · {totalFields} field
              </span>
            </div>

            {(template.sections || []).length === 0 ? (
              <p className="text-xs text-[#8c827a] pt-3">
                Template ini belum memiliki definisi section di database.
              </p>
            ) : (
              <div className="mt-3.5 flex flex-wrap gap-2">
                {template.sections.map((sec) => (
                  <span
                    key={sec.id}
                    className="px-2.5 py-1.5 border border-[#e5e0db] bg-white text-[11px] font-medium text-[#24140b] rounded-none"
                  >
                    {sec.name} ({sec.fields?.length || 0} field)
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Card 3: Ringkasan Aset & Deskripsi */}
          <div className="bg-white border border-[#e5e0db] rounded-none p-5">
            <h3 className="font-bold text-sm text-[#24140b] pb-3 border-b border-[#f0ece7]">
              Deskripsi & Aset
            </h3>

            <div className="mt-3 space-y-2.5 text-xs text-[#5e544d]">
              <p>{template.description?.trim() || "Belum ada deskripsi template."}</p>
              <div className="pt-2 border-t border-[#f0ece7] flex items-center justify-between">
                <span>Total aset tersimpan</span>
                <span className="font-bold text-[#24140b]">
                  {(template.assets || []).length} file
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
