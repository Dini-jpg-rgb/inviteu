"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { PageBuilder } from "@/components/builder/PageBuilder";
import { PartnerDbTemplateBuilder } from "@/components/builder/PartnerDbTemplateBuilder";
import { usePartner } from "@/context/PartnerContext";
import {
  BackendTemplateDetail,
  fetchPublicTemplateById,
  fetchPublicTemplates,
} from "@/lib/templates-api";
import { mapBackendDetailToDesigner } from "@/app/(designer)/designer/DesignerTemplatesContext";
import { hasElementorRawHtml } from "@/components/designer/preview/preview-utils";
import { isProTemplateSlug } from "@/app/(partner)/templates/components/ProTemplateRenderer";

const BUILT_IN_CRAFT_SLUGS = new Set([
  "wedding",
  "minimalist",
  "mogran-laura",
  "bali-tropical",
  "bali",
  "emerald-gold-basic",
  "emerald_gold_basic",
  "emerald-gold",
  "javanesse-elegant",
  "javanese-elegant",
  "javanesse",
  "javanese",
  "royal-gold",
  "royal_gold",
  "royalgold",
  "lavicia",
  "soft-pastel-floral",
  "soft_pastel_floral",
  "softpastelfloral",
  "envelope-burgundy",
  "envelope_burgundy",
  "envelopeburgundy",
  "rustic-garden",
  "rustic_garden",
  "rusticgarden",
  "retro",
  "navya",
  "vina",
  "navy-elegant",
  "navy_elegant",
  "navyelegant",
  "elegan-brown",
  "elegan_brown",
  "eleganbrown",
  "soft-moca",
  "soft_moca",
  "softmoca",
]);

function PartnerTemplateBuilderRouter() {
  const searchParams = useSearchParams();
  const { invitations } = usePartner();

  const themeParam = (searchParams.get("theme") || "").trim();
  const templateIdParam = (searchParams.get("templateId") || "").trim();
  const editInvitationId = searchParams.get("id");

  const existingInv = useMemo(
    () =>
      editInvitationId
        ? invitations.find((inv) => inv.id === editInvitationId) || null
        : null,
    [editInvitationId, invitations]
  );

  const explicitNumericTemplateId = useMemo(() => {
    const fromQuery = Number(templateIdParam);
    if (Number.isInteger(fromQuery) && fromQuery > 0) return fromQuery;
    if (
      existingInv?.backendTemplateId &&
      Number.isInteger(existingInv.backendTemplateId) &&
      existingInv.backendTemplateId > 0
    ) {
      return existingInv.backendTemplateId;
    }
    return null;
  }, [templateIdParam, existingInv?.backendTemplateId]);

  const effectiveThemeSlug = (
    themeParam ||
    existingInv?.templateSlug ||
    ""
  )
    .trim()
    .toLowerCase();

  const isBuiltInCraftSlug =
    !effectiveThemeSlug ||
    BUILT_IN_CRAFT_SLUGS.has(effectiveThemeSlug) ||
    isProTemplateSlug(effectiveThemeSlug);

  // Should we load from PostgreSQL?
  // 1) Explicit templateId query param (or saved invitation's backendTemplateId), OR
  // 2) Any theme slug that is NOT one of the hardcoded Craft.js sample slugs (e.g. test-basic-546b19)
  const shouldFetchFromDb = Boolean(
    explicitNumericTemplateId || !isBuiltInCraftSlug
  );

  const [dbDetail, setDbDetail] = useState<BackendTemplateDetail | null>(null);
  const [isLoadingDb, setIsLoadingDb] = useState<boolean>(shouldFetchFromDb);
  const [dbError, setDbError] = useState<string | null>(null);

  useEffect(() => {
    if (!shouldFetchFromDb) {
      setDbDetail(null);
      setDbError(null);
      setIsLoadingDb(false);
      return;
    }

    const controller = new AbortController();
    let active = true;
    setIsLoadingDb(true);
    setDbError(null);

    async function loadTemplate() {
      try {
        if (explicitNumericTemplateId) {
          const detail = await fetchPublicTemplateById(
            explicitNumericTemplateId,
            controller.signal
          );
          if (active) {
            setDbDetail(detail);
            setIsLoadingDb(false);
          }
          return;
        }

        // Lookup by slug in public published catalog
        const catalog = await fetchPublicTemplates(
          { page: 1, limit: 100 },
          controller.signal
        );
        const matched = catalog.templates.find(
          (item) =>
            item.slug.toLowerCase() === effectiveThemeSlug ||
            String(item.id) === effectiveThemeSlug
        );

        if (!matched) {
          if (active) {
            setDbDetail(null);
            setDbError(
              `Template "${themeParam || effectiveThemeSlug}" tidak ditemukan di katalog terbit database.`
            );
            setIsLoadingDb(false);
          }
          return;
        }

        const detail = await fetchPublicTemplateById(
          matched.id,
          controller.signal
        );
        if (active) {
          setDbDetail(detail);
          setIsLoadingDb(false);
        }
      } catch (err) {
        if (controller.signal.aborted || !active) return;
        setDbDetail(null);
        setDbError(
          err instanceof Error
            ? err.message
            : "Gagal memuat template dari database."
        );
        setIsLoadingDb(false);
      }
    }

    void loadTemplate();

    return () => {
      active = false;
      controller.abort();
    };
  }, [
    shouldFetchFromDb,
    explicitNumericTemplateId,
    effectiveThemeSlug,
    themeParam,
  ]);

  if (shouldFetchFromDb) {
    if (isLoadingDb) {
      return (
        <div className="h-screen w-screen bg-[#2D1C15] flex flex-col items-center justify-center gap-3 text-white">
          <div className="w-8 h-8 rounded-full border-2 border-[#F5A638] border-t-transparent animate-spin" />
          <p className="text-xs font-medium text-white/85">
            Memuat template dari database...
          </p>
        </div>
      );
    }

    if (dbDetail) {
      const mapped = mapBackendDetailToDesigner(dbDetail);
      const hasDbContent =
        hasElementorRawHtml(mapped) || (mapped.sections && mapped.sections.length > 0);
      if (!hasDbContent && isBuiltInCraftSlug) {
        return <PageBuilder role="partner" />;
      }
      return (
        <PartnerDbTemplateBuilder
          detail={dbDetail}
          editInvitationId={editInvitationId}
        />
      );
    }

    // If an explicit backend templateId matched a built-in Craft.js slug and failed, allow fallback ONLY if slug is built-in
    if (isBuiltInCraftSlug) {
      return <PageBuilder role="partner" />;
    }

    return (
      <div className="h-screen w-screen bg-[#F6F1E9] flex items-center justify-center p-6 text-[#24140B]">
        <div className="max-w-md w-full bg-white rounded-[8px] border border-[#E5DCD0] p-6 text-center space-y-4 shadow-sm">
          <div className="w-12 h-12 mx-auto rounded-full bg-[#FEF2F2] text-[#B42318] flex items-center justify-center font-bold text-lg">
            !
          </div>
          <div className="space-y-1.5">
            <h1 className="text-base font-bold">Template Tidak Dapat Dimuat</h1>
            <p className="text-xs text-[#6F6257] leading-relaxed">
              {dbError ||
                "Template yang dipilih tidak ditemukan atau belum berstatus published di database."}
            </p>
          </div>
          <div className="pt-1 flex items-center justify-center gap-2.5">
            <Link
              href="/templates"
              className="px-4 py-2 rounded-[5px] bg-[#3B2111] hover:bg-[#24140B] text-white text-xs font-bold transition-colors"
            >
              Kembali ke Katalog Template
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <PageBuilder role="partner" />;
}

export default function PartnerTemplateBuilderPage() {
  return (
    <Suspense
      fallback={
        <div className="h-screen w-screen bg-[#2D1C15] flex items-center justify-center text-white text-xs">
          Memuat Page Builder...
        </div>
      }
    >
      <PartnerTemplateBuilderRouter />
    </Suspense>
  );
}
