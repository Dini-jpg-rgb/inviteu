"use client";

import React, { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { showAppToast } from "@/components/ui/GlobalToast";
import { AuthSplitLayout } from "../../components/AuthSplitLayout";
import { GoogleIcon } from "../../components/AuthLayout";

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams?.get("callbackUrl") || "/dashboard";

  const { login, isLoading } = useAuth();

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const cleanIdentifier = identifier.trim().toLowerCase();
    const cleanPassword = password.trim();

    if (!cleanIdentifier || !cleanPassword) {
      const msg = "Email dan password wajib diisi";
      setError(msg);
      showAppToast({ title: "Data belum lengkap", subtitle: msg, variant: "warning" });
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanIdentifier)) {
      const msg = "Masukkan alamat email yang valid untuk masuk.";
      setError(msg);
      showAppToast({ title: "Format email tidak valid", subtitle: msg, variant: "warning" });
      return;
    }

    const res = await login(cleanIdentifier, cleanPassword, true, "partner");

    if (res.success) {
      showAppToast({
        title: "Berhasil masuk",
        subtitle: "Selamat datang kembali di Portal Partner InviteU.",
        variant: "success",
      });
      router.push(callbackUrl);
    } else {
      const msg = res.message || "Gagal masuk. Periksa kembali email dan password Anda.";
      setError(msg);
      showAppToast({ title: "Gagal masuk", subtitle: msg, variant: "danger" });
    }
  };

  return (
    <AuthSplitLayout
      autoCycle={true}
      bannerTitle="Satu link, satu cerita."
      bannerSubtitle="Buat dan bagikan invitation digital untuk klienmu."
      portalLabel="Portal Partner"
      currentRole="partner"
      showRoleSwitcher={true}
    >
      {/* Title & Subtitle */}
      <div className="text-center mb-3">
        <h1 className="font-serif text-xl sm:text-2xl font-bold text-zinc-900 tracking-tight leading-tight">
          Selamat datang kembali
        </h1>
        <p className="text-[11px] text-zinc-500 font-normal mt-0.5">
          Masuk untuk mengelola invitation klienmu
        </p>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="mb-2.5 p-2 px-3 rounded-[4px] bg-red-50 border border-red-200 text-red-700 text-xs flex items-start gap-2 shadow-2xs">
          <svg className="w-4 h-4 shrink-0 text-red-500 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <div className="flex-1 leading-snug">
            <span>{error}</span>
            {error.includes("Admin") && (
              <Link
                href="/login/admin"
                className="block mt-1 font-bold text-red-900 hover:text-black underline"
              >
                → Buka Halaman Login Admin Sekarang
              </Link>
            )}
            {error.includes("Designer") && (
              <Link
                href="/login/designer"
                className="block mt-1 font-bold text-red-900 hover:text-black underline"
              >
                → Buka Halaman Login Designer Sekarang
              </Link>
            )}
          </div>
        </div>
      )}

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-2.5">
        {/* Email atau Username */}
        <div>
          <label className="block text-[11px] font-semibold text-zinc-700 mb-0.5">
            Email atau Username
          </label>
          <input
            type="text"
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            placeholder="benabednego@email.com"
            required
            className="w-full rounded-[4px] border border-zinc-300 bg-white px-3 py-1.5 text-xs sm:text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-[#f5a638] focus:border-transparent transition"
          />
        </div>

        {/* Password */}
        <div>
          <label className="block text-[11px] font-semibold text-zinc-700 mb-0.5">
            Password
          </label>
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="........"
              required
              className="w-full rounded-[4px] border border-zinc-300 bg-white px-3 py-1.5 pr-10 text-xs sm:text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-[#f5a638] focus:border-transparent transition [&::-ms-reveal]:hidden [&::-ms-clear]:hidden"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? "Sembunyikan password" : "Tampilkan password"}
              className="absolute right-1.5 top-1/2 -translate-y-1/2 inline-flex items-center justify-center p-1.5 text-zinc-500 hover:text-zinc-800 transition cursor-pointer"
            >
              {showPassword ? (
                <EyeOff className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Eye className="w-4 h-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Lupa Password Link (Right aligned) */}
        <div className="flex justify-end pt-0">
          <Link
            href="/forgot-password"
            className="text-[11px] font-semibold text-[#d97706] hover:text-[#b45309] hover:underline transition"
          >
            Lupa password?
          </Link>
        </div>

        {/* Masuk Button */}
        <button
          type="submit"
          disabled={isLoading}
          className="w-full bg-[#24140b] hover:bg-black text-white font-bold text-xs sm:text-sm py-2 px-4 rounded-[4px] shadow-xs transition cursor-pointer disabled:opacity-60"
        >
          {isLoading ? "Memproses..." : "Masuk"}
        </button>
      </form>

      {/* Fixed-height Secondary Actions Slot (Keeps all role forms aligned) */}
      <div className="mt-2.5 min-h-[82px]">
        {/* Divider "atau" */}
        <div className="flex items-center gap-3 mb-2.5">
          <div className="h-[1px] bg-zinc-200 flex-1" />
          <span className="text-zinc-400 text-[10px] font-normal">atau</span>
          <div className="h-[1px] bg-zinc-200 flex-1" />
        </div>

        {/* Masuk dengan Google Button */}
        <Link
          href={
            callbackUrl && callbackUrl !== "/dashboard"
              ? `/login/google?role=partner&callbackUrl=${encodeURIComponent(callbackUrl)}`
              : "/login/google?role=partner"
          }
          className="block w-full"
        >
          <button
            type="button"
            className="w-full bg-white hover:bg-zinc-50 border border-zinc-300 text-zinc-700 font-semibold text-xs py-1.5 px-4 rounded-[4px] shadow-2xs transition flex items-center justify-center gap-2 cursor-pointer"
          >
            <GoogleIcon />
            <span>Masuk dengan Google</span>
          </button>
        </Link>

        {/* Footer Register Link (Hanya untuk Partner) */}
        <div className="text-center mt-2.5 text-xs text-zinc-500">
          Belum punya akun?{" "}
          <Link
            href="/register"
            className="font-bold text-[#d97706] hover:text-[#b45309] hover:underline"
          >
            Daftar
          </Link>
        </div>
      </div>
    </AuthSplitLayout>
  );
}

export default function PartnerLoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white" />}>
      <LoginFormContent />
    </Suspense>
  );
}
