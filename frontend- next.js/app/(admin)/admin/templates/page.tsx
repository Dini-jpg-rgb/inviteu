"use client";

import React, { useState, useEffect, useMemo, useCallback, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { showAppToast } from "@/components/ui/GlobalToast";
import {
  BackendTemplateCategoryDTO,
  getTemplateCategoriesApi,
  updateTemplateTierApi,
  formatDateID,
  mapAdminApiError,
} from "@/lib/admin-api";
import {
  BackendTemplateCatalogItem,
  fetchAllManageTemplates,
  resolveBackendAssetUrl,
} from "@/lib/templates-api";

type AdminTemplateTab = "all" | "pending_review" | "published" | "revision" | "draft";

function tierNumberToLabel(tier: number | null | undefined): string {
  if (tier === 1) return "Tier 1 (Basic)";
  if (tier === 2) return "Tier 2 (Medium)";
  if (tier === 3) return "Tier 3 (Pro)";
  return "Belum diatur";
}

function normalizeBackendStatus(
  status?: string | null
): "need_review" | "publish" | "revision" | "draft" {
  const s = (status || "").trim().toLowerCase();
  if (s === "need_review" || s === "pending_review" || s === "in_review") {
    return "need_review";
  }
  if (s === "publish" || s === "published") {
    return "publish";
  }
  if (s === "revision" || s === "decline" || s === "rejected") {
    return "revision";
  }
  return "draft";
}

function getStatusBadgeMeta(status?: string | null): {
  label: string;
  textClass: string;
  dotClass: string;
} {
  const norm = normalizeBackendStatus(status);
  if (norm === "need_review") {
    return {
      label: "Pending Review",
      textClass: "text-[#d97706]",
      dotClass: "bg-[#f5a638]",
    };
  }
  if (norm === "publish") {
    return {
      label: "Published",
      textClass: "text-[#16a34a]",
      dotClass: "bg-[#16a34a]",
    };
  }
  if (norm === "revision") {
    return {
      label: "Perlu Revisi",
      textClass: "text-[#dc2626]",
      dotClass: "bg-[#dc2626]",
    };
  }
  return {
    label: "Draft",
    textClass: "text-[#737373]",
    dotClass: "bg-[#a3a3a3]",
  };
}

function parseInitialTab(raw: string | null): AdminTemplateTab {
  const v = (raw || "").trim().toLowerCase();
  if (v === "pending_review" || v === "need_review") return "pending_review";
  if (v === "published" || v === "publish") return "published";
  if (v === "revision" || v === "rejected" || v === "decline") return "revision";
  if (v === "draft") return "draft";
  return "all";
}

function AdminTemplateManagementContent() {
  const searchParams = useSearchParams();
  const tabParam = searchParams.get("tab");

  const [templates, setTemplates] = useState<BackendTemplateCatalogItem[]>([]);
  const [categories, setCategories] = useState<BackendTemplateCategoryDTO[]>([]);

  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [updatingTierId, setUpdatingTierId] = useState<number | null>(null);

  const [activeTab, setActiveTab] = useState<AdminTemplateTab>(() =>
    parseInitialTab(tabParam)
  );
  const [tierFilter, setTierFilter] = useState<string>("all");
  const [themeFilter, setThemeFilter] = useState<string>("all");
  const [topSearch, setTopSearch] = useState<string>("");
  const [currentPage, setCurrentPage] = useState<number>(1);
  const itemsPerPage = 10;

  useEffect(() => {
    if (tabParam) {
      setActiveTab(parseInitialTab(tabParam));
    }
  }, [tabParam]);

  const loadData = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const [tplRes, catRes] = await Promise.allSettled([
        fetchAllManageTemplates(),
        getTemplateCategoriesApi(),
      ]);

      if (tplRes.status === "rejected") {
        throw tplRes.reason;
      }

      setTemplates(tplRes.value);

      if (catRes.status === "fulfilled") {
        setCategories(catRes.value);
      }
    } catch (err) {
      setErrorMsg(
        mapAdminApiError(err, "Gagal memuat daftar template dari server.")
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const counts = useMemo(() => {
    let pending = 0;
    let published = 0;
    let revision = 0;
    let draft = 0;
    for (const tpl of templates) {
      const st = normalizeBackendStatus(tpl.status);
      if (st === "need_review") pending++;
      else if (st === "publish") published++;
      else if (st === "revision") revision++;
      else draft++;
    }
    return {
      total: templates.length,
      pending,
      published,
      revision,
      draft,
    };
  }, [templates]);

  const handleQuickTierChange = async (
    tpl: BackendTemplateCatalogItem,
    nextTier: 1 | 2 | 3
  ) => {
    if (updatingTierId !== null) return;
    setUpdatingTierId(tpl.id);
    try {
      await updateTemplateTierApi(tpl.id, nextTier);
      setTemplates((prev) =>
        prev.map((item) =>
          item.id === tpl.id ? { ...item, tier: nextTier } : item
        )
      );
      showAppToast({
        title: `Tier template ${tpl.name} diperbarui`,
        subtitle: `Disimpan ke database sebagai ${tierNumberToLabel(nextTier)}`,
        variant: "success",
      });
    } catch (err) {
      showAppToast({
        title: "Gagal memperbarui tier template",
        subtitle: mapAdminApiError(err, "Terjadi kesalahan saat menyimpan tier."),
        variant: "danger",
      });
    } finally {
      setUpdatingTierId(null);
    }
  };

  const filteredTemplates = useMemo(() => {
    const filtered = templates.filter((tpl) => {
      const st = normalizeBackendStatus(tpl.status);
      if (activeTab === "pending_review" && st !== "need_review") return false;
      if (activeTab === "published" && st !== "publish") return false;
      if (activeTab === "revision" && st !== "revision") return false;
      if (activeTab === "draft" && st !== "draft") return false;

      if (tierFilter !== "all") {
        if (tierFilter === "unset") {
          if (tpl.tier !== null && tpl.tier !== undefined) return false;
        } else if (String(tpl.tier) !== tierFilter) {
          return false;
        }
      }

      if (themeFilter !== "all") {
        if (
          (tpl.category?.slug || "").toLowerCase() !== themeFilter.toLowerCase()
        ) {
          return false;
        }
      }

      const q = topSearch.trim().toLowerCase();
      if (q) {
        const matchName = tpl.name.toLowerCase().includes(q);
        const matchSlug = tpl.slug.toLowerCase().includes(q);
        const matchCat = (tpl.category?.name || "").toLowerCase().includes(q);
        const matchStyle = (tpl.style || "").toLowerCase().includes(q);
        const matchDesigner = (tpl.designer_name || "")
          .toLowerCase()
          .includes(q);
        if (
          !matchName &&
          !matchSlug &&
          !matchCat &&
          !matchStyle &&
          !matchDesigner
        ) {
          return false;
        }
      }

      return true;
    });

    // Prioritize pending review items at the top of the "Semua" tab so Admin sees submissions immediately
    if (activeTab === "all") {
      return [...filtered].sort((a, b) => {
        const aPending = normalizeBackendStatus(a.status) === "need_review" ? 0 : 1;
        const bPending = normalizeBackendStatus(b.status) === "need_review" ? 0 : 1;
        if (aPending !== bPending) return aPending - bPending;
        const aTime = a.updated_at ? new Date(a.updated_at).getTime() : 0;
        const bTime = b.updated_at ? new Date(b.updated_at).getTime() : 0;
        return bTime - aTime;
      });
    }

    return filtered;
  }, [templates, activeTab, tierFilter, themeFilter, topSearch]);

  useEffect(() => {
    setCurrentPage(1);
  }, [activeTab, tierFilter, themeFilter, topSearch]);

  const totalItems = filteredTemplates.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / itemsPerPage));
  const startIndex = (currentPage - 1) * itemsPerPage;
  const displayedTemplates = filteredTemplates.slice(
    startIndex,
    startIndex + itemsPerPage
  );
  const startNumber = totalItems > 0 ? startIndex + 1 : 0;
  const endNumber = Math.min(startIndex + itemsPerPage, totalItems);

  return (
    <div className="space-y-4 max-w-[1400px] mx-auto select-none pb-12 text-[#24140b]">
      {/* ============================================================== */}
      {/* 1. TOP HEADER                                                  */}
      {/* ============================================================== */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 pt-0.5 pb-0.5">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#24140b] tracking-tight">
            Template Management
          </h1>
          <p className="text-xs text-[#8c827a] mt-1">
            Review pengajuan template dari Designer, setujui atau minta revisi, dan atur tier akses package.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => void loadData()}
            disabled={loading}
            className="px-3 py-1.5 bg-white border border-[#e5e0db] text-[#24140b] text-xs font-semibold rounded-none hover:bg-neutral-50 transition-colors cursor-pointer disabled:opacity-50"
          >
            {loading ? "Memuat..." : "Muat ulang"}
          </button>

          <div className="relative">
            <input
              type="text"
              placeholder="Cari template, designer, kategori"
              value={topSearch}
              onChange={(e) => setTopSearch(e.target.value)}
              className="w-48 sm:w-64 px-3 py-1.5 pr-8 border border-[#e5e0db] rounded-none bg-white text-xs text-[#24140b] placeholder:text-[#8c827a] focus:outline-none focus:border-[#f5a638]"
            />
            <svg
              className="w-3.5 h-3.5 text-[#8c827a] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
          </div>
        </div>
      </div>

      {/* Pending Review Alert Banner */}
      {!loading && counts.pending > 0 && activeTab !== "pending_review" && (
        <div className="bg-[#fffbeb] border border-[#fde68a] rounded-none px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#92400e]">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#f5a638] shrink-0" />
            <span>
              Ada <strong>{counts.pending} template baru</strong> yang diajukan Designer dan menunggu review Admin.
            </span>
          </div>
          <button
            type="button"
            onClick={() => setActiveTab("pending_review")}
            className="bg-[#f5a638] hover:bg-[#e09228] text-[#24140b] font-bold text-xs px-3.5 py-1.5 rounded-none border border-[#e09228] cursor-pointer shrink-0 self-start sm:self-auto"
          >
            Lihat Antrian Review
          </button>
        </div>
      )}

      {/* Error banner */}
      {errorMsg && (
        <div className="bg-[#fef2f2] border border-[#fecaca] rounded-none px-4 py-3 flex items-center justify-between gap-3 text-xs text-[#991b1b]">
          <span>{errorMsg}</span>
          <button
            type="button"
            onClick={() => void loadData()}
            className="bg-white border border-[#fecaca] px-3 py-1 font-bold text-[#991b1b] hover:bg-[#fee2e2] rounded-none cursor-pointer shrink-0"
          >
            Coba lagi
          </button>
        </div>
      )}

      {/* ============================================================== */}
      {/* 2. 4 METRIC CARDS                                              */}
      {/* ============================================================== */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <button
          type="button"
          onClick={() => setActiveTab("pending_review")}
          className={`bg-white border rounded-none p-4 text-left transition-colors cursor-pointer ${
            activeTab === "pending_review"
              ? "border-[#f5a638] bg-[#fffdf7]"
              : "border-[#e5e0db] hover:border-[#f5a638]"
          }`}
        >
          <p className="text-xs text-[#5e544d] font-normal">Menunggu review</p>
          <p
            className={`text-2xl sm:text-3xl font-extrabold mt-1 tracking-tight ${
              counts.pending > 0 ? "text-[#d97706]" : "text-[#24140b]"
            }`}
          >
            {loading ? "..." : counts.pending}
          </p>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("published")}
          className={`bg-white border rounded-none p-4 text-left transition-colors cursor-pointer ${
            activeTab === "published"
              ? "border-[#24140b]"
              : "border-[#e5e0db] hover:border-[#d5cec7]"
          }`}
        >
          <p className="text-xs text-[#5e544d] font-normal">Published</p>
          <p className="text-2xl sm:text-3xl font-extrabold text-[#24140b] mt-1 tracking-tight">
            {loading ? "..." : counts.published}
          </p>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("revision")}
          className={`bg-white border rounded-none p-4 text-left transition-colors cursor-pointer ${
            activeTab === "revision"
              ? "border-[#24140b]"
              : "border-[#e5e0db] hover:border-[#d5cec7]"
          }`}
        >
          <p className="text-xs text-[#5e544d] font-normal">Perlu revisi</p>
          <p className="text-2xl sm:text-3xl font-extrabold text-[#24140b] mt-1 tracking-tight">
            {loading ? "..." : counts.revision}
          </p>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("all")}
          className={`bg-white border rounded-none p-4 text-left transition-colors cursor-pointer ${
            activeTab === "all"
              ? "border-[#24140b]"
              : "border-[#e5e0db] hover:border-[#d5cec7]"
          }`}
        >
          <p className="text-xs text-[#5e544d] font-normal">Total template</p>
          <p className="text-2xl sm:text-3xl font-extrabold text-[#24140b] mt-1 tracking-tight">
            {loading ? "..." : counts.total}
          </p>
        </button>
      </div>

      {/* ============================================================== */}
      {/* 3. TABLE CONTAINER                                             */}
      {/* ============================================================== */}
      <div className="bg-white border border-[#e5e0db] rounded-none">
        {/* A. TABS ROW */}
        <div className="border-b border-[#e5e0db] px-4 pt-3 flex items-center gap-6 text-xs font-semibold overflow-x-auto scrollbar-none">
          <button
            type="button"
            onClick={() => setActiveTab("all")}
            className={`pb-3 transition-colors relative whitespace-nowrap cursor-pointer ${
              activeTab === "all"
                ? "text-[#24140b] font-bold"
                : "text-[#8c827a] hover:text-[#24140b]"
            }`}
          >
            Semua ({counts.total})
            {activeTab === "all" && (
              <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#24140b]" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("pending_review")}
            className={`pb-3 transition-colors relative whitespace-nowrap cursor-pointer inline-flex items-center gap-1.5 ${
              activeTab === "pending_review"
                ? "text-[#24140b] font-bold"
                : "text-[#8c827a] hover:text-[#24140b]"
            }`}
          >
            <span>Pending Review</span>
            <span
              className={`px-1.5 py-0.5 text-[10px] font-bold rounded-full ${
                counts.pending > 0
                  ? "bg-[#f5a638] text-[#24140b]"
                  : "bg-[#f0ece7] text-[#5e544d]"
              }`}
            >
              {counts.pending}
            </span>
            {activeTab === "pending_review" && (
              <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#24140b]" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("published")}
            className={`pb-3 transition-colors relative whitespace-nowrap cursor-pointer ${
              activeTab === "published"
                ? "text-[#24140b] font-bold"
                : "text-[#8c827a] hover:text-[#24140b]"
            }`}
          >
            Published ({counts.published})
            {activeTab === "published" && (
              <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#24140b]" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("revision")}
            className={`pb-3 transition-colors relative whitespace-nowrap cursor-pointer ${
              activeTab === "revision"
                ? "text-[#24140b] font-bold"
                : "text-[#8c827a] hover:text-[#24140b]"
            }`}
          >
            Perlu Revisi ({counts.revision})
            {activeTab === "revision" && (
              <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#24140b]" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("draft")}
            className={`pb-3 transition-colors relative whitespace-nowrap cursor-pointer ${
              activeTab === "draft"
                ? "text-[#24140b] font-bold"
                : "text-[#8c827a] hover:text-[#24140b]"
            }`}
          >
            Draft ({counts.draft})
            {activeTab === "draft" && (
              <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#24140b]" />
            )}
          </button>
        </div>

        {/* B. FILTER CONTROLS ROW */}
        <div className="p-4 flex flex-wrap items-center gap-3">
          <div className="relative min-w-[140px]">
            <select
              value={tierFilter}
              onChange={(e) => setTierFilter(e.target.value)}
              className="w-full appearance-none px-3 py-2 pr-8 border border-[#e5e0db] rounded-none bg-white text-xs text-[#24140b] focus:outline-none focus:border-[#f5a638] cursor-pointer"
            >
              <option value="all">Semua tier</option>
              <option value="1">Tier 1 (Basic)</option>
              <option value="2">Tier 2 (Medium)</option>
              <option value="3">Tier 3 (Pro)</option>
              <option value="unset">Belum diatur</option>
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

          <div className="relative min-w-[160px]">
            <select
              value={themeFilter}
              onChange={(e) => setThemeFilter(e.target.value)}
              className="w-full appearance-none px-3 py-2 pr-8 border border-[#e5e0db] rounded-none bg-white text-xs text-[#24140b] focus:outline-none focus:border-[#f5a638] cursor-pointer"
            >
              <option value="all">Semua Kategori</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.slug}>
                  {cat.name}
                </option>
              ))}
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

        {/* C. TABLE */}
        <div className="overflow-x-auto">
          <table className="w-full text-center text-xs text-[#24140b]">
            <thead className="bg-[#f5a638] text-[#24140b] font-bold">
              <tr>
                <th className="px-4 py-3 text-left font-bold text-xs">Template</th>
                <th className="px-4 py-3 text-center font-bold text-xs">Designer</th>
                <th className="px-4 py-3 text-center font-bold text-xs">Atur Tier</th>
                <th className="px-4 py-3 text-center font-bold text-xs">Diperbarui</th>
                <th className="px-4 py-3 text-center font-bold text-xs">Status</th>
                <th className="px-4 py-3 text-center font-bold text-xs">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f0ece7]">
              {loading ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-12 text-center text-xs text-[#8c827a]"
                  >
                    Memuat daftar template dari server...
                  </td>
                </tr>
              ) : displayedTemplates.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-12 text-center text-xs text-[#8c827a]"
                  >
                    {activeTab === "pending_review"
                      ? "Belum ada template yang menunggu review dari Designer."
                      : "Tidak ada template yang sesuai dengan filter."}
                  </td>
                </tr>
              ) : (
                displayedTemplates.map((template) => {
                  const isUpdating = updatingTierId === template.id;
                  const normStatus = normalizeBackendStatus(template.status);
                  const statusMeta = getStatusBadgeMeta(template.status);
                  const thumbSrc = resolveBackendAssetUrl(template.thumbnail_url);
                  const designerDisplay =
                    template.designer_name?.trim() ||
                    (template.designer_id
                      ? `Designer #${template.designer_id}`
                      : "-");

                  return (
                    <tr
                      key={template.id}
                      className={`hover:bg-[#faf8f5] transition-colors ${
                        normStatus === "need_review" ? "bg-[#fffdf7]" : ""
                      }`}
                    >
                      <td className="px-4 py-3.5 text-left">
                        <div className="inline-flex items-center gap-3 text-left">
                          <div className="w-9 h-11 bg-[#faf7f3] rounded-none overflow-hidden shrink-0 border border-[#e5e0db] flex items-center justify-center text-[10px] font-bold text-[#8c827a]">
                            {thumbSrc ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={thumbSrc}
                                alt={template.name}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              `#${template.id}`
                            )}
                          </div>
                          <div>
                            <p className="font-bold text-xs text-[#24140b] leading-tight">
                              {template.name}
                            </p>
                            <p className="text-[11px] text-[#8c827a] mt-0.5 leading-none">
                              {template.category?.name || "-"}
                              {template.style ? ` · ${template.style}` : ""}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-3.5 text-center font-medium text-xs text-[#24140b]">
                        {designerDisplay}
                      </td>

                      <td className="px-4 py-3.5 text-center">
                        <select
                          value={template.tier ? String(template.tier) : ""}
                          disabled={isUpdating}
                          onChange={(e) => {
                            const val = Number(e.target.value);
                            if (val === 1 || val === 2 || val === 3) {
                              void handleQuickTierChange(template, val);
                            }
                          }}
                          className="border border-[#e5e0db] rounded-none px-2.5 py-1 text-xs font-semibold text-[#24140b] bg-white focus:outline-none focus:border-[#f5a638] cursor-pointer disabled:opacity-50"
                        >
                          <option value="" disabled>
                            Pilih tier
                          </option>
                          <option value="1">Tier 1 (Basic)</option>
                          <option value="2">Tier 2 (Medium)</option>
                          <option value="3">Tier 3 (Pro)</option>
                        </select>
                      </td>

                      <td className="px-4 py-3.5 text-xs text-[#5e544d] font-medium whitespace-nowrap">
                        {formatDateID(template.updated_at || template.created_at)}
                      </td>

                      <td className="px-4 py-3.5 text-xs font-medium whitespace-nowrap">
                        <span
                          className={`inline-flex items-center justify-center gap-1.5 ${statusMeta.textClass}`}
                        >
                          <span
                            className={`w-2 h-2 rounded-full ${statusMeta.dotClass}`}
                          />
                          {statusMeta.label}
                        </span>
                      </td>

                      <td className="px-4 py-3.5 text-center whitespace-nowrap">
                        <Link
                          href={`/admin/templates/${template.id}`}
                          className={`inline-block px-5 py-1.5 text-xs font-semibold rounded-none transition-colors ${
                            normStatus === "need_review"
                              ? "bg-[#f5a638] hover:bg-[#e09228] text-[#24140b] border border-[#e09228] font-bold"
                              : "bg-white border border-[#e5e0db] text-[#24140b] hover:bg-neutral-50"
                          }`}
                        >
                          {normStatus === "need_review" ? "Review" : "Detail"}
                        </Link>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* D. PAGINATION FOOTER */}
        <div className="px-4 py-3 flex items-center justify-between border-t border-[#f0ece7] text-xs">
          <p className="text-[#8c827a]">
            Menampilkan {totalItems === 0 ? "0" : `${startNumber}-${endNumber}`} dari{" "}
            {totalItems}
          </p>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage <= 1}
              className={`px-2.5 py-1 border border-[#e5e0db] rounded-none text-xs bg-white ${
                currentPage <= 1
                  ? "text-neutral-300 cursor-not-allowed"
                  : "text-[#24140b] hover:bg-neutral-50 cursor-pointer"
              }`}
            >
              &lt;
            </button>

            {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
              <button
                key={pageNum}
                type="button"
                onClick={() => setCurrentPage(pageNum)}
                className={`px-3 py-1 border rounded-none text-xs cursor-pointer ${
                  currentPage === pageNum
                    ? "bg-[#f5a638] text-white border-[#f5a638] font-bold"
                    : "bg-white border-[#e5e0db] text-[#24140b] hover:bg-neutral-50"
                }`}
              >
                {pageNum}
              </button>
            ))}

            <button
              type="button"
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage >= totalPages}
              className={`px-2.5 py-1 border border-[#e5e0db] rounded-none text-xs bg-white ${
                currentPage >= totalPages
                  ? "text-neutral-300 cursor-not-allowed"
                  : "text-[#24140b] hover:bg-neutral-50 cursor-pointer"
              }`}
            >
              &gt;
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function AdminTemplateManagementPage() {
  return (
    <Suspense
      fallback={
        <div className="p-8 text-center text-xs text-neutral-500">
          Memuat template management...
        </div>
      }
    >
      <AdminTemplateManagementContent />
    </Suspense>
  );
}
