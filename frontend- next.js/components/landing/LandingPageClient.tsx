"use client";

import React, { useEffect, useState } from "react";
import {
  BackendTemplateCategory,
  fetchPublicTemplates,
  fetchTemplateCategories,
} from "@/lib/templates-api";
import { getPackagesApi } from "@/lib/partner-api";
import {
  LandingPricingPlan,
  LandingTemplateCardItem,
  getFallbackLandingPlans,
  getFallbackLandingTemplates,
  mapBackendPackagesToLandingPlans,
  mapBackendTemplateToLandingItem,
} from "./types";
import { LandingNavbar } from "./LandingNavbar";
import { HeroSection } from "./HeroSection";
import { TemplateCatalogSection } from "./TemplateCatalogSection";
import { VideoGreetingsSection } from "./VideoGreetingsSection";
import { PricingAndBenefitsSection } from "./PricingAndBenefitsSection";
import { HowItWorksSection } from "./HowItWorksSection";
import { FaqAndFooterSection } from "./FaqAndFooterSection";

export function LandingPageClient() {
  const [templates, setTemplates] = useState<LandingTemplateCardItem[]>(() =>
    getFallbackLandingTemplates()
  );
  const [categories, setCategories] = useState<BackendTemplateCategory[]>([]);
  const [plans, setPlans] = useState<LandingPricingPlan[]>(() =>
    getFallbackLandingPlans()
  );
  const [isLoadingTemplates, setIsLoadingTemplates] = useState<boolean>(true);
  const [isLoadingPlans, setIsLoadingPlans] = useState<boolean>(true);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    async function loadPublicLandingData() {
      const [tplResult, catResult, pkgResult] = await Promise.allSettled([
        fetchPublicTemplates({ page: 1, limit: 50 }, controller.signal),
        fetchTemplateCategories(controller.signal),
        getPackagesApi(),
      ]);

      if (!active || controller.signal.aborted) return;

      if (
        tplResult.status === "fulfilled" &&
        tplResult.value.templates.length > 0
      ) {
        setTemplates(
          tplResult.value.templates.map(mapBackendTemplateToLandingItem)
        );
      }

      if (catResult.status === "fulfilled" && catResult.value.length > 0) {
        setCategories(catResult.value);
      }

      if (pkgResult.status === "fulfilled" && pkgResult.value.length > 0) {
        const mappedPlans = mapBackendPackagesToLandingPlans(pkgResult.value);
        if (mappedPlans.length > 0) {
          setPlans(mappedPlans);
        }
      }

      setIsLoadingTemplates(false);
      setIsLoadingPlans(false);
    }

    loadPublicLandingData();

    return () => {
      active = false;
      controller.abort();
    };
  }, []);

  return (
    <div
      className="min-h-screen flex flex-col bg-[#FAF5EE] text-[#24140B] selection:bg-[#3B2111] selection:text-[#FAF5EE]"
      style={{ fontFamily: "'Poppins', 'Inter', sans-serif" }}
    >
      <LandingNavbar />

      <main className="flex-1">
        <HeroSection templates={templates} />

        <TemplateCatalogSection
          templates={templates}
          categories={categories}
          isLoading={isLoadingTemplates}
        />

        <VideoGreetingsSection />

        <PricingAndBenefitsSection plans={plans} isLoading={isLoadingPlans} />

        <HowItWorksSection />

        <FaqAndFooterSection />
      </main>
    </div>
  );
}
