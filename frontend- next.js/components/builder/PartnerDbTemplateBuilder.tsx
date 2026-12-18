"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  ExternalLink,
  Eye,
  Image as ImageIcon,
  Layers,
  MapPin,
  Music,
  Pencil,
  RotateCcw,
  Save,
  Send,
  Type,
  Upload,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { BackendTemplateDetail } from "@/lib/templates-api";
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
import { showAppToast } from "@/components/ui/GlobalToast";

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

const SECTION_LABELS: Record<string, string> = {
  cover: "Sampul (Cover)",
  couple: "Mempelai",
  event: "Detail Acara",
  gallery: "Galeri Foto",
  closing: "Penutup & Doa",
};

const SECTION_ORDER = ["cover", "couple", "event", "gallery", "closing"];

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
      // If small enough or SVG/GIF, return directly
      if (file.size <= 350 * 1024 || file.type === "image/gif" || file.type === "image/svg+xml") {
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

export function PartnerDbTemplateBuilder({
  detail,
  editInvitationId,
}: PartnerDbTemplateBuilderProps) {
  const { invitations, upsertInvitation, quotaBalance, lang } = usePartner();
  const isEn = lang === "EN";

  const designerTemplate = useMemo(
    () => mapBackendDetailToDesigner(detail),
    [detail]
  );

  const existingInvitation = useMemo(() => {
    if (!editInvitationId) return null;
    return invitations.find((inv) => inv.id === editInvitationId) || null;
  }, [editInvitationId, invitations]);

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

  const [projectTitle, setProjectTitle] = useState<string>(
    () => existingInvitation?.title || detail.name || "Undangan Baru"
  );
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [status, setStatus] = useState<"Draft" | "Published">(
    () => (existingInvitation?.status === "Published" ? "Published" : "Draft")
  );
  const [savedInvitationId, setSavedInvitationId] = useState<string | null>(
    () => editInvitationId || null
  );

  const [simulationData, setSimulationData] = useState<Record<string, string>>(
    () => ({ ...(designerTemplate.defaultSimulationData || {}) })
  );
  const [photoOverrides, setPhotoOverrides] = useState<Record<string, string>>(
    () => ({ ...(designerTemplate.photoOverrides || {}) })
  );
  const [mapOverrides, setMapOverrides] = useState<Record<string, string>>(
    () => ({ ...(designerTemplate.mapOverrides || {}) })
  );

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
  const [publishChecked, setPublishChecked] = useState(false);
  const [isAudioMuted, setIsAudioMuted] = useState(true);
  const [mobilePanel, setMobilePanel] = useState<"sections" | "canvas" | "inspector">(
    "canvas"
  );
  const [uploadingSlotKey, setUploadingSlotKey] = useState<string | null>(null);

  const inspectorScrollRef = useRef<HTMLDivElement>(null);
  const hasRestoredDraftRef = useRef(false);

  // Sync defaults when detail changes (switching templates)
  useEffect(() => {
    hasRestoredDraftRef.current = false;
    setSimulationData({ ...(designerTemplate.defaultSimulationData || {}) });
    setPhotoOverrides({ ...(designerTemplate.photoOverrides || {}) });
    setMapOverrides({ ...(designerTemplate.mapOverrides || {}) });
    setProjectTitle(existingInvitation?.title || detail.name || "Undangan Baru");
    setStatus(existingInvitation?.status === "Published" ? "Published" : "Draft");
    setActiveSectionKey(sectionGroups[0]?.key || "cover");
  }, [detail.id, detail.name, designerTemplate, existingInvitation, sectionGroups]);

  // Restore saved localStorage draft if editing an existing invitation
  useEffect(() => {
    if (!editInvitationId || hasRestoredDraftRef.current) return;
    hasRestoredDraftRef.current = true;
    try {
      const raw = localStorage.getItem(`inviteu_builder_draft_${editInvitationId}`);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object") {
        if (typeof parsed.projectTitle === "string" && parsed.projectTitle.trim()) {
          setProjectTitle(parsed.projectTitle);
        }
        if (parsed.simulationData && typeof parsed.simulationData === "object") {
          setSimulationData((prev) => ({ ...prev, ...parsed.simulationData }));
        }
        if (parsed.photoOverrides && typeof parsed.photoOverrides === "object") {
          setPhotoOverrides((prev) => ({ ...prev, ...parsed.photoOverrides }));
        }
        if (parsed.mapOverrides && typeof parsed.mapOverrides === "object") {
          setMapOverrides((prev) => ({ ...prev, ...parsed.mapOverrides }));
        }
      }
    } catch {
      // ignore corrupted storage
    }
  }, [editInvitationId]);

  const activeSection = useMemo(
    () =>
      sectionGroups.find((g) => g.key === activeSectionKey) || sectionGroups[0],
    [sectionGroups, activeSectionKey]
  );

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
    const updatedSections = (designerTemplate.sections || []).map((sec: any, idx: number) => {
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
    });
    return {
      ...designerTemplate,
      sections: updatedSections,
    };
  }, [designerTemplate, isElementorTemplate, simulationData]);

  const triggerPreviewFocus = useCallback(
    (slotKey: string, slotType: "text" | "photo" | "map") => {
      setSelectedSlotKey(slotKey);
      setFocusSlotRequest({ slotKey, slotType, nonce: Date.now() });
    },
    []
  );

  const handleSelectSlotFromPreview = useCallback(
    (slotKey: string, slotType?: "text" | "photo" | "map") => {
      setSelectedSlotKey(slotKey);
      let targetSection: string | null = null;

      if (slotType === "photo") {
        targetSection =
          photoSlots.find(
            (p) => p.slotKey === slotKey || p.originalFieldKey === slotKey
          )?.sectionContext || null;
      } else if (slotType === "map") {
        targetSection =
          mapSlots.find(
            (m) => m.slotKey === slotKey || m.originalFieldKey === slotKey
          )?.sectionContext || null;
      } else {
        targetSection =
          textSlots.find(
            (t) => t.slotKey === slotKey || t.originalFieldKey === slotKey
          )?.sectionContext ||
          photoSlots.find((p) => p.slotKey === slotKey)?.sectionContext ||
          mapSlots.find((m) => m.slotKey === slotKey)?.sectionContext ||
          null;
      }

      if (targetSection) {
        setActiveSectionKey(targetSection);
      }

      if (typeof window !== "undefined" && window.innerWidth < 1280) {
        setMobilePanel("inspector");
      }

      // Scroll right inspector to matching field
      window.setTimeout(() => {
        const container = inspectorScrollRef.current;
        if (!container) return;
        const targetEl = container.querySelector<HTMLElement>(
          `[data-inspector-slot="${CSS.escape(slotKey)}"]`
        );
        if (targetEl) {
          targetEl.scrollIntoView({ behavior: "smooth", block: "center" });
          const input = targetEl.querySelector<HTMLInputElement | HTMLTextAreaElement>(
            "input, textarea"
          );
          if (input) input.focus({ preventScroll: true });
        }
      }, 60);
    },
    [textSlots, photoSlots, mapSlots]
  );

  const handleFieldUpdateFromPreview = useCallback(
    (fieldKey: string, value: string) => {
      setSimulationData((prev) => ({ ...prev, [fieldKey]: value }));
    },
    []
  );

  const handlePhotoUpload = async (slotKey: string, file: File | null) => {
    if (!file) return;
    setUploadingSlotKey(slotKey);
    try {
      const dataUrl = await compressImageToDataUrl(file);
      setPhotoOverrides((prev) => ({ ...prev, [slotKey]: dataUrl }));
      triggerPreviewFocus(slotKey, "photo");
      showAppToast({
        title: isEn ? "Photo updated" : "Foto diperbarui",
        subtitle: file.name,
        variant: "success",
      });
    } catch (err) {
      showAppToast({
        title: isEn ? "Failed to read image" : "Gagal memuat gambar",
        subtitle: err instanceof Error ? err.message : undefined,
        variant: "danger",
      });
    } finally {
      setUploadingSlotKey(null);
    }
  };

  const handleResetPhoto = (slotKey: string) => {
    setPhotoOverrides((prev) => {
      const next = { ...prev };
      delete next[slotKey];
      return next;
    });
    triggerPreviewFocus(slotKey, "photo");
  };

  const syncInvitation = useCallback(
    (targetStatus: "Draft" | "Published") => {
      const cleanTitle = projectTitle.trim() || detail.name || "Undangan Baru";
      const meta = extractEventMetadata(simulationData, textSlots);
      const tierNum = detail.tier ?? 1;
      const templateTier: "basic" | "medium" | "pro" =
        tierNum === 3 ? "pro" : tierNum === 2 ? "medium" : "basic";

      const saved = upsertInvitation({
        id: editInvitationId || savedInvitationId || undefined,
        title: cleanTitle,
        slug: existingInvitation?.slug || slugifyTitle(cleanTitle),
        template: detail.name,
        templateSlug: detail.slug,
        backendTemplateId: detail.id,
        templateTier,
        cover:
          designerTemplate.thumbnail || "/templates/wedding/couple-main.jpg",
        eventDate: meta.eventDate,
        eventTime: meta.eventTime,
        eventVenue: meta.eventVenue,
        status: targetStatus,
      });

      setSavedInvitationId(saved.id);

      try {
        localStorage.setItem(
          `inviteu_builder_draft_${saved.id}`,
          JSON.stringify({
            kind: "db-template",
            templateId: detail.id,
            templateSlug: detail.slug,
            projectTitle: cleanTitle,
            simulationData,
            photoOverrides,
            mapOverrides,
            updatedAt: Date.now(),
          })
        );
      } catch {
        // ignore storage quota overflow
      }

      return saved;
    },
    [
      projectTitle,
      detail,
      simulationData,
      photoOverrides,
      mapOverrides,
      textSlots,
      upsertInvitation,
      editInvitationId,
      savedInvitationId,
      existingInvitation,
      designerTemplate.thumbnail,
    ]
  );

  const handleSaveDraft = () => {
    setStatus("Draft");
    syncInvitation("Draft");
    showAppToast({
      title: isEn ? "Draft saved" : "Draft tersimpan",
      subtitle: isEn
        ? "Your changes are saved. Quota has not been deducted."
        : "Perubahanmu aman. Quota belum terpotong dan bisa dilanjutkan dari My Invitations.",
      variant: "success",
    });
  };

  const handleOpenPublish = () => {
    if (status === "Published") {
      syncInvitation("Published");
      showAppToast({
        title: isEn ? "Changes saved" : "Perubahan tersimpan",
        subtitle: isEn
          ? "Published invitation updated without deducting quota."
          : "Konten undangan diperbarui langsung tanpa memotong quota.",
        variant: "success",
      });
      return;
    }
    setPublishChecked(false);
    setShowPublishModal(true);
  };

  const handleConfirmPublish = () => {
    setStatus("Published");
    syncInvitation("Published");
    setShowPublishModal(false);
    setPublishChecked(false);
    showAppToast({
      title: isEn ? "Invitation published!" : "Undangan berhasil dipublish!",
      subtitle: isEn
        ? "Manage guest links and RSVP in My Invitations."
        : "Kelola link tamu dan pantau RSVP di menu My Invitations.",
      variant: "success",
    });
  };

  const tierLabel = `Tier ${detail.tier ?? 1}`;
  const isAlreadyPublished = status === "Published";
  const hasQuotaForPublish = isAlreadyPublished || quotaBalance > 0;

  return (
    <div className="h-screen w-screen overflow-hidden flex flex-col bg-[#F6F1E9] text-[#24140B] select-none">
      {/* ================================================================= */}
      {/* 1. TOP BAR (Matching PageBuilder #2D1C15 theme)                   */}
      {/* ================================================================= */}
      <header className="h-14 shrink-0 bg-[#2D1C15] text-white px-3 sm:px-5 flex items-center justify-between gap-3 border-b border-white/10 z-30">
        <div className="flex items-center gap-2.5 min-w-0">
          <Link
            href={editInvitationId ? "/invitations" : "/templates"}
            title={editInvitationId ? "Kembali ke My Invitations" : "Kembali ke Katalog Template"}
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
                onChange={(e) => setProjectTitle(e.target.value)}
                onBlur={() => setIsEditingTitle(false)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === "Escape") {
                    setIsEditingTitle(false);
                  }
                }}
                className="bg-white/10 border border-white/25 rounded px-2.5 py-1 text-sm font-semibold text-white focus:outline-none focus:border-[#F5A638] w-44 sm:w-64"
              />
            ) : (
              <button
                type="button"
                onClick={() => setIsEditingTitle(true)}
                className="flex items-center gap-1.5 text-left hover:text-[#F5A638] transition-colors min-w-0 cursor-pointer"
                title="Klik untuk ubah nama undangan"
              >
                <span className="text-sm font-bold truncate max-w-[160px] sm:max-w-[260px]">
                  {projectTitle}
                </span>
                <Pencil size={12} className="text-white/50 shrink-0" />
              </button>
            )}

            <span
              className={`hidden sm:inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold shrink-0 ${
                status === "Published"
                  ? "bg-emerald-500/20 text-emerald-300 border border-emerald-400/30"
                  : "bg-white/10 text-[#F4D9B6] border border-white/15"
              }`}
            >
              {status}
            </span>
          </div>
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-2 shrink-0">
          {effectiveAudioUrl && (
            <button
              type="button"
              onClick={() => setIsAudioMuted((prev) => !prev)}
              title={isAudioMuted ? "Putar musik latar" : "Bisukan musik latar"}
              className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-[5px] bg-white/10 hover:bg-white/15 text-xs font-medium text-white/90 transition-colors cursor-pointer"
            >
              {isAudioMuted ? <VolumeX size={14} /> : <Volume2 size={14} className="text-[#F5A638]" />}
              <span>{isAudioMuted ? "Musik Off" : "Musik On"}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setIsPreviewModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[5px] bg-white/10 hover:bg-white/20 text-xs font-semibold text-white transition-colors cursor-pointer"
          >
            <Eye size={14} />
            <span className="hidden sm:inline">Preview</span>
          </button>

          {!isAlreadyPublished && (
            <button
              type="button"
              onClick={handleSaveDraft}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[5px] bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-semibold text-white transition-colors cursor-pointer"
            >
              <Save size={14} />
              <span className="hidden sm:inline">Save Draft</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleOpenPublish}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-[5px] bg-[#F5A638] hover:bg-[#E49424] text-xs font-bold text-[#24140B] transition-colors cursor-pointer"
          >
            <Send size={13} />
            <span>{isAlreadyPublished ? "Simpan" : "Publish"}</span>
          </button>
        </div>
      </header>

      {/* Mobile View Switcher */}
      <div className="xl:hidden flex items-center bg-[#3A241B] text-white/80 text-xs font-semibold border-b border-white/10">
        {[
          { key: "sections", label: "Struktur" },
          { key: "canvas", label: "Preview" },
          { key: "inspector", label: "Edit Konten" },
        ].map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() =>
              setMobilePanel(tab.key as "sections" | "canvas" | "inspector")
            }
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
      {/* 2. MAIN 3-COLUMN WORKSPACE                                        */}
      {/* ================================================================= */}
      <div className="flex-1 min-h-0 flex overflow-hidden">
        {/* LEFT SIDEBAR: Section Navigation */}
        <aside
          className={`${
            mobilePanel === "sections" ? "flex w-full" : "hidden"
          } xl:flex xl:w-[235px] shrink-0 flex-col bg-[#2D1C15] text-white border-r border-white/10`}
        >
          <div className="px-4 pt-3.5 pb-2 border-b border-white/10">
            <div className="inline-block text-xs font-bold text-white pb-2 border-b-2 border-[#F5A638]">
              Konten
            </div>
          </div>

          <div className="px-4 pt-3.5 pb-2 flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-white/45">
            <span>Struktur Halaman</span>
            <span className="text-[#F5A638]/90">{sectionGroups.length} bagian</span>
          </div>

          <div className="flex-1 overflow-y-auto px-2.5 pb-4 space-y-1">
            {sectionGroups.map((group) => {
              const isActive = activeSection?.key === group.key;
              const slotCount =
                group.texts.length + group.photos.length + group.maps.length;
              return (
                <button
                  key={group.key}
                  type="button"
                  onClick={() => {
                    setActiveSectionKey(group.key);
                    const firstSlot =
                      group.texts[0]
                        ? { key: group.texts[0].slotKey, type: "text" as const }
                        : group.photos[0]
                        ? { key: group.photos[0].slotKey, type: "photo" as const }
                        : group.maps[0]
                        ? { key: group.maps[0].slotKey, type: "map" as const }
                        : null;
                    if (firstSlot) {
                      triggerPreviewFocus(firstSlot.key, firstSlot.type);
                    }
                    if (typeof window !== "undefined" && window.innerWidth < 1280) {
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
                    <Layers size={13} className="shrink-0 opacity-75" />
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

          {/* Footer Template Info */}
          <div className="px-4 py-3 border-t border-white/10 text-[10px] text-white/55 space-y-0.5">
            <p className="font-semibold text-white/80 truncate">{detail.name}</p>
            <p className="truncate">
              {detail.category?.name || "Wedding"} · {tierLabel}
            </p>
          </div>
        </aside>

        {/* CENTER CANVAS: Realistic Phone Mockup with Real DB Template */}
        <main
          className={`${
            mobilePanel === "canvas" ? "flex" : "hidden"
          } xl:flex flex-1 min-w-0 flex-col items-center justify-center overflow-hidden relative px-4 py-5`}
          style={{
            backgroundColor: "#F6F1E9",
            backgroundImage:
              "radial-gradient(rgba(90, 61, 40, 0.14) 1px, transparent 1px)",
            backgroundSize: "18px 18px",
          }}
        >
          {/* Phone Frame */}
          <div className="relative h-full max-h-[780px] aspect-[9/19] max-w-[390px] w-full flex flex-col bg-[#141414] rounded-[42px] p-[11px] shadow-[0_24px_60px_rgba(36,20,11,0.28)] border border-black/40">
            {/* Dynamic Island */}
            <div className="pointer-events-none absolute top-[18px] left-1/2 -translate-x-1/2 z-20 w-[104px] h-[24px] bg-black rounded-full flex items-center justify-end pr-2.5">
              <div className="w-2.5 h-2.5 rounded-full bg-[#1a2030] border border-white/10" />
            </div>

            {/* Inner Screen */}
            <div className="relative flex-1 w-full rounded-[32px] overflow-hidden bg-white flex flex-col">
              <div className="flex-1 w-full h-full overflow-hidden">
                <UnifiedTemplatePreview
                  template={previewTemplate}
                  device="mobile"
                  simulationData={simulationData}
                  photoOverrides={photoOverrides}
                  mapOverrides={mapOverrides}
                  audioUrl={effectiveAudioUrl}
                  autoPlayAudio={!isAudioMuted}
                  externalAudioMuted={isAudioMuted}
                  interactiveContentEditing={true}
                  focusSlotRequest={focusSlotRequest}
                  onSelectSlot={handleSelectSlotFromPreview}
                  onFieldUpdate={handleFieldUpdateFromPreview}
                  className="w-full h-full bg-white p-0"
                />
              </div>
            </div>
          </div>

          <p className="mt-2.5 text-[11px] text-[#7A6C61] text-center">
            Klik langsung teks atau foto di preview untuk mengedit bagian tersebut.
          </p>
        </main>

        {/* RIGHT INSPECTOR PANEL: Live Content Editor */}
        <aside
          className={`${
            mobilePanel === "inspector" ? "flex w-full" : "hidden"
          } xl:flex xl:w-[350px] 2xl:w-[380px] shrink-0 flex-col bg-white border-l border-[#E6DDD2] min-h-0`}
        >
          {/* Inspector Header */}
          <div className="px-5 py-4 border-b border-[#EFE8DE] flex items-start justify-between gap-2 shrink-0">
            <div className="min-w-0">
              <h2 className="text-[15px] font-bold text-[#24140B] truncate">
                {activeSection?.label || "Konten Undangan"}
              </h2>
              <p className="text-[11px] text-[#7C6F65] mt-0.5">
                Ubah teks, foto, dan tautan untuk bagian ini
              </p>
            </div>
            <span className="inline-flex items-center px-2 py-0.5 rounded-[4px] bg-[#FEF3DC] border border-[#F2D59B] text-[10px] font-bold text-[#8A5A12] shrink-0">
              Live Edit
            </span>
          </div>

          {/* Scrollable Fields */}
          <div
            ref={inspectorScrollRef}
            className="flex-1 overflow-y-auto px-5 py-4 space-y-6 select-text"
          >
            {/* 1. TEXT FIELDS */}
            {activeSection && activeSection.texts.length > 0 && (
              <section className="space-y-3.5">
                <div className="flex items-center justify-between">
                  <h3 className="text-[11px] font-bold uppercase tracking-wider text-[#8C7D70] flex items-center gap-1.5">
                    <Type size={13} /> Teks ({activeSection.texts.length})
                  </h3>
                </div>

                {activeSection.texts.map((slot) => {
                  const currentVal =
                    simulationData[slot.slotKey] !== undefined
                      ? simulationData[slot.slotKey]
                      : slot.defaultValue;
                  const isLong =
                    currentVal.length > 65 || slot.defaultValue.length > 65;
                  const isSelected = selectedSlotKey === slot.slotKey;

                  return (
                    <div
                      key={slot.slotKey}
                      data-inspector-slot={slot.slotKey}
                      className={`rounded-[6px] p-2.5 border transition-colors ${
                        isSelected
                          ? "border-[#F5A638] bg-[#FFFBF3]"
                          : "border-transparent bg-transparent -mx-2.5 px-2.5"
                      }`}
                    >
                      <label className="block text-xs font-semibold text-[#3B261A] mb-1.5 truncate">
                        {slot.label}
                      </label>
                      {isLong ? (
                        <textarea
                          rows={3}
                          value={currentVal}
                          onFocus={() => triggerPreviewFocus(slot.slotKey, "text")}
                          onChange={(e) =>
                            setSimulationData((prev) => ({
                              ...prev,
                              [slot.slotKey]: e.target.value,
                            }))
                          }
                          className="w-full rounded-[6px] border border-[#DDD3C7] bg-white px-3 py-2 text-xs text-[#24140B] focus:outline-none focus:border-[#3B2111] transition-colors resize-y"
                        />
                      ) : (
                        <input
                          type="text"
                          value={currentVal}
                          onFocus={() => triggerPreviewFocus(slot.slotKey, "text")}
                          onChange={(e) =>
                            setSimulationData((prev) => ({
                              ...prev,
                              [slot.slotKey]: e.target.value,
                            }))
                          }
                          className="w-full rounded-[6px] border border-[#DDD3C7] bg-white px-3 py-2 text-xs text-[#24140B] focus:outline-none focus:border-[#3B2111] transition-colors"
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
                <div className="flex items-center justify-between">
                  <h3 className="text-[11px] font-bold uppercase tracking-wider text-[#8C7D70] flex items-center gap-1.5">
                    <ImageIcon size={13} /> Foto ({activeSection.photos.length})
                  </h3>
                </div>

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
                          ? "border-[#F5A638] bg-[#FFFBF3]"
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
                            <Upload size={12} />
                            <span>
                              {isUploading
                                ? "Memuat..."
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
                <div className="flex items-center justify-between">
                  <h3 className="text-[11px] font-bold uppercase tracking-wider text-[#8C7D70] flex items-center gap-1.5">
                    <MapPin size={13} /> Google Maps ({activeSection.maps.length})
                  </h3>
                </div>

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
                        onChange={(e) =>
                          setMapOverrides((prev) => ({
                            ...prev,
                            [slot.slotKey]: e.target.value,
                          }))
                        }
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
                      {designerTemplate.backgroundMusic?.title || "Musik Latar Template"}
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

          {/* Inspector Footer */}
          <div className="px-5 py-3 border-t border-[#EFE8DE] flex items-center justify-between text-[11px] text-[#7C6F65] shrink-0 bg-[#FDFBF8]">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 size={13} className="text-emerald-600" />
              Tersinkronisasi otomatis
            </span>
            <span className="font-semibold text-[#3B2111]">{tierLabel}</span>
          </div>
        </aside>
      </div>

      {/* ================================================================= */}
      {/* 3. FULL MOBILE PREVIEW MODAL                                      */}
      {/* ================================================================= */}
      {isPreviewModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => setIsPreviewModalOpen(false)}
        >
          <div
            className="relative flex flex-col items-center max-h-[94vh]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-full flex items-center justify-between gap-4 mb-3 text-white">
              <div className="min-w-0">
                <p className="text-sm font-bold truncate">{projectTitle}</p>
                <p className="text-[11px] text-white/70 truncate">
                  Preview Undangan · {detail.name}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsPreviewModalOpen(false)}
                className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center text-white cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <div className="relative h-[82vh] max-h-[760px] aspect-[9/19] bg-[#141414] rounded-[42px] p-[11px] shadow-2xl border border-white/15 flex flex-col">
              <div className="flex-1 rounded-[32px] overflow-hidden bg-white">
                <UnifiedTemplatePreview
                  template={previewTemplate}
                  device="mobile"
                  simulationData={simulationData}
                  photoOverrides={photoOverrides}
                  mapOverrides={mapOverrides}
                  audioUrl={effectiveAudioUrl}
                  autoPlayAudio={true}
                  interactiveContentEditing={false}
                  className="w-full h-full bg-white p-0"
                />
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
          onClick={() => setShowPublishModal(false)}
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
                  Undangan <span className="font-semibold text-[#24140B]">{projectTitle}</span> akan aktif untuk tamu selama 30 hari.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowPublishModal(false)}
                className="text-[#8C7D70] hover:text-[#24140B] cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            {!hasQuotaForPublish ? (
              <div className="rounded-[6px] border border-amber-200 bg-amber-50 p-3.5 flex items-start gap-2.5 text-xs text-amber-900">
                <AlertTriangle size={16} className="shrink-0 mt-0.5 text-amber-600" />
                <div>
                  <p className="font-bold">Kuota publish Anda habis</p>
                  <p className="mt-0.5 text-amber-800">
                    Anda masih bisa menyimpan sebagai Draft, lalu beli package untuk menambah kuota publish.
                  </p>
                </div>
              </div>
            ) : (
              <>
                <div className="rounded-[6px] bg-[#FAF6F0] border border-[#EAE0D3] p-3 text-xs space-y-1">
                  <div className="flex justify-between">
                    <span className="text-[#7C6F65]">Template</span>
                    <span className="font-semibold text-[#24140B]">{detail.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#7C6F65]">Sisa kuota saat ini</span>
                    <span className="font-semibold text-[#24140B]">{quotaBalance} kuota</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#7C6F65]">Pemotongan kuota</span>
                    <span className="font-semibold text-[#8A5A12]">-1 kuota</span>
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
                    Saya sudah memeriksa konten undangan dan siap memotong 1 kuota publish.
                  </span>
                </label>
              </>
            )}

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setShowPublishModal(false)}
                className="px-4 py-2 rounded-[5px] border border-[#D4C7B8] bg-white hover:bg-[#FAF6F0] text-xs font-semibold text-[#24140B] cursor-pointer"
              >
                Batal
              </button>
              {hasQuotaForPublish ? (
                <button
                  type="button"
                  disabled={!publishChecked}
                  onClick={handleConfirmPublish}
                  className="px-4 py-2 rounded-[5px] bg-[#F5A638] hover:bg-[#E49424] disabled:opacity-50 disabled:cursor-not-allowed text-xs font-bold text-[#24140B] cursor-pointer transition-colors"
                >
                  Publish Sekarang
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
    </div>
  );
}
