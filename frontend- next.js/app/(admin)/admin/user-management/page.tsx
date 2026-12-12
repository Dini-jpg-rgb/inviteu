"use client";

import React, { useState, useEffect, useMemo, useCallback } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { showAppToast } from "@/components/ui/GlobalToast";
import {
  AdminTransactionDTO,
  BackendUserDTO,
  appendAdminUserAudit,
  createAdminUserApi,
  formatDateID,
  formatIDR,
  getInitials,
  listAdminTransactionsApi,
  listAdminUsersApi,
  mapAdminApiError,
  updateAdminUserStatusApi,
} from "@/lib/admin-api";
import type { UserRole, UserStatus } from "./data";

interface MappedAdminUser {
  id: number;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  rawRole: string;
  status: UserStatus;
  rawStatus: string;
  packageName: string;
  totalPaid: number;
  lastTxDate: string;
  initials: string;
  avatarBg: string;
}

function mapRoleLabel(role: string): UserRole {
  const lower = (role || "").toLowerCase();
  if (lower === "admin") return "Admin";
  if (lower === "designer") return "Designer";
  return "Partner";
}

function mapStatusLabel(status: string): UserStatus {
  return (status || "").toLowerCase() === "active" ? "Aktif" : "Nonaktif";
}

function mapAvatarBg(role: UserRole): string {
  if (role === "Admin") return "bg-[#24140b]";
  if (role === "Designer") return "bg-[#d97706]";
  return "bg-[#c29665]";
}

export default function AdminUserManagementPage() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState<MappedAdminUser[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<"Semua" | "Admin" | "Designer" | "Partner">("Semua");
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("Semua role");
  const [statusFilter, setStatusFilter] = useState("Semua status");
  const [packageFilter, setPackageFilter] = useState("Semua package");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Modal Tambah Akun states
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newRole, setNewRole] = useState<"Admin" | "Designer">("Designer");
  const [newName, setNewName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [newStatus, setNewStatus] = useState<UserStatus>("Aktif");
  const [isCreating, setIsCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);

  // Modal Nonaktifkan / Aktifkan states
  const [statusTargetUser, setStatusTargetUser] = useState<MappedAdminUser | null>(null);
  const [deactivateReason, setDeactivateReason] = useState("");
  const [isTogglingStatus, setIsTogglingStatus] = useState(false);

  // Top header search state
  const [topSearchQuery, setTopSearchQuery] = useState("");

  const loadUsers = useCallback(async () => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const [backendUsers, txRes] = await Promise.all([
        listAdminUsersApi(),
        listAdminTransactionsApi({ page: 1, limit: 100 }).catch(() => null),
      ]);

      // Build map of partner_id -> latest paid package & total paid from real transactions
      const txByPartner = new Map<number, AdminTransactionDTO[]>();
      if (txRes?.transactions) {
        for (const tx of txRes.transactions) {
          const list = txByPartner.get(tx.partner.id) || [];
          list.push(tx);
          txByPartner.set(tx.partner.id, list);
        }
      }

      const mapped: MappedAdminUser[] = backendUsers.map((u: BackendUserDTO) => {
        const roleLabel = mapRoleLabel(u.role);
        const statusLabel = mapStatusLabel(u.status);
        const partnerTxs = txByPartner.get(u.id) || [];
        const paidTxs = partnerTxs.filter((t) => t.status === "paid");
        const totalPaid = paidTxs.reduce((sum, t) => sum + (Number(t.total) || 0), 0);

        let pkgName = "-";
        for (const tx of paidTxs) {
          const pkgItem = (tx.items || []).find((it) => it.item_type === "package");
          if (pkgItem?.item_name) {
            pkgName = pkgItem.item_name;
            break;
          }
        }
        const latestTx = partnerTxs[0];

        return {
          id: u.id,
          name: u.name,
          email: u.email,
          phone: u.phone || "-",
          role: roleLabel,
          rawRole: (u.role || "").toLowerCase(),
          status: statusLabel,
          rawStatus: (u.status || "").toLowerCase(),
          packageName: roleLabel === "Partner" ? pkgName : "-",
          totalPaid,
          lastTxDate: latestTx ? formatDateID(latestTx.created_at) : "-",
          initials: getInitials(u.name),
          avatarBg: mapAvatarBg(roleLabel),
        };
      });

      setUsers(mapped);
    } catch (err) {
      setErrorMsg(mapAdminApiError(err, "Gagal memuat daftar pengguna dari server."));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  // Real summary counts
  const counts = useMemo(() => {
    const total = users.length;
    const admin = users.filter((u) => u.role === "Admin").length;
    const designer = users.filter((u) => u.role === "Designer").length;
    const partner = users.filter((u) => u.role === "Partner").length;
    return { total, admin, designer, partner };
  }, [users]);

  // Unique package options from real data
  const availablePackages = useMemo(() => {
    const set = new Set<string>();
    users.forEach((u) => {
      if (u.packageName && u.packageName !== "-") {
        set.add(u.packageName);
      }
    });
    return Array.from(set).sort();
  }, [users]);

  // Filtered users logic
  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      if (activeTab !== "Semua" && u.role !== activeTab) return false;
      if (roleFilter !== "Semua role" && u.role !== roleFilter) return false;
      if (statusFilter !== "Semua status" && u.status !== statusFilter) return false;
      if (packageFilter !== "Semua package" && u.packageName !== packageFilter) return false;

      const q = (searchQuery || topSearchQuery).toLowerCase().trim();
      if (q) {
        const matchName = u.name.toLowerCase().includes(q);
        const matchEmail = u.email.toLowerCase().includes(q);
        const matchPhone = u.phone.toLowerCase().includes(q);
        if (!matchName && !matchEmail && !matchPhone) return false;
      }
      return true;
    });
  }, [users, activeTab, roleFilter, statusFilter, packageFilter, searchQuery, topSearchQuery]);

  useEffect(() => {
    setCurrentPage(1);
  }, [activeTab, roleFilter, statusFilter, packageFilter, searchQuery, topSearchQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredUsers.length / itemsPerPage));
  const pagedUsers = filteredUsers.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );
  const startIdx = filteredUsers.length === 0 ? 0 : (currentPage - 1) * itemsPerPage + 1;
  const endIdx = Math.min(currentPage * itemsPerPage, filteredUsers.length);

  // Handle Create Account -> POST /api/v1/admin/users
  const handleCreateAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreateError(null);

    const cleanName = newName.trim();
    const cleanEmail = newEmail.trim().toLowerCase();
    if (!cleanName || !cleanEmail || !newPassword) {
      setCreateError("Nama, email, dan password wajib diisi.");
      return;
    }
    if (newPassword.length < 8) {
      setCreateError("Password wajib minimal 8 karakter sesuai ketentuan backend.");
      return;
    }

    setIsCreating(true);
    try {
      const created = await createAdminUserApi({
        name: cleanName,
        email: cleanEmail,
        password: newPassword,
        phone: newPhone.trim(),
        role: newRole === "Admin" ? "admin" : "designer",
      });

      if (newStatus === "Nonaktif") {
        await updateAdminUserStatusApi(created.id, "inactive");
      }

      const actorName = currentUser?.name || "Admin InviteU";
      appendAdminUserAudit(created.id, {
        isCreation: true,
        change: `Akun dibuat (Role ${newRole})`,
        actor: actorName,
        activityTitle: `Akun ${newRole} dibuat oleh ${actorName}`,
      });
      if (newStatus === "Nonaktif") {
        appendAdminUserAudit(created.id, {
          change: "Akun dinonaktifkan saat pembuatan",
          actor: actorName,
          activityTitle: `Akun diset Nonaktif oleh ${actorName}`,
        });
      }

      showAppToast({
        title: `Akun ${newRole} "${created.name}" berhasil dibuat`,
        subtitle: `${created.email} · tersimpan di database`,
        variant: "success",
      });

      setIsAddModalOpen(false);
      setNewName("");
      setNewEmail("");
      setNewPhone("");
      setNewPassword("");
      setNewStatus("Aktif");
      setShowNewPassword(false);
      await loadUsers();
    } catch (err) {
      setCreateError(mapAdminApiError(err, "Gagal membuat akun baru."));
    } finally {
      setIsCreating(false);
    }
  };

  // Handle Confirm Toggle Status -> PATCH /api/v1/admin/users/:id/status
  const handleConfirmToggleStatus = async () => {
    if (!statusTargetUser) return;
    const nextBackendStatus = statusTargetUser.status === "Aktif" ? "inactive" : "active";
    const isDeactivating = nextBackendStatus === "inactive";

    setIsTogglingStatus(true);
    try {
      await updateAdminUserStatusApi(statusTargetUser.id, nextBackendStatus);
      const actorName = currentUser?.name || "Admin InviteU";
      const reasonSuffix =
        isDeactivating && deactivateReason.trim()
          ? ` (${deactivateReason.trim()})`
          : "";
      appendAdminUserAudit(statusTargetUser.id, {
        change: isDeactivating
          ? `Akun dinonaktifkan${reasonSuffix}`
          : "Akun diaktifkan",
        actor: actorName,
        activityTitle: isDeactivating
          ? `Akun dinonaktifkan oleh ${actorName}`
          : `Akun diaktifkan kembali oleh ${actorName}`,
      });
      showAppToast({
        title: isDeactivating
          ? `Akun ${statusTargetUser.name} dinonaktifkan`
          : `Akun ${statusTargetUser.name} diaktifkan kembali`,
        subtitle: `${statusTargetUser.email} · diperbarui di database`,
        variant: isDeactivating ? "warning" : "success",
      });
      setStatusTargetUser(null);
      setDeactivateReason("");
      await loadUsers();
    } catch (err) {
      showAppToast({
        title: "Gagal mengubah status akun",
        subtitle: mapAdminApiError(err, "Operasi tidak diizinkan oleh server."),
        variant: "danger",
      });
    } finally {
      setIsTogglingStatus(false);
    }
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
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setCreateError(null);
              setIsAddModalOpen(true);
            }}
            className="bg-[#f5a638] hover:bg-[#e09228] text-[#24140b] text-xs font-bold px-4 py-2 rounded-none border border-[#e09228] transition-colors shadow-2xs flex items-center gap-1.5 cursor-pointer"
          >
            <span>+</span>
            <span>Tambah Akun</span>
          </button>
        </div>
      </div>

      {/* Error Banner */}
      {errorMsg && (
        <div className="bg-rose-50 border border-rose-200 text-rose-800 px-4 py-3 rounded-none text-xs flex items-center justify-between">
          <span className="font-semibold">{errorMsg}</span>
          <button
            type="button"
            onClick={loadUsers}
            className="underline font-bold ml-4 cursor-pointer"
          >
            Coba Lagi
          </button>
        </div>
      )}

      {/* ============================================================== */}
      {/* 2. ROW 1: 4 METRIC SUMMARY CARDS (KOTAK / SHARP)               */}
      {/* ============================================================== */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="bg-white rounded-none border border-[#e5e0db] p-4 shadow-none flex flex-col justify-between">
          <span className="text-xs text-neutral-500 font-medium block">Total pengguna</span>
          <div className="text-2xl sm:text-3xl font-extrabold text-[#24140b] mt-1 tracking-tight">
            {isLoading && users.length === 0 ? "…" : counts.total}
          </div>
        </div>

        <div className="bg-white rounded-none border border-[#e5e0db] p-4 shadow-none flex flex-col justify-between">
          <span className="text-xs text-neutral-500 font-medium block">Admin</span>
          <div className="text-2xl sm:text-3xl font-extrabold text-[#24140b] mt-1 tracking-tight">
            {isLoading && users.length === 0 ? "…" : counts.admin}
          </div>
        </div>

        <div className="bg-white rounded-none border border-[#e5e0db] p-4 shadow-none flex flex-col justify-between">
          <span className="text-xs text-neutral-500 font-medium block">Designer</span>
          <div className="text-2xl sm:text-3xl font-extrabold text-[#24140b] mt-1 tracking-tight">
            {isLoading && users.length === 0 ? "…" : counts.designer}
          </div>
        </div>

        <div className="bg-white rounded-none border border-[#e5e0db] p-4 shadow-none flex flex-col justify-between">
          <span className="text-xs text-neutral-500 font-medium block">Partner</span>
          <div className="text-2xl sm:text-3xl font-extrabold text-[#24140b] mt-1 tracking-tight">
            {isLoading && users.length === 0 ? "…" : counts.partner}
          </div>
        </div>
      </div>

      {/* ============================================================== */}
      {/* 3. ROW 2: USER LIST CARD WITH TABS & FILTERS                   */}
      {/* ============================================================== */}
      <div className="bg-white rounded-none border border-[#e5e0db] p-4 shadow-none space-y-3.5">
        {/* Role Tabs on Top Left */}
        <div className="flex items-center gap-6 border-b border-[#e5e0db] pb-1 text-xs overflow-x-auto">
          {(
            [
              { key: "Semua", label: `Semua (${counts.total})` },
              { key: "Admin", label: `Admin (${counts.admin})` },
              { key: "Designer", label: `Designer (${counts.designer})` },
              { key: "Partner", label: `Partner (${counts.partner})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`pb-2 font-semibold transition-colors relative cursor-pointer whitespace-nowrap ${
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

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full bg-white border border-[#e5e0db] rounded-none px-3 py-1.5 text-xs font-medium text-neutral-700 focus:outline-none focus:border-[#f5a638] shadow-2xs cursor-pointer"
          >
            <option value="Semua status">Semua status</option>
            <option value="Aktif">Aktif</option>
            <option value="Nonaktif">Nonaktif</option>
          </select>

          <select
            value={packageFilter}
            onChange={(e) => setPackageFilter(e.target.value)}
            className="w-full bg-white border border-[#e5e0db] rounded-none px-3 py-1.5 text-xs font-medium text-neutral-700 focus:outline-none focus:border-[#f5a638] shadow-2xs cursor-pointer"
          >
            <option value="Semua package">Semua package</option>
            {availablePackages.map((pkg) => (
              <option key={pkg} value={pkg}>
                {pkg}
              </option>
            ))}
          </select>
        </div>

        {/* Table Container */}
        <div className="overflow-x-auto no-scrollbar rounded-none border border-[#e5e0db]">
          <table className="w-full text-center border-collapse text-xs">
            <thead>
              <tr className="bg-[#f5a638] text-[#24140b] font-bold text-[11px] rounded-none">
                <th className="py-2.5 px-3.5 text-left">Pengguna</th>
                <th className="py-2.5 px-3.5 text-center">Role</th>
                <th className="py-2.5 px-3.5 text-center">No. Telepon</th>
                <th className="py-2.5 px-3.5 text-center">Package</th>
                <th className="py-2.5 px-3.5 text-center">Total Bayar</th>
                <th className="py-2.5 px-3.5 text-center">Status</th>
                <th className="py-2.5 px-3.5 text-center">Manage</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e5e0db] font-medium text-neutral-700 bg-white">
              {isLoading ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-neutral-400">
                    Memuat data pengguna dari server...
                  </td>
                </tr>
              ) : pagedUsers.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-neutral-400">
                    Tidak ada pengguna yang cocok dengan filter pencarian.
                  </td>
                </tr>
              ) : (
                pagedUsers.map((u) => {
                  const isNonaktif = u.status === "Nonaktif";
                  const isSelf = Boolean(currentUser && String(currentUser.id) === String(u.id));

                  return (
                    <tr key={u.id} className="hover:bg-[#faf7f3] transition-colors">
                      {/* Pengguna */}
                      <td className="py-3 px-3.5 text-left">
                        <div className="inline-flex items-center gap-2.5 text-left">
                          <div
                            className={`w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold text-white shrink-0 ${u.avatarBg}`}
                          >
                            {u.initials}
                          </div>
                          <div className="min-w-0">
                            <span className="font-bold text-[#24140b] block text-xs truncate">
                              {u.name}
                              {isSelf && (
                                <span className="ml-1.5 text-[9px] font-bold bg-[#fef3c7] text-[#92400e] px-1.5 py-0.5 rounded-none">
                                  Anda
                                </span>
                              )}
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

                      {/* Phone */}
                      <td className="py-3 px-3.5 text-neutral-600">{u.phone}</td>

                      {/* Package */}
                      <td className="py-3 px-3.5 text-neutral-600 font-semibold">
                        {u.packageName}
                      </td>

                      {/* Total Bayar */}
                      <td className="py-3 px-3.5 text-neutral-700 font-semibold">
                        {u.role === "Partner" ? formatIDR(u.totalPaid) : "-"}
                      </td>

                      {/* Status */}
                      <td className="py-3 px-3.5">
                        <span className="inline-flex items-center gap-1.5 text-xs text-neutral-700">
                          <span
                            className={`w-2 h-2 rounded-full ${
                              isNonaktif ? "bg-[#dc2626]" : "bg-[#15803d]"
                            }`}
                          />
                          {u.status}
                        </span>
                      </td>

                      {/* Manage Buttons */}
                      <td className="py-3 px-3.5">
                        <div className="flex items-center justify-center gap-1.5">
                          <Link
                            href={`/admin/user-management/${u.id}`}
                            className="bg-white hover:bg-neutral-50 text-[#24140b] border border-[#e5e0db] rounded-none px-3 py-1 text-xs font-semibold transition-colors shadow-2xs whitespace-nowrap"
                          >
                            Detail
                          </Link>

                          <button
                            type="button"
                            disabled={isSelf}
                            title={
                              isSelf
                                ? "Anda tidak dapat mengubah status akun Anda sendiri"
                                : undefined
                            }
                            onClick={() => {
                              if (!isSelf) setStatusTargetUser(u);
                            }}
                            className="bg-white hover:bg-neutral-50 text-[#24140b] border border-[#e5e0db] rounded-none px-2.5 py-1 text-xs font-semibold transition-colors shadow-2xs whitespace-nowrap cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed disabled:hover:bg-white"
                          >
                            {isNonaktif ? "Aktifkan" : "Nonaktifkan"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Table Footer: Pagination */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-2 text-xs">
          <span className="text-neutral-400 font-medium">
            Menampilkan {startIdx}-{endIdx} dari {filteredUsers.length} pengguna
          </span>

          <div className="flex items-center gap-1 self-end sm:self-auto">
            <button
              type="button"
              disabled={currentPage <= 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className="w-7 h-7 flex items-center justify-center border border-[#e5e0db] bg-white text-neutral-500 rounded-none hover:bg-neutral-50 disabled:opacity-50 text-xs cursor-pointer"
            >
              &lt;
            </button>
            {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((pageNum) => (
              <button
                key={pageNum}
                type="button"
                onClick={() => setCurrentPage(pageNum)}
                className={`w-7 h-7 flex items-center justify-center font-bold text-xs rounded-none border border-[#e5e0db] cursor-pointer ${
                  currentPage === pageNum
                    ? "bg-[#f5a638] text-[#24140b]"
                    : "bg-white text-neutral-700"
                }`}
              >
                {pageNum}
              </button>
            ))}
            <button
              type="button"
              disabled={currentPage >= totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              className="w-7 h-7 flex items-center justify-center border border-[#e5e0db] bg-white text-neutral-500 rounded-none hover:bg-neutral-50 disabled:opacity-50 text-xs cursor-pointer"
            >
              &gt;
            </button>
          </div>
        </div>
      </div>

      {/* ============================================================== */}
      {/* 4. MODAL TAMBAH AKUN                                           */}
      {/* ============================================================== */}
      {isAddModalOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-[1px]">
          <div className="bg-white rounded-none border border-[#e5e0db] max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#e5e0db] pb-3">
              <h3 className="text-base font-bold text-[#24140b]">Tambah akun</h3>
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                className="text-neutral-400 hover:text-neutral-800 text-sm cursor-pointer"
              >
                ✕
              </button>
            </div>

            {createError && (
              <div className="bg-rose-50 border border-rose-200 text-rose-700 px-3 py-2 text-xs font-semibold">
                {createError}
              </div>
            )}

            <form onSubmit={handleCreateAccount} className="space-y-3.5">
              {/* Role Toggle Selector */}
              <div>
                <label className="text-xs font-bold text-[#24140b] block mb-1.5">Role</label>
                <div className="grid grid-cols-2 gap-3">
                  {(["Admin", "Designer"] as const).map((roleOpt) => (
                    <button
                      key={roleOpt}
                      type="button"
                      onClick={() => setNewRole(roleOpt)}
                      className={`p-3 border rounded-none flex items-center gap-2.5 text-xs font-bold transition-all cursor-pointer ${
                        newRole === roleOpt
                          ? "bg-[#f5a638] border-[#e09228] text-[#24140b]"
                          : "bg-white border-[#e5e0db] text-neutral-700 hover:bg-neutral-50"
                      }`}
                    >
                      <span
                        className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center ${
                          newRole === roleOpt
                            ? "border-[#24140b] bg-[#24140b]"
                            : "border-neutral-300 bg-white"
                        }`}
                      >
                        {newRole === roleOpt && (
                          <span className="w-1.5 h-1.5 rounded-full bg-white" />
                        )}
                      </span>
                      <span>{roleOpt}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-[#24140b] block mb-1">Nama lengkap</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Jack Mintabae"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-full border border-[#e5e0db] rounded-none px-3 py-2 text-xs text-[#24140b] focus:outline-none focus:border-[#f5a638]"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-[#24140b] block mb-1">Email</label>
                <input
                  type="email"
                  required
                  placeholder="jack@inviteu.com"
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  className="w-full border border-[#e5e0db] rounded-none px-3 py-2 text-xs text-[#24140b] focus:outline-none focus:border-[#f5a638]"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-[#24140b] block mb-1">
                  Nomor telepon (opsional)
                </label>
                <input
                  type="text"
                  placeholder="081234567890"
                  value={newPhone}
                  onChange={(e) => setNewPhone(e.target.value)}
                  className="w-full border border-[#e5e0db] rounded-none px-3 py-2 text-xs text-[#24140b] focus:outline-none focus:border-[#f5a638]"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-[#24140b] block mb-1">Password</label>
                <div className="relative">
                  <input
                    type={showNewPassword ? "text" : "password"}
                    required
                    minLength={8}
                    placeholder="Minimal 8 karakter"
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
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={1.8}
                          d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"
                        />
                      </svg>
                    ) : (
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={1.8}
                          d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                        />
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={1.8}
                          d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                        />
                      </svg>
                    )}
                  </button>
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-[#24140b] block mb-1">Status awal</label>
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value as UserStatus)}
                  className="w-full border border-[#e5e0db] rounded-none px-3 py-2 text-xs font-medium text-[#24140b] focus:outline-none focus:border-[#f5a638] bg-white cursor-pointer"
                >
                  <option value="Aktif">Aktif</option>
                  <option value="Nonaktif">Nonaktif</option>
                </select>
              </div>

              <div className="flex justify-end gap-2.5 pt-3 border-t border-[#e5e0db]">
                <button
                  type="button"
                  disabled={isCreating}
                  onClick={() => setIsAddModalOpen(false)}
                  className="bg-white hover:bg-neutral-50 border border-[#e5e0db] text-[#24140b] font-bold text-xs px-5 py-2 rounded-none transition-colors cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isCreating}
                  className="bg-[#24140b] hover:bg-black text-white font-bold text-xs px-6 py-2 rounded-none transition-colors cursor-pointer shadow-2xs disabled:opacity-60"
                >
                  {isCreating ? "Menyimpan..." : "Buat Akun"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* 5. MODAL NONAKTIFKAN / AKTIFKAN AKUN                           */}
      {/* ============================================================== */}
      {statusTargetUser && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-[1px]">
          <div className="bg-white rounded-none border border-[#e5e0db] max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#e5e0db] pb-3">
              <h3 className="text-base font-bold text-[#24140b]">
                {statusTargetUser.status === "Aktif"
                  ? `Nonaktifkan akun ${statusTargetUser.role}?`
                  : `Aktifkan kembali akun ${statusTargetUser.role}?`}
              </h3>
              <button
                type="button"
                onClick={() => setStatusTargetUser(null)}
                className="text-neutral-400 hover:text-neutral-800 text-sm cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div>
              <span className="font-bold text-xs text-[#24140b] block">
                {statusTargetUser.name}
              </span>
              <span className="text-[11px] text-neutral-500">{statusTargetUser.email}</span>
            </div>

            <div className="space-y-2 text-xs text-neutral-600">
              {statusTargetUser.status === "Aktif" ? (
                <>
                  <div className="flex items-start gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#f5a638] shrink-0 mt-1.5" />
                    <p>Pengguna tidak dapat login sampai akun diaktifkan kembali.</p>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#f5a638] shrink-0 mt-1.5" />
                    <p>Data akun dan riwayat terkait tidak dihapus dari database.</p>
                  </div>
                </>
              ) : (
                <div className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#15803d] shrink-0 mt-1.5" />
                  <p>Akun akan langsung dapat login dan mengakses portal kembali.</p>
                </div>
              )}
            </div>

            {statusTargetUser.status === "Aktif" && (
              <div className="pt-1">
                <label className="text-xs font-bold text-[#24140b] block mb-1">
                  Alasan (opsional)
                </label>
                <input
                  type="text"
                  placeholder="Catatan internal admin"
                  value={deactivateReason}
                  onChange={(e) => setDeactivateReason(e.target.value)}
                  className="w-full border border-[#e5e0db] rounded-none px-3 py-2 text-xs text-[#24140b] placeholder:text-neutral-400 focus:outline-none focus:border-[#f5a638]"
                />
              </div>
            )}

            <div className="flex justify-end gap-2.5 pt-3 border-t border-[#e5e0db]">
              <button
                type="button"
                disabled={isTogglingStatus}
                onClick={() => setStatusTargetUser(null)}
                className="bg-white hover:bg-neutral-50 border border-[#e5e0db] text-[#24140b] font-bold text-xs px-5 py-2 rounded-none transition-colors cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={isTogglingStatus}
                onClick={handleConfirmToggleStatus}
                className={`${
                  statusTargetUser.status === "Aktif"
                    ? "bg-[#c5221f] hover:bg-[#b01e1b]"
                    : "bg-[#15803d] hover:bg-[#166534]"
                } text-white font-bold text-xs px-5 py-2 rounded-none transition-colors shadow-2xs cursor-pointer disabled:opacity-60`}
              >
                {isTogglingStatus
                  ? "Memproses..."
                  : statusTargetUser.status === "Aktif"
                  ? "Nonaktifkan"
                  : "Aktifkan"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
