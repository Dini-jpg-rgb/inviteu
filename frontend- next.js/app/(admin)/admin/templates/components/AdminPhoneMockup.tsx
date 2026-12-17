"use client";

import React, { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { AdminTemplateItem } from "../data";
import { MogranLauraInvitation } from "@/app/(designer)/designer/templates/components/MogranLauraInvitation";
import { BaliTropicalInvitation } from "@/app/(designer)/designer/templates/components/BaliTropicalInvitation";
import { EmeraldGoldBasicInvitation } from "@/app/(designer)/designer/templates/components/EmeraldGoldBasicInvitation";
import { JavaneseElegantInvitation } from "@/app/(partner)/templates/components/JavaneseElegantInvitation";
import { LocalDesignerTemplate } from "@/app/(designer)/designer/DesignerTemplatesContext";
import {
  loadTemplatesFromIndexedDB,
  loadTemplatesFromLocalStorageCache,
} from "@/lib/designer-storage";

const UnifiedTemplatePreview = dynamic(
  () =>
    import("@/components/designer/preview/UnifiedTemplatePreview").then(
      (m) => m.UnifiedTemplatePreview
    ),
  { ssr: false }
);

interface AdminPhoneMockupProps {
  template: AdminTemplateItem;
  resolvedDesignerTemplate?: LocalDesignerTemplate | null;
}

export function AdminPhoneMockup({
  template,
  resolvedDesignerTemplate,
}: AdminPhoneMockupProps) {
  const [cachedDesignerTemplate, setCachedDesignerTemplate] =
    useState<LocalDesignerTemplate | null>(null);

  useEffect(() => {
    if (resolvedDesignerTemplate) {
      setCachedDesignerTemplate(null);
      return;
    }

    let active = true;
    const matchTarget = (list: LocalDesignerTemplate[] | null) => {
      if (!list || list.length === 0) return null;
      return (
        list.find(
          (item) =>
            (template.designerTemplateId !== undefined &&
              item.id === template.designerTemplateId) ||
            (template.designerSlug && item.slug === template.designerSlug)
        ) || null
      );
    };

    if (template.designerTemplateId || template.designerSlug) {
      const fast = matchTarget(loadTemplatesFromLocalStorageCache());
      if (fast && active) setCachedDesignerTemplate(fast);

      loadTemplatesFromIndexedDB().then((idbList) => {
        if (!active) return;
        const rich = matchTarget(idbList);
        if (rich) setCachedDesignerTemplate(rich);
      });
    } else {
      setCachedDesignerTemplate(null);
    }

    return () => {
      active = false;
    };
  }, [
    resolvedDesignerTemplate,
    template.designerTemplateId,
    template.designerSlug,
    template.id,
  ]);

  const designerTemplate = resolvedDesignerTemplate || cachedDesignerTemplate;

  const isTraditional =
    template.id === "traditional" ||
    template.theme === "Traditional" ||
    template.name.toLowerCase().includes("traditional");

  const isEmerald =
    template.id === "emerald" ||
    template.id === "emerald-gold-basic" ||
    template.name.toLowerCase().includes("emerald");

  const isJavanese =
    template.id === "javanese" ||
    template.id === "javanesse-elegant" ||
    template.name.toLowerCase().includes("javanese");

  return (
    <div className="flex flex-col items-center select-none w-full max-w-[340px] sm:max-w-[380px]">
      {/* Outer Smartphone Frame (Modern iPhone Chassis) */}
      <div className="relative w-full rounded-[48px] p-2.5 sm:p-3 bg-[#111111] shadow-[0_20px_50px_rgba(0,0,0,0.35),0_0_0_1px_rgba(255,255,255,0.08)] border-2 border-neutral-800">
        {/* Hardware volume buttons simulation */}
        <div className="absolute -left-[5px] top-24 w-[3px] h-9 bg-neutral-600 rounded-l-xs" />
        <div className="absolute -left-[5px] top-36 w-[3px] h-11 bg-neutral-600 rounded-l-xs" />
        <div className="absolute -left-[5px] top-50 w-[3px] h-11 bg-neutral-600 rounded-l-xs" />
        {/* Hardware power button simulation */}
        <div className="absolute -right-[5px] top-32 w-[3px] h-14 bg-neutral-600 rounded-r-xs" />

        {/* Inner Phone Screen Container */}
        <div className="relative w-full h-[580px] sm:h-[660px] max-h-[78vh] bg-white rounded-[38px] overflow-hidden flex flex-col border border-neutral-900 shadow-inner">
          {/* iOS Dynamic Island & Status Bar */}
          <div className="absolute top-0 left-0 right-0 z-30 h-10 px-5 pt-2 flex items-center justify-between text-neutral-800 pointer-events-none bg-gradient-to-b from-white/90 via-white/50 to-transparent">
            <span className="text-[11px] font-semibold tracking-tight">9:41</span>
            {/* Dynamic Island */}
            <div className="w-20 h-4 bg-black rounded-full flex items-center justify-end px-2 space-x-1 shadow-xs">
              <div className="w-1.5 h-1.5 rounded-full bg-blue-900/80 ring-1 ring-neutral-700" />
              <div className="w-1 h-1 rounded-full bg-neutral-800" />
            </div>
            {/* Right icons (5G, Battery) */}
            <div className="flex items-center space-x-1 text-neutral-800 text-[10px] font-bold">
              <span>5G</span>
              <div className="w-4 h-2 border border-neutral-800 rounded-2xs p-[1px] flex">
                <div className="w-full h-full bg-neutral-800 rounded-3xs" />
              </div>
            </div>
          </div>

          {/* Truly Scrollable Invitation Content inside Phone Screen */}
          <div className="flex-1 w-full overflow-y-auto overflow-x-hidden relative scrollbar-none pt-8 pb-10 select-text">
            {designerTemplate ? (
              <UnifiedTemplatePreview
                template={designerTemplate}
                device="mobile"
                simulationData={designerTemplate.defaultSimulationData}
                photoOverrides={designerTemplate.photoOverrides}
                mapOverrides={designerTemplate.mapOverrides}
                videoGreetingMode="disabled"
                audioUrl={
                  designerTemplate.audioUrl ||
                  designerTemplate.backgroundMusic?.url
                }
                className="w-full min-h-full bg-white p-0"
              />
            ) : isJavanese ? (
              <JavaneseElegantInvitation />
            ) : isEmerald ? (
              <EmeraldGoldBasicInvitation />
            ) : isTraditional ? (
              <BaliTropicalInvitation />
            ) : (
              <MogranLauraInvitation />
            )}
          </div>

          {/* Bottom Home Indicator Bar */}
          <div className="absolute bottom-1.5 left-0 right-0 flex justify-center pointer-events-none z-30">
            <div className="w-24 h-1 bg-neutral-700/60 rounded-full" />
          </div>
        </div>
      </div>
    </div>
  );
}
