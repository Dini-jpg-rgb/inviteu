"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { showAppToast } from "@/components/ui/GlobalToast";
import {
  AdminTransactionDTO,
  BackendUserDTO,
  formatDateID,
  formatDateTimeID,
  formatIDR,
  getAdminUserByIdApi,
  listAdminTransactionsApi,
  mapAdminApiError,
  updateAdminUserApi,
  updateAdminUserStatusApi,
} from "@/lib/admin-api";

function mapRoleLabel(role: string): "Admin" | "Designer" | "Partner" {
  const lower = (role || "").toLowerCase();
  if (lower === "admin") return "Admin";
  if (lower === "designer") return "Designer";
  return "Partner";
}

function mapTxStatus(status: string): { label: string; dot: string } {
  switch ((status || "").toLowerCase()) {
    case "paid":
      return { label: "Berhasil", dot: "bg-[#15803d]" };
    case "pending":
      return { label: "Pending", dot: "bg-[#f59e0b]" };
    default:
      return { label: "Gagal", dot: "bg-[#dc2626]" };
  }
}

export default function AdminUserDetailPage() {
  const { user: currentUser } = useAuth();
  const params = useParams();
  const rawId = (params?.id as string) || "";

  const [userDetail, setUserDetail] = useState<BackendUserDTO | null>(null);
  const [userTransactions, setUserTransactions] = useState<AdminTransactionDTO[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [isStatusModalOpen, setIsStatusModalOpen] = useState(false);
  const [deactivateReason, setDeactivateReason] = useState("");
  const [isSubmittingStatus, setIsSubmittingStatus] = useState(false);

  // Inline edit modal for Admin/Designer (PATCH /admin/users/:id)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editName, setEditName] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [isSavingEdit, setIsSavingEdit] = useState(false);

  const loadUserDetail = useCallback(async () => {
    if (!rawId) return;
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const [u, txRes] = await Promise.all([
        getAdminUserByIdApi(rawId),
        listAdminTransactionsApi({ page: 1, limit: 100 }).catch(() => null),
      ]);
      setUserDetail(u);
      setEditName(u.name || "");
      setEditPhone(u.phone || "");

      if (txRes?.transactions) {
        setUserTransactions(txRes.transactions.filter((t) => t.partner.id === u.id));
      } else {
        setUserTransactions([]);
      }
    } catch (err) {
      setErrorMsg(mapAdminApiError(err, "Gagal memuat detail pengguna dari server."));
    } finally {
      setIsLoading(false);
    }
  }, [rawId]);

  useEffect(() => {
    loadUserDetail();
  }, [loadUserDetail]);

  if (isLoading) {
    return (
      <div className="p-8 text-center text-xs text-neutral-500">
        Memuat detail pengguna dari database...
      </div>
    );
  }

  if (errorMsg || !userDetail) {
    return (
      <div className="max-w-xl mx-auto mt-10 bg-white border border-[#e5e0db] rounded-none p-6 text-center space-y-3">
        <p className="text-sm font-bold text-[#24140b]">Pengguna tidak ditemukan</p>
        <p className="text-xs text-neutral-500">{errorMsg || "ID pengguna tidak valid."}</p>
        <Link
          href="/admin/user-management"
          className="inline-block bg-[#24140b] text-white text-xs font-bold px-4 py-2 rounded-none"
        >
          Kembali ke User Management
        </Link>
      </div>
    );
  }

  const roleLabel = mapRoleLabel(userDetail.role);
  const isActive = (userDetail.status || "").toLowerCase() === "active";
  const isSelf = currentUser && String(currentUser.id) === String(userDetail.id);
  const canManageAccount = !isSelf && (roleLabel === "Admin" || roleLabel === "Designer");

  const paidTxs = userTransactions.filter((t) => t.status === "paid");
  const totalPaid = paidTxs.reduce((sum, t) => sum + (Number(t.total) || 0), 0);

  let latestPackageName = "-";
  let latestPackagePrice = "-";
  let latestPackageDate = "-";
  for (const tx of paidTxs) {
    const pkgItem = (tx.items || []).find((it) => it.item_type === "package");
    if (pkgItem) {
      latestPackageName = pkgItem.item_name;
      latestPackagePrice = formatIDR(pkgItem.subtotal);
      latestPackageDate = formatDateID(tx.payment?.paid_at || tx.created_at);
      break;
    }
  }
  const addonCount = paidTxs.reduce(
    (cnt, tx) => cnt + (tx.items || []).filter((it) => it.item_type === "addon").length,
    0
  );

  const handleConfirmToggleStatus = async () => {
    const nextStatus = isActive ? "inactive" : "active";
    setIsSubmittingStatus(true);
    try {
      const updated = await updateAdminUserStatusApi(userDetail.id, nextStatus);
      setUserDetail(updated);
      showAppToast({
        title: isActive
          ? `Akun ${updated.name} dinonaktifkan`
          : `Akun ${updated.name} diaktifkan kembali`,
        subtitle: `${updated.email} · diperbarui di database`,
        variant: isActive ? "warning" : "success",
      });
      setIsStatusModalOpen(false);
      setDeactivateReason("");
    } catch (err) {
      showAppToast({
        title: "Gagal mengubah status akun",
        subtitle: mapAdminApiError(err, "Operasi ditolak server."),
        variant: "danger",
      });
    } finally {
      setIsSubmittingStatus(false);
    }
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editName.trim()) return;
    setIsSavingEdit(true);
    try {
      const updated = await updateAdminUserApi(userDetail.id, {
        name: editName.trim(),
        phone: editPhone.trim(),
      });
      setUserDetail(updated);
      setIsEditModalOpen(false);
      showAppToast({
        title: "Data pengguna berhasil diperbarui",
        subtitle: `${updated.name} · tersimpan ke database`,
        variant: "success",
      });
    } catch (err) {
      showAppToast({
        title: "Gagal memperbarui data pengguna",
        subtitle: mapAdminApiError(err, "Periksa input dan coba lagi."),
        variant: "danger",
      });
    } finally {
      setIsSavingEdit(false);
    }
  };

  return (
    <div className="space-y-4 max-w-[1400px] mx-auto select-none pb-12 text-[#24140b]">
      {/* ============================================================== */}
      {/* 1. TOP HEADER                                                  */}
      {/* ============================================================== */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 pt-0.5 pb-0.5">
        <div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#24140b] tracking-tight">
              {userDetail.name}
            </h1>
            <span
              className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                roleLabel === "Admin"
                  ? "bg-[#24140b] text-white"
                  : roleLabel === "Designer"
                  ? "bg-[#f5a638] text-[#24140b]"
                  : "bg-[#fef3c7] text-[#92400e] border border-[#fde68a]"
              }`}
            >
              {roleLabel}
            </span>
            {!isActive && (
              <span className="bg-neutral-200 text-neutral-700 text-[10px] font-bold px-2 py-0.5 rounded-none">
                Nonaktif
              </span>
            )}
          </div>
          <p className="text-xs text-neutral-400 font-normal mt-1">
            User ID #{userDetail.id} • {userDetail.email}
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2 flex-wrap">
          <Link
            href="/admin/user-management"
            className="bg-white hover:bg-neutral-50 text-[#24140b] text-xs font-bold px-4 py-2 rounded-none border border-[#e5e0db] transition-colors shadow-2xs"
          >
            Kembali
          </Link>

          {canManageAccount && (
            <>
              <button
                type="button"
                onClick={() => {
                  setEditName(userDetail.name);
                  setEditPhone(userDetail.phone || "");
                  setIsEditModalOpen(true);
                }}
                className="bg-[#f5a638] hover:bg-[#e09228] text-[#24140b] text-xs font-bold px-4 py-2 rounded-none border border-[#e09228] transition-colors shadow-2xs cursor-pointer"
              >
                Edit Data
              </button>
              <button
                type="button"
                onClick={() => setIsStatusModalOpen(true)}
                className="bg-white hover:bg-neutral-50 text-[#24140b] text-xs font-bold px-4 py-2 rounded-none border border-[#e5e0db] transition-colors shadow-2xs cursor-pointer"
              >
                {isActive ? "Nonaktifkan" : "Aktifkan"}
              </button>
            </>
          )}
        </div>
      </div>

      {/* ============================================================== */}
      {/* 2. ROW 1: 4 METRIC CARDS (KOTAK / SHARP)                       */}
      {/* ============================================================== */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="bg-white rounded-none border border-[#e5e0db] p-4 shadow-none flex flex-col justify-between">
          <span className="text-xs text-neutral-500 font-medium block">
            {roleLabel === "Partner" ? "Package terakhir" : "Role akun"}
          </span>
          <div className="text-xl sm:text-2xl font-extrabold text-[#24140b] mt-1 tracking-tight truncate">
            {roleLabel === "Partner" ? latestPackageName : roleLabel}
          </div>
        </div>

        <div className="bg-white rounded-none border border-[#e5e0db] p-4 shadow-none flex flex-col justify-between">
          <span className="text-xs text-neutral-500 font-medium block">Transaksi tercatat</span>
          <div className="text-2xl sm:text-3xl font-extrabold text-[#24140b] mt-1 tracking-tight">
            {userTransactions.length}
          </div>
        </div>

        <div className="bg-white rounded-none border border-[#e5e0db] p-4 shadow-none flex flex-col justify-between">
          <span className="text-xs text-neutral-500 font-medium block">Total dibayar</span>
          <div className="text-2xl sm:text-3xl font-extrabold text-[#24140b] mt-1 tracking-tight">
            {formatIDR(totalPaid)}
          </div>
        </div>

        <div className="bg-white rounded-none border border-[#e5e0db] p-4 shadow-none flex flex-col justify-between">
          <span className="text-xs text-neutral-500 font-medium block">Status akun</span>
          <div
            className={`text-2xl sm:text-3xl font-extrabold mt-1 tracking-tight ${
              isActive ? "text-[#15803d]" : "text-[#dc2626]"
            }`}
          >
            {isActive ? "Aktif" : "Nonaktif"}
          </div>
        </div>
      </div>

      {/* ============================================================== */}
      {/* 3. ROW 2: PROFIL AKUN & RINGKASAN PAKET                        */}
      {/* ============================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 sm:gap-4 items-start">
        {/* Left Card: Profil akun */}
        <div className="lg:col-span-5 bg-white rounded-none border border-[#e5e0db] p-4 shadow-none">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-[#24140b]">Informasi akun</h3>
            <span className="text-[11px] text-neutral-400 font-medium">
              {canManageAccount ? "Dapat dikelola" : "Hanya lihat"}
            </span>
          </div>

          <div className="space-y-3.5 text-xs">
            <div className="flex items-center justify-between pb-2 border-b border-neutral-100">
              <span className="text-neutral-500">ID Pengguna</span>
              <span className="font-mono font-bold text-[#24140b]">#{userDetail.id}</span>
            </div>

            <div className="flex items-center justify-between pb-2 border-b border-neutral-100">
              <span className="text-neutral-500">Nama lengkap</span>
              <span className="font-bold text-[#24140b]">{userDetail.name}</span>
            </div>

            <div className="flex items-center justify-between pb-2 border-b border-neutral-100">
              <span className="text-neutral-500">Email</span>
              <span className="font-bold text-[#24140b]">{userDetail.email}</span>
            </div>

            <div className="flex items-center justify-between pb-2 border-b border-neutral-100">
              <span className="text-neutral-500">Nomor kontak</span>
              <span className="font-bold text-[#24140b]">{userDetail.phone || "-"}</span>
            </div>

            <div className="flex items-center justify-between pb-2 border-b border-neutral-100">
              <span className="text-neutral-500">Role</span>
              <span className="font-bold text-[#24140b]">{roleLabel}</span>
            </div>

            <div className="flex items-center justify-between pt-1">
              <span className="text-neutral-500">Status</span>
              <span className="font-bold text-[#24140b]">{isActive ? "Aktif" : "Nonaktif"}</span>
            </div>
          </div>
        </div>

        {/* Right Card: Ringkasan Langganan / Akses */}
        <div className="lg:col-span-7 bg-white rounded-none border border-[#e5e0db] p-4 shadow-none space-y-4">
          <h3 className="text-sm font-bold text-[#24140b]">
            {roleLabel === "Partner" ? "Ringkasan pembelian paket" : "Ringkasan hak akses"}
          </h3>

          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-black text-[#24140b]">
              {roleLabel === "Partner" ? latestPackageName : `${roleLabel} Access`}
            </span>
            {roleLabel === "Partner" && latestPackagePrice !== "-" && (
              <span className="text-xs text-neutral-400 font-medium">{latestPackagePrice}</span>
            )}
          </div>

          <div className="space-y-2.5 pt-2 text-xs border-t border-neutral-100">
            <div className="flex items-center justify-between">
              <span className="text-neutral-500">Tanggal pembelian terakhir</span>
              <span className="font-bold text-[#24140b]">{latestPackageDate}</span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-neutral-500">Transaksi lunas</span>
              <span className="font-bold text-[#24140b]">{paidTxs.length} transaksi</span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-neutral-500">Add-on dibeli</span>
              <span className="font-bold text-[#24140b]">
                {addonCount > 0 ? `${addonCount} add-on` : "Belum ada"}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* ============================================================== */}
      {/* 4. ROW 3: RIWAYAT TRANSAKSI ASLI                               */}
      {/* ============================================================== */}
      <div className="bg-white rounded-none border border-[#e5e0db] p-4 shadow-none">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-bold text-[#24140b]">Riwayat transaksi</h3>
          <span className="text-xs text-neutral-400 font-medium">
            {userTransactions.length} transaksi
          </span>
        </div>

        <div className="overflow-x-auto no-scrollbar rounded-none border border-[#e5e0db]">
          <table className="w-full text-center border-collapse text-xs">
            <thead>
              <tr className="bg-[#f5a638] text-[#24140b] font-bold text-[11px] rounded-none">
                <th className="py-2.5 px-3.5 text-center">ID Order</th>
                <th className="py-2.5 px-3.5 text-center">Item</th>
                <th className="py-2.5 px-3.5 text-center">Tanggal</th>
                <th className="py-2.5 px-3.5 text-center">Nominal</th>
                <th className="py-2.5 px-3.5 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e5e0db] font-medium text-neutral-700 bg-white">
              {userTransactions.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-neutral-400">
                    Belum ada riwayat transaksi untuk akun ini.
                  </td>
                </tr>
              ) : (
                userTransactions.map((trx) => {
                  const st = mapTxStatus(trx.status);
                  const itemSummary =
                    trx.items?.length > 0
                      ? trx.items.map((it) => it.item_name).join(", ")
                      : "-";
                  return (
                    <tr key={trx.id} className="hover:bg-[#faf7f3] transition-colors">
                      <td className="py-3 px-3.5 font-mono font-bold text-[#24140b]">
                        {trx.order_number}
                      </td>
                      <td className="py-3 px-3.5">{itemSummary}</td>
                      <td className="py-3 px-3.5 text-neutral-500">
                        {formatDateTimeID(trx.created_at)}
                      </td>
                      <td className="py-3 px-3.5 font-bold text-[#24140b]">
                        {formatIDR(trx.total)}
                      </td>
                      <td className="py-3 px-3.5">
                        <span className="inline-flex items-center gap-1.5 text-xs text-neutral-700">
                          <span className={`w-2 h-2 rounded-full ${st.dot}`} />
                          {st.label}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ============================================================== */}
      {/* 5. MODAL EDIT DATA ADMIN/DESIGNER                              */}
      {/* ============================================================== */}
      {isEditModalOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-[1px]">
          <div className="bg-white rounded-none border border-[#e5e0db] max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#e5e0db] pb-3">
              <h3 className="text-base font-bold text-[#24140b]">Edit data {roleLabel}</h3>
              <button
                type="button"
                onClick={() => setIsEditModalOpen(false)}
                className="text-neutral-400 hover:text-neutral-800 text-sm cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-[#24140b] block mb-1">Nama lengkap</label>
                <input
                  type="text"
                  required
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full border border-[#e5e0db] rounded-none px-3 py-2 text-xs text-[#24140b] focus:outline-none focus:border-[#f5a638]"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-[#24140b] block mb-1">Nomor telepon</label>
                <input
                  type="text"
                  value={editPhone}
                  onChange={(e) => setEditPhone(e.target.value)}
                  placeholder="081234567890"
                  className="w-full border border-[#e5e0db] rounded-none px-3 py-2 text-xs text-[#24140b] focus:outline-none focus:border-[#f5a638]"
                />
              </div>

              <div className="flex justify-end gap-2.5 pt-3 border-t border-[#e5e0db]">
                <button
                  type="button"
                  disabled={isSavingEdit}
                  onClick={() => setIsEditModalOpen(false)}
                  className="bg-white hover:bg-neutral-50 border border-[#e5e0db] text-[#24140b] font-bold text-xs px-5 py-2 rounded-none cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSavingEdit}
                  className="bg-[#24140b] hover:bg-black text-white font-bold text-xs px-5 py-2 rounded-none cursor-pointer disabled:opacity-60"
                >
                  {isSavingEdit ? "Menyimpan..." : "Simpan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* 6. MODAL NONAKTIFKAN / AKTIFKAN AKUN                           */}
      {/* ============================================================== */}
      {isStatusModalOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-[1px]">
          <div className="bg-white rounded-none border border-[#e5e0db] max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#e5e0db] pb-3">
              <h3 className="text-base font-bold text-[#24140b]">
                {isActive ? `Nonaktifkan akun ${roleLabel}?` : `Aktifkan kembali akun ${roleLabel}?`}
              </h3>
              <button
                type="button"
                onClick={() => setIsStatusModalOpen(false)}
                className="text-neutral-400 hover:text-neutral-800 text-sm cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div>
              <span className="font-bold text-xs text-[#24140b] block">{userDetail.name}</span>
              <span className="text-[11px] text-neutral-500">{userDetail.email}</span>
            </div>

            {isActive && (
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
                disabled={isSubmittingStatus}
                onClick={() => setIsStatusModalOpen(false)}
                className="bg-white hover:bg-neutral-50 border border-[#e5e0db] text-[#24140b] font-bold text-xs px-5 py-2 rounded-none transition-colors cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={isSubmittingStatus}
                onClick={handleConfirmToggleStatus}
                className={`${
                  isActive ? "bg-[#c5221f] hover:bg-[#b01e1b]" : "bg-[#15803d] hover:bg-[#166534]"
                } text-white font-bold text-xs px-5 py-2 rounded-none transition-colors shadow-2xs cursor-pointer disabled:opacity-60`}
              >
                {isSubmittingStatus ? "Memproses..." : isActive ? "Nonaktifkan" : "Aktifkan"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
