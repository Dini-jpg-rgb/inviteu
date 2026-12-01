"use client";

import React, { useState } from "react";
import {
  Download,
  FileCode,
  FileArchive,
  AlertTriangle,
  CheckCircle2,
  HardDrive,
  Info,
  ShieldCheck,
  Package,
} from "lucide-react";
import { Modal, Button, Tag, Space, Alert, Typography, Card, message } from "antd";
import { LocalDesignerTemplate } from "@/app/(designer)/designer/DesignerTemplatesContext";
import { exportTemplateToJSON } from "@/lib/designer-storage";
import {
  buildInviteUTemplatePackage,
  downloadPackageZip,
} from "@/lib/template-packager";

const { Text, Title, Paragraph } = Typography;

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
  const [isExportingZip, setIsExportingZip] = useState(false);
  const [isExportingJson, setIsExportingJson] = useState(false);

  if (!template) return null;

  const handleExportJson = () => {
    try {
      setIsExportingJson(true);
      exportTemplateToJSON(template);
      message.success(`File konfigurasi JSON "${template.name}" berhasil diunduh.`);
    } catch (err: any) {
      message.error(`Gagal mengekspor JSON: ${err?.message || "Error"}`);
    } finally {
      setIsExportingJson(false);
    }
  };

  const handleExportZip = async () => {
    try {
      setIsExportingZip(true);
      const result = await buildInviteUTemplatePackage(template);
      downloadPackageZip(result);
      message.success(
        `Paket ZIP lengkap "${template.name}" (${result.manifest.totalFiles} berkas) berhasil diekspor!`
      );
    } catch (err: any) {
      message.error(`Gagal membuat paket ZIP: ${err?.message || "Error"}`);
    } finally {
      setIsExportingZip(false);
    }
  };

  return (
    <Modal
      open={open}
      onCancel={onCancel}
      footer={null}
      width={680}
      title={
        <div className="flex items-center gap-2">
          <Download size={20} className="text-[#FFAD38]" />
          <div>
            <span className="font-['Playfair_Display'] text-[17px] font-semibold text-[#422B1C]">
              Ekspor Template — {template.name}
            </span>
            <span className="ml-2 text-xs font-normal text-[#99918A]">
              v{template.version || "1.0.0"} · Status: {template.status.toUpperCase()}
            </span>
          </div>
        </div>
      }
    >
      <div className="space-y-4 py-2">
        {/* Data Portability Guidance Banner */}
        <div className="rounded-[10px] border border-[#FFE7BA] bg-[#FFFBE6] p-3 text-xs text-[#422B1C]">
          <div className="flex items-start gap-2.5">
            <HardDrive size={18} className="text-[#D46B08] shrink-0 mt-0.5" />
            <div className="space-y-1">
              <span className="font-semibold text-[#D46B08] block">
                Portabilitas & Pencadangan Data (Data Portability Guarantee)
              </span>
              <p className="text-[#595959] leading-relaxed mb-0">
                Penyimpanan peramban (IndexedDB) bersifat lokal untuk perangkat Anda. Kami menyarankan untuk
                selalu mengekspor **Paket ZIP Lengkap** sebagai arsip cadangan mandiri di komputer Anda
                sebelum menghapus cache browser atau berganti perangkat.
              </p>
            </div>
          </div>
        </div>

        {/* 2 Export Format Comparison Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {/* Card 1: JSON Export */}
          <Card
            className="rounded-[10px] border-[#EAE5DF] hover:border-[#FFAD38] transition-all flex flex-col justify-between"
            styles={{ body: { padding: 16 } }}
          >
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 rounded-md bg-[#FAF8F5] text-[#FFAD38]">
                    <FileCode size={20} />
                  </div>
                  <div>
                    <span className="font-semibold text-xs text-[#422B1C] block">
                      Format JSON
                    </span>
                    <span className="text-[10px] text-[#99918A]">
                      Konfigurasi & Desain
                    </span>
                  </div>
                </div>
                <Tag color="default" className="!mr-0 text-[10px]">
                  Ringan
                </Tag>
              </div>

              <div className="text-[11px] text-[#6E655F] leading-relaxed space-y-1.5 bg-[#FAF8F5] p-2.5 rounded-lg border border-[#EAE5DF]">
                <div className="font-medium text-[#422B1C]">Isi berkas JSON:</div>
                <ul className="list-disc pl-4 space-y-0.5 mb-0 text-[10px]">
                  <li>Struktur section & widget mapping</li>
                  <li>Metadata template & tokens tema</li>
                  <li>Referensi nama/URL aset yang digunakan</li>
                </ul>
              </div>

              <div className="flex items-start gap-1.5 text-[10px] text-[#CB3025] bg-[#FFF8F7] p-2 rounded border border-[#F8C8C4]">
                <AlertTriangle size={13} className="shrink-0 mt-0.5" />
                <span>
                  <strong>Perhatian:</strong> Berkas biner media (gambar, audio, font) <strong>tidak disertakan</strong> di dalam JSON.
                </span>
              </div>
            </div>

            <Button
              block
              icon={<Download size={14} />}
              loading={isExportingJson}
              onClick={handleExportJson}
              className="mt-4 !rounded-lg"
            >
              Unduh Format JSON
            </Button>
          </Card>

          {/* Card 2: Full ZIP Package Export (Recommended) */}
          <Card
            className="rounded-[10px] border-[#FFAD38] bg-[#FFFDF9] hover:shadow-sm transition-all flex flex-col justify-between"
            styles={{ body: { padding: 16 } }}
          >
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 rounded-md bg-[#FFAD38]/20 text-[#D48806]">
                    <FileArchive size={20} />
                  </div>
                  <div>
                    <span className="font-semibold text-xs text-[#422B1C] block">
                      Paket ZIP Lengkap
                    </span>
                    <span className="text-[10px] text-[#99918A]">
                      Standar Resmi InviteU
                    </span>
                  </div>
                </div>
                <Tag color="gold" className="!mr-0 text-[10px] font-bold uppercase">
                  Rekomendasi
                </Tag>
              </div>

              <div className="text-[11px] text-[#6E655F] leading-relaxed space-y-1.5 bg-white p-2.5 rounded-lg border border-[#FFE7BA]">
                <div className="font-medium text-[#422B1C]">Isi paket lengkap:</div>
                <ul className="list-disc pl-4 space-y-0.5 mb-0 text-[10px]">
                  <li><code>manifest.json</code> & checksum inventaris</li>
                  <li><code>template.json</code> & <code>metadata.json</code></li>
                  <li><code>preview.webp</code> gambar sampul</li>
                  <li>Folder <code>assets/</code> (images, audio, fonts)</li>
                  <li>Folder <code>styles/theme.json</code></li>
                </ul>
              </div>

              <div className="flex items-start gap-1.5 text-[10px] text-[#258447] bg-[#EAF5EE] p-2 rounded border border-[#258447]/30">
                <CheckCircle2 size={13} className="shrink-0 mt-0.5" />
                <span>
                  <strong>Portabel Penuh:</strong> Siap diimpor kembali ke InviteU kapan saja tanpa kehilangan aset.
                </span>
              </div>
            </div>

            <Button
              type="primary"
              block
              icon={<Package size={14} />}
              loading={isExportingZip}
              onClick={handleExportZip}
              className="mt-4 !bg-[#FFAD38] !text-[#3D2516] !font-semibold hover:!bg-[#F5A623] !border-[#FFAD38] !rounded-lg"
            >
              Unduh Paket ZIP Lengkap
            </Button>
          </Card>
        </div>

        <div className="pt-2 text-right">
          <Button onClick={onCancel} className="!rounded-lg">
            Tutup
          </Button>
        </div>
      </div>
    </Modal>
  );
}
