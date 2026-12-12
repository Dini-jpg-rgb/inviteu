"use client";

import React, { useState, useRef, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { showAppToast } from "@/components/ui/GlobalToast";
import { AUTH_USER_STORAGE_KEY } from "@/lib/api-client";
import { getAdminMeApi, mapAdminApiError, updateAdminMeApi } from "@/lib/admin-api";

export default function AdminProfilePage() {
  const { user, updateUserPassword } = useAuth();
  // Mode: View (default) vs Edit
  const [isEditing, setIsEditing] = useState(false);

  const hasPassword = user ? user.has_password !== false : true;

  // Profile States hydrated from backend (/api/v1/users/me)
  const [name, setName] = useState(user?.name || "Admin InviteU");
  const [role, setRole] = useState("Administrator");
  const [email, setEmail] = useState(user?.email || "admin@inviteu.com");
  const [phone, setPhone] = useState(user?.phone || "-");
  const [accountStatus, setAccountStatus] = useState<string>(user?.status || "active");
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  // Password management states
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [passwordSuccess, setPasswordSuccess] = useState<string | null>(null);

  // Temporary edit states to allow cancelling
  const [tempName, setTempName] = useState(name);
  const [tempPhone, setTempPhone] = useState(phone);
  const [tempRole, setTempRole] = useState(role);
  const [tempPhotoUrl, setTempPhotoUrl] = useState<string | null>(photoUrl);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Sync profile from backend GET /api/v1/users/me + local visual prefs (role label & photo)
  useEffect(() => {
    let active = true;

    try {
      const savedRole = localStorage.getItem("inviteu_admin_role");
      if (savedRole) setRole(savedRole);
      const savedPhoto = localStorage.getItem("inviteu_admin_photo");
      if (savedPhoto) setPhotoUrl(savedPhoto);
    } catch {
      // ignore
    }

    const fetchMe = async () => {
      try {
        const me = await getAdminMeApi();
        if (!active) return;
        setName(me.name || "Admin InviteU");
        setEmail(me.email || user?.email || "admin@inviteu.com");
        setPhone(me.phone || "-");
        setAccountStatus(me.status || "active");
        try {
          localStorage.setItem("inviteu_admin_name", me.name);
          window.dispatchEvent(new Event("inviteu_admin_profile_updated"));
        } catch {
          // ignore
        }
      } catch {
        if (!active) return;
        if (user) {
          setName(user.name || "Admin InviteU");
          setEmail(user.email || "admin@inviteu.com");
          setPhone(user.phone || "-");
          setAccountStatus(user.status || "active");
        }
      }
    };

    fetchMe();
    return () => {
      active = false;
    };
  }, [user]);

  const handleStartEdit = () => {
    setTempName(name);
    setTempPhone(phone);
    setTempRole(role);
    setTempPhotoUrl(photoUrl);
    setIsEditing(true);
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
  };

  // Handle Photo Upload
  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        alert("Ukuran foto maksimal 2MB");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        setTempPhotoUrl(base64);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemovePhoto = () => {
    setTempPhotoUrl(null);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = tempName.trim();
    const cleanRole = tempRole.trim() || "Administrator";
    const cleanPhone = tempPhone.trim() === "-" ? "" : tempPhone.trim();

    if (!cleanName) {
      showAppToast({
        title: "Nama lengkap wajib diisi",
        subtitle: "Masukkan nama lengkap admin sebelum menyimpan",
        variant: "danger",
      });
      return;
    }

    setIsSavingProfile(true);
    try {
      const updated = await updateAdminMeApi({
        name: cleanName,
        phone: cleanPhone,
      });

      setName(updated.name);
      setEmail(updated.email);
      setPhone(updated.phone || "-");
      setAccountStatus(updated.status || "active");
      setRole(cleanRole);
      setPhotoUrl(tempPhotoUrl);

      try {
        localStorage.setItem("inviteu_admin_name", updated.name);
        localStorage.setItem("inviteu_admin_role", cleanRole);
        localStorage.setItem("inviteu_admin_phone", updated.phone || "");
        const cachedUserRaw = localStorage.getItem(AUTH_USER_STORAGE_KEY);
        if (cachedUserRaw) {
          const cachedUser = JSON.parse(cachedUserRaw) as Record<string, unknown>;
          localStorage.setItem(
            AUTH_USER_STORAGE_KEY,
            JSON.stringify({
              ...cachedUser,
              name: updated.name,
              phone: updated.phone ?? undefined,
            })
          );
        }
        if (tempPhotoUrl) {
          localStorage.setItem("inviteu_admin_photo", tempPhotoUrl);
        } else {
          localStorage.removeItem("inviteu_admin_photo");
        }
        window.dispatchEvent(new Event("inviteu_admin_profile_updated"));
      } catch {
        // ignore
      }

      setIsEditing(false);
      showAppToast({
        title: "Perubahan profil admin berhasil disimpan",
        subtitle: `${updated.name} · ${cleanRole}`,
        variant: "success",
      });
    } catch (err) {
      showAppToast({
        title: "Gagal menyimpan perubahan profil",
        subtitle: mapAdminApiError(err, "Periksa koneksi backend dan coba lagi."),
        variant: "danger",
      });
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handleSaveAdminPassword = (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError(null);
    setPasswordSuccess(null);

    if (hasPassword && !currentPassword.trim()) {
      setPasswordError("Masukkan kata sandi saat ini.");
      return;
    }
    if (newPassword.length < 8) {
      setPasswordError("Kata sandi minimal 8 karakter.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError("Konfirmasi kata sandi tidak cocok.");
      return;
    }

    const res = updateUserPassword(
      newPassword,
      hasPassword ? currentPassword : undefined
    );
    if (!res.success) {
      setPasswordError(res.message || "Gagal memperbarui kata sandi.");
      return;
    }

    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setPasswordSuccess(
      hasPassword
        ? "Kata sandi admin berhasil diperbarui."
        : "Kata sandi berhasil dibuat dan disimpan."
    );
    showAppToast({
      title: hasPassword
        ? "Kata sandi berhasil diperbarui"
        : "Kata sandi berhasil dibuat",
      subtitle: "Kamu kini dapat masuk menggunakan email dan kata sandi ini",
      variant: "success",
    });
    setTimeout(() => setPasswordSuccess(null), 3500);
  };

  return (
    <div className="space-y-4 max-w-[1400px] mx-auto select-none pb-12 text-[#24140b]">

      {/* ============================================================== */}
      {/* 1. TOP HEADER (Title, Subtitle, Flag Dropdown, Action Buttons) */}
      {/* ============================================================== */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 pt-0.5 pb-0.5">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#24140b] tracking-tight">
              Profile
            </h1>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-none text-[11px] font-bold bg-[#eaf7f0] text-[#16a34a] border border-[#bbf7d0]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#16a34a]" />
              Aktif
            </span>
          </div>
          <p className="text-xs text-[#8c827a] font-normal mt-1">
            Data akun dan otoritas Administrator Platform InviteU.
          </p>
        </div>

        {/* Top Right: Actions */}
        <div className="flex flex-col items-end gap-2.5">
          {/* Action Buttons (Sharp Square) */}
          <div className="flex items-center gap-2">
            {!isEditing ? (
              <button
                type="button"
                onClick={handleStartEdit}
                className="bg-[#f5a638] hover:bg-[#e09228] text-[#24140b] text-xs font-bold px-4 py-2 rounded-none border border-[#e09228] transition-colors shadow-2xs cursor-pointer flex items-center gap-1.5"
              >
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
                <span>Edit Profil</span>
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  className="bg-white hover:bg-neutral-50 text-[#24140b] text-xs font-bold px-4 py-2 rounded-none border border-[#e5e0db] transition-colors shadow-2xs cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="button"
                  disabled={isSavingProfile}
                  onClick={handleSaveProfile}
                  className="bg-[#24140b] hover:bg-black text-white text-xs font-bold px-4 py-2 rounded-none border border-black transition-colors shadow-2xs cursor-pointer flex items-center gap-1.5 disabled:opacity-60"
                >
                  <svg className="w-3.5 h-3.5 text-[#16a34a]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  <span>{isSavingProfile ? "Menyimpan..." : "Simpan Perubahan"}</span>
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* ============================================================== */}
      {/* 2. ROW 1: 4 METRIC CARDS (KOTAK / SHARP)                       */}
      {/* ============================================================== */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        {/* Role Akun */}
        <div className="bg-white rounded-none border border-[#e5e0db] px-4 py-3.5 shadow-none flex flex-col justify-between">
          <span className="text-[11px] text-[#8c827a] font-medium block">
            Role Akun
          </span>
          <div className="text-base sm:text-lg font-bold text-[#24140b] mt-1 tracking-tight truncate">
            {role}
          </div>
        </div>

        {/* Status Akun */}
        <div className="bg-white rounded-none border border-[#e5e0db] px-4 py-3.5 shadow-none flex flex-col justify-between">
          <span className="text-[11px] text-[#8c827a] font-medium block">
            Status Akun
          </span>
          <div className="text-base sm:text-lg font-bold text-[#16a34a] mt-1 tracking-tight flex items-center gap-1.5">
            <span>{accountStatus === "active" ? "Aktif" : "Nonaktif"}</span>
            <span
              className={`w-2 h-2 rounded-full ${
                accountStatus === "active" ? "bg-[#16a34a]" : "bg-[#dc2626]"
              }`}
            />
          </div>
        </div>

        {/* Tanggal Terdaftar */}
        <div className="bg-white rounded-none border border-[#e5e0db] px-4 py-3.5 shadow-none flex flex-col justify-between">
          <span className="text-[11px] text-[#8c827a] font-medium block">
            Terdaftar Sejak
          </span>
          <div className="text-base sm:text-lg font-bold text-[#24140b] mt-1 tracking-tight">
            12 Sep 2026
          </div>
        </div>

        {/* Level Otoritas */}
        <div className="bg-white rounded-none border border-[#e5e0db] px-4 py-3.5 shadow-none flex flex-col justify-between">
          <span className="text-[11px] text-[#8c827a] font-medium block">
            Tingkat Otoritas
          </span>
          <div className="text-base sm:text-lg font-bold text-[#24140b] mt-1 tracking-tight">
            Superadmin
          </div>
        </div>
      </div>

      {/* ============================================================== */}
      {/* 3. MAIN CONTENT: 2-COLUMN GRID (KOTAK / SHARP)                 */}
      {/* ============================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* LEFT COLUMN: Data Profil Admin */}
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-white rounded-none border border-[#e5e0db] p-5">
            <div className="flex items-center justify-between pb-3 border-b border-[#f0ece7] mb-4">
              <h2 className="text-sm font-bold text-[#24140b]">
                {isEditing ? "Edit Data Akun Administrator" : "Profil Administrator"}
              </h2>
              <span className="text-[11px] text-[#8c827a]">
                {isEditing ? "Mode Edit Aktif" : "Hanya Lihat"}
              </span>
            </div>

            {/* Avatar & Photo Section */}
            <div className="flex items-center gap-4 pb-5 border-b border-[#f0ece7]">
              <div className="w-16 h-16 rounded-full bg-neutral-200 border border-neutral-300 overflow-hidden flex items-center justify-center shrink-0">
                {(isEditing ? tempPhotoUrl : photoUrl) ? (
                  <Image
                    src={(isEditing ? tempPhotoUrl : photoUrl)!}
                    alt="Foto Profil Admin"
                    width={64}
                    height={64}
                    unoptimized
                    className="w-full h-full object-cover rounded-full"
                  />
                ) : (
                  <svg className="w-8 h-8 text-neutral-400" viewBox="0 0 24 24" fill="currentColor">
                    <path
                      fillRule="evenodd"
                      d="M12 2a5 5 0 100 10 5 5 0 000-10zm-7 18a7 7 0 0114 0H5z"
                      clipRule="evenodd"
                    />
                  </svg>
                )}
              </div>

              <div>
                <h3 className="text-sm font-bold text-[#24140b]">
                  {isEditing ? tempName || "Admin InviteU" : name}
                </h3>
                <p className="text-xs text-[#8c827a] mt-0.5">
                  {isEditing ? tempRole : role} • Platform InviteU
                </p>

                {isEditing && (
                  <div className="flex items-center gap-2 mt-2">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoChange}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="bg-white hover:bg-neutral-50 border border-[#e5e0db] text-[#24140b] text-[11px] font-bold px-3 py-1 rounded-none shadow-2xs transition-colors cursor-pointer"
                    >
                      Pilih Foto Baru
                    </button>
                    {tempPhotoUrl && (
                      <button
                        type="button"
                        onClick={handleRemovePhoto}
                        className="bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-[11px] font-semibold px-2.5 py-1 rounded-none transition-colors cursor-pointer"
                      >
                        Hapus Foto
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Profile Fields: View Mode vs Edit Mode */}
            {!isEditing ? (
              <div className="divide-y divide-[#f0ece7] text-xs mt-2">
                <div className="py-3 flex items-center justify-between gap-4">
                  <span className="text-[#8c827a] font-normal">Nama Lengkap</span>
                  <span className="font-bold text-[#24140b] text-right">{name}</span>
                </div>

                <div className="py-3 flex items-center justify-between gap-4">
                  <span className="text-[#8c827a] font-normal">Email Akun (Login)</span>
                  <span className="font-semibold text-[#24140b] text-right">{email}</span>
                </div>

                <div className="py-3 flex items-center justify-between gap-4">
                  <span className="text-[#8c827a] font-normal">Nomor Telepon</span>
                  <span className="font-semibold text-[#24140b] text-right">{phone}</span>
                </div>

                <div className="py-3 flex items-center justify-between gap-4">
                  <span className="text-[#8c827a] font-normal">Jabatan / Role</span>
                  <span className="font-bold text-[#24140b] text-right">{role}</span>
                </div>

                <div className="py-3 flex items-center justify-between gap-4">
                  <span className="text-[#8c827a] font-normal">Status Autentikasi</span>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-none text-[11px] font-bold bg-[#eaf7f0] text-[#16a34a] border border-[#bbf7d0]">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#16a34a]" />
                    Terverifikasi
                  </span>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSaveProfile} className="space-y-4 pt-4 text-xs">
                {/* Field: Nama Lengkap */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-[#24140b] block">
                    Nama Lengkap <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={tempName}
                    onChange={(e) => setTempName(e.target.value)}
                    required
                    placeholder="Contoh: Admin InviteU"
                    className="w-full bg-white border border-[#e5e0db] rounded-none px-3.5 py-2 text-xs text-[#24140b] focus:outline-none focus:border-[#f5a638] transition-colors"
                  />
                </div>

                {/* Field: Email Akun (Read-only) */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-[#24140b] block">
                    Email Akun (Identitas Resmi)
                  </label>
                  <input
                    type="email"
                    value={email}
                    disabled
                    className="w-full bg-[#faf8f5] border border-[#e5e0db] rounded-none px-3.5 py-2 text-xs text-neutral-500 cursor-not-allowed select-none"
                  />
                  <p className="text-[10px] text-neutral-400">
                    Email resmi administrator terikat dengan kredensial sistem dan tidak dapat diubah bebas.
                  </p>
                </div>

                {/* Field: Nomor Telepon */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-[#24140b] block">
                    Nomor Telepon <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={tempPhone}
                    onChange={(e) => setTempPhone(e.target.value)}
                    required
                    placeholder="Contoh: 0812 3456 7890"
                    className="w-full bg-white border border-[#e5e0db] rounded-none px-3.5 py-2 text-xs text-[#24140b] focus:outline-none focus:border-[#f5a638] transition-colors"
                  />
                </div>

                {/* Field: Jabatan / Role */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-[#24140b] block">
                    Jabatan / Role
                  </label>
                  <input
                    type="text"
                    value={tempRole}
                    onChange={(e) => setTempRole(e.target.value)}
                    placeholder="Administrator"
                    className="w-full bg-white border border-[#e5e0db] rounded-none px-3.5 py-2 text-xs text-[#24140b] focus:outline-none focus:border-[#f5a638] transition-colors"
                  />
                </div>

                <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#f0ece7]">
                  <button
                    type="button"
                    onClick={handleCancelEdit}
                    className="bg-white hover:bg-neutral-50 text-[#24140b] text-xs font-bold px-4 py-2 rounded-none border border-[#e5e0db] transition-colors cursor-pointer"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={isSavingProfile}
                    className="bg-[#24140b] hover:bg-black text-white text-xs font-bold px-5 py-2 rounded-none border border-black transition-colors cursor-pointer disabled:opacity-60"
                  >
                    {isSavingProfile ? "Menyimpan..." : "Simpan Perubahan"}
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* Card: Kata Sandi Akun Admin */}
          <form
            onSubmit={handleSaveAdminPassword}
            className="bg-white rounded-none border border-[#e5e0db] p-5"
          >
            <div className="flex items-center justify-between pb-3 border-b border-[#f0ece7] mb-4">
              <div>
                <h2 className="text-sm font-bold text-[#24140b]">
                  {hasPassword ? "Ubah Kata Sandi" : "Buat Kata Sandi"}
                </h2>
                <p className="text-[11px] text-[#8c827a] mt-0.5">
                  {hasPassword
                    ? "Gunakan minimal 8 karakter untuk keamanan akun Administrator."
                    : "Akun Google kamu belum memiliki kata sandi. Isi kedua kolom di bawah untuk mengaturnya."}
                </p>
              </div>
              {!hasPassword && (
                <span className="inline-flex items-center px-2 py-0.5 rounded-none bg-[#fef3c7] text-[#92400e] border border-[#fde68a] text-[10px] font-bold shrink-0">
                  Belum diatur
                </span>
              )}
            </div>

            <div className="space-y-3 text-xs">
              {hasPassword && (
                <div className="space-y-1">
                  <label className="text-xs font-bold text-[#24140b] block">
                    Kata sandi saat ini
                  </label>
                  <input
                    type="password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full bg-white border border-[#e5e0db] rounded-none px-3.5 py-2 text-xs text-[#24140b] focus:outline-none focus:border-[#f5a638] transition-colors"
                  />
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-[#24140b] block">
                    {hasPassword ? "Kata sandi baru" : "Kata sandi"}
                  </label>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder={hasPassword ? "••••••••••••" : "Minimal 8 karakter"}
                    className="w-full bg-white border border-[#e5e0db] rounded-none px-3.5 py-2 text-xs text-[#24140b] focus:outline-none focus:border-[#f5a638] transition-colors"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-[#24140b] block">
                    {hasPassword ? "Konfirmasi kata sandi baru" : "Konfirmasi kata sandi"}
                  </label>
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder={hasPassword ? "••••••••••••" : "Ulangi kata sandi"}
                    className="w-full bg-white border border-[#e5e0db] rounded-none px-3.5 py-2 text-xs text-[#24140b] focus:outline-none focus:border-[#f5a638] transition-colors"
                  />
                </div>
              </div>
            </div>

            {passwordError && (
              <div className="mt-3 rounded-none bg-[#fdecec] border border-[#f5c2c0] px-3 py-2 text-xs font-medium text-[#b42318]">
                {passwordError}
              </div>
            )}

            {passwordSuccess && (
              <div className="mt-3 rounded-none bg-[#eaf7f0] border border-[#bbf7d0] px-3 py-2 text-xs font-medium text-[#15803d]">
                {passwordSuccess}
              </div>
            )}

            <div className="mt-4 flex justify-end">
              <button
                type="submit"
                className="bg-[#24140b] hover:bg-black text-white text-xs font-bold px-5 py-2 rounded-none border border-black transition-colors cursor-pointer"
              >
                {hasPassword ? "Ubah Kata Sandi" : "Simpan Perubahan"}
              </button>
            </div>
          </form>
        </div>

        {/* RIGHT COLUMN: Hak Akses & Aktivitas */}
        <div className="lg:col-span-5 space-y-4">
          {/* Card: Hak Akses & Otoritas */}
          <div className="bg-white rounded-none border border-[#e5e0db] p-5">
            <h2 className="text-sm font-bold text-[#24140b] pb-3 border-b border-[#f0ece7] mb-3">
              Hak Akses & Otoritas Sistem
            </h2>

            <div className="space-y-2.5 text-xs">
              <div className="flex items-start gap-2.5">
                <div className="w-4 h-4 rounded-none bg-[#eaf7f0] border border-[#bbf7d0] text-[#16a34a] flex items-center justify-center shrink-0 mt-0.5">
                  <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <div>
                  <p className="font-bold text-[#24140b]">Manajemen Pengguna</p>
                  <p className="text-[#8c827a] text-[11px]">Tambah akun, verifikasi partner, dan nonaktifkan pengguna.</p>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <div className="w-4 h-4 rounded-none bg-[#eaf7f0] border border-[#bbf7d0] text-[#16a34a] flex items-center justify-center shrink-0 mt-0.5">
                  <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <div>
                  <p className="font-bold text-[#24140b]">Review & Approval Template</p>
                  <p className="text-[#8c827a] text-[11px]">Setujui, tolak, atau publikasi template karya designer.</p>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <div className="w-4 h-4 rounded-none bg-[#eaf7f0] border border-[#bbf7d0] text-[#16a34a] flex items-center justify-center shrink-0 mt-0.5">
                  <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <div>
                  <p className="font-bold text-[#24140b]">Monitoring Transaksi & Midtrans</p>
                  <p className="text-[#8c827a] text-[11px]">Pantau gateway pembayaran, sinkron status, dan export CSV.</p>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <div className="w-4 h-4 rounded-none bg-[#eaf7f0] border border-[#bbf7d0] text-[#16a34a] flex items-center justify-center shrink-0 mt-0.5">
                  <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <div>
                  <p className="font-bold text-[#24140b]">Manajemen Package & Widget</p>
                  <p className="text-[#8c827a] text-[11px]">Konfigurasi harga, kuota, tier template, dan fungsionalitas widget.</p>
                </div>
              </div>
            </div>
          </div>

          {/* Card: Aktivitas Terakhir */}
          <div className="bg-white rounded-none border border-[#e5e0db] p-5">
            <h2 className="text-sm font-bold text-[#24140b] pb-3 border-b border-[#f0ece7] mb-3">
              Aktivitas Terakhir
            </h2>

            <div className="space-y-3 text-xs">
              <div className="flex items-start gap-2.5">
                <div className="w-2 h-2 rounded-full bg-[#16a34a] mt-1.5 shrink-0" />
                <div>
                  <p className="font-semibold text-[#24140b]">Login Administrator</p>
                  <p className="text-[#8c827a] text-[11px]">Hari ini, 09:12 • IP 127.0.0.1</p>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <div className="w-2 h-2 rounded-full bg-[#f5a638] mt-1.5 shrink-0" />
                <div>
                  <p className="font-semibold text-[#24140b]">Sinkronisasi Transaksi Midtrans</p>
                  <p className="text-[#8c827a] text-[11px]">Hari ini, 10:30 • 70 Transaksi dipindai</p>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <div className="w-2 h-2 rounded-full bg-[#24140b] mt-1.5 shrink-0" />
                <div>
                  <p className="font-semibold text-[#24140b]">Review Template Mogran & Laura</p>
                  <p className="text-[#8c827a] text-[11px]">27 Nov 2026, 16:45 • Designer Dwi</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
