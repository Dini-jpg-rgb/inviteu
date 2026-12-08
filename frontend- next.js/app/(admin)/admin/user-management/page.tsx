"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import {
  AdminUserItem,
  UserRole,
  UserStatus,
  getAdminUsers,
  addNewAdminUser,
  toggleUserStatus,
} from "./data";

export default function AdminUserManagementPage() {
  const [users, setUsers] = useState<AdminUserItem[]>([]);
  const [activeTab, setActiveTab] = useState<"Semua" | "Admin" | "Designer" | "Partner">("Semua");
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("Semua role");
  const [statusFilter, setStatusFilter] = useState("Semua status");
  const [packageFilter, setPackageFilter] = useState("Semua package");
  const [currentPage, setCurrentPage] = useState(1);

  // Modal Tambah Akun states (Gambar 2)
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newRole, setNewRole] = useState<"Admin" | "Designer">("Designer");
  const [newName, setNewName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [newStatus, setNewStatus] = useState<UserStatus>("Aktif");

  // Modal Nonaktifkan states (Gambar 1)
  const [deactivatingUser, setDeactivatingUser] = useState<AdminUserItem | null>(null);
  const [deactivateReason, setDeactivateReason] = useState("");

  // Top header search state
  const [topSearchQuery, setTopSearchQuery] = useState("");

  const loadUsers = () => {
    setUsers(getAdminUsers());
  };

  useEffect(() => {
    loadUsers();
    window.addEventListener("inviteu_admin_users_updated", loadUsers);
    return () => {
      window.removeEventListener("inviteu_admin_users_updated", loadUsers);
    };
  }, []);

  // Filtered users logic
  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      // Tab filter
      if (activeTab !== "Semua" && u.role !== activeTab) {
        return false;
      }
      // Role filter dropdown
      if (roleFilter !== "Semua role" && u.role !== roleFilter) {
        return false;
      }
      // Status filter dropdown
      if (statusFilter !== "Semua status" && u.status !== statusFilter) {
        return false;
      }
      // Package filter dropdown
      if (packageFilter !== "Semua package" && u.package !== packageFilter) {
        return false;
      }
      // Search filters (both top search and in-card search)
      const q = (searchQuery || topSearchQuery).toLowerCase().trim();
      if (q) {
        const matchName = u.name.toLowerCase().includes(q) || u.fullName.toLowerCase().includes(q);
        const matchEmail = u.email.toLowerCase().includes(q);
        if (!matchName && !matchEmail) {
          return false;
        }
      }
      return true;
    });
  }, [users, activeTab, roleFilter, statusFilter, packageFilter, searchQuery, topSearchQuery]);

  // Handle Create Account (Gambar 2)
  const handleCreateAccount = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newEmail.trim() || !newPassword.trim()) return;

    const initials = newName
      .trim()
      .split(" ")
      .map((s) => s[0])
      .join("")
      .toUpperCase()
      .slice(0, 2) || "U";

    const createdUser: AdminUserItem = {
      id: `user-${Date.now()}`,
      name: newName.trim(),
      fullName: newName.trim(),
      email: newEmail.trim(),
      password: newPassword,
      role: newRole,
      package: "-",
      lastActive: "Baru saja",
      createdAt: "Hari ini",
      status: newStatus,
      initials: initials,
      avatarBg: newRole === "Admin" ? "bg-[#24140b]" : "bg-[#d97706]",
      totalPaid: "Rp 0",
      businessProfile: {
        businessName: newName.trim(),
        personInCharge: newName.trim(),
        email: newEmail.trim(),
        phone: "-",
        city: "Indonesia",
        registeredDate: "Hari ini",
      },
      activePackage: {
        name: newRole === "Admin" ? "Admin Access" : "Designer Access",
        price: "Rp 0",
        quotaUsed: 0,
        quotaMax: 100,
        remainingText: "Akses Penuh",
        purchaseDate: "Hari ini",
        tierTemplate: "Semua Tier",
        addonText: "-",
      },
      transactions: [],
      activities: [
        { title: `Akun ${newRole} dibuat`, time: "Baru saja oleh Admin InviteU" },
      ],
    };

    addNewAdminUser(createdUser);
    setIsAddModalOpen(false);
    setNewName("");
    setNewEmail("");
    setNewPassword("");
    setShowNewPassword(false);
  };

  // Handle Confirm Deactivate (Gambar 1)
  const handleConfirmDeactivate = () => {
    if (!deactivatingUser) return;
    const newStat = deactivatingUser.status === "Aktif" ? "Nonaktif" : "Aktif";
    toggleUserStatus(deactivatingUser.id, newStat, deactivateReason);
    setDeactivatingUser(null);
    setDeactivateReason("");
  };

  return (
    <div className="space-y-4 max-w-[1400px] mx-auto select-none pb-12 text-[#24140b]">
      {/* ============================================================== */}
      {/* 1. TOP HEADER                                                  */}
      {/* ============================================================== */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 pt-0.5 pb-0.5">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#24140b] tracking-tight">
            User Management
          </h1>
          <p className="text-xs text-neutral-500 font-normal mt-1">
            Kelola akun Admin, Designer, dan Partner di satu tempat.
          </p>
        </div>

        {/* Top Right: Search, and + Tambah Akun Button */}
        <div className="flex flex-col items-end gap-2.5">
          <div className="flex items-center gap-2.5 flex-wrap justify-end">
            {/* Search Input on Top Header */}
            <div className="relative">
              <input
                type="text"
                placeholder="Cari pengguna atau email"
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

          {/* + Tambah Akun Button (Orange #f5a638 Kotak / Sharp) */}
          <button
            type="button"
            onClick={() => setIsAddModalOpen(true)}
            className="bg-[#f5a638] hover:bg-[#e09228] text-[#24140b] text-xs font-bold px-4 py-2 rounded-none border border-[#e09228] transition-colors shadow-2xs flex items-center gap-1.5 cursor-pointer"
          >
            <span>+</span>
            <span>Tambah Akun</span>
          </button>
        </div>
      </div>

      {/* ============================================================== */}
      {/* 2. ROW 1: 4 METRIC SUMMARY CARDS (KOTAK / SHARP)               */}
      {/* ============================================================== */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        {/* Total pengguna */}
        <div className="bg-white rounded-none border border-[#e5e0db] p-4 shadow-none flex flex-col justify-between">
          <span className="text-xs text-neutral-500 font-medium block">
            Total pengguna
          </span>
          <div className="text-2xl sm:text-3xl font-extrabold text-[#24140b] mt-1 tracking-tight">
            30
          </div>
        </div>

        {/* Admin */}
        <div className="bg-white rounded-none border border-[#e5e0db] p-4 shadow-none flex flex-col justify-between">
          <span className="text-xs text-neutral-500 font-medium block">
            Admin
          </span>
          <div className="text-2xl sm:text-3xl font-extrabold text-[#24140b] mt-1 tracking-tight">
            2
          </div>
        </div>

        {/* Designer */}
        <div className="bg-white rounded-none border border-[#e5e0db] p-4 shadow-none flex flex-col justify-between">
          <span className="text-xs text-neutral-500 font-medium block">
            Designer
          </span>
          <div className="text-2xl sm:text-3xl font-extrabold text-[#24140b] mt-1 tracking-tight">
            4
          </div>
        </div>

        {/* Partner */}
        <div className="bg-white rounded-none border border-[#e5e0db] p-4 shadow-none flex flex-col justify-between">
          <span className="text-xs text-neutral-500 font-medium block">
            Partner
          </span>
          <div className="text-2xl sm:text-3xl font-extrabold text-[#24140b] mt-1 tracking-tight">
            24
          </div>
        </div>
      </div>

      {/* ============================================================== */}
      {/* 3. ROW 2: USER LIST CARD WITH TABS & FILTERS                   */}
      {/* ============================================================== */}
      <div className="bg-white rounded-none border border-[#e5e0db] p-4 shadow-none space-y-3.5">
        {/* Role Tabs on Top Left */}
        <div className="flex items-center gap-6 border-b border-[#e5e0db] pb-1 text-xs">
          {(
            [
              { key: "Semua", label: "Semua (29)" },
              { key: "Admin", label: "Admin (2)" },
              { key: "Designer", label: "Designer (4)" },
              { key: "Partner", label: "Partner (23)" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`pb-2 font-semibold transition-colors relative cursor-pointer ${
                activeTab === tab.key
                  ? "text-[#24140b] font-bold"
                  : "text-neutral-400 hover:text-neutral-700"
              }`}
            >
              {tab.label}
              {activeTab === tab.key && (
                <span className="absolute bottom-0 inset-x-0 h-0.5 bg-[#24140b]" />
              )}
            </button>
          ))}
        </div>

        {/* 3 Filters Row */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
          {/* Dropdown: Semua role */}
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="w-full bg-white border border-[#e5e0db] rounded-none px-3 py-1.5 text-xs font-medium text-neutral-700 focus:outline-none focus:border-[#f5a638] shadow-2xs cursor-pointer"
          >
            <option value="Semua role">Semua role</option>
            <option value="Admin">Admin</option>
            <option value="Designer">Designer</option>
            <option value="Partner">Partner</option>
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
            <option value="Menunggu verifikasi">Menunggu verifikasi</option>
          </select>

          {/* Dropdown: Semua package */}
          <select
            value={packageFilter}
            onChange={(e) => setPackageFilter(e.target.value)}
            className="w-full bg-white border border-[#e5e0db] rounded-none px-3 py-1.5 text-xs font-medium text-neutral-700 focus:outline-none focus:border-[#f5a638] shadow-2xs cursor-pointer"
          >
            <option value="Semua package">Semua package</option>
            <option value="Pro">Pro</option>
            <option value="Medium">Medium</option>
            <option value="Basic">Basic</option>
          </select>
        </div>

        {/* Table Container */}
        <div className="overflow-x-auto no-scrollbar rounded-none border border-[#e5e0db]">
          <table className="w-full text-center border-collapse text-xs">
            <thead>
              <tr className="bg-[#f5a638] text-[#24140b] font-bold text-[11px] rounded-none">
                <th className="py-2.5 px-3.5 text-center">Pengguna</th>
                <th className="py-2.5 px-3.5 text-center">Role</th>
                <th className="py-2.5 px-3.5 text-center">Package</th>
                <th className="py-2.5 px-3.5 text-center">Aktivitas terakhir</th>
                <th className="py-2.5 px-3.5 text-center">Terdaftar</th>
                <th className="py-2.5 px-3.5 text-center">Status</th>
                <th className="py-2.5 px-3.5 text-center">Manage</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e5e0db] font-medium text-neutral-700 bg-white">
              {filteredUsers.slice((currentPage - 1) * 10, currentPage * 10).map((u) => {
                const isNonaktif = u.status === "Nonaktif";
                const isPending = u.status === "Menunggu verifikasi";

                return (
                  <tr key={u.id} className="hover:bg-[#faf7f3] transition-colors">
                    {/* Pengguna (Avatar circle + Name & Email) */}
                    <td className="py-3 px-3.5">
                      <div className="inline-flex items-center gap-2.5 text-left">
                        <div
                          className={`w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold text-white shrink-0 ${
                            u.avatarBg || "bg-[#c29665]"
                          }`}
                        >
                          {u.initials}
                        </div>
                        <div className="min-w-0">
                          <span className="font-bold text-[#24140b] block text-xs truncate">
                            {u.name}
                          </span>
                          <span className="text-[10px] text-neutral-400 block truncate">
                            {u.email}
                          </span>
                        </div>
                      </div>
                    </td>

                    {/* Role Badge */}
                    <td className="py-3 px-3.5">
                      {u.role === "Admin" ? (
                        <span className="bg-[#24140b] text-white text-[10px] font-bold px-2.5 py-0.5 rounded-full inline-block">
                          Admin
                        </span>
                      ) : u.role === "Designer" ? (
                        <span className="bg-[#f5a638] text-[#24140b] text-[10px] font-bold px-2.5 py-0.5 rounded-full inline-block">
                          Designer
                        </span>
                      ) : (
                        <span className="bg-[#fef3c7] text-[#92400e] border border-[#fde68a] text-[10px] font-bold px-2.5 py-0.5 rounded-full inline-block">
                          Partner
                        </span>
                      )}
                    </td>

                    {/* Package */}
                    <td className="py-3 px-3.5 text-neutral-600 font-semibold">
                      {u.package}
                    </td>

                    {/* Aktivitas terakhir */}
                    <td className="py-3 px-3.5">
                      <span className="text-neutral-700 block">{u.lastActive}</span>
                      {u.lastActiveSubtitle && (
                        <span className="text-[9px] text-neutral-400 block mt-0.5">
                          {u.lastActiveSubtitle}
                        </span>
                      )}
                    </td>

                    {/* Terdaftar */}
                    <td className="py-3 px-3.5 text-neutral-500">
                      {u.createdAt}
                    </td>

                    {/* Status */}
                    <td className="py-3 px-3.5">
                      <span className="inline-flex items-center gap-1.5 text-xs text-neutral-700">
                        <span
                          className={`w-2 h-2 rounded-full ${
                            isNonaktif
                              ? "bg-[#dc2626]"
                              : isPending
                              ? "bg-[#f59e0b]"
                              : "bg-[#15803d]"
                          }`}
                        />
                        {u.status}
                      </span>
                    </td>

                    {/* Manage Buttons: Detail | Nonaktifkan */}
                    <td className="py-3 px-3.5">
                      <div className="flex items-center justify-center gap-1.5">
                        {/* Detail Button */}
                        <Link
                          href={`/admin/user-management/${u.id}`}
                          className="bg-white hover:bg-neutral-50 text-[#24140b] border border-[#e5e0db] rounded-none px-3 py-1 text-xs font-semibold transition-colors shadow-2xs"
                        >
                          Detail
                        </Link>

                        {/* Nonaktifkan Button (Only shown if status !== Nonaktif and status !== Menunggu verifikasi) */}
                        {!isNonaktif && !isPending && (
                          <button
                            type="button"
                            onClick={() => setDeactivatingUser(u)}
                            className="bg-white hover:bg-neutral-50 text-[#24140b] border border-[#e5e0db] rounded-none px-2.5 py-1 text-xs font-semibold transition-colors shadow-2xs cursor-pointer"
                          >
                            Nonaktifkan
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Table Footer: Pagination */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-2 text-xs">
          <span className="text-neutral-400 font-medium">
            Menampilkan 1-{Math.min(10, filteredUsers.length)} dari 30
          </span>

          <div className="flex items-center gap-1 self-end sm:self-auto">
            <button
              type="button"
              disabled={currentPage <= 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className="w-7 h-7 flex items-center justify-center border border-[#e5e0db] bg-white text-neutral-500 rounded-none hover:bg-neutral-50 disabled:opacity-50 text-xs"
            >
              &lt;
            </button>
            <button
              type="button"
              onClick={() => setCurrentPage(1)}
              className={`w-7 h-7 flex items-center justify-center font-bold text-xs rounded-none border border-[#e5e0db] ${
                currentPage === 1 ? "bg-[#f5a638] text-[#24140b]" : "bg-white text-neutral-700"
              }`}
            >
              1
            </button>
            <button
              type="button"
              onClick={() => setCurrentPage(2)}
              className={`w-7 h-7 flex items-center justify-center font-bold text-xs rounded-none border border-[#e5e0db] ${
                currentPage === 2 ? "bg-[#f5a638] text-[#24140b]" : "bg-white text-neutral-700"
              }`}
            >
              2
            </button>
            <button
              type="button"
              onClick={() => setCurrentPage(3)}
              className={`w-7 h-7 flex items-center justify-center font-bold text-xs rounded-none border border-[#e5e0db] ${
                currentPage === 3 ? "bg-[#f5a638] text-[#24140b]" : "bg-white text-neutral-700"
              }`}
            >
              3
            </button>
            <button
              type="button"
              disabled={currentPage >= 3}
              onClick={() => setCurrentPage((p) => Math.min(3, p + 1))}
              className="w-7 h-7 flex items-center justify-center border border-[#e5e0db] bg-white text-neutral-500 rounded-none hover:bg-neutral-50 disabled:opacity-50 text-xs"
            >
              &gt;
            </button>
          </div>
        </div>
      </div>

      {/* ============================================================== */}
      {/* 4. MODAL TAMBAH AKUN (GAMBAR 2)                                 */}
      {/* ============================================================== */}
      {isAddModalOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-[1px] animate-fadeIn">
          <div className="bg-white rounded-none border border-[#e5e0db] max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#e5e0db] pb-3">
              <h3 className="text-base font-bold text-[#24140b]">
                Tambah akun
              </h3>
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                className="text-neutral-400 hover:text-neutral-800 text-sm cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateAccount} className="space-y-4">
              {/* Role Toggle Selector */}
              <div>
                <label className="text-xs font-bold text-[#24140b] block mb-1.5">
                  Role
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setNewRole("Admin")}
                    className={`p-3 border rounded-none flex items-center gap-2.5 text-xs font-bold transition-all cursor-pointer ${
                      newRole === "Admin"
                        ? "bg-[#f5a638] border-[#e09228] text-[#24140b]"
                        : "bg-white border-[#e5e0db] text-neutral-700 hover:bg-neutral-50"
                    }`}
                  >
                    <span
                      className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center ${
                        newRole === "Admin"
                          ? "border-[#24140b] bg-[#24140b]"
                          : "border-neutral-300 bg-white"
                      }`}
                    >
                      {newRole === "Admin" && (
                        <span className="w-1.5 h-1.5 rounded-full bg-white" />
                      )}
                    </span>
                    <span>Admin</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setNewRole("Designer")}
                    className={`p-3 border rounded-none flex items-center gap-2.5 text-xs font-bold transition-all cursor-pointer ${
                      newRole === "Designer"
                        ? "bg-[#f5a638] border-[#e09228] text-[#24140b]"
                        : "bg-white border-[#e5e0db] text-neutral-700 hover:bg-neutral-50"
                    }`}
                  >
                    <span
                      className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center ${
                        newRole === "Designer"
                          ? "border-[#24140b] bg-[#24140b]"
                          : "border-neutral-300 bg-white"
                      }`}
                    >
                      {newRole === "Designer" && (
                        <span className="w-1.5 h-1.5 rounded-full bg-white" />
                      )}
                    </span>
                    <span>Designer</span>
                  </button>
                </div>
              </div>

              {/* Nama lengkap */}
              <div>
                <label className="text-xs font-bold text-[#24140b] block mb-1">
                  Nama lengkap
                </label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Jack Mintabae"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-full border border-[#e5e0db] rounded-none px-3 py-2 text-xs text-[#24140b] focus:outline-none focus:border-[#f5a638]"
                />
              </div>

              {/* Email */}
              <div>
                <label className="text-xs font-bold text-[#24140b] block mb-1">
                  Email
                </label>
                <input
                  type="email"
                  required
                  placeholder="jack@inviteu.id"
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  className="w-full border border-[#e5e0db] rounded-none px-3 py-2 text-xs text-[#24140b] focus:outline-none focus:border-[#f5a638]"
                />
              </div>

              {/* Password */}
              <div>
                <label className="text-xs font-bold text-[#24140b] block mb-1">
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showNewPassword ? "text" : "password"}
                    required
                    minLength={6}
                    placeholder="Minimal 6 karakter"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full border border-[#e5e0db] rounded-none pl-3 pr-9 py-2 text-xs text-[#24140b] focus:outline-none focus:border-[#f5a638]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword((prev) => !prev)}
                    aria-label={showNewPassword ? "Sembunyikan password" : "Tampilkan password"}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-[#24140b] cursor-pointer"
                  >
                    {showNewPassword ? (
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                      </svg>
                    ) : (
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                      </svg>
                    )}
                  </button>
                </div>
              </div>

              {/* Status awal */}
              <div>
                <label className="text-xs font-bold text-[#24140b] block mb-1">
                  Status awal
                </label>
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value as UserStatus)}
                  className="w-full border border-[#e5e0db] rounded-none px-3 py-2 text-xs font-medium text-[#24140b] focus:outline-none focus:border-[#f5a638] bg-white cursor-pointer"
                >
                  <option value="Aktif">Aktif</option>
                  <option value="Nonaktif">Nonaktif</option>
                </select>
              </div>

              {/* Action Buttons */}
              <div className="flex justify-end gap-2.5 pt-3 border-t border-[#e5e0db]">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="bg-white hover:bg-neutral-50 border border-[#e5e0db] text-[#24140b] font-bold text-xs px-5 py-2 rounded-none transition-colors cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="bg-[#24140b] hover:bg-black text-white font-bold text-xs px-6 py-2 rounded-none transition-colors cursor-pointer shadow-2xs"
                >
                  Buat Akun
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* 5. MODAL NONAKTIFKAN AKUN PARTNER (GAMBAR 1)                    */}
      {/* ============================================================== */}
      {deactivatingUser && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-[1px] animate-fadeIn">
          <div className="bg-white rounded-none border border-[#e5e0db] max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#e5e0db] pb-3">
              <h3 className="text-base font-bold text-[#24140b]">
                Nonaktifkan akun Partner?
              </h3>
              <button
                type="button"
                onClick={() => setDeactivatingUser(null)}
                className="text-neutral-400 hover:text-neutral-800 text-sm cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Target Partner Name */}
            <div>
              <span className="font-bold text-xs text-[#24140b] block">
                {deactivatingUser.businessProfile?.businessName || deactivatingUser.fullName}
              </span>
            </div>

            {/* Bullet Points */}
            <div className="space-y-2 text-xs text-neutral-600">
              <div className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#f5a638] shrink-0 mt-1.5" />
                <p>Partner tidak dapat login sampai akun diaktifkan kembali.</p>
              </div>
              <div className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#f5a638] shrink-0 mt-1.5" />
                <p>Data akun, package, dan transaksi tidak dihapus.</p>
              </div>
              <div className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#f5a638] shrink-0 mt-1.5" />
                <p>Invitation yang sudah published mengikuti masa aktifnya.</p>
              </div>
            </div>

            {/* Alasan (opsional) */}
            <div className="pt-1">
              <label className="text-xs font-bold text-[#24140b] block mb-1">
                Alasan (opsional)
              </label>
              <input
                type="text"
                placeholder="Contoh: permintaan dari Partner"
                value={deactivateReason}
                onChange={(e) => setDeactivateReason(e.target.value)}
                className="w-full border border-[#e5e0db] rounded-none px-3 py-2 text-xs text-[#24140b] placeholder:text-neutral-400 focus:outline-none focus:border-[#f5a638]"
              />
            </div>

            {/* Footer Buttons */}
            <div className="flex justify-end gap-2.5 pt-3 border-t border-[#e5e0db]">
              <button
                type="button"
                onClick={() => setDeactivatingUser(null)}
                className="bg-white hover:bg-neutral-50 border border-[#e5e0db] text-[#24140b] font-bold text-xs px-5 py-2 rounded-none transition-colors cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleConfirmDeactivate}
                className="bg-[#c5221f] hover:bg-[#b01e1b] text-white font-bold text-xs px-5 py-2 rounded-none transition-colors shadow-2xs cursor-pointer"
              >
                Nonaktifkan
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
