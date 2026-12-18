"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import Script from "next/script";
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  ChevronLeft,
  Cloud,
  CloudOff,
  Copy,
  ExternalLink,
  HardDrive,
  Image as ImageIcon,
  Layers,
  Loader2,
  Lock,
  MapPin,
  Maximize2,
  Mic,
  Monitor,
  Music,
  Pencil,
  RotateCcw,
  Save,
  Send,
  Smartphone,
  Sparkles,
  Tablet,
  Type,
  Upload,
  Video,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import {
  BackendTemplateDetail,
  resolveBackendAssetUrl,
} from "@/lib/templates-api";
import { mapBackendDetailToDesigner } from "@/app/(designer)/designer/DesignerTemplatesContext";
import { UnifiedTemplatePreview } from "@/components/designer/preview/UnifiedTemplatePreview";
import {
  getTemplateMapSlots,
  getTemplatePhotoSlots,
  getTemplateTextSlots,
  hasElementorRawHtml,
  TemplateMapSlot,
  TemplatePhotoSlot,
  TemplateTextSlot,
} from "@/components/designer/preview/preview-utils";
import { usePartner } from "@/context/PartnerContext";
import { getStoredAuthToken, isLegacyMockToken } from "@/lib/api-client";
import { showAppToast } from "@/components/ui/GlobalToast";
import {
  BackendAddon,
  connectPartnerDriveApi,
  createInvitationApi,
  disconnectPartnerDriveApi,
  getAddonsApi,
  getInvitationBuilderStateApi,
  getPartnerDriveStatusApi,
  InvitationAddonsState,
  InvitationBuilderStatePayload,
  PartnerDriveStatus,
  publishInvitationApi,
  saveInvitationBuilderStateApi,
  updateInvitationApi,
  uploadInvitationLocalMediaApi,
} from "@/lib/partner-api";

interface PartnerDbTemplateBuilderProps {
  detail: BackendTemplateDetail;
  editInvitationId?: string | null;
}

interface SectionGroup {
  key: string;
  label: string;
  texts: TemplateTextSlot[];
  photos: TemplatePhotoSlot[];
  maps: TemplateMapSlot[];
}

type ViewportDevice = "desktop" | "tablet" | "mobile";
type SidebarMode = "content" | "addons";
type AutosaveStatus = "idle" | "saving" | "saved" | "error";

const SECTION_LABELS: Record<string, string> = {
  cover: "Sampul (Cover)",
  opening: "Pembuka & Salam",
  couple: "Mempelai",
  event: "Detail Acara",
  countdown: "Hitung Mundur",
  story: "Kisah Cinta",
  gallery: "Galeri Foto",
  rsvp: "RSVP & Ucapan",
  gift: "Hadiah Digital",
  closing: "Penutup & Doa",
};

const SECTION_ORDER = [
  "cover",
  "opening",
  "couple",
  "event",
  "countdown",
  "story",
  "gallery",
  "rsvp",
  "gift",
  "closing",
];

const LEGACY_POLLUTED_TEXT_VALUES = new Set([
  "hadiah pernikahan",
  "doa restu anda adalah hadiah terindah. bila ingin memberi tanda kasih, dapat melalui:",
  "bank nama",
  "0000 0000 0000",
  "a.n. stephanie",
  "konfirmasi kehadiran",
]);

function buildBaselineSimulationData(
  slots: TemplateTextSlot[],
  rawDefaults?: Record<string, string>
): Record<string, string> {
  const result: Record<string, string> = {};
  const slotKeySet = new Set(slots.map((s) => s.slotKey));

  for (const slot of slots) {
    result[slot.slotKey] = slot.defaultValue;
  }

  if (rawDefaults) {
    for (const [k, v] of Object.entries(rawDefaults)) {
      if (typeof v !== "string") continue;
      if (slotKeySet.size === 0 || slotKeySet.has(k)) {
        result[k] = v;
      }
    }
  }
  return result;
}

function sanitizeSavedSimulationData(
  savedSim: Record<string, string>,
  slots: TemplateTextSlot[]
): Record<string, string> {
  if (!savedSim || typeof savedSim !== "object") return {};
  const slotByKey = new Map(slots.map((s) => [s.slotKey, s]));
  const firstSlot = slots[0];
  const hasLegacyHeroCollision =
    Boolean(firstSlot) &&
    firstSlot.sectionContext === "cover" &&
    firstSlot.defaultValue.trim().toLowerCase() !== "hadiah pernikahan" &&
    typeof savedSim.text_1 === "string" &&
    savedSim.text_1.trim().toLowerCase() === "hadiah pernikahan" &&
    typeof savedSim.text_3 === "string" &&
    savedSim.text_3.trim().toLowerCase() === "bank nama";

  const cleaned: Record<string, string> = {};
  for (const [k, v] of Object.entries(savedSim)) {
    if (typeof v !== "string") continue;
    const slot = slotByKey.get(k);
    // Drop non-existent legacy DB field keys (e.g. slot_1, image_1) that don't bind to any HTML slot
    if (slots.length > 0 && !slot) continue;

    if (hasLegacyHeroCollision && slot && (slot.sectionContext === "cover" || slot.sectionContext === "opening")) {
      const normalized = v.replace(/\s+/g, " ").trim().toLowerCase();
      if (
        LEGACY_POLLUTED_TEXT_VALUES.has(normalized) ||
        (slot.sectionContext === "opening" &&
          (normalized === "putra dari" || normalized.startsWith("bapak nama ayah")))
      ) {
        // Restore clean template default for collided cover/opening slots
        continue;
      }
    }
    cleaned[k] = v;
  }
  return cleaned;
}

const VIEWPORT_SPECS: Record<
  ViewportDevice,
  { width: number; height: number; framePad: number; label: string }
> = {
  mobile: { width: 390, height: 780, framePad: 22, label: "Mobile (390px)" },
  tablet: { width: 768, height: 960, framePad: 24, label: "Tablet (768px)" },
  desktop: { width: 1120, height: 720, framePad: 16, label: "Desktop (1120px)" },
};

function formatSectionLabel(key: string): string {
  if (SECTION_LABELS[key]) return SECTION_LABELS[key];
  return key
    .replace(/[_-]+/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function slugifyTitle(value: string): string {
  return (
    value
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || `undangan-${Date.now()}`
  );
}

function parseToIsoDate(raw?: string): string {
  if (raw) {
    const clean = raw.trim();
    if (/^\d{4}-\d{2}-\d{2}/.test(clean)) return clean.slice(0, 10);
    const months: Record<string, number> = {
      jan: 0, januari: 0, january: 0,
      feb: 1, februari: 1, february: 1,
      mar: 2, maret: 2, march: 2,
      apr: 3, april: 3,
      mei: 4, may: 4,
      jun: 5, juni: 5, june: 5,
      jul: 6, juli: 6, july: 6,
      agu: 7, agt: 7, agustus: 7, aug: 7, august: 7,
      sep: 8, sept: 8, september: 8,
      okt: 9, oktober: 9, oct: 9, october: 9,
      nov: 10, november: 10,
      des: 11, desember: 11, dec: 11, december: 11,
    };
    const m = clean.match(/(\d{1,2})\s+([a-zA-Z]+)\s+(\d{4})/);
    if (m) {
      const d = parseInt(m[1], 10);
      const mon = months[m[2].toLowerCase()];
      const y = parseInt(m[3], 10);
      if (!Number.isNaN(d) && mon !== undefined && !Number.isNaN(y)) {
        return `${y}-${String(mon + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
      }
    }
    const parsed = new Date(clean);
    if (!Number.isNaN(parsed.getTime())) {
      return parsed.toISOString().slice(0, 10);
    }
  }
  const future = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000);
  return future.toISOString().slice(0, 10);
}

function normalizeTimeHHMM(raw?: string): string {
  if (!raw) return "09:00";
  const match = raw.match(/(\d{1,2})[:.](\d{2})/);
  if (!match) return "09:00";
  const hh = Math.min(23, Math.max(0, parseInt(match[1], 10)));
  const mm = Math.min(59, Math.max(0, parseInt(match[2], 10)));
  return `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
}

function formatRupiah(raw?: string | number | null): string {
  const num = typeof raw === "number" ? raw : parseFloat(String(raw || "0")) || 0;
  return `Rp ${Math.max(0, Math.round(num)).toLocaleString("id-ID")}`;
}

function compressImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Gagal membaca file gambar."));
    reader.onload = () => {
      const rawUrl = typeof reader.result === "string" ? reader.result : "";
      if (!rawUrl) {
        reject(new Error("File gambar kosong."));
        return;
      }
      if (
        file.size <= 350 * 1024 ||
        file.type === "image/gif" ||
        file.type === "image/svg+xml"
      ) {
        resolve(rawUrl);
        return;
      }
      const img = new Image();
      img.onerror = () => resolve(rawUrl);
      img.onload = () => {
        try {
          const maxDim = 1280;
          let { width, height } = img;
          if (width > maxDim || height > maxDim) {
            const ratio = Math.min(maxDim / width, maxDim / height);
            width = Math.round(width * ratio);
            height = Math.round(height * ratio);
          }
          const canvas = document.createElement("canvas");
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext("2d");
          if (!ctx) {
            resolve(rawUrl);
            return;
          }
          ctx.drawImage(img, 0, 0, width, height);
          const compressed = canvas.toDataURL("image/jpeg", 0.82);
          resolve(compressed || rawUrl);
        } catch {
          resolve(rawUrl);
        }
      };
      img.src = rawUrl;
    };
    reader.readAsDataURL(file);
  });
}

function extractEventMetadata(
  simulationData: Record<string, string>,
  textSlots: TemplateTextSlot[]
): { eventDate: string; eventTime: string; eventVenue: string } {
  const allValues = textSlots.map((slot) => ({
    key: slot.slotKey.toLowerCase(),
    section: slot.sectionContext,
    val: (simulationData[slot.slotKey] ?? slot.defaultValue ?? "").trim(),
  }));

  const dateCandidate =
    allValues.find(
      (x) =>
        x.key.includes("date") ||
        x.key.includes("tanggal") ||
        /\b(januari|februari|maret|april|mei|juni|juli|agustus|september|oktober|november|desember|january|february|march|may|june|july|august|october|december)\b/i.test(
          x.val
        ) ||
        /\b202\d\b/.test(x.val)
    )?.val || "";

  const timeCandidate =
    allValues.find(
      (x) =>
        x.key.includes("time") ||
        x.key.includes("waktu") ||
        x.key.includes("jam") ||
        /\b\d{1,2}[:.]\d{2}\b/.test(x.val)
    )?.val || "";

  const venueCandidate =
    allValues.find(
      (x) =>
        x.key.includes("venue") ||
        x.key.includes("location") ||
        x.key.includes("lokasi") ||
        x.key.includes("alamat") ||
        x.key.includes("address") ||
        (x.section === "event" &&
          /\b(jl\.|jalan|gedung|hotel|ballroom|masjid|gereja|villa|resort|hall|jakarta|bandung|bali|surabaya|yogyakarta)\b/i.test(
            x.val
          ))
    )?.val || "";

  const todayFormatted = new Date().toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  return {
    eventDate: dateCandidate || todayFormatted,
    eventTime: timeCandidate || "09:00",
    eventVenue: venueCandidate || "Indonesia",
  };
}

function getAppOrigin(): string {
  if (typeof window !== "undefined" && window.location?.origin) {
    return window.location.origin;
  }
  return (process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000").replace(
    /\/+$/,
    ""
  );
}

export function PartnerDbTemplateBuilder({
  detail,
  editInvitationId,
}: PartnerDbTemplateBuilderProps) {
  const {
    invitations,
    upsertInvitation,
    refreshPartnerData,
    startAddonCheckoutOrder,
    verifyOrderPayment,
    activateVideoGreeting,
    isBackendAuthenticated,
    quotaBalance,
    lang,
  } = usePartner();
  const isEn = lang === "EN";

  const designerTemplate = useMemo(
    () => mapBackendDetailToDesigner(detail),
    [detail]
  );

  const isElementorTemplate = useMemo(
    () => hasElementorRawHtml(designerTemplate),
    [designerTemplate]
  );

  const structuredTextSlots = useMemo<TemplateTextSlot[]>(() => {
    if (isElementorTemplate) return [];
    const out: TemplateTextSlot[] = [];
    (designerTemplate.sections || []).forEach((sec: any, idx: number) => {
      const secKey = String(sec.type || sec.id || `section_${idx + 1}`);
      const bag: Record<string, unknown> = {
        ...(sec.data || {}),
        ...(sec.settings || {}),
      };
      Object.entries(bag).forEach(([k, v]) => {
        if (
          typeof v === "string" &&
          v.trim().length > 0 &&
          !k.toLowerCase().includes("raw_html") &&
          !k.toLowerCase().includes("raw_css") &&
          !k.toLowerCase().includes("color") &&
          !k.toLowerCase().includes("url") &&
          !k.toLowerCase().includes("image") &&
          !k.toLowerCase().includes("photo")
        ) {
          out.push({
            slotKey: `${sec.id || idx}::${k}`,
            label: k
              .replace(/[_-]+/g, " ")
              .replace(/([a-z])([A-Z])/g, "$1 $2")
              .replace(/\b\w/g, (c) => c.toUpperCase()),
            defaultValue: v,
            tagName: "p",
            sectionContext: secKey,
          });
        }
      });
    });
    return out;
  }, [designerTemplate.sections, isElementorTemplate]);

  const textSlots = useMemo(
    () =>
      isElementorTemplate
        ? getTemplateTextSlots(designerTemplate)
        : structuredTextSlots,
    [designerTemplate, isElementorTemplate, structuredTextSlots]
  );
  const photoSlots = useMemo(
    () => (isElementorTemplate ? getTemplatePhotoSlots(designerTemplate) : []),
    [designerTemplate, isElementorTemplate]
  );
  const mapSlots = useMemo(
    () => (isElementorTemplate ? getTemplateMapSlots(designerTemplate) : []),
    [designerTemplate, isElementorTemplate]
  );

  const sectionGroups = useMemo<SectionGroup[]>(() => {
    const map = new Map<string, SectionGroup>();
    const ensure = (rawKey: string) => {
      const key = rawKey || "cover";
      let group = map.get(key);
      if (!group) {
        group = {
          key,
          label: formatSectionLabel(key),
          texts: [],
          photos: [],
          maps: [],
        };
        map.set(key, group);
      }
      return group;
    };

    for (const t of textSlots) ensure(t.sectionContext).texts.push(t);
    for (const p of photoSlots) ensure(p.sectionContext).photos.push(p);
    for (const m of mapSlots) ensure(m.sectionContext).maps.push(m);

    const groups = Array.from(map.values());
    groups.sort((a, b) => {
      const ia = SECTION_ORDER.indexOf(a.key);
      const ib = SECTION_ORDER.indexOf(b.key);
      if (ia !== -1 && ib !== -1) return ia - ib;
      if (ia !== -1) return -1;
      if (ib !== -1) return 1;
      return a.label.localeCompare(b.label);
    });

    if (groups.length === 0) {
      groups.push({
        key: "cover",
        label: "Sampul (Cover)",
        texts: [],
        photos: [],
        maps: [],
      });
    }
    return groups;
  }, [textSlots, photoSlots, mapSlots]);

  const initialExistingInv = useMemo(() => {
    if (!editInvitationId) return null;
    return invitations.find((inv) => inv.id === editInvitationId) || null;
  }, [editInvitationId, invitations]);

  // Core state
  const [projectTitle, setProjectTitle] = useState<string>(
    () => initialExistingInv?.title || detail.name || "Undangan Baru"
  );
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [status, setStatus] = useState<"Draft" | "Published">(() =>
    initialExistingInv?.status === "Published" ? "Published" : "Draft"
  );
  const [invitationId, setInvitationId] = useState<string | null>(
    () => editInvitationId || null
  );
  const [invitationSlug, setInvitationSlug] = useState<string>(
    () => initialExistingInv?.slug || ""
  );
  const [videoGreetingEntitled, setVideoGreetingEntitled] = useState<boolean>(
    () => Boolean(initialExistingInv?.videoGreetingActive)
  );

  // Content state (NEVER wiped by PartnerContext re-renders!)
  const [simulationData, setSimulationData] = useState<Record<string, string>>(
    () => buildBaselineSimulationData(textSlots, designerTemplate.defaultSimulationData)
  );
  const [photoOverrides, setPhotoOverrides] = useState<Record<string, string>>(
    () => ({ ...(designerTemplate.photoOverrides || {}) })
  );
  const [mapOverrides, setMapOverrides] = useState<Record<string, string>>(
    () => ({ ...(designerTemplate.mapOverrides || {}) })
  );
  const [addonsState, setAddonsState] = useState<InvitationAddonsState>(() => ({
    video_greeting_preview: Boolean(initialExistingInv?.videoGreetingActive),
    video_greeting_allow_video: true,
    video_greeting_allow_voice: true,
    video_greeting_heading: "Ucapan Video & Voice Note",
    video_greeting_prompt:
      "Rekam doa dan ucapan terbaik Anda (video / voice note maks. 20 dtk) untuk kedua mempelai.",
    enabled_addon_slugs: [],
  }));

  // UI & Viewport state
  const [viewportDevice, setViewportDevice] = useState<ViewportDevice>("mobile");
  const [previewModalDevice, setPreviewModalDevice] =
    useState<ViewportDevice>("mobile");
  const [sidebarMode, setSidebarMode] = useState<SidebarMode>("content");
  const [activeSectionKey, setActiveSectionKey] = useState<string>(
    () => sectionGroups[0]?.key || "cover"
  );
  const [selectedSlotKey, setSelectedSlotKey] = useState<string | null>(null);
  const [focusSlotRequest, setFocusSlotRequest] = useState<{
    slotKey: string;
    slotType: "text" | "photo" | "map";
    nonce: number;
  } | null>(null);

  const [isPreviewModalOpen, setIsPreviewModalOpen] = useState(false);
  const [showPublishModal, setShowPublishModal] = useState(false);
  const [showRollbackSectionModal, setShowRollbackSectionModal] = useState(false);
  const [publishChecked, setPublishChecked] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [publishedSuccessInfo, setPublishedSuccessInfo] = useState<{
    id: string;
    slug: string;
    title: string;
  } | null>(null);

  const [isAudioMuted, setIsAudioMuted] = useState(true);
  const [mobilePanel, setMobilePanel] = useState<
    "sections" | "canvas" | "inspector" | "addons"
  >("canvas");
  const [uploadingSlotKey, setUploadingSlotKey] = useState<string | null>(null);

  // Add-on catalog & Google Drive connection status from backend
  const [catalogAddons, setCatalogAddons] = useState<BackendAddon[]>([]);
  const [isLoadingAddons, setIsLoadingAddons] = useState(false);
  const [activatingAddonId, setActivatingAddonId] = useState<number | null>(null);
  const [driveStatus, setDriveStatus] = useState<PartnerDriveStatus>({
    connected: false,
    connected_at: null,
    google_email: null,
  });
  const [isConnectingDrive, setIsConnectingDrive] = useState(false);

  // Autosave tracking (NEVER block preview rendering!)
  const [isHydratingSavedState, setIsHydratingSavedState] = useState(false);
  const [autosaveStatus, setAutosaveStatus] = useState<AutosaveStatus>("idle");
  const [lastSavedAt, setLastSavedAt] = useState<string>("");
  const [dirtyCounter, setDirtyCounter] = useState(0);

  // Proportional scaling refs
  const canvasHostRef = useRef<HTMLDivElement>(null);
  const [canvasScale, setCanvasScale] = useState(0.75);
  const modalHostRef = useRef<HTMLDivElement>(null);
  const [modalScale, setModalScale] = useState(0.8);

  const inspectorScrollRef = useRef<HTMLDivElement>(null);
  const leftSidebarScrollRef = useRef<HTMLDivElement>(null);
  const directPhotoInputRef = useRef<HTMLInputElement>(null);
  const pendingDirectPhotoSlotRef = useRef<string | null>(null);
  const lastLoadedTemplateIdRef = useRef<number>(detail.id);
  const hydratedInvIdRef = useRef<string | null>(null);
  const backendIdRef = useRef<number | null>(
    editInvitationId && /^\d+$/.test(editInvitationId)
      ? Number(editInvitationId)
      : null
  );
  const ensureInFlightRef = useRef<Promise<number | null> | null>(null);
  const autosaveTimerRef = useRef<number | null>(null);
  const latestPayloadRef = useRef<{
    title: string;
    builderState: InvitationBuilderStatePayload;
  }>({
    title: projectTitle,
    builderState: {
      simulation_data: simulationData,
      photo_overrides: photoOverrides,
      map_overrides: mapOverrides,
      audio_url:
        designerTemplate.audioUrl ||
        designerTemplate.backgroundMusic?.url ||
        undefined,
      addons: addonsState,
    },
  });

  const hasLiveAuth = useCallback(() => {
    if (isBackendAuthenticated) return true;
    const token = getStoredAuthToken();
    return Boolean(token && !isLegacyMockToken(token));
  }, [isBackendAuthenticated]);

  // Synchronous payload ref updater so saves & uploads NEVER use stale data
  const updateSimulationField = useCallback((slotKey: string, value: string) => {
    setSimulationData((prev) => {
      if (prev[slotKey] === value) return prev;
      const next = { ...prev, [slotKey]: value };
      latestPayloadRef.current = {
        ...latestPayloadRef.current,
        builderState: {
          ...latestPayloadRef.current.builderState,
          simulation_data: next,
        },
      };
      return next;
    });
  }, []);

  const updatePhotoSlot = useCallback((slotKey: string, url: string | null) => {
    setPhotoOverrides((prev) => {
      const next = { ...prev };
      if (url) {
        next[slotKey] = url;
      } else {
        delete next[slotKey];
      }
      latestPayloadRef.current = {
        ...latestPayloadRef.current,
        builderState: {
          ...latestPayloadRef.current.builderState,
          photo_overrides: next,
        },
      };
      return next;
    });
  }, []);

  const updateMapSlot = useCallback((slotKey: string, url: string) => {
    setMapOverrides((prev) => {
      const next = { ...prev, [slotKey]: url };
      latestPayloadRef.current = {
        ...latestPayloadRef.current,
        builderState: {
          ...latestPayloadRef.current.builderState,
          map_overrides: next,
        },
      };
      return next;
    });
  }, []);

  const updateAddonsPatch = useCallback(
    (updater: (prev: InvitationAddonsState) => InvitationAddonsState) => {
      setAddonsState((prev) => {
        const next = updater(prev);
        latestPayloadRef.current = {
          ...latestPayloadRef.current,
          builderState: {
            ...latestPayloadRef.current.builderState,
            addons: next,
          },
        };
        return next;
      });
    },
    []
  );

  // Keep latest payload ref synced for title/audio changes too
  useEffect(() => {
    latestPayloadRef.current = {
      title: projectTitle,
      builderState: {
        simulation_data: simulationData,
        photo_overrides: photoOverrides,
        map_overrides: mapOverrides,
        audio_url:
          designerTemplate.audioUrl ||
          designerTemplate.backgroundMusic?.url ||
          undefined,
        addons: addonsState,
      },
    };
  }, [
    projectTitle,
    simulationData,
    photoOverrides,
    mapOverrides,
    addonsState,
    designerTemplate.audioUrl,
    designerTemplate.backgroundMusic?.url,
  ]);

  const markDirty = useCallback(() => {
    setDirtyCounter((c) => c + 1);
  }, []);

  // Proportional scaling for main canvas (NEVER squishes/gepeng!)
  useEffect(() => {
    const el = canvasHostRef.current;
    if (!el) return;

    const recalc = () => {
      const spec = VIEWPORT_SPECS[viewportDevice];
      const availW = Math.max(200, el.clientWidth - 32);
      const availH = Math.max(240, el.clientHeight - 44);
      const totalW = spec.width + spec.framePad;
      const totalH = spec.height + spec.framePad + (viewportDevice === "desktop" ? 28 : 0);
      const next = Math.min(1, availW / totalW, availH / totalH);
      setCanvasScale(Math.max(0.28, Number(next.toFixed(4))));
    };

    recalc();
    const ro = new ResizeObserver(recalc);
    ro.observe(el);
    window.addEventListener("resize", recalc);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", recalc);
    };
  }, [viewportDevice, mobilePanel]);

  // Proportional scaling for Preview Modal
  useEffect(() => {
    if (!isPreviewModalOpen) return;
    const el = modalHostRef.current;
    if (!el) return;

    const recalc = () => {
      const spec = VIEWPORT_SPECS[previewModalDevice];
      const availW = Math.max(220, el.clientWidth - 24);
      const availH = Math.max(260, el.clientHeight - 24);
      const totalW = spec.width + spec.framePad;
      const totalH =
        spec.height + spec.framePad + (previewModalDevice === "desktop" ? 28 : 0);
      const next = Math.min(1, availW / totalW, availH / totalH);
      setModalScale(Math.max(0.28, Number(next.toFixed(4))));
    };

    recalc();
    const ro = new ResizeObserver(recalc);
    ro.observe(el);
    window.addEventListener("resize", recalc);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", recalc);
    };
  }, [isPreviewModalOpen, previewModalDevice]);

  // Load Add-ons catalog & Partner Google Drive status once
  useEffect(() => {
    let active = true;
    setIsLoadingAddons(true);
    getAddonsApi()
      .then((list) => {
        if (!active) return;
        setCatalogAddons(list.filter((a) => a.status !== "inactive"));
      })
      .catch(() => {
        if (!active) return;
        setCatalogAddons([]);
      })
      .finally(() => {
        if (active) setIsLoadingAddons(false);
      });

    if (hasLiveAuth()) {
      getPartnerDriveStatusApi()
        .then((statusRes) => {
          if (active) setDriveStatus(statusRes);
        })
        .catch(() => {});
    }

    return () => {
      active = false;
    };
  }, [hasLiveAuth]);

  // Hydrate saved state cleanly (React StrictMode safe & NEVER wipes newly-created local draft!)
  useEffect(() => {
    // Only reset defaults if switching to a completely different template ID
    if (lastLoadedTemplateIdRef.current !== detail.id) {
      lastLoadedTemplateIdRef.current = detail.id;
      hydratedInvIdRef.current = null;
      setSimulationData(
        buildBaselineSimulationData(textSlots, designerTemplate.defaultSimulationData)
      );
      setPhotoOverrides({ ...(designerTemplate.photoOverrides || {}) });
      setMapOverrides({ ...(designerTemplate.mapOverrides || {}) });
      setProjectTitle(detail.name || "Undangan Baru");
      setStatus("Draft");
      setInvitationSlug("");
      setActiveSectionKey(sectionGroups[0]?.key || "cover");
    }

    if (!editInvitationId) {
      setIsHydratingSavedState(false);
      return;
    }

    // If this editInvitationId was just created by us via autosave/Save Draft, do NOT re-hydrate or wipe edits!
    if (
      hydratedInvIdRef.current === editInvitationId ||
      (backendIdRef.current && String(backendIdRef.current) === editInvitationId && dirtyCounter > 0)
    ) {
      setIsHydratingSavedState(false);
      return;
    }

    let cancelled = false;
    const numericEditId = /^\d+$/.test(editInvitationId)
      ? Number(editInvitationId)
      : null;

    backendIdRef.current = numericEditId;
    setInvitationId(editInvitationId);

    const baseSim = buildBaselineSimulationData(
      textSlots,
      designerTemplate.defaultSimulationData
    );
    const basePhotos = { ...(designerTemplate.photoOverrides || {}) };
    const baseMaps = { ...(designerTemplate.mapOverrides || {}) };

    async function hydrate() {
      setIsHydratingSavedState(true);
      let hydratedFromBackend = false;

      if (numericEditId && hasLiveAuth()) {
        try {
          const remote = await getInvitationBuilderStateApi(numericEditId);
          if (cancelled) return;
          hydratedFromBackend = true;
          hydratedInvIdRef.current = editInvitationId || null;

          if (remote.title) setProjectTitle(remote.title);
          if (remote.slug) setInvitationSlug(remote.slug);
          setStatus(remote.status === "published" ? "Published" : "Draft");
          setVideoGreetingEntitled(Boolean(remote.video_greeting_active));

          const bs = remote.builder_state || {};
          const mergedSim =
            bs.simulation_data && typeof bs.simulation_data === "object"
              ? {
                  ...baseSim,
                  ...sanitizeSavedSimulationData(bs.simulation_data, textSlots),
                }
              : baseSim;

          const resolvedPhotos: Record<string, string> = { ...basePhotos };
          if (bs.photo_overrides && typeof bs.photo_overrides === "object") {
            Object.entries(bs.photo_overrides).forEach(([k, v]) => {
              if (typeof v === "string" && v.trim()) {
                resolvedPhotos[k] =
                  v.startsWith("data:") || v.startsWith("http")
                    ? v
                    : resolveBackendAssetUrl(v);
              }
            });
          }

          const mergedMaps =
            bs.map_overrides && typeof bs.map_overrides === "object"
              ? { ...baseMaps, ...bs.map_overrides }
              : baseMaps;

          setSimulationData(mergedSim);
          setPhotoOverrides(resolvedPhotos);
          setMapOverrides(mergedMaps);

          if (bs.addons && typeof bs.addons === "object") {
            setAddonsState((prev) => ({
              ...prev,
              ...bs.addons,
              video_greeting_preview:
                bs.addons?.video_greeting_preview ??
                Boolean(remote.video_greeting_active),
            }));
          } else if (remote.video_greeting_active) {
            setAddonsState((prev) => ({
              ...prev,
              video_greeting_preview: true,
            }));
          }
        } catch (err) {
          console.warn("Failed to hydrate builder state from backend:", err);
        }
      }

      if (!hydratedFromBackend && !cancelled) {
        try {
          const raw = localStorage.getItem(
            `inviteu_builder_draft_${editInvitationId}`
          );
          if (raw) {
            const parsed = JSON.parse(raw);
            if (parsed && typeof parsed === "object") {
              hydratedInvIdRef.current = editInvitationId || null;
              if (typeof parsed.projectTitle === "string" && parsed.projectTitle.trim()) {
                setProjectTitle(parsed.projectTitle);
              }
              if (parsed.simulationData && typeof parsed.simulationData === "object") {
                setSimulationData({
                  ...baseSim,
                  ...sanitizeSavedSimulationData(parsed.simulationData, textSlots),
                });
              }
              if (parsed.photoOverrides && typeof parsed.photoOverrides === "object") {
                setPhotoOverrides({ ...basePhotos, ...parsed.photoOverrides });
              }
              if (parsed.mapOverrides && typeof parsed.mapOverrides === "object") {
                setMapOverrides({ ...baseMaps, ...parsed.mapOverrides });
              }
              if (parsed.addonsState && typeof parsed.addonsState === "object") {
                setAddonsState((prev) => ({ ...prev, ...parsed.addonsState }));
              }
            }
          }
        } catch {
          // ignore
        }
      }

      if (!cancelled) {
        setIsHydratingSavedState(false);
      }
    }

    void hydrate();

    return () => {
      cancelled = true;
      setIsHydratingSavedState(false);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [detail.id, editInvitationId, hasLiveAuth]);

  // Update URL quietly once an invitation ID is assigned so page refresh keeps the same invitation
  const syncBrowserUrlWithId = useCallback(
    (newId: string) => {
      if (typeof window === "undefined") return;
      try {
        const url = new URL(window.location.href);
        if (url.searchParams.get("id") !== newId) {
          url.searchParams.set("id", newId);
          url.searchParams.set("theme", detail.slug);
          url.searchParams.set("templateId", String(detail.id));
          window.history.replaceState({}, "", url.toString());
        }
      } catch {
        // ignore
      }
    },
    [detail.id, detail.slug]
  );

  // Ensure a real PostgreSQL invitation exists (single-flight to prevent duplicate creates!)
  const ensureBackendInvitation = useCallback(async (): Promise<number | null> => {
    if (!hasLiveAuth()) return null;
    if (backendIdRef.current && backendIdRef.current > 0) {
      return backendIdRef.current;
    }
    if (ensureInFlightRef.current) {
      return ensureInFlightRef.current;
    }

    const promise = (async () => {
      const cleanTitle =
        latestPayloadRef.current.title.trim() || detail.name || "Undangan Baru";
      const meta = extractEventMetadata(
        latestPayloadRef.current.builderState.simulation_data || {},
        textSlots
      );

      const created = await createInvitationApi({
        title: cleanTitle,
        template_id: detail.id,
        event: {
          name: cleanTitle,
          date: parseToIsoDate(meta.eventDate),
          start_time: normalizeTimeHHMM(meta.eventTime),
          location: meta.eventVenue || "Indonesia",
        },
      });

      backendIdRef.current = created.id;
      const strId = String(created.id);
      hydratedInvIdRef.current = strId;
      setInvitationId(strId);
      setInvitationSlug(created.slug);
      syncBrowserUrlWithId(strId);
      return created.id;
    })();

    ensureInFlightRef.current = promise;
    try {
      return await promise;
    } finally {
      ensureInFlightRef.current = null;
    }
  }, [hasLiveAuth, detail.id, detail.name, textSlots, syncBrowserUrlWithId]);

  // Persist current builder state to PostgreSQL + localStorage
  const persistBuilderState = useCallback(
    async (options?: {
      silent?: boolean;
      targetStatus?: "Draft" | "Published";
    }): Promise<{ id: string; slug: string } | null> => {
      const cleanTitle =
        latestPayloadRef.current.title.trim() || detail.name || "Undangan Baru";
      const builderPayload = latestPayloadRef.current.builderState;
      const meta = extractEventMetadata(
        builderPayload.simulation_data || {},
        textSlots
      );
      const tierNum = detail.tier ?? 1;
      const templateTier: "basic" | "medium" | "pro" =
        tierNum === 3 ? "pro" : tierNum === 2 ? "medium" : "basic";

      setAutosaveStatus("saving");

      try {
        if (hasLiveAuth()) {
          const numericId = await ensureBackendInvitation();
          if (numericId && numericId > 0) {
            const savedRes = await saveInvitationBuilderStateApi(numericId, {
              title: cleanTitle,
              builder_state: builderPayload,
            });

            // Keep event metadata synced while draft
            if (savedRes.status === "draft") {
              try {
                await updateInvitationApi(numericId, {
                  title: cleanTitle,
                  event: {
                    name: cleanTitle,
                    date: parseToIsoDate(meta.eventDate),
                    start_time: normalizeTimeHHMM(meta.eventTime),
                    location: meta.eventVenue || "Indonesia",
                  },
                });
              } catch {
                // ignore non-critical event patch error
              }
            }

            const strId = String(numericId);
            const finalSlug = savedRes.slug || invitationSlug || slugifyTitle(cleanTitle);
            setInvitationId(strId);
            setInvitationSlug(finalSlug);
            syncBrowserUrlWithId(strId);

            // Mirror to localStorage for instant offline fallback
            try {
              localStorage.setItem(
                `inviteu_builder_draft_${strId}`,
                JSON.stringify({
                  kind: "db-template",
                  templateId: detail.id,
                  templateSlug: detail.slug,
                  projectTitle: cleanTitle,
                  simulationData: builderPayload.simulation_data,
                  photoOverrides: builderPayload.photo_overrides,
                  mapOverrides: builderPayload.map_overrides,
                  addonsState: builderPayload.addons,
                  updatedAt: Date.now(),
                })
              );
            } catch {
              // ignore storage quota overflow
            }

            setAutosaveStatus("saved");
            setLastSavedAt(
              new Date().toLocaleTimeString("id-ID", {
                hour: "2-digit",
                minute: "2-digit",
              })
            );

            if (!options?.silent) {
              void refreshPartnerData();
            }

            return { id: strId, slug: finalSlug };
          }
        }

        // Offline / unauthenticated fallback
        const saved = upsertInvitation({
          id: invitationId || undefined,
          title: cleanTitle,
          slug: invitationSlug || slugifyTitle(cleanTitle),
          template: detail.name,
          templateSlug: detail.slug,
          backendTemplateId: detail.id,
          templateTier,
          cover:
            designerTemplate.thumbnail || "/templates/wedding/couple-main.jpg",
          eventDate: meta.eventDate,
          eventTime: meta.eventTime,
          eventVenue: meta.eventVenue,
          status: options?.targetStatus || status,
        });

        setInvitationId(saved.id);
        setInvitationSlug(saved.slug || slugifyTitle(cleanTitle));
        syncBrowserUrlWithId(saved.id);

        try {
          localStorage.setItem(
            `inviteu_builder_draft_${saved.id}`,
            JSON.stringify({
              kind: "db-template",
              templateId: detail.id,
              templateSlug: detail.slug,
              projectTitle: cleanTitle,
              simulationData: builderPayload.simulation_data,
              photoOverrides: builderPayload.photo_overrides,
              mapOverrides: builderPayload.map_overrides,
              addonsState: builderPayload.addons,
              updatedAt: Date.now(),
            })
          );
        } catch {
          // ignore
        }

        setAutosaveStatus("saved");
        setLastSavedAt(
          new Date().toLocaleTimeString("id-ID", {
            hour: "2-digit",
            minute: "2-digit",
          })
        );
        return { id: saved.id, slug: saved.slug || slugifyTitle(cleanTitle) };
      } catch (err) {
        console.warn("Autosave / persist failed:", err);
        setAutosaveStatus("error");
        if (!options?.silent) {
          showAppToast({
            title: isEn ? "Failed to save changes" : "Gagal menyimpan perubahan",
            subtitle: err instanceof Error ? err.message : undefined,
            variant: "danger",
          });
        }
        return null;
      }
    },
    [
      detail,
      textSlots,
      hasLiveAuth,
      ensureBackendInvitation,
      invitationSlug,
      syncBrowserUrlWithId,
      refreshPartnerData,
      upsertInvitation,
      invitationId,
      designerTemplate.thumbnail,
      status,
      isEn,
    ]
  );

  // Debounced Autosave (1.5s after user stops editing)
  useEffect(() => {
    if (dirtyCounter === 0 || isHydratingSavedState) return;
    if (autosaveTimerRef.current) {
      window.clearTimeout(autosaveTimerRef.current);
    }
    setAutosaveStatus("saving");
    autosaveTimerRef.current = window.setTimeout(() => {
      void persistBuilderState({ silent: true });
    }, 1000);

    return () => {
      if (autosaveTimerRef.current) {
        window.clearTimeout(autosaveTimerRef.current);
      }
    };
  }, [dirtyCounter, isHydratingSavedState, persistBuilderState]);

  const activeSection = useMemo(
    () =>
      sectionGroups.find((g) => g.key === activeSectionKey) || sectionGroups[0],
    [sectionGroups, activeSectionKey]
  );

  const heroCoverImage = useMemo(() => {
    return (
      photoOverrides.photo_1 ||
      photoSlots[0]?.currentSrc ||
      Object.values(photoOverrides).find(
        (v) => typeof v === "string" && v.trim().length > 0
      ) ||
      designerTemplate.thumbnail ||
      ""
    );
  }, [photoOverrides, photoSlots, designerTemplate.thumbnail]);

  const effectiveAudioUrl = useMemo(
    () =>
      (
        designerTemplate.audioUrl ||
        designerTemplate.backgroundMusic?.url ||
        ""
      ).trim(),
    [designerTemplate]
  );

  const previewTemplate = useMemo(() => {
    if (isElementorTemplate) return designerTemplate;
    const updatedSections = (designerTemplate.sections || []).map(
      (sec: any, idx: number) => {
        const prefix = `${sec.id || idx}::`;
        let changed = false;
        const nextSettings = { ...(sec.settings || {}) };
        const nextData = { ...(sec.data || {}) };
        Object.entries(simulationData).forEach(([key, val]) => {
          if (key.startsWith(prefix)) {
            const prop = key.slice(prefix.length);
            if (sec.settings && prop in sec.settings) {
              nextSettings[prop] = val;
              changed = true;
            }
            if (sec.data && prop in sec.data) {
              nextData[prop] = val;
              changed = true;
            }
          }
        });
        if (!changed) return sec;
        return {
          ...sec,
          ...(sec.settings ? { settings: nextSettings } : {}),
          ...(sec.data ? { data: nextData } : {}),
        };
      }
    );
    return {
      ...designerTemplate,
      sections: updatedSections,
    };
  }, [designerTemplate, isElementorTemplate, simulationData]);

  const effectiveVideoGreetingMode: "disabled" | "watermark" | "active" =
    videoGreetingEntitled
      ? addonsState.video_greeting_preview === false
        ? "disabled"
        : "active"
      : addonsState.video_greeting_preview
      ? "watermark"
      : "disabled";

  const triggerPreviewFocus = useCallback(
    (slotKey: string, slotType: "text" | "photo" | "map") => {
      setSelectedSlotKey(slotKey);
      setFocusSlotRequest({ slotKey, slotType, nonce: Date.now() });
    },
    []
  );

  // Respect template editable rules from DB schema (sec.is_editable === false or field.is_editable === false)
  const { lockedSectionKeys, lockedSlotKeys } = useMemo(() => {
    const lockedSecs = new Set<string>();
    const lockedKeys = new Set<string>();

    (detail.sections || []).forEach((sec) => {
      const secType = String(sec.type || sec.name || "").toLowerCase();
      let normalizedSec = secType;
      if (secType.includes("cover") || secType.includes("hero") || secType.includes("sampul")) normalizedSec = "cover";
      else if (secType.includes("couple") || secType.includes("mempelai")) normalizedSec = "couple";
      else if (secType.includes("event") || secType.includes("acara")) normalizedSec = "event";
      else if (secType.includes("countdown") || secType.includes("hitung")) normalizedSec = "countdown";
      else if (secType.includes("story") || secType.includes("kisah")) normalizedSec = "story";
      else if (secType.includes("galeri") || secType.includes("gallery")) normalizedSec = "gallery";
      else if (secType.includes("rsvp") || secType.includes("ucapan")) normalizedSec = "rsvp";
      else if (secType.includes("gift") || secType.includes("hadiah")) normalizedSec = "gift";
      else if (secType.includes("closing") || secType.includes("penutup")) normalizedSec = "closing";

      if (sec.is_editable === false) {
        lockedSecs.add(normalizedSec);
      }

      (sec.fields || []).forEach((f) => {
        if (f.is_editable === false && f.field_key) {
          lockedKeys.add(f.field_key);
        }
      });
    });

    // Any slot inside a non-editable section is also locked
    if (lockedSecs.size > 0) {
      textSlots.forEach((t) => {
        if (lockedSecs.has(t.sectionContext)) lockedKeys.add(t.slotKey);
      });
      photoSlots.forEach((p) => {
        if (lockedSecs.has(p.sectionContext)) lockedKeys.add(p.slotKey);
      });
      mapSlots.forEach((m) => {
        if (lockedSecs.has(m.sectionContext)) lockedKeys.add(m.slotKey);
      });
    }

    return {
      lockedSectionKeys: lockedSecs,
      lockedSlotKeys: Array.from(lockedKeys),
    };
  }, [detail.sections, textSlots, photoSlots, mapSlots]);

  const lockedSlotKeySet = useMemo(() => new Set(lockedSlotKeys), [lockedSlotKeys]);

  // Rollback ONLY the currently active section back to the original template baseline
  const handleConfirmRollbackSection = useCallback(() => {
    if (!activeSection) {
      setShowRollbackSectionModal(false);
      return;
    }

    const baseSim = buildBaselineSimulationData(
      textSlots,
      designerTemplate.defaultSimulationData
    );
    const basePhotos = designerTemplate.photoOverrides || {};
    const baseMaps = designerTemplate.mapOverrides || {};

    setSimulationData((prev) => {
      const next = { ...prev };
      activeSection.texts.forEach((slot) => {
        if (lockedSlotKeySet.has(slot.slotKey)) return;
        next[slot.slotKey] =
          baseSim[slot.slotKey] !== undefined
            ? baseSim[slot.slotKey]
            : slot.defaultValue;
      });
      latestPayloadRef.current = {
        ...latestPayloadRef.current,
        builderState: {
          ...latestPayloadRef.current.builderState,
          simulation_data: next,
        },
      };
      return next;
    });

    setPhotoOverrides((prev) => {
      const next = { ...prev };
      activeSection.photos.forEach((slot) => {
        if (lockedSlotKeySet.has(slot.slotKey)) return;
        if (basePhotos[slot.slotKey]) {
          next[slot.slotKey] = basePhotos[slot.slotKey];
        } else {
          delete next[slot.slotKey];
        }
      });
      latestPayloadRef.current = {
        ...latestPayloadRef.current,
        builderState: {
          ...latestPayloadRef.current.builderState,
          photo_overrides: next,
        },
      };
      return next;
    });

    setMapOverrides((prev) => {
      const next = { ...prev };
      activeSection.maps.forEach((slot) => {
        if (lockedSlotKeySet.has(slot.slotKey)) return;
        if (baseMaps[slot.slotKey] !== undefined) {
          next[slot.slotKey] = baseMaps[slot.slotKey];
        } else {
          next[slot.slotKey] = slot.defaultUrl;
        }
      });
      latestPayloadRef.current = {
        ...latestPayloadRef.current,
        builderState: {
          ...latestPayloadRef.current.builderState,
          map_overrides: next,
        },
      };
      return next;
    });

    setShowRollbackSectionModal(false);
    markDirty();
    showAppToast({
      title: `Bagian "${activeSection.label}" dikembalikan`,
      subtitle: "Konten bagian ini telah dikembalikan ke bawaan awal template.",
      variant: "success",
    });
  }, [activeSection, designerTemplate, lockedSlotKeySet, markDirty]);

  // Bidirectional click synchronization: Preview click -> left sidebar + right inspector auto-switch & scroll!
  const handleSelectSlotFromPreview = useCallback(
    (slotKey: string, slotType?: "text" | "photo" | "map") => {
      setSidebarMode("content");
      let matchedSlotKey = slotKey;
      let targetSection: string | null = null;

      if (slotType === "photo") {
        const found = photoSlots.find(
          (p) => p.slotKey === slotKey || p.originalFieldKey === slotKey
        );
        if (found) {
          matchedSlotKey = found.slotKey;
          targetSection = found.sectionContext;
        }
      } else if (slotType === "map") {
        const found = mapSlots.find(
          (m) => m.slotKey === slotKey || m.originalFieldKey === slotKey
        );
        if (found) {
          matchedSlotKey = found.slotKey;
          targetSection = found.sectionContext;
        }
      } else {
        const foundText = textSlots.find(
          (t) => t.slotKey === slotKey || t.originalFieldKey === slotKey
        );
        if (foundText) {
          matchedSlotKey = foundText.slotKey;
          targetSection = foundText.sectionContext;
        } else {
          const foundPhoto = photoSlots.find(
            (p) => p.slotKey === slotKey || p.originalFieldKey === slotKey
          );
          if (foundPhoto) {
            matchedSlotKey = foundPhoto.slotKey;
            targetSection = foundPhoto.sectionContext;
          } else {
            const foundMap = mapSlots.find(
              (m) => m.slotKey === slotKey || m.originalFieldKey === slotKey
            );
            if (foundMap) {
              matchedSlotKey = foundMap.slotKey;
              targetSection = foundMap.sectionContext;
            }
          }
        }
      }

      setSelectedSlotKey(matchedSlotKey);
      if (targetSection) {
        setActiveSectionKey(targetSection);
        requestAnimationFrame(() => {
          const leftContainer = leftSidebarScrollRef.current;
          if (!leftContainer) return;
          const sidebarBtn = leftContainer.querySelector<HTMLElement>(
            `[data-sidebar-section="${CSS.escape(targetSection)}"]`
          );
          if (sidebarBtn) {
            sidebarBtn.scrollIntoView({ behavior: "smooth", block: "nearest" });
          }
        });
      }

      if (typeof window !== "undefined" && window.innerWidth < 1024) {
        setMobilePanel("inspector");
      }

      const scrollToInspectorField = () => {
        const container = inspectorScrollRef.current;
        if (!container) return;
        const targetEl = container.querySelector<HTMLElement>(
          `[data-inspector-slot="${CSS.escape(matchedSlotKey)}"]`
        );
        if (targetEl) {
          targetEl.scrollIntoView({ behavior: "smooth", block: "center" });
        }
      };

      requestAnimationFrame(() => {
        scrollToInspectorField();
        window.setTimeout(scrollToInspectorField, 90);
      });
    },
    [textSlots, photoSlots, mapSlots]
  );

  // Canva-style direct click on any photo in template -> opens file picker immediately (unless locked)!
  const handleDirectPhotoPickFromPreview = useCallback(
    (slotKey: string) => {
      const matched = photoSlots.find(
        (p) => p.slotKey === slotKey || p.originalFieldKey === slotKey
      );
      const canonicalKey = matched?.slotKey || slotKey;
      handleSelectSlotFromPreview(canonicalKey, "photo");
      if (lockedSlotKeySet.has(canonicalKey)) {
        return;
      }
      pendingDirectPhotoSlotRef.current = canonicalKey;
      directPhotoInputRef.current?.click();
    },
    [photoSlots, handleSelectSlotFromPreview, lockedSlotKeySet]
  );

  // Double-click direct inline edit in iframe -> sync immediately to right inspector & trigger autosave!
  const handleFieldUpdateFromPreview = useCallback(
    (fieldKey: string, value: string) => {
      const matched = textSlots.find(
        (t) => t.slotKey === fieldKey || t.originalFieldKey === fieldKey
      );
      const canonicalKey = matched?.slotKey || fieldKey;
      if (lockedSlotKeySet.has(canonicalKey)) return;
      updateSimulationField(canonicalKey, value);
      markDirty();
    },
    [textSlots, updateSimulationField, markDirty, lockedSlotKeySet]
  );

  const handlePhotoUpload = async (slotKey: string, file: File | null) => {
    if (!file) return;
    setUploadingSlotKey(slotKey);
    try {
      // 1. Instant real-time preview update via local data URL
      const localPreviewUrl = await compressImageToDataUrl(file);
      updatePhotoSlot(slotKey, localPreviewUrl);
      triggerPreviewFocus(slotKey, "photo");

      // 2. Upload permanently to backend local-media storage if authenticated
      if (hasLiveAuth()) {
        try {
          const numericInvId = await ensureBackendInvitation();
          if (numericInvId && numericInvId > 0) {
            const uploaded = await uploadInvitationLocalMediaApi(
              numericInvId,
              file,
              slotKey,
              "photo"
            );
            const rawFinalUrl = resolveBackendAssetUrl(uploaded.url);
            const finalUrl = rawFinalUrl
              ? `${rawFinalUrl}${rawFinalUrl.includes("?") ? "&" : "?"}v=${Date.now()}`
              : localPreviewUrl;
            updatePhotoSlot(slotKey, finalUrl);
          }
        } catch (uploadErr) {
          console.warn(
            "Backend photo upload fallback to compressed data URL:",
            uploadErr
          );
        }
      }

      // Immediately persist photo override to PostgreSQL so refresh keeps it
      await persistBuilderState({ silent: true });
      showAppToast({
        title: isEn ? "Photo updated" : "Foto berhasil diperbarui",
        subtitle: file.name,
        variant: "success",
      });
    } catch (err) {
      showAppToast({
        title: isEn ? "Failed to upload photo" : "Gagal mengunggah foto",
        subtitle: err instanceof Error ? err.message : undefined,
        variant: "danger",
      });
    } finally {
      setUploadingSlotKey(null);
    }
  };

  const handleResetPhoto = (slotKey: string) => {
    updatePhotoSlot(slotKey, null);
    triggerPreviewFocus(slotKey, "photo");
    markDirty();
  };

  const handleSaveDraft = async () => {
    if (autosaveTimerRef.current) {
      window.clearTimeout(autosaveTimerRef.current);
    }
    const res = await persistBuilderState({ silent: false, targetStatus: "Draft" });
    if (res) {
      setStatus("Draft");
      showAppToast({
        title: isEn ? "Draft saved" : "Draft tersimpan ke database",
        subtitle: isEn
          ? "Your changes are safe. Quota has not been deducted."
          : "Semua perubahan teks, foto, dan pengaturan aman tersimpan.",
        variant: "success",
      });
    }
  };

  const handleOpenPublish = async () => {
    if (status === "Published") {
      if (autosaveTimerRef.current) {
        window.clearTimeout(autosaveTimerRef.current);
      }
      const res = await persistBuilderState({
        silent: false,
        targetStatus: "Published",
      });
      if (res) {
        showAppToast({
          title: isEn ? "Changes saved" : "Perubahan berhasil disimpan",
          subtitle: isEn
            ? "Published invitation updated immediately without deducting quota."
            : "Perubahan langsung aktif di link publik tanpa memotong kuota.",
          variant: "success",
        });
      }
      return;
    }
    setPublishChecked(false);
    setShowPublishModal(true);
  };

  const handleConfirmPublish = async () => {
    setIsPublishing(true);
    if (autosaveTimerRef.current) {
      window.clearTimeout(autosaveTimerRef.current);
    }

    try {
      // 1. Save full content + metadata to PostgreSQL first!
      const saved = await persistBuilderState({
        silent: true,
        targetStatus: "Draft",
      });

      if (!saved) {
        setIsPublishing(false);
        return;
      }

      let finalId = saved.id;
      let finalSlug = saved.slug;

      // 2. Call real backend publish endpoint & await exact published slug + id
      if (hasLiveAuth() && /^\d+$/.test(saved.id)) {
        const pubRes = await publishInvitationApi(Number(saved.id));
        finalId = String(pubRes.invitation.id);
        finalSlug = pubRes.invitation.slug;
        setInvitationId(finalId);
        setInvitationSlug(finalSlug);
        syncBrowserUrlWithId(finalId);
        await refreshPartnerData();
      } else {
        const localSaved = await persistBuilderState({
          silent: true,
          targetStatus: "Published",
        });
        if (localSaved) {
          finalId = localSaved.id;
          finalSlug = localSaved.slug;
        }
      }

      setStatus("Published");
      setShowPublishModal(false);
      setPublishChecked(false);
      setPublishedSuccessInfo({
        id: finalId,
        slug: finalSlug,
        title: projectTitle.trim() || detail.name,
      });

      showAppToast({
        title: isEn ? "Invitation published!" : "Undangan berhasil dipublish!",
        subtitle: `${getAppOrigin()}/inv/${finalSlug}`,
        variant: "success",
      });
    } catch (err) {
      showAppToast({
        title: isEn ? "Publish failed" : "Gagal mempublikasikan undangan",
        subtitle: err instanceof Error ? err.message : undefined,
        variant: "danger",
      });
    } finally {
      setIsPublishing(false);
    }
  };

  const handleActivateAddon = async (addon: BackendAddon) => {
    setActivatingAddonId(addon.id);
    try {
      // Ensure invitation exists in DB first so addon order attaches to this exact invitation
      const saved = await persistBuilderState({ silent: true });
      if (!saved) {
        throw new Error("Simpan draft undangan terlebih dahulu sebelum mengaktifkan add-on.");
      }

      if (hasLiveAuth() && /^\d+$/.test(saved.id)) {
        const session = await startAddonCheckoutOrder(
          saved.id,
          addon.id > 0 ? addon.id : undefined
        );
        const snapObj =
          typeof window !== "undefined"
            ? (window as unknown as {
                snap?: {
                  pay: (
                    token: string,
                    callbacks: {
                      onSuccess?: () => void;
                      onPending?: () => void;
                      onError?: () => void;
                    }
                  ) => void;
                };
              }).snap
            : undefined;

        if (snapObj && typeof snapObj.pay === "function" && session.snapToken) {
          snapObj.pay(session.snapToken, {
            onSuccess: async () => {
              await verifyOrderPayment(session.orderId);
              setVideoGreetingEntitled(true);
              setAddonsState((prev) => ({
                ...prev,
                video_greeting_preview: true,
                enabled_addon_slugs: Array.from(
                  new Set([...(prev.enabled_addon_slugs || []), addon.slug])
                ),
              }));
              markDirty();
              showAppToast({
                title: "Add-on berhasil diaktifkan!",
                subtitle: `${addon.name} aktif di undangan ini.`,
                variant: "success",
              });
            },
            onPending: () => {
              showAppToast({
                title: "Menunggu pembayaran add-on",
                subtitle: `Selesaikan Invoice ${session.invoiceNumber} di menu Invoice.`,
                variant: "info",
              });
            },
            onError: () => {
              showAppToast({
                title: "Pembayaran add-on gagal",
                subtitle: "Silakan coba lagi.",
                variant: "warning",
              });
            },
          });
        } else if (session.checkoutUrl) {
          window.open(session.checkoutUrl, "_blank", "noopener,noreferrer");
        }
      } else {
        activateVideoGreeting(saved.id, "QRIS");
        setVideoGreetingEntitled(true);
        setAddonsState((prev) => ({
          ...prev,
          video_greeting_preview: true,
          enabled_addon_slugs: Array.from(
            new Set([...(prev.enabled_addon_slugs || []), addon.slug])
          ),
        }));
        markDirty();
        showAppToast({
          title: "Add-on diaktifkan",
          subtitle: addon.name,
          variant: "success",
        });
      }
    } catch (err) {
      showAppToast({
        title: "Gagal mengaktifkan add-on",
        subtitle: err instanceof Error ? err.message : undefined,
        variant: "warning",
      });
    } finally {
      setActivatingAddonId(null);
    }
  };

  const handleConnectGoogleDrive = async () => {
    setIsConnectingDrive(true);
    try {
      const { auth_url } = await connectPartnerDriveApi();
      window.open(auth_url, "_blank", "noopener,noreferrer");
      showAppToast({
        title: "Halaman otorisasi Google Drive dibuka",
        subtitle: "Selesaikan izin Google Drive, lalu klik Muat Ulang Status.",
        variant: "info",
      });
    } catch (err) {
      showAppToast({
        title: "Gagal menghubungkan Google Drive",
        subtitle:
          err instanceof Error
            ? err.message
            : "Pastikan add-on Video Greeting & Voice Note sudah aktif pada undangan.",
        variant: "warning",
      });
    } finally {
      setIsConnectingDrive(false);
    }
  };

  const handleDisconnectGoogleDrive = async () => {
    setIsConnectingDrive(true);
    try {
      await disconnectPartnerDriveApi();
      setDriveStatus({
        connected: false,
        connected_at: null,
        google_email: null,
      });
      showAppToast({
        title: "Google Drive diputuskan",
        variant: "info",
      });
    } catch (err) {
      showAppToast({
        title: "Gagal memutuskan Google Drive",
        subtitle: err instanceof Error ? err.message : undefined,
        variant: "warning",
      });
    } finally {
      setIsConnectingDrive(false);
    }
  };

  const displayAddons = useMemo<BackendAddon[]>(() => {
    const hasVideoGreeting = catalogAddons.some(
      (a) =>
        a.slug.toLowerCase() === "video-greeting" ||
        a.slug.toLowerCase().includes("video") ||
        a.name.toLowerCase().includes("video")
    );
    const defaultVideoVoiceAddon: BackendAddon = {
      id: 0,
      name: "Video Greeting & Voice Note",
      slug: "video-greeting",
      description:
        "Izinkan tamu merekam & mengirim ucapan video serta voice note (maks. 20 dtk). File tersimpan otomatis ke Google Drive Partner dengan metadata di PostgreSQL.",
      addon_type: "feature",
      price: "50000",
      billing_type: "one_time",
      status: "active",
      sort_order: 1,
    };

    const merged = hasVideoGreeting
      ? [...catalogAddons]
      : [defaultVideoVoiceAddon, ...catalogAddons];

    // Prioritize Video Greeting & Voice Note at the very top
    return merged.sort((a, b) => {
      const aIsVg = a.slug.toLowerCase().includes("video") ? 0 : 1;
      const bIsVg = b.slug.toLowerCase().includes("video") ? 0 : 1;
      if (aIsVg !== bIsVg) return aIsVg - bIsVg;
      return (a.sort_order ?? 99) - (b.sort_order ?? 99);
    });
  }, [catalogAddons]);

  const tierLabel = `Tier ${detail.tier ?? 1}`;
  const isAlreadyPublished = status === "Published";
  const hasQuotaForPublish = isAlreadyPublished || quotaBalance > 0;
  const currentPublicUrl = invitationSlug
    ? `${getAppOrigin()}/inv/${invitationSlug}`
    : "";

  const activeSpec = VIEWPORT_SPECS[viewportDevice];
  const modalSpec = VIEWPORT_SPECS[previewModalDevice];

  return (
    <div className="h-screen w-screen overflow-hidden flex flex-col bg-[#F6F1E9] text-[#24140B] select-none">
      <Script
        src="https://app.sandbox.midtrans.com/snap/snap.js"
        data-client-key={
          process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY ||
          "Mid-client-A0k6amF4q5uDNtlo"
        }
        strategy="afterInteractive"
      />
      {/* Hidden File Input for Canva-Style Direct Photo Click on Template */}
      <input
        ref={directPhotoInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0] || null;
          e.target.value = "";
          const targetSlot = pendingDirectPhotoSlotRef.current;
          pendingDirectPhotoSlotRef.current = null;
          if (file && targetSlot) {
            void handlePhotoUpload(targetSlot, file);
          }
        }}
      />

      {/* ================================================================= */}
      {/* 1. TOP BAR WITH RESPONSIVE VIEWPORT SWITCHER & AUTOSAVE INDICATOR */}
      {/* ================================================================= */}
      <header className="h-14 shrink-0 bg-[#2D1C15] text-white px-3 sm:px-5 flex items-center justify-between gap-2.5 border-b border-white/10 z-30">
        {/* Left: Back + Title + Status */}
        <div className="flex items-center gap-2 min-w-0">
          <Link
            href={invitationId ? "/invitations" : "/templates"}
            title={
              invitationId
                ? "Kembali ke My Invitations"
                : "Kembali ke Katalog Template"
            }
            className="w-8 h-8 rounded-md hover:bg-white/10 flex items-center justify-center text-white/80 hover:text-white transition-colors shrink-0"
          >
            <ChevronLeft size={18} />
          </Link>

          <div className="flex items-center gap-2 min-w-0">
            {isEditingTitle ? (
              <input
                type="text"
                autoFocus
                value={projectTitle}
                onChange={(e) => {
                  const v = e.target.value;
                  setProjectTitle(v);
                  latestPayloadRef.current.title = v;
                  markDirty();
                }}
                onBlur={() => setIsEditingTitle(false)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === "Escape") {
                    setIsEditingTitle(false);
                  }
                }}
                className="bg-white/10 border border-white/25 rounded px-2.5 py-1 text-sm font-semibold text-white focus:outline-none focus:border-[#F5A638] w-40 sm:w-56"
              />
            ) : (
              <button
                type="button"
                onClick={() => setIsEditingTitle(true)}
                className="flex items-center gap-1.5 text-left hover:text-[#F5A638] transition-colors min-w-0 cursor-pointer"
                title="Klik untuk ubah nama undangan"
              >
                <span className="text-sm font-bold truncate max-w-[140px] sm:max-w-[210px]">
                  {projectTitle}
                </span>
                <Pencil size={12} className="text-white/50 shrink-0" />
              </button>
            )}

            <span
              className={`hidden md:inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold shrink-0 ${
                status === "Published"
                  ? "bg-emerald-500/20 text-emerald-300 border border-emerald-400/30"
                  : "bg-white/10 text-[#F4D9B6] border border-white/15"
              }`}
            >
              {status}
            </span>
          </div>
        </div>

        {/* Center: Desktop / Tablet / Mobile Switcher */}
        <div className="hidden sm:flex items-center gap-1 bg-white/10 p-1 rounded-[6px] border border-white/10">
          {(
            [
              { key: "desktop", label: "Desktop", icon: Monitor },
              { key: "tablet", label: "Tablet", icon: Tablet },
              { key: "mobile", label: "Mobile", icon: Smartphone },
            ] as const
          ).map(({ key, label, icon: Icon }) => {
            const active = viewportDevice === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setViewportDevice(key)}
                title={VIEWPORT_SPECS[key].label}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[4px] text-[11px] font-semibold transition-colors cursor-pointer ${
                  active
                    ? "bg-[#F5A638] text-[#24140B] shadow-2xs"
                    : "text-white/75 hover:text-white hover:bg-white/10"
                }`}
              >
                <Icon size={13} />
                <span className="hidden xl:inline">{label}</span>
              </button>
            );
          })}
        </div>

        {/* Right: Autosave Status + Actions */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Subtle Autosave / Hydrate Pill */}
          <div className="hidden md:flex items-center gap-1.5 text-[11px] text-white/70 mr-1">
            {isHydratingSavedState ? (
              <>
                <Loader2 size={12} className="animate-spin text-[#F5A638]" />
                <span>Sinkronisasi...</span>
              </>
            ) : autosaveStatus === "saving" ? (
              <>
                <Loader2 size={12} className="animate-spin text-[#F5A638]" />
                <span>Menyimpan...</span>
              </>
            ) : autosaveStatus === "saved" ? (
              <>
                <Cloud size={12} className="text-emerald-400" />
                <span className="text-emerald-300">
                  Tersimpan{lastSavedAt ? ` ${lastSavedAt}` : ""}
                </span>
              </>
            ) : autosaveStatus === "error" ? (
              <button
                type="button"
                onClick={() => void persistBuilderState({ silent: false })}
                className="inline-flex items-center gap-1 text-red-300 hover:text-red-200 underline cursor-pointer"
              >
                <CloudOff size={12} />
                <span>Coba simpan</span>
              </button>
            ) : null}
          </div>

          {effectiveAudioUrl && (
            <button
              type="button"
              onClick={() => setIsAudioMuted((prev) => !prev)}
              title={isAudioMuted ? "Putar musik latar" : "Bisukan musik latar"}
              className="hidden lg:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-[5px] bg-white/10 hover:bg-white/15 text-xs font-medium text-white/90 transition-colors cursor-pointer"
            >
              {isAudioMuted ? (
                <VolumeX size={14} />
              ) : (
                <Volume2 size={14} className="text-[#F5A638]" />
              )}
            </button>
          )}

          {isAlreadyPublished && currentPublicUrl && (
            <a
              href={`/inv/${encodeURIComponent(invitationSlug)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden lg:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-[5px] bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/30 text-xs font-semibold text-emerald-200 transition-colors"
              title="Buka link undangan publik"
            >
              <ExternalLink size={13} />
              <span>Buka Link</span>
            </a>
          )}

          <button
            type="button"
            onClick={() => {
              setPreviewModalDevice(viewportDevice);
              setIsPreviewModalOpen(true);
            }}
            title="Buka tampilan layar penuh"
            className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-[5px] bg-white/10 hover:bg-white/20 text-xs font-semibold text-white transition-colors cursor-pointer"
          >
            <Maximize2 size={13} />
            <span className="hidden sm:inline">Layar Penuh</span>
          </button>

          {!isAlreadyPublished && (
            <button
              type="button"
              onClick={() => void handleSaveDraft()}
              disabled={autosaveStatus === "saving"}
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-[5px] bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-semibold text-white transition-colors cursor-pointer disabled:opacity-60"
            >
              <Save size={14} />
              <span className="hidden sm:inline">Save Draft</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => void handleOpenPublish()}
            disabled={isPublishing}
            className="inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-1.5 rounded-[5px] bg-[#F5A638] hover:bg-[#E49424] text-xs font-bold text-[#24140B] transition-colors cursor-pointer disabled:opacity-60"
          >
            {isPublishing ? (
              <Loader2 size={13} className="animate-spin" />
            ) : (
              <Send size={13} />
            )}
            <span>{isAlreadyPublished ? "Simpan" : "Publish"}</span>
          </button>
        </div>
      </header>

      {/* Mobile / Narrow-Screen Switcher (< 1024px) */}
      <div className="lg:hidden flex items-center bg-[#3A241B] text-white/80 text-xs font-semibold border-b border-white/10">
        {[
          { key: "sections", label: "Struktur" },
          { key: "canvas", label: "Preview" },
          { key: "inspector", label: "Edit Konten" },
          { key: "addons", label: "Add-on" },
        ].map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => {
              setMobilePanel(
                tab.key as "sections" | "canvas" | "inspector" | "addons"
              );
              if (tab.key === "addons") setSidebarMode("addons");
              else if (tab.key === "sections" || tab.key === "inspector")
                setSidebarMode("content");
            }}
            className={`flex-1 py-2.5 text-center transition-colors cursor-pointer ${
              mobilePanel === tab.key
                ? "text-[#F5A638] border-b-2 border-[#F5A638] bg-white/5"
                : "hover:text-white"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* ================================================================= */}
      {/* 2. MAIN 3-COLUMN WORKSPACE (Active from lg / 1024px upwards)      */}
      {/* ================================================================= */}
      <div className="flex-1 min-h-0 flex overflow-hidden">
        {/* LEFT SIDEBAR: Konten & Add-on Tabs */}
        <aside
          className={`${
            mobilePanel === "sections" ? "flex w-full" : "hidden"
          } lg:flex lg:w-[224px] xl:w-[238px] shrink-0 flex-col bg-[#2D1C15] text-white border-r border-white/10`}
        >
          {/* Sidebar Tabs */}
          <div className="px-3 pt-3 border-b border-white/10 flex items-center gap-4">
            <button
              type="button"
              onClick={() => setSidebarMode("content")}
              className={`pb-2.5 text-xs font-bold transition-colors cursor-pointer border-b-2 ${
                sidebarMode === "content"
                  ? "text-white border-[#F5A638]"
                  : "text-white/55 border-transparent hover:text-white/85"
              }`}
            >
              Konten
            </button>
            <button
              type="button"
              onClick={() => setSidebarMode("addons")}
              className={`pb-2.5 text-xs font-bold transition-colors cursor-pointer border-b-2 flex items-center gap-1.5 ${
                sidebarMode === "addons"
                  ? "text-white border-[#F5A638]"
                  : "text-white/55 border-transparent hover:text-white/85"
              }`}
            >
              <Sparkles size={12} className="text-[#F5A638]" />
              <span>Add-on</span>
              {videoGreetingEntitled && (
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              )}
            </button>
          </div>

          {sidebarMode === "content" ? (
            <>
              <div className="px-4 pt-3.5 pb-2 flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-white/45">
                <span>Struktur Halaman</span>
                <span className="text-[#F5A638]/90">
                  {sectionGroups.length} bagian
                </span>
              </div>

              <div ref={leftSidebarScrollRef} className="flex-1 overflow-y-auto px-2.5 pb-4 space-y-1">
                {sectionGroups.map((group) => {
                  const isActive = activeSection?.key === group.key;
                  const isSectionLocked = lockedSectionKeys.has(group.key);
                  const slotCount =
                    group.texts.length + group.photos.length + group.maps.length;
                  return (
                    <button
                      key={group.key}
                      type="button"
                      data-sidebar-section={group.key}
                      onClick={() => {
                        setActiveSectionKey(group.key);
                        const firstSlot = group.texts[0]
                          ? { key: group.texts[0].slotKey, type: "text" as const }
                          : group.photos[0]
                          ? {
                              key: group.photos[0].slotKey,
                              type: "photo" as const,
                            }
                          : group.maps[0]
                          ? { key: group.maps[0].slotKey, type: "map" as const }
                          : null;
                        if (firstSlot) {
                          triggerPreviewFocus(firstSlot.key, firstSlot.type);
                        }
                        if (
                          typeof window !== "undefined" &&
                          window.innerWidth < 1024
                        ) {
                          setMobilePanel("inspector");
                        }
                      }}
                      className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-[6px] text-left text-xs font-semibold transition-colors cursor-pointer ${
                        isActive
                          ? "bg-[#F5A638] text-[#24140B] shadow-xs"
                          : "text-white/80 hover:bg-white/10 hover:text-white"
                      }`}
                    >
                      <span className="flex items-center gap-2 truncate">
                        {isSectionLocked ? (
                          <Lock size={12} className="shrink-0 opacity-75" />
                        ) : (
                          <Layers size={13} className="shrink-0 opacity-75" />
                        )}
                        <span className="truncate">{group.label}</span>
                      </span>
                      <span
                        className={`text-[10px] px-1.5 py-0.5 rounded font-bold shrink-0 ${
                          isActive
                            ? "bg-[#24140B]/15 text-[#24140B]"
                            : "bg-white/10 text-white/60"
                        }`}
                      >
                        {slotCount}
                      </span>
                    </button>
                  );
                })}
              </div>
            </>
          ) : (
            <div className="flex-1 overflow-y-auto px-3.5 py-4 space-y-3">
              <p className="text-[11px] text-white/70 leading-relaxed">
                Kelola Add-on interaktif untuk undangan ini. Perubahan langsung tampil di Live Preview tengah.
              </p>
              <div className="rounded-[6px] bg-white/10 border border-white/10 p-3 space-y-2 text-[11px]">
                <div className="flex items-center justify-between gap-1">
                  <span className="text-white font-semibold">Video &amp; Voice Note</span>
                  <span
                    className={`px-1.5 py-0.5 rounded text-[10px] font-bold shrink-0 ${
                      videoGreetingEntitled
                        ? "bg-emerald-500/25 text-emerald-300"
                        : addonsState.video_greeting_preview
                        ? "bg-[#F5A638]/25 text-[#F5A638]"
                        : "bg-white/10 text-white/60"
                    }`}
                  >
                    {videoGreetingEntitled
                      ? "Aktif"
                      : addonsState.video_greeting_preview
                      ? "Preview"
                      : "Nonaktif"}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[10px] text-white/65 pt-1 border-t border-white/10">
                  <span>Google Drive</span>
                  <span className={driveStatus.connected ? "text-emerald-300 font-semibold" : "text-amber-300"}>
                    {driveStatus.connected ? "Terhubung" : "Belum Terhubung"}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Footer Template Info */}
          <div className="px-4 py-3 border-t border-white/10 text-[10px] text-white/55 space-y-0.5">
            <p className="font-semibold text-white/80 truncate">{detail.name}</p>
            <p className="truncate">
              {detail.category?.name || "Wedding"} · {tierLabel}
            </p>
          </div>
        </aside>

        {/* CENTER CANVAS: Proportional Desktop / Tablet / Mobile Frame */}
        <main
          ref={canvasHostRef}
          className={`${
            mobilePanel === "canvas" ? "flex" : "hidden"
          } lg:flex flex-1 min-w-0 flex-col items-center justify-center overflow-hidden relative px-3 py-3`}
          style={{
            backgroundColor: "#F6F1E9",
            backgroundImage:
              "radial-gradient(rgba(90, 61, 40, 0.14) 1px, transparent 1px)",
            backgroundSize: "18px 18px",
          }}
        >
          {/* Mobile-only compact viewport switcher */}
          <div className="sm:hidden mb-2 inline-flex items-center gap-1 bg-[#2D1C15] p-1 rounded-[6px] text-white">
            {(
              [
                { key: "desktop", label: "Desktop", icon: Monitor },
                { key: "tablet", label: "Tablet", icon: Tablet },
                { key: "mobile", label: "Mobile", icon: Smartphone },
              ] as const
            ).map(({ key, label, icon: Icon }) => (
              <button
                key={key}
                type="button"
                onClick={() => setViewportDevice(key)}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-[4px] text-[10px] font-semibold cursor-pointer ${
                  viewportDevice === key
                    ? "bg-[#F5A638] text-[#24140B]"
                    : "text-white/75"
                }`}
              >
                <Icon size={12} />
                <span>{label}</span>
              </button>
            ))}
          </div>

          {/* Exact scaled wrapper so aspect ratio is 100% locked & NEVER gepeng (always visible immediately!) */}
          <div
            className="relative shrink-0 flex items-center justify-center"
            style={{
              width: `${Math.round(
                (activeSpec.width + activeSpec.framePad) * canvasScale
              )}px`,
              height: `${Math.round(
                (activeSpec.height +
                  activeSpec.framePad +
                  (viewportDevice === "desktop" ? 28 : 0)) *
                  canvasScale
              )}px`,
            }}
          >
            <div
              style={{
                width: `${activeSpec.width + activeSpec.framePad}px`,
                height: `${
                  activeSpec.height +
                  activeSpec.framePad +
                  (viewportDevice === "desktop" ? 28 : 0)
                }px`,
                transform: `scale(${canvasScale})`,
                transformOrigin: "top left",
                position: "absolute",
                top: 0,
                left: 0,
              }}
              className={
                viewportDevice === "mobile"
                  ? "bg-[#141414] rounded-[46px] p-[11px] shadow-[0_24px_60px_rgba(36,20,11,0.28)] border border-black/40 flex flex-col"
                  : viewportDevice === "tablet"
                  ? "bg-[#1b1b1b] rounded-[28px] p-[12px] shadow-[0_24px_60px_rgba(36,20,11,0.24)] border border-black/35 flex flex-col"
                  : "bg-[#1f1f1f] rounded-[14px] p-[8px] pt-[36px] shadow-[0_24px_60px_rgba(36,20,11,0.22)] border border-black/30 flex flex-col"
              }
            >
              {viewportDevice === "mobile" && (
                <div className="pointer-events-none absolute top-[18px] left-1/2 -translate-x-1/2 z-20 w-[104px] h-[24px] bg-black rounded-full flex items-center justify-end pr-2.5">
                  <div className="w-2.5 h-2.5 rounded-full bg-[#1a2030] border border-white/10" />
                </div>
              )}

              {viewportDevice === "desktop" && (
                <div className="absolute top-[10px] left-3.5 right-3.5 flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-full bg-[#ff5f56]" />
                    <span className="w-3 h-3 rounded-full bg-[#ffbd2e]" />
                    <span className="w-3 h-3 rounded-full bg-[#27c93f]" />
                  </div>
                  <div className="px-4 py-0.5 rounded bg-white/10 text-[11px] text-white/70 font-mono truncate max-w-[380px]">
                    {currentPublicUrl || `${getAppOrigin()}/inv/${slugifyTitle(projectTitle)}`}
                  </div>
                  <span className="w-10" />
                </div>
              )}

              {/* Inner Proportional Screen (Split-Screen on Desktop matching Public Invitation!) */}
              <div
                className={`relative flex-1 w-full overflow-hidden bg-white flex ${
                  viewportDevice === "desktop" ? "flex-row" : "flex-col"
                } ${
                  viewportDevice === "mobile"
                    ? "rounded-[36px]"
                    : viewportDevice === "tablet"
                    ? "rounded-[18px]"
                    : "rounded-[8px]"
                }`}
              >
                {viewportDevice === "desktop" && (
                  <div className="relative flex-1 h-full overflow-hidden bg-[#241812] select-none flex">
                    {heroCoverImage ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={heroCoverImage}
                        alt={projectTitle}
                        className="absolute inset-0 w-full h-full object-cover object-center"
                      />
                    ) : (
                      <div
                        className="absolute inset-0"
                        style={{
                          background:
                            "radial-gradient(circle at 30% 25%, #5A3D28 0%, #2D1C15 55%, #170F0B 100%)",
                        }}
                      />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-black/15" />
                    <div className="relative z-10 mt-auto w-full p-8 text-center flex flex-col items-center gap-2 text-white">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-[#F5D9A6]">
                        THE WEDDING OF
                      </p>
                      <h2 className="font-serif text-3xl font-bold leading-tight drop-shadow">
                        {projectTitle}
                      </h2>
                      <p className="text-xs text-white/75">
                        Desktop Split-Screen · Kolom kanan dapat di-scroll seperti di HP
                      </p>
                    </div>
                  </div>
                )}

                <div
                  className={
                    viewportDevice === "desktop"
                      ? "w-[430px] shrink-0 h-full overflow-hidden bg-white border-l border-black/15 shadow-2xl"
                      : "w-full h-full overflow-hidden bg-white"
                  }
                >
                  <UnifiedTemplatePreview
                    template={previewTemplate}
                    device="mobile"
                    simulationData={simulationData}
                    photoOverrides={photoOverrides}
                    mapOverrides={mapOverrides}
                    videoGreetingMode={effectiveVideoGreetingMode}
                    audioUrl={effectiveAudioUrl}
                    autoPlayAudio={!isAudioMuted}
                    externalAudioMuted={isAudioMuted}
                    interactiveContentEditing={true}
                    lockedSlotKeys={lockedSlotKeys}
                    focusSlotRequest={focusSlotRequest}
                    onSelectSlot={handleSelectSlotFromPreview}
                    onFieldUpdate={handleFieldUpdateFromPreview}
                    onPhotoPick={handleDirectPhotoPickFromPreview}
                    onImagePick={handleDirectPhotoPickFromPreview}
                    className="w-full h-full bg-white p-0"
                  />
                </div>
              </div>
            </div>
          </div>

          <p className="mt-2 text-[11px] text-[#7A6C61] text-center flex flex-wrap items-center justify-center gap-1.5">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Live Edit
            </span>
            <span>
              <strong>Klik elemen</strong> untuk sinkronisasi panel · <strong>Klik 2x teks</strong> untuk edit langsung · <strong>Klik foto</strong> untuk ganti ·{" "}
              <span className="font-semibold text-[#5A3D28]">{activeSpec.label}</span>
            </span>
          </p>
        </main>

        {/* RIGHT INSPECTOR PANEL: Live Content Editor OR Add-on Manager */}
        <aside
          className={`${
            mobilePanel === "inspector" || mobilePanel === "addons"
              ? "flex w-full"
              : "hidden"
          } lg:flex lg:w-[320px] xl:w-[360px] shrink-0 flex-col bg-white border-l border-[#E6DDD2] min-h-0`}
        >
          {sidebarMode === "addons" || mobilePanel === "addons" ? (
            <>
              <div className="px-5 py-4 border-b border-[#EFE8DE] flex items-start justify-between gap-2 shrink-0">
                <div className="min-w-0">
                  <h2 className="text-[15px] font-bold text-[#24140B] flex items-center gap-1.5">
                    <Sparkles size={15} className="text-[#F5A638]" />
                    <span>Add-on Undangan</span>
                  </h2>
                  <p className="text-[11px] text-[#7C6F65] mt-0.5">
                    Aktifkan, atur, dan preview add-on langsung di undangan
                  </p>
                </div>
                <span className="inline-flex items-center px-2 py-0.5 rounded-[4px] bg-[#FEF3DC] border border-[#F2D59B] text-[10px] font-bold text-[#8A5A12] shrink-0">
                  Partner
                </span>
              </div>

              <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4 select-text">
                {isLoadingAddons ? (
                  <div className="py-10 flex items-center justify-center gap-2 text-xs text-[#7C6F65]">
                    <Loader2 size={15} className="animate-spin" />
                    <span>Memuat daftar add-on...</span>
                  </div>
                ) : (
                  displayAddons.map((addon) => {
                    const isVideoGreeting =
                      addon.slug.toLowerCase().includes("video") ||
                      addon.name.toLowerCase().includes("video");
                    const isEntitled = isVideoGreeting
                      ? videoGreetingEntitled
                      : Boolean(
                          addonsState.enabled_addon_slugs?.includes(addon.slug)
                        );
                    const isPreviewEnabled = isVideoGreeting
                      ? Boolean(addonsState.video_greeting_preview)
                      : Boolean(
                          addonsState.enabled_addon_slugs?.includes(addon.slug)
                        );

                    return (
                      <div
                        key={addon.id}
                        className={`rounded-[8px] border p-4 space-y-3 transition-colors ${
                          isEntitled
                            ? "border-emerald-300 bg-emerald-50/40"
                            : isPreviewEnabled
                            ? "border-[#F5A638] bg-[#FFFBF3]"
                            : "border-[#E6DDD2] bg-[#FAF7F2]"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-start gap-2.5 min-w-0">
                            <div className="w-8 h-8 rounded-[6px] bg-[#3B2111] text-[#F5A638] flex items-center justify-center shrink-0 mt-0.5">
                              {isVideoGreeting ? (
                                <Video size={15} />
                              ) : (
                                <Sparkles size={15} />
                              )}
                            </div>
                            <div className="min-w-0">
                              <h3 className="text-xs font-bold text-[#24140B] truncate">
                                {addon.name}
                              </h3>
                              <p className="text-[11px] font-semibold text-[#8A5A12]">
                                {formatRupiah(addon.price)} / undangan
                              </p>
                            </div>
                          </div>

                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold shrink-0 ${
                              isEntitled
                                ? "bg-emerald-100 text-emerald-700"
                                : "bg-[#EFE6D8] text-[#6F5C4A]"
                            }`}
                          >
                            {isEntitled ? "Aktif" : "Opsional"}
                          </span>
                        </div>

                        <p className="text-[11px] text-[#66594E] leading-relaxed">
                          {addon.description ||
                            "Fitur tambahan opsional untuk meningkatkan interaksi tamu pada undangan ini."}
                        </p>

                        {/* Live Preview Toggle */}
                        <div className="flex items-center justify-between pt-1 border-t border-[#EAE0D3]">
                          <span className="text-[11px] font-semibold text-[#3B261A]">
                            Tampilkan di Preview
                          </span>
                          <button
                            type="button"
                            role="switch"
                            aria-checked={isPreviewEnabled}
                            onClick={() => {
                              if (isVideoGreeting) {
                                updateAddonsPatch((prev) => ({
                                  ...prev,
                                  video_greeting_preview:
                                    !prev.video_greeting_preview,
                                }));
                              } else {
                                updateAddonsPatch((prev) => {
                                  const list = prev.enabled_addon_slugs || [];
                                  const exists = list.includes(addon.slug);
                                  return {
                                    ...prev,
                                    enabled_addon_slugs: exists
                                      ? list.filter((s) => s !== addon.slug)
                                      : [...list, addon.slug],
                                  };
                                });
                              }
                              markDirty();
                            }}
                            className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors cursor-pointer ${
                              isPreviewEnabled ? "bg-[#F5A638]" : "bg-[#D5C9BC]"
                            }`}
                          >
                            <span
                              className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow transition-transform ${
                                isPreviewEnabled
                                  ? "translate-x-4.5"
                                  : "translate-x-1"
                              }`}
                            />
                          </button>
                        </div>

                        {/* Settings & Google Drive Storage for Video Greeting + Voice Note */}
                        {isVideoGreeting && (
                          <div className="space-y-3 pt-2 border-t border-[#EAE0D3]">
                            {/* Storage Architecture Info + Google Drive Connection */}
                            <div className="rounded-[6px] border border-[#E1D6C7] bg-white p-2.5 space-y-2">
                              <div className="flex items-center justify-between gap-2">
                                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#24140B]">
                                  <HardDrive size={13} className="text-[#8A5A12]" />
                                  Penyimpanan Google Drive
                                </span>
                                <span
                                  className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                                    driveStatus.connected
                                      ? "bg-emerald-100 text-emerald-700"
                                      : "bg-amber-100 text-amber-800"
                                  }`}
                                >
                                  {driveStatus.connected ? "Terhubung" : "Belum Terhubung"}
                                </span>
                              </div>
                              <p className="text-[10px] text-[#6F6257] leading-relaxed">
                                Video Greeting &amp; Voice Note tamu disimpan otomatis ke Google Drive Anda, sementara metadata tercatat di PostgreSQL (<code className="text-[10px]">guest_media</code>).
                              </p>
                              {driveStatus.connected && driveStatus.google_email ? (
                                <div className="flex items-center justify-between gap-2 pt-1">
                                  <span className="text-[11px] font-semibold text-emerald-800 truncate">
                                    {driveStatus.google_email}
                                  </span>
                                  <button
                                    type="button"
                                    disabled={isConnectingDrive}
                                    onClick={() => void handleDisconnectGoogleDrive()}
                                    className="text-[10px] font-semibold text-red-600 hover:underline cursor-pointer shrink-0"
                                  >
                                    Putuskan
                                  </button>
                                </div>
                              ) : (
                                <div className="flex items-center gap-2 pt-0.5">
                                  <button
                                    type="button"
                                    disabled={isConnectingDrive}
                                    onClick={() => void handleConnectGoogleDrive()}
                                    className="flex-1 py-1.5 px-2.5 rounded-[5px] border border-[#3B2111] bg-[#FAF6F0] hover:bg-[#F2E9DC] text-[11px] font-bold text-[#24140B] cursor-pointer disabled:opacity-60"
                                  >
                                    {isConnectingDrive
                                      ? "Membuka Google..."
                                      : "Hubungkan Google Drive"}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      getPartnerDriveStatusApi()
                                        .then((s) => setDriveStatus(s))
                                        .catch(() => {});
                                    }}
                                    title="Muat ulang status Google Drive"
                                    className="p-1.5 rounded-[5px] border border-[#DDD3C7] bg-white hover:bg-[#FAF6F0] text-[#5A4B40] cursor-pointer"
                                  >
                                    <RotateCcw size={12} />
                                  </button>
                                </div>
                              )}
                            </div>

                            {/* Supported Media Types: Video Greeting & Voice Note */}
                            <div className="grid grid-cols-2 gap-2">
                              <label className="flex items-center gap-2 rounded-[5px] border border-[#E5DCD0] bg-white px-2.5 py-2 text-[11px] font-semibold text-[#24140B] cursor-pointer">
                                <input
                                  type="checkbox"
                                  checked={addonsState.video_greeting_allow_video !== false}
                                  onChange={(e) => {
                                    updateAddonsPatch((prev) => ({
                                      ...prev,
                                      video_greeting_allow_video: e.target.checked,
                                    }));
                                    markDirty();
                                  }}
                                  className="accent-[#3B2111]"
                                />
                                <Video size={12} className="text-[#8A5A12] shrink-0" />
                                <span className="truncate">Video Greeting</span>
                              </label>
                              <label className="flex items-center gap-2 rounded-[5px] border border-[#E5DCD0] bg-white px-2.5 py-2 text-[11px] font-semibold text-[#24140B] cursor-pointer">
                                <input
                                  type="checkbox"
                                  checked={addonsState.video_greeting_allow_voice !== false}
                                  onChange={(e) => {
                                    updateAddonsPatch((prev) => ({
                                      ...prev,
                                      video_greeting_allow_voice: e.target.checked,
                                    }));
                                    markDirty();
                                  }}
                                  className="accent-[#3B2111]"
                                />
                                <Mic size={12} className="text-[#8A5A12] shrink-0" />
                                <span className="truncate">Voice Note</span>
                              </label>
                            </div>

                            {isPreviewEnabled && (
                              <div className="space-y-2.5 pt-1">
                                <div>
                                  <label className="block text-[11px] font-semibold text-[#3B261A] mb-1">
                                    Judul Bagian Ucapan
                                  </label>
                                  <input
                                    type="text"
                                    value={addonsState.video_greeting_heading || ""}
                                    onChange={(e) => {
                                      updateAddonsPatch((prev) => ({
                                        ...prev,
                                        video_greeting_heading: e.target.value,
                                      }));
                                      markDirty();
                                    }}
                                    placeholder="Ucapan Video & Voice Note"
                                    className="w-full rounded-[5px] border border-[#DDD3C7] bg-white px-2.5 py-1.5 text-xs text-[#24140B] focus:outline-none focus:border-[#3B2111]"
                                  />
                                </div>
                                <div>
                                  <label className="block text-[11px] font-semibold text-[#3B261A] mb-1">
                                    Instruksi untuk Tamu
                                  </label>
                                  <textarea
                                    rows={2}
                                    value={addonsState.video_greeting_prompt || ""}
                                    onChange={(e) => {
                                      updateAddonsPatch((prev) => ({
                                        ...prev,
                                        video_greeting_prompt: e.target.value,
                                      }));
                                      markDirty();
                                    }}
                                    placeholder="Rekam video ucapan atau voice note terbaik Anda..."
                                    className="w-full rounded-[5px] border border-[#DDD3C7] bg-white px-2.5 py-1.5 text-xs text-[#24140B] focus:outline-none focus:border-[#3B2111] resize-none"
                                  />
                                </div>
                              </div>
                            )}
                          </div>
                        )}

                        {!isEntitled ? (
                          <button
                            type="button"
                            disabled={activatingAddonId === addon.id}
                            onClick={() => void handleActivateAddon(addon)}
                            className="w-full py-2 px-3 rounded-[5px] bg-[#3B2111] hover:bg-[#24140B] text-white text-xs font-bold transition-colors cursor-pointer disabled:opacity-60 flex items-center justify-center gap-1.5"
                          >
                            {activatingAddonId === addon.id ? (
                              <>
                                <Loader2 size={13} className="animate-spin" />
                                <span>Memproses...</span>
                              </>
                            ) : (
                              <span>Aktifkan {addon.name}</span>
                            )}
                          </button>
                        ) : (
                          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-emerald-700">
                            <CheckCircle2 size={14} />
                            <span>Add-on sudah aktif pada undangan ini</span>
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </>
          ) : (
            <>
              {/* Inspector Header with Per-Section Rollback */}
              <div className="px-5 py-4 border-b border-[#EFE8DE] flex items-start justify-between gap-2 shrink-0">
                <div className="min-w-0">
                  <h2 className="text-[15px] font-bold text-[#24140B] truncate">
                    {activeSection?.label || "Konten Undangan"}
                  </h2>
                  <p className="text-[11px] text-[#7C6F65] mt-0.5">
                    {activeSection && lockedSectionKeys.has(activeSection.key)
                      ? "Bagian ini terkunci sesuai aturan template"
                      : "Ubah teks, foto, dan tautan untuk bagian ini"}
                  </p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  {activeSection && !lockedSectionKeys.has(activeSection.key) && (
                    <button
                      type="button"
                      onClick={() => setShowRollbackSectionModal(true)}
                      title={`Kembalikan bagian ${activeSection.label} ke bawaan template`}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-[4px] border border-[#DDD3C7] bg-white hover:bg-[#FAF6F0] hover:border-[#3B2111] text-[10px] font-semibold text-[#5A4B40] transition-colors cursor-pointer"
                    >
                      <RotateCcw size={11} />
                      <span>Rollback</span>
                    </button>
                  )}
                  <span className="inline-flex items-center px-2 py-1 rounded-[4px] bg-[#FEF3DC] border border-[#F2D59B] text-[10px] font-bold text-[#8A5A12]">
                    {activeSection && lockedSectionKeys.has(activeSection.key)
                      ? "Terkunci"
                      : "Live Edit"}
                  </span>
                </div>
              </div>

              {/* Scrollable Fields */}
              <div
                ref={inspectorScrollRef}
                className="flex-1 overflow-y-auto px-5 py-4 space-y-6 select-text"
              >
                {/* 1. TEXT FIELDS */}
                {activeSection && activeSection.texts.length > 0 && (
                  <section className="space-y-3">
                    <h3 className="text-[11px] font-bold uppercase tracking-wider text-[#8C7D70] flex items-center gap-1.5">
                      <Type size={13} /> Teks ({activeSection.texts.length})
                    </h3>

                    {activeSection.texts.map((slot) => {
                      const currentVal =
                        simulationData[slot.slotKey] !== undefined
                          ? simulationData[slot.slotKey]
                          : slot.defaultValue;
                      const isLong =
                        currentVal.length > 65 || slot.defaultValue.length > 65;
                      const isSelected = selectedSlotKey === slot.slotKey;
                      const isLocked = lockedSlotKeySet.has(slot.slotKey);

                      return (
                        <div
                          key={slot.slotKey}
                          data-inspector-slot={slot.slotKey}
                          className={`rounded-[6px] p-2.5 border transition-colors ${
                            isSelected
                              ? "border-[#F5A638] bg-[#FFFBF3] ring-1 ring-[#F5A638]/30"
                              : "border-transparent bg-transparent -mx-2.5 px-2.5"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2 mb-1.5">
                            <label className="block text-xs font-semibold text-[#3B261A] truncate">
                              {slot.label}
                            </label>
                            {isLocked && (
                              <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#8C7D70] bg-[#F3EEE7] px-1.5 py-0.5 rounded shrink-0">
                                <Lock size={10} /> Terkunci
                              </span>
                            )}
                          </div>
                          {isLong ? (
                            <textarea
                              rows={3}
                              value={currentVal}
                              readOnly={isLocked}
                              disabled={isLocked}
                              onFocus={() =>
                                triggerPreviewFocus(slot.slotKey, "text")
                              }
                              onChange={(e) => {
                                if (isLocked) return;
                                updateSimulationField(slot.slotKey, e.target.value);
                                markDirty();
                              }}
                              className={`w-full rounded-[6px] border px-3 py-2 text-xs transition-colors resize-y ${
                                isLocked
                                  ? "border-[#EAE2D8] bg-[#F6F2EC] text-[#7C6F65] cursor-not-allowed"
                                  : "border-[#DDD3C7] bg-white text-[#24140B] focus:outline-none focus:border-[#3B2111]"
                              }`}
                            />
                          ) : (
                            <input
                              type="text"
                              value={currentVal}
                              readOnly={isLocked}
                              disabled={isLocked}
                              onFocus={() =>
                                triggerPreviewFocus(slot.slotKey, "text")
                              }
                              onChange={(e) => {
                                if (isLocked) return;
                                updateSimulationField(slot.slotKey, e.target.value);
                                markDirty();
                              }}
                              className={`w-full rounded-[6px] border px-3 py-2 text-xs transition-colors ${
                                isLocked
                                  ? "border-[#EAE2D8] bg-[#F6F2EC] text-[#7C6F65] cursor-not-allowed"
                                  : "border-[#DDD3C7] bg-white text-[#24140B] focus:outline-none focus:border-[#3B2111]"
                              }`}
                            />
                          )}
                        </div>
                      );
                    })}
                  </section>
                )}

                {/* 2. PHOTO SLOTS */}
                {activeSection && activeSection.photos.length > 0 && (
                  <section className="space-y-3">
                    <h3 className="text-[11px] font-bold uppercase tracking-wider text-[#8C7D70] flex items-center gap-1.5">
                      <ImageIcon size={13} /> Foto ({activeSection.photos.length})
                    </h3>

                    {activeSection.photos.map((slot) => {
                      const previewSrc =
                        photoOverrides[slot.slotKey] || slot.currentSrc || "";
                      const hasOverride = Boolean(photoOverrides[slot.slotKey]);
                      const isSelected = selectedSlotKey === slot.slotKey;
                      const isUploading = uploadingSlotKey === slot.slotKey;

                      return (
                        <div
                          key={slot.slotKey}
                          data-inspector-slot={slot.slotKey}
                          onClick={() => triggerPreviewFocus(slot.slotKey, "photo")}
                          className={`rounded-[6px] border p-3 transition-colors cursor-pointer ${
                            isSelected
                              ? "border-[#F5A638] bg-[#FFFBF3] ring-1 ring-[#F5A638]/30"
                              : "border-[#E6DDD2] bg-[#FAF7F2] hover:border-[#C8B9A6]"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2 mb-2">
                            <p className="text-xs font-semibold text-[#24140B] truncate">
                              {slot.label}
                            </p>
                            <span className="text-[10px] font-mono text-[#8C7D70] shrink-0">
                              {slot.slotKey}
                            </span>
                          </div>

                          <div className="flex items-center gap-3">
                            <div className="w-14 h-14 rounded-[5px] border border-[#DFD5C8] bg-white overflow-hidden shrink-0 flex items-center justify-center">
                              {previewSrc ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img
                                  src={previewSrc}
                                  alt={slot.label}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <ImageIcon size={18} className="text-[#B7A99A]" />
                              )}
                            </div>

                            <div className="flex flex-wrap items-center gap-2">
                              <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[5px] border border-[#C9BDB0] bg-white hover:border-[#3B2111] text-[11px] font-semibold text-[#24140B] cursor-pointer transition-colors">
                                {isUploading ? (
                                  <Loader2 size={12} className="animate-spin" />
                                ) : (
                                  <Upload size={12} />
                                )}
                                <span>
                                  {isUploading
                                    ? "Mengunggah..."
                                    : previewSrc
                                    ? "Ganti"
                                    : "Unggah"}
                                </span>
                                <input
                                  type="file"
                                  accept="image/*"
                                  className="hidden"
                                  onChange={(e) => {
                                    const file = e.target.files?.[0] || null;
                                    e.target.value = "";
                                    void handlePhotoUpload(slot.slotKey, file);
                                  }}
                                />
                              </label>

                              {hasOverride && (
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleResetPhoto(slot.slotKey);
                                  }}
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-[5px] border border-[#E4DAD0] bg-white hover:bg-[#F7F1E8] text-[11px] font-medium text-[#6F6257] cursor-pointer transition-colors"
                                >
                                  <RotateCcw size={11} />
                                  <span>Reset</span>
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </section>
                )}

                {/* 3. GOOGLE MAPS SLOTS */}
                {activeSection && activeSection.maps.length > 0 && (
                  <section className="space-y-3">
                    <h3 className="text-[11px] font-bold uppercase tracking-wider text-[#8C7D70] flex items-center gap-1.5">
                      <MapPin size={13} /> Google Maps ({activeSection.maps.length})
                    </h3>

                    {activeSection.maps.map((slot) => {
                      const currentUrl =
                        mapOverrides[slot.slotKey] !== undefined
                          ? mapOverrides[slot.slotKey]
                          : slot.defaultUrl;
                      const isSelected = selectedSlotKey === slot.slotKey;

                      return (
                        <div
                          key={slot.slotKey}
                          data-inspector-slot={slot.slotKey}
                          className={`rounded-[6px] border p-3 space-y-2 transition-colors ${
                            isSelected
                              ? "border-[#F5A638] bg-[#FFFBF3]"
                              : "border-[#E6DDD2] bg-[#FAF7F2]"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <label className="text-xs font-semibold text-[#24140B] truncate">
                              {slot.label}
                            </label>
                            {currentUrl && (
                              <a
                                href={currentUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#8A5A12] hover:underline shrink-0"
                              >
                                Buka <ExternalLink size={10} />
                              </a>
                            )}
                          </div>
                          <input
                            type="url"
                            value={currentUrl}
                            placeholder="https://maps.google.com/..."
                            onFocus={() => triggerPreviewFocus(slot.slotKey, "map")}
                            onChange={(e) => {
                              updateMapSlot(slot.slotKey, e.target.value);
                              markDirty();
                            }}
                            className="w-full rounded-[6px] border border-[#DDD3C7] bg-white px-3 py-2 text-xs text-[#24140B] focus:outline-none focus:border-[#3B2111] transition-colors"
                          />
                        </div>
                      );
                    })}
                  </section>
                )}

                {/* Empty section note */}
                {activeSection &&
                  activeSection.texts.length === 0 &&
                  activeSection.photos.length === 0 &&
                  activeSection.maps.length === 0 && (
                    <div className="rounded-[6px] border border-dashed border-[#DDD3C7] bg-[#FAF7F2] p-5 text-center space-y-1.5">
                      <p className="text-xs font-semibold text-[#3B261A]">
                        Tidak ada field terdeteksi di bagian ini
                      </p>
                      <p className="text-[11px] text-[#7C6F65]">
                        Template ini tetap tampil lengkap di preview dan siap disimpan atau dipublish.
                      </p>
                    </div>
                  )}

                {/* Music Info */}
                {effectiveAudioUrl && (
                  <div className="rounded-[6px] border border-[#EAE0D5] bg-[#FAF7F2] p-3 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <Music size={14} className="text-[#8A5A12] shrink-0" />
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-[#24140B] truncate">
                          {designerTemplate.backgroundMusic?.title ||
                            "Musik Latar Template"}
                        </p>
                        <p className="text-[10px] text-[#7C6F65]">
                          Otomatis aktif di halaman undangan
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setIsAudioMuted((prev) => !prev)}
                      className="px-2.5 py-1 rounded border border-[#D4C7B8] bg-white text-[11px] font-semibold text-[#24140B] hover:bg-[#F5EFE6] cursor-pointer shrink-0"
                    >
                      {isAudioMuted ? "Putar" : "Bisukan"}
                    </button>
                  </div>
                )}
              </div>
            </>
          )}

          {/* Inspector Footer */}
          <div className="px-5 py-3 border-t border-[#EFE8DE] flex items-center justify-between text-[11px] text-[#7C6F65] shrink-0 bg-[#FDFBF8]">
            <span className="flex items-center gap-1.5">
              {autosaveStatus === "saving" ? (
                <>
                  <Loader2 size={13} className="animate-spin text-[#F5A638]" />
                  <span>Menyimpan otomatis...</span>
                </>
              ) : autosaveStatus === "error" ? (
                <>
                  <CloudOff size={13} className="text-red-500" />
                  <span className="text-red-600">Gagal menyimpan</span>
                </>
              ) : (
                <>
                  <CheckCircle2 size={13} className="text-emerald-600" />
                  <span>
                    {lastSavedAt
                      ? `Tersimpan ${lastSavedAt}`
                      : "Autosave aktif"}
                  </span>
                </>
              )}
            </span>
            <span className="font-semibold text-[#3B2111]">{tierLabel}</span>
          </div>
        </aside>
      </div>

      {/* ================================================================= */}
      {/* 3. FULL RESPONSIVE PREVIEW MODAL (Desktop / Tablet / Mobile)      */}
      {/* ================================================================= */}
      {isPreviewModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-[2px] flex flex-col p-4"
          onClick={() => setIsPreviewModalOpen(false)}
        >
          <div
            className="w-full max-w-6xl mx-auto flex items-center justify-between gap-4 mb-3 text-white shrink-0"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="min-w-0">
              <p className="text-sm font-bold truncate">{projectTitle}</p>
              <p className="text-[11px] text-white/70 truncate">
                Preview Undangan · {detail.name} · {modalSpec.label}
              </p>
            </div>

            <div className="flex items-center gap-2.5">
              <div className="inline-flex items-center gap-1 bg-white/15 p-1 rounded-[6px]">
                {(
                  [
                    { key: "desktop", label: "Desktop", icon: Monitor },
                    { key: "tablet", label: "Tablet", icon: Tablet },
                    { key: "mobile", label: "Mobile", icon: Smartphone },
                  ] as const
                ).map(({ key, label, icon: Icon }) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setPreviewModalDevice(key)}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[4px] text-xs font-semibold transition-colors cursor-pointer ${
                      previewModalDevice === key
                        ? "bg-[#F5A638] text-[#24140B]"
                        : "text-white/80 hover:text-white"
                    }`}
                  >
                    <Icon size={13} />
                    <span className="hidden sm:inline">{label}</span>
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setIsPreviewModalOpen(false)}
                className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center text-white cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>
          </div>

          <div
            ref={modalHostRef}
            className="flex-1 min-h-0 flex items-center justify-center overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className="relative shrink-0"
              style={{
                width: `${Math.round(
                  (modalSpec.width + modalSpec.framePad) * modalScale
                )}px`,
                height: `${Math.round(
                  (modalSpec.height +
                    modalSpec.framePad +
                    (previewModalDevice === "desktop" ? 28 : 0)) *
                    modalScale
                )}px`,
              }}
            >
              <div
                style={{
                  width: `${modalSpec.width + modalSpec.framePad}px`,
                  height: `${
                    modalSpec.height +
                    modalSpec.framePad +
                    (previewModalDevice === "desktop" ? 28 : 0)
                  }px`,
                  transform: `scale(${modalScale})`,
                  transformOrigin: "top left",
                  position: "absolute",
                  top: 0,
                  left: 0,
                }}
                className={
                  previewModalDevice === "mobile"
                    ? "bg-[#141414] rounded-[46px] p-[11px] shadow-2xl border border-white/15 flex flex-col"
                    : previewModalDevice === "tablet"
                    ? "bg-[#1b1b1b] rounded-[28px] p-[12px] shadow-2xl border border-white/15 flex flex-col"
                    : "bg-[#1f1f1f] rounded-[14px] p-[8px] pt-[36px] shadow-2xl border border-white/15 flex flex-col"
                }
              >
                <div
                  className={`flex-1 overflow-hidden bg-white flex ${
                    previewModalDevice === "desktop" ? "flex-row" : "flex-col"
                  } ${
                    previewModalDevice === "mobile"
                      ? "rounded-[36px]"
                      : previewModalDevice === "tablet"
                      ? "rounded-[18px]"
                      : "rounded-[8px]"
                  }`}
                >
                  {previewModalDevice === "desktop" && (
                    <div className="relative flex-1 h-full overflow-hidden bg-[#241812] select-none flex">
                      {heroCoverImage ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={heroCoverImage}
                          alt={projectTitle}
                          className="absolute inset-0 w-full h-full object-cover object-center"
                        />
                      ) : (
                        <div
                          className="absolute inset-0"
                          style={{
                            background:
                              "radial-gradient(circle at 30% 25%, #5A3D28 0%, #2D1C15 55%, #170F0B 100%)",
                          }}
                        />
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-black/15" />
                      <div className="relative z-10 mt-auto w-full p-8 text-center flex flex-col items-center gap-2 text-white">
                        <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-[#F5D9A6]">
                          THE WEDDING OF
                        </p>
                        <h2 className="font-serif text-3xl font-bold leading-tight drop-shadow">
                          {projectTitle}
                        </h2>
                      </div>
                    </div>
                  )}
                  <div
                    className={
                      previewModalDevice === "desktop"
                        ? "w-[430px] shrink-0 h-full overflow-hidden bg-white border-l border-black/15"
                        : "w-full h-full overflow-hidden bg-white"
                    }
                  >
                    <UnifiedTemplatePreview
                      template={previewTemplate}
                      device="mobile"
                      simulationData={simulationData}
                      photoOverrides={photoOverrides}
                      mapOverrides={mapOverrides}
                      videoGreetingMode={effectiveVideoGreetingMode}
                      audioUrl={effectiveAudioUrl}
                      autoPlayAudio={true}
                      interactiveContentEditing={false}
                      className="w-full h-full bg-white p-0"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* 4. PUBLISH CONFIRMATION MODAL                                     */}
      {/* ================================================================= */}
      {showPublishModal && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => !isPublishing && setShowPublishModal(false)}
        >
          <div
            className="bg-white rounded-[8px] border border-[#E5DCD0] max-w-md w-full p-6 space-y-4 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-base font-bold text-[#24140B]">
                  Publish Undangan?
                </h3>
                <p className="text-xs text-[#6F6257] mt-1">
                  Undangan{" "}
                  <span className="font-semibold text-[#24140B]">
                    {projectTitle}
                  </span>{" "}
                  akan dipublikasikan dan aktif selama 30 hari.
                </p>
              </div>
              <button
                type="button"
                disabled={isPublishing}
                onClick={() => setShowPublishModal(false)}
                className="text-[#8C7D70] hover:text-[#24140B] cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            {!hasQuotaForPublish ? (
              <div className="rounded-[6px] border border-amber-200 bg-amber-50 p-3.5 flex items-start gap-2.5 text-xs text-amber-900">
                <AlertTriangle
                  size={16}
                  className="shrink-0 mt-0.5 text-amber-600"
                />
                <div>
                  <p className="font-bold">Kuota publish Anda habis</p>
                  <p className="mt-0.5 text-amber-800">
                    Anda masih bisa menyimpan sebagai Draft, lalu beli package
                    untuk menambah kuota publish.
                  </p>
                </div>
              </div>
            ) : (
              <>
                <div className="rounded-[6px] bg-[#FAF6F0] border border-[#EAE0D3] p-3 text-xs space-y-1">
                  <div className="flex justify-between">
                    <span className="text-[#7C6F65]">Template</span>
                    <span className="font-semibold text-[#24140B]">
                      {detail.name}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#7C6F65]">Sisa kuota saat ini</span>
                    <span className="font-semibold text-[#24140B]">
                      {quotaBalance} kuota
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#7C6F65]">Pemotongan kuota</span>
                    <span className="font-semibold text-[#8A5A12]">
                      -1 kuota
                    </span>
                  </div>
                </div>

                <label className="flex items-start gap-2.5 text-xs text-[#5A4B40] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={publishChecked}
                    onChange={(e) => setPublishChecked(e.target.checked)}
                    className="mt-0.5 accent-[#3B2111]"
                  />
                  <span>
                    Saya sudah memeriksa konten undangan dan siap memotong 1
                    kuota publish.
                  </span>
                </label>
              </>
            )}

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                disabled={isPublishing}
                onClick={() => setShowPublishModal(false)}
                className="px-4 py-2 rounded-[5px] border border-[#D4C7B8] bg-white hover:bg-[#FAF6F0] text-xs font-semibold text-[#24140B] cursor-pointer"
              >
                Batal
              </button>
              {hasQuotaForPublish ? (
                <button
                  type="button"
                  disabled={!publishChecked || isPublishing}
                  onClick={() => void handleConfirmPublish()}
                  className="px-4 py-2 rounded-[5px] bg-[#F5A638] hover:bg-[#E49424] disabled:opacity-50 disabled:cursor-not-allowed text-xs font-bold text-[#24140B] cursor-pointer transition-colors inline-flex items-center gap-1.5"
                >
                  {isPublishing && <Loader2 size={13} className="animate-spin" />}
                  <span>{isPublishing ? "Mempublish..." : "Publish Sekarang"}</span>
                </button>
              ) : (
                <Link
                  href="/packages"
                  className="px-4 py-2 rounded-[5px] bg-[#3B2111] hover:bg-[#24140B] text-xs font-bold text-white transition-colors"
                >
                  Beli Package
                </Link>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* 4B. PER-SECTION ROLLBACK CONFIRMATION MODAL                       */}
      {/* ================================================================= */}
      {showRollbackSectionModal && activeSection && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => setShowRollbackSectionModal(false)}
        >
          <div
            className="bg-white rounded-[8px] border border-[#E5DCD0] max-w-md w-full p-6 space-y-4 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-base font-bold text-[#24140B]">
                  Rollback Bagian {activeSection.label}?
                </h3>
                <p className="text-xs text-[#6F6257] mt-1 leading-relaxed">
                  Seluruh teks, foto, dan tautan pada bagian{" "}
                  <span className="font-semibold text-[#24140B]">
                    {activeSection.label}
                  </span>{" "}
                  akan dikembalikan ke bawaan awal template. Bagian lain tidak akan terpengaruh.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowRollbackSectionModal(false)}
                className="text-[#8C7D70] hover:text-[#24140B] cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setShowRollbackSectionModal(false)}
                className="px-4 py-2 rounded-[5px] border border-[#D4C7B8] bg-white hover:bg-[#FAF6F0] text-xs font-semibold text-[#24140B] cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleConfirmRollbackSection}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[5px] bg-[#3B2111] hover:bg-[#24140B] text-xs font-bold text-white cursor-pointer transition-colors"
              >
                <RotateCcw size={12} />
                <span>Ya, Kembalikan Bagian Ini</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* 5. PUBLISH SUCCESS MODAL (Direct link to EXACT published invite)  */}
      {/* ================================================================= */}
      {publishedSuccessInfo && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => setPublishedSuccessInfo(null)}
        >
          <div
            className="bg-white rounded-[8px] border border-[#E5DCD0] max-w-md w-full p-6 space-y-4 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                  <Check size={18} />
                </div>
                <div>
                  <h3 className="text-base font-bold text-[#24140B]">
                    Undangan Berhasil Dipublish!
                  </h3>
                  <p className="text-xs text-[#6F6257]">
                    {publishedSuccessInfo.title}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPublishedSuccessInfo(null)}
                className="text-[#8C7D70] hover:text-[#24140B] cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <div className="rounded-[6px] bg-[#FAF6F0] border border-[#E5DCD0] p-3 space-y-1.5">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#8C7D70]">
                Link Undangan Publik
              </p>
              <div className="flex items-center gap-2">
                <code className="flex-1 text-xs font-mono text-[#24140B] truncate select-all">
                  {`${getAppOrigin()}/inv/${publishedSuccessInfo.slug}`}
                </code>
                <button
                  type="button"
                  onClick={() => {
                    const url = `${getAppOrigin()}/inv/${publishedSuccessInfo.slug}`;
                    if (typeof navigator !== "undefined" && navigator.clipboard) {
                      navigator.clipboard.writeText(url).catch(() => {});
                    }
                    showAppToast({
                      title: "Link disalin!",
                      subtitle: url,
                      variant: "success",
                    });
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-white border border-[#D4C7B8] hover:border-[#3B2111] text-[11px] font-semibold text-[#24140B] cursor-pointer shrink-0"
                >
                  <Copy size={11} />
                  <span>Salin</span>
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
              <Link
                href={`/invitations/${encodeURIComponent(publishedSuccessInfo.id)}`}
                className="px-3.5 py-2 rounded-[5px] border border-[#3B2111] bg-white hover:bg-[#FAF6F0] text-xs font-bold text-[#24140B] transition-colors"
              >
                Kelola Tamu & RSVP
              </Link>
              <a
                href={`/inv/${encodeURIComponent(publishedSuccessInfo.slug)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[5px] bg-[#F5A638] hover:bg-[#E49424] text-xs font-bold text-[#24140B] transition-colors"
              >
                <ExternalLink size={13} />
                <span>Buka Undangan</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
