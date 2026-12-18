"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { getPartnerTemplateBySlug, PartnerTemplateItem } from "../data";
import { TemplatePreviewModal } from "../components/TemplatePreviewModal";
import PartnerTemplatesPage from "../page";
import { showAppToast } from "@/components/ui/GlobalToast";
import { ApiError } from "@/lib/api-client";
import {
  fetchPublicTemplateById,
  fetchPublicTemplates,
  mapBackendTemplateToPartnerItem,
} from "@/lib/templates-api";

export default function PartnerTemplateDetailPage() {
  const params = useParams();
  const router = useRouter();
  const slug = (params?.id as string) || "wedding";

  const [template, setTemplate] = useState<PartnerTemplateItem | null>(
    () => getPartnerTemplateBySlug(slug) || null
  );

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    async function loadTemplate() {
      try {
        const numericId = Number(slug);
        if (Number.isInteger(numericId) && numericId > 0) {
          const detail = await fetchPublicTemplateById(numericId, controller.signal);
          if (active) setTemplate(mapBackendTemplateToPartnerItem(detail));
          return;
        }

        const listRes = await fetchPublicTemplates({ page: 1, limit: 50 }, controller.signal);
        const matched = listRes.templates.find(
          (item) => item.slug === slug || String(item.id) === slug
        );
        if (active && matched) {
          try {
            const fullDetail = await fetchPublicTemplateById(matched.id, controller.signal);
            if (active) setTemplate(mapBackendTemplateToPartnerItem(fullDetail));
          } catch {
            if (active) setTemplate(mapBackendTemplateToPartnerItem(matched));
          }
        }
      } catch (err) {
        if (controller.signal.aborted) return;
        showAppToast({
          title: "Gagal memuat detail template",
          subtitle: err instanceof ApiError ? err.message : undefined,
          variant: "danger",
        });
      }
    }

    void loadTemplate();
    return () => {
      active = false;
      controller.abort();
    };
  }, [slug]);

  return (
    <div
      className="relative"
      style={{ fontFamily: "'Poppins', sans-serif" }}
    >
      {/* Background Katalog Template (seperti Foto 2) */}
      <div className="pointer-events-none select-none">
        <PartnerTemplatesPage />
      </div>

      {/* Modal Preview Template */}
      {template && (
        <TemplatePreviewModal
          template={template}
          onClose={() => router.push("/templates")}
          closeHref="/templates"
        />
      )}
    </div>
  );
}
