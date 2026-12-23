"use client";

import React, { useState, useEffect, useMemo, Suspense } from "react";
import Link from "next/link";
import Script from "next/script";
import { useSearchParams } from "next/navigation";
import {
  usePartner,
  PACKAGE_CONFIG,
  PackageId,
  PartnerLang,
  getResolvedPackageConfig,
} from "@/context/PartnerContext";
import { getPartnerTemplateBySlug } from "../../templates/data";
import { mapBackendTemplateToPartnerItem } from "@/lib/templates-api";
import { formatAllowedTiersBullet, PackageTierCode } from "../../../(admin)/admin/packages/data";
import { showAppToast } from "@/components/ui/GlobalToast";

type PaymentStage = "CHECKOUT" | "WAITING" | "SUCCESS";
type PaymentCategory = "va" | "qris" | "ewallet";

interface MidtransVAOption {
  code: string;
  label: string;
  shortName: string;
  vaNumber: string;
  billerCode?: string;
}

interface MidtransEwalletOption {
  code: string;
  label: string;
  channelNote: string;
}

const MIDTRANS_VA_OPTIONS: MidtransVAOption[] = [
  {
    code: "bca",
    label: "BCA Virtual Account",
    shortName: "BCA",
    vaNumber: "8077 7012 3456 7890",
  },
  {
    code: "bni",
    label: "BNI Virtual Account",
    shortName: "BNI",
    vaNumber: "8808 7012 3456 7890",
  },
  {
    code: "bri",
    label: "BRI Virtual Account",
    shortName: "BRI",
    vaNumber: "1280 7012 3456 7890",
  },
  {
    code: "echannel",
    label: "Mandiri Bill Payment (Virtual Account)",
    shortName: "Mandiri",
    vaNumber: "7001 2012 3456 7890",
    billerCode: "70012",
  },
  {
    code: "permata",
    label: "Permata Virtual Account",
    shortName: "Permata",
    vaNumber: "8472 7012 3456 7890",
  },
  {
    code: "cimb",
    label: "CIMB Niaga Virtual Account",
    shortName: "CIMB Niaga",
    vaNumber: "8059 7012 3456 7890",
  },
  {
    code: "bsi",
    label: "BSI (Bank Syariah Indonesia) Virtual Account",
    shortName: "BSI",
    vaNumber: "9009 7012 3456 7890",
  },
  {
    code: "danamon",
    label: "Danamon Virtual Account",
    shortName: "Danamon",
    vaNumber: "7915 7012 3456 7890",
  },
  {
    code: "other_va",
    label: "Bank Lainnya (ATM Bersama / Prima / Alto)",
    shortName: "Bank Lainnya",
    vaNumber: "8472 9012 3456 7890",
  },
];

const MIDTRANS_EWALLET_OPTIONS: MidtransEwalletOption[] = [
  { code: "gopay", label: "GoPay", channelNote: "Gojek / GoPay App" },
  { code: "ovo", label: "OVO", channelNote: "OVO App" },
  { code: "dana", label: "DANA", channelNote: "DANA App" },
  { code: "shopeepay", label: "ShopeePay", channelNote: "Shopee / ShopeePay App" },
  { code: "linkaja", label: "LinkAja", channelNote: "LinkAja App" },
  { code: "astrapay", label: "AstraPay", channelNote: "AstraPay App" },
];

const QR_MATRIX: number[][] = [
  [1, 1, 1, 1, 1, 1, 1, 0, 1, 0, 1, 1, 0, 0, 1, 1, 1, 1, 1, 1, 1],
  [1, 0, 0, 0, 0, 0, 1, 0, 0, 1, 0, 1, 1, 0, 1, 0, 0, 0, 0, 0, 1],
  [1, 0, 1, 1, 1, 0, 1, 0, 1, 1, 1, 0, 0, 0, 1, 0, 1, 1, 1, 0, 1],
  [1, 0, 1, 1, 1, 0, 1, 0, 1, 0, 0, 1, 1, 0, 1, 0, 1, 1, 1, 0, 1],
  [1, 0, 1, 1, 1, 0, 1, 0, 0, 1, 1, 0, 1, 0, 1, 0, 1, 1, 1, 0, 1],
  [1, 0, 0, 0, 0, 0, 1, 0, 1, 0, 1, 1, 0, 0, 1, 0, 0, 0, 0, 0, 1],
  [1, 1, 1, 1, 1, 1, 1, 0, 1, 0, 1, 0, 1, 0, 1, 1, 1, 1, 1, 1, 1],
  [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  [1, 1, 0, 1, 0, 1, 1, 1, 0, 1, 1, 0, 1, 1, 0, 1, 1, 0, 1, 0, 1],
  [0, 1, 1, 0, 1, 0, 0, 0, 1, 0, 1, 1, 0, 1, 1, 0, 0, 1, 0, 1, 0],
  [1, 0, 1, 1, 0, 1, 1, 1, 0, 1, 0, 0, 1, 0, 1, 1, 1, 0, 1, 1, 1],
  [0, 1, 0, 0, 1, 1, 0, 1, 1, 0, 1, 1, 0, 1, 0, 0, 1, 1, 0, 0, 1],
  [1, 0, 1, 1, 0, 0, 1, 0, 1, 1, 0, 1, 1, 0, 1, 1, 0, 1, 1, 1, 0],
  [0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 1, 0, 1, 1, 1, 0, 1, 0, 0, 1, 0],
  [1, 1, 1, 1, 1, 1, 1, 0, 0, 1, 1, 1, 0, 0, 1, 0, 1, 1, 1, 0, 1],
  [1, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 1, 1, 0, 0, 1, 0, 0, 1, 1, 0],
  [1, 0, 1, 1, 1, 0, 1, 0, 1, 1, 1, 0, 1, 1, 1, 1, 1, 0, 1, 0, 1],
  [1, 0, 1, 1, 1, 0, 1, 0, 0, 1, 0, 1, 0, 0, 1, 0, 1, 1, 0, 1, 1],
  [1, 0, 1, 1, 1, 0, 1, 0, 1, 0, 1, 1, 1, 0, 0, 1, 0, 1, 1, 0, 0],
  [1, 0, 0, 0, 0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 1, 0, 1, 0, 0, 1, 1],
  [1, 1, 1, 1, 1, 1, 1, 0, 0, 1, 1, 0, 1, 0, 1, 1, 0, 1, 1, 0, 1],
];

function getTemplateTierNumber(tier?: string): 1 | 2 | 3 {
  if (tier === "medium") return 2;
  if (tier === "pro" || tier === "premium") return 3;
  return 1;
}

function getTemplateAccessText(tierNum: 1 | 2 | 3, isEn: boolean): string {
  if (tierNum === 1) return "Tier 1";
  if (tierNum === 2) return isEn ? "Tier 1 & 2" : "Tier 1 dan 2";
  return isEn ? "Tier 1, 2, & 3" : "Tier 1, 2, dan 3";
}

function LanguageToggle({
  lang,
  setLang,
}: {
  lang: PartnerLang;
  setLang: (val: PartnerLang) => void;
}) {
  return (
    <div className="inline-flex items-center rounded-[4px] border border-[#e5dcd0] bg-white overflow-hidden shrink-0">
      <button
        type="button"
        onClick={() => setLang("ID")}
        className={`px-3 py-1.5 text-[11px] font-bold transition-colors cursor-pointer ${lang === "ID"
          ? "bg-[#3b2111] text-white"
          : "bg-white text-[#5e544d] hover:bg-[#faf6f0]"
          }`}
      >
        ID
      </button>
      <button
        type="button"
        onClick={() => setLang("EN")}
        className={`px-3 py-1.5 text-[11px] font-bold transition-colors cursor-pointer ${lang === "EN"
          ? "bg-[#3b2111] text-white"
          : "bg-white text-[#5e544d] hover:bg-[#faf6f0]"
          }`}
      >
        EN
      </button>
    </div>
  );
}

function PaymentContent() {
  const searchParams = useSearchParams();
  const rawPkg = (searchParams.get("pkg") || "medium").toLowerCase();
  const pkgParam: PackageId =
    rawPkg === "basic" ||
      rawPkg === "medium" ||
      rawPkg === "pro" ||
      rawPkg === "premium"
      ? (rawPkg as PackageId)
      : "medium";
  const templateSlug = searchParams.get("template") || "";
  const resumeInvoiceId = searchParams.get("invoiceId") || "";
  const backendPkgIdParam = searchParams.get("backendPkgId");
  const explicitBackendPkgId = backendPkgIdParam ? Number(backendPkgIdParam) : undefined;

  const {
    isBackendAuthenticated,
    quotaBalance,
    createPendingInvoice,
    payInvoice,
    getInvoiceById,
    backendPackages,
    backendTemplates,
    getBackendPackageForId,
    startPackageCheckoutOrder,
    verifyOrderPayment,
    lang,
    setLang,
  } = usePartner();
  const isEn = lang === "EN";

  const selectedTemplate = useMemo(() => {
    if (!templateSlug) return undefined;
    const matchedBackendTpl = backendTemplates.find(
      (bt) => bt.slug === templateSlug || String(bt.id) === templateSlug
    );
    if (matchedBackendTpl) {
      return mapBackendTemplateToPartnerItem(matchedBackendTpl);
    }
    return getPartnerTemplateBySlug(templateSlug);
  }, [templateSlug, backendTemplates]);

  const [selectedPkg, setSelectedPkg] = useState(() =>
    PACKAGE_CONFIG[pkgParam] || PACKAGE_CONFIG.medium
  );

  useEffect(() => {
    const base = getResolvedPackageConfig(pkgParam);
    const bp =
      (explicitBackendPkgId
        ? backendPackages.find((p) => p.id === explicitBackendPkgId)
        : undefined) || getBackendPackageForId(pkgParam);
    if (bp) {
      const numericPrice = Math.round(parseFloat(bp.price || "0") || 0);
      const tierNums = (bp.allowed_template_tiers || []).filter(
        (t): t is 1 | 2 | 3 => t === 1 || t === 2 || t === 3
      );
      const maxTier = (tierNums.length > 0 ? Math.max(...tierNums) : base.tierNumber) as
        | 1
        | 2
        | 3;
      const tierCodes: PackageTierCode[] = tierNums.map((t) =>
        t === 3 ? "Tier 3" : t === 2 ? "Tier 2" : "Tier 1"
      );
      const cleanName = bp.name.trim();
      const shortName = cleanName.replace(/^Paket\s+/i, "") || cleanName;
      const quota = Number(bp.invitation_quota) || 0;

      setSelectedPkg({
        ...base,
        name: cleanName,
        shortName,
        fullName: `${cleanName} - ${quota} Kuota Publish`,
        tierNumber: maxTier,
        quota,
        quotaText: `${quota} Kuota Publish`,
        templateAccess:
          tierCodes.length > 0 ? formatAllowedTiersBullet(tierCodes, false) : base.templateAccess,
        numericPrice,
        price: `Rp ${numericPrice.toLocaleString("id-ID")}`,
      });
    } else {
      setSelectedPkg(base);
    }
  }, [pkgParam, explicitBackendPkgId, backendPackages, getBackendPackageForId]);
  const pkgDisplayName = isEn
    ? `${selectedPkg.shortName} Package`
    : selectedPkg.name;
  const templateAccessLabel = getTemplateAccessText(selectedPkg.tierNumber, isEn);

  const templateTierNum = selectedTemplate
    ? getTemplateTierNumber(selectedTemplate.tier)
    : null;

  const [stage, setStage] = useState<PaymentStage>(
    resumeInvoiceId ? "WAITING" : "CHECKOUT"
  );

  const [paymentCategory, setPaymentCategory] = useState<PaymentCategory>("va");
  const [selectedVaCode, setSelectedVaCode] = useState<string>("bca");
  const [selectedEwalletCode, setSelectedEwalletCode] = useState<string>("dana");

  const [pendingInvoiceId, setPendingInvoiceId] = useState<string | null>(
    resumeInvoiceId || null
  );
  const [secondsRemaining, setSecondsRemaining] = useState<number>(85270);
  const [copiedVa, setCopiedVa] = useState(false);
  const [resentNotif, setResentNotif] = useState(false);
  const [checkAttempts, setCheckAttempts] = useState(0);
  const [isCheckingStatus, setIsCheckingStatus] = useState(false);
  const [showNotYetReceivedNotice, setShowNotYetReceivedNotice] =
    useState(false);
  const [paidTotalQuotaSnapshot, setPaidTotalQuotaSnapshot] = useState<number>(
    quotaBalance + selectedPkg.quota
  );

  const [isProcessingCheckout, setIsProcessingCheckout] = useState(false);
  const [snapOrderId, setSnapOrderId] = useState<number | null>(null);
  const [snapToken, setSnapToken] = useState<string>("");
  const [snapCheckoutUrl, setSnapCheckoutUrl] = useState<string>("");
  const [paymentError, setPaymentError] = useState<string | null>(null);

  useEffect(() => {
    if (!resumeInvoiceId) return;
    const existing = getInvoiceById(resumeInvoiceId);
    if (!existing) return;
    if (existing.backendOrderId) setSnapOrderId(existing.backendOrderId);
    if (existing.snapToken) setSnapToken(existing.snapToken);
    if (existing.checkoutUrl) setSnapCheckoutUrl(existing.checkoutUrl);
    if (existing.status === "paid") {
      setStage("SUCCESS");
    }
  }, [resumeInvoiceId, getInvoiceById]);

  const selectedVaOption =
    MIDTRANS_VA_OPTIONS.find((v) => v.code === selectedVaCode) ||
    MIDTRANS_VA_OPTIONS[0];
  const selectedEwalletOption =
    MIDTRANS_EWALLET_OPTIONS.find((e) => e.code === selectedEwalletCode) ||
    MIDTRANS_EWALLET_OPTIONS[0];

  const deadlineFormatted = useMemo(() => {
    const deadline = new Date(Date.now() + 24 * 60 * 60 * 1000);
    return deadline.toLocaleDateString(isEn ? "en-US" : "id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  }, [isEn]);

  useEffect(() => {
    if (stage !== "WAITING") return;
    const timer = setInterval(() => {
      setSecondsRemaining((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [stage]);

  const formatTimer = (totalSecs: number) => {
    const hrs = Math.floor(totalSecs / 3600);
    const mins = Math.floor((totalSecs % 3600) / 60);
    const secs = totalSecs % 60;
    return `${hrs.toString().padStart(2, "0")}:${mins
      .toString()
      .padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const getCurrentMethodLabel = () => {
    if (paymentCategory === "va") return selectedVaOption.label;
    if (paymentCategory === "ewallet")
      return `E-wallet (${selectedEwalletOption.label})`;
    return "QRIS";
  };

  const backToPackagesHref = selectedTemplate
    ? `/packages?template=${encodeURIComponent(selectedTemplate.slug)}`
    : "/packages";

  const openMidtransSnapPopup = (
    tokenToOpen: string,
    redirectUrlToOpen: string,
    orderIdToCheck: number
  ) => {
    const snapObj =
      typeof window !== "undefined"
        ? (window as unknown as {
            snap?: {
              pay: (
                token: string,
                callbacks: {
                  onSuccess?: () => void;
                  onPending?: () => void;
                  onError?: () => void;
                  onClose?: () => void;
                }
              ) => void;
            };
          }).snap
        : undefined;

    if (snapObj && typeof snapObj.pay === "function" && tokenToOpen) {
      snapObj.pay(tokenToOpen, {
        onSuccess: async () => {
          setIsCheckingStatus(true);
          try {
            const check = await verifyOrderPayment(orderIdToCheck);
            setPaidTotalQuotaSnapshot(check.remaining_quota || quotaBalance + selectedPkg.quota);
            setStage("SUCCESS");
            showAppToast({
              title: isEn
                ? "Payment confirmed successfully"
                : "Pembayaran berhasil dikonfirmasi",
              subtitle: isEn
                ? `${selectedPkg.shortName} Package · ${selectedPkg.quota} publish quota is now active`
                : `${selectedPkg.name} · ${selectedPkg.quota} quota publish kini aktif`,
              variant: "success",
            });
          } catch {
            setStage("WAITING");
          } finally {
            setIsCheckingStatus(false);
          }
        },
        onPending: () => {
          void verifyOrderPayment(orderIdToCheck).catch(() => {});
          setStage("WAITING");
          setShowNotYetReceivedNotice(false);
        },
        onError: () => {
          setStage("WAITING");
          showAppToast({
            title: isEn ? "Payment error" : "Pembayaran gagal / tertunda",
            subtitle: isEn
              ? "Please try opening Midtrans payment again."
              : "Silakan coba buka kembali pembayaran Midtrans.",
            variant: "warning",
          });
        },
        onClose: () => {
          void verifyOrderPayment(orderIdToCheck).catch(() => {});
          setStage("WAITING");
        },
      });
      return;
    }

    if (redirectUrlToOpen) {
      window.open(redirectUrlToOpen, "_blank", "noopener,noreferrer");
      setStage("WAITING");
    }
  };

  const handleStartPayment = async () => {
    setPaymentError(null);
    if (!isBackendAuthenticated) {
      const inv = createPendingInvoice(pkgParam, getCurrentMethodLabel());
      setPendingInvoiceId(inv.id);
      setSecondsRemaining(85270);
      setCheckAttempts(0);
      setShowNotYetReceivedNotice(false);
      setResentNotif(false);
      setStage("WAITING");
      return;
    }

    setIsProcessingCheckout(true);
    try {
      const session = await startPackageCheckoutOrder(
        pkgParam,
        Number.isFinite(explicitBackendPkgId) ? explicitBackendPkgId : undefined
      );
      setPendingInvoiceId(session.invoiceNumber);
      setSnapOrderId(session.orderId);
      setSnapToken(session.snapToken);
      setSnapCheckoutUrl(session.checkoutUrl);
      setSecondsRemaining(85270);
      setShowNotYetReceivedNotice(false);
      openMidtransSnapPopup(session.snapToken, session.checkoutUrl, session.orderId);
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : isEn
          ? "Failed to initialize Midtrans payment."
          : "Gagal memproses transaksi Midtrans.";
      setPaymentError(msg);
      showAppToast({
        title: isEn ? "Checkout failed" : "Gagal memulai pembayaran",
        subtitle: msg,
        variant: "warning",
      });
    } finally {
      setIsProcessingCheckout(false);
    }
  };

  const handleCopyVa = () => {
    const cleanNum = selectedVaOption.vaNumber.replace(/\s+/g, "");
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(cleanNum).catch(() => { });
    }
    setCopiedVa(true);
    setTimeout(() => setCopiedVa(false), 2000);
    showAppToast({
      title: isEn
        ? "Virtual Account number copied"
        : "Nomor Virtual Account berhasil disalin",
      subtitle: `${selectedVaOption.label} · ${selectedVaOption.vaNumber}`,
      variant: "success",
    });
  };

  const handleDownloadQr = () => {
    const cellSize = 10;
    const padding = 20;
    const size = QR_MATRIX.length * cellSize + padding * 2;
    const rects = QR_MATRIX.flatMap((row, r) =>
      row.map((cell, c) =>
        cell
          ? `<rect x="${padding + c * cellSize}" y="${padding + r * cellSize}" width="${cellSize}" height="${cellSize}" fill="#1a110a" />`
          : ""
      )
    ).join("");
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}"><rect width="100%" height="100%" fill="#ffffff"/>${rects}</svg>`;
    const blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `QRIS-InviteU-${selectedPkg.shortName}.svg`;
    a.click();
    URL.revokeObjectURL(url);
    showAppToast({
      title: isEn ? "QRIS code downloaded" : "Kode QRIS berhasil diunduh",
      subtitle: `QRIS-InviteU-${selectedPkg.shortName}.svg · ${selectedPkg.price}`,
      variant: "success",
    });
  };

  const handleResendEwallet = () => {
    setResentNotif(true);
    setTimeout(() => setResentNotif(false), 3500);
    showAppToast({
      title: isEn
        ? "Payment notification resent"
        : "Notifikasi pembayaran dikirim ulang",
      subtitle: isEn
        ? `Check ${selectedEwalletOption.label} app on your phone`
        : `Periksa aplikasi ${selectedEwalletOption.label} di ponselmu`,
      variant: "info",
    });
  };

  const completePaymentNow = () => {
    const nextQuotaTotal = quotaBalance + selectedPkg.quota;
    setPaidTotalQuotaSnapshot(nextQuotaTotal);
    if (pendingInvoiceId) {
      payInvoice(pendingInvoiceId, pkgParam);
    }
    setStage("SUCCESS");
    showAppToast({
      title: isEn
        ? "Payment confirmed successfully"
        : "Pembayaran berhasil dikonfirmasi",
      subtitle: isEn
        ? `${selectedPkg.shortName} Package · ${selectedPkg.quota} publish quota is now active`
        : `${selectedPkg.name} · ${selectedPkg.quota} quota publish kini aktif`,
      variant: "success",
    });
  };

  const handleCheckPaymentStatus = async () => {
    if (isBackendAuthenticated && snapOrderId) {
      setIsCheckingStatus(true);
      setShowNotYetReceivedNotice(false);
      try {
        const res = await verifyOrderPayment(snapOrderId);
        if (res.payment_status === "paid" || res.order_status === "paid") {
          setPaidTotalQuotaSnapshot(res.remaining_quota || quotaBalance + selectedPkg.quota);
          setStage("SUCCESS");
          showAppToast({
            title: isEn
              ? "Payment confirmed successfully"
              : "Pembayaran berhasil dikonfirmasi",
            subtitle: isEn
              ? `${selectedPkg.shortName} Package is now active`
              : `${selectedPkg.name} kini aktif`,
            variant: "success",
          });
        } else {
          setShowNotYetReceivedNotice(true);
        }
      } catch {
        setShowNotYetReceivedNotice(true);
      } finally {
        setIsCheckingStatus(false);
      }
      return;
    }

    setIsCheckingStatus(true);
    setTimeout(() => {
      setIsCheckingStatus(false);
      if (checkAttempts === 0) {
        setCheckAttempts(1);
        setShowNotYetReceivedNotice(true);
      } else {
        completePaymentNow();
      }
    }, 550);
  };

  return (
    <>
      <Script
        src="https://app.sandbox.midtrans.com/snap/snap.js"
        data-client-key={
          process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY ||
          "Mid-client-A0k6amF4q5uDNtlo"
        }
        strategy="afterInteractive"
      />

      {/* ================================================================= */}
      {/* STAGE 1: CHECKOUT                                                 */}
      {/* ================================================================= */}
      {stage === "CHECKOUT" && (
        <div className="space-y-5 max-w-6xl mx-auto pb-12 select-none text-[#24140b]">
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 pt-0.5">
            <div>
              <div className="text-xs text-[#7c6f65] mb-1">
                <Link
                  href={backToPackagesHref}
                  className="underline underline-offset-2 hover:text-[#24140b] transition-colors"
                >
                  {isEn ? "Packages" : "Package"}
                </Link>
                <span className="mx-1.5">/</span>
                <span>Checkout</span>
              </div>
              <h1 className="font-serif text-2xl sm:text-[28px] font-bold text-[#24140b] tracking-tight leading-tight">
                Checkout
              </h1>
              <p className="text-xs text-[#7c6f65] font-normal mt-1">
                {isEn
                  ? "Review your order before continuing to payment."
                  : "Periksa pesananmu sebelum melanjutkan pembayaran."}
              </p>
            </div>

            <LanguageToggle lang={lang} setLang={setLang} />
          </div>

          <div className="max-w-xl mx-auto">
            {/* LEFT CARD: METODE PEMBAYARAN DI-HIDE TOTAL (mengikuti Midtrans Snap Opsi 1) */}
            {false && (
            <div className="lg:col-span-7 bg-white rounded-[4px] border border-[#ece4da] p-5 sm:p-6">
              <h2 className="text-sm sm:text-[15px] font-bold text-[#24140b] mb-4">
                {isEn ? "Payment method" : "Metode pembayaran"}
              </h2>

              <div className="space-y-3">
                {/* OPTION 1: VIRTUAL ACCOUNT */}
                <div
                  onClick={() => setPaymentCategory("va")}
                  className={`rounded-[4px] border transition-all cursor-pointer ${paymentCategory === "va"
                    ? "bg-[#faf5ec] border-[#3b2111]"
                    : "bg-white border-[#e6ddd1] hover:border-[#c9baa8]"
                    }`}
                >
                  <div className="p-4 flex items-start gap-3">
                    <span
                      className={`mt-0.5 w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${paymentCategory === "va"
                        ? "border-[#3b2111]"
                        : "border-[#b5a99d]"
                        }`}
                    >
                      {false && paymentCategory === "va" && (
                        <span className="w-2 h-2 rounded-full bg-[#3b2111]" />
                      )}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-[#24140b]">
                        {isEn
                          ? "Bank transfer (Virtual Account)"
                          : "Transfer bank (Virtual Account)"}
                      </p>
                      <p className="text-[11px] text-[#7c6f65] mt-0.5">
                        {isEn
                          ? "A VA number is generated after you click pay."
                          : "Nomor VA dibuat setelah kamu klik bayar."}
                      </p>
                    </div>
                  </div>

                  {false && paymentCategory === "va" && (
                    <div
                      onClick={(e) => e.stopPropagation()}
                      className="px-4 pb-4 pt-1 ml-7"
                    >
                      <label
                        htmlFor="midtrans-va-select"
                        className="block text-[11px] font-semibold text-[#5e5045] mb-1.5"
                      >
                        {isEn
                          ? "Select Virtual Account Bank (Midtrans)"
                          : "Pilih Bank Virtual Account (Midtrans)"}
                      </label>
                      <div className="relative">
                        <select
                          id="midtrans-va-select"
                          value={selectedVaCode}
                          onChange={(e) => setSelectedVaCode(e.target.value)}
                          className="w-full appearance-none rounded-[4px] border border-[#d6c9b8] bg-white pl-3.5 pr-9 py-2.5 text-xs font-semibold text-[#24140b] focus:outline-none focus:border-[#3b2111] transition-colors cursor-pointer"
                        >
                          {MIDTRANS_VA_OPTIONS.map((bank) => (
                            <option key={bank.code} value={bank.code}>
                              {bank.label}
                            </option>
                          ))}
                        </select>
                        <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#5e5045]">
                          <svg
                            className="w-4 h-4"
                            viewBox="0 0 20 20"
                            fill="currentColor"
                          >
                            <path
                              fillRule="evenodd"
                              d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
                              clipRule="evenodd"
                            />
                          </svg>
                        </span>
                      </div>
                    </div>
                  )}
                </div>

                {/* OPTION 2: QRIS */}
                <div
                  onClick={() => setPaymentCategory("qris")}
                  className={`rounded-[4px] border p-4 flex items-start gap-3 transition-all cursor-pointer ${paymentCategory === "qris"
                    ? "bg-[#faf5ec] border-[#3b2111]"
                    : "bg-white border-[#e6ddd1] hover:border-[#c9baa8]"
                    }`}
                >
                  <span
                    className={`mt-0.5 w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${paymentCategory === "qris"
                      ? "border-[#3b2111]"
                      : "border-[#b5a99d]"
                      }`}
                  >
                    {paymentCategory === "qris" && (
                      <span className="w-2 h-2 rounded-full bg-[#3b2111]" />
                    )}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-[#24140b]">QRIS</p>
                    <p className="text-[11px] text-[#7c6f65] mt-0.5">
                      {isEn
                        ? "Pay from any banking or e-wallet app."
                        : "Bayar dari aplikasi bank atau e-wallet apa pun."}
                    </p>
                  </div>
                </div>

                {/* OPTION 3: E-WALLET */}
                <div
                  onClick={() => setPaymentCategory("ewallet")}
                  className={`rounded-[4px] border transition-all cursor-pointer ${paymentCategory === "ewallet"
                    ? "bg-[#faf5ec] border-[#3b2111]"
                    : "bg-white border-[#e6ddd1] hover:border-[#c9baa8]"
                    }`}
                >
                  <div className="p-4 flex items-start gap-3">
                    <span
                      className={`mt-0.5 w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${paymentCategory === "ewallet"
                        ? "border-[#3b2111]"
                        : "border-[#b5a99d]"
                        }`}
                    >
                      {false && paymentCategory === "ewallet" && (
                        <span className="w-2 h-2 rounded-full bg-[#3b2111]" />
                      )}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-[#24140b]">
                        E-wallet
                      </p>
                      <p className="text-[11px] text-[#7c6f65] mt-0.5">
                        {isEn
                          ? "Confirm payment via your e-wallet app."
                          : "Konfirmasi pembayaran lewat aplikasi e-wallet."}
                      </p>
                    </div>
                  </div>

                  {false && paymentCategory === "ewallet" && (
                    <div
                      onClick={(e) => e.stopPropagation()}
                      className="px-4 pb-4 pt-1 ml-7"
                    >
                      <label
                        htmlFor="midtrans-ewallet-select"
                        className="block text-[11px] font-semibold text-[#5e5045] mb-1.5"
                      >
                        {isEn
                          ? "Select E-wallet (Midtrans)"
                          : "Pilih E-wallet (Midtrans)"}
                      </label>
                      <div className="relative">
                        <select
                          id="midtrans-ewallet-select"
                          value={selectedEwalletCode}
                          onChange={(e) =>
                            setSelectedEwalletCode(e.target.value)
                          }
                          className="w-full appearance-none rounded-[4px] border border-[#d6c9b8] bg-white pl-3.5 pr-9 py-2.5 text-xs font-semibold text-[#24140b] focus:outline-none focus:border-[#3b2111] transition-colors cursor-pointer"
                        >
                          {MIDTRANS_EWALLET_OPTIONS.map((ew) => (
                            <option key={ew.code} value={ew.code}>
                              {ew.label}
                            </option>
                          ))}
                        </select>
                        <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#5e5045]">
                          <svg
                            className="w-4 h-4"
                            viewBox="0 0 20 20"
                            fill="currentColor"
                          >
                            <path
                              fillRule="evenodd"
                              d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
                              clipRule="evenodd"
                            />
                          </svg>
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <p className="text-[11px] text-[#7c6f65] mt-5">
                {isEn
                  ? "An invoice will be sent to your account email once payment succeeds."
                  : "Invoice dikirim ke email akunmu setelah pembayaran berhasil."}
              </p>
            </div>
            )}

            {/* RINGKASAN PACKAGE (Card Anda tetap utuh) */}
            <div className="bg-white rounded-[4px] border border-[#ece4da] p-5 sm:p-6">
              <p className="text-[10px] font-semibold tracking-wider text-[#8c827a] uppercase">
                TIER {selectedPkg.tierNumber}
              </p>
              <h2 className="font-serif text-xl font-bold text-[#24140b] mt-0.5 leading-snug">
                {pkgDisplayName}
              </h2>
              <Link
                href={backToPackagesHref}
                className="inline-block text-[11px] text-[#7c6f65] underline underline-offset-2 hover:text-[#24140b] mt-1 transition-colors"
              >
                {isEn ? "Change package" : "Ganti package"}
              </Link>

              <div className="mt-5 space-y-2.5 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#7c6f65]">
                    {isEn ? "Publish quota" : "Quota publish"}
                  </span>
                  <span className="font-semibold text-[#24140b]">
                    {selectedPkg.quota}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#7c6f65]">Template</span>
                  <span className="font-semibold text-[#24140b]">
                    {templateAccessLabel}
                  </span>
                </div>
                {selectedTemplate && templateTierNum && (
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#7c6f65]">
                      {isEn ? "Selected template" : "Template dipilih"}
                    </span>
                    <span className="font-semibold text-[#24140b] text-right">
                      {selectedTemplate.name} (Tier {templateTierNum})
                    </span>
                  </div>
                )}
              </div>

              <div className="mt-4 bg-[#f6efe6] rounded-[4px] p-4 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-[#7c6f65]">
                    {isEn ? "Current remaining quota" : "Sisa quota sekarang"}
                  </span>
                  <span className="font-medium text-[#24140b]">
                    {quotaBalance}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#7c6f65]">
                    {isEn ? "New quota" : "Quota baru"}
                  </span>
                  <span className="font-medium text-[#24140b]">
                    + {selectedPkg.quota}
                  </span>
                </div>
                <div className="flex items-center justify-between pt-1">
                  <span className="font-bold text-[#24140b]">
                    {isEn
                      ? "Total quota after payment"
                      : "Total quota setelah bayar"}
                  </span>
                  <span className="font-bold text-[#24140b]">
                    {quotaBalance + selectedPkg.quota}
                  </span>
                </div>
              </div>

              <div className="border-t border-[#f0e8df] my-4" />

              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-[#24140b]">
                  {isEn ? "Total payment" : "Total bayar"}
                </span>
                <span className="text-lg font-extrabold text-[#24140b]">
                  {selectedPkg.price}
                </span>
              </div>

              {paymentError && (
                <div className="mt-4 rounded-[4px] bg-[#f8e1e1] border border-[#f2c5c5] px-3.5 py-2.5 text-xs text-[#a32a2a] font-medium">
                  {paymentError}
                </div>
              )}

              <button
                type="button"
                disabled={isProcessingCheckout}
                onClick={handleStartPayment}
                className="mt-4 w-full bg-[#3b2111] hover:bg-[#24140b] disabled:opacity-60 text-white text-xs font-bold py-3 rounded-[4px] transition-colors cursor-pointer"
              >
                {isProcessingCheckout
                  ? isEn
                    ? "Initializing Midtrans..."
                    : "Menyiapkan Midtrans..."
                  : isEn
                  ? `Pay ${selectedPkg.price}`
                  : `Bayar ${selectedPkg.price}`}
              </button>

              <p className="text-[11px] text-[#7c6f65] leading-relaxed mt-3">
                {isEn
                  ? "Existing quota never expires. New quota will be added to your balance."
                  : "Sisa quota lama tidak hangus. Quota baru ditambahkan ke saldo kamu."}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* STAGE 2: MENUNGGU PEMBAYARAN                                      */}
      {/* ================================================================= */}
      {stage === "WAITING" && (
        <div className="max-w-5xl mx-auto pb-12 select-none text-[#24140b]">
          <div className="flex justify-end mb-2">
            <LanguageToggle lang={lang} setLang={setLang} />
          </div>

          <div className="text-center mb-7">
            <div className="w-11 h-11 rounded-full bg-[#fce8bf] text-[#5c3d10] flex items-center justify-center mx-auto mb-3">
              <svg
                className="w-5 h-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <circle cx="12" cy="12" r="9" />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 7v5l3 2"
                />
              </svg>
            </div>
            <h1 className="font-serif text-2xl sm:text-[28px] font-bold text-[#24140b] tracking-tight">
              {isEn ? "Awaiting payment" : "Menunggu pembayaran"}
            </h1>
            <p className="text-xs text-[#7c6f65] mt-1">
              {isEn
                ? "Complete your payment before the deadline expires."
                : "Selesaikan sebelum batas waktu berakhir."}
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start max-w-4xl mx-auto">
            {/* LEFT CARD */}
            <div className="lg:col-span-6 bg-white rounded-[4px] border border-[#ece4da] p-5 sm:p-6">
              <span className="inline-block bg-[#fce8bf] text-[#5c3d10] text-[11px] font-semibold px-3 py-1 rounded-[4px]">
                {isEn ? "Awaiting payment" : "Menunggu pembayaran"}
              </span>

              <div className="mt-4">
                <h2 className="text-sm sm:text-[15px] font-bold text-[#24140b]">
                  {isEn ? "Complete payment via Midtrans" : "Selesaikan pembayaran di Midtrans"}
                </h2>
                <p className="text-[11px] text-[#7c6f65] mt-1 leading-relaxed">
                  {pendingInvoiceId
                    ? isEn
                      ? `Invoice ${pendingInvoiceId} is waiting for payment confirmation.`
                      : `Tagihan ${pendingInvoiceId} sedang menunggu penyelesaian pembayaran melalui Midtrans Snap.`
                    : isEn
                    ? "Open Midtrans Snap popup to complete your payment."
                    : "Buka jendela Midtrans Snap untuk memilih metode bayar dan menyelesaikan transaksi."}
                </p>

                <div className="mt-3.5 flex flex-wrap gap-2">
                  {(snapToken || snapCheckoutUrl) && snapOrderId && (
                    <button
                      type="button"
                      onClick={() =>
                        openMidtransSnapPopup(snapToken, snapCheckoutUrl, snapOrderId)
                      }
                      className="px-4 py-2 rounded-[4px] bg-[#f5a638] hover:bg-[#e59528] text-[#24140b] text-xs font-bold transition-colors cursor-pointer"
                    >
                      {isEn ? "Open Midtrans Payment" : "Buka Pembayaran Midtrans"}
                    </button>
                  )}
                  {snapCheckoutUrl && (
                    <a
                      href={snapCheckoutUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-4 py-2 rounded-[4px] border border-[#dfd5c7] bg-white hover:bg-[#faf6f0] text-[#24140b] text-xs font-semibold transition-colors"
                    >
                      {isEn ? "Open in New Tab" : "Buka di Tab Baru"}
                    </a>
                  )}
                </div>
              </div>

              {false && paymentCategory === "qris" && (
                <div className="mt-4">
                  <h2 className="text-sm sm:text-[15px] font-bold text-[#24140b]">
                    {isEn ? "Pay with QRIS" : "Bayar dengan QRIS"}
                  </h2>

                  <div className="mt-3 rounded-[4px] border border-[#ece4da] bg-white p-5 flex flex-col items-center">
                    <svg
                      viewBox={`0 0 ${QR_MATRIX.length} ${QR_MATRIX.length}`}
                      className="w-40 h-40 sm:w-44 sm:h-44"
                      shapeRendering="crispEdges"
                      aria-label="QRIS Midtrans"
                    >
                      <rect
                        width={QR_MATRIX.length}
                        height={QR_MATRIX.length}
                        fill="#ffffff"
                      />
                      {QR_MATRIX.map((row, r) =>
                        row.map((cell, c) =>
                          cell ? (
                            <rect
                              key={`${r}-${c}`}
                              x={c}
                              y={r}
                              width={1}
                              height={1}
                              fill="#1a110a"
                            />
                          ) : null
                        )
                      )}
                    </svg>
                    <p className="text-[10px] text-[#8c827a] mt-2.5 text-center">
                      {isEn
                        ? "QR code is generated when payment starts (sample)."
                        : "Kode QR dibuat saat pembayaran dimulai (contoh)."}
                    </p>
                  </div>

                  <div className="mt-3 flex justify-center">
                    <button
                      type="button"
                      onClick={handleDownloadQr}
                      className="px-4 py-1.5 rounded-[4px] border border-[#3b2111] bg-white hover:bg-[#faf6f0] text-xs font-semibold text-[#24140b] transition-colors cursor-pointer"
                    >
                      {isEn ? "Download QR" : "Unduh QR"}
                    </button>
                  </div>
                </div>
              )}

              {/* E-WALLET (Only selected e-wallet) */}
              {false && paymentCategory === "ewallet" && (
                <div className="mt-4">
                  <h2 className="text-sm sm:text-[15px] font-bold text-[#24140b]">
                    {isEn ? "Pay with e-wallet" : "Bayar dengan e-wallet"}
                  </h2>

                  <div className="flex items-center gap-2 mt-3">
                    <span className="inline-flex items-center px-3.5 py-1 rounded-[4px] text-[11px] font-semibold bg-[#3b2111] text-white border border-[#3b2111]">
                      {selectedEwalletOption.label}
                    </span>
                  </div>

                  <div className="mt-3.5 bg-[#f6efe6] rounded-[4px] p-4 text-xs text-[#24140b] leading-relaxed">
                    <p>
                      {isEn ? (
                        <>
                          Payment request has been sent to{" "}
                          <span className="font-semibold">
                            {selectedEwalletOption.label}
                          </span>{" "}
                          with number{" "}
                          <span className="font-bold">0812 •••• 7890</span>.
                        </>
                      ) : (
                        <>
                          Permintaan pembayaran dikirim ke{" "}
                          <span className="font-semibold">
                            {selectedEwalletOption.label}
                          </span>{" "}
                          dengan nomor{" "}
                          <span className="font-bold">0812 •••• 7890</span>.
                        </>
                      )}
                    </p>
                    <button
                      type="button"
                      onClick={handleResendEwallet}
                      className="mt-1.5 text-[11px] text-[#5e5045] underline underline-offset-2 hover:text-[#24140b] cursor-pointer"
                    >
                      {isEn
                        ? "No notification? Resend"
                        : "Tidak ada notifikasi? Kirim ulang"}
                    </button>
                    {resentNotif && (
                      <p className="mt-1.5 text-[11px] font-medium text-[#1f6e43]">
                        {isEn
                          ? `Payment request resent to ${selectedEwalletOption.label}.`
                          : `Permintaan pembayaran berhasil dikirim ulang ke ${selectedEwalletOption.label}.`}
                      </p>
                    )}
                  </div>
                </div>
              )}

              {/* VIRTUAL ACCOUNT */}
              {false && paymentCategory === "va" && (
                <div className="mt-4">
                  <h2 className="text-sm sm:text-[15px] font-bold text-[#24140b]">
                    {isEn
                      ? "Transfer to Virtual Account"
                      : "Transfer ke Virtual Account"}
                  </h2>
                  <p className="text-[11px] text-[#7c6f65] mt-1">
                    {isEn ? "VA Number" : "Nomor VA"} · {selectedVaOption.label}
                  </p>

                  <div className="mt-2 rounded-[4px] border border-dashed border-[#cfc3b4] bg-[#fdfbf8] px-4 py-3.5 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-base sm:text-lg font-extrabold text-[#24140b] tracking-wide font-mono">
                        {selectedVaOption.vaNumber}
                      </p>
                      {selectedVaOption.billerCode && (
                        <p className="text-[10px] text-[#7c6f65] mt-0.5">
                          {isEn ? "Company Code (Biller):" : "Kode Perusahaan (Biller):"}{" "}
                          <span className="font-semibold text-[#24140b]">
                            {selectedVaOption.billerCode}
                          </span>
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={handleCopyVa}
                      className="px-3.5 py-1.5 rounded-[4px] border border-[#3b2111] bg-white hover:bg-[#faf6f0] text-xs font-semibold text-[#24140b] shrink-0 transition-colors cursor-pointer"
                    >
                      {copiedVa
                        ? isEn
                          ? "Copied"
                          : "Disalin"
                        : isEn
                          ? "Copy"
                          : "Salin"}
                    </button>
                  </div>
                </div>
              )}

              {/* Common Summary Rows */}
              <div className="mt-5 divide-y divide-[#f2eae0] text-xs">
                <div className="py-2.5 flex items-center justify-between gap-3">
                  <span className="text-[#7c6f65]">
                    {isEn ? "Total payment" : "Total bayar"}
                  </span>
                  <span className="font-semibold text-[#24140b]">
                    {selectedPkg.price}
                  </span>
                </div>
                <div className="py-2.5 flex items-center justify-between gap-3">
                  <span className="text-[#7c6f65]">
                    {isEn ? "Pay before" : "Bayar sebelum"}
                  </span>
                  <span className="text-[#24140b] text-right">
                    {deadlineFormatted} · {isEn ? "left" : "sisa"}{" "}
                    <span className="font-bold tabular-nums">
                      {formatTimer(secondsRemaining)}
                    </span>
                  </span>
                </div>
                <div className="py-2.5 flex items-center justify-between gap-3">
                  <span className="text-[#7c6f65]">Package</span>
                  <span className="font-medium text-[#24140b] text-right">
                    {pkgDisplayName}, {selectedPkg.quota} quota
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="mt-5 flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  disabled={isCheckingStatus}
                  onClick={handleCheckPaymentStatus}
                  className="px-4 py-2.5 rounded-[4px] bg-[#3b2111] hover:bg-[#24140b] disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer"
                >
                  {isCheckingStatus
                    ? isEn
                      ? "Checking status..."
                      : "Memeriksa status..."
                    : isEn
                      ? "Check payment status"
                      : "Cek status pembayaran"}
                </button>
                <Link
                  href="/invoice"
                  className="px-4 py-2.5 rounded-[4px] border border-[#3b2111] bg-white hover:bg-[#faf6f0] text-[#24140b] text-xs font-bold transition-colors"
                >
                  {isEn ? "View invoices" : "Lihat invoice"}
                </Link>
              </div>

              {showNotYetReceivedNotice && (
                <div className="mt-4 bg-[#fce8bf] border border-[#f5d89e] rounded-[4px] px-3.5 py-3 text-xs text-[#4a3219] leading-relaxed">
                  <span className="font-bold">
                    {isEn
                      ? "We haven't received your payment yet."
                      : "Pembayaran belum kami terima."}
                  </span>{" "}
                  {isEn
                    ? "Please complete your payment in Midtrans and check again."
                    : "Selesaikan pembayaran di Midtrans lalu cek kembali dalam beberapa saat."}{" "}
                  {!isBackendAuthenticated && (
                    <button
                      type="button"
                      onClick={completePaymentNow}
                      className="underline font-semibold hover:text-[#24140b] cursor-pointer"
                    >
                      {isEn ? "Confirm now" : "Konfirmasi sekarang"}
                    </button>
                  )}
                </div>
              )}

              <p className="text-[11px] text-[#8c827a] mt-4">
                {isEn
                  ? "This page updates automatically once your payment is confirmed."
                  : "Halaman ini diperbarui otomatis saat pembayaranmu terkonfirmasi."}
              </p>
            </div>

            {/* RIGHT CARD: INSTRUCTIONS */}
            <div className="lg:col-span-6 bg-white rounded-[4px] border border-[#ece4da] p-5 sm:p-6">
              <h2 className="text-sm sm:text-[15px] font-bold text-[#24140b]">
                {isEn ? "How to pay via Midtrans" : "Panduan Pembayaran Midtrans"}
              </h2>
              <p className="text-[11px] text-[#7c6f65] mt-0.5 mb-4">
                {isEn ? "Follow these steps." : "Ikuti langkah berikut."}
              </p>
              <ol className="divide-y divide-[#f2eae0] text-xs text-[#3b2c22]">
                {(isEn
                  ? [
                      "Click 'Open Midtrans Payment' on the left to open the Midtrans Snap window.",
                      "Select your preferred payment method (Virtual Account, QRIS, E-Wallet, or Card).",
                      "Complete the payment using the VA number or QR code provided by Midtrans.",
                      "Click 'Check payment status' once you have paid to activate your package quota immediately.",
                    ]
                  : [
                      "Klik tombol 'Buka Pembayaran Midtrans' di sebelah kiri untuk membuka jendela Midtrans Snap.",
                      "Pilih metode pembayaran yang diinginkan (Virtual Account, QRIS, E-Wallet, atau Kartu).",
                      "Selesaikan transfer atau scan QR sesuai nomor/kode resmi yang ditampilkan oleh Midtrans.",
                      "Klik 'Cek status pembayaran' setelah membayar agar paket dan kuota langsung aktif.",
                    ]
                ).map((stepText, idx) => (
                  <li key={idx} className="py-3 flex items-start gap-3">
                    <span className="w-5 h-5 rounded-full bg-[#efe7dc] text-[#5e5045] text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                      {idx + 1}
                    </span>
                    <span className="leading-relaxed">{stepText}</span>
                  </li>
                ))}
              </ol>

              {false && paymentCategory === "qris" && (
                <>
                  <h2 className="text-sm sm:text-[15px] font-bold text-[#24140b]">
                    {isEn ? "How to pay with QRIS" : "Cara bayar dengan QRIS"}
                  </h2>
                  <p className="text-[11px] text-[#7c6f65] mt-0.5 mb-4">
                    {isEn ? "Follow these steps." : "Ikuti langkah berikut."}
                  </p>
                  <ol className="divide-y divide-[#f2eae0] text-xs text-[#3b2c22]">
                    {(isEn
                      ? [
                        "Open any banking or e-wallet app that supports QRIS.",
                        "Select the Scan or Pay menu.",
                        "Point your camera at the QR code on the left. If opening on the same phone, download the QR and upload from your gallery.",
                        "Verify the amount and merchant name, then confirm with your PIN.",
                        "Wait a moment. This page will update automatically once payment is received.",
                      ]
                      : [
                        "Buka aplikasi bank atau e-wallet yang mendukung QRIS.",
                        "Pilih menu Scan atau Bayar.",
                        "Arahkan kamera ke kode QR di samping. Kalau membuka dari ponsel yang sama, unduh QR lalu unggah dari galeri.",
                        "Periksa nominal dan nama merchant, lalu konfirmasi dengan PIN.",
                        "Tunggu sebentar. Halaman ini berubah sendiri saat pembayaran diterima.",
                      ]
                    ).map((stepText, idx) => (
                      <li key={idx} className="py-3 flex items-start gap-3">
                        <span className="w-5 h-5 rounded-full bg-[#efe7dc] text-[#5e5045] text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                          {idx + 1}
                        </span>
                        <span className="leading-relaxed">{stepText}</span>
                      </li>
                    ))}
                  </ol>
                </>
              )}

              {false && paymentCategory === "ewallet" && (
                <>
                  <h2 className="text-sm sm:text-[15px] font-bold text-[#24140b]">
                    {isEn
                      ? "How to pay with E-wallet"
                      : "Cara bayar dengan E-wallet"}
                  </h2>
                  <p className="text-[11px] text-[#7c6f65] mt-0.5 mb-4">
                    {isEn ? "Follow these steps." : "Ikuti langkah berikut."}
                  </p>
                  <ol className="divide-y divide-[#f2eae0] text-xs text-[#3b2c22]">
                    {(isEn
                      ? [
                        `Open your ${selectedEwalletOption.label} app. The payment request will appear in notifications or the Bills menu.`,
                        `Verify the amount of ${selectedPkg.price} and the merchant name.`,
                        "Approve the payment with your PIN or biometrics.",
                        "Return to this page. Its status updates automatically once payment is received.",
                      ]
                      : [
                        `Buka aplikasi ${selectedEwalletOption.label} kamu. Permintaan pembayaran muncul di notifikasi atau menu Tagihan.`,
                        `Periksa nominal ${selectedPkg.price} dan nama merchant.`,
                        "Setujui pembayaran dengan PIN atau biometrik.",
                        "Kembali ke halaman ini. Statusnya berubah sendiri saat pembayaran diterima.",
                      ]
                    ).map((stepText, idx) => (
                      <li key={idx} className="py-3 flex items-start gap-3">
                        <span className="w-5 h-5 rounded-full bg-[#efe7dc] text-[#5e5045] text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                          {idx + 1}
                        </span>
                        <span className="leading-relaxed">{stepText}</span>
                      </li>
                    ))}
                  </ol>
                </>
              )}

              {false && paymentCategory === "va" && (
                <>
                  <h2 className="text-sm sm:text-[15px] font-bold text-[#24140b]">
                    {isEn
                      ? "How to pay with Virtual Account"
                      : "Cara bayar dengan Virtual Account"}
                  </h2>
                  <p className="text-[11px] text-[#7c6f65] mt-0.5 mb-4">
                    {isEn ? "Follow these steps." : "Ikuti langkah berikut."}
                  </p>
                  <ol className="divide-y divide-[#f2eae0] text-xs text-[#3b2c22]">
                    {(isEn
                      ? [
                        `Open your ${selectedVaOption.shortName} mobile banking or internet banking app.`,
                        "Select Transfer, then Virtual Account.",
                        `Enter the VA number on the left, then verify the recipient name and amount (${selectedPkg.price}).`,
                        "Confirm with your bank PIN or OTP code.",
                        "Wait a moment. This page updates automatically once payment is received.",
                      ]
                      : [
                        `Buka aplikasi mobile banking atau internet banking ${selectedVaOption.shortName} kamu.`,
                        "Pilih menu Transfer, lalu Virtual Account.",
                        `Masukkan nomor VA di samping, lalu periksa nama penerima dan nominalnya (${selectedPkg.price}).`,
                        "Konfirmasi dengan PIN atau kode OTP dari bank.",
                        "Tunggu sebentar. Halaman ini berubah sendiri saat pembayaran diterima.",
                      ]
                    ).map((stepText, idx) => (
                      <li key={idx} className="py-3 flex items-start gap-3">
                        <span className="w-5 h-5 rounded-full bg-[#efe7dc] text-[#5e5045] text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                          {idx + 1}
                        </span>
                        <span className="leading-relaxed">{stepText}</span>
                      </li>
                    ))}
                  </ol>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* STAGE 3: PEMBAYARAN BERHASIL                                      */}
      {/* ================================================================= */}
      {stage === "SUCCESS" && (
        <div className="max-w-5xl mx-auto pb-12 select-none text-[#24140b]">
          <div className="flex justify-end mb-4">
            <LanguageToggle lang={lang} setLang={setLang} />
          </div>

          <div className="max-w-md sm:max-w-lg mx-auto text-center pt-2">
            <div className="w-12 h-12 rounded-full bg-[#dff2e6] text-[#1f7a4c] flex items-center justify-center mx-auto mb-3.5">
              <svg
                className="w-6 h-6"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2.5}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M5 13l4 4L19 7"
                />
              </svg>
            </div>

            <h1 className="font-serif text-2xl sm:text-[28px] font-bold text-[#24140b] tracking-tight">
              {isEn ? "Payment successful" : "Pembayaran berhasil"}
            </h1>
            <p className="text-xs text-[#7c6f65] mt-1">
              {isEn ? "Your package is now active." : "Package kamu sudah aktif."}
            </p>

            <div className="mt-6 bg-white rounded-[4px] border border-[#ece4da] px-6 py-4 text-left divide-y divide-[#f2eae0] text-xs">
              <div className="py-3 flex items-center justify-between gap-3">
                <span className="text-[#7c6f65]">Package</span>
                <span className="font-semibold text-[#24140b]">
                  {pkgDisplayName}
                </span>
              </div>

              {selectedTemplate && templateTierNum && (
                <div className="py-3 flex items-center justify-between gap-3">
                  <span className="text-[#7c6f65]">
                    {isEn ? "Selected template" : "Template dipilih"}
                  </span>
                  <span className="font-semibold text-[#24140b]">
                    {selectedTemplate.name} (Tier {templateTierNum})
                  </span>
                </div>
              )}

              <div className="py-3 flex items-center justify-between gap-3">
                <span className="text-[#7c6f65]">
                  {isEn ? "Current total quota" : "Total quota sekarang"}
                </span>
                <span className="font-semibold text-[#24140b]">
                  {paidTotalQuotaSnapshot}
                </span>
              </div>

              <div className="py-3 flex items-center justify-between gap-3">
                <span className="text-[#7c6f65]">
                  {isEn ? "Available templates" : "Template yang bisa dipakai"}
                </span>
                <span className="font-semibold text-[#24140b]">
                  {templateAccessLabel}
                </span>
              </div>

              <div className="py-3 flex items-center justify-between gap-3">
                <span className="text-[#7c6f65]">
                  {isEn ? "Total paid" : "Total dibayar"}
                </span>
                <span className="font-semibold text-[#24140b]">
                  {selectedPkg.price}
                </span>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              {selectedTemplate ? (
                <>
                  <Link
                    href={`/templates/builder?theme=${encodeURIComponent(
                      selectedTemplate.themeSlug
                    )}`}
                    className="px-5 py-2.5 rounded-[4px] bg-[#f5a638] hover:bg-[#e59528] text-[#24140b] text-xs font-bold transition-colors"
                  >
                    {isEn
                      ? `Use ${selectedTemplate.name}`
                      : `Gunakan ${selectedTemplate.name}`}
                  </Link>
                  <Link
                    href="/templates"
                    className="px-5 py-2.5 rounded-[4px] border border-[#3b2111] bg-white hover:bg-[#faf6f0] text-[#24140b] text-xs font-bold transition-colors"
                  >
                    {isEn ? "Choose another template" : "Pilih template lain"}
                  </Link>
                </>
              ) : (
                <>
                  <Link
                    href="/templates"
                    className="px-5 py-2.5 rounded-[4px] bg-[#f5a638] hover:bg-[#e59528] text-[#24140b] text-xs font-bold transition-colors"
                  >
                    {isEn ? "Choose template" : "Pilih template"}
                  </Link>
                  <Link
                    href="/dashboard"
                    className="px-5 py-2.5 rounded-[4px] border border-[#3b2111] bg-white hover:bg-[#faf6f0] text-[#24140b] text-xs font-bold transition-colors"
                  >
                    {isEn ? "Go to Dashboard" : "Ke Dashboard"}
                  </Link>
                </>
              )}
            </div>

            <p className="mt-4 text-[11px] text-[#7c6f65]">
              {isEn
                ? "An invoice has been sent to your account email."
                : "Invoice sudah dikirim ke email akunmu."}{" "}
              <Link
                href="/invoice"
                className="underline underline-offset-2 hover:text-[#24140b] transition-colors"
              >
                {isEn
                  ? "View in Invoices & Payment History"
                  : "Lihat di Invoice & Riwayat Pembayaran"}
              </Link>
            </p>
          </div>
        </div>
      )}
    </>
  );
}

export default function PartnerPaymentPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-6xl mx-auto py-8 text-xs text-[#7c6f65]">
          Memuat halaman pembayaran...
        </div>
      }
    >
      <PaymentContent />
    </Suspense>
  );
}
