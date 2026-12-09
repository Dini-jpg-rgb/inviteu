"use client";

import React, { useEffect, useMemo, useState } from "react";
import { AlertTriangle, Pencil } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useUserManagement } from "@/context/UserManagementContext";
import { useDesignerTemplates } from "../DesignerTemplatesContext";
import { normalizeDesignerStatus } from "../components/DesignerStatusTag";
import { showAppToast } from "@/components/ui/GlobalToast";

export default function DesignerProfilePage() {
  const { user, updateUserPassword } = useAuth();
  const { getDesignerStatus } = useUserManagement();
  const { templates } = useDesignerTemplates();

  const [lang, setLang] = useState<"ID" | "EN">("ID");
  const isEn = lang === "EN";

  const hasPassword = user ? user.has_password !== false : true;
  const accountEmail = user?.email || "designer@inviteu.id";
  const currentStatus = getDesignerStatus(accountEmail);
  const isAccountActive = currentStatus === "active";

  // View vs Edit mode
  const [isEditing, setIsEditing] = useState(false);

  // Profil desainer fields
  const [name, setName] = useState(user?.name || "Lead Designer InviteU");
  const [whatsapp, setWhatsapp] = useState("0812 3456 7890");
  const [savedNameSnapshot, setSavedNameSnapshot] = useState(
    user?.name || "Lead Designer InviteU"
  );
  const [savedWhatsappSnapshot, setSavedWhatsappSnapshot] = useState("0812 3456 7890");
  const [profileFeedback, setProfileFeedback] = useState<string | null>(null);

  // Ubah / Buat kata sandi fields
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [passwordSuccess, setPasswordSuccess] = useState<string | null>(null);

  useEffect(() => {
    try {
      const savedLang = localStorage.getItem("inviteu_designer_lang");
      if (savedLang === "EN" || savedLang === "ID") setLang(savedLang);
      const savedName = localStorage.getItem("inviteu_designer_name");
      if (user?.auth_provider === "google" && user?.name) {
        setName(user.name);
        setSavedNameSnapshot(user.name);
      } else if (savedName) {
        setName(savedName);
        setSavedNameSnapshot(savedName);
      }
      const savedPhone = localStorage.getItem("inviteu_designer_phone");
      if (savedPhone) {
        setWhatsapp(savedPhone);
        setSavedWhatsappSnapshot(savedPhone);
      }
    } catch {
      // ignore
    }
  }, [user?.auth_provider, user?.name]);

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

  const handleChangeLang = (next: "ID" | "EN") => {
    setLang(next);
    try {
      localStorage.setItem("inviteu_designer_lang", next);
    } catch {
      // ignore
    }
  };

  const publishedCount = useMemo(
    () =>
      templates.filter((t) => normalizeDesignerStatus(t.status) === "approved")
        .length,
    [templates]
  );

  const handleSaveDesignerProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isEditing) return;
    const cleanName = name.trim() || "Lead Designer InviteU";
    const cleanWa = whatsapp.trim() || "0812 3456 7890";

    try {
      localStorage.setItem("inviteu_designer_name", cleanName);
      localStorage.setItem("inviteu_designer_phone", cleanWa);
      window.dispatchEvent(new Event("inviteu_designer_profile_updated"));
    } catch {
      // ignore
    }

    setName(cleanName);
    setWhatsapp(cleanWa);
    setSavedNameSnapshot(cleanName);
    setSavedWhatsappSnapshot(cleanWa);
    setIsEditing(false);

    setProfileFeedback(
      isEn
        ? "Designer profile changes saved."
        : "Perubahan profil desainer berhasil disimpan."
    );
    showAppToast({
      title: isEn
        ? "Designer profile saved"
        : "Perubahan profil berhasil disimpan",
      subtitle: `${cleanName} · ${cleanWa}`,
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
              ? "Manage your designer details, security, and account language."
              : "Kelola data desainer, keamanan, dan bahasa akunmu."}
          </p>
        </div>

        {/* Top-Right Controls: Language Toggle (ID | EN) + Edit Profil */}
        <div className="flex items-center gap-2.5 self-start sm:self-center">
          <div className="inline-flex items-center rounded-[4px] border border-[#e5dcd0] bg-white overflow-hidden">
            <button
              type="button"
              onClick={() => handleChangeLang("ID")}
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
              onClick={() => handleChangeLang("EN")}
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
              <Pencil size={13} />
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

      {!isAccountActive && (
        <div className="rounded-[4px] border border-[#f2c5c5] bg-[#f8e1e1] p-3.5 text-xs text-[#a32a2a] flex items-start gap-2.5">
          <AlertTriangle size={16} className="shrink-0 mt-0.5" />
          <div>
            <p className="font-bold m-0">
              {isEn ? "Account Deactivated" : "Akun Dinonaktifkan"}
            </p>
            <p className="mt-0.5 mb-0">
              {isEn
                ? "New template submissions are temporarily restricted by the administrator."
                : "Pengajuan template baru dibatasi sementara oleh administrator."}
            </p>
          </div>
        </div>
      )}

      {/* 2. TWO-COLUMN LAYOUT */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* LEFT COLUMN (8 cols): Profil desainer + Ubah kata sandi */}
        <div className="lg:col-span-8 space-y-5">
          {/* Card 1: Profil desainer */}
          <form
            onSubmit={handleSaveDesignerProfile}
            className="bg-white rounded-[4px] border border-[#ece4da] p-5 sm:p-6"
          >
            <h2 className="text-sm sm:text-[15px] font-bold text-[#24140b]">
              {isEn ? "Designer profile" : "Profil desainer"}
            </h2>
            <p className="text-xs text-[#7c6f65] mt-0.5">
              {isEn
                ? "This information is used for template creator credits and communications from InviteU."
                : "Data ini dipakai untuk identitas kreator template dan komunikasi dari InviteU."}
            </p>

            <div className="mt-5 space-y-4">
              {/* Row 1: Nama */}
              <div>
                <label
                  htmlFor="designer-name"
                  className="block text-xs font-medium text-[#4a3b31] mb-1.5"
                >
                  {isEn ? "Name" : "Nama"}
                </label>
                <input
                  id="designer-name"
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
                  htmlFor="designer-email"
                  className="block text-xs font-medium text-[#4a3b31] mb-1.5"
                >
                  Email
                </label>
                <input
                  id="designer-email"
                  type="email"
                  value={accountEmail}
                  readOnly
                  disabled
                  className="w-full bg-[#ece4d8] border border-[#dfd5c7] rounded-[4px] px-3.5 py-2.5 text-xs text-[#6e6054] cursor-not-allowed select-none"
                />
                <p className="text-[11px] text-[#7c6f65] mt-1.5">
                  {isEn
                    ? "Email cannot be changed. Contact the administrator if you need to update it."
                    : "Email tidak bisa diubah. Hubungi administrator kalau perlu menggantinya."}
                </p>
              </div>

              {/* Row 3: Nomor WhatsApp */}
              <div>
                <label
                  htmlFor="designer-whatsapp"
                  className="block text-xs font-medium text-[#4a3b31] mb-1.5"
                >
                  {isEn ? "WhatsApp number" : "Nomor WhatsApp"}
                </label>
                <input
                  id="designer-whatsapp"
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

          {/* Card 2: Buat / Ubah kata sandi */}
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
                    htmlFor="designer-current-password"
                    className="block text-xs font-medium text-[#4a3b31] mb-1.5"
                  >
                    {isEn ? "Current password" : "Kata sandi saat ini"}
                  </label>
                  <input
                    id="designer-current-password"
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
                    htmlFor="designer-new-password"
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
                    id="designer-new-password"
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
                    htmlFor="designer-confirm-password"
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
                    id="designer-confirm-password"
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
        </div>

        {/* RIGHT COLUMN (4 cols): Status akun */}
        <div className="lg:col-span-4 bg-white rounded-[4px] border border-[#ece4da] p-5 sm:p-6">
          <h2 className="text-sm sm:text-[15px] font-bold text-[#24140b]">
            {isEn ? "Account status" : "Status akun"}
          </h2>

          <div className="flex flex-wrap items-center gap-2 mt-2.5">
            <span
              className={`inline-flex items-center px-2.5 py-0.5 rounded-[4px] text-[11px] font-semibold ${isAccountActive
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
              <span className="text-[#7c6f65]">Role</span>
              <span className="font-semibold text-[#24140b]">Designer</span>
            </div>
            <div className="py-2.5 flex items-center justify-between gap-2">
              <span className="text-[#7c6f65]">
                {isEn ? "Joined" : "Bergabung"}
              </span>
              <span className="font-semibold text-[#24140b]">
                {isEn ? "September 3, 2026" : "3 September 2026"}
              </span>
            </div>
            <div className="py-2.5 flex items-center justify-between gap-2">
              <span className="text-[#7c6f65]">
                {isEn ? "Published templates" : "Template dirilis"}
              </span>
              <span className="font-semibold text-[#24140b]">
                {publishedCount} template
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
              ? "An active account is required to submit new templates, upload design revisions, and publish updates to the catalog."
              : "Status aktif diperlukan untuk mengajukan template baru, mengunggah revisi desain, dan menerbitkan pembaruan ke katalog."}
          </p>
        </div>
      </div>
    </div>
  );
}
