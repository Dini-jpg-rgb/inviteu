"use client";

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useRef,
} from "react";
import {
  getPackagesFromStorage,
  formatAllowedTiersBullet,
  getTierNumber,
} from "@/app/(admin)/admin/packages/data";
import { upsertPartnerTransactionToAdmin } from "@/app/(admin)/admin/transactions/data";
import { getPartnerTemplateBySlug } from "@/app/(partner)/templates/data";
import { getStoredAuthToken, isLegacyMockToken } from "@/lib/api-client";
import {
  BackendAddon,
  BackendInvoiceItem,
  BackendInvitationItem,
  BackendPackage,
  BackendPartnerOwnedPackage,
  BackendPaymentCheckResult,
  BackendPaymentCheckout,
  BackendTemplateCatalogItem,
  cancelInvoiceApi,
  checkOrderPaymentApi,
  createAddonOrderApi,
  createInvitationApi,
  createOrderPaymentApi,
  createPackageOrderApi,
  getAddonsApi,
  getInvitationsApi,
  getInvoicesApi,
  getMyPackagesApi,
  getPackagesApi,
  getTemplatesApi,
  publishInvitationApi,
  updateInvitationApi,
} from "@/lib/partner-api";

export type DocumentType = "receipt" | "invoice";
export type InvoiceStatus = "paid" | "unpaid" | "cancelled";
export type PackageId = "basic" | "medium" | "pro" | "premium";
export type PartnerLang = "ID" | "EN";

export interface InvoiceReceiptItem {
  id: string; // e.g. "REC-2026-12-001" or "INV-..."
  backendInvoiceId?: number;
  backendOrderId?: number;
  snapToken?: string;
  checkoutUrl?: string;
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
  paymentMethod: string; // "QRIS" | "Virtual Account" | "E-Wallet" dll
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
  backendTemplateId?: number;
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

function hasLiveBackendSession(): boolean {
  const token = getStoredAuthToken();
  return Boolean(token && !isLegacyMockToken(token));
}

function getHigherTierPackage(current: PackageId | null, bought: PackageId): PackageId {
  if (!current) return bought;
  const rank: Record<PackageId, number> = { basic: 1, medium: 2, pro: 3, premium: 3 };
  return rank[bought] >= rank[current] ? bought : current;
}

function resolvePackageIdFromNameOrTiers(
  name?: string | null,
  tiers?: number[]
): PackageId | null {
  const lower = (name || "").toLowerCase();
  if (lower.includes("pro") || lower.includes("premium")) return "pro";
  if (lower.includes("medium")) return "medium";
  if (lower.includes("basic")) return "basic";
  if (tiers && tiers.length > 0) {
    const maxTier = Math.max(...tiers);
    if (maxTier >= 3) return "pro";
    if (maxTier >= 2) return "medium";
    return "basic";
  }
  return name ? "basic" : null;
}

function formatRupiah(numeric: number): string {
  const safe = Number.isFinite(numeric) ? Math.max(0, Math.round(numeric)) : 0;
  return `Rp ${safe.toLocaleString("id-ID")}`;
}

function formatShortDateId(raw?: string | null): string {
  if (!raw) return "";
  const d = new Date(raw.length === 10 ? `${raw}T00:00:00` : raw);
  if (Number.isNaN(d.getTime())) return raw;
  return d.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function formatFullDateId(raw?: string | null): string {
  if (!raw) return "";
  const d = new Date(raw.length === 10 ? `${raw}T00:00:00` : raw);
  if (Number.isNaN(d.getTime())) return raw;
  return d.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function formatPaymentMethodLabel(raw?: string | null): string {
  const v = (raw || "").toLowerCase().trim();
  if (!v) return "Midtrans Snap";
  if (v === "qris") return "QRIS";
  if (v === "bank_transfer" || v === "virtual_account") return "Virtual Account (Midtrans)";
  if (v === "e_wallet" || v === "ewallet") return "E-Wallet (Midtrans)";
  if (v === "credit_card") return "Kartu Kredit";
  return raw || "Midtrans Snap";
}

function parseToIsoDate(iso?: string, text?: string): string {
  if (iso && /^\d{4}-\d{2}-\d{2}/.test(iso)) return iso.slice(0, 10);
  if (text) {
    const clean = text.trim();
    if (/^\d{4}-\d{2}-\d{2}/.test(clean)) return clean.slice(0, 10);
    const months: Record<string, number> = {
      jan: 0, januari: 0,
      feb: 1, februari: 1,
      mar: 2, maret: 2,
      apr: 3, april: 3,
      mei: 4, may: 4,
      jun: 5, juni: 5,
      jul: 6, juli: 6,
      agu: 7, agustus: 7, aug: 7,
      sep: 8, september: 8,
      okt: 9, oktober: 9, oct: 9,
      nov: 10, november: 10,
      des: 11, desember: 11, dec: 11,
    };
    const parts = clean.split(/\s+/);
    if (parts.length >= 3) {
      const day = parseInt(parts[0], 10);
      const mon = months[parts[1].toLowerCase()];
      const yr = parseInt(parts[2], 10);
      if (!Number.isNaN(day) && mon !== undefined && !Number.isNaN(yr)) {
        return `${yr}-${String(mon + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
      }
    }
    const parsed = new Date(clean);
    if (!Number.isNaN(parsed.getTime())) {
      return parsed.toISOString().slice(0, 10);
    }
  }
  const future = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000);
  return future.toISOString().slice(0, 10);
}

function normalizeTimeHHMM(raw?: string): string {
  if (!raw) return "09:00";
  const match = raw.match(/(\d{1,2})[:.](\d{2})/);
  if (!match) return "09:00";
  const hh = Math.min(23, Math.max(0, parseInt(match[1], 10)));
  const mm = Math.min(59, Math.max(0, parseInt(match[2], 10)));
  return `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
}

function resolveCoverBySlug(slug?: string): string {
  const s = (slug || "").trim().toLowerCase();
  if (s) {
    const matched = getPartnerTemplateBySlug(s);
    if (matched?.thumbnail) return matched.thumbnail;
  }
  if (s.includes("soft-pastel") || s.includes("soft_pastel") || s.includes("softpastel")) return "/templates/soft_pastel_floral/thumbnail.png";
  if (s.includes("envelope") || s.includes("burgundy")) return "/templates/envelope-burgundy/thumbnail.png";
  if (s.includes("emerald-gold") || s.includes("emerald_gold")) return "/templates/emerald-gold-basic/thumbnail.png";
  if (s.includes("elegan-brown") || s.includes("elegan_brown")) return "/templates/elegan_brown/thumbnail.png";
  if (s.includes("soft-moca") || s.includes("soft_moca")) return "/templates/soft_moca/thumbnail.png";
  if (s.includes("navy")) return "/templates/navy_elegant/thumbnail.png";
  if (s.includes("royal")) return "/templates/royal_gold/thumbnail.png";
  if (s.includes("javanes")) return "/templates/javanesse-elegant/thumbnail.png";
  if (s.includes("bali")) return "/templates/bali-tropical/thumbnail.png";
  if (s.includes("rustic")) return "/templates/rustic-garden/thumbnail.png";
  if (s.includes("vina")) return "/templates/vina/thumbnail.png";
  if (s.includes("navya")) return "/templates/navya/thumbnail.png";
  if (s.includes("lavicia")) return "/templates/lavicia/thumbnail.png";
  if (s.includes("retro")) return "/templates/retro/thumbnail.png";
  return "/templates/elegan_brown/thumbnail.png";
}

function mapBackendInvoiceToUi(item: BackendInvoiceItem): InvoiceReceiptItem {
  const numericAmount = parseFloat(item.total || "0") || 0;
  const isAddon = item.item_type === "addon";
  const pkgId =
    resolvePackageIdFromNameOrTiers(item.item_name) || "medium";
  const fallbackCfg = PACKAGE_CONFIG[pkgId] || PACKAGE_CONFIG.medium;
  const quotaNum = item.invitation_quota ?? fallbackCfg.quota;
  const status: InvoiceStatus =
    item.status === "paid"
      ? "paid"
      : item.status === "unpaid"
      ? "unpaid"
      : "cancelled";

  const statusLabel: "Lunas" | "Menunggu" | "Batal" =
    status === "paid"
      ? "Lunas"
      : status === "unpaid"
      ? "Menunggu"
      : "Batal";

  const shortName = item.item_name?.trim() || (isAddon ? "Video Greeting" : fallbackCfg.name);
  const fullDisplay = isAddon
    ? shortName
    : `${shortName} · ${quotaNum} quota`;

  return {
    id: item.invoice_number,
    backendInvoiceId: item.id,
    backendOrderId: item.order_id,
    snapToken: item.snap_token ?? undefined,
    checkoutUrl: item.checkout_url ?? undefined,
    docType: status === "paid" ? "receipt" : "invoice",
    itemType: isAddon ? "addon" : "package",
    packageId: pkgId,
    packageName: fullDisplay,
    packageShortName: shortName,
    packageFeatures: isAddon
      ? "Add-on Video Greeting untuk 1 undangan"
      : fallbackCfg.features,
    quotaText: isAddon ? "1 undangan" : `${quotaNum} quota`,
    quotaAdded: isAddon ? 0 : quotaNum,
    amount: formatRupiah(numericAmount),
    numericAmount,
    paymentMethod: formatPaymentMethodLabel(item.payment_method),
    status,
    statusLabel,
    date: formatShortDateId(item.issued_at),
    fullDate: formatFullDateId(item.issued_at),
    isoDate: item.issued_at ? item.issued_at.slice(0, 10) : undefined,
    paidAt: item.paid_at ? formatFullDateId(item.paid_at) : undefined,
    cancelledAt: status === "cancelled" ? formatShortDateId(item.issued_at) : undefined,
    notes:
      status === "paid"
        ? "Pembayaran telah diverifikasi oleh Midtrans."
        : status === "unpaid"
        ? "Menunggu penyelesaian pembayaran oleh partner."
        : "Tagihan dibatalkan atau kedaluwarsa.",
  };
}

function getGuestLinksCache(invitationId: string): PersonalGuestLink[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(`inviteu_guest_links_${invitationId}`);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // ignore
  }
  return [];
}

function mapBackendInvitationToUi(item: BackendInvitationItem): PartnerInvitation {
  const status: "Published" | "Draft" | "Expired" =
    item.status === "published"
      ? "Published"
      : item.status === "expired"
      ? "Expired"
      : "Draft";
  const tierNum = item.template?.tier;
  const templateTier: "basic" | "medium" | "pro" =
    tierNum === 3 ? "pro" : tierNum === 2 ? "medium" : "basic";
  const attending = item.rsvp_summary?.attending_count ?? 0;
  const notAttending = item.rsvp_summary?.not_attending_count ?? 0;

  return {
    id: String(item.id),
    title: item.title,
    slug: item.slug,
    template: item.template?.name || "Template InviteU",
    templateSlug: item.template?.slug,
    backendTemplateId: item.template?.id,
    templateTier,
    cover: resolveCoverBySlug(item.template?.slug || item.template?.name),
    eventDate: formatShortDateId(item.event?.date) || formatShortDateId(item.created_at),
    eventIsoDate: item.event?.date ? item.event.date.slice(0, 10) : undefined,
    eventVenue: item.event?.location ?? undefined,
    eventTime: item.event?.start_time ? item.event.start_time.slice(0, 5) : undefined,
    status,
    publishedAt: item.published_at ? formatShortDateId(item.published_at) : undefined,
    updatedAt: formatShortDateId(item.updated_at),
    expiration: item.expired_at ? formatShortDateId(item.expired_at) : undefined,
    expirationIsoDate: item.expired_at ? item.expired_at.slice(0, 10) : undefined,
    rsvpCount: attending,
    rsvpSummary: {
      hadir: attending,
      tidakHadir: notAttending,
      belumMerespons: 0,
    },
    guestLinks: getGuestLinksCache(String(item.id)),
    rsvpEntries: [],
    videoGreetingActive: Boolean(item.video_greeting_active),
    videoGreetings: [],
  };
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

export const DEFAULT_INVOICES: InvoiceReceiptItem[] = [];
export const DEFAULT_INVITATIONS: PartnerInvitation[] = [];
export const DEMO_INVITATIONS: PartnerInvitation[] = DEFAULT_INVITATIONS;

export interface StartedCheckoutSession {
  orderId: number;
  orderNumber: string;
  invoiceNumber: string;
  paymentNumber: string;
  snapToken: string;
  checkoutUrl: string;
  amount: number;
}

interface PartnerContextType {
  isHydrated: boolean;
  isCatalogLoading: boolean;
  isBackendAuthenticated: boolean;
  lang: PartnerLang;
  setLang: (lang: PartnerLang) => void;
  activePackage: PackageId | null;
  quotaBalance: number;
  allowedTiers: number[];
  ownedPackages: BackendPartnerOwnedPackage[];
  backendPackages: BackendPackage[];
  backendTemplates: BackendTemplateCatalogItem[];
  backendAddons: BackendAddon[];
  setActivePackage: (pkg: PackageId | null) => void;
  invoices: InvoiceReceiptItem[];
  transactions: PackageTransaction[];
  invitations: PartnerInvitation[];
  refreshPartnerData: () => Promise<void>;
  getBackendPackageForId: (packageId: PackageId) => BackendPackage | undefined;
  startPackageCheckoutOrder: (
    packageId: PackageId,
    explicitBackendPkgId?: number
  ) => Promise<StartedCheckoutSession>;
  startAddonCheckoutOrder: (
    invitationId: string | number,
    explicitAddonId?: number
  ) => Promise<StartedCheckoutSession>;
  verifyOrderPayment: (orderId: number) => Promise<BackendPaymentCheckResult>;
  buyPackage: (packageId: PackageId, paymentMethod?: string) => InvoiceReceiptItem;
  cancelCheckout: (packageId: PackageId) => InvoiceReceiptItem;
  createPendingInvoice: (packageId: PackageId, paymentMethod?: string) => InvoiceReceiptItem;
  payInvoice: (invoiceId: string, fallbackPackageId?: PackageId) => void;
  cancelInvoice: (invoiceId: string) => Promise<void> | void;
  getInvoiceById: (invoiceId: string) => InvoiceReceiptItem | undefined;
  resetPackage: () => void;
  loadDemoInvitations: () => void;
  clearInvitations: () => void;
  addInvitation: (inv: Omit<PartnerInvitation, "id">) => void;
  upsertInvitation: (
    inv: Partial<PartnerInvitation> & {
      title: string;
      status: "Draft" | "Published" | "Expired";
    }
  ) => PartnerInvitation;
  updateInvitation: (id: string, patch: Partial<PartnerInvitation>) => void;
  syncInvitationSlug: (
    invitationId: string,
    slug: string
  ) => Promise<{ success: boolean; slug?: string; message?: string }>;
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
  const [isCatalogLoading, setIsCatalogLoading] = useState(true);
  const [isBackendAuthenticated, setIsBackendAuthenticated] = useState(false);
  const [lang, setLangState] = useState<PartnerLang>("ID");
  const [activePackage, setActivePackage] = useState<PackageId | null>(null);
  const [quotaBalance, setQuotaBalance] = useState<number>(0);
  const [allowedTiers, setAllowedTiers] = useState<number[]>([]);
  const [ownedPackages, setOwnedPackages] = useState<BackendPartnerOwnedPackage[]>([]);
  const [backendPackages, setBackendPackages] = useState<BackendPackage[]>([]);
  const [backendTemplates, setBackendTemplates] = useState<BackendTemplateCatalogItem[]>([]);
  const [backendAddons, setBackendAddons] = useState<BackendAddon[]>([]);
  const [invoices, setInvoices] = useState<InvoiceReceiptItem[]>([]);
  const [invitations, setInvitations] = useState<PartnerInvitation[]>([]);

  const localToBackendInvIdRef = useRef<Record<string, number>>({});
  const backendTemplatesRef = useRef<BackendTemplateCatalogItem[]>([]);
  const allowedTiersRef = useRef<number[]>([]);

  useEffect(() => {
    backendTemplatesRef.current = backendTemplates;
  }, [backendTemplates]);

  useEffect(() => {
    allowedTiersRef.current = allowedTiers;
  }, [allowedTiers]);

  const setLang = useCallback((next: PartnerLang) => {
    setLangState(next);
    try {
      localStorage.setItem(LANG_STORAGE_KEY, next);
    } catch {
      // ignore
    }
  }, []);

  const refreshPartnerData = useCallback(async () => {
    const authed = hasLiveBackendSession();
    setIsBackendAuthenticated(authed);

    // Public catalog endpoints (packages, templates, addons) can load even without auth
    setIsCatalogLoading(true);
    const [pkgListRes, tplRes, addonRes] = await Promise.allSettled([
      getPackagesApi({ includeInactive: true }),
      getTemplatesApi({ limit: 50 }),
      getAddonsApi(),
    ]);

    if (pkgListRes.status === "fulfilled") {
      setBackendPackages(pkgListRes.value);
    }
    if (tplRes.status === "fulfilled") {
      setBackendTemplates(tplRes.value.templates);
      backendTemplatesRef.current = tplRes.value.templates;
    }
    if (addonRes.status === "fulfilled") {
      setBackendAddons(addonRes.value);
    }
    setIsCatalogLoading(false);

    if (!authed) {
      setOwnedPackages([]);
      setAllowedTiers([]);
      return;
    }

    const [myPkgRes, invListRes, invitationsRes] = await Promise.allSettled([
      getMyPackagesApi(),
      getInvoicesApi(),
      getInvitationsApi({ limit: 50 }),
    ]);

    if (myPkgRes.status === "fulfilled") {
      const myData = myPkgRes.value;
      setOwnedPackages(myData.packages);
      setQuotaBalance(myData.remaining_quota);
      setAllowedTiers(myData.allowed_tiers);
      allowedTiersRef.current = myData.allowed_tiers;
      const resolvedPkg =
        myData.packages.length > 0
          ? resolvePackageIdFromNameOrTiers(
              myData.active_package_name,
              myData.allowed_tiers
            )
          : null;
      setActivePackage(resolvedPkg);
    }

    if (invListRes.status === "fulfilled") {
      setInvoices(invListRes.value.map(mapBackendInvoiceToUi));
    }

    if (invitationsRes.status === "fulfilled") {
      const mapped = invitationsRes.value.map(mapBackendInvitationToUi);
      setInvitations(mapped);
      try {
        localStorage.setItem(INVITATIONS_STORAGE_KEY, JSON.stringify(mapped));
      } catch {
        // ignore
      }
    }
  }, []);

  useEffect(() => {
    let active = true;
    const init = async () => {
      try {
        const savedLang = localStorage.getItem(LANG_STORAGE_KEY);
        if (savedLang === "ID" || savedLang === "EN") {
          setLangState(savedLang);
        }

        const authed = hasLiveBackendSession();
        if (!authed) {
          const savedPackage = localStorage.getItem(ACTIVE_PACKAGE_KEY);
          if (
            savedPackage === "basic" ||
            savedPackage === "medium" ||
            savedPackage === "pro" ||
            savedPackage === "premium"
          ) {
            setActivePackage(savedPackage as PackageId);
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
          const savedInvitations = localStorage.getItem(INVITATIONS_STORAGE_KEY);
          if (savedInvitations) {
            const parsed = JSON.parse(savedInvitations);
            if (Array.isArray(parsed)) {
              setInvitations(parsed.filter((i: PartnerInvitation) => i && i.id !== "inv-01"));
            }
          }
        }
      } catch {
        // ignore
      }

      await refreshPartnerData();
      if (active) {
        setIsHydrated(true);
      }
    };

    void init();

    const handleAuthChange = () => {
      void refreshPartnerData();
    };
    window.addEventListener("inviteu_auth_changed", handleAuthChange);
    return () => {
      active = false;
      window.removeEventListener("inviteu_auth_changed", handleAuthChange);
    };
  }, [refreshPartnerData]);

  // Persist fallback local cache for offline/non-auth previews
  useEffect(() => {
    if (!isHydrated || isBackendAuthenticated) return;
    try {
      localStorage.setItem(ACTIVE_PACKAGE_KEY, activePackage || "none");
      localStorage.setItem(QUOTA_BALANCE_KEY, String(quotaBalance));
      localStorage.setItem(INVOICES_STORAGE_KEY, JSON.stringify(invoices));
      localStorage.setItem(INVITATIONS_STORAGE_KEY, JSON.stringify(invitations));
    } catch {
      // ignore
    }
  }, [activePackage, quotaBalance, invoices, invitations, isHydrated, isBackendAuthenticated]);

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

  const getBackendPackageForId = useCallback(
    (packageId: PackageId): BackendPackage | undefined => {
      const normalized = packageId === "premium" ? "pro" : packageId;
      const activePool = backendPackages.filter((p) => p.status !== "inactive");
      const searchPool = activePool.length > 0 ? activePool : backendPackages;

      const byName = searchPool.find((p) => {
        const lower = p.name.toLowerCase();
        if (normalized === "basic") return lower.includes("basic");
        if (normalized === "medium") return lower.includes("medium");
        return lower.includes("pro") || lower.includes("premium");
      });
      if (byName) return byName;
      const tierTarget = normalized === "pro" ? 3 : normalized === "medium" ? 2 : 1;
      const byTier = searchPool.find(
        (p) =>
          p.allowed_template_tiers &&
          Math.max(...p.allowed_template_tiers, 0) === tierTarget
      );
      if (byTier) return byTier;
      return searchPool[0];
    },
    [backendPackages]
  );

  const startPackageCheckoutOrder = useCallback(
    async (
      packageId: PackageId,
      explicitBackendPkgId?: number
    ): Promise<StartedCheckoutSession> => {
      const targetPkg =
        (explicitBackendPkgId
          ? backendPackages.find((p) => p.id === explicitBackendPkgId)
          : undefined) || getBackendPackageForId(packageId);

      if (!targetPkg) {
        throw new Error(
          "Data paket di backend belum tersedia. Pastikan paket aktif terdaftar di database."
        );
      }

      const order = await createPackageOrderApi(targetPkg.id);
      const payment: BackendPaymentCheckout = await createOrderPaymentApi(order.id);
      await refreshPartnerData();

      return {
        orderId: order.id,
        orderNumber: order.order_number,
        invoiceNumber: order.invoice_number || order.order_number,
        paymentNumber: payment.payment_number,
        snapToken: payment.snap_token,
        checkoutUrl: payment.checkout_url,
        amount: parseFloat(payment.amount || order.total || "0") || 0,
      };
    },
    [backendPackages, getBackendPackageForId, refreshPartnerData]
  );

  const startAddonCheckoutOrder = useCallback(
    async (
      invitationId: string | number,
      explicitAddonId?: number
    ): Promise<StartedCheckoutSession> => {
      const numericInvId = Number(invitationId);
      if (!Number.isFinite(numericInvId) || numericInvId <= 0) {
        throw new Error("ID undangan backend tidak valid untuk pembelian add-on.");
      }

      const targetAddonId =
        explicitAddonId && explicitAddonId > 0
          ? explicitAddonId
          : backendAddons.find(
              (a) =>
                a.slug.toLowerCase().includes("video") ||
                a.name.toLowerCase().includes("video")
            )?.id;

      if (!targetAddonId) {
        throw new Error("Add-on tidak ditemukan di server.");
      }

      const order = await createAddonOrderApi(numericInvId, targetAddonId);
      const payment = await createOrderPaymentApi(order.id);
      await refreshPartnerData();

      return {
        orderId: order.id,
        orderNumber: order.order_number,
        invoiceNumber: order.invoice_number || order.order_number,
        paymentNumber: payment.payment_number,
        snapToken: payment.snap_token,
        checkoutUrl: payment.checkout_url,
        amount: parseFloat(payment.amount || order.total || "0") || 0,
      };
    },
    [backendAddons, refreshPartnerData]
  );

  const verifyOrderPayment = useCallback(
    async (orderId: number): Promise<BackendPaymentCheckResult> => {
      const res = await checkOrderPaymentApi(orderId);
      await refreshPartnerData();
      return res;
    },
    [refreshPartnerData]
  );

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
      const receiptId = `REC-${Date.now()}`;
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
        paidAt: dateStr,
        notes: "Pembayaran telah berhasil diverifikasi oleh Midtrans.",
      };
      setInvoices((prev) => [newReceipt, ...prev]);
      return newReceipt;
    },
    []
  );

  const cancelCheckout = useCallback((packageId: PackageId): InvoiceReceiptItem => {
    const config = getResolvedPackageConfig(packageId);
    const now = new Date();
    const dateStr = now.toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
    const invoiceId = `INV-${Date.now()}`;
    const item: InvoiceReceiptItem = {
      id: invoiceId,
      docType: "invoice",
      packageId,
      packageName: config.fullName,
      packageShortName: config.name,
      packageFeatures: config.features,
      quotaText: config.quotaText,
      amount: config.price,
      numericAmount: config.numericPrice,
      paymentMethod: "Midtrans Snap",
      status: "cancelled",
      statusLabel: "Batal",
      date: dateStr,
      cancelledAt: dateStr,
      notes: "Dibatalkan oleh pengguna saat pembayaran.",
    };
    setInvoices((prev) => [item, ...prev]);
    return item;
  }, []);

  const createPendingInvoice = useCallback(
    (packageId: PackageId, paymentMethod: string = "Midtrans Snap"): InvoiceReceiptItem => {
      const config = getResolvedPackageConfig(packageId);
      const now = new Date();
      const dateStr = now.toLocaleDateString("id-ID", {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
      const invoiceId = `INV-${Date.now()}`;
      const item: InvoiceReceiptItem = {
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
        fullDate: formatFullDateId(now.toISOString()),
        isoDate: now.toISOString().slice(0, 10),
        notes: "Menunggu penyelesaian pembayaran oleh partner.",
      };
      setInvoices((prev) => [item, ...prev]);
      return item;
    },
    []
  );

  const payInvoice = useCallback(
    (invoiceId: string, fallbackPackageId?: PackageId) => {
      const targetItem = invoices.find((item) => item.id === invoiceId);
      if (targetItem?.backendOrderId && hasLiveBackendSession()) {
        void verifyOrderPayment(targetItem.backendOrderId);
        return;
      }
      const alreadyPaid = targetItem?.status === "paid";
      const resolvedPkg: PackageId = targetItem?.packageId || fallbackPackageId || "medium";
      const cfg = getResolvedPackageConfig(resolvedPkg);
      const addedQuota = targetItem?.quotaAdded || cfg.quota;
      const nextQuotaTotal = alreadyPaid ? quotaBalance : quotaBalance + addedQuota;

      setInvoices((prev) =>
        prev.map((item) =>
          item.id === invoiceId && item.status !== "paid"
            ? {
                ...item,
                docType: "receipt",
                status: "paid",
                statusLabel: "Lunas",
                totalQuotaAfter: nextQuotaTotal,
                notes: "Pembayaran telah terverifikasi dan aktif.",
              }
            : item
        )
      );
      if (!alreadyPaid) {
        setActivePackage((prev) => getHigherTierPackage(prev, resolvedPkg));
        setQuotaBalance(nextQuotaTotal);
      }
    },
    [invoices, quotaBalance, verifyOrderPayment]
  );

  const cancelInvoice = useCallback(
    async (invoiceId: string) => {
      const target = invoices.find((item) => item.id === invoiceId);
      if (target?.backendInvoiceId && hasLiveBackendSession()) {
        await cancelInvoiceApi(target.backendInvoiceId);
        await refreshPartnerData();
        return;
      }

      setInvoices((prev) =>
        prev.map((item) => {
          if (item.id === invoiceId) {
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
              cancelledAt: formatShortDateId(new Date().toISOString()),
              notes: "Tagihan dibatalkan oleh pengguna melalui detail invoice.",
            };
          }
          return item;
        })
      );
    },
    [invoices, refreshPartnerData]
  );

  const getInvoiceById = useCallback(
    (invoiceId: string) => {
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
    setInvoices([]);
    setInvitations([]);
  };

  const loadDemoInvitations = () => {};

  const clearInvitations = () => {
    setInvitations([]);
  };

  const resolveBackendTemplateId = useCallback(
    (templateSlug?: string, templateName?: string): number | null => {
      const list = backendTemplatesRef.current;
      if (list.length === 0) return null;

      const cleanSlug = (templateSlug || "").toLowerCase().trim();
      const cleanName = (templateName || "").toLowerCase().trim();
      const allowed = allowedTiersRef.current;
      const isAllowed = (t: BackendTemplateCatalogItem) =>
        t.tier == null || allowed.length === 0 || allowed.includes(t.tier);

      const bySlug = list.find(
        (t) =>
          isAllowed(t) &&
          cleanSlug &&
          (t.slug.toLowerCase() === cleanSlug || t.slug.toLowerCase().includes(cleanSlug))
      );
      if (bySlug) return bySlug.id;

      const byName = list.find(
        (t) =>
          isAllowed(t) &&
          cleanName &&
          (t.name.toLowerCase() === cleanName || t.name.toLowerCase().includes(cleanName))
      );
      if (byName) return byName.id;

      const firstAllowed = list.find(isAllowed);
      return firstAllowed?.id ?? list[0].id;
    },
    []
  );

  const addInvitation = (inv: Omit<PartnerInvitation, "id">) => {
    void upsertInvitation({
      ...inv,
      title: inv.title,
      status: inv.status,
    });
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
      const existingCurrent = inv.id
        ? invitations.find((item) => item.id === inv.id)
        : undefined;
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
        templateSlug: inv.templateSlug || existingCurrent?.templateSlug || "elegan-brown",
        backendTemplateId: inv.backendTemplateId ?? existingCurrent?.backendTemplateId,
        templateTier: inv.templateTier || existingCurrent?.templateTier || "basic",
        cover:
          inv.cover ||
          existingCurrent?.cover ||
          resolveCoverBySlug(inv.templateSlug || existingCurrent?.templateSlug),
        eventDate: inv.eventDate || existingCurrent?.eventDate || todayStr,
        eventIsoDate:
          inv.eventIsoDate || existingCurrent?.eventIsoDate || parseToIsoDate(undefined, inv.eventDate),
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

      setInvitations((prev) => {
        const idx = prev.findIndex((item) => item.id === resolvedId);
        return idx >= 0
          ? prev.map((item, i) => (i === idx ? { ...item, ...merged } : item))
          : [merged, ...prev];
      });

      if (shouldDeductQuota) {
        setQuotaBalance((q) => Math.max(0, q - 1));
      }

      if (hasLiveBackendSession()) {
        void (async () => {
          try {
            let numericId = Number(resolvedId);
            if (!Number.isFinite(numericId) || numericId <= 0) {
              numericId = localToBackendInvIdRef.current[resolvedId] || 0;
            }

            if (numericId <= 0) {
              const templatesLoaded =
                backendTemplatesRef.current.length > 0
                  ? backendTemplatesRef.current
                  : (await getTemplatesApi({ limit: 50 })).templates;
              if (templatesLoaded.length > 0 && backendTemplatesRef.current.length === 0) {
                backendTemplatesRef.current = templatesLoaded;
              }
              const tplId =
                merged.backendTemplateId && merged.backendTemplateId > 0
                  ? merged.backendTemplateId
                  : resolveBackendTemplateId(merged.templateSlug, merged.template);
              if (tplId) {
                const created = await createInvitationApi({
                  title: cleanTitle,
                  template_id: tplId,
                  event: {
                    name: cleanTitle,
                    date: merged.eventIsoDate || parseToIsoDate(undefined, merged.eventDate),
                    start_time: normalizeTimeHHMM(merged.eventTime),
                    location: merged.eventVenue?.trim() || "Indonesia",
                  },
                });
                numericId = created.id;
                localToBackendInvIdRef.current[resolvedId] = numericId;

                try {
                  const tempDraft = localStorage.getItem(`inviteu_builder_draft_${resolvedId}`);
                  if (tempDraft) {
                    localStorage.setItem(`inviteu_builder_draft_${numericId}`, tempDraft);
                  }
                } catch {
                  // ignore
                }

                if (inv.status === "Published") {
                  await publishInvitationApi(numericId);
                }
              }
            } else {
              try {
                await updateInvitationApi(numericId, {
                  title: cleanTitle,
                  ...(wasPublished
                    ? {}
                    : {
                        slug: merged.slug,
                        event: {
                          name: cleanTitle,
                          date: merged.eventIsoDate || parseToIsoDate(undefined, merged.eventDate),
                          start_time: normalizeTimeHHMM(merged.eventTime),
                          location: merged.eventVenue?.trim() || "Indonesia",
                        },
                      }),
                });
              } catch {
                // ignore field lock errors on published edit
              }

              if (inv.status === "Published" && !wasPublished) {
                await publishInvitationApi(numericId);
              }
            }

            await refreshPartnerData();
          } catch (err) {
            console.error("Failed syncing invitation to backend:", err);
          }
        })();
      }

      return merged;
    },
    [invitations, refreshPartnerData, resolveBackendTemplateId]
  );

  const updateInvitation = useCallback(
    (id: string, patch: Partial<PartnerInvitation>) => {
      if (patch.guestLinks) {
        try {
          localStorage.setItem(
            `inviteu_guest_links_${id}`,
            JSON.stringify(patch.guestLinks)
          );
        } catch {
          // ignore
        }
      }
      setInvitations((prev) =>
        prev.map((inv) => (inv.id === id ? { ...inv, ...patch } : inv))
      );
    },
    []
  );

  const syncInvitationSlug = useCallback(
    async (
      invitationId: string,
      rawSlug: string
    ): Promise<{ success: boolean; slug?: string; message?: string }> => {
      const cleanSlug = rawSlug
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9-]+/g, "-")
        .replace(/-+/g, "-")
        .replace(/^-|-$/g, "");
      if (!cleanSlug) {
        return { success: false, message: "Slug tautan tidak valid." };
      }

      const numericId = Number(invitationId);
      if (hasLiveBackendSession() && Number.isFinite(numericId) && numericId > 0) {
        try {
          const updated = await updateInvitationApi(numericId, { slug: cleanSlug });
          await refreshPartnerData();
          return { success: true, slug: updated.slug || cleanSlug };
        } catch (err) {
          const msg = err instanceof Error ? err.message : "Gagal memperbarui slug tautan.";
          return { success: false, message: msg };
        }
      }

      updateInvitation(invitationId, { slug: cleanSlug });
      return { success: true, slug: cleanSlug };
    },
    [refreshPartnerData, updateInvitation]
  );

  const deleteInvitation = useCallback((id: string) => {
    setInvitations((prev) => prev.filter((inv) => inv.id !== id));
  }, []);

  const activateVideoGreeting = useCallback(
    (invitationId: string, paymentMethod: string = "Midtrans Snap") => {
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

      if (!hasLiveBackendSession()) {
        const receiptId = `REC-${Date.now()}`;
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
          date: formatShortDateId(new Date().toISOString()),
          paidAt: formatFullDateId(new Date().toISOString()),
        };
        setInvoices((prev) => [receipt, ...prev]);
      }
    },
    [activePackage]
  );

  return (
    <PartnerContext.Provider
      value={{
        isHydrated,
        isCatalogLoading,
        isBackendAuthenticated,
        lang,
        setLang,
        activePackage,
        quotaBalance,
        allowedTiers,
        ownedPackages,
        backendPackages,
        backendTemplates,
        backendAddons,
        setActivePackage,
        invoices,
        transactions,
        invitations,
        refreshPartnerData,
        getBackendPackageForId,
        startPackageCheckoutOrder,
        startAddonCheckoutOrder,
        verifyOrderPayment,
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
        syncInvitationSlug,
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
