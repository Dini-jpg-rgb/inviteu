"use client";

import React, { useMemo, useRef, useEffect, useState, useCallback } from "react";
import dynamic from "next/dynamic";
import { LocalDesignerTemplate } from "@/app/(designer)/designer/DesignerTemplatesContext";
import { InvitationRenderer } from "@/components/invitations/InvitationRenderer";
import { SectionConfig } from "@/components/builder/registry";
import { hasElementorRawHtml, buildElementorPreviewSrcDoc } from "./preview-utils";
import { calculateLuminance } from "@/lib/palette-extractor";

const MogranLauraInvitation = dynamic(
  () =>
    import(
      "@/app/(designer)/designer/templates/components/MogranLauraInvitation"
    ).then((m) => m.MogranLauraInvitation),
  { ssr: false }
);
const BaliTropicalInvitation = dynamic(
  () =>
    import(
      "@/app/(designer)/designer/templates/components/BaliTropicalInvitation"
    ).then((m) => m.BaliTropicalInvitation),
  { ssr: false }
);
const EmeraldGoldBasicInvitation = dynamic(
  () =>
    import(
      "@/app/(designer)/designer/templates/components/EmeraldGoldBasicInvitation"
    ).then((m) => m.EmeraldGoldBasicInvitation),
  { ssr: false }
);
const JavaneseElegantInvitation = dynamic(
  () =>
    import("@/app/(partner)/templates/components/JavaneseElegantInvitation").then(
      (m) => m.JavaneseElegantInvitation
    ),
  { ssr: false }
);
const RoyalGoldInvitation = dynamic(
  () =>
    import("@/app/(partner)/templates/components/RoyalGoldInvitation").then(
      (m) => m.RoyalGoldInvitation
    ),
  { ssr: false }
);
const LaviciaInvitation = dynamic(
  () =>
    import("@/app/(partner)/templates/components/LaviciaInvitation").then(
      (m) => m.LaviciaInvitation
    ),
  { ssr: false }
);
const SoftPastelFloralInvitation = dynamic(
  () =>
    import(
      "@/app/(partner)/templates/components/SoftPastelFloralInvitation"
    ),
  { ssr: false }
);
const EnvelopeBurgundyInvitation = dynamic(
  () =>
    import("@/app/(partner)/templates/components/EnvelopeBurgundyInvitation").then(
      (m) => m.EnvelopeBurgundyInvitation
    ),
  { ssr: false }
);
const RusticGardenInvitation = dynamic(
  () =>
    import("@/app/(partner)/templates/components/RusticGardenInvitation").then(
      (m) => m.RusticGardenInvitation
    ),
  { ssr: false }
);
const RetroInvitation = dynamic(
  () => import("@/app/(partner)/templates/components/RetroInvitation"),
  { ssr: false }
);
const NavyaInvitation = dynamic(
  () =>
    import("@/app/(partner)/templates/components/NavyaInvitation").then(
      (m) => m.NavyaInvitation
    ),
  { ssr: false }
);
const VinaInvitation = dynamic(
  () =>
    import("@/app/(partner)/templates/components/VinaInvitation").then(
      (m) => m.VinaInvitation
    ),
  { ssr: false }
);
const NavyElegantInvitation = dynamic(
  () =>
    import("@/app/(partner)/templates/components/NavyElegantInvitation").then(
      (m) => m.NavyElegantInvitation
    ),
  { ssr: false }
);
const EleganBrownInvitation = dynamic(
  () =>
    import("@/app/(partner)/templates/components/EleganBrownInvitation").then(
      (m) => m.EleganBrownInvitation
    ),
  { ssr: false }
);
const SoftMocaInvitation = dynamic(
  () =>
    import("@/app/(partner)/templates/components/SoftMocaInvitation").then(
      (m) => m.SoftMocaInvitation
    ),
  { ssr: false }
);

export type PreviewDevice = "phone" | "tablet" | "desktop" | "mobile";

export interface UnifiedTemplatePreviewProps {
  template: Partial<LocalDesignerTemplate> | any | null;
  device?: PreviewDevice;
  className?: string;
  style?: React.CSSProperties;
  emptyState?: React.ReactNode;
  simulationData?: Record<string, string>;
  photoOverrides?: Record<string, string>;
  mapOverrides?: Record<string, string>;
  videoGreetingMode?: "disabled" | "watermark" | "active";
  audioUrl?: string;
  autoPlayAudio?: boolean;
  externalAudioMuted?: boolean;
  interactiveContentEditing?: boolean;
  lockedSlotKeys?: string[];
  focusSlotRequest?: {
    slotKey: string;
    slotType: "text" | "photo" | "map";
    nonce: number;
  } | null;
  onAudioToggle?: (isPlaying: boolean) => void;
  onFieldUpdate?: (fieldKey: string, value: string) => void;
  onImagePick?: (fieldKey: string) => void;
  onPhotoPick?: (slotKey: string, fieldKey?: string) => void;
  onSelectSlot?: (slotKey: string, slotType?: "text" | "photo" | "map") => void;
  renderSectionWrapper?: (
    section: SectionConfig,
    index: number,
    total: number,
    renderedNode: React.ReactNode
  ) => React.ReactNode;
}

export function UnifiedTemplatePreview({
  template,
  device = "phone",
  className = "",
  style = {},
  emptyState,
  simulationData,
  photoOverrides,
  mapOverrides,
  videoGreetingMode = "disabled",
  audioUrl,
  autoPlayAudio = true,
  externalAudioMuted = false,
  interactiveContentEditing = false,
  lockedSlotKeys,
  focusSlotRequest,
  onAudioToggle,
  onFieldUpdate,
  onImagePick,
  onPhotoPick,
  onSelectSlot,
  renderSectionWrapper,
}: UnifiedTemplatePreviewProps) {
  const isElementor = Boolean(template && hasElementorRawHtml(template));
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const userMutedRef = useRef(false);
  const prevPhotoOverridesRef = useRef<Record<string, string>>({});
  const savedScrollYRef = useRef<number>(0);
  const [isAudioMuted, setIsAudioMuted] = useState(false);
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);

  const effectiveAudioUrl = (
    audioUrl ||
    template?.audioUrl ||
    template?.backgroundMusic?.url ||
    ""
  ).trim();

  const isSimEmpty = Object.keys(simulationData || {}).length === 0;
  const isPhotosEmpty = Object.keys(photoOverrides || {}).length === 0;

  const templateIdKey = template?.id;
  const templateHtmlKey = template?.combinedRawHtml || "";
  const templateCssKey = template?.combinedRawCss || "";
  const templateSectionsRef = template?.sections;

  const simulationDataRef = useRef(simulationData);
  const photoOverridesRef = useRef(photoOverrides);
  const mapOverridesRef = useRef(mapOverrides);
  const prevSimulationDataRef = useRef<Record<string, string>>({});
  simulationDataRef.current = simulationData;
  photoOverridesRef.current = photoOverrides;
  mapOverridesRef.current = mapOverrides;

  const lockedSlotsSignature = useMemo(
    () => JSON.stringify([...(lockedSlotKeys || [])].sort()),
    [lockedSlotKeys]
  );

  const elementorSrcDoc = useMemo(() => {
    if (!template || !isElementor) return "";
    return buildElementorPreviewSrcDoc(template, {
      simulationData: simulationDataRef.current,
      photoOverrides: photoOverridesRef.current,
      mapOverrides: mapOverridesRef.current || template?.mapOverrides,
      videoGreetingMode,
      audioUrl: effectiveAudioUrl,
      interactiveContentEditing,
      disableBuiltInAudio: true,
      lockedSlotKeys,
    });
    // NEVER rebuild/reload iframe on text, photo, or map edits — those stream at 0ms via postMessage!
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [templateIdKey, templateHtmlKey, templateCssKey, templateSectionsRef, isElementor, videoGreetingMode, interactiveContentEditing, lockedSlotsSignature]);

  // Reset manual mute when switching audio track
  useEffect(() => {
    userMutedRef.current = false;
    setIsAudioMuted(false);
    setAutoplayBlocked(false);
  }, [effectiveAudioUrl]);

  // Auto-play template music on preview open & handle browser autoplay policy gracefully
  useEffect(() => {
    const audioEl = audioRef.current;
    if (!audioEl) return;

    if (!effectiveAudioUrl || !autoPlayAudio || externalAudioMuted) {
      audioEl.pause();
      setIsAudioPlaying(false);
      return;
    }

    if (userMutedRef.current) {
      audioEl.pause();
      setIsAudioPlaying(false);
      return;
    }

    let cancelled = false;
    let detachGestureListeners: (() => void) | null = null;

    const attemptPlay = () => {
      if (cancelled || userMutedRef.current || !audioRef.current) return;
      audioRef.current.muted = false;
      const playPromise = audioRef.current.play();
      if (playPromise && typeof playPromise.then === "function") {
        playPromise
          .then(() => {
            if (cancelled) return;
            setIsAudioPlaying(true);
            setIsAudioMuted(false);
            setAutoplayBlocked(false);
          })
          .catch(() => {
            if (cancelled) return;
            setIsAudioPlaying(false);
            setAutoplayBlocked(true);

            const resumeOnGesture = (ev: Event) => {
              const target = ev.target as HTMLElement | null;
              if (target?.closest?.('[data-inviteu-music-control="true"]')) {
                cleanupGesture();
                return;
              }
              cleanupGesture();
              if (!cancelled && !userMutedRef.current && autoPlayAudio && !externalAudioMuted) {
                attemptPlay();
              }
            };
            const cleanupGesture = () => {
              window.removeEventListener("pointerdown", resumeOnGesture, true);
              window.removeEventListener("keydown", resumeOnGesture, true);
              detachGestureListeners = null;
            };
            detachGestureListeners = cleanupGesture;
            window.addEventListener("pointerdown", resumeOnGesture, { once: true, capture: true });
            window.addEventListener("keydown", resumeOnGesture, { once: true, capture: true });
          });
      }
    };

    attemptPlay();

    return () => {
      cancelled = true;
      if (detachGestureListeners) detachGestureListeners();
      audioEl.pause();
    };
  }, [effectiveAudioUrl, autoPlayAudio, externalAudioMuted]);

  const handleTogglePreviewAudio = useCallback(
    (e: React.MouseEvent<HTMLButtonElement>) => {
      e.preventDefault();
      e.stopPropagation();
      const audioEl = audioRef.current;
      if (!audioEl) return;

      if (isAudioPlaying && !isAudioMuted) {
        userMutedRef.current = true;
        audioEl.muted = true;
        audioEl.pause();
        setIsAudioMuted(true);
        setIsAudioPlaying(false);
        setAutoplayBlocked(false);
        onAudioToggle?.(false);
      } else {
        userMutedRef.current = false;
        setIsAudioMuted(false);
        audioEl.muted = false;
        audioEl
          .play()
          .then(() => {
            setIsAudioPlaying(true);
            setAutoplayBlocked(false);
            onAudioToggle?.(true);
          })
          .catch(() => {
            setIsAudioPlaying(false);
          });
      }
    },
    [isAudioPlaying, isAudioMuted, onAudioToggle]
  );

  useEffect(() => {
    const win = iframeRef.current?.contentWindow;
    if (!win || !simulationData) return;
    const prev = prevSimulationDataRef.current || {};
    const changedEntries = Object.entries(simulationData).filter(
      ([slotKey, value]) => prev[slotKey] !== value
    );
    if (changedEntries.length === 0) return;

    changedEntries.forEach(([slotKey, value]) => {
      win.postMessage({ type: "INVITEU_APPLY_TEXT", slotKey, value }, "*");
    });
    prevSimulationDataRef.current = { ...simulationData };
  }, [simulationData]);

  useEffect(() => {
    const win = iframeRef.current?.contentWindow;
    const current = photoOverrides || {};
    const prev = prevPhotoOverridesRef.current || {};

    if (win) {
      Object.entries(current).forEach(([slotKey, dataUrl]) => {
        if (dataUrl && prev[slotKey] !== dataUrl) {
          win.postMessage({ type: "INVITEU_APPLY_PHOTO", slotKey, dataUrl }, "*");
        }
      });

      Object.keys(prev).forEach((oldKey) => {
        if (prev[oldKey] && !current[oldKey]) {
          win.postMessage({ type: "INVITEU_RESET_PHOTO", slotKey: oldKey }, "*");
        }
      });
    }

    prevPhotoOverridesRef.current = { ...current };
  }, [photoOverrides]);

  useEffect(() => {
    if (focusSlotRequest && iframeRef.current?.contentWindow) {
      iframeRef.current.contentWindow.postMessage(
        {
          type: "INVITEU_FOCUS_SLOT",
          slotKey: focusSlotRequest.slotKey,
          slotType: focusSlotRequest.slotType,
        },
        "*"
      );
    }
  }, [focusSlotRequest]);

  useEffect(() => {
    if (iframeRef.current?.contentWindow && mapOverrides) {
      Object.entries(mapOverrides).forEach(([slotKey, url]) => {
        iframeRef.current?.contentWindow?.postMessage(
          { type: "INVITEU_APPLY_MAP", slotKey, url },
          "*"
        );
      });
    }
  }, [mapOverrides]);

  useEffect(() => {
    if (iframeRef.current?.contentWindow) {
      iframeRef.current.contentWindow.postMessage(
        {
          type: "INVITEU_AUDIO_UPDATE",
          audioUrl: audioUrl || template?.audioUrl || template?.backgroundMusic?.url || "",
        },
        "*"
      );
    }
  }, [audioUrl, template?.audioUrl, template?.backgroundMusic?.url]);

  const syncAllOverridesToIframe = useCallback(() => {
    const win = iframeRef.current?.contentWindow;
    if (!win) return;
    const sim = simulationDataRef.current;
    if (sim && Object.keys(sim).length > 0) {
      win.postMessage({ type: "INVITEU_SIMULATION_UPDATE", payload: sim }, "*");
      prevSimulationDataRef.current = { ...sim };
    }
    const photos = photoOverridesRef.current;
    if (photos && Object.keys(photos).length > 0) {
      Object.entries(photos).forEach(([slotKey, dataUrl]) => {
        if (dataUrl) {
          win.postMessage({ type: "INVITEU_APPLY_PHOTO", slotKey, dataUrl }, "*");
        }
      });
      prevPhotoOverridesRef.current = { ...photos };
    }
    const maps = mapOverridesRef.current || template?.mapOverrides;
    if (maps && Object.keys(maps).length > 0) {
      Object.entries(maps).forEach(([slotKey, url]) => {
        win.postMessage({ type: "INVITEU_APPLY_MAP", slotKey, url }, "*");
      });
    }
    if (savedScrollYRef.current > 0) {
      win.postMessage(
        { type: "INVITEU_RESTORE_SCROLL", scrollY: savedScrollYRef.current },
        "*"
      );
    }
  }, [template?.mapOverrides]);

  useEffect(() => {
    const handleMessage = (e: MessageEvent) => {
      if (!e.data) return;
      // Only handle messages emitted by THIS component's own iframe instance
      if (iframeRef.current?.contentWindow && e.source !== iframeRef.current.contentWindow) {
        return;
      }
      if (e.data.type === "INVITEU_SCROLL_POS" && typeof e.data.scrollY === "number") {
        savedScrollYRef.current = e.data.scrollY;
      } else if (e.data.type === "INVITEU_IFRAME_READY") {
        syncAllOverridesToIframe();
      } else if (e.data.type === "INVITEU_SELECT_SLOT" && onSelectSlot) {
        onSelectSlot(e.data.slotKey, e.data.slotType);
      } else if (
        (e.data.type === "INVITEU_TEXT_UPDATE" || e.data.type === "INVITEU_FIELD_UPDATE") &&
        onFieldUpdate
      ) {
        onFieldUpdate(e.data.slotKey || e.data.fieldKey, e.data.value);
      } else if (e.data.type === "INVITEU_PHOTO_PICK" && onPhotoPick) {
        onPhotoPick(e.data.slotKey, e.data.fieldKey);
      } else if (e.data.type === "INVITEU_IMAGE_PICK" && onImagePick) {
        onImagePick(e.data.fieldKey);
      } else if (
        e.data.type === "INVITEU_OPEN_EXTERNAL_URL" &&
        typeof e.data.url === "string" &&
        /^https?:\/\//i.test(e.data.url.trim())
      ) {
        window.open(e.data.url.trim(), "_blank", "noopener,noreferrer");
      }
    };
    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, [onFieldUpdate, onImagePick, onPhotoPick, onSelectSlot, syncAllOverridesToIframe]);

  const sections: SectionConfig[] = useMemo(() => {
    if (!template) return [];
    if (
      Array.isArray(template.builderDocument?.sections) &&
      template.builderDocument.sections.length > 0
    ) {
      return template.builderDocument.sections;
    }
    if (Array.isArray(template.sections) && template.sections.length > 0) {
      return template.sections;
    }
    return [];
  }, [template]);

  const themeTokensStyle = useMemo(() => {
    const rawTokens =
      template?.theme_tokens?.colors ||
      template?.theme_tokens ||
      template?.themeTokens?.colors ||
      template?.themeTokens ||
      template?.designTokens?.colors ||
      template?.themeConfig?.colorPalette ||
      template?.theme?.themeConfig?.colorPalette ||
      null;

    const primary = rawTokens?.primary || template?.primaryColor || "#3D2516";
    const secondary = rawTokens?.secondary || template?.secondaryColor || "#F5A638";
    const accent = rawTokens?.accent || "#F5A638";
    const background = rawTokens?.background || "#FFFFFF";
    const surface = rawTokens?.surface || "#FFFFFF";
    const text = rawTokens?.text || "#2B180E";
    const textSecondary = rawTokens?.textSecondary || "#7A6B63";
    const border = rawTokens?.border || "#EAE4DC";
    const buttonBg = rawTokens?.buttonBg || primary;
    const buttonText =
      rawTokens?.buttonText || (calculateLuminance(buttonBg) > 140 ? "#1A1A1A" : "#FFFFFF");
    const fontFamily =
      rawTokens?.fontFamily || template?.themeConfig?.typography?.fontFamily || "inherit";

    return {
      "--primary-color": primary,
      "--secondary-color": secondary,
      "--accent-color": accent,
      "--bg-color": background,
      "--surface-color": surface,
      "--text-color": text,
      "--text-secondary": textSecondary,
      "--border-color": border,
      "--button-bg": buttonBg,
      "--button-text": buttonText,
      fontFamily,
    } as React.CSSProperties;
  }, [template]);

  if (!template) {
    return emptyState ? <>{emptyState}</> : null;
  }

  const bgMedia = template?.backgroundMedia as
    | { type?: "none" | "image" | "video"; url?: string }
    | undefined;
  const hasBgMedia =
    bgMedia && (bgMedia.type === "image" || bgMedia.type === "video") && Boolean(bgMedia.url);

  const backgroundOverlayBanner = hasBgMedia ? (
    <div className="relative w-full h-48 overflow-hidden bg-black shrink-0">
      {bgMedia.type === "video" ? (
        <video
          src={bgMedia.url}
          autoPlay
          loop
          muted
          playsInline
          className="w-full h-full object-cover"
        />
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={bgMedia.url}
          alt="Background Template"
          className="w-full h-full object-cover"
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/15 to-transparent flex items-end p-3">
        <span className="text-[11px] font-semibold text-white bg-black/45 px-2.5 py-0.5 rounded-full backdrop-blur-xs">
          {bgMedia.type === "video" ? "Background Video Aktif" : "Background Foto Aktif"}
        </span>
      </div>
    </div>
  ) : null;

  const musicButtonNode = effectiveAudioUrl ? (
    <>
      <audio
        ref={audioRef}
        src={effectiveAudioUrl}
        loop
        preload="auto"
        playsInline
        onPlay={() => setIsAudioPlaying(true)}
        onPause={() => setIsAudioPlaying(false)}
        className="hidden"
      />
      <div
        data-inviteu-music-control="true"
        className="pointer-events-none absolute bottom-5 right-5 z-30 flex items-center gap-2"
      >
        {autoplayBlocked && !isAudioMuted && !isAudioPlaying && (
          <button
            type="button"
            onClick={handleTogglePreviewAudio}
            className="pointer-events-auto rounded-full bg-[#361E10]/92 px-3 py-1.5 text-[11px] font-semibold text-[#FCE9C8] shadow-md border border-[#F5A638]/70 backdrop-blur-xs hover:bg-[#4A2B18] transition-colors cursor-pointer"
          >
            Putar Musik
          </button>
        )}
        <button
          type="button"
          onClick={handleTogglePreviewAudio}
          title={
            isAudioPlaying && !isAudioMuted
              ? "Bisukan musik latar"
              : "Nyalakan musik latar"
          }
          aria-label={
            isAudioPlaying && !isAudioMuted
              ? "Bisukan musik latar"
              : "Nyalakan musik latar"
          }
          aria-pressed={isAudioMuted || !isAudioPlaying}
          className={`pointer-events-auto relative flex h-11 w-11 items-center justify-center rounded-full border-2 shadow-lg transition-all duration-200 hover:scale-105 cursor-pointer ${isAudioPlaying && !isAudioMuted
            ? "bg-[#361E10] text-[#F5A638] border-[#F5A638]"
            : "bg-[#5A4A40] text-[#F3EAE0] border-[#C4B4A6]"
            }`}
        >
          {isAudioPlaying && !isAudioMuted && (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-[-3px] rounded-full border-2 border-[#F5A638]/60 animate-ping"
              style={{ animationDuration: "2.2s" }}
            />
          )}
          {isAudioPlaying && !isAudioMuted ? (
            <svg
              viewBox="0 0 24 24"
              width="20"
              height="20"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M9 18V5l12-2v13" />
              <circle cx="6" cy="18" r="3" />
              <circle cx="18" cy="16" r="3" />
            </svg>
          ) : (
            <svg
              viewBox="0 0 24 24"
              width="20"
              height="20"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M9 18V5l12-2v13" opacity="0.55" />
              <circle cx="6" cy="18" r="3" opacity="0.55" />
              <circle cx="18" cy="16" r="3" opacity="0.55" />
              <line x1="3" y1="3" x2="21" y2="21" strokeWidth="2.4" />
            </svg>
          )}
        </button>
      </div>
    </>
  ) : null;

  // 1. Elementor / raw HTML iframe preview
  if (isElementor) {
    return (
      <div className="relative w-full h-full min-h-full bg-white overflow-hidden p-0 m-0 flex flex-col">
        {backgroundOverlayBanner}
        <div className="flex-1 min-h-0 w-full">
          <iframe
            ref={iframeRef}
            title="Pratinjau Undangan"
            sandbox="allow-scripts allow-forms allow-popups allow-popups-to-escape-sandbox"
            allow="autoplay"
            srcDoc={elementorSrcDoc}
            onLoad={() => {
              const win = iframeRef.current?.contentWindow;
              if (!win) return;
              syncAllOverridesToIframe();
              window.setTimeout(syncAllOverridesToIframe, 60);
              if (videoGreetingMode !== "disabled" && interactiveContentEditing) {
                window.setTimeout(() => {
                  win.postMessage({ type: "INVITEU_SCROLL_TO_ADDON" }, "*");
                }, 120);
              }
            }}
            className="w-full h-full border-0 block p-0 m-0"
            style={{
              minHeight: device === "desktop" ? "600px" : "100%",
              height: "100%",
              ...style,
            }}
          />
        </div>
        {musicButtonNode}
      </div>
    );
  }

  // 2. Partner catalog built-in invitation preview
  const partnerSlug = String(
    template.partnerThemeSlug || template.themeId || template.slug || ""
  ).toLowerCase();

  const isSoftMoca = partnerSlug === "soft-moca" || partnerSlug === "soft_moca";
  const isEleganBrown =
    partnerSlug === "elegan-brown" || partnerSlug === "elegan_brown";
  const isNavyElegant =
    partnerSlug === "navy-elegant" || partnerSlug === "navy_elegant";
  const isVina = partnerSlug === "vina";
  const isNavya = partnerSlug === "navya";
  const isRetro = partnerSlug === "retro";
  const isRusticGarden =
    partnerSlug === "rustic-garden" || partnerSlug === "rustic_garden";
  const isEnvelopeBurgundy =
    partnerSlug === "envelope-burgundy" || partnerSlug === "envelope_burgundy";
  const isSoftPastelFloral =
    partnerSlug === "soft-pastel-floral" ||
    partnerSlug === "soft_pastel_floral";
  const isLavicia = partnerSlug === "lavicia";
  const isRoyalGold =
    partnerSlug === "royal-gold" ||
    partnerSlug === "royal_gold" ||
    partnerSlug === "royalgold";
  const isJavanese =
    partnerSlug === "javanesse-elegant" || partnerSlug === "javanese-elegant";
  const isEmerald =
    partnerSlug === "emerald-gold-basic" || partnerSlug === "emerald_gold_basic";
  const isBali = partnerSlug === "bali-tropical";

  if (
    template.partnerThemeSlug ||
    isSoftMoca ||
    isEleganBrown ||
    isNavyElegant ||
    isVina ||
    isNavya ||
    isRetro ||
    isRusticGarden ||
    isEnvelopeBurgundy ||
    isSoftPastelFloral ||
    isLavicia ||
    isRoyalGold ||
    isJavanese ||
    isEmerald ||
    isBali ||
    partnerSlug === "wedding"
  ) {
    const partnerDesignWidth =
      isNavyElegant || isEleganBrown || isSoftMoca ? 585 : isVina ? 440 : 390;
    const shouldScaleToPhone =
      partnerDesignWidth > 390 && (device === "phone" || device === "mobile");
    const phoneScale = shouldScaleToPhone ? 390 / partnerDesignWidth : 1;

    const partnerComponent = isSoftMoca ? (
      <SoftMocaInvitation />
    ) : isEleganBrown ? (
      <EleganBrownInvitation />
    ) : isNavyElegant ? (
      <NavyElegantInvitation />
    ) : isVina ? (
      <VinaInvitation />
    ) : isNavya ? (
      <NavyaInvitation />
    ) : isRetro ? (
      <RetroInvitation />
    ) : isRusticGarden ? (
      <RusticGardenInvitation />
    ) : isEnvelopeBurgundy ? (
      <EnvelopeBurgundyInvitation />
    ) : isSoftPastelFloral ? (
      <SoftPastelFloralInvitation />
    ) : isLavicia ? (
      <LaviciaInvitation />
    ) : isRoyalGold ? (
      <RoyalGoldInvitation />
    ) : isJavanese ? (
      <JavaneseElegantInvitation />
    ) : isEmerald ? (
      <EmeraldGoldBasicInvitation />
    ) : isBali ? (
      <BaliTropicalInvitation />
    ) : (
      <MogranLauraInvitation />
    );

    return (
      <div
        className={`relative w-full h-full min-h-full overflow-hidden ${className}`}
        style={{
          ...themeTokensStyle,
          minHeight: device === "desktop" ? "600px" : "100%",
          ...style,
        }}
      >
        <div className="w-full h-full overflow-y-auto overflow-x-hidden">
          {backgroundOverlayBanner}
          {shouldScaleToPhone ? (
            <div
              style={{
                width: `${partnerDesignWidth}px`,
                transform: `scale(${phoneScale})`,
                transformOrigin: "top left",
              }}
            >
              {partnerComponent}
            </div>
          ) : (
            partnerComponent
          )}
        </div>
        {musicButtonNode}
      </div>
    );
  }

  // 3. InviteU structured sections preview
  return (
    <div
      className={`relative w-full h-full min-h-full overflow-hidden ${className}`}
      style={{
        ...themeTokensStyle,
        minHeight: device === "desktop" ? "600px" : "100%",
        ...style,
      }}
    >
      <div className="w-full h-full overflow-y-auto overflow-x-hidden">
        {backgroundOverlayBanner}
        <InvitationRenderer
          sections={sections}
          emptyState={emptyState}
          renderSection={renderSectionWrapper}
        />
      </div>
      {musicButtonNode}
    </div>
  );
}
