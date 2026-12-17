"use client";

import React, { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { useUserManagement } from "@/context/UserManagementContext";
import { usePartner } from "@/context/PartnerContext";
import { showAppToast } from "@/components/ui/GlobalToast";

export default function PartnerProfilePage() {
  const { user, updateUserPassword, updateUserProfile } = useAuth();
  const { getPartnerStatus } = useUserManagement();
  const { lang, setLang } = usePartner();
  const isEn = lang === "EN";

  const hasPassword = user ? user.has_password !== false : true;
  const isGoogleAccount = user?.auth_provider === "google";
  const accountEmail = user?.email || "partner@undiksha.example";
  const currentStatus = getPartnerStatus(accountEmail);
  const isAccountActive = user ? user.status === "active" : currentStatus === "active";

  // View vs Edit mode
  const [isEditing, setIsEditing] = useState(false);

  // Profil bisnis fields
  const [name, setName] = useState(user?.name || "Undiksha Team");
  const [whatsapp, setWhatsapp] = useState(user?.phone || "");
  const [savedNameSnapshot, setSavedNameSnapshot] = useState(user?.name || "Undiksha Team");
  const [savedWhatsappSnapshot, setSavedWhatsappSnapshot] = useState(user?.phone || "");
  const [profileFeedback, setProfileFeedback] = useState<string | null>(null);
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  // Ubah / Buat kata sandi fields
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [passwordSuccess, setPasswordSuccess] = useState<string | null>(null);

  useEffect(() => {
    if (user?.name) {
      setName(user.name);
      setSavedNameSnapshot(user.name);
    } else {
      try {
        const savedName = localStorage.getItem("inviteu_partner_name");
        if (savedName) {
          setName(savedName);
          setSavedNameSnapshot(savedName);
        }
      } catch {
        // ignore
      }
    }

    if (user?.phone !== undefined) {
      const nextPhone = user.phone || "";
      setWhatsapp(nextPhone);
      setSavedWhatsappSnapshot(nextPhone);
    } else {
      try {
        const savedPhone = localStorage.getItem("inviteu_partner_phone");
        if (savedPhone) {
          setWhatsapp(savedPhone);
          setSavedWhatsappSnapshot(savedPhone);
        }
      } catch {
        // ignore
      }
    }
  }, [user?.name, user?.phone]);

  const handleStartEdit = () => {
    setSavedNameSnapshot(name);
    setSavedWhatsappSnapshot(whatsapp);
    setPasswordError(null);
    setIsEditing(true);
  };

  const handleCancelEdit = () => {
    setName(savedNameSnapshot);
    setWhatsapp(savedWhatsappSnapshot);
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setPasswordError(null);
    setIsEditing(false);
  };

  const handleSaveBusinessProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isEditing || isSavingProfile) return;
    const savedName = name.trim() || user?.name || "Partner InviteU";
    const savedWa = whatsapp.trim();

    setIsSavingProfile(true);
    const res = await updateUserProfile({
      name: savedName,
      phone: savedWa,
    });
    setIsSavingProfile(false);

    if (!res.success) {
      showAppToast({
        title: isEn ? "Failed to update profile" : "Gagal memperbarui profil",
        subtitle: res.message,
        variant: "warning",
      });
      return;
    }

    setName(savedName);
    setWhatsapp(savedWa);
    setSavedNameSnapshot(savedName);
    setSavedWhatsappSnapshot(savedWa);
    setIsEditing(false);
    setProfileFeedback(
      isEn
        ? "Profile changes saved."
        : "Perubahan profil berhasil disimpan."
    );
    showAppToast({
      title: isEn
        ? "Profile changes saved"
        : "Perubahan profil berhasil disimpan",
      subtitle: savedWa ? `${savedName} · ${savedWa}` : savedName,
      variant: "success",
    });
    setTimeout(() => setProfileFeedback(null), 3000);
  };

  const handleChangePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isEditing) return;
    setPasswordError(null);
    setPasswordSuccess(null);

    if (hasPassword && !currentPassword.trim()) {
      setPasswordError(
        isEn
          ? "Please enter your current password."
          : "Masukkan kata sandi saat ini."
      );
      return;
    }
    if (newPassword.length < 8) {
      setPasswordError(
        isEn
          ? "Password must be at least 8 characters."
          : "Kata sandi minimal 8 karakter."
      );
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError(
        isEn
          ? "Password confirmation does not match."
          : "Konfirmasi kata sandi tidak cocok."
      );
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
    setIsEditing(false);
    setPasswordSuccess(
      hasPassword
        ? isEn
          ? "Your password has been updated."
          : "Kata sandi berhasil diperbarui."
        : isEn
        ? "Your password has been created and saved."
        : "Kata sandi berhasil dibuat dan disimpan."
    );
    showAppToast({
      title: hasPassword
        ? isEn
          ? "Password updated successfully"
          : "Kata sandi berhasil diperbarui"
        : isEn
        ? "Password saved successfully"
        : "Kata sandi berhasil dibuat",
      subtitle: isEn
        ? "You can now sign in with your email and password"
        : "Kamu kini dapat masuk menggunakan email dan kata sandi ini",
      variant: "success",
    });
    setTimeout(() => setPasswordSuccess(null), 3500);
  };

  return (
    <div className="space-y-5 max-w-6xl mx-auto pb-12 select-none text-[#24140b]">
      {/* 1. HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 pt-0.5">
        <div>
          <h1 className="font-serif text-2xl sm:text-[28px] font-bold text-[#24140b] tracking-tight leading-tight">
            Profile
          </h1>
          <p className="text-xs text-[#7c6f65] font-normal mt-1">
            {isEn
              ? "Manage your business details, security, and account language."
              : "Kelola data bisnis, keamanan, dan bahasa akunmu."}
          </p>
        </div>

        {/* Top-Right Controls: Language Toggle (ID | EN) + Edit Profil */}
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

          {!isEditing ? (
            <button
              type="button"
              onClick={handleStartEdit}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-[4px] bg-[#f5a638] hover:bg-[#e09228] text-[#24140b] border border-[#e09228] text-xs font-bold transition-colors cursor-pointer"
            >
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
              <span>{isEn ? "Edit profile" : "Edit profil"}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={handleCancelEdit}
              className="inline-flex items-center px-3.5 py-1.5 rounded-[4px] bg-white hover:bg-[#faf6f0] text-[#24140b] border border-[#dfd5c7] text-xs font-bold transition-colors cursor-pointer"
            >
              <span>{isEn ? "Cancel" : "Batal"}</span>
            </button>
          )}
        </div>
      </div>

      {/* 2. TWO-COLUMN LAYOUT */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* LEFT COLUMN (8 cols): Profil bisnis + Ubah kata sandi */}
        <div className="lg:col-span-8 space-y-5">
          {/* Card 1: Profil bisnis */}
          <form
            onSubmit={handleSaveBusinessProfile}
            className="bg-white rounded-[4px] border border-[#ece4da] p-5 sm:p-6"
          >
            <h2 className="text-sm sm:text-[15px] font-bold text-[#24140b]">
              {isEn ? "Business profile" : "Profil bisnis"}
            </h2>
            <p className="text-xs text-[#7c6f65] mt-0.5">
              {isEn
                ? "This information is used for invoices and communications from InviteU."
                : "Data ini dipakai untuk invoice dan komunikasi dari InviteU."}
            </p>

            <div className="mt-5 space-y-4">
              {/* Row 1: Nama */}
              <div>
                <label
                  htmlFor="partner-name"
                  className="block text-xs font-medium text-[#4a3b31] mb-1.5"
                >
                  {isEn ? "Name" : "Nama"}
                </label>
                <input
                  id="partner-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  readOnly={!isEditing}
                  disabled={!isEditing}
                  required
                  className={`w-full border rounded-[4px] px-3.5 py-2.5 text-xs transition-colors ${
                    isEditing
                      ? "bg-white border-[#dfd5c7] text-[#24140b] focus:outline-none focus:border-[#3b2111]"
                      : "bg-[#faf6f0] border-[#ece4da] text-[#4a3b31] cursor-default select-none"
                  }`}
                />
              </div>

              {/* Row 2: Email (Read-only) */}
              <div>
                <label
                  htmlFor="partner-email"
                  className="block text-xs font-medium text-[#4a3b31] mb-1.5"
                >
                  Email
                </label>
                <input
                  id="partner-email"
                  type="email"
                  value={accountEmail}
                  readOnly
                  disabled
                  className="w-full bg-[#ece4d8] border border-[#dfd5c7] rounded-[4px] px-3.5 py-2.5 text-xs text-[#6e6054] cursor-not-allowed select-none"
                />
                <p className="text-[11px] text-[#7c6f65] mt-1.5">
                  {isEn
                    ? "Email cannot be changed. Contact support if you need to update it."
                    : "Email tidak bisa diubah. Hubungi dukungan kalau perlu menggantinya."}
                </p>
              </div>

              {/* Row 3: Nomor WhatsApp */}
              <div>
                <label
                  htmlFor="partner-whatsapp"
                  className="block text-xs font-medium text-[#4a3b31] mb-1.5"
                >
                  {isEn ? "WhatsApp number" : "Nomor WhatsApp"}
                </label>
                <input
                  id="partner-whatsapp"
                  type="text"
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                  readOnly={!isEditing}
                  disabled={!isEditing}
                  required
                  className={`w-full border rounded-[4px] px-3.5 py-2.5 text-xs transition-colors ${
                    isEditing
                      ? "bg-white border-[#dfd5c7] text-[#24140b] focus:outline-none focus:border-[#3b2111]"
                      : "bg-[#faf6f0] border-[#ece4da] text-[#4a3b31] cursor-default select-none"
                  }`}
                />
              </div>
            </div>

            {profileFeedback && (
              <div className="mt-4 rounded-[4px] bg-[#dff2e6] border border-[#b8e2c7] px-3.5 py-2 text-xs font-medium text-[#1f6e43]">
                {profileFeedback}
              </div>
            )}

            {isEditing && (
              <div className="mt-5 flex items-center gap-2.5">
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-[4px] bg-[#3b2111] hover:bg-[#24140b] text-white text-xs font-bold transition-colors cursor-pointer"
                >
                  {isEn ? "Save changes" : "Simpan perubahan"}
                </button>
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  className="px-4 py-2.5 rounded-[4px] border border-[#dfd5c7] bg-white hover:bg-[#faf6f0] text-[#4a3b31] text-xs font-semibold transition-colors cursor-pointer"
                >
                  {isEn ? "Cancel" : "Batal"}
                </button>
              </div>
            )}
          </form>

          {/* Card 2: Buat / Ubah kata sandi (disembunyikan untuk akun Google) */}
          {!isGoogleAccount && (
          <form
            onSubmit={handleChangePassword}
            className="bg-white rounded-[4px] border border-[#ece4da] p-5 sm:p-6"
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm sm:text-[15px] font-bold text-[#24140b]">
                {hasPassword
                  ? isEn
                    ? "Change password"
                    : "Ubah kata sandi"
                  : isEn
                  ? "Set password"
                  : "Buat kata sandi"}
              </h2>
              {!hasPassword && (
                <span className="inline-flex items-center px-2 py-0.5 rounded-[4px] bg-[#fef3c7] text-[#92400e] text-[10px] font-semibold">
                  {isEn ? "Not set yet" : "Belum diatur"}
                </span>
              )}
            </div>
            <p className="text-xs text-[#7c6f65] mt-0.5">
              {hasPassword
                ? isEn
                  ? "Use at least 8 characters."
                  : "Gunakan minimal 8 karakter."
                : isEn
                ? "Your Google account has no password yet. Fill both fields below to set one."
                : "Akun Google kamu belum memiliki kata sandi. Isi kedua kolom di bawah untuk mengaturnya."}
            </p>

            <div className="mt-5 space-y-4">
              {hasPassword && (
                <div>
                  <label
                    htmlFor="current-password"
                    className="block text-xs font-medium text-[#4a3b31] mb-1.5"
                  >
                    {isEn ? "Current password" : "Kata sandi saat ini"}
                  </label>
                  <input
                    id="current-password"
                    type="password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    readOnly={!isEditing}
                    disabled={!isEditing}
                    placeholder={isEditing ? "••••••••••••" : ""}
                    className={`w-full border rounded-[4px] px-3.5 py-2.5 text-xs transition-colors ${
                      isEditing
                        ? "bg-white border-[#dfd5c7] text-[#24140b] placeholder:text-[#4a3b31] focus:outline-none focus:border-[#3b2111]"
                        : "bg-[#faf6f0] border-[#ece4da] text-[#4a3b31] cursor-default select-none"
                    }`}
                  />
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="new-password"
                    className="block text-xs font-medium text-[#4a3b31] mb-1.5"
                  >
                    {hasPassword
                      ? isEn
                        ? "New password"
                        : "Kata sandi baru"
                      : isEn
                      ? "Password"
                      : "Kata sandi"}
                  </label>
                  <input
                    id="new-password"
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    readOnly={!isEditing}
                    disabled={!isEditing}
                    placeholder={
                      !isEditing
                        ? ""
                        : hasPassword
                        ? "••••••••••••"
                        : isEn
                        ? "Min. 8 characters"
                        : "Minimal 8 karakter"
                    }
                    className={`w-full border rounded-[4px] px-3.5 py-2.5 text-xs transition-colors ${
                      isEditing
                        ? "bg-white border-[#dfd5c7] text-[#24140b] placeholder:text-[#9c8e82] focus:outline-none focus:border-[#3b2111]"
                        : "bg-[#faf6f0] border-[#ece4da] text-[#4a3b31] cursor-default select-none"
                    }`}
                  />
                </div>

                <div>
                  <label
                    htmlFor="confirm-password"
                    className="block text-xs font-medium text-[#4a3b31] mb-1.5"
                  >
                    {hasPassword
                      ? isEn
                        ? "Confirm new password"
                        : "Ulangi kata sandi baru"
                      : isEn
                      ? "Confirm password"
                      : "Konfirmasi kata sandi"}
                  </label>
                  <input
                    id="confirm-password"
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    readOnly={!isEditing}
                    disabled={!isEditing}
                    placeholder={
                      !isEditing
                        ? ""
                        : hasPassword
                        ? "••••••••••••"
                        : isEn
                        ? "Repeat password"
                        : "Ulangi kata sandi"
                    }
                    className={`w-full border rounded-[4px] px-3.5 py-2.5 text-xs transition-colors ${
                      isEditing
                        ? "bg-white border-[#dfd5c7] text-[#24140b] placeholder:text-[#9c8e82] focus:outline-none focus:border-[#3b2111]"
                        : "bg-[#faf6f0] border-[#ece4da] text-[#4a3b31] cursor-default select-none"
                    }`}
                  />
                </div>
              </div>
            </div>

            {passwordError && (
              <div className="mt-4 rounded-[4px] bg-[#f8e1e1] border border-[#f2c5c5] px-3.5 py-2 text-xs font-medium text-[#a32a2a]">
                {passwordError}
              </div>
            )}

            {passwordSuccess && (
              <div className="mt-4 rounded-[4px] bg-[#dff2e6] border border-[#b8e2c7] px-3.5 py-2 text-xs font-medium text-[#1f6e43]">
                {passwordSuccess}
              </div>
            )}

            {isEditing && (
              <div className="mt-5">
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-[4px] border border-[#3b2111] bg-white hover:bg-[#faf6f0] text-[#24140b] text-xs font-bold transition-colors cursor-pointer"
                >
                  {hasPassword
                    ? isEn
                      ? "Change password"
                      : "Ubah kata sandi"
                    : isEn
                    ? "Save changes"
                    : "Simpan perubahan"}
                </button>
              </div>
            )}
          </form>
          )}
        </div>

        {/* RIGHT COLUMN (4 cols): Status akun */}
        <div className="lg:col-span-4 bg-white rounded-[4px] border border-[#ece4da] p-5 sm:p-6">
          <h2 className="text-sm sm:text-[15px] font-bold text-[#24140b]">
            {isEn ? "Account status" : "Status akun"}
          </h2>

          <div className="flex flex-wrap items-center gap-2 mt-2.5">
            <span
              className={`inline-flex items-center px-2.5 py-0.5 rounded-[4px] text-[11px] font-semibold ${
                isAccountActive
                  ? "bg-[#dff2e6] text-[#1f6e43]"
                  : "bg-[#f8e1e1] text-[#a32a2a]"
              }`}
            >
              {isAccountActive
                ? isEn
                  ? "Active"
                  : "Aktif"
                : isEn
                ? "Inactive"
                : "Nonaktif"}
            </span>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-[4px] bg-[#dff2e6] text-[#1f6e43] text-[11px] font-semibold">
              {isEn ? "Email verified" : "Email terverifikasi"}
            </span>
          </div>

          <div className="mt-4 divide-y divide-[#f2eae0] text-xs">
            <div className="py-2.5 flex items-center justify-between gap-2">
              <span className="text-[#7c6f65]">
                {isEn ? "Joined" : "Bergabung"}
              </span>
              <span className="font-semibold text-[#24140b]">
                {isEn ? "December 1, 2026" : "1 Desember 2026"}
              </span>
            </div>
            <div className="py-2.5 flex items-center justify-between gap-2">
              <span className="text-[#7c6f65]">
                {isEn ? "Last activity" : "Aktivitas terakhir"}
              </span>
              <span className="font-semibold text-[#24140b]">
                {isEn ? "Today" : "Hari ini"}
              </span>
            </div>
          </div>

          <p className="text-[11px] text-[#7c6f65] leading-relaxed mt-4">
            {isEn
              ? "Accounts become Dormant after 6 months of inactivity. Your remaining quota stays safely stored."
              : "Akun menjadi Dormant kalau tidak ada aktivitas selama 6 bulan. Sisa quota tetap tersimpan."}
          </p>
        </div>
      </div>
    </div>
  );
}
