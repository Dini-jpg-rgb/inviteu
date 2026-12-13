/**
 * InviteU Admin Workspace - Backend API Client Module
 *
 * Menggunakan shared apiRequest & token helpers dari lib/api-client.ts
 * agar 100% selaras dengan auth/designer integration di develop.
 */

import {
  ApiError,
  apiRequest,
  getStoredAuthToken,
  resolveApiBaseUrl,
} from "@/lib/api-client";

// ============================================================================
// Shared Formatting Helpers (Deterministic across Node SSR & Safari/Chrome)
// ============================================================================

const ID_MONTHS_SHORT = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Agu",
  "Sep",
  "Okt",
  "Nov",
  "Des",
];

export function formatNumberID(amount: number | string | null | undefined): string {
  const num = typeof amount === "string" ? Number(amount) : Number(amount ?? 0);
  if (!Number.isFinite(num)) return "0";
  const isNegative = num < 0;
  const rounded = Math.round(Math.abs(num));
  const grouped = String(rounded).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return `${isNegative ? "-" : ""}${grouped}`;
}

export function formatIDR(amount: number | string | null | undefined): string {
  const num = typeof amount === "string" ? Number(amount) : Number(amount ?? 0);
  if (!Number.isFinite(num)) return "Rp 0";
  const isNegative = num < 0;
  const rounded = Math.round(Math.abs(num));
  const grouped = String(rounded).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return `${isNegative ? "-" : ""}Rp ${grouped}`;
}

export function formatIDRCompact(amount: number | string | null | undefined): string {
  const num = typeof amount === "string" ? Number(amount) : Number(amount ?? 0);
  if (!Number.isFinite(num)) return "Rp 0";
  const abs = Math.abs(num);
  const sign = num < 0 ? "-" : "";
  if (abs >= 1_000_000_000) {
    return `${sign}Rp ${(abs / 1_000_000_000).toFixed(1).replace(/\.0$/, "").replace(".", ",")} M`;
  }
  if (abs >= 1_000_000) {
    return `${sign}Rp ${(abs / 1_000_000).toFixed(1).replace(/\.0$/, "").replace(".", ",")} jt`;
  }
  return formatIDR(num);
}

export function formatDateID(iso: string | null | undefined): string {
  if (!iso) return "-";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  const day = String(d.getDate()).padStart(2, "0");
  const month = ID_MONTHS_SHORT[d.getMonth()] || "";
  const year = d.getFullYear();
  return `${day} ${month} ${year}`;
}

export function formatDateTimeID(iso: string | null | undefined): string {
  if (!iso) return "-";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  const hh = String(d.getHours()).padStart(2, "0");
  const mm = String(d.getMinutes()).padStart(2, "0");
  return `${formatDateID(iso)}, ${hh}.${mm}`;
}

export function toISODateLocal(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "U";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

export function mapAdminApiError(err: unknown, fallback: string): string {
  if (err instanceof ApiError) {
    const raw = (err.message || "").trim();
    const lower = raw.toLowerCase();
    if (lower.includes("cannot manage your own account")) {
      return "Anda tidak dapat mengubah status akun Anda sendiri.";
    }
    if (lower.includes("only admin and designer accounts can be managed")) {
      return "Backend hanya mengizinkan pengubahan status akun Admin dan Designer.";
    }
    if (lower.includes("email is already registered")) {
      return "Email sudah terdaftar di sistem.";
    }
    if (lower.includes("password must be between 8 and 72")) {
      return "Password wajib minimal 8 karakter (maksimal 72 karakter).";
    }
    if (lower.includes("slug already exists")) {
      return "Slug sudah digunakan. Silakan gunakan slug lain.";
    }
    return raw || fallback;
  }
  if (err instanceof Error && err.message) {
    return err.message;
  }
  return fallback;
}

function buildQuery(params?: Record<string, string | number | undefined | null>): string {
  if (!params) return "";
  const sp = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && String(value).trim() !== "") {
      sp.set(key, String(value).trim());
    }
  });
  const qs = sp.toString();
  return qs ? `?${qs}` : "";
}

export async function downloadAdminFile(
  path: string,
  fallbackFilename: string
): Promise<void> {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const url = `${resolveApiBaseUrl()}${normalizedPath}`;
  const token = getStoredAuthToken();

  const headers: Record<string, string> = {};
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  let response: Response;
  try {
    response = await fetch(url, { method: "GET", headers });
  } catch {
    throw new ApiError(
      0,
      "Tidak dapat terhubung ke server untuk mengunduh berkas.",
      undefined,
      true
    );
  }

  if (!response.ok) {
    let message = `Gagal mengunduh berkas (status ${response.status}).`;
    try {
      const json = (await response.json()) as { message?: string };
      if (json?.message) message = json.message;
    } catch {
      // ignore non-json
    }
    throw new ApiError(response.status, message);
  }

  const blob = await response.blob();
  const disposition = response.headers.get("Content-Disposition") || "";
  const match = disposition.match(/filename="?([^"]+)"?/i);
  const filename = match?.[1] || fallbackFilename;

  const objectUrl = window.URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = objectUrl;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.URL.revokeObjectURL(objectUrl);
}

// ============================================================================
// Backend DTOs
// ============================================================================

export interface BackendUserDTO {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  role: "admin" | "designer" | "partner" | string;
  status: "active" | "inactive" | string;
  created_at?: string;
  updated_at?: string;
}

export interface BackendPackageWidgetDTO {
  widget_key: string;
  is_enabled: boolean;
}

export interface BackendPackageLimitDTO {
  resource_key: string;
  limit_value: number;
}

export interface BackendPackageDTO {
  id: number;
  name: string;
  description: string | null;
  price: string;
  invitation_quota: number;
  duration_months: number | null;
  status?: "active" | "inactive" | string;
  allowed_template_tiers: number[];
  widgets: BackendPackageWidgetDTO[];
  limits: BackendPackageLimitDTO[];
}

export interface BackendAddonDTO {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  addon_type: string;
  price: string | number;
  billing_type: string;
  status: string;
  sort_order: number;
}

export interface AdminDashboardPeriodDTO {
  start_date: string;
  end_date: string;
  group_by: string;
  item_type: string;
  previous_start_date: string;
  previous_end_date: string;
}

export interface AdminRevenueTrendBucketDTO {
  period_start: string;
  label: string;
  transactions_count: number;
  total_revenue: number;
  package_revenue: number;
  addon_revenue: number;
}

export interface AdminTierBreakdownDTO {
  tier: number;
  label: string;
  transactions_count: number;
  total_revenue: number;
}

export interface AdminDashboardSummaryDTO {
  period: AdminDashboardPeriodDTO;
  financial: {
    successful_transactions: number;
    total_revenue: number;
    package_revenue: number;
    addon_revenue: number;
    average_order_value: number;
    previous_period: {
      successful_transactions: number;
      total_revenue: number;
      transactions_change_percent: number | null;
      revenue_change_percent: number | null;
    };
    best_period: AdminRevenueTrendBucketDTO | null;
    trend: AdminRevenueTrendBucketDTO[];
    tier_breakdown: AdminTierBreakdownDTO[];
  };
  operational: {
    pending_template_approvals: number;
    total_templates: number;
    published_templates: number;
    total_partners: number;
    active_partners: number;
    inactive_partners: number;
    total_invitations: number;
    published_invitations: number;
    expired_invitations: number;
    draft_invitations: number;
    video_greeting_adoptions: number;
    pending_orders: number;
  };
}

export interface AdminTransactionDTO {
  id: number;
  order_number: string;
  invoice_number: string | null;
  status: string;
  subtotal: number;
  discount: number;
  total: number;
  partner: {
    id: number;
    name: string;
    email: string;
  };
  payment: {
    payment_number: string;
    payment_method: string;
    payment_provider: string | null;
    status: string;
    paid_at: string | null;
  } | null;
  items: {
    id: number;
    item_type: string;
    item_reference_id: number | null;
    item_name: string;
    quantity: number;
    unit_price: number;
    subtotal: number;
    invitation_id?: number | null;
  }[];
  created_at: string;
  updated_at: string;
}

export interface AdminTransactionsResponseDTO {
  summary: {
    total_matching: number;
    paid_count: number;
    pending_count: number;
    failed_or_expired_count: number;
    total_paid_amount: number;
  };
  transactions: AdminTransactionDTO[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    total_pages: number;
  };
}

export interface AdminSalesRevenueReportDTO {
  summary: {
    successful_transactions: number;
    total_amount: number;
    package_revenue: number;
    addon_revenue: number;
    average_amount: number;
    previous_period: {
      transactions_change_percent: number | null;
      amount_change_percent: number | null;
    };
  };
  periods: {
    label: string;
    start: string;
    end: string;
    transactions: number;
    package_revenue: number;
    addon_revenue: number;
    total: number;
    average: number;
  }[];
  best_period: {
    start: string;
    end: string;
    total: number;
  } | null;
}

export interface BackendTemplateCatalogDTO {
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

export interface BackendTemplateCategoryDTO {
  id: number;
  name: string;
  slug: string;
  description: string | null;
}

export interface BackendTemplateDetailSectionDTO {
  id: number;
  name: string;
  type: string;
  sort_order: number;
  is_required: boolean;
  is_editable: boolean;
  fields: {
    id: number;
    field_key: string;
    label: string;
    field_type: string;
    default_value: string | null;
    is_required: boolean;
    is_editable: boolean;
    sort_order: number;
  }[];
}

export interface BackendTemplateDetailDTO extends BackendTemplateCatalogDTO {
  sections: BackendTemplateDetailSectionDTO[];
  assets: {
    id: number;
    asset_type: string;
    asset_key: string | null;
    storage_file_id: number;
    sort_order: number;
  }[];
}

// ============================================================================
// 1. Current Admin Profile (/users/me)
// ============================================================================

export async function getAdminMeApi(): Promise<BackendUserDTO> {
  const res = await apiRequest<{ user: BackendUserDTO }>("/users/me", { method: "GET" });
  if (!res.data?.user) {
    throw new ApiError(500, "Data profil admin tidak valid.");
  }
  return res.data.user;
}

export async function updateAdminMeApi(payload: {
  name?: string;
  phone?: string;
}): Promise<BackendUserDTO> {
  const res = await apiRequest<{ user: BackendUserDTO }>("/users/me", {
    method: "PATCH",
    body: payload,
  });
  if (!res.data?.user) {
    throw new ApiError(500, "Respons pembaruan profil admin tidak valid.");
  }
  return res.data.user;
}

// ============================================================================
// 2. Admin User Management (/admin/users)
// ============================================================================

export async function listAdminUsersApi(): Promise<BackendUserDTO[]> {
  const res = await apiRequest<{ users: BackendUserDTO[] }>("/admin/users", { method: "GET" });
  return res.data?.users || [];
}

export async function getAdminUserByIdApi(userId: number | string): Promise<BackendUserDTO> {
  const res = await apiRequest<{ user: BackendUserDTO }>(`/admin/users/${userId}`, {
    method: "GET",
  });
  if (!res.data?.user) {
    throw new ApiError(404, "Pengguna tidak ditemukan.");
  }
  return res.data.user;
}

export async function createAdminUserApi(payload: {
  name: string;
  email: string;
  password: string;
  phone?: string;
  role: "admin" | "designer" | "partner";
}): Promise<BackendUserDTO> {
  const res = await apiRequest<{ user: BackendUserDTO }>("/admin/users", {
    method: "POST",
    body: {
      name: payload.name.trim(),
      email: payload.email.trim().toLowerCase(),
      password: payload.password,
      phone: payload.phone?.trim() || "",
      role: payload.role,
    },
  });
  if (!res.data?.user) {
    throw new ApiError(500, "Gagal membuat akun pengguna baru.");
  }
  return res.data.user;
}

export async function updateAdminUserApi(
  userId: number | string,
  payload: { name?: string; phone?: string }
): Promise<BackendUserDTO> {
  const res = await apiRequest<{ user: BackendUserDTO }>(`/admin/users/${userId}`, {
    method: "PATCH",
    body: payload,
  });
  if (!res.data?.user) {
    throw new ApiError(500, "Gagal memperbarui data pengguna.");
  }
  return res.data.user;
}

export async function updateAdminUserStatusApi(
  userId: number | string,
  status: "active" | "inactive"
): Promise<BackendUserDTO> {
  const res = await apiRequest<{ user: BackendUserDTO }>(`/admin/users/${userId}/status`, {
    method: "PATCH",
    body: { status },
  });
  if (!res.data?.user) {
    throw new ApiError(500, "Gagal mengubah status pengguna.");
  }
  return res.data.user;
}

// ============================================================================
// 3. Package Management (/packages & /admin/packages)
// ============================================================================

export async function listPackagesApi(): Promise<BackendPackageDTO[]> {
  const res = await apiRequest<{ packages: BackendPackageDTO[] }>(
    "/packages?include_inactive=true",
    { method: "GET" }
  );
  return res.data?.packages || [];
}

export async function getPackageByIdApi(packageId: number | string): Promise<BackendPackageDTO> {
  const res = await apiRequest<{ package: BackendPackageDTO }>(`/packages/${packageId}`, {
    method: "GET",
  });
  if (!res.data?.package) {
    throw new ApiError(404, "Paket tidak ditemukan.");
  }
  return res.data.package;
}

export async function createPackageApi(payload: {
  name: string;
  description?: string | null;
  price: string;
  invitation_quota: number;
  duration_months: number;
  allowed_template_tiers: number[];
  status?: "active" | "inactive";
}): Promise<BackendPackageDTO> {
  const res = await apiRequest<{ package: BackendPackageDTO }>("/admin/packages", {
    method: "POST",
    body: payload,
  });
  if (!res.data?.package) {
    throw new ApiError(500, "Gagal membuat paket baru.");
  }
  return res.data.package;
}

export async function updatePackageApi(
  packageId: number | string,
  payload: {
    name?: string;
    description?: string | null;
    price?: string;
    invitation_quota?: number;
    duration_months?: number;
    allowed_template_tiers?: number[];
  }
): Promise<BackendPackageDTO> {
  const res = await apiRequest<{ package: BackendPackageDTO }>(`/admin/packages/${packageId}`, {
    method: "PATCH",
    body: payload,
  });
  if (!res.data?.package) {
    throw new ApiError(500, "Gagal memperbarui paket.");
  }
  return res.data.package;
}

export async function updatePackageStatusApi(
  packageId: number | string,
  status: "active" | "inactive"
): Promise<{ id: number; name: string; status: string }> {
  const res = await apiRequest<{ package: { id: number; name: string; status: string } }>(
    `/admin/packages/${packageId}/status`,
    {
      method: "PATCH",
      body: { status },
    }
  );
  if (!res.data?.package) {
    throw new ApiError(500, "Gagal mengubah status paket.");
  }
  return res.data.package;
}

// ============================================================================
// 4. Add-on Management (/admin/addons)
// ============================================================================

export async function listAdminAddonsApi(): Promise<BackendAddonDTO[]> {
  const res = await apiRequest<BackendAddonDTO[]>("/admin/addons", { method: "GET" });
  return Array.isArray(res.data) ? res.data : [];
}

export async function getAdminAddonByIdApi(addonId: number | string): Promise<BackendAddonDTO> {
  const res = await apiRequest<BackendAddonDTO>(`/admin/addons/${addonId}`, { method: "GET" });
  if (!res.data) {
    throw new ApiError(404, "Add-on tidak ditemukan.");
  }
  return res.data;
}

export async function createAdminAddonApi(payload: {
  name: string;
  slug: string;
  description?: string | null;
  addon_type: "feature" | "quota" | "service" | "domain" | "storage";
  price: number;
  billing_type: "one_time" | "monthly" | "yearly";
  status?: "active" | "inactive" | "archived";
  sort_order?: number;
}): Promise<BackendAddonDTO> {
  const res = await apiRequest<BackendAddonDTO>("/admin/addons", {
    method: "POST",
    body: payload,
  });
  if (!res.data) {
    throw new ApiError(500, "Gagal membuat add-on baru.");
  }
  return res.data;
}

export async function updateAdminAddonApi(
  addonId: number | string,
  payload: {
    name?: string;
    slug?: string;
    description?: string | null;
    addon_type?: "feature" | "quota" | "service" | "domain" | "storage";
    price?: number;
    billing_type?: "one_time" | "monthly" | "yearly";
    sort_order?: number;
  }
): Promise<BackendAddonDTO> {
  const res = await apiRequest<BackendAddonDTO>(`/admin/addons/${addonId}`, {
    method: "PATCH",
    body: payload,
  });
  if (!res.data) {
    throw new ApiError(500, "Gagal memperbarui add-on.");
  }
  return res.data;
}

export async function updateAdminAddonStatusApi(
  addonId: number | string,
  status: "active" | "inactive" | "archived"
): Promise<{ id: number; name: string; status: string }> {
  const res = await apiRequest<{ id: number; name: string; status: string }>(
    `/admin/addons/${addonId}/status`,
    {
      method: "PATCH",
      body: { status },
    }
  );
  if (!res.data) {
    throw new ApiError(500, "Gagal mengubah status add-on.");
  }
  return res.data;
}

// ============================================================================
// 5. Dashboard Summary, Transactions, Reports, & CSV Export
// ============================================================================

export async function getAdminDashboardSummaryApi(params?: {
  start_date?: string;
  end_date?: string;
  group_by?: "day" | "week" | "month";
  item_type?: "all" | "package" | "addon";
}): Promise<AdminDashboardSummaryDTO> {
  const qs = buildQuery({
    start_date: params?.start_date,
    end_date: params?.end_date,
    group_by: params?.group_by,
    item_type: params?.item_type,
  });
  const res = await apiRequest<AdminDashboardSummaryDTO>(`/admin/dashboard/summary${qs}`, {
    method: "GET",
  });
  if (!res.data) {
    throw new ApiError(500, "Data ringkasan dashboard kosong.");
  }
  return res.data;
}

export async function listAdminTransactionsApi(params?: {
  page?: number;
  limit?: number;
  status?: string;
  item_type?: string;
  start_date?: string;
  end_date?: string;
  search?: string;
}): Promise<AdminTransactionsResponseDTO> {
  const qs = buildQuery({
    page: params?.page,
    limit: params?.limit,
    status: params?.status && params.status !== "all" ? params.status : undefined,
    item_type: params?.item_type && params.item_type !== "all" ? params.item_type : undefined,
    start_date: params?.start_date,
    end_date: params?.end_date,
    search: params?.search,
  });
  const res = await apiRequest<AdminTransactionsResponseDTO>(`/admin/transactions${qs}`, {
    method: "GET",
  });
  if (!res.data) {
    throw new ApiError(500, "Data transaksi tidak ditemukan.");
  }
  return res.data;
}

export async function getAdminTransactionByIdApi(
  orderId: number | string
): Promise<AdminTransactionDTO> {
  const res = await apiRequest<
    AdminTransactionDTO | { transaction?: AdminTransactionDTO }
  >(`/admin/transactions/${orderId}`, { method: "GET" });

  const data = res.data;
  if (!data) {
    throw new ApiError(404, "Transaksi tidak ditemukan.");
  }
  if ("transaction" in data && data.transaction) {
    return data.transaction;
  }
  if ("id" in data && "order_number" in data) {
    return data;
  }
  throw new ApiError(404, "Transaksi tidak ditemukan.");
}

export async function exportAdminTransactionsCsvApi(
  params?: {
    status?: string;
    item_type?: string;
    start_date?: string;
    end_date?: string;
    search?: string;
  },
  fallbackFilename = "inviteu-transactions.csv"
): Promise<void> {
  const qs = buildQuery({
    status: params?.status && params.status !== "all" ? params.status : undefined,
    item_type: params?.item_type && params.item_type !== "all" ? params.item_type : undefined,
    start_date: params?.start_date,
    end_date: params?.end_date,
    search: params?.search,
  });
  await downloadAdminFile(`/admin/transactions/export${qs}`, fallbackFilename);
}

export async function getAdminSalesRevenueApi(params?: {
  from?: string;
  to?: string;
  group_by?: "day" | "week" | "month";
  type?: "all" | "package" | "addon";
  q?: string;
}): Promise<AdminSalesRevenueReportDTO> {
  const qs = buildQuery({
    from: params?.from,
    to: params?.to,
    group_by: params?.group_by,
    type: params?.type,
    q: params?.q,
  });
  const res = await apiRequest<AdminSalesRevenueReportDTO>(
    `/admin/reports/sales-revenue${qs}`,
    { method: "GET" }
  );
  if (!res.data) {
    throw new ApiError(500, "Data laporan penjualan kosong.");
  }
  return res.data;
}

// ============================================================================
// 6. Template Catalog & Tier Update (/templates)
// ============================================================================

export async function listPublishedTemplatesApi(params?: {
  page?: number;
  limit?: number;
  category?: string;
  tier?: number;
  q?: string;
  sort?: "newest" | "price_asc" | "price_desc" | "name_asc";
}): Promise<{
  templates: BackendTemplateCatalogDTO[];
  pagination: { page: number; limit: number; total: number; total_pages: number };
}> {
  const qs = buildQuery({
    page: params?.page,
    limit: params?.limit,
    category: params?.category,
    tier: params?.tier,
    q: params?.q,
    sort: params?.sort,
  });
  const res = await apiRequest<{
    templates: BackendTemplateCatalogDTO[];
    pagination: { page: number; limit: number; total: number; total_pages: number };
  }>(`/templates${qs}`, { method: "GET" });

  return {
    templates: res.data?.templates || [],
    pagination: res.data?.pagination || { page: 1, limit: 12, total: 0, total_pages: 0 },
  };
}

export async function getTemplateCategoriesApi(): Promise<BackendTemplateCategoryDTO[]> {
  const res = await apiRequest<{ categories: BackendTemplateCategoryDTO[] }>(
    "/templates/categories",
    { method: "GET" }
  );
  return res.data?.categories || [];
}

export async function getTemplateByIdApi(
  templateId: number | string
): Promise<BackendTemplateDetailDTO> {
  const res = await apiRequest<{ template: BackendTemplateDetailDTO }>(
    `/templates/${templateId}`,
    { method: "GET" }
  );
  if (!res.data?.template) {
    throw new ApiError(404, "Template tidak ditemukan.");
  }
  return res.data.template;
}

export async function updateTemplateTierApi(
  templateId: number | string,
  tier: 1 | 2 | 3
): Promise<void> {
  await apiRequest(`/templates/${templateId}`, {
    method: "PATCH",
    body: { tier },
  });
}

// ============================================================================
// 7. Local Admin User Audit Trail Helper (tracks real in-app admin actions)
// ============================================================================

export interface AdminUserAuditEntry {
  iso: string;
  change: string;
  actor: string;
  activityTitle: string;
}

export interface AdminUserAuditRecord {
  createdAt?: string;
  createdBy?: string;
  lastActivityAt?: string;
  history: AdminUserAuditEntry[];
}

const ADMIN_USER_AUDIT_STORAGE_KEY = "inviteu_admin_user_audit_v1";

export function getAdminUserAudit(userId: number | string): AdminUserAuditRecord {
  if (typeof window === "undefined") return { history: [] };
  try {
    const raw = localStorage.getItem(ADMIN_USER_AUDIT_STORAGE_KEY);
    if (!raw) return { history: [] };
    const map = JSON.parse(raw) as Record<string, AdminUserAuditRecord>;
    const rec = map[String(userId)];
    if (!rec) return { history: [] };
    return {
      createdAt: rec.createdAt,
      createdBy: rec.createdBy,
      lastActivityAt: rec.lastActivityAt,
      history: Array.isArray(rec.history) ? rec.history : [],
    };
  } catch {
    return { history: [] };
  }
}

export function appendAdminUserAudit(
  userId: number | string,
  entry: Omit<AdminUserAuditEntry, "iso"> & { isCreation?: boolean }
): AdminUserAuditRecord {
  const nowIso = new Date().toISOString();
  const current = getAdminUserAudit(userId);
  const next: AdminUserAuditRecord = {
    createdAt: entry.isCreation ? nowIso : current.createdAt,
    createdBy: entry.isCreation ? entry.actor : current.createdBy,
    lastActivityAt: nowIso,
    history: [
      {
        iso: nowIso,
        change: entry.change,
        actor: entry.actor,
        activityTitle: entry.activityTitle,
      },
      ...current.history,
    ].slice(0, 20),
  };

  if (typeof window !== "undefined") {
    try {
      const raw = localStorage.getItem(ADMIN_USER_AUDIT_STORAGE_KEY);
      const map = raw ? (JSON.parse(raw) as Record<string, AdminUserAuditRecord>) : {};
      map[String(userId)] = next;
      localStorage.setItem(ADMIN_USER_AUDIT_STORAGE_KEY, JSON.stringify(map));
    } catch {
      // ignore storage quota errors
    }
  }
  return next;
}

