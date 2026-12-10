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
  BackendTemplateCategory,
  DesignerApiError,
  DesignerUserProfile,
  buildElementorJsonForBackendImport,
  createTemplateOnBackend,
  deleteTemplateOnBackend,
  exportTemplateJsonFromBackend,
  extractContentPatchFromBackendSections,
  fetchAllPublishedTemplates,
  fetchCurrentDesignerProfile,
  fetchTemplateCategories,
  fetchTemplateDetailById,
  fetchTemplateStyles,
  getStoredAuthToken,
  getStoredAuthUser,
  importTemplateJsonOnBackend,
  isElementorBackendJson,
  mapBackendCatalogItemToDesignerTemplate,
  mapBackendDetailToDesignerTemplate,
  mapBackendWriteResponseToDesignerTemplate,
  mapElementorExportDocToTemplatePatch,
  redirectToDesignerLogin,
  resolveTierNumberForBackend,
  updateCurrentDesignerProfile,
  updateTemplateOnBackend,
} from "@/lib/designer-api-client";
import {
  getTierLabel,
  sanitizeTemplateTitle,
  sanitizeTierCopy,
} from "./utils/tierUtils";
import { normalizeDesignerStatus } from "./components/DesignerStatusTag";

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
 * Model Template Designer Workspace yang tersinkron dengan backend-golang (`templates`, `template_sections`, `template_fields`).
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
  backendSynced?: boolean;
  backendStatus?: string;
  backendSectionsLoaded?: boolean;
}

export interface ImportTemplateOptions {
  rawJsonFile?: File | null;
  rawJsonText?: string | null;
  mode?: "draft" | "submit";
}

export interface SaveTemplateOptions {
  syncContentToBackend?: boolean;
  rawHtmlOverride?: string;
}

interface DesignerTemplatesContextValue {
  templates: LocalDesignerTemplate[];
  categories: BackendTemplateCategory[];
  styles: string[];
  designerProfile: DesignerUserProfile | null;
  isInitialized: boolean;
  isProfileLoading: boolean;
  isRefreshing: boolean;
  apiError: string | null;
  refreshWorkspace: () => Promise<void>;
  refreshProfile: () => Promise<DesignerUserProfile | null>;
  updateProfile: (payload: {
    name?: string;
    phone?: string;
  }) => Promise<DesignerUserProfile>;
  fetchTemplateDetail: (id: string | number) => Promise<LocalDesignerTemplate | null>;
  getTemplate: (id: string) => LocalDesignerTemplate | undefined;
  saveTemplate: (
    template: LocalTemplateUpdateInput,
    options?: SaveTemplateOptions
  ) => Promise<number>;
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
  ) => Promise<void>;
  createTemplate: (template: NewLocalTemplateInput) => Promise<number>;
  duplicateTemplate: (id: number) => Promise<number | undefined>;
  renameTemplate: (id: number, newName: string) => Promise<void>;
  createRevision: (id: number) => Promise<number | undefined>;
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
    submitImmediately?: boolean,
    options?: ImportTemplateOptions
  ) => Promise<LocalDesignerTemplate | null>;
  saveVersionSnapshot: (id: number, summary?: string) => void;
  rollbackToVersion: (id: number, targetVersion: string) => void;
  updateTemplateStatus: (
    id: number,
    status: string,
    rejectionNote?: string | null
  ) => void;
  deleteTemplate: (id: number) => Promise<void>;
  importTemplate: (
    templateInput: InviteUTemplateJSON | LocalDesignerTemplate,
    options?: ImportTemplateOptions
  ) => Promise<LocalDesignerTemplate>;
  exportTemplate: (id: number) => Promise<void>;
}

export interface NewLocalTemplateInput {
  name: string;
  description: string;
  category: string;
  categoryId?: number;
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
      | "category_id"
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

const BACKEND_SCHEMA_VERSION_KEY = "inviteu_designer_backend_sync_v1";
const BACKEND_SCHEMA_VERSION = "1";

// Module-level runtime caches (instan saat berpindah antar rute Designer tanpa re-fetch berulang)
let inMemoryTemplatesCache: LocalDesignerTemplate[] | null = null;
let inMemoryCategoriesCache: BackendTemplateCategory[] | null = null;
let inMemoryStylesCache: string[] | null = null;
let inMemoryProfileCache: DesignerUserProfile | null = null;
let isWorkspaceHydrated = false;
let workspaceHydrationPromise: Promise<HydrationSnapshot> | null = null;
const inFlightDetailPromises = new Map<number, Promise<LocalDesignerTemplate | null>>();

interface HydrationSnapshot {
  templates: LocalDesignerTemplate[];
  categories: BackendTemplateCategory[];
  styles: string[];
  profile: DesignerUserProfile | null;
  error: string | null;
}

function normalizeStoredTemplate(
  template: LocalDesignerTemplate
): LocalDesignerTemplate {
  const normalizedStatus = normalizeDesignerStatus(template.status);
  return {
    ...template,
    name: sanitizeTemplateTitle(template.name),
    description: sanitizeTierCopy(template.description || ""),
    packageTier: getTierLabel(template.packageTier ?? 1),
    category_name: template.category_name || "Wedding",
    style: template.style || template.themeCategory || "Elegant",
    themeCategory: template.themeCategory || template.style || "Elegant",
    status: normalizedStatus,
    rejection_note:
      normalizedStatus === "rejected"
        ? template.rejection_note ?? null
        : null,
  };
}

function isLegacyMockTemplate(t: LocalDesignerTemplate): boolean {
  // Hapus seluruh data mock lama (ID 701..703 atau 1001..1010 dari seed PARTNER_TEMPLATES)
  // yang tidak pernah disinkronkan dari backend-golang
  if (t.backendSynced) return false;
  if (t.partnerSourceId) return true;
  if (t.id >= 701 && t.id <= 710) return true;
  if (t.id >= 1001 && t.id <= 1050) return true;
  return false;
}

async function restoreBackgroundMediaUrls(
  items: LocalDesignerTemplate[]
): Promise<LocalDesignerTemplate[]> {
  return Promise.all(
    items.map(async (item) => {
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
}

async function hydrateWorkspaceFromBackend(
  forceRefresh = false
): Promise<HydrationSnapshot> {
  if (!forceRefresh && isWorkspaceHydrated && inMemoryTemplatesCache) {
    return {
      templates: inMemoryTemplatesCache,
      categories: inMemoryCategoriesCache || [],
      styles: inMemoryStylesCache || [],
      profile: inMemoryProfileCache,
      error: null,
    };
  }

  if (!forceRefresh && workspaceHydrationPromise) {
    return workspaceHydrationPromise;
  }

  const runner = (async (): Promise<HydrationSnapshot> => {
    const token = getStoredAuthToken();
    if (!token) {
      redirectToDesignerLogin();
      return {
        templates: [],
        categories: [],
        styles: [],
        profile: null,
        error: "Sesi login tidak ditemukan. Mengarahkan ke halaman login...",
      };
    }

    // 1. Baca cache lokal terlebih dahulu (hanya record yang benar-benar backendSynced)
    const hasBackendSchema =
      typeof window !== "undefined" &&
      localStorage.getItem(BACKEND_SCHEMA_VERSION_KEY) === BACKEND_SCHEMA_VERSION;

    let cachedBackendItems: LocalDesignerTemplate[] = [];
    if (hasBackendSchema) {
      const [fastCache, idbStored] = await Promise.all([
        Promise.resolve(loadTemplatesFromLocalStorageCache()),
        loadTemplatesFromIndexedDB(),
      ]);

      const mergedLocal = new Map<number, LocalDesignerTemplate>();
      (idbStored || []).forEach((item) => {
        if (!isLegacyMockTemplate(item)) {
          mergedLocal.set(item.id, normalizeStoredTemplate(item));
        }
      });
      (fastCache || []).forEach((item) => {
        if (isLegacyMockTemplate(item)) return;
        const rich = mergedLocal.get(item.id);
        if (!rich) {
          mergedLocal.set(item.id, normalizeStoredTemplate(item));
          return;
        }
        const fastTime = new Date(item.updated_at || 0).getTime();
        const richTime = new Date(rich.updated_at || 0).getTime();
        mergedLocal.set(
          item.id,
          fastTime >= richTime
            ? normalizeStoredTemplate({
                ...rich,
                ...item,
                combinedRawHtml: rich.combinedRawHtml ?? item.combinedRawHtml,
                initialCombinedRawHtml:
                  rich.initialCombinedRawHtml ?? item.initialCombinedRawHtml,
                combinedRawCss: rich.combinedRawCss ?? item.combinedRawCss,
                builderDocument: rich.builderDocument ?? item.builderDocument,
                photoOverrides: rich.photoOverrides ?? item.photoOverrides,
                backgroundMedia: rich.backgroundMedia ?? item.backgroundMedia,
              })
            : rich
        );
      });
      cachedBackendItems = Array.from(mergedLocal.values());
    }

    // 2. Tarik seluruh data asli secara paralel dari backend-golang
    const [profileRes, categoriesRes, stylesRes, catalogRes] =
      await Promise.allSettled([
        fetchCurrentDesignerProfile(),
        fetchTemplateCategories(),
        fetchTemplateStyles(),
        fetchAllPublishedTemplates(),
      ]);

    // Jika /users/me gagal dengan 401, designerFetch sudah men-trigger redirectToDesignerLogin()
    let profile: DesignerUserProfile | null = inMemoryProfileCache;
    let apiError: string | null = null;

    if (profileRes.status === "fulfilled") {
      profile = profileRes.value;
    } else if (profileRes.reason instanceof DesignerApiError) {
      if (profileRes.reason.isUnauthorized) {
        return {
          templates: [],
          categories: [],
          styles: [],
          profile: null,
          error: profileRes.reason.message,
        };
      }
      apiError = profileRes.reason.message;
      const fallbackUser = getStoredAuthUser();
      if (fallbackUser?.email && fallbackUser?.name) {
        profile = {
          id: fallbackUser.id || 0,
          name: fallbackUser.name,
          email: fallbackUser.email,
          phone: fallbackUser.phone ?? null,
          role: fallbackUser.role || "designer",
          status: fallbackUser.status || "active",
        };
      }
    }

    const categories: BackendTemplateCategory[] =
      categoriesRes.status === "fulfilled"
        ? categoriesRes.value
        : inMemoryCategoriesCache || [];

    const styles: string[] =
      stylesRes.status === "fulfilled"
        ? stylesRes.value
        : inMemoryStylesCache || [];

    const localById = new Map<number, LocalDesignerTemplate>(
      cachedBackendItems.map((item) => [item.id, item])
    );

    let resolvedTemplates: LocalDesignerTemplate[] = [];

    if (catalogRes.status === "fulfilled") {
      const publishedItems = catalogRes.value;
      const publishedIds = new Set<number>();

      // Gabungkan seluruh template published dari database (termasuk template Partner)
      const mappedPublished = publishedItems.map((row) => {
        publishedIds.add(row.id);
        const existingLocal = localById.get(row.id);
        return mapBackendCatalogItemToDesignerTemplate(row, existingLocal);
      });

      // Pertahankan template non-published milik designer yang dibuat/diimpor ke backend
      // (karena GET /api/v1/templates hanya mengembalikan status='publish')
      const nonPublishedDesignerTemplates = cachedBackendItems.filter((item) => {
        if (publishedIds.has(item.id)) return false;
        if (!item.backendSynced) return false;
        if (profile?.id && item.designer_id && item.designer_id !== profile.id && profile.role !== "admin") {
          return false;
        }
        const st = normalizeDesignerStatus(item.status);
        return st === "draft" || st === "in_review" || st === "rejected";
      });

      resolvedTemplates = [...nonPublishedDesignerTemplates, ...mappedPublished];
    } else {
      if (catalogRes.reason instanceof DesignerApiError) {
        apiError = apiError || catalogRes.reason.message;
      } else {
        apiError = apiError || "Gagal memuat daftar template dari backend.";
      }
      resolvedTemplates = cachedBackendItems;
    }

    const withRestoredMedia = await restoreBackgroundMediaUrls(resolvedTemplates);

    if (typeof window !== "undefined") {
      try {
        localStorage.setItem(BACKEND_SCHEMA_VERSION_KEY, BACKEND_SCHEMA_VERSION);
      } catch {
        // ignore
      }
    }

    saveTemplatesToLocalStorageCache(withRestoredMedia);
    void persistTemplates(withRestoredMedia);

    inMemoryTemplatesCache = withRestoredMedia;
    inMemoryCategoriesCache = categories;
    inMemoryStylesCache = styles;
    inMemoryProfileCache = profile;
    isWorkspaceHydrated = true;

    return {
      templates: withRestoredMedia,
      categories,
      styles,
      profile,
      error: apiError,
    };
  })();

  if (!forceRefresh) {
    workspaceHydrationPromise = runner;
  }

  try {
    return await runner;
  } finally {
    if (!forceRefresh) {
      workspaceHydrationPromise = null;
    }
  }
}

export function DesignerTemplatesProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [templates, setTemplates] = useState<LocalDesignerTemplate[]>(
    () => inMemoryTemplatesCache || []
  );
  const [categories, setCategories] = useState<BackendTemplateCategory[]>(
    () => inMemoryCategoriesCache || []
  );
  const [styles, setStyles] = useState<string[]>(() => inMemoryStylesCache || []);
  const [designerProfile, setDesignerProfile] =
    useState<DesignerUserProfile | null>(() => inMemoryProfileCache);
  const [isInitialized, setIsInitialized] = useState(() => isWorkspaceHydrated);
  const [isProfileLoading, setIsProfileLoading] = useState(
    () => !inMemoryProfileCache
  );
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  const templatesRef = useRef<LocalDesignerTemplate[]>(templates);
  const categoriesRef = useRef<BackendTemplateCategory[]>(categories);
  const profileRef = useRef<DesignerUserProfile | null>(designerProfile);

  useEffect(() => {
    templatesRef.current = templates;
  }, [templates]);

  useEffect(() => {
    categoriesRef.current = categories;
  }, [categories]);

  useEffect(() => {
    profileRef.current = designerProfile;
  }, [designerProfile]);

  const mutateTemplates = useCallback(
    (updater: (current: LocalDesignerTemplate[]) => LocalDesignerTemplate[]) => {
      setTemplates((current) => {
        const next = updater(current);
        templatesRef.current = next;
        inMemoryTemplatesCache = next;
        saveTemplatesToLocalStorageCache(next);
        void persistTemplates(next);
        return next;
      });
    },
    []
  );

  // Hydrate sekali saat pertama kali masuk Designer Workspace
  useEffect(() => {
    let active = true;
    hydrateWorkspaceFromBackend(false).then((snapshot) => {
      if (!active) return;
      setTemplates(snapshot.templates);
      setCategories(snapshot.categories);
      setStyles(snapshot.styles);
      setDesignerProfile(snapshot.profile);
      setApiError(snapshot.error);
      setIsProfileLoading(false);
      setIsInitialized(true);
    });
    return () => {
      active = false;
    };
  }, []);

  const refreshWorkspace = useCallback(async () => {
    setIsRefreshing(true);
    try {
      const snapshot = await hydrateWorkspaceFromBackend(true);
      setTemplates(snapshot.templates);
      setCategories(snapshot.categories);
      setStyles(snapshot.styles);
      setDesignerProfile(snapshot.profile);
      setApiError(snapshot.error);
      setIsProfileLoading(false);
      setIsInitialized(true);
    } finally {
      setIsRefreshing(false);
    }
  }, []);

  const refreshProfile = useCallback(async () => {
    setIsProfileLoading(true);
    try {
      const profile = await fetchCurrentDesignerProfile();
      inMemoryProfileCache = profile;
      setDesignerProfile(profile);
      return profile;
    } catch {
      return profileRef.current;
    } finally {
      setIsProfileLoading(false);
    }
  }, []);

  const updateProfile = useCallback(
    async (payload: { name?: string; phone?: string }) => {
      const updated = await updateCurrentDesignerProfile(payload);
      inMemoryProfileCache = updated;
      setDesignerProfile(updated);
      return updated;
    },
    []
  );

  const resolveCategory = useCallback(
    async (
      categoryId?: number,
      categoryName?: string
    ): Promise<{ id: number; name: string }> => {
      let list = categoriesRef.current;
      if (list.length === 0) {
        try {
          list = await fetchTemplateCategories();
          inMemoryCategoriesCache = list;
          setCategories(list);
        } catch {
          list = [];
        }
      }
      if (categoryId) {
        const matchId = list.find((c) => c.id === categoryId);
        if (matchId) return { id: matchId.id, name: matchId.name };
      }
      if (categoryName) {
        const lower = categoryName.trim().toLowerCase();
        const matchName = list.find(
          (c) => c.name.toLowerCase() === lower || c.slug.toLowerCase() === lower
        );
        if (matchName) return { id: matchName.id, name: matchName.name };
      }
      if (list.length > 0) {
        return { id: list[0].id, name: list[0].name };
      }
      return { id: categoryId || 1, name: categoryName || "Wedding" };
    },
    []
  );

  const addStyleIfNew = useCallback((styleName?: string | null) => {
    const clean = (styleName || "").trim();
    if (!clean) return;
    setStyles((prev) => {
      if (prev.some((s) => s.toLowerCase() === clean.toLowerCase())) return prev;
      const next = [...prev, clean].sort((a, b) => a.localeCompare(b));
      inMemoryStylesCache = next;
      return next;
    });
  }, []);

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

  /**
   * Memuat detail lengkap template (sections, fields, rendered_html, raw_css, assets)
   * dari backend secara lazy dan ter-cache:
   * - Untuk template publish -> GET /api/v1/templates/:id
   * - Untuk template draft/revision milik designer -> GET /api/v1/templates/:id/export-json
   */
  const fetchTemplateDetail = useCallback(
    async (idOrSlug: string | number): Promise<LocalDesignerTemplate | null> => {
      const existing = templatesRef.current.find(
        (t) => String(t.id) === String(idOrSlug) || t.slug === String(idOrSlug)
      );
      const numericId =
        typeof idOrSlug === "number"
          ? idOrSlug
          : existing?.id ?? Number(idOrSlug);

      if (!Number.isInteger(numericId) || numericId <= 0) {
        return existing || null;
      }

      if (
        existing &&
        existing.backendSectionsLoaded &&
        (existing.sections.length > 0 || Boolean(existing.combinedRawHtml))
      ) {
        return existing;
      }

      const activePromise = inFlightDetailPromises.get(numericId);
      if (activePromise) return activePromise;

      const promise = (async (): Promise<LocalDesignerTemplate | null> => {
        try {
          const detail = await fetchTemplateDetailById(numericId);
          if (detail) {
            const mapped = mapBackendDetailToDesignerTemplate(detail, existing);
            mutateTemplates((current) => {
              const exists = current.some((t) => t.id === mapped.id);
              return exists
                ? current.map((t) => (t.id === mapped.id ? mapped : t))
                : [mapped, ...current];
            });
            return mapped;
          }

          // Jika bukan status publish (GET /templates/:id -> 404), coba rehidrasi konten draft dari export-json
          if (existing) {
            const exportedDoc = await exportTemplateJsonFromBackend(numericId).catch(
              () => null
            );
            if (exportedDoc) {
              const patch = mapElementorExportDocToTemplatePatch(
                exportedDoc,
                existing.primaryColor,
                existing.thumbnail
              );
              const hydrated: LocalDesignerTemplate = {
                ...existing,
                ...patch,
                thumbnail:
                  existing.thumbnail && existing.thumbnail.startsWith("data:")
                    ? existing.thumbnail
                    : patch.thumbnail || existing.thumbnail,
                backendSectionsLoaded: true,
              };
              mutateTemplates((current) =>
                current.map((t) => (t.id === hydrated.id ? hydrated : t))
              );
              return hydrated;
            }
            return existing;
          }

          return null;
        } finally {
          inFlightDetailPromises.delete(numericId);
        }
      })();

      inFlightDetailPromises.set(numericId, promise);
      return promise;
    },
    [mutateTemplates]
  );

  const saveTemplate = useCallback(
    async (
      input: LocalTemplateUpdateInput,
      options?: SaveTemplateOptions
    ): Promise<number> => {
      const requestedId = input.id ? Number(input.id) : NaN;
      const existing = templatesRef.current.find((t) => t.id === requestedId);
      const category = await resolveCategory(
        input.category_id ?? existing?.category_id,
        input.category_name ?? existing?.category_name
      );
      const tierNum = resolveTierNumberForBackend(
        input.packageTier ?? existing?.packageTier
      );
      const styleVal = (
        input.style ??
        input.themeCategory ??
        existing?.style ??
        "Elegant"
      ).trim();

      if (!existing) {
        const created = await createTemplateOnBackend({
          name: sanitizeTemplateTitle(input.name),
          category_id: category.id,
          description: sanitizeTierCopy(input.description ?? "") || null,
          style: styleVal || null,
          color: input.color || input.primaryColor || null,
          tier: tierNum,
          price: 0,
        });
        addStyleIfNew(styleVal);

        const mapped = mapBackendWriteResponseToDesignerTemplate(
          created,
          category.name,
          {
            ...(input as unknown as LocalDesignerTemplate),
            id: created.id,
            designer_id: created.designer_id,
            backgroundMedia: input.backgroundMedia,
            thumbnail: input.thumbnail || "/templates/wedding/couple-main.jpg",
          }
        );

        mutateTemplates((current) => [mapped, ...current]);
        return mapped.id;
      }

      // Update ke backend (PATCH /api/v1/templates/:id)
      const updatedRow = await updateTemplateOnBackend(existing.id, {
        name: sanitizeTemplateTitle(input.name || existing.name),
        category_id: category.id,
        description: sanitizeTierCopy(
          input.description ?? existing.description ?? ""
        ),
        style: styleVal || null,
        color: input.color ?? existing.color ?? null,
        tier: tierNum,
      });
      addStyleIfNew(styleVal);

      let mergedTemplate: LocalDesignerTemplate = {
        ...mapBackendWriteResponseToDesignerTemplate(
          updatedRow,
          category.name,
          existing
        ),
        backgroundMedia:
          input.backgroundMedia !== undefined
            ? input.backgroundMedia
            : existing.backgroundMedia,
        thumbnail: input.thumbnail ?? existing.thumbnail,
        primaryColor: input.primaryColor || existing.primaryColor,
        secondaryColor: input.secondaryColor || existing.secondaryColor,
        themeId: input.themeId ?? existing.themeId,
        themeConfig: input.themeConfig ?? existing.themeConfig,
        sections:
          input.sections !== undefined ? input.sections : existing.sections,
        site_custom_code_head:
          input.site_custom_code_head ?? existing.site_custom_code_head,
        page_custom_code_head:
          input.page_custom_code_head ?? existing.page_custom_code_head,
        page_custom_code_footer:
          input.page_custom_code_footer ?? existing.page_custom_code_footer,
        combinedRawCss: input.combinedRawCss ?? existing.combinedRawCss,
        combinedRawHtml: input.combinedRawHtml ?? existing.combinedRawHtml,
        initialCombinedRawHtml:
          input.initialCombinedRawHtml ??
          existing.initialCombinedRawHtml ??
          input.combinedRawHtml ??
          existing.combinedRawHtml,
        editableFields: input.editableFields ?? existing.editableFields,
        audioUrl:
          input.audioUrl !== undefined ? input.audioUrl : existing.audioUrl,
        backgroundMusic:
          input.backgroundMusic !== undefined
            ? input.backgroundMusic
            : existing.backgroundMusic,
        defaultSimulationData:
          input.defaultSimulationData !== undefined
            ? input.defaultSimulationData
            : existing.defaultSimulationData,
        photoOverrides:
          input.photoOverrides !== undefined
            ? input.photoOverrides
            : existing.photoOverrides,
        mapOverrides:
          input.mapOverrides !== undefined
            ? input.mapOverrides
            : existing.mapOverrides,
        // Pertahankan status workflow lokal jika masih menunggu review / ditolak
        status: existing.status,
        rejection_note: existing.rejection_note,
      };

      // Jika diminta sinkron konten HTML ke backend -> POST /api/v1/templates/:id/import-json
      if (options?.syncContentToBackend) {
        const htmlToSync = options.rawHtmlOverride ?? mergedTemplate.combinedRawHtml;
        const elementorPayload = buildElementorJsonForBackendImport(
          mergedTemplate,
          htmlToSync
        );
        if (elementorPayload) {
          const imported = await importTemplateJsonOnBackend(
            existing.id,
            elementorPayload as unknown as Record<string, unknown>
          );
          const sectionPatch = extractContentPatchFromBackendSections(
            imported.sections || [],
            mergedTemplate.primaryColor,
            mergedTemplate.thumbnail
          );
          mergedTemplate = {
            ...mergedTemplate,
            ...sectionPatch,
            combinedRawHtml: htmlToSync || sectionPatch.combinedRawHtml,
            color: imported.color ?? mergedTemplate.color,
            thumbnail: mergedTemplate.thumbnail,
            backendSectionsLoaded: true,
          };
        }
      }

      mutateTemplates((current) =>
        current.map((t) => (t.id === existing.id ? mergedTemplate : t))
      );

      return existing.id;
    },
    [resolveCategory, addStyleIfNew, mutateTemplates]
  );

  const saveBuilderDraft = useCallback(
    async (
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
      const category = await resolveCategory(undefined, metadata.category_name);
      try {
        await updateTemplateOnBackend(id, {
          name: sanitizeTemplateTitle(metadata.name),
          category_id: category.id,
          description: sanitizeTierCopy(metadata.description),
          style: metadata.themeCategory || null,
          tier: resolveTierNumberForBackend(metadata.packageTier),
        });
      } catch (err) {
        // Jika bukan draft/revision, lempar error agar UI menampilkan pesan backend
        if (err instanceof DesignerApiError && !err.isNetworkError) {
          throw err;
        }
      }

      mutateTemplates((current) =>
        current.map((template) =>
          template.id === id
            ? {
                ...template,
                category_id: category.id,
                name: sanitizeTemplateTitle(metadata.name),
                description: sanitizeTierCopy(metadata.description),
                slug: metadata.slug,
                category_name: category.name,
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
    [resolveCategory, mutateTemplates]
  );

  const createTemplate = useCallback(
    async (input: NewLocalTemplateInput): Promise<number> => {
      const category = await resolveCategory(input.categoryId, input.category);
      const tierNum = resolveTierNumberForBackend(input.packageTier);
      const styleVal = (input.style || "Elegant").trim();

      const created = await createTemplateOnBackend({
        name: sanitizeTemplateTitle(input.name || "Untitled Template"),
        category_id: category.id,
        description: sanitizeTierCopy(input.description || "") || null,
        style: styleVal || null,
        color: input.primaryColor || null,
        tier: tierNum,
        price: 0,
      });
      addStyleIfNew(styleVal);

      const template: LocalDesignerTemplate = {
        ...mapBackendWriteResponseToDesignerTemplate(created, category.name),
        primaryColor: input.primaryColor || "#3D2516",
        secondaryColor: input.secondaryColor || "#F5A638",
        thumbnail: (input.thumbnail || "/templates/wedding/couple-main.jpg").trim(),
        themeId: input.themeId || created.slug,
        builderDocument: createEmptyBuilderDocument(),
      };

      mutateTemplates((current) => [template, ...current]);
      return template.id;
    },
    [resolveCategory, addStyleIfNew, mutateTemplates]
  );

  const duplicateTemplate = useCallback(
    async (id: number): Promise<number | undefined> => {
      const source = templatesRef.current.find((template) => template.id === id);
      if (!source) return undefined;

      const existingNames = templatesRef.current.map((t) => t.name.toLowerCase());
      const baseCleanName = source.name
        .replace(/\s*\((?:Copy|Salinan)(?:\s+\d+)?\)$/i, "")
        .trim();
      let newName = `${baseCleanName} (Copy)`;
      let copyCounter = 2;
      while (existingNames.includes(newName.toLowerCase())) {
        newName = `${baseCleanName} (Copy ${copyCounter})`;
        copyCounter++;
      }

      const category = await resolveCategory(source.category_id, source.category_name);
      const created = await createTemplateOnBackend({
        name: newName,
        category_id: category.id,
        description: source.description || null,
        price: source.price ? Number(source.price) || 0 : 0,
        style: source.style || source.themeCategory || null,
        color: source.color || source.primaryColor || null,
        tier: resolveTierNumberForBackend(source.packageTier),
      });

      let duplicate: LocalDesignerTemplate = {
        ...source,
        ...mapBackendWriteResponseToDesignerTemplate(created, category.name, source),
        id: created.id,
        designer_id: created.designer_id,
        partnerSourceId: undefined,
        name: created.name,
        slug: created.slug,
        status: "draft",
        backendStatus: created.status,
        rejection_note: null,
        version: "1.0.0",
        created_at: created.created_at,
        updated_at: created.updated_at,
        sections: source.sections.map((section) => ({
          ...section,
          settings: { ...section.settings },
          content: { ...section.content },
        })),
      };

      // Salin konten Elementor ke backend jika tersedia
      const exportedDoc = await exportTemplateJsonFromBackend(id).catch(() => null);
      const payloadToImport =
        exportedDoc || buildElementorJsonForBackendImport(source);
      if (payloadToImport) {
        try {
          const imported = await importTemplateJsonOnBackend(
            created.id,
            payloadToImport as unknown as Record<string, unknown>
          );
          const patch = extractContentPatchFromBackendSections(
            imported.sections || [],
            duplicate.primaryColor,
            duplicate.thumbnail
          );
          duplicate = {
            ...duplicate,
            ...patch,
            color: imported.color ?? duplicate.color,
            backendSectionsLoaded: true,
          };
        } catch {
          // Template draft sudah terbuat di backend; lanjutkan dengan data lokal
        }
      }

      mutateTemplates((current) => [duplicate, ...current]);
      return duplicate.id;
    },
    [resolveCategory, mutateTemplates]
  );

  const createRevision = useCallback(
    (id: number) => duplicateTemplate(id),
    [duplicateTemplate]
  );

  const submitForReview = useCallback(
    (id: number, note?: string) => {
      const timestamp = new Date().toISOString();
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

            return {
              ...template,
              status: "in_review",
              rejection_note: null,
              updated_at: timestamp,
              submissionHistory: [historyEntry, ...(template.submissionHistory || [])],
            };
          }
          return template;
        })
      );
    },
    [mutateTemplates]
  );

  /**
   * Alur perbaikan template berstatus Ditolak / Revisi:
   * - PATCH /api/v1/templates/:id untuk memperbarui metadata & tier di PostgreSQL
   * - POST /api/v1/templates/:id/import-json bila ada file JSON baru atau konten Elementor diperbarui
   * - Perbarui versi, background media, dan status (in_review bila submitImmediately) secara persisten
   */
  const reuploadRejectedTemplate = useCallback(
    async (
      targetId: number,
      updatedPayload: Partial<LocalDesignerTemplate>,
      submitImmediately = true,
      options?: ImportTemplateOptions
    ): Promise<LocalDesignerTemplate | null> => {
      const existing = templatesRef.current.find((t) => t.id === targetId);
      if (!existing) return null;

      const category = await resolveCategory(
        updatedPayload.category_id ?? existing.category_id,
        updatedPayload.category_name ?? existing.category_name
      );
      const tierNum = resolveTierNumberForBackend(
        updatedPayload.packageTier ?? existing.packageTier
      );
      const styleVal = (
        updatedPayload.style ??
        updatedPayload.themeCategory ??
        existing.style ??
        "Elegant"
      ).trim();

      // 1. Update metadata di backend (PATCH /api/v1/templates/:id)
      const updatedRow = await updateTemplateOnBackend(targetId, {
        name: sanitizeTemplateTitle(updatedPayload.name || existing.name),
        category_id: category.id,
        description: sanitizeTierCopy(
          updatedPayload.description ?? existing.description ?? ""
        ),
        style: styleVal || null,
        color: updatedPayload.color ?? existing.color ?? null,
        tier: tierNum,
      });
      addStyleIfNew(styleVal);

      // 2. Import ulang JSON ke backend (POST /api/v1/templates/:id/import-json) jika ada JSON baru
      let backendImportPatch: Partial<LocalDesignerTemplate> = {};
      if (options?.rawJsonFile && options.rawJsonFile.name.toLowerCase().endsWith(".json")) {
        const rawText = options.rawJsonText ?? (await options.rawJsonFile.text());
        if (isElementorBackendJson(rawText)) {
          const imported = await importTemplateJsonOnBackend(
            targetId,
            options.rawJsonFile
          );
          backendImportPatch = {
            ...extractContentPatchFromBackendSections(
              imported.sections || [],
              updatedPayload.primaryColor || existing.primaryColor,
              updatedPayload.thumbnail || existing.thumbnail
            ),
            color: imported.color ?? updatedRow.color ?? existing.color ?? "",
            backendSectionsLoaded: true,
          };
        }
      } else if (options?.rawJsonText && isElementorBackendJson(options.rawJsonText)) {
        const imported = await importTemplateJsonOnBackend(
          targetId,
          options.rawJsonText
        );
        backendImportPatch = {
          ...extractContentPatchFromBackendSections(
            imported.sections || [],
            updatedPayload.primaryColor || existing.primaryColor,
            updatedPayload.thumbnail || existing.thumbnail
          ),
          color: imported.color ?? updatedRow.color ?? existing.color ?? "",
          backendSectionsLoaded: true,
        };
      }

      const timestamp = updatedRow.updated_at || new Date().toISOString();
      const nextVersion = bumpSemver(existing.version || "1.0.0", "patch");
      const nextStatus = submitImmediately ? "in_review" : "draft";

      const historyEntry: SubmissionHistoryItem = {
        id: `sub-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        date: timestamp,
        templateVersion: nextVersion,
        previousStatus: existing.status,
        currentStatus: nextStatus,
        actor: "Desainer",
        note: submitImmediately
          ? `Upload ulang (v${nextVersion}) tersinkron ke server dan diajukan ulang ke Admin.`
          : `Upload ulang (v${nextVersion}) tersinkron ke server sebagai Draft.`,
      };

      const nextTemplate: LocalDesignerTemplate = {
        ...existing,
        ...updatedPayload,
        ...mapBackendWriteResponseToDesignerTemplate(
          updatedRow,
          category.name,
          existing
        ),
        ...backendImportPatch,
        id: existing.id,
        name: sanitizeTemplateTitle(updatedRow.name),
        description: sanitizeTierCopy(updatedRow.description ?? ""),
        packageTier: getTierLabel(updatedRow.tier ?? tierNum),
        thumbnail:
          updatedPayload.thumbnail ||
          backendImportPatch.thumbnail ||
          existing.thumbnail,
        backgroundMedia:
          updatedPayload.backgroundMedia !== undefined
            ? updatedPayload.backgroundMedia
            : existing.backgroundMedia,
        version: nextVersion,
        status: nextStatus,
        rejection_note: submitImmediately ? null : existing.rejection_note,
        updated_at: timestamp,
        submissionHistory: [historyEntry, ...(existing.submissionHistory || [])],
      };

      mutateTemplates((current) =>
        current.map((t) => (t.id === targetId ? nextTemplate : t))
      );
      return nextTemplate;
    },
    [resolveCategory, addStyleIfNew, mutateTemplates]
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
    async (id: number): Promise<void> => {
      await deleteTemplateOnBackend(id);
      mutateTemplates((current) =>
        current.filter((template) => template.id !== id)
      );
    },
    [mutateTemplates]
  );

  const renameTemplate = useCallback(
    async (id: number, newName: string): Promise<void> => {
      const trimmed = sanitizeTemplateTitle(newName);
      if (!trimmed) return;

      const updated = await updateTemplateOnBackend(id, { name: trimmed });
      mutateTemplates((current) =>
        current.map((t) =>
          t.id === id
            ? {
                ...t,
                name: sanitizeTemplateTitle(updated.name),
                updated_at: updated.updated_at || new Date().toISOString(),
              }
            : t
        )
      );
    },
    [mutateTemplates]
  );

  /**
   * Import Template baru ke backend-golang:
   * 1. POST /api/v1/templates -> buat record template draft dengan category_id & tier (1|2|3) asli
   * 2. POST /api/v1/templates/:id/import-json -> bongkar Elementor/UiChemy JSON ke template_sections & template_fields
   */
  const importTemplate = useCallback(
    async (
      templateInput: InviteUTemplateJSON | LocalDesignerTemplate,
      options?: ImportTemplateOptions
    ): Promise<LocalDesignerTemplate> => {
      let baseDraft: LocalDesignerTemplate;
      if ("builderDocument" in templateInput && "slug" in templateInput) {
        baseDraft = normalizeStoredTemplate(templateInput as LocalDesignerTemplate);
      } else {
        const templateJSON = templateInput as InviteUTemplateJSON;
        const deserialized = deserializeFromTemplateJSON(templateJSON);
        const meta = templateJSON.metadata;
        const now = new Date().toISOString();
        baseDraft = normalizeStoredTemplate({
          id: Date.now(),
          category_id: 1,
          designer_id: profileRef.current?.id || 0,
          name: sanitizeTemplateTitle(meta.name || "Imported Template"),
          description: sanitizeTierCopy(meta.description || ""),
          slug: (meta.slug || "template-import").replace(/[^a-z0-9-]+/g, "-"),
          category_name: meta.category || "Wedding",
          style: templateJSON.theme?.themeId || "Elegant",
          themeCategory: templateJSON.theme?.themeId || "Elegant",
          status: options?.mode === "submit" ? "in_review" : "draft",
          packageTier: getTierLabel(meta.packageTier),
          themeId: templateJSON.theme?.themeId || "wedding",
          themeConfig:
            (templateJSON.theme?.themeConfig as Record<string, unknown>) || {},
          rejection_note: null,
          primaryColor: templateJSON.designTokens?.colors?.primary || "#3D2516",
          secondaryColor: templateJSON.designTokens?.colors?.secondary || "#F5A638",
          thumbnail: "/templates/wedding/couple-main.jpg",
          version: "1.0.0",
          created_at: now,
          updated_at: now,
          sections:
            (deserialized.document?.sections as unknown as SectionConfig[]) ||
            (templateJSON.sections as unknown as SectionConfig[]) ||
            [],
          builderDocument: deserialized.document,
        });
      }

      const category = await resolveCategory(
        baseDraft.category_id,
        baseDraft.category_name
      );
      const tierNum = resolveTierNumberForBackend(baseDraft.packageTier);
      const styleVal = (baseDraft.style || baseDraft.themeCategory || "Elegant").trim();

      // 1. POST /api/v1/templates (selalu buat draft dengan designer_id dari JWT)
      const created = await createTemplateOnBackend({
        name: sanitizeTemplateTitle(baseDraft.name),
        category_id: category.id,
        description: sanitizeTierCopy(baseDraft.description || "") || null,
        price: baseDraft.price ? Number(baseDraft.price) || 0 : 0,
        style: styleVal || null,
        color: baseDraft.color || baseDraft.primaryColor || null,
        tier: tierNum,
      });
      addStyleIfNew(styleVal);

      // 2. POST /api/v1/templates/:id/import-json bila JSON kompatibel Elementor/UiChemy
      let backendImportPatch: Partial<LocalDesignerTemplate> = {};
      try {
        if (
          options?.rawJsonFile &&
          options.rawJsonFile.name.toLowerCase().endsWith(".json")
        ) {
          const text = options.rawJsonText ?? (await options.rawJsonFile.text());
          if (isElementorBackendJson(text)) {
            const imported = await importTemplateJsonOnBackend(
              created.id,
              options.rawJsonFile
            );
            backendImportPatch = {
              ...extractContentPatchFromBackendSections(
                imported.sections || [],
                baseDraft.primaryColor,
                baseDraft.thumbnail
              ),
              color: imported.color ?? created.color ?? "",
              backendSectionsLoaded: true,
            };
          } else {
            const wrapped = buildElementorJsonForBackendImport(baseDraft);
            if (wrapped) {
              const imported = await importTemplateJsonOnBackend(
                created.id,
                wrapped as unknown as Record<string, unknown>
              );
              backendImportPatch = {
                ...extractContentPatchFromBackendSections(
                  imported.sections || [],
                  baseDraft.primaryColor,
                  baseDraft.thumbnail
                ),
                color: imported.color ?? created.color ?? "",
                backendSectionsLoaded: true,
              };
            }
          }
        } else if (options?.rawJsonText && isElementorBackendJson(options.rawJsonText)) {
          const imported = await importTemplateJsonOnBackend(
            created.id,
            options.rawJsonText
          );
          backendImportPatch = {
            ...extractContentPatchFromBackendSections(
              imported.sections || [],
              baseDraft.primaryColor,
              baseDraft.thumbnail
            ),
            color: imported.color ?? created.color ?? "",
            backendSectionsLoaded: true,
          };
        } else {
          const wrapped = buildElementorJsonForBackendImport(baseDraft);
          if (wrapped) {
            const imported = await importTemplateJsonOnBackend(
              created.id,
              wrapped as unknown as Record<string, unknown>
            );
            backendImportPatch = {
              ...extractContentPatchFromBackendSections(
                imported.sections || [],
                baseDraft.primaryColor,
                baseDraft.thumbnail
              ),
              color: imported.color ?? created.color ?? "",
              backendSectionsLoaded: true,
            };
          }
        }
      } catch (importErr) {
        // Jika import JSON gagal padahal POST /templates sudah dibuat, bersihkan draft kosong agar tidak yatim
        await deleteTemplateOnBackend(created.id).catch(() => null);
        throw importErr;
      }

      const desiredStatus =
        options?.mode === "submit" || normalizeDesignerStatus(baseDraft.status) === "in_review"
          ? "in_review"
          : "draft";

      const finalTemplate: LocalDesignerTemplate = {
        ...baseDraft,
        ...mapBackendWriteResponseToDesignerTemplate(created, category.name, baseDraft),
        ...backendImportPatch,
        id: created.id,
        designer_id: created.designer_id,
        slug: created.slug,
        status: desiredStatus,
        backendStatus: created.status,
        backendSynced: true,
        thumbnail:
          baseDraft.thumbnail && baseDraft.thumbnail.startsWith("data:")
            ? baseDraft.thumbnail
            : backendImportPatch.thumbnail || baseDraft.thumbnail,
        backgroundMedia: baseDraft.backgroundMedia,
        submissionHistory: baseDraft.submissionHistory,
      };

      mutateTemplates((current) => [
        finalTemplate,
        ...current.filter((t) => t.id !== finalTemplate.id),
      ]);
      return finalTemplate;
    },
    [resolveCategory, addStyleIfNew, mutateTemplates]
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

  const exportTemplate = useCallback(async (id: number) => {
    const target = templatesRef.current.find((t) => t.id === id);
    if (!target) return;

    const remoteDoc = await exportTemplateJsonFromBackend(id).catch(() => null);
    if (remoteDoc && typeof window !== "undefined") {
      const blob = new Blob([JSON.stringify(remoteDoc, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${target.slug || `template-${target.id}`}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      return;
    }
    exportTemplateToJSON(target);
  }, []);

  const value = useMemo(
    () => ({
      templates,
      categories,
      styles,
      designerProfile,
      isInitialized,
      isProfileLoading,
      isRefreshing,
      apiError,
      refreshWorkspace,
      refreshProfile,
      updateProfile,
      fetchTemplateDetail,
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
      categories,
      styles,
      designerProfile,
      isInitialized,
      isProfileLoading,
      isRefreshing,
      apiError,
      refreshWorkspace,
      refreshProfile,
      updateProfile,
      fetchTemplateDetail,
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
