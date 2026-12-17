"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Smartphone, Tablet, Monitor, Download } from "lucide-react";
import { Modal, Segmented, Button, Spin } from "antd";
import {
  LocalDesignerTemplate,
  mapBackendDetailToDesigner,
} from "@/app/(designer)/designer/DesignerTemplatesContext";
import { getTierLabel } from "@/app/(designer)/designer/utils/tierUtils";
import { UnifiedTemplatePreview } from "./UnifiedTemplatePreview";
import { SectionConfig } from "@/components/builder/registry";
import { SAMPLE_EVENT_MOCK_DATA } from "@/lib/validation-engine";
import { fetchManageTemplateById } from "@/lib/templates-api";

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
  const [loadedDetail, setLoadedDetail] = useState<LocalDesignerTemplate | null>(null);
  const [loadingDetail, setLoadingDetail] = useState(false);

  useEffect(() => {
    if (!open || !template?.id) {
      setLoadedDetail(null);
      return;
    }
    if (template.backendDetailLoaded && (template.sections?.length || template.combinedRawHtml)) {
      setLoadedDetail(template);
      return;
    }

    const controller = new AbortController();
    setLoadingDetail(true);
    fetchManageTemplateById(template.id, controller.signal)
      .then((detail) => {
        if (controller.signal.aborted) return;
        setLoadedDetail(mapBackendDetailToDesigner(detail));
      })
      .catch(() => {
        if (controller.signal.aborted) return;
        setLoadedDetail(template);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoadingDetail(false);
      });

    return () => controller.abort();
  }, [open, template]);

  const activeTemplate = loadedDetail || template;

  const renderedSections: SectionConfig[] = useMemo(() => {
    if (!activeTemplate) return [];
    const baseSections =
      activeTemplate.builderDocument?.sections && activeTemplate.builderDocument.sections.length > 0
        ? activeTemplate.builderDocument.sections
        : activeTemplate.sections || [];
    return baseSections as SectionConfig[];
  }, [activeTemplate]);

  const templateForPreview = useMemo(() => {
    if (!activeTemplate) return null;
    return {
      ...activeTemplate,
      sections: renderedSections,
    };
  }, [activeTemplate, renderedSections]);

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
              {!open ? null : loadingDetail ? (
                <div className="flex h-full min-h-[420px] flex-col items-center justify-center gap-2 text-xs text-[#7A6C61]">
                  <Spin />
                  <span>Memuat struktur template dari database...</span>
                </div>
              ) : (
                <UnifiedTemplatePreview
                  template={templateForPreview}
                  device={device}
                  simulationData={simulationData || templateForPreview?.defaultSimulationData}
                  photoOverrides={templateForPreview?.photoOverrides}
                  mapOverrides={templateForPreview?.mapOverrides}
                  videoGreetingMode={videoGreetingMode}
                  audioUrl={
                    templateForPreview?.audioUrl || templateForPreview?.backgroundMusic?.url
                  }
                  autoPlayAudio={open}
                  className="p-0"
                />
              )}
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
}
