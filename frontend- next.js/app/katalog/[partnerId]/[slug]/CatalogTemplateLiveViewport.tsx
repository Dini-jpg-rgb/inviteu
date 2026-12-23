"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { LocalDesignerTemplate } from "@/app/(designer)/designer/DesignerTemplatesContext";
import { hasElementorRawHtml } from "@/components/designer/preview/preview-utils";
import {
  getInitialTemplatePresetSectionData,
  getTemplatePresetSections,
  resolveTemplatePresetFlags,
} from "@/lib/catalog-template-builder-presets";
import { TemplateCraftSectionList } from "./TemplateCraftSectionList";

const UnifiedTemplatePreview = dynamic(
  () =>
    import("@/components/designer/preview/UnifiedTemplatePreview").then(
      (m) => m.UnifiedTemplatePreview
    ),
  { ssr: false }
);

interface CatalogTemplateLiveViewportProps {
  templateName: string;
  templateSlug: string;
  designerDetail: LocalDesignerTemplate | null;
  isLoading?: boolean;
  simulationData?: Record<string, string>;
  presetSectionData?: Record<string, any> | null;
  activeSectionKey?: string | null;
  scrollTriggerNonce?: number;
  heightClassName?: string;
}

export function CatalogTemplateLiveViewport({
  templateName,
  templateSlug,
  designerDetail,
  isLoading = false,
  simulationData,
  presetSectionData,
  activeSectionKey,
  scrollTriggerNonce = 0,
  heightClassName = "h-[600px]",
}: CatalogTemplateLiveViewportProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.65);

  const presetFlags = useMemo(
    () => resolveTemplatePresetFlags(templateSlug),
    [templateSlug]
  );

  const presetSections = useMemo(
    () => getTemplatePresetSections(presetFlags),
    [presetFlags]
  );

  const effectiveSectionData = useMemo(
    () => presetSectionData || getInitialTemplatePresetSectionData(presetFlags),
    [presetSectionData, presetFlags]
  );

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const updateScale = () => {
      const availableWidth = el.clientWidth;
      if (availableWidth > 0 && presetFlags.designWidth > 0) {
        setScale(Math.min(1, availableWidth / presetFlags.designWidth));
      }
    };

    updateScale();
    const observer = new ResizeObserver(updateScale);
    observer.observe(el);
    return () => observer.disconnect();
  }, [presetFlags.designWidth]);

  useEffect(() => {
    if (!activeSectionKey || !scrollTriggerNonce) return;
    const container = containerRef.current;
    if (!container) return;

    const target = container.querySelector(
      `[data-preview-section="${activeSectionKey}"]`
    ) as HTMLElement | null;
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [activeSectionKey, scrollTriggerNonce]);

  const hasElementor = Boolean(designerDetail && hasElementorRawHtml(designerDetail));
  const hasStructuredSections = Boolean(
    designerDetail &&
      !hasElementor &&
      Array.isArray(designerDetail.sections) &&
      designerDetail.sections.length > 0
  );

  if (isLoading) {
    return (
      <div
        className={`w-full ${heightClassName} bg-[#faf6f0] border border-[#e5dcd0] rounded-[12px] flex flex-col items-center justify-center gap-2.5 text-center px-4`}
      >
        <div className="h-6 w-6 rounded-full border-2 border-[#e5d8c8] border-t-[#3b2111] animate-spin" />
        <span className="text-xs font-medium text-[#7c6f65]">
          Memuat pratinjau {templateName}...
        </span>
      </div>
    );
  }

  if ((hasElementor || hasStructuredSections) && designerDetail) {
    const mergedSimulation = {
      ...(designerDetail.defaultSimulationData || {}),
      ...(simulationData || {}),
    };

    return (
      <div
        className={`w-full ${heightClassName} bg-white border border-[#e5dcd0] rounded-[12px] overflow-hidden shadow-sm`}
      >
        <UnifiedTemplatePreview
          template={designerDetail}
          device="phone"
          simulationData={mergedSimulation}
          photoOverrides={designerDetail.photoOverrides}
          mapOverrides={designerDetail.mapOverrides}
          videoGreetingMode="disabled"
          audioUrl={designerDetail.audioUrl || designerDetail.backgroundMusic?.url}
          autoPlayAudio={false}
          className="w-full h-full bg-white p-0"
        />
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className={`w-full ${heightClassName} bg-white border border-[#e5dcd0] rounded-[12px] overflow-y-auto overflow-x-hidden shadow-sm`}
    >
      <div
        style={{
          width: `${presetFlags.designWidth}px`,
          transform: `scale(${scale})`,
          transformOrigin: "top left",
        }}
      >
        <TemplateCraftSectionList
          flags={presetFlags}
          sections={presetSections}
          sectionData={effectiveSectionData}
        />
      </div>
    </div>
  );
}

interface CatalogTemplateCardCoverProps {
  templateName: string;
  templateSlug: string;
  thumbnailUrl?: string | null;
}

export function CatalogTemplateCardCover({
  templateName,
  templateSlug,
  thumbnailUrl,
}: CatalogTemplateCardCoverProps) {
  const boxRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.45);

  const presetFlags = useMemo(
    () => resolveTemplatePresetFlags(templateSlug),
    [templateSlug]
  );

  const initialData = useMemo(
    () => getInitialTemplatePresetSectionData(presetFlags),
    [presetFlags]
  );

  useEffect(() => {
    if (thumbnailUrl) return;
    const el = boxRef.current;
    if (!el) return;

    const update = () => {
      const w = el.clientWidth;
      if (w > 0 && presetFlags.designWidth > 0) {
        setScale(w / presetFlags.designWidth);
      }
    };

    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, [thumbnailUrl, presetFlags.designWidth]);

  if (thumbnailUrl) {
    return (
      <img
        src={thumbnailUrl}
        alt={templateName}
        className="w-full h-full object-cover"
      />
    );
  }

  return (
    <div
      ref={boxRef}
      className="w-full h-full overflow-hidden relative bg-[#f3ece2] pointer-events-none select-none"
    >
      <div
        style={{
          width: `${presetFlags.designWidth}px`,
          transform: `scale(${scale})`,
          transformOrigin: "top left",
        }}
      >
        <TemplateCraftSectionList
          flags={presetFlags}
          sections={[{ key: "cover", label: "Cover" }]}
          sectionData={initialData}
        />
      </div>
    </div>
  );
}

