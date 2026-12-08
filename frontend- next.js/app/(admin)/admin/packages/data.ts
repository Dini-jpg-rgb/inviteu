export interface AccessibleTemplateGroup {
  level: string; // "Basic (6)", "Medium (5)", "Pro (4)"
  templates: string[];
}

export interface PackageUserPartner {
  name: string;
  quotaUsed: number;
  quotaMax: number;
  activeSince: string;
  status: "Aktif" | "Quota habis" | "Menunggu bayar";
}

export interface PackageChangeHistory {
  title: string;
  time: string;
}

export interface PackageItemData {
  id: "basic" | "medium" | "pro";
  name: string;
  tagline: string;
  tierCode: "Basic" | "Medium" | "Pro";
  accessLevel: string; // "Level 1", "Level 2", "Level 3"
  accessLevelSubtitle: string; // "Template Level 1", "Template Level 1-2", "Semua template"
  quota: number; // 10, 15, 20
  priceText: string; // "Rp 150.000", "Rp 250.000", "Rp 500.000"
  rawPrice: number;
  pricePerUnit: string; // "Rp 15.000 / undangan", "Rp 16.700 / undangan", "Rp 25.000 / undangan"
  activePartners: number; // 20, 10, 5
  status: "Aktif" | "Nonaktif";
  description: string;
  createdAt: string;
  updatedAt: string;
  tierTemplateLabel: string; // "Level 1", "Level 1 - 2", "Semua tier"
  allowedTiers: string[]; // ["Basic"], ["Basic", "Medium"], ["Basic", "Medium", "Pro"]
  accessibleTemplates: AccessibleTemplateGroup[];
  partners: PackageUserPartner[];
  history: PackageChangeHistory[];
}

export const INITIAL_PACKAGE_ITEMS: PackageItemData[] = [
  {
    id: "basic",
    name: "Basic",
    tagline: "Untuk vendor pemula",
    tierCode: "Basic",
    accessLevel: "Level 1",
    accessLevelSubtitle: "Template Level 1",
    quota: 10,
    priceText: "Rp 150.000",
    rawPrice: 150000,
    pricePerUnit: "Rp 15.000 / undangan",
    activePartners: 20,
    status: "Aktif",
    description: "Untuk vendor pemula dengan kuota invitation standar",
    createdAt: "12 Sep 2026, 08.00",
    updatedAt: "2 Okt 2026, 10.10",
    tierTemplateLabel: "Level 1",
    allowedTiers: ["Basic"],
    accessibleTemplates: [
      {
        level: "Basic (6)",
        templates: ["Basic 1", "Basic 2", "Basic 3", "Basic 4", "Basic 5", "Basic 6"],
      },
    ],
    partners: [
      { name: "Elevenrent", quotaUsed: 8, quotaMax: 10, activeSince: "5 Nov 2026", status: "Aktif" },
      { name: "Cangguscooter", quotaUsed: 10, quotaMax: 10, activeSince: "2 Nov 2026", status: "Quota habis" },
      { name: "Studio Bayu", quotaUsed: 4, quotaMax: 10, activeSince: "28 Okt 2026", status: "Aktif" },
    ],
    history: [
      { title: "Harga Medium diubah dari Rp 275.000 menjadi Rp 250.000", time: "2 Okt 2026, 10.10 oleh Admin InviteU" },
      { title: "Package Basic dibuat", time: "12 Sep 2026, 08.00 oleh Admin InviteU" },
    ],
  },
  {
    id: "medium",
    name: "Medium",
    tagline: "Untuk vendor menengah",
    tierCode: "Medium",
    accessLevel: "Level 2",
    accessLevelSubtitle: "Template Level 1-2",
    quota: 15,
    priceText: "Rp 250.000",
    rawPrice: 250000,
    pricePerUnit: "Rp 16.700 / undangan",
    activePartners: 10,
    status: "Aktif",
    description: "Untuk vendor menengah dengan kapasitas konten lebih banyak",
    createdAt: "12 Sep 2026, 08.00",
    updatedAt: "3 Nov 2026, 09.05",
    tierTemplateLabel: "Level 1 - 2",
    allowedTiers: ["Basic", "Medium"],
    accessibleTemplates: [
      {
        level: "Basic (6)",
        templates: ["Basic 1", "Basic 2", "Basic 3", "Basic 4", "Basic 5", "Basic 6"],
      },
      {
        level: "Medium (5)",
        templates: ["Medium 1", "Medium 2", "Medium 3", "Medium 4", "Medium 5"],
      },
    ],
    partners: [
      { name: "Lumina Photography", quotaUsed: 12, quotaMax: 15, activeSince: "7 Nov 2026", status: "Aktif" },
      { name: "Satu Hari Organizer", quotaUsed: 15, quotaMax: 15, activeSince: "3 Nov 2026", status: "Quota habis" },
      { name: "Nusa Event", quotaUsed: 5, quotaMax: 15, activeSince: "1 Nov 2026", status: "Aktif" },
    ],
    history: [
      { title: "Quota Medium diubah dari 12 menjadi 15 invitation", time: "3 Nov 2026, 09.05 oleh Admin InviteU" },
      { title: "Harga Medium diubah dari Rp 275.000 menjadi Rp 250.000", time: "2 Okt 2026, 10.10 oleh Admin InviteU" },
      { title: "Package Medium dibuat", time: "12 Sep 2026, 08.00 oleh Admin InviteU" },
    ],
  },
  {
    id: "pro",
    name: "Pro",
    tagline: "Untuk vendor volume tinggi",
    tierCode: "Pro",
    accessLevel: "Level 3",
    accessLevelSubtitle: "Semua template",
    quota: 20,
    priceText: "Rp 500.000",
    rawPrice: 500000,
    pricePerUnit: "Rp 25.000 / undangan",
    activePartners: 5,
    status: "Aktif",
    description: "Untuk vendor volume tinggi",
    createdAt: "12 Sep 2026",
    updatedAt: "12 Nov 2026",
    tierTemplateLabel: "Semua tier",
    allowedTiers: ["Basic", "Medium", "Pro"],
    accessibleTemplates: [
      {
        level: "Basic (6)",
        templates: ["Basic 1", "Basic 2", "Basic 3", "Basic 4", "Basic 5", "Basic 6"],
      },
      {
        level: "Medium (5)",
        templates: ["Medium 1", "Medium 2", "Medium 3", "Medium 4", "Medium 5"],
      },
      {
        level: "Pro (4)",
        templates: ["Pro 1", "Pro 2", "Pro 3", "Pro 4"],
      },
    ],
    partners: [
      { name: "Kumtura Team", quotaUsed: 14, quotaMax: 20, activeSince: "7 Nov 2026", status: "Aktif" },
      { name: "Bali Web Agency", quotaUsed: 20, quotaMax: 20, activeSince: "3 Nov 2026", status: "Quota habis" },
      { name: "Undiksha Team", quotaUsed: 9, quotaMax: 20, activeSince: "30 Okt 2026", status: "Aktif" },
      { name: "Internship Team", quotaUsed: 6, quotaMax: 20, activeSince: "1 Nov 2026", status: "Aktif" },
      { name: "Internal Discord", quotaUsed: 0, quotaMax: 20, activeSince: "10 Nov 2026", status: "Menunggu bayar" },
    ],
    history: [
      { title: "Harga diubah dari Rp 450.000 menjadi Rp 500.000", time: "12 Nov 2026, 14.20 oleh Admin InviteU" },
      { title: "Package Pro dibuat", time: "12 Sep 2026, 08.00 oleh Admin InviteU" },
    ],
  },
];

export const RECENT_PACKAGE_CHANGES: PackageChangeHistory[] = [
  {
    title: "Harga Pro diubah dari Rp 450.000 menjadi Rp 500.000",
    time: "12 Nov 2026, 14.20 oleh Admin InviteU",
  },
  {
    title: "Quota Medium diubah dari 12 menjadi 15 invitation",
    time: "3 Nov 2026, 09.05 oleh Admin InviteU",
  },
  {
    title: "Nama package Premium diubah menjadi Pro",
    time: "21 Okt 2026, 16.40 oleh Admin InviteU",
  },
  {
    title: "Harga Medium diubah dari Rp 275.000 menjadi Rp 250.000",
    time: "2 Okt 2026, 10.10 oleh Admin InviteU",
  },
  {
    title: "Package Basic, Medium, dan Pro dibuat",
    time: "12 Sep 2026, 08.00 oleh Admin InviteU",
  },
];

const PACKAGES_STORAGE_KEY = "inviteu_admin_packages_exact_v4";

export function getPackagesFromStorage(): PackageItemData[] {
  if (typeof window === "undefined") return INITIAL_PACKAGE_ITEMS;
  try {
    const raw = localStorage.getItem(PACKAGES_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch (e) {
    console.error("Failed to read packages from localStorage:", e);
  }
  return INITIAL_PACKAGE_ITEMS;
}

export function savePackagesToStorage(packages: PackageItemData[]): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(PACKAGES_STORAGE_KEY, JSON.stringify(packages));
    window.dispatchEvent(new Event("inviteu_admin_packages_updated"));
  } catch (e) {
    console.error("Failed to save packages to localStorage:", e);
  }
}

export function getPackageById(id: string): PackageItemData {
  const list = getPackagesFromStorage();
  const found = list.find((p) => p.id.toLowerCase() === id.toLowerCase());
  return found || list[2]; // fallback to Pro
}

export function updatePackage(updatedPkg: PackageItemData): void {
  const list = getPackagesFromStorage();
  const idx = list.findIndex((p) => p.id.toLowerCase() === updatedPkg.id.toLowerCase());
  if (idx >= 0) {
    list[idx] = updatedPkg;
  } else {
    list.push(updatedPkg);
  }
  savePackagesToStorage(list);
}
