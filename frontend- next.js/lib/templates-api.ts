import {
  ApiError,
  apiRequest,
  getStoredAuthToken,
  isLegacyMockToken,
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

export interface BackendTemplateCatalogItem {
  id: number;
  designer_id?: number;
  name: string;
  slug: string;
  description: string | null;
  price: string;
  style: string | null;
  color: string | null;
  tier: number | null;
  status?: string;
  thumbnail_file_id: number | null;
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
  assets?: Array<{
    id: number;
    asset_type: string;
    asset_key: string | null;
    storage_file_id: number;
    sort_order: number;
  }>;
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
  item: BackendTemplateCatalogItem
): PartnerTemplateItem {
  const preset = getPartnerTemplateBySlug(item.slug);
  const tier = backendTierToPartnerTier(item.tier);
  const tierBadge =
    tier === "pro"
      ? "Akun Pro"
      : tier === "medium"
      ? "Akun Medium"
      : "Akun Basic";

  return {
    id: String(item.id),
    name: item.name,
    fullName: preset?.fullName || item.name,
    slug: item.slug,
    themeSlug: preset?.themeSlug || item.slug,
    category: item.category?.name || preset?.category || "Wedding",
    style: item.style || preset?.style || "Elegant",
    color: item.color || preset?.color || "Custom Palette",
    dotColor: preset?.dotColor || "#3b2111",
    thumbnail: preset?.thumbnail || "/templates/wedding/couple-main.jpg",
    sections:
      preset?.sections ||
      "Cover, Opening, Event Details, Countdown, Gallery, RSVP, Closing",
    description: item.description || preset?.description || "",
    tier,
    tierBadge,
    designerTemplateId: item.id,
    designerSlug: item.slug,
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
