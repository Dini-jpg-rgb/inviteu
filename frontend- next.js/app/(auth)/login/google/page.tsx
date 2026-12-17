"use client";

import React, { useEffect, useRef, useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { showAppToast } from "@/components/ui/GlobalToast";
import { AuthSplitLayout } from "../../components/AuthSplitLayout";

function formatGoogleAuthError(raw?: string | null): string {
  const trimmed = (raw || "").trim();
  if (!trimmed) {
    return "Autentikasi Google gagal. Silakan coba lagi.";
  }
  const lower = trimmed.toLowerCase();
  if (lower.includes("already exists")) {
    return "Email ini sudah terdaftar secara manual. Silakan masuk menggunakan email dan password Anda.";
  }
  if (lower.includes("only available for partner")) {
    return "Login dengan Google hanya tersedia untuk akun Partner.";
  }
  if (lower.includes("not active")) {
    return "Akun Anda tidak aktif. Silakan hubungi administrator InviteU.";
  }
  if (lower.includes("cancelled") || lower.includes("denied")) {
    return "Login dengan Google dibatalkan.";
  }
  if (lower.includes("invalid oauth state") || lower.includes("expired google login code")) {
    return "Sesi verifikasi Google tidak valid atau sudah kedaluwarsa. Silakan coba lagi.";
  }
  if (lower.includes("not configured")) {
    return "Autentikasi Google belum dikonfigurasi pada server backend.";
  }
  if (lower.includes("email is not verified")) {
    return "Email akun Google Anda belum terverifikasi.";
  }
  return trimmed;
}

function sanitizeCallbackUrl(raw?: string | null): string {
  if (!raw) return "/dashboard";
  const trimmed = raw.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//")) return "/dashboard";
  if (trimmed.startsWith("/login") || trimmed.startsWith("/register")) return "/dashboard";
  return trimmed;
}

function GoogleAuthFlowContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const roleParam = searchParams?.get("role");
  const role: "partner" | "admin" | "designer" =
    roleParam === "admin" || roleParam === "designer" ? roleParam : "partner";
  const isRegisterMode = searchParams?.get("mode") === "register";
  const statusParam = searchParams?.get("status");
  const messageParam = searchParams?.get("message");
  const callbackUrl = sanitizeCallbackUrl(searchParams?.get("callbackUrl"));

  const { loginWithGoogle } = useAuth();
  const hasTriggeredRef = useRef(false);
  const [statusMessage, setStatusMessage] = useState<string>(
    statusParam === "success"
      ? "Memverifikasi sesi Google Anda..."
      : statusParam === "error"
      ? formatGoogleAuthError(messageParam)
      : "Mengarahkan ke halaman autentikasi Google..."
  );

  const portalLabel =
    role === "admin"
      ? "Portal Admin"
      : role === "designer"
      ? "Portal Designer"
      : "Portal Partner";

  const backLoginUrl =
    role === "admin"
      ? "/login/admin"
      : role === "designer"
      ? "/login/designer"
      : "/login";

  useEffect(() => {
    if (hasTriggeredRef.current) return;
    hasTriggeredRef.current = true;

    if (statusParam === "error") {
      const errorMsg = formatGoogleAuthError(messageParam);
      setStatusMessage(errorMsg);
      showAppToast({
        title: "Autentikasi Google gagal",
        subtitle: errorMsg,
        variant: "danger",
      });
      router.replace(backLoginUrl);
      return;
    }

    if (role !== "partner") {
      const errorMsg = "Login dengan Google hanya tersedia untuk akun Partner.";
      setStatusMessage(errorMsg);
      showAppToast({
        title: "Autentikasi Google tidak tersedia",
        subtitle: errorMsg,
        variant: "warning",
      });
      router.replace(backLoginUrl);
      return;
    }

    if (statusParam === "success") {
      const finalizeGoogleLogin = async () => {
        const res = await loginWithGoogle("partner");
        if (res.success && res.role === "partner") {
          showAppToast({
            title: "Berhasil masuk dengan Google",
            subtitle: "Selamat datang di Portal Partner InviteU.",
            variant: "success",
          });
          router.replace(callbackUrl);
        } else {
          const errorMsg =
            res.message || "Gagal memverifikasi sesi Google. Silakan coba lagi.";
          setStatusMessage(errorMsg);
          showAppToast({
            title: "Autentikasi Google gagal",
            subtitle: errorMsg,
            variant: "danger",
          });
          router.replace("/login");
        }
      };

      void finalizeGoogleLogin();
      return;
    }

    // Inisiasi OAuth Google nyata melalui Next.js Route Handler -> Backend Golang
    const params = new URLSearchParams({ role: "partner" });
    if (isRegisterMode) params.set("mode", "register");
    if (callbackUrl && callbackUrl !== "/dashboard") {
      params.set("callbackUrl", callbackUrl);
    }
    window.location.replace(`/api/auth/google?${params.toString()}`);
  }, [
    backLoginUrl,
    callbackUrl,
    isRegisterMode,
    loginWithGoogle,
    messageParam,
    role,
    router,
    statusParam,
  ]);

  return (
    <AuthSplitLayout
      showcaseTheme={role === "designer" ? "sage" : "orange"}
      bannerTitle="Satu klik menuju dashboard."
      bannerSubtitle="Masuk cepat dengan akun Google."
      portalLabel={portalLabel}
      currentRole={role}
    >
      {/* Title & Subtitle */}
      <div className="text-center mb-4">
        <h1 className="font-serif text-2xl sm:text-[26px] font-bold text-zinc-900 tracking-tight leading-tight">
          {isRegisterMode ? "Daftar dengan Google" : "Masuk dengan Google"}
        </h1>
        <p className="text-xs text-zinc-500 font-normal mt-1">
          untuk melanjutkan ke InviteU ({role === "admin" ? "Admin" : role === "designer" ? "Designer" : "Partner"})
        </p>
      </div>

      {/* Status Box */}
      <div className="border border-zinc-200 rounded-[4px] p-5 bg-[#faf6f0] flex flex-col items-center text-center gap-3">
        {statusParam !== "error" && (
          <div className="w-7 h-7 rounded-full border-2 border-[#d97706] border-t-transparent animate-spin" />
        )}
        <p className="text-xs sm:text-sm font-medium text-zinc-800 leading-relaxed">
          {statusMessage}
        </p>
        <p className="text-[11px] text-zinc-500">
          Mohon tunggu sebentar, jangan tutup halaman ini.
        </p>
      </div>

      {/* Footer Return to Login */}
      <div className="text-center mt-4 text-xs text-zinc-500">
        Kembali ke{" "}
        <Link
          href={backLoginUrl}
          className="font-bold text-[#d97706] hover:text-[#b45309] hover:underline"
        >
          Login
        </Link>
      </div>
    </AuthSplitLayout>
  );
}

export default function GoogleAccountPickerPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white" />}>
      <GoogleAuthFlowContent />
    </Suspense>
  );
}
