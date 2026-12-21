/**
 * InviteU Catalog Management & Client Catalog Orders - Frontend API Client Module
 *
 * Kabel API siap pakai untuk tim Frontend (Admin, Partner, dan Halaman Katalog Client Publik).
 * Menggunakan shared `apiRequest` & `resolveApiBaseUrl` dari `@/lib/api-client`.
 *
 * Alur bisnis:
 * 1. Admin membuat katalog per package (nama, deskripsi, upload flyer, pilih package)
 *    -> /api/v1/admin/catalogs
 * 2. Partner melihat katalog dari package yang ia beli, menyalin link publik (`share_path`),
 *    dan memantau pesanan masuk dari calon pengantin (Client)
 *    -> /api/v1/partner/catalogs & /api/v1/partner/catalog-orders
 * 3. Client (calon pengantin, tanpa login) membuka link katalog Partner, melihat flyer,
 *    memilih template sesuai tier package, lalu mengisi form pemesanan (6 field + catatan WA)
 *    -> /api/v1/public/catalogs/:partner_id/:slug & /orders
 */

import { ApiError, apiRequest, resolveApiBaseUrl } from "@/lib/api-client";

// ============================================================================
// Types & DTOs
// ============================================================================

export type CatalogStatus = "active" | "inactive";

export type ClientCatalogOrderStatus =
  | "new"
  | "contacted"
  | "in_progress"
  | "completed"
  | "cancelled";

export interface CatalogDTO {
  id: number;
  package_id: number;
  package_name: string;
  package_price: string;
  package_status: string;
  allowed_template_tiers: number[];
  name: string;
  slug: string;
  description: string | null;
  flyer_url: string | null;
  status: CatalogStatus | string;
  created_by?: number | null;
  created_by_name?: string | null;
  orders_count: number;
  created_at: string;
  updated_at: string;
}

export interface PartnerCatalogDTO {
  id: number;
  package_id: number;
  package_name: string;
  package_price: string;
  allowed_template_tiers: number[];
  name: string;
  slug: string;
  description: string | null;
  flyer_url: string | null;
  status: CatalogStatus | string;
  /** true jika Partner memiliki package ini aktif di partner_packages */
  is_unlocked: boolean;
  /** Contoh: "/katalog/19/katalog-paket-wedding" (kosong jika is_unlocked = false) */
  share_path: string;
  orders_count: number;
  created_at: string;
  updated_at: string;
}

export interface PublicCatalogPartnerDTO {
  id: number;
  name: string;
  phone: string | null;
}

export interface PublicCatalogTemplateDTO {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  style: string | null;
  color: string | null;
  tier: number | null;
  thumbnail_url: string | null;
  category: {
    id: number;
    name: string;
    slug: string;
  };
}

export interface PublicCatalogResponseDTO {
  catalog: CatalogDTO;
  partner: PublicCatalogPartnerDTO;
  templates: PublicCatalogTemplateDTO[];
  /** Catatan default WA untuk ditampilkan di halaman form pemesanan Client */
  order_note: string;
}

export interface ClientCatalogOrderDTO {
  id: number;
  order_code: string;
  catalog_id: number;
  catalog_name: string;
  catalog_slug: string;
  package_id: number;
  package_name: string;
  partner_id: number;
  template_id: number | null;
  template_name: string | null;
  template_slug: string | null;
  template_tier: number | null;
  template_thumbnail_url: string | null;
  client_name: string;
  client_contact: string;
  bride_name: string;
  groom_name: string;
  /** Format YYYY-MM-DD */
  event_date: string;
  event_location: string;
  status: ClientCatalogOrderStatus | string;
  created_at: string;
  updated_at: string;
}

export interface ClientCatalogOrderSummaryDTO {
  total: number;
  new: number;
  contacted: number;
  in_progress: number;
  completed: number;
  cancelled: number;
}

export interface PartnerCatalogOrdersResponseDTO {
  orders: ClientCatalogOrderDTO[];
  summary: ClientCatalogOrderSummaryDTO;
  pagination: {
    page: number;
    limit: number;
    total: number;
    total_pages: number;
  };
}

export interface AdminCreateCatalogInput {
  name: string;
  package_id: number;
  description?: string;
  /** File gambar JPG/PNG/WebP maks 5MB (menggunakan multipart/form-data) */
  flyer?: File | null;
  /** Alternatif URL gambar jika tidak upload file */
  flyer_url?: string;
  status?: CatalogStatus;
}

export interface AdminUpdateCatalogInput {
  name?: string;
  package_id?: number;
  description?: string;
  flyer?: File | null;
  flyer_url?: string;
  status?: CatalogStatus;
}

export interface SubmitPublicCatalogOrderInput {
  template_id: number;
  client_name: string;
  client_contact: string;
  bride_name: string;
  groom_name: string;
  /** Format YYYY-MM-DD */
  event_date: string;
  event_location: string;
}

export interface PartnerCatalogOrdersQuery {
  page?: number;
  limit?: number;
  status?: ClientCatalogOrderStatus | "all";
  catalog_id?: number;
  q?: string;
}

// ============================================================================
// URL & Helper Utilities
// ============================================================================

/**
 * Mengubah flyer_url relatif dari backend (contoh: "/api/v1/catalogs/1/flyer")
 * menjadi URL lengkap siap pakai pada tag <img>.
 */
export function resolveCatalogFlyerUrl(rawUrl?: string | null): string {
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

/**
 * Membangun link lengkap katalog Partner siap salin & bagikan ke Client.
 * Contoh hasil: "https://inviteu.id/katalog/19/katalog-paket-wedding"
 */
export function buildPartnerCatalogShareUrl(sharePath: string): string {
  const normalized = sharePath.startsWith("/") ? sharePath : `/${sharePath}`;
  if (typeof window !== "undefined" && window.location?.origin) {
    return `${window.location.origin}${normalized}`;
  }
  return normalized;
}

/**
 * Membangun link WhatsApp (wa.me) untuk Partner menghubungi Client dari pesanan masuk.
 */
export function buildClientWhatsAppUrl(
  rawPhone: string,
  order?: Pick<ClientCatalogOrderDTO, "order_code" | "client_name" | "bride_name" | "groom_name" | "template_name">
): string {
  const digits = (rawPhone || "").replace(/[^0-9]/g, "");
  const normalized = digits.startsWith("0")
    ? `62${digits.slice(1)}`
    : digits.startsWith("62")
    ? digits
    : digits;

  const msg = order
    ? `Halo Kak ${order.client_name}, terima kasih sudah memesan undangan digital (${order.order_code}) untuk ${order.groom_name} & ${order.bride_name}${
        order.template_name ? ` dengan template ${order.template_name}` : ""
      }. Boleh kami konfirmasi detail lengkap undangannya?`
    : "Halo Kak, terima kasih sudah memesan undangan digital melalui katalog kami.";

  return `https://wa.me/${normalized}?text=${encodeURIComponent(msg)}`;
}

// ============================================================================
// 1. ADMIN CATALOG MANAGEMENT APIs (Role: admin)
// ============================================================================

export async function listAdminCatalogsApi(): Promise<CatalogDTO[]> {
  const res = await apiRequest<{ catalogs: CatalogDTO[] }>("/admin/catalogs", {
    method: "GET",
    auth: true,
  });
  return res.data?.catalogs || [];
}

export async function getAdminCatalogByIdApi(id: number | string): Promise<CatalogDTO> {
  const res = await apiRequest<{ catalog: CatalogDTO }>(`/admin/catalogs/${id}`, {
    method: "GET",
    auth: true,
  });
  if (!res.data?.catalog) {
    throw new ApiError(404, "Katalog tidak ditemukan.");
  }
  return res.data.catalog;
}

export async function createAdminCatalogApi(
  input: AdminCreateCatalogInput
): Promise<CatalogDTO> {
  let body: FormData | Record<string, unknown>;

  if (input.flyer instanceof File) {
    const fd = new FormData();
    fd.append("name", input.name.trim());
    fd.append("package_id", String(input.package_id));
    if (input.description !== undefined) {
      fd.append("description", input.description.trim());
    }
    if (input.status) {
      fd.append("status", input.status);
    }
    fd.append("flyer", input.flyer, input.flyer.name || "flyer.png");
    body = fd;
  } else {
    body = {
      name: input.name.trim(),
      package_id: input.package_id,
      ...(input.description !== undefined ? { description: input.description.trim() } : {}),
      ...(input.flyer_url !== undefined ? { flyer_url: input.flyer_url.trim() } : {}),
      ...(input.status ? { status: input.status } : {}),
    };
  }

  const res = await apiRequest<{ catalog: CatalogDTO }>("/admin/catalogs", {
    method: "POST",
    body,
    auth: true,
  });
  if (!res.data?.catalog) {
    throw new ApiError(500, "Respons pembuatan katalog dari server tidak valid.");
  }
  return res.data.catalog;
}

export async function updateAdminCatalogApi(
  id: number | string,
  input: AdminUpdateCatalogInput
): Promise<CatalogDTO> {
  let body: FormData | Record<string, unknown>;

  if (input.flyer instanceof File) {
    const fd = new FormData();
    if (input.name !== undefined) fd.append("name", input.name.trim());
    if (input.package_id !== undefined) fd.append("package_id", String(input.package_id));
    if (input.description !== undefined) fd.append("description", input.description.trim());
    if (input.status !== undefined) fd.append("status", input.status);
    fd.append("flyer", input.flyer, input.flyer.name || "flyer.png");
    body = fd;
  } else {
    const jsonBody: Record<string, unknown> = {};
    if (input.name !== undefined) jsonBody.name = input.name.trim();
    if (input.package_id !== undefined) jsonBody.package_id = input.package_id;
    if (input.description !== undefined) jsonBody.description = input.description.trim();
    if (input.flyer_url !== undefined) jsonBody.flyer_url = input.flyer_url.trim();
    if (input.status !== undefined) jsonBody.status = input.status;
    body = jsonBody;
  }

  const res = await apiRequest<{ catalog: CatalogDTO }>(`/admin/catalogs/${id}`, {
    method: "PATCH",
    body,
    auth: true,
  });
  if (!res.data?.catalog) {
    throw new ApiError(500, "Respons pembaruan katalog dari server tidak valid.");
  }
  return res.data.catalog;
}

export async function deleteAdminCatalogApi(id: number | string): Promise<void> {
  await apiRequest(`/admin/catalogs/${id}`, {
    method: "DELETE",
    auth: true,
  });
}

// ============================================================================
// 2. PARTNER CATALOG & INCOMING CLIENT ORDERS APIs (Role: partner)
// ============================================================================

export async function listPartnerCatalogsApi(options?: {
  ownedOnly?: boolean;
}): Promise<PartnerCatalogDTO[]> {
  const qs = options?.ownedOnly ? "?owned_only=true" : "";
  const res = await apiRequest<{ catalogs: PartnerCatalogDTO[] }>(
    `/partner/catalogs${qs}`,
    {
      method: "GET",
      auth: true,
    }
  );
  return res.data?.catalogs || [];
}

export async function listPartnerCatalogOrdersApi(
  query?: PartnerCatalogOrdersQuery
): Promise<PartnerCatalogOrdersResponseDTO> {
  const sp = new URLSearchParams();
  if (query?.page && query.page >= 1) sp.set("page", String(query.page));
  if (query?.limit && query.limit >= 1) sp.set("limit", String(query.limit));
  if (query?.status && query.status !== "all") sp.set("status", query.status);
  if (query?.catalog_id) sp.set("catalog_id", String(query.catalog_id));
  if (query?.q && query.q.trim()) sp.set("q", query.q.trim());
  const qs = sp.toString() ? `?${sp.toString()}` : "";

  const res = await apiRequest<PartnerCatalogOrdersResponseDTO>(
    `/partner/catalog-orders${qs}`,
    {
      method: "GET",
      auth: true,
    }
  );

  return (
    res.data || {
      orders: [],
      summary: {
        total: 0,
        new: 0,
        contacted: 0,
        in_progress: 0,
        completed: 0,
        cancelled: 0,
      },
      pagination: {
        page: query?.page || 1,
        limit: query?.limit || 20,
        total: 0,
        total_pages: 0,
      },
    }
  );
}

export async function getPartnerCatalogOrderByIdApi(
  orderId: number | string
): Promise<ClientCatalogOrderDTO> {
  const res = await apiRequest<{ order: ClientCatalogOrderDTO }>(
    `/partner/catalog-orders/${orderId}`,
    {
      method: "GET",
      auth: true,
    }
  );
  if (!res.data?.order) {
    throw new ApiError(404, "Pesanan katalog tidak ditemukan.");
  }
  return res.data.order;
}

export async function updatePartnerCatalogOrderStatusApi(
  orderId: number | string,
  status: ClientCatalogOrderStatus
): Promise<{ id: number; status: ClientCatalogOrderStatus }> {
  const res = await apiRequest<{ id: number; status: ClientCatalogOrderStatus }>(
    `/partner/catalog-orders/${orderId}/status`,
    {
      method: "PATCH",
      body: { status },
      auth: true,
    }
  );
  if (!res.data) {
    throw new ApiError(500, "Gagal memperbarui status pesanan.");
  }
  return res.data;
}

// ============================================================================
// 3. PUBLIC CLIENT CATALOG & ORDER SUBMISSION APIs (No Auth)
// ============================================================================

export async function getPublicCatalogApi(
  partnerId: number | string,
  catalogSlug: string
): Promise<PublicCatalogResponseDTO> {
  const res = await apiRequest<PublicCatalogResponseDTO>(
    `/public/catalogs/${encodeURIComponent(String(partnerId))}/${encodeURIComponent(
      catalogSlug
    )}`,
    {
      method: "GET",
      auth: false,
    }
  );
  if (!res.data?.catalog) {
    throw new ApiError(404, "Katalog tidak ditemukan atau tidak aktif.");
  }
  return res.data;
}

export async function submitPublicCatalogOrderApi(
  partnerId: number | string,
  catalogSlug: string,
  payload: SubmitPublicCatalogOrderInput
): Promise<{ order: ClientCatalogOrderDTO; order_note: string }> {
  const res = await apiRequest<{
    order: ClientCatalogOrderDTO;
    order_note: string;
  }>(
    `/public/catalogs/${encodeURIComponent(String(partnerId))}/${encodeURIComponent(
      catalogSlug
    )}/orders`,
    {
      method: "POST",
      body: payload,
      auth: false,
    }
  );
  if (!res.data?.order) {
    throw new ApiError(500, "Gagal mengirim pesanan katalog.");
  }
  return res.data;
}
