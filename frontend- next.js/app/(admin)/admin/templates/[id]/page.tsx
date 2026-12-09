"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { showAppToast } from "@/components/ui/GlobalToast";
import {
  AdminTemplateItem,
  getAdminTemplateById,
  updateAdminTemplateStatus,
  INITIAL_ADMIN_TEMPLATES,
} from "../data";
import { AdminPhoneMockup } from "../components/AdminPhoneMockup";

export default function AdminTemplateDetailPage() {
  const params = useParams();
  const router = useRouter();
  const rawId = (params?.id as string) || "template-1";

  const [template, setTemplate] = useState<AdminTemplateItem | null>(null);
  const [previewMode, setPreviewMode] = useState<"mobile" | "desktop">("mobile");

  // Top header states
  const [topSearch, setTopSearch] = useState("");

  // Modal states
  const [showApproveModal, setShowApproveModal] = useState(false);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectReason, setRejectReason] = useState(
    "Kontras teks pada section Galeri masih terlalu rendah dan widget RSVP belum terhubung ke section Konfirmasi Kehadiran."
  );

  const loadTemplate = () => {
    const found = getAdminTemplateById(rawId);
    if (found) {
      setTemplate(found);
    } else {
      setTemplate(INITIAL_ADMIN_TEMPLATES[0]);
    }
  };

  useEffect(() => {
    loadTemplate();

    const handleUpdated = () => {
      loadTemplate();
    };
    const handleStorage = (e: StorageEvent) => {
      if (!e.key || e.key === "inviteu_admin_templates_exact_v12") {
        loadTemplate();
      }
    };

    window.addEventListener("inviteu_admin_templates_updated", handleUpdated);
    window.addEventListener("storage", handleStorage);
    return () => {
      window.removeEventListener("inviteu_admin_templates_updated", handleUpdated);
      window.removeEventListener("storage", handleStorage);
    };
  }, [rawId]);

  if (!template) {
    return (
      <div className="p-12 text-center text-xs text-neutral-500">
        Memuat detail template...
      </div>
    );
  }

  const isPending = template.status === "pending_review";
  const isPublished = template.status === "published";
  const isRejected = template.status === "rejected";
  const isDraft = template.status === "draft";

  // Handle Approve Confirm (Gambar 4)
  const handleConfirmApprove = () => {
    const updated = updateAdminTemplateStatus(template.id, "published");
    if (updated) {
      setTemplate(updated);
    }
    setShowApproveModal(false);
    showAppToast({
      title: `Template ${template.name} berhasil disetujui`,
      subtitle: `Karya ${template.designer} kini dipublikasikan dan tampil di katalog Partner`,
      variant: "success",
    });
  };

  // Handle Reject Confirm (Gambar 3)
  const handleConfirmReject = () => {
    const updated = updateAdminTemplateStatus(template.id, "rejected", rejectReason);
    if (updated) {
      setTemplate(updated);
    }
    setShowRejectModal(false);
    showAppToast({
      title: `Template ${template.name} ditolak`,
      subtitle: rejectReason.trim()
        ? `Catatan revisi telah dikirim ke ${template.designer}`
        : `Status template diubah menjadi Rejected`,
      variant: "danger",
    });
  };

  return (
    <div className="space-y-4 max-w-[1400px] mx-auto select-none pb-12 text-[#24140b]">
      {/* ============================================================== */}
      {/* 1. TOP HEADER (Title, Badges, Flag, Bell, Search, Actions)     */}
      {/* ============================================================== */}
      <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-3 pt-0.5 pb-0.5">
        <div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#24140b] tracking-tight">
              {template.name}
            </h1>

            {/* Status Pill Badge */}
            {isPending && (
              <span className="px-3 py-0.5 rounded-full text-xs font-bold bg-[#f5a638] text-white">
                Pending Review
              </span>
            )}
            {isPublished && (
              <span className="px-3 py-0.5 rounded-full text-xs font-bold bg-[#16a34a] text-white">
                Published
              </span>
            )}
            {isRejected && (
              <span className="px-3 py-0.5 rounded-full text-xs font-bold bg-[#dc2626] text-white">
                Rejected
              </span>
            )}
            {isDraft && (
              <span className="px-3 py-0.5 rounded-full text-xs font-bold bg-[#78716c] text-white">
                Draft
              </span>
            )}
          </div>

          <p className="text-xs text-[#8c827a] mt-1">
            {template.category} - dikirim oleh {template.designer} pada {template.updatedAt}
          </p>
        </div>

        {/* Right side controls: Search, Action Buttons */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Top Search Input */}
          <div className="relative">
            <input
              type="text"
              placeholder="Cari template atau designer"
              value={topSearch}
              onChange={(e) => setTopSearch(e.target.value)}
              className="w-44 sm:w-56 px-3 py-1.5 pr-8 border border-[#e5e0db] rounded-none bg-white text-xs text-[#24140b] placeholder:text-[#8c827a] focus:outline-none focus:border-[#f5a638]"
            />
            <svg className="w-3.5 h-3.5 text-[#8c827a] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>

          {/* ACTION BUTTONS (Kembali, Tolak, Setujui) */}
          <div className="flex items-center gap-2">
            <Link
              href="/admin/templates"
              className="px-4 py-1.5 bg-white border border-[#e5e0db] text-[#24140b] text-xs font-semibold rounded-none hover:bg-neutral-50 transition-colors"
            >
              Kembali
            </Link>

            {/* ONLY SHOW Tolak & Setujui IF status === "pending_review" */}
            {isPending && (
              <>
                <button
                  onClick={() => setShowRejectModal(true)}
                  className="px-4 py-1.5 bg-white border border-[#e5e0db] text-[#24140b] text-xs font-semibold rounded-none hover:bg-neutral-50 transition-colors"
                >
                  Tolak
                </button>
                <button
                  onClick={() => setShowApproveModal(true)}
                  className="px-4 py-1.5 bg-[#f5a638] text-[#24140b] font-bold text-xs rounded-none hover:bg-[#e0932a] transition-colors"
                >
                  Setujui
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* ============================================================== */}
      {/* 2. MAIN 2-COLUMN LAYOUT (Preview on Left, Cards on Right)     */}
      {/* ============================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* ============================================================ */}
        {/* LEFT COLUMN: Pratinjau Template (Span 7 cols)                */}
        {/* ============================================================ */}
        <div className="lg:col-span-7 bg-white border border-[#e5e0db] rounded-none p-4 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-sm text-[#24140b]">
              Pratinjau template
            </h2>

            {/* Mobile / Desktop Toggle */}
            <div className="flex items-center border border-[#e5e0db] bg-[#faf8f5] rounded-none p-0.5">
              <button
                onClick={() => setPreviewMode("mobile")}
                className={`px-3 py-1 text-xs font-medium rounded-none transition-colors ${
                  previewMode === "mobile"
                    ? "bg-[#2b1810] text-white shadow-xs font-semibold"
                    : "text-[#5e544d] hover:text-[#24140b]"
                }`}
              >
                Mobile
              </button>
              <button
                onClick={() => setPreviewMode("desktop")}
                className={`px-3 py-1 text-xs font-medium rounded-none transition-colors ${
                  previewMode === "desktop"
                    ? "bg-[#2b1810] text-white shadow-xs font-semibold"
                    : "text-[#5e544d] hover:text-[#24140b]"
                }`}
              >
                Desktop
              </button>
            </div>
          </div>

          {/* Smartphone Mockup */}
          <div className="flex justify-center py-2">
            {previewMode === "mobile" ? (
              <AdminPhoneMockup template={template} />
            ) : (
              <div className="w-full border-2 border-neutral-800 rounded-lg p-2 bg-neutral-900 shadow-xl">
                <div className="w-full h-8 bg-neutral-800 rounded-t flex items-center px-3 gap-1.5">
                  <div className="w-2.5 h-2.5 rounded-full bg-red-500" />
                  <div className="w-2.5 h-2.5 rounded-full bg-yellow-500" />
                  <div className="w-2.5 h-2.5 rounded-full bg-green-500" />
                </div>
                <div className="w-full h-[520px] bg-white overflow-y-auto">
                  <AdminPhoneMockup template={template} />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* ============================================================ */}
        {/* RIGHT COLUMN: 3 Stacked Cards (Span 5 cols)                  */}
        {/* ============================================================ */}
        <div className="lg:col-span-5 space-y-4">
          {/* Card 1: Informasi template */}
          <div className="bg-white border border-[#e5e0db] rounded-none p-5">
            <h3 className="font-bold text-sm text-[#24140b] pb-3 border-b border-[#f0ece7]">
              Informasi template
            </h3>

            <div className="mt-3 divide-y divide-[#f0ece7] text-xs">
              <div className="py-2.5 flex items-center justify-between">
                <span className="text-[#5e544d]">Nama template</span>
                <span className="font-bold text-[#24140b]">{template.name}</span>
              </div>
              <div className="py-2.5 flex items-center justify-between">
                <span className="text-[#5e544d]">Kategori acara</span>
                <span className="text-[#24140b]">{template.category}</span>
              </div>
              <div className="py-2.5 flex items-center justify-between">
                <span className="text-[#5e544d]">Tier</span>
                <span className="font-bold text-[#24140b]">{template.tier}</span>
              </div>
              <div className="py-2.5 flex items-center justify-between">
                <span className="text-[#5e544d]">Versi</span>
                <span className="text-[#24140b]">{template.version}</span>
              </div>
              <div className="py-2.5 flex items-center justify-between">
                <span className="text-[#5e544d]">Designer</span>
                <span className="text-[#24140b]">{template.designer}</span>
              </div>
              <div className="py-2.5 flex items-center justify-between">
                <span className="text-[#5e544d]">Dikirim</span>
                <span className="text-[#24140b]">{template.submittedAt}</span>
              </div>
            </div>
          </div>

          {/* Card 2: Widget yang dipakai */}
          <div className="bg-white border border-[#e5e0db] rounded-none p-5">
            <div className="flex items-center justify-between pb-3 border-b border-[#f0ece7]">
              <h3 className="font-bold text-sm text-[#24140b]">
                Widget yang dipakai
              </h3>
              <span className="text-xs text-[#8c827a]">
                {template.widgets.length} widget
              </span>
            </div>

            <div className="mt-3.5 flex flex-wrap gap-2">
              {template.widgets.map((w, idx) => (
                <span
                  key={idx}
                  className="px-2.5 py-1.5 border border-[#e5e0db] bg-white text-[11px] font-medium text-[#24140b] rounded-none"
                >
                  {w}
                </span>
              ))}
            </div>
          </div>

          {/* Card 3: Riwayat versi */}
          <div className="bg-white border border-[#e5e0db] rounded-none p-5">
            <h3 className="font-bold text-sm text-[#24140b] pb-3 border-b border-[#f0ece7]">
              Riwayat versi
            </h3>

            <div className="mt-3.5 space-y-3.5">
              {template.versions.map((ver, idx) => {
                const isVerPending = ver.status === "pending_review";
                const isVerPublished = ver.status === "published";
                const isVerRejected = ver.status === "rejected";

                return (
                  <div key={idx} className="text-xs">
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`w-2 h-2 rounded-full ${
                          isVerPending
                            ? "bg-[#f5a638]"
                            : isVerPublished
                            ? "bg-[#16a34a]"
                            : isVerRejected
                            ? "bg-[#dc2626]"
                            : "bg-[#78716c]"
                        }`}
                      />
                      <span className="font-bold text-[#24140b]">
                        {ver.version} -{" "}
                        {isVerPending
                          ? "Pending Review"
                          : isVerPublished
                          ? "Published"
                          : isVerRejected
                          ? "Rejected"
                          : "Draft"}
                      </span>
                    </div>
                    {ver.note && (
                      <p className="text-xs text-[#5e544d] pl-3.5 mt-0.5 leading-relaxed">
                        {ver.note}
                      </p>
                    )}
                    <p className="text-[11px] text-[#8c827a] pl-3.5 mt-0.5">
                      {ver.date}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* ============================================================== */}
      {/* 3. MODAL SETUJUI TEMPLATE (Gambar 4)                          */}
      {/* ============================================================== */}
      {showApproveModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="bg-white border border-[#e5e0db] rounded-none max-w-md w-full shadow-2xl p-6 relative animate-in fade-in zoom-in-95 duration-150">
            {/* Close Button */}
            <button
              onClick={() => setShowApproveModal(false)}
              className="absolute top-5 right-5 text-neutral-400 hover:text-neutral-700"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            <h3 className="text-base font-bold text-[#24140b] tracking-tight">
              Setujui template {template.name} {template.version}?
            </h3>

            <div className="mt-4 space-y-2 text-xs text-[#5e544d]">
              <div className="flex items-start gap-2">
                <span className="text-[#f5a638] font-bold text-sm leading-none">•</span>
                <p>
                  Template menjadi Published dan tersedia untuk Partner{" "}
                  {template.tier === "Pro"
                    ? "Pro"
                    : template.tier === "Medium"
                    ? "Medium"
                    : "Basic"}
                  .
                </p>
              </div>

              <div className="flex items-start gap-2">
                <span className="text-[#f5a638] font-bold text-sm leading-none">•</span>
                <p>Invitation yang sudah ada tetap memakai v1.</p>
              </div>

              <div className="flex items-start gap-2">
                <span className="text-[#f5a638] font-bold text-sm leading-none">•</span>
                <p>Invitation baru memakai {template.version}.</p>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="mt-6 flex items-center justify-end gap-2.5">
              <button
                onClick={() => setShowApproveModal(false)}
                className="px-5 py-2 bg-white border border-[#e5e0db] text-[#24140b] text-xs font-semibold rounded-none hover:bg-neutral-50 transition-colors"
              >
                Batal
              </button>
              <button
                onClick={handleConfirmApprove}
                className="px-5 py-2 bg-[#f5a638] text-[#24140b] text-xs font-bold rounded-none hover:bg-[#e0932a] transition-colors"
              >
                Setujui
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* 4. MODAL TOLAK TEMPLATE (Gambar 3)                            */}
      {/* ============================================================== */}
      {showRejectModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="bg-white border border-[#e5e0db] rounded-none max-w-lg w-full shadow-2xl p-6 relative animate-in fade-in zoom-in-95 duration-150">
            {/* Close Button */}
            <button
              onClick={() => setShowRejectModal(false)}
              className="absolute top-5 right-5 text-neutral-400 hover:text-neutral-700"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            <h3 className="text-base font-bold text-[#24140b] tracking-tight">
              Tolak template {template.name === "Template 1" ? "Golden Floral v2" : `${template.name} ${template.version}`}?
            </h3>

            <div className="mt-4">
              <label className="block text-xs font-bold text-[#24140b] mb-1.5">
                Alasan penolakan (wajib)
              </label>
              <div className="relative">
                <textarea
                  rows={4}
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value.slice(0, 500))}
                  placeholder="Tuliskan alasan penolakan secara jelas..."
                  className="w-full p-3 border border-[#e5e0db] rounded-none text-xs text-[#24140b] placeholder:text-[#8c827a] focus:outline-none focus:border-[#f5a638] resize-none leading-relaxed"
                />
                <span className="block text-right text-[11px] text-[#8c827a] mt-1">
                  {rejectReason.length} / 500
                </span>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="mt-5 flex items-center justify-end gap-2.5">
              <button
                onClick={() => setShowRejectModal(false)}
                className="px-5 py-2 bg-white border border-[#e5e0db] text-[#24140b] text-xs font-semibold rounded-none hover:bg-neutral-50 transition-colors"
              >
                Batal
              </button>
              <button
                onClick={handleConfirmReject}
                disabled={!rejectReason.trim()}
                className="px-5 py-2 bg-[#2b1810] text-white text-xs font-semibold rounded-none hover:bg-black transition-colors disabled:opacity-50"
              >
                Tolak Template
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
