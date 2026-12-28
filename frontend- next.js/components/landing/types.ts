import {
  BackendTemplateCatalogItem,
  mapBackendTemplateToPartnerItem,
  resolveBackendAssetUrl,
} from "@/lib/templates-api";
import { BackendPackage } from "@/lib/partner-api";
import {
  PartnerTemplateItem,
  getPartnerTemplateBySlug,
} from "@/app/(partner)/templates/data";
import {
  INITIAL_PACKAGE_ITEMS,
  PackageTierCode,
} from "@/app/(admin)/admin/packages/data";

export type LandingTierKey = "tier1" | "tier2" | "tier3";

export interface LandingTemplateCardItem {
  id: string;
  backendId?: number;
  name: string;
  fullName: string;
  slug: string;
  category: string;
  style: string;
  color: string;
  dotColor: string;
  thumbnail: string;
  fallbackThumbnail: string;
  description: string;
  sections: string;
  tier: LandingTierKey;
  tierLabel: PackageTierCode;
  supportVideoGreeting?: boolean;
}

export interface LandingPricingPlan {
  id: string;
  backendId: number;
  tierKey: LandingTierKey;
  name: "Basic" | "Medium" | "Pro";
  subtitle: string;
  badgeText: string;
  priceText: string;
  rawPrice: number;
  quota: number;
  durationMonths: number | null;
  features: { text: string; muted?: boolean }[];
  isPopular: boolean;
}

const PLAN_MARKETING_COPY: Record<
  LandingTierKey,
  {
    planName: "Basic" | "Medium" | "Pro";
    subtitle: string;
    badgeText: string;
    accessBullet: string;
    highlights: string[];
  }
> = {
  tier1: {
    planName: "Basic",
    subtitle: "Pilihan praktis untuk kebutuhan awal dan pengelolaan acara yang ringkas.",
    badgeText: "Mulai Cepat",
    accessBullet: "Akses seluruh template paket Basic",
    highlights: [
      "Kustomisasi teks acara, galeri foto, peta lokasi, dan musik latar",
      "Formulir RSVP dan buku ucapan tamu tercatat otomatis di dashboard",
      "Pembaruan konten setelah terbit tidak memotong kuota",
    ],
  },
  tier2: {
    planName: "Medium",
    subtitle: "Ideal untuk vendor dan wedding organizer yang menangani beberapa klien.",
    badgeText: "Rekomendasi",
    accessBullet: "Akses template paket Basic dan Medium",
    highlights: [
      "Pilihan desain lebih beragam dengan tata letak dan animasi interaktif",
      "Fitur RSVP, moderasi ucapan tamu, dan amplop digital terintegrasi",
      "Kelola daftar undangan dan progres klien rapi dalam satu panel",
    ],
  },
  tier3: {
    planName: "Pro",
    subtitle: "Solusi lengkap untuk tim profesional dengan koleksi tema dan kuota besar.",
    badgeText: "Skala Bisnis",
    accessBullet: "Akses seluruh template Basic, Medium, dan Pro",
    highlights: [
      "Akses penuh ke koleksi desain eksklusif dan pembaruan tema terbaru",
      "Kuota publish lebih besar dengan biaya per undangan lebih hemat",
      "Dukungan teknis prioritas untuk membantu kelancaran acara klien Anda",
    ],
  },
};

function toLandingTier(raw?: string | number | null): {
  tier: LandingTierKey;
  tierLabel: PackageTierCode;
} {
  if (raw === 3 || raw === "pro" || raw === "premium" || raw === "Tier 3") {
    return { tier: "tier3", tierLabel: "Tier 3" };
  }
  if (raw === 2 || raw === "medium" || raw === "Tier 2") {
    return { tier: "tier2", tierLabel: "Tier 2" };
  }
  return { tier: "tier1", tierLabel: "Tier 1" };
}

export function normalizePartnerTemplateForLanding(
  item: PartnerTemplateItem
): LandingTemplateCardItem {
  const { tier, tierLabel } = toLandingTier(item.tier);

  return {
    id: item.id,
    name: item.name,
    fullName: item.fullName || item.name,
    slug: item.slug,
    category: item.category || "Pernikahan",
    style: item.style || "Elegant",
    color: item.color || "Warm Palette",
    dotColor: item.dotColor || "#3b2111",
    thumbnail: item.thumbnail || "/templates/wedding/couple-main.jpg",
    fallbackThumbnail: item.thumbnail || "/templates/wedding/couple-main.jpg",
    description:
      item.description ||
      "Desain undangan digital yang rapi, responsif, dan mudah disesuaikan untuk acara Anda.",
    sections: item.sections || "Cover, Detail Acara, Galeri, RSVP, Ucapan & Doa",
    tier,
    tierLabel,
  };
}

export function mapBackendTemplateToLandingItem(
  item: BackendTemplateCatalogItem
): LandingTemplateCardItem {
  const mapped = mapBackendTemplateToPartnerItem(item);
  const preset = getPartnerTemplateBySlug(item.slug);
  const resolvedApiThumbnail = resolveBackendAssetUrl(item.thumbnail_url);
  const fallbackThumb =
    preset?.thumbnail || mapped.thumbnail || "/templates/wedding/couple-main.jpg";
  const { tier, tierLabel } = toLandingTier(item.tier ?? mapped.tier);

  return {
    id: String(item.id),
    backendId: item.id,
    name: item.name || mapped.name,
    fullName: mapped.fullName || item.name,
    slug: item.slug,
    category: item.category?.name || mapped.category || "Wedding",
    style: item.style || mapped.style || "Elegant",
    color: item.color || mapped.color || "Warm Palette",
    dotColor: mapped.dotColor || "#3b2111",
    thumbnail: resolvedApiThumbnail || fallbackThumb,
    fallbackThumbnail: fallbackThumb,
    description:
      item.description ||
      mapped.description ||
      "Desain undangan digital yang rapi, responsif, dan siap dibagikan ke tamu.",
    sections: mapped.sections,
    tier,
    tierLabel,
    supportVideoGreeting: Boolean(item.support_video_greeting),
  };
}

export function getFallbackLandingTemplates(): LandingTemplateCardItem[] {
  // Template hardcode dinonaktifkan — seluruh template diambil dari database backend
  return [];
}

function splitPackageDescriptions(description: string | null | undefined): string[] {
  if (!description || !description.trim()) return [];
  const raw = description.includes("\n")
    ? description.split("\n")
    : description.split("•");
  return raw.map((item) => item.trim()).filter(Boolean);
}

function mergeUniqueFeatures(
  primary: string[],
  secondary: string[]
): { text: string; muted?: boolean }[] {
  const seen = new Set<string>();
  const result: { text: string; muted?: boolean }[] = [];

  for (const text of [...primary, ...secondary]) {
    const cleaned = text.trim();
    if (!cleaned) continue;
    const normalizedKey = cleaned
      .toLowerCase()
      .replace(/kuota/g, "quota")
      .replace(/[^a-z0-9]/g, "");
    if (seen.has(normalizedKey)) continue;
    // Hindari duplikasi makna "edit konten tidak memotong kuota"
    if (
      normalizedKey.includes("memotongquota") &&
      Array.from(seen).some((k) => k.includes("memotongquota"))
    ) {
      continue;
    }
    seen.add(normalizedKey);
    result.push({ text: cleaned });
  }

  return result;
}

export function mapBackendPackagesToLandingPlans(
  packages: BackendPackage[]
): LandingPricingPlan[] {
  const activePackages = packages
    .filter((pkg) => pkg.status !== "inactive")
    .sort((a, b) => (parseFloat(a.price || "0") || 0) - (parseFloat(b.price || "0") || 0));

  const mapped = activePackages.map((bp) => {
    const numericPrice = Math.round(parseFloat(bp.price || "0") || 0);
    const tierNums = Array.from(
      new Set(
        (bp.allowed_template_tiers || []).filter(
          (t): t is 1 | 2 | 3 => t === 1 || t === 2 || t === 3
        )
      )
    ).sort((a, b) => a - b);

    const lowerName = bp.name.toLowerCase();
    const inferredTierNum: 1 | 2 | 3 =
      tierNums.length > 0
        ? tierNums[tierNums.length - 1]
        : lowerName.includes("pro") || lowerName.includes("premium") || lowerName.includes("3")
        ? 3
        : lowerName.includes("medium") || lowerName.includes("2")
        ? 2
        : 1;

    const { tier: tierKey } = toLandingTier(inferredTierNum);
    const copy = PLAN_MARKETING_COPY[tierKey];

    const parsedDesc = splitPackageDescriptions(bp.description);
    const hasDurationText = parsedDesc.some((d) => /\bbulan\b|\bmonths?\b/i.test(d));
    const durationMonths = bp.duration_months ? Number(bp.duration_months) : null;

    const primaryBullets = [
      copy.accessBullet,
      ...(durationMonths && !hasDurationText
        ? [`Masa aktif undangan ${durationMonths} bulan sejak dipublikasikan`]
        : []),
      ...parsedDesc,
    ];

    const features = mergeUniqueFeatures(primaryBullets, copy.highlights).slice(0, 5);

    return {
      id: String(bp.id),
      backendId: bp.id,
      tierKey,
      name: copy.planName,
      subtitle: copy.subtitle,
      badgeText: copy.badgeText,
      priceText: `Rp ${numericPrice.toLocaleString("id-ID")}`,
      rawPrice: numericPrice,
      quota: Number(bp.invitation_quota) || 0,
      durationMonths,
      features,
      isPopular: false,
    };
  });

  if (mapped.length > 0) {
    const popularIdx =
      mapped.findIndex((p) => p.tierKey === "tier2") !== -1
        ? mapped.findIndex((p) => p.tierKey === "tier2")
        : Math.floor(mapped.length / 2);
    mapped[popularIdx].isPopular = true;
  }

  return mapped;
}

export function getFallbackLandingPlans(): LandingPricingPlan[] {
  const activeDefaults = INITIAL_PACKAGE_ITEMS.filter((p) => p.status === "Aktif");
  return activeDefaults.map((pkg, index) => {
    const { tier: tierKey } = toLandingTier(pkg.tierCode);
    const copy = PLAN_MARKETING_COPY[tierKey];
    const features = mergeUniqueFeatures(
      [copy.accessBullet, ...pkg.descriptions],
      copy.highlights
    ).slice(0, 5);

    return {
      id: pkg.id,
      backendId: index + 1,
      tierKey,
      name: copy.planName,
      subtitle: copy.subtitle,
      badgeText: copy.badgeText,
      priceText: pkg.priceText,
      rawPrice: pkg.rawPrice,
      quota: pkg.quota,
      durationMonths: 1,
      features,
      isPopular: tierKey === "tier2",
    };
  });
}

export function formatCategoryDisplay(category: string): string {
  const lower = category.trim().toLowerCase();
  if (lower === "wedding") return "Pernikahan";
  if (lower === "engagement") return "Lamaran";
  if (lower === "birthday") return "Ulang Tahun";
  return category;
}
