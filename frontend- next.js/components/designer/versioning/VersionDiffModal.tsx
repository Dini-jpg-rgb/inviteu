"use client";

import React, { useState } from "react";
import {
  GitCompare,
  RotateCcw,
  CheckCircle2,
  Clock,
  Layers,
  Palette,
  FileText,
  AlertCircle,
  Tag as TagIcon,
} from "lucide-react";
import {
  Modal,
  Button,
  Tag,
  Space,
  Select,
  Typography,
  Card,
  Divider,
  message,
} from "antd";
import {
  LocalDesignerTemplate,
  TemplateVersionSnapshot,
} from "@/app/(designer)/designer/DesignerTemplatesContext";

const { Text, Title } = Typography;

interface VersionDiffModalProps {
  open: boolean;
  onCancel: () => void;
  template: LocalDesignerTemplate | null;
  onRollback?: (targetVersion: string) => void;
}

export function VersionDiffModal({
  open,
  onCancel,
  template,
  onRollback,
}: VersionDiffModalProps) {
  const versions = template?.versionHistory || [];
  const [selectedVersion, setSelectedVersion] = useState<string>(
    versions[0]?.version || ""
  );

  if (!template) return null;

  const currentVersion = template.version || "1.0.0";
  const targetSnapshot =
    versions.find((v) => v.version === selectedVersion) || versions[0];

  const currentSections = template.sections || [];
  const targetSnapshotData = (targetSnapshot?.snapshotData as any) || {};
  const targetSections: any[] = targetSnapshotData.sections || [];

  const handleRollback = () => {
    if (!targetSnapshot) return;
    Modal.confirm({
      title: `Konfirmasi Pulihkan ke v${targetSnapshot.version}?`,
      content: `Konfigurasi section, tema, dan warna template saat ini akan dikembalikan sesuai kondisi pada snapshot v${targetSnapshot.version}. Snapshot saat ini akan tersimpan di riwayat.`,
      okText: "Ya, Pulihkan Versi Ini",
      cancelText: "Batal",
      okButtonProps: {
        className: "!bg-[#FFAD38] !text-[#3D2516] !font-semibold hover:!bg-[#F5A623] !border-[#FFAD38]",
      },
      onOk: () => {
        if (onRollback) {
          onRollback(targetSnapshot.version);
          message.success(`Template berhasil dipulihkan ke versi v${targetSnapshot.version}.`);
          onCancel();
        }
      },
    });
  };

  return (
    <Modal
      open={open}
      onCancel={onCancel}
      width={760}
      title={
        <div className="flex items-center gap-2">
          <GitCompare size={20} className="text-[#FFAD38]" />
          <span className="font-['Playfair_Display'] text-[17px] font-semibold text-[#422B1C]">
            Bandingkan Versi Template — {template.name}
          </span>
        </div>
      }
      footer={[
        <Button key="close" onClick={onCancel}>
          Tutup
        </Button>,
        targetSnapshot && targetSnapshot.version !== currentVersion && (
          <Button
            key="rollback"
            type="primary"
            icon={<RotateCcw size={14} />}
            onClick={handleRollback}
            className="!bg-[#FFAD38] !text-[#3D2516] !font-semibold hover:!bg-[#F5A623] !border-[#FFAD38]"
          >
            Pulihkan ke v{targetSnapshot.version}
          </Button>
        ),
      ]}
    >
      <div className="space-y-4 py-2 text-xs">
        {/* Selector Versi Target */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 rounded-lg bg-[#FAF8F5] border border-[#EAE5DF]">
          <div>
            <span className="font-semibold text-[#422B1C] block">
              Pilih Versi Riwayat untuk Dibandingkan:
            </span>
            <span className="text-[11px] text-[#99918A]">
              Membandingkan snapshot riwayat dengan versi kerja saat ini (v{currentVersion}).
            </span>
          </div>

          <Select
            value={selectedVersion || targetSnapshot?.version}
            onChange={setSelectedVersion}
            className="w-56"
            options={versions.map((v) => ({
              value: v.version,
              label: `v${v.version} — ${v.statusAtVersion.toUpperCase()} (${new Date(
                v.createdAt
              ).toLocaleDateString("id-ID")})`,
            }))}
          />
        </div>

        {targetSnapshot ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {/* Kolom 1: Snapshot Terpilih */}
            <Card
              className="rounded-[10px] border-[#EAE5DF] bg-white shadow-xs"
              styles={{ body: { padding: 14 } }}
              title={
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <Clock size={14} className="text-[#99918A]" />
                    <span className="font-semibold text-[#422B1C]">
                      Snapshot v{targetSnapshot.version}
                    </span>
                  </div>
                  <Tag color="default" className="!mr-0 uppercase text-[10px]">
                    {targetSnapshot.statusAtVersion}
                  </Tag>
                </div>
              }
            >
              <div className="space-y-2.5">
                <div>
                  <span className="text-[#99918A] block text-[10px]">Tanggal Simpan:</span>
                  <span className="font-medium text-[#422B1C]">
                    {new Date(targetSnapshot.createdAt).toLocaleString("id-ID", {
                      dateStyle: "medium",
                      timeStyle: "short",
                    })}
                  </span>
                </div>

                <div>
                  <span className="text-[#99918A] block text-[10px]">Catatan / Summary:</span>
                  <p className="mt-0.5 text-[#422B1C] bg-[#FAF8F5] p-2 rounded border border-[#EAE5DF] mb-0 italic">
                    &quot;{targetSnapshot.summary}&quot;
                  </p>
                </div>

                <div>
                  <span className="text-[#99918A] block text-[10px]">Jumlah Section:</span>
                  <span className="font-semibold text-[#422B1C]">
                    {targetSnapshot.sectionCount || targetSections.length} Section
                  </span>
                  {targetSections.length > 0 && (
                    <ul className="list-disc pl-4 mt-1 text-[11px] text-[#6E655F] space-y-0.5 mb-0">
                      {targetSections.map((s, idx) => (
                        <li key={idx}>{s.name || s.type || `Section ${idx + 1}`}</li>
                      ))}
                    </ul>
                  )}
                </div>

                <div>
                  <span className="text-[#99918A] block text-[10px]">Warna Tema:</span>
                  <div className="flex items-center gap-2 mt-1">
                    <span
                      className="h-4 w-4 rounded-full border border-black/10 inline-block"
                      style={{ backgroundColor: targetSnapshot.primaryColor }}
                    />
                    <code className="text-[10px] text-[#99918A]">
                      {targetSnapshot.primaryColor}
                    </code>
                    <span
                      className="h-4 w-4 rounded-full border border-black/10 inline-block ml-2"
                      style={{ backgroundColor: targetSnapshot.secondaryColor }}
                    />
                    <code className="text-[10px] text-[#99918A]">
                      {targetSnapshot.secondaryColor}
                    </code>
                  </div>
                </div>
              </div>
            </Card>

            {/* Kolom 2: Versi Kerja Saat Ini */}
            <Card
              className="rounded-[10px] border-[#FFAD38] bg-[#FFFDF9] shadow-xs"
              styles={{ body: { padding: 14 } }}
              title={
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <CheckCircle2 size={14} className="text-[#258447]" />
                    <span className="font-semibold text-[#422B1C]">
                      Versi Aktif (v{currentVersion})
                    </span>
                  </div>
                  <Tag color="gold" className="!mr-0 uppercase text-[10px] font-bold">
                    {template.status}
                  </Tag>
                </div>
              }
            >
              <div className="space-y-2.5">
                <div>
                  <span className="text-[#99918A] block text-[10px]">Terakhir Diperbarui:</span>
                  <span className="font-medium text-[#422B1C]">
                    {new Date(template.updated_at).toLocaleString("id-ID", {
                      dateStyle: "medium",
                      timeStyle: "short",
                    })}
                  </span>
                </div>

                <div>
                  <span className="text-[#99918A] block text-[10px]">Status Operasi:</span>
                  <span className="text-[#422B1C] font-medium">
                    {template.status === "in_review"
                      ? "Sedang Ditinjau (Read-Only)"
                      : template.status === "approved"
                      ? "Disetujui & Siap Ekspor"
                      : template.status === "revision"
                      ? "Menunggu Tindakan Revisi"
                      : "Draft Aktif (Dapat Diedit)"}
                  </span>
                </div>

                <div>
                  <span className="text-[#99918A] block text-[10px]">Jumlah Section:</span>
                  <span className="font-semibold text-[#422B1C]">
                    {currentSections.length} Section
                  </span>
                  <ul className="list-disc pl-4 mt-1 text-[11px] text-[#6E655F] space-y-0.5 mb-0">
                    {currentSections.map((s, idx) => (
                      <li key={idx}>{s.name || (s as any).type || `Section ${idx + 1}`}</li>
                    ))}
                  </ul>
                </div>

                <div>
                  <span className="text-[#99918A] block text-[10px]">Warna Tema:</span>
                  <div className="flex items-center gap-2 mt-1">
                    <span
                      className="h-4 w-4 rounded-full border border-black/10 inline-block"
                      style={{ backgroundColor: template.primaryColor }}
                    />
                    <code className="text-[10px] text-[#99918A]">
                      {template.primaryColor}
                    </code>
                    <span
                      className="h-4 w-4 rounded-full border border-black/10 inline-block ml-2"
                      style={{ backgroundColor: template.secondaryColor }}
                    />
                    <code className="text-[10px] text-[#99918A]">
                      {template.secondaryColor}
                    </code>
                  </div>
                </div>
              </div>
            </Card>
          </div>
        ) : (
          <div className="py-8 text-center text-[#99918A]">
            Belum ada snapshot versi riwayat yang tersimpan untuk template ini.
          </div>
        )}
      </div>
    </Modal>
  );
}
