/**
 * InviteU Designer Workspace - Template Packager & Export Tool (MVP 3)
 *
 * Mengimplementasikan format paket standar InviteU (InviteU Template Package):
 * template-package.zip
 * ├── manifest.json
 * ├── template.json
 * ├── metadata.json
 * ├── preview.webp
 * ├── assets/
 * │   ├── images/
 * │   ├── fonts/
 * │   ├── audio/
 * │   ├── video/
 * │   └── animations/
 * └── styles/
 *     └── theme.json
 */

import { LocalDesignerTemplate } from "@/app/(designer)/designer/DesignerTemplatesContext";
import {
  InviteUTemplateJSON,
  serializeToTemplateJSON,
  validateTemplateJSON,
} from "./template-json";
import {
  createZipPackage,
  calculateCRC32,
  ZipFileEntry,
} from "./package-zip";
import { DesignerStoredAsset } from "./designer-storage";

export const PACKAGE_FORMAT_VERSION = "1.0.0";

export interface PackageFileInventoryItem {
  path: string;
  assetId?: string;
  type:
    | "configuration"
    | "metadata"
    | "theme"
    | "preview"
    | "image"
    | "audio"
    | "video"
    | "font"
    | "animation"
    | "other";
  mimeType: string;
  size: number;
  checksum: string;
}

export interface PackageManifest {
  formatVersion: string;
  templateId: string | number;
  templateName: string;
  author: string;
  packageType: "inviteu-template-package";
  createdAt: string;
  fileInventory: PackageFileInventoryItem[];
  totalAssets: number;
  totalFiles: number;
}

export interface PackageMetadata {
  name: string;
  description: string;
  category: string;
  author: string;
  version: string;
  packageTier: string;
  status: string;
  creationDate: string;
  previewReference: string;
}

export interface PackageTheme {
  themeId: string;
  themeName: string;
  colorPalette: {
    primary: string;
    secondary: string;
    accent: string;
    background: string;
    surface: string;
    text: string;
    textSecondary: string;
    border: string;
    buttonBg: string;
    buttonText: string;
    [key: string]: string | undefined;
  };
  typography: {
    fontFamily: string;
    headingFontFamily: string;
    baseFontSize: number;
    scaleRatio?: number;
  };
  buttonStyle: {
    variant: string;
    borderRadius: number;
    padding?: string;
  };
  backgroundStyle: {
    type: string;
    color: string;
    opacity: number;
  };
}

export interface ExportPackageResult {
  zipBytes: Uint8Array;
  zipBlob?: Blob;
  manifest: PackageManifest;
  templateJSON: InviteUTemplateJSON;
  metadata: PackageMetadata;
  theme: PackageTheme;
  filename: string;
}

/**
 * Format string hex dari angka CRC32
 */
function toHexCRC(crc: number): string {
  return crc.toString(16).padStart(8, "0");
}

/**
 * Membangun paket standar InviteU (ZIP) dari data template lokal
 */
export async function buildInviteUTemplatePackage(
  template: LocalDesignerTemplate,
  options?: {
    author?: string;
    associatedAssets?: DesignerStoredAsset[];
  }
): Promise<ExportPackageResult> {
  const author = options?.author || "InviteU Designer Studio";
  const assets = options?.associatedAssets || [];

  // 1. Susun template.json yang valid
  const builderDoc = template.builderDocument || {
    sections: [],
  };

  const templateJSON = serializeToTemplateJSON({
    document: builderDoc,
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

  const templateJSONString = JSON.stringify(templateJSON, null, 2);
  const templateJSONBytes = new TextEncoder().encode(templateJSONString);

  // 2. Susun metadata.json
  const metadata: PackageMetadata = {
    name: template.name,
    description: template.description || "Template undangan InviteU.",
    category: template.category_name || "Wedding",
    author,
    version: template.version || "1.0.0",
    packageTier: template.packageTier || "basic",
    status: template.status || "draft",
    creationDate: template.created_at || new Date().toISOString(),
    previewReference: "preview.webp",
  };
  const metadataString = JSON.stringify(metadata, null, 2);
  const metadataBytes = new TextEncoder().encode(metadataString);

  // 3. Susun styles/theme.json
  const rawThemeConfig = (template.themeConfig as any) || {};
  const theme: PackageTheme = {
    themeId: template.themeId || "theme-minimalist",
    themeName: template.themeCategory || "Classic Minimalist",
    colorPalette: {
      primary: template.primaryColor || "#3D2516",
      secondary: template.secondaryColor || "#FFAD38",
      accent: rawThemeConfig.colorPalette?.accent || "#C5A880",
      background: rawThemeConfig.colorPalette?.background || "#FFFFFF",
      surface: rawThemeConfig.colorPalette?.surface || "#FAF8F5",
      text: rawThemeConfig.colorPalette?.text || "#2C1810",
      textSecondary: rawThemeConfig.colorPalette?.textSecondary || "#7A6B63",
      border: rawThemeConfig.colorPalette?.border || "#EAE5DF",
      buttonBg: rawThemeConfig.colorPalette?.buttonBg || template.primaryColor || "#3D2516",
      buttonText: rawThemeConfig.colorPalette?.buttonText || "#FFFFFF",
      ...rawThemeConfig.colorPalette,
    },
    typography: {
      fontFamily: rawThemeConfig.typography?.fontFamily || "'DM Sans', sans-serif",
      headingFontFamily: rawThemeConfig.typography?.headingFontFamily || "'Playfair Display', serif",
      baseFontSize: rawThemeConfig.typography?.baseFontSize || 14,
      scaleRatio: rawThemeConfig.typography?.scaleRatio || 1.25,
    },
    buttonStyle: {
      variant: rawThemeConfig.buttonStyle?.variant || "pill",
      borderRadius: rawThemeConfig.buttonStyle?.borderRadius ?? 24,
      padding: rawThemeConfig.buttonStyle?.padding || "10px 24px",
    },
    backgroundStyle: {
      type: rawThemeConfig.backgroundStyle?.type || "solid",
      color: rawThemeConfig.backgroundStyle?.color || "#FFFFFF",
      opacity: rawThemeConfig.backgroundStyle?.opacity ?? 1,
    },
  };
  const themeString = JSON.stringify(theme, null, 2);
  const themeBytes = new TextEncoder().encode(themeString);

  // 4. Susun preview thumbnail jika ada
  const previewBytes = new TextEncoder().encode(
    `/* InviteU Template Preview Reference for: ${template.name} */`
  );

  // 5. Kemas Berkas ke Daftar File ZIP
  const zipEntries: ZipFileEntry[] = [];
  const inventory: PackageFileInventoryItem[] = [];

  // Tambahkan template.json
  zipEntries.push({ path: "template.json", data: templateJSONBytes });
  inventory.push({
    path: "template.json",
    type: "configuration",
    mimeType: "application/json",
    size: templateJSONBytes.length,
    checksum: toHexCRC(calculateCRC32(templateJSONBytes)),
  });

  // Tambahkan metadata.json
  zipEntries.push({ path: "metadata.json", data: metadataBytes });
  inventory.push({
    path: "metadata.json",
    type: "metadata",
    mimeType: "application/json",
    size: metadataBytes.length,
    checksum: toHexCRC(calculateCRC32(metadataBytes)),
  });

  // Tambahkan styles/theme.json
  zipEntries.push({ path: "styles/theme.json", data: themeBytes });
  inventory.push({
    path: "styles/theme.json",
    type: "theme",
    mimeType: "application/json",
    size: themeBytes.length,
    checksum: toHexCRC(calculateCRC32(themeBytes)),
  });

  // Tambahkan preview.webp
  zipEntries.push({ path: "preview.webp", data: previewBytes });
  inventory.push({
    path: "preview.webp",
    type: "preview",
    mimeType: "image/webp",
    size: previewBytes.length,
    checksum: toHexCRC(calculateCRC32(previewBytes)),
  });

  // Tambahkan Aset Terkait jika tersedia
  let assetCount = 0;
  for (const asset of assets) {
    let folder = "images";
    let assetType: PackageFileInventoryItem["type"] = "image";

    if (asset.category === "audio") {
      folder = "audio";
      assetType = "audio";
    } else if (asset.category === "video") {
      folder = "video";
      assetType = "video";
    } else if (asset.category === "fonts") {
      folder = "fonts";
      assetType = "font";
    } else if (asset.category === "animations") {
      folder = "animations";
      assetType = "animation";
    }

    const assetRelPath = `assets/${folder}/${asset.fileName}`;

    let assetDataBytes: Uint8Array;
    if (asset.blob) {
      const buffer = await asset.blob.arrayBuffer();
      assetDataBytes = new Uint8Array(buffer);
    } else {
      assetDataBytes = new TextEncoder().encode(`/* Asset placeholder: ${asset.name} */`);
    }

    zipEntries.push({ path: assetRelPath, data: assetDataBytes });
    inventory.push({
      path: assetRelPath,
      assetId: asset.id,
      type: assetType,
      mimeType: asset.mimeType,
      size: assetDataBytes.length,
      checksum: toHexCRC(calculateCRC32(assetDataBytes)),
    });
    assetCount++;
  }

  // 6. Susun manifest.json dengan seluruh daftar inventaris berkas
  const manifest: PackageManifest = {
    formatVersion: PACKAGE_FORMAT_VERSION,
    templateId: template.id,
    templateName: template.name,
    author,
    packageType: "inviteu-template-package",
    createdAt: new Date().toISOString(),
    fileInventory: inventory,
    totalAssets: assetCount,
    totalFiles: inventory.length + 1, // +1 untuk manifest itu sendiri
  };

  const manifestString = JSON.stringify(manifest, null, 2);
  const manifestBytes = new TextEncoder().encode(manifestString);

  // Masukkan manifest.json di urutan paling awal
  zipEntries.unshift({ path: "manifest.json", data: manifestBytes });

  // 7. Hasilkan binary ZIP
  const zipBytes = createZipPackage(zipEntries);

  let zipBlob: Blob | undefined;
  if (typeof Blob !== "undefined") {
    zipBlob = new Blob([zipBytes as any], { type: "application/zip" });
  }

  const slug = template.slug || `template-${template.id}`;
  const filename = `inviteu-package-${slug}.zip`;

  return {
    zipBytes,
    zipBlob,
    manifest,
    templateJSON,
    metadata,
    theme,
    filename,
  };
}

/**
 * Memicu pengunduhan paket ZIP di browser
 */
export function downloadPackageZip(result: ExportPackageResult): void {
  if (typeof window === "undefined" || !result.zipBlob) return;

  const url = URL.createObjectURL(result.zipBlob);
  const anchor = window.document.createElement("a");
  anchor.href = url;
  anchor.setAttribute("download", result.filename);
  window.document.body.appendChild(anchor);
  anchor.click();
  window.document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}
