"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import {
  getPackagesFromStorage,
  formatAllowedTiersBullet,
  getTierNumber,
} from "@/app/(admin)/admin/packages/data";
import { upsertPartnerTransactionToAdmin } from "@/app/(admin)/admin/transactions/data";

export type DocumentType = "receipt" | "invoice";
export type InvoiceStatus = "paid" | "unpaid" | "cancelled";
export type PackageId = "basic" | "medium" | "pro" | "premium";
export type PartnerLang = "ID" | "EN";

export interface InvoiceReceiptItem {
  id: string; // e.g. "REC-2026-12-001" or "INV-2026-12-002"
  docType: DocumentType; // "receipt" | "invoice"
  itemType?: "package" | "addon";
  packageId: PackageId;
  packageName: string; // e.g. "Paket Medium · 15 quota"
  packageShortName: string; // e.g. "Paket Medium"
  packageFeatures: string;
  quotaText: string; // "15 Kuota Publish"
  quotaAdded?: number;
  totalQuotaAfter?: number;
  amount: string; // e.g. "Rp 250.000"
  numericAmount: number; // 250000
  paymentMethod: string; // "QRIS" | "Transfer bank (Virtual Account)" | "OVO" dll
  status: InvoiceStatus; // "paid" | "unpaid" | "cancelled"
  statusLabel: "Lunas" | "Menunggu" | "Batal";
  date: string; // e.g. "2 Des 2026"
  fullDate?: string; // e.g. "2 Desember 2026"
  isoDate?: string; // e.g. "2026-12-02"
  paidAt?: string;
  cancelledAt?: string;
  notes?: string;
}

export interface PackageTransaction {
  id: string;
  orderNumber: string;
  packageId: PackageId;
  packageName: string;
  amount: string;
  status: "Paid" | "Pending" | "Failed";
  date: string;
  action: string;
}

export interface PersonalGuestLink {
  id: string;
  guestName: string;
  url: string;
  createdAt: string;
}

export interface InvitationRsvpEntry {
  id: string;
  guestName: string;
  status: "Hadir" | "Tidak hadir";
  guestCount: number | null;
  message: string;
  respondedAt: string;
}

export interface InvitationVideoGreeting {
  id: string;
  senderName: string;
  duration: string;
  sentAt: string;
  videoUrl?: string;
}

export interface PartnerInvitation {
  id: string;
  title: string;
  slug?: string;
  template?: string;
  templateSlug?: string;
  templateTier?: "basic" | "medium" | "pro";
  cover?: string;
  eventDate: string;
  eventIsoDate?: string;
  eventVenue?: string;
  eventTime?: string;
  status: "Published" | "Draft" | "Expired";
  publishedAt?: string;
  updatedAt?: string;
  expiration?: string;
  expirationIsoDate?: string;
  rsvpCount: number;
  rsvpSummary?: {
    hadir: number;
    tidakHadir: number;
    belumMerespons: number;
  };
  guestLinks?: PersonalGuestLink[];
  rsvpEntries?: InvitationRsvpEntry[];
  videoGreetingActive?: boolean;
  videoGreetings?: InvitationVideoGreeting[];
}

// Konfigurasi paket standar terpusat (Harga & Kuota resmi)
export const PACKAGE_CONFIG: Record<
  PackageId,
  {
    name: string;
    shortName: string;
    fullName: string;
    tierNumber: 1 | 2 | 3;
    quota: number;
    quotaText: string;
    templateAccess: string;
    features: string;
    price: string;
    numericPrice: number;
  }
> = {
  basic: {
    name: "Paket Basic",
    shortName: "Basic",
    fullName: "Paket Basic - 10 Kuota Publish",
    tierNumber: 1,
    quota: 10,
    quotaText: "10 Kuota Publish",
    templateAccess: "Tier 1",
    features: "Template Tier 1, Undangan aktif 1 bulan sejak publish",
    price: "Rp 150.000",
    numericPrice: 150000,
  },
  medium: {
    name: "Paket Medium",
    shortName: "Medium",
    fullName: "Paket Medium - 15 Kuota Publish",
    tierNumber: 2,
    quota: 15,
    quotaText: "15 Kuota Publish",
    templateAccess: "Tier 1 dan 2",
    features: "Template Tier 1 dan 2, Undangan aktif 1 bulan sejak publish",
    price: "Rp 250.000",
    numericPrice: 250000,
  },
  pro: {
    name: "Paket Pro",
    shortName: "Pro",
    fullName: "Paket Pro - 20 Kuota Publish",
    tierNumber: 3,
    quota: 20,
    quotaText: "20 Kuota Publish",
    templateAccess: "Tier 1, 2, dan 3",
    features: "Semua template Tier 1, 2, dan 3, Undangan aktif 1 bulan sejak publish",
    price: "Rp 350.000",
    numericPrice: 350000,
  },
  premium: {
    name: "Paket Pro",
    shortName: "Pro",
    fullName: "Paket Pro - 20 Kuota Publish",
    tierNumber: 3,
    quota: 20,
    quotaText: "20 Kuota Publish",
    templateAccess: "Tier 1, 2, dan 3",
    features: "Semua template Tier 1, 2, dan 3, Undangan aktif 1 bulan sejak publish",
    price: "Rp 350.000",
    numericPrice: 350000,
  },
};

function getHigherTierPackage(current: PackageId | null, bought: PackageId): PackageId {
  if (!current) return bought;
  const rank: Record<PackageId, number> = { basic: 1, medium: 2, pro: 3, premium: 3 };
  return rank[bought] >= rank[current] ? bought : current;
}

export function getResolvedPackageConfig(packageId: PackageId) {
  const fallback = PACKAGE_CONFIG[packageId] || PACKAGE_CONFIG.pro;
  if (typeof window === "undefined") return fallback;

  const adminPkgId = packageId === "premium" ? "pro" : packageId;
  try {
    const adminList = getPackagesFromStorage();
    const matched = adminList.find((p) => p.id === adminPkgId);
    if (!matched) return fallback;

    const cleanName = matched.name.trim().toLowerCase().startsWith("paket")
      ? matched.name.trim()
      : `Paket ${matched.name.trim()}`;
    const shortName = matched.name.trim().replace(/^Paket\s+/i, "");
    const tierNumber = getTierNumber(matched.tierCode);
    const templateAccess = formatAllowedTiersBullet(matched.allowedTiers, false);
    const descList =
      matched.descriptions && matched.descriptions.length > 0
        ? matched.descriptions.filter((d) => d.trim().length > 0)
        : [matched.description];
    const quota = matched.quota > 0 ? matched.quota : fallback.quota;
    const numericPrice = matched.rawPrice > 0 ? matched.rawPrice : fallback.numericPrice;
    const price = matched.priceText || `Rp ${numericPrice.toLocaleString("id-ID")}`;

    return {
      name: cleanName,
      shortName,
      fullName: `${cleanName} - ${quota} Kuota Publish`,
      tierNumber,
      quota,
      quotaText: `${quota} Kuota Publish`,
      templateAccess,
      features: `${templateAccess}${descList[0] ? `, ${descList[0]}` : ""}`,
      price,
      numericPrice,
    };
  } catch {
    return fallback;
  }
}

// Data riwayat invoice & receipt bawaan (selaras desain Invoice & Riwayat Pembayaran)
export const DEFAULT_INVOICES: InvoiceReceiptItem[] = [
  {
    id: "INV-2026-12-002",
    docType: "invoice",
    itemType: "package",
    packageId: "pro",
    packageName: "Paket Pro · 20 quota",
    packageShortName: "Paket Pro",
    packageFeatures: "Semua template Tier 1, 2, dan 3",
    quotaText: "20 quota",
    quotaAdded: 20,
    amount: "Rp 350.000",
    numericAmount: 350000,
    paymentMethod: "Transfer bank (Virtual Account)",
    status: "unpaid",
    statusLabel: "Menunggu",
    date: "4 Des 2026",
    fullDate: "4 Desember 2026",
    isoDate: "2026-12-04",
    notes: "Menunggu penyelesaian pembayaran oleh partner.",
  },
  {
    id: "REC-2026-12-002",
    docType: "receipt",
    itemType: "addon",
    packageId: "medium",
    packageName: "Video Greeting · Rizky & Dewi",
    packageShortName: "Video Greeting",
    packageFeatures: "Add-on Video Greeting untuk 1 undangan",
    quotaText: "1 undangan",
    quotaAdded: 0,
    amount: "Rp 50.000",
    numericAmount: 50000,
    paymentMethod: "QRIS",
    status: "paid",
    statusLabel: "Lunas",
    date: "3 Des 2026",
    fullDate: "3 Desember 2026",
    isoDate: "2026-12-03",
    paidAt: "3 Desember 2026",
  },
  {
    id: "REC-2026-12-001",
    docType: "receipt",
    itemType: "package",
    packageId: "medium",
    packageName: "Paket Medium · 15 quota",
    packageShortName: "Paket Medium",
    packageFeatures: "Template Tier 1 dan 2",
    quotaText: "15 quota",
    quotaAdded: 15,
    totalQuotaAfter: 15,
    amount: "Rp 250.000",
    numericAmount: 250000,
    paymentMethod: "QRIS",
    status: "paid",
    statusLabel: "Lunas",
    date: "2 Des 2026",
    fullDate: "2 Desember 2026",
    isoDate: "2026-12-02",
    paidAt: "2 Desember 2026",
  },
  {
    id: "INV-2026-12-001",
    docType: "invoice",
    itemType: "package",
    packageId: "basic",
    packageName: "Paket Basic · 10 quota",
    packageShortName: "Paket Basic",
    packageFeatures: "Template Tier 1",
    quotaText: "10 quota",
    quotaAdded: 10,
    amount: "Rp 150.000",
    numericAmount: 150000,
    paymentMethod: "Transfer bank (Virtual Account)",
    status: "cancelled",
    statusLabel: "Batal",
    date: "1 Des 2026",
    fullDate: "1 Desember 2026",
    isoDate: "2026-12-01",
    cancelledAt: "1 Desember 2026",
    notes: "Pembayaran tidak diselesaikan sebelum batas waktu berakhir.",
  },
];

export const DEFAULT_INVITATIONS: PartnerInvitation[] = [
  {
    id: "inv-01",
    title: "Mogran and Laura",
    template: "Botanical Sage",
    cover: "/templates/wedding/couple-main.jpg",
    eventDate: "28 Des 2026",
    status: "Published",
    expiration: "28 Jun 2027",
    rsvpCount: 84,
    rsvpSummary: { hadir: 84, tidakHadir: 10, belumMerespons: 6 },
  },
];

// Alias for backwards compatibility
export const DEMO_INVITATIONS: PartnerInvitation[] = DEFAULT_INVITATIONS;

interface PartnerContextType {
  isHydrated: boolean;
  lang: PartnerLang;
  setLang: (lang: PartnerLang) => void;
  activePackage: PackageId | null;
  quotaBalance: number;
  setActivePackage: (pkg: PackageId | null) => void;
  invoices: InvoiceReceiptItem[];
  transactions: PackageTransaction[];
  invitations: PartnerInvitation[];
  buyPackage: (packageId: PackageId, paymentMethod?: string) => InvoiceReceiptItem;
  cancelCheckout: (packageId: PackageId) => InvoiceReceiptItem;
  createPendingInvoice: (packageId: PackageId, paymentMethod?: string) => InvoiceReceiptItem;
  payInvoice: (invoiceId: string, fallbackPackageId?: PackageId) => void;
  cancelInvoice: (invoiceId: string) => void;
  getInvoiceById: (invoiceId: string) => InvoiceReceiptItem | undefined;
  resetPackage: () => void;
  loadDemoInvitations: () => void;
  clearInvitations: () => void;
  addInvitation: (inv: Omit<PartnerInvitation, "id">) => void;
  upsertInvitation: (inv: Partial<PartnerInvitation> & { title: string; status: "Draft" | "Published" | "Expired" }) => PartnerInvitation;
  updateInvitation: (id: string, patch: Partial<PartnerInvitation>) => void;
  deleteInvitation: (id: string) => void;
  activateVideoGreeting: (invitationId: string, paymentMethod?: string) => void;
}

const PartnerContext = createContext<PartnerContextType | undefined>(undefined);

const INVOICES_STORAGE_KEY = "inviteu_partner_invoices_v4";
const ACTIVE_PACKAGE_KEY = "inviteu_active_package_v2";
const QUOTA_BALANCE_KEY = "inviteu_partner_quota_v1";
const INVITATIONS_STORAGE_KEY = "inviteu_partner_invitations_v6";
const LANG_STORAGE_KEY = "inviteu_partner_lang_v1";

export function PartnerProvider({ children }: { children: React.ReactNode }) {
  const [isHydrated, setIsHydrated] = useState(false);
  const [lang, setLangState] = useState<PartnerLang>("ID");
  const [activePackage, setActivePackage] = useState<PackageId | null>(null);
  const [quotaBalance, setQuotaBalance] = useState<number>(0);
  const [invoices, setInvoices] = useState<InvoiceReceiptItem[]>(DEFAULT_INVOICES);
  const [invitations, setInvitations] = useState<PartnerInvitation[]>([]);

  const setLang = useCallback((next: PartnerLang) => {
    setLangState(next);
    try {
      localStorage.setItem(LANG_STORAGE_KEY, next);
    } catch {
      // ignore
    }
  }, []);

  const loadInvitationsFromStorage = useCallback(() => {
    try {
      const savedInvitations = localStorage.getItem(INVITATIONS_STORAGE_KEY);
      if (savedInvitations) {
        const parsed = JSON.parse(savedInvitations);
        if (Array.isArray(parsed)) {
          // Abaikan data dummy bawaan lama ("inv-01" Mogran and Laura) agar hanya data real partner yang tampil
          const cleaned = parsed.filter(
            (item: PartnerInvitation) => item && item.id !== "inv-01"
          );
          setInvitations(cleaned);
        }
      }
    } catch {
      // ignore
    }
  }, []);

  // Sync state from localStorage after client mounts (prevents Next.js SSR hydration mismatch)
  useEffect(() => {
    try {
      const savedPackage = localStorage.getItem(ACTIVE_PACKAGE_KEY);
      let loadedPkg: PackageId | null = null;
      if (savedPackage === "none" || savedPackage === "null") {
        setActivePackage(null);
      } else if (
        savedPackage === "basic" ||
        savedPackage === "medium" ||
        savedPackage === "pro" ||
        savedPackage === "premium"
      ) {
        loadedPkg = savedPackage as PackageId;
        setActivePackage(loadedPkg);
      }

      const savedQuota = localStorage.getItem(QUOTA_BALANCE_KEY);
      if (savedQuota !== null && !Number.isNaN(Number(savedQuota))) {
        setQuotaBalance(Math.max(0, Number(savedQuota)));
      } else if (loadedPkg) {
        setQuotaBalance(PACKAGE_CONFIG[loadedPkg]?.quota ?? 0);
      }

      const savedInvoices = localStorage.getItem(INVOICES_STORAGE_KEY);
      if (savedInvoices) {
        const parsed = JSON.parse(savedInvoices);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setInvoices(parsed);
        }
      }

      const savedLang = localStorage.getItem(LANG_STORAGE_KEY);
      if (savedLang === "ID" || savedLang === "EN") {
        setLangState(savedLang);
      }

      loadInvitationsFromStorage();
    } catch {
      // ignore
    } finally {
      setIsHydrated(true);
    }
  }, [loadInvitationsFromStorage]);

  // Dengarkan perubahan undangan dari PageBuilder atau tab lain
  useEffect(() => {
    const handleExternalSync = () => {
      const savedLang = localStorage.getItem(LANG_STORAGE_KEY);
      if (savedLang === "ID" || savedLang === "EN") {
        setLangState(savedLang);
      }

      // Bersihkan cache undangan lama agar mulai dari 0 undangan
      localStorage.removeItem("inviteu_partner_invitations_v5");
      loadInvitationsFromStorage();
      try {
        const savedQuota = localStorage.getItem(QUOTA_BALANCE_KEY);
        if (savedQuota !== null && !Number.isNaN(Number(savedQuota))) {
          setQuotaBalance(Math.max(0, Number(savedQuota)));
        }
      } catch {
        // ignore
      }
    };
    const handlePartnerInvoicesSynced = () => {
      try {
        const savedPkg = localStorage.getItem(ACTIVE_PACKAGE_KEY);
        if (savedPkg === "basic" || savedPkg === "medium" || savedPkg === "pro" || savedPkg === "premium") {
          setActivePackage(savedPkg);
        }
        const savedQuota = localStorage.getItem(QUOTA_BALANCE_KEY);
        if (savedQuota !== null && !Number.isNaN(Number(savedQuota))) {
          setQuotaBalance(Math.max(0, Number(savedQuota)));
        }
        const savedInvoices = localStorage.getItem(INVOICES_STORAGE_KEY);
        if (savedInvoices) {
          const parsed = JSON.parse(savedInvoices);
          if (Array.isArray(parsed)) setInvoices(parsed);
        }
      } catch {
        // ignore
      }
    };
    window.addEventListener("inviteu_invitations_updated", handleExternalSync);
    window.addEventListener("inviteu_partner_invoices_synced", handlePartnerInvoicesSynced);
    window.addEventListener("storage", handleExternalSync);
    return () => {
      window.removeEventListener("inviteu_invitations_updated", handleExternalSync);
      window.removeEventListener("inviteu_partner_invoices_synced", handlePartnerInvoicesSynced);
      window.removeEventListener("storage", handleExternalSync);
    };
  }, [loadInvitationsFromStorage]);

  // Sync state to localStorage only AFTER hydration (prevents overwriting saved values on initial render)
  useEffect(() => {
    if (!isHydrated) return;
    try {
      if (activePackage) {
        localStorage.setItem(ACTIVE_PACKAGE_KEY, activePackage);
      } else {
        localStorage.setItem(ACTIVE_PACKAGE_KEY, "none");
      }
      localStorage.setItem(QUOTA_BALANCE_KEY, String(quotaBalance));
      localStorage.setItem(INVOICES_STORAGE_KEY, JSON.stringify(invoices));
      localStorage.setItem(INVITATIONS_STORAGE_KEY, JSON.stringify(invitations));
    } catch (e) {
      console.error("Error saving partner state to localStorage:", e);
    }
  }, [activePackage, quotaBalance, invoices, invitations, isHydrated]);

  // Derived transactions for backward compatibility
  const transactions: PackageTransaction[] = invoices.map((inv) => ({
    id: inv.id,
    orderNumber: inv.id,
    packageId: inv.packageId,
    packageName: inv.packageShortName,
    amount: inv.amount,
    status: inv.status === "paid" ? "Paid" : inv.status === "cancelled" ? "Failed" : "Pending",
    date: inv.date,
    action: "Detail",
  }));

  // Pembelian paket -> status Lunas (Receipt)
  const buyPackage = useCallback(
    (packageId: PackageId, paymentMethod: string = "Midtrans Payment"): InvoiceReceiptItem => {
      const config = getResolvedPackageConfig(packageId);
      setActivePackage((prev) => getHigherTierPackage(prev, packageId));
      setQuotaBalance((prev) => prev + config.quota);

      const now = new Date();
      const dateStr = now.toLocaleDateString("id-ID", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
      const timeStr = now.toLocaleTimeString("id-ID", {
        hour: "2-digit",
        minute: "2-digit",
      });
      const randomCode = Math.floor(Math.random() * 900) + 100;
      const receiptId = `REC-2026-12-${randomCode}`;

      const newReceipt: InvoiceReceiptItem = {
        id: receiptId,
        docType: "receipt",
        packageId,
        packageName: config.fullName,
        packageShortName: config.name,
        packageFeatures: config.features,
        quotaText: config.quotaText,
        quotaAdded: config.quota,
        amount: config.price,
        numericAmount: config.numericPrice,
        paymentMethod,
        status: "paid",
        statusLabel: "Lunas",
        date: dateStr,
        paidAt: `${dateStr}, ${timeStr}`,
        notes: "Pembayaran telah berhasil diverifikasi oleh Midtrans.",
      };

      setInvoices((prev) => [newReceipt, ...prev]);
      upsertPartnerTransactionToAdmin({
        orderId: receiptId,
        item: `Package ${config.shortName}`,
        itemType: "Package",
        nominal: config.numericPrice,
        nominalFormatted: config.price,
        metode: paymentMethod,
        status: "settlement",
        invoiceReceiptNumber: receiptId,
        note: `Receipt diterbitkan, package ${config.shortName} aktif`,
      });
      return newReceipt;
    },
    []
  );

  // Pembatalan saat checkout konfirmasi -> status Batal (Invoice)
  const cancelCheckout = useCallback(
    (packageId: PackageId): InvoiceReceiptItem => {
      const config = getResolvedPackageConfig(packageId);
      const now = new Date();
      const dateStr = now.toLocaleDateString("id-ID", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
      const timeStr = now.toLocaleTimeString("id-ID", {
        hour: "2-digit",
        minute: "2-digit",
      });
      const randomCode = Math.floor(Math.random() * 900) + 100;
      const invoiceId = `INV-2026-11-${randomCode}`;

      const newCancelledInvoice: InvoiceReceiptItem = {
        id: invoiceId,
        docType: "invoice",
        packageId,
        packageName: config.fullName,
        packageShortName: config.name,
        packageFeatures: config.features,
        quotaText: config.quotaText,
        amount: config.price,
        numericAmount: config.numericPrice,
        paymentMethod: "Simulasi Pembayaran B2B",
        status: "cancelled",
        statusLabel: "Batal",
        date: dateStr,
        cancelledAt: `${dateStr}, ${timeStr}`,
        notes: "Dibatalkan oleh pengguna saat jendela konfirmasi pembayaran.",
      };

      setInvoices((prev) => [newCancelledInvoice, ...prev]);
      return newCancelledInvoice;
    },
    []
  );

  // Membuat tagihan baru berstatus Menunggu saat partner memilih metode bayar
  const createPendingInvoice = useCallback(
    (packageId: PackageId, paymentMethod: string = "QRIS"): InvoiceReceiptItem => {
      const config = getResolvedPackageConfig(packageId);
      const now = new Date();
      const dateStr = now.toLocaleDateString("id-ID", {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
      const fullDateStr = now.toLocaleDateString("id-ID", {
        day: "numeric",
        month: "long",
        year: "numeric",
      });
      const isoDate = now.toISOString().slice(0, 10);
      const randomCode = Math.floor(Math.random() * 900) + 100;
      const invoiceId = `INV-2026-12-${randomCode}`;

      const newPendingInvoice: InvoiceReceiptItem = {
        id: invoiceId,
        docType: "invoice",
        itemType: "package",
        packageId,
        packageName: `${config.name} · ${config.quota} quota`,
        packageShortName: config.name,
        packageFeatures: config.features,
        quotaText: `${config.quota} quota`,
        quotaAdded: config.quota,
        amount: config.price,
        numericAmount: config.numericPrice,
        paymentMethod,
        status: "unpaid",
        statusLabel: "Menunggu",
        date: dateStr,
        fullDate: fullDateStr,
        isoDate,
        notes: "Menunggu penyelesaian pembayaran oleh partner.",
      };

      setInvoices((prev) => [newPendingInvoice, ...prev]);
      upsertPartnerTransactionToAdmin({
        orderId: invoiceId,
        item: `Package ${config.shortName}`,
        itemType: "Package",
        nominal: config.numericPrice,
        nominalFormatted: config.price,
        metode: paymentMethod,
        status: "pending",
        invoiceReceiptNumber: invoiceId,
        note: `Order dibuat oleh partner, menunggu pembayaran (${paymentMethod})`,
      });
      return newPendingInvoice;
    },
    []
  );

  // Melunasi invoice yang berstatus Menunggu -> Berubah menjadi Receipt (Lunas)
  const payInvoice = useCallback(
    (invoiceId: string, fallbackPackageId?: PackageId) => {
      const targetItem = invoices.find((item) => item.id === invoiceId);
      const alreadyPaid = targetItem?.status === "paid";
      const resolvedPkg: PackageId =
        targetItem?.packageId || fallbackPackageId || "medium";
      const cfg = getResolvedPackageConfig(resolvedPkg);
      const addedQuota = targetItem?.quotaAdded || cfg.quota;
      const nextQuotaTotal = alreadyPaid ? quotaBalance : quotaBalance + addedQuota;

      const now = new Date();
      const fullDateStr = now.toLocaleDateString("id-ID", {
        day: "numeric",
        month: "long",
        year: "numeric",
      });

      let updatedReceiptId = invoiceId;
      const nextInvoices = invoices.map((item) => {
        if (item.id === invoiceId && item.status !== "paid") {
          const newId = item.id.startsWith("INV-")
            ? item.id.replace("INV-", "REC-")
            : item.id;
          updatedReceiptId = newId;
          return {
            ...item,
            id: newId,
            docType: "receipt" as DocumentType,
            status: "paid" as InvoiceStatus,
            statusLabel: "Lunas" as const,
            paidAt: fullDateStr,
            totalQuotaAfter: nextQuotaTotal,
            notes: "Pembayaran telah terverifikasi dan aktif.",
          };
        }
        return item;
      });

      setInvoices(nextInvoices);

      if (!alreadyPaid) {
        const nextPkg = getHigherTierPackage(activePackage, resolvedPkg);
        setActivePackage(nextPkg);
        setQuotaBalance(nextQuotaTotal);
        try {
          localStorage.setItem(ACTIVE_PACKAGE_KEY, nextPkg);
          localStorage.setItem(QUOTA_BALANCE_KEY, String(nextQuotaTotal));
          localStorage.setItem(INVOICES_STORAGE_KEY, JSON.stringify(nextInvoices));
        } catch {
          // ignore
        }
        upsertPartnerTransactionToAdmin({
          orderId: invoiceId,
          item: `Package ${cfg.shortName}`,
          itemType: "Package",
          nominal: targetItem?.numericAmount || cfg.numericPrice,
          nominalFormatted: targetItem?.amount || cfg.price,
          metode: targetItem?.paymentMethod || "Midtrans Payment",
          status: "settlement",
          invoiceReceiptNumber: `${invoiceId} / ${updatedReceiptId}`,
          note: `Pembayaran diterima (settlement), package ${cfg.shortName} aktif`,
        });
      }
    },
    [invoices, quotaBalance, activePackage]
  );

  // Membatalkan invoice yang berstatus Menunggu -> Berubah menjadi Batal
  const cancelInvoice = useCallback((invoiceId: string) => {
    setInvoices((prev) =>
      prev.map((item) => {
        if (item.id === invoiceId) {
          const now = new Date();
          const dateStr = now.toLocaleDateString("id-ID", {
            day: "2-digit",
            month: "short",
            year: "numeric",
          });
          const timeStr = now.toLocaleTimeString("id-ID", {
            hour: "2-digit",
            minute: "2-digit",
          });

          upsertPartnerTransactionToAdmin({
            orderId: invoiceId,
            item: item.packageShortName || "Package InviteU",
            itemType: item.itemType === "addon" ? "Add-on" : "Package",
            nominal: item.numericAmount,
            nominalFormatted: item.amount,
            metode: item.paymentMethod,
            status: "expire",
            invoiceReceiptNumber: invoiceId,
            note: "Tagihan dibatalkan oleh partner melalui detail invoice",
          });

          return {
            ...item,
            status: "cancelled",
            statusLabel: "Batal",
            cancelledAt: `${dateStr}, ${timeStr}`,
            notes: "Tagihan dibatalkan oleh pengguna melalui detail invoice.",
          };
        }
        return item;
      })
    );
  }, []);

  const getInvoiceById = useCallback(
    (invoiceId: string) => {
      // Prioritaskan exact match agar INV-2026-12-001 (Batal) tidak tertukar dengan REC-2026-12-001 (Lunas)
      const exact = invoices.find((inv) => inv.id === invoiceId);
      if (exact) return exact;
      return invoices.find(
        (inv) =>
          inv.id === invoiceId.replace("REC-", "INV-") ||
          inv.id === invoiceId.replace("INV-", "REC-")
      );
    },
    [invoices]
  );

  const resetPackage = () => {
    setActivePackage(null);
    setQuotaBalance(0);
    setInvoices(DEFAULT_INVOICES);
    setInvitations([]);
    try {
      localStorage.setItem(ACTIVE_PACKAGE_KEY, "none");
      localStorage.setItem(QUOTA_BALANCE_KEY, "0");
      localStorage.setItem(INVITATIONS_STORAGE_KEY, JSON.stringify([]));
    } catch {
      // ignore
    }
  };

  const loadDemoInvitations = () => {
    setActivePackage("pro");
    setQuotaBalance(20);
    setInvitations(DEMO_INVITATIONS);
    try {
      localStorage.setItem(ACTIVE_PACKAGE_KEY, "pro");
      localStorage.setItem(QUOTA_BALANCE_KEY, "20");
      localStorage.setItem(INVITATIONS_STORAGE_KEY, JSON.stringify(DEMO_INVITATIONS));
    } catch {
      // ignore
    }
  };

  const clearInvitations = () => {
    setInvitations([]);
    try {
      localStorage.setItem(INVITATIONS_STORAGE_KEY, JSON.stringify([]));
    } catch {
      // ignore
    }
  };

  const addInvitation = (inv: Omit<PartnerInvitation, "id">) => {
    const now = new Date();
    const dateStr = now.toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
    const expDate = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
    const expStr = expDate.toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });

    const newInv: PartnerInvitation = {
      ...inv,
      id: `inv-${Date.now()}`,
      slug:
        inv.slug ||
        inv.title
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, "") ||
        `undangan-${Date.now()}`,
      template: inv.template || "Elegan Brown",
      cover: inv.cover || "/templates/elegan_brown/thumbnail.png",
      publishedAt: inv.status === "Published" ? inv.publishedAt || dateStr : undefined,
      updatedAt: dateStr,
      expiration: inv.status === "Published" ? inv.expiration || expStr : undefined,
      expirationIsoDate:
        inv.status === "Published"
          ? inv.expirationIsoDate || expDate.toISOString().slice(0, 10)
          : undefined,
      guestLinks: inv.guestLinks || [],
      rsvpEntries: inv.rsvpEntries || [],
      videoGreetingActive: inv.videoGreetingActive ?? false,
      videoGreetings: inv.videoGreetings || [],
    };
    setInvitations((prev) => [newInv, ...prev]);
    if (inv.status === "Published") {
      setQuotaBalance((q) => Math.max(0, q - 1));
    }
  };

  const upsertInvitation = useCallback(
    (
      inv: Partial<PartnerInvitation> & {
        title: string;
        status: "Draft" | "Published" | "Expired";
      }
    ): PartnerInvitation => {
      const now = new Date();
      const todayStr = now.toLocaleDateString("id-ID", {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
      const expDate = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
      const expStr = expDate.toLocaleDateString("id-ID", {
        day: "numeric",
        month: "short",
        year: "numeric",
      });

      const cleanTitle = inv.title.trim() || "Undangan Baru";
      const fallbackId = inv.id || `inv-${Date.now()}`;
      const existingCurrent = invitations.find(
        (item) =>
          (inv.id && item.id === inv.id) ||
          item.title.toLowerCase() === cleanTitle.toLowerCase()
      );
      const resolvedId = existingCurrent?.id || fallbackId;
      const slug =
        existingCurrent?.slug ||
        inv.slug ||
        cleanTitle
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, "") ||
        `undangan-${Date.now()}`;

      const wasPublished = existingCurrent?.status === "Published";
      const shouldDeductQuota = inv.status === "Published" && !wasPublished;

      const merged: PartnerInvitation = {
        id: resolvedId,
        title: cleanTitle,
        slug,
        template: inv.template || existingCurrent?.template || "Elegan Brown",
        templateSlug:
          inv.templateSlug || existingCurrent?.templateSlug || "elegan-brown",
        templateTier:
          inv.templateTier || existingCurrent?.templateTier || "basic",
        cover:
          inv.cover ||
          existingCurrent?.cover ||
          "/templates/elegan_brown/thumbnail.png",
        eventDate: inv.eventDate || existingCurrent?.eventDate || todayStr,
        eventIsoDate:
          inv.eventIsoDate ||
          existingCurrent?.eventIsoDate ||
          now.toISOString().slice(0, 10),
        eventVenue: inv.eventVenue ?? existingCurrent?.eventVenue,
        eventTime: inv.eventTime ?? existingCurrent?.eventTime,
        status: inv.status,
        publishedAt:
          inv.status === "Published"
            ? existingCurrent?.publishedAt || inv.publishedAt || todayStr
            : existingCurrent?.publishedAt,
        updatedAt: todayStr,
        expiration:
          inv.status === "Published"
            ? existingCurrent?.expiration || inv.expiration || expStr
            : existingCurrent?.expiration,
        expirationIsoDate:
          inv.status === "Published"
            ? existingCurrent?.expirationIsoDate ||
              inv.expirationIsoDate ||
              expDate.toISOString().slice(0, 10)
            : existingCurrent?.expirationIsoDate,
        rsvpCount: existingCurrent?.rsvpCount ?? 0,
        rsvpSummary: existingCurrent?.rsvpSummary ?? {
          hadir: 0,
          tidakHadir: 0,
          belumMerespons: 0,
        },
        guestLinks: existingCurrent?.guestLinks ?? [],
        rsvpEntries: existingCurrent?.rsvpEntries ?? [],
        videoGreetingActive: existingCurrent?.videoGreetingActive ?? false,
        videoGreetings: existingCurrent?.videoGreetings ?? [],
      };

      // Baca daftar terbaru dari state / localStorage dan tulis sinkron agar tidak hilang saat langsung navigasi
      let baseList: PartnerInvitation[] = invitations;
      if (baseList.length === 0) {
        try {
          const rawStored = localStorage.getItem(INVITATIONS_STORAGE_KEY);
          if (rawStored) {
            const parsedStored = JSON.parse(rawStored);
            if (Array.isArray(parsedStored)) {
              baseList = parsedStored.filter(
                (item: PartnerInvitation) => item && item.id !== "inv-01"
              );
            }
          }
        } catch {
          // ignore
        }
      }

      const idx = baseList.findIndex(
        (item) =>
          item.id === resolvedId ||
          item.title.toLowerCase() === cleanTitle.toLowerCase()
      );
      const nextList =
        idx >= 0
          ? baseList.map((item, i) =>
              i === idx ? { ...item, ...merged } : item
            )
          : [merged, ...baseList];

      setInvitations(nextList);

      const nextQuota = shouldDeductQuota
        ? Math.max(0, quotaBalance - 1)
        : quotaBalance;
      if (shouldDeductQuota) {
        setQuotaBalance(nextQuota);
      }

      try {
        localStorage.setItem(INVITATIONS_STORAGE_KEY, JSON.stringify(nextList));
        if (shouldDeductQuota) {
          localStorage.setItem(QUOTA_BALANCE_KEY, String(nextQuota));
        }
      } catch {
        // ignore
      }

      return merged;
    },
    [invitations, quotaBalance]
  );

  const updateInvitation = useCallback(
    (id: string, patch: Partial<PartnerInvitation>) => {
      setInvitations((prev) =>
        prev.map((inv) => (inv.id === id ? { ...inv, ...patch } : inv))
      );
    },
    []
  );

  const deleteInvitation = useCallback((id: string) => {
    setInvitations((prev) => prev.filter((inv) => inv.id !== id));
  }, []);

  const activateVideoGreeting = useCallback(
    (invitationId: string, paymentMethod: string = "QRIS") => {
      let targetTitle = "Undangan";
      setInvitations((prev) =>
        prev.map((inv) => {
          if (inv.id === invitationId) {
            targetTitle = inv.title;
            return {
              ...inv,
              videoGreetingActive: true,
              videoGreetings: inv.videoGreetings || [],
            };
          }
          return inv;
        })
      );

      const now = new Date();
      const dateStr = now.toLocaleDateString("id-ID", {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
      const fullDateStr = now.toLocaleDateString("id-ID", {
        day: "numeric",
        month: "long",
        year: "numeric",
      });
      const isoDate = now.toISOString().slice(0, 10);
      const randomCode = Math.floor(Math.random() * 900) + 100;

      const receiptId = `REC-2026-12-${randomCode}`;
      const receipt: InvoiceReceiptItem = {
        id: receiptId,
        docType: "receipt",
        itemType: "addon",
        packageId: activePackage || "medium",
        packageName: `Video Greeting · ${targetTitle}`,
        packageShortName: "Video Greeting",
        packageFeatures: `Add-on Video Greeting untuk undangan ${targetTitle}`,
        quotaText: "1 undangan",
        quotaAdded: 0,
        amount: "Rp 50.000",
        numericAmount: 50000,
        paymentMethod,
        status: "paid",
        statusLabel: "Lunas",
        date: dateStr,
        fullDate: fullDateStr,
        isoDate,
        paidAt: fullDateStr,
      };
      setInvoices((prev) => [receipt, ...prev]);
      upsertPartnerTransactionToAdmin({
        orderId: receiptId,
        item: `Add-on Video Greeting (${targetTitle})`,
        itemType: "Add-on",
        nominal: 50000,
        nominalFormatted: "Rp 50.000",
        metode: paymentMethod,
        status: "settlement",
        invoiceReceiptNumber: receiptId,
        note: `Pembayaran Add-on Video Greeting diterima (${paymentMethod})`,
      });
    },
    [activePackage]
  );

  return (
    <PartnerContext.Provider
      value={{
        isHydrated,
        lang,
        setLang,
        activePackage,
        quotaBalance,
        setActivePackage,
        invoices,
        transactions,
        invitations,
        buyPackage,
        cancelCheckout,
        createPendingInvoice,
        payInvoice,
        cancelInvoice,
        getInvoiceById,
        resetPackage,
        loadDemoInvitations,
        clearInvitations,
        addInvitation,
        upsertInvitation,
        updateInvitation,
        deleteInvitation,
        activateVideoGreeting,
      }}
    >
      {children}
    </PartnerContext.Provider>
  );
}

export function usePartner() {
  const context = useContext(PartnerContext);
  if (!context) {
    throw new Error("usePartner must be used within a PartnerProvider");
  }
  return context;
}
