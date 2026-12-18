"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { usePartner, PartnerInvitation } from "@/context/PartnerContext";

function getTierNumber(tier?: string): number {
  if (tier === "pro" || tier === "premium") return 3;
  if (tier === "medium") return 2;
  return 1;
}

function getRealHadirCount(inv: PartnerInvitation): number {
  if (inv.rsvpEntries && inv.rsvpEntries.length > 0) {
    return inv.rsvpEntries.filter((e) => e.status === "Hadir").length;
  }
  return inv.rsvpSummary?.hadir ?? inv.rsvpCount ?? 0;
}

export default function InvitationsPage() {
  const { invitations, deleteInvitation, lang, setLang } = usePartner();
  const isEn = lang === "EN";
  const [filter, setFilter] = useState<"all" | "draft" | "published" | "expired">(
    "all"
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<PartnerInvitation | null>(
    null
  );

  const totalCount = invitations.length;
  const draftCount = invitations.filter((i) => i.status === "Draft").length;
  const publishedCount = invitations.filter(
    (i) => i.status === "Published"
  ).length;
  const expiredCount = invitations.filter((i) => i.status === "Expired").length;

  const filteredInvitations = useMemo(() => {
    return invitations.filter((inv) => {
      if (filter === "draft" && inv.status !== "Draft") return false;
      if (filter === "published" && inv.status !== "Published") return false;
      if (filter === "expired" && inv.status !== "Expired") return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchTitle = inv.title.toLowerCase().includes(q);
        const matchTemplate = (inv.template || "").toLowerCase().includes(q);
        if (!matchTitle && !matchTemplate) return false;
      }

      return true;
    });
  }, [invitations, filter, searchQuery]);

  return (
    <div className="space-y-5 max-w-6xl mx-auto pb-12 select-none text-[#24140b]">
      {/* 1. TOP HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 pt-0.5">
        <div>
          <h1 className="font-serif text-2xl sm:text-[28px] font-bold text-[#24140b] tracking-tight leading-tight">
            My Invitations
          </h1>
          <p className="text-xs text-[#7c6f65] font-normal mt-1">
            {isEn
              ? "All invitations created for your clients."
              : "Semua undangan untuk klienmu."}
          </p>
        </div>

        <div className="flex items-center gap-2.5 self-start sm:self-center">
          <div className="inline-flex items-center rounded-[4px] border border-[#e5dcd0] bg-white overflow-hidden">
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

          <Link
            href="/templates"
            className="bg-[#3b2111] hover:bg-[#24140b] text-white text-xs font-semibold px-4 py-2 rounded-[4px] transition-colors"
          >
            + Create Invitation
          </Link>
        </div>
      </div>

      {/* 2. SEARCH INPUT & STATUS FILTER */}
      <div className="flex flex-wrap items-center gap-2.5">
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder={
            isEn ? "Search invitation name" : "Cari nama undangan"
          }
          className="w-full sm:w-56 bg-white border border-[#e5dcd0] rounded-[4px] px-3.5 py-2 text-xs text-[#24140b] placeholder:text-[#9c9085] focus:outline-none focus:border-[#3b2111] transition-colors"
        />

        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: "all", label: `${isEn ? "All" : "Semua"} ${totalCount}` },
            { id: "draft", label: `Draft ${draftCount}` },
            { id: "published", label: `Published ${publishedCount}` },
            { id: "expired", label: `Expired ${expiredCount}` },
          ].map((pill) => {
            const active = filter === pill.id;
            return (
              <button
                key={pill.id}
                type="button"
                onClick={() =>
                  setFilter(
                    pill.id as "all" | "draft" | "published" | "expired"
                  )
                }
                className={`px-3.5 py-1.5 rounded-[4px] text-xs font-semibold border transition-colors cursor-pointer ${
                  active
                    ? "bg-[#3b2111] text-white border-[#3b2111]"
                    : "bg-white text-[#5e544d] border-[#e5dcd0] hover:border-[#3b2111]"
                }`}
              >
                {pill.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. INVITATIONS TABLE */}
      <div className="bg-white rounded-[4px] border border-[#ece4da] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#ece4da] text-[10px] font-semibold uppercase tracking-wider text-[#8c827a]">
                <th className="py-3.5 px-5">
                  {isEn ? "Invitation" : "Undangan"}
                </th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4">{isEn ? "Date" : "Tanggal"}</th>
                <th className="py-3.5 px-4">
                  {isEn ? "RSVP Attending" : "RSVP Hadir"}
                </th>
                <th className="py-3.5 px-4">
                  {isEn ? "Valid Until" : "Berlaku Hingga"}
                </th>
                <th className="py-3.5 px-5">{isEn ? "Actions" : "Tindakan"}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f2eae0]">
              {filteredInvitations.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-14 px-6 text-center">
                    <p className="text-xs font-bold text-[#24140b]">
                      {invitations.length === 0
                        ? isEn
                          ? "No invitations yet"
                          : "Belum ada undangan"
                        : isEn
                        ? "No matching invitations found"
                        : "Tidak ada undangan yang sesuai"}
                    </p>
                    <p className="text-[11px] text-[#7c6f65] mt-1">
                      {invitations.length === 0
                        ? isEn
                          ? "Invitations created from the Templates menu will appear here."
                          : "Undangan yang kamu buat dari menu Template akan muncul di sini."
                        : isEn
                        ? "Try adjusting your search query or status filter."
                        : "Coba ubah kata kunci pencarian atau pilih filter status lainnya."}
                    </p>
                    {invitations.length === 0 && (
                      <Link
                        href="/templates"
                        className="inline-block mt-4 px-5 py-2 rounded-[4px] bg-[#f5a638] hover:bg-[#e59528] text-[#24140b] text-xs font-bold transition-colors"
                      >
                        {isEn ? "Choose template" : "Pilih template"}
                      </Link>
                    )}
                  </td>
                </tr>
              ) : (
                filteredInvitations.map((inv) => {
                  const isDraft = inv.status === "Draft";
                  const isPublished = inv.status === "Published";
                  const tierNum = getTierNumber(inv.templateTier);
                  const hadirCount = getRealHadirCount(inv);
                  const builderHref = `/templates/builder?theme=${encodeURIComponent(
                    inv.templateSlug || "elegan-brown"
                  )}&id=${encodeURIComponent(inv.id)}${
                    inv.backendTemplateId
                      ? `&templateId=${encodeURIComponent(String(inv.backendTemplateId))}`
                      : ""
                  }`;

                  return (
                    <tr
                      key={inv.id}
                      className="hover:bg-[#fdfbf8] transition-colors"
                    >
                      <td className="py-4 px-5">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-10 rounded-[4px] overflow-hidden bg-[#eae3d9] border border-[#e5dcd0] shrink-0">
                            {inv.cover && (
                              <img
                                src={inv.cover}
                                alt={inv.title}
                                className="w-full h-full object-cover object-top"
                              />
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="font-bold text-[#24140b] truncate">
                              {inv.title}
                            </p>
                            <p className="text-[11px] text-[#7c6f65] truncate">
                              {inv.template || "Template"} · Tier {tierNum}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="py-4 px-4 whitespace-nowrap">
                        {isPublished ? (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-[4px] bg-[#dff2e6] text-[#1f6e43] text-[11px] font-semibold">
                            Published
                          </span>
                        ) : isDraft ? (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-[4px] bg-[#fce8bf] text-[#7a4f0a] text-[11px] font-semibold">
                            Draft
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-[4px] bg-[#ebe6de] text-[#6d6259] text-[11px] font-semibold">
                            Expired
                          </span>
                        )}
                      </td>

                      <td className="py-4 px-4 text-[#7c6f65] whitespace-nowrap">
                        {isPublished
                          ? `${isEn ? "Published" : "Publish"} ${
                              inv.publishedAt || inv.eventDate
                            }`
                          : isDraft
                          ? `${isEn ? "Updated" : "Diubah"} ${
                              inv.updatedAt || inv.eventDate
                            }`
                          : `${isEn ? "Ended" : "Berakhir"} ${
                              inv.expiration || inv.eventDate
                            }`}
                      </td>

                      <td className="py-4 px-4 font-semibold text-[#24140b] whitespace-nowrap">
                        {isDraft ? "-" : hadirCount}
                      </td>

                      <td className="py-4 px-4 text-[#7c6f65] whitespace-nowrap">
                        {isDraft ? "-" : inv.expiration || "-"}
                      </td>

                      <td className="py-4 px-5 whitespace-nowrap">
                        <div className="flex items-center gap-2.5">
                          {isPublished ? (
                            <>
                              <Link
                                href={`/invitations/${encodeURIComponent(
                                  inv.id
                                )}`}
                                className="px-3.5 py-1.5 rounded-[4px] bg-[#3b2111] hover:bg-[#24140b] text-white text-xs font-bold transition-colors"
                              >
                                {isEn ? "Manage guests" : "Kelola tamu"}
                              </Link>
                              <Link
                                href={builderHref}
                                className="px-3.5 py-1.5 rounded-[4px] border border-[#3b2111] bg-white hover:bg-[#faf6f0] text-[#24140b] text-xs font-bold transition-colors"
                              >
                                Edit
                              </Link>
                            </>
                          ) : isDraft ? (
                            <>
                              <Link
                                href={builderHref}
                                className="px-4 py-1.5 rounded-[4px] bg-[#f5a638] hover:bg-[#e59528] text-[#24140b] text-xs font-bold transition-colors"
                              >
                                {isEn ? "Continue" : "Lanjutkan"}
                              </Link>
                              <button
                                type="button"
                                onClick={() => setDeleteTarget(inv)}
                                className="text-xs font-semibold text-[#b84a4a] hover:text-[#8f2d2d] underline underline-offset-2 cursor-pointer"
                              >
                                {isEn ? "Delete" : "Hapus"}
                              </button>
                            </>
                          ) : (
                            <>
                              <Link
                                href={`/invitations/${encodeURIComponent(
                                  inv.id
                                )}`}
                                className="px-3.5 py-1.5 rounded-[4px] bg-[#3b2111] hover:bg-[#24140b] text-white text-xs font-bold transition-colors"
                              >
                                {isEn ? "Manage guests" : "Kelola tamu"}
                              </Link>
                              <button
                                type="button"
                                onClick={() => setDeleteTarget(inv)}
                                className="text-xs font-semibold text-[#b84a4a] hover:text-[#8f2d2d] underline underline-offset-2 cursor-pointer"
                              >
                                {isEn ? "Delete" : "Hapus"}
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      <p className="text-[11px] text-[#8c827a] font-normal">
        {isEn
          ? `Showing ${filteredInvitations.length} invitation${
              filteredInvitations.length === 1 ? "" : "s"
            }.`
          : `Menampilkan ${filteredInvitations.length} undangan.`}
      </p>

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div
          onClick={() => setDeleteTarget(null)}
          className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm bg-white rounded-[4px] border border-[#ece4da] p-5 space-y-4 shadow-xl"
          >
            <h3 className="text-sm font-bold text-[#24140b]">
              {isEn
                ? `Delete invitation "${deleteTarget.title}"?`
                : `Hapus undangan "${deleteTarget.title}"?`}
            </h3>
            <p className="text-xs text-[#7c6f65] leading-relaxed">
              {isEn
                ? "This invitation will be permanently removed from My Invitations."
                : "Undangan ini akan dihapus secara permanen dari daftar My Invitations."}
            </p>
            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 rounded-[4px] border border-[#d6c9b8] bg-white hover:bg-[#faf6f0] text-xs font-semibold text-[#24140b] cursor-pointer"
              >
                {isEn ? "Cancel" : "Batal"}
              </button>
              <button
                type="button"
                onClick={() => {
                  deleteInvitation(deleteTarget.id);
                  setDeleteTarget(null);
                }}
                className="px-4 py-2 rounded-[4px] bg-[#a32a2a] hover:bg-[#821f1f] text-white text-xs font-bold cursor-pointer"
              >
                {isEn ? "Delete" : "Hapus"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
