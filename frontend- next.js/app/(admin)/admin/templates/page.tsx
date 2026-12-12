"use client";

import React, { useState, useEffect, useMemo, useCallback, Suspense } from "react";
import Link from "next/link";
import { showAppToast } from "@/components/ui/GlobalToast";
import {
  BackendTemplateCatalogDTO,
  BackendTemplateCategoryDTO,
  listPublishedTemplatesApi,
  getTemplateCategoriesApi,
  updateTemplateTierApi,
  getAdminDashboardSummaryApi,
  formatIDR,
  mapAdminApiError,
} from "@/lib/admin-api";

function tierNumberToLabel(tier: number | null | undefined): string {
  if (tier === 1) return "Tier 1 (Basic)";
  if (tier === 2) return "Tier 2 (Medium)";
  if (tier === 3) return "Tier 3 (Pro)";
  return "Belum diatur";
}

function AdminTemplateManagementContent() {
  const [templates, setTemplates] = useState<BackendTemplateCatalogDTO[]>([]);
  const [categories, setCategories] = useState<BackendTemplateCategoryDTO[]>([]);
  const [opsCounts, setOpsCounts] = useState({
    pending: 0,
    published: 0,
    total: 0,
  });

  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [updatingTierId, setUpdatingTierId] = useState<number | null>(null);

  const [activeTab, setActiveTab] = useState<string>("all");
  const [tierFilter, setTierFilter] = useState<string>("all");
  const [themeFilter, setThemeFilter] = useState<string>("all");
  const [topSearch, setTopSearch] = useState<string>("");
  const [currentPage, setCurrentPage] = useState<number>(1);
  const itemsPerPage = 10;

  const loadData = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const [tplRes, catRes, summaryRes] = await Promise.allSettled([
        listPublishedTemplatesApi({ limit: 100 }),
        getTemplateCategoriesApi(),
        getAdminDashboardSummaryApi(),
      ]);

      if (tplRes.status === "rejected") {
        throw tplRes.reason;
      }

      const list = tplRes.value.templates;
      setTemplates(list);

      if (catRes.status === "fulfilled") {
        setCategories(catRes.value);
      }

      if (summaryRes.status === "fulfilled") {
        const ops = summaryRes.value.operational;
        setOpsCounts({
          pending: ops.pending_template_approvals || 0,
          published: ops.published_templates || list.length,
          total: ops.total_templates || list.length,
        });
      } else {
        setOpsCounts({
          pending: 0,
          published: list.length,
          total: list.length,
        });
      }
    } catch (err) {
      setErrorMsg(
        mapAdminApiError(err, "Gagal memuat katalog template dari server.")
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleQuickTierChange = async (
    tpl: BackendTemplateCatalogDTO,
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

  // Filtered templates (note: GET /templates only returns published templates)
  const filteredTemplates = useMemo(() => {
    if (
      activeTab === "pending_review" ||
      activeTab === "rejected" ||
      activeTab === "draft"
    ) {
      return [];
    }

    return templates.filter((tpl) => {
      if (tierFilter !== "all") {
        if (tierFilter === "unset") {
          if (tpl.tier !== null && tpl.tier !== undefined) return false;
        } else if (String(tpl.tier) !== tierFilter) {
          return false;
        }
      }

      if (themeFilter !== "all") {
        if ((tpl.category?.slug || "").toLowerCase() !== themeFilter.toLowerCase()) {
          return false;
        }
      }

      const q = topSearch.trim().toLowerCase();
      if (q) {
        const matchName = tpl.name.toLowerCase().includes(q);
        const matchSlug = tpl.slug.toLowerCase().includes(q);
        const matchCat = (tpl.category?.name || "").toLowerCase().includes(q);
        const matchStyle = (tpl.style || "").toLowerCase().includes(q);
        if (!matchName && !matchSlug && !matchCat && !matchStyle) {
          return false;
        }
      }

      return true;
    });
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

  const otherStatusesCount = Math.max(
    0,
    opsCounts.total - opsCounts.published - opsCounts.pending
  );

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
            Kelola katalog template terpublikasi, atur tier akses package, dan pantau antrian review.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative">
            <input
              type="text"
              placeholder="Cari template atau kategori"
              value={topSearch}
              onChange={(e) => setTopSearch(e.target.value)}
              className="w-48 sm:w-60 px-3 py-1.5 pr-8 border border-[#e5e0db] rounded-none bg-white text-xs text-[#24140b] placeholder:text-[#8c827a] focus:outline-none focus:border-[#f5a638]"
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
        <div className="bg-white border border-[#e5e0db] rounded-none p-4">
          <p className="text-xs text-[#5e544d] font-normal">Menunggu review</p>
          <p className="text-2xl sm:text-3xl font-extrabold text-[#24140b] mt-1 tracking-tight">
            {loading ? "..." : opsCounts.pending}
          </p>
        </div>

        <div className="bg-white border border-[#e5e0db] rounded-none p-4">
          <p className="text-xs text-[#5e544d] font-normal">Published</p>
          <p className="text-2xl sm:text-3xl font-extrabold text-[#24140b] mt-1 tracking-tight">
            {loading ? "..." : opsCounts.published}
          </p>
        </div>

        <div className="bg-white border border-[#e5e0db] rounded-none p-4">
          <p className="text-xs text-[#5e544d] font-normal">Draft / Lainnya</p>
          <p className="text-2xl sm:text-3xl font-extrabold text-[#24140b] mt-1 tracking-tight">
            {loading ? "..." : otherStatusesCount}
          </p>
        </div>

        <div className="bg-white border border-[#e5e0db] rounded-none p-4">
          <p className="text-xs text-[#5e544d] font-normal">Total template</p>
          <p className="text-2xl sm:text-3xl font-extrabold text-[#24140b] mt-1 tracking-tight">
            {loading ? "..." : opsCounts.total}
          </p>
        </div>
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
            Semua Published ({templates.length})
            {activeTab === "all" && (
              <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#24140b]" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("pending_review")}
            className={`pb-3 transition-colors relative whitespace-nowrap cursor-pointer ${
              activeTab === "pending_review"
                ? "text-[#24140b] font-bold"
                : "text-[#8c827a] hover:text-[#24140b]"
            }`}
          >
            Pending Review ({opsCounts.pending})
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
            Published ({templates.length})
            {activeTab === "published" && (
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
            Draft / Decline ({otherStatusesCount})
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
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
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
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </div>
        </div>

        {/* C. TABLE */}
        <div className="overflow-x-auto">
          <table className="w-full text-center text-xs text-[#24140b]">
            <thead className="bg-[#f5a638] text-[#24140b] font-bold">
              <tr>
                <th className="px-4 py-3 text-left font-bold text-xs">Template</th>
                <th className="px-4 py-3 text-center font-bold text-xs">Atur Tier</th>
                <th className="px-4 py-3 text-center font-bold text-xs">Style</th>
                <th className="px-4 py-3 text-center font-bold text-xs">Harga</th>
                <th className="px-4 py-3 text-center font-bold text-xs">Status</th>
                <th className="px-4 py-3 text-center font-bold text-xs">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f0ece7]">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center text-xs text-[#8c827a]">
                    Memuat katalog template dari server...
                  </td>
                </tr>
              ) : displayedTemplates.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center text-xs text-[#8c827a]">
                    {activeTab === "pending_review" || activeTab === "draft"
                      ? "Endpoint katalog backend (/api/v1/templates) saat ini hanya mengembalikan template berstatus Published. Antrian review & approval admin menunggu endpoint review di backend."
                      : "Tidak ada template yang sesuai dengan filter."}
                  </td>
                </tr>
              ) : (
                displayedTemplates.map((template) => {
                  const isUpdating = updatingTierId === template.id;
                  return (
                    <tr
                      key={template.id}
                      className="hover:bg-[#faf8f5] transition-colors"
                    >
                      <td className="px-4 py-3.5 text-left">
                        <div className="inline-flex items-center gap-3 text-left">
                          <div className="w-8 h-10 bg-[#faf7f3] rounded-none overflow-hidden shrink-0 border border-[#e5e0db] flex items-center justify-center text-[10px] font-bold text-[#8c827a]">
                            #{template.id}
                          </div>
                          <div>
                            <p className="font-bold text-xs text-[#24140b] leading-tight">
                              {template.name}
                            </p>
                            <p className="text-[11px] text-[#8c827a] mt-0.5 leading-none">
                              {template.category?.name || "-"} · {template.slug}
                            </p>
                          </div>
                        </div>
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

                      <td className="px-4 py-3.5 text-center font-medium text-xs text-[#24140b]">
                        {template.style || "-"}
                      </td>

                      <td className="px-4 py-3.5 text-xs text-[#24140b] font-medium">
                        {formatIDR(template.price)}
                      </td>

                      <td className="px-4 py-3.5 text-xs font-medium">
                        <span className="inline-flex items-center justify-center gap-1.5 text-[#16a34a]">
                          <span className="w-2 h-2 rounded-full bg-[#16a34a]" />
                          Published
                        </span>
                      </td>

                      <td className="px-4 py-3.5 text-center">
                        <Link
                          href={`/admin/templates/${template.id}`}
                          className="inline-block px-6 py-1.5 bg-white border border-[#e5e0db] text-[#24140b] text-xs font-semibold rounded-none hover:bg-neutral-50 transition-colors"
                        >
                          Detail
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
