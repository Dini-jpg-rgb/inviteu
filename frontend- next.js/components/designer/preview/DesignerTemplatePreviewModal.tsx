"use client";

import React, { useMemo, useState } from "react";
import { Smartphone, Tablet, Monitor, Download } from "lucide-react";
import { Modal, Segmented, Button } from "antd";
import { LocalDesignerTemplate } from "@/app/(designer)/designer/DesignerTemplatesContext";
import { getTierLabel } from "@/app/(designer)/designer/utils/tierUtils";
import { UnifiedTemplatePreview } from "./UnifiedTemplatePreview";
import { SectionConfig } from "@/components/builder/registry";
import { SAMPLE_EVENT_MOCK_DATA } from "@/lib/validation-engine";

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

  const renderedSections: SectionConfig[] = useMemo(() => {
    if (!template) return [];
    const baseSections =
      template.builderDocument?.sections && template.builderDocument.sections.length > 0
        ? template.builderDocument.sections
        : template.sections || [];
    return baseSections as SectionConfig[];
  }, [template]);

  const templateForPreview = useMemo(() => {
    if (!template) return null;
    return {
      ...template,
      sections: renderedSections,
    };
  }, [template, renderedSections]);

  if (!template) return null;

  const tierLabel = getTierLabel(template.packageTier);
  const containerWidth =
    device === "phone" ? "390px" : device === "tablet" ? "768px" : "100%";

  return (
    <Modal
      open={open}
      onCancel={onCancel}
      width="min(92vw, 960px)"
      style={{ top: 20 }}
      title={
        <div className="flex flex-wrap items-center justify-between gap-3 pr-10">
          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <span className="text-[15px] font-bold text-[#24140B] truncate">
              {template.name}
            </span>
            <span className="rounded bg-[#FAF1E2] border border-[#E5CFAF] px-2 py-0.5 text-[11px] font-bold text-[#6E4411]">
              {tierLabel}
            </span>
            <span className="text-xs font-normal text-[#7A6C61]">
              {template.category_name} · {template.style || template.themeCategory}
            </span>
          </div>

          <Segmented
            size="small"
            value={device}
            onChange={(val) => setDevice(val as PreviewDevice)}
            options={[
              { value: "phone", icon: <Smartphone size={13} />, label: "Mobile" },
              { value: "tablet", icon: <Tablet size={13} />, label: "Tablet" },
              { value: "desktop", icon: <Monitor size={13} />, label: "Desktop" },
            ]}
          />
        </div>
      }
      footer={
        <div className="flex flex-wrap items-center justify-end gap-2 w-full">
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
              className="!bg-[#F5A638] !text-[#24140B] !font-semibold hover:!bg-[#E39422] !border-[#F5A638]"
            >
              Kelola Template
            </Button>
          )}
          <Button size="small" onClick={onCancel}>
            Tutup
          </Button>
        </div>
      }
    >
      <div className="py-1 overflow-x-hidden">
        <div className="flex justify-center p-4 bg-[#EFEAE2] rounded-md min-h-[500px] max-h-[76vh] overflow-y-auto border border-[#E4DDD4]">
          <div
            className={`transition-all duration-200 bg-white ${
              device === "phone"
                ? "w-[390px] box-content h-[640px] rounded-[16px] border-[6px] border-[#24140B] shadow-lg overflow-hidden my-auto flex flex-col shrink-0"
                : device === "tablet"
                ? "w-[768px] h-[680px] rounded-[12px] border-[5px] border-[#24140B] shadow-md overflow-hidden my-auto flex flex-col shrink-0"
                : "w-full min-h-[580px] rounded-md border border-[#E4DDD4] shadow-sm flex flex-col"
            }`}
            style={{
              width: containerWidth,
              boxSizing: device === "phone" ? "content-box" : "border-box",
              maxWidth: device === "phone" ? "none" : "100%",
            }}
          >
            <div className="flex-1 w-full min-h-0 bg-white overflow-y-auto">
              <UnifiedTemplatePreview
                template={templateForPreview}
                device={device}
                simulationData={simulationData}
                photoOverrides={templateForPreview?.photoOverrides}
                mapOverrides={templateForPreview?.mapOverrides}
                videoGreetingMode={videoGreetingMode}
                className="p-0"
              />
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
}
