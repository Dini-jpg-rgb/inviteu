"use client";

import React from "react";
import { useParams, useRouter } from "next/navigation";
import { getPartnerTemplateBySlug, PARTNER_TEMPLATES } from "../data";
import { TemplatePreviewModal } from "../components/TemplatePreviewModal";
import PartnerTemplatesPage from "../page";

export default function PartnerTemplateDetailPage() {
  const params = useParams();
  const router = useRouter();
  const slug = (params?.id as string) || "wedding";

  const template = getPartnerTemplateBySlug(slug) || PARTNER_TEMPLATES[0];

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
      <TemplatePreviewModal
        template={template}
        onClose={() => router.push("/templates")}
        closeHref="/templates"
      />
    </div>
  );
}
