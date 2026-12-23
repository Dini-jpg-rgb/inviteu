import { apiRequest } from "./api-client";
import type { BackendAuthUser } from "./auth-api";

export interface BackendPackageWidget {
  widget_key: string;
  is_enabled: boolean;
}

export interface BackendPackageLimit {
  resource_key: string;
  limit_value: number;
}

export interface BackendPackage {
  id: number;
  name: string;
  description: string | null;
  price: string;
  invitation_quota: number;
  duration_months: number | null;
  status?: "active" | "inactive" | string;
  allowed_template_tiers: number[];
  widgets: BackendPackageWidget[];
  limits: BackendPackageLimit[];
}

export interface BackendPartnerOwnedPackage {
  id: number;
  package_id: number;
  package_name: string;
  invitation_quota: number;
  invitation_used: number;
  remaining_quota: number;
  started_at: string | null;
  expired_at: string | null;
  status: string;
  allowed_template_tiers: number[];
}

export interface BackendMyPackagesResponse {
  packages: BackendPartnerOwnedPackage[];
  total_quota: number;
  total_used: number;
  remaining_quota: number;
  allowed_tiers: number[];
  active_package_name: string | null;
}

export interface BackendOrderSummary {
  id: number;
  order_number: string;
  subtotal: string;
  discount: string;
  total: string;
  status: string;
  invoice_id?: number;
  invoice_number?: string;
  order_item_id?: number;
  item_type?: string;
  addon_id?: number;
  invitation_id?: number;
  created_at?: string;
  updated_at?: string;
}

export interface BackendPaymentCheckout {
  id: number;
  payment_number: string;
  order_id: number;
  amount: string;
  status: string;
  checkout_url: string;
  snap_token: string;
}

export interface BackendPaymentCheckResult {
  order_id: number;
  payment_number: string;
  payment_status: string;
  order_status: string;
  payment_method: string | null;
  remaining_quota: number;
}

export interface BackendInvoiceItem {
  id: number;
  order_id: number;
  order_number: string;
  invoice_number: string;
  issued_at: string;
  due_at: string | null;
  total: string;
  status: string;
  item_type?: string;
  item_name?: string;
  item_reference_id?: number | null;
  invitation_id?: number | null;
  invitation_quota?: number | null;
  payment_method?: string | null;
  paid_at?: string | null;
  checkout_url?: string | null;
  snap_token?: string | null;
}

export interface BackendAddon {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  addon_type: string;
  price: string;
  billing_type: string;
  status: string;
  sort_order: number;
}

export interface BackendTemplateCategory {
  id: number;
  name: string;
  slug: string;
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
  category: BackendTemplateCategory;
}

export interface BackendInvitationEvent {
  id: number;
  name: string;
  date: string;
  start_time: string | null;
  end_time: string | null;
  location: string | null;
  address?: string | null;
  maps_url?: string | null;
  description?: string | null;
}

export interface BackendInvitationItem {
  id: number;
  title: string;
  slug: string;
  status: "draft" | "published" | "expired" | string;
  published_at?: string | null;
  expired_at?: string | null;
  video_greeting_active?: boolean;
  rsvp_summary?: {
    attending_count: number;
    not_attending_count: number;
    total_responses: number;
  };
  template: {
    id: number;
    name: string;
    slug?: string;
    tier?: number | null;
  };
  event: BackendInvitationEvent;
  created_at: string;
  updated_at: string;
}

export interface BackendInvitationRSVPItem {
  id: number;
  name: string;
  attendance_status: "attending" | "not_attending" | string;
  number_of_guests: number;
  message: string | null;
  submitted_at: string | null;
}

export interface BackendInvitationRSVPListResponse {
  summary: {
    total_responses: number;
    attending_count: number;
    not_attending_count: number;
    total_guests: number;
  };
  rsvps: BackendInvitationRSVPItem[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    total_pages: number;
  };
}

export interface BackendGuestbookMessageItem {
  id: number;
  guest_name: string;
  message: string;
  status: "pending" | "approved" | "rejected" | "hidden" | string;
  moderated_at: string | null;
  created_at: string;
}

export interface BackendGuestbookListResponse {
  summary: {
    total: number;
    pending: number;
    approved: number;
    rejected: number;
    hidden: number;
  };
  messages: BackendGuestbookMessageItem[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    total_pages: number;
  };
}

export interface BackendInvitationGiftItem {
  id: number;
  gift_type: "bank" | "ewallet" | "address" | string;
  provider_name: string | null;
  account_name: string | null;
  account_number: string | null;
  wallet_identifier: string | null;
  instructions: string | null;
  sort_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface UpdateMePayload {
  name?: string;
  phone?: string;
}

export async function updateMeApi(payload: UpdateMePayload): Promise<BackendAuthUser> {
  const res = await apiRequest<{ user: BackendAuthUser }>("/users/me", {
    method: "PATCH",
    auth: true,
    body: payload,
  });
  if (!res.data?.user) {
    throw new Error("Respons update profil tidak lengkap.");
  }
  return res.data.user;
}

export async function getPackagesApi(options?: {
  includeInactive?: boolean;
}): Promise<BackendPackage[]> {
  const query = options?.includeInactive ? "?include_inactive=true" : "";
  const res = await apiRequest<{ packages: BackendPackage[] }>(`/packages${query}`, {
    method: "GET",
    auth: false,
  });
  return res.data?.packages ?? [];
}

export async function getPackageByIdApi(packageId: number): Promise<BackendPackage> {
  const res = await apiRequest<{ package: BackendPackage }>(`/packages/${packageId}`, {
    method: "GET",
    auth: false,
  });
  if (!res.data?.package) {
    throw new Error("Detail paket tidak ditemukan.");
  }
  return res.data.package;
}

export async function getMyPackagesApi(): Promise<BackendMyPackagesResponse> {
  const res = await apiRequest<BackendMyPackagesResponse>("/users/me/packages", {
    method: "GET",
    auth: true,
  });
  return (
    res.data ?? {
      packages: [],
      total_quota: 0,
      total_used: 0,
      remaining_quota: 0,
      allowed_tiers: [],
      active_package_name: null,
    }
  );
}

export async function createPackageOrderApi(packageId: number): Promise<BackendOrderSummary> {
  const res = await apiRequest<BackendOrderSummary>("/orders", {
    method: "POST",
    auth: true,
    body: {
      items: [
        {
          item_type: "package",
          item_reference_id: packageId,
          quantity: 1,
        },
      ],
    },
  });
  if (!res.data?.id) {
    throw new Error("Gagal membuat order paket.");
  }
  return res.data;
}

export async function createAddonOrderApi(
  invitationId: number,
  addonId: number
): Promise<BackendOrderSummary> {
  const res = await apiRequest<BackendOrderSummary>(
    `/invitations/${invitationId}/addon-orders`,
    {
      method: "POST",
      auth: true,
      body: { addon_id: addonId },
    }
  );
  if (!res.data?.id) {
    throw new Error("Gagal membuat order add-on.");
  }
  return res.data;
}

export async function createOrderPaymentApi(
  orderId: number,
  idempotencyKey?: string
): Promise<BackendPaymentCheckout> {
  const key =
    idempotencyKey ||
    `order-${orderId}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const res = await apiRequest<BackendPaymentCheckout>(`/orders/${orderId}/payments`, {
    method: "POST",
    auth: true,
    headers: {
      "Idempotency-Key": key,
    },
  });
  if (!res.data?.snap_token && !res.data?.checkout_url) {
    throw new Error("Token pembayaran Midtrans tidak diterima.");
  }
  return res.data;
}

export async function checkOrderPaymentApi(
  orderId: number
): Promise<BackendPaymentCheckResult> {
  const res = await apiRequest<BackendPaymentCheckResult>(
    `/orders/${orderId}/payments/check`,
    {
      method: "POST",
      auth: true,
    }
  );
  if (!res.data) {
    throw new Error("Gagal memeriksa status pembayaran.");
  }
  return res.data;
}

export async function getInvoicesApi(): Promise<BackendInvoiceItem[]> {
  const res = await apiRequest<BackendInvoiceItem[]>("/invoices", {
    method: "GET",
    auth: true,
  });
  return Array.isArray(res.data) ? res.data : [];
}

export async function cancelInvoiceApi(invoiceId: number): Promise<void> {
  await apiRequest(`/invoices/${invoiceId}/cancel`, {
    method: "POST",
    auth: true,
  });
}

export async function getAddonsApi(): Promise<BackendAddon[]> {
  const res = await apiRequest<BackendAddon[]>("/addons", {
    method: "GET",
    auth: false,
  });
  return Array.isArray(res.data) ? res.data : [];
}

export async function getTemplatesApi(params?: {
  page?: number;
  limit?: number;
  tier?: number;
  q?: string;
}): Promise<{ templates: BackendTemplateCatalogItem[]; total: number }> {
  const qs = new URLSearchParams();
  if (params?.page) qs.set("page", String(params.page));
  qs.set("limit", String(params?.limit ?? 50));
  if (params?.tier) qs.set("tier", String(params.tier));
  if (params?.q) qs.set("q", params.q);
  const res = await apiRequest<{
    templates: BackendTemplateCatalogItem[];
    pagination: { total: number };
  }>(`/templates?${qs.toString()}`, {
    method: "GET",
    auth: false,
  });
  return {
    templates: res.data?.templates ?? [],
    total: res.data?.pagination?.total ?? 0,
  };
}

export async function getFavoriteTemplateIdsApi(): Promise<number[]> {
  const res = await apiRequest<{ favorites?: Array<{ id?: number; template_id?: number }> }>(
    "/users/me/favorites?limit=50",
    {
      method: "GET",
      auth: true,
    }
  );
  const list = res.data?.favorites ?? [];
  return list
    .map((item) => item.template_id ?? item.id ?? 0)
    .filter((id) => id > 0);
}

export async function addTemplateFavoriteApi(templateId: number): Promise<void> {
  await apiRequest("/users/me/favorites", {
    method: "POST",
    auth: true,
    body: { template_id: templateId },
  });
}

export async function removeTemplateFavoriteApi(templateId: number): Promise<void> {
  await apiRequest(`/users/me/favorites/${templateId}`, {
    method: "DELETE",
    auth: true,
  });
}

export async function getInvitationsApi(params?: {
  page?: number;
  limit?: number;
  status?: "draft" | "published" | "expired" | "all";
}): Promise<BackendInvitationItem[]> {
  const qs = new URLSearchParams();
  qs.set("page", String(params?.page ?? 1));
  qs.set("limit", String(params?.limit ?? 50));
  if (params?.status && params.status !== "all") {
    qs.set("status", params.status);
  }
  const res = await apiRequest<{ invitations: BackendInvitationItem[] }>(
    `/invitations?${qs.toString()}`,
    {
      method: "GET",
      auth: true,
    }
  );
  return res.data?.invitations ?? [];
}

export async function getInvitationByIdApi(
  invitationId: number
): Promise<BackendInvitationItem> {
  const res = await apiRequest<{ invitation: BackendInvitationItem }>(
    `/invitations/${invitationId}`,
    {
      method: "GET",
      auth: true,
    }
  );
  if (!res.data?.invitation) {
    throw new Error("Undangan tidak ditemukan.");
  }
  return res.data.invitation;
}

export interface CreateInvitationPayload {
  title: string;
  template_id: number;
  slug?: string;
  event: {
    name: string;
    date: string;
    start_time?: string;
    end_time?: string;
    location?: string;
    address?: string;
    maps_url?: string;
    description?: string;
  };
}

export async function createInvitationApi(
  payload: CreateInvitationPayload
): Promise<BackendInvitationItem> {
  const res = await apiRequest<{ invitation: BackendInvitationItem }>("/invitations", {
    method: "POST",
    auth: true,
    body: payload,
  });
  if (!res.data?.invitation) {
    throw new Error("Gagal membuat undangan.");
  }
  return res.data.invitation;
}

export interface UpdateInvitationPayload {
  title?: string;
  template_id?: number;
  slug?: string;
  event?: {
    name?: string;
    date?: string;
    start_time?: string;
    end_time?: string;
    location?: string;
    address?: string;
    maps_url?: string;
    description?: string;
  };
}

export async function updateInvitationApi(
  invitationId: number,
  payload: UpdateInvitationPayload
): Promise<BackendInvitationItem> {
  const res = await apiRequest<{ invitation: BackendInvitationItem }>(
    `/invitations/${invitationId}`,
    {
      method: "PATCH",
      auth: true,
      body: payload,
    }
  );
  if (!res.data?.invitation) {
    throw new Error("Gagal memperbarui undangan.");
  }
  return res.data.invitation;
}

export async function publishInvitationApi(invitationId: number): Promise<{
  invitation: {
    id: number;
    title: string;
    slug: string;
    status: string;
    published_at?: string | null;
    expired_at?: string | null;
  };
  remaining_quota: number;
}> {
  const res = await apiRequest<{
    invitation: {
      id: number;
      title: string;
      slug: string;
      status: string;
      published_at?: string | null;
      expired_at?: string | null;
    };
    remaining_quota: number;
  }>(`/invitations/${invitationId}/publish`, {
    method: "POST",
    auth: true,
  });
  if (!res.data?.invitation) {
    throw new Error("Gagal mempublikasikan undangan.");
  }
  return res.data;
}

export async function getInvitationRsvpsApi(
  invitationId: number,
  params?: { page?: number; limit?: number; status?: string; search?: string }
): Promise<BackendInvitationRSVPListResponse> {
  const qs = new URLSearchParams();
  qs.set("page", String(params?.page ?? 1));
  qs.set("limit", String(params?.limit ?? 50));
  if (params?.status && params.status !== "all") qs.set("status", params.status);
  if (params?.search) qs.set("search", params.search);

  const res = await apiRequest<BackendInvitationRSVPListResponse>(
    `/invitations/${invitationId}/rsvps?${qs.toString()}`,
    {
      method: "GET",
      auth: true,
    }
  );
  return (
    res.data ?? {
      summary: {
        total_responses: 0,
        attending_count: 0,
        not_attending_count: 0,
        total_guests: 0,
      },
      rsvps: [],
      pagination: { page: 1, limit: 50, total: 0, total_pages: 0 },
    }
  );
}

export async function deleteInvitationRsvpApi(
  invitationId: number,
  rsvpId: number
): Promise<void> {
  await apiRequest(`/invitations/${invitationId}/rsvps/${rsvpId}`, {
    method: "DELETE",
    auth: true,
  });
}

export async function getInvitationGuestbookApi(
  invitationId: number,
  params?: { page?: number; limit?: number; status?: string }
): Promise<BackendGuestbookListResponse> {
  const qs = new URLSearchParams();
  qs.set("page", String(params?.page ?? 1));
  qs.set("limit", String(params?.limit ?? 50));
  if (params?.status) qs.set("status", params.status);

  const res = await apiRequest<BackendGuestbookListResponse>(
    `/invitations/${invitationId}/guestbook?${qs.toString()}`,
    {
      method: "GET",
      auth: true,
    }
  );
  return (
    res.data ?? {
      summary: { total: 0, pending: 0, approved: 0, rejected: 0, hidden: 0 },
      messages: [],
      pagination: { page: 1, limit: 50, total: 0, total_pages: 0 },
    }
  );
}

export async function updateGuestbookStatusApi(
  invitationId: number,
  messageId: number,
  status: "pending" | "approved" | "rejected" | "hidden"
): Promise<void> {
  await apiRequest(`/invitations/${invitationId}/guestbook/${messageId}`, {
    method: "PATCH",
    auth: true,
    body: { status },
  });
}

export async function deleteGuestbookMessageApi(
  invitationId: number,
  messageId: number
): Promise<void> {
  await apiRequest(`/invitations/${invitationId}/guestbook/${messageId}`, {
    method: "DELETE",
    auth: true,
  });
}

export async function getInvitationGiftsApi(
  invitationId: number
): Promise<BackendInvitationGiftItem[]> {
  const res = await apiRequest<{ gifts?: BackendInvitationGiftItem[] }>(
    `/invitations/${invitationId}/gifts`,
    {
      method: "GET",
      auth: true,
    }
  );
  return res.data?.gifts ?? [];
}

export interface InvitationAddonsState {
  video_greeting_preview?: boolean;
  video_greeting_allow_video?: boolean;
  video_greeting_allow_voice?: boolean;
  video_greeting_heading?: string;
  video_greeting_prompt?: string;
  enabled_addon_slugs?: string[];
}

export interface InvitationBuilderStatePayload {
  simulation_data?: Record<string, string>;
  photo_overrides?: Record<string, string>;
  map_overrides?: Record<string, string>;
  audio_url?: string;
  addons?: InvitationAddonsState;
}

export interface BackendInvitationBuilderStateResponse {
  invitation_id: number;
  title: string;
  slug: string;
  status: string;
  template_id: number;
  template_slug: string;
  video_greeting_active: boolean;
  version?: {
    id: number;
    version_number: number;
    status: string;
  };
  builder_state: InvitationBuilderStatePayload;
}

export async function getInvitationBuilderStateApi(
  invitationId: number
): Promise<BackendInvitationBuilderStateResponse> {
  const res = await apiRequest<BackendInvitationBuilderStateResponse>(
    `/invitations/${invitationId}/builder-state`,
    {
      method: "GET",
      auth: true,
    }
  );
  if (!res.data) {
    throw new Error("Gagal memuat state builder undangan.");
  }
  return res.data;
}

export async function saveInvitationBuilderStateApi(
  invitationId: number,
  payload: {
    title?: string;
    builder_state: InvitationBuilderStatePayload;
  }
): Promise<{
  invitation_id: number;
  version_id: number;
  title: string;
  slug: string;
  status: string;
  builder_state: InvitationBuilderStatePayload;
  saved_at: string;
}> {
  const res = await apiRequest<{
    invitation_id: number;
    version_id: number;
    title: string;
    slug: string;
    status: string;
    builder_state: InvitationBuilderStatePayload;
    saved_at: string;
  }>(`/invitations/${invitationId}/builder-state`, {
    method: "PUT",
    auth: true,
    body: payload,
  });
  if (!res.data) {
    throw new Error("Gagal menyimpan perubahan undangan.");
  }
  return res.data;
}

export async function uploadInvitationLocalMediaApi(
  invitationId: number,
  file: File,
  slotKey?: string,
  assetType?: string
): Promise<{
  id: number;
  invitation_id: number;
  slot_key?: string;
  asset_type: string;
  original_name: string;
  mime_type: string;
  size: number;
  url: string;
}> {
  const formData = new FormData();
  formData.append("file", file);
  if (slotKey) formData.append("slot_key", slotKey);
  if (assetType) formData.append("asset_type", assetType);

  const res = await apiRequest<{
    id: number;
    invitation_id: number;
    slot_key?: string;
    asset_type: string;
    original_name: string;
    mime_type: string;
    size: number;
    url: string;
  }>(`/invitations/${invitationId}/local-media`, {
    method: "POST",
    auth: true,
    body: formData,
  });
  if (!res.data?.url) {
    throw new Error("Gagal mengunggah media undangan.");
  }
  return res.data;
}

export interface PublicInvitationAsset {
  id: number;
  template_id: number;
  storage_file_id: number;
  asset_type: string;
  asset_key: string | null;
  sort_order: number;
  original_name: string;
  mime_type: string | null;
  size: number | null;
  url: string;
}

export interface PublicInvitationResponse {
  invitation: {
    title: string;
    slug: string;
    published_at: string | null;
    video_greeting_enabled: boolean;
  };
  template: {
    id?: number;
    name: string;
    slug: string;
    assets?: PublicInvitationAsset[];
  };
  event: {
    name: string;
    date: string;
    start_time: string | null;
    end_time: string | null;
    location: string | null;
    address: string | null;
    maps_url: string | null;
    description: string | null;
  };
  sections: Array<{
    id: number;
    name: string;
    type: string;
    sort_order: number;
    settings: Record<string, unknown>;
    fields: Array<{
      id: number;
      field_key: string;
      label: string;
      field_type: string;
      value: string | null;
      sort_order: number;
    }>;
  }>;
  builder_state?: InvitationBuilderStatePayload;
}

export async function getPublicInvitationBySlugApi(
  slug: string,
  signal?: AbortSignal
): Promise<PublicInvitationResponse> {
  const res = await apiRequest<PublicInvitationResponse>(
    `/public/invitations/${encodeURIComponent(slug)}`,
    {
      method: "GET",
      auth: false,
      signal,
    }
  );
  if (!res.data) {
    throw new Error("Undangan tidak ditemukan.");
  }
  return res.data;
}

export async function submitPublicRsvpApi(
  slug: string,
  payload: {
    name: string;
    attendance_status: "attending" | "not_attending";
    number_of_guests?: number;
    message?: string;
  }
): Promise<void> {
  await apiRequest(`/public/invitations/${encodeURIComponent(slug)}/rsvp`, {
    method: "POST",
    auth: false,
    body: payload,
  });
}

export async function submitPublicGuestbookApi(
  slug: string,
  payload: {
    guest_name: string;
    message: string;
  }
): Promise<void> {
  await apiRequest(`/public/invitations/${encodeURIComponent(slug)}/guestbook`, {
    method: "POST",
    auth: false,
    body: payload,
  });
}

export async function getPublicGuestbookApi(slug: string): Promise<
  Array<{
    id: number;
    guest_name: string;
    message: string;
    created_at: string;
  }>
> {
  const res = await apiRequest<{
    messages?: Array<{
      id: number;
      guest_name: string;
      message: string;
      created_at: string;
    }>;
  }>(`/public/invitations/${encodeURIComponent(slug)}/guestbook?limit=50`, {
    method: "GET",
    auth: false,
  });
  return res.data?.messages ?? [];
}

export interface PartnerDriveStatus {
  connected: boolean;
  connected_at: string | null;
  google_email: string | null;
}

export async function getPartnerDriveStatusApi(): Promise<PartnerDriveStatus> {
  const res = await apiRequest<PartnerDriveStatus>("/users/me/drive", {
    method: "GET",
    auth: true,
  });
  return (
    res.data ?? {
      connected: false,
      connected_at: null,
      google_email: null,
    }
  );
}

export async function connectPartnerDriveApi(): Promise<{ auth_url: string }> {
  const res = await apiRequest<{ auth_url: string }>("/users/me/drive/connect", {
    method: "GET",
    auth: true,
  });
  if (!res.data?.auth_url) {
    throw new Error("Gagal membuat tautan otorisasi Google Drive.");
  }
  return res.data;
}

export async function disconnectPartnerDriveApi(): Promise<void> {
  await apiRequest("/users/me/drive", {
    method: "DELETE",
    auth: true,
  });
}
