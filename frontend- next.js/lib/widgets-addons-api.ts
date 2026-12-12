import { ApiError, apiRequest } from "./api-client";
import {
  AddonItemData,
  AddonStatus,
  INITIAL_ADDON_LIST,
  getAddonsFromStorage,
} from "@/app/(admin)/admin/add-on/data";
import {
  WidgetItemData,
  getWidgetsFromStorage,
} from "@/app/(admin)/admin/widgets/data";

export type BackendAddonStatus = "active" | "inactive" | "archived";
export type BackendAddonType =
  | "feature"
  | "quota"
  | "service"
  | "domain"
  | "storage";
export type BackendAddonBillingType = "one_time" | "monthly" | "yearly";

export interface BackendAddon {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  addon_type: BackendAddonType;
  price: string;
  billing_type: BackendAddonBillingType;
  status: BackendAddonStatus;
  sort_order: number;
}

export interface UpdateAdminAddonPayload {
  name?: string;
  slug?: string;
  description?: string | null;
  addon_type?: BackendAddonType;
  price?: number;
  billing_type?: BackendAddonBillingType;
  sort_order?: number;
}

export function normalizeWidgetKey(raw?: string | null): string {
  const key = String(raw || "")
    .trim()
    .toLowerCase()
    .replace(/[\s/-]+/g, "_");

  if (key === "event_details" || key === "event" || key === "wdg_001") {
    return "event_details";
  }
  if (key === "gallery" || key === "wdg_002") {
    return "gallery";
  }
  if (key === "countdown" || key === "wdg_003") {
    return "countdown";
  }
  if (key === "music" || key === "music_player" || key === "wdg_004") {
    return "music";
  }
  if (key === "rsvp" || key === "wdg_005") {
    return "rsvp";
  }
  if (key === "digital_gift" || key === "gift" || key === "wdg_006") {
    return "digital_gift";
  }
  if (
    key === "maps" ||
    key === "location_maps" ||
    key === "location___maps" ||
    key === "location" ||
    key === "wdg_007"
  ) {
    return "maps";
  }
  if (key === "guestbook") {
    return "guestbook";
  }
  if (
    key === "video_greeting" ||
    key === "video_greeting_slot" ||
    key === "wdg_008"
  ) {
    return "video_greeting";
  }
  return key;
}

export function resolveAdminWidgetKey(
  widget: Pick<WidgetItemData, "id" | "code" | "name">
): string {
  const byCode = normalizeWidgetKey(widget.code || widget.id);
  if (
    byCode === "event_details" ||
    byCode === "gallery" ||
    byCode === "countdown" ||
    byCode === "music" ||
    byCode === "rsvp" ||
    byCode === "digital_gift" ||
    byCode === "maps" ||
    byCode === "video_greeting"
  ) {
    return byCode;
  }
  return normalizeWidgetKey(widget.name);
}

export function mapBackendStatusToAdminStatus(status?: string | null): AddonStatus {
  return String(status || "").toLowerCase() === "active" ? "Aktif" : "Nonaktif";
}

export function mapAdminStatusToBackendStatus(
  status: AddonStatus
): BackendAddonStatus {
  return status === "Aktif" ? "active" : "inactive";
}

export function mapBackendAddonToAdminItem(
  backend: BackendAddon,
  localPreset?: AddonItemData
): AddonItemData {
  const base = localPreset || INITIAL_ADDON_LIST[0];
  const parsedPrice = Number(backend.price);
  const safePrice = Number.isFinite(parsedPrice) ? parsedPrice : base.price;
  const cleanDesc = backend.description?.trim();

  return {
    ...base,
    id: backend.slug || String(backend.id),
    backendId: backend.id,
    slug: backend.slug,
    addonType: backend.addon_type,
    billingType: backend.billing_type,
    sortOrder: backend.sort_order,
    name: backend.name || base.name,
    shortDesc: cleanDesc || base.shortDesc,
    detailSubtitle: cleanDesc || base.detailSubtitle,
    partnerDesc: cleanDesc || base.partnerDesc,
    price: safePrice,
    status: mapBackendStatusToAdminStatus(backend.status),
  };
}

export function mergeAdminAddonsWithBackend(
  backendAddons: BackendAddon[],
  localAddons: AddonItemData[]
): AddonItemData[] {
  if (!Array.isArray(backendAddons) || backendAddons.length === 0) {
    return localAddons.length > 0 ? localAddons : INITIAL_ADDON_LIST;
  }

  const matchedLocalIds = new Set<string>();
  const mergedActive = backendAddons.map((backend) => {
    const localMatch = localAddons.find(
      (item) =>
        (item.backendId !== undefined && item.backendId === backend.id) ||
        item.slug?.toLowerCase() === backend.slug.toLowerCase() ||
        item.id.toLowerCase() === backend.slug.toLowerCase() ||
        item.id === String(backend.id)
    );
    if (localMatch) {
      matchedLocalIds.add(localMatch.id);
    }
    return mapBackendAddonToAdminItem(backend, localMatch);
  });

  // Backend GET /admin/addons only returns status='active', so keep deactivated
  // local entries that Admin toggled to Nonaktif so they can still be reactivated.
  const inactiveLocal = localAddons.filter(
    (item) => !matchedLocalIds.has(item.id) && item.status === "Nonaktif"
  );

  return [...mergedActive, ...inactiveLocal];
}

export async function fetchActiveAddons(
  signal?: AbortSignal
): Promise<BackendAddon[]> {
  const res = await apiRequest<BackendAddon[]>("/addons", {
    method: "GET",
    auth: false,
    signal,
  });
  return Array.isArray(res.data) ? res.data : [];
}

export async function fetchAdminAddons(
  signal?: AbortSignal
): Promise<BackendAddon[]> {
  const res = await apiRequest<BackendAddon[]>("/admin/addons", {
    method: "GET",
    auth: true,
    signal,
  });
  return Array.isArray(res.data) ? res.data : [];
}

export async function fetchAdminAddonById(
  id: number,
  signal?: AbortSignal
): Promise<BackendAddon> {
  const res = await apiRequest<BackendAddon>(`/admin/addons/${id}`, {
    method: "GET",
    auth: true,
    signal,
  });
  if (!res.data) {
    throw new ApiError(404, "Add-on tidak ditemukan.");
  }
  return res.data;
}

export async function updateAdminAddonApi(
  id: number,
  payload: UpdateAdminAddonPayload
): Promise<BackendAddon> {
  const res = await apiRequest<BackendAddon>(`/admin/addons/${id}`, {
    method: "PATCH",
    body: payload,
    auth: true,
  });
  if (!res.data) {
    throw new ApiError(500, "Respons pembaruan add-on dari server tidak valid.");
  }
  return res.data;
}

export async function updateAdminAddonStatusApi(
  id: number,
  status: BackendAddonStatus
): Promise<{ id: number; name: string; status: BackendAddonStatus }> {
  const res = await apiRequest<{
    id: number;
    name: string;
    status: BackendAddonStatus;
  }>(`/admin/addons/${id}/status`, {
    method: "PATCH",
    body: { status },
    auth: true,
  });
  if (!res.data) {
    throw new ApiError(500, "Respons status add-on dari server tidak valid.");
  }
  return res.data;
}

export function findActiveAddonBySlug(
  addons: BackendAddon[],
  slug: string
): BackendAddon | undefined {
  const clean = slug.trim().toLowerCase();
  return addons.find((a) => a.slug.toLowerCase() === clean);
}

export function isAddonEnabledForDesigner(
  slug: string,
  backendAddons: BackendAddon[] | null
): boolean {
  const clean = slug.trim().toLowerCase();
  const localAddons = getAddonsFromStorage();
  const localMatch = localAddons.find(
    (item) =>
      item.slug?.toLowerCase() === clean || item.id.toLowerCase() === clean
  );

  if (backendAddons !== null) {
    if (backendAddons.length > 0) {
      return Boolean(findActiveAddonBySlug(backendAddons, clean));
    }
    if (localMatch?.backendId !== undefined) {
      return false;
    }
  }

  if (localMatch) {
    return localMatch.status === "Aktif";
  }
  return true;
}

export function isWidgetEnabledForDesigner(
  widgetType: string,
  adminWidgets?: WidgetItemData[]
): boolean {
  const normalized = normalizeWidgetKey(widgetType);
  if (!normalized) return true;

  const widgets = adminWidgets || getWidgetsFromStorage();
  const adminMatch = widgets.find(
    (w) => resolveAdminWidgetKey(w) === normalized
  );
  if (adminMatch && adminMatch.status === "Nonaktif") {
    return false;
  }

  return true;
}
