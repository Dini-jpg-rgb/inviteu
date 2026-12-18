"use client";

import React, { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertCircle, Eye, EyeOff, Loader2, Lock, Mail } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { showAppToast } from "@/components/ui/GlobalToast";
import { AuthSplitLayout } from "../../components/AuthSplitLayout";
import { GoogleIcon } from "../../components/AuthLayout";

function resolvePostLoginDestination(
  role: "partner" | "admin" | "designer" | undefined,
  rawCallbackUrl: string | null
): string {
  const safeCallback =
    rawCallbackUrl && rawCallbackUrl.startsWith("/") && !rawCallbackUrl.startsWith("//")
      ? rawCallbackUrl
      : null;

  if (role === "admin") {
    if (safeCallback && safeCallback.startsWith("/admin")) {
      return safeCallback === "/admin" ? "/admin/dashboard" : safeCallback;
    }
    return "/admin/dashboard";
  }

  if (role === "designer") {
    if (safeCallback && safeCallback.startsWith("/designer")) {
      return safeCallback === "/designer" ? "/designer/dashboard" : safeCallback;
    }
    return "/designer/dashboard";
  }

  if (
    safeCallback &&
    !safeCallback.startsWith("/admin") &&
    !safeCallback.startsWith("/designer") &&
    !safeCallback.startsWith("/login")
  ) {
    return safeCallback;
  }
  return "/dashboard";
}

function UnifiedLoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const rawCallbackUrl = searchParams?.get("callbackUrl") || null;

  const { login, isLoading } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const cleanEmail = email.trim().toLowerCase();
    const cleanPassword = password.trim();

    if (!cleanEmail || !cleanPassword) {
      const msg = "Email dan password wajib diisi.";
      setError(msg);
      showAppToast({ title: "Data belum lengkap", subtitle: msg, variant: "warning" });
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      const msg = "Masukkan alamat email yang valid untuk masuk.";
      setError(msg);
      showAppToast({ title: "Format email tidak valid", subtitle: msg, variant: "warning" });
      return;
    }

    // Autentikasi terpadu: backend menentukan role (partner / admin / designer) secara otomatis
    const res = await login(cleanEmail, cleanPassword, true);

    if (res.success) {
      const destination = resolvePostLoginDestination(res.role, rawCallbackUrl);
      showAppToast({
        title: "Berhasil masuk",
        subtitle: "Selamat datang kembali di InviteU.",
        variant: "success",
      });
      router.push(destination);
    } else {
      const msg = res.message || "Gagal masuk. Periksa kembali email dan password Anda.";
      setError(msg);
      showAppToast({ title: "Gagal masuk", subtitle: msg, variant: "danger" });
    }
  };

  const googleHref =
    rawCallbackUrl && rawCallbackUrl !== "/dashboard"
      ? `/login/google?role=partner&callbackUrl=${encodeURIComponent(rawCallbackUrl)}`
      : "/login/google?role=partner";

  return (
    <AuthSplitLayout
      autoCycle={true}
      bannerTitle="Satu link, satu cerita."
      bannerSubtitle="Buat dan bagikan invitation digital untuk klienmu."
    >
      {/* Header */}
      <div className="text-center mb-5">
        <h1 className="font-serif text-2xl font-bold tracking-tight text-[#24140B] leading-tight">
          Selamat datang kembali
        </h1>
        <p className="mt-1 text-xs sm:text-sm text-[#6E6056]">
          Masukkan email dan password Anda untuk melanjutkan
        </p>
      </div>

      {/* Error Alert */}
      {error && (
        <div
          role="alert"
          className="mb-5 flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50/90 px-3.5 py-2.5 text-xs text-red-700"
        >
          <AlertCircle className="h-4 w-4 shrink-0 text-red-500 mt-0.5" aria-hidden="true" />
          <span className="leading-relaxed">{error}</span>
        </div>
      )}

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Email */}
        <div className="space-y-1.5">
          <label
            htmlFor="login-email"
            className="block text-xs font-semibold text-[#3B2A1E]"
          >
            Alamat Email
          </label>
          <div className="relative">
            <Mail
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9B8C7F]"
              aria-hidden="true"
            />
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nama@email.com"
              required
              className="h-11 w-full rounded-lg border border-[#DDD4C8] bg-white pl-10 pr-3.5 text-sm text-[#24140B] placeholder:text-[#A99C91] transition focus:border-[#C87E1E] focus:outline-none focus:ring-4 focus:ring-[#F5A638]/15"
            />
          </div>
        </div>

        {/* Password */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="login-password"
              className="block text-xs font-semibold text-[#3B2A1E]"
            >
              Password
            </label>
            <Link
              href="/forgot-password"
              className="text-xs font-medium text-[#B86A0E] hover:text-[#8E4F06] hover:underline transition"
            >
              Lupa password?
            </Link>
          </div>
          <div className="relative">
            <Lock
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9B8C7F]"
              aria-hidden="true"
            />
            <input
              id="login-password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Masukkan password Anda"
              required
              className="h-11 w-full rounded-lg border border-[#DDD4C8] bg-white pl-10 pr-11 text-sm text-[#24140B] placeholder:text-[#A99C91] transition focus:border-[#C87E1E] focus:outline-none focus:ring-4 focus:ring-[#F5A638]/15 [&::-ms-reveal]:hidden [&::-ms-clear]:hidden"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Sembunyikan password" : "Tampilkan password"}
              className="absolute right-2 top-1/2 -translate-y-1/2 inline-flex h-8 w-8 items-center justify-center rounded-md text-[#8A7B70] hover:bg-[#F5EFE6] hover:text-[#24140B] transition cursor-pointer"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Eye className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={isLoading}
          className="mt-1 inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#24140B] px-4 text-sm font-semibold text-white shadow-xs transition hover:bg-[#3A2215] focus:outline-none focus:ring-4 focus:ring-[#24140B]/15 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {isLoading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>Memproses...</span>
            </>
          ) : (
            <span>Masuk</span>
          )}
        </button>
      </form>

      {/* Divider */}
      <div className="my-5 flex items-center gap-3">
        <div className="h-px flex-1 bg-[#EAE2D7]" />
        <span className="text-[11px] font-medium text-[#9A8B7E]">atau</span>
        <div className="h-px flex-1 bg-[#EAE2D7]" />
      </div>

      {/* Google OAuth */}
      <Link href={googleHref} className="block w-full">
        <button
          type="button"
          className="inline-flex h-11 w-full items-center justify-center gap-2.5 rounded-lg border border-[#DDD4C8] bg-white px-4 text-sm font-medium text-[#24140B] shadow-2xs transition hover:bg-[#FAF6F0] hover:border-[#CBBDA9] cursor-pointer"
        >
          <GoogleIcon />
          <span>Lanjutkan dengan Google</span>
        </button>
      </Link>

      {/* Register Footer */}
      <p className="mt-6 text-center text-xs text-[#6E6056]">
        Belum punya akun?{" "}
        <Link
          href="/register"
          className="font-semibold text-[#B86A0E] hover:text-[#8E4F06] hover:underline transition"
        >
          Daftar sekarang
        </Link>
      </p>
    </AuthSplitLayout>
  );
}

export default function UnifiedLoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#FAF8F5]" />}>
      <UnifiedLoginForm />
    </Suspense>
  );
}
