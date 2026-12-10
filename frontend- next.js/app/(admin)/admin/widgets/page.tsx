"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import {
  WidgetItemData,
  WidgetCategory,
  WidgetAvailability,
  WidgetStatus,
  getWidgetsFromStorage,
} from "./data";

export default function AdminWidgetsPage() {
  const [widgets, setWidgets] = useState<WidgetItemData[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("Semua kategori");
  const [availabilityFilter, setAvailabilityFilter] = useState("Semua ketersediaan");
  const [statusFilter, setStatusFilter] = useState("Semua status");
  const [topSearchQuery, setTopSearchQuery] = useState("");

  const loadWidgets = () => {
    setWidgets(getWidgetsFromStorage());
  };

  useEffect(() => {
    loadWidgets();
    const handleStorage = (e: StorageEvent) => {
      if (!e.key || e.key === "inviteu_admin_widgets_exact_v6") {
        loadWidgets();
      }
    };
    window.addEventListener("inviteu_admin_widgets_updated", loadWidgets);
    window.addEventListener("storage", handleStorage);
    return () => {
      window.removeEventListener("inviteu_admin_widgets_updated", loadWidgets);
      window.removeEventListener("storage", handleStorage);
    };
  }, []);

  // Filtered widgets logic
  const filteredWidgets = useMemo(() => {
    return widgets.filter((w) => {
      // Category filter
      if (categoryFilter !== "Semua kategori" && w.category !== categoryFilter) {
        return false;
      }
      // Availability filter
      if (availabilityFilter !== "Semua ketersediaan" && w.availability !== availabilityFilter) {
        return false;
      }
      // Status filter
      if (statusFilter !== "Semua status" && w.status !== statusFilter) {
        return false;
      }
      // Search filters
      const q = (searchQuery || topSearchQuery).toLowerCase().trim();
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
  }, [widgets, categoryFilter, availabilityFilter, statusFilter, searchQuery, topSearchQuery]);

  return (
    <div className="space-y-4 max-w-[1400px] mx-auto select-none pb-12 text-[#24140b]">
      {/* ============================================================== */}
      {/* 1. TOP HEADER (NO "+ Tambah Widget" button as instructed!)     */}
      {/* ============================================================== */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 pt-0.5 pb-0.5">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#24140b] tracking-tight">
            Widget Management
          </h1>
          <p className="text-xs text-neutral-500 font-normal mt-1">
            Kelola definisi fungsional widget: field, validasi, dan logic. Tampilan visual diatur Designer di canvas.
          </p>
        </div>

        {/* Top Right: Search bar (NO + Tambah Widget) */}
        <div className="flex items-center gap-2.5 flex-wrap justify-end">
          {/* Search Input on Top Header */}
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
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
        </div>
      </div>

      {/* ============================================================== */}
      {/* 2. ROW 1: 4 METRIC SUMMARY CARDS (KOTAK / SHARP)               */}
      {/* ============================================================== */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        {/* Total widget */}
        <div className="bg-white rounded-none border border-[#e5e0db] p-4 shadow-none flex flex-col justify-between">
          <span className="text-xs text-neutral-500 font-medium block">
            Total widget
          </span>
          <div className="text-2xl sm:text-3xl font-extrabold text-[#24140b] mt-1 tracking-tight">
            {widgets.length || 7}
          </div>
        </div>

        {/* Widget aktif */}
        <div className="bg-white rounded-none border border-[#e5e0db] p-4 shadow-none flex flex-col justify-between">
          <span className="text-xs text-neutral-500 font-medium block">
            Widget aktif
          </span>
          <div className="text-2xl sm:text-3xl font-extrabold text-[#24140b] mt-1 tracking-tight">
            {widgets.length ? widgets.filter((w) => w.status === "Aktif").length : 7}
          </div>
        </div>

        {/* Add-on berbayar */}
        <div className="bg-white rounded-none border border-[#e5e0db] p-4 shadow-none flex flex-col justify-between">
          <span className="text-xs text-neutral-500 font-medium block">
            Add-on berbayar
          </span>
          <div className="text-2xl sm:text-3xl font-extrabold text-[#24140b] mt-1 tracking-tight">
            {widgets.length ? widgets.filter((w) => w.availability === "Add-on").length : 0}
          </div>
        </div>

        {/* Di luar MVP */}
        <div className="bg-white rounded-none border border-[#e5e0db] p-4 shadow-none flex flex-col justify-between">
          <span className="text-xs text-neutral-500 font-medium block">
            Di luar MVP
          </span>
          <div className="text-2xl sm:text-3xl font-extrabold text-[#24140b] mt-1 tracking-tight">
            {widgets.length ? widgets.filter((w) => w.availability === "Di luar MVP").length : 0}
          </div>
        </div>
      </div>

      {/* ============================================================== */}
      {/* 3. ROW 2: WIDGET LIST CARD WITH FILTERS & TABLE                */}
      {/* ============================================================== */}
      <div className="bg-white rounded-none border border-[#e5e0db] p-4 shadow-none space-y-3.5">
        {/* 3 Filters Row */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
          {/* Dropdown: Semua kategori */}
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

          {/* Dropdown: Semua ketersediaan */}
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

          {/* Dropdown: Semua status */}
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

        {/* Table Container */}
        <div className="overflow-x-auto no-scrollbar rounded-none border border-[#e5e0db]">
          <table className="w-full text-center border-collapse text-xs">
            <thead>
              <tr className="bg-[#f5a638] text-[#24140b] font-bold text-[11px] rounded-none">
                <th className="py-2.5 px-3.5 text-center">ID</th>
                <th className="py-2.5 px-3.5 text-center">Widget</th>
                <th className="py-2.5 px-3.5 text-center">Kategori</th>
                <th className="py-2.5 px-3.5 text-center">Field</th>
                <th className="py-2.5 px-3.5 text-center">Dipakai di template</th>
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
                  <tr key={w.code} className="hover:bg-[#faf7f3] transition-colors">
                    {/* ID */}
                    <td className="py-3 px-3.5 font-bold text-[#24140b]">
                      {w.code}
                    </td>

                    {/* Widget */}
                    <td className="py-3 px-3.5">
                      <span className="font-bold text-[#24140b] block text-xs">
                        {w.name}
                      </span>
                      <span className="text-[10px] text-neutral-400 block mt-0.5">
                        {w.tagline}
                      </span>
                    </td>

                    {/* Kategori */}
                    <td className="py-3 px-3.5 text-neutral-600">
                      {w.category}
                    </td>

                    {/* Field */}
                    <td className="py-3 px-3.5 font-bold text-[#24140b]">
                      {w.fieldsCount}
                    </td>

                    {/* Dipakai di template */}
                    <td className="py-3 px-3.5 text-neutral-600">
                      {w.usedInTemplatesCount}
                    </td>

                    {/* Ketersediaan */}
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
                        <span className="text-neutral-700 text-xs">
                          Standar
                        </span>
                      )}
                    </td>

                    {/* Status */}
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

                    {/* Manage Buttons: Detail | Edit */}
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

        {/* Table Footer */}
        <div className="pt-2 text-xs text-neutral-400 font-medium">
          Menampilkan {filteredWidgets.length} dari {widgets.length || 7} widget
        </div>
      </div>
    </div>
  );
}
