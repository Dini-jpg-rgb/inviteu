"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  convertThemeToSections,
  SectionConfig,
} from "@/components/builder/registry";
import { TemplateDataInput } from "@/components/builder/types";
import {
  BuilderDocument,
  BuilderSection,
  createDefaultCoverSection,
  createDefaultPenutupSection,
  createEmptyBuilderDocument,
} from "@/components/builder/model";
import {
  InviteUTemplateJSON,
  deserializeFromTemplateJSON,
} from "@/lib/template-json";
import {
  loadTemplatesFromLocalStorageCache,
  loadTemplatesFromIndexedDB,
  persistTemplates,
  exportTemplateToJSON,
} from "@/lib/designer-storage";
import { weddingTheme } from "./templates/themes/wedding";

export interface SubmissionHistoryItem {
  id: string;
  date: string;
  templateVersion: string;
  previousStatus: string;
  currentStatus: string;
  actor: "Desainer" | "Kurator (Simulasi)" | "Sistem";
  note?: string;
}

export interface TemplateVersionSnapshot {
  version: string;
  createdAt: string;
  statusAtVersion: string;
  summary: string;
  sectionCount: number;
  themeName: string;
  primaryColor: string;
  secondaryColor: string;
  snapshotData?: Record<string, unknown>;
}

export function bumpSemver(
  version: string,
  type: "patch" | "minor" | "major" = "patch"
): string {
  const clean = (version || "1.0.0").replace(/^v/i, "").trim();
  const parts = clean.split(".").map((n) => parseInt(n, 10) || 0);
  while (parts.length < 3) parts.push(0);

  if (type === "major") {
    return `${parts[0] + 1}.0.0`;
  }
  if (type === "minor") {
    return `${parts[0]}.${parts[1] + 1}.0`;
  }
  return `${parts[0]}.${parts[1]}.${parts[2] + 1}`;
}

export interface EditableFieldDefinition {
  block_key: string;
  field_key: string;
  label: string;
}

export interface LocalDesignerTemplate {
  id: number;
  designer_id: number;
  name: string;
  description: string;
  slug: string;
  category_name: string;
  style: string;
  themeCategory: string;
  status: string;
  packageTier?: string;
  themeId?: string;
  themeConfig?: Record<string, unknown>;
  rejection_note: string | null;
  primaryColor: string;
  secondaryColor: string;
  thumbnail: string;
  builderDocument?: BuilderDocument;
  version: string;
  submissionHistory?: SubmissionHistoryItem[];
  versionHistory?: TemplateVersionSnapshot[];
  created_at: string;
  updated_at: string;
  sections: SectionConfig[];
  site_custom_code_head?: string;
  page_custom_code_head?: string;
  page_custom_code_footer?: string;
  combinedRawCss?: string;
  combinedRawHtml?: string;
  initialCombinedRawHtml?: string;
  editableFields?: EditableFieldDefinition[];
  audioUrl?: string;
  backgroundMusic?: {
    title?: string;
    url?: string;
    size?: number;
  };
  defaultSimulationData?: Record<string, string>;
  photoOverrides?: Record<string, string>;
  mapOverrides?: Record<string, string>;
}

interface DesignerTemplatesContextValue {
  templates: LocalDesignerTemplate[];
  isInitialized: boolean;
  getTemplate: (id: string) => LocalDesignerTemplate | undefined;
  saveTemplate: (template: LocalTemplateUpdateInput) => number;
  saveBuilderDraft: (
    id: number,
    document: BuilderDocument,
    metadata: {
      name: string;
      slug: string;
      themeCategory: string;
      primaryColor: string;
      secondaryColor: string;
      description: string;
      category_name: string;
      packageTier?: string;
      status?: string;
      themeId?: string;
      themeConfig?: Record<string, unknown>;
    }
  ) => void;
  createTemplate: (template: NewLocalTemplateInput) => number;
  duplicateTemplate: (id: number) => number | undefined;
  renameTemplate: (id: number, newName: string) => void;
  createRevision: (id: number) => number | undefined;
  submitForReview: (id: number, note?: string) => void;
  simulateReviewAction: (
    id: number,
    action: "approve" | "request_revision" | "reject" | "reset_draft",
    note?: string
  ) => void;
  createRevisedVersion: (
    id: number,
    versionBump?: "patch" | "minor" | "major",
    changeNote?: string
  ) => number | undefined;
  saveVersionSnapshot: (id: number, summary?: string) => void;
  rollbackToVersion: (id: number, targetVersion: string) => void;
  updateTemplateStatus: (
    id: number,
    status: string,
    rejectionNote?: string | null
  ) => void;
  deleteTemplate: (id: number) => void;
  importTemplate: (templateInput: InviteUTemplateJSON | LocalDesignerTemplate) => number;
  exportTemplate: (id: number) => void;
}

export interface NewLocalTemplateInput {
  name: string;
  description: string;
  category: string;
  style: string;
  primaryColor: string;
  secondaryColor: string;
  thumbnail: string;
  packageTier?: string;
  themeId?: string;
  canvasType?: "default" | "blank";
}

type LocalTemplateUpdateInput = TemplateDataInput &
  Partial<
    Pick<
      LocalDesignerTemplate,
      | "description"
      | "category_name"
      | "style"
      | "thumbnail"
      | "packageTier"
      | "themeId"
      | "themeConfig"
      | "site_custom_code_head"
      | "page_custom_code_head"
      | "page_custom_code_footer"
      | "combinedRawCss"
      | "combinedRawHtml"
      | "initialCombinedRawHtml"
      | "editableFields"
      | "audioUrl"
      | "backgroundMusic"
      | "defaultSimulationData"
      | "photoOverrides"
      | "mapOverrides"
    >
  >;

const DesignerTemplatesContext =
  createContext<DesignerTemplatesContextValue | null>(null);

export function createDemoTemplateSections(): SectionConfig[] {
  return convertThemeToSections(weddingTheme);
}

function createDemoBuilderDocument(
  templateName: string,
  coupleTitle: string
): BuilderDocument {
  const coverSection = createDefaultCoverSection(templateName);
  coverSection.name = "Cover (Wajib)";
  const coupleChild = coverSection.children.find(
    (c) => c.name === "Nama Mempelai"
  );
  if (coupleChild) {
    coupleChild.props.text = coupleTitle || "MOGRAN & LAURA";
  }

  const eventSectionId = "sec-demo-event-seed";
  const eventSection: BuilderSection = {
    id: eventSectionId,
    kind: "section",
    name: "Event Details (Akad & Resepsi)",
    visible: true,
    position: { x: 0, y: 0 },
    size: { width: 100, height: 420 },
    responsive: {},
    props: {
      backgroundColor: "#ffffff",
      backgroundType: "solid",
      padding: 24,
      display: "flex",
      flexDirection: "column",
      alignment: "stretch",
      justifyContent: "flex-start",
      gap: 16,
    },
    children: [
      {
        id: `elem-demo-event-title`,
        kind: "element",
        elementType: "text",
        parentSectionId: eventSectionId,
        name: "Judul Acara",
        visible: true,
        position: { x: 20, y: 20 },
        size: { width: 340, height: 40 },
        responsive: {},
        props: {
          text: "Waktu & Tempat Acara",
          fontSize: 22,
          fontWeight: "bold",
          alignment: "center",
          color: "#422B1C",
        },
      },
      {
        id: `elem-demo-event-desc`,
        kind: "element",
        elementType: "text",
        parentSectionId: eventSectionId,
        name: "Rundown Acara",
        visible: true,
        position: { x: 20, y: 70 },
        size: { width: 340, height: 160 },
        responsive: {},
        props: {
          text: "Akad Nikah: 08.00 - 10.00 WIB\nResepsi: 11.00 - 14.00 WIB\n\nGrand Ballroom Hotel Mulia\nJl. Asia Afrika, Senayan, Jakarta",
          fontSize: 14,
          lineHeight: 1.6,
          alignment: "center",
          color: "#99918A",
        },
      },
      {
        id: `elem-demo-event-btn`,
        kind: "element",
        elementType: "button",
        parentSectionId: eventSectionId,
        name: "Tombol Peta",
        visible: true,
        position: { x: 60, y: 250 },
        size: { width: 260, height: 44 },
        responsive: {},
        props: {
          label: "Petunjuk Arah (Google Maps)",
          backgroundColor: "#FFAD38",
          color: "#3D2516",
          borderRadius: 8,
        },
      },
    ],
  };

  const penutupSection = createDefaultPenutupSection();
  penutupSection.name = "Penutup (Wajib)";

  return {
    sections: [coverSection, eventSection, penutupSection],
  };
}

function createDemoTemplate(
  id: number,
  name: string,
  slug: string,
  status: string,
  coupleTitle: string,
  rejectionNote: string | null,
  timestamp: string
): LocalDesignerTemplate {
  const sections = createDemoTemplateSections().map((section) =>
    section.type === "cover"
      ? {
          ...section,
          content: { ...section.content, coupleTitle },
        }
      : section
  );

  const initialHistory: SubmissionHistoryItem[] = [
    {
      id: `sub-init-${id}`,
      date: timestamp,
      templateVersion: "1.0.0",
      previousStatus: "draft",
      currentStatus: status,
      actor: status === "rejected" ? "Kurator (Simulasi)" : "Desainer",
      note:
        status === "rejected"
          ? rejectionNote || "Perlu revisi sesuai instruksi kurator."
          : status === "in_review"
          ? "Pengajuan template ke antrean kurator."
          : "Inisialisasi template baru.",
    },
  ];

  const initialVersions: TemplateVersionSnapshot[] = [
    {
      version: "1.0.0",
      createdAt: timestamp,
      statusAtVersion: status,
      summary: "Versi rilis awal template",
      sectionCount: sections.length,
      themeName: "Botanical",
      primaryColor: "#6f7f5f",
      secondaryColor: "#455633",
      snapshotData: {
        sections: JSON.parse(JSON.stringify(sections)),
        primaryColor: "#6f7f5f",
        secondaryColor: "#455633",
      },
    },
  ];

  return {
    id,
    designer_id: 1,
    name,
    description: "Undangan digital dengan gaya botanical yang elegan.",
    slug,
    category_name: "Wedding Luxury / Botanical",
    style: "Botanical",
    themeCategory: "Wedding Luxury / Botanical",
    status,
    packageTier: "pro",
    themeId: "theme-wedding-botanical",
    themeConfig: {},
    rejection_note: rejectionNote,
    primaryColor: "#6f7f5f",
    secondaryColor: "#455633",
    thumbnail: weddingTheme.thumbnail,
    builderDocument: createDemoBuilderDocument(name, coupleTitle),
    version: "1.0.0",
    submissionHistory: initialHistory,
    versionHistory: initialVersions,
    created_at: timestamp,
    updated_at: timestamp,
    sections,
  };
}

function createInitialTemplates(): LocalDesignerTemplate[] {
  const timestamp = "2026-01-01T00:00:00.000Z";
  return [
    createDemoTemplate(
      701,
      "Botanical Wedding",
      "botanical-wedding",
      "draft",
      "MOGRAN & LAURA",
      null,
      timestamp
    ),
    createDemoTemplate(
      702,
      "Modern Intimate",
      "modern-intimate",
      "rejected",
      "ARYA & CITRA",
      "Tambahkan detail lokasi acara dan periksa kembali kontras teks.",
      timestamp
    ),
    createDemoTemplate(
      703,
      "Garden Evening",
      "garden-evening",
      "in_review",
      "RAKA & MAYA",
      null,
      timestamp
    ),
  ];
}

// Runtime in-memory cache singleton to avoid re-reading and re-parsing heavy JSON on route transitions
let inMemoryTemplatesCache: LocalDesignerTemplate[] | null = null;
let isMemoryCacheInitialized = false;

export function DesignerTemplatesProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [templates, setTemplates] = useState<LocalDesignerTemplate[]>(() => {
    if (inMemoryTemplatesCache && inMemoryTemplatesCache.length > 0) {
      return inMemoryTemplatesCache;
    }
    return createInitialTemplates();
  });
  const [isInitialized, setIsInitialized] = useState(() => isMemoryCacheInitialized);
  const nextId = useRef(704);

  // Sync templates on mount: use memory cache if available, otherwise read once from storage
  useEffect(() => {
    if (isMemoryCacheInitialized && inMemoryTemplatesCache && inMemoryTemplatesCache.length > 0) {
      return;
    }

    let active = true;

    // 1. Load from LocalStorage cache after mount to avoid server-client hydration mismatch
    const cached = loadTemplatesFromLocalStorageCache();
    if (cached && cached.length > 0) {
      inMemoryTemplatesCache = cached;
      setTemplates(cached);
      const maxId = Math.max(
        ...cached.map((t) => (typeof t.id === "number" ? t.id : 700)),
        703
      );
      nextId.current = maxId + 1;
    }

    // 2. Reconcile with IndexedDB
    loadTemplatesFromIndexedDB().then((stored) => {
      if (active) {
        if (stored && stored.length > 0) {
          inMemoryTemplatesCache = stored;
          setTemplates(stored);
          const maxId = Math.max(
            ...stored.map((t) => (typeof t.id === "number" ? t.id : 700)),
            703
          );
          nextId.current = maxId + 1;
        } else if (!cached || cached.length === 0) {
          const initial = createInitialTemplates();
          inMemoryTemplatesCache = initial;
          persistTemplates(initial);
        }
        isMemoryCacheInitialized = true;
        setIsInitialized(true);
      }
    });

    return () => {
      active = false;
    };
  }, []);

  // Persist templates to IndexedDB & LocalStorage on changes after initialization
  useEffect(() => {
    if (templates.length > 0) {
      inMemoryTemplatesCache = templates;
    }
    if (isInitialized && templates.length > 0) {
      persistTemplates(templates);
    }
  }, [templates, isInitialized]);

  const getTemplate = useCallback(
    (id: string) =>
      templates.find(
        (template) =>
          String(template.id) === id ||
          template.slug === id ||
          (id === "wedding" && template.slug === "botanical-wedding")
      ),
    [templates]
  );

  const saveTemplate = useCallback((input: LocalTemplateUpdateInput) => {
    const requestedId = input.id ? Number(input.id) : NaN;
    const existing = templates.find((template) => template.id === requestedId);
    const savedId = existing?.id ?? nextId.current++;
    const updatedAt = new Date().toISOString();
    const saved: LocalDesignerTemplate = {
      id: savedId,
      designer_id: existing?.designer_id ?? 1,
      name: input.name,
      description: input.description ?? existing?.description ?? "",
      slug: input.slug,
      category_name:
        input.category_name ?? existing?.category_name ?? "Wedding",
      style: input.style ?? existing?.style ?? input.themeCategory ?? "Classic",
      themeCategory: input.themeCategory ?? existing?.themeCategory ?? input.style ?? "Classic",
      packageTier: input.packageTier ?? existing?.packageTier ?? "basic",
      themeId: input.themeId ?? existing?.themeId ?? "theme-wedding-botanical",
      themeConfig: input.themeConfig ?? existing?.themeConfig ?? {},
      status: "draft",
      rejection_note: null,
      primaryColor: input.primaryColor || existing?.primaryColor || "#6f7f5f",
      secondaryColor:
        input.secondaryColor || existing?.secondaryColor || "#455633",
      thumbnail: input.thumbnail ?? existing?.thumbnail ?? "",
      builderDocument: existing?.builderDocument,
      version: input.version || existing?.version || "1.0",
      created_at: existing?.created_at || updatedAt,
      updated_at: updatedAt,
      sections:
        input.sections !== undefined
          ? input.sections
          : existing?.sections ?? [],
      site_custom_code_head: input.site_custom_code_head ?? existing?.site_custom_code_head,
      page_custom_code_head: input.page_custom_code_head ?? existing?.page_custom_code_head,
      page_custom_code_footer: input.page_custom_code_footer ?? existing?.page_custom_code_footer,
      combinedRawCss: input.combinedRawCss ?? existing?.combinedRawCss,
      combinedRawHtml: input.combinedRawHtml ?? existing?.combinedRawHtml,
      initialCombinedRawHtml:
        input.initialCombinedRawHtml ??
        existing?.initialCombinedRawHtml ??
        input.combinedRawHtml ??
        existing?.combinedRawHtml,
      editableFields: input.editableFields ?? existing?.editableFields,
      audioUrl: input.audioUrl !== undefined ? input.audioUrl : existing?.audioUrl,
      backgroundMusic:
        input.backgroundMusic !== undefined
          ? input.backgroundMusic
          : existing?.backgroundMusic,
      defaultSimulationData:
        input.defaultSimulationData !== undefined
          ? input.defaultSimulationData
          : existing?.defaultSimulationData,
      photoOverrides:
        input.photoOverrides !== undefined
          ? input.photoOverrides
          : existing?.photoOverrides,
      mapOverrides:
        input.mapOverrides !== undefined
          ? input.mapOverrides
          : existing?.mapOverrides,
    };

    setTemplates((current) =>
      existing
        ? current.map((template) =>
            template.id === existing.id ? saved : template
          )
        : [...current, saved]
    );

    return savedId;
  }, [templates]);

  const saveBuilderDraft = useCallback(
    (
      id: number,
      document: BuilderDocument,
      metadata: {
        name: string;
        slug: string;
        themeCategory: string;
        primaryColor: string;
        secondaryColor: string;
        description: string;
        category_name: string;
        packageTier?: string;
        status?: string;
        themeId?: string;
        themeConfig?: Record<string, unknown>;
      }
    ) => {
      setTemplates((current) =>
        current.map((template) =>
          template.id === id
            ? {
                ...template,
                name: metadata.name,
                description: metadata.description,
                slug: metadata.slug,
                category_name: metadata.category_name,
                themeCategory: metadata.themeCategory,
                style: metadata.themeCategory,
                primaryColor: metadata.primaryColor,
                secondaryColor: metadata.secondaryColor,
                packageTier: metadata.packageTier ?? template.packageTier ?? "basic",
                themeId: metadata.themeId ?? template.themeId,
                themeConfig: metadata.themeConfig ?? template.themeConfig,
                builderDocument: document,
                updated_at: new Date().toISOString(),
                status:
                  metadata.status ??
                  (template.status.toLowerCase() === "rejected"
                    ? "draft"
                    : template.status),
                rejection_note:
                  template.status.toLowerCase() === "rejected"
                    ? null
                    : template.rejection_note,
              }
            : template
        )
      );
    },
    []
  );

  const createTemplate = useCallback(
    (input: NewLocalTemplateInput) => {
      const id = nextId.current++;
      const timestamp = new Date().toISOString();
      const slug = `${input.name
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "")}-${id}`;

      // Buat otomatis section Cover dan Penutup untuk template baru
      const coverSection: SectionConfig = {
        id: `sec-${id}-cover`,
        type: "cover",
        name: "Cover & Hero",
        sortOrder: 0,
        visible: true,
        settings: {
          alignment: "center",
          backgroundColor: "rgba(255, 255, 255, 0.85)",
          textColor: "#422B1C",
          accentColor: input.primaryColor || "#6f7f5f",
        },
        content: {
          title: "The Wedding Of",
          subtitle: "Kami mengundang Anda untuk merayakan hari bahagia kami.",
          coupleTitle: input.name.trim() || "BRIDE & GROOM",
          imageUrl: input.thumbnail || "/templates/wedding/couple-main.jpg",
        },
      };

      const penutupSection: SectionConfig = {
        id: `sec-${id}-penutup`,
        type: "quote_banner",
        name: "Penutup & Ucapan Terima Kasih",
        sortOrder: 1,
        visible: true,
        settings: {
          alignment: "center",
          backgroundColor: input.secondaryColor || "#455633",
          textColor: "#fffcea",
          accentColor: input.primaryColor || "#cfcaa3",
        },
        content: {
          tag: "Terima Kasih",
          message:
            "Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu.",
          groom: "MOGRAN",
          bride: "LAURA",
        },
      };

      // Kanvas awal dengan section Cover & Penutup
      const initialBuilderDoc: BuilderDocument = {
        sections: [
          {
            id: `sec-doc-${id}-cover`,
            kind: "section",
            name: "Cover & Hero",
            visible: true,
            position: { x: 0, y: 0 },
            size: { width: 100, height: 480 },
            responsive: {},
            props: {
              backgroundColor: "#ffffff",
              padding: 24,
            },
            children: [
              {
                id: `elem-doc-${id}-title`,
                kind: "element",
                elementType: "text",
                parentSectionId: `sec-doc-${id}-cover`,
                name: "Judul Cover",
                visible: true,
                position: { x: 20, y: 40 },
                size: { width: 320, height: 60 },
                responsive: {},
                props: {
                  text: input.name.trim() || "The Wedding Of",
                  fontSize: 26,
                  fontWeight: "bold",
                  color: input.primaryColor || "#422B1C",
                  alignment: "center",
                },
              },
            ],
          },
          {
            id: `sec-doc-${id}-penutup`,
            kind: "section",
            name: "Penutup & Ucapan Terima Kasih",
            visible: true,
            position: { x: 0, y: 0 },
            size: { width: 100, height: 320 },
            responsive: {},
            props: {
              backgroundColor: input.secondaryColor || "#455633",
              padding: 24,
            },
            children: [
              {
                id: `elem-doc-${id}-closing-text`,
                kind: "element",
                elementType: "text",
                parentSectionId: `sec-doc-${id}-penutup`,
                name: "Teks Penutup",
                visible: true,
                position: { x: 20, y: 30 },
                size: { width: 320, height: 80 },
                responsive: {},
                props: {
                  text: "Terima Kasih atas doa dan restu Anda.",
                  fontSize: 18,
                  color: "#ffffff",
                  alignment: "center",
                },
              },
            ],
          },
        ],
      };

      const template: LocalDesignerTemplate = {
        id,
        designer_id: 1,
        name: (input.name || "").trim(),
        description: (input.description || "").trim(),
        slug,
        category_name: input.category || "Wedding",
        style: input.style || "Botanical",
        themeCategory: input.style || "Botanical",
        packageTier: input.packageTier || "basic",
        themeId: input.themeId || "theme-wedding-botanical",
        themeConfig: {},
        status: "draft",
        rejection_note: null,
        primaryColor: input.primaryColor || "#6f7f5f",
        secondaryColor: input.secondaryColor || "#455633",
        thumbnail: (input.thumbnail || "/templates/wedding/couple-main.jpg").trim(),
        version: "1.0",
        created_at: timestamp,
        updated_at: timestamp,
        sections: [coverSection, penutupSection],
        builderDocument: initialBuilderDoc,
      };

      setTemplates((current) => [template, ...current]);
      return id;
    },
    []
  );

  const duplicateTemplate = useCallback(
    (id: number) => {
      const source = templates.find((template) => template.id === id);
      if (!source) return undefined;
      const duplicateId = nextId.current++;
      const timestamp = new Date().toISOString();

      // Buat nama baru yang unik (e.g. "Name (Copy)", "Name (Copy 2)")
      const existingNames = templates.map((t) => t.name.toLowerCase());
      const baseCleanName = source.name
        .replace(/\s*\((?:Copy|Salinan)(?:\s+\d+)?\)$/i, "")
        .trim();
      let newName = `${baseCleanName} (Copy)`;
      let copyCounter = 2;
      while (existingNames.includes(newName.toLowerCase())) {
        newName = `${baseCleanName} (Copy ${copyCounter})`;
        copyCounter++;
      }

      const duplicate: LocalDesignerTemplate = {
        ...source,
        id: duplicateId,
        name: newName,
        slug: `${source.slug}-copy-${duplicateId}`,
        status: "draft",
        rejection_note: null,
        version: "1.0",
        created_at: timestamp,
        updated_at: timestamp,
        sections: source.sections.map((section) => ({
          ...section,
          settings: { ...section.settings },
          content: { ...section.content },
        })),
        builderDocument: source.builderDocument
          ? {
              sections: source.builderDocument.sections.map((section) => ({
                ...section,
                id: `sec-copy-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                props: { ...section.props },
                children: section.children.map((child) => ({
                  ...child,
                  id: `${child.kind}-copy-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                  props: { ...child.props },
                })),
              })),
            }
          : createEmptyBuilderDocument(),
      };
      setTemplates((current) => [duplicate, ...current]);
      return duplicateId;
    },
    [templates]
  );

  const createRevision = useCallback(
    (id: number) => {
      const source = templates.find((template) => template.id === id);
      if (!source) return undefined;
      const revisionId = nextId.current++;
      const timestamp = new Date().toISOString();

      // Buat nama revisi baru yang unik
      const existingNames = templates.map((t) => t.name.toLowerCase());
      const baseCleanName = source.name
        .replace(/\s*\((?:Revisi|Rev)(?:\s+\d+)?\)$/i, "")
        .trim();
      let newName = `${baseCleanName} (Revisi)`;
      let revCounter = 2;
      while (existingNames.includes(newName.toLowerCase())) {
        newName = `${baseCleanName} (Revisi ${revCounter})`;
        revCounter++;
      }

      const revision: LocalDesignerTemplate = {
        ...source,
        id: revisionId,
        name: newName,
        slug: `${source.slug}-rev-${revisionId}`,
        status: "draft",
        rejection_note: source.rejection_note,
        version: "1.1",
        created_at: timestamp,
        updated_at: timestamp,
        sections: source.sections.map((section) => ({
          ...section,
          settings: { ...section.settings },
          content: { ...section.content },
        })),
        builderDocument: source.builderDocument
          ? {
              sections: source.builderDocument.sections.map((section) => ({
                ...section,
                id: `sec-rev-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                props: { ...section.props },
                children: section.children.map((child) => ({
                  ...child,
                  id: `${child.kind}-rev-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                  props: { ...child.props },
                })),
              })),
            }
          : createEmptyBuilderDocument(),
      };
      setTemplates((current) => [revision, ...current]);
      return revisionId;
    },
    [templates]
  );

  const submitForReview = useCallback((id: number, note?: string) => {
    const timestamp = new Date().toISOString();
    setTemplates((current) =>
      current.map((template) => {
        if (
          template.id === id &&
          ["draft", "rejected", "revision"].includes(
            template.status.toLowerCase()
          )
        ) {
          const historyEntry: SubmissionHistoryItem = {
            id: `sub-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
            date: timestamp,
            templateVersion: template.version || "1.0.0",
            previousStatus: template.status,
            currentStatus: "in_review",
            actor: "Desainer",
            note: note || "Pengajuan review template ke antrean kurator (Simulasi Lokal).",
          };

          return {
            ...template,
            status: "in_review",
            rejection_note: null,
            updated_at: timestamp,
            submissionHistory: [historyEntry, ...(template.submissionHistory || [])],
          };
        }
        return template;
      })
    );
  }, []);

  const simulateReviewAction = useCallback(
    (
      id: number,
      action: "approve" | "request_revision" | "reject" | "reset_draft",
      note?: string
    ) => {
      const timestamp = new Date().toISOString();
      setTemplates((current) =>
        current.map((template) => {
          if (template.id !== id) return template;

          let targetStatus = template.status;
          let actor: "Desainer" | "Kurator (Simulasi)" | "Sistem" = "Kurator (Simulasi)";
          let newRejectionNote = template.rejection_note;
          let actionNote = note || "";

          if (action === "approve") {
            targetStatus = "approved";
            newRejectionNote = null;
            actionNote =
              note || "Template disetujui kurator. Memenuhi standar katalog resmi InviteU.";
          } else if (action === "request_revision") {
            targetStatus = "revision";
            newRejectionNote =
              note || "Mohon periksa kembali kontras tipografi dan kelengkapan section acara.";
            actionNote = newRejectionNote;
          } else if (action === "reject") {
            targetStatus = "rejected";
            newRejectionNote =
              note || "Template ditolak karena belum memenuhi kriteria visual dan format katalog.";
            actionNote = newRejectionNote;
          } else if (action === "reset_draft") {
            targetStatus = "draft";
            actor = "Desainer";
            actionNote =
              note || "Status template di-reset kembali ke status Draft untuk modifikasi mandiri.";
          }

          const historyEntry: SubmissionHistoryItem = {
            id: `sub-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
            date: timestamp,
            templateVersion: template.version || "1.0.0",
            previousStatus: template.status,
            currentStatus: targetStatus,
            actor,
            note: actionNote,
          };

          return {
            ...template,
            status: targetStatus,
            rejection_note: newRejectionNote,
            updated_at: timestamp,
            submissionHistory: [historyEntry, ...(template.submissionHistory || [])],
          };
        })
      );
    },
    []
  );

  const createRevisedVersion = useCallback(
    (
      id: number,
      versionBump: "patch" | "minor" | "major" = "patch",
      changeNote?: string
    ): number | undefined => {
      const timestamp = new Date().toISOString();
      let targetId: number | undefined;

      setTemplates((current) =>
        current.map((template) => {
          if (template.id !== id) return template;

          targetId = template.id;
          const oldVersion = template.version || "1.0.0";
          const newVersion = bumpSemver(oldVersion, versionBump);

          // 1. Simpan snapshot versi sebelumnya ke versionHistory
          const snapshot: TemplateVersionSnapshot = {
            version: oldVersion,
            createdAt: template.updated_at || timestamp,
            statusAtVersion: template.status,
            summary:
              changeNote ||
              `Snapshot sebelum pembaruan ke v${newVersion} (Status sebelumnya: ${template.status})`,
            sectionCount: (template.sections || []).length,
            themeName: template.themeCategory || template.style || "Default",
            primaryColor: template.primaryColor,
            secondaryColor: template.secondaryColor,
            snapshotData: {
              sections: JSON.parse(JSON.stringify(template.sections || [])),
              builderDocument: template.builderDocument
                ? JSON.parse(JSON.stringify(template.builderDocument))
                : undefined,
              themeConfig: template.themeConfig
                ? JSON.parse(JSON.stringify(template.themeConfig))
                : {},
              primaryColor: template.primaryColor,
              secondaryColor: template.secondaryColor,
              site_custom_code_head: template.site_custom_code_head,
              page_custom_code_head: template.page_custom_code_head,
              page_custom_code_footer: template.page_custom_code_footer,
              combinedRawCss: template.combinedRawCss,
              combinedRawHtml: template.combinedRawHtml,
              editableFields: template.editableFields,
            },
          };

          // 2. Buat entri linimasa riwayat
          const historyEntry: SubmissionHistoryItem = {
            id: `sub-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
            date: timestamp,
            templateVersion: newVersion,
            previousStatus: template.status,
            currentStatus: "draft",
            actor: "Desainer",
            note:
              changeNote ||
              `Revisi baru dibuat (v${newVersion}) dari versi sebelumnya (v${oldVersion}).`,
          };

          return {
            ...template,
            version: newVersion,
            status: "draft", // kembali ke draft sehingga desainer bisa mengelola
            rejection_note: null,
            updated_at: timestamp,
            versionHistory: [snapshot, ...(template.versionHistory || [])],
            submissionHistory: [historyEntry, ...(template.submissionHistory || [])],
          };
        })
      );

      return targetId;
    },
    []
  );

  const saveVersionSnapshot = useCallback((id: number, summary?: string) => {
    const timestamp = new Date().toISOString();
    setTemplates((current) =>
      current.map((template) => {
        if (template.id !== id) return template;

        const snapshot: TemplateVersionSnapshot = {
          version: template.version || "1.0.0",
          createdAt: timestamp,
          statusAtVersion: template.status,
          summary:
            summary ||
            `Manual snapshot tersimpan pada ${new Date().toLocaleTimeString("id-ID")}`,
          sectionCount: (template.sections || []).length,
          themeName: template.themeCategory || template.style || "Default",
          primaryColor: template.primaryColor,
          secondaryColor: template.secondaryColor,
          snapshotData: {
            sections: JSON.parse(JSON.stringify(template.sections || [])),
            builderDocument: template.builderDocument
              ? JSON.parse(JSON.stringify(template.builderDocument))
              : undefined,
            themeConfig: template.themeConfig
              ? JSON.parse(JSON.stringify(template.themeConfig))
              : {},
            primaryColor: template.primaryColor,
            secondaryColor: template.secondaryColor,
            site_custom_code_head: template.site_custom_code_head,
            page_custom_code_head: template.page_custom_code_head,
            page_custom_code_footer: template.page_custom_code_footer,
            combinedRawCss: template.combinedRawCss,
            combinedRawHtml: template.combinedRawHtml,
            editableFields: template.editableFields,
          },
        };

        return {
          ...template,
          updated_at: timestamp,
          versionHistory: [snapshot, ...(template.versionHistory || [])],
        };
      })
    );
  }, []);

  const rollbackToVersion = useCallback((id: number, targetVersion: string) => {
    const timestamp = new Date().toISOString();
    setTemplates((current) =>
      current.map((template) => {
        if (template.id !== id) return template;

        const snapshot = template.versionHistory?.find((v) => v.version === targetVersion);
        if (!snapshot || !snapshot.snapshotData) return template;

        const data = snapshot.snapshotData as any;

        const historyEntry: SubmissionHistoryItem = {
          id: `sub-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
          date: timestamp,
          templateVersion: template.version,
          previousStatus: template.status,
          currentStatus: "draft",
          actor: "Desainer",
          note: `Rollback konfigurasi template ke snapshot versi v${targetVersion}.`,
        };

        return {
          ...template,
          status: "draft",
          sections: data.sections || template.sections,
          builderDocument: data.builderDocument || template.builderDocument,
          primaryColor: data.primaryColor || template.primaryColor,
          secondaryColor: data.secondaryColor || template.secondaryColor,
          themeConfig: data.themeConfig || template.themeConfig,
          site_custom_code_head: data.site_custom_code_head ?? template.site_custom_code_head,
          page_custom_code_head: data.page_custom_code_head ?? template.page_custom_code_head,
          page_custom_code_footer: data.page_custom_code_footer ?? template.page_custom_code_footer,
          combinedRawCss: data.combinedRawCss ?? template.combinedRawCss,
          combinedRawHtml: data.combinedRawHtml ?? template.combinedRawHtml,
          editableFields: data.editableFields ?? template.editableFields,
          updated_at: timestamp,
          submissionHistory: [historyEntry, ...(template.submissionHistory || [])],
        };
      })
    );
  }, []);

  const deleteTemplate = useCallback((id: number) => {
    setTemplates((current) =>
      current.filter(
        (template) =>
          template.id !== id ||
          ["in_review", "approved", "archived"].includes(
            template.status.toLowerCase()
          )
      )
    );
  }, []);

  const renameTemplate = useCallback((id: number, newName: string) => {
    const trimmed = newName.trim();
    if (!trimmed) return;
    setTemplates((current) =>
      current.map((t) =>
        t.id === id
          ? {
              ...t,
              name: trimmed,
              updated_at: new Date().toISOString(),
            }
          : t
      )
    );
  }, []);

  const importTemplate = useCallback((templateInput: InviteUTemplateJSON | LocalDesignerTemplate): number => {
    if ("builderDocument" in templateInput && "slug" in templateInput) {
      const direct = templateInput as LocalDesignerTemplate;
      setTemplates((current) => [direct, ...current.filter((t) => t.id !== direct.id)]);
      return direct.id;
    }

    const templateJSON = templateInput as InviteUTemplateJSON;
    const id = nextId.current++;
    const timestamp = new Date().toISOString();
    const deserialized = deserializeFromTemplateJSON(templateJSON);
    const meta = templateJSON.metadata;

    const imported: LocalDesignerTemplate = {
      id,
      designer_id: 1,
      name: meta.name ? `${meta.name} (Imported)` : `Template Impor #${id}`,
      description: meta.description || "Template hasil impor file JSON.",
      slug: `${(meta.slug || "template-import").replace(/[^a-z0-9]+/g, "-")}-${id}`,
      category_name: meta.category || "Wedding",
      style: templateJSON.theme?.themeId || "Botanical",
      themeCategory: templateJSON.theme?.themeId || "Botanical",
      status: "draft",
      packageTier: meta.packageTier || "basic",
      themeId: templateJSON.theme?.themeId || "theme-wedding-botanical",
      themeConfig: (templateJSON.theme?.themeConfig as Record<string, unknown>) || {},
      rejection_note: null,
      primaryColor: templateJSON.designTokens?.colors?.primary || "#6f7f5f",
      secondaryColor: templateJSON.designTokens?.colors?.secondary || "#455633",
      thumbnail: "/templates/wedding/couple-main.jpg",
      version: "1.0",
      created_at: timestamp,
      updated_at: timestamp,
      sections: (deserialized.document?.sections as any) || (templateJSON.sections as any) || [],
      builderDocument: deserialized.document,
      site_custom_code_head: (templateJSON as any).site_custom_code_head,
      page_custom_code_head: (templateJSON as any).page_custom_code_head,
      page_custom_code_footer: (templateJSON as any).page_custom_code_footer,
      combinedRawCss: (templateJSON as any).combinedRawCss,
      combinedRawHtml: (templateJSON as any).combinedRawHtml,
      initialCombinedRawHtml: (templateJSON as any).combinedRawHtml,
      editableFields: (templateJSON as any).editableFields,
      audioUrl: (templateJSON as any).audioUrl,
      backgroundMusic: (templateJSON as any).backgroundMusic,
      defaultSimulationData: (templateJSON as any).defaultSimulationData,
    };

    setTemplates((current) => [imported, ...current]);
    return id;
  }, []);

  const updateTemplateStatus = useCallback(
    (id: number, status: string, rejectionNote?: string | null) => {
      setTemplates((current) =>
        current.map((template) =>
          template.id === id
            ? {
                ...template,
                status,
                rejection_note:
                  rejectionNote !== undefined
                    ? rejectionNote
                    : template.rejection_note,
                updated_at: new Date().toISOString(),
              }
            : template
        )
      );
    },
    []
  );

  const exportTemplate = useCallback(
    (id: number) => {
      const target = templates.find((t) => t.id === id);
      if (!target) return;
      exportTemplateToJSON(target);
    },
    [templates]
  );

  const value = useMemo(
    () => ({
      templates,
      isInitialized,
      getTemplate,
      saveTemplate,
      saveBuilderDraft,
      createTemplate,
      duplicateTemplate,
      renameTemplate,
      createRevision,
      submitForReview,
      simulateReviewAction,
      createRevisedVersion,
      saveVersionSnapshot,
      rollbackToVersion,
      updateTemplateStatus,
      deleteTemplate,
      importTemplate,
      exportTemplate,
    }),
    [
      templates,
      isInitialized,
      getTemplate,
      saveTemplate,
      saveBuilderDraft,
      createTemplate,
      duplicateTemplate,
      renameTemplate,
      createRevision,
      submitForReview,
      simulateReviewAction,
      createRevisedVersion,
      saveVersionSnapshot,
      rollbackToVersion,
      updateTemplateStatus,
      deleteTemplate,
      importTemplate,
      exportTemplate,
    ]
  );

  return (
    <DesignerTemplatesContext.Provider value={value}>
      {children}
    </DesignerTemplatesContext.Provider>
  );
}

export function useDesignerTemplates(): DesignerTemplatesContextValue {
  const context = useContext(DesignerTemplatesContext);
  if (!context) {
    throw new Error(
      "useDesignerTemplates harus digunakan di dalam DesignerTemplatesProvider."
    );
  }
  return context;
}
