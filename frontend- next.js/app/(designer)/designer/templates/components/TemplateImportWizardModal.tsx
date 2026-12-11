"use client";

import React, { useRef, useState, useMemo, useCallback } from "react";
import {
  Upload as UploadIcon,
  FileArchive,
  CheckCircle2,
  Save,
  Send,
  Smartphone,
  Monitor,
  Calendar,
  Image as ImageIcon,
  Clock,
  Music,
  UserCheck,
  BookOpen,
  Gift,
  MapPin,
  Video,
  ArrowRight,
  ArrowLeft,
  Plus,
  Palette,
  Film,
  AlertCircle,
} from "lucide-react";
import {
  Modal,
  Steps,
  Button,
  Card,
  Tag,
  Alert,
  Segmented,
  Upload,
  App as AntdApp,
} from "antd";
import type { ImportProcessingResult } from "@/lib/template-importer";
import {
  extractPaletteFromTemplateData,
  ExtractedPaletteResult,
} from "@/lib/palette-extractor";
import {
  validateTemplateForSubmission,
  TemplateValidationReport,
} from "@/lib/validation-engine";
import {
  saveAssetToIndexedDB,
  saveMediaBlobToIndexedDB,
} from "@/lib/designer-storage";
import { UnifiedTemplatePreview } from "@/components/designer/preview/UnifiedTemplatePreview";
import { SectionConfig } from "@/components/builder/registry";
import {
  LocalDesignerTemplate,
  SubmissionHistoryItem,
  TemplateBackgroundMedia,
} from "../../DesignerTemplatesContext";
import { normalizeTierKey, TIER_CAPABILITIES } from "../../utils/tierUtils";
import {
  TemplateMetadataFormFields,
  TemplateMetadataFormState,
} from "./TemplateMetadataFormFields";

const { Dragger } = Upload;

export interface TemplateImportArtifacts {
  rawJsonFile?: File | null;
  rawJsonText?: string | null;
  thumbnailDataUrl?: string | null;
  bgImageFile?: File | null;
  bgVideoFile?: File | null;
  attachedAssetFiles?: Array<{ file: File; originalUrls: string[] }>;
  categoryId?: number;
}

interface TemplateImportWizardModalProps {
  open: boolean;
  onCancel: () => void;
  existingTemplates: LocalDesignerTemplate[];
  reuploadTemplate?: LocalDesignerTemplate | null;
  onImportComplete: (
    importedTemplate: LocalDesignerTemplate,
    mode?: "draft" | "submit",
    artifacts?: TemplateImportArtifacts
  ) => void | Promise<void>;
}

interface DetectedWidgetInfo {
  key: string;
  name: string;
  detected: boolean;
  count: number;
}

const TARGET_NINE_WIDGETS = [
  { key: "event_details", name: "Detail Acara", icon: Calendar },
  { key: "gallery", name: "Galeri Foto", icon: ImageIcon },
  { key: "countdown", name: "Hitung Mundur", icon: Clock },
  { key: "music", name: "Musik Latar", icon: Music },
  { key: "rsvp", name: "RSVP", icon: UserCheck },
  { key: "guestbook", name: "Buku Tamu", icon: BookOpen },
  { key: "digital_gift", name: "Hadiah Digital", icon: Gift },
  { key: "location_maps", name: "Peta Lokasi", icon: MapPin },
  { key: "video_greeting_slot", name: "Slot Video Ucapan", icon: Video },
];

function createInitialMetaState(
  reupload?: LocalDesignerTemplate | null
): TemplateMetadataFormState {
  if (!reupload) {
    return {
      title: "",
      category: "Wedding",
      themeName: "",
      tierKey: "tier_1",
      description: "",
      thumbnailPreview: null,
      bgMediaMode: "none",
      bgImageFile: null,
      bgImagePreviewUrl: null,
      bgImageFileName: "",
      bgVideoFile: null,
      bgVideoPreviewUrl: null,
      bgVideoFileName: "",
    };
  }

  const tierKey = normalizeTierKey(reupload.packageTier);
  const bg = reupload.backgroundMedia;
  return {
    title: reupload.name || "",
    category: reupload.category_name || "Wedding",
    themeName: reupload.style || reupload.themeCategory || "",
    tierKey,
    description: reupload.description || "",
    thumbnailPreview: reupload.thumbnail || null,
    bgMediaMode: bg?.type || "none",
    bgImageFile: null,
    bgImagePreviewUrl: bg?.type === "image" ? bg.url || null : null,
    bgImageFileName: bg?.type === "image" ? bg.fileName || "" : "",
    bgVideoFile: null,
    bgVideoPreviewUrl: bg?.type === "video" ? bg.url || null : null,
    bgVideoFileName: bg?.type === "video" ? bg.fileName || "" : "",
  };
}

function deepScanNineWidgets(
  templateJson: unknown,
  templateObj?: LocalDesignerTemplate | null
): { widgets: DetectedWidgetInfo[]; hasVideoGreeting: boolean } {
  const counts: Record<string, number> = {};
  TARGET_NINE_WIDGETS.forEach((t) => {
    counts[t.key] = 0;
  });

  let hasVideoGreetingFlag = false;

  const testString = (str: string) => {
    if (!str || typeof str !== "string") return;
    const s = str.toLowerCase();
    if (
      s.includes("event_details") ||
      s.includes("acara") ||
      s.includes("reception") ||
      s.includes("resepsi") ||
      s.includes("akad")
    )
      counts.event_details++;
    if (s.includes("gallery") || s.includes("galeri") || s.includes("album"))
      counts.gallery++;
    if (
      s.includes("countdown") ||
      s.includes("menuju hari") ||
      s.includes("hitung_mundur")
    )
      counts.countdown++;
    if (s.includes("music") || s.includes("musik") || s.includes("audio"))
      counts.music++;
    if (s.includes("rsvp") || s.includes("konfirmasi") || s.includes("kehadiran"))
      counts.rsvp++;
    if (
      s.includes("guestbook") ||
      s.includes("ucapan") ||
      s.includes("buku_tamu") ||
      s.includes("wishes")
    )
      counts.guestbook++;
    if (
      s.includes("gift") ||
      s.includes("amplop") ||
      s.includes("hadiah") ||
      s.includes("rekening")
    )
      counts.digital_gift++;
    if (
      s.includes("google.com/maps") ||
      s.includes("maps.google") ||
      s.includes("location_maps") ||
      s.includes("peta") ||
      s.includes("lokasi")
    )
      counts.location_maps++;
    if (
      s.includes("video_greeting") ||
      s.includes("videogreeting") ||
      s.includes("support_video_greeting")
    ) {
      counts.video_greeting_slot++;
      hasVideoGreetingFlag = true;
    }
  };

  const scan = (node: unknown, depth = 0) => {
    if (!node || depth > 14) return;
    if (typeof node === "string") {
      if (node.length < 4000) testString(node);
      return;
    }
    if (Array.isArray(node)) {
      for (let i = 0; i < node.length; i++) scan(node[i], depth + 1);
      return;
    }
    if (typeof node === "object") {
      for (const [key, val] of Object.entries(node as Record<string, unknown>)) {
        testString(key);
        if (
          (key.toLowerCase() === "support_video_greeting" ||
            key.toLowerCase() === "has_video_greeting") &&
          (val === true || val === "true" || val === 1)
        ) {
          counts.video_greeting_slot = Math.max(counts.video_greeting_slot, 1);
          hasVideoGreetingFlag = true;
        }
        scan(val, depth + 1);
      }
    }
  };

  scan(templateJson);
  if (templateObj && templateObj !== templateJson) {
    scan(templateObj.sections);
  }

  return {
    widgets: TARGET_NINE_WIDGETS.map((t) => ({
      key: t.key,
      name: t.name,
      detected: counts[t.key] > 0,
      count: counts[t.key],
    })),
    hasVideoGreeting: hasVideoGreetingFlag || counts.video_greeting_slot > 0,
  };
}

const LOCALHOST_URL_REGEX =
  /https?:\/\/(?:localhost|127\.0\.0\.1|[a-z0-9-]+(?:\.[a-z0-9-]+)*\.(?:local|test))(?::\d+)?\/[^\s"'<>\)]+/gi;

function extractLocalhostUrls(content: string): string[] {
  if (!content) {
    return [];
  }
  const matches = Array.from(content.matchAll(LOCALHOST_URL_REGEX), (m) => m[0]);
  return Array.from(
    new Set(matches.map((u) => u.replace(/[\"'\\,]+$/, "")).filter(Boolean))
  );
}

function getUrlBasename(urlOrPath: string): string {
  try {
    const clean = urlOrPath.split("?")[0].split("#")[0];
    const segments = clean.split(/[/\\]/);
    return decodeURIComponent(segments.pop() || "").toLowerCase();
  } catch {
    return (urlOrPath.split("/").pop() || "").toLowerCase();
  }
}

function replaceLocalhostUrlsWithAssets<T>(
  templateObj: T,
  assetMap: Map<string, string>,
  targetUrls: string[]
): T {
  if (!templateObj || assetMap.size === 0 || targetUrls.length === 0) {
    return templateObj;
  }
  let jsonStr = JSON.stringify(templateObj);
  for (const url of targetUrls) {
    const base = getUrlBasename(url);
    if (base && assetMap.has(base)) {
      const dataUrl = assetMap.get(base)!;
      const escapedUrl = url.replace(/\\/g, "\\\\").replace(/\//g, "\\/");
      jsonStr = jsonStr.replaceAll(url, dataUrl);
      if (escapedUrl !== url) {
        jsonStr = jsonStr.replaceAll(escapedUrl, dataUrl);
      }
    }
  }
  try {
    return JSON.parse(jsonStr) as T;
  } catch {
    return templateObj;
  }
}

export function TemplateImportWizardModal({
  open,
  onCancel,
  existingTemplates,
  reuploadTemplate = null,
  onImportComplete,
}: TemplateImportWizardModalProps) {
  const { message } = AntdApp.useApp();
  const isReupload = Boolean(reuploadTemplate);

  const [currentStep, setCurrentStep] = useState(0);
  const [meta, setMeta] = useState<TemplateMetadataFormState>(() =>
    createInitialMetaState(reuploadTemplate)
  );
  const [metadataValidated, setMetadataValidated] = useState(false);

  // Step 2: JSON Import State
  const [jsonFile, setJsonFile] = useState<File | null>(null);
  const [rawJsonText, setRawJsonText] = useState<string | null>(null);
  const [jsonError, setJsonError] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);
  const [importResult, setImportResult] =
    useState<ImportProcessingResult | null>(null);
  const [extractedPalette, setExtractedPalette] =
    useState<ExtractedPaletteResult | null>(null);
  const [detectedWidgets, setDetectedWidgets] = useState<{
    widgets: DetectedWidgetInfo[];
    hasVideoGreeting: boolean;
  }>({ widgets: [], hasVideoGreeting: false });

  const [localhostUrls, setLocalhostUrls] = useState<string[]>([]);
  const [attachedAssets, setAttachedAssets] = useState<Map<string, string>>(
    new Map()
  );
  const [attachedAssetFiles, setAttachedAssetFiles] = useState<Map<string, File>>(
    new Map()
  );
  const [previewDevice, setPreviewDevice] = useState<"desktop" | "mobile">(
    "mobile"
  );
  const [submissionReport, setSubmissionReport] =
    useState<TemplateValidationReport | null>(null);

  const step2BgVideoInputRef = useRef<HTMLInputElement | null>(null);
  const tierCapability = TIER_CAPABILITIES[meta.tierKey];

  const patchMeta = useCallback((patch: Partial<TemplateMetadataFormState>) => {
    setMeta((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleReset = useCallback(() => {
    setCurrentStep(0);
    setMeta(createInitialMetaState(null));
    setMetadataValidated(false);
    setJsonFile(null);
    setRawJsonText(null);
    setJsonError(null);
    setImportResult(null);
    setExtractedPalette(null);
    setDetectedWidgets({ widgets: [], hasVideoGreeting: false });
    setSubmissionReport(null);
    setLocalhostUrls([]);
    setAttachedAssets(new Map());
    setAttachedAssetFiles(new Map());
    onCancel();
  }, [onCancel]);

  const handleProceedToStep2 = () => {
    setMetadataValidated(true);
    if (!meta.title.trim()) {
      message.error("Nama template wajib diisi.");
      return;
    }
    if (!meta.themeName.trim()) {
      message.error("Tema wajib dipilih atau dibuat.");
      return;
    }
    if (!meta.description.trim()) {
      message.error("Deskripsi template wajib diisi.");
      return;
    }
    setCurrentStep(1);
  };

  const handleStep2BgVideoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 50 * 1024 * 1024) {
      message.error("Ukuran file video maksimal 50 MB.");
      return;
    }
    const url = URL.createObjectURL(file);
    patchMeta({
      bgVideoFile: file,
      bgVideoPreviewUrl: url,
      bgVideoFileName: file.name,
      bgMediaMode: "video",
    });
    message.success(`Video "${file.name}" siap digunakan sebagai background.`);
  };

  const handleJsonUpload = async (fileInput: unknown) => {
    const rawFile =
      (fileInput as { originFileObj?: File })?.originFileObj ?? (fileInput as File);
    if (!rawFile || !rawFile.name) return;

    const fileName = rawFile.name.toLowerCase();
    setJsonFile(rawFile);
    setProcessing(true);
    setJsonError(null);
    setSubmissionReport(null);

    await new Promise((resolve) => setTimeout(resolve, 0));

    try {
      let result: ImportProcessingResult;
      let parsedObj: unknown = null;
      let rawText = "";

      if (fileName.endsWith(".json")) {
        const [{ processTemplateJSONString }, text] = await Promise.all([
          import("@/lib/template-importer"),
          rawFile.text(),
        ]);
        rawText = text;
        try {
          parsedObj = JSON.parse(text);
        } catch (syntaxErr: unknown) {
          const errMsg = syntaxErr instanceof Error ? syntaxErr.message : "Syntax Error";
          setJsonError(`Format JSON tidak valid: ${errMsg}`);
          setImportResult(null);
          return;
        }
        result = await processTemplateJSONString(text, existingTemplates);
      } else if (fileName.endsWith(".zip")) {
        const [{ processPackageZip }, buffer] = await Promise.all([
          import("@/lib/template-importer"),
          rawFile.arrayBuffer(),
        ]);
        result = await processPackageZip(new Uint8Array(buffer), existingTemplates);
        parsedObj = result.extractedTemplate;
        rawText = JSON.stringify(result.extractedTemplate || "");
      } else {
        setJsonError("Gunakan file berformat .json atau .zip.");
        setImportResult(null);
        return;
      }

      setImportResult(result);
      setRawJsonText(rawText || null);
      setLocalhostUrls(extractLocalhostUrls(rawText));
      setAttachedAssets(new Map());
      setAttachedAssetFiles(new Map());

      const palette = extractPaletteFromTemplateData(
        (parsedObj || result.extractedTemplate) as Record<string, unknown>
      );
      setExtractedPalette(palette);

      const detected = deepScanNineWidgets(
        parsedObj || result.extractedTemplate,
        result.extractedTemplate
      );
      setDetectedWidgets(detected);

      if (result.canProceed) {
        message.success("File berhasil diproses.");
      } else {
        message.warning("File terbaca dengan beberapa catatan validasi.");
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Gagal membaca berkas";
      setJsonError(msg);
      setImportResult(null);
    } finally {
      setProcessing(false);
    }
  };

  const handleLocalAssetFile = (file: File) => {
    const baseName = file.name.toLowerCase();
    setAttachedAssetFiles((prev) => {
      const next = new Map(prev);
      next.set(baseName, file);
      return next;
    });
    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = e.target?.result as string;
      if (dataUrl) {
        setAttachedAssets((prev) => {
          const next = new Map(prev);
          next.set(baseName, dataUrl);
          return next;
        });
        message.success(`Aset "${file.name}" siap diunggah ke server.`);
      }
    };
    reader.readAsDataURL(file);
  };

  const missingLocalhostAssets = useMemo(() => {
    if (localhostUrls.length === 0) return [];
    const missing: string[] = [];
    localhostUrls.forEach((url) => {
      const base = getUrlBasename(url);
      if (base && !attachedAssets.has(base) && !missing.includes(base)) {
        missing.push(base);
      }
    });
    return missing;
  }, [localhostUrls, attachedAssets]);

  const activeBackgroundMediaPreview = useMemo<
    TemplateBackgroundMedia | undefined
  >(() => {
    if (
      tierCapability.allowVideoBackground &&
      meta.bgMediaMode === "video" &&
      meta.bgVideoPreviewUrl
    ) {
      return {
        type: "video",
        url: meta.bgVideoPreviewUrl,
        fileName: meta.bgVideoFileName || meta.bgVideoFile?.name,
        fileSize: meta.bgVideoFile?.size,
        mimeType: meta.bgVideoFile?.type || "video/mp4",
      };
    }
    if (
      tierCapability.allowImageBackground &&
      meta.bgMediaMode === "image" &&
      meta.bgImagePreviewUrl
    ) {
      return {
        type: "image",
        url: meta.bgImagePreviewUrl,
        fileName: meta.bgImageFileName || meta.bgImageFile?.name,
        fileSize: meta.bgImageFile?.size,
        mimeType: meta.bgImageFile?.type || "image/jpeg",
      };
    }
    return undefined;
  }, [tierCapability, meta]);

  const buildFinalTemplateObject = useCallback(
    async (status: "draft" | "in_review"): Promise<LocalDesignerTemplate> => {
      const rawBase = importResult?.extractedTemplate || reuploadTemplate;
      const base =
        attachedAssets.size > 0 && localhostUrls.length > 0
          ? replaceLocalhostUrlsWithAssets(rawBase, attachedAssets, localhostUrls)
          : rawBase;
      const palette = extractedPalette?.semanticPalette;
      const tId = reuploadTemplate?.id ?? (base?.id ? Number(base.id) : Date.now());

      let persistedBackgroundMedia: TemplateBackgroundMedia | undefined;
      if (tierCapability.allowVideoBackground && meta.bgMediaMode === "video") {
        if (meta.bgVideoFile) {
          const saved = await saveMediaBlobToIndexedDB(meta.bgVideoFile, "video");
          persistedBackgroundMedia = {
            type: "video",
            assetId: saved.assetId,
            url: saved.previewUrl,
            fileName: meta.bgVideoFile.name,
            fileSize: meta.bgVideoFile.size,
            mimeType: meta.bgVideoFile.type || "video/mp4",
          };
        } else if (meta.bgVideoPreviewUrl) {
          persistedBackgroundMedia = {
            ...(reuploadTemplate?.backgroundMedia || {}),
            type: "video",
            url: meta.bgVideoPreviewUrl,
            fileName: meta.bgVideoFileName,
          };
        }
      } else if (tierCapability.allowImageBackground && meta.bgMediaMode === "image") {
        if (meta.bgImageFile) {
          const saved = await saveMediaBlobToIndexedDB(meta.bgImageFile, "images");
          persistedBackgroundMedia = {
            type: "image",
            assetId: saved.assetId,
            url: saved.previewUrl,
            fileName: meta.bgImageFile.name,
            fileSize: meta.bgImageFile.size,
            mimeType: meta.bgImageFile.type || "image/jpeg",
          };
        } else if (meta.bgImagePreviewUrl) {
          persistedBackgroundMedia = {
            ...(reuploadTemplate?.backgroundMedia || {}),
            type: "image",
            url: meta.bgImagePreviewUrl,
            fileName: meta.bgImageFileName,
          };
        }
      }

      return {
        ...(base || {}),
        id: tId,
        designer_id: 1,
        name: meta.title.trim(),
        slug:
          reuploadTemplate?.slug ||
          meta.title
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-|-$/g, ""),
        category_name: meta.category,
        style: meta.themeName.trim(),
        packageTier: tierCapability.label,
        description: meta.description.trim(),
        themeCategory: meta.themeName.trim(),
        themeId: meta.themeName.toLowerCase().replace(/\s+/g, "-"),
        thumbnail:
          meta.thumbnailPreview ||
          (persistedBackgroundMedia?.type === "image"
            ? persistedBackgroundMedia.url
            : undefined) ||
          base?.thumbnail ||
          "/templates/wedding/couple-main.jpg",
        backgroundMedia: persistedBackgroundMedia,
        primaryColor: palette?.primary || base?.primaryColor || "#3D2516",
        secondaryColor: palette?.secondary || base?.secondaryColor || "#F5A638",
        themeConfig: {
          colorPalette: palette || {
            primary: "#3D2516",
            secondary: "#F5A638",
            accent: "#C5A880",
            background: "#FAF8F5",
            surface: "#FFFFFF",
            text: "#24140B",
          },
        },
        status,
        rejection_note: status === "in_review" ? null : reuploadTemplate?.rejection_note ?? null,
        version: base?.version || "1.0.0",
        created_at: base?.created_at || new Date().toISOString(),
        updated_at: new Date().toISOString(),
        sections: base?.sections || [],
        builderDocument: base?.builderDocument || {
          sections: (base?.sections as unknown as []) || [],
        },
        site_custom_code_head: base?.site_custom_code_head || "",
        page_custom_code_head: base?.page_custom_code_head || "",
        page_custom_code_footer: base?.page_custom_code_footer || "",
        combinedRawCss: base?.combinedRawCss || "",
        combinedRawHtml: base?.combinedRawHtml || "",
        editableFields: base?.editableFields || [],
      } as LocalDesignerTemplate;
    },
    [
      importResult,
      reuploadTemplate,
      extractedPalette,
      meta,
      tierCapability,
      attachedAssets,
      localhostUrls,
    ]
  );

  const canComplete = Boolean(
    (importResult &&
      importResult.canProceed &&
      !jsonError &&
      importResult.extractedTemplate) ||
      (isReupload && !jsonError)
  );

  const buildAttachedAssetUploadEntries = useCallback((): Array<{
    file: File;
    originalUrls: string[];
  }> => {
    if (attachedAssetFiles.size === 0 || localhostUrls.length === 0) {
      return [];
    }
    const grouped = new Map<string, { file: File; originalUrls: string[] }>();
    for (const url of localhostUrls) {
      const base = getUrlBasename(url);
      if (base && attachedAssetFiles.has(base)) {
        const existing = grouped.get(base);
        if (existing) {
          existing.originalUrls.push(url);
        } else {
          grouped.set(base, {
            file: attachedAssetFiles.get(base)!,
            originalUrls: [url],
          });
        }
      }
    }
    return Array.from(grouped.values());
  }, [attachedAssetFiles, localhostUrls]);

  const handleSaveDraft = async () => {
    if (!canComplete) {
      message.error("Unggah file .json yang valid terlebih dahulu.");
      return;
    }

    setProcessing(true);
    try {
      if (importResult?.extractedAssets?.length) {
        await Promise.all(
          importResult.extractedAssets.map((asset) => saveAssetToIndexedDB(asset))
        );
      }

      const draftTemplate = await buildFinalTemplateObject("draft");
      await onImportComplete(draftTemplate, "draft", {
        rawJsonFile: jsonFile,
        rawJsonText: rawJsonText,
        thumbnailDataUrl: meta.thumbnailPreview,
        bgImageFile: meta.bgImageFile,
        bgVideoFile: meta.bgVideoFile,
        attachedAssetFiles: buildAttachedAssetUploadEntries(),
        categoryId: meta.categoryId,
      });
      handleReset();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Error";
      message.error(`Gagal menyimpan draft ke database: ${msg}`);
    } finally {
      setProcessing(false);
    }
  };

  const handleSubmitForApproval = async () => {
    if (!canComplete) {
      message.error("Unggah file .json yang valid terlebih dahulu.");
      return;
    }

    setProcessing(true);
    try {
      const templateCandidate = await buildFinalTemplateObject("in_review");
      const report = validateTemplateForSubmission(templateCandidate);
      setSubmissionReport(report);

      if (!report.isEligibleForSubmission || report.criticalErrors.length > 0) {
        message.error(
          `Ditemukan ${report.criticalErrors.length} kesalahan yang perlu diperbaiki.`
        );
        return;
      }

      const submissionLog: SubmissionHistoryItem = {
        id: `sub-${Date.now()}`,
        date: new Date().toISOString(),
        templateVersion: templateCandidate.version || "1.0.0",
        previousStatus: reuploadTemplate ? "rejected" : "draft",
        currentStatus: "in_review",
        actor: "Desainer",
        note: reuploadTemplate
          ? "Upload ulang & diajukan kembali ke Admin."
          : "Pengajuan template baru ke Admin.",
      };

      templateCandidate.submissionHistory = [
        submissionLog,
        ...(templateCandidate.submissionHistory || []),
      ];

      if (importResult?.extractedAssets?.length) {
        await Promise.all(
          importResult.extractedAssets.map((asset) => saveAssetToIndexedDB(asset))
        );
      }

      await onImportComplete(templateCandidate, "submit", {
        rawJsonFile: jsonFile,
        rawJsonText: rawJsonText,
        thumbnailDataUrl: meta.thumbnailPreview,
        bgImageFile: meta.bgImageFile,
        bgVideoFile: meta.bgVideoFile,
        attachedAssetFiles: buildAttachedAssetUploadEntries(),
        categoryId: meta.categoryId,
      });
      handleReset();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Error";
      message.error(`Gagal mengajukan template ke database: ${msg}`);
    } finally {
      setProcessing(false);
    }
  };

  const previewSections: SectionConfig[] = useMemo(() => {
    const src = importResult?.extractedTemplate || reuploadTemplate;
    if (!src) return [];
    return (src.builderDocument?.sections || src.sections || []) as SectionConfig[];
  }, [importResult, reuploadTemplate]);

  const previewTemplate = useMemo(() => {
    const rawBase = importResult?.extractedTemplate || reuploadTemplate;
    const base =
      attachedAssets.size > 0 && localhostUrls.length > 0
        ? replaceLocalhostUrlsWithAssets(rawBase, attachedAssets, localhostUrls)
        : rawBase;
    const palette = extractedPalette?.semanticPalette;
    if (!base && !palette) return null;

    return {
      ...(base || {}),
      name: meta.title.trim() || base?.name || "Pratinjau Template",
      description: meta.description.trim() || base?.description || "",
      primaryColor: palette?.primary || base?.primaryColor || "#3D2516",
      secondaryColor: palette?.secondary || base?.secondaryColor || "#F5A638",
      backgroundMedia: activeBackgroundMediaPreview,
      sections: previewSections.length > 0 ? previewSections : base?.sections || [],
    };
  }, [
    importResult,
    reuploadTemplate,
    extractedPalette,
    meta.title,
    meta.description,
    previewSections,
    attachedAssets,
    localhostUrls,
    activeBackgroundMediaPreview,
  ]);

  return (
    <Modal
      open={open}
      onCancel={handleReset}
      width={860}
      style={{ top: 24 }}
      title={
        <div className="flex items-center gap-2">
          <FileArchive size={17} className="text-[#D98218]" />
          <span className="text-[16px] font-bold text-[#24140B]">
            {isReupload
              ? `Upload Ulang Template — ${reuploadTemplate?.name}`
              : "Upload Template Baru"}
          </span>
        </div>
      }
      footer={
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs text-[#7A6C61]">
            {currentStep === 0
              ? "Langkah 1 dari 2 · Metadata & Tier"
              : "Langkah 2 dari 2 · Import JSON & Pratinjau"}
          </span>

          <div className="flex items-center gap-2">
            {currentStep === 0 ? (
              <>
                <Button onClick={handleReset}>Batal</Button>
                <Button
                  type="primary"
                  icon={<ArrowRight size={14} />}
                  onClick={handleProceedToStep2}
                  className="!bg-[#F5A638] !border-[#F5A638] !text-[#24140B] !font-semibold hover:!bg-[#E39422]"
                >
                  Lanjut ke Import JSON
                </Button>
              </>
            ) : (
              <>
                <Button
                  icon={<ArrowLeft size={14} />}
                  onClick={() => setCurrentStep(0)}
                  disabled={processing}
                >
                  Kembali
                </Button>
                <Button
                  icon={<Save size={14} />}
                  loading={processing}
                  disabled={!canComplete}
                  onClick={handleSaveDraft}
                >
                  Simpan Draft
                </Button>
                <Button
                  type="primary"
                  icon={<Send size={14} />}
                  loading={processing}
                  disabled={!canComplete}
                  onClick={handleSubmitForApproval}
                  className="!bg-[#361E10] !border-[#361E10] !text-white !font-semibold hover:!bg-[#4A2B18]"
                >
                  {isReupload ? "Submit Ulang ke Admin" : "Ajukan ke Admin"}
                </Button>
              </>
            )}
          </div>
        </div>
      }
    >
      <div className="py-2">
        {/* Feedback Penolakan Admin saat Upload Ulang */}
        {isReupload && reuploadTemplate?.rejection_note && (
          <div className="mb-5 rounded-md border border-[#F5C2C0] bg-[#FDECEC] p-3 text-xs flex items-start gap-2.5">
            <AlertCircle size={15} className="text-[#B42318] shrink-0 mt-0.5" />
            <div>
              <div className="font-bold text-[#B42318]">
                Feedback Penolakan dari Admin
              </div>
              <p className="text-[#24140B] mt-0.5 mb-0">
                {reuploadTemplate.rejection_note}
              </p>
            </div>
          </div>
        )}

        {/* Stepper dengan jarak lega terhadap form metadata & dropzone JSON */}
        <div className="mb-6 pb-4 border-b border-[#E6DFD6]">
          <Steps
            current={currentStep}
            size="small"
            items={[
              { title: "Metadata & Tier" },
              {
                title: isReupload
                  ? "Upload Ulang JSON & Submit"
                  : "Import JSON & Pratinjau",
              },
            ]}
          />
        </div>

        {currentStep === 0 && (
          <div className="pt-1">
            <TemplateMetadataFormFields
              value={meta}
              onChange={patchMeta}
              existingTemplates={existingTemplates}
              validated={metadataValidated}
            />
          </div>
        )}

        {currentStep === 1 && (
          <div className="space-y-5 pt-1">
            <Dragger
              name="templateFile"
              multiple={false}
              showUploadList={false}
              accept=".json,.zip,application/json"
              beforeUpload={(file) => {
                handleJsonUpload(file);
                return false;
              }}
              className="w-full block !border-0 !p-0 !bg-transparent"
              classNames={{
                trigger: `!w-full !border !border-dashed !rounded-md !p-5 transition-colors cursor-pointer ${
                  jsonFile
                    ? "!border-[#1F6F3D] !bg-[#E9F5EE]/50"
                    : "!border-[#D98218] !bg-[#FAF6F0] hover:!bg-[#FAF1E2]"
                }`,
              }}
            >
              <UploadIcon
                size={26}
                className={`mx-auto mb-1.5 ${
                  jsonFile ? "text-[#1F6F3D]" : "text-[#D98218]"
                }`}
              />
              <div className="text-sm font-bold text-[#24140B]">
                {jsonFile
                  ? jsonFile.name
                  : isReupload
                  ? "Unggah File JSON / ZIP Hasil Perbaikan (atau lanjutkan dengan file saat ini)"
                  : "Tarik atau Pilih File Template (.json / .zip)"}
              </div>
              <div className="text-xs text-[#7A6C61] mt-0.5">
                {tierCapability.label} · {meta.category} · {meta.themeName}
              </div>
            </Dragger>

            {meta.tierKey === "tier_3" && !meta.bgVideoPreviewUrl && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-[#E4DDD4] bg-[#FAF6F0] px-3 py-2 text-xs">
                <div className="flex items-center gap-2 text-[#24140B]">
                  <Film size={14} className="text-[#D98218] shrink-0" />
                  <span>
                    Tier 3 mendukung background video. Unggah video terpisah karena JSON tidak membawa file video.
                  </span>
                </div>
                <Button
                  size="small"
                  icon={<UploadIcon size={12} />}
                  onClick={() => step2BgVideoInputRef.current?.click()}
                >
                  Upload Video
                </Button>
                <input
                  ref={step2BgVideoInputRef}
                  type="file"
                  accept=".mp4,.webm,.mov,video/mp4,video/webm,video/quicktime"
                  onChange={handleStep2BgVideoSelect}
                  className="hidden"
                />
              </div>
            )}

            {processing && (
              <div className="rounded-md border border-[#E4DDD4] bg-white p-4 space-y-3 animate-pulse">
                <div className="h-4 w-44 rounded bg-[#E4DDD4]" />
                <div className="grid grid-cols-3 gap-2">
                  <div className="h-10 rounded bg-[#F2EDE6]" />
                  <div className="h-10 rounded bg-[#F2EDE6]" />
                  <div className="h-10 rounded bg-[#F2EDE6]" />
                </div>
                <div className="h-40 rounded bg-[#F2EDE6]" />
              </div>
            )}

            {localhostUrls.length > 0 && !processing && (
              <Card
                className="rounded-md border-[#E2C8A4] bg-[#FAF6F0]"
                styles={{ body: { padding: 12 } }}
              >
                <div className="flex items-center justify-between gap-3 flex-wrap">
                  <span className="text-xs font-semibold text-[#24140B]">
                    Terdeteksi {localhostUrls.length} URL aset lokal. Lampirkan gambar/SVG jika ingin ditampilkan.
                  </span>
                  <Upload
                    multiple
                    accept="image/*,.svg"
                    showUploadList={false}
                    beforeUpload={(file) => {
                      handleLocalAssetFile(file as unknown as File);
                      return false;
                    }}
                  >
                    <Button size="small" icon={<Plus size={12} />}>
                      Lampirkan Aset
                    </Button>
                  </Upload>
                </div>
                {missingLocalhostAssets.length > 0 && (
                  <div className="mt-1.5 text-[11px] text-[#7A6C61]">
                    Belum terlampir: {missingLocalhostAssets.slice(0, 4).join(", ")}
                    {missingLocalhostAssets.length > 4 &&
                      ` (+${missingLocalhostAssets.length - 4})`}
                  </div>
                )}
              </Card>
            )}

            {jsonError && (
              <Alert
                type="error"
                showIcon
                title="Format JSON tidak valid"
                description={jsonError}
              />
            )}

            {submissionReport && !submissionReport.isEligibleForSubmission && (
              <Alert
                type="error"
                showIcon
                title={`Ditemukan ${submissionReport.criticalErrors.length} kesalahan`}
                description={
                  <ul className="list-disc pl-4 mt-1 space-y-0.5 text-xs mb-0">
                    {submissionReport.criticalErrors.map((err, i) => (
                      <li key={i}>{err.message}</li>
                    ))}
                  </ul>
                }
              />
            )}

            {(importResult || isReupload) && !processing && (
              <div className="space-y-3.5">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <div className="rounded-md bg-[#FAF6F0] border border-[#E4DDD4] px-3 py-2 flex items-center justify-between">
                    <span className="text-xs text-[#7A6C61]">Tier</span>
                    <Tag color="gold" className="!m-0 font-bold text-xs">
                      {tierCapability.label}
                    </Tag>
                  </div>
                  <div className="rounded-md bg-[#FAF6F0] border border-[#E4DDD4] px-3 py-2 flex items-center justify-between">
                    <span className="text-xs text-[#7A6C61]">Section</span>
                    <span className="text-xs font-bold text-[#24140B]">
                      {previewSections.length} terbaca
                    </span>
                  </div>
                  <div className="rounded-md bg-[#FAF6F0] border border-[#E4DDD4] px-3 py-2 flex items-center justify-between">
                    <span className="text-xs text-[#7A6C61]">Background</span>
                    <span className="text-xs font-bold text-[#24140B]">
                      {activeBackgroundMediaPreview?.type === "video"
                        ? "Video"
                        : activeBackgroundMediaPreview?.type === "image"
                        ? "Foto"
                        : "Bawaan"}
                    </span>
                  </div>
                </div>

                {importResult && (
                  <div className="rounded-md border border-[#E4DDD4] bg-white p-3 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[#24140B]">
                        Deteksi Widget (
                        {detectedWidgets.widgets.filter((w) => w.detected).length}/9)
                      </span>
                      {extractedPalette && (
                        <div className="flex items-center gap-1">
                          <Palette size={13} className="text-[#D98218]" />
                          {[
                            extractedPalette.semanticPalette.primary,
                            extractedPalette.semanticPalette.secondary,
                            extractedPalette.semanticPalette.accent,
                            extractedPalette.semanticPalette.background,
                          ].map((c, idx) => (
                            <span
                              key={idx}
                              className="w-3.5 h-3.5 rounded-xs border border-black/15"
                              style={{ backgroundColor: c }}
                              title={c}
                            />
                          ))}
                        </div>
                      )}
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                      {detectedWidgets.widgets.map((widget) => (
                        <div
                          key={widget.key}
                          className={`px-2 py-1 rounded border text-xs flex items-center justify-between ${
                            widget.detected
                              ? "bg-[#E9F5EE] border-[#BBE0C9] text-[#1F6F3D]"
                              : "bg-[#FAF6F0] border-[#E4DDD4] text-[#7A6C61]"
                          }`}
                        >
                          <span className="truncate font-medium">{widget.name}</span>
                          {widget.detected && (
                            <CheckCircle2 size={12} className="shrink-0 text-[#1F6F3D]" />
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {previewTemplate && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[#24140B]">
                        Pratinjau Template
                      </span>
                      <Segmented
                        size="small"
                        value={previewDevice}
                        onChange={(val) =>
                          setPreviewDevice(val as "desktop" | "mobile")
                        }
                        options={[
                          {
                            value: "mobile",
                            icon: <Smartphone size={13} />,
                            label: "Mobile",
                          },
                          {
                            value: "desktop",
                            icon: <Monitor size={13} />,
                            label: "Desktop",
                          },
                        ]}
                      />
                    </div>

                    <div className="flex justify-center p-3 bg-[#EFEAE2] rounded-md border border-[#E4DDD4] overflow-y-auto max-h-[540px]">
                      {previewDevice === "mobile" ? (
                        <div
                          className="w-[390px] box-content max-w-full h-[500px] rounded-[16px] border-[6px] border-[#24140B] shadow-md overflow-hidden bg-white flex flex-col"
                          style={{ boxSizing: "content-box" }}
                        >
                          <div className="flex-1 w-[390px] min-h-0 overflow-hidden bg-white">
                            <UnifiedTemplatePreview
                              template={previewTemplate}
                              device="mobile"
                              className="w-full h-full p-0"
                            />
                          </div>
                        </div>
                      ) : (
                        <div className="w-full h-[500px] border border-[#E4DDD4] rounded-md bg-white overflow-hidden">
                          <UnifiedTemplatePreview
                            template={previewTemplate}
                            device="desktop"
                            className="w-full h-full p-2"
                          />
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </Modal>
  );
}
