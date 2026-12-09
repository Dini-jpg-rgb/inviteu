"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { SectionConfig } from "@/components/builder/registry";
import { TemplateDataInput } from "@/components/builder/types";
import {
  BuilderDocument,
  createEmptyBuilderDocument,
} from "@/components/builder/model";
import {
  InviteUTemplateJSON,
  deserializeFromTemplateJSON,
} from "@/lib/template-json";
import {
  loadTemplatesFromLocalStorageCache,
  loadTemplatesFromIndexedDB,
  persistTemplates,
  saveTemplatesToLocalStorageCache,
  exportTemplateToJSON,
  getAssetBlobUrlFromIndexedDB,
} from "@/lib/designer-storage";
import {
  PARTNER_TEMPLATES,
  PartnerTemplateItem,
} from "@/app/(partner)/templates/data";
import {
  getTierLabel,
  sanitizeTemplateTitle,
  sanitizeTierCopy,
} from "./utils/tierUtils";
import { normalizeDesignerStatus } from "./components/DesignerStatusTag";
import { submitDesignerTemplateToAdmin } from "@/lib/template-workflow-bridge";

export interface SubmissionHistoryItem {
  id: string;
  date: string;
  templateVersion: string;
  previousStatus: string;
  currentStatus: string;
  actor: "Desainer" | "Kurator" | "Kurator (Simulasi)" | "Sistem";
  note?: string;
}

export interface TemplateVersionSnapshot {
  version: string;
  createdAt: string;
  statusAtVersion: string;
  summary: string;
  sectionCount: number;
  themeName: string;
  primaryColor: string;
  secondaryColor: string;
  snapshotData?: Record<string, unknown>;
}

export interface TemplateBackgroundMedia {
  type: "none" | "image" | "video";
  url?: string;
  assetId?: string;
  fileName?: string;
  fileSize?: number;
  mimeType?: string;
}

export function bumpSemver(
  version: string,
  type: "patch" | "minor" | "major" = "patch"
): string {
  const clean = (version || "1.0.0").replace(/^v/i, "").trim();
  const parts = clean.split(".").map((n) => parseInt(n, 10) || 0);
  while (parts.length < 3) parts.push(0);

  if (type === "major") return `${parts[0] + 1}.0.0`;
  if (type === "minor") return `${parts[0]}.${parts[1] + 1}.0`;
  return `${parts[0]}.${parts[1]}.${parts[2] + 1}`;
}

export interface EditableFieldDefinition {
  block_key: string;
  field_key: string;
  label: string;
}

/**
 * Model Template Designer Workspace yang selaras dengan struktur backend Golang (`templates` table)
 * dan data katalog Partner (`PARTNER_TEMPLATES`).
 */
export interface LocalDesignerTemplate {
  id: number;
  category_id?: number;
  designer_id: number;
  partnerSourceId?: string;
  partnerThemeSlug?: string;
  name: string;
  description: string;
  slug: string;
  category_name: string;
  style: string;
  color?: string;
  price?: string;
  themeCategory: string;
  status: string;
  packageTier?: string;
  themeId?: string;
  themeConfig?: Record<string, unknown>;
  rejection_note: string | null;
  primaryColor: string;
  secondaryColor: string;
  thumbnail: string;
  thumbnail_file_id?: number | null;
  backgroundMedia?: TemplateBackgroundMedia;
  builderDocument?: BuilderDocument;
  version: string;
  submissionHistory?: SubmissionHistoryItem[];
  versionHistory?: TemplateVersionSnapshot[];
  created_at: string;
  updated_at: string;
  sections: SectionConfig[];
  site_custom_code_head?: string;
  page_custom_code_head?: string;
  page_custom_code_footer?: string;
  combinedRawCss?: string;
  combinedRawHtml?: string;
  initialCombinedRawHtml?: string;
  editableFields?: EditableFieldDefinition[];
  audioUrl?: string;
  backgroundMusic?: {
    title?: string;
    url?: string;
    size?: number;
  };
  defaultSimulationData?: Record<string, string>;
  photoOverrides?: Record<string, string>;
  mapOverrides?: Record<string, string>;
}

interface DesignerTemplatesContextValue {
  templates: LocalDesignerTemplate[];
  isInitialized: boolean;
  getTemplate: (id: string) => LocalDesignerTemplate | undefined;
  saveTemplate: (template: LocalTemplateUpdateInput) => number;
  saveBuilderDraft: (
    id: number,
    document: BuilderDocument,
    metadata: {
      name: string;
      slug: string;
      themeCategory: string;
      primaryColor: string;
      secondaryColor: string;
      description: string;
      category_name: string;
      packageTier?: string;
      status?: string;
      themeId?: string;
      themeConfig?: Record<string, unknown>;
    }
  ) => void;
  createTemplate: (template: NewLocalTemplateInput) => number;
  duplicateTemplate: (id: number) => number | undefined;
  renameTemplate: (id: number, newName: string) => void;
  createRevision: (id: number) => number | undefined;
  submitForReview: (id: number, note?: string) => void;
  simulateReviewAction: (
    id: number,
    action: "approve" | "request_revision" | "reject" | "reset_draft",
    note?: string
  ) => void;
  createRevisedVersion: (
    id: number,
    versionBump?: "patch" | "minor" | "major",
    changeNote?: string
  ) => number | undefined;
  reuploadRejectedTemplate: (
    targetId: number,
    updatedPayload: Partial<LocalDesignerTemplate>,
    submitImmediately?: boolean
  ) => void;
  saveVersionSnapshot: (id: number, summary?: string) => void;
  rollbackToVersion: (id: number, targetVersion: string) => void;
  updateTemplateStatus: (
    id: number,
    status: string,
    rejectionNote?: string | null
  ) => void;
  deleteTemplate: (id: number) => void;
  importTemplate: (templateInput: InviteUTemplateJSON | LocalDesignerTemplate) => number;
  exportTemplate: (id: number) => void;
}

export interface NewLocalTemplateInput {
  name: string;
  description: string;
  category: string;
  style: string;
  primaryColor: string;
  secondaryColor: string;
  thumbnail: string;
  packageTier?: string;
  themeId?: string;
  canvasType?: "default" | "blank";
}

type LocalTemplateUpdateInput = TemplateDataInput &
  Partial<
    Pick<
      LocalDesignerTemplate,
      | "description"
      | "category_name"
      | "style"
      | "color"
      | "thumbnail"
      | "packageTier"
      | "themeId"
      | "themeConfig"
      | "backgroundMedia"
      | "partnerSourceId"
      | "partnerThemeSlug"
      | "site_custom_code_head"
      | "page_custom_code_head"
      | "page_custom_code_footer"
      | "combinedRawCss"
      | "combinedRawHtml"
      | "initialCombinedRawHtml"
      | "editableFields"
      | "audioUrl"
      | "backgroundMusic"
      | "defaultSimulationData"
      | "photoOverrides"
      | "mapOverrides"
    >
  >;

const DesignerTemplatesContext =
  createContext<DesignerTemplatesContextValue | null>(null);

function buildLightweightSectionsFromList(
  sectionNames: string[],
  coupleTitle: string,
  primaryColor: string,
  thumbnail: string
): SectionConfig[] {
  const names = sectionNames.length > 0 ? sectionNames : ["Cover", "Acara", "Penutup"];
  return names.map((rawName, idx) => {
    const label = rawName.trim();
    const lower = label.toLowerCase();
    let type: SectionConfig["type"] = "quote_banner";
    if (idx === 0 || lower.includes("cover")) type = "cover";
    else if (lower.includes("acara") || lower.includes("event") || lower.includes("date"))
      type = "event_details";
    else if (lower.includes("countdown")) type = "countdown";
    else if (lower.includes("galeri") || lower.includes("gallery")) type = "gallery";
    else if (lower.includes("rsvp")) type = "rsvp";
    else if (lower.includes("hadiah") || lower.includes("gift") || lower.includes("kasih"))
      type = "digital_gift";
    else if (lower.includes("kisah") || lower.includes("story")) type = "love_story";

    return {
      id: `sec-partner-${idx}-${lower.replace(/[^a-z0-9]+/g, "-")}`,
      type,
      name: label,
      sortOrder: idx,
      visible: true,
      settings: {
        alignment: "center",
        backgroundColor: "#ffffff",
        textColor: "#24140B",
        accentColor: primaryColor || "#F5A638",
      },
      content:
        type === "cover"
          ? { title: "The Wedding Of", coupleTitle, imageUrl: thumbnail }
          : { title: label },
    };
  });
}

function mapPartnerTemplateToDesigner(
  item: PartnerTemplateItem,
  index: number
): LocalDesignerTemplate {
  const baseDate = new Date("2026-11-12T09:00:00.000Z");
  baseDate.setDate(baseDate.getDate() - index);
  const timestamp = baseDate.toISOString();

  const cleanTitle = sanitizeTemplateTitle(
    item.fullName.includes(" - ")
      ? item.fullName.split(" - ")[0]
      : item.fullName || item.name
  );
  const cleanDescription = sanitizeTierCopy(item.description);
  const tierLabel = getTierLabel(item.tier ?? item.tierBadge);
  const sectionNames = item.sections
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  // Assign initial workflow states on partner catalog items (no hardcoded separate templates):
  // - 1 item starts as "rejected" (Ditolak) with Admin feedback so "Perlu Tindakan" workflow is active and persisted
  // - 1 item starts as "in_review" (Menunggu Review)
  // - 1 item starts as "draft"
  // - Remaining items are "approved" (Published)
  let initialStatus: "approved" | "in_review" | "rejected" | "draft" = "approved";
  let initialRejectionNote: string | null = null;
  if (item.id === "minimalist-navy") {
    initialStatus = "rejected";
    initialRejectionNote =
      "Kontras teks nama mempelai pada sampul kurang terbaca di layar ponsel dan tautan peta lokasi belum terpasang.";
  } else if (item.id === "romantic-rose") {
    initialStatus = "in_review";
  } else if (item.id === "rustic-earth") {
    initialStatus = "draft";
  }

  return {
    id: 1001 + index,
    category_id: 1,
    designer_id: 1,
    partnerSourceId: item.id,
    partnerThemeSlug: item.themeSlug,
    name: cleanTitle || sanitizeTemplateTitle(item.name),
    description: cleanDescription,
    slug: item.slug || item.id,
    category_name: item.category || "Wedding",
    style: item.style || "Elegant",
    color: item.color || "",
    price: "0",
    themeCategory: item.style || "Elegant",
    status: initialStatus,
    packageTier: tierLabel,
    themeId: item.themeSlug,
    themeConfig: {
      colorPalette: {
        primary: item.dotColor || "#3D2516",
        secondary: "#F5A638",
        accent: "#C5A880",
        background: "#FAF8F5",
      },
    },
    rejection_note: initialRejectionNote,
    primaryColor: item.dotColor || "#3D2516",
    secondaryColor: "#F5A638",
    thumbnail: item.thumbnail,
    thumbnail_file_id: null,
    version: "1.0.0",
    created_at: timestamp,
    updated_at: timestamp,
    sections: buildLightweightSectionsFromList(
      sectionNames,
      cleanTitle.toUpperCase(),
      item.dotColor,
      item.thumbnail
    ),
  };
}

let cachedPartnerTemplates: LocalDesignerTemplate[] | null = null;

function getMappedPartnerTemplates(): LocalDesignerTemplate[] {
  if (!cachedPartnerTemplates) {
    cachedPartnerTemplates = PARTNER_TEMPLATES.map(mapPartnerTemplateToDesigner);
  }
  return cachedPartnerTemplates;
}

function normalizeLoadedTemplate(template: LocalDesignerTemplate): LocalDesignerTemplate {
  const normalizedStatus = normalizeDesignerStatus(template.status);
  const partnerSource = PARTNER_TEMPLATES.find(
    (p) =>
      (template.partnerSourceId && p.id === template.partnerSourceId) ||
      p.slug === template.slug ||
      p.id === template.slug
  );
  const rawTier =
    template.packageTier ?? partnerSource?.tier ?? partnerSource?.tierBadge ?? "tier_1";

  return {
    ...template,
    partnerSourceId: template.partnerSourceId ?? partnerSource?.id,
    partnerThemeSlug: template.partnerThemeSlug ?? partnerSource?.themeSlug,
    name: sanitizeTemplateTitle(template.name),
    description: sanitizeTierCopy(template.description || ""),
    packageTier: getTierLabel(rawTier),
    category_name: template.category_name || partnerSource?.category || "Wedding",
    style: template.style || template.themeCategory || partnerSource?.style || "Elegant",
    themeCategory: template.themeCategory || template.style || partnerSource?.style || "Elegant",
    status: normalizedStatus,
    rejection_note:
      normalizedStatus === "rejected"
        ? template.rejection_note ||
          "Perlu penyesuaian desain sesuai catatan kurator."
        : template.rejection_note ?? null,
  };
}

/**
 * Filter out legacy hardcoded demo IDs (701, 702, 703) from old IndexedDB caches
 * while preserving all real Partner templates and Designer-imported/created templates.
 */
const LEGACY_DEMO_SLUGS = new Set([
  "botanical-wedding",
  "botanical-sage",
  "modern-intimate",
  "garden-evening",
]);

function mergeWithPartnerTemplates(
  stored: LocalDesignerTemplate[]
): LocalDesignerTemplate[] {
  const cleanedStored = stored
    .filter(
      (t) =>
        !(
          (t.id === 701 || t.id === 702 || t.id === 703) &&
          LEGACY_DEMO_SLUGS.has(String(t.slug || "").toLowerCase())
        )
    )
    .map(normalizeLoadedTemplate);

  const existingKeys = new Set<string>();
  cleanedStored.forEach((t) => {
    if (t.partnerSourceId) existingKeys.add(`src:${t.partnerSourceId}`);
    if (t.slug) existingKeys.add(`slug:${t.slug}`);
    existingKeys.add(`id:${t.id}`);
  });

  const missingPartner = getMappedPartnerTemplates().filter(
    (p) =>
      !existingKeys.has(`src:${p.partnerSourceId}`) &&
      !existingKeys.has(`slug:${p.slug}`) &&
      !existingKeys.has(`id:${p.id}`)
  );

  return [...cleanedStored, ...missingPartner];
}

// Optional non-blocking sync with backend GET /api/templates when NEXT_PUBLIC_API_BASE_URL is configured
async function fetchBackendTemplatesOptional(): Promise<LocalDesignerTemplate[]> {
  if (typeof window === "undefined") return [];
  const apiUrl = process.env.NEXT_PUBLIC_API_BASE_URL;
  if (!apiUrl) return [];

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 1800);
    const res = await fetch(`${apiUrl}/templates?limit=50`, {
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (!res.ok) return [];
    const json = await res.json();
    const list = json?.data?.templates;
    if (!Array.isArray(list)) return [];

    return list.map((row: Record<string, unknown>, idx: number) => {
      const cat = (row.category as { id?: number; name?: string } | undefined) || {};
      const slug = String(row.slug || `template-${row.id || idx}`);
      const partnerMatch = PARTNER_TEMPLATES.find(
        (p) => p.slug === slug || p.id === slug
      );
      const now = new Date().toISOString();

      return {
        id: Number(row.id) || 3000 + idx,
        category_id: Number(cat.id) || 1,
        designer_id: 1,
        partnerSourceId: partnerMatch?.id,
        partnerThemeSlug: partnerMatch?.themeSlug,
        name: sanitizeTemplateTitle(String(row.name || partnerMatch?.name || "Template")),
        description: sanitizeTierCopy(
          String(row.description || partnerMatch?.description || "")
        ),
        slug,
        category_name: String(cat.name || partnerMatch?.category || "Wedding"),
        style: String(row.style || partnerMatch?.style || "Elegant"),
        color: String(row.color || partnerMatch?.color || ""),
        price: String(row.price || "0"),
        themeCategory: String(row.style || partnerMatch?.style || "Elegant"),
        status: "approved",
        packageTier: getTierLabel(
          (row.package_tier as string | number | undefined) ??
            (row.packageTier as string | number | undefined) ??
            (row.tier as string | number | undefined) ??
            partnerMatch?.tier ??
            partnerMatch?.tierBadge ??
            "tier_1"
        ),
        themeId: partnerMatch?.themeSlug || slug,
        rejection_note: null,
        primaryColor: partnerMatch?.dotColor || "#3D2516",
        secondaryColor: "#F5A638",
        thumbnail: partnerMatch?.thumbnail || "/templates/wedding/couple-main.jpg",
        thumbnail_file_id:
          typeof row.thumbnail_file_id === "number" ? row.thumbnail_file_id : null,
        version: "1.0.0",
        created_at: now,
        updated_at: now,
        sections: buildLightweightSectionsFromList(
          partnerMatch ? partnerMatch.sections.split(",") : ["Cover", "Acara", "Penutup"],
          String(row.name || "INVITATION").toUpperCase(),
          partnerMatch?.dotColor || "#3D2516",
          partnerMatch?.thumbnail || "/templates/wedding/couple-main.jpg"
        ),
      };
    });
  } catch {
    return [];
  }
}

// Runtime module-level singleton cache (survives route transitions with zero re-reads)
const WORKSPACE_SCHEMA_VERSION_KEY = "inviteu_designer_workspace_schema_v5";
const WORKSPACE_SCHEMA_VERSION = "5";

let inMemoryTemplatesCache: LocalDesignerTemplate[] | null = null;
let isMemoryCacheInitialized = false;
let hydrationPromise: Promise<LocalDesignerTemplate[]> | null = null;

async function hydrateTemplatesOnce(): Promise<LocalDesignerTemplate[]> {
  if (isMemoryCacheInitialized && inMemoryTemplatesCache) {
    return inMemoryTemplatesCache;
  }
  if (hydrationPromise) {
    return hydrationPromise;
  }

  hydrationPromise = (async () => {
    const hasCurrentSchema =
      typeof window !== "undefined" &&
      localStorage.getItem(WORKSPACE_SCHEMA_VERSION_KEY) ===
        WORKSPACE_SCHEMA_VERSION;

    const fastCache = loadTemplatesFromLocalStorageCache();
    const idbStored = await loadTemplatesFromIndexedDB();

    let resolved: LocalDesignerTemplate[];

    if (!hasCurrentSchema) {
      // One-time clean migration from legacy pre-v4 IndexedDB where all partner items were overwritten to "approved":
      // Preserve any custom designer-imported/created templates while seeding fresh Partner workflow statuses
      // so "Perlu Tindakan" (Ditolak + Menunggu Review) persists reliably across reloads.
      const existingCustom = [...(idbStored || []), ...(fastCache || [])]
        .filter(
          (t, idx, arr) =>
            !t.partnerSourceId &&
            !(
              (t.id === 701 || t.id === 702 || t.id === 703) &&
              LEGACY_DEMO_SLUGS.has(String(t.slug || "").toLowerCase())
            ) &&
            !PARTNER_TEMPLATES.some((p) => p.slug === t.slug || p.id === t.slug) &&
            arr.findIndex((x) => x.id === t.id) === idx
        )
        .map(normalizeLoadedTemplate);

      resolved = [...existingCustom, ...getMappedPartnerTemplates()];

      if (typeof window !== "undefined") {
        try {
          localStorage.setItem(
            WORKSPACE_SCHEMA_VERSION_KEY,
            WORKSPACE_SCHEMA_VERSION
          );
        } catch {
          // ignore quota error
        }
      }
    } else if (
      fastCache &&
      fastCache.length > 0 &&
      idbStored &&
      idbStored.length > 0
    ) {
      // Combine: keep rich fields (HTML/CSS/sections) from IndexedDB, trust latest status/metadata from fastCache if newer
      const idbMap = new Map(idbStored.map((item) => [item.id, item]));
      const reconciled = fastCache.map((cachedItem) => {
        const rich = idbMap.get(cachedItem.id);
        if (!rich) return cachedItem;
        const cachedTime = new Date(cachedItem.updated_at || 0).getTime();
        const richTime = new Date(rich.updated_at || 0).getTime();
        return cachedTime >= richTime
          ? {
              ...rich,
              ...cachedItem,
              combinedRawHtml: rich.combinedRawHtml ?? cachedItem.combinedRawHtml,
              initialCombinedRawHtml:
                rich.initialCombinedRawHtml ?? cachedItem.initialCombinedRawHtml,
              combinedRawCss: rich.combinedRawCss ?? cachedItem.combinedRawCss,
              builderDocument: rich.builderDocument ?? cachedItem.builderDocument,
              photoOverrides: rich.photoOverrides ?? cachedItem.photoOverrides,
            }
          : rich;
      });
      const fastIds = new Set(fastCache.map((f) => f.id));
      idbStored.forEach((item) => {
        if (!fastIds.has(item.id)) reconciled.push(item);
      });
      resolved = mergeWithPartnerTemplates(reconciled);
    } else if (fastCache && fastCache.length > 0) {
      resolved = mergeWithPartnerTemplates(fastCache);
    } else if (idbStored && idbStored.length > 0) {
      resolved = mergeWithPartnerTemplates(idbStored);
    } else {
      resolved = getMappedPartnerTemplates();
    }

    // Optional background backend catalog merge (if backend running)
    const remoteItems = await fetchBackendTemplatesOptional();
    if (remoteItems.length > 0) {
      const slugs = new Set(resolved.map((t) => t.slug));
      const newRemote = remoteItems.filter((r) => !slugs.has(r.slug));
      if (newRemote.length > 0) {
        resolved = [...resolved, ...newRemote];
      }
    }

    // Persist normalized snapshot immediately so refresh ALWAYS keeps exact state & "Perlu Tindakan"
    saveTemplatesToLocalStorageCache(resolved);
    persistTemplates(resolved);

    inMemoryTemplatesCache = resolved;
    isMemoryCacheInitialized = true;
    return resolved;
  })();

  return hydrationPromise;
}

export function DesignerTemplatesProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [templates, setTemplates] = useState<LocalDesignerTemplate[]>(() => {
    if (inMemoryTemplatesCache && inMemoryTemplatesCache.length > 0) {
      return inMemoryTemplatesCache;
    }
    return getMappedPartnerTemplates();
  });
  const [isInitialized, setIsInitialized] = useState(() => isMemoryCacheInitialized);
  const nextId = useRef(2000);

  const computeNextId = useCallback((items: LocalDesignerTemplate[]) => {
    const maxId = Math.max(
      ...items.map((t) => (typeof t.id === "number" ? t.id : 1000)),
      1999
    );
    nextId.current = maxId + 1;
  }, []);

  // Deduplicated one-time hydration on first mount + cross-tab/cross-role sync listener
  useEffect(() => {
    const syncFromLatestLocalCache = () => {
      const cached = loadTemplatesFromLocalStorageCache();
      if (!cached || cached.length === 0) return;

      setTemplates((prev) => {
        const prevMap = new Map(prev.map((item) => [item.id, item]));
        const cachedIds = new Set(cached.map((c) => c.id));
        const merged = cached.map((cachedItem) => {
          const existing = prevMap.get(cachedItem.id);
          if (!existing) return normalizeLoadedTemplate(cachedItem);
          const cachedTime = new Date(cachedItem.updated_at || 0).getTime();
          const existingTime = new Date(existing.updated_at || 0).getTime();
          if (cachedTime >= existingTime) {
            return normalizeLoadedTemplate({
              ...existing,
              ...cachedItem,
              combinedRawHtml:
                existing.combinedRawHtml ?? cachedItem.combinedRawHtml,
              initialCombinedRawHtml:
                existing.initialCombinedRawHtml ??
                cachedItem.initialCombinedRawHtml,
              combinedRawCss: existing.combinedRawCss ?? cachedItem.combinedRawCss,
              builderDocument:
                existing.builderDocument ?? cachedItem.builderDocument,
              photoOverrides: existing.photoOverrides ?? cachedItem.photoOverrides,
            });
          }
          return existing;
        });

        // Keep any newly added in-memory templates not yet in cache
        prev.forEach((p) => {
          if (!cachedIds.has(p.id)) {
            merged.unshift(p);
          }
        });

        inMemoryTemplatesCache = merged;
        return merged;
      });
    };

    const handleStorageEvent = (e: StorageEvent) => {
      if (!e.key || e.key === "inviteu_designer_templates_cache_v3") {
        syncFromLatestLocalCache();
      }
    };

    window.addEventListener(
      "inviteu_designer_templates_updated",
      syncFromLatestLocalCache
    );
    window.addEventListener("storage", handleStorageEvent);

    if (isMemoryCacheInitialized && inMemoryTemplatesCache) {
      syncFromLatestLocalCache();
      computeNextId(inMemoryTemplatesCache);
      return () => {
        window.removeEventListener(
          "inviteu_designer_templates_updated",
          syncFromLatestLocalCache
        );
        window.removeEventListener("storage", handleStorageEvent);
      };
    }

    let active = true;

    hydrateTemplatesOnce().then(async (resolved) => {
      if (!active) return;

      const withMedia = await Promise.all(
        resolved.map(async (item) => {
          if (
            item.backgroundMedia?.assetId &&
            (!item.backgroundMedia.url ||
              item.backgroundMedia.url.startsWith("blob:"))
          ) {
            const restoredUrl = await getAssetBlobUrlFromIndexedDB(
              item.backgroundMedia.assetId
            );
            if (restoredUrl) {
              return {
                ...item,
                backgroundMedia: {
                  ...item.backgroundMedia,
                  url: restoredUrl,
                },
              };
            }
          }
          return item;
        })
      );

      if (!active) return;
      inMemoryTemplatesCache = withMedia;
      setTemplates(withMedia);
      computeNextId(withMedia);
      setIsInitialized(true);
    });

    return () => {
      active = false;
      window.removeEventListener(
        "inviteu_designer_templates_updated",
        syncFromLatestLocalCache
      );
      window.removeEventListener("storage", handleStorageEvent);
    };
  }, [computeNextId]);

  // Immediate synchronous localStorage write + async IndexedDB persist on every mutation
  // Guarantees status changes ("Ditolak", "Menunggu Review", feedback, edits) NEVER vanish on reload!
  const mutateTemplates = useCallback(
    (updater: (current: LocalDesignerTemplate[]) => LocalDesignerTemplate[]) => {
      setTemplates((current) => {
        const next = updater(current);
        inMemoryTemplatesCache = next;
        saveTemplatesToLocalStorageCache(next);
        void persistTemplates(next);
        return next;
      });
    },
    []
  );

  const getTemplate = useCallback(
    (id: string) =>
      templates.find(
        (template) =>
          String(template.id) === id ||
          template.slug === id ||
          template.partnerSourceId === id
      ),
    [templates]
  );

  const saveTemplate = useCallback(
    (input: LocalTemplateUpdateInput) => {
      const requestedId = input.id ? Number(input.id) : NaN;
      const existing = templates.find((template) => template.id === requestedId);
      const savedId = existing?.id ?? nextId.current++;
      const updatedAt = new Date().toISOString();
      const saved: LocalDesignerTemplate = {
        id: savedId,
        category_id: existing?.category_id ?? 1,
        designer_id: existing?.designer_id ?? 1,
        partnerSourceId: input.partnerSourceId ?? existing?.partnerSourceId,
        partnerThemeSlug: input.partnerThemeSlug ?? existing?.partnerThemeSlug,
        name: sanitizeTemplateTitle(input.name),
        description: sanitizeTierCopy(input.description ?? existing?.description ?? ""),
        slug: input.slug,
        category_name: input.category_name ?? existing?.category_name ?? "Wedding",
        style: input.style ?? existing?.style ?? input.themeCategory ?? "Elegant",
        color: input.color ?? existing?.color ?? "",
        price: existing?.price ?? "0",
        themeCategory:
          input.themeCategory ?? existing?.themeCategory ?? input.style ?? "Elegant",
        packageTier: getTierLabel(input.packageTier ?? existing?.packageTier),
        themeId: input.themeId ?? existing?.themeId ?? "wedding",
        themeConfig: input.themeConfig ?? existing?.themeConfig ?? {},
        backgroundMedia:
          input.backgroundMedia !== undefined
            ? input.backgroundMedia
            : existing?.backgroundMedia,
        status: existing?.status || "draft",
        rejection_note: existing?.rejection_note ?? null,
        primaryColor: input.primaryColor || existing?.primaryColor || "#3D2516",
        secondaryColor: input.secondaryColor || existing?.secondaryColor || "#F5A638",
        thumbnail: input.thumbnail ?? existing?.thumbnail ?? "",
        thumbnail_file_id: existing?.thumbnail_file_id ?? null,
        builderDocument: existing?.builderDocument,
        version: input.version || existing?.version || "1.0.0",
        created_at: existing?.created_at || updatedAt,
        updated_at: updatedAt,
        sections:
          input.sections !== undefined ? input.sections : existing?.sections ?? [],
        site_custom_code_head:
          input.site_custom_code_head ?? existing?.site_custom_code_head,
        page_custom_code_head:
          input.page_custom_code_head ?? existing?.page_custom_code_head,
        page_custom_code_footer:
          input.page_custom_code_footer ?? existing?.page_custom_code_footer,
        combinedRawCss: input.combinedRawCss ?? existing?.combinedRawCss,
        combinedRawHtml: input.combinedRawHtml ?? existing?.combinedRawHtml,
        initialCombinedRawHtml:
          input.initialCombinedRawHtml ??
          existing?.initialCombinedRawHtml ??
          input.combinedRawHtml ??
          existing?.combinedRawHtml,
        editableFields: input.editableFields ?? existing?.editableFields,
        audioUrl:
          input.audioUrl !== undefined ? input.audioUrl : existing?.audioUrl,
        backgroundMusic:
          input.backgroundMusic !== undefined
            ? input.backgroundMusic
            : existing?.backgroundMusic,
        defaultSimulationData:
          input.defaultSimulationData !== undefined
            ? input.defaultSimulationData
            : existing?.defaultSimulationData,
        photoOverrides:
          input.photoOverrides !== undefined
            ? input.photoOverrides
            : existing?.photoOverrides,
        mapOverrides:
          input.mapOverrides !== undefined
            ? input.mapOverrides
            : existing?.mapOverrides,
      };

      mutateTemplates((current) =>
        existing
          ? current.map((template) =>
              template.id === existing.id ? saved : template
            )
          : [saved, ...current]
      );

      return savedId;
    },
    [templates, mutateTemplates]
  );

  const saveBuilderDraft = useCallback(
    (
      id: number,
      document: BuilderDocument,
      metadata: {
        name: string;
        slug: string;
        themeCategory: string;
        primaryColor: string;
        secondaryColor: string;
        description: string;
        category_name: string;
        packageTier?: string;
        status?: string;
        themeId?: string;
        themeConfig?: Record<string, unknown>;
      }
    ) => {
      mutateTemplates((current) =>
        current.map((template) =>
          template.id === id
            ? {
                ...template,
                name: sanitizeTemplateTitle(metadata.name),
                description: sanitizeTierCopy(metadata.description),
                slug: metadata.slug,
                category_name: metadata.category_name,
                themeCategory: metadata.themeCategory,
                style: metadata.themeCategory,
                primaryColor: metadata.primaryColor,
                secondaryColor: metadata.secondaryColor,
                packageTier: getTierLabel(
                  metadata.packageTier ?? template.packageTier
                ),
                themeId: metadata.themeId ?? template.themeId,
                themeConfig: metadata.themeConfig ?? template.themeConfig,
                builderDocument: document,
                updated_at: new Date().toISOString(),
                status: metadata.status ?? template.status,
              }
            : template
        )
      );
    },
    [mutateTemplates]
  );

  const createTemplate = useCallback(
    (input: NewLocalTemplateInput) => {
      const id = nextId.current++;
      const timestamp = new Date().toISOString();
      const slug = `${input.name
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "")}-${id}`;

      const template: LocalDesignerTemplate = {
        id,
        category_id: 1,
        designer_id: 1,
        name: sanitizeTemplateTitle(input.name || ""),
        description: sanitizeTierCopy(input.description || ""),
        slug,
        category_name: input.category || "Wedding",
        style: input.style || "Elegant",
        themeCategory: input.style || "Elegant",
        packageTier: getTierLabel(input.packageTier),
        themeId: input.themeId || "wedding",
        themeConfig: {},
        status: "draft",
        rejection_note: null,
        primaryColor: input.primaryColor || "#3D2516",
        secondaryColor: input.secondaryColor || "#F5A638",
        thumbnail: (input.thumbnail || "/templates/wedding/couple-main.jpg").trim(),
        version: "1.0.0",
        created_at: timestamp,
        updated_at: timestamp,
        sections: buildLightweightSectionsFromList(
          ["Cover", "Acara", "Penutup"],
          input.name.trim() || "BRIDE & GROOM",
          input.primaryColor || "#3D2516",
          input.thumbnail || "/templates/wedding/couple-main.jpg"
        ),
        builderDocument: createEmptyBuilderDocument(),
      };

      mutateTemplates((current) => [template, ...current]);
      return id;
    },
    [mutateTemplates]
  );

  const duplicateTemplate = useCallback(
    (id: number) => {
      const source = templates.find((template) => template.id === id);
      if (!source) return undefined;
      const duplicateId = nextId.current++;
      const timestamp = new Date().toISOString();

      const existingNames = templates.map((t) => t.name.toLowerCase());
      const baseCleanName = source.name
        .replace(/\s*\((?:Copy|Salinan)(?:\s+\d+)?\)$/i, "")
        .trim();
      let newName = `${baseCleanName} (Copy)`;
      let copyCounter = 2;
      while (existingNames.includes(newName.toLowerCase())) {
        newName = `${baseCleanName} (Copy ${copyCounter})`;
        copyCounter++;
      }

      const duplicate: LocalDesignerTemplate = {
        ...source,
        id: duplicateId,
        partnerSourceId: undefined,
        name: newName,
        slug: `${source.slug}-copy-${duplicateId}`,
        status: "draft",
        rejection_note: null,
        version: "1.0.0",
        created_at: timestamp,
        updated_at: timestamp,
        sections: source.sections.map((section) => ({
          ...section,
          settings: { ...section.settings },
          content: { ...section.content },
        })),
      };
      mutateTemplates((current) => [duplicate, ...current]);
      return duplicateId;
    },
    [templates, mutateTemplates]
  );

  const createRevision = useCallback(
    (id: number) => duplicateTemplate(id),
    [duplicateTemplate]
  );

  const submitForReview = useCallback(
    (id: number, note?: string) => {
      const timestamp = new Date().toISOString();
      let submittedTemplate: LocalDesignerTemplate | null = null;
      mutateTemplates((current) =>
        current.map((template) => {
          const st = normalizeDesignerStatus(template.status);
          if (template.id === id && (st === "draft" || st === "rejected")) {
            const historyEntry: SubmissionHistoryItem = {
              id: `sub-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
              date: timestamp,
              templateVersion: template.version || "1.0.0",
              previousStatus: st,
              currentStatus: "in_review",
              actor: "Desainer",
              note:
                note ||
                (st === "rejected"
                  ? "Diajukan ulang ke Admin setelah perbaikan berdasarkan feedback penolakan."
                  : "Diajukan untuk peninjauan Admin."),
            };

            const nextTemplate: LocalDesignerTemplate = {
              ...template,
              status: "in_review",
              rejection_note: null,
              updated_at: timestamp,
              submissionHistory: [historyEntry, ...(template.submissionHistory || [])],
            };
            submittedTemplate = nextTemplate;
            return nextTemplate;
          }
          return template;
        })
      );

      if (submittedTemplate) {
        submitDesignerTemplateToAdmin(submittedTemplate);
      }
    },
    [mutateTemplates]
  );

  /**
   * Alur perbaikan template berstatus Ditolak:
   * Upload ulang berkas JSON/ZIP & metadata terbaru -> perbarui template & opsional langsung submit ulang ke Admin.
   */
  const reuploadRejectedTemplate = useCallback(
    (
      targetId: number,
      updatedPayload: Partial<LocalDesignerTemplate>,
      submitImmediately = true
    ) => {
      const timestamp = new Date().toISOString();
      let resubmittedTemplate: LocalDesignerTemplate | null = null;
      mutateTemplates((current) =>
        current.map((template) => {
          if (template.id !== targetId) return template;
          const nextVersion = bumpSemver(template.version || "1.0.0", "patch");
          const nextStatus = submitImmediately ? "in_review" : "draft";

          const historyEntry: SubmissionHistoryItem = {
            id: `sub-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
            date: timestamp,
            templateVersion: nextVersion,
            previousStatus: template.status,
            currentStatus: nextStatus,
            actor: "Desainer",
            note: submitImmediately
              ? `Upload ulang (v${nextVersion}) dan diajukan ulang ke Admin berdasarkan feedback penolakan.`
              : `Upload ulang (v${nextVersion}) disimpan sebagai Draft.`,
          };

          const nextTemplate: LocalDesignerTemplate = {
            ...template,
            ...updatedPayload,
            id: template.id,
            name: sanitizeTemplateTitle(updatedPayload.name || template.name),
            description: sanitizeTierCopy(
              updatedPayload.description ?? template.description
            ),
            packageTier: getTierLabel(
              updatedPayload.packageTier ?? template.packageTier
            ),
            version: nextVersion,
            status: nextStatus,
            rejection_note: submitImmediately ? null : template.rejection_note,
            updated_at: timestamp,
            submissionHistory: [historyEntry, ...(template.submissionHistory || [])],
          };
          if (submitImmediately) {
            resubmittedTemplate = nextTemplate;
          }
          return nextTemplate;
        })
      );

      if (submitImmediately && resubmittedTemplate) {
        submitDesignerTemplateToAdmin(resubmittedTemplate, { isReupload: true });
      }
    },
    [mutateTemplates]
  );

  const simulateReviewAction = useCallback(
    (
      id: number,
      action: "approve" | "request_revision" | "reject" | "reset_draft",
      note?: string
    ) => {
      const timestamp = new Date().toISOString();
      mutateTemplates((current) =>
        current.map((template) => {
          if (template.id !== id) return template;

          let targetStatus = template.status;
          let actor: "Desainer" | "Kurator" | "Sistem" = "Kurator";
          let newRejectionNote = template.rejection_note;
          let actionNote = note || "";

          if (action === "approve") {
            targetStatus = "approved";
            newRejectionNote = null;
            actionNote = note || "Template disetujui dan dipublikasikan.";
          } else if (action === "reject" || action === "request_revision") {
            // Tidak ada status "revisi" berdiri sendiri — gunakan status Ditolak + feedback
            targetStatus = "rejected";
            newRejectionNote =
              note?.trim() ||
              "Perlu penyesuaian tampilan dan kelengkapan elemen sebelum diajukan ulang.";
            actionNote = newRejectionNote;
          } else if (action === "reset_draft") {
            targetStatus = "draft";
            actor = "Desainer";
            actionNote = note || "Dikembalikan ke Draft.";
          }

          const historyEntry: SubmissionHistoryItem = {
            id: `sub-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
            date: timestamp,
            templateVersion: template.version || "1.0.0",
            previousStatus: template.status,
            currentStatus: targetStatus,
            actor,
            note: actionNote,
          };

          return {
            ...template,
            status: targetStatus,
            rejection_note: newRejectionNote,
            updated_at: timestamp,
            submissionHistory: [historyEntry, ...(template.submissionHistory || [])],
          };
        })
      );
    },
    [mutateTemplates]
  );

  const createRevisedVersion = useCallback(
    (
      id: number,
      versionBump: "patch" | "minor" | "major" = "patch",
      changeNote?: string
    ): number | undefined => {
      const timestamp = new Date().toISOString();
      let targetId: number | undefined;

      mutateTemplates((current) =>
        current.map((template) => {
          if (template.id !== id) return template;
          targetId = template.id;
          const oldVersion = template.version || "1.0.0";
          const newVersion = bumpSemver(oldVersion, versionBump);

          return {
            ...template,
            version: newVersion,
            status: "draft",
            updated_at: timestamp,
            submissionHistory: [
              {
                id: `sub-${Date.now()}`,
                date: timestamp,
                templateVersion: newVersion,
                previousStatus: template.status,
                currentStatus: "draft",
                actor: "Desainer",
                note: changeNote || `Perbaikan v${newVersion} disiapkan.`,
              },
              ...(template.submissionHistory || []),
            ],
          };
        })
      );

      return targetId;
    },
    [mutateTemplates]
  );

  const saveVersionSnapshot = useCallback(
    (id: number, summary?: string) => {
      const timestamp = new Date().toISOString();
      mutateTemplates((current) =>
        current.map((template) => {
          if (template.id !== id) return template;
          return {
            ...template,
            updated_at: timestamp,
            versionHistory: [
              {
                version: template.version || "1.0.0",
                createdAt: timestamp,
                statusAtVersion: template.status,
                summary: summary || "Snapshot tersimpan",
                sectionCount: (template.sections || []).length,
                themeName: template.themeCategory || template.style || "Default",
                primaryColor: template.primaryColor,
                secondaryColor: template.secondaryColor,
              },
              ...(template.versionHistory || []),
            ],
          };
        })
      );
    },
    [mutateTemplates]
  );

  const rollbackToVersion = useCallback(
    (id: number, targetVersion: string) => {
      const timestamp = new Date().toISOString();
      mutateTemplates((current) =>
        current.map((template) => {
          if (template.id !== id) return template;
          const snapshot = template.versionHistory?.find(
            (v) => v.version === targetVersion
          );
          if (!snapshot || !snapshot.snapshotData) return template;
          const data = snapshot.snapshotData as Record<string, unknown>;
          return {
            ...template,
            status: "draft",
            sections: (data.sections as SectionConfig[]) || template.sections,
            primaryColor: (data.primaryColor as string) || template.primaryColor,
            secondaryColor:
              (data.secondaryColor as string) || template.secondaryColor,
            updated_at: timestamp,
          };
        })
      );
    },
    [mutateTemplates]
  );

  const deleteTemplate = useCallback(
    (id: number) => {
      mutateTemplates((current) =>
        current.filter(
          (template) =>
            template.id !== id ||
            ["in_review", "approved", "archived"].includes(
              normalizeDesignerStatus(template.status)
            )
        )
      );
    },
    [mutateTemplates]
  );

  const renameTemplate = useCallback(
    (id: number, newName: string) => {
      const trimmed = sanitizeTemplateTitle(newName);
      if (!trimmed) return;
      mutateTemplates((current) =>
        current.map((t) =>
          t.id === id
            ? {
                ...t,
                name: trimmed,
                updated_at: new Date().toISOString(),
              }
            : t
        )
      );
    },
    [mutateTemplates]
  );

  const importTemplate = useCallback(
    (templateInput: InviteUTemplateJSON | LocalDesignerTemplate): number => {
      if ("builderDocument" in templateInput && "slug" in templateInput) {
        const direct = normalizeLoadedTemplate(templateInput as LocalDesignerTemplate);
        mutateTemplates((current) => [
          direct,
          ...current.filter((t) => t.id !== direct.id),
        ]);
        if (normalizeDesignerStatus(direct.status) === "in_review") {
          submitDesignerTemplateToAdmin(direct);
        }
        return direct.id;
      }

      const templateJSON = templateInput as InviteUTemplateJSON;
      const id = nextId.current++;
      const timestamp = new Date().toISOString();
      const deserialized = deserializeFromTemplateJSON(templateJSON);
      const meta = templateJSON.metadata;

      const imported: LocalDesignerTemplate = {
        id,
        category_id: 1,
        designer_id: 1,
        name: sanitizeTemplateTitle(meta.name || `Template #${id}`),
        description: sanitizeTierCopy(meta.description || "Template undangan digital."),
        slug: `${(meta.slug || "template-import").replace(/[^a-z0-9]+/g, "-")}-${id}`,
        category_name: meta.category || "Wedding",
        style: templateJSON.theme?.themeId || "Elegant",
        themeCategory: templateJSON.theme?.themeId || "Elegant",
        status: "draft",
        packageTier: getTierLabel(meta.packageTier),
        themeId: templateJSON.theme?.themeId || "wedding",
        themeConfig:
          (templateJSON.theme?.themeConfig as Record<string, unknown>) || {},
        rejection_note: null,
        primaryColor: templateJSON.designTokens?.colors?.primary || "#3D2516",
        secondaryColor: templateJSON.designTokens?.colors?.secondary || "#F5A638",
        thumbnail: "/templates/wedding/couple-main.jpg",
        version: "1.0.0",
        created_at: timestamp,
        updated_at: timestamp,
        sections:
          (deserialized.document?.sections as unknown as SectionConfig[]) ||
          (templateJSON.sections as unknown as SectionConfig[]) ||
          [],
        builderDocument: deserialized.document,
        site_custom_code_head: (templateJSON as unknown as LocalDesignerTemplate)
          .site_custom_code_head,
        page_custom_code_head: (templateJSON as unknown as LocalDesignerTemplate)
          .page_custom_code_head,
        page_custom_code_footer: (templateJSON as unknown as LocalDesignerTemplate)
          .page_custom_code_footer,
        combinedRawCss: (templateJSON as unknown as LocalDesignerTemplate)
          .combinedRawCss,
        combinedRawHtml: (templateJSON as unknown as LocalDesignerTemplate)
          .combinedRawHtml,
        initialCombinedRawHtml: (templateJSON as unknown as LocalDesignerTemplate)
          .combinedRawHtml,
        editableFields: (templateJSON as unknown as LocalDesignerTemplate)
          .editableFields,
        audioUrl: (templateJSON as unknown as LocalDesignerTemplate).audioUrl,
        backgroundMusic: (templateJSON as unknown as LocalDesignerTemplate)
          .backgroundMusic,
        defaultSimulationData: (templateJSON as unknown as LocalDesignerTemplate)
          .defaultSimulationData,
      };

      mutateTemplates((current) => [imported, ...current]);
      return id;
    },
    [mutateTemplates]
  );

  const updateTemplateStatus = useCallback(
    (id: number, status: string, rejectionNote?: string | null) => {
      mutateTemplates((current) =>
        current.map((template) =>
          template.id === id
            ? {
                ...template,
                status: normalizeDesignerStatus(status),
                rejection_note:
                  rejectionNote !== undefined
                    ? rejectionNote
                    : template.rejection_note,
                updated_at: new Date().toISOString(),
              }
            : template
        )
      );
    },
    [mutateTemplates]
  );

  const exportTemplate = useCallback(
    (id: number) => {
      const target = templates.find((t) => t.id === id);
      if (!target) return;
      exportTemplateToJSON(target);
    },
    [templates]
  );

  const value = useMemo(
    () => ({
      templates,
      isInitialized,
      getTemplate,
      saveTemplate,
      saveBuilderDraft,
      createTemplate,
      duplicateTemplate,
      renameTemplate,
      createRevision,
      submitForReview,
      simulateReviewAction,
      createRevisedVersion,
      reuploadRejectedTemplate,
      saveVersionSnapshot,
      rollbackToVersion,
      updateTemplateStatus,
      deleteTemplate,
      importTemplate,
      exportTemplate,
    }),
    [
      templates,
      isInitialized,
      getTemplate,
      saveTemplate,
      saveBuilderDraft,
      createTemplate,
      duplicateTemplate,
      renameTemplate,
      createRevision,
      submitForReview,
      simulateReviewAction,
      createRevisedVersion,
      reuploadRejectedTemplate,
      saveVersionSnapshot,
      rollbackToVersion,
      updateTemplateStatus,
      deleteTemplate,
      importTemplate,
      exportTemplate,
    ]
  );

  return (
    <DesignerTemplatesContext.Provider value={value}>
      {children}
    </DesignerTemplatesContext.Provider>
  );
}

export function useDesignerTemplates(): DesignerTemplatesContextValue {
  const context = useContext(DesignerTemplatesContext);
  if (!context) {
    throw new Error(
      "useDesignerTemplates harus digunakan di dalam DesignerTemplatesProvider."
    );
  }
  return context;
}
