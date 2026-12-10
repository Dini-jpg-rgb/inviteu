/**
 * InviteU Designer Workspace - Real Backend API Client (backend-golang)
 *
 * Selaras 100% dengan backend-golang/docs/API_CONTRACT.md dan handler:
 * - user.go: GET /api/v1/users/me, PATCH /api/v1/users/me
 * - template.go: GET /api/v1/templates/categories
 * - template_catalog.go: GET /api/v1/templates
 * - template_detail.go: GET /api/v1/templates/:id
 * - template_write.go: POST /api/v1/templates, PATCH /api/v1/templates/:id, DELETE /api/v1/templates/:id
 * - template_json.go: GET /api/v1/templates/styles, POST /api/v1/templates/:id/import-json, GET /api/v1/templates/:id/export-json
 *
 * Keamanan:
 * - Tidak ada email, password, maupun token yang di-hardcode.
 * - Membaca token JWT asli dari localStorage ("inviteu_token") atau cookie ("token").
 * - Jika sesi tidak tersedia atau backend mengembalikan 401 Unauthorized,
 *   sesi dibersihkan dan pengguna diarahkan ke rute login Designer (/login/designer).
 */

import type { SectionConfig } from "@/components/builder/registry";
import type {
  EditableFieldDefinition,
  LocalDesignerTemplate,
} from "@/app/(designer)/designer/DesignerTemplatesContext";
import {
  getTierLabel,
  getTierLevel,
  sanitizeTemplateTitle,
  sanitizeTierCopy,
} from "@/app/(designer)/designer/utils/tierUtils";
import { normalizeDesignerStatus } from "@/app/(designer)/designer/components/DesignerStatusTag";

// =============================================================================
// 1. KONFIGURASI BASE URL & AUTH SESSION HELPERS
// =============================================================================

const DEFAULT_GOLANG_API_BASE = "http://localhost:8080/api/v1";

export function resolveDesignerApiBaseUrl(): string {
  const raw = (process.env.NEXT_PUBLIC_API_BASE_URL || "").trim();
  if (!raw) return DEFAULT_GOLANG_API_BASE;

  const trimmed = raw.replace(/\/+$/, "");
  if (/\/api\/v1$/i.test(trimmed)) return trimmed;
  if (/\/api$/i.test(trimmed)) return `${trimmed}/v1`;
  return `${trimmed}/api/v1`;
}

export interface DesignerUserProfile {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  role: string;
  status: string;
}

function readCookieValue(name: string): string | null {
  if (typeof document === "undefined") return null;
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const match = document.cookie.match(new RegExp(`(?:^|;\\s*)${escaped}=([^;]*)`));
  if (!match) return null;
  try {
    return decodeURIComponent(match[1]);
  } catch {
    return match[1];
  }
}

export function getStoredAuthToken(): string | null {
  if (typeof window === "undefined") return null;
  try {
    const lsToken = localStorage.getItem("inviteu_token")?.trim();
    if (lsToken) return lsToken;
  } catch {
    // Abaikan jika localStorage tidak tersedia
  }
  const cookieToken = readCookieValue("token")?.trim();
  return cookieToken || null;
}

export function getStoredAuthUser(): Partial<DesignerUserProfile> | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem("inviteu_user");
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === "object") {
      return {
        id: Number(parsed.id) || undefined,
        name: typeof parsed.name === "string" ? parsed.name : undefined,
        email: typeof parsed.email === "string" ? parsed.email : undefined,
        phone: typeof parsed.phone === "string" ? parsed.phone : null,
        role: typeof parsed.role === "string" ? parsed.role : undefined,
        status: typeof parsed.status === "string" ? parsed.status : undefined,
      };
    }
  } catch {
    // Abaikan parse error
  }
  return null;
}

export function syncStoredAuthUser(profile: DesignerUserProfile): void {
  if (typeof window === "undefined") return;
  try {
    const raw = localStorage.getItem("inviteu_user");
    const existing = raw ? JSON.parse(raw) : {};
    const merged = {
      ...existing,
      id: profile.id,
      name: profile.name,
      email: profile.email,
      phone: profile.phone ?? undefined,
      role: profile.role,
      status: profile.status,
    };
    localStorage.setItem("inviteu_user", JSON.stringify(merged));
  } catch {
    // Abaikan quota error
  }
}

export function clearStoredAuthSession(): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem("inviteu_token");
    localStorage.removeItem("inviteu_user");
    localStorage.removeItem("inviteu_partner");
  } catch {
    // ignore
  }
  if (typeof document !== "undefined") {
    document.cookie = "token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";
    document.cookie = "role=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";
  }
}

let isRedirectingToLogin = false;

export function redirectToDesignerLogin(callbackPath?: string): void {
  if (typeof window === "undefined") return;
  const currentPath =
    callbackPath || `${window.location.pathname}${window.location.search || ""}`;
  if (currentPath.startsWith("/login")) return;
  if (isRedirectingToLogin) return;

  isRedirectingToLogin = true;
  clearStoredAuthSession();
  const target = new URL("/login/designer", window.location.origin);
  if (currentPath.startsWith("/designer")) {
    target.searchParams.set("callbackUrl", currentPath);
  }
  window.location.replace(target.toString());
}

// =============================================================================
// 2. TIPE KONTRAK API BACKEND (backend-golang)
// =============================================================================

export interface BackendApiEnvelope<T> {
  success: boolean;
  message: string;
  data?: T;
  errors?: Record<string, string>;
}

export interface BackendTemplateCategory {
  id: number;
  name: string;
  slug: string;
  description?: string | null;
}

export interface BackendTemplateCatalogItem {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  price: string;
  style: string | null;
  color: string | null;
  tier: number | null;
  thumbnail_file_id: number | null;
  category: {
    id: number;
    name: string;
    slug: string;
  };
}

export interface BackendTemplateDetailField {
  id: number;
  field_key: string;
  label: string;
  field_type: string;
  default_value: string | null;
  is_required: boolean;
  is_editable: boolean;
  sort_order: number;
  validation_rules: Record<string, unknown> | null;
}

export interface BackendTemplateDetailSectionSettings {
  element_id?: string;
  widget_type?: string;
  raw_html?: string;
  template_html?: string;
  rendered_html?: string;
  raw_css?: string;
  raw_js?: string;
  raw_js_placement?: string;
  page_custom_code_head?: string;
  site_custom_code_head?: string;
  page_custom_code_footer?: string;
  raw_deps_page?: string;
  extracted_colors?: string[];
  [key: string]: unknown;
}

export interface BackendTemplateDetailSection {
  id: number;
  name: string;
  type: string;
  sort_order: number;
  is_required: boolean;
  is_editable: boolean;
  settings: BackendTemplateDetailSectionSettings | null;
  fields: BackendTemplateDetailField[];
}

export interface BackendTemplateDetailAsset {
  id: number;
  asset_type: string;
  asset_key: string | null;
  storage_file_id: number;
  sort_order: number;
}

export interface BackendTemplateDetail {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  price: string;
  style: string | null;
  color: string | null;
  tier: number | null;
  thumbnail_file_id: number | null;
  category: {
    id: number;
    name: string;
    slug: string;
  };
  sections: BackendTemplateDetailSection[];
  assets: BackendTemplateDetailAsset[];
}

export interface BackendTemplateWriteResponse {
  id: number;
  category_id: number;
  designer_id: number;
  name: string;
  slug: string;
  description: string | null;
  thumbnail_file_id: number | null;
  price: string;
  style: string | null;
  color: string | null;
  tier: number | null;
  status: string;
  created_at: string;
  updated_at: string;
}

export interface BackendImportJsonResponse {
  template_id: number;
  sections_count: number;
  fields_count: number;
  extracted_colors: string[];
  color: string | null;
  sections: BackendTemplateDetailSection[];
}

export interface CreateBackendTemplatePayload {
  name: string;
  category_id: number;
  slug?: string;
  description?: string | null;
  price?: number;
  style?: string | null;
  theme?: string | null;
  color?: string | null;
  thumbnail_file_id?: number | null;
  tier?: 1 | 2 | 3;
}

export interface UpdateBackendTemplatePayload {
  name?: string;
  category_id?: number;
  slug?: string;
  description?: string | null;
  price?: number;
  style?: string | null;
  theme?: string | null;
  color?: string | null;
  thumbnail_file_id?: number | null;
  tier?: 1 | 2 | 3;
}

// =============================================================================
// 3. ERROR CLASS & HTTP FETCHER
// =============================================================================

export class DesignerApiError extends Error {
  status: number;
  errors?: Record<string, string>;
  isUnauthorized: boolean;
  isForbidden: boolean;
  isNotFound: boolean;
  isConflict: boolean;
  isNetworkError: boolean;

  constructor(
    status: number,
    message: string,
    options?: { errors?: Record<string, string>; isNetworkError?: boolean }
  ) {
    super(message);
    this.name = "DesignerApiError";
    this.status = status;
    this.errors = options?.errors;
    this.isUnauthorized = status === 401;
    this.isForbidden = status === 403;
    this.isNotFound = status === 404;
    this.isConflict = status === 409;
    this.isNetworkError = Boolean(options?.isNetworkError);
  }
}

interface DesignerFetchOptions {
  method?: "GET" | "POST" | "PATCH" | "PUT" | "DELETE";
  body?: unknown;
  auth?: boolean;
  timeoutMs?: number;
  rawResponse?: boolean;
  skipUnauthorizedRedirect?: boolean;
}

function formatBackendValidationMessage(
  fallbackMessage: string,
  errors?: Record<string, string>
): string {
  if (!errors || Object.keys(errors).length === 0) return fallbackMessage;
  const firstDetail = Object.values(errors).find((v) => Boolean(v && v.trim()));
  if (!firstDetail) return fallbackMessage;
  if (fallbackMessage && fallbackMessage.toLowerCase() !== "validation failed") {
    return `${fallbackMessage}: ${firstDetail}`;
  }
  return firstDetail;
}

async function designerFetch<T>(
  path: string,
  options: DesignerFetchOptions = {}
): Promise<T> {
  const {
    method = "GET",
    body,
    auth = false,
    timeoutMs = 15000,
    rawResponse = false,
    skipUnauthorizedRedirect = false,
  } = options;

  const baseUrl = resolveDesignerApiBaseUrl();
  const url = `${baseUrl}${path.startsWith("/") ? path : `/${path}`}`;

  const headers: Record<string, string> = {
    Accept: "application/json",
  };

  if (auth) {
    const token = getStoredAuthToken();
    if (!token) {
      if (!skipUnauthorizedRedirect) {
        redirectToDesignerLogin();
      }
      throw new DesignerApiError(401, "Sesi login tidak ditemukan. Silakan masuk kembali.");
    }
    headers.Authorization = `Bearer ${token}`;
  }

  let fetchBody: BodyInit | undefined;
  if (body instanceof FormData) {
    fetchBody = body;
  } else if (typeof body === "string") {
    headers["Content-Type"] = "application/json";
    fetchBody = body;
  } else if (body !== undefined) {
    headers["Content-Type"] = "application/json";
    fetchBody = JSON.stringify(body);
  }

  const controller = new AbortController();
  const timeoutHandle = setTimeout(() => controller.abort(), timeoutMs);

  let response: Response;
  try {
    response = await fetch(url, {
      method,
      headers,
      body: fetchBody,
      signal: controller.signal,
      cache: "no-store",
    });
  } catch (err: unknown) {
    clearTimeout(timeoutHandle);
    const isAbort = err instanceof Error && err.name === "AbortError";
    throw new DesignerApiError(
      0,
      isAbort
        ? "Permintaan ke server backend melebihi batas waktu."
        : "Tidak dapat terhubung ke server backend InviteU.",
      { isNetworkError: true }
    );
  } finally {
    clearTimeout(timeoutHandle);
  }

  let parsed: unknown = null;
  const contentType = response.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    try {
      parsed = await response.json();
    } catch {
      parsed = null;
    }
  } else {
    const text = await response.text().catch(() => "");
    try {
      parsed = text ? JSON.parse(text) : null;
    } catch {
      parsed = text;
    }
  }

  if (!response.ok) {
    const envelope = (parsed && typeof parsed === "object"
      ? parsed
      : {}) as Partial<BackendApiEnvelope<unknown>>;
    const errMsg = formatBackendValidationMessage(
      envelope.message || `Permintaan gagal (HTTP ${response.status})`,
      envelope.errors
    );

    if (response.status === 401 && auth && !skipUnauthorizedRedirect) {
      redirectToDesignerLogin();
    }

    throw new DesignerApiError(response.status, errMsg, {
      errors: envelope.errors,
    });
  }

  if (rawResponse) {
    return parsed as T;
  }

  const envelope = parsed as BackendApiEnvelope<T>;
  if (envelope && typeof envelope === "object" && "data" in envelope) {
    return envelope.data as T;
  }
  return parsed as T;
}

// =============================================================================
// 4. ENDPOINT WRAPPERS (100% SESUAI KONTRAK BACKEND-GOLANG)
// =============================================================================

export async function fetchCurrentDesignerProfile(options?: {
  skipUnauthorizedRedirect?: boolean;
}): Promise<DesignerUserProfile> {
  const data = await designerFetch<{ user: DesignerUserProfile }>("/users/me", {
    method: "GET",
    auth: true,
    skipUnauthorizedRedirect: options?.skipUnauthorizedRedirect,
  });
  if (data?.user) {
    syncStoredAuthUser(data.user);
  }
  return data.user;
}

export async function updateCurrentDesignerProfile(payload: {
  name?: string;
  phone?: string;
}): Promise<DesignerUserProfile> {
  const data = await designerFetch<{ user: DesignerUserProfile }>("/users/me", {
    method: "PATCH",
    auth: true,
    body: payload,
  });
  if (data?.user) {
    syncStoredAuthUser(data.user);
  }
  return data.user;
}

export async function fetchTemplateCategories(): Promise<BackendTemplateCategory[]> {
  const data = await designerFetch<{ categories: BackendTemplateCategory[] }>(
    "/templates/categories",
    { method: "GET", auth: false }
  );
  return Array.isArray(data?.categories) ? data.categories : [];
}

export async function fetchTemplateStyles(q?: string): Promise<string[]> {
  const query = q?.trim() ? `?q=${encodeURIComponent(q.trim())}` : "";
  const data = await designerFetch<{ styles: string[] }>(
    `/templates/styles${query}`,
    { method: "GET", auth: false }
  );
  return Array.isArray(data?.styles) ? data.styles : [];
}

export interface PublishedTemplatesPageResult {
  templates: BackendTemplateCatalogItem[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    total_pages: number;
  };
}

export async function fetchPublishedTemplatesPage(params?: {
  page?: number;
  limit?: number;
  category?: string;
  tier?: 1 | 2 | 3;
  q?: string;
  style?: string;
  color?: string;
  sort?: "newest" | "price_asc" | "price_desc" | "name_asc";
}): Promise<PublishedTemplatesPageResult> {
  const qs = new URLSearchParams();
  if (params?.page) qs.set("page", String(params.page));
  if (params?.limit) qs.set("limit", String(Math.min(50, Math.max(1, params.limit))));
  if (params?.category) qs.set("category", params.category);
  if (params?.tier) qs.set("tier", String(params.tier));
  if (params?.q) qs.set("q", params.q);
  if (params?.style) qs.set("style", params.style);
  if (params?.color) qs.set("color", params.color);
  if (params?.sort) qs.set("sort", params.sort);

  const suffix = qs.toString() ? `?${qs.toString()}` : "";
  const data = await designerFetch<PublishedTemplatesPageResult>(
    `/templates${suffix}`,
    { method: "GET", auth: false }
  );
  return {
    templates: Array.isArray(data?.templates) ? data.templates : [],
    pagination: data?.pagination || {
      page: params?.page || 1,
      limit: params?.limit || 50,
      total: 0,
      total_pages: 1,
    },
  };
}

export async function fetchAllPublishedTemplates(): Promise<BackendTemplateCatalogItem[]> {
  const firstPage = await fetchPublishedTemplatesPage({ page: 1, limit: 50, sort: "newest" });
  const totalPages = Math.min(firstPage.pagination.total_pages || 1, 20);
  if (totalPages <= 1) {
    return firstPage.templates;
  }

  const remainingPages = await Promise.all(
    Array.from({ length: totalPages - 1 }, (_, i) =>
      fetchPublishedTemplatesPage({ page: i + 2, limit: 50, sort: "newest" })
        .then((res) => res.templates)
        .catch(() => [] as BackendTemplateCatalogItem[])
    )
  );

  const combined = [...firstPage.templates, ...remainingPages.flat()];
  const deduped = new Map<number, BackendTemplateCatalogItem>();
  combined.forEach((item) => {
    if (!deduped.has(item.id)) deduped.set(item.id, item);
  });
  return Array.from(deduped.values());
}

export async function fetchTemplateDetailById(
  id: number
): Promise<BackendTemplateDetail | null> {
  try {
    const data = await designerFetch<{ template: BackendTemplateDetail }>(
      `/templates/${id}`,
      { method: "GET", auth: false }
    );
    return data?.template || null;
  } catch (err) {
    if (err instanceof DesignerApiError && err.isNotFound) {
      return null;
    }
    throw err;
  }
}

export async function createTemplateOnBackend(
  payload: CreateBackendTemplatePayload
): Promise<BackendTemplateWriteResponse> {
  return designerFetch<BackendTemplateWriteResponse>("/templates", {
    method: "POST",
    auth: true,
    body: payload,
  });
}

export async function updateTemplateOnBackend(
  id: number,
  payload: UpdateBackendTemplatePayload
): Promise<BackendTemplateWriteResponse> {
  return designerFetch<BackendTemplateWriteResponse>(`/templates/${id}`, {
    method: "PATCH",
    auth: true,
    body: payload,
  });
}

export async function deleteTemplateOnBackend(id: number): Promise<void> {
  await designerFetch<unknown>(`/templates/${id}`, {
    method: "DELETE",
    auth: true,
  });
}

export async function importTemplateJsonOnBackend(
  id: number,
  input: File | Record<string, unknown> | string
): Promise<BackendImportJsonResponse> {
  let body: BodyInit | Record<string, unknown>;
  if (input instanceof File) {
    const formData = new FormData();
    formData.append("file", input, input.name);
    body = formData;
  } else if (typeof input === "string") {
    body = input;
  } else {
    body = input;
  }

  return designerFetch<BackendImportJsonResponse>(`/templates/${id}/import-json`, {
    method: "POST",
    auth: true,
    body,
    timeoutMs: 45000,
  });
}

export interface ElementorExportDoc {
  content: Array<{
    id: string;
    settings: Record<string, unknown> | unknown[];
    elements: Array<{
      id: string;
      settings: Record<string, unknown>;
      elements: unknown[];
      isInner: boolean;
      widgetType?: string;
      elType: string;
    }>;
    isInner: boolean;
    widgetType?: string;
    elType: string;
  }>;
  page_settings: unknown;
  version: string;
  title: string;
  type: string;
}

export async function exportTemplateJsonFromBackend(
  id: number
): Promise<ElementorExportDoc | null> {
  try {
    return await designerFetch<ElementorExportDoc>(`/templates/${id}/export-json`, {
      method: "GET",
      auth: true,
      rawResponse: true,
      skipUnauthorizedRedirect: true,
    });
  } catch (err) {
    if (
      err instanceof DesignerApiError &&
      (err.isNotFound || err.isForbidden || err.status === 400)
    ) {
      return null;
    }
    throw err;
  }
}

// =============================================================================
// 5. MAPPERS: BACKEND DATA <-> DESIGNER WORKSPACE MODEL
// =============================================================================

const KNOWN_SLUG_VISUAL_DEFAULTS: Record<
  string,
  { thumbnail: string; partnerThemeSlug?: string; primaryColor?: string }
> = {
  "javanesse-elegant": {
    thumbnail: "/templates/javanesse-elegant/Cover 2 - End.png",
    partnerThemeSlug: "javanesse-elegant",
    primaryColor: "#243320",
  },
  "javanese-elegant": {
    thumbnail: "/templates/javanesse-elegant/Cover 2 - End.png",
    partnerThemeSlug: "javanesse-elegant",
    primaryColor: "#243320",
  },
  "emerald-gold-basic": {
    thumbnail: "/templates/emerald-gold-basic/thumbnail.png",
    partnerThemeSlug: "emerald-gold-basic",
    primaryColor: "#0f4a38",
  },
  "bali-tropical": {
    thumbnail: "/templates/bali-tropical/thumbnail.png",
    partnerThemeSlug: "bali-tropical",
    primaryColor: "#d7ab58",
  },
  wedding: {
    thumbnail: "/templates/wedding/couple-main.jpg",
    partnerThemeSlug: "wedding",
    primaryColor: "#8b7e66",
  },
};

export function extractColorsFromBackendColorField(
  color?: string | null,
  extractedColors?: string[]
): { primary: string; secondary: string } {
  const candidates: string[] = [];
  if (Array.isArray(extractedColors)) {
    extractedColors.forEach((c) => {
      if (typeof c === "string" && /^#[0-9a-f]{3,8}$/i.test(c.trim())) {
        candidates.push(c.trim());
      }
    });
  }
  if (color) {
    const matches = color.match(/#[0-9a-f]{3,8}/gi);
    if (matches) {
      matches.forEach((hex) => candidates.push(hex));
    }
  }
  // Pilih warna non-putih sebagai primary bila tersedia
  const nonWhite = candidates.filter(
    (c) => !["#fff", "#ffffff", "#fefefe", "#fafafa"].includes(c.toLowerCase())
  );
  const primary = nonWhite[0] || candidates[0] || "#3D2516";
  const secondary = nonWhite[1] || candidates[1] || "#F5A638";
  return { primary, secondary };
}

function isUsableImageUrl(url?: string | null): boolean {
  if (!url) return false;
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (/^https?:\/\/(?:localhost|127\.0\.0\.1)(?::\d+)?\//i.test(trimmed)) return false;
  return (
    trimmed.startsWith("https://") ||
    trimmed.startsWith("http://") ||
    trimmed.startsWith("data:image/") ||
    trimmed.startsWith("/")
  );
}

function extractFirstImageFromSections(
  sections: BackendTemplateDetailSection[]
): string | null {
  for (const sec of sections) {
    for (const field of sec.fields || []) {
      if (field.field_type === "image" && isUsableImageUrl(field.default_value)) {
        return field.default_value!.trim();
      }
    }
    const html = sec.settings?.rendered_html || sec.settings?.raw_html || "";
    const imgMatch = html.match(/<img\b[^>]*\bsrc=["']([^"']+)["']/i);
    if (imgMatch?.[1] && isUsableImageUrl(imgMatch[1])) {
      return imgMatch[1].trim();
    }
  }
  return null;
}

function mapBackendSectionTypeToBuilderType(
  rawType: string,
  index: number,
  total: number
): SectionConfig["type"] {
  const lower = (rawType || "").toLowerCase();
  if (index === 0 || lower === "hero" || lower === "cover") return "cover";
  if (index === total - 1 && (lower === "closing" || lower === "salam")) return "quote_banner";
  if (lower.includes("event") || lower.includes("acara")) return "event_details";
  if (lower.includes("countdown")) return "countdown";
  if (lower.includes("gallery") || lower.includes("galeri")) return "gallery";
  if (lower.includes("gift") || lower.includes("hadiah")) return "digital_gift";
  if (lower.includes("rsvp")) return "rsvp";
  if (lower.includes("story") || lower.includes("kisah")) return "love_story";
  return "quote_banner";
}

export function extractContentPatchFromBackendSections(
  sections: BackendTemplateDetailSection[],
  primaryColor: string,
  fallbackThumbnail: string
): Partial<LocalDesignerTemplate> {
  const sorted = [...sections].sort((a, b) => a.sort_order - b.sort_order || a.id - b.id);

  let siteHead = "";
  let pageHead = "";
  let pageFooter = "";
  const htmlChunks: string[] = [];
  const cssChunks: string[] = [];
  const editableFields: EditableFieldDefinition[] = [];
  let extractedColors: string[] = [];

  const mappedSections: SectionConfig[] = sorted.map((sec, idx) => {
    const settings = sec.settings || {};
    const renderedOrRaw = settings.rendered_html || settings.raw_html || "";
    if (renderedOrRaw.trim()) htmlChunks.push(renderedOrRaw);
    if (settings.raw_css?.trim()) cssChunks.push(settings.raw_css);
    if (!siteHead && settings.site_custom_code_head) siteHead = settings.site_custom_code_head;
    if (!pageHead && settings.page_custom_code_head) pageHead = settings.page_custom_code_head;
    if (!pageFooter && settings.page_custom_code_footer) pageFooter = settings.page_custom_code_footer;
    if (
      extractedColors.length === 0 &&
      Array.isArray(settings.extracted_colors) &&
      settings.extracted_colors.length > 0
    ) {
      extractedColors = settings.extracted_colors;
    }

    (sec.fields || []).forEach((f) => {
      editableFields.push({
        block_key: sec.type || "section",
        field_key: f.field_key,
        label: f.label,
      });
    });

    const mappedType = mapBackendSectionTypeToBuilderType(sec.type, idx, sorted.length);
    const isLast = idx === sorted.length - 1;
    const sectionRole = idx === 0 ? "cover" : isLast ? "closing" : sec.type;

    return {
      id: `sec-be-${sec.id}`,
      type: mappedType,
      name: sec.name || `Section ${idx + 1}`,
      sortOrder: idx,
      visible: true,
      settings: {
        alignment: "center",
        backgroundColor: "#ffffff",
        textColor: "#24140B",
        accentColor: primaryColor || "#F5A638",
        ...(renderedOrRaw ? { raw_html: renderedOrRaw } : {}),
        ...(settings.raw_css ? { raw_css: settings.raw_css } : {}),
      },
      content: {
        title: sec.name || `Section ${idx + 1}`,
        ...(mappedType === "cover" ? { imageUrl: fallbackThumbnail } : {}),
      },
      // Metadata tambahan untuk validasi struktur & preview Elementor
      ...(sectionRole ? ({ role: sectionRole } as Record<string, unknown>) : {}),
      ...(renderedOrRaw ? ({ raw_html: renderedOrRaw } as Record<string, unknown>) : {}),
    } as SectionConfig;
  });

  const combinedRawHtml = htmlChunks.join("\n").trim();
  const combinedRawCss = cssChunks.join("\n").trim();
  const discoveredThumb = extractFirstImageFromSections(sorted);

  return {
    sections: mappedSections,
    ...(combinedRawHtml
      ? {
          combinedRawHtml,
          initialCombinedRawHtml: combinedRawHtml,
        }
      : {}),
    ...(combinedRawCss ? { combinedRawCss } : {}),
    ...(siteHead ? { site_custom_code_head: siteHead } : {}),
    ...(pageHead ? { page_custom_code_head: pageHead } : {}),
    ...(pageFooter ? { page_custom_code_footer: pageFooter } : {}),
    ...(editableFields.length > 0 ? { editableFields } : {}),
    ...(discoveredThumb ? { thumbnail: discoveredThumb } : {}),
    ...(extractedColors.length > 0
      ? {
          primaryColor: extractColorsFromBackendColorField(null, extractedColors).primary,
          secondaryColor: extractColorsFromBackendColorField(null, extractedColors).secondary,
        }
      : {}),
  };
}

export function mapBackendCatalogItemToDesignerTemplate(
  row: BackendTemplateCatalogItem,
  existingLocal?: LocalDesignerTemplate
): LocalDesignerTemplate {
  const slugKey = String(row.slug || "").toLowerCase();
  const visualHint = KNOWN_SLUG_VISUAL_DEFAULTS[slugKey];
  const colors = extractColorsFromBackendColorField(row.color);
  const primaryColor =
    existingLocal?.primaryColor || visualHint?.primaryColor || colors.primary;
  const secondaryColor = existingLocal?.secondaryColor || colors.secondary;
  const now = new Date().toISOString();

  const resolvedThumbnail =
    existingLocal?.thumbnail ||
    visualHint?.thumbnail ||
    "/templates/wedding/couple-main.jpg";

  const tierLabel = getTierLabel(row.tier ?? existingLocal?.packageTier ?? 1);
  const styleVal = (row.style || existingLocal?.style || "Elegant").trim();

  return {
    ...(existingLocal || {}),
    id: row.id,
    category_id: row.category?.id ?? existingLocal?.category_id ?? 1,
    designer_id: existingLocal?.designer_id ?? 0,
    partnerThemeSlug: existingLocal?.partnerThemeSlug ?? visualHint?.partnerThemeSlug,
    name: sanitizeTemplateTitle(row.name || existingLocal?.name || `Template #${row.id}`),
    description: sanitizeTierCopy(row.description ?? existingLocal?.description ?? ""),
    slug: row.slug,
    category_name: row.category?.name || existingLocal?.category_name || "Wedding",
    style: styleVal,
    color: row.color ?? existingLocal?.color ?? "",
    price: row.price ?? existingLocal?.price ?? "0",
    themeCategory: styleVal,
    status: "approved", // GET /api/v1/templates hanya mengembalikan status 'publish'
    packageTier: tierLabel,
    themeId: existingLocal?.themeId || visualHint?.partnerThemeSlug || row.slug,
    themeConfig: existingLocal?.themeConfig || {
      colorPalette: {
        primary: primaryColor,
        secondary: secondaryColor,
        accent: "#C5A880",
        background: "#FAF8F5",
      },
    },
    rejection_note: null,
    primaryColor,
    secondaryColor,
    thumbnail: resolvedThumbnail,
    thumbnail_file_id: row.thumbnail_file_id ?? existingLocal?.thumbnail_file_id ?? null,
    version: existingLocal?.version || "1.0.0",
    created_at: existingLocal?.created_at || now,
    updated_at: existingLocal?.updated_at || now,
    sections: existingLocal?.sections || [],
    backendSynced: true,
    backendStatus: "publish",
  };
}

export function mapBackendDetailToDesignerTemplate(
  detail: BackendTemplateDetail,
  existingLocal?: LocalDesignerTemplate
): LocalDesignerTemplate {
  const base = mapBackendCatalogItemToDesignerTemplate(
    {
      id: detail.id,
      name: detail.name,
      slug: detail.slug,
      description: detail.description,
      price: detail.price,
      style: detail.style,
      color: detail.color,
      tier: detail.tier,
      thumbnail_file_id: detail.thumbnail_file_id,
      category: detail.category,
    },
    existingLocal
  );

  const sectionPatch = extractContentPatchFromBackendSections(
    detail.sections || [],
    base.primaryColor,
    base.thumbnail
  );

  return {
    ...base,
    ...sectionPatch,
    // Pertahankan thumbnail override dari user jika ada data URL / kustom
    thumbnail:
      existingLocal?.thumbnail && existingLocal.thumbnail.startsWith("data:")
        ? existingLocal.thumbnail
        : sectionPatch.thumbnail || base.thumbnail,
    backendSectionsLoaded: true,
    backendSynced: true,
    backendStatus: "publish",
  };
}

export function mapBackendWriteResponseToDesignerTemplate(
  res: BackendTemplateWriteResponse,
  categoryName: string,
  existingLocal?: LocalDesignerTemplate
): LocalDesignerTemplate {
  const colors = extractColorsFromBackendColorField(res.color);
  const normalizedStatus = normalizeDesignerStatus(res.status);
  const styleVal = (res.style || existingLocal?.style || "Elegant").trim();

  return {
    ...(existingLocal || {}),
    id: res.id,
    category_id: res.category_id,
    designer_id: res.designer_id,
    name: sanitizeTemplateTitle(res.name),
    description: sanitizeTierCopy(res.description ?? ""),
    slug: res.slug,
    category_name: categoryName || existingLocal?.category_name || "Wedding",
    style: styleVal,
    color: res.color ?? existingLocal?.color ?? "",
    price: res.price ?? "0",
    themeCategory: styleVal,
    status: normalizedStatus,
    packageTier: getTierLabel(res.tier ?? existingLocal?.packageTier ?? 1),
    themeId: existingLocal?.themeId || res.slug,
    rejection_note:
      normalizedStatus === "rejected" ? existingLocal?.rejection_note ?? null : null,
    primaryColor: existingLocal?.primaryColor || colors.primary,
    secondaryColor: existingLocal?.secondaryColor || colors.secondary,
    thumbnail: existingLocal?.thumbnail || "/templates/wedding/couple-main.jpg",
    thumbnail_file_id: res.thumbnail_file_id ?? null,
    version: existingLocal?.version || "1.0.0",
    created_at: res.created_at || existingLocal?.created_at || new Date().toISOString(),
    updated_at: res.updated_at || new Date().toISOString(),
    sections: existingLocal?.sections || [],
    backendSynced: true,
    backendStatus: res.status,
  };
}

export function mapElementorExportDocToTemplatePatch(
  doc: ElementorExportDoc,
  primaryColor: string,
  fallbackThumbnail: string
): Partial<LocalDesignerTemplate> {
  const widgets: Array<{ id: string; settings: Record<string, unknown> }> = [];
  const walk = (nodes: unknown[]) => {
    for (const node of nodes || []) {
      if (!node || typeof node !== "object") continue;
      const el = node as {
        id?: string;
        elType?: string;
        settings?: Record<string, unknown>;
        elements?: unknown[];
      };
      if (
        el.elType === "widget" &&
        el.settings &&
        typeof el.settings === "object" &&
        typeof el.settings.raw_html === "string" &&
        el.settings.raw_html.trim()
      ) {
        widgets.push({ id: el.id || `w-${widgets.length + 1}`, settings: el.settings });
        continue;
      }
      if (Array.isArray(el.elements) && el.elements.length > 0) {
        walk(el.elements);
      }
    }
  };
  walk(doc.content || []);

  if (widgets.length === 0) return {};

  const pseudoSections: BackendTemplateDetailSection[] = widgets.map((w, idx) => ({
    id: idx + 1,
    name: String(w.settings._title || `Section ${idx + 1}`),
    type: idx === 0 ? "hero" : idx === widgets.length - 1 ? "closing" : "custom",
    sort_order: idx + 1,
    is_required: true,
    is_editable: true,
    settings: {
      element_id: w.id,
      raw_html: String(w.settings.raw_html || ""),
      rendered_html: String(w.settings.raw_html || ""),
      raw_css: String(w.settings.raw_css || ""),
      raw_js: String(w.settings.raw_js || ""),
      page_custom_code_head: String(w.settings.page_custom_code_head || ""),
      site_custom_code_head: String(w.settings.site_custom_code_head || ""),
      page_custom_code_footer: String(w.settings.page_custom_code_footer || ""),
    },
    fields: [],
  }));

  return {
    ...extractContentPatchFromBackendSections(
      pseudoSections,
      primaryColor,
      fallbackThumbnail
    ),
    backendSectionsLoaded: true,
  };
}

/**
 * Membangun payload Elementor/UiChemy JSON dari template yang sudah diedit kontennya
 * agar dapat disimpan kembali ke PostgreSQL melalui POST /api/v1/templates/:id/import-json.
 */
export function buildElementorJsonForBackendImport(
  template: LocalDesignerTemplate,
  overrideHtml?: string
): ElementorExportDoc | null {
  const html = (overrideHtml ?? template.combinedRawHtml ?? "").trim();
  if (!html) return null;

  return {
    content: [
      {
        id: `root_${template.id}`,
        settings: {
          _title: template.name,
          content_width: "full",
        },
        elements: [
          {
            id: `sec_${template.id}_1`,
            elType: "widget",
            widgetType: "uichemy-composer",
            isInner: false,
            elements: [],
            settings: {
              _title: template.name || "Cover",
              raw_html: html,
              raw_css: template.combinedRawCss || "",
              page_custom_code_head: template.page_custom_code_head || "",
              site_custom_code_head: template.site_custom_code_head || "",
              page_custom_code_footer: template.page_custom_code_footer || "",
            },
          },
        ],
        isInner: false,
        elType: "container",
      },
    ],
    page_settings: [],
    version: "0.4",
    title: template.name || "InviteU Template",
    type: "page",
  };
}

/**
 * Memeriksa apakah raw JSON text merupakan format WordPress Elementor / UiChemy
 * yang diterima oleh POST /api/v1/templates/:id/import-json.
 */
export function isElementorBackendJson(rawTextOrObj: string | Record<string, unknown>): boolean {
  try {
    const obj =
      typeof rawTextOrObj === "string"
        ? (JSON.parse(rawTextOrObj) as Record<string, unknown>)
        : rawTextOrObj;
    if (!obj || !Array.isArray(obj.content) || obj.content.length === 0) return false;

    const hasRawHtml = (nodes: unknown[]): boolean => {
      for (const node of nodes) {
        if (!node || typeof node !== "object") continue;
        const el = node as {
          elType?: string;
          settings?: Record<string, unknown>;
          elements?: unknown[];
        };
        if (
          el.elType === "widget" &&
          el.settings &&
          typeof el.settings === "object" &&
          typeof el.settings.raw_html === "string" &&
          el.settings.raw_html.trim().length > 0
        ) {
          return true;
        }
        if (Array.isArray(el.elements) && hasRawHtml(el.elements)) return true;
      }
      return false;
    };

    return hasRawHtml(obj.content);
  } catch {
    return false;
  }
}

export function resolveTierNumberForBackend(rawTier?: string | number | null): 1 | 2 | 3 {
  return getTierLevel(rawTier);
}
