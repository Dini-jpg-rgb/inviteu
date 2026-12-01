"use client";

import React, { useMemo, useRef, useEffect } from "react";
import { LocalDesignerTemplate } from "@/app/(designer)/designer/DesignerTemplatesContext";
import { InvitationRenderer } from "@/components/invitations/InvitationRenderer";
import { SectionConfig } from "@/components/builder/registry";
import { hasElementorRawHtml, buildElementorPreviewSrcDoc } from "./preview-utils";
import { calculateLuminance } from "@/lib/palette-extractor";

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

/**
 * Komponen Renderer Pratinjau Terpusat (InviteU Designer Workspace)
 *
 * Menerapkan urutan prioritas rendering:
 * 1. JSON HTML/CSS (Elementor / UiChemy raw_html) -> Iframe Sandboxed dengan srcDoc penuh
 * 2. JSON Skema InviteU (sections / widgets / blocks) -> WIDGET_REGISTRY + Injeksi theme_tokens
 * 3. JSON Custom / Struktur Umum -> Fallback Visual Generik (tanpa kotak peringatan error)
 */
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
  // 1. Cek apakah template menggunakan Elementor / UiChemy raw_html
  const isElementor = Boolean(template && hasElementorRawHtml(template));
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const isSimEmpty = Object.keys(simulationData || {}).length === 0;
  const isPhotosEmpty = Object.keys(photoOverrides || {}).length === 0;
  const isMapsEmpty = Object.keys(mapOverrides || {}).length === 0;

  // Bangun dokumen iframe jika Elementor / UiChemy
  // Menjaga agar iframe tidak reload saat user mengetik karakter demi karakter (live update via postMessage)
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

  // Efek postMessage untuk pembaruan live DOM di dalam iframe tanpa reload
  useEffect(() => {
    if (iframeRef.current?.contentWindow && simulationData && !isSimEmpty) {
      iframeRef.current.contentWindow.postMessage(
        {
          type: "INVITEU_SIMULATION_UPDATE",
          payload: simulationData,
        },
        "*"
      );
      Object.entries(simulationData).forEach(([slotKey, value]) => {
        iframeRef.current?.contentWindow?.postMessage(
          {
            type: "INVITEU_APPLY_TEXT",
            slotKey,
            value,
          },
          "*"
        );
      });
    }
  }, [simulationData, isSimEmpty]);

  // Efek postMessage untuk pembaruan live foto di dalam iframe tanpa reload
  useEffect(() => {
    if (iframeRef.current?.contentWindow && photoOverrides) {
      Object.entries(photoOverrides).forEach(([slotKey, dataUrl]) => {
        if (dataUrl) {
          iframeRef.current?.contentWindow?.postMessage(
            {
              type: "INVITEU_APPLY_PHOTO",
              slotKey,
              dataUrl,
            },
            "*"
          );
        }
      });
    }
  }, [photoOverrides]);

  // Efek postMessage untuk pembaruan live link Google Maps di dalam iframe tanpa reload
  useEffect(() => {
    if (iframeRef.current?.contentWindow && mapOverrides) {
      Object.entries(mapOverrides).forEach(([slotKey, url]) => {
        iframeRef.current?.contentWindow?.postMessage(
          {
            type: "INVITEU_APPLY_MAP",
            slotKey,
            url,
          },
          "*"
        );
      });
    }
  }, [mapOverrides]);

  // Efek postMessage untuk pembaruan audioUrl tanpa reload iframe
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

  // Listener untuk pesan dari iframe (double-click text update atau image/photo click / slot select)
  useEffect(() => {
    const handleMessage = (e: MessageEvent) => {
      if (!e.data) return;
      if (e.data.type === "INVITEU_SELECT_SLOT" && onSelectSlot) {
        onSelectSlot(e.data.slotKey, e.data.slotType);
      } else if ((e.data.type === "INVITEU_TEXT_UPDATE" || e.data.type === "INVITEU_FIELD_UPDATE") && onFieldUpdate) {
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

  // 2. Kumpulkan sections untuk skema InviteU / JSON custom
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

  // 3. Ekstrak theme_tokens (warna & font) untuk disuntikkan ke container CSS Variables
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
    const secondary = rawTokens?.secondary || template?.secondaryColor || "#FFAD38";
    const accent = rawTokens?.accent || "#FFAD38";
    const background = rawTokens?.background || "#FFFFFF";
    const surface = rawTokens?.surface || "#FFFFFF";
    const text = rawTokens?.text || "#2C1810";
    const textSecondary = rawTokens?.textSecondary || "#7A6B63";
    const border = rawTokens?.border || "#EAE5DF";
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

  // ---------------------------------------------------------------------------
  // A. PRIORITAS 1: JSON HTML/CSS (Elementor / UiChemy raw_html) -> Iframe
  // ---------------------------------------------------------------------------
  if (isElementor) {
    return (
      <div className="w-full h-full min-h-full bg-white overflow-hidden p-0 m-0">
        <iframe
          ref={iframeRef}
          title="Pratinjau Undangan"
          sandbox="allow-scripts"
          srcDoc={elementorSrcDoc}
          onLoad={() => {
            if (iframeRef.current?.contentWindow && simulationData && !isSimEmpty) {
              iframeRef.current.contentWindow.postMessage(
                {
                  type: "INVITEU_SIMULATION_UPDATE",
                  payload: simulationData,
                },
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
    );
  }

  // ---------------------------------------------------------------------------
  // B & C. PRIORITAS 2 & 3: JSON Skema InviteU & Fallback Visual Generik
  // ---------------------------------------------------------------------------
  return (
    <div
      className={`w-full min-h-full ${className}`}
      style={{
        ...themeTokensStyle,
        minHeight: device === "desktop" ? "600px" : "100%",
        ...style,
      }}
    >
      <InvitationRenderer
        sections={sections}
        emptyState={emptyState}
        renderSection={renderSectionWrapper}
      />
    </div>
  );
}
