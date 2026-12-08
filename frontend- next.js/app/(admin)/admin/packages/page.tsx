"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  PackageItemData,
  getPackagesFromStorage,
  savePackagesToStorage,
  RECENT_PACKAGE_CHANGES,
} from "./data";

export default function AdminPackagesPage() {
  const [packages, setPackages] = useState<PackageItemData[]>([]);
  const [statusFilter, setStatusFilter] = useState<"Semua status" | "Aktif" | "Nonaktif">("Semua status");
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newPkgName, setNewPkgName] = useState("");
  const [newPkgQuota, setNewPkgQuota] = useState(10);
  const [newPkgPrice, setNewPkgPrice] = useState("200.000");

  const loadPackages = () => {
    setPackages(getPackagesFromStorage());
  };

  useEffect(() => {
    loadPackages();
    window.addEventListener("inviteu_admin_packages_updated", loadPackages);
    return () => {
      window.removeEventListener("inviteu_admin_packages_updated", loadPackages);
    };
  }, []);

  // Filtered packages
  const filteredPackages = packages.filter((p) => {
    if (statusFilter !== "Semua status" && p.status !== statusFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        p.name.toLowerCase().includes(q) ||
        p.tierCode.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
      );
    }
    return true;
  });

  // Archive / toggle status
  const handleArchive = (id: string) => {
    const updated = packages.map((p) => {
      if (p.id === id) {
        return {
          ...p,
          status: (p.status === "Aktif" ? "Nonaktif" : "Aktif") as "Aktif" | "Nonaktif",
        };
      }
      return p;
    });
    savePackagesToStorage(updated);
  };

  // Add new package
  const handleAddPackage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPkgName.trim()) return;

    const numericPrice = parseInt(newPkgPrice.replace(/\D/g, ""), 10) || 200000;
    const newPkg: PackageItemData = {
      id: "pro",
      name: newPkgName.trim(),
      tagline: "Paket kustom baru",
      tierCode: "Pro",
      accessLevel: "Level 2",
      accessLevelSubtitle: "Template Level 1-2",
      quota: Number(newPkgQuota) || 10,
      priceText: `Rp ${numericPrice.toLocaleString("id-ID")}`,
      rawPrice: numericPrice,
      pricePerUnit: `Rp ${(Math.round(numericPrice / (newPkgQuota || 1))).toLocaleString("id-ID")} / undangan`,
      activePartners: 0,
      status: "Aktif",
      description: "Package baru yang ditambahkan oleh Administrator",
      createdAt: "27 Nov 2026",
      updatedAt: "27 Nov 2026",
      tierTemplateLabel: "Level 1 - 2",
      allowedTiers: ["Basic", "Medium"],
      accessibleTemplates: [
        {
          level: "Basic (6)",
          templates: ["Basic 1", "Basic 2", "Basic 3", "Basic 4", "Basic 5", "Basic 6"],
        },
      ],
      partners: [],
      history: [
        {
          title: `Package ${newPkgName.trim()} dibuat`,
          time: "27 Nov 2026 oleh Admin InviteU",
        },
      ],
    };

    savePackagesToStorage([...packages, newPkg]);
    setIsAddModalOpen(false);
    setNewPkgName("");
  };

  return (
    <div className="space-y-4 max-w-[1400px] mx-auto select-none pb-10 text-[#24140b]">
      {/* ============================================================== */}
      {/* 1. TOP HEADER                                                  */}
      {/* ============================================================== */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-0.5 pb-0.5">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#24140b] tracking-tight">
            Package Management
          </h1>
          <p className="text-xs text-neutral-500 font-normal mt-1">
            Kelola nama package, kuota, level akses template, dan harga yang dijual ke Partner.
          </p>
        </div>

        {/* Top Right: Search, and + Tambah Package Button */}
        <div className="flex items-center gap-2.5 flex-wrap justify-end">
          {/* Search Input on Top Header */}
          <div className="relative">
            <input
              type="text"
              placeholder="Cari package"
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

          {/* + Tambah Package Button (Kotak / Sharp) */}
          <button
            type="button"
            onClick={() => setIsAddModalOpen(true)}
            className="bg-[#f5a638] hover:bg-[#e09228] text-[#24140b] text-xs font-bold px-4 py-2 rounded-none border border-[#e09228] transition-colors shadow-2xs flex items-center gap-1.5 cursor-pointer shrink-0"
          >
            <span>+</span>
            <span>Tambah Package</span>
          </button>
        </div>
      </div>

      {/* ============================================================== */}
      {/* 2. ROW 1: 4 METRIC SUMMARY CARDS (KOTAK / SHARP)               */}
      {/* ============================================================== */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        {/* Card 1: Total package */}
        <div className="bg-white rounded-none border border-[#e5e0db] p-4 shadow-none flex flex-col justify-between">
          <span className="text-xs text-neutral-500 font-medium block">
            Total package
          </span>
          <div className="text-2xl sm:text-3xl font-extrabold text-[#24140b] mt-1 tracking-tight">
            3
          </div>
        </div>

        {/* Card 2: Package aktif */}
        <div className="bg-white rounded-none border border-[#e5e0db] p-4 shadow-none flex flex-col justify-between">
          <span className="text-xs text-neutral-500 font-medium block">
            Package aktif
          </span>
          <div className="text-2xl sm:text-3xl font-extrabold text-[#24140b] mt-1 tracking-tight">
            3
          </div>
        </div>

        {/* Card 3: Partner berlangganan */}
        <div className="bg-white rounded-none border border-[#e5e0db] p-4 shadow-none flex flex-col justify-between">
          <span className="text-xs text-neutral-500 font-medium block">
            Partner berlangganan
          </span>
          <div className="text-2xl sm:text-3xl font-extrabold text-[#24140b] mt-1 tracking-tight">
            21
          </div>
        </div>

        {/* Card 4: Pendapatan package */}
        <div className="bg-white rounded-none border border-[#e5e0db] p-4 shadow-none flex flex-col justify-between">
          <span className="text-xs text-neutral-500 font-medium block">
            Pendapatan package
          </span>
          <div className="text-2xl sm:text-3xl font-extrabold text-[#24140b] mt-1 tracking-tight">
            Rp 12,8 jt
          </div>
        </div>
      </div>

      {/* ============================================================== */}
      {/* 3. ROW 2: DAFTAR PACKAGE TABLE (KOTAK / SHARP)                  */}
      {/* ============================================================== */}
      <div className="bg-white rounded-none border border-[#e5e0db] p-4 shadow-none space-y-3.5">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-[#24140b]">
            Daftar package
          </h3>

          {/* Filter Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setIsFilterOpen(!isFilterOpen)}
              className="bg-white border border-[#e5e0db] rounded-none px-3 py-1.5 text-xs font-semibold text-neutral-700 hover:bg-[#faf7f3] transition-colors flex items-center gap-2 cursor-pointer shadow-2xs"
            >
              <span>{statusFilter}</span>
              <svg className="w-3 h-3 text-neutral-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>

            {isFilterOpen && (
              <div className="absolute right-0 mt-1 w-36 bg-white border border-[#e5e0db] rounded-none shadow-lg z-30 py-1 text-xs">
                {(["Semua status", "Aktif", "Nonaktif"] as const).map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => {
                      setStatusFilter(opt);
                      setIsFilterOpen(false);
                    }}
                    className={`w-full text-left px-3 py-1.5 font-medium transition-colors cursor-pointer ${
                      statusFilter === opt
                        ? "bg-[#faf7f3] text-[#24140b] font-bold"
                        : "text-neutral-600 hover:bg-neutral-50"
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto no-scrollbar rounded-none border border-[#e5e0db]">
          <table className="w-full text-center border-collapse text-xs">
            <thead>
              <tr className="bg-[#f5a638] text-[#24140b] font-bold text-[11px] rounded-none">
                <th className="py-2.5 px-3.5 text-center">Package</th>
                <th className="py-2.5 px-3.5 text-center">Level akses</th>
                <th className="py-2.5 px-3.5 text-center">Quota</th>
                <th className="py-2.5 px-3.5 text-center">Harga (sementara)</th>
                <th className="py-2.5 px-3.5 text-center">Partner aktif</th>
                <th className="py-2.5 px-3.5 text-center">Status</th>
                <th className="py-2.5 px-3.5 text-center">Manage</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e5e0db] font-medium text-neutral-700 bg-white">
              {filteredPackages.map((pkg) => (
                <tr key={pkg.id} className="hover:bg-[#faf7f3] transition-colors">
                  {/* Package */}
                  <td className="py-3 px-3.5">
                    <span className="font-bold text-[#24140b] block text-xs">
                      {pkg.name}
                    </span>
                    <span className="text-[10px] text-neutral-400 block mt-0.5">
                      {pkg.tagline}
                    </span>
                  </td>

                  {/* Level akses */}
                  <td className="py-3 px-3.5">
                    <span className="font-bold text-[#24140b] block text-xs">
                      {pkg.accessLevel}
                    </span>
                    <span className="text-[10px] text-neutral-400 block mt-0.5">
                      {pkg.accessLevelSubtitle}
                    </span>
                  </td>

                  {/* Quota */}
                  <td className="py-3 px-3.5 font-semibold text-[#24140b]">
                    {pkg.quota} invitation
                  </td>

                  {/* Harga (sementara) */}
                  <td className="py-3 px-3.5">
                    <span className="font-bold text-[#24140b] block text-xs">
                      {pkg.priceText}
                    </span>
                    <span className="text-[10px] text-neutral-400 block mt-0.5">
                      {pkg.pricePerUnit}
                    </span>
                  </td>

                  {/* Partner aktif */}
                  <td className="py-3 px-3.5 font-bold text-[#24140b]">
                    {pkg.activePartners}
                  </td>

                  {/* Status */}
                  <td className="py-3 px-3.5">
                    <span className="inline-flex items-center gap-1.5 text-xs text-neutral-700">
                      <span
                        className={`w-2 h-2 rounded-full ${
                          pkg.status === "Aktif" ? "bg-[#15803d]" : "bg-neutral-400"
                        }`}
                      />
                      {pkg.status}
                    </span>
                  </td>

                  {/* Manage Buttons: Detail | Edit | Arsipkan */}
                  <td className="py-3 px-3.5">
                    <div className="flex items-center justify-center gap-1.5">
                      {/* Detail Button */}
                      <Link
                        href={`/admin/packages/${pkg.id}`}
                        className="bg-white hover:bg-neutral-50 text-[#24140b] border border-[#e5e0db] rounded-none px-3 py-1 text-xs font-semibold transition-colors shadow-2xs"
                      >
                        Detail
                      </Link>

                      {/* Edit Button */}
                      <Link
                        href={`/admin/packages/${pkg.id}/edit`}
                        className="bg-white hover:bg-neutral-50 text-[#24140b] border border-[#e5e0db] rounded-none px-3 py-1 text-xs font-semibold transition-colors shadow-2xs"
                      >
                        Edit
                      </Link>

                      {/* Arsipkan Button */}
                      <button
                        type="button"
                        onClick={() => handleArchive(pkg.id)}
                        className="bg-[#24140b] hover:bg-black text-white rounded-none px-3 py-1 text-xs font-semibold transition-colors shadow-2xs cursor-pointer"
                      >
                        {pkg.status === "Aktif" ? "Arsipkan" : "Aktifkan"}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* ============================================================== */}
      {/* 4. ROW 3: TWO COLUMNS (PERBANDINGAN PACKAGE & PERUBAHAN)       */}
      {/* ============================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 sm:gap-4 items-start">
        {/* Left Card: Perbandingan package (~58% width) */}
        <div className="lg:col-span-7 bg-white rounded-none border border-[#e5e0db] p-4 shadow-none">
          <h3 className="text-sm font-bold text-[#24140b] mb-3">
            Perbandingan package
          </h3>

          <div className="overflow-x-auto no-scrollbar rounded-none border border-[#e5e0db]">
            <table className="w-full text-center border-collapse text-xs">
              <thead>
                <tr className="bg-[#f5a638] text-[#24140b] font-bold text-[11px] rounded-none">
                  <th className="py-2.5 px-3.5 text-center">Jenis Package</th>
                  <th className="py-2.5 px-3.5 text-center">Basic</th>
                  <th className="py-2.5 px-3.5 text-center">Medium</th>
                  <th className="py-2.5 px-3.5 text-center">Pro</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e5e0db] font-medium text-neutral-700 bg-white">
                {/* Quota invitation */}
                <tr className="hover:bg-[#faf7f3] transition-colors">
                  <td className="py-2.5 px-3.5 text-neutral-600 font-medium">Quota invitation</td>
                  <td className="py-2.5 px-3.5 font-bold text-[#24140b]">10</td>
                  <td className="py-2.5 px-3.5 font-bold text-[#24140b]">15</td>
                  <td className="py-2.5 px-3.5 font-bold text-[#24140b]">20</td>
                </tr>

                {/* Harga (sementara) */}
                <tr className="hover:bg-[#faf7f3] transition-colors">
                  <td className="py-2.5 px-3.5 text-neutral-600 font-medium">Harga (sementara)</td>
                  <td className="py-2.5 px-3.5 font-bold text-[#24140b]">Rp 150.000</td>
                  <td className="py-2.5 px-3.5 font-bold text-[#24140b]">Rp 250.000</td>
                  <td className="py-2.5 px-3.5 font-bold text-[#24140b]">Rp 500.000</td>
                </tr>

                {/* Harga per undangan */}
                <tr className="hover:bg-[#faf7f3] transition-colors">
                  <td className="py-2.5 px-3.5 text-neutral-600 font-medium">Harga per undangan</td>
                  <td className="py-2.5 px-3.5 font-bold text-[#24140b]">Rp 15.000</td>
                  <td className="py-2.5 px-3.5 font-bold text-[#24140b]">Rp 16.700</td>
                  <td className="py-2.5 px-3.5 font-bold text-[#24140b]">Rp 25.000</td>
                </tr>

                {/* Level akses template */}
                <tr className="hover:bg-[#faf7f3] transition-colors">
                  <td className="py-2.5 px-3.5 text-neutral-600 font-medium">Level akses template</td>
                  <td className="py-2.5 px-3.5 font-bold text-[#24140b]">Level 1</td>
                  <td className="py-2.5 px-3.5 font-bold text-[#24140b]">Level 2</td>
                  <td className="py-2.5 px-3.5 font-bold text-[#24140b]">Level 3</td>
                </tr>

                {/* Template Level 1 */}
                <tr className="hover:bg-[#faf7f3] transition-colors">
                  <td className="py-2.5 px-3.5 text-neutral-600 font-medium">Template Level 1</td>
                  <td className="py-2.5 px-3.5">
                    <span className="inline-flex items-center justify-center w-4 h-4 bg-[#24140b] text-white rounded-none text-[10px] font-bold">
                      ✓
                    </span>
                  </td>
                  <td className="py-2.5 px-3.5">
                    <span className="inline-flex items-center justify-center w-4 h-4 bg-[#24140b] text-white rounded-none text-[10px] font-bold">
                      ✓
                    </span>
                  </td>
                  <td className="py-2.5 px-3.5">
                    <span className="inline-flex items-center justify-center w-4 h-4 bg-[#24140b] text-white rounded-none text-[10px] font-bold">
                      ✓
                    </span>
                  </td>
                </tr>

                {/* Template Level 2 */}
                <tr className="hover:bg-[#faf7f3] transition-colors">
                  <td className="py-2.5 px-3.5 text-neutral-600 font-medium">Template Level 2</td>
                  <td className="py-2.5 px-3.5 text-neutral-400 font-normal">Terkunci</td>
                  <td className="py-2.5 px-3.5">
                    <span className="inline-flex items-center justify-center w-4 h-4 bg-[#24140b] text-white rounded-none text-[10px] font-bold">
                      ✓
                    </span>
                  </td>
                  <td className="py-2.5 px-3.5">
                    <span className="inline-flex items-center justify-center w-4 h-4 bg-[#24140b] text-white rounded-none text-[10px] font-bold">
                      ✓
                    </span>
                  </td>
                </tr>

                {/* Template Level 3 */}
                <tr className="hover:bg-[#faf7f3] transition-colors">
                  <td className="py-2.5 px-3.5 text-neutral-600 font-medium">Template Level 3</td>
                  <td className="py-2.5 px-3.5 text-neutral-400 font-normal">Terkunci</td>
                  <td className="py-2.5 px-3.5 text-neutral-400 font-normal">Terkunci</td>
                  <td className="py-2.5 px-3.5">
                    <span className="inline-flex items-center justify-center w-4 h-4 bg-[#24140b] text-white rounded-none text-[10px] font-bold">
                      ✓
                    </span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Card: Perubahan terbaru (~42% width) */}
        <div className="lg:col-span-5 bg-white rounded-none border border-[#e5e0db] p-4 shadow-none">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold text-[#24140b]">
              Perubahan terbaru
            </h3>
            <span className="text-xs text-neutral-400 font-medium hover:text-neutral-700 transition-colors cursor-pointer">
              Lihat semua
            </span>
          </div>

          <div className="space-y-3.5 text-xs">
            {RECENT_PACKAGE_CHANGES.map((item, idx) => (
              <div key={idx} className="flex items-start gap-2.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#f5a638]/40 border border-[#f5a638] shrink-0 mt-0.5" />
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-[#24140b] leading-snug">
                    {item.title}
                  </p>
                  <span className="text-[10px] text-neutral-400 block mt-0.5">
                    {item.time}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ============================================================== */}
      {/* 5. MODAL TAMBAH PACKAGE                                         */}
      {/* ============================================================== */}
      {isAddModalOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-[1px] animate-fadeIn">
          <div className="bg-white rounded-none border border-[#e5e0db] max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#e5e0db] pb-3">
              <h3 className="text-base font-bold text-[#24140b]">
                Tambah Package Baru
              </h3>
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                className="text-neutral-400 hover:text-neutral-800 text-sm cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddPackage} className="space-y-3.5">
              <div>
                <label className="text-xs font-bold text-[#24140b] block mb-1">
                  Nama Package
                </label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Package Enterprise"
                  value={newPkgName}
                  onChange={(e) => setNewPkgName(e.target.value)}
                  className="w-full border border-[#e5e0db] rounded-none px-3 py-2 text-xs text-[#24140b] focus:outline-none focus:border-[#f5a638]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-[#24140b] block mb-1">
                    Quota Invitation
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={newPkgQuota}
                    onChange={(e) => setNewPkgQuota(Number(e.target.value))}
                    className="w-full border border-[#e5e0db] rounded-none px-3 py-2 text-xs text-[#24140b] focus:outline-none focus:border-[#f5a638]"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-[#24140b] block mb-1">
                    Harga (IDR)
                  </label>
                  <input
                    type="text"
                    value={newPkgPrice}
                    onChange={(e) => setNewPkgPrice(e.target.value)}
                    className="w-full border border-[#e5e0db] rounded-none px-3 py-2 text-xs text-[#24140b] focus:outline-none focus:border-[#f5a638]"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-[#e5e0db]">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="bg-white hover:bg-neutral-50 border border-[#e5e0db] text-[#24140b] font-bold text-xs px-4 py-2 rounded-none cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="bg-[#f5a638] hover:bg-[#e09228] text-[#24140b] font-bold text-xs px-4 py-2 rounded-none border border-[#e09228] cursor-pointer"
                >
                  Simpan Package
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
