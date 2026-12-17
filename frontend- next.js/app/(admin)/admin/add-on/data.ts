export type AddonStatus = "Aktif" | "Nonaktif";

export interface AddonPurchaseItem {
  orderId: string;
  partner: string;
  invitation: string;
  nominal: string;
  statusMain: "Menunggu" | "Dibayar" | "Gagal";
  statusDetail: "Menunggu" | "Berhasil" | "Gagal";
  date: string;
}

export interface AddonItemData {
  id: string;
  backendId?: number;
  slug?: string;
  addonType?: string;
  billingType?: string;
  sortOrder?: number;
  name: string;
  shortDesc: string;
  detailSubtitle: string;
  partnerDesc: string;
  sectionInBuilder: string;
  price: number;
  sold30Days: number;
  paid30Days: number;
  revenueLabel: string;
  status: AddonStatus;
  lastModified: string;
  lastModifiedEditCard: string;
  formats: string[];
  maxSizeMb: number;
  maxDurationSec: number;
  maxVideosPerInvitation: number;
  videoSource: string;
  appliesTo: string;
  partnerTermsText: string;
  weeklySales: { label: string; value: number; highlight?: boolean }[];
  purchaseStatus: {
    paid: number;
    pending: number;
    failed: number;
  };
  recentPurchases: AddonPurchaseItem[];
}

export const INITIAL_ADDON_LIST: AddonItemData[] = [
  {
    id: "video-greeting",
    name: "Video Greeting",
    shortDesc: "Video ucapan di area Digital Gift",
    detailSubtitle:
      "Video ucapan yang ditambahkan Partner di area Digital Gift, dibeli per invitation.",
    partnerDesc:
      "Tambahkan video ucapan ke undangan. Video tampil dengan watermark sampai pembayaran add-on berhasil.",
    sectionInBuilder: "Area Digital Gift",
    price: 100000,
    sold30Days: 20,
    paid30Days: 17,
    revenueLabel: "Rp 2 jt",
    status: "Aktif",
    lastModified: "15 Nov 2026",
    lastModifiedEditCard: "3 Nov 2026",
    formats: ["MP4", "MOV"],
    maxSizeMb: 50,
    maxDurationSec: 60,
    maxVideosPerInvitation: 1,
    videoSource: "Unggah file",
    appliesTo: "Invitation yang membeli add-on",
    partnerTermsText:
      "Video maksimal 60 detik dan 50 MB, format MP4 atau MOV.",
    weeklySales: [
      { label: "13-19 Okt", value: 2 },
      { label: "20-26 Okt", value: 5 },
      { label: "27 Okt-2 Nov", value: 3 },
      { label: "3-9 Nov", value: 4 },
      { label: "10-12 Nov", value: 3, highlight: true },
    ],
    purchaseStatus: {
      paid: 17,
      pending: 2,
      failed: 1,
    },
    recentPurchases: [
      {
        orderId: "ORD-0060",
        partner: "Kumtura Team",
        invitation: "Dini & Catur",
        nominal: "Rp 100.000",
        statusMain: "Menunggu",
        statusDetail: "Menunggu",
        date: "15 Nov 2026",
      },
      {
        orderId: "ORD-0050",
        partner: "Bali Web Agency",
        invitation: "Jack & Dwi",
        nominal: "Rp 100.000",
        statusMain: "Dibayar",
        statusDetail: "Berhasil",
        date: "10 Nov 2026",
      },
      {
        orderId: "ORD-0040",
        partner: "Undiksha Team",
        invitation: "Ben & Thuril",
        nominal: "Rp 100.000",
        statusMain: "Gagal",
        statusDetail: "Gagal",
        date: "30 Okt 2026",
      },
    ],
  },
];

const ADDON_STORAGE_KEY = "inviteu_admin_addons_exact_v2";

export function formatRupiah(amount: number): string {
  return `Rp ${amount.toLocaleString("id-ID")}`;
}

export function getAddonsFromStorage(): AddonItemData[] {
  if (typeof window === "undefined") return INITIAL_ADDON_LIST;
  try {
    const raw = localStorage.getItem(ADDON_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch (err) {
    console.error("Failed to read add-ons from storage:", err);
  }
  return INITIAL_ADDON_LIST;
}

export function saveAddonsToStorage(list: AddonItemData[]): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(ADDON_STORAGE_KEY, JSON.stringify(list));
    window.dispatchEvent(new Event("inviteu_admin_addons_updated"));
  } catch (err) {
    console.error("Failed to save add-ons to storage:", err);
  }
}

export function getAddonById(id: string): AddonItemData {
  const list = getAddonsFromStorage();
  const clean = id.toLowerCase();
  const found = list.find(
    (item) =>
      item.id.toLowerCase() === clean ||
      item.name.toLowerCase().replace(/\s+/g, "-") === clean
  );
  return found || list[0];
}

export function updateAddon(updated: AddonItemData): void {
  const list = getAddonsFromStorage();
  const idx = list.findIndex((item) => item.id === updated.id);
  if (idx >= 0) {
    list[idx] = updated;
  } else {
    list.push(updated);
  }
  saveAddonsToStorage(list);
}
