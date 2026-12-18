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
import { showAppToast } from "@/components/ui/GlobalToast";
import { ApiError } from "@/lib/api-client";
import {
  BackendTemplateCatalogItem,
  BackendTemplateColorPalette,
  BackendTemplateDetail,
  createTemplateApi,
  deleteTemplateApi,
  designerTierToBackendTier,
  fetchAllManageTemplates,
  fetchManageTemplateById,
  fetchTemplateCategories,
  importTemplateJsonApi,
  resolveBackendAssetUrl,
  submitTemplateForReviewApi,
  updateTemplateApi,
  uploadTemplateAssetApi,
  uploadTemplateThumbnailApi,
} from "@/lib/templates-api";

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
  photoTransforms?: Record<string, { x: number; y: number; scale: number; fit?: "cover" | "contain" }>;
  mapOverrides?: Record<string, string>;
  detectedWidgets?: string[];
  supportVideoGreeting?: boolean;
  colorPalette?: BackendTemplateColorPalette;
  sectionsCount?: number;
  backendDetailLoaded?: boolean;
  isSampleTemplate?: boolean;
}

export interface PersistImportedTemplateInput {
  targetId?: number | null;
  name: string;
  categoryName?: string;
  categoryId?: number;
  style: string;
  description: string;
  tier: string | number;
  color?: string;
  thumbnailDataUrl?: string | null;
  bgImageFile?: File | null;
  bgVideoFile?: File | null;
  attachedAssetFiles?: Array<{ file: File; originalUrls: string[] }>;
  rawJsonFile?: File | null;
  rawJsonText?: string | null;
  mode: "draft" | "submit";
}

interface DesignerTemplatesContextValue {
  templates: LocalDesignerTemplate[];
  isInitialized: boolean;
  refreshTemplates: () => Promise<void>;
  loadTemplateDetail: (id: number) => Promise<LocalDesignerTemplate | null>;
  persistImportedTemplateToDb: (
    input: PersistImportedTemplateInput
  ) => Promise<LocalDesignerTemplate>;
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
      | "photoTransforms"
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
    status: "approved",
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
    rejection_note: null,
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
    backendDetailLoaded: true,
    isSampleTemplate: true,
  };
}

let cachedPartnerTemplates: LocalDesignerTemplate[] | null = null;

export function getSampleDesignerTemplates(): LocalDesignerTemplate[] {
  if (!cachedPartnerTemplates) {
    cachedPartnerTemplates = PARTNER_TEMPLATES.map(mapPartnerTemplateToDesigner);
  }
  return cachedPartnerTemplates;
}

function getMappedPartnerTemplates(): LocalDesignerTemplate[] {
  return getSampleDesignerTemplates();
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

function extractFirstHexFromColor(colorStr?: string | null): string | null {
  if (!colorStr) return null;
  const match = colorStr.match(/#[0-9a-fA-F]{6}\b/);
  return match ? match[0].toLowerCase() : null;
}

function extractSecondHexFromColor(colorStr?: string | null): string | null {
  if (!colorStr) return null;
  const matches = colorStr.match(/#[0-9a-fA-F]{6}\b/g);
  return matches && matches.length > 1 ? matches[1].toLowerCase() : null;
}

export function mapBackendTemplateToDesigner(
  row: BackendTemplateCatalogItem,
  existingLoaded?: LocalDesignerTemplate
): LocalDesignerTemplate {
  const slug = String(row.slug || `template-${row.id}`);
  const now = new Date().toISOString();
  const normalizedStatus = normalizeDesignerStatus(row.status || "draft");
  const styleVal = row.style || existingLoaded?.style || "Minimalist";

  const palette = row.color_palette || existingLoaded?.colorPalette || undefined;
  const primaryColor =
    palette?.primary ||
    palette?.swatches?.[0] ||
    extractFirstHexFromColor(row.color) ||
    existingLoaded?.primaryColor ||
    "#3D2516";
  const secondaryColor =
    palette?.secondary ||
    palette?.swatches?.[1] ||
    extractSecondHexFromColor(row.color) ||
    existingLoaded?.secondaryColor ||
    "#F5A638";

  const keepLoadedDetail =
    Boolean(existingLoaded?.backendDetailLoaded) && existingLoaded?.id === Number(row.id);

  return {
    id: Number(row.id),
    category_id: Number(row.category?.id) || existingLoaded?.category_id || 1,
    designer_id: Number(row.designer_id) || existingLoaded?.designer_id || 1,
    name: String(row.name || "Template"),
    description: String(row.description ?? ""),
    slug,
    category_name: String(row.category?.name || "Wedding"),
    style: styleVal,
    color: String(row.color ?? ""),
    price: String(row.price || "0"),
    themeCategory: styleVal,
    status: normalizedStatus,
    packageTier: getTierLabel(row.tier ?? 1),
    themeId: slug,
    themeConfig: keepLoadedDetail
      ? existingLoaded?.themeConfig
      : {
        colorPalette: {
          primary: primaryColor,
          secondary: secondaryColor,
          accent: palette?.swatches?.[2] || "#C5A880",
          background: palette?.swatches?.[3] || "#FAF8F5",
        },
      },
    rejection_note:
      typeof row.rejection_note === "string" && row.rejection_note.trim()
        ? row.rejection_note
        : null,
    primaryColor,
    secondaryColor,
    thumbnail:
      resolveBackendAssetUrl(row.thumbnail_url) ||
      (keepLoadedDetail ? existingLoaded?.thumbnail : "") ||
      "",
    thumbnail_file_id:
      typeof row.thumbnail_file_id === "number" ? row.thumbnail_file_id : null,
    backgroundMedia: keepLoadedDetail ? existingLoaded?.backgroundMedia : undefined,
    builderDocument: keepLoadedDetail ? existingLoaded?.builderDocument : undefined,
    version: "1.0.0",
    submissionHistory: keepLoadedDetail ? existingLoaded?.submissionHistory : undefined,
    versionHistory: keepLoadedDetail ? existingLoaded?.versionHistory : undefined,
    created_at: row.created_at || existingLoaded?.created_at || now,
    updated_at: row.updated_at || existingLoaded?.updated_at || now,
    sections: keepLoadedDetail ? existingLoaded?.sections || [] : [],
    site_custom_code_head: keepLoadedDetail
      ? existingLoaded?.site_custom_code_head
      : undefined,
    page_custom_code_head: keepLoadedDetail
      ? existingLoaded?.page_custom_code_head
      : undefined,
    page_custom_code_footer: keepLoadedDetail
      ? existingLoaded?.page_custom_code_footer
      : undefined,
    combinedRawCss: keepLoadedDetail ? existingLoaded?.combinedRawCss : undefined,
    combinedRawHtml: keepLoadedDetail ? existingLoaded?.combinedRawHtml : undefined,
    initialCombinedRawHtml: keepLoadedDetail
      ? existingLoaded?.initialCombinedRawHtml
      : undefined,
    editableFields: keepLoadedDetail ? existingLoaded?.editableFields : undefined,
    audioUrl: keepLoadedDetail ? existingLoaded?.audioUrl : undefined,
    backgroundMusic: keepLoadedDetail ? existingLoaded?.backgroundMusic : undefined,
    defaultSimulationData: keepLoadedDetail
      ? existingLoaded?.defaultSimulationData
      : undefined,
    photoOverrides: keepLoadedDetail ? existingLoaded?.photoOverrides : undefined,
    photoTransforms: keepLoadedDetail ? existingLoaded?.photoTransforms : undefined,
    mapOverrides: keepLoadedDetail ? existingLoaded?.mapOverrides : undefined,
    detectedWidgets: Array.isArray(row.detected_widgets)
      ? row.detected_widgets
      : existingLoaded?.detectedWidgets || [],
    supportVideoGreeting: Boolean(
      row.support_video_greeting ?? existingLoaded?.supportVideoGreeting ?? false
    ),
    colorPalette: palette,
    sectionsCount:
      typeof row.sections_count === "number"
        ? row.sections_count
        : keepLoadedDetail
          ? existingLoaded?.sections?.length ?? 0
          : 0,
    backendDetailLoaded: keepLoadedDetail,
  };
}

/**
 * Konversi detail template lengkap dari PostgreSQL (GET /api/v1/templates/manage/:id)
 * menjadi objek LocalDesignerTemplate siap render di UnifiedTemplatePreview.
 */
export function mapBackendDetailToDesigner(
  detail: BackendTemplateDetail
): LocalDesignerTemplate {
  const base = mapBackendTemplateToDesigner(detail);
  const dbSections = Array.isArray(detail.sections) ? detail.sections : [];

  const htmlParts: string[] = [];
  const cssParts: string[] = [];
  let siteCustomCodeHead = "";
  let pageCustomCodeHead = "";
  let pageCustomCodeFooter = "";
  let extractedThemeConfig: Record<string, unknown> | undefined;
  let supportVideo = Boolean(detail.support_video_greeting);
  let combinedRawHtmlOverride = "";
  let savedSimulationOverrides: Record<string, string> = {};
  let savedPhotoOverrides: Record<string, string> = {};
  let savedPhotoTransforms: Record<
    string,
    { x: number; y: number; scale: number; fit?: "cover" | "contain" }
  > = {};
  let savedMapOverrides: Record<string, string> = {};

  const editableFields: EditableFieldDefinition[] = [];
  const defaultSimulationData: Record<string, string> = {};
  const mappedSections: SectionConfig[] = [];

  for (const dbSec of dbSections) {
    const rawSettings = (dbSec.settings || {}) as Record<string, unknown>;

    if (!siteCustomCodeHead && typeof rawSettings.site_custom_code_head === "string") {
      siteCustomCodeHead = rawSettings.site_custom_code_head;
    }
    if (!pageCustomCodeHead && typeof rawSettings.page_custom_code_head === "string") {
      pageCustomCodeHead = rawSettings.page_custom_code_head;
    }
    if (!pageCustomCodeFooter && typeof rawSettings.page_custom_code_footer === "string") {
      pageCustomCodeFooter = rawSettings.page_custom_code_footer;
    }
    if (
      !combinedRawHtmlOverride &&
      typeof rawSettings.combined_raw_html_override === "string" &&
      rawSettings.combined_raw_html_override.trim()
    ) {
      combinedRawHtmlOverride = rawSettings.combined_raw_html_override;
    }
    if (
      rawSettings.editor_overrides &&
      typeof rawSettings.editor_overrides === "object"
    ) {
      const eo = rawSettings.editor_overrides as Record<string, unknown>;
      if (eo.simulation_data && typeof eo.simulation_data === "object") {
        savedSimulationOverrides = {
          ...savedSimulationOverrides,
          ...(eo.simulation_data as Record<string, string>),
        };
      }
      if (eo.photo_overrides && typeof eo.photo_overrides === "object") {
        savedPhotoOverrides = {
          ...savedPhotoOverrides,
          ...(eo.photo_overrides as Record<string, string>),
        };
      }
      if (eo.photo_transforms && typeof eo.photo_transforms === "object") {
        const rawTransforms = eo.photo_transforms as Record<string, unknown>;
        for (const [k, v] of Object.entries(rawTransforms)) {
          if (v && typeof v === "object") {
            const obj = v as Record<string, unknown>;
            const x = typeof obj.x === "number" && Number.isFinite(obj.x) ? obj.x : 50;
            const y = typeof obj.y === "number" && Number.isFinite(obj.y) ? obj.y : 50;
            const scale =
              typeof obj.scale === "number" && Number.isFinite(obj.scale) ? obj.scale : 1;
            const fit = obj.fit === "contain" ? "contain" : "cover";
            savedPhotoTransforms[k] = { x, y, scale, fit };
          }
        }
      }
      if (eo.map_overrides && typeof eo.map_overrides === "object") {
        savedMapOverrides = {
          ...savedMapOverrides,
          ...(eo.map_overrides as Record<string, string>),
        };
      }
    }
    if (
      !extractedThemeConfig &&
      rawSettings.theme_config &&
      typeof rawSettings.theme_config === "object"
    ) {
      extractedThemeConfig = rawSettings.theme_config as Record<string, unknown>;
    }
    if (rawSettings.support_video_greeting === true) {
      supportVideo = true;
    }

    const renderedOrRawHtml =
      (typeof rawSettings.raw_html === "string" && rawSettings.raw_html.trim()) ||
      (typeof rawSettings.rendered_html === "string" && rawSettings.rendered_html.trim()) ||
      "";
    const rawCss =
      typeof rawSettings.raw_css === "string" ? rawSettings.raw_css : "";
    const rawJs = typeof rawSettings.raw_js === "string" ? rawSettings.raw_js : "";

    if (renderedOrRawHtml) {
      const secMeta = `${dbSec.type || ""} ${dbSec.name || ""}`.toLowerCase();
      let normSec = "";
      if (secMeta.includes("hero") || secMeta.includes("cover") || secMeta.includes("sampul")) normSec = "cover";
      else if (secMeta.includes("salam") || secMeta.includes("opening") || secMeta.includes("pembuka") || secMeta.includes("quote")) normSec = "opening";
      else if (secMeta.includes("mempelai") || secMeta.includes("couple") || secMeta.includes("pengantin")) normSec = "couple";
      else if (secMeta.includes("waktu") || secMeta.includes("tempat") || secMeta.includes("acara") || secMeta.includes("event") || secMeta.includes("resepsi") || secMeta.includes("akad")) normSec = "event";
      else if (secMeta.includes("countdown") || secMeta.includes("hitung") || secMeta.includes("menuju")) normSec = "countdown";
      else if (secMeta.includes("story") || secMeta.includes("kisah") || secMeta.includes("cerita")) normSec = "story";
      else if (secMeta.includes("galeri") || secMeta.includes("gallery")) normSec = "gallery";
      else if (secMeta.includes("rsvp") || secMeta.includes("ucapan") || secMeta.includes("konfirmasi")) normSec = "rsvp";
      else if (secMeta.includes("hadiah") || secMeta.includes("gift") || secMeta.includes("amplop")) normSec = "gift";
      else if (secMeta.includes("penutup") || secMeta.includes("closing") || secMeta.includes("footer")) normSec = "closing";

      htmlParts.push(
        normSec ? `<!-- inviteu-section:${normSec} -->\n${renderedOrRawHtml}` : renderedOrRawHtml
      );
    }
    if (rawCss.trim()) {
      cssParts.push(rawCss);
    }

    // Extract editable fields from template_fields rows in PostgreSQL
    if (Array.isArray(dbSec.fields)) {
      for (const fld of dbSec.fields) {
        editableFields.push({
          block_key: dbSec.type || `section_${dbSec.id}`,
          field_key: fld.field_key,
          label: fld.label || fld.field_key,
        });
      }
    }

    // Reconstruct SectionConfig for both InviteU Structured JSON and Elementor JSON
    const structuredSec =
      rawSettings.section_config && typeof rawSettings.section_config === "object"
        ? (rawSettings.section_config as Record<string, unknown>)
        : null;

    if (structuredSec) {
      mappedSections.push({
        ...(structuredSec as unknown as SectionConfig),
        id: String(structuredSec.id || `sec-${dbSec.id}`),
        name: String(structuredSec.name || dbSec.name),
        type: (structuredSec.type || dbSec.type || "cover") as SectionConfig["type"],
        sortOrder:
          typeof structuredSec.sortOrder === "number"
            ? structuredSec.sortOrder
            : dbSec.sort_order,
        visible: structuredSec.visible !== false,
        settings: {
          ...((structuredSec.settings as Record<string, unknown>) || {}),
          ...(renderedOrRawHtml ? { raw_html: renderedOrRawHtml } : {}),
          ...(rawCss ? { raw_css: rawCss } : {}),
        },
        content: (structuredSec.content as Record<string, unknown>) || {},
      } as SectionConfig);
    } else {
      mappedSections.push({
        id: `sec-${dbSec.id}`,
        name: dbSec.name,
        type: (dbSec.type || "cover") as SectionConfig["type"],
        sortOrder: dbSec.sort_order,
        visible: true,
        settings: {
          ...rawSettings,
          raw_html: renderedOrRawHtml,
          raw_css: rawCss,
          raw_js: rawJs,
        } as SectionConfig["settings"],
        content: {
          title: dbSec.name,
        },
      });
    }
  }

  const initialCombinedRawHtml = htmlParts.join("\n");

  // Detect legacy collision corruption in combined_raw_html_override (where colliding per-section
  // text_1..text_6 keys from template_fields overwrote hero/cover with gift/bank text)
  const isOverrideCorruptedByCollision = (() => {
    if (!combinedRawHtmlOverride || !initialCombinedRawHtml) return false;
    const overrideFirstMatch = combinedRawHtmlOverride.match(/<section\b[\s\S]*?<\/section>/i);
    const cleanFirstMatch = initialCombinedRawHtml.match(/<section\b[\s\S]*?<\/section>/i);
    const overrideFirstSection = overrideFirstMatch ? overrideFirstMatch[0] : combinedRawHtmlOverride.slice(0, 6500);
    const cleanFirstSection = cleanFirstMatch ? cleanFirstMatch[0] : initialCombinedRawHtml.slice(0, 6500);
    const hasGiftInjectedIntoHero =
      /data-text-slot=["']text_1["'][^>]*>\s*HADIAH PERNIKAHAN\s*</i.test(overrideFirstSection) &&
      !/HADIAH PERNIKAHAN/i.test(cleanFirstSection);
    const hasBankInjectedIntoHero =
      /data-text-slot=["']text_3["'][^>]*>\s*BANK NAMA\s*</i.test(overrideFirstSection) &&
      !/BANK NAMA/i.test(cleanFirstSection);
    return hasGiftInjectedIntoHero || hasBankInjectedIntoHero;
  })();

  const combinedRawHtml =
    (isOverrideCorruptedByCollision ? "" : combinedRawHtmlOverride) ||
    initialCombinedRawHtml;
  const combinedRawCss = cssParts.join("\n");

  // Only populate defaultSimulationData from dbSec.fields when keys do NOT collide across sections
  // AND (either template has no raw_html OR raw_html actually uses explicit data-field="..." bindings)
  const fieldKeyCounts = new Map<string, number>();
  for (const dbSec of dbSections) {
    if (!Array.isArray(dbSec.fields)) continue;
    for (const fld of dbSec.fields) {
      if (fld.field_key) {
        fieldKeyCounts.set(fld.field_key, (fieldKeyCounts.get(fld.field_key) || 0) + 1);
      }
    }
  }
  const hasExplicitDataFields = combinedRawHtml.includes("data-field=");
  if (!combinedRawHtml || hasExplicitDataFields) {
    for (const dbSec of dbSections) {
      if (!Array.isArray(dbSec.fields)) continue;
      for (const fld of dbSec.fields) {
        if (
          fld.field_key &&
          (fieldKeyCounts.get(fld.field_key) || 0) === 1 &&
          fld.default_value !== null &&
          fld.default_value !== undefined
        ) {
          defaultSimulationData[fld.field_key] = fld.default_value;
        }
      }
    }
  }

  // Rehydrate media assets from PostgreSQL template_assets + storage_files
  let resolvedThumbnail = base.thumbnail;
  let resolvedAudioUrl: string | undefined;
  let resolvedBackgroundMusic:
    | { title?: string; url?: string; size?: number }
    | undefined;
  let resolvedBackgroundMedia: TemplateBackgroundMedia | undefined;
  const assetPhotoOverrides: Record<string, string> = { ...savedPhotoOverrides };

  if (Array.isArray(detail.assets)) {
    for (const asset of detail.assets) {
      const fullUrl = resolveBackendAssetUrl(asset.url);
      if (!fullUrl) continue;
      if (asset.asset_type === "thumbnail" && !resolvedThumbnail) {
        resolvedThumbnail = fullUrl;
      } else if (asset.asset_type === "audio") {
        resolvedAudioUrl = fullUrl;
        resolvedBackgroundMusic = {
          title: asset.original_name || "Musik Latar",
          url: fullUrl,
          size: typeof asset.size === "number" ? asset.size : 0,
        };
      } else if (asset.asset_type === "background_video") {
        resolvedBackgroundMedia = {
          type: "video",
          assetId: String(asset.id),
          url: fullUrl,
          fileName: asset.original_name || "Background Video",
          fileSize: typeof asset.size === "number" ? asset.size : undefined,
          mimeType: asset.mime_type || "video/mp4",
        };
      } else if (asset.asset_type === "background_image" && !resolvedBackgroundMedia) {
        resolvedBackgroundMedia = {
          type: "image",
          assetId: String(asset.id),
          url: fullUrl,
          fileName: asset.original_name || "Background Foto",
          fileSize: typeof asset.size === "number" ? asset.size : undefined,
          mimeType: asset.mime_type || "image/jpeg",
        };
      } else if (asset.asset_type === "photo" && asset.asset_key) {
        assetPhotoOverrides[asset.asset_key] = fullUrl;
      }
    }
  }

  const mergedSimulationData = {
    ...defaultSimulationData,
    ...savedSimulationOverrides,
  };

  return {
    ...base,
    thumbnail: resolvedThumbnail,
    backgroundMedia: resolvedBackgroundMedia,
    audioUrl: resolvedAudioUrl,
    backgroundMusic: resolvedBackgroundMusic,
    themeConfig: extractedThemeConfig || base.themeConfig,
    supportVideoGreeting: supportVideo,
    sections: mappedSections,
    sectionsCount: dbSections.length,
    builderDocument: {
      sections: mappedSections as unknown as BuilderDocument["sections"],
    },
    combinedRawHtml: combinedRawHtml || undefined,
    initialCombinedRawHtml: initialCombinedRawHtml || undefined,
    combinedRawCss: combinedRawCss || undefined,
    site_custom_code_head: siteCustomCodeHead || undefined,
    page_custom_code_head: pageCustomCodeHead || undefined,
    page_custom_code_footer: pageCustomCodeFooter || undefined,
    editableFields,
    defaultSimulationData:
      Object.keys(mergedSimulationData).length > 0
        ? mergedSimulationData
        : undefined,
    photoOverrides:
      Object.keys(assetPhotoOverrides).length > 0
        ? assetPhotoOverrides
        : undefined,
    photoTransforms:
      Object.keys(savedPhotoTransforms).length > 0
        ? savedPhotoTransforms
        : undefined,
    mapOverrides:
      Object.keys(savedMapOverrides).length > 0
        ? savedMapOverrides
        : undefined,
    backendDetailLoaded: true,
  };
}

// Gabungkan template dari backend Golang (PostgreSQL) + template sample bawaan sementara (tanpa duplikat)
function mergeDbWithSampleTemplates(
  dbItems: LocalDesignerTemplate[]
): LocalDesignerTemplate[] {
  const seenSlugs = new Set<string>();
  const seenNames = new Set<string>();
  const result: LocalDesignerTemplate[] = [];

  for (const item of dbItems) {
    const s = String(item.slug || "").trim().toLowerCase();
    const n = String(item.name || "").trim().toLowerCase();
    if (s) seenSlugs.add(s);
    if (n) seenNames.add(n);
    result.push(item);
  }

  for (const sample of getSampleDesignerTemplates()) {
    const s = String(sample.slug || sample.partnerSourceId || "").trim().toLowerCase();
    const n = String(sample.name || "").trim().toLowerCase();
    if ((s && seenSlugs.has(s)) || (n && seenNames.has(n))) continue;
    if (s) seenSlugs.add(s);
    if (n) seenNames.add(n);
    result.push(sample);
  }

  return result;
}

async function fetchBackendTemplatesFromApi(): Promise<LocalDesignerTemplate[]> {
  if (typeof window === "undefined") return [];
  const remoteRows = await fetchAllManageTemplates();
  const previousLoaded = inMemoryTemplatesCache || [];

  const dbMapped = remoteRows.map((row) => {
    const existingLoaded = previousLoaded.find((item) => item.id === row.id);
    return mapBackendTemplateToDesigner(row, existingLoaded);
  });

  return mergeDbWithSampleTemplates(dbMapped);
}

// Runtime module-level singleton cache (survives route transitions with zero re-reads)
let inMemoryTemplatesCache: LocalDesignerTemplate[] | null = null;
let isMemoryCacheInitialized = false;
let hydrationPromise: Promise<LocalDesignerTemplate[]> | null = null;

async function hydrateTemplatesOnce(force = false): Promise<LocalDesignerTemplate[]> {
  if (!force && isMemoryCacheInitialized && inMemoryTemplatesCache) {
    return inMemoryTemplatesCache;
  }
  if (!force && hydrationPromise) {
    return hydrationPromise;
  }

  hydrationPromise = (async () => {
    let resolved: LocalDesignerTemplate[] = [];
    try {
      resolved = await fetchBackendTemplatesFromApi();
    } catch (err) {
      showAppToast({
        title: "Gagal memuat katalog template",
        subtitle: err instanceof ApiError ? err.message : undefined,
        variant: "danger",
      });
      resolved = getSampleDesignerTemplates();
    }

    inMemoryTemplatesCache = resolved;
    isMemoryCacheInitialized = true;
    hydrationPromise = null;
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
    return [];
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

  const restoreMediaAndCommit = useCallback(
    async (resolved: LocalDesignerTemplate[]) => {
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

      inMemoryTemplatesCache = withMedia;
      setTemplates(withMedia);
      computeNextId(withMedia);
      setIsInitialized(true);
    },
    [computeNextId]
  );

  const refreshTemplates = useCallback(async () => {
    const resolved = await hydrateTemplatesOnce(true);
    await restoreMediaAndCommit(resolved);
  }, [restoreMediaAndCommit]);

  const loadTemplateDetail = useCallback(
    async (id: number): Promise<LocalDesignerTemplate | null> => {
      const sampleMatch = getSampleDesignerTemplates().find((s) => s.id === id);
      if (sampleMatch) {
        return sampleMatch;
      }
      try {
        const detail = await fetchManageTemplateById(id);
        const mapped = mapBackendDetailToDesigner(detail);
        setTemplates((current) => {
          const exists = current.some((t) => t.id === mapped.id);
          const next = exists
            ? current.map((t) => (t.id === mapped.id ? mapped : t))
            : [mapped, ...current];
          inMemoryTemplatesCache = next;
          return next;
        });
        return mapped;
      } catch {
        return null;
      }
    },
    []
  );

  const persistImportedTemplateToDb = useCallback(
    async (input: PersistImportedTemplateInput): Promise<LocalDesignerTemplate> => {
      let resolvedCategoryId = input.categoryId;
      if (!resolvedCategoryId || resolvedCategoryId <= 0) {
        const categories = await fetchTemplateCategories().catch(() => []);
        const wanted = (input.categoryName || "").trim().toLowerCase();
        const match = categories.find(
          (c) =>
            c.name.toLowerCase() === wanted || c.slug.toLowerCase() === wanted
        );
        resolvedCategoryId = match?.id || categories[0]?.id || 1;
      }

      const tierNum = designerTierToBackendTier(input.tier) || 1;
      let templateId = input.targetId && input.targetId > 0 ? input.targetId : 0;
      let createdFresh = false;

      if (templateId > 0) {
        await updateTemplateApi(templateId, {
          name: input.name.trim(),
          category_id: resolvedCategoryId,
          description: input.description.trim() || null,
          style: input.style.trim() || null,
          tier: tierNum,
        });
      } else {
        const created = await createTemplateApi({
          name: input.name.trim(),
          category_id: resolvedCategoryId,
          description: input.description.trim() || null,
          style: input.style.trim() || null,
          color: input.color?.trim() || null,
          tier: tierNum,
        });
        templateId = Number(created.id);
        createdFresh = true;
      }

      try {
        if (input.thumbnailDataUrl && input.thumbnailDataUrl.trim()) {
          await uploadTemplateThumbnailApi(templateId, input.thumbnailDataUrl.trim());
        }

        if (input.bgVideoFile) {
          await uploadTemplateAssetApi(templateId, input.bgVideoFile, {
            assetType: "background_video",
            assetKey: "bg_media",
          });
        } else if (input.bgImageFile) {
          await uploadTemplateAssetApi(templateId, input.bgImageFile, {
            assetType: "background_image",
            assetKey: "bg_media",
          });
        }

        // Upload any attached local replacement assets to storage_files + template_assets
        // and rewrite broken local WordPress URLs (e.g. inviteu.local/*.webp) to real backend URLs!
        let jsonToImport = input.rawJsonText || "";
        if (
          input.attachedAssetFiles &&
          input.attachedAssetFiles.length > 0 &&
          jsonToImport.trim()
        ) {
          for (let i = 0; i < input.attachedAssetFiles.length; i++) {
            const entry = input.attachedAssetFiles[i];
            const uploaded = await uploadTemplateAssetApi(templateId, entry.file, {
              assetType: "photo",
              assetKey: `imported_asset_${i + 1}`,
            });
            const permanentUrl = resolveBackendAssetUrl(uploaded.url);
            if (permanentUrl) {
              for (const origUrl of entry.originalUrls) {
                const escaped = origUrl.replace(/\\/g, "\\\\").replace(/\//g, "\\/");
                jsonToImport = jsonToImport.replaceAll(origUrl, permanentUrl);
                if (escaped !== origUrl) {
                  jsonToImport = jsonToImport.replaceAll(escaped, permanentUrl);
                }
              }
            }
          }
        }

        if (jsonToImport.trim()) {
          const fileName = input.rawJsonFile?.name || `${input.name.trim() || "template"}.json`;
          await importTemplateJsonApi(templateId, jsonToImport, fileName);
        } else if (input.rawJsonFile) {
          await importTemplateJsonApi(templateId, input.rawJsonFile);
        }

        if (input.mode === "submit") {
          await submitTemplateForReviewApi(templateId);
        }
      } catch (err) {
        if (createdFresh && templateId > 0) {
          await deleteTemplateApi(templateId).catch(() => { });
        }
        throw err;
      }

      const freshDetail = await loadTemplateDetail(templateId);
      await refreshTemplates();
      if (freshDetail) {
        return freshDetail;
      }
      const fallbackDetail = await fetchManageTemplateById(templateId);
      return mapBackendDetailToDesigner(fallbackDetail);
    },
    [loadTemplateDetail, refreshTemplates]
  );

  // Deduplicated one-time hydration from backend API on first mount
  useEffect(() => {
    if (isMemoryCacheInitialized && inMemoryTemplatesCache) {
      setTemplates(inMemoryTemplatesCache);
      computeNextId(inMemoryTemplatesCache);
      setIsInitialized(true);
      return;
    }

    let active = true;

    hydrateTemplatesOnce().then(async (resolved) => {
      if (!active) return;
      await restoreMediaAndCommit(resolved);
    });

    return () => {
      active = false;
    };
  }, [computeNextId, restoreMediaAndCommit]);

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
      refreshTemplates,
      loadTemplateDetail,
      persistImportedTemplateToDb,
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
      refreshTemplates,
      loadTemplateDetail,
      persistImportedTemplateToDb,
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
