import {
  ApiError,
  apiRequest,
  getStoredAuthToken,
  isLegacyMockToken,
  resolveApiBaseUrl,
} from "./api-client";
import {
  getPartnerTemplateBySlug,
  PartnerTemplateItem,
} from "@/app/(partner)/templates/data";

export interface BackendTemplateCategory {
  id: number;
  name: string;
  slug: string;
  description?: string | null;
}

export interface BackendTemplateColorPalette {
  swatches?: string[];
  categories?: string[];
  primary?: string;
  secondary?: string;
}

export interface BackendTemplateCatalogItem {
  id: number;
  designer_id?: number;
  designer_name?: string | null;
  designer_email?: string | null;
  name: string;
  slug: string;
  description: string | null;
  price: string;
  style: string | null;
  color: string | null;
  tier: number | null;
  status?: string;
  thumbnail_file_id: number | null;
  thumbnail_url?: string | null;
  rejection_note?: string | null;
  detected_widgets?: string[];
  support_video_greeting?: boolean;
  color_palette?: BackendTemplateColorPalette | null;
  sections_count?: number;
  category: {
    id: number;
    name: string;
    slug: string;
  };
  created_at?: string;
  updated_at?: string;
}

export interface BackendTemplatePagination {
  page: number;
  limit: number;
  total: number;
  total_pages: number;
}

export interface BackendTemplateListData {
  templates: BackendTemplateCatalogItem[];
  pagination: BackendTemplatePagination;
}

export interface BackendTemplateAsset {
  id: number;
  template_id?: number;
  asset_type: string;
  asset_key: string | null;
  storage_file_id: number;
  sort_order: number;
  original_name?: string | null;
  mime_type?: string | null;
  size?: number | null;
  url?: string;
}

export function resolveBackendAssetUrl(rawUrl?: string | null): string {
  const trimmed = (rawUrl || "").trim();
  if (!trimmed) return "";
  if (
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("data:") ||
    trimmed.startsWith("blob:")
  ) {
    return trimmed;
  }
  if (trimmed.startsWith("/api/")) {
    const backendOrigin = resolveApiBaseUrl().replace(/\/api\/v1$/i, "");
    return `${backendOrigin}${trimmed}`;
  }
  return trimmed;
}

export interface BackendTemplateDetail extends BackendTemplateCatalogItem {
  sections?: Array<{
    id: number;
    name: string;
    type: string;
    sort_order: number;
    is_required: boolean;
    is_editable: boolean;
    settings?: Record<string, unknown>;
    fields?: Array<{
      id: number;
      field_key: string;
      label: string;
      field_type: string;
      default_value: string | null;
      is_required: boolean;
      is_editable: boolean;
      sort_order: number;
    }>;
  }>;
  assets?: BackendTemplateAsset[];
}

export interface TemplateListQuery {
  page?: number;
  limit?: number;
  q?: string;
  tier?: 1 | 2 | 3;
  category?: string;
  style?: string;
  status?: string;
  sort?: "newest" | "updated_desc" | "price_asc" | "price_desc" | "name_asc";
}

export interface CreateTemplatePayload {
  name: string;
  category_id: number;
  slug?: string;
  description?: string | null;
  price?: number;
  style?: string | null;
  color?: string | null;
  thumbnail_file_id?: number | null;
  tier?: 1 | 2 | 3;
}

export interface UpdateTemplatePayload {
  name?: string;
  category_id?: number;
  slug?: string;
  description?: string | null;
  price?: number;
  style?: string | null;
  color?: string | null;
  thumbnail_file_id?: number | null;
  tier?: 1 | 2 | 3;
}

function buildTemplateQueryString(
  params?: TemplateListQuery,
  options?: { includeStatus?: boolean }
): string {
  if (!params) return "";
  const search = new URLSearchParams();
  if (params.page && params.page >= 1) search.set("page", String(params.page));
  if (params.limit && params.limit >= 1) search.set("limit", String(params.limit));
  if (params.q && params.q.trim()) search.set("q", params.q.trim());
  if (params.tier === 1 || params.tier === 2 || params.tier === 3) {
    search.set("tier", String(params.tier));
  }
  if (params.category && params.category.trim() && params.category !== "all") {
    search.set("category", params.category.trim());
  }
  if (params.style && params.style.trim() && params.style !== "all" && params.style !== "semua") {
    search.set("style", params.style.trim());
  }
  if (
    options?.includeStatus &&
    params.status &&
    params.status.trim() &&
    params.status !== "all"
  ) {
    search.set("status", params.status.trim());
  }
  if (params.sort) {
    const safeSort =
      !options?.includeStatus && params.sort === "updated_desc"
        ? "newest"
        : params.sort;
    search.set("sort", safeSort);
  }

  const qs = search.toString();
  return qs ? `?${qs}` : "";
}

export function backendTierToPartnerTier(
  tier?: number | null
): "basic" | "medium" | "pro" {
  if (tier === 3) return "pro";
  if (tier === 2) return "medium";
  return "basic";
}

export function partnerTierToBackendTier(
  tier?: string | null
): 1 | 2 | 3 | undefined {
  const val = (tier || "").trim().toLowerCase();
  if (val === "basic" || val === "tier_1" || val === "1") return 1;
  if (val === "medium" || val === "tier_2" || val === "2") return 2;
  if (val === "pro" || val === "premium" || val === "tier_3" || val === "3") {
    return 3;
  }
  return undefined;
}

export function designerTierToBackendTier(
  tier?: string | number | null
): 1 | 2 | 3 | undefined {
  const val = String(tier ?? "")
    .trim()
    .toLowerCase();
  if (!val || val === "all") return undefined;
  if (val === "3" || val === "tier_3" || val === "tier 3" || val === "pro" || val === "premium") {
    return 3;
  }
  if (val === "2" || val === "tier_2" || val === "tier 2" || val === "medium") {
    return 2;
  }
  if (val === "1" || val === "tier_1" || val === "tier 1" || val === "basic") {
    return 1;
  }
  return undefined;
}

export function mapBackendTemplateToPartnerItem(
  item: BackendTemplateCatalogItem | BackendTemplateDetail
): PartnerTemplateItem {
  const preset = getPartnerTemplateBySlug(item.slug);
  const tier = backendTierToPartnerTier(item.tier);
  const tierBadge =
    tier === "pro"
      ? "Akun Pro"
      : tier === "medium"
        ? "Akun Medium"
        : "Akun Basic";

  const resolvedThumbnail = resolveBackendAssetUrl(item.thumbnail_url);

  const rawSwatches = Array.isArray(item.color_palette?.swatches)
    ? item.color_palette.swatches.filter(
        (hex): hex is string => typeof hex === "string" && /^#[0-9a-f]{3,8}$/i.test(hex.trim())
      )
    : [];
  const paletteCandidates = Array.from(
    new Set(
      [
        item.color_palette?.primary,
        item.color_palette?.secondary,
        ...rawSwatches,
      ].filter(
        (hex): hex is string => typeof hex === "string" && /^#[0-9a-f]{3,8}$/i.test(hex.trim())
      )
    )
  ).slice(0, 5);

  const detectedWidgets = Array.isArray(item.detected_widgets)
    ? item.detected_widgets.filter(
        (w): w is string => typeof w === "string" && w.trim().length > 0
      )
    : undefined;

  const detailSections =
    "sections" in item && Array.isArray(item.sections) && item.sections.length > 0
      ? item.sections
          .map((sec) => sec.name?.trim())
          .filter(Boolean)
          .join(", ")
      : "";

  return {
    id: String(item.id),
    name: item.name,
    fullName: item.name,
    slug: item.slug,
    themeSlug: preset?.themeSlug || item.slug,
    category: item.category?.name || preset?.category || "Wedding",
    style: item.style || preset?.style || "Elegant",
    color:
      item.color ||
      item.color_palette?.categories?.join(", ") ||
      preset?.color ||
      "Custom Palette",
    dotColor:
      item.color_palette?.primary ||
      paletteCandidates[0] ||
      preset?.dotColor ||
      "#3b2111",
    thumbnail:
      resolvedThumbnail ||
      preset?.thumbnail ||
      "/templates/wedding/couple-main.jpg",
    sections:
      detailSections ||
      (detectedWidgets && detectedWidgets.length > 0
        ? detectedWidgets.join(", ")
        : preset?.sections ||
          "Cover, Opening, Event Details, Countdown, Gallery, RSVP, Closing"),
    description: item.description || preset?.description || "",
    tier,
    tierBadge,
    designerTemplateId: item.id,
    designerSlug: item.slug,
    colorPalette: paletteCandidates.length > 0 ? paletteCandidates : undefined,
    detectedWidgets:
      detectedWidgets && detectedWidgets.length > 0 ? detectedWidgets : undefined,
    supportVideoGreeting: Boolean(item.support_video_greeting),
  };
}

let isManageRouteUnavailable = false;

function isManageRouteCapturedByIdParam(err: unknown): boolean {
  if (!(err instanceof ApiError)) return false;
  if (err.status === 404) return true;
  if (
    err.status === 400 &&
    /id must be a positive integer/i.test(err.message || "")
  ) {
    return true;
  }
  return false;
}

export async function fetchPublicTemplates(
  params?: TemplateListQuery,
  signal?: AbortSignal
): Promise<BackendTemplateListData> {
  const qs = buildTemplateQueryString(params, { includeStatus: false });
  const res = await apiRequest<BackendTemplateListData>(`/templates${qs}`, {
    method: "GET",
    auth: false,
    signal,
  });

  return (
    res.data || {
      templates: [],
      pagination: {
        page: params?.page || 1,
        limit: params?.limit || 12,
        total: 0,
        total_pages: 0,
      },
    }
  );
}

export async function fetchManageTemplates(
  params?: TemplateListQuery,
  signal?: AbortSignal
): Promise<BackendTemplateListData> {
  const token = getStoredAuthToken();
  if (!token || isLegacyMockToken(token) || isManageRouteUnavailable) {
    return fetchPublicTemplates(params, signal);
  }

  const qs = buildTemplateQueryString(params, { includeStatus: true });
  try {
    const res = await apiRequest<BackendTemplateListData>(
      `/templates/manage${qs}`,
      {
        method: "GET",
        auth: true,
        signal,
      }
    );

    return (
      res.data || {
        templates: [],
        pagination: {
          page: params?.page || 1,
          limit: params?.limit || 12,
          total: 0,
          total_pages: 0,
        },
      }
    );
  } catch (err) {
    if (isManageRouteCapturedByIdParam(err)) {
      isManageRouteUnavailable = true;
      return fetchPublicTemplates(params, signal);
    }
    throw err;
  }
}

export async function fetchAllManageTemplates(
  signal?: AbortSignal
): Promise<BackendTemplateCatalogItem[]> {
  const token = getStoredAuthToken();
  const useManage =
    Boolean(token) && !isLegacyMockToken(token) && !isManageRouteUnavailable;
  const fetcher = useManage ? fetchManageTemplates : fetchPublicTemplates;

  const first = await fetcher({ page: 1, limit: 50 }, signal);
  const items = [...first.templates];
  const totalPages = Math.min(first.pagination?.total_pages || 1, 10);

  for (let p = 2; p <= totalPages; p++) {
    const next = await fetcher({ page: p, limit: 50 }, signal);
    items.push(...next.templates);
  }

  return items;
}

export async function fetchPublicTemplateById(
  id: number,
  signal?: AbortSignal
): Promise<BackendTemplateDetail> {
  const res = await apiRequest<{ template: BackendTemplateDetail }>(
    `/templates/${id}`,
    {
      method: "GET",
      auth: false,
      signal,
    }
  );

  if (!res.data?.template) {
    throw new ApiError(404, "Template tidak ditemukan.");
  }

  return res.data.template;
}

export async function fetchManageTemplateById(
  id: number,
  signal?: AbortSignal
): Promise<BackendTemplateDetail> {
  const token = getStoredAuthToken();
  if (!token || isLegacyMockToken(token) || isManageRouteUnavailable) {
    return fetchPublicTemplateById(id, signal);
  }

  try {
    const res = await apiRequest<{ template: BackendTemplateDetail }>(
      `/templates/manage/${id}`,
      {
        method: "GET",
        auth: true,
        signal,
      }
    );

    if (!res.data?.template) {
      throw new ApiError(404, "Template tidak ditemukan.");
    }

    return res.data.template;
  } catch (err) {
    if (isManageRouteCapturedByIdParam(err)) {
      isManageRouteUnavailable = true;
      return fetchPublicTemplateById(id, signal);
    }
    throw err;
  }
}

export async function fetchTemplateCategories(
  signal?: AbortSignal
): Promise<BackendTemplateCategory[]> {
  const res = await apiRequest<{ categories: BackendTemplateCategory[] }>(
    "/templates/categories",
    {
      method: "GET",
      auth: false,
      signal,
    }
  );
  return res.data?.categories || [];
}

export async function fetchTemplateStyles(
  q?: string,
  signal?: AbortSignal
): Promise<string[]> {
  const qs = q && q.trim() ? `?q=${encodeURIComponent(q.trim())}` : "";
  const res = await apiRequest<{ styles: string[] }>(`/templates/styles${qs}`, {
    method: "GET",
    auth: false,
    signal,
  });
  return res.data?.styles || [];
}

export async function createTemplateApi(
  payload: CreateTemplatePayload
): Promise<BackendTemplateCatalogItem> {
  const res = await apiRequest<BackendTemplateCatalogItem>("/templates", {
    method: "POST",
    body: payload,
    auth: true,
  });

  if (!res.data) {
    throw new ApiError(500, "Respons pembuatan template dari server tidak valid.");
  }

  return res.data;
}

export async function updateTemplateApi(
  id: number,
  payload: UpdateTemplatePayload
): Promise<BackendTemplateCatalogItem> {
  const res = await apiRequest<BackendTemplateCatalogItem>(`/templates/${id}`, {
    method: "PATCH",
    body: payload,
    auth: true,
  });

  if (!res.data) {
    throw new ApiError(500, "Respons pembaruan template dari server tidak valid.");
  }

  return res.data;
}

export async function deleteTemplateApi(id: number): Promise<void> {
  await apiRequest(`/templates/${id}`, {
    method: "DELETE",
    auth: true,
  });
}

export interface ImportTemplateJsonResponse {
  template_id: number;
  sections_count: number;
  fields_count: number;
  extracted_colors: string[];
  color_categories?: string[];
  color_palette?: BackendTemplateColorPalette;
  detected_widgets?: string[];
  support_video_greeting?: boolean;
  color?: string | null;
  sections: NonNullable<BackendTemplateDetail["sections"]>;
}

export async function importTemplateJsonApi(
  id: number,
  jsonInput: File | string,
  fileName = "template.json"
): Promise<ImportTemplateJsonResponse> {
  const formData = new FormData();
  if (typeof jsonInput === "string") {
    const blob = new Blob([jsonInput], { type: "application/json" });
    formData.append("file", blob, fileName);
  } else {
    formData.append("file", jsonInput, jsonInput.name || fileName);
  }

  const res = await apiRequest<ImportTemplateJsonResponse>(
    `/templates/${id}/import-json`,
    {
      method: "POST",
      body: formData,
      auth: true,
    }
  );

  if (!res.data) {
    throw new ApiError(500, "Respons import JSON dari server tidak valid.");
  }

  return res.data;
}

export async function exportTemplateJsonApi(
  id: number
): Promise<Record<string, unknown>> {
  const token = getStoredAuthToken();
  const url = `${resolveApiBaseUrl()}/templates/${id}/export-json`;
  const response = await fetch(url, {
    method: "GET",
    headers: {
      Accept: "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });

  const data = (await response.json().catch(() => null)) as Record<
    string,
    unknown
  > | null;
  if (!response.ok || !data || data.success === false) {
    throw new ApiError(
      response.status,
      (typeof data?.message === "string" && data.message) ||
      "Gagal mengekspor JSON template dari server."
    );
  }

  return data;
}

export async function submitTemplateForReviewApi(
  id: number
): Promise<BackendTemplateCatalogItem> {
  const res = await apiRequest<BackendTemplateCatalogItem>(
    `/templates/${id}/submit`,
    {
      method: "POST",
      auth: true,
    }
  );

  if (!res.data) {
    throw new ApiError(500, "Respons pengajuan review dari server tidak valid.");
  }

  return res.data;
}

export async function reviewTemplateApi(
  id: number,
  payload: { action: "approve" | "reject"; note?: string }
): Promise<{ template: BackendTemplateCatalogItem; rejection_note: string | null }> {
  const res = await apiRequest<{
    template: BackendTemplateCatalogItem;
    rejection_note: string | null;
  }>(`/templates/${id}/review`, {
    method: "POST",
    body: payload,
    auth: true,
  });

  if (!res.data?.template) {
    throw new ApiError(500, "Respons review template dari server tidak valid.");
  }

  return res.data;
}

export async function uploadTemplateThumbnailApi(
  id: number,
  thumbnailInput: File | string
): Promise<{ template_id: number; thumbnail_url: string }> {
  const body =
    typeof thumbnailInput === "string"
      ? { thumbnail_url: thumbnailInput }
      : (() => {
        const fd = new FormData();
        fd.append("file", thumbnailInput, thumbnailInput.name || "thumbnail.webp");
        return fd;
      })();

  const res = await apiRequest<{ template_id: number; thumbnail_url: string }>(
    `/templates/${id}/thumbnail`,
    {
      method: "POST",
      body,
      auth: true,
    }
  );

  if (!res.data?.thumbnail_url) {
    throw new ApiError(500, "Respons upload thumbnail dari server tidak valid.");
  }

  return res.data;
}

export async function uploadTemplateAssetApi(
  templateId: number,
  file: File,
  options?: {
    assetType?: "photo" | "thumbnail" | "background_image" | "background_video" | "audio";
    assetKey?: string;
  }
): Promise<BackendTemplateAsset> {
  const fd = new FormData();
  fd.append("file", file, file.name || "asset");
  if (options?.assetType) {
    fd.append("asset_type", options.assetType);
  }
  if (options?.assetKey) {
    fd.append("asset_key", options.assetKey);
  }

  const res = await apiRequest<{ asset: BackendTemplateAsset }>(
    `/templates/${templateId}/assets`,
    {
      method: "POST",
      body: fd,
      auth: true,
    }
  );

  if (!res.data?.asset) {
    throw new ApiError(500, "Respons upload aset template dari server tidak valid.");
  }

  return res.data.asset;
}

export async function deleteTemplateAssetApi(
  templateId: number,
  assetId: number
): Promise<void> {
  await apiRequest(`/templates/${templateId}/assets/${assetId}`, {
    method: "DELETE",
    auth: true,
  });
}

export interface PhotoTransformPayload {
  x: number;
  y: number;
  scale: number;
  fit?: "cover" | "contain";
}

export interface SaveTemplateContentPayload {
  combined_raw_html?: string;
  simulation_data?: Record<string, string>;
  photo_overrides?: Record<string, string>;
  photo_transforms?: Record<string, PhotoTransformPayload>;
  map_overrides?: Record<string, string>;
  clear_audio?: boolean;
  clear_background?: boolean;
  reset_to_initial?: boolean;
}

export async function saveTemplateContentApi(
  templateId: number,
  payload: SaveTemplateContentPayload
): Promise<void> {
  await apiRequest(`/templates/${templateId}/content`, {
    method: "PATCH",
    body: payload,
    auth: true,
  });
}

export interface DesignerDashboardKPI {
  total: number;
  published: number;
  draft: number;
  in_review: number;
  rejected: number;
  tier_1: number;
  tier_2: number;
  tier_3: number;
  tier_2_and_3: number;
  video_greeting_supported: number;
  activity_in_period: number;
}

export interface DesignerDashboardTrendPoint {
  label: string;
  date: string;
  created: number;
  updated: number;
  published: number;
  cumulative: number;
}

export interface DesignerDashboardBreakdownItem {
  key: string;
  label: string;
  value: number;
  color: string;
}

export interface DesignerDashboardAnalytics {
  period: "7d" | "30d" | "90d" | "1y";
  trend_range: "7d" | "30d" | "90d" | "1y";
  kpi: DesignerDashboardKPI;
  status_breakdown: DesignerDashboardBreakdownItem[];
  tier_breakdown: DesignerDashboardBreakdownItem[];
  activity_series: DesignerDashboardTrendPoint[];
  trend_series: DesignerDashboardTrendPoint[];
}

export async function fetchDesignerDashboardApi(
  params?: {
    period?: "7d" | "30d" | "90d" | "1y";
    trendRange?: "7d" | "30d" | "90d" | "1y";
  },
  signal?: AbortSignal
): Promise<DesignerDashboardAnalytics> {
  const qs = new URLSearchParams();
  if (params?.period) qs.set("period", params.period);
  if (params?.trendRange) qs.set("trend_range", params.trendRange);
  const query = qs.toString() ? `?${qs.toString()}` : "";

  const res = await apiRequest<DesignerDashboardAnalytics>(
    `/designer/dashboard${query}`,
    {
      method: "GET",
      auth: true,
      signal,
    }
  );

  if (!res.data) {
    throw new ApiError(500, "Format respons analitik dashboard dari server tidak valid.");
  }

  return res.data;
}
