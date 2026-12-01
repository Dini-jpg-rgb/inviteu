"use client";

import React, { useMemo, useState } from "react";
import {
  Smartphone,
  Tablet,
  Monitor,
  Palette,
  Layers,
  Download,
} from "lucide-react";
import {
  Modal,
  Segmented,
  Button,
  Tag,
  Select,
} from "antd";
import { LocalDesignerTemplate } from "@/app/(designer)/designer/DesignerTemplatesContext";
import { InvitationRenderer } from "@/components/invitations/InvitationRenderer";
import { UnifiedTemplatePreview } from "./UnifiedTemplatePreview";
import { SectionConfig } from "@/components/builder/registry";
import { GLOBAL_THEME_PRESETS } from "@/lib/theme-system";
import { SAMPLE_EVENT_MOCK_DATA } from "@/lib/validation-engine";
import { hasElementorRawHtml, buildElementorPreviewSrcDoc } from "./preview-utils";

export { SAMPLE_EVENT_MOCK_DATA };

export type PreviewDevice = "phone" | "tablet" | "desktop";

interface DesignerTemplatePreviewModalProps {
  open: boolean;
  onCancel: () => void;
  template: LocalDesignerTemplate | null;
  simulationData?: Record<string, string>;
  videoGreetingMode?: "disabled" | "watermark" | "active";
  onExportJson?: (template: LocalDesignerTemplate) => void;
  onExportZip?: (template: LocalDesignerTemplate) => void;
  onOpenDetail?: (template: LocalDesignerTemplate) => void;
}

export function DesignerTemplatePreviewModal({
  open,
  onCancel,
  template,
  simulationData,
  videoGreetingMode,
  onExportJson,
  onExportZip,
  onOpenDetail,
}: DesignerTemplatePreviewModalProps) {
  const [device, setDevice] = useState<PreviewDevice>("phone");
  const [activeSectionId, setActiveSectionId] = useState<string | null>(null);
  const [themePresetOverride, setThemePresetOverride] = useState<string>("original");

  // Kumpulkan sections dari template (read-only copy)
  const renderedSections: SectionConfig[] = useMemo(() => {
    if (!template) return [];

    const baseSections =
      template.builderDocument?.sections && template.builderDocument.sections.length > 0
        ? template.builderDocument.sections
        : template.sections || [];

    // Terapkan penimpaan tema visual sementara jika desainer ingin melihat variasi tema
    if (themePresetOverride !== "original" && GLOBAL_THEME_PRESETS[themePresetOverride]) {
      const preset = GLOBAL_THEME_PRESETS[themePresetOverride];
      return baseSections.map((sec) => ({
        ...sec,
        settings: {
          ...(sec as any).settings,
          textColor: preset.colorPalette.text,
          backgroundColor: preset.colorPalette.background,
          accentColor: preset.colorPalette.accent,
        },
      })) as SectionConfig[];
    }

    return baseSections as SectionConfig[];
  }, [template, themePresetOverride]);

  const templateForPreview = useMemo(() => {
    if (!template) return null;
    return {
      ...template,
      sections: renderedSections,
    };
  }, [template, renderedSections]);

  if (!template) return null;

  // Lebar kontainer frame berdasarkan device
  const containerWidth =
    device === "phone" ? "390px" : device === "tablet" ? "768px" : "100%";

  return (
    <Modal
      open={open}
      onCancel={onCancel}
      width="min(92vw, 960px)"
      style={{ top: 20 }}
      title={
        <div className="flex flex-wrap items-center justify-between gap-3 pr-12">
          <div className="min-w-0 max-w-full">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-['Playfair_Display'] text-[16px] font-semibold text-[#422B1C] truncate">
                {template.name}
              </span>
              <Tag color="gold" className="!rounded-[4px] uppercase font-bold text-[10px]">
                {template.packageTier || "Basic"}
              </Tag>
              <Tag className="!rounded-[4px] text-[10px]">
                {renderedSections.length} Section
              </Tag>
            </div>
            <p className="text-[11px] text-[#99918A] mb-0 mt-0.5 line-clamp-1">
              Pratinjau responsif terisolasi. Seluruh simulasi menggunakan data contoh aman tanpa memodifikasi template.
            </p>
          </div>

          {/* Device Switcher */}
          <div className="shrink-0 max-w-full flex items-center gap-2 overflow-x-auto">
            <Segmented
              value={device}
              onChange={(val) => setDevice(val as PreviewDevice)}
              className="p-1 bg-[#FAF8F5] border border-[#EAE5DF] rounded-[8px]"
              options={[
                { value: "phone", icon: <Smartphone size={14} />, label: "Mobile (390px)" },
                { value: "tablet", icon: <Tablet size={14} />, label: "Tablet (768px)" },
                { value: "desktop", icon: <Monitor size={14} />, label: "Desktop" },
              ]}
            />
          </div>
        </div>
      }
      footer={
        <div className="flex flex-wrap items-center justify-between gap-3 w-full">
          {/* Live Theme Override Simulator */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1.5 text-xs text-[#99918A]">
              <Palette size={14} className="text-[#FFAD38]" />
              <span>Simulasi Tema:</span>
            </div>
            <Select
              size="small"
              value={themePresetOverride}
              onChange={setThemePresetOverride}
              className="w-40 !text-xs"
              options={[
                { value: "original", label: "Tema Asli Template" },
                { value: "theme-minimalist", label: "Minimalist Ivory" },
                { value: "theme-elegant", label: "Elegant Gold" },
                { value: "theme-floral", label: "Floral Romance" },
                { value: "theme-modern", label: "Modern Clean" },
                { value: "theme-bali", label: "Tropical Bali" },
                { value: "theme-sage", label: "Botanical Sage" },
              ]}
            />
          </div>

          {/* Action Buttons with wrapping */}
          <div className="flex flex-wrap items-center gap-2">
            {onExportJson && (
              <Button size="small" icon={<Download size={13} />} onClick={() => onExportJson(template)}>
                Export JSON
              </Button>
            )}
            {onExportZip && (
              <Button size="small" icon={<Download size={13} />} onClick={() => onExportZip(template)}>
                Export ZIP
              </Button>
            )}
            {onOpenDetail && (
              <Button
                size="small"
                type="primary"
                onClick={() => onOpenDetail(template)}
                className="!bg-[#FFAD38] !text-[#3D2516] !font-semibold hover:!bg-[#F5A623] !border-[#FFAD38]"
              >
                Buka Detail Lengkap
              </Button>
            )}
            <Button size="small" onClick={onCancel}>
              Tutup Pratinjau
            </Button>
          </div>
        </div>
      }
    >
      <div className="space-y-3 py-1 overflow-x-hidden">
        {/* Section Jump Navigator Bar */}
        {renderedSections.length > 0 && (
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs border-b border-[#EAE5DF]">
            <span className="text-[11px] font-semibold text-[#99918A] shrink-0 mr-1 flex items-center gap-1">
              <Layers size={13} /> Navigasi:
            </span>
            {renderedSections.map((sec, idx) => {
              const isFirst = idx === 0;
              const isLast = idx === renderedSections.length - 1;
              const isActive = activeSectionId === sec.id;

              return (
                <button
                  key={sec.id}
                  onClick={() => {
                    setActiveSectionId(sec.id);
                    const el = document.getElementById(`preview-sec-${sec.id}`);
                    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
                  }}
                  className={`px-2.5 py-1 rounded-[6px] text-[11px] font-medium transition-all shrink-0 cursor-pointer ${
                    isActive
                      ? "bg-[#3D2516] text-white shadow-xs"
                      : "bg-[#FAF8F5] text-[#422B1C] hover:bg-[#EAE5DF]"
                  }`}
                >
                  {isFirst ? "1. Cover" : isLast ? `${idx + 1}. Penutup` : `${idx + 1}. ${sec.name || (sec as any).type}`}
                </button>
              );
            })}
          </div>
        )}

        {/* Viewport Frame Container */}
        <div className="flex justify-center p-4 bg-[#F2EFE9] rounded-[12px] min-h-[500px] max-h-[78vh] overflow-y-auto border border-[#EAE5DF]">
          <div
            className={`transition-all duration-300 bg-white ${
              device === "phone"
                ? "w-[390px] box-content h-[680px] rounded-[36px] border-[8px] border-[#2B231D] shadow-2xl overflow-hidden my-auto flex flex-col shrink-0"
                : device === "tablet"
                ? "w-[768px] h-[740px] rounded-[24px] border-[6px] border-[#2B231D] shadow-xl overflow-hidden my-auto flex flex-col shrink-0"
                : "w-full min-h-[600px] rounded-[10px] border border-[#EAE5DF] shadow-md flex flex-col"
            }`}
            style={{
              width: containerWidth,
              boxSizing: device === "phone" ? "content-box" : "border-box",
              maxWidth: device === "phone" ? "none" : "100%",
            }}
          >
            {/* Phone Speaker Bezel Header */}
            {device === "phone" && (
              <div className="h-5 bg-[#2B231D] flex items-center justify-center shrink-0">
                <div className="h-1 w-12 bg-stone-700 rounded-full" />
              </div>
            )}

            {/* Screen Viewport with inner scroll */}
            <div className={`flex-1 w-full min-h-0 bg-white ${device === "phone" ? "w-[390px] overflow-hidden" : "overflow-y-auto"}`}>
              <UnifiedTemplatePreview
                template={templateForPreview}
                device={device}
                simulationData={simulationData}
                photoOverrides={templateForPreview?.photoOverrides}
                mapOverrides={templateForPreview?.mapOverrides}
                videoGreetingMode={videoGreetingMode}
                className={device === "phone" ? "p-0" : "p-3 sm:p-4"}
                renderSectionWrapper={(section, index, count, renderedSection) => (
                  <div
                    key={section.id}
                    id={`preview-sec-${section.id}`}
                    className="relative transition-all rounded-lg overflow-hidden border border-transparent hover:border-[#FFAD38]/40"
                  >
                    {renderedSection}
                  </div>
                )}
              />
            </div>

            {/* Phone Home Indicator Bar */}
            {device === "phone" && (
              <div className="h-4 bg-white flex items-center justify-center pb-1 shrink-0">
                <div className="h-1 w-24 bg-stone-300 rounded-full" />
              </div>
            )}
          </div>
        </div>
      </div>
    </Modal>
  );
}
