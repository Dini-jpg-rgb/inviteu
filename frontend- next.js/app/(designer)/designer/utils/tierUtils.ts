export type DesignerTierKey = "tier_1" | "tier_2" | "tier_3";
export type DesignerTierLabel = "Tier 1" | "Tier 2" | "Tier 3";
export type DesignerTierFilter = "all" | DesignerTierKey;

export interface TierCapability {
  key: DesignerTierKey;
  label: DesignerTierLabel;
  level: 1 | 2 | 3;
  schemaCode: "basic" | "medium" | "pro";
  includedLabels: DesignerTierLabel[];
  allowImageBackground: boolean;
  allowVideoBackground: boolean;
  shortHint: string;
}

export const TIER_CAPABILITIES: Record<DesignerTierKey, TierCapability> = {
  tier_1: {
    key: "tier_1",
    label: "Tier 1",
    level: 1,
    schemaCode: "basic",
    includedLabels: ["Tier 1"],
    allowImageBackground: false,
    allowVideoBackground: false,
    shortHint: "Background bawaan template.",
  },
  tier_2: {
    key: "tier_2",
    label: "Tier 2",
    level: 2,
    schemaCode: "medium",
    includedLabels: ["Tier 1", "Tier 2"],
    allowImageBackground: true,
    allowVideoBackground: false,
    shortHint: "Mendukung ganti background foto/gambar.",
  },
  tier_3: {
    key: "tier_3",
    label: "Tier 3",
    level: 3,
    schemaCode: "pro",
    includedLabels: ["Tier 1", "Tier 2", "Tier 3"],
    allowImageBackground: true,
    allowVideoBackground: true,
    shortHint: "Mendukung ganti background foto/gambar dan video.",
  },
};

export const TIER_OPTIONS: Array<{ value: DesignerTierKey; label: DesignerTierLabel }> = [
  { value: "tier_1", label: "Tier 1" },
  { value: "tier_2", label: "Tier 2" },
  { value: "tier_3", label: "Tier 3" },
];

/**
 * Normalisasi seluruh variasi nilai tier dari Partner/Backend/JSON:
 * - basic / 1 / tier_1 / tier 1 / tier-1 -> tier_1 (Tier 1)
 * - medium / 2 / tier_2 / tier 2 / tier-2 -> tier_2 (Tier 2)
 * - pro / premium / 3 / tier_3 / tier 3 / tier-3 -> tier_3 (Tier 3)
 */
export function normalizeTierKey(raw?: string | number | null): DesignerTierKey {
  const val = String(raw ?? "")
    .trim()
    .toLowerCase();

  if (
    val === "3" ||
    val === "tier_3" ||
    val === "tier 3" ||
    val === "tier-3" ||
    val === "tier3" ||
    val === "pro" ||
    val === "premium" ||
    val === "gold" ||
    val === "platinum" ||
    /\b(tier[\s_-]*3|pro|premium)\b/.test(val)
  ) {
    return "tier_3";
  }

  if (
    val === "2" ||
    val === "tier_2" ||
    val === "tier 2" ||
    val === "tier-2" ||
    val === "tier2" ||
    val === "medium" ||
    val === "silver" ||
    /\b(tier[\s_-]*2|medium)\b/.test(val)
  ) {
    return "tier_2";
  }

  return "tier_1";
}

export function getTierLabel(raw?: string | number | null): DesignerTierLabel {
  return TIER_CAPABILITIES[normalizeTierKey(raw)].label;
}

export function getTierLevel(raw?: string | number | null): 1 | 2 | 3 {
  return TIER_CAPABILITIES[normalizeTierKey(raw)].level;
}

export function getTierCapability(raw?: string | number | null): TierCapability {
  return TIER_CAPABILITIES[normalizeTierKey(raw)];
}

/**
 * Filter akurat per Tier pada halaman katalog Template Management:
 * - "all" -> semua template
 * - "tier_1" -> hanya template Tier 1
 * - "tier_2" -> hanya template Tier 2 (termasuk data Partner bertier "medium")
 * - "tier_3" -> hanya template Tier 3 (termasuk data Partner bertier "pro")
 */
export function matchesExactTierFilter(
  templateTier: string | number | undefined | null,
  filter: DesignerTierFilter
): boolean {
  if (filter === "all") return true;
  return normalizeTierKey(templateTier) === filter;
}

/**
 * Cakupan akses fitur/media kumulatif per Tier:
 * - Tier 1: Tier 1
 * - Tier 2: Tier 1 & Tier 2
 * - Tier 3: Tier 1, Tier 2, & Tier 3
 */
export function matchesCumulativeTierFilter(
  templateTier: string | number | undefined | null,
  filter: DesignerTierFilter
): boolean {
  if (filter === "all") return true;
  return getTierLevel(templateTier) <= getTierLevel(filter);
}

/**
 * Mengganti kata-kata paket lama pada deskripsi agar tampilan Designer Workspace
 * hanya menampilkan istilah Tier 1, Tier 2, dan Tier 3.
 */
export function sanitizeTierCopy(text: string): string {
  if (!text) return "";
  return text
    .replace(/\bAkun\s+Basic\b/gi, "Tier 1")
    .replace(/\bAkun\s+Medium\b/gi, "Tier 2")
    .replace(/\bAkun\s+Pro\b/gi, "Tier 3")
    .replace(/\bpaket\s+Basic\b/gi, "Tier 1")
    .replace(/\bpaket\s+Medium\b/gi, "Tier 2")
    .replace(/\bpaket\s+Pro\b/gi, "Tier 3")
    .replace(/\bBasic\s+Tier\b/gi, "Tier 1")
    .replace(/\bMedium\s+Tier\b/gi, "Tier 2")
    .replace(/\bPro\s+Tier\b/gi, "Tier 3")
    .replace(/\bBasic\b/gi, "Tier 1")
    .replace(/\bMedium\b/gi, "Tier 2")
    .replace(/\bPro\b/gi, "Tier 3");
}

export function sanitizeTemplateTitle(name: string): string {
  if (!name) return "";
  return name
    .replace(/\s+\b(Basic|Medium|Pro)\b$/i, "")
    .replace(/\bBasic\b/gi, "Tier 1")
    .replace(/\bMedium\b/gi, "Tier 2")
    .replace(/\bPro\b/gi, "Tier 3")
    .trim();
}
