"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  WidgetItemData,
  WidgetCategory,
  WidgetAvailability,
  WidgetStatus,
  WidgetFieldItem,
  WidgetConfigItem,
  getWidgetById,
  updateWidget,
} from "../../data";

export default function AdminEditWidgetPage() {
  const router = useRouter();
  const params = useParams();
  const rawId = (params?.id as string) || "WDG-007";

  const [widget, setWidget] = useState<WidgetItemData | null>(null);

  // Form states matching Gambar 3
  const [name, setName] = useState("Digital Gift");
  const [category, setCategory] = useState<WidgetCategory>("Hadiah digital");
  const [availability, setAvailability] = useState<WidgetAvailability>("Standar");
  const [status, setStatus] = useState<WidgetStatus>("Aktif");
  const [description, setDescription] = useState("Menampilkan informasi hadiah dan menyediakan aksi salin.");

  // Dynamic configuration states per widget
  const [configItems, setConfigItems] = useState<WidgetConfigItem[]>([]);

  // Fields state
  const [fields, setFields] = useState<WidgetFieldItem[]>([]);
  const [isSavedToast, setIsSavedToast] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    const data = getWidgetById(rawId);
    if (data) {
      setWidget(data);
      setName(data.name);
      setCategory(data.category);
      setAvailability(data.availability);
      setStatus(data.status);
      setDescription(data.description);
      setFields(data.fields.map((f) => ({ ...f })));
      setConfigItems((data.configItems || []).map((c) => ({ ...c })));
    }
  }, [rawId]);

  if (!widget) {
    return (
      <div className="p-8 text-center text-xs text-neutral-500">
        Memuat form edit widget...
      </div>
    );
  }

  // Update field property (only admin-editable properties: label, placeholder, isRequired, validation)
  const updateFieldProp = (
    id: string,
    prop: "label" | "placeholder" | "validation",
    value: string
  ) => {
    setFields((prev) =>
      prev.map((f) => (f.id === id ? { ...f, [prop]: value } : f))
    );
  };

  // Toggle field required
  const toggleRequired = (id: string) => {
    setFields((prev) =>
      prev.map((f) => (f.id === id ? { ...f, isRequired: !f.isRequired } : f))
    );
  };

  // Remove field
  const removeField = (id: string) => {
    setFields((prev) => prev.filter((f) => f.id !== id));
  };

  // Update config item value & sync linked field validations where required by spec
  const updateConfigValue = (key: string, value: string | number | boolean) => {
    setConfigItems((prev) => {
      const next = prev.map((item) =>
        item.key === key ? { ...item, value } : item
      );

      // Sync RSVP Guest Count max with Maximum Guests per Submission
      if (widget.code === "WDG-005" && (key === "enable_max_guest_count" || key === "max_guests_per_submission")) {
        const enableLimit = Boolean(
          next.find((i) => i.key === "enable_max_guest_count")?.value
        );
        const maxGuests = Number(
          next.find((i) => i.key === "max_guests_per_submission")?.value || 5
        );
        setFields((fPrev) =>
          fPrev.map((f) =>
            f.key === "guest_count"
              ? {
                  ...f,
                  validation: enableLimit
                    ? `Min. 1, Maks. ${maxGuests} tamu`
                    : "Min. 1 tamu",
                }
              : f
          )
        );
      }

      // Sync Music Player audio restrictions with music_file field validation
      if (
        widget.code === "WDG-004" &&
        (key === "allowed_formats" || key === "max_file_size" || key === "max_audio_duration")
      ) {
        const formats = String(next.find((i) => i.key === "allowed_formats")?.value || "MP3, OGG");
        const maxSize = String(next.find((i) => i.key === "max_file_size")?.value || "8 MB");
        const maxDur = String(next.find((i) => i.key === "max_audio_duration")?.value || "5 menit");
        setFields((fPrev) =>
          fPrev.map((f) =>
            f.key === "music_file"
              ? { ...f, validation: `${formats} • Maks. ${maxSize} • Maks. ${maxDur}` }
              : f
          )
        );
      }

      // Sync Video Greeting video restrictions with video_file field validation
      if (
        widget.code === "WDG-008" &&
        (key === "allowed_formats" || key === "max_file_size" || key === "max_video_duration")
      ) {
        const formats = String(next.find((i) => i.key === "allowed_formats")?.value || "MP4, WebM");
        const maxSize = String(next.find((i) => i.key === "max_file_size")?.value || "25 MB");
        const maxDur = String(next.find((i) => i.key === "max_video_duration")?.value || "60 detik");
        setFields((fPrev) =>
          fPrev.map((f) =>
            f.key === "video_file"
              ? { ...f, validation: `${formats} • Maks. ${maxSize} • Maks. ${maxDur}` }
              : f
          )
        );
      }

      return next;
    });
  };

  const handleSave = () => {
    const updated: WidgetItemData = {
      ...widget,
      name,
      category,
      availability,
      status,
      description,
      fieldsCount: fields.length,
      fields,
      configItems,
      lastModified: "Hari ini",
    };

    updateWidget(updated);
    setIsSavedToast(true);

    setTimeout(() => {
      router.push(`/admin/widgets/${widget.code.toLowerCase()}`);
    }, 800);
  };

  const templateUsageCount =
    typeof widget.usedInTemplatesCount === "string"
      ? widget.usedInTemplatesCount.replace(/[^0-9]/g, "") || "0"
      : widget.usedInTemplatesCount;

  const configGroups = Array.from(new Set(configItems.map((c) => c.group)));

  return (
    <div className="space-y-4 max-w-[1400px] mx-auto select-none pb-12 text-[#24140b]">
      {/* ============================================================== */}
      {/* 1. TOP HEADER                                                  */}
      {/* ============================================================== */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 pt-0.5 pb-0.5">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#24140b] tracking-tight">
            Edit Widget
          </h1>
          <p className="text-xs text-neutral-500 font-normal mt-1">
            {widget.name} - {widget.code}. Hanya definisi fungsional, bukan tampilan visual.
          </p>
        </div>

        {/* Top Right: Search bar */}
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
      </div>

      {/* ============================================================== */}
      {/* 2. TWO MAIN COLUMNS: FORM (65%) & SIDEBAR (35%)               */}
      {/* ============================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 sm:gap-4 items-start">
        {/* ============================================================ */}
        {/* LEFT COLUMN: 8 of 12 cols (~65%)                             */}
        {/* ============================================================ */}
        <div className="lg:col-span-8 space-y-3.5 sm:space-y-4">
          {/* Card 1: Informasi widget */}
          <div className="bg-white rounded-none border border-[#e5e0db] p-4 sm:p-5 shadow-none space-y-3.5">
            <h3 className="text-sm font-bold text-[#24140b]">
              Informasi widget
            </h3>

            {/* Row 1: Nama widget & Kategori */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="text-xs font-bold text-[#24140b] block mb-1">
                  Nama widget
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full border border-[#e5e0db] rounded-none px-3 py-2 text-xs font-semibold text-[#24140b] focus:outline-none focus:border-[#f5a638]"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-[#24140b] block mb-1">
                  Kategori
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as WidgetCategory)}
                  className="w-full border border-[#e5e0db] rounded-none px-3 py-2 text-xs font-semibold text-[#24140b] focus:outline-none focus:border-[#f5a638] bg-white cursor-pointer"
                >
                  <option value="Informasi acara">Informasi acara</option>
                  <option value="Media">Media</option>
                  <option value="Interaksi">Interaksi</option>
                  <option value="Hadiah digital">Hadiah digital</option>
                </select>
              </div>
            </div>

            {/* Row 2: Ketersediaan & Status */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="text-xs font-bold text-[#24140b] block mb-1">
                  Ketersediaan
                </label>
                <select
                  value={availability}
                  onChange={(e) => setAvailability(e.target.value as WidgetAvailability)}
                  className="w-full border border-[#e5e0db] rounded-none px-3 py-2 text-xs font-semibold text-[#24140b] focus:outline-none focus:border-[#f5a638] bg-white cursor-pointer"
                >
                  <option value="Standar">Standar</option>
                  <option value="Add-on">Add-on</option>
                  <option value="Di luar MVP">Di luar MVP</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-[#24140b] block mb-1">
                  Status
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as WidgetStatus)}
                  className="w-full border border-[#e5e0db] rounded-none px-3 py-2 text-xs font-semibold text-[#24140b] focus:outline-none focus:border-[#f5a638] bg-white cursor-pointer"
                >
                  <option value="Aktif">Aktif</option>
                  <option value="Nonaktif">Nonaktif</option>
                </select>
              </div>
            </div>

            {/* Row 3: Deskripsi fungsi */}
            <div>
              <label className="text-xs font-bold text-[#24140b] block mb-1">
                Deskripsi fungsi
              </label>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full border border-[#e5e0db] rounded-none px-3 py-2 text-xs text-[#24140b] focus:outline-none focus:border-[#f5a638]"
              />
            </div>
          </div>

          {/* Card 2: Daftar field (NO "+ Tambah field" button as instructed!) */}
          <div className="bg-white rounded-none border border-[#e5e0db] p-4 sm:p-5 shadow-none space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#24140b]">
                Daftar field
              </h3>
              {/* NOTE: "+ Tambah field" button is deliberately REMOVED as requested by user! */}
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
                    <th className="py-2.5 px-3.5 w-8 text-center"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e5e0db] font-medium text-neutral-700 bg-white">
                  {fields.map((f) => (
                    <tr key={f.id} className="hover:bg-[#faf7f3] transition-colors">
                      {/* Display Label (+ Placeholder if supported) - Editable by Admin */}
                      <td className="py-2.5 px-3">
                        <input
                          type="text"
                          value={f.label}
                          onChange={(e) => updateFieldProp(f.id, "label", e.target.value)}
                          className="w-full text-center bg-transparent hover:bg-white focus:bg-white border border-transparent hover:border-[#e5e0db] focus:border-[#f5a638] rounded-none px-1.5 py-1 text-xs font-bold text-[#24140b] focus:outline-none transition-colors"
                        />
                        {f.supportsPlaceholder && (
                          <input
                            type="text"
                            value={f.placeholder || ""}
                            onChange={(e) => updateFieldProp(f.id, "placeholder", e.target.value)}
                            placeholder="Placeholder..."
                            className="w-full text-center bg-transparent hover:bg-white focus:bg-white border border-transparent hover:border-[#e5e0db] focus:border-[#f5a638] rounded-none px-1.5 py-0.5 text-[10px] font-normal text-neutral-400 focus:text-[#24140b] focus:outline-none transition-colors mt-0.5"
                          />
                        )}
                      </td>

                      {/* Field Key - Locked (Developer Managed) */}
                      <td className="py-3 px-3.5 text-neutral-500 font-mono text-[11px]">
                        {f.key}
                      </td>

                      {/* Data Type - Locked (Developer Managed) */}
                      <td className="py-3 px-3.5 text-neutral-700 whitespace-nowrap">
                        {f.dataType}
                      </td>

                      {/* Required Checkbox */}
                      <td className="py-3 px-3.5">
                        <button
                          type="button"
                          onClick={() => toggleRequired(f.id)}
                          className={`w-4 h-4 mx-auto rounded-none flex items-center justify-center text-[10px] font-bold transition-all cursor-pointer ${
                            f.isRequired
                              ? "bg-[#24140b] text-white border border-[#24140b]"
                              : "bg-white text-transparent border border-[#e5e0db]"
                          }`}
                        >
                          ✓
                        </button>
                      </td>

                      {/* Validation Rules */}
                      <td className="py-2.5 px-3">
                        {f.validationLocked ? (
                          <span className="px-1.5 py-1 text-xs text-neutral-500 block text-center">
                            {f.validation}
                          </span>
                        ) : (
                          <input
                            type="text"
                            value={f.validation}
                            onChange={(e) => updateFieldProp(f.id, "validation", e.target.value)}
                            className="w-full text-center bg-transparent hover:bg-white focus:bg-white border border-transparent hover:border-[#e5e0db] focus:border-[#f5a638] rounded-none px-1.5 py-1 text-xs text-neutral-600 focus:text-[#24140b] focus:outline-none transition-colors"
                          />
                        )}
                      </td>

                      {/* Remove Field Button */}
                      <td className="py-3 px-3.5 text-center">
                        <button
                          type="button"
                          onClick={() => removeField(f.id)}
                          className="text-neutral-400 hover:text-neutral-800 text-xs cursor-pointer"
                        >
                          ✕
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* ============================================================ */}
        {/* RIGHT COLUMN: 4 of 12 cols (~35%)                            */}
        {/* ============================================================ */}
        <div className="lg:col-span-4 space-y-3.5 sm:space-y-4">
          {/* Card 1: Konfigurasi logic (Dynamic per widget) */}
          <div className="bg-white rounded-none border border-[#e5e0db] p-4 sm:p-5 shadow-none space-y-3.5">
            <h3 className="text-sm font-bold text-[#24140b]">
              Konfigurasi logic
            </h3>

            {configGroups.map((groupName, gIdx) => {
              const items = configItems.filter((c) => c.group === groupName);
              return (
                <div
                  key={groupName}
                  className={`space-y-3 ${gIdx > 0 ? "pt-3 border-t border-neutral-100" : ""}`}
                >
                  <div className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">
                    {groupName}
                  </div>

                  {items.map((item) => {
                    if (item.type === "select") {
                      return (
                        <div key={item.key}>
                          <label className="text-xs font-bold text-[#24140b] block mb-1">
                            {item.label}
                          </label>
                          <select
                            value={String(item.value)}
                            onChange={(e) => updateConfigValue(item.key, e.target.value)}
                            className="w-full border border-[#e5e0db] rounded-none px-3 py-2 text-xs font-semibold text-[#24140b] focus:outline-none focus:border-[#f5a638] bg-white cursor-pointer"
                          >
                            {(item.options || []).map((opt) => (
                              <option key={opt} value={opt}>
                                {opt}
                              </option>
                            ))}
                          </select>
                          {item.helperText && (
                            <span className="text-[11px] text-neutral-400 block mt-1 font-normal">
                              {item.helperText}
                            </span>
                          )}
                        </div>
                      );
                    }

                    if (item.type === "number") {
                      return (
                        <div key={item.key}>
                          <label className="text-xs font-bold text-[#24140b] block mb-1">
                            {item.label}
                          </label>
                          <input
                            type="number"
                            min={item.min}
                            max={item.max}
                            value={Number(item.value)}
                            onChange={(e) =>
                              updateConfigValue(item.key, Number(e.target.value))
                            }
                            className="w-full border border-[#e5e0db] rounded-none px-3 py-2 text-xs font-semibold text-[#24140b] focus:outline-none focus:border-[#f5a638] bg-white"
                          />
                          {item.helperText && (
                            <span className="text-[11px] text-neutral-400 block mt-1 font-normal">
                              {item.helperText}
                            </span>
                          )}
                        </div>
                      );
                    }

                    if (item.type === "text") {
                      return (
                        <div key={item.key}>
                          <label className="text-xs font-bold text-[#24140b] block mb-1">
                            {item.label}
                          </label>
                          <input
                            type="text"
                            value={String(item.value)}
                            onChange={(e) => updateConfigValue(item.key, e.target.value)}
                            className="w-full border border-[#e5e0db] rounded-none px-3 py-2 text-xs font-semibold text-[#24140b] focus:outline-none focus:border-[#f5a638] bg-white"
                          />
                          {item.helperText && (
                            <span className="text-[11px] text-neutral-400 block mt-1 font-normal">
                              {item.helperText}
                            </span>
                          )}
                        </div>
                      );
                    }

                    // checkbox
                    return (
                      <div key={item.key} className="pt-0.5">
                        {item.helperText && (
                          <span className="text-[11px] text-neutral-400 block mb-1 font-normal">
                            {item.helperText}
                          </span>
                        )}
                        <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-[#24140b]">
                          <input
                            type="checkbox"
                            checked={Boolean(item.value)}
                            onChange={(e) =>
                              updateConfigValue(item.key, e.target.checked)
                            }
                            className="rounded-none border-[#e5e0db] text-[#24140b] focus:ring-0 cursor-pointer"
                          />
                          <span>{item.label}</span>
                        </label>
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>

          {/* Card 2: Dampak perubahan */}
          <div className="bg-white rounded-none border border-[#e5e0db] p-4 sm:p-5 shadow-none space-y-2">
            <h3 className="text-sm font-bold text-[#24140b] mb-3">
              Dampak perubahan
            </h3>

            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between py-1.5 border-b border-neutral-100">
                <span className="text-neutral-500">Template memakai</span>
                <span className="font-bold text-[#24140b]">{templateUsageCount}</span>
              </div>

              <div className="flex items-center justify-between py-1.5 border-b border-neutral-100">
                <span className="text-neutral-500">Berlaku untuk</span>
                <span className="font-bold text-[#24140b]">Template baru dan revision</span>
              </div>

              <div className="flex items-center justify-between py-1.5 border-b border-neutral-100">
                <span className="text-neutral-500">Template lama</span>
                <span className="font-bold text-[#24140b]">Tetap versi sebelumnya</span>
              </div>

              <div className="flex items-center justify-between py-1.5">
                <span className="text-neutral-500">Invitation yang ada</span>
                <span className="font-bold text-[#24140b]">Tidak berubah</span>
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
          Ada perubahan yang belum disimpan.
        </span>

        <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
          <Link
            href={`/admin/widgets/${widget.code.toLowerCase()}`}
            className="bg-white hover:bg-neutral-50 border border-[#e5e0db] text-[#24140b] font-bold text-xs px-5 py-2 rounded-none transition-colors shadow-2xs text-center"
          >
            Batal
          </Link>

          <button
            type="button"
            onClick={handleSave}
            className="bg-[#f5a638] hover:bg-[#e09228] text-[#24140b] font-bold text-xs px-5 py-2 rounded-none border border-[#e09228] transition-colors shadow-2xs cursor-pointer"
          >
            Simpan Perubahan
          </button>
        </div>
      </div>

      {/* Toast Notification */}
      {isSavedToast && (
        <div className="fixed bottom-6 right-6 bg-[#24140b] text-white px-4 py-2.5 rounded-none shadow-lg text-xs font-bold animate-fadeIn z-50 flex items-center gap-2">
          <span className="text-emerald-400">✓</span>
          <span>Perubahan widget berhasil disimpan!</span>
        </div>
      )}
    </div>
  );
}
