export interface AdminCatalogItem {
  id: string;
  name: string;
  description: string;
  flyerDataUrl: string;
  flyerFileName: string;
  packageId: number | string;
  packageName: string;
  packagePrice: string;
  packageQuota: number;
  status: "Aktif" | "Nonaktif";
  createdAt: string;
}

export interface CatalogClientOrder {
  id: string;
  catalogId: string;
  catalogName: string;
  packageId: number | string;
  packageName: string;
  partnerSlug: string;
  partnerName: string;
  clientName: string;
  clientContact: string;
  brideName: string;
  groomName: string;
  eventDate: string;
  location: string;
  status: "Baru" | "Diproses" | "Selesai";
  submittedAt: string;
  submittedIso: string;
}

export const CATALOGS_STORAGE_KEY = "inviteu_admin_catalogs_v1";
export const CATALOG_ORDERS_STORAGE_KEY = "inviteu_partner_catalog_orders_v1";

export function loadCatalogsFromStorage(): AdminCatalogItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(CATALOGS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as AdminCatalogItem[]) : [];
  } catch {
    return [];
  }
}

export function saveCatalogsToStorage(items: AdminCatalogItem[]): boolean {
  if (typeof window === "undefined") return false;
  try {
    localStorage.setItem(CATALOGS_STORAGE_KEY, JSON.stringify(items));
    window.dispatchEvent(new Event("inviteu_admin_catalogs_updated"));
    return true;
  } catch {
    return false;
  }
}

export function loadCatalogOrdersFromStorage(): CatalogClientOrder[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(CATALOG_ORDERS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as CatalogClientOrder[]) : [];
  } catch {
    return [];
  }
}

export function saveCatalogOrdersToStorage(items: CatalogClientOrder[]): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(CATALOG_ORDERS_STORAGE_KEY, JSON.stringify(items));
    window.dispatchEvent(new Event("inviteu_catalog_orders_updated"));
  } catch {
    // ignore
  }
}

export function addCatalogOrderToStorage(order: CatalogClientOrder): void {
  const existing = loadCatalogOrdersFromStorage();
  saveCatalogOrdersToStorage([order, ...existing]);
}

export function slugifyPartnerSubdomain(name: string): string {
  const cleaned = name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return cleaned || "partner";
}

export interface CatalogOrderFormSnapshot {
  orderCode: string;
  templateId: number | null;
  templateName: string;
  templateSlug: string;
  clientName: string;
  clientContact: string;
  brideName: string;
  groomName: string;
  eventDate: string;
  eventLocation: string;
  presetSectionData?: Record<string, any> | null;
  templateFieldValues?: Record<string, string>;
  savedAt: string;
}

const CATALOG_ORDER_SNAPSHOTS_KEY = "inviteu_catalog_order_snapshots_v1";

export function saveCatalogOrderSnapshot(
  orderCode: string,
  snapshot: CatalogOrderFormSnapshot
): void {
  if (typeof window === "undefined" || !orderCode) return;
  try {
    const raw = localStorage.getItem(CATALOG_ORDER_SNAPSHOTS_KEY);
    const map: Record<string, CatalogOrderFormSnapshot> = raw
      ? (JSON.parse(raw) as Record<string, CatalogOrderFormSnapshot>)
      : {};
    map[orderCode] = snapshot;
    localStorage.setItem(CATALOG_ORDER_SNAPSHOTS_KEY, JSON.stringify(map));
  } catch {
    // ignore storage quota errors
  }
}

export function loadCatalogOrderSnapshot(
  orderCode: string
): CatalogOrderFormSnapshot | null {
  if (typeof window === "undefined" || !orderCode) return null;
  try {
    const raw = localStorage.getItem(CATALOG_ORDER_SNAPSHOTS_KEY);
    if (!raw) return null;
    const map = JSON.parse(raw) as Record<string, CatalogOrderFormSnapshot>;
    return map[orderCode] || null;
  } catch {
    return null;
  }
}

