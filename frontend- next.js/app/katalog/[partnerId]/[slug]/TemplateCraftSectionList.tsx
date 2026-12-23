"use client";

import React from "react";
import {
  BuilderLiveContext,
  CraftBaliClosingSection,
  CraftBaliCountdownSection,
  CraftBaliCoupleSection,
  CraftBaliCoverSection,
  CraftBaliEventDetailsSection,
  CraftBaliGallerySection,
  CraftBaliGiftSection,
  CraftBaliOpeningSection,
  CraftBaliRsvpSection,
  CraftBaliStorySection,
  CraftBaliVoiceNoteSection,
  CraftBaliWishesSection,
  CraftBrideGroomSection,
  CraftClosingSection,
  CraftCountdownSection,
  CraftCoverSection,
  CraftDigitalGiftSection,
  CraftEleganBrownClosingSection,
  CraftEleganBrownCountdownSection,
  CraftEleganBrownCoupleSection,
  CraftEleganBrownCoverSection,
  CraftEleganBrownEventDetailsSection,
  CraftEleganBrownGallerySection,
  CraftEleganBrownGiftSection,
  CraftEleganBrownOpeningSection,
  CraftEleganBrownWishesSection,
  CraftEmeraldClosingSection,
  CraftEmeraldCoupleSection,
  CraftEmeraldCoverSection,
  CraftEmeraldEventDetailsSection,
  CraftEmeraldGiftSection,
  CraftEmeraldLocationSection,
  CraftEmeraldOpeningSection,
  CraftEmeraldRsvpSection,
  CraftEmeraldWishesSection,
  CraftEnvelopeBurgundyClosingSection,
  CraftEnvelopeBurgundyCoupleSection,
  CraftEnvelopeBurgundyCoverSection,
  CraftEnvelopeBurgundyEventDetailsSection,
  CraftEnvelopeBurgundyGallerySection,
  CraftEnvelopeBurgundyLocationSection,
  CraftEnvelopeBurgundyOpeningSection,
  CraftEnvelopeBurgundyRsvpSection,
  CraftEnvelopeBurgundyRundownSection,
  CraftEnvelopeBurgundyVoiceNoteSection,
  CraftEventDetailsSection,
  CraftGallerySection,
  CraftJavaneseAboutSection,
  CraftJavaneseClosingSection,
  CraftJavaneseCountdownSection,
  CraftJavaneseCoupleSection,
  CraftJavaneseCoverSection,
  CraftJavaneseEventDetailsSection,
  CraftJavaneseGallerySection,
  CraftJavaneseGiftSection,
  CraftJavaneseLocationSection,
  CraftJavaneseOpeningSection,
  CraftJavaneseRsvpSection,
  CraftJavaneseRundownSection,
  CraftJavaneseTentangAcaraSection,
  CraftJavaneseVoiceNoteSection,
  CraftJavaneseWishesSection,
  CraftLaviciaClosingSection,
  CraftLaviciaCoupleSection,
  CraftLaviciaCoverSection,
  CraftLaviciaEventDetailsSection,
  CraftLaviciaGallerySection,
  CraftLaviciaLocationSection,
  CraftLaviciaOpeningSection,
  CraftLaviciaRsvpSection,
  CraftLaviciaRundownSection,
  CraftLaviciaVoiceNoteSection,
  CraftNavyElegantClosingSection,
  CraftNavyElegantCountdownSection,
  CraftNavyElegantCoupleSection,
  CraftNavyElegantCoverSection,
  CraftNavyElegantEventDetailsSection,
  CraftNavyElegantGallerySection,
  CraftNavyElegantGiftSection,
  CraftNavyElegantOpeningSection,
  CraftNavyElegantRSVPSection,
  CraftNavyaClosingSection,
  CraftNavyaCountdownSection,
  CraftNavyaCoupleSection,
  CraftNavyaCoverSection,
  CraftNavyaEventDetailsSection,
  CraftNavyaGallerySection,
  CraftNavyaLocationSection,
  CraftNavyaOpeningSection,
  CraftNavyaRsvpSection,
  CraftNavyaRundownSection,
  CraftNavyaStorySection,
  CraftNavyaVoiceNoteSection,
  CraftOpeningSection,
  CraftProTemplateSection,
  CraftRetroClosingSection,
  CraftRetroCountdownSection,
  CraftRetroCoupleSection,
  CraftRetroCoverSection,
  CraftRetroEventDetailsSection,
  CraftRetroGallerySection,
  CraftRetroGiftSection,
  CraftRetroOpeningSection,
  CraftRetroRsvpSection,
  CraftRetroStorySection,
  CraftRetroWishesSection,
  CraftRoyalGoldClosingSection,
  CraftRoyalGoldCountdownSection,
  CraftRoyalGoldCoupleSection,
  CraftRoyalGoldCoverSection,
  CraftRoyalGoldEventDetailsSection,
  CraftRoyalGoldGallerySection,
  CraftRoyalGoldGiftSection,
  CraftRoyalGoldOpeningSection,
  CraftRoyalGoldRsvpSection,
  CraftRoyalGoldStorySection,
  CraftRoyalGoldWishesSection,
  CraftRsvpSection,
  CraftRusticGardenClosingSection,
  CraftRusticGardenCountdownSection,
  CraftRusticGardenCoupleSection,
  CraftRusticGardenCoverSection,
  CraftRusticGardenEventDetailsSection,
  CraftRusticGardenGallerySection,
  CraftRusticGardenLocationSection,
  CraftRusticGardenOpeningSection,
  CraftRusticGardenRsvpSection,
  CraftRusticGardenRundownSection,
  CraftRusticGardenVoiceNoteSection,
  CraftSoftMocaClosingSection,
  CraftSoftMocaCountdownSection,
  CraftSoftMocaCoupleSection,
  CraftSoftMocaCoverSection,
  CraftSoftMocaEventDetailsSection,
  CraftSoftMocaGallerySection,
  CraftSoftMocaGiftSection,
  CraftSoftMocaOpeningSection,
  CraftSoftMocaRsvpSection,
  CraftSoftPastelClosingSection,
  CraftSoftPastelCountdownSection,
  CraftSoftPastelCoupleSection,
  CraftSoftPastelCoverSection,
  CraftSoftPastelEventDetailsSection,
  CraftSoftPastelGallerySection,
  CraftSoftPastelGiftSection,
  CraftSoftPastelOpeningSection,
  CraftSoftPastelRsvpSection,
  CraftSoftPastelStorySection,
  CraftSoftPastelWishesSection,
  CraftStorySection,
  CraftVinaClosingSection,
  CraftVinaCoupleSection,
  CraftVinaCoverSection,
  CraftVinaEventDetailsSection,
  CraftVinaGallerySection,
  CraftVinaLocationSection,
  CraftVinaOpeningSection,
  CraftVinaRSVPSection,
  CraftVinaRundownSection,
  CraftVinaVoiceNoteSection,
} from "@/components/builder/CraftComponents";
import {
  PresetSectionKey,
  TemplatePresetFlags,
} from "@/lib/catalog-template-builder-presets";

interface TemplateCraftSectionListProps {
  flags: TemplatePresetFlags;
  sections: { key: PresetSectionKey; label: string }[];
  sectionData: Record<string, any>;
}

export function TemplateCraftSectionList({
  flags,
  sections,
  sectionData,
}: TemplateCraftSectionListProps) {
  const {
    isBali,
    isEmerald,
    isJavanese,
    isRoyalGold,
    isLavicia,
    isSoftPastelFloral,
    isEnvelopeBurgundy,
    isRusticGarden,
    isRetro,
    isNavya,
    isVina,
    isNavyElegant,
    isEleganBrown,
    isSoftMoca,
    proThemeSlug,
  } = flags;

  const renderSection = (key: PresetSectionKey) => {
    if (proThemeSlug) {
      return (
        <CraftProTemplateSection
          key={key}
          themeSlug={proThemeSlug}
          sectionKey={key}
        />
      );
    }
    if (isSoftMoca) {
      switch (key) {
        case "cover":
          return <CraftSoftMocaCoverSection key="cover" {...sectionData.cover} />;
        case "opening":
          return <CraftSoftMocaOpeningSection key="opening" {...sectionData.opening} />;
        case "bride-groom":
          return <CraftSoftMocaCoupleSection key="bride-groom" {...sectionData.couple} />;
        case "event-details":
          return <CraftSoftMocaEventDetailsSection key="event-details" {...sectionData.eventDetails} />;
        case "countdown":
          return <CraftSoftMocaCountdownSection key="countdown" {...sectionData.countdown} />;
        case "gallery":
          return <CraftSoftMocaGallerySection key="gallery" {...sectionData.gallery} />;
        case "digital-gift":
          return <CraftSoftMocaGiftSection key="digital-gift" {...sectionData.gift} />;
        case "rsvp":
          return <CraftSoftMocaRsvpSection key="rsvp" {...sectionData.rsvp} />;
        case "closing":
          return <CraftSoftMocaClosingSection key="closing" {...sectionData.closing} />;
        default:
          return null;
      }
    }
    if (isEleganBrown) {
      switch (key) {
        case "cover":
          return <CraftEleganBrownCoverSection key="cover" {...sectionData.cover} />;
        case "opening":
          return <CraftEleganBrownOpeningSection key="opening" {...sectionData.opening} />;
        case "bride-groom":
          return <CraftEleganBrownCoupleSection key="bride-groom" {...sectionData.couple} />;
        case "countdown":
          return <CraftEleganBrownCountdownSection key="countdown" {...sectionData.countdown} />;
        case "event-details":
          return <CraftEleganBrownEventDetailsSection key="event-details" {...sectionData.eventDetails} />;
        case "gallery":
          return <CraftEleganBrownGallerySection key="gallery" {...sectionData.gallery} />;
        case "wishes":
          return <CraftEleganBrownWishesSection key="wishes" {...sectionData.wishes} />;
        case "digital-gift":
          return <CraftEleganBrownGiftSection key="digital-gift" {...sectionData.gift} />;
        case "closing":
          return <CraftEleganBrownClosingSection key="closing" {...sectionData.closing} />;
        default:
          return null;
      }
    }
    if (isNavyElegant) {
      switch (key) {
        case "cover":
          return <CraftNavyElegantCoverSection key="cover" {...sectionData.cover} />;
        case "opening":
          return <CraftNavyElegantOpeningSection key="opening" {...sectionData.opening} />;
        case "bride-groom":
          return <CraftNavyElegantCoupleSection key="bride-groom" {...sectionData.couple} />;
        case "event-details":
          return <CraftNavyElegantEventDetailsSection key="event-details" {...sectionData.eventDetails} />;
        case "countdown":
          return <CraftNavyElegantCountdownSection key="countdown" {...sectionData.countdown} />;
        case "gallery":
          return <CraftNavyElegantGallerySection key="gallery" {...sectionData.gallery} />;
        case "digital-gift":
          return <CraftNavyElegantGiftSection key="digital-gift" {...sectionData.gift} />;
        case "rsvp":
          return <CraftNavyElegantRSVPSection key="rsvp" {...sectionData.rsvp} />;
        case "closing":
          return <CraftNavyElegantClosingSection key="closing" {...sectionData.closing} />;
        default:
          return null;
      }
    }
    if (isVina) {
      switch (key) {
        case "cover":
          return <CraftVinaCoverSection key="cover" {...sectionData.cover} />;
        case "opening":
          return <CraftVinaOpeningSection key="opening" {...sectionData.opening} />;
        case "bride-groom":
          return <CraftVinaCoupleSection key="bride-groom" {...sectionData.couple} />;
        case "event-details":
          return <CraftVinaEventDetailsSection key="event-details" {...sectionData.eventDetails} />;
        case "rundown":
          return <CraftVinaRundownSection key="rundown" {...sectionData.rundown} />;
        case "location":
          return <CraftVinaLocationSection key="location" {...sectionData.location} />;
        case "gallery":
          return <CraftVinaGallerySection key="gallery" {...sectionData.gallery} />;
        case "rsvp":
          return <CraftVinaRSVPSection key="rsvp" {...sectionData.rsvp} />;
        case "voice-note":
          return <CraftVinaVoiceNoteSection key="voice-note" {...sectionData.voiceNote} />;
        case "closing":
          return <CraftVinaClosingSection key="closing" {...sectionData.closing} />;
        default:
          return null;
      }
    }
    if (isNavya) {
      switch (key) {
        case "cover":
          return <CraftNavyaCoverSection key="cover" {...sectionData.cover} />;
        case "opening":
          return <CraftNavyaOpeningSection key="opening" {...sectionData.opening} />;
        case "story":
          return <CraftNavyaStorySection key="story" {...sectionData.story} />;
        case "bride-groom":
          return <CraftNavyaCoupleSection key="bride-groom" {...sectionData.couple} />;
        case "countdown":
          return <CraftNavyaCountdownSection key="countdown" {...sectionData.countdown} />;
        case "event-details":
          return <CraftNavyaEventDetailsSection key="event-details" {...sectionData.eventDetails} />;
        case "rundown":
          return <CraftNavyaRundownSection key="rundown" {...sectionData.rundown} />;
        case "location":
          return <CraftNavyaLocationSection key="location" {...sectionData.location} />;
        case "gallery":
          return <CraftNavyaGallerySection key="gallery" {...sectionData.gallery} />;
        case "rsvp":
          return <CraftNavyaRsvpSection key="rsvp" {...sectionData.rsvp} />;
        case "voice-note":
          return <CraftNavyaVoiceNoteSection key="voice-note" {...sectionData.voiceNote} />;
        case "closing":
          return <CraftNavyaClosingSection key="closing" {...sectionData.closing} />;
        default:
          return null;
      }
    }
    if (isRetro) {
      switch (key) {
        case "cover":
          return <CraftRetroCoverSection key="cover" {...sectionData.cover} />;
        case "opening":
          return <CraftRetroOpeningSection key="opening" {...sectionData.opening} />;
        case "bride-groom":
          return <CraftRetroCoupleSection key="bride-groom" {...sectionData.couple} />;
        case "event-details":
          return <CraftRetroEventDetailsSection key="event-details" {...sectionData.eventDetails} />;
        case "countdown":
          return <CraftRetroCountdownSection key="countdown" {...sectionData.countdown} />;
        case "story":
          return <CraftRetroStorySection key="story" {...sectionData.story} />;
        case "gallery":
          return <CraftRetroGallerySection key="gallery" {...sectionData.gallery} />;
        case "rsvp":
          return <CraftRetroRsvpSection key="rsvp" {...sectionData.rsvp} />;
        case "wishes":
          return <CraftRetroWishesSection key="wishes" {...sectionData.wishes} />;
        case "digital-gift":
          return <CraftRetroGiftSection key="digital-gift" {...sectionData.gift} />;
        case "closing":
          return <CraftRetroClosingSection key="closing" {...sectionData.closing} />;
        default:
          return null;
      }
    }
    if (isRusticGarden) {
      switch (key) {
        case "cover":
          return <CraftRusticGardenCoverSection key="cover" {...sectionData.cover} />;
        case "opening":
          return <CraftRusticGardenOpeningSection key="opening" {...sectionData.opening} />;
        case "bride-groom":
          return <CraftRusticGardenCoupleSection key="bride-groom" {...sectionData.couple} />;
        case "countdown":
          return <CraftRusticGardenCountdownSection key="countdown" {...sectionData.countdown} />;
        case "event-details":
          return <CraftRusticGardenEventDetailsSection key="event-details" {...sectionData.eventDetails} />;
        case "rundown":
          return <CraftRusticGardenRundownSection key="rundown" {...sectionData.rundown} />;
        case "location":
          return <CraftRusticGardenLocationSection key="location" {...sectionData.location} />;
        case "gallery":
          return <CraftRusticGardenGallerySection key="gallery" {...sectionData.gallery} />;
        case "rsvp":
          return <CraftRusticGardenRsvpSection key="rsvp" {...sectionData.rsvp} />;
        case "voice-note":
          return <CraftRusticGardenVoiceNoteSection key="voice-note" {...sectionData.voiceNote} />;
        case "closing":
          return <CraftRusticGardenClosingSection key="closing" {...sectionData.closing} />;
        default:
          return null;
      }
    }
    if (isEnvelopeBurgundy) {
      switch (key) {
        case "cover":
          return <CraftEnvelopeBurgundyCoverSection key="cover" {...sectionData.cover} />;
        case "opening":
          return <CraftEnvelopeBurgundyOpeningSection key="opening" {...sectionData.opening} />;
        case "bride-groom":
          return <CraftEnvelopeBurgundyCoupleSection key="bride-groom" {...sectionData.couple} />;
        case "event-details":
          return <CraftEnvelopeBurgundyEventDetailsSection key="event-details" {...sectionData.eventDetails} />;
        case "rundown":
          return <CraftEnvelopeBurgundyRundownSection key="rundown" {...sectionData.rundown} />;
        case "location":
          return <CraftEnvelopeBurgundyLocationSection key="location" {...sectionData.location} />;
        case "gallery":
          return <CraftEnvelopeBurgundyGallerySection key="gallery" {...sectionData.gallery} />;
        case "rsvp":
          return <CraftEnvelopeBurgundyRsvpSection key="rsvp" {...sectionData.rsvp} />;
        case "voice-note":
          return <CraftEnvelopeBurgundyVoiceNoteSection key="voice-note" {...sectionData.voiceNote} />;
        case "closing":
          return <CraftEnvelopeBurgundyClosingSection key="closing" {...sectionData.closing} />;
        default:
          return null;
      }
    }
    if (isSoftPastelFloral) {
      switch (key) {
        case "cover":
          return <CraftSoftPastelCoverSection key="cover" {...sectionData.cover} />;
        case "opening":
          return <CraftSoftPastelOpeningSection key="opening" {...sectionData.opening} />;
        case "bride-groom":
          return <CraftSoftPastelCoupleSection key="bride-groom" {...sectionData.couple} />;
        case "event-details":
          return <CraftSoftPastelEventDetailsSection key="event-details" {...sectionData.eventDetails} />;
        case "countdown":
          return <CraftSoftPastelCountdownSection key="countdown" {...sectionData.countdown} />;
        case "story":
          return <CraftSoftPastelStorySection key="story" {...sectionData.story} />;
        case "gallery":
          return <CraftSoftPastelGallerySection key="gallery" {...sectionData.gallery} />;
        case "rsvp":
          return <CraftSoftPastelRsvpSection key="rsvp" {...sectionData.rsvp} />;
        case "wishes":
          return <CraftSoftPastelWishesSection key="wishes" {...sectionData.wishes} />;
        case "digital-gift":
          return <CraftSoftPastelGiftSection key="digital-gift" {...sectionData.gift} />;
        case "closing":
          return <CraftSoftPastelClosingSection key="closing" {...sectionData.closing} />;
        default:
          return null;
      }
    }
    if (isLavicia) {
      switch (key) {
        case "cover":
          return <CraftLaviciaCoverSection key="cover" {...sectionData.cover} />;
        case "opening":
          return <CraftLaviciaOpeningSection key="opening" {...sectionData.opening} />;
        case "bride-groom":
          return <CraftLaviciaCoupleSection key="bride-groom" {...sectionData.couple} />;
        case "event-details":
          return <CraftLaviciaEventDetailsSection key="event-details" {...sectionData.eventDetails} />;
        case "rundown":
          return <CraftLaviciaRundownSection key="rundown" {...sectionData.rundown} />;
        case "location":
          return <CraftLaviciaLocationSection key="location" {...sectionData.location} />;
        case "gallery":
          return <CraftLaviciaGallerySection key="gallery" {...sectionData.gallery} />;
        case "rsvp":
          return <CraftLaviciaRsvpSection key="rsvp" {...sectionData.rsvp} />;
        case "voice-note":
          return <CraftLaviciaVoiceNoteSection key="voice-note" {...sectionData.voiceNote} />;
        case "closing":
          return <CraftLaviciaClosingSection key="closing" {...sectionData.closing} />;
        default:
          return null;
      }
    }
    if (isRoyalGold) {
      switch (key) {
        case "cover":
          return <CraftRoyalGoldCoverSection key="cover" {...sectionData.cover} />;
        case "opening":
          return <CraftRoyalGoldOpeningSection key="opening" {...sectionData.opening} />;
        case "bride-groom":
          return <CraftRoyalGoldCoupleSection key="bride-groom" {...sectionData.couple} />;
        case "event-details":
          return <CraftRoyalGoldEventDetailsSection key="event-details" {...sectionData.eventDetails} />;
        case "countdown":
          return <CraftRoyalGoldCountdownSection key="countdown" {...sectionData.countdown} />;
        case "story":
          return <CraftRoyalGoldStorySection key="story" {...sectionData.story} />;
        case "gallery":
          return <CraftRoyalGoldGallerySection key="gallery" {...sectionData.gallery} />;
        case "rsvp":
          return <CraftRoyalGoldRsvpSection key="rsvp" {...sectionData.rsvp} />;
        case "wishes":
          return <CraftRoyalGoldWishesSection key="wishes" {...sectionData.wishes} />;
        case "digital-gift":
          return <CraftRoyalGoldGiftSection key="digital-gift" {...sectionData.gift} />;
        case "closing":
          return <CraftRoyalGoldClosingSection key="closing" {...sectionData.closing} />;
        default:
          return null;
      }
    }
    if (isJavanese) {
      switch (key) {
        case "cover":
          return <CraftJavaneseCoverSection key="cover" {...sectionData.cover} />;
        case "opening":
          return <CraftJavaneseOpeningSection key="opening" {...sectionData.opening} />;
        case "about":
          return <CraftJavaneseTentangAcaraSection key="about" {...sectionData.about} />;
        case "story":
          return <CraftJavaneseAboutSection key="story" {...sectionData.story} />;
        case "bride-groom":
          return <CraftJavaneseCoupleSection key="bride-groom" {...sectionData.couple} />;
        case "event-details":
          return <CraftJavaneseEventDetailsSection key="event-details" {...sectionData.eventDetails} />;
        case "countdown":
          return <CraftJavaneseCountdownSection key="countdown" {...sectionData.countdown} />;
        case "rundown":
          return <CraftJavaneseRundownSection key="rundown" {...sectionData.rundown} />;
        case "location":
          return <CraftJavaneseLocationSection key="location" {...sectionData.location} />;
        case "gallery":
          return <CraftJavaneseGallerySection key="gallery" {...sectionData.gallery} />;
        case "rsvp":
          return <CraftJavaneseRsvpSection key="rsvp" {...sectionData.rsvp} />;
        case "voice-note":
          return <CraftJavaneseVoiceNoteSection key="voice-note" {...sectionData.voiceNote} />;
        case "wishes":
          return <CraftJavaneseWishesSection key="wishes" {...sectionData.wishes} />;
        case "digital-gift":
          return <CraftJavaneseGiftSection key="digital-gift" {...sectionData.gift} />;
        case "closing":
          return <CraftJavaneseClosingSection key="closing" {...sectionData.closing} />;
        default:
          return null;
      }
    }
    if (isEmerald) {
      switch (key) {
        case "cover":
          return <CraftEmeraldCoverSection key="cover" {...sectionData.cover} />;
        case "opening":
          return <CraftEmeraldOpeningSection key="opening" {...sectionData.opening} />;
        case "bride-groom":
          return <CraftEmeraldCoupleSection key="bride-groom" {...sectionData.brideGroom} />;
        case "event-details":
          return <CraftEmeraldEventDetailsSection key="event-details" {...sectionData.eventDetails} />;
        case "location":
          return <CraftEmeraldLocationSection key="location" {...sectionData.location} />;
        case "rsvp":
          return <CraftEmeraldRsvpSection key="rsvp" {...sectionData.rsvp} />;
        case "wishes":
          return <CraftEmeraldWishesSection key="wishes" {...sectionData.wishes} />;
        case "digital-gift":
          return <CraftEmeraldGiftSection key="digital-gift" {...sectionData.digitalGift} />;
        case "closing":
          return <CraftEmeraldClosingSection key="closing" {...sectionData.closing} />;
        default:
          return null;
      }
    }
    if (isBali) {
      switch (key) {
        case "cover":
          return <CraftBaliCoverSection key="cover" {...sectionData.cover} />;
        case "opening":
          return <CraftBaliOpeningSection key="opening" {...sectionData.opening} />;
        case "bride-groom":
          return <CraftBaliCoupleSection key="bride-groom" {...sectionData.brideGroom} />;
        case "event-details":
          return <CraftBaliEventDetailsSection key="event-details" {...sectionData.eventDetails} />;
        case "countdown":
          return <CraftBaliCountdownSection key="countdown" {...sectionData.countdown} />;
        case "story":
          return <CraftBaliStorySection key="story" {...sectionData.story} />;
        case "gallery":
          return <CraftBaliGallerySection key="gallery" {...sectionData.gallery} />;
        case "rsvp":
          return <CraftBaliRsvpSection key="rsvp" {...sectionData.rsvp} />;
        case "voice-note":
          return <CraftBaliVoiceNoteSection key="voice-note" {...sectionData.voiceNote} />;
        case "wishes":
          return <CraftBaliWishesSection key="wishes" {...sectionData.wishes} />;
        case "digital-gift":
          return <CraftBaliGiftSection key="digital-gift" {...sectionData.digitalGift} />;
        case "closing":
          return <CraftBaliClosingSection key="closing" {...sectionData.closing} />;
        default:
          return null;
      }
    }

    // Default Wedding (Botanical Sage Green / Mogran & Laura)
    switch (key) {
      case "cover":
        return <CraftCoverSection key="cover" {...sectionData.cover} />;
      case "opening":
        return <CraftOpeningSection key="opening" {...sectionData.opening} />;
      case "bride-groom":
        return <CraftBrideGroomSection key="bride-groom" {...sectionData.brideGroom} />;
      case "event-details":
        return <CraftEventDetailsSection key="event-details" {...sectionData.eventDetails} />;
      case "countdown":
        return <CraftCountdownSection key="countdown" {...sectionData.countdown} />;
      case "story":
        return <CraftStorySection key="story" {...sectionData.story} />;
      case "gallery":
        return <CraftGallerySection key="gallery" {...sectionData.gallery} />;
      case "rsvp":
        return <CraftRsvpSection key="rsvp" {...sectionData.rsvp} />;
      case "digital-gift":
        return <CraftDigitalGiftSection key="digital-gift" {...sectionData.digitalGift} />;
      case "closing":
        return <CraftClosingSection key="closing" {...sectionData.closing} />;
      default:
        return null;
    }
  };

  return (
    <BuilderLiveContext.Provider
      value={{
        sectionData,
        activeSection: "cover",
        setSectionData: () => {},
      }}
    >
      <div
        className="w-full"
        style={{
          width: `${flags.designWidth}px`,
        }}
      >
        {sections.map((sec) => (
          <div key={sec.key} data-preview-section={sec.key}>
            {renderSection(sec.key)}
          </div>
        ))}
      </div>
    </BuilderLiveContext.Provider>
  );
}
