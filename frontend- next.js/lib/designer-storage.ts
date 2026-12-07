/**
 * InviteU Designer Workspace - Storage & Persistence Engine (MVP 1 & MVP 2)
 *
 * Mengimplementasikan arsitektur penyimpanan dual-layer:
 * 1. LocalStorage untuk preferensi UI (viewMode, filter aktif, viewport) dan cache cepat.
 * 2. IndexedDB (InviteU_Designer_DB v2) untuk:
 *    - templates: model lengkap template dan dokumen section.
 *    - assets: berkas biner media lokal, font, audio, video, dan Lottie JSON.
 *    - themes: tema kustom yang dibuat atau diekstrak oleh desainer.
 * 3. Graceful SSR fallback ketika dieksekusi di Node.js server environment.
 */

import { LocalDesignerTemplate } from "@/app/(designer)/designer/DesignerTemplatesContext";
import {
  InviteUTemplateJSON,
  serializeToTemplateJSON,
  validateTemplateJSON,
} from "./template-json";
import { AssetCategory, formatByteSize } from "./asset-safety";
import { GLOBAL_THEME_PRESETS, GlobalThemePreset } from "./theme-system";

const DB_NAME = "InviteU_Designer_DB";
const DB_VERSION = 2; // Dinaikkan ke v2 untuk mendukung store 'themes' dan indeks aset
const STORE_TEMPLATES = "templates";
const STORE_ASSETS = "assets";
const STORE_THEMES = "themes";

const LOCAL_STORAGE_CACHE_KEY = "inviteu_designer_templates_cache_v3";
const LOCAL_STORAGE_PREFS_KEY = "inviteu_designer_ui_preferences_v1";
const LOCAL_STORAGE_CUSTOM_THEMES_KEY = "inviteu_designer_custom_themes_v1";
const LOCAL_STORAGE_ASSET_METADATA_KEY = "inviteu_designer_assets_meta_v1";

export interface DesignerUIPreferences {
  viewMode: "grid" | "list";
  statusFilter: string;
  categoryFilter: string;
  sortOption: string;
  previewDevice: "phone" | "tablet" | "desktop";
  assetViewMode?: "grid" | "list";
  assetCategoryFilter?: string;
  themeFilter?: "all" | "system" | "custom";
}

export const DEFAULT_PREFERENCES: DesignerUIPreferences = {
  viewMode: "grid",
  statusFilter: "all",
  categoryFilter: "all",
  sortOption: "updated_desc",
  previewDevice: "phone",
  assetViewMode: "grid",
  assetCategoryFilter: "all",
  themeFilter: "all",
};

// =============================================================================
// MODEL TEMA & ASET
// =============================================================================

export interface DesignerStoredAsset {
  id: string; // Stable ID (misal: ast_img_1700000000_abc)
  name: string;
  fileName: string;
  category: AssetCategory;
  mimeType: string;
  fileSize: number;
  formattedSize: string;
  dimensions?: string;
  duration?: number;
  blob?: Blob;
  dataUrl?: string;
  previewUrl: string;
  createdAt: string;
  isSystemSeed?: boolean;
}

export interface DesignerTheme {
  id: string; // Stable theme ID (misal: theme-minimalist atau theme-custom-17000000)
  name: string;
  description: string;
  isSystem: boolean; // true untuk 6 preset bawaan sistem
  thumbnail: string;
  colorPalette: {
    primary: string;
    secondary: string;
    accent: string;
    background: string;
    surface: string;
    text: string;
    textSecondary: string;
    border: string;
    buttonBg: string;
    buttonText: string;
    [key: string]: string | undefined;
  };
  typography: {
    fontFamily: string;
    headingFontFamily: string;
    bodyTypography?: string;
    baseFontSize: number;
    scaleRatio?: number;
  };
  buttonStyle: {
    variant: "filled" | "outlined" | "pill" | "rounded" | "square";
    borderRadius: number;
    padding?: string;
  };
  backgroundStyle: {
    type: "solid" | "gradient" | "pattern";
    color: string;
    opacity: number;
  };
  createdAt?: string;
  updatedAt?: string;
}

// =============================================================================
// SEED DATA AWAL (ASSETS & THEMES)
// =============================================================================

export const INITIAL_SEED_ASSETS: DesignerStoredAsset[] = [
  {
    id: "ast_img_001",
    name: "Couple Hero Main Wedding",
    fileName: "couple-main.jpg",
    category: "images",
    mimeType: "image/jpeg",
    fileSize: 245 * 1024,
    formattedSize: "245 KB",
    dimensions: "1200 x 800",
    previewUrl: "/templates/wedding/couple-main.jpg",
    createdAt: "2 hari lalu",
    isSystemSeed: true,
  },
  {
    id: "ast_img_002",
    name: "Botanical Floral Watercolor",
    fileName: "botanical-header.jpg",
    category: "illustrations",
    mimeType: "image/jpeg",
    fileSize: 180 * 1024,
    formattedSize: "180 KB",
    dimensions: "800 x 600",
    previewUrl: "/templates/wedding/botanical-header.jpg",
    createdAt: "3 hari lalu",
    isSystemSeed: true,
  },
  {
    id: "ast_img_003",
    name: "Parchment Warm Paper Texture",
    fileName: "parchment-bg.jpg",
    category: "images",
    mimeType: "image/jpeg",
    fileSize: 320 * 1024,
    formattedSize: "320 KB",
    dimensions: "1920 x 1080",
    previewUrl: "/templates/wedding/parchment-bg.jpg",
    createdAt: "4 hari lalu",
    isSystemSeed: true,
  },
  {
    id: "ast_dec_004",
    name: "Gold Luxury Line Border",
    fileName: "gold-ornament.png",
    category: "decorative",
    mimeType: "image/png",
    fileSize: 95 * 1024,
    formattedSize: "95 KB",
    dimensions: "600 x 150",
    previewUrl: "/templates/wedding/gold-ornament.png",
    createdAt: "1 minggu lalu",
    isSystemSeed: true,
  },
  {
    id: "ast_aud_005",
    name: "Romantic Acoustic Background Music",
    fileName: "romantic-wedding.mp3",
    category: "audio",
    mimeType: "audio/mpeg",
    fileSize: 3200 * 1024,
    formattedSize: "3.2 MB",
    duration: 184,
    previewUrl: "/audio/romantic-wedding.mp3",
    createdAt: "1 minggu lalu",
    isSystemSeed: true,
  },
  {
    id: "ast_fnt_006",
    name: "Playfair Display Serif Typography",
    fileName: "PlayfairDisplay-Regular.woff2",
    category: "fonts",
    mimeType: "font/woff2",
    fileSize: 85 * 1024,
    formattedSize: "85 KB",
    previewUrl: "",
    createdAt: "2 minggu lalu",
    isSystemSeed: true,
  },
  {
    id: "ast_ani_007",
    name: "Heart Floating Animation (Lottie)",
    fileName: "heart-floating.json",
    category: "animations",
    mimeType: "application/json",
    fileSize: 42 * 1024,
    formattedSize: "42 KB",
    previewUrl: "",
    createdAt: "3 minggu lalu",
    isSystemSeed: true,
  },
];

// Konversi 6 preset sistem menjadi daftar DesignerTheme resmi
export function getSystemThemes(): DesignerTheme[] {
  return Object.values(GLOBAL_THEME_PRESETS).map((p) => ({
    id: p.id,
    name: p.name,
    description: p.description,
    isSystem: true,
    thumbnail: p.thumbnail,
    colorPalette: {
      ...p.colorPalette,
      primary: p.colorPalette.primary,
      secondary: p.colorPalette.secondary,
      accent: p.colorPalette.accent,
      background: p.colorPalette.background,
      surface: p.colorPalette.surface || "#F8F8F8",
      text: p.colorPalette.text,
      textSecondary: p.colorPalette.textSecondary || "#666666",
      border: p.colorPalette.border || "#E5E5E5",
      buttonBg: p.colorPalette.primary,
      buttonText: "#FFFFFF",
    },
    typography: {
      fontFamily: p.typography.fontFamily,
      headingFontFamily: p.typography.headingFontFamily,
      baseFontSize: p.typography.baseFontSize,
      scaleRatio: p.typography.scaleRatio,
    },
    buttonStyle: {
      variant: p.buttonStyle.variant,
      borderRadius: p.buttonStyle.borderRadius,
      padding: p.buttonStyle.padding,
    },
    backgroundStyle: {
      type: p.backgroundStyle.type as "solid" | "gradient" | "pattern",
      color: p.backgroundStyle.color,
      opacity: p.backgroundStyle.opacity,
    },
  }));
}

// =============================================================================
// KONEKSI INDEXEDDB (CACHED SINGLETON CONNECTION)
// =============================================================================

let cachedDbPromise: Promise<IDBDatabase | null> | null = null;
const inMemoryBlobUrlCache = new Map<string, string>();

function openIndexedDB(): Promise<IDBDatabase | null> {
  if (typeof window === "undefined" || !("indexedDB" in window)) {
    return Promise.resolve(null);
  }

  if (cachedDbPromise) {
    return cachedDbPromise;
  }

  cachedDbPromise = new Promise((resolve) => {
    try {
      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;

        // 1. Store Templates
        if (!db.objectStoreNames.contains(STORE_TEMPLATES)) {
          const templateStore = db.createObjectStore(STORE_TEMPLATES, {
            keyPath: "id",
          });
          templateStore.createIndex("name", "name", { unique: false });
          templateStore.createIndex("status", "status", { unique: false });
          templateStore.createIndex("updated_at", "updated_at", { unique: false });
          templateStore.createIndex("category_name", "category_name", { unique: false });
          templateStore.createIndex("slug", "slug", { unique: false });
        }

        // 2. Store Assets (dengan ID stabil)
        if (!db.objectStoreNames.contains(STORE_ASSETS)) {
          const assetStore = db.createObjectStore(STORE_ASSETS, {
            keyPath: "id",
          });
          assetStore.createIndex("category", "category", { unique: false });
          assetStore.createIndex("fileName", "fileName", { unique: false });
        }

        // 3. Store Themes (untuk tema kustom)
        if (!db.objectStoreNames.contains(STORE_THEMES)) {
          const themeStore = db.createObjectStore(STORE_THEMES, {
            keyPath: "id",
          });
          themeStore.createIndex("name", "name", { unique: false });
        }
      };

      request.onsuccess = () => {
        const db = request.result;
        db.onclose = () => {
          cachedDbPromise = null;
        };
        resolve(db);
      };
      request.onerror = () => {
        cachedDbPromise = null;
        console.warn("IndexedDB gagal dibuka, beralih ke fallback LocalStorage.");
        resolve(null);
      };
    } catch (err) {
      cachedDbPromise = null;
      console.warn("Exception saat membuka IndexedDB:", err);
      resolve(null);
    }
  });

  return cachedDbPromise;
}

// =============================================================================
// PREFERENSI UI (LOCALSTORAGE)
// =============================================================================

export function loadUIPreferences(): DesignerUIPreferences {
  if (typeof window === "undefined") return DEFAULT_PREFERENCES;
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_PREFS_KEY);
    if (!raw) return DEFAULT_PREFERENCES;
    return { ...DEFAULT_PREFERENCES, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

export function saveUIPreferences(prefs: Partial<DesignerUIPreferences>): void {
  if (typeof window === "undefined") return;
  try {
    const current = loadUIPreferences();
    const updated = { ...current, ...prefs };
    localStorage.setItem(LOCAL_STORAGE_PREFS_KEY, JSON.stringify(updated));
  } catch (err) {
    console.warn("Gagal menyimpan preferensi ke LocalStorage:", err);
  }
}

// =============================================================================
// PERSISTENSI TEMPLATE
// =============================================================================

export function loadTemplatesFromLocalStorageCache(): LocalDesignerTemplate[] | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : null;
  } catch {
    return null;
  }
}

function stripHeavyFieldsForFastCache(
  templates: LocalDesignerTemplate[]
): LocalDesignerTemplate[] {
  return templates.map((t) => {
    const isLargeThumb =
      typeof t.thumbnail === "string" &&
      t.thumbnail.startsWith("data:") &&
      t.thumbnail.length > 60_000;
    return {
      ...t,
      thumbnail: isLargeThumb ? "/templates/wedding/couple-main.jpg" : t.thumbnail,
      combinedRawHtml: undefined,
      initialCombinedRawHtml: undefined,
      combinedRawCss: undefined,
      site_custom_code_head: undefined,
      page_custom_code_head: undefined,
      page_custom_code_footer: undefined,
      builderDocument: undefined,
      versionHistory: undefined,
      photoOverrides: undefined,
      audioUrl:
        typeof t.audioUrl === "string" && t.audioUrl.startsWith("data:")
          ? undefined
          : t.audioUrl,
    };
  });
}

export function saveTemplatesToLocalStorageCache(templates: LocalDesignerTemplate[]): void {
  if (typeof window === "undefined") return;
  try {
    const compact = stripHeavyFieldsForFastCache(templates);
    localStorage.setItem(LOCAL_STORAGE_CACHE_KEY, JSON.stringify(compact));
  } catch (err) {
    console.warn("Gagal menulis cache LocalStorage (mungkin melebihi kuota):", err);
  }
}

export async function loadTemplatesFromIndexedDB(): Promise<LocalDesignerTemplate[] | null> {
  const db = await openIndexedDB();
  if (!db) return loadTemplatesFromLocalStorageCache();

  return new Promise((resolve) => {
    try {
      const transaction = db.transaction([STORE_TEMPLATES], "readonly");
      const store = transaction.objectStore(STORE_TEMPLATES);
      const request = store.getAll();

      request.onsuccess = () => {
        const results = request.result as LocalDesignerTemplate[];
        if (Array.isArray(results) && results.length > 0) {
          saveTemplatesToLocalStorageCache(results);
          resolve(results);
        } else {
          resolve(loadTemplatesFromLocalStorageCache());
        }
      };

      request.onerror = () => resolve(loadTemplatesFromLocalStorageCache());
    } catch {
      resolve(loadTemplatesFromLocalStorageCache());
    }
  });
}

export interface StorageOperationResult {
  success: boolean;
  error?: string;
  isQuotaExceeded?: boolean;
}

/**
 * Memperoleh perkiraan penggunaan kuota penyimpanan browser (IndexedDB & Cache)
 */
export async function getStorageUsageEstimate(): Promise<{
  usage: number;
  quota: number;
  percentage: number;
  formattedUsage: string;
  formattedQuota: string;
} | null> {
  if (typeof navigator !== "undefined" && navigator.storage && navigator.storage.estimate) {
    try {
      const est = await navigator.storage.estimate();
      const usage = est.usage || 0;
      const quota = est.quota || 0;
      const percentage = quota > 0 ? Math.round((usage / quota) * 100) : 0;
      return {
        usage,
        quota,
        percentage,
        formattedUsage: formatByteSize(usage),
        formattedQuota: formatByteSize(quota),
      };
    } catch {
      return null;
    }
  }
  return null;
}

export async function persistTemplates(
  templates: LocalDesignerTemplate[]
): Promise<StorageOperationResult> {
  saveTemplatesToLocalStorageCache(templates);

  const db = await openIndexedDB();
  if (!db) return { success: true };

  return new Promise((resolve) => {
    try {
      const transaction = db.transaction([STORE_TEMPLATES], "readwrite");
      const store = transaction.objectStore(STORE_TEMPLATES);

      store.clear().onsuccess = () => {
        templates.forEach((template) => {
          store.put(template);
        });
      };

      transaction.oncomplete = () => resolve({ success: true });
      transaction.onerror = (event) => {
        const err = (event.target as any)?.error;
        const isQuota =
          err?.name === "QuotaExceededError" ||
          err?.code === 22 ||
          String(err?.message || "").includes("quota");
        console.warn("Gagal menyimpan template ke IndexedDB:", err);
        resolve({
          success: false,
          error: err?.message || "Storage error",
          isQuotaExceeded: isQuota,
        });
      };
    } catch (err: any) {
      const isQuota =
        err?.name === "QuotaExceededError" ||
        err?.code === 22 ||
        String(err?.message || "").includes("quota");
      console.warn("Exception saat menyimpan ke IndexedDB:", err);
      resolve({
        success: false,
        error: err?.message || "Storage exception",
        isQuotaExceeded: isQuota,
      });
    }
  });
}

// =============================================================================
// PERSISTENSI TEMA (THEME MANAGEMENT)
// =============================================================================

export function loadCustomThemesFromLocalStorage(): DesignerTheme[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_CUSTOM_THEMES_KEY);
    if (!raw) return [];
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

export function saveCustomThemesToLocalStorage(themes: DesignerTheme[]): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(LOCAL_STORAGE_CUSTOM_THEMES_KEY, JSON.stringify(themes));
  } catch (err) {
    console.warn("Gagal menyimpan tema kustom ke LocalStorage:", err);
  }
}

export async function loadThemesFromIndexedDB(): Promise<DesignerTheme[]> {
  const systemThemes = getSystemThemes();
  const db = await openIndexedDB();

  if (!db) {
    const custom = loadCustomThemesFromLocalStorage();
    return [...systemThemes, ...custom];
  }

  return new Promise((resolve) => {
    try {
      const transaction = db.transaction([STORE_THEMES], "readonly");
      const store = transaction.objectStore(STORE_THEMES);
      const request = store.getAll();

      request.onsuccess = () => {
        const customThemes = (request.result as DesignerTheme[]) || [];
        saveCustomThemesToLocalStorage(customThemes);
        resolve([...systemThemes, ...customThemes]);
      };

      request.onerror = () => {
        const custom = loadCustomThemesFromLocalStorage();
        resolve([...systemThemes, ...custom]);
      };
    } catch {
      const custom = loadCustomThemesFromLocalStorage();
      resolve([...systemThemes, ...custom]);
    }
  });
}

export async function saveCustomThemeToIndexedDB(theme: DesignerTheme): Promise<void> {
  // Simpan ke LocalStorage cache
  const current = loadCustomThemesFromLocalStorage().filter((t) => t.id !== theme.id);
  const updated = [theme, ...current];
  saveCustomThemesToLocalStorage(updated);

  const db = await openIndexedDB();
  if (!db) return;

  return new Promise((resolve) => {
    try {
      const transaction = db.transaction([STORE_THEMES], "readwrite");
      const store = transaction.objectStore(STORE_THEMES);
      store.put(theme);
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

export async function deleteCustomThemeFromIndexedDB(id: string): Promise<void> {
  const current = loadCustomThemesFromLocalStorage().filter((t) => t.id !== id);
  saveCustomThemesToLocalStorage(current);

  const db = await openIndexedDB();
  if (!db) return;

  return new Promise((resolve) => {
    try {
      const transaction = db.transaction([STORE_THEMES], "readwrite");
      const store = transaction.objectStore(STORE_THEMES);
      store.delete(id);
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

/**
 * Aturan Isolasi Tema (Theme Isolation Guarantee):
 * Menghasilkan snapshot konfigurasi tema independen untuk diterapkan ke template.
 * Perubahan di masa depan pada tema master TIDAK AKAN merusak tampilan template yang telah dipasangi tema.
 */
export function createThemeSnapshotForTemplate(theme: DesignerTheme): Record<string, unknown> {
  return {
    sourceThemeId: theme.id,
    sourceThemeName: theme.name,
    snapshotTimestamp: new Date().toISOString(),
    colorPalette: { ...theme.colorPalette },
    typography: { ...theme.typography },
    buttonStyle: { ...theme.buttonStyle },
    backgroundStyle: { ...theme.backgroundStyle },
  };
}

/**
 * Membuat variasi tema baru secara eksplisit (Theme Duplication)
 */
export function createThemeVariation(baseTheme: DesignerTheme, customName?: string): DesignerTheme {
  const uniqueId = `theme_var_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
  return {
    ...baseTheme,
    id: uniqueId,
    name: customName || `${baseTheme.name} (Variation)`,
    isSystem: false,
    colorPalette: { ...baseTheme.colorPalette },
    typography: { ...baseTheme.typography },
    buttonStyle: { ...baseTheme.buttonStyle },
    backgroundStyle: { ...baseTheme.backgroundStyle },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

// =============================================================================
// PERSISTENSI ASET (ASSET MANAGEMENT)
// =============================================================================

export function loadAssetsFromLocalStorage(): DesignerStoredAsset[] {
  if (typeof window === "undefined") return INITIAL_SEED_ASSETS;
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_ASSET_METADATA_KEY);
    if (!raw) return INITIAL_SEED_ASSETS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_SEED_ASSETS;
  } catch {
    return INITIAL_SEED_ASSETS;
  }
}

export function saveAssetsToLocalStorage(assets: DesignerStoredAsset[]): void {
  if (typeof window === "undefined") return;
  try {
    // Buang blob biner agar tidak melebihi kuota LocalStorage string
    const metaOnly = assets.map(({ blob, ...meta }) => meta);
    localStorage.setItem(LOCAL_STORAGE_ASSET_METADATA_KEY, JSON.stringify(metaOnly));
  } catch (err) {
    console.warn("Gagal menyimpan metadata aset ke LocalStorage:", err);
  }
}

export async function loadAssetsFromIndexedDB(): Promise<DesignerStoredAsset[]> {
  const db = await openIndexedDB();
  if (!db) return loadAssetsFromLocalStorage();

  return new Promise((resolve) => {
    try {
      const transaction = db.transaction([STORE_ASSETS], "readonly");
      const store = transaction.objectStore(STORE_ASSETS);
      const request = store.getAll();

      request.onsuccess = () => {
        const stored = request.result as DesignerStoredAsset[];
        if (Array.isArray(stored) && stored.length > 0) {
          // Buat Object URL untuk blob biner agar dapat langsung di-render oleh komponen <img>/audio/video
          const hydrated = stored.map((asset) => {
            if (asset.blob && typeof window !== "undefined") {
              try {
                const objectUrl = URL.createObjectURL(asset.blob);
                return { ...asset, previewUrl: objectUrl };
              } catch {
                return asset;
              }
            }
            return asset;
          });
          saveAssetsToLocalStorage(hydrated);
          resolve(hydrated);
        } else {
          // Jika IndexedDB kosong, inisialisasi dengan seed data awal
          const seeds = INITIAL_SEED_ASSETS;
          persistAssetsToIndexedDB(seeds);
          resolve(seeds);
        }
      };

      request.onerror = () => resolve(loadAssetsFromLocalStorage());
    } catch {
      resolve(loadAssetsFromLocalStorage());
    }
  });
}

export async function persistAssetsToIndexedDB(assets: DesignerStoredAsset[]): Promise<void> {
  saveAssetsToLocalStorage(assets);

  const db = await openIndexedDB();
  if (!db) return;

  return new Promise((resolve) => {
    try {
      const transaction = db.transaction([STORE_ASSETS], "readwrite");
      const store = transaction.objectStore(STORE_ASSETS);

      store.clear().onsuccess = () => {
        assets.forEach((asset) => {
          store.put(asset);
        });
      };

      transaction.oncomplete = () => resolve();
      transaction.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

export async function saveAssetToIndexedDB(asset: DesignerStoredAsset): Promise<void> {
  const db = await openIndexedDB();
  if (!db) {
    const current = loadAssetsFromLocalStorage();
    saveAssetsToLocalStorage([asset, ...current.filter((a) => a.id !== asset.id)]);
    return;
  }

  return new Promise((resolve) => {
    try {
      const transaction = db.transaction([STORE_ASSETS], "readwrite");
      const store = transaction.objectStore(STORE_ASSETS);
      store.put(asset);
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

export async function saveMediaBlobToIndexedDB(
  file: File,
  category: AssetCategory = "images"
): Promise<{ assetId: string; previewUrl: string }> {
  const assetId = `ast_bg_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  const previewUrl =
    typeof window !== "undefined" ? URL.createObjectURL(file) : "";

  if (previewUrl) {
    inMemoryBlobUrlCache.set(assetId, previewUrl);
  }

  const stored: DesignerStoredAsset = {
    id: assetId,
    name: file.name,
    fileName: file.name,
    category,
    mimeType: file.type || (category === "video" ? "video/mp4" : "image/jpeg"),
    fileSize: file.size,
    formattedSize: formatByteSize(file.size),
    blob: file,
    previewUrl,
    createdAt: new Date().toISOString(),
  };

  await saveAssetToIndexedDB(stored);
  return { assetId, previewUrl };
}

export async function getAssetBlobUrlFromIndexedDB(
  assetId: string
): Promise<string | null> {
  if (!assetId || typeof window === "undefined") return null;

  const cached = inMemoryBlobUrlCache.get(assetId);
  if (cached) return cached;

  const db = await openIndexedDB();
  if (!db) return null;

  return new Promise((resolve) => {
    try {
      const transaction = db.transaction([STORE_ASSETS], "readonly");
      const store = transaction.objectStore(STORE_ASSETS);
      const request = store.get(assetId);

      request.onsuccess = () => {
        const asset = request.result as DesignerStoredAsset | undefined;
        if (asset?.blob) {
          try {
            const url = URL.createObjectURL(asset.blob);
            inMemoryBlobUrlCache.set(assetId, url);
            resolve(url);
            return;
          } catch {
            // fallback below
          }
        }
        resolve(asset?.dataUrl || asset?.previewUrl || null);
      };
      request.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function deleteAssetFromIndexedDB(id: string): Promise<void> {
  inMemoryBlobUrlCache.delete(id);
  const current = await loadAssetsFromIndexedDB();
  const updated = current.filter((a) => a.id !== id);
  await persistAssetsToIndexedDB(updated);
}

// =============================================================================
// DIAGNOSIS ASET: UNUSED & MISSING ASSET IDENTIFICATION
// =============================================================================

export interface AssetUsageReport {
  unusedAssetIds: Set<string>;
  missingAssets: Array<{
    templateId: number;
    templateName: string;
    assetRef: string;
  }>;
  assetToTemplatesMap: Record<string, Array<{ id: number; name: string }>>;
}

/**
 * Memindai seluruh template untuk mengidentifikasi aset yang TIDAK DIGUNAKAN
 * serta referensi aset di template yang HILANG dari library lokal.
 */
export function inspectAssetUsage(
  templates: LocalDesignerTemplate[],
  assets: DesignerStoredAsset[]
): AssetUsageReport {
  const assetIdToTemplates: Record<string, Array<{ id: number; name: string }>> = {};
  const referencedAssetTokens = new Set<string>();
  const missingAssets: Array<{ templateId: number; templateName: string; assetRef: string }> = [];

  // 1. Catat seluruh asset token yang ada di pustaka (ID, fileName, dan previewUrl)
  const knownAssetTokens = new Map<string, string>(); // token -> asset.id
  assets.forEach((asset) => {
    knownAssetTokens.set(asset.id, asset.id);
    if (asset.fileName) knownAssetTokens.set(asset.fileName, asset.id);
    if (asset.previewUrl) knownAssetTokens.set(asset.previewUrl, asset.id);
  });

  // 2. Telusuri referensi aset di seluruh template
  templates.forEach((template) => {
    const refsInTemplate = new Set<string>();

    if (template.thumbnail) refsInTemplate.add(template.thumbnail);

    // Telusuri rekursif pada sections & builderDocument
    const scanObjectForAssets = (obj: unknown) => {
      if (!obj || typeof obj !== "object") return;
      if (Array.isArray(obj)) {
        obj.forEach(scanObjectForAssets);
        return;
      }
      const record = obj as Record<string, unknown>;
      for (const [key, val] of Object.entries(record)) {
        if (typeof val === "string") {
          const lKey = key.toLowerCase();
          const isAssetKey =
            lKey.includes("url") ||
            lKey.includes("src") ||
            lKey.includes("image") ||
            lKey.includes("audio") ||
            lKey.includes("assetid");

          if (isAssetKey && val.trim().length > 0) {
            refsInTemplate.add(val.trim());
          }
        } else if (typeof val === "object" && val !== null) {
          scanObjectForAssets(val);
        }
      }
    };

    if (template.builderDocument) scanObjectForAssets(template.builderDocument);
    if (template.sections) scanObjectForAssets(template.sections);

    // Cek masing-masing referensi
    refsInTemplate.forEach((ref) => {
      referencedAssetTokens.add(ref);
      const matchedAssetId = knownAssetTokens.get(ref);

      if (matchedAssetId) {
        if (!assetIdToTemplates[matchedAssetId]) {
          assetIdToTemplates[matchedAssetId] = [];
        }
        if (!assetIdToTemplates[matchedAssetId].some((t) => t.id === template.id)) {
          assetIdToTemplates[matchedAssetId].push({ id: template.id, name: template.name });
        }
      } else {
        // Terindikasi Missing Asset jika referensi berupa path internal/local ID tapi tidak ada di Library
        const looksLikeLocalRef =
          ref.startsWith("ast_") ||
          ref.startsWith("asset-") ||
          ref.startsWith("/templates/") ||
          ref.startsWith("blob:");

        if (looksLikeLocalRef) {
          missingAssets.push({
            templateId: template.id,
            templateName: template.name,
            assetRef: ref,
          });
        }
      }
    });
  });

  // 3. Tentukan Aset yang Tidak Digunakan (Unused)
  const unusedAssetIds = new Set<string>();
  assets.forEach((asset) => {
    const isReferenced =
      referencedAssetTokens.has(asset.id) ||
      (asset.fileName && referencedAssetTokens.has(asset.fileName)) ||
      (asset.previewUrl && referencedAssetTokens.has(asset.previewUrl)) ||
      (assetIdToTemplates[asset.id] && assetIdToTemplates[asset.id].length > 0);

    if (!isReferenced) {
      unusedAssetIds.add(asset.id);
    }
  });

  return {
    unusedAssetIds,
    missingAssets,
    assetToTemplatesMap: assetIdToTemplates,
  };
}

// =============================================================================
// EXPORT TEMPLATE TO JSON
// =============================================================================

export function exportTemplateToJSON(template: LocalDesignerTemplate): void {
  if (typeof window === "undefined") return;

  try {
    const builderDoc = template.builderDocument || {
      sections: [],
    };

    const templateJSON = serializeToTemplateJSON({
      document: builderDoc,
      templateId: template.id,
      metadata: {
        name: template.name,
        slug: template.slug,
        description: template.description,
        category_name: template.category_name,
        themeCategory: template.themeCategory || "Classic",
        primaryColor: template.primaryColor,
        secondaryColor: template.secondaryColor,
        packageTier: template.packageTier || "basic",
        status: template.status,
        themeId: template.themeId || "theme-minimalist",
        themeConfig: template.themeConfig || {},
      },
      packageTier: template.packageTier || "basic",
      status: template.status,
      themeId: template.themeId || "theme-minimalist",
      themeConfig: template.themeConfig || {},
      site_custom_code_head: template.site_custom_code_head,
      page_custom_code_head: template.page_custom_code_head,
      page_custom_code_footer: template.page_custom_code_footer,
      combinedRawCss: template.combinedRawCss,
      combinedRawHtml: template.combinedRawHtml,
    });

    const slug = template.slug || `template-${template.id}`;
    const filename = `inviteu-template-${slug}.json`;

    const jsonString = JSON.stringify(templateJSON, null, 2);
    const blob = new Blob([jsonString], { type: "application/json;charset=utf-8;" });
    const url = URL.createObjectURL(blob);

    const anchor = window.document.createElement("a");
    anchor.href = url;
    anchor.setAttribute("download", filename);
    window.document.body.appendChild(anchor);
    anchor.click();
    window.document.body.removeChild(anchor);
    URL.revokeObjectURL(url);
  } catch (err) {
    console.error("Gagal mengekspor template ke JSON:", err);
    throw err;
  }
}
