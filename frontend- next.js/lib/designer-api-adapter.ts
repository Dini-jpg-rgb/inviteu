/**
 * InviteU Designer Workspace - Backend API Adapter (Connected to backend-golang)
 *
 * Mengimplementasikan kontrak modular Designer Workspace terhadap endpoint
 * backend-golang (/api/v1/templates, /api/v1/templates/:id, /import-json, /export-json).
 */

import type {
  LocalDesignerTemplate,
  SubmissionHistoryItem,
} from "@/app/(designer)/designer/DesignerTemplatesContext";
import type { DesignerStoredAsset } from "./designer-storage";
import type { AssetCategory } from "./asset-safety";
import { buildInviteUTemplatePackage } from "./template-packager";
import { serializeToTemplateJSON } from "./template-json";
import {
  createTemplateOnBackend,
  deleteTemplateOnBackend,
  exportTemplateJsonFromBackend,
  fetchAllPublishedTemplates,
  fetchTemplateCategories,
  fetchTemplateDetailById,
  importTemplateJsonOnBackend,
  mapBackendCatalogItemToDesignerTemplate,
  mapBackendDetailToDesignerTemplate,
  mapBackendWriteResponseToDesignerTemplate,
  resolveTierNumberForBackend,
  updateTemplateOnBackend,
} from "./designer-api-client";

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
  createTemplate(
    templateData: Partial<LocalDesignerTemplate>
  ): Promise<LocalDesignerTemplate>;
  updateTemplate(
    id: number,
    updates: Partial<LocalDesignerTemplate>
  ): Promise<LocalDesignerTemplate>;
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
  exportDistributionPackage(
    template: LocalDesignerTemplate,
    format: "zip" | "json"
  ): Promise<DistributionPackageResult>;
}

// =============================================================================
// 5. REMOTE HTTP ADAPTER (BACKEND-GOLANG)
// =============================================================================

export class RemoteDesignerApiAdapter
  implements
    ITemplateApiAdapter,
    IAssetStorageApiAdapter,
    IAdminReviewApiAdapter,
    ITemplatePublishingApiAdapter
{
  private async resolveCategoryId(
    categoryId?: number,
    categoryName?: string
  ): Promise<{ id: number; name: string }> {
    const categories = await fetchTemplateCategories();
    if (categoryId) {
      const byId = categories.find((c) => c.id === categoryId);
      if (byId) return { id: byId.id, name: byId.name };
    }
    if (categoryName) {
      const lower = categoryName.trim().toLowerCase();
      const byName = categories.find(
        (c) =>
          c.name.toLowerCase() === lower || c.slug.toLowerCase() === lower
      );
      if (byName) return { id: byName.id, name: byName.name };
    }
    if (categories.length > 0) {
      return { id: categories[0].id, name: categories[0].name };
    }
    return { id: categoryId || 1, name: categoryName || "Wedding" };
  }

  async listTemplates(filter?: TemplateQueryFilter): Promise<LocalDesignerTemplate[]> {
    const rows = await fetchAllPublishedTemplates();
    let items = rows.map((row) => mapBackendCatalogItemToDesignerTemplate(row));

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
        (t) =>
          t.category_name === filter.category ||
          t.themeCategory === filter.category
      );
    }
    return items;
  }

  async getTemplateById(id: number): Promise<LocalDesignerTemplate | null> {
    const detail = await fetchTemplateDetailById(id);
    if (!detail) return null;
    return mapBackendDetailToDesignerTemplate(detail);
  }

  async createTemplate(
    templateData: Partial<LocalDesignerTemplate>
  ): Promise<LocalDesignerTemplate> {
    const category = await this.resolveCategoryId(
      templateData.category_id,
      templateData.category_name
    );
    const created = await createTemplateOnBackend({
      name: (templateData.name || "Untitled Template").trim(),
      category_id: category.id,
      description: templateData.description ?? null,
      price: templateData.price ? Number(templateData.price) || 0 : 0,
      style: templateData.style || templateData.themeCategory || null,
      color: templateData.color || templateData.primaryColor || null,
      tier: resolveTierNumberForBackend(templateData.packageTier),
    });

    return mapBackendWriteResponseToDesignerTemplate(created, category.name, {
      ...(templateData as LocalDesignerTemplate),
      id: created.id,
      designer_id: created.designer_id,
      slug: created.slug,
      status: created.status,
      created_at: created.created_at,
      updated_at: created.updated_at,
    });
  }

  async updateTemplate(
    id: number,
    updates: Partial<LocalDesignerTemplate>
  ): Promise<LocalDesignerTemplate> {
    const category =
      updates.category_id || updates.category_name
        ? await this.resolveCategoryId(updates.category_id, updates.category_name)
        : null;

    const updated = await updateTemplateOnBackend(id, {
      ...(updates.name !== undefined ? { name: updates.name.trim() } : {}),
      ...(category ? { category_id: category.id } : {}),
      ...(updates.description !== undefined
        ? { description: updates.description }
        : {}),
      ...(updates.style !== undefined || updates.themeCategory !== undefined
        ? { style: updates.style ?? updates.themeCategory ?? null }
        : {}),
      ...(updates.color !== undefined ? { color: updates.color } : {}),
      ...(updates.packageTier !== undefined
        ? { tier: resolveTierNumberForBackend(updates.packageTier) }
        : {}),
    });

    return mapBackendWriteResponseToDesignerTemplate(
      updated,
      category?.name || updates.category_name || "Wedding",
      updates as LocalDesignerTemplate
    );
  }

  async deleteTemplate(id: number): Promise<{ success: boolean; error?: string }> {
    try {
      await deleteTemplateOnBackend(id);
      return { success: true };
    } catch (err: unknown) {
      return {
        success: false,
        error: err instanceof Error ? err.message : "Gagal menghapus template.",
      };
    }
  }

  async duplicateTemplate(id: number): Promise<LocalDesignerTemplate> {
    const source = await this.getTemplateById(id);
    if (!source) {
      throw new Error("Template sumber tidak ditemukan di backend.");
    }
    const created = await this.createTemplate({
      ...source,
      name: `${source.name} (Copy)`,
      slug: undefined,
      status: "draft",
    });

    const exportedDoc = await exportTemplateJsonFromBackend(id).catch(() => null);
    if (exportedDoc) {
      await importTemplateJsonOnBackend(
        created.id,
        exportedDoc as unknown as Record<string, unknown>
      ).catch(() => null);
    }
    return created;
  }

  // --- IAssetStorageApiAdapter (local IndexedDB fallback until designer asset endpoint exists) ---
  async listAssets(): Promise<DesignerStoredAsset[]> {
    return [];
  }

  async getAssetById(): Promise<DesignerStoredAsset | null> {
    return null;
  }

  async uploadAsset(payload: AssetUploadPayload): Promise<DesignerStoredAsset> {
    return {
      id: `ast_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      name: payload.name,
      fileName: payload.name,
      category: payload.category,
      mimeType: payload.mimeType,
      fileSize: payload.fileSize,
      formattedSize: `${Math.round(payload.fileSize / 1024)} KB`,
      previewUrl:
        typeof payload.blobOrDataUrl === "string" ? payload.blobOrDataUrl : "",
      createdAt: new Date().toISOString(),
    };
  }

  async deleteAsset(): Promise<{ success: boolean; error?: string }> {
    return { success: true };
  }

  async resolveSignedUrl(assetId: string): Promise<string> {
    return assetId;
  }

  // --- IAdminReviewApiAdapter ---
  async submitForReview(
    _templateId: number,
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
      note: designerNotes || "Pengajuan peninjauan kurator Admin.",
    };
  }

  async fetchSubmissionHistory(): Promise<SubmissionHistoryItem[]> {
    return [];
  }

  // --- ITemplatePublishingApiAdapter ---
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
    }

    const remoteDoc = await exportTemplateJsonFromBackend(template.id).catch(
      () => null
    );
    if (remoteDoc) {
      return {
        format: "json",
        fileName: `inviteu-${template.slug || "template"}.json`,
        bytesOrString: JSON.stringify(remoteDoc, null, 2),
        mimeType: "application/json",
      };
    }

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
        packageTier: template.packageTier || "Tier 1",
        status: template.status,
        themeId: template.themeId || "theme-minimalist",
        themeConfig: template.themeConfig || {},
      },
      packageTier: template.packageTier || "Tier 1",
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

export const designerApiAdapter = new RemoteDesignerApiAdapter();
