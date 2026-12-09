export type PackageTierCode = "Tier 1" | "Tier 2" | "Tier 3";

export const ALL_PACKAGE_TIERS: PackageTierCode[] = ["Tier 1", "Tier 2", "Tier 3"];

export const DEFAULT_PACKAGE_DESCRIPTIONS: string[] = [
  "Undangan aktif 1 bulan sejak publish",
  "Edit konten tidak memotong quota",
];

export interface AccessibleTemplateGroup {
  level: string; // "Tier 1 (6)", "Tier 2 (5)", "Tier 3 (4)"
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
  tierCode: PackageTierCode;
  accessLevel: string; // "Tier 1", "Tier 2", "Tier 3"
  accessLevelSubtitle: string; // "Template Tier 1", "Template Tier 1 dan 2", "Semua template Tier 1, 2, dan 3"
  quota: number; // 10, 15, 20
  priceText: string; // "Rp 150.000", "Rp 250.000", "Rp 350.000"
  rawPrice: number;
  pricePerUnit: string; // "Rp 15.000 / undangan", "Rp 16.700 / undangan", "Rp 17.500 / undangan"
  activePartners: number; // 20, 10, 5
  status: "Aktif" | "Nonaktif";
  description: string;
  descriptions: string[];
  createdAt: string;
  updatedAt: string;
  updatedTimestamp?: number;
  tierTemplateLabel: string; // "Tier 1", "Tier 1 dan 2", "Semua tier"
  allowedTiers: PackageTierCode[]; // ["Tier 1"], ["Tier 1", "Tier 2"], ["Tier 1", "Tier 2", "Tier 3"]
  accessibleTemplates: AccessibleTemplateGroup[];
  partners: PackageUserPartner[];
  history: PackageChangeHistory[];
}

export function normalizeTierCode(value?: string): PackageTierCode {
  const v = (value || "").trim().toLowerCase();
  if (v === "tier 3" || v === "pro" || v === "premium" || v === "3") return "Tier 3";
  if (v === "tier 2" || v === "medium" || v === "2") return "Tier 2";
  return "Tier 1";
}

export function getTierNumber(tier: PackageTierCode): 1 | 2 | 3 {
  if (tier === "Tier 3") return 3;
  if (tier === "Tier 2") return 2;
  return 1;
}

export function sortPackageTiers(tiers: PackageTierCode[]): PackageTierCode[] {
  const unique = Array.from(new Set(tiers.map((t) => normalizeTierCode(t))));
  return ALL_PACKAGE_TIERS.filter((tier) => unique.includes(tier));
}

export function formatAllowedTiersBullet(
  tiers: PackageTierCode[],
  isEn = false
): string {
  const sorted = sortPackageTiers(tiers);
  const nums = sorted.map(getTierNumber);

  if (nums.length === 3) {
    return isEn
      ? "All Tier 1, 2, and 3 templates"
      : "Semua template Tier 1, 2, dan 3";
  }
  if (nums.length === 2) {
    return isEn
      ? `Tier ${nums[0]} & ${nums[1]} templates`
      : `Template Tier ${nums[0]} dan ${nums[1]}`;
  }
  if (nums.length === 1) {
    return isEn ? `Tier ${nums[0]} templates` : `Template Tier ${nums[0]}`;
  }
  return isEn ? "Tier 1 templates" : "Template Tier 1";
}

export function formatLockedTiersBullet(
  tiers: PackageTierCode[],
  isEn = false
): string | null {
  const sorted = sortPackageTiers(tiers);
  const missingNums = ALL_PACKAGE_TIERS.filter(
    (tier) => !sorted.includes(tier)
  ).map(getTierNumber);

  if (missingNums.length === 0) return null;
  if (missingNums.length === 1) {
    return isEn
      ? `Tier ${missingNums[0]} preview (locked)`
      : `Preview Tier ${missingNums[0]} (terkunci)`;
  }
  if (missingNums.length === 2) {
    return isEn
      ? `Tier ${missingNums[0]} & ${missingNums[1]} preview (locked)`
      : `Preview Tier ${missingNums[0]} dan ${missingNums[1]} (terkunci)`;
  }
  return isEn
    ? "Tier 1, 2, and 3 preview (locked)"
    : "Preview Tier 1, 2, dan 3 (terkunci)";
}

export function formatTierTemplateLabel(tiers: PackageTierCode[]): string {
  const sorted = sortPackageTiers(tiers);
  const nums = sorted.map(getTierNumber);
  if (nums.length === 3) return "Semua tier";
  if (nums.length === 2) return `Tier ${nums[0]} dan ${nums[1]}`;
  if (nums.length === 1) return `Tier ${nums[0]}`;
  return "Tier 1";
}

export function buildAccessibleTemplates(
  tiers: PackageTierCode[]
): AccessibleTemplateGroup[] {
  const sorted = sortPackageTiers(tiers);
  const groups: AccessibleTemplateGroup[] = [];
  if (sorted.includes("Tier 1")) {
    groups.push({
      level: "Tier 1 (6)",
      templates: [
        "Basic 1",
        "Basic 2",
        "Basic 3",
        "Basic 4",
        "Basic 5",
        "Basic 6",
      ],
    });
  }
  if (sorted.includes("Tier 2")) {
    groups.push({
      level: "Tier 2 (5)",
      templates: ["Medium 1", "Medium 2", "Medium 3", "Medium 4", "Medium 5"],
    });
  }
  if (sorted.includes("Tier 3")) {
    groups.push({
      level: "Tier 3 (4)",
      templates: ["Pro 1", "Pro 2", "Pro 3", "Pro 4"],
    });
  }
  return groups;
}

export function translatePackageDescription(text: string, isEn: boolean): string {
  if (!isEn) return text;
  const normalized = text.trim().toLowerCase();
  if (normalized === "undangan aktif 1 bulan sejak publish") {
    return "Invitation active for 1 month after publish";
  }
  if (normalized === "edit konten tidak memotong quota") {
    return "Editing content does not deduct quota";
  }
  return text;
}

export const INITIAL_PACKAGE_ITEMS: PackageItemData[] = [
  {
    id: "basic",
    name: "Basic",
    tagline: "Untuk vendor pemula",
    tierCode: "Tier 1",
    accessLevel: "Tier 1",
    accessLevelSubtitle: "Template Tier 1",
    quota: 10,
    priceText: "Rp 150.000",
    rawPrice: 150000,
    pricePerUnit: "Rp 15.000 / undangan",
    activePartners: 20,
    status: "Aktif",
    description: DEFAULT_PACKAGE_DESCRIPTIONS.join(" • "),
    descriptions: [...DEFAULT_PACKAGE_DESCRIPTIONS],
    createdAt: "12 Sep 2026, 08.00",
    updatedAt: "2 Okt 2026, 10.10",
    tierTemplateLabel: "Tier 1",
    allowedTiers: ["Tier 1"],
    accessibleTemplates: buildAccessibleTemplates(["Tier 1"]),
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
    tierCode: "Tier 2",
    accessLevel: "Tier 2",
    accessLevelSubtitle: "Template Tier 1 dan 2",
    quota: 15,
    priceText: "Rp 250.000",
    rawPrice: 250000,
    pricePerUnit: "Rp 16.700 / undangan",
    activePartners: 10,
    status: "Aktif",
    description: DEFAULT_PACKAGE_DESCRIPTIONS.join(" • "),
    descriptions: [...DEFAULT_PACKAGE_DESCRIPTIONS],
    createdAt: "12 Sep 2026, 08.00",
    updatedAt: "3 Nov 2026, 09.05",
    tierTemplateLabel: "Tier 1 dan 2",
    allowedTiers: ["Tier 1", "Tier 2"],
    accessibleTemplates: buildAccessibleTemplates(["Tier 1", "Tier 2"]),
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
    tierCode: "Tier 3",
    accessLevel: "Tier 3",
    accessLevelSubtitle: "Semua template Tier 1, 2, dan 3",
    quota: 20,
    priceText: "Rp 350.000",
    rawPrice: 350000,
    pricePerUnit: "Rp 17.500 / undangan",
    activePartners: 5,
    status: "Aktif",
    description: DEFAULT_PACKAGE_DESCRIPTIONS.join(" • "),
    descriptions: [...DEFAULT_PACKAGE_DESCRIPTIONS],
    createdAt: "12 Sep 2026",
    updatedAt: "12 Nov 2026",
    tierTemplateLabel: "Semua tier",
    allowedTiers: ["Tier 1", "Tier 2", "Tier 3"],
    accessibleTemplates: buildAccessibleTemplates(["Tier 1", "Tier 2", "Tier 3"]),
    partners: [
      { name: "Kumtura Team", quotaUsed: 14, quotaMax: 20, activeSince: "7 Nov 2026", status: "Aktif" },
      { name: "Bali Web Agency", quotaUsed: 20, quotaMax: 20, activeSince: "3 Nov 2026", status: "Quota habis" },
      { name: "Undiksha Team", quotaUsed: 9, quotaMax: 20, activeSince: "30 Okt 2026", status: "Aktif" },
      { name: "Internship Team", quotaUsed: 6, quotaMax: 20, activeSince: "1 Nov 2026", status: "Aktif" },
      { name: "Internal Discord", quotaUsed: 0, quotaMax: 20, activeSince: "10 Nov 2026", status: "Menunggu bayar" },
    ],
    history: [
      { title: "Harga Pro disesuaikan menjadi Rp 350.000", time: "12 Nov 2026, 14.20 oleh Admin InviteU" },
      { title: "Package Pro dibuat", time: "12 Sep 2026, 08.00 oleh Admin InviteU" },
    ],
  },
];

export const RECENT_PACKAGE_CHANGES: PackageChangeHistory[] = [
  {
    title: "Harga Pro disesuaikan menjadi Rp 350.000",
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

export const PACKAGES_STORAGE_KEY = "inviteu_admin_packages_exact_v5";

function normalizePackageItem(raw: Partial<PackageItemData>): PackageItemData {
  const fallback =
    INITIAL_PACKAGE_ITEMS.find(
      (item) => item.id.toLowerCase() === (raw.id || "").toLowerCase()
    ) || INITIAL_PACKAGE_ITEMS[0];

  const tierCode = normalizeTierCode(raw.tierCode || fallback.tierCode);
  const rawAllowed = Array.isArray(raw.allowedTiers) && raw.allowedTiers.length > 0
    ? raw.allowedTiers.map((t) => normalizeTierCode(t))
    : fallback.allowedTiers;
  const allowedTiers = sortPackageTiers(rawAllowed);

  const descriptions =
    Array.isArray(raw.descriptions) && raw.descriptions.length > 0
      ? raw.descriptions.map((d) => String(d))
      : [...DEFAULT_PACKAGE_DESCRIPTIONS];

  const cleanDescriptions = descriptions.filter((d) => d.trim().length > 0);
  const quota = Number(raw.quota) > 0 ? Number(raw.quota) : fallback.quota;
  const rawPrice = Number(raw.rawPrice) > 0 ? Number(raw.rawPrice) : fallback.rawPrice;

  return {
    ...fallback,
    ...raw,
    id: fallback.id,
    name: raw.name?.trim() || fallback.name,
    tierCode,
    accessLevel: tierCode,
    accessLevelSubtitle: formatAllowedTiersBullet(allowedTiers, false),
    quota,
    rawPrice,
    priceText: raw.priceText || `Rp ${rawPrice.toLocaleString("id-ID")}`,
    pricePerUnit:
      raw.pricePerUnit ||
      `Rp ${Math.round(rawPrice / (quota || 1)).toLocaleString("id-ID")} / undangan`,
    descriptions,
    description:
      cleanDescriptions.length > 0
        ? cleanDescriptions.join(" • ")
        : DEFAULT_PACKAGE_DESCRIPTIONS.join(" • "),
    allowedTiers,
    tierTemplateLabel: formatTierTemplateLabel(allowedTiers),
    accessibleTemplates: buildAccessibleTemplates(allowedTiers),
  };
}

export function getPackagesFromStorage(): PackageItemData[] {
  if (typeof window === "undefined") return INITIAL_PACKAGE_ITEMS;
  try {
    const raw = localStorage.getItem(PACKAGES_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed.map((item) => normalizePackageItem(item));
      }
    }
  } catch (e) {
    console.error("Failed to read packages from localStorage:", e);
  }
  return INITIAL_PACKAGE_ITEMS;
}

export function savePackagesToStorage(packages: PackageItemData[]): void {
  if (typeof window === "undefined") return;
  try {
    const normalized = packages.map((item) => normalizePackageItem(item));
    localStorage.setItem(PACKAGES_STORAGE_KEY, JSON.stringify(normalized));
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
  const normalized = normalizePackageItem({
    ...updatedPkg,
    updatedTimestamp: updatedPkg.updatedTimestamp ?? Date.now(),
  });
  if (idx >= 0) {
    list[idx] = normalized;
  } else {
    list.push(normalized);
  }
  savePackagesToStorage(list);
}
