"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { showAppToast } from "@/components/ui/GlobalToast";
import {
  WidgetItemData,
  WidgetStatus,
  getWidgetById,
  updateWidget,
} from "../data";

export default function AdminWidgetDetailPage() {
  const router = useRouter();
  const params = useParams();
  const rawId = (params?.id as string) || "WDG-007";

  const [widget, setWidget] = useState<WidgetItemData | null>(null);
  const [isDeactivateModalOpen, setIsDeactivateModalOpen] = useState(false);
  const [deactivateReason, setDeactivateReason] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  const loadWidget = () => {
    const data = getWidgetById(rawId);
    setWidget(data);
  };

  useEffect(() => {
    loadWidget();
    window.addEventListener("inviteu_admin_widgets_updated", loadWidget);
    return () => {
      window.removeEventListener("inviteu_admin_widgets_updated", loadWidget);
    };
  }, [rawId]);

  if (!widget) {
    return (
      <div className="p-8 text-center text-xs text-neutral-500">
        Memuat detail widget...
      </div>
    );
  }

  const handleConfirmDeactivate = () => {
    const newStatus: WidgetStatus = widget.status === "Aktif" ? "Nonaktif" : "Aktif";
    const updated: WidgetItemData = {
      ...widget,
      status: newStatus,
    };
    updateWidget(updated);
    setWidget(updated);
    setIsDeactivateModalOpen(false);
    setDeactivateReason("");
    showAppToast({
      title:
        newStatus === "Nonaktif"
          ? `Widget ${widget.name} dinonaktifkan`
          : `Widget ${widget.name} diaktifkan kembali`,
      subtitle:
        newStatus === "Nonaktif"
          ? "Widget tidak dapat ditambahkan pada template baru"
          : "Widget kini kembali tersedia untuk digunakan di template",
      variant: newStatus === "Nonaktif" ? "warning" : "success",
    });
  };

  return (
    <div className="space-y-4 max-w-[1400px] mx-auto select-none pb-12 text-[#24140b]">
      {/* ============================================================== */}
      {/* 1. TOP HEADER (Title, Badges, Flag, Bell, Search, Action Buttons) */}
      {/* ============================================================== */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 pt-0.5 pb-0.5">
        <div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#24140b] tracking-tight">
              {widget.name}
            </h1>
            <span className="bg-[#24140b] text-white text-[11px] font-bold px-2.5 py-0.5 rounded-full inline-block">
              {widget.code}
            </span>
            <span
              className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full inline-block ${
                widget.status === "Aktif"
                  ? "bg-[#f5a638] text-[#24140b]"
                  : "bg-neutral-200 text-neutral-700"
              }`}
            >
              {widget.status}
            </span>
          </div>
          <p className="text-xs text-neutral-500 font-normal mt-1">
            {widget.description}
          </p>
        </div>

        {/* Top Right: Search, and Action Buttons (Kembali, Nonaktifkan, Edit Widget) */}
        <div className="flex flex-col items-end gap-2.5">
          <div className="flex items-center gap-2.5 flex-wrap justify-end">
            {/* Search Input on Top Header */}
            <div className="relative">
              <input
                type="text"
                placeholder="Cari widget atau field"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-white border border-[#e5e0db] rounded-none pl-3 pr-8 py-1.5 text-xs text-[#24140b] placeholder:text-neutral-400 focus:outline-none focus:border-[#f5a638] shadow-2xs w-[180px] sm:w-[220px]"
              />
              <svg
                className="w-3.5 h-3.5 text-neutral-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
          </div>

          {/* Action Buttons: Kembali, Nonaktifkan, Edit Widget (Kotak / Sharp) */}
          <div className="flex items-center gap-2">
            <Link
              href="/admin/widgets"
              className="bg-white hover:bg-neutral-50 text-[#24140b] text-xs font-bold px-4 py-2 rounded-none border border-[#e5e0db] transition-colors shadow-2xs"
            >
              Kembali
            </Link>

            <button
              type="button"
              onClick={() => setIsDeactivateModalOpen(true)}
              className="bg-white hover:bg-neutral-50 text-[#24140b] text-xs font-bold px-4 py-2 rounded-none border border-[#e5e0db] transition-colors shadow-2xs cursor-pointer"
            >
              {widget.status === "Aktif" ? "Nonaktifkan" : "Aktifkan"}
            </button>

            <Link
              href={`/admin/widgets/${widget.code.toLowerCase()}/edit`}
              className="bg-[#f5a638] hover:bg-[#e09228] text-[#24140b] text-xs font-bold px-4 py-2 rounded-none border border-[#e09228] transition-colors shadow-2xs"
            >
              Edit Widget
            </Link>
          </div>
        </div>
      </div>

      {/* ============================================================== */}
      {/* 2. ROW 1: 4 METRIC CARDS (KOTAK / SHARP)                       */}
      {/* ============================================================== */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        {/* Kategori */}
        <div className="bg-white rounded-none border border-[#e5e0db] p-4 shadow-none flex flex-col justify-between">
          <span className="text-xs text-neutral-500 font-medium block">
            Kategori
          </span>
          <div className="text-2xl sm:text-3xl font-extrabold text-[#24140b] mt-1 tracking-tight">
            {widget.category}
          </div>
        </div>

        {/* Jumlah field */}
        <div className="bg-white rounded-none border border-[#e5e0db] p-4 shadow-none flex flex-col justify-between">
          <span className="text-xs text-neutral-500 font-medium block">
            Jumlah field
          </span>
          <div className="text-2xl sm:text-3xl font-extrabold text-[#24140b] mt-1 tracking-tight">
            {widget.fields.length || widget.fieldsCount}
          </div>
        </div>

        {/* Dipakai di template */}
        <div className="bg-white rounded-none border border-[#e5e0db] p-4 shadow-none flex flex-col justify-between">
          <span className="text-xs text-neutral-500 font-medium block">
            Dipakai di template
          </span>
          <div className="text-2xl sm:text-3xl font-extrabold text-[#24140b] mt-1 tracking-tight">
            {typeof widget.usedInTemplatesCount === "string"
              ? widget.usedInTemplatesCount.replace(/[^0-9]/g, "") || "10"
              : widget.usedInTemplatesCount}
          </div>
        </div>

        {/* Ketersediaan */}
        <div className="bg-white rounded-none border border-[#e5e0db] p-4 shadow-none flex flex-col justify-between">
          <span className="text-xs text-neutral-500 font-medium block">
            Ketersediaan
          </span>
          <div className="text-2xl sm:text-3xl font-extrabold text-[#24140b] mt-1 tracking-tight">
            {widget.availability}
          </div>
        </div>
      </div>

      {/* ============================================================== */}
      {/* 3. ROW 2 & 3: TWO COLUMNS (FIELDS/LOGIC & INFO/TEMPLATES)      */}
      {/* ============================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 sm:gap-4 items-start">
        {/* ============================================================ */}
        {/* LEFT COLUMN: 8 of 12 cols (~65%)                             */}
        {/* ============================================================ */}
        <div className="lg:col-span-8 space-y-3.5 sm:space-y-4">
          {/* Card 1: Daftar field */}
          <div className="bg-white rounded-none border border-[#e5e0db] p-4 shadow-none">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-bold text-[#24140b]">
                Daftar field
              </h3>
              <span className="text-xs text-neutral-400 font-medium">
                {widget.fields.length} field
              </span>
            </div>

            <div className="overflow-x-auto no-scrollbar rounded-none border border-[#e5e0db]">
              <table className="w-full text-center border-collapse text-xs">
                <thead>
                  <tr className="bg-[#f5a638] text-[#24140b] font-bold text-[11px] rounded-none">
                    <th className="py-2.5 px-3.5 text-center">Label</th>
                    <th className="py-2.5 px-3.5 text-center">Key</th>
                    <th className="py-2.5 px-3.5 text-center">Tipe data</th>
                    <th className="py-2.5 px-3.5 text-center">Wajib</th>
                    <th className="py-2.5 px-3.5 text-center">Validasi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e5e0db] font-medium text-neutral-700 bg-white">
                  {widget.fields.map((f) => (
                    <tr key={f.id} className="hover:bg-[#faf7f3] transition-colors">
                      <td className="py-3 px-3.5">
                        <span className="font-bold text-[#24140b] block">
                          {f.label}
                        </span>
                        {f.supportsPlaceholder && f.placeholder && (
                          <span className="text-[10px] text-neutral-400 font-normal block mt-0.5">
                            Placeholder: {f.placeholder}
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-3.5 text-neutral-500 font-mono text-[11px]">
                        {f.key}
                      </td>
                      <td className="py-3 px-3.5 text-neutral-700">
                        {f.dataType}
                      </td>
                      <td className="py-3 px-3.5">
                        {f.isRequired ? (
                          <span className="bg-[#24140b] text-white text-[10px] font-bold px-2.5 py-0.5 rounded-full inline-block">
                            Wajib
                          </span>
                        ) : (
                          <span className="bg-[#fed7aa] text-[#92400e] text-[10px] font-bold px-2.5 py-0.5 rounded-full inline-block">
                            Opsional
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-3.5 text-neutral-600">
                        {f.validation}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Card 2: Konfigurasi logic */}
          <div className="bg-white rounded-none border border-[#e5e0db] p-4 shadow-none">
            <h3 className="text-sm font-bold text-[#24140b] mb-4">
              Konfigurasi logic
            </h3>

            {widget.configItems && widget.configItems.length > 0 ? (
              <div className="space-y-3 text-xs">
                {Array.from(new Set(widget.configItems.map((c) => c.group))).map((groupName, gIdx) => {
                  const groupItems = widget.configItems.filter((c) => c.group === groupName);
                  return (
                    <div key={groupName} className={gIdx > 0 ? "pt-2" : ""}>
                      <div className="text-[10px] font-bold uppercase tracking-wider text-neutral-400 mb-2">
                        {groupName}
                      </div>
                      <div className="space-y-2.5">
                        {groupItems.map((item) => (
                          <div
                            key={item.key}
                            className="flex items-center justify-between gap-4 pb-2 border-b border-neutral-100 last:border-b-0"
                          >
                            <span className="text-neutral-500">{item.label}</span>
                            <span className="font-bold text-[#24140b] text-right">
                              {item.type === "checkbox"
                                ? item.value
                                  ? "Aktif"
                                  : "Nonaktif"
                                : String(item.value)}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="space-y-3.5 text-xs">
                <div className="flex items-center justify-between pb-2 border-b border-neutral-100">
                  <span className="text-neutral-500">Aksi tombol</span>
                  <span className="font-bold text-[#24140b]">
                    {widget.logic.buttonAction}
                  </span>
                </div>

                <div className="flex items-center justify-between pb-2 border-b border-neutral-100">
                  <span className="text-neutral-500">Sumber data</span>
                  <span className="font-bold text-[#24140b]">
                    {widget.logic.dataSource}
                  </span>
                </div>

                <div className="flex items-center justify-between pb-2 border-b border-neutral-100">
                  <span className="text-neutral-500">Format salin</span>
                  <span className="font-bold text-[#24140b]">
                    {widget.logic.copyFormat}
                  </span>
                </div>

                <div className="flex items-center justify-between pb-2 border-b border-neutral-100">
                  <span className="text-neutral-500">Field pesan</span>
                  <span className="font-bold text-[#24140b]">
                    {widget.logic.messageFieldNote}
                  </span>
                </div>

                <div className="flex items-center justify-between pt-1">
                  <span className="text-neutral-500">Hubungan dengan widget lain</span>
                  <span className="font-bold text-[#24140b]">
                    {widget.logic.relationWithOtherWidgets}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* ============================================================ */}
        {/* RIGHT COLUMN: 4 of 12 cols (~35%)                            */}
        {/* ============================================================ */}
        <div className="lg:col-span-4 space-y-3.5 sm:space-y-4">
          {/* Card 1: Informasi widget */}
          <div className="bg-white rounded-none border border-[#e5e0db] p-4 shadow-none">
            <h3 className="text-sm font-bold text-[#24140b] mb-4">
              Informasi widget
            </h3>

            <div className="space-y-3.5 text-xs">
              <div className="flex items-center justify-between pb-2 border-b border-neutral-100">
                <span className="text-neutral-500">Kode</span>
                <span className="font-bold text-[#24140b]">{widget.code}</span>
              </div>

              <div className="flex items-center justify-between pb-2 border-b border-neutral-100">
                <span className="text-neutral-500">Kategori</span>
                <span className="font-bold text-[#24140b]">{widget.category}</span>
              </div>

              <div className="flex items-center justify-between pb-2 border-b border-neutral-100">
                <span className="text-neutral-500">Ketersediaan</span>
                <span className="font-bold text-[#24140b]">{widget.availability}</span>
              </div>

              <div className="flex items-center justify-between pb-2 border-b border-neutral-100">
                <span className="text-neutral-500">Status</span>
                <span className="font-bold text-[#24140b]">{widget.status}</span>
              </div>

              <div className="flex items-center justify-between pt-1">
                <span className="text-neutral-500">Terakhir diubah</span>
                <span className="font-bold text-[#24140b]">{widget.lastModified}</span>
              </div>
            </div>
          </div>

          {/* Card 2: Dipakai di template */}
          <div className="bg-white rounded-none border border-[#e5e0db] p-4 shadow-none">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-bold text-[#24140b]">
                Dipakai di template
              </h3>
              <span className="text-xs text-neutral-400 font-medium">
                {widget.usedInTemplates.length || 10} template
              </span>
            </div>

            <div className="space-y-2.5 text-xs">
              {widget.usedInTemplates.map((t, idx) => (
                <div key={idx} className="flex items-center justify-between py-1 border-b border-neutral-100 last:border-none">
                  <span className="font-bold text-[#24140b]">{t.name}</span>
                  <span className="text-[11px] text-neutral-400 font-medium">{t.versionTier}</span>
                </div>
              ))}
            </div>

            <div className="pt-3 mt-2 text-right">
              <Link
                href="/admin/templates"
                className="text-xs font-bold text-[#24140b] hover:text-[#f5a638] transition-colors"
              >
                Lihat selengkapnya &gt;
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* ============================================================== */}
      {/* 4. MODAL NONAKTIFKAN / AKTIFKAN WIDGET                         */}
      {/* ============================================================== */}
      {isDeactivateModalOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-[1px] animate-fadeIn">
          <div className="bg-white rounded-none border border-[#e5e0db] max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#e5e0db] pb-3">
              <h3 className="text-base font-bold text-[#24140b]">
                {widget.status === "Aktif"
                  ? `Nonaktifkan widget ${widget.name}?`
                  : `Aktifkan widget ${widget.name}?`}
              </h3>
              <button
                type="button"
                onClick={() => setIsDeactivateModalOpen(false)}
                className="text-neutral-400 hover:text-neutral-800 text-sm cursor-pointer"
              >
                ✕
              </button>
            </div>

            {widget.status === "Aktif" ? (
              <>
                {/* Bullet Points Nonaktifkan */}
                <div className="space-y-2 text-xs text-neutral-600">
                  <div className="flex items-start gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#f5a638] shrink-0 mt-1.5" />
                    <p>Widget tidak bisa ditambahkan ke template baru.</p>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#f5a638] shrink-0 mt-1.5" />
                    <p>Template dan invitation yang sudah memakai tetap kompatibel.</p>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#f5a638] shrink-0 mt-1.5" />
                    <p>Widget bisa diaktifkan kembali kapan saja.</p>
                  </div>
                </div>

                {/* Alasan (opsional) */}
                <div className="pt-1">
                  <label className="text-xs font-bold text-[#24140b] block mb-1">
                    Alasan (opsional)
                  </label>
                  <input
                    type="text"
                    placeholder="Contoh: widget diganti dengan versi baru"
                    value={deactivateReason}
                    onChange={(e) => setDeactivateReason(e.target.value)}
                    className="w-full border border-[#e5e0db] rounded-none px-3 py-2 text-xs text-[#24140b] placeholder:text-neutral-400 focus:outline-none focus:border-[#f5a638]"
                  />
                </div>
              </>
            ) : (
              /* Bullet Points Aktifkan */
              <div className="space-y-2 text-xs text-neutral-600">
                <div className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#15803d] shrink-0 mt-1.5" />
                  <p>Widget akan kembali tersedia untuk ditambahkan ke template baru.</p>
                </div>
                <div className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#15803d] shrink-0 mt-1.5" />
                  <p>Konfigurasi field dan logic mengikuti pengaturan terakhir.</p>
                </div>
                <div className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#15803d] shrink-0 mt-1.5" />
                  <p>Widget bisa dinonaktifkan kembali kapan saja.</p>
                </div>
              </div>
            )}

            {/* Footer Buttons */}
            <div className="flex justify-end gap-2.5 pt-3 border-t border-[#e5e0db]">
              <button
                type="button"
                onClick={() => setIsDeactivateModalOpen(false)}
                className="bg-white hover:bg-neutral-50 border border-[#e5e0db] text-[#24140b] font-bold text-xs px-5 py-2 rounded-none transition-colors cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleConfirmDeactivate}
                className={`text-white font-bold text-xs px-5 py-2 rounded-none transition-colors shadow-2xs cursor-pointer ${
                  widget.status === "Aktif"
                    ? "bg-[#c5221f] hover:bg-[#b01e1b]"
                    : "bg-[#15803d] hover:bg-[#166534]"
                }`}
              >
                {widget.status === "Aktif" ? "Nonaktifkan" : "Aktifkan"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
