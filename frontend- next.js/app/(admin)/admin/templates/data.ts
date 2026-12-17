import { syncAdminDecisionToDesigner } from "@/lib/template-workflow-bridge";

export type AdminTemplateStatus = "pending_review" | "published" | "rejected" | "draft";
export type AdminTemplateTier = "Pro" | "Medium" | "Basic";

export interface TemplateVersionHistory {
  version: string;
  status: AdminTemplateStatus;
  date: string;
  note: string;
}

export interface AdminTemplateItem {
  id: string;
  designerTemplateId?: number;
  designerSlug?: string;
  name: string;
  avatarLabel: string;
  thumbnail: string;
  category: string;
  theme?: string;
  fullName?: string;
  tier: AdminTemplateTier;
  version: string;
  designer: string;
  status: AdminTemplateStatus;
  updatedAt: string;
  updatedTimestamp?: number;
  submittedAt: string;
  widgets: string[];
  versions: TemplateVersionHistory[];
  rejectionReason?: string;
}

export const INITIAL_ADMIN_TEMPLATES: AdminTemplateItem[] = [
  // 1. Template 1 (Mogran & Laura botanical wedding)
  {
    id: "template-1",
    name: "Template 1",
    avatarLabel: "T1",
    thumbnail: "/templates/mogran-laura/aset preview hp mogran laura.png",
    category: "Pernikahan",
    tier: "Pro",
    version: "v2",
    designer: "Dwi",
    status: "pending_review",
    updatedAt: "11 Nov 2026",
    submittedAt: "11 Nov 2026, 10.20",
    widgets: [
      "Event Details",
      "Countdown",
      "Gallery",
      "RSVP",
      "Location / Maps",
      "Digital Gift",
    ],
    versions: [
      {
        version: "v2",
        status: "pending_review",
        date: "11 Nov 2026",
        note: "Perbaikan kontras teks pada galeri",
      },
      {
        version: "v1",
        status: "published",
        date: "20 Okt 2026",
        note: "Versi pertama disetujui",
      },
    ],
  },
  // 2. Template 2 (Bali Tropical)
  {
    id: "template-2",
    name: "Template 2",
    avatarLabel: "T2",
    thumbnail: "/templates/bali-tropical/thumbnail.png",
    category: "Pernikahan",
    tier: "Medium",
    version: "v1",
    designer: "Jack",
    status: "pending_review",
    updatedAt: "9 Nov 2026",
    submittedAt: "9 Nov 2026, 14.15",
    widgets: [
      "Event Details",
      "Countdown",
      "Gallery",
      "RSVP",
      "Location / Maps",
    ],
    versions: [
      {
        version: "v1",
        status: "pending_review",
        date: "9 Nov 2026",
        note: "Pengajuan template baru",
      },
    ],
  },
  // 3. Template 3 (Navy Minimalist)
  {
    id: "template-3",
    name: "Template 3",
    avatarLabel: "T3",
    thumbnail: "/templates/wedding/gallery-2.jpg",
    category: "Pernikahan",
    tier: "Basic",
    version: "v1",
    designer: "Jack",
    status: "rejected",
    updatedAt: "10 Nov 2026",
    submittedAt: "8 Nov 2026, 11.00",
    rejectionReason:
      "Kontras teks pada section Galeri masih terlalu rendah dan widget RSVP belum terhubung ke section Konfirmasi Kehadiran.",
    widgets: ["Event Details", "Countdown", "RSVP"],
    versions: [
      {
        version: "v1",
        status: "rejected",
        date: "10 Nov 2026",
        note: "Kontras teks pada section Galeri masih terlalu rendah dan widget RSVP belum terhubung ke section Konfirmasi Kehadiran.",
      },
    ],
  },
  // 4. Template 4 (Javanese Elegant)
  {
    id: "template-4",
    name: "Template 4",
    avatarLabel: "T4",
    thumbnail: "/templates/javanesse-elegant/thumbnail.png",
    category: "Pernikahan",
    tier: "Medium",
    version: "v1",
    designer: "Dwi",
    status: "published",
    updatedAt: "8 Nov 2026",
    submittedAt: "1 Nov 2026, 09.30",
    widgets: ["Event Details", "Countdown", "Gallery", "RSVP"],
    versions: [
      {
        version: "v1",
        status: "published",
        date: "8 Nov 2026",
        note: "Versi pertama disetujui",
      },
    ],
  },
  // 5. Template 5 (Emerald Gold Basic)
  {
    id: "template-5",
    name: "Template 5",
    avatarLabel: "T5",
    thumbnail: "/templates/emerald-gold-basic/thumbnail.png",
    category: "Pernikahan",
    tier: "Basic",
    version: "v1",
    designer: "Jack",
    status: "draft",
    updatedAt: "7 Nov 2026",
    submittedAt: "7 Nov 2026, 08.00",
    widgets: ["Event Details", "RSVP"],
    versions: [
      {
        version: "v1",
        status: "draft",
        date: "7 Nov 2026",
        note: "Draft awal template",
      },
    ],
  },
  // 6. Template 6 (Floral Terracotta)
  {
    id: "template-6",
    name: "Template 6",
    avatarLabel: "T6",
    thumbnail: "/templates/wedding/gallery-1.jpg",
    category: "Pernikahan",
    tier: "Basic",
    version: "v1",
    designer: "Dwi",
    status: "draft",
    updatedAt: "5 Nov 2026",
    submittedAt: "5 Nov 2026, 13.00",
    widgets: ["Event Details", "RSVP"],
    versions: [
      {
        version: "v1",
        status: "draft",
        date: "5 Nov 2026",
        note: "Draft awal template",
      },
    ],
  },
  // 7. Template 7 (Elegant Gold)
  {
    id: "template-7",
    name: "Template 7",
    avatarLabel: "T7",
    thumbnail: "/templates/wedding/couple-main.jpg",
    category: "Pernikahan",
    tier: "Pro",
    version: "v1",
    designer: "Dwi",
    status: "published",
    updatedAt: "2 Nov 2026",
    submittedAt: "25 Okt 2026, 15.30",
    widgets: [
      "Event Details",
      "Countdown",
      "Gallery",
      "RSVP",
      "Location / Maps",
      "Digital Gift",
    ],
    versions: [
      {
        version: "v1",
        status: "published",
        date: "2 Nov 2026",
        note: "Versi pertama disetujui",
      },
    ],
  },
  // 8. Template 8 (Rustic Warm)
  {
    id: "template-8",
    name: "Template 8",
    avatarLabel: "T8",
    thumbnail: "/templates/wedding/gallery-3.jpg",
    category: "Pernikahan",
    tier: "Medium",
    version: "v1",
    designer: "Jack",
    status: "draft",
    updatedAt: "30 Okt 2026",
    submittedAt: "30 Okt 2026, 11.20",
    widgets: ["Event Details", "Countdown", "Gallery"],
    versions: [
      {
        version: "v1",
        status: "draft",
        date: "30 Okt 2026",
        note: "Draft konsep rustic",
      },
    ],
  },
  // 9. Template 9 (Classic Minimalist)
  {
    id: "template-9",
    name: "Template 9",
    avatarLabel: "T9",
    thumbnail: "/templates/wedding/gallery-4.jpg",
    category: "Pernikahan",
    tier: "Basic",
    version: "v1",
    designer: "Jack",
    status: "published",
    updatedAt: "24 Okt 2026",
    submittedAt: "18 Okt 2026, 10.00",
    widgets: ["Event Details", "RSVP"],
    versions: [
      {
        version: "v1",
        status: "published",
        date: "24 Okt 2026",
        note: "Versi pertama disetujui",
      },
    ],
  },
  // 10. Template 0 (Royal Botanical Venue)
  {
    id: "template-0",
    name: "Template 0",
    avatarLabel: "T0",
    thumbnail: "/templates/wedding/venue.jpg",
    category: "Pernikahan",
    tier: "Pro",
    version: "v1",
    designer: "Dwi",
    status: "published",
    updatedAt: "18 Okt 2026",
    submittedAt: "10 Okt 2026, 14.00",
    widgets: [
      "Event Details",
      "Countdown",
      "Gallery",
      "RSVP",
      "Location / Maps",
      "Digital Gift",
    ],
    versions: [
      {
        version: "v1",
        status: "published",
        date: "18 Okt 2026",
        note: "Versi pertama disetujui",
      },
    ],
  },
  // 11. Template 11 (Floral Gate Navya)
  {
    id: "template-11",
    name: "Template 11",
    avatarLabel: "T11",
    thumbnail: "/templates/navya-belum-kelar/gerbang bunga.png",
    category: "Pernikahan",
    tier: "Medium",
    version: "v1",
    designer: "Jack",
    status: "published",
    updatedAt: "15 Okt 2026",
    submittedAt: "8 Okt 2026, 16.00",
    widgets: ["Event Details", "Countdown", "Gallery", "RSVP"],
    versions: [
      {
        version: "v1",
        status: "published",
        date: "15 Okt 2026",
        note: "Versi pertama disetujui",
      },
    ],
  },
  // 12. Template 12 (Emerald Opening)
  {
    id: "template-12",
    name: "Template 12",
    avatarLabel: "T12",
    thumbnail: "/templates/emerald-gold-basic/opening.png",
    category: "Pernikahan",
    tier: "Basic",
    version: "v1",
    designer: "Dwi",
    status: "published",
    updatedAt: "10 Okt 2026",
    submittedAt: "3 Okt 2026, 11.00",
    widgets: ["Event Details", "RSVP"],
    versions: [
      {
        version: "v1",
        status: "published",
        date: "10 Okt 2026",
        note: "Versi pertama disetujui",
      },
    ],
  },
  // 13. Template 13 (Javanese Cover 1)
  {
    id: "template-13",
    name: "Template 13",
    avatarLabel: "T13",
    thumbnail: "/templates/javanesse-elegant/Cover 1 - Start.png",
    category: "Pernikahan",
    tier: "Pro",
    version: "v1",
    designer: "Jack",
    status: "published",
    updatedAt: "5 Okt 2026",
    submittedAt: "28 Sep 2026, 09.00",
    widgets: [
      "Event Details",
      "Countdown",
      "Gallery",
      "RSVP",
      "Digital Gift",
    ],
    versions: [
      {
        version: "v1",
        status: "published",
        date: "5 Okt 2026",
        note: "Versi pertama disetujui",
      },
    ],
  },
  // 14. Template 14 (Bali Full Flower)
  {
    id: "template-14",
    name: "Template 14",
    avatarLabel: "T14",
    thumbnail: "/templates/bali-tropical/bunga-full.png",
    category: "Pernikahan",
    tier: "Basic",
    version: "v1",
    designer: "Dwi",
    status: "published",
    updatedAt: "1 Okt 2026",
    submittedAt: "20 Sep 2026, 14.30",
    widgets: ["Event Details", "RSVP"],
    versions: [
      {
        version: "v1",
        status: "published",
        date: "1 Okt 2026",
        note: "Versi pertama disetujui",
      },
    ],
  },
];

const STORAGE_KEY = "inviteu_admin_templates_exact_v12";

export function getAdminTemplates(): AdminTemplateItem[] {
  if (typeof window === "undefined") {
    return INITIAL_ADMIN_TEMPLATES;
  }
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_ADMIN_TEMPLATES));
      return INITIAL_ADMIN_TEMPLATES;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
  } catch (err) {
    console.error("Failed to read templates from localStorage:", err);
  }
  return INITIAL_ADMIN_TEMPLATES;
}

export function getAdminTemplateById(id: string): AdminTemplateItem | undefined {
  const list = getAdminTemplates();
  const lower = id.toLowerCase();
  return list.find(
    (t) =>
      t.id.toLowerCase() === lower ||
      t.name.toLowerCase() === lower ||
      t.name.toLowerCase().replace(/\s+/g, "-") === lower ||
      (lower === "1" && t.id === "template-1") ||
      (lower === "2" && t.id === "template-2")
  );
}

export function updateAdminTemplateStatus(
  id: string,
  newStatus: AdminTemplateStatus,
  reason?: string
): AdminTemplateItem | null {
  if (typeof window === "undefined") return null;
  const list = getAdminTemplates();
  const index = list.findIndex(
    (t) =>
      t.id.toLowerCase() === id.toLowerCase() ||
      t.name.toLowerCase() === id.toLowerCase() ||
      t.name.toLowerCase().replace(/\s+/g, "-") === id.toLowerCase()
  );
  if (index === -1) return null;

  const current = list[index];
  const newVersions = [...current.versions];

  if (newStatus === "published") {
    // Update the latest pending version to published
    if (newVersions.length > 0 && newVersions[0].status === "pending_review") {
      newVersions[0] = {
        ...newVersions[0],
        status: "published",
        date: "Hari ini",
        note: "Disetujui oleh Admin",
      };
    }
  } else if (newStatus === "rejected") {
    // Update latest pending version to rejected
    if (newVersions.length > 0 && newVersions[0].status === "pending_review") {
      newVersions[0] = {
        ...newVersions[0],
        status: "rejected",
        date: "Hari ini",
        note: reason || "Ditolak oleh Admin",
      };
    }
  }

  const updated: AdminTemplateItem = {
    ...current,
    status: newStatus,
    rejectionReason: newStatus === "rejected" ? reason : undefined,
    versions: newVersions,
    updatedAt: "Hari ini",
    updatedTimestamp: Date.now(),
  };

  list[index] = updated;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    window.dispatchEvent(new Event("inviteu_admin_templates_updated"));
  } catch (err) {
    console.error("Failed to save templates to localStorage:", err);
  }

  // Sync Admin approve/reject decision back to Designer & Partner
  if (newStatus === "published" || newStatus === "rejected") {
    syncAdminDecisionToDesigner(updated);
  }

  return updated;
}
