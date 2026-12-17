/**
 * InviteU Designer Workspace - Backend Integration Readiness & Modular API Adapter (MVP 6)
 *
 * Menyediakan kontrak modular (Interface Abstraction) untuk memisahkan logika UI
 * dari lapisan persistensi. Saat backend Golang dan API publik InviteU siap,
 * pengembang hanya perlu mengimplementasikan RemoteHttpApiAdapter tanpa mengubah
 * komponen tampilan atau konteks antarmuka.
 *
 * Kontrak mencakup:
 * 1. TemplateApiAdapter (CRUD & duplikasi template)
 * 2. AssetStorageApiAdapter (Manajemen berkas media & signed URL)
 * 3. AdminReviewApiAdapter (Siklus pengajuan, kurasi, & audit riwayat)
 * 4. TemplatePublishingApiAdapter (Penerbitan katalog & ekspor paket distribusi)
 */

import { LocalDesignerTemplate, SubmissionHistoryItem } from "@/app/(designer)/designer/DesignerTemplatesContext";
import { DesignerStoredAsset, DesignerTheme, StorageOperationResult } from "./designer-storage";
import { AssetCategory } from "./asset-safety";
import { buildInviteUTemplatePackage } from "./template-packager";
import { serializeToTemplateJSON } from "./template-json";

// =============================================================================
// 1. KONTRAK TEMPLATE API
// =============================================================================

export interface TemplateQueryFilter {
  search?: string;
  status?: string;
  category?: string;
  packageTier?: string;
  sortBy?: "name_asc" | "name_desc" | "created_desc" | "updated_desc";
}

export interface ITemplateApiAdapter {
  listTemplates(filter?: TemplateQueryFilter): Promise<LocalDesignerTemplate[]>;
  getTemplateById(id: number): Promise<LocalDesignerTemplate | null>;
  createTemplate(templateData: Partial<LocalDesignerTemplate>): Promise<LocalDesignerTemplate>;
  updateTemplate(id: number, updates: Partial<LocalDesignerTemplate>): Promise<LocalDesignerTemplate>;
  deleteTemplate(id: number): Promise<{ success: boolean; error?: string }>;
  duplicateTemplate(id: number): Promise<LocalDesignerTemplate>;
}

// =============================================================================
// 2. KONTRAK ASSET STORAGE API
// =============================================================================

export interface AssetUploadPayload {
  name: string;
  category: AssetCategory;
  fileSize: number;
  mimeType: string;
  blobOrDataUrl: Blob | string;
}

export interface IAssetStorageApiAdapter {
  listAssets(category?: AssetCategory): Promise<DesignerStoredAsset[]>;
  getAssetById(assetId: string): Promise<DesignerStoredAsset | null>;
  uploadAsset(payload: AssetUploadPayload): Promise<DesignerStoredAsset>;
  deleteAsset(assetId: string): Promise<{ success: boolean; error?: string }>;
  resolveSignedUrl(assetId: string): Promise<string>;
}

// =============================================================================
// 3. KONTRAK ADMIN REVIEW API
// =============================================================================

export interface IAdminReviewApiAdapter {
  submitForReview(
    templateId: number,
    version: string,
    designerNotes?: string
  ): Promise<SubmissionHistoryItem>;
  fetchSubmissionHistory(templateId: number): Promise<SubmissionHistoryItem[]>;
  simulateReviewCuratorAction(
    templateId: number,
    action: "approve" | "request_revision" | "reject" | "reset_draft",
    curatorNotes?: string
  ): Promise<SubmissionHistoryItem>;
}

// =============================================================================
// 4. KONTRAK TEMPLATE PUBLISHING & DISTRIBUTION API
// =============================================================================

export interface DistributionPackageResult {
  format: "zip" | "json";
  fileName: string;
  bytesOrString: Uint8Array | string;
  mimeType: string;
}

export interface ITemplatePublishingApiAdapter {
  publishTemplate(templateId: number): Promise<{ publishedUrl: string; publishedAt: string }>;
  unpublishTemplate(templateId: number): Promise<{ success: boolean }>;
  exportDistributionPackage(
    template: LocalDesignerTemplate,
    format: "zip" | "json"
  ): Promise<DistributionPackageResult>;
}

// =============================================================================
// 5. DEFAULT LOCAL SIMULATOR ADAPTER (CURRENT PRODUCTION FOUNDATION)
// =============================================================================

/**
 * LocalDesignerApiAdapter
 * Mengimplementasikan seluruh kontrak API menggunakan IndexedDB dan LocalStorage lokal.
 * Berfungsi sebagai fondasi operasional saat ini dan referensi untuk implementasi
 * RemoteHttpApiAdapter di masa mendatang.
 */
export class LocalDesignerApiAdapter
  implements
    ITemplateApiAdapter,
    IAssetStorageApiAdapter,
    IAdminReviewApiAdapter,
    ITemplatePublishingApiAdapter {
  private inMemoryTemplates: LocalDesignerTemplate[] = [];

  // --- ITemplateApiAdapter ---
  async listTemplates(filter?: TemplateQueryFilter): Promise<LocalDesignerTemplate[]> {
    try {
      let items: LocalDesignerTemplate[] = [...this.inMemoryTemplates];
      if (typeof window !== "undefined") {
        try {
          const raw = localStorage.getItem("inviteu_designer_templates_cache_v2");
          const stored: LocalDesignerTemplate[] = raw ? JSON.parse(raw) : [];
          // Gabungkan tanpa duplikasi ID
          stored.forEach((s) => {
            if (!items.some((i) => i.id === s.id)) items.push(s);
          });
        } catch {
          // Abaikan error parse
        }
      }

      if (filter?.search) {
        const q = filter.search.toLowerCase();
        items = items.filter(
          (t) =>
            t.name.toLowerCase().includes(q) ||
            (t.description && t.description.toLowerCase().includes(q))
        );
      }
      if (filter?.status && filter.status !== "all") {
        items = items.filter((t) => t.status === filter.status);
      }
      if (filter?.category && filter.category !== "all") {
        items = items.filter(
          (t) => t.category_name === filter.category || t.themeCategory === filter.category
        );
      }
      return items;
    } catch {
      return [];
    }
  }

  async getTemplateById(id: number): Promise<LocalDesignerTemplate | null> {
    const list = await this.listTemplates();
    return list.find((t) => t.id === id) || null;
  }

  async createTemplate(templateData: Partial<LocalDesignerTemplate>): Promise<LocalDesignerTemplate> {
    const newTemplate: LocalDesignerTemplate = {
      id: Date.now(),
      designer_id: 1,
      name: templateData.name || "Untitled Template",
      slug: (templateData.name || "untitled").toLowerCase().replace(/[^a-z0-9]+/g, "-"),
      description: templateData.description || "",
      category_name: templateData.category_name || "General",
      style: templateData.style || "Modern Minimalist",
      themeCategory: templateData.themeCategory || "General",
      status: "draft",
      version: "1.0.0",
      rejection_note: null,
      primaryColor: templateData.primaryColor || "#3D2516",
      secondaryColor: templateData.secondaryColor || "#FFAD38",
      thumbnail: templateData.thumbnail || "/templates/wedding/hero.jpg",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      sections: templateData.sections || [],
      ...templateData,
    };
    this.inMemoryTemplates.push(newTemplate);
    return newTemplate;
  }

  async updateTemplate(
    id: number,
    updates: Partial<LocalDesignerTemplate>
  ): Promise<LocalDesignerTemplate> {
    const existing = await this.getTemplateById(id);
    if (!existing) {
      throw new Error(`Template dengan ID ${id} tidak ditemukan.`);
    }
    const updated = {
      ...existing,
      ...updates,
      updated_at: new Date().toISOString(),
    };
    const idx = this.inMemoryTemplates.findIndex((t) => t.id === id);
    if (idx !== -1) {
      this.inMemoryTemplates[idx] = updated;
    } else {
      this.inMemoryTemplates.push(updated);
    }
    return updated;
  }

  async deleteTemplate(id: number): Promise<{ success: boolean; error?: string }> {
    this.inMemoryTemplates = this.inMemoryTemplates.filter((t) => t.id !== id);
    return { success: true };
  }

  async duplicateTemplate(id: number): Promise<LocalDesignerTemplate> {
    const source = await this.getTemplateById(id);
    if (!source) throw new Error("Template sumber tidak ditemukan.");
    const duplicated: LocalDesignerTemplate = {
      ...source,
      id: Date.now(),
      name: `${source.name} (Copy)`,
      status: "draft",
      rejection_note: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    this.inMemoryTemplates.push(duplicated);
    return duplicated;
  }

  // --- IAssetStorageApiAdapter ---
  async listAssets(category?: AssetCategory): Promise<DesignerStoredAsset[]> {
    return [];
  }

  async getAssetById(assetId: string): Promise<DesignerStoredAsset | null> {
    return null;
  }

  async uploadAsset(payload: AssetUploadPayload): Promise<DesignerStoredAsset> {
    const asset: DesignerStoredAsset = {
      id: `ast_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      name: payload.name,
      fileName: payload.name,
      category: payload.category,
      mimeType: payload.mimeType,
      fileSize: payload.fileSize,
      formattedSize: `${Math.round(payload.fileSize / 1024)} KB`,
      previewUrl: typeof payload.blobOrDataUrl === "string" ? payload.blobOrDataUrl : "",
      createdAt: new Date().toISOString(),
    };
    return asset;
  }

  async deleteAsset(assetId: string): Promise<{ success: boolean; error?: string }> {
    return { success: true };
  }

  async resolveSignedUrl(assetId: string): Promise<string> {
    return `/mock-assets/${assetId}`;
  }

  // --- IAdminReviewApiAdapter ---
  async submitForReview(
    templateId: number,
    version: string,
    designerNotes?: string
  ): Promise<SubmissionHistoryItem> {
    return {
      id: `sub_${Date.now()}`,
      date: new Date().toISOString(),
      templateVersion: version,
      previousStatus: "draft",
      currentStatus: "in_review",
      actor: "Desainer",
      note: designerNotes || "Pengajuan peninjauan kurator.",
    };
  }

  async fetchSubmissionHistory(templateId: number): Promise<SubmissionHistoryItem[]> {
    return [];
  }

  async simulateReviewCuratorAction(
    templateId: number,
    action: "approve" | "request_revision" | "reject" | "reset_draft",
    curatorNotes?: string
  ): Promise<SubmissionHistoryItem> {
    const statusMap = {
      approve: "approved",
      request_revision: "revision",
      reject: "rejected",
      reset_draft: "draft",
    };
    return {
      id: `sub_sim_${Date.now()}`,
      date: new Date().toISOString(),
      templateVersion: "1.0.0",
      previousStatus: "in_review",
      currentStatus: statusMap[action],
      actor: "Kurator (Simulasi)",
      note: curatorNotes || `Tindakan simulasi: ${action}`,
    };
  }

  // --- ITemplatePublishingApiAdapter ---
  async publishTemplate(templateId: number): Promise<{ publishedUrl: string; publishedAt: string }> {
    return {
      publishedUrl: `https://inviteu.id/templates/${templateId}`,
      publishedAt: new Date().toISOString(),
    };
  }

  async unpublishTemplate(templateId: number): Promise<{ success: boolean }> {
    return { success: true };
  }

  async exportDistributionPackage(
    template: LocalDesignerTemplate,
    format: "zip" | "json"
  ): Promise<DistributionPackageResult> {
    if (format === "zip") {
      const pkg = await buildInviteUTemplatePackage(template);
      return {
        format: "zip",
        fileName: `inviteu-${template.slug || "template"}-package.zip`,
        bytesOrString: pkg.zipBytes,
        mimeType: "application/zip",
      };
    } else {
      const json = serializeToTemplateJSON({
        document: template.builderDocument || { sections: [] },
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
      });
      return {
        format: "json",
        fileName: `inviteu-${template.slug || "template"}.json`,
        bytesOrString: JSON.stringify(json, null, 2),
        mimeType: "application/json",
      };
    }
  }
}

// Global Singleton Instance
export const designerApiAdapter = new LocalDesignerApiAdapter();
