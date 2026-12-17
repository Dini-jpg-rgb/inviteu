"use client";

import React, { useState, useEffect, useMemo, useCallback } from "react";
import Link from "next/link";
import { WidgetItemData, getWidgetsFromStorage } from "./data";
import {
  BackendPackageDTO,
  BackendAddonDTO,
  listPackagesApi,
  listAdminAddonsApi,
  listPublishedTemplatesApi,
  mapAdminApiError,
} from "@/lib/admin-api";

export default function AdminWidgetsPage() {
  const [widgets, setWidgets] = useState<WidgetItemData[]>([]);
  const [packages, setPackages] = useState<BackendPackageDTO[]>([]);
  const [addons, setAddons] = useState<BackendAddonDTO[]>([]);
  const [publishedTemplatesCount, setPublishedTemplatesCount] = useState<number | null>(
    null
  );
  const [loadingBackend, setLoadingBackend] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [categoryFilter, setCategoryFilter] = useState("Semua kategori");
  const [availabilityFilter, setAvailabilityFilter] = useState("Semua ketersediaan");
  const [statusFilter, setStatusFilter] = useState("Semua status");
  const [topSearchQuery, setTopSearchQuery] = useState("");

  const loadWidgets = useCallback(() => {
    setWidgets(getWidgetsFromStorage());
  }, []);

  const loadBackendData = useCallback(async () => {
    setLoadingBackend(true);
    setErrorMsg(null);
    try {
      const [pkgRes, addonRes, tplRes] = await Promise.allSettled([
        listPackagesApi(),
        listAdminAddonsApi(),
        listPublishedTemplatesApi({ limit: 1 }),
      ]);
      if (pkgRes.status === "fulfilled") {
        setPackages(pkgRes.value);
      } else {
        throw pkgRes.reason;
      }
      if (addonRes.status === "fulfilled") {
        setAddons(addonRes.value);
      }
      if (tplRes.status === "fulfilled") {
        setPublishedTemplatesCount(tplRes.value.pagination.total);
      }
    } catch (err) {
      setErrorMsg(
        mapAdminApiError(
          err,
          "Gagal memuat konfigurasi widget package dari server."
        )
      );
    } finally {
      setLoadingBackend(false);
    }
  }, []);

  useEffect(() => {
    loadWidgets();
    const handleStorage = (e: StorageEvent) => {
      if (!e.key || e.key === "inviteu_admin_widgets_exact_v6") {
        loadWidgets();
      }
    };
    void loadBackendData();
    window.addEventListener("inviteu_admin_widgets_updated", loadWidgets);
    window.addEventListener("storage", handleStorage);
    return () => {
      window.removeEventListener("inviteu_admin_widgets_updated", loadWidgets);
      window.removeEventListener("storage", handleStorage);
    };
  }, [loadWidgets, loadBackendData]);

  // Unique widget_key matrix from backend packages[].widgets
  const backendWidgetKeys = useMemo(() => {
    const keys = new Set<string>();
    for (const pkg of packages) {
      for (const w of pkg.widgets || []) {
        keys.add(w.widget_key);
      }
    }
    return Array.from(keys).sort();
  }, [packages]);

  // Filtered core widget definitions
  const filteredWidgets = useMemo(() => {
    return widgets.filter((w) => {
      if (categoryFilter !== "Semua kategori" && w.category !== categoryFilter) {
        return false;
      }
      if (
        availabilityFilter !== "Semua ketersediaan" &&
        w.availability !== availabilityFilter
      ) {
        return false;
      }
      if (statusFilter !== "Semua status" && w.status !== statusFilter) {
        return false;
      }
      const q = topSearchQuery.toLowerCase().trim();
      if (q) {
        const matchName = w.name.toLowerCase().includes(q);
        const matchTagline = w.tagline.toLowerCase().includes(q);
        const matchCode = w.code.toLowerCase().includes(q);
        if (!matchName && !matchTagline && !matchCode) {
          return false;
        }
      }
      return true;
    });
  }, [widgets, categoryFilter, availabilityFilter, statusFilter, topSearchQuery]);

  const activeAddonsCount = addons.filter(
    (a) => a.status.toLowerCase() === "active"
  ).length;

  return (
    <div className="space-y-4 max-w-[1400px] mx-auto select-none pb-12 text-[#24140b]">
      {/* ============================================================== */}
      {/* 1. TOP HEADER                                                  */}
      {/* ============================================================== */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 pt-0.5 pb-0.5">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#24140b] tracking-tight">
            Widget Management
          </h1>
          <p className="text-xs text-neutral-500 font-normal mt-1">
            Kelola definisi fungsional widget: field, validasi, dan ketersediaan per package. Tampilan visual diatur Designer di canvas.
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap justify-end">
          <div className="relative">
            <input
              type="text"
              placeholder="Cari widget atau field"
              value={topSearchQuery}
              onChange={(e) => setTopSearchQuery(e.target.value)}
              className="bg-white border border-[#e5e0db] rounded-none pl-3 pr-8 py-1.5 text-xs text-[#24140b] placeholder:text-neutral-400 focus:outline-none focus:border-[#f5a638] shadow-2xs w-[180px] sm:w-[220px]"
            />
            <svg
              className="w-3.5 h-3.5 text-neutral-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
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
            onClick={() => void loadBackendData()}
            className="bg-white border border-[#fecaca] px-3 py-1 font-bold text-[#991b1b] hover:bg-[#fee2e2] rounded-none cursor-pointer shrink-0"
          >
            Coba lagi
          </button>
        </div>
      )}

      {/* ============================================================== */}
      {/* 2. ROW 1: 4 METRIC SUMMARY CARDS                               */}
      {/* ============================================================== */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="bg-white rounded-none border border-[#e5e0db] p-4 shadow-none flex flex-col justify-between">
          <span className="text-xs text-neutral-500 font-medium block">
            Total widget standar
          </span>
          <div className="text-2xl sm:text-3xl font-extrabold text-[#24140b] mt-1 tracking-tight">
            {widgets.length}
          </div>
        </div>

        <div className="bg-white rounded-none border border-[#e5e0db] p-4 shadow-none flex flex-col justify-between">
          <span className="text-xs text-neutral-500 font-medium block">
            Widget aktif
          </span>
          <div className="text-2xl sm:text-3xl font-extrabold text-[#24140b] mt-1 tracking-tight">
            {widgets.filter((w) => w.status === "Aktif").length}
          </div>
        </div>

        <div className="bg-white rounded-none border border-[#e5e0db] p-4 shadow-none flex flex-col justify-between">
          <span className="text-xs text-neutral-500 font-medium block">
            Add-on berbayar (DB)
          </span>
          <div className="text-2xl sm:text-3xl font-extrabold text-[#24140b] mt-1 tracking-tight">
            {loadingBackend ? "..." : activeAddonsCount}
          </div>
        </div>

        <div className="bg-white rounded-none border border-[#e5e0db] p-4 shadow-none flex flex-col justify-between">
          <span className="text-xs text-neutral-500 font-medium block">
            Template terpublikasi
          </span>
          <div className="text-2xl sm:text-3xl font-extrabold text-[#24140b] mt-1 tracking-tight">
            {loadingBackend ? "..." : publishedTemplatesCount ?? 0}
          </div>
        </div>
      </div>

      {/* ============================================================== */}
      {/* 3. ROW 2: WIDGET LIST CARD WITH FILTERS & TABLE                */}
      {/* ============================================================== */}
      <div className="bg-white rounded-none border border-[#e5e0db] p-4 shadow-none space-y-3.5">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="w-full bg-white border border-[#e5e0db] rounded-none px-3 py-1.5 text-xs font-medium text-neutral-700 focus:outline-none focus:border-[#f5a638] shadow-2xs cursor-pointer"
          >
            <option value="Semua kategori">Semua kategori</option>
            <option value="Informasi acara">Informasi acara</option>
            <option value="Media">Media</option>
            <option value="Interaksi">Interaksi</option>
            <option value="Hadiah digital">Hadiah digital</option>
          </select>

          <select
            value={availabilityFilter}
            onChange={(e) => setAvailabilityFilter(e.target.value)}
            className="w-full bg-white border border-[#e5e0db] rounded-none px-3 py-1.5 text-xs font-medium text-neutral-700 focus:outline-none focus:border-[#f5a638] shadow-2xs cursor-pointer"
          >
            <option value="Semua ketersediaan">Semua ketersediaan</option>
            <option value="Standar">Standar</option>
            <option value="Add-on">Add-on</option>
            <option value="Di luar MVP">Di luar MVP</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full bg-white border border-[#e5e0db] rounded-none px-3 py-1.5 text-xs font-medium text-neutral-700 focus:outline-none focus:border-[#f5a638] shadow-2xs cursor-pointer"
          >
            <option value="Semua status">Semua status</option>
            <option value="Aktif">Aktif</option>
            <option value="Nonaktif">Nonaktif</option>
          </select>
        </div>

        <div className="overflow-x-auto no-scrollbar rounded-none border border-[#e5e0db]">
          <table className="w-full text-center border-collapse text-xs">
            <thead>
              <tr className="bg-[#f5a638] text-[#24140b] font-bold text-[11px] rounded-none">
                <th className="py-2.5 px-3.5 text-center">ID</th>
                <th className="py-2.5 px-3.5 text-center">Widget</th>
                <th className="py-2.5 px-3.5 text-center">Kategori</th>
                <th className="py-2.5 px-3.5 text-center">Field</th>
                <th className="py-2.5 px-3.5 text-center">Ketersediaan</th>
                <th className="py-2.5 px-3.5 text-center">Status</th>
                <th className="py-2.5 px-3.5 text-center">Manage</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e5e0db] font-medium text-neutral-700 bg-white">
              {filteredWidgets.map((w) => {
                const isNonaktif = w.status === "Nonaktif";
                const isAddon = w.availability === "Add-on";
                const isOutOfMVP = w.availability === "Di luar MVP";

                return (
                  <tr
                    key={w.code}
                    className="hover:bg-[#faf7f3] transition-colors"
                  >
                    <td className="py-3 px-3.5 font-bold text-[#24140b]">
                      {w.code}
                    </td>

                    <td className="py-3 px-3.5">
                      <span className="font-bold text-[#24140b] block text-xs">
                        {w.name}
                      </span>
                      <span className="text-[10px] text-neutral-400 block mt-0.5">
                        {w.tagline}
                      </span>
                    </td>

                    <td className="py-3 px-3.5 text-neutral-600">
                      {w.category}
                    </td>

                    <td className="py-3 px-3.5 font-bold text-[#24140b]">
                      {w.fieldsCount}
                    </td>

                    <td className="py-3 px-3.5">
                      {isAddon ? (
                        <span className="bg-[#f5a638] text-[#24140b] text-[10px] font-bold px-2.5 py-0.5 rounded-full inline-block">
                          Add-on
                        </span>
                      ) : isOutOfMVP ? (
                        <span className="text-neutral-400 text-xs">
                          Di luar MVP
                        </span>
                      ) : (
                        <span className="text-neutral-700 text-xs">Standar</span>
                      )}
                    </td>

                    <td className="py-3 px-3.5">
                      <span className="inline-flex items-center gap-1.5 text-xs text-neutral-700">
                        <span
                          className={`w-2 h-2 rounded-full ${
                            isNonaktif ? "bg-[#dc2626]" : "bg-[#15803d]"
                          }`}
                        />
                        {w.status}
                      </span>
                    </td>

                    <td className="py-3 px-3.5">
                      <div className="flex items-center justify-center gap-1.5">
                        <Link
                          href={`/admin/widgets/${w.code.toLowerCase()}`}
                          className="bg-white hover:bg-neutral-50 text-[#24140b] border border-[#e5e0db] rounded-none px-3 py-1 text-xs font-semibold transition-colors shadow-2xs"
                        >
                          Detail
                        </Link>

                        <Link
                          href={`/admin/widgets/${w.code.toLowerCase()}/edit`}
                          className="bg-white hover:bg-neutral-50 text-[#24140b] border border-[#e5e0db] rounded-none px-3 py-1 text-xs font-semibold transition-colors shadow-2xs"
                        >
                          Edit
                        </Link>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="pt-2 text-xs text-neutral-400 font-medium">
          Menampilkan {filteredWidgets.length} dari {widgets.length} definisi widget
        </div>
      </div>

      {/* ============================================================== */}
      {/* 4. ROW 3: MATRIKS WIDGET PER PACKAGE (READ-ONLY DARI BACKEND)  */}
      {/* ============================================================== */}
      <div className="bg-white rounded-none border border-[#e5e0db] p-4 shadow-none space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-[#24140b]">
              Matriks Widget per Package (Database)
            </h3>
            <p className="text-[11px] text-neutral-400 mt-0.5">
              Data read-only dari tabel package_widgets melalui endpoint GET /api/v1/packages.
            </p>
          </div>
          <span className="text-xs text-neutral-400 font-medium">
            {packages.length} package aktif
          </span>
        </div>

        {loadingBackend ? (
          <div className="border border-[#e5e0db] py-6 text-center text-xs text-neutral-400">
            Memuat matriks widget dari server...
          </div>
        ) : backendWidgetKeys.length === 0 ? (
          <div className="border border-[#e5e0db] py-6 text-center text-xs text-neutral-400">
            Belum ada baris mapping di tabel <code className="font-mono">package_widgets</code> pada database saat ini.
          </div>
        ) : (
          <div className="overflow-x-auto no-scrollbar rounded-none border border-[#e5e0db]">
            <table className="w-full text-center border-collapse text-xs">
              <thead>
                <tr className="bg-[#f5a638] text-[#24140b] font-bold text-[11px]">
                  <th className="py-2.5 px-3.5 text-left">Widget Key</th>
                  {packages.map((pkg) => (
                    <th key={pkg.id} className="py-2.5 px-3.5 text-center">
                      {pkg.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e5e0db] bg-white">
                {backendWidgetKeys.map((key) => (
                  <tr key={key} className="hover:bg-[#faf7f3] transition-colors">
                    <td className="py-2.5 px-3.5 text-left font-bold text-[#24140b]">
                      {key}
                    </td>
                    {packages.map((pkg) => {
                      const entry = (pkg.widgets || []).find(
                        (w) => w.widget_key === key
                      );
                      const enabled = Boolean(entry?.is_enabled);
                      return (
                        <td key={pkg.id} className="py-2.5 px-3.5">
                          {enabled ? (
                            <span className="inline-flex items-center justify-center w-4 h-4 bg-[#24140b] text-white rounded-none text-[10px] font-bold">
                              ✓
                            </span>
                          ) : (
                            <span className="text-neutral-400">-</span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
