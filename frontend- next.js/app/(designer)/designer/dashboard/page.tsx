"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import dynamic from "next/dynamic";
import {
  Upload,
  AlertTriangle,
  CheckCircle2,
  Copy,
  Eye,
  ArrowRight,
  ChevronRight,
} from "lucide-react";
import {
  Button,
  Card,
  Empty,
  Space,
  Tag,
  Skeleton,
  Alert,
  App as AntdApp,
} from "antd";
import { DesignerPageHeader } from "../components/DesignerPageHeader";
import { useDesignerTemplates } from "../DesignerTemplatesContext";
import { DesignerStatusTag } from "../components/DesignerStatusTag";

const TemplateImportWizardModal = dynamic(
  () =>
    import("../templates/components/TemplateImportWizardModal").then(
      (mod) => mod.TemplateImportWizardModal
    ),
  { ssr: false }
);

function formatDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleDateString("id-ID", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
}

function normalizeStatus(status: string) {
  const str = String(status || "").trim().toLowerCase();
  if (str === "published" || str === "active" || str === "approved") return "approved";
  if (str === "pending_review" || str === "pending" || str === "in_review") return "in_review";
  if (str === "revision_needed" || str === "revision" || str === "revisi") return "revision";
  if (str === "rejected") return "rejected";
  return "draft";
}

export default function DesignerDashboardPage() {
  const { message } = AntdApp.useApp();
  const { templates, isInitialized, duplicateTemplate, importTemplate } = useDesignerTemplates();
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [errorNotice, setErrorNotice] = useState<string | null>(null);

  // 1. Hitung Metrik Status Aktual dari Data Lokal
  const totalTemplates = templates.length;
  const draftCount = useMemo(
    () => templates.filter((t) => normalizeStatus(t.status) === "draft").length,
    [templates]
  );
  const inReviewCount = useMemo(
    () => templates.filter((t) => normalizeStatus(t.status) === "in_review").length,
    [templates]
  );
  const approvedCount = useMemo(
    () => templates.filter((t) => normalizeStatus(t.status) === "approved").length,
    [templates]
  );
  const revisionCount = useMemo(
    () =>
      templates.filter(
        (t) =>
          normalizeStatus(t.status) === "revision" ||
          normalizeStatus(t.status) === "rejected" ||
          (Boolean(t.rejection_note) && normalizeStatus(t.status) !== "approved")
      ).length,
    [templates]
  );

  // 2. Daftar Template Berstatus "Rejected (Perlu Revisi)"
  const attentionTemplates = useMemo(
    () =>
      templates.filter(
        (t) =>
          normalizeStatus(t.status) === "rejected" ||
          normalizeStatus(t.status) === "revision" ||
          (Boolean(t.rejection_note) && normalizeStatus(t.status) !== "approved")
      ),
    [templates]
  );

  // 3. Recently Updated Templates (Urut berdasarkan updated_at descending)
  const recentTemplates = useMemo(() => {
    return [...templates]
      .sort(
        (a, b) =>
          new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()
      )
      .slice(0, 6);
  }, [templates]);

  const handleDuplicate = (id: number) => {
    try {
      const newId = duplicateTemplate(id);
      if (newId) {
        message.success("Template berhasil diduplikasi ke status Draft.");
      } else {
        message.error("Gagal menduplikasi template.");
      }
    } catch {
      setErrorNotice("Terjadi kesalahan saat menduplikasi template.");
    }
  };

  return (
    <div className="space-y-6">
      {/* Error State Banner jika terjadi gangguan */}
      {errorNotice && (
        <Alert
          title="Pemberitahuan Sistem"
          description={errorNotice}
          type="error"
          showIcon
          closable
          onClose={() => setErrorNotice(null)}
          className="rounded-[10px] border-[#F8C8C4] bg-[#FFF8F7]"
        />
      )}

      {/* 1. Header Halaman */}
      <DesignerPageHeader
        title="Dashboard Desainer"
        description="Ringkasan metrik template, tanggapan kurasi admin, dan pembaruan template terkini."
        actions={
          <Button
            type="primary"
            icon={<Upload size={16} strokeWidth={2.0} />}
            onClick={() => setIsImportModalOpen(true)}
            className="!rounded-lg shadow-xs font-semibold !bg-[#FFAD38] !text-[#3D2516] hover:!bg-[#F5A623] !border-[#FFAD38]"
          >
            Upload Template Baru
          </Button>
        }
      />

      {/* 2. BLOK PRIORITAS PALING ATAS: DAFTAR TEMPLATE BERSTATUS "REJECTED (PERLU REVISI)" */}
      {attentionTemplates.length > 0 ? (
        <section
          aria-label="Prioritas Revisi Template"
          className="rounded-[10px] border border-[#F8C8C4] bg-[#FFF8F7] p-4.5 sm:p-5 shadow-xs"
        >
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-3.5 border-b border-[#F8C8C4]/70">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#CB3025]/10 text-[#CB3025] shrink-0">
                <AlertTriangle size={18} strokeWidth={2.2} />
              </span>
              <div>
                <h2 className="font-['Playfair_Display'] text-sm sm:text-base font-semibold text-[#CB3025] m-0">
                  Perlu Tindakan: {attentionTemplates.length} Template Memerlukan Revisi
                </h2>
                <p className="text-xs text-[#665E57] m-0 mt-0.5">
                  Template berikut ditolak atau dikembalikan oleh kurator Admin. Harap periksa catatan dan perbaiki sebelum mengajukan ulang.
                </p>
              </div>
            </div>
            <Link href="/designer/templates?status=revision" className="shrink-0 self-start sm:self-auto">
              <Button
                size="small"
                className="text-xs !rounded-lg border-[#CB3025] text-[#CB3025] hover:!bg-[#CB3025] hover:!text-white font-medium"
              >
                Lihat Semua Revisi ({attentionTemplates.length})
              </Button>
            </Link>
          </div>

          <div className="mt-3.5 space-y-3">
            {attentionTemplates.slice(0, 3).map((item) => (
              <div
                key={item.id}
                className="flex flex-col md:flex-row md:items-center justify-between gap-3.5 p-3.5 rounded-lg bg-white border border-[#F8C8C4]/80 shadow-2xs transition-all hover:border-[#CB3025]"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <div className="relative h-14 w-20 shrink-0 overflow-hidden rounded-md border border-[#EAE5DF] bg-[#F7F6F4]">
                    {item.thumbnail ? (
                      <Image
                        src={item.thumbnail}
                        alt={item.name}
                        fill
                        sizes="80px"
                        className="object-cover"
                        unoptimized
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-[10px] text-[#99918A]">
                        No Img
                      </div>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <Link
                        href={`/designer/templates/${item.id}`}
                        className="font-['Playfair_Display'] text-sm font-semibold text-[#422B1C] hover:text-[#CB3025] transition-colors truncate"
                      >
                        {item.name}
                      </Link>
                      <span className="text-stone-300">·</span>
                      <span className="text-xs text-[#99918A]">{item.category_name}</span>
                      <DesignerStatusTag status={item.status} />
                    </div>

                    {/* Cuplikan Catatan/Feedback dari Admin */}
                    <div className="mt-1.5 p-2 rounded-md bg-[#FFF2F0] border-l-3 border-[#CB3025] text-xs">
                      <span className="font-semibold text-[#CB3025] block text-[11px] uppercase tracking-wide">
                        Catatan Feedback Admin:
                      </span>
                      <p className="m-0 text-[#422B1C] italic text-[11px] leading-relaxed">
                        &quot;{item.rejection_note || "Periksa kembali keselarasan elemen dan kontras tipografi sebelum pengajuan ulang."}&quot;
                      </p>
                    </div>
                  </div>
                </div>

                {/* Aksi Cepat untuk Revisi */}
                <div className="flex items-center gap-2 self-end md:self-center shrink-0">
                  <Button
                    size="small"
                    icon={<Copy size={12} />}
                    onClick={() => handleDuplicate(item.id)}
                    className="!rounded-lg text-xs"
                  >
                    Duplikasi
                  </Button>
                  <Link href={`/designer/templates/${item.id}`}>
                    <Button
                      size="small"
                      type="primary"
                      danger
                      icon={<ArrowRight size={13} />}
                      className="!rounded-lg text-xs font-medium !bg-[#CB3025] hover:!bg-[#B0251B]"
                    >
                      Perbaiki Revisi
                    </Button>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>
      ) : (
        <div className="flex items-center gap-2.5 rounded-[10px] border border-[#D1E7DD] bg-[#F8FBF9] p-3.5 px-4 text-xs text-[#258447] shadow-2xs">
          <CheckCircle2 size={16} className="text-[#258447] shrink-0" />
          <span>
            <strong>Semua template dalam kondisi prima.</strong> Tidak ada template berstatus ditolak atau membutuhkan revisi kurator saat ini.
          </span>
        </div>
      )}

      {/* 3. KPI STATUS TEMPLATE: DRAFT, PENDING REVIEW, PUBLISHED, DAN REJECTED */}
      <section aria-label="Metrik Status Template">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
          {/* KPI 1: Draft */}
          <Link
            href="/designer/templates?status=draft"
            className="group block rounded-[10px] border border-[#EAE5DF] bg-white p-4.5 sm:p-5 shadow-xs transition-all hover:border-[#64748B] hover:shadow-sm"
          >
            <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-[#99918A]">
              <span>Draft</span>
              <span className="h-2 w-2 rounded-full bg-[#64748B]" />
            </div>
            <div className="mt-2.5 text-2xl sm:text-3xl font-bold tracking-tight text-[#64748B]">
              {draftCount}
            </div>
            <div className="mt-1 flex items-center text-xs text-[#99918A] group-hover:text-[#64748B]">
              <span>Sedang dirancang lokal</span>
              <ChevronRight size={13} className="ml-0.5 opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
          </Link>

          {/* KPI 2: Pending Review */}
          <Link
            href="/designer/templates?status=in_review"
            className="group block rounded-[10px] border border-[#EAE5DF] bg-white p-4.5 sm:p-5 shadow-xs transition-all hover:border-[#F5A623] hover:shadow-sm"
          >
            <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-[#99918A]">
              <span>Pending Review</span>
              <span className="h-2 w-2 rounded-full bg-[#F5A623]" />
            </div>
            <div className="mt-2.5 text-2xl sm:text-3xl font-bold tracking-tight text-[#F5A623]">
              {inReviewCount}
            </div>
            <div className="mt-1 flex items-center text-xs text-[#99918A] group-hover:text-[#F5A623]">
              <span>Antrean kurasi Admin</span>
              <ChevronRight size={13} className="ml-0.5 opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
          </Link>

          {/* KPI 3: Published */}
          <Link
            href="/designer/templates?status=approved"
            className="group block rounded-[10px] border border-[#EAE5DF] bg-white p-4.5 sm:p-5 shadow-xs transition-all hover:border-[#258447] hover:shadow-sm"
          >
            <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-[#99918A]">
              <span>Published</span>
              <span className="h-2 w-2 rounded-full bg-[#258447]" />
            </div>
            <div className="mt-2.5 text-2xl sm:text-3xl font-bold tracking-tight text-[#258447]">
              {approvedCount}
            </div>
            <div className="mt-1 flex items-center text-xs text-[#99918A] group-hover:text-[#258447]">
              <span>Aktif di katalog resmi</span>
              <ChevronRight size={13} className="ml-0.5 opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
          </Link>

          {/* KPI 4: Rejected (Perlu Revisi) */}
          <Link
            href="/designer/templates?status=revision"
            className="group block rounded-[10px] border border-[#EAE5DF] bg-white p-4.5 sm:p-5 shadow-xs transition-all hover:border-[#CB3025] hover:shadow-sm"
          >
            <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-[#99918A]">
              <span>Rejected</span>
              <span className="h-2 w-2 rounded-full bg-[#CB3025]" />
            </div>
            <div className="mt-2.5 text-2xl sm:text-3xl font-bold tracking-tight text-[#CB3025]">
              {revisionCount}
            </div>
            <div className="mt-1 flex items-center text-xs text-[#99918A] group-hover:text-[#CB3025]">
              <span>Perlu revisi kurator</span>
              <ChevronRight size={13} className="ml-0.5 opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
          </Link>
        </div>
      </section>

      {/* 4. Bagian Recently Updated Templates */}
      <section
        aria-label="Template Terkini"
        className="rounded-[10px] border border-[#EAE5DF] bg-white p-5 sm:p-6 shadow-xs"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-[#EAE5DF]">
          <div>
            <h3 className="font-['Playfair_Display'] text-base sm:text-lg font-semibold text-[#422B1C] m-0">
              Recently Updated Templates
            </h3>
            <p className="text-xs text-[#99918A] m-0 mt-0.5">
              Template yang baru saja dimodifikasi atau diperbarui dalam workspace Anda.
            </p>
          </div>
          <Link
            href="/designer/templates"
            className="text-xs text-[#FFAD38] font-semibold hover:underline flex items-center gap-1 shrink-0"
          >
            Lihat Semua Koleksi ({totalTemplates}) <ArrowRight size={13} />
          </Link>
        </div>

        {recentTemplates.length === 0 ? (
          <div className="py-12 text-center">
            <Empty
              description="Belum ada template tersimpan pada penyimpanan lokal Anda."
              className="my-4"
            >
              <Button
                type="primary"
                icon={<Upload size={16} strokeWidth={2.0} />}
                onClick={() => setIsImportModalOpen(true)}
                className="!bg-[#FFAD38] !text-[#3D2516] !font-semibold !rounded-lg hover:!bg-[#F5A623] !border-[#FFAD38]"
              >
                Upload Template Baru
              </Button>
            </Empty>
          </div>
        ) : (
          <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {recentTemplates.map((template) => {
              const tier = (template.packageTier || "basic").toLowerCase();

              return (
                <Card
                  key={template.id}
                  hoverable
                  className="h-full flex flex-col justify-between overflow-hidden rounded-[10px] border-[#EAE5DF] bg-white transition-all hover:border-[#FFAD38] shadow-xs"
                  styles={{ body: { padding: 16 } }}
                  cover={
                    <Link href={`/designer/templates/${template.id}`} className="block">
                      <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#F7F6F4] border-b border-[#EAE5DF]">
                        {template.thumbnail ? (
                          <Image
                            src={template.thumbnail}
                            alt={template.name}
                            fill
                            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                            className="object-cover"
                            unoptimized
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-[#99918A] text-xs">
                            Thumbnail belum tersedia
                          </div>
                        )}
                        <div className="absolute left-2.5 top-2.5">
                          <Tag
                            color={tier === "pro" ? "gold" : tier === "medium" ? "cyan" : "default"}
                            className="!mr-0 font-bold uppercase !text-[10px] !rounded-[4px] shadow-xs"
                          >
                            {tier}
                          </Tag>
                        </div>
                        <div className="absolute right-2.5 top-2.5">
                          <DesignerStatusTag status={template.status} />
                        </div>
                      </div>
                    </Link>
                  }
                >
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <Link
                        href={`/designer/templates/${template.id}`}
                        className="truncate font-['Playfair_Display'] text-[15px] font-semibold text-[#422B1C] hover:text-[#FFAD38] transition-colors"
                      >
                        {template.name}
                      </Link>
                    </div>

                    <div className="flex items-center gap-1.5 flex-wrap text-xs text-[#99918A] mb-3">
                      <span>{template.category_name}</span>
                      <span className="text-stone-300">·</span>
                      <Tag color="orange" className="!mr-0 !text-[10px] !px-1.5 !rounded-[4px]">
                        {template.themeId ? template.themeId.replace(/^theme-/, "") : template.style || "Minimalist"}
                      </Tag>
                    </div>
                  </div>

                  <div className="border-t border-[#EAE5DF] pt-3 flex items-center justify-between text-xs">
                    <span suppressHydrationWarning className="text-[11px] text-[#99918A]">
                      {formatDate(template.updated_at)}
                    </span>
                    <Space size={6}>
                      <Button
                        size="small"
                        icon={<Copy size={12} />}
                        onClick={() => handleDuplicate(template.id)}
                        className="!rounded-lg text-xs"
                      >
                        Duplicate
                      </Button>
                      <Link href={`/designer/templates/${template.id}`}>
                        <Button
                          size="small"
                          type="primary"
                          icon={<Eye size={12} />}
                          className="!rounded-lg text-xs !bg-[#FFAD38] !text-[#3D2516] !font-semibold hover:!bg-[#F5A623] !border-[#FFAD38]"
                        >
                          Detail
                        </Button>
                      </Link>
                    </Space>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </section>

      {/* Modal Alur Upload Template Baru (2-Step Upload) */}
      {isImportModalOpen && (
        <TemplateImportWizardModal
          open={isImportModalOpen}
          onCancel={() => setIsImportModalOpen(false)}
          existingTemplates={templates}
          onImportComplete={(imported) => {
            importTemplate(imported);
            setIsImportModalOpen(false);
            message.success(`Template "${imported.name}" berhasil diunggah.`);
          }}
        />
      )}
    </div>
  );
}
