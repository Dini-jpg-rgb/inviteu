"use client";

import React, { useState, useEffect, useMemo, Suspense } from "react";
import Link from "next/link";
import {
  AdminTemplateItem,
  AdminTemplateStatus,
  getAdminTemplates,
} from "./data";

function AdminTemplateManagementContent() {
  const [templates, setTemplates] = useState<AdminTemplateItem[]>([]);
  const [activeTab, setActiveTab] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [tierFilter, setTierFilter] = useState<string>("all");
  const [designerFilter, setDesignerFilter] = useState<string>("all");
  const [themeFilter, setThemeFilter] = useState<string>("all");
  const [currentPage, setCurrentPage] = useState<number>(1);
  const itemsPerPage = 10;

  // Top search
  const [topSearch, setTopSearch] = useState<string>("");

  const loadTemplates = () => {
    const list = getAdminTemplates();
    setTemplates(list);
  };

  useEffect(() => {
    loadTemplates();

    const handleUpdated = () => {
      loadTemplates();
    };
    const handleStorage = (e: StorageEvent) => {
      if (!e.key || e.key === "inviteu_admin_templates_exact_v12") {
        loadTemplates();
      }
    };

    window.addEventListener("inviteu_admin_templates_updated", handleUpdated);
    window.addEventListener("storage", handleStorage);
    return () => {
      window.removeEventListener("inviteu_admin_templates_updated", handleUpdated);
      window.removeEventListener("storage", handleStorage);
    };
  }, []);

  // Compute metric card counts
  const counts = useMemo(() => {
    const all = templates.length;
    const pending = templates.filter((t) => t.status === "pending_review").length;
    const published = templates.filter((t) => t.status === "published").length;
    const rejected = templates.filter((t) => t.status === "rejected").length;
    const draft = templates.filter((t) => t.status === "draft").length;
    return { all, pending, published, rejected, draft };
  }, [templates]);

  // Filtering logic
  const filteredTemplates = useMemo(() => {
    return templates.filter((tpl) => {
      // Tab filter
      if (activeTab === "pending_review" && tpl.status !== "pending_review") return false;
      if (activeTab === "published" && tpl.status !== "published") return false;
      if (activeTab === "rejected" && tpl.status !== "rejected") return false;
      if (activeTab === "draft" && tpl.status !== "draft") return false;

      // Tier filter
      if (tierFilter !== "all" && tpl.tier.toLowerCase() !== tierFilter.toLowerCase()) {
        return false;
      }

      // Designer filter
      if (designerFilter !== "all" && tpl.designer.toLowerCase() !== designerFilter.toLowerCase()) {
        return false;
      }

      // Theme filter
      if (themeFilter !== "all" && tpl.category.toLowerCase() !== themeFilter.toLowerCase()) {
        return false;
      }

      // Search query filter (search input in filter row or top search)
      const q = (searchQuery || topSearch).trim().toLowerCase();
      if (q) {
        const matchName = tpl.name.toLowerCase().includes(q);
        const matchDesigner = tpl.designer.toLowerCase().includes(q);
        const matchCategory = tpl.category.toLowerCase().includes(q);
        if (!matchName && !matchDesigner && !matchCategory) {
          return false;
        }
      }

      return true;
    });
  }, [templates, activeTab, tierFilter, designerFilter, themeFilter, searchQuery, topSearch]);

  // Reset to page 1 on filter changes
  useEffect(() => {
    setCurrentPage(1);
  }, [activeTab, tierFilter, designerFilter, themeFilter, searchQuery, topSearch]);

  // Pagination calculation
  const totalItems = filteredTemplates.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage) || 1;
  const startIndex = (currentPage - 1) * itemsPerPage;
  const displayedTemplates = filteredTemplates.slice(startIndex, startIndex + itemsPerPage);
  const startNumber = totalItems > 0 ? startIndex + 1 : 0;
  const endNumber = Math.min(startIndex + itemsPerPage, totalItems);

  return (
    <div className="space-y-4 max-w-[1400px] mx-auto select-none pb-12 text-[#24140b]">
      {/* ============================================================== */}
      {/* 1. TOP HEADER (Title, Subtitle, Flag, Bell, Top Search)        */}
      {/* ============================================================== */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 pt-0.5 pb-0.5">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#24140b] tracking-tight">
            Template Management
          </h1>
          <p className="text-xs text-[#8c827a] mt-1">
            Review template dari Designer, setujui atau tolak, dan pantau versi yang published.
          </p>
        </div>

        {/* Right side controls: Search */}
        <div className="flex items-center gap-3">
          {/* Search box on top-right */}
          <div className="relative">
            <input
              type="text"
              placeholder="Cari template atau designer"
              value={topSearch}
              onChange={(e) => setTopSearch(e.target.value)}
              className="w-48 sm:w-60 px-3 py-1.5 pr-8 border border-[#e5e0db] rounded-none bg-white text-xs text-[#24140b] placeholder:text-[#8c827a] focus:outline-none focus:border-[#f5a638]"
            />
            <svg className="w-3.5 h-3.5 text-[#8c827a] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
        </div>
      </div>

      {/* ============================================================== */}
      {/* 2. 4 METRIC CARDS (Strictly Square / rounded-none)             */}
      {/* ============================================================== */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {/* Card 1: Menunggu review */}
        <div className="bg-white border border-[#e5e0db] rounded-none p-4">
          <p className="text-xs text-[#5e544d] font-normal">Menunggu review</p>
          <p className="text-2xl sm:text-3xl font-extrabold text-[#24140b] mt-1 tracking-tight">
            {counts.pending}
          </p>
        </div>

        {/* Card 2: Published */}
        <div className="bg-white border border-[#e5e0db] rounded-none p-4">
          <p className="text-xs text-[#5e544d] font-normal">Published</p>
          <p className="text-2xl sm:text-3xl font-extrabold text-[#24140b] mt-1 tracking-tight">
            {counts.published}
          </p>
        </div>

        {/* Card 3: Rejected */}
        <div className="bg-white border border-[#e5e0db] rounded-none p-4">
          <p className="text-xs text-[#5e544d] font-normal">Rejected</p>
          <p className="text-2xl sm:text-3xl font-extrabold text-[#24140b] mt-1 tracking-tight">
            {counts.rejected}
          </p>
        </div>

        {/* Card 4: Draft */}
        <div className="bg-white border border-[#e5e0db] rounded-none p-4">
          <p className="text-xs text-[#5e544d] font-normal">Draft</p>
          <p className="text-2xl sm:text-3xl font-extrabold text-[#24140b] mt-1 tracking-tight">
            {counts.draft}
          </p>
        </div>
      </div>

      {/* ============================================================== */}
      {/* 3. TABLE CONTAINER (Tabs, Filter Bar, Table, Pagination)       */}
      {/* ============================================================== */}
      <div className="bg-white border border-[#e5e0db] rounded-none">
        {/* A. TABS ROW */}
        <div className="border-b border-[#e5e0db] px-4 pt-3 flex items-center gap-6 text-xs font-semibold overflow-x-auto scrollbar-none">
          <button
            onClick={() => setActiveTab("all")}
            className={`pb-3 transition-colors relative whitespace-nowrap ${
              activeTab === "all"
                ? "text-[#24140b] font-bold"
                : "text-[#8c827a] hover:text-[#24140b]"
            }`}
          >
            Semua ({counts.all})
            {activeTab === "all" && (
              <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#24140b]" />
            )}
          </button>

          <button
            onClick={() => setActiveTab("pending_review")}
            className={`pb-3 transition-colors relative whitespace-nowrap ${
              activeTab === "pending_review"
                ? "text-[#24140b] font-bold"
                : "text-[#8c827a] hover:text-[#24140b]"
            }`}
          >
            Pending Review ({counts.pending})
            {activeTab === "pending_review" && (
              <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#24140b]" />
            )}
          </button>

          <button
            onClick={() => setActiveTab("published")}
            className={`pb-3 transition-colors relative whitespace-nowrap ${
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
            onClick={() => setActiveTab("rejected")}
            className={`pb-3 transition-colors relative whitespace-nowrap ${
              activeTab === "rejected"
                ? "text-[#24140b] font-bold"
                : "text-[#8c827a] hover:text-[#24140b]"
            }`}
          >
            Rejected ({counts.rejected})
            {activeTab === "rejected" && (
              <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#24140b]" />
            )}
          </button>

          <button
            onClick={() => setActiveTab("draft")}
            className={`pb-3 transition-colors relative whitespace-nowrap ${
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
          {/* Tier Dropdown */}
          <div className="relative min-w-[130px]">
            <select
              value={tierFilter}
              onChange={(e) => setTierFilter(e.target.value)}
              className="w-full appearance-none px-3 py-2 pr-8 border border-[#e5e0db] rounded-none bg-white text-xs text-[#24140b] focus:outline-none focus:border-[#f5a638] cursor-pointer"
            >
              <option value="all">Semua tier</option>
              <option value="pro">Pro</option>
              <option value="medium">Medium</option>
              <option value="basic">Basic</option>
            </select>
            <svg className="w-3.5 h-3.5 text-[#5e544d] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </div>

          {/* Designer Dropdown */}
          <div className="relative min-w-[140px]">
            <select
              value={designerFilter}
              onChange={(e) => setDesignerFilter(e.target.value)}
              className="w-full appearance-none px-3 py-2 pr-8 border border-[#e5e0db] rounded-none bg-white text-xs text-[#24140b] focus:outline-none focus:border-[#f5a638] cursor-pointer"
            >
              <option value="all">Semua designer</option>
              <option value="dwi">Dwi</option>
              <option value="jack">Jack</option>
            </select>
            <svg className="w-3.5 h-3.5 text-[#5e544d] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </div>

          {/* Tema Dropdown */}
          <div className="relative min-w-[130px]">
            <select
              value={themeFilter}
              onChange={(e) => setThemeFilter(e.target.value)}
              className="w-full appearance-none px-3 py-2 pr-8 border border-[#e5e0db] rounded-none bg-white text-xs text-[#24140b] focus:outline-none focus:border-[#f5a638] cursor-pointer"
            >
              <option value="all">Semua Tema</option>
              <option value="pernikahan">Pernikahan</option>
              <option value="ulang tahun">Ulang Tahun</option>
            </select>
            <svg className="w-3.5 h-3.5 text-[#5e544d] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </div>
        </div>

        {/* C. TABLE */}
        <div className="overflow-x-auto">
          <table className="w-full text-center text-xs text-[#24140b]">
            <thead className="bg-[#f5a638] text-[#24140b] font-bold">
              <tr>
                <th className="px-4 py-3 text-center font-bold text-xs">Template</th>
                <th className="px-4 py-3 text-center font-bold text-xs">Tier</th>
                <th className="px-4 py-3 text-center font-bold text-xs">Versi</th>
                <th className="px-4 py-3 text-center font-bold text-xs">Designer</th>
                <th className="px-4 py-3 text-center font-bold text-xs">Status</th>
                <th className="px-4 py-3 text-center font-bold text-xs">Diperbarui</th>
                <th className="px-4 py-3 text-center font-bold text-xs">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f0ece7]">
              {displayedTemplates.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center text-xs text-[#8c827a]">
                    Tidak ada template yang sesuai dengan filter.
                  </td>
                </tr>
              ) : (
                displayedTemplates.map((template) => {
                  const isPending = template.status === "pending_review";
                  const isPublished = template.status === "published";
                  const isRejected = template.status === "rejected";
                  const isDraft = template.status === "draft";

                  return (
                    <tr
                      key={template.id}
                      className="hover:bg-[#faf8f5] transition-colors"
                    >
                      {/* Template Column */}
                      <td className="px-4 py-3.5">
                        <div className="inline-flex items-center gap-3 text-left">
                          <div className="w-8 h-10 bg-neutral-100 rounded-none overflow-hidden shrink-0 border border-[#e5e0db] relative flex items-center justify-center">
                            <img
                              src={template.thumbnail || "/templates/mogran-laura/aset preview hp mogran laura.png"}
                              alt={template.name}
                              className="w-full h-full object-cover object-top"
                              onError={(e) => {
                                (e.currentTarget as HTMLImageElement).src = "/templates/mogran-laura/aset preview hp mogran laura.png";
                              }}
                            />
                          </div>
                          <div>
                            <p className="font-bold text-xs text-[#24140b] leading-tight">
                              {template.name}
                            </p>
                            <p className="text-[11px] text-[#8c827a] mt-0.5 leading-none">
                              {template.category}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Tier Column */}
                      <td className="px-4 py-3.5 text-center">
                        {template.tier === "Pro" ? (
                          <span className="inline-block px-3 py-0.5 rounded-full text-[11px] font-bold bg-[#f5a638] text-white">
                            Pro
                          </span>
                        ) : template.tier === "Medium" ? (
                          <span className="inline-block px-3 py-0.5 rounded-full text-[11px] font-medium bg-white border border-[#e5e0db] text-[#24140b]">
                            Medium
                          </span>
                        ) : (
                          <span className="inline-block px-3 py-0.5 rounded-full text-[11px] font-medium bg-white border border-[#e5e0db] text-[#5e544d]">
                            Basic
                          </span>
                        )}
                      </td>

                      {/* Versi Column */}
                      <td className="px-4 py-3.5 text-center font-medium text-xs text-[#24140b]">
                        {template.version}
                      </td>

                      {/* Designer Column */}
                      <td className="px-4 py-3.5 text-xs text-[#24140b] font-medium">
                        {template.designer}
                      </td>

                      {/* Status Column */}
                      <td className="px-4 py-3.5 text-xs font-medium">
                        {isPending && (
                          <span className="inline-flex items-center justify-center gap-1.5 text-[#e68a00]">
                            <span className="w-2 h-2 rounded-full bg-[#e68a00]" />
                            Pending Review
                          </span>
                        )}
                        {isPublished && (
                          <span className="inline-flex items-center justify-center gap-1.5 text-[#16a34a]">
                            <span className="w-2 h-2 rounded-full bg-[#16a34a]" />
                            Published
                          </span>
                        )}
                        {isRejected && (
                          <span className="inline-flex items-center justify-center gap-1.5 text-[#dc2626]">
                            <span className="w-2 h-2 rounded-full bg-[#dc2626]" />
                            Rejected
                          </span>
                        )}
                        {isDraft && (
                          <span className="inline-flex items-center justify-center gap-1.5 text-[#78716c]">
                            <span className="w-2 h-2 rounded-full bg-[#78716c]" />
                            Draft
                          </span>
                        )}
                      </td>

                      {/* Diperbarui Column */}
                      <td className="px-4 py-3.5 text-xs text-[#24140b]">
                        {template.updatedAt}
                      </td>

                      {/* Aksi Column */}
                      <td className="px-4 py-3.5 text-center">
                        {isPending ? (
                          <Link
                            href={`/admin/templates/${template.id}`}
                            className="inline-block px-6 py-1.5 bg-[#2b1810] text-white text-xs font-semibold rounded-none hover:bg-black transition-colors"
                          >
                            Review
                          </Link>
                        ) : (
                          <Link
                            href={`/admin/templates/${template.id}`}
                            className="inline-block px-6 py-1.5 bg-white border border-[#e5e0db] text-[#24140b] text-xs font-semibold rounded-none hover:bg-neutral-50 transition-colors"
                          >
                            Detail
                          </Link>
                        )}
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
            Menampilkan {totalItems === 0 ? "0" : `${startNumber}-${endNumber}`} dari {totalItems}
          </p>

          <div className="flex items-center gap-1">
            {/* Prev button */}
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage <= 1}
              className={`px-2.5 py-1 border border-[#e5e0db] rounded-none text-xs bg-white ${
                currentPage <= 1
                  ? "text-neutral-300 cursor-not-allowed"
                  : "text-[#24140b] hover:bg-neutral-50"
              }`}
            >
              &lt;
            </button>

            {/* Page 1 */}
            <button
              onClick={() => setCurrentPage(1)}
              className={`px-3 py-1 border rounded-none text-xs font-bold ${
                currentPage === 1
                  ? "bg-[#f5a638] text-white border-[#f5a638]"
                  : "bg-white border-[#e5e0db] text-[#24140b] hover:bg-neutral-50"
              }`}
            >
              1
            </button>

            {/* Page 2 (if totalPages >= 2) */}
            {totalPages >= 2 && (
              <button
                onClick={() => setCurrentPage(2)}
                className={`px-3 py-1 border rounded-none text-xs ${
                  currentPage === 2
                    ? "bg-[#f5a638] text-white border-[#f5a638] font-bold"
                    : "bg-white border-[#e5e0db] text-[#24140b] hover:bg-neutral-50"
                }`}
              >
                2
              </button>
            )}

            {/* Next button */}
            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage >= totalPages}
              className={`px-2.5 py-1 border border-[#e5e0db] rounded-none text-xs bg-white ${
                currentPage >= totalPages
                  ? "text-neutral-300 cursor-not-allowed"
                  : "text-[#24140b] hover:bg-neutral-50"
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
