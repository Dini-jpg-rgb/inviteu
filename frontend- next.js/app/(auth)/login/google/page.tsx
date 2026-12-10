"use client";

import React, { useEffect, useRef, useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { showAppToast } from "@/components/ui/GlobalToast";
import { AuthSplitLayout } from "../../components/AuthSplitLayout";

function GoogleAuthFlowContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const roleParam = searchParams?.get("role");
  const role: "partner" | "admin" | "designer" =
    roleParam === "admin" || roleParam === "designer" ? roleParam : "partner";
  const isRegisterMode = searchParams?.get("mode") === "register";
  const statusParam = searchParams?.get("status");
  const messageParam = searchParams?.get("message");

  const { loginWithGoogle } = useAuth();
  const hasTriggeredRef = useRef(false);
  const [statusMessage, setStatusMessage] = useState<string>(
    statusParam === "success"
      ? "Memverifikasi sesi Google Anda..."
      : statusParam === "error"
      ? messageParam || "Autentikasi Google gagal. Mengalihkan kembali..."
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
      const errorMsg =
        messageParam?.trim() || "Autentikasi Google gagal. Silakan coba lagi.";
      setStatusMessage(errorMsg);
      showAppToast({
        title: "Autentikasi Google gagal",
        subtitle: errorMsg,
        variant: "danger",
      });
      router.replace(backLoginUrl);
      return;
    }

    if (statusParam === "success") {
      const finalizeGoogleLogin = async () => {
        const res = await loginWithGoogle(role);
        if (res.success && res.role) {
          const targetDashboard =
            res.role === "admin"
              ? "/admin/dashboard"
              : res.role === "designer"
              ? "/designer/dashboard"
              : "/dashboard";
          showAppToast({
            title: "Berhasil masuk dengan Google",
            subtitle: `Selamat datang di ${portalLabel} InviteU.`,
            variant: "success",
          });
          router.replace(targetDashboard);
        } else {
          const errorMsg =
            res.message || "Gagal memverifikasi sesi Google. Silakan coba lagi.";
          setStatusMessage(errorMsg);
          showAppToast({
            title: "Autentikasi Google gagal",
            subtitle: errorMsg,
            variant: "danger",
          });
          router.replace(backLoginUrl);
        }
      };

      void finalizeGoogleLogin();
      return;
    }

    // Inisiasi OAuth Google nyata melalui Next.js Route Handler proxy
    const oauthStartUrl = `/api/auth/google?role=${encodeURIComponent(role)}${
      isRegisterMode ? "&mode=register" : ""
    }`;
    window.location.replace(oauthStartUrl);
  }, [
    backLoginUrl,
    isRegisterMode,
    loginWithGoogle,
    messageParam,
    portalLabel,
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
