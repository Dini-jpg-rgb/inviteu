"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useParams, useRouter } from "next/navigation";
import { showAppToast } from "@/components/ui/GlobalToast";
import {
  updateTemplateTierApi,
  formatDateTimeID,
  formatIDR,
  mapAdminApiError,
} from "@/lib/admin-api";
import {
  BackendTemplateDetail,
  fetchManageTemplateById,
  resolveBackendAssetUrl,
  reviewTemplateApi,
} from "@/lib/templates-api";
import {
  mapBackendDetailToDesigner,
} from "@/app/(designer)/designer/DesignerTemplatesContext";
import { AdminTemplateItem, AdminTemplateTier } from "../data";
import { AdminPhoneMockup } from "../components/AdminPhoneMockup";

const UnifiedTemplatePreview = dynamic(
  () =>
    import("@/components/designer/preview/UnifiedTemplatePreview").then(
      (m) => m.UnifiedTemplatePreview
    ),
  { ssr: false }
);

function tierNumToUiTier(tier: number | null | undefined): AdminTemplateTier {
  if (tier === 3) return "Pro";
  if (tier === 2) return "Medium";
  return "Basic";
}

function normalizeStatus(
  status?: string | null
): "need_review" | "publish" | "revision" | "draft" {
  const s = (status || "").trim().toLowerCase();
  if (s === "need_review" || s === "pending_review" || s === "in_review") {
    return "need_review";
  }
  if (s === "publish" || s === "published") return "publish";
  if (s === "revision" || s === "decline" || s === "rejected") return "revision";
  return "draft";
}

function getStatusPill(status?: string | null): {
  label: string;
  className: string;
} {
  const norm = normalizeStatus(status);
  if (norm === "need_review") {
    return {
      label: "Pending Review",
      className: "bg-[#f5a638] text-[#24140b]",
    };
  }
  if (norm === "publish") {
    return {
      label: "Published",
      className: "bg-[#16a34a] text-white",
    };
  }
  if (norm === "revision") {
    return {
      label: "Perlu Revisi",
      className: "bg-[#dc2626] text-white",
    };
  }
  return {
    label: "Draft",
    className: "bg-neutral-200 text-neutral-700",
  };
}

function toPhoneMockupAdapter(detail: BackendTemplateDetail): AdminTemplateItem {
  const norm = normalizeStatus(detail.status);
  const mappedStatus =
    norm === "need_review"
      ? "pending_review"
      : norm === "publish"
      ? "published"
      : norm === "revision"
      ? "rejected"
      : "draft";

  return {
    id: String(detail.id),
    designerTemplateId: detail.id,
    designerSlug: detail.slug,
    name: detail.name,
    avatarLabel: detail.name.slice(0, 2).toUpperCase(),
    thumbnail:
      resolveBackendAssetUrl(detail.thumbnail_url) ||
      "/templates/mogran-laura/aset preview hp mogran laura.png",
    category: detail.category?.name || "Pernikahan",
    theme: detail.style || undefined,
    tier: tierNumToUiTier(detail.tier),
    version: "v1",
    designer:
      detail.designer_name?.trim() ||
      (detail.designer_id ? `Designer #${detail.designer_id}` : "Designer InviteU"),
    status: mappedStatus,
    updatedAt: detail.updated_at || "-",
    submittedAt: detail.created_at || "-",
    widgets:
      detail.detected_widgets && detail.detected_widgets.length > 0
        ? detail.detected_widgets
        : (detail.sections || []).map((s) => s.name),
    versions: [],
  };
}

const REJECT_NOTE_SUGGESTIONS = [
  "Kontras teks kurang terbaca pada tampilan mobile.",
  "Layout section terpotong atau overflow di layar HP.",
  "Widget wajib (RSVP / Amplop / Peta Lokasi) belum lengkap.",
  "Aset gambar atau thumbnail belum sesuai kualitas katalog.",
];

export default function AdminTemplateDetailPage() {
  const params = useParams();
  const router = useRouter();
  const rawId = (params?.id as string) || "";

  const [template, setTemplate] = useState<BackendTemplateDetail | null>(null);
  const [previewMode, setPreviewMode] = useState<"mobile" | "desktop">("mobile");
  const [selectedTier, setSelectedTier] = useState<string>("");
  const [isSavingTier, setIsSavingTier] = useState(false);

  // Approve & Reject modals
  const [showApproveModal, setShowApproveModal] = useState(false);
  const [approveTier, setApproveTier] = useState<string>("1");
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);

  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectNote, setRejectNote] = useState("");
  const [rejectFormError, setRejectFormError] = useState<string | null>(null);

  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadTemplate = useCallback(async () => {
    const numericId = Number(rawId);
    if (!rawId || !Number.isFinite(numericId) || numericId <= 0) {
      setErrorMsg("ID template tidak valid.");
      setLoading(false);
      return;
    }
    setLoading(true);
    setErrorMsg(null);
    try {
      const detail = await fetchManageTemplateById(numericId);
      setTemplate(detail);
      const tierStr = detail.tier ? String(detail.tier) : "";
      setSelectedTier(tierStr);
      setApproveTier(tierStr || "1");
    } catch (err) {
      setErrorMsg(
        mapAdminApiError(
          err,
          "Template tidak ditemukan atau gagal dimuat dari server."
        )
      );
    } finally {
      setLoading(false);
    }
  }, [rawId]);

  useEffect(() => {
    void loadTemplate();
  }, [loadTemplate]);

  const resolvedDesignerTemplate = useMemo(() => {
    if (!template) return null;
    try {
      return mapBackendDetailToDesigner(template);
    } catch {
      return null;
    }
  }, [template]);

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
      setApproveTier(String(tierVal));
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

  const handleConfirmApprove = async () => {
    if (!template || isSubmittingReview) return;
    setIsSubmittingReview(true);
    try {
      const parsedTier = Number(approveTier);
      if (
        (parsedTier === 1 || parsedTier === 2 || parsedTier === 3) &&
        parsedTier !== template.tier
      ) {
        await updateTemplateTierApi(template.id, parsedTier);
      }

      await reviewTemplateApi(template.id, { action: "approve" });
      await loadTemplate();
      setShowApproveModal(false);

      showAppToast({
        title: `Template ${template.name} disetujui & dipublikasikan`,
        subtitle: "Template kini aktif di katalog Partner dan status Designer diperbarui.",
        variant: "success",
      });
    } catch (err) {
      showAppToast({
        title: "Gagal menyetujui template",
        subtitle: mapAdminApiError(err, "Terjadi kesalahan saat memproses approval."),
        variant: "danger",
      });
    } finally {
      setIsSubmittingReview(false);
    }
  };

  const handleConfirmReject = async () => {
    if (!template || isSubmittingReview) return;
    const cleanNote = rejectNote.trim();
    if (!cleanNote) {
      setRejectFormError("Catatan revisi wajib diisi agar Designer tahu bagian yang perlu diperbaiki.");
      return;
    }

    setRejectFormError(null);
    setIsSubmittingReview(true);
    try {
      await reviewTemplateApi(template.id, {
        action: "reject",
        note: cleanNote,
      });
      await loadTemplate();
      setShowRejectModal(false);
      setRejectNote("");

      showAppToast({
        title: `Template ${template.name} dikembalikan untuk revisi`,
        subtitle: "Catatan revisi telah disimpan di database dan langsung terlihat oleh Designer.",
        variant: "warning",
      });
    } catch (err) {
      showAppToast({
        title: "Gagal mengirim catatan revisi",
        subtitle: mapAdminApiError(err, "Terjadi kesalahan saat menolak template."),
        variant: "danger",
      });
    } finally {
      setIsSubmittingReview(false);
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

  const normStatus = normalizeStatus(template.status);
  const isPending = normStatus === "need_review";
  const isPublished = normStatus === "publish";
  const isRevision = normStatus === "revision";
  const statusPill = getStatusPill(template.status);

  const designerDisplay =
    template.designer_name?.trim() ||
    (template.designer_id ? `Designer #${template.designer_id}` : "Designer InviteU");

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
            <span
              className={`px-3 py-0.5 rounded-full text-xs font-bold ${statusPill.className}`}
            >
              {statusPill.label}
            </span>
          </div>

          <p className="text-xs text-[#8c827a] mt-1">
            ID #{template.id} · Designer: {designerDisplay} · Kategori{" "}
            {template.category?.name || "-"} · Diperbarui{" "}
            {formatDateTimeID(template.updated_at || template.created_at)}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href={
              isPending
                ? "/admin/templates?tab=pending_review"
                : "/admin/templates"
            }
            className="px-4 py-1.5 bg-white border border-[#e5e0db] text-[#24140b] text-xs font-semibold rounded-none hover:bg-neutral-50 transition-colors"
          >
            Kembali
          </Link>

          {(isPending || isPublished) && (
            <button
              type="button"
              onClick={() => {
                setRejectNote(template.rejection_note || "");
                setRejectFormError(null);
                setShowRejectModal(true);
              }}
              className="px-4 py-1.5 bg-white hover:bg-[#fef2f2] border border-[#dc2626] text-[#dc2626] text-xs font-bold rounded-none transition-colors cursor-pointer"
            >
              {isPending ? "Tolak / Minta Revisi" : "Kembalikan ke Revisi"}
            </button>
          )}

          {(isPending || isRevision) && (
            <button
              type="button"
              onClick={() => {
                setApproveTier(selectedTier || (template.tier ? String(template.tier) : "1"));
                setShowApproveModal(true);
              }}
              className="px-4 py-1.5 bg-[#16a34a] hover:bg-[#15803d] border border-[#15803d] text-white text-xs font-bold rounded-none transition-colors cursor-pointer"
            >
              Setujui & Publish
            </button>
          )}
        </div>
      </div>

      {/* Pending Review Action Banner */}
      {isPending && (
        <div className="bg-[#fffbeb] border border-[#fde68a] rounded-none px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#92400e]">
          <span>
            <strong>Menunggu Review Admin:</strong> Periksa pratinjau tampilan Mobile & Desktop di bawah, lalu pilih{" "}
            <strong>Setujui & Publish</strong> atau <strong>Tolak / Minta Revisi</strong>.
          </span>
        </div>
      )}

      {/* Existing Rejection Note Banner */}
      {isRevision && template.rejection_note && (
        <div className="bg-[#fef2f2] border border-[#fecaca] rounded-none px-4 py-3 text-xs text-[#991b1b] space-y-1">
          <p className="font-bold">Catatan Revisi Terakhir (dikirim ke Designer):</p>
          <p className="text-[#7f1d1d] whitespace-pre-line">{template.rejection_note}</p>
        </div>
      )}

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
              <AdminPhoneMockup
                template={mockupAdapter}
                resolvedDesignerTemplate={resolvedDesignerTemplate}
              />
            ) : (
              <div className="w-full border-2 border-neutral-800 rounded-lg p-2 bg-neutral-900 shadow-xl">
                <div className="w-full h-8 bg-neutral-800 rounded-t flex items-center px-3 gap-1.5">
                  <div className="w-2.5 h-2.5 rounded-full bg-red-500" />
                  <div className="w-2.5 h-2.5 rounded-full bg-yellow-500" />
                  <div className="w-2.5 h-2.5 rounded-full bg-green-500" />
                </div>
                <div className="w-full h-[560px] bg-white overflow-y-auto flex justify-center">
                  {resolvedDesignerTemplate ? (
                    <UnifiedTemplatePreview
                      template={resolvedDesignerTemplate}
                      device="desktop"
                      simulationData={resolvedDesignerTemplate.defaultSimulationData}
                      photoOverrides={resolvedDesignerTemplate.photoOverrides}
                      mapOverrides={resolvedDesignerTemplate.mapOverrides}
                      videoGreetingMode="disabled"
                      audioUrl={
                        resolvedDesignerTemplate.audioUrl ||
                        resolvedDesignerTemplate.backgroundMusic?.url
                      }
                      className="w-full min-h-full bg-white p-0"
                    />
                  ) : (
                    <AdminPhoneMockup template={mockupAdapter} />
                  )}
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
                <span className="text-[#5e544d]">Designer</span>
                <span className="font-bold text-[#24140b] text-right">
                  {designerDisplay}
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
                <span className="text-[#24140b] text-right">
                  {template.style || "-"} / {template.color || "-"}
                </span>
              </div>
              <div className="py-2.5 flex items-center justify-between gap-4">
                <span className="text-[#5e544d]">Video Greeting</span>
                <span className="font-semibold text-[#24140b]">
                  {template.support_video_greeting ? "Didukung" : "Tidak"}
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

            {template.detected_widgets && template.detected_widgets.length > 0 && (
              <div className="mt-3 pb-3 border-b border-[#f0ece7]">
                <p className="text-[11px] font-semibold text-[#5e544d] mb-2">
                  Widget terdeteksi:
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {template.detected_widgets.map((w) => (
                    <span
                      key={w}
                      className="px-2 py-0.5 bg-[#fffbeb] border border-[#fde68a] text-[#92400e] text-[11px] font-semibold rounded-none"
                    >
                      {w}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {(template.sections || []).length === 0 ? (
              <p className="text-xs text-[#8c827a] pt-3">
                Template ini belum memiliki definisi section di database.
              </p>
            ) : (
              <div className="mt-3.5 flex flex-wrap gap-2">
                {(template.sections || []).map((sec) => (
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

      {/* ============================================================== */}
      {/* MODAL SETUJUI & PUBLISH TEMPLATE                               */}
      {/* ============================================================== */}
      {showApproveModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-[1px]">
          <div className="bg-white rounded-none border border-[#e5e0db] max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#e5e0db] pb-3">
              <h3 className="text-base font-bold text-[#24140b]">
                Setujui & Publish Template?
              </h3>
              <button
                type="button"
                disabled={isSubmittingReview}
                onClick={() => setShowApproveModal(false)}
                className="text-neutral-400 hover:text-neutral-800 text-sm cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="space-y-1">
              <p className="font-bold text-xs text-[#24140b]">{template.name}</p>
              <p className="text-[11px] text-[#5e544d]">
                Designer: {designerDisplay} · Kategori: {template.category?.name || "-"}
              </p>
            </div>

            <div className="space-y-1.5 text-xs text-neutral-600">
              <p>
                Setelah disetujui, status template akan berubah menjadi{" "}
                <strong className="text-[#16a34a]">Published</strong> dan langsung muncul di katalog Partner.
              </p>
            </div>

            <div>
              <label className="text-xs font-bold text-[#24140b] block mb-1">
                Pastikan Tier Akses Package
              </label>
              <select
                value={approveTier}
                onChange={(e) => setApproveTier(e.target.value)}
                className="w-full border border-[#e5e0db] rounded-none px-3 py-2 text-xs font-semibold text-[#24140b] bg-white focus:outline-none focus:border-[#f5a638] cursor-pointer"
              >
                <option value="1">Tier 1 (Basic)</option>
                <option value="2">Tier 2 (Medium)</option>
                <option value="3">Tier 3 (Pro)</option>
              </select>
            </div>

            <div className="flex justify-end gap-2.5 pt-3 border-t border-[#e5e0db]">
              <button
                type="button"
                disabled={isSubmittingReview}
                onClick={() => setShowApproveModal(false)}
                className="bg-white hover:bg-neutral-50 border border-[#e5e0db] text-[#24140b] font-bold text-xs px-5 py-2 rounded-none cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={isSubmittingReview}
                onClick={() => void handleConfirmApprove()}
                className="bg-[#16a34a] hover:bg-[#15803d] text-white font-bold text-xs px-5 py-2 rounded-none cursor-pointer disabled:opacity-60"
              >
                {isSubmittingReview ? "Memproses..." : "Ya, Setujui & Publish"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* MODAL TOLAK / MINTA REVISI TEMPLATE                            */}
      {/* ============================================================== */}
      {showRejectModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-[1px]">
          <div className="bg-white rounded-none border border-[#e5e0db] max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#e5e0db] pb-3">
              <h3 className="text-base font-bold text-[#24140b]">
                Tolak & Minta Revisi Template
              </h3>
              <button
                type="button"
                disabled={isSubmittingReview}
                onClick={() => setShowRejectModal(false)}
                className="text-neutral-400 hover:text-neutral-800 text-sm cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="space-y-1">
              <p className="font-bold text-xs text-[#24140b]">{template.name}</p>
              <p className="text-[11px] text-[#5e544d]">
                Status template akan dikembalikan menjadi{" "}
                <strong className="text-[#dc2626]">Perlu Revisi</strong> agar{" "}
                {designerDisplay} dapat memperbaiki dan mengajukan ulang.
              </p>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-[#24140b] block">
                Catatan revisi untuk Designer <span className="text-[#dc2626]">*</span>
              </label>
              <textarea
                rows={4}
                value={rejectNote}
                onChange={(e) => {
                  setRejectNote(e.target.value);
                  if (rejectFormError) setRejectFormError(null);
                }}
                placeholder="Jelaskan bagian desain, teks, atau widget yang perlu diperbaiki..."
                className="w-full border border-[#e5e0db] rounded-none px-3 py-2 text-xs text-[#24140b] placeholder:text-neutral-400 focus:outline-none focus:border-[#f5a638]"
              />
              {rejectFormError && (
                <p className="text-[11px] font-semibold text-[#dc2626]">
                  {rejectFormError}
                </p>
              )}

              <div className="space-y-1.5 pt-1">
                <p className="text-[11px] text-[#8c827a] font-medium">
                  Atau pilih catatan cepat:
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {REJECT_NOTE_SUGGESTIONS.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => {
                        setRejectNote((prev) =>
                          prev.trim() ? `${prev.trim()}\n- ${s}` : s
                        );
                        if (rejectFormError) setRejectFormError(null);
                      }}
                      className="text-[11px] px-2.5 py-1 bg-[#faf8f5] hover:bg-[#f5efe8] border border-[#e5e0db] text-[#5e544d] rounded-none cursor-pointer text-left"
                    >
                      + {s}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2.5 pt-3 border-t border-[#e5e0db]">
              <button
                type="button"
                disabled={isSubmittingReview}
                onClick={() => setShowRejectModal(false)}
                className="bg-white hover:bg-neutral-50 border border-[#e5e0db] text-[#24140b] font-bold text-xs px-5 py-2 rounded-none cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={isSubmittingReview}
                onClick={() => void handleConfirmReject()}
                className="bg-[#c5221f] hover:bg-[#b01e1b] text-white font-bold text-xs px-5 py-2 rounded-none cursor-pointer disabled:opacity-60"
              >
                {isSubmittingReview ? "Mengirim..." : "Kirim Revisi"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
