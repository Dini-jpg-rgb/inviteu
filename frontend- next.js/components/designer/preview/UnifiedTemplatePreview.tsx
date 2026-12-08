"use client";

import React, { useMemo, useRef, useEffect } from "react";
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
  onFieldUpdate,
  onImagePick,
  onPhotoPick,
  onSelectSlot,
  renderSectionWrapper,
}: UnifiedTemplatePreviewProps) {
  const isElementor = Boolean(template && hasElementorRawHtml(template));
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const isSimEmpty = Object.keys(simulationData || {}).length === 0;
  const isPhotosEmpty = Object.keys(photoOverrides || {}).length === 0;
  const isMapsEmpty = Object.keys(mapOverrides || {}).length === 0;

  const elementorSrcDoc = useMemo(() => {
    if (!template || !isElementor) return "";
    return buildElementorPreviewSrcDoc(template, {
      simulationData,
      photoOverrides,
      mapOverrides: mapOverrides || template?.mapOverrides,
      videoGreetingMode,
      audioUrl: audioUrl || template.audioUrl || template.backgroundMusic?.url,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [template, isElementor, videoGreetingMode, audioUrl, isSimEmpty, isPhotosEmpty, isMapsEmpty]);

  useEffect(() => {
    if (iframeRef.current?.contentWindow && simulationData && !isSimEmpty) {
      iframeRef.current.contentWindow.postMessage(
        { type: "INVITEU_SIMULATION_UPDATE", payload: simulationData },
        "*"
      );
      Object.entries(simulationData).forEach(([slotKey, value]) => {
        iframeRef.current?.contentWindow?.postMessage(
          { type: "INVITEU_APPLY_TEXT", slotKey, value },
          "*"
        );
      });
    }
  }, [simulationData, isSimEmpty]);

  useEffect(() => {
    if (iframeRef.current?.contentWindow && photoOverrides) {
      Object.entries(photoOverrides).forEach(([slotKey, dataUrl]) => {
        if (dataUrl) {
          iframeRef.current?.contentWindow?.postMessage(
            { type: "INVITEU_APPLY_PHOTO", slotKey, dataUrl },
            "*"
          );
        }
      });
    }
  }, [photoOverrides]);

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

  useEffect(() => {
    const handleMessage = (e: MessageEvent) => {
      if (!e.data) return;
      if (e.data.type === "INVITEU_SELECT_SLOT" && onSelectSlot) {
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
      }
    };
    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, [onFieldUpdate, onImagePick, onPhotoPick, onSelectSlot]);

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

  // 1. Elementor / raw HTML iframe preview
  if (isElementor) {
    return (
      <div className="w-full h-full min-h-full bg-white overflow-hidden p-0 m-0 flex flex-col">
        {backgroundOverlayBanner}
        <div className="flex-1 min-h-0 w-full">
          <iframe
            ref={iframeRef}
            title="Pratinjau Undangan"
            sandbox="allow-scripts"
            srcDoc={elementorSrcDoc}
            onLoad={() => {
              if (iframeRef.current?.contentWindow && simulationData && !isSimEmpty) {
                iframeRef.current.contentWindow.postMessage(
                  { type: "INVITEU_SIMULATION_UPDATE", payload: simulationData },
                  "*"
                );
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
      </div>
    );
  }

  // 2. Partner catalog built-in invitation preview
  const partnerSlug = String(
    template.partnerThemeSlug || template.themeId || template.slug || ""
  ).toLowerCase();

  if (
    template.partnerThemeSlug ||
    partnerSlug === "javanesse-elegant" ||
    partnerSlug === "javanese-elegant" ||
    partnerSlug === "emerald-gold-basic" ||
    partnerSlug === "bali-tropical" ||
    partnerSlug === "wedding"
  ) {
    return (
      <div
        className={`w-full min-h-full overflow-y-auto ${className}`}
        style={{
          ...themeTokensStyle,
          minHeight: device === "desktop" ? "600px" : "100%",
          ...style,
        }}
      >
        {backgroundOverlayBanner}
        {partnerSlug === "javanesse-elegant" || partnerSlug === "javanese-elegant" ? (
          <JavaneseElegantInvitation />
        ) : partnerSlug === "emerald-gold-basic" ? (
          <EmeraldGoldBasicInvitation />
        ) : partnerSlug === "bali-tropical" ? (
          <BaliTropicalInvitation />
        ) : (
          <MogranLauraInvitation />
        )}
      </div>
    );
  }

  // 3. InviteU structured sections preview
  return (
    <div
      className={`w-full min-h-full ${className}`}
      style={{
        ...themeTokensStyle,
        minHeight: device === "desktop" ? "600px" : "100%",
        ...style,
      }}
    >
      {backgroundOverlayBanner}
      <InvitationRenderer
        sections={sections}
        emptyState={emptyState}
        renderSection={renderSectionWrapper}
      />
    </div>
  );
}
