"use client";

import React, { useState } from "react";
import { Download, FileCode, FileArchive, Package } from "lucide-react";
import { Modal, Button, Tag, Card, App as AntdApp } from "antd";
import { LocalDesignerTemplate } from "@/app/(designer)/designer/DesignerTemplatesContext";

interface TemplateExportModalProps {
  open: boolean;
  onCancel: () => void;
  template: LocalDesignerTemplate | null;
}

export function TemplateExportModal({
  open,
  onCancel,
  template,
}: TemplateExportModalProps) {
  const { message } = AntdApp.useApp();
  const [isExportingZip, setIsExportingZip] = useState(false);
  const [isExportingJson, setIsExportingJson] = useState(false);

  if (!template) return null;

  const handleExportJson = async () => {
    try {
      setIsExportingJson(true);
      const { exportTemplateToJSON } = await import("@/lib/designer-storage");
      exportTemplateToJSON(template);
      message.success(`JSON "${template.name}" berhasil diunduh.`);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Error";
      message.error(`Gagal mengekspor JSON: ${msg}`);
    } finally {
      setIsExportingJson(false);
    }
  };

  const handleExportZip = async () => {
    try {
      setIsExportingZip(true);
      const { buildInviteUTemplatePackage, downloadPackageZip } = await import(
        "@/lib/template-packager"
      );
      const result = await buildInviteUTemplatePackage(template);
      downloadPackageZip(result);
      message.success(`Paket ZIP "${template.name}" berhasil diunduh.`);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Error";
      message.error(`Gagal membuat paket ZIP: ${msg}`);
    } finally {
      setIsExportingZip(false);
    }
  };

  return (
    <Modal
      open={open}
      onCancel={onCancel}
      footer={null}
      width={580}
      title={
        <div className="flex items-center gap-2">
          <Download size={16} className="text-[#D98218]" />
          <span className="text-[15px] font-bold text-[#24140B]">
            Ekspor Template — {template.name}
          </span>
        </div>
      }
    >
      <div className="space-y-4 py-2">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <Card className="rounded-md border-[#E4DDD4]" styles={{ body: { padding: 14 } }}>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 rounded bg-[#FAF6F0] text-[#D98218]">
                    <FileCode size={16} />
                  </div>
                  <div>
                    <div className="font-bold text-xs text-[#24140B]">Format JSON</div>
                    <div className="text-[11px] text-[#7A6C61]">Struktur &amp; metadata</div>
                  </div>
                </div>
                <Tag className="!mr-0 text-[10px]">Ringan</Tag>
              </div>
              <p className="text-[11px] text-[#7A6C61] leading-relaxed m-0">
                Menyimpan struktur section, tema, dan metadata tanpa file media biner.
              </p>
            </div>
            <Button
              block
              icon={<Download size={13} />}
              loading={isExportingJson}
              onClick={handleExportJson}
              className="mt-3.5"
            >
              Unduh JSON
            </Button>
          </Card>

          <Card className="rounded-md border-[#D98218] bg-[#FAF6F0]" styles={{ body: { padding: 14 } }}>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 rounded bg-[#FAF1E2] text-[#6E4411]">
                    <FileArchive size={16} />
                  </div>
                  <div>
                    <div className="font-bold text-xs text-[#24140B]">Paket ZIP</div>
                    <div className="text-[11px] text-[#7A6C61]">JSON + aset lengkap</div>
                  </div>
                </div>
                <Tag color="gold" className="!mr-0 text-[10px] font-bold">
                  Lengkap
                </Tag>
              </div>
              <p className="text-[11px] text-[#7A6C61] leading-relaxed m-0">
                Mencakup konfigurasi template, tema, dan aset untuk cadangan atau impor ulang.
              </p>
            </div>
            <Button
              type="primary"
              block
              icon={<Package size={13} />}
              loading={isExportingZip}
              onClick={handleExportZip}
              className="mt-3.5 !bg-[#F5A638] !text-[#24140B] !font-semibold hover:!bg-[#E39422] !border-[#F5A638]"
            >
              Unduh Paket ZIP
            </Button>
          </Card>
        </div>

        <div className="text-right">
          <Button onClick={onCancel}>Tutup</Button>
        </div>
      </div>
    </Modal>
  );
}
