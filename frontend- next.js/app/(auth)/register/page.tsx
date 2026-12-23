"use client";

import React, { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  Building2,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  Phone,
  User,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { showAppToast } from "@/components/ui/GlobalToast";
import { AuthSplitLayout } from "../components/AuthSplitLayout";
import { GoogleIcon } from "../components/AuthLayout";

function RegisterContent() {
  const router = useRouter();
  const { register, isLoading } = useAuth();

  const [businessName, setBusinessName] = useState("");
  const [picName, setPicName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [agreeTerms, setAgreeTerms] = useState(false);

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const cleanBiz = businessName.trim();
    const cleanPic = picName.trim();
    const cleanPhone = phone.trim();
    const cleanEmail = email.trim().toLowerCase();
    const cleanPass = password.trim();

    if (!cleanBiz || !cleanPic || !cleanPhone || !cleanEmail || !cleanPass) {
      const msg = "Semua kolom formulir pendaftaran wajib diisi.";
      setError(msg);
      showAppToast({ title: "Data belum lengkap", subtitle: msg, variant: "warning" });
      return;
    }

    if (cleanPhone.length > 50) {
      const msg = "Nomor telepon maksimal 50 karakter.";
      setError(msg);
      showAppToast({ title: "Nomor telepon tidak valid", subtitle: msg, variant: "warning" });
      return;
    }

    const passByteLength = new TextEncoder().encode(cleanPass).length;
    if (passByteLength < 8 || passByteLength > 72) {
      const msg = "Password harus terdiri dari 8 hingga 72 karakter.";
      setError(msg);
      showAppToast({ title: "Password tidak valid", subtitle: msg, variant: "warning" });
      return;
    }

    if (cleanPass !== confirmPassword.trim()) {
      const msg = "Konfirmasi password tidak cocok.";
      setError(msg);
      showAppToast({ title: "Password tidak cocok", subtitle: msg, variant: "warning" });
      return;
    }

    if (!agreeTerms) {
      const msg = "Anda harus menyetujui syarat dan ketentuan terlebih dahulu.";
      setError(msg);
      showAppToast({ title: "Persetujuan diperlukan", subtitle: msg, variant: "warning" });
      return;
    }

    const res = await register({
      nama_bisnis: cleanBiz,
      name: cleanPic,
      email: cleanEmail,
      phone: cleanPhone,
      password: cleanPass,
    });

    if (res.success) {
      if (res.autoLoggedIn !== false) {
        showAppToast({
          title: "Pendaftaran berhasil",
          subtitle: "Akun Anda aktif. Mengalihkan ke dashboard...",
          variant: "success",
        });
        router.push("/dashboard");
      } else {
        showAppToast({
          title: "Pendaftaran berhasil",
          subtitle: res.message || "Silakan masuk menggunakan akun yang baru dibuat.",
          variant: "info",
        });
        router.push("/login");
      }
    } else {
      const msg = res.message || "Gagal melakukan pendaftaran akun.";
      setError(msg);
      showAppToast({ title: "Pendaftaran gagal", subtitle: msg, variant: "danger" });
    }
  };

  return (
    <AuthSplitLayout
      autoCycle={true}
      bannerTitle="Setiap cerita layak dirayakan."
      bannerSubtitle="Daftar sekali, buat invitation kapan saja."
    >
      {/* Header */}
      <div className="text-center mb-4">
        <h1 className="font-serif text-2xl font-bold tracking-tight text-[#24140B] leading-tight">
          Buat akun baru
        </h1>
        <p className="mt-1 text-xs sm:text-sm text-[#6E6056]">
          Mulai kelola undangan digital klien Anda bersama InviteU
        </p>
      </div>

      {/* Error Alert */}
      {error && (
        <div
          role="alert"
          className="mb-4 flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50/90 px-3.5 py-2.5 text-xs text-red-700"
        >
          <AlertCircle className="h-4 w-4 shrink-0 text-red-500 mt-0.5" aria-hidden="true" />
          <span className="leading-relaxed">{error}</span>
        </div>
      )}

      {/* Google OAuth */}
      <Link href="/login/google?role=partner&mode=register" className="block w-full">
        <button
          type="button"
          className="inline-flex h-10.5 w-full items-center justify-center gap-2.5 rounded-lg border border-[#DDD4C8] bg-white px-4 text-sm font-medium text-[#24140B] shadow-2xs transition hover:bg-[#FAF6F0] hover:border-[#CBBDA9] cursor-pointer"
        >
          <GoogleIcon />
          <span>Daftar dengan Google</span>
        </button>
      </Link>

      {/* Divider */}
      <div className="my-4 flex items-center gap-3">
        <div className="h-px flex-1 bg-[#EAE2D7]" />
        <span className="text-[11px] font-medium text-[#9A8B7E]">atau daftar dengan email</span>
        <div className="h-px flex-1 bg-[#EAE2D7]" />
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-3.5">
        {/* Nama Bisnis */}
        <div className="space-y-1">
          <label
            htmlFor="reg-business"
            className="block text-xs font-semibold text-[#3B2A1E]"
          >
            Nama Bisnis
          </label>
          <div className="relative">
            <Building2
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9B8C7F]"
              aria-hidden="true"
            />
            <input
              id="reg-business"
              type="text"
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
              placeholder="Contoh: Studio Kumtura"
              required
              className="h-10.5 w-full rounded-lg border border-[#DDD4C8] bg-white pl-9.5 pr-3 text-sm text-[#24140B] placeholder:text-[#A99C91] transition focus:border-[#C87E1E] focus:outline-none focus:ring-4 focus:ring-[#F5A638]/15"
            />
          </div>
        </div>

        {/* Nama PIC & Nomor Telepon */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1">
            <label
              htmlFor="reg-pic"
              className="block text-xs font-semibold text-[#3B2A1E]"
            >
              Nama Lengkap (PIC)
            </label>
            <div className="relative">
              <User
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9B8C7F]"
                aria-hidden="true"
              />
              <input
                id="reg-pic"
                type="text"
                autoComplete="name"
                value={picName}
                onChange={(e) => setPicName(e.target.value)}
                placeholder="Nama lengkap"
                required
                className="h-10.5 w-full rounded-lg border border-[#DDD4C8] bg-white pl-9.5 pr-3 text-sm text-[#24140B] placeholder:text-[#A99C91] transition focus:border-[#C87E1E] focus:outline-none focus:ring-4 focus:ring-[#F5A638]/15"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label
              htmlFor="reg-phone"
              className="block text-xs font-semibold text-[#3B2A1E]"
            >
              Nomor Telepon
            </label>
            <div className="relative">
              <Phone
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9B8C7F]"
                aria-hidden="true"
              />
              <input
                id="reg-phone"
                type="tel"
                autoComplete="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="0812 3456 7890"
                required
                className="h-10.5 w-full rounded-lg border border-[#DDD4C8] bg-white pl-9.5 pr-3 text-sm text-[#24140B] placeholder:text-[#A99C91] transition focus:border-[#C87E1E] focus:outline-none focus:ring-4 focus:ring-[#F5A638]/15"
              />
            </div>
          </div>
        </div>

        {/* Email */}
        <div className="space-y-1">
          <label
            htmlFor="reg-email"
            className="block text-xs font-semibold text-[#3B2A1E]"
          >
            Alamat Email
          </label>
          <div className="relative">
            <Mail
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9B8C7F]"
              aria-hidden="true"
            />
            <input
              id="reg-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nama@perusahaan.id"
              required
              className="h-10.5 w-full rounded-lg border border-[#DDD4C8] bg-white pl-9.5 pr-3 text-sm text-[#24140B] placeholder:text-[#A99C91] transition focus:border-[#C87E1E] focus:outline-none focus:ring-4 focus:ring-[#F5A638]/15"
            />
          </div>
        </div>

        {/* Password & Konfirmasi Password */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1">
            <label
              htmlFor="reg-password"
              className="block text-xs font-semibold text-[#3B2A1E]"
            >
              Password
            </label>
            <div className="relative">
              <Lock
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9B8C7F]"
                aria-hidden="true"
              />
              <input
                id="reg-password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Min. 8 karakter"
                required
                className="h-10.5 w-full rounded-lg border border-[#DDD4C8] bg-white pl-9.5 pr-10 text-sm text-[#24140B] placeholder:text-[#A99C91] transition focus:border-[#C87E1E] focus:outline-none focus:ring-4 focus:ring-[#F5A638]/15 [&::-ms-reveal]:hidden [&::-ms-clear]:hidden"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Sembunyikan password" : "Tampilkan password"}
                className="absolute right-1.5 top-1/2 -translate-y-1/2 inline-flex h-7 w-7 items-center justify-center rounded-md text-[#8A7B70] hover:bg-[#F5EFE6] hover:text-[#24140B] transition cursor-pointer"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Eye className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          <div className="space-y-1">
            <label
              htmlFor="reg-confirm-password"
              className="block text-xs font-semibold text-[#3B2A1E]"
            >
              Konfirmasi Password
            </label>
            <div className="relative">
              <Lock
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9B8C7F]"
                aria-hidden="true"
              />
              <input
                id="reg-confirm-password"
                type={showConfirmPassword ? "text" : "password"}
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Ulangi password"
                required
                className="h-10.5 w-full rounded-lg border border-[#DDD4C8] bg-white pl-9.5 pr-10 text-sm text-[#24140B] placeholder:text-[#A99C91] transition focus:border-[#C87E1E] focus:outline-none focus:ring-4 focus:ring-[#F5A638]/15 [&::-ms-reveal]:hidden [&::-ms-clear]:hidden"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword((prev) => !prev)}
                aria-label={
                  showConfirmPassword
                    ? "Sembunyikan konfirmasi password"
                    : "Tampilkan konfirmasi password"
                }
                className="absolute right-1.5 top-1/2 -translate-y-1/2 inline-flex h-7 w-7 items-center justify-center rounded-md text-[#8A7B70] hover:bg-[#F5EFE6] hover:text-[#24140B] transition cursor-pointer"
              >
                {showConfirmPassword ? (
                  <EyeOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Eye className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Terms Checkbox */}
        <label
          htmlFor="terms"
          className="flex items-start gap-2.5 pt-1 text-xs text-[#6E6056] select-none cursor-pointer leading-relaxed"
        >
          <input
            type="checkbox"
            id="terms"
            checked={agreeTerms}
            onChange={(e) => setAgreeTerms(e.target.checked)}
            className="mt-0.5 h-4 w-4 rounded border-[#CFC4B7] accent-[#24140B] cursor-pointer shrink-0"
          />
          <span>
            Saya menyetujui{" "}
            <span className="font-semibold text-[#24140B]">Syarat &amp; Ketentuan</span>{" "}
            serta{" "}
            <span className="font-semibold text-[#24140B]">Kebijakan Privasi</span>{" "}
            InviteU.
          </span>
        </label>

        {/* Submit */}
        <button
          type="submit"
          disabled={!agreeTerms || isLoading}
          className="mt-1 inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#24140B] px-4 text-sm font-semibold text-white shadow-xs transition hover:bg-[#3A2215] focus:outline-none focus:ring-4 focus:ring-[#24140B]/15 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-[#24140B]"
        >
          {isLoading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>Mendaftarkan...</span>
            </>
          ) : (
            <span>Buat Akun</span>
          )}
        </button>
      </form>

      {/* Footer Login Link */}
      <p className="mt-5 text-center text-xs text-[#6E6056]">
        Sudah punya akun?{" "}
        <Link
          href="/login"
          className="font-semibold text-[#B86A0E] hover:text-[#8E4F06] hover:underline transition"
        >
          Masuk
        </Link>
      </p>
    </AuthSplitLayout>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#FAF8F5]" />}>
      <RegisterContent />
    </Suspense>
  );
}
