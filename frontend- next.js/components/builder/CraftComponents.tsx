"use client";

import React, { useState, useContext, useRef } from "react";
import Image from "next/image";
import { useNode as useCraftNode, UserComponent } from "@craftjs/core";
import {
  JavaneseTopBorder,
  JavaneseStarDivider,
  MosqueSilhouette,
  JavanesePointedArchFrame,
} from "@/app/(partner)/templates/components/JavaneseElegantInvitation";
import {
  RoyalGoldDivider,
  RoyalGoldDecoCorner,
  RoyalGoldArchPhoto,
  RoyalGoldGalleryArch,
  ROYAL_GOLD_GRADIENT_TEXT_STYLE,
  ROYAL_GOLD_BUTTON_GRADIENT_STYLE,
} from "@/app/(partner)/templates/components/RoyalGoldInvitation";
import {
  SoftPastelWindStyles,
  SoftPastelFloralDivider,
} from "@/app/(partner)/templates/components/SoftPastelFloralInvitation";

// Safe wrapper around useNode to allow Craft components to render both inside <Editor /> canvas and in preview modal outside <Editor />
export const useNode = <S = null>(collector?: (node: any) => S): any => {
  try {
    return useCraftNode(collector);
  } catch {
    return {
      connectors: {
        connect: (dom: any) => dom,
        drag: (dom: any) => dom,
      },
      selected: false,
      actions: {
        setProp: () => {},
      },
      ...(collector ? ({} as any) : {}),
    };
  }
};

// Live Context for seamless real-time syncing between right sidebar form and canvas
export const BuilderLiveContext = React.createContext<{
  sectionData: any;
  activeSection?: string;
  setSectionData?: React.Dispatch<React.SetStateAction<any>>;
} | null>(null);

// 1. Root Container
export const CraftContainer: UserComponent<{ children?: React.ReactNode; className?: string }> = ({
  children,
  className = "",
}) => {
  const {
    connectors: { connect, drag },
  } = useNode();

  return (
    <div
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`min-h-full w-full bg-[#fcfaf7] font-serif text-[#24380f] ${className}`}
    >
      {children}
    </div>
  );
};

CraftContainer.craft = {
  displayName: "Container",
  rules: {
    canDrop: () => true,
  },
};

// 2. Cover Section
export interface CraftCoverProps {
  monogram?: string;
  coupleNames?: string;
  inviteeName?: string;
  subtitle?: string;
  date?: string;
}

export const CraftCoverSection: UserComponent<CraftCoverProps> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.cover || props;
  const monogram = data.monogram ?? props.monogram ?? "M / L";
  const coupleNames = data.coupleNames ?? props.coupleNames ?? "MOGRAN & LAURA";
  const inviteeName = data.inviteeName ?? props.inviteeName ?? "Caine";
  const subtitle = data.subtitle ?? props.subtitle ?? "We would be delighted to have you with us as we celebrate the beginning of our forever.";
  const date = data.date ?? props.date ?? "20 Januari 2027";
  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-cover"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`relative px-6 pt-12 pb-8 text-center transition-all cursor-pointer ${
        selected ? "ring-2 ring-[#E89F3C] ring-offset-2" : "hover:outline hover:outline-dashed hover:outline-amber-300"
      }`}
    >
      {/* Monogram */}
      <div className="mx-auto mb-3 flex items-center justify-center">
        <span
          className="text-2xl text-[#6b7b5b] italic"
          style={{ fontFamily: "'Playfair Display', serif" }}
        >
          {monogram}
        </span>
      </div>

      {/* Main Couple Name */}
      <h1
        className="text-2xl font-bold tracking-[0.2em] text-[#334626] uppercase mb-4"
        style={{ fontFamily: "'Playfair Display', serif" }}
      >
        {coupleNames}
      </h1>

      {/* Invitee Label */}
      <div className="my-4">
        <p className="text-[11px] text-[#718260] tracking-wider uppercase mb-1">
          A Special Invitation
        </p>
        <p
          className="text-lg font-serif italic text-[#334626]"
          style={{ fontFamily: "'Playfair Display', serif" }}
        >
          {inviteeName}
        </p>
      </div>

      {/* Subtitle */}
      <p className="text-xs text-[#526343] italic max-w-[260px] mx-auto leading-relaxed">
        {subtitle}
      </p>

      {/* Date */}
      <p className="text-[11px] tracking-widest text-[#718260] uppercase mt-3">
        {date}
      </p>
    </div>
  );
};

CraftCoverSection.craft = {
  displayName: "Cover",
  props: {
    monogram: "M / L",
    coupleNames: "MOGRAN & LAURA",
    inviteeName: "Caine",
    subtitle: "We would be delighted to have you with us as we celebrate the beginning of our forever.",
    date: "20 Januari 2027",
  },
};

// 3. Opening Section
export interface CraftOpeningProps {
  quoteTitle?: string;
  quoteMessage?: string;
  coupleSign?: string;
}

export const CraftOpeningSection: UserComponent<CraftOpeningProps> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.opening || props;
  const quoteTitle = data.quoteTitle ?? props.quoteTitle ?? "Two Hearts, One Journey";
  const quoteMessage = data.quoteMessage ?? props.quoteMessage ?? "With joyful hearts, we invite you to witness and celebrate the beginning of our new chapter together.";
  const coupleSign = data.coupleSign ?? props.coupleSign ?? "MOGRAN & LAURA";
  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-opening"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`relative transition-all cursor-pointer ${
        selected ? "ring-2 ring-[#E89F3C] ring-offset-2" : "hover:outline hover:outline-dashed hover:outline-amber-300"
      }`}
    >
      {/* Dark Forest Green Banner */}
      <div className="bg-[#384c2a] text-[#f4efe8] py-8 px-6 text-center space-y-2">
        <p
          className="text-sm font-medium tracking-wide italic"
          style={{ fontFamily: "'Playfair Display', serif" }}
        >
          {quoteTitle}
        </p>
        <p className="text-[11px] text-[#cfdcbe] max-w-[280px] mx-auto leading-relaxed italic">
          {quoteMessage}
        </p>
        <p
          className="text-xs tracking-[0.25em] text-[#e3edd4] uppercase pt-1"
          style={{ fontFamily: "'Playfair Display', serif" }}
        >
          {coupleSign}
        </p>
      </div>

      {/* Couple Photo Area */}
      <div className="relative h-44 w-full bg-zinc-200 overflow-hidden flex items-center justify-center">
        {/* Placeholder Couple Photo */}
        <div
          className="w-full h-full bg-cover bg-center"
          style={{
            backgroundImage: `url('${liveCtx?.sectionData?.sectionBackgrounds?.opening || "/templates/wedding/couple-main.jpg"}')`,
          }}
        />
        <div className="absolute inset-0 bg-black/15 pointer-events-none" />
      </div>
    </div>
  );
};

CraftOpeningSection.craft = {
  displayName: "Opening",
  props: {
    quoteTitle: "Two Hearts, One Journey",
    quoteMessage: "With joyful hearts, we invite you to witness and celebrate the beginning of our new chapter together.",
    coupleSign: "MOGRAN & LAURA",
  },
};

// 4. Bride & Groom Section
export interface CraftBrideGroomProps {
  groomName?: string;
  groomParents?: string;
  brideName?: string;
  brideParents?: string;
}

export const CraftBrideGroomSection: UserComponent<CraftBrideGroomProps> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.brideGroom || props;
  const groomName = data.groomName ?? props.groomName ?? "Mogran Arisatya, S.T";
  const groomParents = data.groomParents ?? props.groomParents ?? "Putra pertama dari Bapak Hendra & Ibu Sukerti";
  const brideName = data.brideName ?? props.brideName ?? "Laura Chyntia, S.Ked";
  const brideParents = data.brideParents ?? props.brideParents ?? "Putri pertama dari Bapak Suartana & Ibu Murniati";
  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-bride-groom"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`px-6 py-8 text-center space-y-6 transition-all cursor-pointer ${
        selected ? "ring-2 ring-[#E89F3C] ring-offset-2" : "hover:outline hover:outline-dashed hover:outline-amber-300"
      }`}
    >
      <div className="space-y-1">
        <p className="text-xs uppercase tracking-[0.25em] text-[#718260] font-semibold">
          Kedua Mempelai
        </p>
        <div className="w-10 h-[1px] bg-[#a8b898] mx-auto my-1" />
      </div>

      {/* Groom */}
      <div className="space-y-1">
        <div className="w-20 h-20 mx-auto rounded-full bg-[#e8eedf] border border-[#a8b898] flex items-center justify-center text-xl text-[#4a5f36]">
          ��
        </div>
        <h3
          className="text-base font-bold text-[#2d3f1d]"
          style={{ fontFamily: "'Playfair Display', serif" }}
        >
          {groomName}
        </h3>
        <p className="text-[11px] text-[#637552] italic max-w-[240px] mx-auto leading-relaxed">
          {groomParents}
        </p>
      </div>

      <span className="text-xl text-[#718260] italic block font-serif">&amp;</span>

      {/* Bride */}
      <div className="space-y-1">
        <div className="w-20 h-20 mx-auto rounded-full bg-[#e8eedf] border border-[#a8b898] flex items-center justify-center text-xl text-[#4a5f36]">
          ��
        </div>
        <h3
          className="text-base font-bold text-[#2d3f1d]"
          style={{ fontFamily: "'Playfair Display', serif" }}
        >
          {brideName}
        </h3>
        <p className="text-[11px] text-[#637552] italic max-w-[240px] mx-auto leading-relaxed">
          {brideParents}
        </p>
      </div>
    </div>
  );
};

CraftBrideGroomSection.craft = {
  displayName: "Bride and Groom",
  props: {
    groomName: "Mogran Arisatya, S.T",
    groomParents: "Putra pertama dari Bapak Hendra & Ibu Sukerti",
    brideName: "Laura Chyntia, S.Ked",
    brideParents: "Putri pertama dari Bapak Suartana & Ibu Murniati",
  },
};

// 5. Event Details Section (Matches User Reference Image!)
export interface CraftEventDetailsProps {
  eventName?: string;
  eventDate?: string;
  eventTime?: string;
  eventLocation?: string;
}

export const CraftEventDetailsSection: UserComponent<CraftEventDetailsProps> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.eventDetails || props;
  const eventName = data.eventName ?? props.eventName ?? "Akad dan resepsi";
  const eventDate = data.eventDate ?? props.eventDate ?? "20 Januari 2027";
  const eventTime = data.eventTime ?? props.eventTime ?? "10.00 - 13.00 WITA";
  const eventLocation = data.eventLocation ?? props.eventLocation ?? "Jl Pererenan, Canggu";
  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-event-details"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`px-6 py-8 text-center transition-all cursor-pointer ${
        selected ? "ring-2 ring-[#E89F3C] ring-offset-2" : "hover:outline hover:outline-dashed hover:outline-amber-300"
      }`}
    >
      <div className="bg-[#fffdf9] border border-[#d2dec3] rounded-2xl p-6 shadow-xs space-y-4">
        {/* Event Header */}
        <div className="space-y-1">
          <p className="text-[11px] uppercase tracking-[0.25em] text-[#718260] font-semibold">
            Rangkaian Acara
          </p>
          <h2
            className="text-xl font-bold text-[#2d3f1d]"
            style={{ fontFamily: "'Playfair Display', serif" }}
          >
            {eventName}
          </h2>
        </div>

        {/* Date & Time */}
        <div className="py-2 border-y border-[#e2ebd6] space-y-1">
          <p className="text-xs font-semibold text-[#384c2a] tracking-wide">
            ��️ {eventDate}
          </p>
          <p className="text-[11px] text-[#637552]">
            ⏰ {eventTime}
          </p>
        </div>

        {/* Location */}
        <div className="space-y-1 pt-1">
          <p className="text-[11px] text-[#718260] font-medium uppercase tracking-wider">
            Lokasi Acara
          </p>
          <p className="text-xs text-[#2d3f1d] font-semibold">
            {eventLocation}
          </p>
          <button
            type="button"
            className="mt-2 text-[11px] bg-[#384c2a] hover:bg-[#2b3a20] text-white py-1.5 px-4 rounded-full transition-colors inline-block"
          >
            �� Buka Google Maps
          </button>
        </div>
      </div>
    </div>
  );
};

CraftEventDetailsSection.craft = {
  displayName: "Event Details",
  props: {
    eventName: "Akad dan resepsi",
    eventDate: "20 Januari 2027",
    eventTime: "10.00 - 13.00 WITA",
    eventLocation: "Jl Pererenan, Canggu",
  },
};

// 6. Countdown Section
export interface CraftCountdownProps {
  countdownTitle?: string;
  targetDate?: string;
}

export const CraftCountdownSection: UserComponent<CraftCountdownProps> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.countdown || props;
  const countdownTitle = data.countdownTitle ?? props.countdownTitle ?? "Menuju Hari Bahagia";
  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-countdown"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`px-6 py-6 text-center space-y-3 transition-all cursor-pointer ${
        selected ? "ring-2 ring-[#E89F3C] ring-offset-2" : "hover:outline hover:outline-dashed hover:outline-amber-300"
      }`}
    >
      <p className="text-xs uppercase tracking-[0.2em] text-[#718260] font-semibold">
        {countdownTitle}
      </p>

      {/* Countdown Digits Grid */}
      <div className="grid grid-cols-4 gap-2 max-w-[280px] mx-auto">
        {[
          { label: "Hari", val: "74" },
          { label: "Jam", val: "14" },
          { label: "Menit", val: "32" },
          { label: "Detik", val: "45" },
        ].map((item, i) => (
          <div
            key={i}
            className="bg-[#eef3e8] border border-[#ccdcc1] rounded-xl p-2.5 text-center"
          >
            <span
              className="text-lg font-bold text-[#384c2a] block"
              style={{ fontFamily: "'Playfair Display', serif" }}
            >
              {item.val}
            </span>
            <span className="text-[10px] text-[#637552] uppercase tracking-wider block">
              {item.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

CraftCountdownSection.craft = {
  displayName: "Countdown",
  props: {
    countdownTitle: "Menuju Hari Bahagia",
    targetDate: "2027-01-20T10:00:00",
  },
};

// 7. Story Section
export interface CraftStoryProps {
  storyTitle?: string;
  storyMessage?: string;
}

export const CraftStorySection: UserComponent<CraftStoryProps> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.story || props;
  const storyTitle = data.storyTitle ?? props.storyTitle ?? "Kisah Kami";
  const storyMessage = data.storyMessage ?? props.storyMessage ?? "Pertemuan sederhana yang bermula dari tatap pertama, tumbuh menjadi persahabatan, hingga akhirnya bermuara pada janji suci pernikahan seumur hidup.";
  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-story"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`px-6 py-6 text-center space-y-3 transition-all cursor-pointer ${
        selected ? "ring-2 ring-[#E89F3C] ring-offset-2" : "hover:outline hover:outline-dashed hover:outline-amber-300"
      }`}
    >
      <div className="space-y-1">
        <p className="text-xs uppercase tracking-[0.25em] text-[#718260] font-semibold">
          {storyTitle}
        </p>
        <div className="w-10 h-[1px] bg-[#a8b898] mx-auto my-1" />
      </div>

      <div className="bg-[#fffdf9] border border-[#d2dec3] rounded-2xl p-5 text-left shadow-xs space-y-2">
        <p className="text-xs text-[#445832] leading-relaxed italic">
          "{storyMessage}"
        </p>
      </div>
    </div>
  );
};

CraftStorySection.craft = {
  displayName: "Story",
  props: {
    storyTitle: "Kisah Kami",
    storyMessage: "Pertemuan sederhana yang bermula dari tatap pertama, tumbuh menjadi persahabatan, hingga akhirnya bermuara pada janji suci pernikahan seumur hidup.",
  },
};

// 8. Gallery Section
export interface CraftGalleryProps {
  galleryTitle?: string;
  gallerySubtitle?: string;
}

export const CraftGallerySection: UserComponent<CraftGalleryProps> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.gallery || props;
  const galleryTitle = data.galleryTitle ?? props.galleryTitle ?? "Galeri Momen";
  const gallerySubtitle = data.gallerySubtitle ?? props.gallerySubtitle ?? "Potret kebersamaan dan kenangan indah kami berdua.";
  const customImages: string[] = Array.isArray(data.images)
    ? data.images.filter((u: string) => u && u.trim())
    : [];
  const displayImages =
    customImages.length > 0
      ? customImages
      : [1, 2, 3, 4].map((i) => `/templates/wedding/gallery-${i}.jpg`);
  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-gallery"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`px-6 py-6 text-center space-y-3 transition-all cursor-pointer ${
        selected ? "ring-2 ring-[#E89F3C] ring-offset-2" : "hover:outline hover:outline-dashed hover:outline-amber-300"
      }`}
    >
      <div className="space-y-1">
        <p className="text-xs uppercase tracking-[0.25em] text-[#718260] font-semibold">
          {galleryTitle}
        </p>
        <p className="text-[11px] text-[#637552] italic">{gallerySubtitle}</p>
      </div>

      {/* Masonry / Grid */}
      <div className="grid grid-cols-2 gap-2.5 pt-1">
        {displayImages.map((src, idx) => (
          <div
            key={idx}
            className="aspect-square bg-zinc-200 rounded-xl overflow-hidden border border-[#ccdcc1] relative"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={src}
              alt={`Galeri ${idx + 1}`}
              className="w-full h-full object-cover"
            />
          </div>
        ))}
      </div>
    </div>
  );
};

CraftGallerySection.craft = {
  displayName: "Gallery",
  props: {
    galleryTitle: "Galeri Momen",
    gallerySubtitle: "Potret kebersamaan dan kenangan indah kami berdua.",
  },
};

// 9. RSVP Section
export interface CraftRsvpProps {
  rsvpTitle?: string;
  rsvpDeadline?: string;
  submitButtonText?: string;
}

export const CraftRsvpSection: UserComponent<CraftRsvpProps> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.rsvp || props;
  const rsvpTitle = data.rsvpTitle ?? props.rsvpTitle ?? "Konfirmasi Kehadiran";
  const rsvpDeadline = data.rsvpDeadline ?? props.rsvpDeadline ?? "Mohon konfirmasi kehadiran sebelum 10 Januari 2027";
  const submitButtonText = data.submitButtonText ?? props.submitButtonText ?? "Kirim Konfirmasi";
  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-rsvp"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`px-6 py-6 text-center transition-all cursor-pointer ${
        selected ? "ring-2 ring-[#E89F3C] ring-offset-2" : "hover:outline hover:outline-dashed hover:outline-amber-300"
      }`}
    >
      <div className="bg-[#fffdf9] border border-[#d2dec3] rounded-2xl p-5 shadow-xs space-y-3">
        <div className="space-y-1">
          <p className="text-xs uppercase tracking-[0.2em] text-[#718260] font-semibold">
            {rsvpTitle}
          </p>
          <p className="text-[11px] text-[#637552] italic">{rsvpDeadline}</p>
        </div>

        {/* Dummy Input */}
        <input
          type="text"
          placeholder="Nama Lengkap"
          disabled
          className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-500"
        />

        {/* Attendance Buttons */}
        <div className="flex gap-2">
          <div className="flex-1 py-2 bg-[#384c2a] text-white rounded-lg text-xs font-semibold text-center">
            Hadir
          </div>
          <div className="flex-1 py-2 border border-zinc-200 text-zinc-600 rounded-lg text-xs text-center">
            Tidak Hadir
          </div>
        </div>

        <button
          type="button"
          className="w-full bg-[#E89F3C] text-black font-semibold py-2.5 rounded-lg text-xs tracking-wider uppercase transition-colors"
        >
          {submitButtonText}
        </button>
      </div>
    </div>
  );
};

CraftRsvpSection.craft = {
  displayName: "RSVP",
  props: {
    rsvpTitle: "Konfirmasi Kehadiran",
    rsvpDeadline: "Mohon konfirmasi kehadiran sebelum 10 Januari 2027",
    submitButtonText: "Kirim Konfirmasi",
  },
};

// 10. Digital Gift Section
export interface CraftDigitalGiftProps {
  giftTitle?: string;
  giftSubtitle?: string;
  bankName?: string;
  accountNumber?: string;
  accountHolder?: string;
}

export const CraftDigitalGiftSection: UserComponent<CraftDigitalGiftProps> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.digitalGift || props;
  const giftTitle = data.giftTitle ?? props.giftTitle ?? "Tanda Kasih Digital";
  const giftSubtitle = data.giftSubtitle ?? props.giftSubtitle ?? "Bila berkenan memberikan tanda kasih digital untuk kedua mempelai:";
  const bankName = data.bankName ?? props.bankName ?? "Bank BCA";
  const accountNumber = data.accountNumber ?? props.accountNumber ?? "7720918231";
  const accountHolder = data.accountHolder ?? props.accountHolder ?? "Mogran Arisatya";
  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-digital-gift"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`px-6 py-6 text-center transition-all cursor-pointer ${
        selected ? "ring-2 ring-[#E89F3C] ring-offset-2" : "hover:outline hover:outline-dashed hover:outline-amber-300"
      }`}
    >
      <div className="bg-[#fffdf9] border border-[#d2dec3] rounded-2xl p-5 shadow-xs space-y-2.5">
        <p className="text-xs uppercase tracking-[0.2em] text-[#718260] font-semibold">
          {giftTitle}
        </p>
        <p className="text-[11px] text-[#637552] italic max-w-[240px] mx-auto leading-relaxed">
          {giftSubtitle}
        </p>

        <div className="bg-[#eef3e8] border border-[#ccdcc1] rounded-xl p-3.5 space-y-1">
          <p className="text-xs font-bold text-[#384c2a]">{bankName}</p>
          <p className="text-sm font-mono tracking-wider font-semibold text-zinc-800">
            {accountNumber}
          </p>
          <p className="text-[11px] text-[#637552] italic">a.n. {accountHolder}</p>
        </div>

        <button
          type="button"
          className="w-full border border-[#384c2a] text-[#384c2a] hover:bg-[#384c2a] hover:text-white transition-colors py-2 rounded-full text-xs font-medium"
        >
          �� Salin Nomor Rekening
        </button>
      </div>
    </div>
  );
};

CraftDigitalGiftSection.craft = {
  displayName: "Digital Gift",
  props: {
    giftTitle: "Tanda Kasih Digital",
    giftSubtitle: "Bila berkenan memberikan tanda kasih digital untuk kedua mempelai:",
    bankName: "Bank BCA",
    accountNumber: "7720918231",
    accountHolder: "Mogran Arisatya",
  },
};

// 11. Closing Section
export interface CraftClosingProps {
  closingTitle?: string;
  closingMessage?: string;
  signature?: string;
}

export const CraftClosingSection: UserComponent<CraftClosingProps> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.closing || props;
  const closingTitle = data.closingTitle ?? props.closingTitle ?? "Terima Kasih";
  const closingMessage = data.closingMessage ?? props.closingMessage ?? "Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu kepada kami.";
  const signature = data.signature ?? props.signature ?? "Mogran & Laura";
  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-closing"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`px-6 pt-6 pb-12 text-center space-y-3 transition-all cursor-pointer ${
        selected ? "ring-2 ring-[#E89F3C] ring-offset-2" : "hover:outline hover:outline-dashed hover:outline-amber-300"
      }`}
    >
      <h3
        className="text-xl font-bold text-[#2d3f1d]"
        style={{ fontFamily: "'Playfair Display', serif" }}
      >
        {closingTitle}
      </h3>
      <p className="text-xs text-[#526343] italic max-w-[260px] mx-auto leading-relaxed">
        {closingMessage}
      </p>
      <p
        className="text-lg font-serif italic text-[#384c2a] pt-2"
        style={{ fontFamily: "'Playfair Display', serif" }}
      >
        {signature}
      </p>
    </div>
  );
};

CraftClosingSection.craft = {
  displayName: "Closing",
  props: {
    closingTitle: "Terima Kasih",
    closingMessage: "Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu kepada kami.",
    signature: "Mogran & Laura",
  },
};



// ============================================================================
// BALI TROPICAL CRAFT COMPONENTS (Chyntia & Rian - Traditional Bali Luxury)
// ============================================================================

// 12. Bali Root Container
export const CraftBaliContainer: UserComponent<{ children?: React.ReactNode; className?: string }> = ({
  children,
  className = "",
}) => {
  const {
    connectors: { connect, drag },
  } = useNode();

  return (
    <div
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`min-h-full w-full bg-[#102218] text-[#f3eee6] relative ${className}`}
      style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
    >
      {children}
    </div>
  );
};

CraftBaliContainer.craft = {
  displayName: "Bali Container",
  rules: {
    canDrop: () => true,
  },
};

// 13. Bali Cover Section
export interface CraftBaliCoverProps {
  tagline?: string;
  theWeddingOf?: string;
  coupleTitle?: string;
  eventDate?: string;
  locationShort?: string;
  inviteeName?: string;
  heroImage?: string;
}

export const CraftBaliCoverSection: UserComponent<CraftBaliCoverProps> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.cover || props;
  const tagline = data.tagline ?? props.tagline ?? "OM SWASTIASTU";
  const theWeddingOf = data.theWeddingOf ?? props.theWeddingOf ?? "THE WEDDING OF";
  const coupleTitle = data.coupleTitle ?? props.coupleTitle ?? "Chyntia & Rian";
  const eventDate = data.eventDate ?? props.eventDate ?? "MINGGU · 22 NOVEMBER 2026";
  const locationShort = data.locationShort ?? props.locationShort ?? "Badung, Bali";
  const inviteeName = data.inviteeName ?? props.inviteeName ?? "Tamu Undangan";
  const heroImage = data.heroImage ?? props.heroImage ?? "/templates/wedding/couple-main.jpg";
  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-cover"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`relative px-4 pt-8 pb-10 text-center transition-all cursor-pointer bg-[#102218] overflow-hidden ${
        selected ? "ring-2 ring-[#d7ab58] ring-offset-2 ring-offset-[#102218]" : "hover:outline hover:outline-dashed hover:outline-[#d7ab58]/50"
      }`}
    >
      {/* Daun Penjor background ornaments */}
      <div className="absolute top-0 left-0 w-20 h-28 pointer-events-none opacity-40">
        <Image
          src="/templates/bali-tropical/daun-penjor-kiri.png"
          alt="Daun Penjor Kiri"
          fill sizes="(max-width: 768px) 100vw, 430px"
          className="object-contain object-left-top"
        />
      </div>
      <div className="absolute top-0 right-0 w-20 h-28 pointer-events-none opacity-40">
        <Image
          src="/templates/bali-tropical/daun-penjor-kanan.png"
          alt="Daun Penjor Kanan"
          fill sizes="(max-width: 768px) 100vw, 430px"
          className="object-contain object-right-top"
        />
      </div>

      {/* Top Header */}
      <p
        className="text-[11px] tracking-[0.35em] uppercase text-[#d7ab58] font-medium mb-3 relative z-10"
        style={{ fontFamily: "'Cinzel', serif" }}
      >
        {tagline}
      </p>

      {/* Golden Arch Frame with Hero Photo */}
      <div className="relative z-10 my-2 flex flex-col items-center">
        <div className="relative w-[150px] h-[210px] rounded-t-full border-[1.5px] border-[#d7ab58] bg-[#162e21] p-1.5 shadow-2xl flex items-center justify-center">
          <div className="relative w-full h-full rounded-t-full border border-[#d7ab58]/50 overflow-hidden bg-[#102218] flex items-center justify-center">
            <Image
              src={heroImage}
              alt="Foto Pasangan"
              fill sizes="(max-width: 768px) 100vw, 430px"
              className="object-cover opacity-75"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#102218] via-transparent to-transparent pointer-events-none" />
          </div>
        </div>
      </div>

      {/* Couple Title */}
      <div className="relative z-10 space-y-1 mt-3">
        <p
          className="text-[10px] tracking-[0.3em] text-[#d7ab58] uppercase font-light"
          style={{ fontFamily: "'Cinzel', serif" }}
        >
          {theWeddingOf}
        </p>
        <h1
          className="text-3xl sm:text-4xl text-[#d7ab58] font-normal leading-tight"
          style={{ fontFamily: "'Pinyon Script', cursive" }}
        >
          {coupleTitle}
        </h1>
        <p
          className="text-[10px] tracking-[0.2em] uppercase text-[#e8c97e]/90 font-medium pt-1"
          style={{ fontFamily: "'Cinzel', serif" }}
        >
          {eventDate}
        </p>
        <p className="text-xs text-[#d7ab58] italic">{locationShort}</p>
      </div>

      {/* Invitee Card & Button */}
      <div className="relative z-10 max-w-[240px] mx-auto mt-4 space-y-2.5">
        <div className="border border-[#d7ab58]/40 rounded-full py-1.5 px-3 bg-[#162e21]/90 text-center">
          <p className="text-[10px] text-[#e8c97e]/90">Kepada Yth. Bapak/Ibu/Saudara/i</p>
          <p className="text-xs font-semibold text-[#f3eee6] tracking-wide">[{inviteeName}]</p>
        </div>
        <div
          className="w-full bg-[#d7ab58] text-[#102218] font-bold text-[11px] tracking-[0.2em] py-2 rounded-full text-center shadow-md flex items-center justify-center space-x-2"
          style={{ fontFamily: "'Cinzel', serif" }}
        >
          <span>BUKA UNDANGAN</span>
          <span>✉️</span>
        </div>
      </div>
    </div>
  );
};

CraftBaliCoverSection.craft = {
  displayName: "Bali Cover",
  props: {
    tagline: "OM SWASTIASTU",
    theWeddingOf: "THE WEDDING OF",
    coupleTitle: "Chyntia & Rian",
    eventDate: "MINGGU · 22 NOVEMBER 2026",
    locationShort: "Badung, Bali",
    inviteeName: "Tamu Undangan",
    heroImage: "/templates/wedding/couple-main.jpg",
  },
};

// 14. Bali Opening Section
export interface CraftBaliOpeningProps {
  quoteTitle?: string;
  quoteMessage?: string;
  gapuraImage?: string;
}

export const CraftBaliOpeningSection: UserComponent<CraftBaliOpeningProps> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.opening || props;
  const quoteTitle = data.quoteTitle ?? props.quoteTitle ?? "Om Swastiastu";
  const quoteMessage = data.quoteMessage ?? props.quoteMessage ?? "Atas asung kerta wara nugraha Ida Sang Hyang Widhi Wasa, kami mengundang Bapak/Ibu/Saudara/i untuk hadir dan memberikan doa restu pada hari pernikahan kami.";
  const gapuraImage = data.gapuraImage ?? props.gapuraImage ?? "/templates/bali-tropical/gapura-full.png";
  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-opening"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`px-6 pt-8 pb-4 text-center transition-all cursor-pointer bg-[#102218] relative ${
        selected ? "ring-2 ring-[#d7ab58] ring-offset-2 ring-offset-[#102218]" : "hover:outline hover:outline-dashed hover:outline-[#d7ab58]/50"
      }`}
    >
      <h2
        className="text-4xl text-[#d7ab58] font-normal mb-1"
        style={{ fontFamily: "'Pinyon Script', cursive" }}
      >
        {quoteTitle}
      </h2>

      {/* Melati flower divider */}
      <div className="flex items-center justify-center space-x-3 my-2.5">
        <div className="w-10 h-[1px] bg-[#d7ab58]/60" />
        <div className="w-4 h-4 relative">
          <Image
            src="/templates/bali-tropical/melati.png"
            alt="Melati"
            fill sizes="(max-width: 768px) 100vw, 430px"
            className="object-contain"
          />
        </div>
        <div className="w-10 h-[1px] bg-[#d7ab58]/60" />
      </div>

      <p className="text-xs leading-relaxed text-[#f3eee6]/90 max-w-[270px] mx-auto font-light mb-4">
        {quoteMessage}
      </p>

      {/* Grand Balinese Gapura Illustration */}
      <div className="relative w-full h-[180px] mt-2">
        <Image
          src={gapuraImage}
          alt="Gapura Bali"
          fill sizes="(max-width: 768px) 100vw, 430px"
          className="object-contain object-bottom"
        />
      </div>
    </div>
  );
};

CraftBaliOpeningSection.craft = {
  displayName: "Bali Opening",
  props: {
    quoteTitle: "Om Swastiastu",
    quoteMessage:
      "Atas asung kerta wara nugraha Ida Sang Hyang Widhi Wasa, kami mengundang Bapak/Ibu/Saudara/i untuk hadir dan memberikan doa restu pada hari pernikahan kami.",
    gapuraImage: "/templates/bali-tropical/gapura-full.png",
  },
};

// 15. Bali Couple Section
export interface CraftBaliCoupleProps {
  brideName?: string;
  brideBio?: string;
  groomName?: string;
  groomBio?: string;
  brideImage?: string;
  groomImage?: string;
}

export const CraftBaliCoupleSection: UserComponent<CraftBaliCoupleProps> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.brideGroom || props;
  const brideName = data.brideName ?? props.brideName ?? "Ni Putu Chyntia Dewi, S.Ked";
  const brideBio = data.brideBio ?? props.brideBio ?? "Putri pertama dari Bapak I Wayan Suartana & Ibu Ni Ketut Murniati";
  const groomName = data.groomName ?? props.groomName ?? "I Made Rian Arisatya, S.T";
  const groomBio = data.groomBio ?? props.groomBio ?? "Putra pertama dari Bapak I Made Hendra & Ibu Ni Luh Sukerti";
  const brideImage = data.brideImage ?? props.brideImage ?? "/templates/wedding/gallery-1.jpg";
  const groomImage = data.groomImage ?? props.groomImage ?? "/templates/wedding/couple-main.jpg";
  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-bride-groom"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`px-6 py-8 text-center space-y-6 transition-all cursor-pointer bg-[#102218] ${
        selected ? "ring-2 ring-[#d7ab58] ring-offset-2 ring-offset-[#102218]" : "hover:outline hover:outline-dashed hover:outline-[#d7ab58]/50"
      }`}
    >
      {/* Section Header */}
      <div className="flex items-center justify-center space-x-3 mb-2">
        <div className="w-8 h-[1px] bg-[#d7ab58]/50" />
        <div
          className="flex items-center space-x-1.5 text-xs tracking-[0.25em] uppercase text-[#d7ab58]"
          style={{ fontFamily: "'Cinzel', serif" }}
        >
          <span>MEMPELAI</span>
          <div className="w-3.5 h-3.5 relative">
            <Image
              src="/templates/bali-tropical/melati.png"
              alt="Melati"
              fill sizes="(max-width: 768px) 100vw, 430px"
              className="object-contain"
            />
          </div>
        </div>
        <div className="w-8 h-[1px] bg-[#d7ab58]/50" />
      </div>

      {/* Bride */}
      <div className="space-y-2 flex flex-col items-center">
        <div className="relative w-[150px] h-[200px] rounded-t-full border-[1.5px] border-[#d7ab58] bg-[#162e21] p-1 shadow-xl">
          <div className="relative w-full h-full rounded-t-full border border-[#d7ab58]/60 overflow-hidden bg-[#13271c]">
            <Image
              src={brideImage}
              alt="Mempelai Wanita"
              fill sizes="(max-width: 768px) 100vw, 430px"
              className="object-cover"
            />
          </div>
          <div className="absolute -bottom-3 -left-4 w-14 h-12 pointer-events-none z-10">
            <Image
              src="/templates/bali-tropical/bunga-full.png"
              alt="Bunga Kamboja"
              fill sizes="(max-width: 768px) 100vw, 430px"
              className="object-contain"
            />
          </div>
        </div>

        <h3
          className="text-sm font-semibold text-[#f3eee6] tracking-wide pt-1"
          style={{ fontFamily: "'Cinzel', serif" }}
        >
          {brideName}
        </h3>
        <p className="text-[11px] text-[#e8c97e]/90 italic max-w-[240px] leading-relaxed">
          {brideBio}
        </p>
      </div>

      <div className="flex items-center justify-center my-1">
        <span
          className="text-2xl text-[#d7ab58] font-normal"
          style={{ fontFamily: "'Pinyon Script', cursive" }}
        >
          &amp;
        </span>
      </div>

      {/* Groom */}
      <div className="space-y-2 flex flex-col items-center">
        <div className="relative w-[150px] h-[200px] rounded-t-full border-[1.5px] border-[#d7ab58] bg-[#162e21] p-1 shadow-xl">
          <div className="relative w-full h-full rounded-t-full border border-[#d7ab58]/60 overflow-hidden bg-[#13271c]">
            <Image
              src={groomImage}
              alt="Mempelai Pria"
              fill sizes="(max-width: 768px) 100vw, 430px"
              className="object-cover"
            />
          </div>
        </div>

        <h3
          className="text-sm font-semibold text-[#f3eee6] tracking-wide pt-1"
          style={{ fontFamily: "'Cinzel', serif" }}
        >
          {groomName}
        </h3>
        <p className="text-[11px] text-[#e8c97e]/90 italic max-w-[240px] leading-relaxed">
          {groomBio}
        </p>
      </div>
    </div>
  );
};

CraftBaliCoupleSection.craft = {
  displayName: "Bali Couple",
  props: {
    brideName: "Ni Putu Chyntia Dewi, S.Ked",
    brideBio: "Putri pertama dari Bapak I Wayan Suartana & Ibu Ni Ketut Murniati",
    groomName: "I Made Rian Arisatya, S.T",
    groomBio: "Putra pertama dari Bapak I Made Hendra & Ibu Ni Luh Sukerti",
    brideImage: "/templates/wedding/gallery-1.jpg",
    groomImage: "/templates/wedding/couple-main.jpg",
  },
};

// 16. Bali Event Details Section
export interface CraftBaliEventDetailsProps {
  pawiwahanName?: string;
  pawiwahanDate?: string;
  pawiwahanTime?: string;
  pawiwahanLocation?: string;
  pawiwahanAddress?: string;
  resepsiName?: string;
  resepsiDate?: string;
  resepsiTime?: string;
  resepsiLocation?: string;
  resepsiAddress?: string;
}

export const CraftBaliEventDetailsSection: UserComponent<CraftBaliEventDetailsProps> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.eventDetails || props;
  const pawiwahanName = data.pawiwahanName ?? props.pawiwahanName ?? "Pawiwahan (Akad Nikah)";
  const pawiwahanDate = data.pawiwahanDate ?? props.pawiwahanDate ?? "Minggu, 22 November 2026";
  const pawiwahanTime = data.pawiwahanTime ?? props.pawiwahanTime ?? "09.00 - 11.00 WITA";
  const pawiwahanLocation = data.pawiwahanLocation ?? props.pawiwahanLocation ?? "Bale Banjar Adat & Kediaman";
  const pawiwahanAddress = data.pawiwahanAddress ?? props.pawiwahanAddress ?? "Jl. Raya Seminyak No. 88, Badung, Bali";
  const resepsiName = data.resepsiName ?? props.resepsiName ?? "Resepsi";
  const resepsiDate = data.resepsiDate ?? props.resepsiDate ?? "Minggu, 22 November 2026";
  const resepsiTime = data.resepsiTime ?? props.resepsiTime ?? "18.00 WITA - Selesai";
  const resepsiLocation = data.resepsiLocation ?? props.resepsiLocation ?? "The Kayana Sunset Garden Villa";
  const resepsiAddress = data.resepsiAddress ?? props.resepsiAddress ?? "Jl. Petitenget No. 100, Badung, Bali";
  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-event-details"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`px-5 py-8 text-center space-y-4 transition-all cursor-pointer bg-[#102218] ${
        selected ? "ring-2 ring-[#d7ab58] ring-offset-2 ring-offset-[#102218]" : "hover:outline hover:outline-dashed hover:outline-[#d7ab58]/50"
      }`}
    >
      <div className="flex items-center justify-center space-x-3 mb-2">
        <div className="w-8 h-[1px] bg-[#d7ab58]/50" />
        <p
          className="text-xs uppercase tracking-[0.25em] text-[#d7ab58] font-medium"
          style={{ fontFamily: "'Cinzel', serif" }}
        >
          RANGKAIAN ACARA
        </p>
        <div className="w-8 h-[1px] bg-[#d7ab58]/50" />
      </div>

      {/* Pawiwahan Card */}
      <div className="bg-[#162e21] border border-[#d7ab58]/40 rounded-2xl p-4 text-center space-y-2 shadow-lg">
        <h3
          className="text-xs uppercase tracking-[0.2em] text-[#d7ab58] font-semibold"
          style={{ fontFamily: "'Cinzel', serif" }}
        >
          {pawiwahanName}
        </h3>
        <div className="w-8 h-[1px] bg-[#d7ab58]/30 mx-auto" />
        <p className="text-xs font-semibold text-[#f3eee6]">{pawiwahanDate}</p>
        <p className="text-[11px] text-[#e8c97e]">⏰ {pawiwahanTime}</p>
        <p className="text-xs text-[#d7ab58] font-medium">{pawiwahanLocation}</p>
        <p className="text-[10px] text-[#f3eee6]/80 italic max-w-[220px] mx-auto">{pawiwahanAddress}</p>
      </div>

      {/* Resepsi Card */}
      <div className="bg-[#162e21] border border-[#d7ab58]/40 rounded-2xl p-4 text-center space-y-2 shadow-lg">
        <h3
          className="text-xs uppercase tracking-[0.2em] text-[#d7ab58] font-semibold"
          style={{ fontFamily: "'Cinzel', serif" }}
        >
          {resepsiName}
        </h3>
        <div className="w-8 h-[1px] bg-[#d7ab58]/30 mx-auto" />
        <p className="text-xs font-semibold text-[#f3eee6]">{resepsiDate}</p>
        <p className="text-[11px] text-[#e8c97e]">⏰ {resepsiTime}</p>
        <p className="text-xs text-[#d7ab58] font-medium">{resepsiLocation}</p>
        <p className="text-[10px] text-[#f3eee6]/80 italic max-w-[220px] mx-auto">{resepsiAddress}</p>
      </div>
    </div>
  );
};

CraftBaliEventDetailsSection.craft = {
  displayName: "Bali Event Details",
  props: {
    pawiwahanName: "Pawiwahan (Akad Nikah)",
    pawiwahanDate: "Minggu, 22 November 2026",
    pawiwahanTime: "09.00 - 11.00 WITA",
    pawiwahanLocation: "Bale Banjar Adat & Kediaman",
    pawiwahanAddress: "Jl. Raya Seminyak No. 88, Badung, Bali",
    resepsiName: "Resepsi",
    resepsiDate: "Minggu, 22 November 2026",
    resepsiTime: "18.00 WITA - Selesai",
    resepsiLocation: "The Kayana Sunset Garden Villa",
    resepsiAddress: "Jl. Petitenget No. 100, Badung, Bali",
  },
};

// 17. Bali Countdown Section
export interface CraftBaliCountdownProps {
  countdownTitle?: string;
}

export const CraftBaliCountdownSection: UserComponent<CraftBaliCountdownProps> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.countdown || props;
  const countdownTitle = data.countdownTitle ?? props.countdownTitle ?? "COUNTDOWN HARI BAHAGIA";
  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-countdown"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`px-5 py-6 text-center space-y-3 transition-all cursor-pointer bg-[#102218] ${
        selected ? "ring-2 ring-[#d7ab58] ring-offset-2 ring-offset-[#102218]" : "hover:outline hover:outline-dashed hover:outline-[#d7ab58]/50"
      }`}
    >
      <div className="flex items-center justify-center space-x-3 mb-1">
        <div className="w-6 h-[1px] bg-[#d7ab58]/50" />
        <p
          className="text-[11px] uppercase tracking-[0.25em] text-[#d7ab58] font-medium"
          style={{ fontFamily: "'Cinzel', serif" }}
        >
          {countdownTitle}
        </p>
        <div className="w-6 h-[1px] bg-[#d7ab58]/50" />
      </div>

      <div className="grid grid-cols-4 gap-2 max-w-[280px] mx-auto">
        {[
          { label: "Hari", val: "38" },
          { label: "Jam", val: "08" },
          { label: "Menit", val: "42" },
          { label: "Detik", val: "15" },
        ].map((item, i) => (
          <div
            key={i}
            className="bg-[#162e21] border border-[#d7ab58]/50 rounded-xl p-2.5 text-center shadow-md"
          >
            <span
              className="text-lg font-bold text-[#d7ab58] block leading-tight"
              style={{ fontFamily: "'Cinzel', serif" }}
            >
              {item.val}
            </span>
            <span className="text-[9px] text-[#e8c97e]/80 uppercase tracking-wider block mt-0.5">
              {item.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

CraftBaliCountdownSection.craft = {
  displayName: "Bali Countdown",
  props: {
    countdownTitle: "COUNTDOWN HARI BAHAGIA",
  },
};

// 18. Bali Story Section
export interface CraftBaliStoryProps {
  storyTitle?: string;
  storyMessage?: string;
}

export const CraftBaliStorySection: UserComponent<CraftBaliStoryProps> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.story || props;
  const storyTitle = data.storyTitle ?? props.storyTitle ?? "KISAH KAMI";
  const storyMessage = data.storyMessage ?? props.storyMessage ?? "Kami bertemu pada sebuah momen sederhana. Dari obrolan ringan, tumbuhlah rasa yang kini kami bawa ke pelaminan dalam ikatan suci Dharma.";
  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-story"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`px-5 py-6 text-center space-y-3 transition-all cursor-pointer bg-[#102218] ${
        selected ? "ring-2 ring-[#d7ab58] ring-offset-2 ring-offset-[#102218]" : "hover:outline hover:outline-dashed hover:outline-[#d7ab58]/50"
      }`}
    >
      <div className="flex items-center justify-center space-x-3 mb-1">
        <div className="w-8 h-[1px] bg-[#d7ab58]/50" />
        <p
          className="text-xs uppercase tracking-[0.25em] text-[#d7ab58] font-medium"
          style={{ fontFamily: "'Cinzel', serif" }}
        >
          {storyTitle}
        </p>
        <div className="w-8 h-[1px] bg-[#d7ab58]/50" />
      </div>

      <div className="bg-[#162e21] border border-[#d7ab58]/40 rounded-2xl p-4 text-center shadow-md">
        <p className="text-xs text-[#f3eee6]/90 leading-relaxed italic">
          "{storyMessage}"
        </p>
      </div>
    </div>
  );
};

CraftBaliStorySection.craft = {
  displayName: "Bali Story",
  props: {
    storyTitle: "KISAH KAMI",
    storyMessage:
      "Kami bertemu pada sebuah momen sederhana. Dari obrolan ringan, tumbuhlah rasa yang kini kami bawa ke pelaminan dalam ikatan suci Dharma.",
  },
};

// 19. Bali Gallery Section
export interface CraftBaliGalleryProps {
  galleryTitle?: string;
  gallerySubtitle?: string;
}

export const CraftBaliGallerySection: UserComponent<CraftBaliGalleryProps> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.gallery || props;
  const galleryTitle = data.galleryTitle ?? props.galleryTitle ?? "GALERI";
  const gallerySubtitle = data.gallerySubtitle ?? props.gallerySubtitle ?? "Potret kebersamaan dan momen sakral kami berdua.";
  const customImages: string[] = Array.isArray(data.images)
    ? data.images.filter((u: string) => u && u.trim())
    : [];
  const displayImages =
    customImages.length > 0
      ? customImages
      : [1, 2, 3, 4].map((i) => `/templates/wedding/gallery-${i}.jpg`);
  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-gallery"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`px-5 py-6 text-center space-y-3 transition-all cursor-pointer bg-[#102218] ${
        selected ? "ring-2 ring-[#d7ab58] ring-offset-2 ring-offset-[#102218]" : "hover:outline hover:outline-dashed hover:outline-[#d7ab58]/50"
      }`}
    >
      <div className="flex items-center justify-center space-x-3 mb-1">
        <div className="w-8 h-[1px] bg-[#d7ab58]/50" />
        <p
          className="text-xs uppercase tracking-[0.25em] text-[#d7ab58] font-medium"
          style={{ fontFamily: "'Cinzel', serif" }}
        >
          {galleryTitle}
        </p>
        <div className="w-8 h-[1px] bg-[#d7ab58]/50" />
      </div>
      <p className="text-[11px] text-[#e8c97e]/80 italic">{gallerySubtitle}</p>

      <div className="grid grid-cols-2 gap-2 pt-1">
        {displayImages.map((src, idx) => (
          <div
            key={idx}
            className="aspect-square rounded-xl overflow-hidden border border-[#d7ab58]/40 relative bg-[#162e21]"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={src}
              alt={`Galeri ${idx + 1}`}
              className="w-full h-full object-cover"
            />
          </div>
        ))}
      </div>
    </div>
  );
};

CraftBaliGallerySection.craft = {
  displayName: "Bali Gallery",
  props: {
    galleryTitle: "GALERI",
    gallerySubtitle: "Potret kebersamaan dan momen sakral kami berdua.",
  },
};

// 20. Bali RSVP Section
export interface CraftBaliRsvpProps {
  rsvpTitle?: string;
  rsvpDeadline?: string;
  submitButtonText?: string;
}

export const CraftBaliRsvpSection: UserComponent<CraftBaliRsvpProps> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.rsvp || props;
  const rsvpTitle = data.rsvpTitle ?? props.rsvpTitle ?? "KONFIRMASI KEHADIRAN";
  const rsvpDeadline = data.rsvpDeadline ?? props.rsvpDeadline ?? "Mohon konfirmasi kehadiran sebelum 15 November 2026";
  const submitButtonText = data.submitButtonText ?? props.submitButtonText ?? "KIRIM KONFIRMASI";
  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-rsvp"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`px-5 py-6 text-center transition-all cursor-pointer bg-[#102218] ${
        selected ? "ring-2 ring-[#d7ab58] ring-offset-2 ring-offset-[#102218]" : "hover:outline hover:outline-dashed hover:outline-[#d7ab58]/50"
      }`}
    >
      <div className="bg-[#162e21] border border-[#d7ab58]/40 rounded-2xl p-5 shadow-lg space-y-3">
        <p
          className="text-xs uppercase tracking-[0.25em] text-[#d7ab58] font-medium"
          style={{ fontFamily: "'Cinzel', serif" }}
        >
          {rsvpTitle}
        </p>
        <p className="text-[11px] text-[#e8c97e]/80 italic">{rsvpDeadline}</p>

        <input
          type="text"
          placeholder="Nama Lengkap"
          disabled
          className="w-full rounded-lg border border-[#d7ab58]/30 bg-[#102218] px-3 py-2 text-xs text-[#f3eee6] placeholder-[#f3eee6]/40"
        />

        <div className="flex gap-2">
          <div className="flex-1 py-1.5 bg-[#d7ab58] text-[#102218] font-bold rounded-lg text-xs text-center">
            Hadir
          </div>
          <div className="flex-1 py-1.5 border border-[#d7ab58]/40 text-[#e8c97e] rounded-lg text-xs text-center">
            Tidak Hadir
          </div>
        </div>

        <button
          type="button"
          className="w-full bg-[#d7ab58] hover:bg-[#e8c97e] text-[#102218] font-bold py-2.5 rounded-full text-xs tracking-wider uppercase transition-colors"
          style={{ fontFamily: "'Cinzel', serif" }}
        >
          {submitButtonText}
        </button>
      </div>
    </div>
  );
};

CraftBaliRsvpSection.craft = {
  displayName: "Bali RSVP",
  props: {
    rsvpTitle: "KONFIRMASI KEHADIRAN",
    rsvpDeadline: "Mohon konfirmasi kehadiran sebelum 15 November 2026",
    submitButtonText: "KIRIM KONFIRMASI",
  },
};

// 21. Bali Voice Note Section (Private Message)
export interface CraftBaliVoiceNoteProps {
  voiceTitle?: string;
  voiceSubtitle?: string;
  submitButtonText?: string;
}

export const CraftBaliVoiceNoteSection: UserComponent<CraftBaliVoiceNoteProps> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.voiceNote || props;
  const voiceTitle = data.voiceTitle ?? props.voiceTitle ?? "PESAN PRIBADI";
  const voiceSubtitle = data.voiceSubtitle ?? props.voiceSubtitle ?? "Rekam pesan suara atau video singkat untuk kedua mempelai (maks. 10 detik)";
  const submitButtonText = data.submitButtonText ?? props.submitButtonText ?? "KIRIM BERSAMA RSVP";
  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-voice-note"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`px-5 py-6 text-center transition-all cursor-pointer bg-[#102218] ${
        selected ? "ring-2 ring-[#d7ab58] ring-offset-2 ring-offset-[#102218]" : "hover:outline hover:outline-dashed hover:outline-[#d7ab58]/50"
      }`}
    >
      <div className="bg-[#162e21] border border-[#d7ab58]/40 rounded-2xl p-5 shadow-lg space-y-3">
        <p
          className="text-xs uppercase tracking-[0.25em] text-[#d7ab58] font-medium"
          style={{ fontFamily: "'Cinzel', serif" }}
        >
          {voiceTitle}
        </p>
        <p className="text-[11px] text-[#e8c97e]/80 italic max-w-[240px] mx-auto">
          {voiceSubtitle}
        </p>

        {/* Audio Waveform & Timer Simulation */}
        <div className="bg-[#102218] border border-[#d7ab58]/30 rounded-xl p-3 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <span className="w-3 h-3 rounded-full bg-red-500 animate-pulse" />
            <span className="text-xs font-mono text-[#d7ab58]">00:07 / 00:10</span>
          </div>
          <div className="flex items-center space-x-1">
            <span className="h-4 w-1 bg-[#d7ab58] rounded-full" />
            <span className="h-6 w-1 bg-[#d7ab58] rounded-full" />
            <span className="h-3 w-1 bg-[#d7ab58] rounded-full" />
            <span className="h-5 w-1 bg-[#d7ab58] rounded-full" />
            <span className="h-2 w-1 bg-[#d7ab58] rounded-full" />
          </div>
        </div>

        <div className="flex gap-2">
          <div className="flex-1 bg-[#d7ab58] text-[#102218] font-bold py-2 rounded-lg text-xs text-center">
            �� Mulai Rekam
          </div>
          <div className="px-3 py-2 border border-[#d7ab58]/40 text-[#e8c97e] rounded-lg text-xs text-center">
            Reset
          </div>
        </div>

        <button
          type="button"
          className="w-full border border-[#d7ab58] text-[#d7ab58] font-medium py-2 rounded-full text-xs"
        >
          {submitButtonText}
        </button>
      </div>
    </div>
  );
};

CraftBaliVoiceNoteSection.craft = {
  displayName: "Bali Voice Note",
  props: {
    voiceTitle: "PESAN PRIBADI",
    voiceSubtitle: "Rekam pesan suara atau video singkat untuk kedua mempelai (maks. 10 detik)",
    submitButtonText: "KIRIM BERSAMA RSVP",
  },
};

// 22. Bali Wishes Section (Guestbook - matches User Image 1)
export interface CraftBaliWishesProps {
  wishesTitle?: string;
  submitButtonText?: string;
}

export const CraftBaliWishesSection: UserComponent<CraftBaliWishesProps> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.wishes || props;
  const wishesTitle = data.wishesTitle ?? props.wishesTitle ?? "UCAPAN & DOA";
  const submitButtonText = data.submitButtonText ?? props.submitButtonText ?? "KIRIM UCAPAN";
  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-wishes"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`px-5 py-6 text-center transition-all cursor-pointer bg-[#102218] ${
        selected ? "ring-2 ring-[#d7ab58] ring-offset-2 ring-offset-[#102218]" : "hover:outline hover:outline-dashed hover:outline-[#d7ab58]/50"
      }`}
    >
      <h2
        className="text-lg tracking-[0.25em] uppercase text-[#d7ab58] font-medium mb-1"
        style={{ fontFamily: "'Cinzel', serif" }}
      >
        {wishesTitle}
      </h2>

      {/* Melati flower divider */}
      <div className="flex items-center justify-center space-x-3 my-2.5">
        <div className="w-10 h-[1px] bg-[#d7ab58]/60" />
        <div className="w-4 h-4 relative">
          <Image
            src="/templates/bali-tropical/melati.png"
            alt="Melati"
            fill sizes="(max-width: 768px) 100vw, 430px"
            className="object-contain"
          />
        </div>
        <div className="w-10 h-[1px] bg-[#d7ab58]/60" />
      </div>

      {/* Box containing inputs */}
      <div className="border border-[#d7ab58]/30 rounded-2xl p-4 bg-[#14291e] space-y-3 shadow-md text-left">
        <input
          type="text"
          placeholder="Nama"
          disabled
          className="w-full rounded-lg border border-[#d7ab58]/20 bg-[#1a3426] px-3.5 py-2 text-xs text-[#f3eee6] placeholder-[#f3eee6]/50"
        />

        <textarea
          rows={3}
          placeholder="Tulis ucapan untuk kedua mempelai"
          disabled
          className="w-full rounded-lg border border-[#d7ab58]/20 bg-[#1a3426] px-3.5 py-2 text-xs text-[#f3eee6] placeholder-[#f3eee6]/50 resize-none"
        />

        <button
          type="button"
          className="w-full bg-[#d7ab58] hover:bg-[#e8c97e] text-[#102218] font-bold py-2.5 rounded-full text-xs tracking-wider uppercase transition-colors"
          style={{ fontFamily: "'Cinzel', serif" }}
        >
          {submitButtonText}
        </button>
      </div>

      {/* Comments list matching user screenshot */}
      <div className="mt-4 pt-2 text-left space-y-3 px-1">
        <div className="border-b border-[#d7ab58]/20 pb-2">
          <p className="text-xs font-semibold text-[#d7ab58]" style={{ fontFamily: "'Cinzel', serif" }}>
            Bu Retno
          </p>
          <p className="text-[11px] text-[#f3eee6]/90 mt-0.5">
            Selamat menempuh hidup baru, semoga bahagia selalu.
          </p>
        </div>

        <div className="border-b border-[#d7ab58]/20 pb-2">
          <p className="text-xs font-semibold text-[#d7ab58]" style={{ fontFamily: "'Cinzel', serif" }}>
            Mas Dimas
          </p>
          <p className="text-[11px] text-[#f3eee6]/90 mt-0.5">
            Semoga langgeng sampai kakek nenek ya!
          </p>
        </div>
      </div>
    </div>
  );
};

CraftBaliWishesSection.craft = {
  displayName: "Bali Wishes",
  props: {
    wishesTitle: "UCAPAN & DOA",
    submitButtonText: "KIRIM UCAPAN",
  },
};

// 23. Bali Digital Gift Section (Matches User Image 2 - horizontal account number, no Waktu Makan)
export interface CraftBaliGiftProps {
  giftTitle?: string;
  giftSubtitle?: string;
  bankName?: string;
  accountHolder?: string;
  accountNumber?: string;
  buttonText?: string;
}

export const CraftBaliGiftSection: UserComponent<CraftBaliGiftProps> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.digitalGift || props;
  const giftTitle = data.giftTitle ?? props.giftTitle ?? "KIRIM HADIAH";
  const giftSubtitle = data.giftSubtitle ?? props.giftSubtitle ?? "Kehadiran Bapak/Ibu/Saudara/i sudah menjadi hadiah terindah. Bila berkenan berbagi kebahagiaan, dapat melalui:";
  const bankName = data.bankName ?? props.bankName ?? "[NAMA BANK]";
  const accountHolder = data.accountHolder ?? props.accountHolder ?? "Pramarta Chyntia Andita";
  const accountNumber = data.accountNumber ?? props.accountNumber ?? "[NOMOR REKENING]";
  const buttonText = data.buttonText ?? props.buttonText ?? "SALIN NOMOR REKENING";
  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-digital-gift"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`px-5 py-6 text-center transition-all cursor-pointer bg-[#102218] ${
        selected ? "ring-2 ring-[#d7ab58] ring-offset-2 ring-offset-[#102218]" : "hover:outline hover:outline-dashed hover:outline-[#d7ab58]/50"
      }`}
    >
      <h2
        className="text-lg tracking-[0.25em] uppercase text-[#d7ab58] font-medium mb-1"
        style={{ fontFamily: "'Cinzel', serif" }}
      >
        {giftTitle}
      </h2>

      {/* Melati flower divider */}
      <div className="flex items-center justify-center space-x-3 my-2.5">
        <div className="w-10 h-[1px] bg-[#d7ab58]/60" />
        <div className="w-4 h-4 relative">
          <Image
            src="/templates/bali-tropical/melati.png"
            alt="Melati"
            fill sizes="(max-width: 768px) 100vw, 430px"
            className="object-contain"
          />
        </div>
        <div className="w-10 h-[1px] bg-[#d7ab58]/60" />
      </div>

      <p className="text-xs text-[#f3eee6]/90 max-w-[260px] mx-auto leading-relaxed mb-4 font-light">
        {giftSubtitle}
      </p>

      {/* Rounded border box matching user's Image 2 */}
      <div className="border border-[#d7ab58]/40 rounded-2xl p-5 bg-[#14291e] space-y-3 shadow-lg">
        <p
          className="text-xs text-[#d7ab58] italic"
          style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
        >
          {bankName} a.n {accountHolder}
        </p>

        {/* Horizontal single line account number */}
        <h3
          className="text-xl sm:text-2xl font-normal text-[#d7ab58] tracking-wider my-2"
          style={{ fontFamily: "'Cinzel', serif" }}
        >
          {accountNumber}
        </h3>

        <button
          type="button"
          className="border border-[#d7ab58]/60 hover:bg-[#d7ab58] hover:text-[#102218] text-[#d7ab58] text-[11px] tracking-[0.2em] font-semibold py-2 px-6 rounded-full transition-colors inline-block"
          style={{ fontFamily: "'Cinzel', serif" }}
        >
          {buttonText}
        </button>
      </div>
    </div>
  );
};

CraftBaliGiftSection.craft = {
  displayName: "Bali Gift",
  props: {
    giftTitle: "KIRIM HADIAH",
    giftSubtitle: "Kehadiran Bapak/Ibu/Saudara/i sudah menjadi hadiah terindah. Bila berkenan berbagi kebahagiaan, dapat melalui:",
    bankName: "[NAMA BANK]",
    accountHolder: "Pramarta Chyntia Andita",
    accountNumber: "[NOMOR REKENING]",
    buttonText: "SALIN NOMOR REKENING",
  },
};

// 24. Bali Closing Section (Matches User Image 4)
export interface CraftBaliClosingProps {
  closingTitle?: string;
  closingSubtitle?: string;
  closingMessage?: string;
  coupleNames?: string;
  mantra?: string;
}

export const CraftBaliClosingSection: UserComponent<CraftBaliClosingProps> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.closing || props;
  const closingTitle = data.closingTitle ?? props.closingTitle ?? "Suksma";
  const closingSubtitle = data.closingSubtitle ?? props.closingSubtitle ?? "TERIMA KASIH";
  const closingMessage = data.closingMessage ?? props.closingMessage ?? "Merupakan kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu.";
  const coupleNames = data.coupleNames ?? props.coupleNames ?? "Chyntia & Rian";
  const mantra = data.mantra ?? props.mantra ?? "OM SHANTI, SHANTI, SHANTI, OM";
  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-closing"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`px-5 pt-8 pb-12 text-center transition-all cursor-pointer bg-[#102218] relative ${
        selected ? "ring-2 ring-[#d7ab58] ring-offset-2 ring-offset-[#102218]" : "hover:outline hover:outline-dashed hover:outline-[#d7ab58]/50"
      }`}
    >
      <h2
        className="text-4xl sm:text-5xl text-[#d7ab58] font-normal leading-tight"
        style={{ fontFamily: "'Pinyon Script', cursive" }}
      >
        {closingTitle}
      </h2>

      <p
        className="text-[11px] tracking-[0.3em] uppercase text-[#d7ab58] font-medium mt-1 mb-2"
        style={{ fontFamily: "'Cinzel', serif" }}
      >
        {closingSubtitle}
      </p>

      {/* Melati flower divider */}
      <div className="flex items-center justify-center space-x-3 my-2.5">
        <div className="w-10 h-[1px] bg-[#d7ab58]/60" />
        <div className="w-4 h-4 relative">
          <Image
            src="/templates/bali-tropical/melati.png"
            alt="Melati"
            fill sizes="(max-width: 768px) 100vw, 430px"
            className="object-contain"
          />
        </div>
        <div className="w-10 h-[1px] bg-[#d7ab58]/60" />
      </div>

      <p className="text-xs leading-relaxed text-[#f3eee6]/90 max-w-[270px] mx-auto font-light mb-4">
        {closingMessage}
      </p>

      {/* Couple Name in Pinyon Script */}
      <h3
        className="text-3xl text-[#d7ab58] font-normal my-2"
        style={{ fontFamily: "'Pinyon Script', cursive" }}
      >
        {coupleNames}
      </h3>

      <p
        className="text-[10px] tracking-[0.25em] uppercase text-[#d7ab58] font-medium mb-4"
        style={{ fontFamily: "'Cinzel', serif" }}
      >
        {mantra}
      </p>

      {/* Footer Penjor and Melati Flowers Illustration */}
      <div className="relative w-full h-[120px] mt-2 flex items-end justify-center">
        <Image
          src="/templates/bali-tropical/footer-gapura.png"
          alt="Penjor dan Melati"
          fill sizes="(max-width: 768px) 100vw, 430px"
          className="object-contain object-bottom"
        />
      </div>
    </div>
  );
};

CraftBaliClosingSection.craft = {
  displayName: "Bali Closing",
  props: {
    closingTitle: "Suksma",
    closingSubtitle: "TERIMA KASIH",
    closingMessage: "Merupakan kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu.",
    coupleNames: "Chyntia & Rian",
    mantra: "OM SHANTI, SHANTI, SHANTI, OM",
  },
};


// ============================================================================
// EMERALD GOLD BASIC CRAFT COMPONENTS (Angga & Shenina - Art Deco Basic Tier)
// ============================================================================

// 25. Emerald Root Container
export const CraftEmeraldContainer: UserComponent<{ children?: React.ReactNode; className?: string }> = ({
  children,
  className = "",
}) => {
  const {
    connectors: { connect, drag },
  } = useNode();

  return (
    <div
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`min-h-full w-full bg-[#0f4a38] text-white relative ${className}`}
      style={{ fontFamily: "'Playfair Display', 'Cinzel', Georgia, serif" }}
    >
      {children}
    </div>
  );
};

CraftEmeraldContainer.craft = {
  displayName: "Emerald Container",
  rules: {
    canDrop: () => true,
  },
};

// 26. Emerald Cover Section (Exact match to User Reference Image)
export interface CraftEmeraldCoverProps {
  theWeddingOf?: string;
  groomName?: string;
  brideName?: string;
  eventDate?: string;
  inviteeBadge?: string;
  inviteeName?: string;
  heroImage?: string;
}

export const CraftEmeraldCoverSection: UserComponent<CraftEmeraldCoverProps> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.cover || props;
  const theWeddingOf = data.theWeddingOf ?? props.theWeddingOf ?? "THE WEDDING OF";
  const groomName = data.groomName ?? props.groomName ?? "ANGGA";
  const brideName = data.brideName ?? props.brideName ?? "SHENINA";
  const eventDate = data.eventDate ?? props.eventDate ?? "SABTU · 12 DESEMBER 2026";
  const inviteeBadge = data.inviteeBadge ?? props.inviteeBadge ?? "Kepada Yth. Bapak/Ibu/Saudara/i";
  const inviteeName = data.inviteeName ?? props.inviteeName ?? "Nama Tamu";
  const heroImage = data.heroImage ?? props.heroImage ?? "/templates/wedding/couple-main.jpg";

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-cover"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`relative min-h-[858px] w-full max-w-[390px] mx-auto p-4 flex flex-col justify-between items-center text-center overflow-hidden bg-[#072f25] transition-all cursor-pointer ${
        selected ? "ring-2 ring-[#c59b4e] ring-offset-2 ring-offset-[#0f4a38]" : "hover:outline hover:outline-dashed hover:outline-[#c59b4e]/50"
      }`}
      style={{ fontFamily: "'Playfair Display', 'Cinzel', Georgia, serif" }}
    >
      {/* Concentric Double Gold Borders */}
      <div className="absolute inset-[10px] border-[1.5px] border-[#c8a34e] pointer-events-none z-10" />
      <div className="absolute inset-[16px] border-[1px] border-[#c8a34e]/80 pointer-events-none z-10" />

      {/* 4 Art Deco Corner Motifs */}
      <div className="absolute top-3 left-3 z-20 pointer-events-none">
        <svg viewBox="0 0 60 60" className="w-11 h-11 text-[#c59b4e] stroke-current fill-none">
          <path d="M4 56 V4 H56" strokeWidth="1.5" strokeLinecap="square" />
          <path d="M10 50 V10 H50" strokeWidth="1.5" strokeLinecap="square" />
          <path d="M16 44 V16 H44" strokeWidth="1.5" strokeLinecap="square" />
          <line x1="4" y1="4" x2="32" y2="32" strokeWidth="1.5" />
        </svg>
      </div>
      <div className="absolute top-3 right-3 z-20 scale-x-[-1] pointer-events-none">
        <svg viewBox="0 0 60 60" className="w-11 h-11 text-[#c59b4e] stroke-current fill-none">
          <path d="M4 56 V4 H56" strokeWidth="1.5" strokeLinecap="square" />
          <path d="M10 50 V10 H50" strokeWidth="1.5" strokeLinecap="square" />
          <path d="M16 44 V16 H44" strokeWidth="1.5" strokeLinecap="square" />
          <line x1="4" y1="4" x2="32" y2="32" strokeWidth="1.5" />
        </svg>
      </div>
      <div className="absolute bottom-3 left-3 z-20 scale-y-[-1] pointer-events-none">
        <svg viewBox="0 0 60 60" className="w-11 h-11 text-[#c59b4e] stroke-current fill-none">
          <path d="M4 56 V4 H56" strokeWidth="1.5" strokeLinecap="square" />
          <path d="M10 50 V10 H50" strokeWidth="1.5" strokeLinecap="square" />
          <path d="M16 44 V16 H44" strokeWidth="1.5" strokeLinecap="square" />
          <line x1="4" y1="4" x2="32" y2="32" strokeWidth="1.5" />
        </svg>
      </div>
      <div className="absolute bottom-3 right-3 z-20 scale-x-[-1] scale-y-[-1] pointer-events-none">
        <svg viewBox="0 0 60 60" className="w-11 h-11 text-[#c59b4e] stroke-current fill-none">
          <path d="M4 56 V4 H56" strokeWidth="1.5" strokeLinecap="square" />
          <path d="M10 50 V10 H50" strokeWidth="1.5" strokeLinecap="square" />
          <path d="M16 44 V16 H44" strokeWidth="1.5" strokeLinecap="square" />
          <line x1="4" y1="4" x2="32" y2="32" strokeWidth="1.5" />
        </svg>
      </div>

      {/* Top Header & Art Deco Sunburst Fan */}
      <div className="relative z-20 pt-6 flex flex-col items-center">
        <svg viewBox="0 0 100 50" className="w-28 h-14 text-[#c59b4e] stroke-current fill-none pointer-events-none mb-2 opacity-95">
          <path d="M5 48 A 45 45 0 0 1 95 48" strokeWidth="1.5" />
          <path d="M15 48 A 35 35 0 0 1 85 48" strokeWidth="1.2" />
          <path d="M25 48 A 25 25 0 0 1 75 48" strokeWidth="1.2" />
          <path d="M35 48 A 15 15 0 0 1 65 48" strokeWidth="1.2" />
          <line x1="0" y1="48" x2="100" y2="48" strokeWidth="1.5" />
          <line x1="50" y1="48" x2="50" y2="3" strokeWidth="1.2" />
          <line x1="50" y1="48" x2="20" y2="15" strokeWidth="1.2" />
          <line x1="50" y1="48" x2="80" y2="15" strokeWidth="1.2" />
          <line x1="50" y1="48" x2="33" y2="8" strokeWidth="1.2" />
          <line x1="50" y1="48" x2="67" y2="8" strokeWidth="1.2" />
          <line x1="50" y1="48" x2="10" y2="28" strokeWidth="1.2" />
          <line x1="50" y1="48" x2="90" y2="28" strokeWidth="1.2" />
        </svg>
        <p
          className="text-[11px] tracking-[0.35em] uppercase text-[#c59b4e] font-medium"
          style={{ fontFamily: "'Cinzel', serif" }}
        >
          {theWeddingOf}
        </p>
      </div>

      {/* Arch Photo Frame (Exact Match to Preview) */}
      <div className="relative z-20 my-2 flex flex-col items-center">
        <div className="relative w-[190px] sm:w-[210px] h-[225px] sm:h-[245px] rounded-t-full border-[1.5px] border-[#c59b4e] bg-[#0c3c2d] p-1 shadow-2xl flex items-center justify-center">
          <div className="relative w-full h-full rounded-t-full border border-[#c59b4e]/40 overflow-hidden flex flex-col items-center justify-center bg-[#0c3c2d]">
            {heroImage ? (
              <>
                <Image
                  src={heroImage}
                  alt="Foto Pasangan"
                  fill sizes="(max-width: 768px) 100vw, 430px"
                  priority
                  className="object-cover opacity-60 hover:opacity-80 transition-opacity"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0c3c2d] via-transparent to-transparent pointer-events-none" />
              </>
            ) : null}

            {/* Photo Icon & 'Ganti foto' matching Preview */}
            <div className="relative z-10 flex flex-col items-center space-y-1.5 text-[#c59b4e]">
              <svg viewBox="0 0 24 24" className="w-7 h-7 stroke-current fill-none" strokeWidth="1.5">
                <rect x="3" y="3" width="18" height="18" rx="2" />
                <circle cx="8.5" cy="8.5" r="1.5" />
                <path d="M21 15l-5-5L5 21" />
              </svg>
              <span
                className="text-xs text-[#e8c97e] font-serif italic tracking-wide"
                style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
              >
                Ganti foto
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Couple Names (ANGGA & SHENINA) */}
      <div className="relative z-20 space-y-0.5 text-center px-4 w-full">
        <h1
          className="text-3xl sm:text-4xl text-white font-extrabold tracking-[0.1em] uppercase leading-none"
          style={{ fontFamily: "'Playfair Display', serif" }}
        >
          {groomName}
        </h1>

        <div className="py-0.5">
          <span
            className="text-3xl sm:text-4xl text-[#c59b4e] font-normal leading-none inline-block italic"
            style={{ fontFamily: "'Pinyon Script', cursive" }}
          >
            &amp;
          </span>
        </div>

        <h1
          className="text-3xl sm:text-4xl text-white font-extrabold tracking-[0.1em] uppercase leading-none"
          style={{ fontFamily: "'Playfair Display', serif" }}
        >
          {brideName}
        </h1>

        {/* Date */}
        <p
          className="text-[11px] sm:text-xs tracking-[0.25em] uppercase text-[#c59b4e] font-medium pt-3"
          style={{ fontFamily: "'Cinzel', serif" }}
        >
          {eventDate}
        </p>

        {/* Divider with Centered Diamond */}
        <div className="flex items-center justify-center space-x-2 my-2 max-w-[200px] mx-auto">
          <div className="flex-1 h-[1px] bg-[#c59b4e]/70" />
          <span className="text-[#c59b4e] text-xs">◆</span>
          <div className="flex-1 h-[1px] bg-[#c59b4e]/70" />
        </div>

        {/* Recipient Greeting */}
        <p
          className="text-xs text-[#e2cfab] tracking-wider pt-0.5"
          style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
        >
          {inviteeBadge}
        </p>
        <p
          className="text-lg font-bold text-white tracking-wide pb-2"
          style={{ fontFamily: "'Playfair Display', serif" }}
        >
          {inviteeName}
        </p>
      </div>

      {/* Action Button: ◆ BUKA UNDANGAN ◆ */}
      <div className="relative z-20 w-full max-w-[280px] pb-6">
        <div
          className="w-full bg-[#c89d47] hover:bg-[#d4a853] text-[#0f4a38] font-bold text-xs tracking-[0.22em] py-3.5 shadow-[0_8px_20px_rgba(197,155,78,0.35)] transition-all flex items-center justify-center space-x-2.5 cursor-pointer uppercase select-none"
          style={{ fontFamily: "'Cinzel', serif" }}
        >
          <span>◆</span>
          <span>BUKA UNDANGAN</span>
          <span>◆</span>
        </div>
      </div>
    </div>
  );
};

CraftEmeraldCoverSection.craft = {
  displayName: "Emerald Cover",
  props: {
    theWeddingOf: "THE WEDDING OF",
    groomName: "ANGGA",
    brideName: "SHENINA",
    eventDate: "SABTU · 12 DESEMBER 2026",
    inviteeBadge: "Kepada Yth. Bapak/Ibu/Saudara/i",
    inviteeName: "Nama Tamu",
    heroImage: "/templates/wedding/couple-main.jpg",
  },
};

// 27. Emerald Opening Section (Exact match to User Reference Image)
export interface CraftEmeraldOpeningProps {
  bismillah?: string;
  quoteTitle?: string;
  quoteMessage?: string;
  surahCitation?: string;
}

export const CraftEmeraldOpeningSection: UserComponent<CraftEmeraldOpeningProps> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.opening || props;
  const bismillah = data.bismillah ?? props.bismillah ?? "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ";
  const quoteTitle = data.quoteTitle ?? props.quoteTitle ?? "BISMILLAHIRRAHMANIRRAHIM";
  const quoteMessage =
    data.quoteMessage ??
    props.quoteMessage ??
    "Dan di antara tanda-tanda kebesaran-Nya ialah Dia menciptakan pasangan-pasangan untukmu dari jenismu sendiri, agar kamu merasa tenteram kepadanya.";
  const surahCitation = data.surahCitation ?? props.surahCitation ?? "QS. AR-RUM : 21";

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-opening"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`min-h-[667px] w-full max-w-[390px] mx-auto text-center transition-all cursor-pointer bg-white text-[#0f4a38] relative overflow-hidden flex flex-col justify-between items-center px-4 pt-12 pb-10 ${
        selected ? "ring-2 ring-[#c59b4e] ring-offset-2 ring-offset-white" : "hover:outline hover:outline-dashed hover:outline-[#c59b4e]/50"
      }`}
      style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
    >
      {/* Top Left Art Deco Corner Accent */}
      <div className="absolute top-2.5 left-2.5 z-10 pointer-events-none">
        <svg viewBox="0 0 60 60" className="w-10 h-10 text-[#c59b4e] stroke-current fill-none">
          <path d="M2 58 V2 H58" strokeWidth="1.5" strokeLinecap="square" />
          <path d="M10 50 V10 H50" strokeWidth="1.2" strokeLinecap="square" />
          <line x1="2" y1="2" x2="42" y2="42" strokeWidth="1.5" />
          <line x1="2" y1="2" x2="48" y2="24" strokeWidth="1.2" />
          <line x1="2" y1="2" x2="24" y2="48" strokeWidth="1.2" />
        </svg>
      </div>

      {/* Top Right Art Deco Corner Accent */}
      <div className="absolute top-2.5 right-2.5 z-10 scale-x-[-1] pointer-events-none">
        <svg viewBox="0 0 60 60" className="w-10 h-10 text-[#c59b4e] stroke-current fill-none">
          <path d="M2 58 V2 H58" strokeWidth="1.5" strokeLinecap="square" />
          <path d="M10 50 V10 H50" strokeWidth="1.2" strokeLinecap="square" />
          <line x1="2" y1="2" x2="42" y2="42" strokeWidth="1.5" />
          <line x1="2" y1="2" x2="48" y2="24" strokeWidth="1.2" />
          <line x1="2" y1="2" x2="24" y2="48" strokeWidth="1.2" />
        </svg>
      </div>

      {/* Top Center Sunburst Fan Ornament */}
      <div className="flex justify-center mb-3 pt-1">
        <svg viewBox="0 0 100 52" className="w-24 h-12 text-[#c59b4e] stroke-current fill-none">
          <line x1="4" y1="50" x2="96" y2="50" strokeWidth="1.5" />
          <path d="M10 50 A 40 40 0 0 1 90 50" strokeWidth="1.5" />
          <path d="M22 50 A 28 28 0 0 1 78 50" strokeWidth="1.2" />
          <path d="M34 50 A 16 16 0 0 1 66 50" strokeWidth="1.2" />
          <line x1="50" y1="50" x2="50" y2="10" strokeWidth="1.2" />
          <line x1="50" y1="50" x2="39.6" y2="11.4" strokeWidth="1.2" />
          <line x1="50" y1="50" x2="60.4" y2="11.4" strokeWidth="1.2" />
          <line x1="50" y1="50" x2="30.0" y2="15.4" strokeWidth="1.2" />
          <line x1="50" y1="50" x2="70.0" y2="15.4" strokeWidth="1.2" />
          <line x1="50" y1="50" x2="21.7" y2="21.7" strokeWidth="1.2" />
          <line x1="50" y1="50" x2="78.3" y2="21.7" strokeWidth="1.2" />
          <line x1="50" y1="50" x2="15.4" y2="30.0" strokeWidth="1.2" />
          <line x1="50" y1="50" x2="84.6" y2="30.0" strokeWidth="1.2" />
          <line x1="50" y1="50" x2="11.4" y2="39.6" strokeWidth="1.2" />
          <line x1="50" y1="50" x2="88.6" y2="39.6" strokeWidth="1.2" />
        </svg>
      </div>

      {/* Arabic Calligraphy (Basmalah) in Deep Emerald Green */}
      <div className="my-2">
        <p
          className="text-3xl sm:text-4xl text-[#0f4a38] font-serif leading-relaxed select-none"
          dir="rtl"
          style={{ fontFamily: "'Amiri', 'Lateef', 'Scheherazade New', 'Traditional Arabic', serif" }}
        >
          {bismillah}
        </p>
      </div>

      {/* Gold Divider with Center Diamond */}
      <div className="flex items-center justify-center space-x-2 my-4 max-w-[150px] mx-auto">
        <div className="flex-1 h-[1px] bg-[#c59b4e]" />
        <span className="text-[#c59b4e] text-xs">◆</span>
        <div className="flex-1 h-[1px] bg-[#c59b4e]" />
      </div>

      {/* Ayat Message in Italic Serif */}
      <p
        className="text-xs sm:text-[13px] text-[#0f4a38] italic leading-relaxed max-w-[310px] mx-auto px-2 font-serif font-normal"
        style={{ fontFamily: "'Playfair Display', 'Cormorant Garamond', Georgia, serif" }}
      >
        "{quoteMessage}"
      </p>

      {/* Surah Citation in Gold Tracking */}
      <p
        className="text-[11px] tracking-[0.28em] uppercase text-[#c59b4e] font-semibold mt-4"
        style={{ fontFamily: "'Cinzel', serif" }}
      >
        {surahCitation}
      </p>
    </div>
  );
};

CraftEmeraldOpeningSection.craft = {
  displayName: "Emerald Opening",
  rules: {
    canDrag: () => true,
    canDrop: () => true,
  },
  props: {
    bismillah: "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ",
    quoteTitle: "BISMILLAHIRRAHMANIRRAHIM",
    quoteMessage:
      "Dan di antara tanda-tanda kebesaran-Nya ialah Dia menciptakan pasangan-pasangan untukmu dari jenismu sendiri, agar kamu merasa tenteram kepadanya.",
    surahCitation: "QS. AR-RUM : 21",
  },
};

// 28. Emerald Couple Section (Matches User Reference Image 2)
export interface CraftEmeraldCoupleProps {
  sectionTitle?: string;
  heading?: string;
  brideSubtitle?: string;
  brideName?: string;
  brideBio?: string;
  brideImage?: string;
  groomSubtitle?: string;
  groomName?: string;
  groomBio?: string;
  groomImage?: string;
}

export const CraftEmeraldCoupleSection: UserComponent<CraftEmeraldCoupleProps> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.brideGroom || props;
  const sectionTitle = data.sectionTitle ?? props.sectionTitle ?? "MEMPELAI";
  const heading = data.heading ?? props.heading ?? "Dua Hati, Satu Cerita";
  const brideSubtitle = data.brideSubtitle ?? props.brideSubtitle ?? "THE BRIDE";
  const brideName = data.brideName ?? props.brideName ?? "Shenina Syawalita Cinnamon";
  const brideBio = data.brideBio ?? props.brideBio ?? "Putri dari Bpk. Nama & Ibu Nama";
  const brideImage = data.brideImage ?? props.brideImage ?? "";
  const groomSubtitle = data.groomSubtitle ?? props.groomSubtitle ?? "THE GROOM";
  const groomName = data.groomName ?? props.groomName ?? "Angga Aldi Yunanda";
  const groomBio = data.groomBio ?? props.groomBio ?? "Putra dari Bpk. Nama & Ibu Nama";
  const groomImage = data.groomImage ?? props.groomImage ?? "";

  const brideFileRef = useRef<HTMLInputElement | null>(null);
  const groomFileRef = useRef<HTMLInputElement | null>(null);

  const handleBrideFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    const updater = liveCtx?.setSectionData;
    if (file && updater) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        if (ev.target?.result) {
          updater((prev: any) => ({
            ...prev,
            brideGroom: {
              ...prev.brideGroom,
              brideImage: ev.target!.result as string,
            },
          }));
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGroomFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    const updater = liveCtx?.setSectionData;
    if (file && updater) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        if (ev.target?.result) {
          updater((prev: any) => ({
            ...prev,
            brideGroom: {
              ...prev.brideGroom,
              groomImage: ev.target!.result as string,
            },
          }));
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-bride-groom"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`min-h-[1024px] w-full max-w-[390px] mx-auto text-center transition-all cursor-pointer bg-[#F8F5EC] text-[#0b4a3a] relative overflow-hidden flex flex-col justify-between items-center px-4 pt-12 pb-12 ${
        selected ? "ring-2 ring-[#c59b4e] ring-offset-2 ring-offset-[#F8F5EC]" : "hover:outline hover:outline-dashed hover:outline-[#c59b4e]/50"
      }`}
      style={{ fontFamily: "'Playfair Display', 'Cinzel', Georgia, serif" }}
    >
      {/* Hidden File Inputs for Interactive Photo Changes */}
      <input
        ref={brideFileRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleBrideFileChange}
      />
      <input
        ref={groomFileRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleGroomFileChange}
      />

      {/* Top Header */}
      <div>
        {/* Small Caps Section Title */}
        <p
          className="text-[11px] tracking-[0.35em] uppercase text-[#c8a34e] font-semibold"
          style={{ fontFamily: "'Cinzel', serif" }}
        >
          {sectionTitle}
        </p>

        {/* Main Heading */}
        <h2
          className="text-2xl sm:text-[28px] font-bold text-[#0b4a3a] mt-2 mb-2 tracking-tight"
          style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
        >
          {heading}
        </h2>

        {/* Gold Divider with Diamond */}
        <div className="flex items-center justify-center space-x-2 my-3 max-w-[150px] mx-auto">
          <div className="flex-1 h-[1px] bg-[#c8a34e]" />
          <span className="text-[#c8a34e] text-xs">◆</span>
          <div className="flex-1 h-[1px] bg-[#c8a34e]" />
        </div>
      </div>

      {/* 1. THE BRIDE */}
      <div className="flex flex-col items-center">
        {/* Arched Photo Frame */}
        <div
          onClick={(e) => {
            e.stopPropagation();
            brideFileRef.current?.click();
          }}
          title="Klik untuk ganti foto mempelai wanita"
          className="relative w-[170px] sm:w-[185px] h-[225px] sm:h-[245px] rounded-t-full border-[1.5px] border-[#c8a34e] bg-[#e4dab8] p-1 shadow-sm flex items-center justify-center overflow-hidden cursor-pointer group hover:border-[#b8913d] transition-colors"
        >
          {brideImage ? (
            <img src={brideImage} alt={brideName} className="w-full h-full object-cover rounded-t-full" />
          ) : (
            <div className="flex flex-col items-center space-y-1 text-[#0b4a3a] group-hover:scale-105 transition-transform">
              <svg viewBox="0 0 24 24" className="w-6 h-6 stroke-current fill-none" strokeWidth="1.5">
                <rect x="3" y="3" width="18" height="18" rx="2" />
                <circle cx="8.5" cy="8.5" r="1.5" />
                <polyline points="21 15 16 10 5 21" />
              </svg>
              <span className="text-[12px] font-serif" style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}>
                Ganti foto
              </span>
            </div>
          )}
        </div>

        <p
          className="text-[11px] tracking-[0.25em] uppercase text-[#c8a34e] font-semibold mt-3.5"
          style={{ fontFamily: "'Cinzel', serif" }}
        >
          {brideSubtitle}
        </p>
        <h3
          className="text-xl sm:text-[24px] font-bold text-[#0b4a3a] mt-1 tracking-tight"
          style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
        >
          {brideName}
        </h3>
        <p
          className="text-xs sm:text-[13px] text-[#0b4a3a]/80 mt-1 max-w-[280px] leading-relaxed italic"
          style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
        >
          {brideBio}
        </p>
      </div>

      {/* Gold Ampersand Divider */}
      <div className="my-5">
        <span
          className="text-4xl sm:text-5xl text-[#c8a34e] italic font-normal inline-block select-none"
          style={{ fontFamily: "'Playfair Display', 'Cormorant Garamond', Georgia, serif" }}
        >
          &amp;
        </span>
      </div>

      {/* 2. THE GROOM */}
      <div className="flex flex-col items-center">
        {/* Arched Photo Frame */}
        <div
          onClick={(e) => {
            e.stopPropagation();
            groomFileRef.current?.click();
          }}
          title="Klik untuk ganti foto mempelai pria"
          className="relative w-[170px] sm:w-[185px] h-[225px] sm:h-[245px] rounded-t-full border-[1.5px] border-[#c8a34e] bg-[#e4dab8] p-1 shadow-sm flex items-center justify-center overflow-hidden cursor-pointer group hover:border-[#b8913d] transition-colors"
        >
          {groomImage ? (
            <img src={groomImage} alt={groomName} className="w-full h-full object-cover rounded-t-full" />
          ) : (
            <div className="flex flex-col items-center space-y-1 text-[#0b4a3a] group-hover:scale-105 transition-transform">
              <svg viewBox="0 0 24 24" className="w-6 h-6 stroke-current fill-none" strokeWidth="1.5">
                <rect x="3" y="3" width="18" height="18" rx="2" />
                <circle cx="8.5" cy="8.5" r="1.5" />
                <polyline points="21 15 16 10 5 21" />
              </svg>
              <span className="text-[12px] font-serif" style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}>
                Ganti foto
              </span>
            </div>
          )}
        </div>

        <p
          className="text-[11px] tracking-[0.25em] uppercase text-[#c8a34e] font-semibold mt-3.5"
          style={{ fontFamily: "'Cinzel', serif" }}
        >
          {groomSubtitle}
        </p>
        <h3
          className="text-xl sm:text-[24px] font-bold text-[#0b4a3a] mt-1 tracking-tight"
          style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
        >
          {groomName}
        </h3>
        <p
          className="text-xs sm:text-[13px] text-[#0b4a3a]/80 mt-1 max-w-[280px] leading-relaxed italic"
          style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
        >
          {groomBio}
        </p>
      </div>
    </div>
  );
};

CraftEmeraldCoupleSection.craft = {
  displayName: "Emerald Couple",
  rules: {
    canDrag: () => true,
    canDrop: () => true,
  },
  props: {
    sectionTitle: "MEMPELAI",
    heading: "Dua Hati, Satu Cerita",
    brideSubtitle: "THE BRIDE",
    brideName: "Shenina Syawalita Cinnamon",
    brideBio: "Putri dari Bpk. Harris Cinnamon & Ibu Fitria",
    groomSubtitle: "THE GROOM",
    groomName: "Angga Aldi Yunanda",
    groomBio: "Putra dari Bpk. Muhammad Yuli & Ibu Yulie Hertin",
  },
};

// 29. Emerald Event Details Section (Matches User Reference Image: 390x858 px)
export interface CraftEmeraldEventDetailsProps {
  saveTheDateTitle?: string;
  dayName?: string;
  dateDay?: string;
  monthYear?: string;
  countDays?: string;
  countHours?: string;
  countMinutes?: string;
  countSeconds?: string;
  akadTitle?: string;
  akadTime?: string;
  akadLocation?: string;
  resepsiTitle?: string;
  resepsiTime?: string;
  resepsiLocation?: string;
}

export const CraftEmeraldEventDetailsSection: UserComponent<CraftEmeraldEventDetailsProps> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.eventDetails || props;
  const saveTheDateTitle = data.saveTheDateTitle ?? props.saveTheDateTitle ?? "SAVE THE DATE";
  const dayName = data.dayName ?? props.dayName ?? "SABTU";
  const dateDay = data.dateDay ?? props.dateDay ?? "12";
  const monthYear = data.monthYear ?? props.monthYear ?? "DESEMBER 2026";
  const countDays = data.countDays ?? props.countDays ?? "15";
  const countHours = data.countHours ?? props.countHours ?? "20";
  const countMinutes = data.countMinutes ?? props.countMinutes ?? "15";
  const countSeconds = data.countSeconds ?? props.countSeconds ?? "39";
  const akadTitle = data.akadTitle ?? props.akadTitle ?? "AKAD NIKAH";
  const akadTime = data.akadTime ?? props.akadTime ?? "08.00 WIB";
  const akadLocation = data.akadLocation ?? props.akadLocation ?? "Masjid Al-Ikhlasiah, Bogor";
  const resepsiTitle = data.resepsiTitle ?? props.resepsiTitle ?? "RESEPSI";
  const resepsiTime = data.resepsiTime ?? props.resepsiTime ?? "11.00 WIB – selesai";
  const resepsiLocation = data.resepsiLocation ?? props.resepsiLocation ?? "Nama Gedung, Bogor";

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-event-details"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`min-h-[858px] w-full max-w-[390px] mx-auto text-center transition-all cursor-pointer bg-[#072f25] text-white relative overflow-hidden flex flex-col justify-between items-center px-4 pt-[85px] pb-[80px] ${
        selected ? "ring-2 ring-[#c59b4e] ring-offset-2 ring-offset-[#072f25]" : "hover:outline hover:outline-dashed hover:outline-[#c59b4e]/50"
      }`}
    >
      {/* Concentric Double Gold Borders (Inset 10px & 16px matching 390x858 reference) */}
      <div className="absolute inset-[10px] border-[1.5px] border-[#c59b4e] pointer-events-none z-10" />
      <div className="absolute inset-[16px] border-[1px] border-[#c59b4e]/70 pointer-events-none z-10" />

      {/* 4 Art Deco Corner Motifs */}
      <div className="absolute top-4 left-4 z-20 pointer-events-none">
        <svg viewBox="0 0 60 60" className="w-12 h-12 text-[#c59b4e] stroke-current fill-none">
          <path d="M4 56 V4 H56" strokeWidth="1.5" strokeLinecap="square" />
          <path d="M10 50 V10 H50" strokeWidth="1.5" strokeLinecap="square" />
          <line x1="4" y1="4" x2="32" y2="32" strokeWidth="1.5" />
        </svg>
      </div>
      <div className="absolute top-4 right-4 z-20 scale-x-[-1] pointer-events-none">
        <svg viewBox="0 0 60 60" className="w-12 h-12 text-[#c59b4e] stroke-current fill-none">
          <path d="M4 56 V4 H56" strokeWidth="1.5" strokeLinecap="square" />
          <path d="M10 50 V10 H50" strokeWidth="1.5" strokeLinecap="square" />
          <line x1="4" y1="4" x2="32" y2="32" strokeWidth="1.5" />
        </svg>
      </div>
      <div className="absolute bottom-4 left-4 z-20 scale-y-[-1] pointer-events-none">
        <svg viewBox="0 0 60 60" className="w-12 h-12 text-[#c59b4e] stroke-current fill-none">
          <path d="M4 56 V4 H56" strokeWidth="1.5" strokeLinecap="square" />
          <path d="M10 50 V10 H50" strokeWidth="1.5" strokeLinecap="square" />
          <line x1="4" y1="4" x2="32" y2="32" strokeWidth="1.5" />
        </svg>
      </div>
      <div className="absolute bottom-4 right-4 z-20 scale-x-[-1] scale-y-[-1] pointer-events-none">
        <svg viewBox="0 0 60 60" className="w-12 h-12 text-[#c59b4e] stroke-current fill-none">
          <path d="M4 56 V4 H56" strokeWidth="1.5" strokeLinecap="square" />
          <path d="M10 50 V10 H50" strokeWidth="1.5" strokeLinecap="square" />
          <line x1="4" y1="4" x2="32" y2="32" strokeWidth="1.5" />
        </svg>
      </div>

      <div className="relative z-20 w-full flex-1 flex flex-col items-center justify-between">
        {/* Header: Save The Date */}
        <div>
          <p
            className="text-[11px] tracking-[0.3em] uppercase text-[#c59b4e] font-semibold"
            style={{ fontFamily: "'Cinzel', serif" }}
          >
            {saveTheDateTitle}
          </p>
          <h2
            className="text-xl sm:text-2xl font-bold text-white tracking-[0.25em] mt-3 mb-1 uppercase"
            style={{ fontFamily: "'Cinzel', serif" }}
          >
            {dayName}
          </h2>
          <div
            className="text-5xl sm:text-[54px] font-bold text-[#c59b4e] my-1 leading-none"
            style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
          >
            {dateDay}
          </div>
          <p
            className="text-xs sm:text-sm tracking-[0.25em] uppercase text-white font-semibold mt-2"
            style={{ fontFamily: "'Cinzel', serif" }}
          >
            {monthYear}
          </p>

          {/* Gold Divider with Diamond */}
          <div className="flex items-center justify-center space-x-2 my-4 w-full max-w-[186px] mx-auto">
            <div className="flex-1 h-[1px] bg-[#c59b4e]" />
            <span className="text-[#c59b4e] text-xs">◆</span>
            <div className="flex-1 h-[1px] bg-[#c59b4e]" />
          </div>
        </div>

        {/* 4 Countdown Boxes (331px width, 4x 76px boxes, 9px gap) */}
        <div className="flex justify-center gap-[9px] w-[331px] max-w-full mx-auto my-3">
          <div className="w-[76px] h-[72px] border border-[#c59b4e] flex flex-col items-center justify-center text-center bg-[#072f25]/60">
            <span className="text-xl font-bold text-[#c59b4e] leading-none" style={{ fontFamily: "'Playfair Display', serif" }}>
              {countDays}
            </span>
            <span className="text-[9px] uppercase tracking-[0.18em] text-white font-semibold mt-1.5" style={{ fontFamily: "'Cinzel', serif" }}>
              HARI
            </span>
          </div>
          <div className="w-[76px] h-[72px] border border-[#c59b4e] flex flex-col items-center justify-center text-center bg-[#072f25]/60">
            <span className="text-xl font-bold text-[#c59b4e] leading-none" style={{ fontFamily: "'Playfair Display', serif" }}>
              {countHours}
            </span>
            <span className="text-[9px] uppercase tracking-[0.18em] text-white font-semibold mt-1.5" style={{ fontFamily: "'Cinzel', serif" }}>
              JAM
            </span>
          </div>
          <div className="w-[76px] h-[72px] border border-[#c59b4e] flex flex-col items-center justify-center text-center bg-[#072f25]/60">
            <span className="text-xl font-bold text-[#c59b4e] leading-none" style={{ fontFamily: "'Playfair Display', serif" }}>
              {countMinutes}
            </span>
            <span className="text-[9px] uppercase tracking-[0.18em] text-white font-semibold mt-1.5" style={{ fontFamily: "'Cinzel', serif" }}>
              MENIT
            </span>
          </div>
          <div className="w-[76px] h-[72px] border border-[#c59b4e] flex flex-col items-center justify-center text-center bg-[#072f25]/60">
            <span className="text-xl font-bold text-[#c59b4e] leading-none" style={{ fontFamily: "'Playfair Display', serif" }}>
              {countSeconds}
            </span>
            <span className="text-[9px] uppercase tracking-[0.18em] text-white font-semibold mt-1.5" style={{ fontFamily: "'Cinzel', serif" }}>
              DETIK
            </span>
          </div>
        </div>

        {/* Event Cards (Double border, 334px width, 148px height) */}
        <div className="w-[334px] max-w-full mx-auto space-y-3 mt-3">
          {/* Card 1: AKAD NIKAH */}
          <div className="w-full h-[148px] border-[1.5px] border-[#c59b4e] p-4 text-center bg-[#072f25] relative flex flex-col items-center justify-center">
            <div className="absolute inset-[5px] border border-[#c59b4e]/70 pointer-events-none" />
            <p
              className="text-[11px] tracking-[0.3em] uppercase text-[#c59b4e] font-semibold"
              style={{ fontFamily: "'Cinzel', serif" }}
            >
              {akadTitle}
            </p>
            <h3
              className="text-2xl sm:text-[28px] font-bold text-white my-1.5 leading-tight"
              style={{ fontFamily: "'Playfair Display', serif" }}
            >
              {akadTime}
            </h3>
            <p
              className="text-xs sm:text-sm text-[#e2cfab]"
              style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
            >
              {akadLocation}
            </p>
          </div>

          {/* Card 2: RESEPSI */}
          <div className="w-full h-[148px] border-[1.5px] border-[#c59b4e] p-4 text-center bg-[#072f25] relative flex flex-col items-center justify-center">
            <div className="absolute inset-[5px] border border-[#c59b4e]/70 pointer-events-none" />
            <p
              className="text-[11px] tracking-[0.3em] uppercase text-[#c59b4e] font-semibold"
              style={{ fontFamily: "'Cinzel', serif" }}
            >
              {resepsiTitle}
            </p>
            <h3
              className="text-2xl sm:text-[28px] font-bold text-white my-1.5 leading-tight"
              style={{ fontFamily: "'Playfair Display', serif" }}
            >
              {resepsiTime}
            </h3>
            <p
              className="text-xs sm:text-sm text-[#e2cfab]"
              style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
            >
              {resepsiLocation}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

CraftEmeraldEventDetailsSection.craft = {
  displayName: "Emerald Event Details",
  rules: {
    canDrag: () => true,
    canDrop: () => true,
  },
  props: {
    saveTheDateTitle: "SAVE THE DATE",
    dayName: "SABTU",
    dateDay: "12",
    monthYear: "DESEMBER 2026",
    countDays: "15",
    countHours: "20",
    countMinutes: "15",
    countSeconds: "39",
    akadTitle: "AKAD NIKAH",
    akadTime: "08.00 WIB",
    akadLocation: "Masjid Al-Ikhlasiah, Bogor",
    resepsiTitle: "RESEPSI",
    resepsiTime: "11.00 WIB – selesai",
    resepsiLocation: "Nama Gedung, Bogor",
  },
};

// 30. Emerald Location Map Section (Matches User Reference Image: 390x667 px)
export interface CraftEmeraldLocationProps {
  sectionTitle?: string;
  heading?: string;
  venueName?: string;
  venueAddress?: string;
  buttonText?: string;
  mapUrl?: string;
}

export const CraftEmeraldLocationSection: UserComponent<CraftEmeraldLocationProps> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.location || props;
  const sectionTitle = data.sectionTitle ?? props.sectionTitle ?? "LOKASI ACARA";
  const heading = data.heading ?? props.heading ?? "Peta Lokasi";
  const venueName = data.venueName ?? props.venueName ?? "Masjid Al-Ikhlasiah";
  const venueAddress = data.venueAddress ?? props.venueAddress ?? "Jl. Contoh No. 7, Kota Bogor, Jawa Barat";
  const buttonText = data.buttonText ?? props.buttonText ?? "LIHAT LOKASI";
  const mapUrl = data.mapUrl ?? props.mapUrl ?? "https://maps.google.com";

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-location"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`min-h-[667px] w-full max-w-[390px] mx-auto text-center transition-all cursor-pointer bg-white text-[#0b4a3a] relative overflow-hidden flex flex-col justify-between items-center px-4 pt-[83px] pb-[81px] ${
        selected ? "ring-2 ring-[#c59b4e] ring-offset-2 ring-offset-white" : "hover:outline hover:outline-dashed hover:outline-[#c59b4e]/50"
      }`}
    >
      <div>
        <p
          className="text-[11px] tracking-[0.3em] uppercase text-[#c59b4e] font-semibold"
          style={{ fontFamily: "'Cinzel', serif" }}
        >
          {sectionTitle}
        </p>
        <h2
          className="text-3xl sm:text-[34px] font-bold text-[#0b4a3a] mt-2 mb-2 tracking-tight"
          style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
        >
          {heading}
        </h2>

        {/* Gold Divider with Diamond */}
        <div className="flex items-center justify-center space-x-2 my-4 w-full max-w-[170px] mx-auto">
          <div className="flex-1 h-[1px] bg-[#c59b4e]" />
          <span className="text-[#c59b4e] text-xs">◆</span>
          <div className="flex-1 h-[1px] bg-[#c59b4e]" />
        </div>
      </div>

      {/* Map Placeholder Card (Matches User Image: 334x220 px) */}
      <div className="w-[334px] max-w-full h-[220px] border-[1.5px] border-[#c59b4e] bg-[#f8f5ec] mx-auto my-3 flex flex-col items-center justify-center relative p-3">
        <div className="w-[146px] h-[146px] rounded-full bg-[#c69c4f] flex items-center justify-center text-[#0b4a3a] shadow-inner">
          <svg viewBox="0 0 24 24" className="w-8 h-8 stroke-current fill-none" strokeWidth="2.2">
            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
            <circle cx="12" cy="10" r="3" />
          </svg>
        </div>
        <p
          className="text-xs sm:text-[13px] text-[#4a5a52] mt-2 font-serif"
          style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
        >
          Letakkan peta lokasi
        </p>
      </div>

      {/* Venue Name & Address */}
      <div>
        <h3
          className="text-2xl sm:text-[26px] font-bold text-[#0b4a3a]"
          style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
        >
          {venueName}
        </h3>
        <p
          className="text-xs sm:text-sm text-[#4a5a52] mt-1.5 leading-relaxed"
          style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
        >
          {venueAddress}
        </p>
      </div>

      {/* Outline Action Button */}
      <a
        href={mapUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="w-[270px] max-w-full h-[52px] flex items-center justify-center border-[1.5px] border-[#0b4a3a] text-[#0b4a3a] hover:bg-[#0b4a3a] hover:text-white text-xs font-bold tracking-[0.25em] transition-colors cursor-pointer mt-4"
        style={{ fontFamily: "'Cinzel', serif" }}
      >
        ◆ {buttonText} ◆
      </a>
    </div>
  );
};

CraftEmeraldLocationSection.craft = {
  displayName: "Emerald Location",
  rules: {
    canDrag: () => true,
    canDrop: () => true,
  },
  props: {
    sectionTitle: "LOKASI ACARA",
    heading: "Peta Lokasi",
    venueName: "Masjid Al-Ikhlasiah",
    venueAddress: "Jl. Contoh No. 7, Kota Bogor, Jawa Barat",
    buttonText: "LIHAT LOKASI",
    mapUrl: "https://maps.google.com",
  },
};

// 31. Emerald RSVP Section (Matches User Reference Image 5)
export interface CraftEmeraldRsvpProps {
  sectionTitle?: string;
  heading?: string;
  subtitle?: string;
  submitButtonText?: string;
}

export const CraftEmeraldRsvpSection: UserComponent<CraftEmeraldRsvpProps> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.rsvp || props;
  const sectionTitle = data.sectionTitle ?? props.sectionTitle ?? "RSVP";
  const heading = data.heading ?? props.heading ?? "Konfirmasi Kehadiran";
  const subtitle = data.subtitle ?? props.subtitle ?? "Mohon kabari kami kehadiran Anda melalui formulir berikut.";
  const submitButtonText = data.submitButtonText ?? props.submitButtonText ?? "KIRIM KONFIRMASI";

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-rsvp"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`min-h-[636px] w-full max-w-[390px] mx-auto px-5 py-8 text-center transition-all cursor-pointer bg-[#0b4a3a] text-white relative overflow-hidden flex flex-col justify-between items-center ${
        selected ? "ring-2 ring-[#c59b4e] ring-offset-2 ring-offset-[#0f4a38]" : "hover:outline hover:outline-dashed hover:outline-[#c59b4e]/50"
      }`}
    >
      {/* Concentric Gold Borders */}
      <div className="absolute inset-[10px] border-[1.5px] border-[#c8a34e] pointer-events-none z-10" />
      <div className="absolute inset-[16px] border-[1px] border-[#c8a34e]/80 pointer-events-none z-10" />

      {/* 4 Art Deco Corner Motifs */}
      <div className="absolute top-3 left-3 z-20 pointer-events-none">
        <svg viewBox="0 0 60 60" className="w-11 h-11 text-[#c59b4e] stroke-current fill-none">
          <path d="M4 56 V4 H56" strokeWidth="1.5" strokeLinecap="square" />
          <path d="M10 50 V10 H50" strokeWidth="1.5" strokeLinecap="square" />
          <line x1="4" y1="4" x2="32" y2="32" strokeWidth="1.5" />
        </svg>
      </div>
      <div className="absolute top-3 right-3 z-20 scale-x-[-1] pointer-events-none">
        <svg viewBox="0 0 60 60" className="w-11 h-11 text-[#c59b4e] stroke-current fill-none">
          <path d="M4 56 V4 H56" strokeWidth="1.5" strokeLinecap="square" />
          <path d="M10 50 V10 H50" strokeWidth="1.5" strokeLinecap="square" />
          <line x1="4" y1="4" x2="32" y2="32" strokeWidth="1.5" />
        </svg>
      </div>
      <div className="absolute bottom-3 left-3 z-20 scale-y-[-1] pointer-events-none">
        <svg viewBox="0 0 60 60" className="w-11 h-11 text-[#c59b4e] stroke-current fill-none">
          <path d="M4 56 V4 H56" strokeWidth="1.5" strokeLinecap="square" />
          <path d="M10 50 V10 H50" strokeWidth="1.5" strokeLinecap="square" />
          <line x1="4" y1="4" x2="32" y2="32" strokeWidth="1.5" />
        </svg>
      </div>
      <div className="absolute bottom-3 right-3 z-20 scale-x-[-1] scale-y-[-1] pointer-events-none">
        <svg viewBox="0 0 60 60" className="w-11 h-11 text-[#c59b4e] stroke-current fill-none">
          <path d="M4 56 V4 H56" strokeWidth="1.5" strokeLinecap="square" />
          <path d="M10 50 V10 H50" strokeWidth="1.5" strokeLinecap="square" />
          <line x1="4" y1="4" x2="32" y2="32" strokeWidth="1.5" />
        </svg>
      </div>

      <div className="relative z-20 px-2">
        <p
          className="text-[10px] tracking-[0.3em] uppercase text-[#c59b4e] font-semibold pt-1"
          style={{ fontFamily: "'Cinzel', serif" }}
        >
          {sectionTitle}
        </p>
        <h2
          className="text-2xl sm:text-3xl font-bold text-white mt-1 mb-2 tracking-tight"
          style={{ fontFamily: "'Playfair Display', serif" }}
        >
          {heading}
        </h2>

        {/* Gold Divider with Diamond */}
        <div className="flex items-center justify-center space-x-2 my-3 max-w-[150px] mx-auto">
          <div className="flex-1 h-[1px] bg-[#c59b4e]" />
          <span className="text-[#c59b4e] text-xs">◆</span>
          <div className="flex-1 h-[1px] bg-[#c59b4e]" />
        </div>

        <p
          className="text-xs sm:text-sm text-[#e2cfab] italic mb-5 max-w-xs mx-auto leading-relaxed"
          style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
        >
          {subtitle}
        </p>

        {/* White Form Card (Matches User Reference Image 5) */}
        <div className="bg-white text-[#0f4a38] p-5 sm:p-6 shadow-2xl max-w-[310px] mx-auto text-left space-y-3.5">
          <div>
            <label
              className="text-[10px] font-bold tracking-[0.2em] text-[#0f4a38] uppercase block mb-1"
              style={{ fontFamily: "'Cinzel', serif" }}
            >
              NAMA
            </label>
            <input
              type="text"
              readOnly
              placeholder="Nama lengkap"
              className="w-full bg-[#faf7f0] border border-[#c59b4e] px-3.5 py-2 text-xs text-zinc-900 placeholder:text-zinc-400 focus:outline-none"
              style={{ fontFamily: "'Cormorant Garamond', serif" }}
            />
          </div>

          <div>
            <label
              className="text-[10px] font-bold tracking-[0.2em] text-[#0f4a38] uppercase block mb-1"
              style={{ fontFamily: "'Cinzel', serif" }}
            >
              NOMOR WHATSAPP
            </label>
            <input
              type="text"
              readOnly
              placeholder="Nomor WhatsApp"
              className="w-full bg-[#faf7f0] border border-[#c59b4e] px-3.5 py-2 text-xs text-zinc-900 placeholder:text-zinc-400 focus:outline-none"
              style={{ fontFamily: "'Cormorant Garamond', serif" }}
            />
          </div>

          <div>
            <label
              className="text-[10px] font-bold tracking-[0.2em] text-[#0f4a38] uppercase block mb-1"
              style={{ fontFamily: "'Cinzel', serif" }}
            >
              JUMLAH TAMU
            </label>
            <input
              type="text"
              readOnly
              placeholder="Jumlah tamu yang hadir"
              className="w-full bg-[#faf7f0] border border-[#c59b4e] px-3.5 py-2 text-xs text-zinc-900 placeholder:text-zinc-400 focus:outline-none"
              style={{ fontFamily: "'Cormorant Garamond', serif" }}
            />
          </div>

          {/* 2 Attendance Options */}
          <div className="grid grid-cols-2 gap-2 pt-1">
            <button
              type="button"
              className="bg-[#c59b4e] text-white py-2.5 px-1 text-[10px] sm:text-[11px] font-bold tracking-wider shadow-sm flex items-center justify-center space-x-1"
              style={{ fontFamily: "'Cinzel', serif" }}
            >
              <span>◆ YA, HADIR ◆</span>
            </button>
            <button
              type="button"
              className="bg-white border-[1.5px] border-[#0f4a38] text-[#0f4a38] py-2.5 px-1 text-[10px] sm:text-[11px] font-bold tracking-wider flex items-center justify-center space-x-1"
              style={{ fontFamily: "'Cinzel', serif" }}
            >
              <span>◆ TIDAK HADIR ◆</span>
            </button>
          </div>

          {/* Submit Button */}
          <button
            type="button"
            className="w-full bg-[#c59b4e] text-white py-3 text-xs font-bold tracking-[0.15em] shadow-md mt-2 flex items-center justify-center space-x-1 hover:bg-[#b88c3f] transition-colors"
            style={{ fontFamily: "'Cinzel', serif" }}
          >
            <span>◆ {submitButtonText} ◆</span>
          </button>
        </div>
      </div>
    </div>
  );
};

CraftEmeraldRsvpSection.craft = {
  displayName: "Emerald RSVP",
  rules: {
    canDrag: () => true,
    canDrop: () => true,
  },
  props: {
    sectionTitle: "RSVP",
    heading: "Konfirmasi Kehadiran",
    subtitle: "Mohon kabari kami kehadiran Anda melalui formulir berikut.",
    submitButtonText: "KIRIM KONFIRMASI",
  },
};

// 32. Emerald Wishes Section (Matches User Reference Image 1)
export interface CraftEmeraldWishesProps {
  sectionTitle?: string;
  heading?: string;
  subtitle?: string;
  buttonText?: string;
}

export const CraftEmeraldWishesSection: UserComponent<CraftEmeraldWishesProps> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.wishes || props;
  const sectionTitle = data.sectionTitle ?? props.sectionTitle ?? "DOA & UCAPAN";
  const heading = data.heading ?? props.heading ?? "Doa dan Ucapan";
  const subtitle = data.subtitle ?? props.subtitle ?? "Tuliskan doa dan ucapan terbaik Anda untuk kedua mempelai.";
  const buttonText = data.buttonText ?? props.buttonText ?? "KIRIM UCAPAN";

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  const [wishesList, setWishesList] = useState([
    {
      name: "KELUARGA DARI DEPOK",
      message: "Selamat menempuh hidup baru! Semoga sakinah, mawaddah, warahmah.",
    },
    {
      name: "REKAN KERJA",
      message: "Happy wedding! Semoga bahagia selalu dan segera diberi momongan.",
    },
  ]);
  const [inputName, setInputName] = useState("");
  const [inputMessage, setInputMessage] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputName.trim() || !inputMessage.trim()) return;
    setWishesList((prev) => [
      { name: inputName.trim().toUpperCase(), message: inputMessage.trim() },
      ...prev,
    ]);
    setInputName("");
    setInputMessage("");
  };

  return (
    <div
      id="section-wishes"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`min-h-[858px] w-full max-w-[390px] mx-auto px-4 py-12 text-center transition-all cursor-pointer bg-[#F8F5EC] text-[#0b4a3a] relative overflow-hidden flex flex-col justify-between items-center ${
        selected ? "ring-2 ring-[#c59b4e] ring-offset-2 ring-offset-[#F8F5EC]" : "hover:outline hover:outline-dashed hover:outline-[#c59b4e]/50"
      }`}
      style={{ fontFamily: "'Playfair Display', 'Cinzel', Georgia, serif" }}
    >
      <div className="w-full flex flex-col items-center">
        {/* Top Header */}
        <div>
          <p
            className="text-[11px] tracking-[0.3em] uppercase text-[#c8a34e] font-semibold"
            style={{ fontFamily: "'Cinzel', serif" }}
          >
            {sectionTitle}
          </p>
          <h2
            className="text-2xl sm:text-[28px] font-bold text-[#0b4a3a] mt-2 mb-2 tracking-tight"
            style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
          >
            {heading}
          </h2>

          {/* Gold Divider with Diamond */}
          <div className="flex items-center justify-center space-x-2 my-2.5 max-w-[150px] mx-auto">
            <div className="flex-1 h-[1px] bg-[#c8a34e]" />
            <span className="text-[#c8a34e] text-xs">◆</span>
            <div className="flex-1 h-[1px] bg-[#c8a34e]" />
          </div>

          <p
            className="text-xs sm:text-[13px] text-[#0b4a3a]/85 italic mb-6 max-w-[280px] mx-auto leading-relaxed"
            style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
          >
            {subtitle}
          </p>
        </div>

        {/* Wishes Form Card */}
        <form
          onSubmit={handleSubmit}
          className="w-full max-w-[335px] bg-white border border-[#c8a34e] p-4 sm:p-5 text-left space-y-4 shadow-sm rounded-none"
        >
          <div>
            <label
              className="text-[10px] sm:text-[11px] font-bold tracking-[0.25em] text-[#0b4a3a] uppercase block mb-1"
              style={{ fontFamily: "'Cinzel', serif" }}
            >
              NAMA
            </label>
            <input
              type="text"
              placeholder="Nama Anda"
              value={inputName}
              onChange={(e) => setInputName(e.target.value)}
              className="w-full bg-[#f8f5ec] border border-[#c8a34e]/70 px-3.5 py-2.5 text-xs text-[#0b4a3a] placeholder:text-[#0b4a3a]/50 placeholder:italic focus:outline-none focus:border-[#c8a34e] rounded-none"
              style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
            />
          </div>

          <div>
            <label
              className="text-[10px] sm:text-[11px] font-bold tracking-[0.25em] text-[#0b4a3a] uppercase block mb-1"
              style={{ fontFamily: "'Cinzel', serif" }}
            >
              UCAPAN
            </label>
            <textarea
              rows={4}
              placeholder="Tulis ucapan di sini..."
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              className="w-full bg-[#f8f5ec] border border-[#c8a34e]/70 px-3.5 py-2.5 text-xs text-[#0b4a3a] placeholder:text-[#0b4a3a]/50 placeholder:italic focus:outline-none focus:border-[#c8a34e] resize-none h-[100px] rounded-none"
              style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
            />
          </div>

          <button
            type="submit"
            className="w-full bg-[#c8a34e] hover:bg-[#b8913d] text-[#0b4a3a] py-3 text-xs font-bold tracking-[0.2em] shadow-md transition-all uppercase flex items-center justify-center space-x-1.5 rounded-none cursor-pointer"
            style={{ fontFamily: "'Cinzel', serif" }}
          >
            <span>◆</span>
            <span>{buttonText}</span>
            <span>◆</span>
          </button>
        </form>

        {/* Wishes List Feed */}
        <div className="w-full max-w-[335px] mt-4 space-y-3 text-left">
          {wishesList.map((w, i) => (
            <div
              key={i}
              className="bg-white border-l-[3px] border-l-[#c8a34e] border-t border-r border-b border-[#e4dab8] p-3.5 sm:p-4 text-left shadow-xs rounded-none"
            >
              <p
                className="text-[11px] font-bold tracking-[0.2em] text-[#0b4a3a] uppercase"
                style={{ fontFamily: "'Cinzel', serif" }}
              >
                {w.name}
              </p>
              <p
                className="text-xs sm:text-[13px] text-[#0b4a3a]/85 italic mt-1.5 leading-relaxed"
                style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
              >
                {w.message}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

CraftEmeraldWishesSection.craft = {
  displayName: "Emerald Wishes",
  rules: {
    canDrag: () => true,
    canDrop: () => true,
  },
  props: {
    sectionTitle: "UCAPAN & DOA",
    heading: "Doa dan Ucapan",
    subtitle: "Berikan doa dan ucapan terbaik untuk kedua mempelai.",
    buttonText: "KIRIM UCAPAN",
  },
};

// 33. Emerald Digital Gift Section (Exact Match to User Reference Image: HADIAH DIGITAL - Tanda Kasih 390x897)
export interface CraftEmeraldGiftProps {
  badge?: string;
  heading?: string;
  subtitle?: string;
  bank1Name?: string;
  bank1Acc?: string;
  bank1Holder?: string;
  bank1ButtonText?: string;
  bank2Name?: string;
  bank2Acc?: string;
  bank2Holder?: string;
  bank2ButtonText?: string;
  giftAddressTitle?: string;
  giftAddress?: string;
}

export const CraftEmeraldGiftSection: UserComponent<CraftEmeraldGiftProps> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.digitalGift || props;
  const badge = data.badge ?? props.badge ?? "HADIAH DIGITAL";
  const heading = data.heading ?? props.heading ?? "Tanda Kasih";
  const subtitle =
    data.subtitle ??
    props.subtitle ??
    "Doa restu Anda adalah hadiah terindah.\nNamun jika ingin berbagi tanda kasih, dapat melalui:";
  const bank1Name = data.bank1Name ?? props.bank1Name ?? "BANK BCA";
  const bank1Acc = data.bank1Acc ?? props.bank1Acc ?? "1234 5678 90";
  const bank1Holder = data.bank1Holder ?? props.bank1Holder ?? "a.n. Angga Aldi Yunanda";
  const bank1ButtonText = data.bank1ButtonText ?? props.bank1ButtonText ?? "SALIN NOMOR";
  const bank2Name = data.bank2Name ?? props.bank2Name ?? "E-WALLET / DANA";
  const bank2Acc = data.bank2Acc ?? props.bank2Acc ?? "0812 3456 7890";
  const bank2Holder = data.bank2Holder ?? props.bank2Holder ?? "a.n. Shenina Syawalita";
  const bank2ButtonText = data.bank2ButtonText ?? props.bank2ButtonText ?? "SALIN NOMOR";
  const giftAddressTitle = data.giftAddressTitle ?? props.giftAddressTitle ?? "ALAMAT PENGIRIMAN KADO";
  const giftAddress = data.giftAddress ?? props.giftAddress ?? "Jl. Contoh No. 7, Kota Bogor, Jawa Barat";

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  const [copiedBank, setCopiedBank] = useState<string | null>(null);

  const handleCopy = (acc: string, key: string) => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(acc.replace(/\s+/g, ""));
      setCopiedBank(key);
      setTimeout(() => setCopiedBank(null), 2500);
    }
  };

  return (
    <div
      id="section-digital-gift"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`relative min-h-[897px] w-full max-w-[390px] mx-auto p-4 flex flex-col justify-between items-center text-center overflow-hidden bg-[#072f25] transition-all cursor-pointer ${
        selected ? "ring-2 ring-[#c59b4e] ring-offset-2 ring-offset-[#072f25]" : "hover:outline hover:outline-dashed hover:outline-[#c59b4e]/50"
      }`}
      style={{ fontFamily: "'Playfair Display', 'Cinzel', Georgia, serif" }}
    >
      {/* Concentric Double Gold Borders (Inset 10px & 16px) */}
      <div className="absolute inset-[10px] border-[1.5px] border-[#c8a34e] pointer-events-none z-10" />
      <div className="absolute inset-[16px] border-[1px] border-[#c8a34e]/80 pointer-events-none z-10" />

      {/* 4 Art Deco Corner Motifs matching design */}
      <div className="absolute top-[16px] left-[16px] z-20 pointer-events-none">
        <svg viewBox="0 0 60 60" className="w-12 h-12 text-[#c8a34e] stroke-current fill-none">
          <path d="M4 56 V4 H56" strokeWidth="1.5" strokeLinecap="square" />
          <path d="M10 50 V10 H50" strokeWidth="1.2" strokeLinecap="square" />
          <line x1="4" y1="4" x2="42" y2="42" strokeWidth="1.5" />
          <line x1="4" y1="4" x2="48" y2="24" strokeWidth="1.2" />
          <line x1="4" y1="4" x2="24" y2="48" strokeWidth="1.2" />
        </svg>
      </div>
      <div className="absolute top-[16px] right-[16px] z-20 scale-x-[-1] pointer-events-none">
        <svg viewBox="0 0 60 60" className="w-12 h-12 text-[#c8a34e] stroke-current fill-none">
          <path d="M4 56 V4 H56" strokeWidth="1.5" strokeLinecap="square" />
          <path d="M10 50 V10 H50" strokeWidth="1.2" strokeLinecap="square" />
          <line x1="4" y1="4" x2="42" y2="42" strokeWidth="1.5" />
          <line x1="4" y1="4" x2="48" y2="24" strokeWidth="1.2" />
          <line x1="4" y1="4" x2="24" y2="48" strokeWidth="1.2" />
        </svg>
      </div>
      <div className="absolute bottom-[16px] left-[16px] z-20 scale-y-[-1] pointer-events-none">
        <svg viewBox="0 0 60 60" className="w-12 h-12 text-[#c8a34e] stroke-current fill-none">
          <path d="M4 56 V4 H56" strokeWidth="1.5" strokeLinecap="square" />
          <path d="M10 50 V10 H50" strokeWidth="1.2" strokeLinecap="square" />
          <line x1="4" y1="4" x2="42" y2="42" strokeWidth="1.5" />
          <line x1="4" y1="4" x2="48" y2="24" strokeWidth="1.2" />
          <line x1="4" y1="4" x2="24" y2="48" strokeWidth="1.2" />
        </svg>
      </div>
      <div className="absolute bottom-[16px] right-[16px] z-20 scale-x-[-1] scale-y-[-1] pointer-events-none">
        <svg viewBox="0 0 60 60" className="w-12 h-12 text-[#c8a34e] stroke-current fill-none">
          <path d="M4 56 V4 H56" strokeWidth="1.5" strokeLinecap="square" />
          <path d="M10 50 V10 H50" strokeWidth="1.2" strokeLinecap="square" />
          <line x1="4" y1="4" x2="42" y2="42" strokeWidth="1.5" />
          <line x1="4" y1="4" x2="48" y2="24" strokeWidth="1.2" />
          <line x1="4" y1="4" x2="24" y2="48" strokeWidth="1.2" />
        </svg>
      </div>

      <div className="relative z-20 w-full px-2 pt-14 pb-4 flex flex-col justify-between h-full">
        {/* Top Header */}
        <div>
          <p
            className="text-[12px] tracking-[0.35em] uppercase text-[#c8a34e] font-semibold"
            style={{ fontFamily: "'Cinzel', serif" }}
          >
            {badge}
          </p>

          <h2
            className="text-[34px] sm:text-[36px] font-bold text-white mt-3 mb-2 tracking-tight"
            style={{ fontFamily: "'Playfair Display', serif" }}
          >
            {heading}
          </h2>

          {/* Gold Divider with Diamond */}
          <div className="flex items-center justify-center space-x-2 my-3 max-w-[170px] mx-auto">
            <div className="flex-1 h-[1px] bg-[#c8a34e]" />
            <span className="text-[#c8a34e] text-xs">◆</span>
            <div className="flex-1 h-[1px] bg-[#c8a34e]" />
          </div>

          {/* Subtitle Message with EXACT font size 18px as requested */}
          <p
            className="text-[#e2cfab] italic mb-6 max-w-[320px] mx-auto leading-[1.6] whitespace-pre-line text-center"
            style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: "18px" }}
          >
            {subtitle}
          </p>
        </div>

        {/* 2 Double Gold Outline Cards (exact 334px width x 204px height, bg #0b4a3a) */}
        <div className="space-y-4 w-[334px] max-w-full mx-auto my-auto">
          {/* Card 1: Bank BCA */}
          <div className="w-[334px] max-w-full h-[204px] border-[1.5px] border-[#c8a34e] p-5 relative bg-[#0b4a3a] text-center flex flex-col justify-between items-center shadow-lg">
            <div className="absolute inset-[6px] border border-[#818146]/70 pointer-events-none" />
            <p
              className="text-[12px] font-semibold text-[#c8a34e] uppercase tracking-[0.25em]"
              style={{ fontFamily: "'Cinzel', serif" }}
            >
              {bank1Name}
            </p>
            <p
              className="text-[26px] sm:text-[28px] font-bold tracking-[0.08em] text-white my-0.5"
              style={{ fontFamily: "'Playfair Display', serif" }}
            >
              {bank1Acc}
            </p>
            <p
              className="text-[14px] text-[#e2cfab] font-serif"
              style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
            >
              {bank1Holder}
            </p>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleCopy(bank1Acc, "bank1");
              }}
              className="w-[198px] h-[48px] bg-[#c8a34e] hover:bg-[#d6aa57] text-[#072f25] font-bold text-xs tracking-[0.2em] shadow-md flex items-center justify-center space-x-1.5 uppercase select-none cursor-pointer transition-colors"
              style={{ fontFamily: "'Cinzel', serif" }}
            >
              <span>◆</span>
              <span>{copiedBank === "bank1" ? "TERSALIN!" : bank1ButtonText}</span>
              <span>◆</span>
            </button>
          </div>

          {/* Card 2: E-WALLET / DANA */}
          <div className="w-[334px] max-w-full h-[204px] border-[1.5px] border-[#c8a34e] p-5 relative bg-[#0b4a3a] text-center flex flex-col justify-between items-center shadow-lg">
            <div className="absolute inset-[6px] border border-[#818146]/70 pointer-events-none" />
            <p
              className="text-[12px] font-semibold text-[#c8a34e] uppercase tracking-[0.25em]"
              style={{ fontFamily: "'Cinzel', serif" }}
            >
              {bank2Name}
            </p>
            <p
              className="text-[26px] sm:text-[28px] font-bold tracking-[0.08em] text-white my-0.5"
              style={{ fontFamily: "'Playfair Display', serif" }}
            >
              {bank2Acc}
            </p>
            <p
              className="text-[14px] text-[#e2cfab] font-serif"
              style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
            >
              {bank2Holder}
            </p>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleCopy(bank2Acc, "bank2");
              }}
              className="w-[198px] h-[48px] bg-[#c8a34e] hover:bg-[#d6aa57] text-[#072f25] font-bold text-xs tracking-[0.2em] shadow-md flex items-center justify-center space-x-1.5 uppercase select-none cursor-pointer transition-colors"
              style={{ fontFamily: "'Cinzel', serif" }}
            >
              <span>◆</span>
              <span>{copiedBank === "bank2" ? "TERSALIN!" : bank2ButtonText}</span>
              <span>◆</span>
            </button>
          </div>
        </div>

        {/* Bottom Physical Gift Address */}
        <div className="pt-6 pb-6">
          <p
            className="text-[11px] tracking-[0.28em] uppercase text-[#c8a34e] font-semibold mb-1.5"
            style={{ fontFamily: "'Cinzel', serif" }}
          >
            {giftAddressTitle}
          </p>
          <p
            className="text-[14px] sm:text-[15px] text-[#e2cfab] max-w-[280px] mx-auto leading-relaxed"
            style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
          >
            {giftAddress}
          </p>
        </div>
      </div>
    </div>
  );
};

CraftEmeraldGiftSection.craft = {
  displayName: "Emerald Gift",
  rules: {
    canDrag: () => true,
    canDrop: () => true,
  },
  props: {
    badge: "HADIAH DIGITAL",
    heading: "Tanda Kasih",
    subtitle: "Doa restu Anda adalah hadiah terindah.\nNamun jika ingin berbagi tanda kasih, dapat melalui:",
    bank1Name: "BANK BCA",
    bank1Acc: "1234 5678 90",
    bank1Holder: "a.n. Angga Aldi Yunanda",
    bank1ButtonText: "SALIN NOMOR",
    bank2Name: "E-WALLET / DANA",
    bank2Acc: "0812 3456 7890",
    bank2Holder: "a.n. Shenina Syawalita",
    bank2ButtonText: "SALIN NOMOR",
    giftAddressTitle: "ALAMAT PENGIRIMAN KADO",
    giftAddress: "Jl. Contoh No. 7, Kota Bogor, Jawa Barat",
  },
};

// 34. Emerald Closing Section (Matches User Reference Image 1: 390x636 px)
export interface CraftEmeraldClosingProps {
  heading?: string;
  message?: string;
  monogram?: string;
  coupleNames?: string;
  eventDate?: string;
}

export const CraftEmeraldClosingSection: UserComponent<CraftEmeraldClosingProps> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.closing || props;
  const heading = data.heading ?? props.heading ?? "Terima Kasih";
  const message =
    data.message ??
    props.message ??
    "Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu.";
  const monogram = data.monogram ?? props.monogram ?? "A & S";
  const coupleNames = data.coupleNames ?? props.coupleNames ?? "ANGGA & SHENINA";
  const eventDate = data.eventDate ?? props.eventDate ?? "";

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-closing"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`min-h-[1018px] w-full max-w-[390px] mx-auto text-center transition-all cursor-pointer bg-[#0b4a3a] text-white relative overflow-hidden flex flex-col justify-between items-center px-4 py-12 ${
        selected ? "ring-2 ring-[#c59b4e] ring-offset-2 ring-offset-[#0b4a3a]" : "hover:outline hover:outline-dashed hover:outline-[#c59b4e]/50"
      }`}
      style={{ fontFamily: "'Playfair Display', 'Cinzel', Georgia, serif" }}
    >
      {/* Concentric Double Gold Borders (Inset 10px & 16px matching 390x1018 reference) */}
      <div className="absolute inset-[10px] border-[1.5px] border-[#c8a34e] pointer-events-none z-10" />
      <div className="absolute inset-[16px] border-[1px] border-[#c8a34e]/80 pointer-events-none z-10" />

      {/* 4 Art Deco Corner Motifs */}
      <div className="absolute top-[16px] left-[16px] z-20 pointer-events-none">
        <svg viewBox="0 0 60 60" className="w-12 h-12 text-[#c8a34e] stroke-current fill-none">
          <path d="M4 56 V4 H56" strokeWidth="1.5" strokeLinecap="square" />
          <path d="M10 50 V10 H50" strokeWidth="1.2" strokeLinecap="square" />
          <line x1="4" y1="4" x2="42" y2="42" strokeWidth="1.5" />
          <line x1="4" y1="4" x2="48" y2="24" strokeWidth="1.2" />
          <line x1="4" y1="4" x2="24" y2="48" strokeWidth="1.2" />
        </svg>
      </div>
      <div className="absolute top-[16px] right-[16px] z-20 scale-x-[-1] pointer-events-none">
        <svg viewBox="0 0 60 60" className="w-12 h-12 text-[#c8a34e] stroke-current fill-none">
          <path d="M4 56 V4 H56" strokeWidth="1.5" strokeLinecap="square" />
          <path d="M10 50 V10 H50" strokeWidth="1.2" strokeLinecap="square" />
          <line x1="4" y1="4" x2="42" y2="42" strokeWidth="1.5" />
          <line x1="4" y1="4" x2="48" y2="24" strokeWidth="1.2" />
          <line x1="4" y1="4" x2="24" y2="48" strokeWidth="1.2" />
        </svg>
      </div>
      <div className="absolute bottom-[16px] left-[16px] z-20 scale-y-[-1] pointer-events-none">
        <svg viewBox="0 0 60 60" className="w-12 h-12 text-[#c8a34e] stroke-current fill-none">
          <path d="M4 56 V4 H56" strokeWidth="1.5" strokeLinecap="square" />
          <path d="M10 50 V10 H50" strokeWidth="1.2" strokeLinecap="square" />
          <line x1="4" y1="4" x2="42" y2="42" strokeWidth="1.5" />
          <line x1="4" y1="4" x2="48" y2="24" strokeWidth="1.2" />
          <line x1="4" y1="4" x2="24" y2="48" strokeWidth="1.2" />
        </svg>
      </div>
      <div className="absolute bottom-[16px] right-[16px] z-20 scale-x-[-1] scale-y-[-1] pointer-events-none">
        <svg viewBox="0 0 60 60" className="w-12 h-12 text-[#c8a34e] stroke-current fill-none">
          <path d="M4 56 V4 H56" strokeWidth="1.5" strokeLinecap="square" />
          <path d="M10 50 V10 H50" strokeWidth="1.2" strokeLinecap="square" />
          <line x1="4" y1="4" x2="42" y2="42" strokeWidth="1.5" />
          <line x1="4" y1="4" x2="48" y2="24" strokeWidth="1.2" />
          <line x1="4" y1="4" x2="24" y2="48" strokeWidth="1.2" />
        </svg>
      </div>

      {/* Main Content Area */}
      <div className="relative z-20 w-full flex-1 flex flex-col items-center justify-center pt-24 pb-20 px-4">
        {/* Top Sunburst Fan */}
        <div className="flex justify-center mb-6">
          <svg viewBox="0 0 100 52" className="w-28 h-14 text-[#c8a34e] stroke-current fill-none">
            <line x1="4" y1="50" x2="96" y2="50" strokeWidth="1.5" />
            <path d="M10 50 A 40 40 0 0 1 90 50" strokeWidth="1.5" />
            <path d="M22 50 A 28 28 0 0 1 78 50" strokeWidth="1.2" />
            <path d="M34 50 A 16 16 0 0 1 66 50" strokeWidth="1.2" />
            <line x1="50" y1="50" x2="50" y2="10" strokeWidth="1.2" />
            <line x1="50" y1="50" x2="39.6" y2="11.4" strokeWidth="1.2" />
            <line x1="50" y1="50" x2="60.4" y2="11.4" strokeWidth="1.2" />
            <line x1="50" y1="50" x2="30.0" y2="15.4" strokeWidth="1.2" />
            <line x1="50" y1="50" x2="70.0" y2="15.4" strokeWidth="1.2" />
            <line x1="50" y1="50" x2="21.7" y2="21.7" strokeWidth="1.2" />
            <line x1="50" y1="50" x2="78.3" y2="21.7" strokeWidth="1.2" />
          </svg>
        </div>

        {/* Heading: Terima Kasih */}
        <h2
          className="text-4xl sm:text-[42px] font-bold text-white mb-4 tracking-tight"
          style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
        >
          {heading}
        </h2>

        {/* Gold Divider with Diamond */}
        <div className="flex items-center justify-center space-x-2 mb-8 w-full max-w-[170px] mx-auto">
          <div className="flex-1 h-[1px] bg-[#c8a34e]" />
          <span className="text-[#c8a34e] text-xs">◆</span>
          <div className="flex-1 h-[1px] bg-[#c8a34e]" />
        </div>

        {/* Body Message (No quotation marks, exact 4 lines) */}
        <p
          className="text-[15px] sm:text-[16px] text-[#e2cfab] italic mb-14 max-w-[310px] mx-auto leading-[1.8]"
          style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
        >
          {message}
        </p>

        {/* Monogram A & S (Italic serif, gold) */}
        <div
          className="text-6xl sm:text-[68px] text-[#c8a34e] mb-6 select-none leading-none"
          style={{
            fontFamily: "'Playfair Display', 'Cormorant Garamond', Georgia, serif",
            fontStyle: "italic",
            fontWeight: 600,
          }}
        >
          {monogram}
        </div>

        {/* Couple Names (White, uppercase, tracked) */}
        <p
          className="text-[12px] sm:text-[13px] tracking-[0.3em] uppercase text-white font-semibold"
          style={{ fontFamily: "'Cinzel', serif" }}
        >
          {coupleNames}
        </p>

        {/* Optional Date (Only if explicitly passed, defaults to empty for Emerald) */}
        {eventDate ? (
          <p
            className="text-[10px] tracking-[0.25em] uppercase text-[#c8a34e] font-semibold mt-2"
            style={{ fontFamily: "'Cinzel', serif" }}
          >
            {eventDate}
          </p>
        ) : null}
      </div>
    </div>
  );
};

CraftEmeraldClosingSection.craft = {
  displayName: "Emerald Closing",
  rules: {
    canDrag: () => true,
    canDrop: () => true,
  },
  props: {
    heading: "Terima Kasih",
    message: "Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu.",
    monogram: "A & S",
    coupleNames: "ANGGA & SHENINA",
    eventDate: "",
  },
};

export const CraftEmeraldCountdownSection = CraftEmeraldEventDetailsSection;

// ============================================================================
// 35. JAVANESE ELEGANT THEME (Craft Components)
// ============================================================================

// Javanese Root Container
export const CraftJavaneseContainer: UserComponent<{ children?: React.ReactNode; className?: string }> = ({
  children,
  className = "",
}) => {
  const {
    connectors: { connect, drag },
  } = useNode();

  return (
    <div
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`min-h-full w-full bg-[#243320] text-[#f8f5ec] relative font-sans ${className}`}
      style={{ fontFamily: "'Inter', sans-serif" }}
    >
      {children}
    </div>
  );
};

CraftJavaneseContainer.craft = {
  displayName: "Javanese Container",
  rules: {
    canDrop: () => true,
  },
};

// Javanese Cover Section (Matches Reference 1 & 2: 390 x 780 Ratio)
export interface CraftJavaneseCoverProps {
  theWeddingOf?: string;
  coupleTitle?: string;
  groomName?: string;
  brideName?: string;
  eventDate?: string;
  venue?: string;
  inviteeBadge?: string;
  inviteeName?: string;
  openButtonText?: string;
  bismillah?: string;
  heroImage?: string;
  patternWashImage?: string;
  skylineImage?: string;
}

export const CraftJavaneseCoverSection: UserComponent<CraftJavaneseCoverProps> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.cover || props;
  const theWeddingOf = data.theWeddingOf ?? props.theWeddingOf ?? "THE WEDDING OF";
  const coupleTitle = data.coupleTitle ?? props.coupleTitle ?? "Nara & Dimas";
  const eventDate = data.eventDate ?? props.eventDate ?? "SABTU, 20 MARET 2027";
  const venue = data.venue ?? props.venue ?? "Masjid Al-Ikhlas · Bandung";
  const inviteeBadge = data.inviteeBadge ?? props.inviteeBadge ?? "Kepada Yth. Bapak/Ibu/Saudara/i";
  const inviteeName = data.inviteeName ?? props.inviteeName ?? "Nama Tamu";
  const openButtonText = data.openButtonText ?? props.openButtonText ?? "BUKA UNDANGAN";
  const bismillah = data.bismillah ?? props.bismillah ?? "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ";
  const heroImage = data.heroImage ?? props.heroImage;
  const patternWashImage =
    data.patternWashImage ?? props.patternWashImage ?? "/templates/javanesse-elegant/pattern-wash.png";
  const skylineImage =
    data.skylineImage ?? props.skylineImage ?? "/templates/javanesse-elegant/skyline.png";

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-cover"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`relative min-h-[780px] w-full max-w-[390px] mx-auto flex flex-col justify-between items-center text-center px-4 pt-3 pb-0 bg-[#243320] text-[#f8f5ec] overflow-hidden transition-all cursor-pointer ${
        selected ? "ring-2 ring-[#c5a059] ring-offset-2 ring-offset-[#243320]" : "hover:outline hover:outline-dashed hover:outline-[#c5a059]/50"
      }`}
      style={{ fontFamily: "'Inter', sans-serif" }}
    >
      {/* Top Pattern Wash Asset (390 x 330 px) */}
      <div className="absolute top-0 left-0 w-full h-[330px] pointer-events-none select-none z-0 overflow-hidden">
        <img
          src={patternWashImage}
          alt="Islamic Pattern Wash"
          className="w-full h-full object-cover object-top block opacity-95"
        />
      </div>

      {/* Top Islamic Geometric Pattern Strip */}
      <div className="relative z-10 w-full opacity-90">
        <JavaneseTopBorder />
      </div>

      {/* Music Icon Indicator */}
      <div className="absolute top-4 right-4 z-20 w-8 h-8 rounded-full border border-[#b8913e] bg-[#1e2918]/60 flex items-center justify-center text-[#b8913e] text-[11px] pointer-events-none">
        ♪
      </div>

      {/* Header symbols & Basmalah */}
      <div className="flex flex-col items-center mt-1 z-10">
        <div className="flex items-center space-x-1.5 text-[#b8913e] mb-1 opacity-95">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="#b8913e" className="text-[#b8913e]">
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10c2.31 0 4.43-.79 6.13-2.12-5.46-.35-9.8-4.88-9.8-10.42 0-3.32 1.57-6.28 4-8.15C13.52 2.11 12.77 2 12 2z" />
          </svg>
          <svg width="15" height="15" viewBox="0 0 20 20" fill="#b8913e">
            <rect x="4" y="4" width="12" height="12" />
            <rect x="4" y="4" width="12" height="12" transform="rotate(45 10 10)" />
          </svg>
        </div>

        <p
          className="text-xl sm:text-2xl text-[#f8f4e8] tracking-normal mb-1 font-normal select-none"
          style={{ fontFamily: "'Amiri', serif" }}
        >
          {bismillah}
        </p>

        <p className="text-[10px] sm:text-[11px] tracking-[0.3em] uppercase text-[#b8913e] font-semibold">
          {theWeddingOf}
        </p>
      </div>

      {/* Pointed Dome Arch Photo Frame (210 x 260 px) */}
      <div className="relative my-2 z-10 w-[210px] h-[260px] flex items-center justify-center">
        {/* Double Gold Line SVG Outline */}
        <svg
          viewBox="0 0 210 260"
          className="absolute inset-0 w-full h-full pointer-events-none z-20"
          fill="none"
        >
          {/* Outer Border */}
          <path
            d="M 2 258 L 2 120 C 2 60 55 18 105 2 C 155 18 208 60 208 120 L 208 258 Z"
            stroke="#b8913e"
            strokeWidth="1.5"
          />
          {/* Inner Border */}
          <path
            d="M 7 253 L 7 122 C 7 65 57 23 105 7 C 153 23 203 65 203 122 L 203 253 Z"
            stroke="#b8913e"
            strokeWidth="1"
            strokeOpacity="0.75"
          />
        </svg>

        {/* Inside Content with Clipped Path */}
        <div
          className="relative w-full h-full overflow-hidden flex items-center justify-center z-10"
          style={{
            clipPath:
              "path('M 2 258 L 2 120 C 2 60 55 18 105 2 C 155 18 208 60 208 120 L 208 258 Z')",
          }}
        >
          {heroImage ? (
            <Image src={heroImage} alt="Foto Pasangan" fill sizes="(max-width: 768px) 100vw, 430px" priority className="object-cover" />
          ) : (
            <div
              className="w-full h-full flex flex-col items-center justify-center text-[#e4e9d3]/70 p-4"
              style={{
                background: "linear-gradient(180deg, #5b6b44 0%, #293825 100%)",
              }}
            >
              <svg viewBox="0 0 24 24" className="w-8 h-8 stroke-[#b8913e] fill-none opacity-80 mb-1" strokeWidth="1.5">
                <rect x="3" y="3" width="18" height="18" rx="2" />
                <circle cx="8.5" cy="8.5" r="1.5" />
                <polyline points="21 15 16 10 5 21" />
              </svg>
              <span
                className="text-xs text-[#e4e9d3] mt-1"
                style={{ fontFamily: "'Amiri', serif" }}
              >
                {coupleTitle}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Couple Names */}
      <div className="z-10 mt-1">
        <h1
          className="text-3xl sm:text-[38px] font-bold text-white tracking-wide leading-tight"
          style={{ fontFamily: "'Amiri', serif" }}
        >
          {coupleTitle.includes("&") ? (
            <>
              {coupleTitle.split("&")[0].trim()}{" "}
              <span className="text-[#b8913e] font-normal italic">&amp;</span>{" "}
              {coupleTitle.split("&")[1].trim()}
            </>
          ) : (
            coupleTitle
          )}
        </h1>

        <p className="text-xs sm:text-[12px] font-semibold tracking-[0.2em] text-[#b8913e] uppercase mt-1.5">
          {eventDate}
        </p>

        <p className="text-xs text-[#e4e9d3] mt-1">
          {venue}
        </p>
      </div>

      {/* Guest Badge (Capsule / Pill) */}
      <div className="z-10 mt-3 w-full max-w-[270px]">
        <div className="rounded-full py-2 px-5 border border-[#b8913e] bg-[#1e2918]/70 backdrop-blur-xs text-center shadow-xs">
          <p className="text-[10px] text-[#b8913e] font-medium">
            {inviteeBadge}
          </p>
          <p
            className="text-sm font-bold text-[#f8f5ec] mt-0.5"
            style={{ fontFamily: "'Amiri', serif" }}
          >
            {inviteeName}
          </p>
        </div>
      </div>

      {/* Button "BUKA UNDANGAN" */}
      <div className="z-10 mt-3 mb-2">
        <div className="rounded-full py-3 px-8 bg-[#b8913e] text-[#2f3b22] font-bold text-xs uppercase tracking-[0.2em] shadow-lg w-[210px] flex items-center justify-center">
          {openButtonText}
        </div>
      </div>

      {/* Mosque Skyline Asset at bottom (390 x 120 px) */}
      <div className="w-full mt-auto relative z-10 pointer-events-none select-none">
        <img
          src={skylineImage}
          alt="Skyline Masjid"
          className="w-full h-[120px] object-cover object-top block"
        />
      </div>
    </div>
  );
};

CraftJavaneseCoverSection.craft = {
  displayName: "Javanese Cover",
  rules: {
    canDrag: () => true,
    canDrop: () => true,
  },
  props: {
    theWeddingOf: "THE WEDDING OF",
    coupleTitle: "Nara & Dimas",
    eventDate: "SABTU, 20 MARET 2027",
    venue: "Masjid Al-Ikhlas · Bandung",
    inviteeBadge: "Kepada Yth. Bapak/Ibu/Saudara/i",
    inviteeName: "Nama Tamu",
    openButtonText: "BUKA UNDANGAN",
    bismillah: "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ",
  },
};

// Javanese Opening Section (Matches Reference 3: 390 x 521 Ratio)
export interface CraftJavaneseOpeningProps {
  bismillah?: string;
  salamTitle?: string;
  salamBody?: string;
  inviteeBadge?: string;
  inviteeName?: string;
  inviteeNote?: string;
}

export const CraftJavaneseOpeningSection: UserComponent<CraftJavaneseOpeningProps> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.opening || props;
  const bismillah = data.bismillah ?? props.bismillah ?? "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ";
  const salamTitle = data.salamTitle ?? props.salamTitle ?? "Assalamu'alaikum Warahmatullahi Wabarakatuh";
  const salamBody =
    data.salamBody ??
    props.salamBody ??
    "Dengan memohon rahmat dan ridha Allah SWT, kami mengundang Bapak/Ibu/Saudara/i untuk hadir dan memberikan doa restu pada pernikahan kami.";
  const inviteeBadge = data.inviteeBadge ?? props.inviteeBadge ?? "Kepada Yth. Bapak/Ibu/Saudara/i";
  const inviteeName = data.inviteeName ?? props.inviteeName ?? "Nama Tamu";
  const inviteeNote = data.inviteeNote ?? props.inviteeNote ?? "di tempat";

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-opening"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`relative min-h-[521px] w-full max-w-[390px] mx-auto flex flex-col justify-between items-center text-center px-4 pt-4 pb-8 bg-[#273422] text-[#f8f5ec] transition-all cursor-pointer ${
        selected ? "ring-2 ring-[#c5a059] ring-offset-2 ring-offset-[#273422]" : "hover:outline hover:outline-dashed hover:outline-[#c5a059]/50"
      }`}
      style={{ fontFamily: "'Inter', sans-serif" }}
    >
      <JavaneseTopBorder />

      <div className="w-full flex flex-col items-center my-auto">
        <p
          className="text-2xl sm:text-3xl text-[#c5a059] tracking-normal mb-1 font-normal select-none"
          style={{ fontFamily: "'Amiri', serif" }}
        >
          {bismillah}
        </p>

        <JavaneseStarDivider color="#c5a059" />

        <h2
          className="text-xl sm:text-[24px] font-bold text-[#c5a059] leading-snug mt-2 mb-2"
          style={{ fontFamily: "'Amiri', serif" }}
        >
          {salamTitle}
        </h2>

        <p className="text-xs sm:text-[13px] text-[#f8f5ec] leading-relaxed max-w-[310px] mx-auto text-center mt-2 mb-6 opacity-95">
          {salamBody}
        </p>

        {/* Large Oval Guest Card (Matches Reference 3) */}
        <div className="w-full max-w-[290px] rounded-[38px] bg-[#e4e9d3] px-7 py-5 text-center shadow-md border border-[#c5a059]/40">
          <p className="text-[11px] text-[#4a5843] font-medium">
            {inviteeBadge}
          </p>
          <p
            className="text-xl sm:text-2xl font-bold text-[#1d2719] mt-1"
            style={{ fontFamily: "'Amiri', serif" }}
          >
            {inviteeName}
          </p>
          <p className="text-xs text-[#4a5843] italic mt-1">
            {inviteeNote}
          </p>
        </div>
      </div>
    </div>
  );
};

CraftJavaneseOpeningSection.craft = {
  displayName: "Javanese Opening",
  rules: {
    canDrag: () => true,
    canDrop: () => true,
  },
  props: {
    bismillah: "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ",
    salamTitle: "Assalamu'alaikum Warahmatullahi Wabarakatuh",
    salamBody:
      "Dengan memohon rahmat dan ridha Allah SWT, kami mengundang Bapak/Ibu/Saudara/i untuk hadir dan memberikan doa restu pada pernikahan kami.",
    inviteeBadge: "Kepada Yth. Bapak/Ibu/Saudara/i",
    inviteeName: "Nama Tamu",
    inviteeNote: "di tempat",
  },
};

// Javanese Tentang Acara Section (Matches Reference: 390 x 514 Ratio)
export interface CraftJavaneseTentangAcaraProps {
  tagline?: string;
  title?: string;
  quote?: string;
  quoteSource?: string;
  badge1?: string;
  badge2?: string;
}

export const CraftJavaneseTentangAcaraSection: UserComponent<CraftJavaneseTentangAcaraProps> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.about || props;
  const tagline = data.tagline ?? props.tagline ?? "TENTANG ACARA";
  const title = data.title ?? props.title ?? "Pernikahan Nara & Dimas";
  const quote =
    data.quote ??
    props.quote ??
    "Dan di antara tanda-tanda (kebesaran)-Nya ialah Dia menciptakan pasangan-pasangan untukmu dari jenismu sendiri, agar kamu cenderung dan merasa tenteram kepadanya, dan Dia menjadikan di antara kamu rasa kasih dan sayang.";
  const quoteSource = data.quoteSource ?? props.quoteSource ?? "QS. Ar-Rum: 21";
  const badge1 = data.badge1 ?? props.badge1 ?? "Akad di masjid";
  const badge2 = data.badge2 ?? props.badge2 ?? "Dresscode: Sage & Ivory";

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-about"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`relative min-h-[514px] w-full max-w-[390px] mx-auto flex flex-col justify-between items-center text-center px-4 pt-8 pb-8 bg-[#dce3d2] text-[#1d2a1b] transition-all cursor-pointer ${
        selected ? "ring-2 ring-[#a6833b] ring-offset-2 ring-offset-[#dce3d2]" : "hover:outline hover:outline-dashed hover:outline-[#a6833b]/50"
      }`}
      style={{ fontFamily: "'Inter', sans-serif" }}
    >
      <div className="w-full flex flex-col items-center">
        {/* Tagline Small Caps (Font: Inter) */}
        <p className="text-[11px] tracking-[0.25em] font-bold uppercase text-[#a6833b] font-sans">
          {tagline}
        </p>

        {/* Heading (Font: Amiri) */}
        <h2
          className="text-2xl sm:text-[28px] font-bold text-[#1d2a1b] mt-1 mb-1 tracking-tight"
          style={{ fontFamily: "'Amiri', serif" }}
        >
          {title}
        </h2>

        {/* Star Divider in Gold */}
        <JavaneseStarDivider color="#a6833b" />

        {/* Quote Card (Matches Ref 4: Rounded-2xl White Card with Gold Border) */}
        <div className="w-full max-w-[335px] rounded-[22px] bg-white border border-[#c5a059] p-6 shadow-sm text-center mt-3 font-sans">
          <p
            className="text-xs sm:text-[13px] text-[#273422] leading-relaxed italic"
            style={{ fontFamily: "'Amiri', serif" }}
          >
            &ldquo;{quote}&rdquo;
          </p>
          <p className="text-[11px] font-bold tracking-wider uppercase text-[#a6833b] mt-4 font-sans">
            {quoteSource}
          </p>
        </div>

        {/* Two Pill Badges Side-by-Side (Matches Ref 4) */}
        <div className="flex items-center justify-center gap-3 mt-5 flex-wrap">
          {badge1 && (
            <div className="rounded-full px-4 py-2 border border-[#4a5843] bg-[#dce3d2] text-[#273422] text-xs font-medium font-sans">
              {badge1}
            </div>
          )}
          {badge2 && (
            <div className="rounded-full px-4 py-2 border border-[#4a5843] bg-[#dce3d2] text-[#273422] text-xs font-medium font-sans">
              {badge2}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

CraftJavaneseTentangAcaraSection.craft = {
  displayName: "Javanese Tentang Acara",
  rules: {
    canDrag: () => true,
    canDrop: () => true,
  },
  props: {
    tagline: "TENTANG ACARA",
    title: "Pernikahan Nara & Dimas",
    quote:
      "Dan di antara tanda-tanda (kebesaran)-Nya ialah Dia menciptakan pasangan-pasangan untukmu dari jenismu sendiri, agar kamu cenderung dan merasa tenteram kepadanya, dan Dia menjadikan di antara kamu rasa kasih dan sayang.",
    quoteSource: "QS. Ar-Rum: 21",
    badge1: "Akad di masjid",
    badge2: "Dresscode: Sage & Ivory",
  },
};

// Javanese About / Kisah Kami Section (Matches Reference 2: 390 x 451 Ratio)
export interface CraftJavaneseAboutProps {
  tagline?: string;
  heading?: string;
  storyBertemu?: string;
  storyDekat?: string;
  storyMelamar?: string;
}

export const CraftJavaneseAboutSection: UserComponent<CraftJavaneseAboutProps> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.story || props;
  const tagline = data.tagline ?? props.tagline ?? "PERJALANAN KAMI";
  const heading = data.heading ?? props.heading ?? "Kisah Kami";
  const storyBertemu =
    data.storyBertemu ??
    props.storyBertemu ??
    "Kami dipertemukan dalam sebuah kajian di kampus. Dari obrolan sederhana, tumbuh rasa saling percaya hingga kami memantapkan niat untuk menyempurnakan separuh agama.";
  const storyDekat =
    data.storyDekat ??
    props.storyDekat ??
    "Seiring berjalannya waktu dan restu kedua keluarga, kedekatan kami semakin bertumbuh dalam komitmen untuk saling melengkapi dan membimbing menuju ridha-Nya.";
  const storyMelamar =
    data.storyMelamar ??
    props.storyMelamar ??
    "Dengan memohon doa restu orang tua dan bimbingan Allah SWT, niat suci kami diikat dalam prosesi lamaran hangat yang menjadi awal langkah menuju pelaminan.";

  const [activeTab, setActiveTab] = useState<"bertemu" | "dekat" | "melamar">("bertemu");

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-story"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`relative min-h-[451px] w-full max-w-[390px] mx-auto flex flex-col justify-between items-center text-center px-4 py-8 bg-[#e4e9d3] text-[#1d2a1b] transition-all cursor-pointer ${
        selected ? "ring-2 ring-[#a6833b] ring-offset-2 ring-offset-[#e4e9d3]" : "hover:outline hover:outline-dashed hover:outline-[#a6833b]/50"
      }`}
      style={{ fontFamily: "'Inter', sans-serif" }}
    >
      <div className="w-full flex flex-col items-center">
        <p className="text-[11px] tracking-[0.25em] font-bold uppercase text-[#a6833b]">
          {tagline}
        </p>

        <h2
          className="text-3xl font-bold text-[#1d2a1b] mt-1 mb-1 tracking-tight"
          style={{ fontFamily: "'Amiri', serif" }}
        >
          {heading}
        </h2>

        <JavaneseStarDivider color="#a6833b" />

        {/* 3 Story Tabs (Matches Reference 2) */}
        <div className="flex items-center justify-center gap-2.5 my-3.5">
          <button
            type="button"
            onClick={() => setActiveTab("bertemu")}
            className={`rounded-full px-5 py-2 text-xs font-semibold transition-all cursor-pointer ${
              activeTab === "bertemu"
                ? "bg-[#2f3b22] text-[#e4e9d3] shadow-xs"
                : "bg-[#e4e9d3] border border-[#2f3b22] text-[#2f3b22]"
            }`}
          >
            Bertemu
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("dekat")}
            className={`rounded-full px-5 py-2 text-xs font-semibold transition-all cursor-pointer ${
              activeTab === "dekat"
                ? "bg-[#2f3b22] text-[#e4e9d3] shadow-xs"
                : "bg-[#e4e9d3] border border-[#2f3b22] text-[#2f3b22]"
            }`}
          >
            Dekat
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("melamar")}
            className={`rounded-full px-5 py-2 text-xs font-semibold transition-all cursor-pointer ${
              activeTab === "melamar"
                ? "bg-[#2f3b22] text-[#e4e9d3] shadow-xs"
                : "bg-[#e4e9d3] border border-[#2f3b22] text-[#2f3b22]"
            }`}
          >
            Melamar
          </button>
        </div>

        {/* Story Box Card (Matches Reference 2: Rounded-2xl White Card with Gold Border) */}
        <div className="w-full max-w-[342px] rounded-[24px] bg-white border border-[#b8913e] p-6 shadow-sm text-center">
          <p
            className="text-xs sm:text-[13px] text-[#273422] leading-relaxed italic"
            style={{ fontFamily: "'Amiri', serif" }}
          >
            {activeTab === "bertemu"
              ? storyBertemu
              : activeTab === "dekat"
              ? storyDekat
              : storyMelamar}
          </p>
        </div>
      </div>
    </div>
  );
};

CraftJavaneseAboutSection.craft = {
  displayName: "Javanese About",
  rules: {
    canDrag: () => true,
    canDrop: () => true,
  },
  props: {
    tagline: "PERJALANAN KAMI",
    heading: "Kisah Kami",
    storyBertemu:
      "Kami dipertemukan dalam sebuah kajian di kampus. Dari obrolan sederhana, tumbuh rasa saling percaya hingga kami memantapkan niat untuk menyempurnakan separuh agama.",
    storyDekat:
      "Seiring berjalannya waktu dan restu kedua keluarga, kedekatan kami semakin bertumbuh dalam komitmen untuk saling melengkapi dan membimbing menuju ridha-Nya.",
    storyMelamar:
      "Dengan memohon doa restu orang tua dan bimbingan Allah SWT, niat suci kami diikat dalam prosesi lamaran hangat yang menjadi awal langkah menuju pelaminan.",
  },
};

export const CraftJavaneseStorySection = CraftJavaneseAboutSection;

// Javanese Couple / Mempelai Section (Matches Reference 1: Light Cream Background, Ratio ~1050px)
export interface CraftJavaneseCoupleProps {
  tagline?: string;
  title?: string;
  brideFullName?: string;
  brideParents?: string;
  brideImage?: string;
  groomFullName?: string;
  groomParents?: string;
  groomImage?: string;
}

export const CraftJavaneseCoupleSection: UserComponent<CraftJavaneseCoupleProps> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.couple || props;
  const tagline = data.tagline ?? props.tagline ?? "MEMPELAI";
  const title = data.title ?? props.title ?? "Kedua Mempelai";
  const brideFullName = data.brideFullName ?? props.brideFullName ?? "Nara Ayu Pramesti";
  const brideParents =
    data.brideParents ??
    props.brideParents ??
    "Putri kedua Bapak Hartono\n& Ibu Wulandari";
  const brideImage = data.brideImage ?? props.brideImage;
  const groomFullName = data.groomFullName ?? props.groomFullName ?? "Dimas Adi Pratama";
  const groomParents =
    data.groomParents ??
    props.groomParents ??
    "Putra pertama Bapak Slamet Widodo\n& Ibu Sri Rahayu";
  const groomImage = data.groomImage ?? props.groomImage;

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-couple"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`relative min-h-[1136px] w-full max-w-[390px] mx-auto flex flex-col justify-between items-center text-center px-4 py-12 bg-[#f8f4e8] text-[#1d2a1b] transition-all cursor-pointer ${
        selected ? "ring-2 ring-[#a6833b] ring-offset-2 ring-offset-[#f8f4e8]" : "hover:outline hover:outline-dashed hover:outline-[#a6833b]/50"
      }`}
      style={{ fontFamily: "'Inter', sans-serif" }}
    >
      <div className="w-full flex flex-col items-center">
        <p className="text-[11px] tracking-[0.25em] uppercase text-[#a6833b] font-bold">
          {tagline}
        </p>
        <h2
          className="text-3xl font-bold text-[#1d2a1b] mt-1 mb-1 tracking-tight"
          style={{ fontFamily: "'Amiri', serif" }}
        >
          {title}
        </h2>
        <JavaneseStarDivider color="#a6833b" />

        {/* Mempelai Wanita (Nara) */}
        <div className="flex flex-col items-center mt-4">
          <JavanesePointedArchFrame width={196} height={290}>
            {brideImage ? (
              <Image src={brideImage} alt={brideFullName} fill sizes="(max-width: 768px) 100vw, 430px" className="object-cover" />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center text-[#c5a059]">
                <svg viewBox="0 0 24 24" className="w-7 h-7 stroke-current fill-none opacity-60" strokeWidth="1.5">
                  <rect x="3" y="3" width="18" height="18" rx="2" />
                  <circle cx="8.5" cy="8.5" r="1.5" />
                  <polyline points="21 15 16 10 5 21" />
                </svg>
              </div>
            )}
          </JavanesePointedArchFrame>

          <h3
            className="text-2xl font-bold text-[#1d2a1b] mt-3.5"
            style={{ fontFamily: "'Amiri', serif" }}
          >
            {brideFullName}
          </h3>
          <div className="text-xs text-[#55664d] mt-1.5 leading-relaxed">
            {brideParents.split("\n").map((line: string, idx: number) => (
              <p key={idx}>{line}</p>
            ))}
          </div>
        </div>

        {/* Ampersand Divider */}
        <div className="my-4 select-none">
          <span
            className="text-3xl text-[#b8913e] italic font-normal inline-block"
            style={{ fontFamily: "'Amiri', serif" }}
          >
            &amp;
          </span>
        </div>

        {/* Mempelai Pria (Dimas) */}
        <div className="flex flex-col items-center">
          <JavanesePointedArchFrame width={196} height={290}>
            {groomImage ? (
              <Image src={groomImage} alt={groomFullName} fill sizes="(max-width: 768px) 100vw, 430px" className="object-cover" />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center text-[#c5a059]">
                <svg viewBox="0 0 24 24" className="w-7 h-7 stroke-current fill-none opacity-60" strokeWidth="1.5">
                  <rect x="3" y="3" width="18" height="18" rx="2" />
                  <circle cx="8.5" cy="8.5" r="1.5" />
                  <polyline points="21 15 16 10 5 21" />
                </svg>
              </div>
            )}
          </JavanesePointedArchFrame>

          <h3
            className="text-2xl font-bold text-[#1d2a1b] mt-3.5"
            style={{ fontFamily: "'Amiri', serif" }}
          >
            {groomFullName}
          </h3>
          <div className="text-xs text-[#55664d] mt-1.5 leading-relaxed">
            {groomParents.split("\n").map((line: string, idx: number) => (
              <p key={idx}>{line}</p>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

CraftJavaneseCoupleSection.craft = {
  displayName: "Javanese Couple",
  rules: {
    canDrag: () => true,
    canDrop: () => true,
  },
  props: {
    tagline: "MEMPELAI",
    title: "Kedua Mempelai",
    brideFullName: "Nara Ayu Pramesti",
    brideParents: "Putri kedua Bapak Hartono\n& Ibu Wulandari",
    groomFullName: "Dimas Adi Pratama",
    groomParents: "Putra pertama Bapak Slamet Widodo\n& Ibu Sri Rahayu",
  },
};

// Javanese Event Details Section (Matches Reference 3: 390 x 801 Ratio)
export interface CraftJavaneseEventDetailsProps {
  tagline?: string;
  title?: string;
  akadTitle?: string;
  akadDate?: string;
  akadTime?: string;
  akadVenue?: string;
  akadAddress?: string;
  resepsiTitle?: string;
  resepsiDate?: string;
  resepsiTime?: string;
  resepsiVenue?: string;
  resepsiAddress?: string;
}

export const CraftJavaneseEventDetailsSection: UserComponent<CraftJavaneseEventDetailsProps> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.eventDetails || props;
  const tagline = data.tagline ?? props.tagline ?? "DETAIL ACARA";
  const title = data.title ?? props.title ?? "Waktu & Tempat";
  const akadTitle = data.akadTitle ?? props.akadTitle ?? "Akad Nikah";
  const akadDate = data.akadDate ?? props.akadDate ?? "SABTU, 20 MARET 2027";
  const akadTime = data.akadTime ?? props.akadTime ?? "08.00 – 10.00 WIB";
  const akadVenue = data.akadVenue ?? props.akadVenue ?? "Masjid Al-Ikhlas";
  const akadAddress = data.akadAddress ?? props.akadAddress ?? "Jl. Cendana No. 5, Bandung";

  const resepsiTitle = data.resepsiTitle ?? props.resepsiTitle ?? "Resepsi";
  const resepsiDate = data.resepsiDate ?? props.resepsiDate ?? "SABTU, 20 MARET 2027";
  const resepsiTime = data.resepsiTime ?? props.resepsiTime ?? "11.00 – 14.00 WIB";
  const resepsiVenue = data.resepsiVenue ?? props.resepsiVenue ?? "Gedung Serbaguna Al-Hidayah";
  const resepsiAddress = data.resepsiAddress ?? props.resepsiAddress ?? "Jl. Cendana No. 9, Bandung";

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-event"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`relative min-h-[801px] w-full max-w-[390px] mx-auto flex flex-col justify-between items-center text-center px-4 py-10 bg-[#2f3b22] text-[#f8f5ec] transition-all cursor-pointer ${
        selected ? "ring-2 ring-[#c5a059] ring-offset-2 ring-offset-[#2f3b22]" : "hover:outline hover:outline-dashed hover:outline-[#c5a059]/50"
      }`}
      style={{ fontFamily: "'Inter', sans-serif" }}
    >
      <div className="w-full flex flex-col items-center">
        <p className="text-[11px] tracking-[0.25em] uppercase text-[#c5a059] font-bold">
          {tagline}
        </p>
        <h2
          className="text-3xl font-bold text-[#f8f5ec] mt-1 mb-1 tracking-tight"
          style={{ fontFamily: "'Amiri', serif" }}
        >
          {title}
        </h2>
        <JavaneseStarDivider color="#c5a059" />

        <div className="w-full max-w-[342px] space-y-4 mt-3">
          {/* Card 1: Akad Nikah (Matches Reference 3) */}
          <div className="bg-[#5b6b3a] border border-[#b8913e] rounded-[24px] p-6 text-center shadow-md">
            <h3
              className="text-2xl font-bold text-[#e0c27d]"
              style={{ fontFamily: "'Amiri', serif" }}
            >
              {akadTitle}
            </h3>
            <p className="text-xs font-bold text-white tracking-[0.15em] uppercase mt-2.5">
              {akadDate}
            </p>
            <p className="text-xs text-[#e4e9d3] mt-1">{akadTime}</p>
            <p className="text-xs text-[#e4e9d3] mt-2.5 font-medium">{akadVenue}</p>
            <p className="text-xs text-[#d4dcc9] italic mt-0.5">{akadAddress}</p>

            <div className="flex items-center justify-center gap-2.5 mt-5">
              <div className="rounded-full py-2.5 px-6 bg-[#b8913e] text-[#1e2918] font-bold text-xs shadow-xs">
                Buka Peta
              </div>
              <div className="rounded-full py-2.5 px-5 bg-transparent border border-[#b8913e] text-[#e4e9d3] font-bold text-xs">
                Simpan Kalender
              </div>
            </div>
          </div>

          {/* Card 2: Resepsi (Matches Reference 3) */}
          <div className="bg-[#5b6b3a] border border-[#b8913e] rounded-[24px] p-6 text-center shadow-md">
            <h3
              className="text-2xl font-bold text-[#e0c27d]"
              style={{ fontFamily: "'Amiri', serif" }}
            >
              {resepsiTitle}
            </h3>
            <p className="text-xs font-bold text-white tracking-[0.15em] uppercase mt-2.5">
              {resepsiDate}
            </p>
            <p className="text-xs text-[#e4e9d3] mt-1">{resepsiTime}</p>
            <p className="text-xs text-[#e4e9d3] mt-2.5 font-medium">{resepsiVenue}</p>
            <p className="text-xs text-[#d4dcc9] italic mt-0.5">{resepsiAddress}</p>

            <div className="flex items-center justify-center gap-2.5 mt-5">
              <div className="rounded-full py-2.5 px-6 bg-[#b8913e] text-[#1e2918] font-bold text-xs shadow-xs">
                Buka Peta
              </div>
              <div className="rounded-full py-2.5 px-5 bg-transparent border border-[#b8913e] text-[#e4e9d3] font-bold text-xs">
                Simpan Kalender
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

CraftJavaneseEventDetailsSection.craft = {
  displayName: "Javanese Event Details",
  rules: {
    canDrag: () => true,
    canDrop: () => true,
  },
  props: {
    tagline: "DETAIL ACARA",
    title: "Waktu & Tempat",
    akadTitle: "Akad Nikah",
    akadDate: "SABTU, 20 MARET 2027",
    akadTime: "08.00 – 10.00 WIB",
    akadVenue: "Masjid Al-Ikhlas",
    akadAddress: "Jl. Cendana No. 5, Bandung",
    resepsiTitle: "Resepsi",
    resepsiDate: "SABTU, 20 MARET 2027",
    resepsiTime: "11.00 – 14.00 WIB",
    resepsiVenue: "Gedung Serbaguna Al-Hidayah",
    resepsiAddress: "Jl. Cendana No. 9, Bandung",
  },
};

// Javanese Location Section (Matches Reference: 390 x 645 Ratio)
export interface CraftJavaneseLocationProps {
  tagline?: string;
  title?: string;
  venueName?: string;
  address?: string;
  mapsUrl?: string;
}

export const CraftJavaneseLocationSection: UserComponent<CraftJavaneseLocationProps> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.location || props;
  const tagline = data.tagline ?? props.tagline ?? "LOKASI ACARA";
  const title = data.title ?? props.title ?? "Peta Lokasi";
  const venueName = data.venueName ?? props.venueName ?? "Masjid Al-Ikhlas";
  const address = data.address ?? props.address ?? "Jl. Cendana No. 5, Bandung 40111";
  const mapsUrl = data.mapsUrl ?? props.mapsUrl ?? "https://maps.google.com";

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-location"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`relative min-h-[645px] w-full max-w-[390px] mx-auto flex flex-col justify-between items-center text-center px-4 py-10 bg-[#2f3b22] text-[#f8f5ec] transition-all cursor-pointer ${
        selected ? "ring-2 ring-[#b8913e] ring-offset-2 ring-offset-[#2f3b22]" : "hover:outline hover:outline-dashed hover:outline-[#b8913e]/50"
      }`}
      style={{ fontFamily: "'Inter', sans-serif" }}
    >
      <div className="w-full flex flex-col items-center">
        <p className="text-[11px] tracking-[0.25em] uppercase text-[#b8913e] font-bold">
          {tagline}
        </p>
        <h2
          className="text-3xl font-bold text-[#f8f4e8] mt-1 mb-1 tracking-tight"
          style={{ fontFamily: "'Amiri', serif" }}
        >
          {title}
        </h2>
        <JavaneseStarDivider color="#b8913e" />

        {/* Venue & Address */}
        <div className="mt-2 mb-3 text-center">
          <h3
            className="text-lg font-bold text-[#f8f4e8]"
            style={{ fontFamily: "'Amiri', serif" }}
          >
            {venueName}
          </h3>
          <p className="text-xs text-[#e4e9d3] mt-1 max-w-[280px] mx-auto leading-relaxed">
            {address}
          </p>
        </div>

        {/* Stylized Map Card (Matches Exact Reference) */}
        <div className="w-full max-w-[342px] h-[240px] rounded-2xl overflow-hidden border border-[#b8913e] relative shadow-md bg-[#e7e9d6] my-2 select-none">
          <svg
            viewBox="0 0 342 240"
            className="w-full h-full"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <rect width="342" height="240" fill="#e7e9d6" />
            <rect x="215" y="40" width="90" height="60" rx="16" fill="#ccd6ac" />
            <path
              d="M 0 165 C 80 165, 120 148, 180 148 C 240 148, 280 138, 342 138 L 342 172 C 280 172, 240 182, 180 182 C 120 182, 80 198, 0 198 Z"
              fill="#b4cbdb"
            />
            <line x1="60" y1="0" x2="72" y2="240" stroke="#ffffff" strokeWidth="6" strokeLinecap="round" />
            <line x1="245" y1="0" x2="260" y2="240" stroke="#ffffff" strokeWidth="8" strokeLinecap="round" />
            <line x1="0" y1="65" x2="210" y2="52" stroke="#ffffff" strokeWidth="8" strokeLinecap="round" />
            <line x1="0" y1="130" x2="342" y2="108" stroke="#ffffff" strokeWidth="10" strokeLinecap="round" />
            <line x1="185" y1="130" x2="315" y2="190" stroke="#ffffff" strokeWidth="8" strokeLinecap="round" />
            <line x1="120" y1="0" x2="158" y2="240" stroke="#ffffff" strokeWidth="14" strokeLinecap="round" />
            <ellipse cx="145" cy="142" rx="10" ry="4" fill="#000000" fillOpacity="0.2" />
            <g transform="translate(145, 115)">
              <path
                d="M 0 -38 C -14 -38, -25 -27, -25 -13 C -25 5, 0 25, 0 25 C 0 25, 25 5, 25 -13 C 25 -27, 14 -38, 0 -38 Z"
                fill="#b8913e"
                stroke="#2f3b22"
                strokeWidth="1.5"
              />
              <circle cx="0" cy="-13" r="5.5" fill="#2f3b22" />
            </g>
            <g transform="translate(175, 92)">
              <rect x="0" y="0" width="94" height="26" rx="13" fill="#ffffff" stroke="#b8913e" strokeWidth="1" />
              <text
                x="47"
                y="17"
                fill="#2f3b22"
                fontSize="10"
                fontWeight="600"
                textAnchor="middle"
                fontFamily="'Inter', sans-serif"
              >
                {venueName}
              </text>
            </g>
          </svg>
        </div>

        {/* Action Buttons */}
        <div className="w-full flex flex-col items-center mt-3 space-y-2.5">
          <div className="w-full max-w-[300px] h-[46px] rounded-full bg-[#b8913e] text-[#2f3b22] font-semibold text-xs flex items-center justify-center shadow-md">
            Buka di Google Maps
          </div>
          <div className="w-full max-w-[300px] h-[46px] rounded-full bg-transparent border border-[#b8913e] text-[#e3cb8b] font-semibold text-xs flex items-center justify-center">
            Salin Alamat
          </div>
        </div>
      </div>
    </div>
  );
};

CraftJavaneseLocationSection.craft = {
  displayName: "Javanese Location",
  rules: {
    canDrag: () => true,
    canDrop: () => true,
  },
  props: {
    tagline: "LOKASI ACARA",
    title: "Peta Lokasi",
    venueName: "Masjid Al-Ikhlas",
    address: "Jl. Cendana No. 5, Bandung 40111",
    mapsUrl: "https://maps.google.com",
  },
};

// Javanese RSVP Section (Matches Reference: 390 x 530 Ratio)
export interface CraftJavaneseRsvpProps {
  tagline?: string;
  title?: string;
  deadline?: string;
}

export const CraftJavaneseRsvpSection: UserComponent<CraftJavaneseRsvpProps> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.rsvp || props;
  const tagline = data.tagline ?? props.tagline ?? "KONFIRMASI";
  const title = data.title ?? props.title ?? "Konfirmasi Kehadiran";
  const deadline = data.deadline ?? data.deadlineText ?? props.deadline ?? "Mohon konfirmasi sebelum 10 Maret 2027";

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-rsvp"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`relative min-h-[530px] w-full max-w-[390px] mx-auto flex flex-col justify-between items-center text-center px-4 py-8 bg-[#e4e9d3] text-[#1d2a1b] transition-all cursor-pointer ${
        selected ? "ring-2 ring-[#b8913e] ring-offset-2 ring-offset-[#e4e9d3]" : "hover:outline hover:outline-dashed hover:outline-[#b8913e]/50"
      }`}
      style={{ fontFamily: "'Inter', sans-serif" }}
    >
      <div className="w-full flex flex-col items-center">
        <p className="text-[11px] tracking-[0.25em] uppercase text-[#a6833b] font-bold">
          {tagline}
        </p>
        <h2
          className="text-3xl font-bold text-[#2f3b22] mt-1 mb-1 tracking-tight"
          style={{ fontFamily: "'Amiri', serif" }}
        >
          {title}
        </h2>
        <p
          className="text-[13px] text-[#55664d] italic mt-2 mb-4"
          style={{ fontFamily: "'Amiri', serif" }}
        >
          {deadline}
        </p>

        {/* Form Card (White with gold border) */}
        <div className="w-full max-w-[342px] rounded-[24px] bg-white border border-[#b8913e] p-6 shadow-sm select-none">
          <div className="text-center">
            <label className="text-[11px] font-bold tracking-[0.2em] text-[#2f3b22] uppercase block mb-2">
              NAMA
            </label>
            <div className="w-full rounded-2xl border border-[#55664d]/60 px-4 py-2.5 text-center text-xs text-[#889980] bg-white">
              Nama lengkap
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 mt-4">
            <div className="py-2.5 rounded-full text-xs font-semibold bg-[#b8913e] text-[#2f3b22] flex items-center justify-center shadow-xs">
              Hadir
            </div>
            <div className="py-2.5 rounded-full text-xs font-semibold bg-white border border-[#55664d] text-[#2f3b22] flex items-center justify-center">
              Tidak Hadir
            </div>
          </div>

          <div className="text-center mt-4">
            <label className="text-[11px] font-bold tracking-[0.2em] text-[#2f3b22] uppercase block mb-2">
              JUMLAH TAMU
            </label>
            <div className="flex items-center justify-center space-x-4">
              <div className="w-8 h-8 rounded-full border border-[#55664d] flex items-center justify-center text-sm text-[#2f3b22]">
                −
              </div>
              <span
                className="text-2xl font-bold italic text-[#2f3b22] w-8 text-center"
                style={{ fontFamily: "'Amiri', serif" }}
              >
                2
              </span>
              <div className="w-8 h-8 rounded-full border border-[#55664d] flex items-center justify-center text-sm text-[#2f3b22]">
                +
              </div>
            </div>
          </div>

          <div className="w-full h-[46px] rounded-full bg-[#b8913e] text-[#2f3b22] font-semibold text-xs flex items-center justify-center shadow-md mt-5">
            Kirim Konfirmasi
          </div>
        </div>
      </div>
    </div>
  );
};

CraftJavaneseRsvpSection.craft = {
  displayName: "Javanese RSVP",
  rules: {
    canDrag: () => true,
    canDrop: () => true,
  },
  props: {
    tagline: "KONFIRMASI",
    title: "Konfirmasi Kehadiran",
    deadline: "Mohon konfirmasi sebelum 10 Maret 2027",
  },
};

// Javanese Voice Note / Pesan Personal Section (Matches Reference: 390 x 744 Ratio)
export interface CraftJavaneseVoiceNoteProps {
  tagline?: string;
  title?: string;
  desc?: string;
}

export const CraftJavaneseVoiceNoteSection: UserComponent<CraftJavaneseVoiceNoteProps> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.voiceNote || props;
  const tagline = data.tagline ?? props.tagline ?? "FITUR TAMBAHAN";
  const title = data.title ?? props.title ?? "Pesan Personal";
  const desc = data.desc ?? props.desc ?? "Tinggalkan ucapan dalam rekaman suara atau video singkat, maksimal 10 detik.";

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-voice-note"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`relative min-h-[744px] w-full max-w-[390px] mx-auto flex flex-col justify-between items-center text-center px-4 py-10 bg-[#2f3b22] text-[#f8f5ec] transition-all cursor-pointer ${
        selected ? "ring-2 ring-[#b8913e] ring-offset-2 ring-offset-[#2f3b22]" : "hover:outline hover:outline-dashed hover:outline-[#b8913e]/50"
      }`}
      style={{ fontFamily: "'Inter', sans-serif" }}
    >
      <div className="w-full flex flex-col items-center">
        <p className="text-[11px] tracking-[0.25em] uppercase text-[#b8913e] font-bold">
          {tagline}
        </p>
        <h2
          className="text-3xl font-bold text-[#f8f4e8] mt-1 mb-1 tracking-tight"
          style={{ fontFamily: "'Amiri', serif" }}
        >
          {title}
        </h2>
        <JavaneseStarDivider color="#b8913e" />

        <p className="text-xs text-[#e4e9d3] max-w-[280px] mx-auto text-center leading-relaxed mt-1">
          {desc}
        </p>

        <div className="inline-block mt-3 px-4 py-1 rounded-full border border-[#957b37] bg-[#232d19] text-[11px] font-semibold text-[#b8913e] select-none">
          Terbuka setelah RSVP dikirim
        </div>

        {/* Card */}
        <div className="w-full max-w-[342px] min-h-[460px] rounded-[24px] bg-[#566638] border border-[#957b37] p-6 flex flex-col items-center justify-between text-center relative shadow-lg mt-4 select-none">
          <div className="w-[220px] h-[38px] rounded-full border border-[#957b37] bg-transparent p-0.5 flex items-center">
            <div className="w-[110px] h-full rounded-full bg-[#b8913e] text-[#2f3b22] font-semibold text-xs flex items-center justify-center">
              Suara
            </div>
            <div className="flex-1 h-full rounded-full bg-transparent text-[#e3cb8b] font-semibold text-xs flex items-center justify-center">
              Video
            </div>
          </div>

          <div className="my-5 flex flex-col items-center">
            <div className="w-24 h-24 rounded-full border-2 border-[#b8913e] flex items-center justify-center bg-[#5b6b3a]/50 shadow-inner">
              <svg className="w-8 h-8 text-[#b8913e] fill-current" viewBox="0 0 24 24">
                <path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3z" />
                <path d="M17 11c0 2.76-2.24 5-5 5s-5-2.24-5-5H5c0 3.53 2.61 6.43 6 6.92V21h2v-3.08c3.39-.49 6-3.39 6-6.92h-2z" />
              </svg>
            </div>

            <div
              className="text-4xl font-bold text-white tracking-widest mt-4"
              style={{ fontFamily: "'Amiri', serif" }}
            >
              00:10
            </div>

            <div className="flex items-center justify-center space-x-1.5 mt-4">
              {Array.from({ length: 18 }).map((_, i) => (
                <span key={i} className="w-1 h-1 rounded-full bg-[#b8913e]" />
              ))}
            </div>
          </div>

          <div className="text-center">
            <p className="text-xs text-[#f8f5ec]">
              Ketuk untuk mulai merekam.
            </p>
            <p className="text-xs text-[#e4e9d3]/80 mt-0.5">
              Browser akan meminta izin mikrofon.
            </p>
            <p
              className="text-xs italic text-[#e3cb8b] underline mt-3"
              style={{ fontFamily: "'Amiri', serif" }}
            >
              Lebih suka mengetik? Tulis pesan
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

CraftJavaneseVoiceNoteSection.craft = {
  displayName: "Javanese Voice Note",
  rules: {
    canDrag: () => true,
    canDrop: () => true,
  },
  props: {
    tagline: "FITUR TAMBAHAN",
    title: "Pesan Personal",
    desc: "Tinggalkan ucapan dalam rekaman suara atau video singkat, maksimal 10 detik.",
  },
};

// Javanese Wishes / Doa & Ucapan Section
export interface CraftJavaneseWishesProps {
  tagline?: string;
  title?: string;
  introText?: string;
}

export const CraftJavaneseWishesSection: UserComponent<CraftJavaneseWishesProps> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.wishes || props;
  const tagline = data.tagline ?? props.tagline ?? "BUKU TAMU";
  const title = data.title ?? props.title ?? "Ucapan & Doa";

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-wishes"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`relative min-h-[696px] w-full max-w-[390px] mx-auto flex flex-col items-center text-center px-4 pt-12 pb-10 bg-[#f8f4e8] text-[#2f3b22] transition-all cursor-pointer ${
        selected ? "ring-2 ring-[#b8913e] ring-offset-2 ring-offset-[#f8f4e8]" : "hover:outline hover:outline-dashed hover:outline-[#b8913e]/50"
      }`}
      style={{ fontFamily: "'Inter', sans-serif" }}
    >
      <div className="w-full flex flex-col items-center">
        {/* Small Caps Tagline */}
        <p className="text-[11px] tracking-[0.25em] uppercase text-[#b8913e] font-bold font-sans">
          {tagline}
        </p>

        {/* Heading */}
        <h2
          className="text-3xl sm:text-[34px] font-bold text-[#2f3b22] mt-1 mb-2 tracking-tight"
          style={{ fontFamily: "'Amiri', serif" }}
        >
          {title}
        </h2>

        <JavaneseStarDivider color="#b8913e" />

        {/* Wishes Form Card (Sage Green Background #e4e9d3) */}
        <div className="w-full max-w-[340px] bg-[#e4e9d3] rounded-[24px] p-5 text-left space-y-4 shadow-xs font-sans mt-5">
          <div>
            <label className="text-[10px] font-bold tracking-widest text-[#2f3b22] uppercase block mb-1.5">
              NAMA
            </label>
            <input
              type="text"
              disabled
              placeholder="Nama"
              className="w-full rounded-[14px] bg-white border border-[#bfc8a5] px-4 py-2.5 text-xs text-[#2f3b22] placeholder:text-[#888888]"
            />
          </div>

          <div>
            <label className="text-[10px] font-bold tracking-widest text-[#2f3b22] uppercase block mb-1.5">
              UCAPAN
            </label>
            <textarea
              disabled
              rows={3}
              placeholder="Tulis ucapan untuk kedua mempelai"
              className="w-full rounded-[14px] bg-white border border-[#bfc8a5] px-4 py-2.5 text-xs text-[#2f3b22] placeholder:text-[#888888] resize-none"
            />
          </div>

          <div className="w-full rounded-full bg-[#b8913e] text-[#2f3b22] py-3 text-xs font-semibold tracking-wide uppercase shadow-xs text-center">
            Kirim Ucapan
          </div>
        </div>

        {/* List of Wishes (Vertical Gold Line Accent) */}
        <div className="w-full max-w-[340px] mt-6 space-y-4 text-left font-sans">
          <div className="border-l-2 border-[#b8913e] pl-3 py-0.5 text-left">
            <h4
              className="text-sm font-bold text-[#2f3b22] leading-tight"
              style={{ fontFamily: "'Amiri', serif" }}
            >
              Bu Retno
            </h4>
            <p className="text-xs text-[#5b6b3a] mt-0.5 leading-relaxed font-sans">
              Barakallahu lakuma wa baraka &apos;alaikuma wa jama&apos;a bainakuma fii khair.
            </p>
          </div>
          <div className="border-l-2 border-[#b8913e] pl-3 py-0.5 text-left">
            <h4
              className="text-sm font-bold text-[#2f3b22] leading-tight"
              style={{ fontFamily: "'Amiri', serif" }}
            >
              Mas Dimas
            </h4>
            <p className="text-xs text-[#5b6b3a] mt-0.5 leading-relaxed font-sans">
              Semoga sakinah, mawaddah, warahmah selalu ya!
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

CraftJavaneseWishesSection.craft = {
  displayName: "Javanese Wishes",
  rules: {
    canDrag: () => true,
    canDrop: () => true,
  },
  props: {
    tagline: "BUKU TAMU",
    title: "Ucapan & Doa",
  },
};

// Javanese Digital Gift / Kirim Hadiah Section
export interface CraftJavaneseGiftProps {
  tagline?: string;
  title?: string;
  introText?: string;
  bankName?: string;
  accountHolder?: string;
  accountNumber?: string;
  bank1Name?: string;
  bank1Account?: string;
  bank1Holder?: string;
}

export const CraftJavaneseGiftSection: UserComponent<CraftJavaneseGiftProps> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.gift || props;
  const tagline = data.tagline ?? props.tagline ?? "INFORMASI TAMBAHAN";
  const title = data.title ?? props.title ?? "Kirim Hadiah";
  const introText =
    data.introText ??
    props.introText ??
    "Kehadiran dan doa Bapak/Ibu/Saudara/i sudah menjadi hadiah terindah. Bila berkenan berbagi kebahagiaan, dapat melalui:";
  const bankName = data.bankName ?? data.bank1Name ?? props.bankName ?? props.bank1Name ?? "BCA";
  const accountHolder = data.accountHolder ?? data.bank1Holder ?? props.accountHolder ?? props.bank1Holder ?? "Dimas Adi Pratama";
  const accountNumber = data.accountNumber ?? data.bank1Account ?? props.accountNumber ?? props.bank1Account ?? "1234 5678 90";

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-gift"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`relative min-h-[535px] w-full max-w-[390px] mx-auto flex flex-col items-center text-center px-4 pt-12 pb-10 bg-[#ede6d2] text-[#2f3b22] transition-all cursor-pointer ${
        selected ? "ring-2 ring-[#b8913e] ring-offset-2 ring-offset-[#ede6d2]" : "hover:outline hover:outline-dashed hover:outline-[#b8913e]/50"
      }`}
      style={{ fontFamily: "'Inter', sans-serif" }}
    >
      <div className="w-full flex flex-col items-center">
        {/* Small Caps Tagline */}
        <p className="text-[11px] tracking-[0.25em] uppercase text-[#b8913e] font-medium font-sans">
          {tagline}
        </p>

        {/* Heading */}
        <h2
          className="text-3xl sm:text-[34px] font-bold text-[#2f3b22] mt-1 mb-2 tracking-tight"
          style={{ fontFamily: "'Amiri', serif" }}
        >
          {title}
        </h2>

        <JavaneseStarDivider color="#b8913e" />

        {/* Description */}
        <p className="text-xs text-[#22281a] max-w-[290px] mx-auto text-center leading-relaxed mt-4 mb-6 font-sans whitespace-pre-line">
          {introText}
        </p>

        {/* Main Dark Green Gift Card (#2f3b22) */}
        <div className="w-full max-w-[340px] rounded-[24px] bg-[#2f3b22] p-6 text-center shadow-md font-sans">
          <p className="text-xs text-[#e4e9d3] font-normal tracking-wide">
            {bankName} a.n {accountHolder}
          </p>

          <div
            className="text-3xl font-bold text-[#e3cb8b] tracking-widest my-4 select-all"
            style={{ fontFamily: "'Amiri', serif" }}
          >
            {accountNumber}
          </div>

          <div className="mx-auto rounded-full bg-[#b8913e] text-[#2f3b22] px-8 py-2.5 text-xs font-semibold tracking-normal shadow-xs flex items-center justify-center">
            Salin Nomor Rekening
          </div>
        </div>
      </div>
    </div>
  );
};

CraftJavaneseGiftSection.craft = {
  displayName: "Javanese Gift",
  rules: {
    canDrag: () => true,
    canDrop: () => true,
  },
  props: {
    tagline: "INFORMASI TAMBAHAN",
    title: "Kirim Hadiah",
    introText: "Kehadiran dan doa Bapak/Ibu/Saudara/i sudah menjadi hadiah terindah. Bila berkenan berbagi kebahagiaan, dapat melalui:",
    bankName: "BCA",
    accountHolder: "Dimas Adi Pratama",
    accountNumber: "1234 5678 90",
  },
};

// Javanese Closing Section (Matches Reference: 390 x 656 Ratio)
export interface CraftJavaneseClosingProps {
  title?: string;
  message?: string;
  coupleName?: string;
  dresscode?: string;
  eventNotes?: string;
  contactPerson?: string;
  skylineImage?: string;
  tagline?: string;
  arabicPraise?: string;
  familySignature?: string;
  familySubtext?: string;
}

export const CraftJavaneseClosingSection: UserComponent<CraftJavaneseClosingProps> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.closing || props;
  const title = data.title ?? props.title ?? "Jazakumullahu Khairan";
  const message =
    data.message ??
    props.message ??
    "Merupakan kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu.\n\nWassalamu'alaikum Warahmatullahi Wabarakatuh.";
  const coupleName =
    data.coupleName ?? props.coupleName ?? data.familySignature ?? props.familySignature ?? "Nara & Dimas";
  const dresscode = data.dresscode ?? props.dresscode ?? "Dresscode: Sage & Ivory";
  const eventNotes =
    data.eventNotes ?? props.eventNotes ?? "Mohon hadir 15 menit sebelum acara dimulai.";
  const contactPerson =
    data.contactPerson ?? props.contactPerson ?? "Kontak panitia: 0812-3456-7890";
  const skylineImage =
    data.skylineImage ?? props.skylineImage ?? "/templates/javanesse-elegant/skyline.png";

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-closing"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`relative min-h-[656px] w-full max-w-[390px] mx-auto flex flex-col justify-between items-center text-center px-4 pt-12 pb-0 bg-[#2f3b22] text-[#f8f4e8] overflow-hidden transition-all cursor-pointer ${
        selected ? "ring-2 ring-[#b8913e] ring-offset-2 ring-offset-[#2f3b22]" : "hover:outline hover:outline-dashed hover:outline-[#b8913e]/50"
      }`}
      style={{ fontFamily: "'Inter', sans-serif" }}
    >
      <div className="w-full flex flex-col items-center z-20">
        {/* Main Title (Amiri Font, Light Gold) */}
        <h2
          className="text-3xl sm:text-[34px] font-bold text-[#e3cb8b] tracking-wide mb-2"
          style={{ fontFamily: "'Amiri', serif" }}
        >
          {title}
        </h2>

        <JavaneseStarDivider color="#b8913e" />

        {/* Closing Message */}
        <p className="text-xs text-[#e4e9d3] max-w-[290px] mx-auto leading-relaxed mt-3 mb-4 font-sans whitespace-pre-line text-center">
          {message}
        </p>

        {/* Couple Names */}
        <h3
          className="text-3xl font-bold text-[#f8f4e8] tracking-wide my-3"
          style={{ fontFamily: "'Amiri', serif" }}
        >
          {coupleName.includes("&") ? (
            <>
              {coupleName.split("&")[0].trim()}{" "}
              <span className="text-[#b8913e] font-normal italic">&amp;</span>{" "}
              {coupleName.split("&")[1].trim()}
            </>
          ) : (
            coupleName
          )}
        </h3>

        {/* Information Card (Border Gold, Rounded 20px) */}
        <div className="w-full max-w-[300px] mx-auto rounded-[20px] border border-[#b8913e] px-4 py-4 text-center space-y-1.5 font-sans my-3 bg-[#2f3b22]/60 shadow-xs">
          <span className="text-[10px] tracking-[0.25em] uppercase text-[#b8913e] font-bold block mb-1">
            INFORMASI TAMBAHAN
          </span>
          <p
            className="text-sm text-[#f8f4e8] font-medium"
            style={{ fontFamily: "'Amiri', serif" }}
          >
            {dresscode}
          </p>
          <p className="text-xs text-[#e4e9d3] leading-relaxed">
            {eventNotes}
          </p>
          <p className="text-xs text-[#e4e9d3]">
            {contactPerson}
          </p>
        </div>
      </div>

      {/* Mosque Skyline Image at bottom (390 x 120 px) */}
      <div className="w-full mt-auto relative z-10 pointer-events-none select-none">
        <img
          src={skylineImage}
          alt="Skyline Masjid"
          className="w-full h-[120px] object-cover object-top block"
        />
      </div>
    </div>
  );
};

CraftJavaneseClosingSection.craft = {
  displayName: "Javanese Closing",
  rules: {
    canDrag: () => true,
    canDrop: () => true,
  },
  props: {
    title: "Jazakumullahu Khairan",
    message:
      "Merupakan kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu.\n\nWassalamu'alaikum Warahmatullahi Wabarakatuh.",
    coupleName: "Nara & Dimas",
    dresscode: "Dresscode: Sage & Ivory",
    eventNotes: "Mohon hadir 15 menit sebelum acara dimulai.",
    contactPerson: "Kontak panitia: 0812-3456-7890",
    skylineImage: "/templates/javanesse-elegant/skyline.png",
  },
};

// Javanese Countdown / Hitung Mundur Section (Matches Reference: 390 x 305 Ratio)
export interface CraftJavaneseCountdownProps {
  tagline?: string;
  title?: string;
  days?: string | number;
  hours?: string | number;
  minutes?: string | number;
  seconds?: string | number;
}

export const CraftJavaneseCountdownSection: UserComponent<CraftJavaneseCountdownProps> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.countdown || props;
  const tagline = data.tagline ?? props.tagline ?? "MENUJU HARI BAHAGIA";
  const title = data.title ?? props.title ?? "Hitung Mundur";
  const days = data.days ?? props.days ?? "151";
  const hours = data.hours ?? props.hours ?? "20";
  const minutes = data.minutes ?? props.minutes ?? "15";
  const seconds = data.seconds ?? props.seconds ?? "39";

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-countdown"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`relative min-h-[305px] w-full max-w-[390px] mx-auto flex flex-col justify-center items-center text-center px-4 py-8 bg-[#f8f4e8] text-[#1d2a1b] transition-all cursor-pointer ${
        selected ? "ring-2 ring-[#a6833b] ring-offset-2 ring-offset-[#f8f4e8]" : "hover:outline hover:outline-dashed hover:outline-[#a6833b]/50"
      }`}
      style={{ fontFamily: "'Inter', sans-serif" }}
    >
      <div className="w-full flex flex-col items-center">
        <p className="text-[11px] tracking-[0.25em] uppercase text-[#a6833b] font-bold">
          {tagline}
        </p>
        <h2
          className="text-3xl font-bold text-[#2f3b22] mt-1 mb-4 tracking-tight"
          style={{ fontFamily: "'Amiri', serif" }}
        >
          {title}
        </h2>

        <div className="flex items-center justify-center gap-2.5 sm:gap-3 my-1">
          {/* Hari */}
          <div className="w-[76px] h-[94px] bg-[#2f3b22] rounded-t-[38px] rounded-b-[18px] flex flex-col items-center justify-center shadow-md select-none">
            <span className="text-2xl font-bold text-[#e3cb8b] leading-tight" style={{ fontFamily: "'Amiri', serif" }}>
              {days}
            </span>
            <span className="text-[11px] font-medium text-[#f8f4e8] mt-1">
              Hari
            </span>
          </div>
          {/* Jam */}
          <div className="w-[76px] h-[94px] bg-[#2f3b22] rounded-t-[38px] rounded-b-[18px] flex flex-col items-center justify-center shadow-md select-none">
            <span className="text-2xl font-bold text-[#e3cb8b] leading-tight" style={{ fontFamily: "'Amiri', serif" }}>
              {hours}
            </span>
            <span className="text-[11px] font-medium text-[#f8f4e8] mt-1">
              Jam
            </span>
          </div>
          {/* Menit */}
          <div className="w-[76px] h-[94px] bg-[#2f3b22] rounded-t-[38px] rounded-b-[18px] flex flex-col items-center justify-center shadow-md select-none">
            <span className="text-2xl font-bold text-[#e3cb8b] leading-tight" style={{ fontFamily: "'Amiri', serif" }}>
              {minutes}
            </span>
            <span className="text-[11px] font-medium text-[#f8f4e8] mt-1">
              Menit
            </span>
          </div>
          {/* Detik */}
          <div className="w-[76px] h-[94px] bg-[#2f3b22] rounded-t-[38px] rounded-b-[18px] flex flex-col items-center justify-center shadow-md select-none">
            <span className="text-2xl font-bold text-[#e3cb8b] leading-tight" style={{ fontFamily: "'Amiri', serif" }}>
              {seconds}
            </span>
            <span className="text-[11px] font-medium text-[#f8f4e8] mt-1">
              Detik
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

CraftJavaneseCountdownSection.craft = {
  displayName: "Javanese Countdown",
  rules: {
    canDrag: () => true,
    canDrop: () => true,
  },
  props: {
    tagline: "MENUJU HARI BAHAGIA",
    title: "Hitung Mundur",
    days: "151",
    hours: "20",
    minutes: "15",
    seconds: "39",
  },
};

// Javanese Rundown / Susunan Acara Section (Matches Reference: 390 x 645 Ratio)
export interface CraftJavaneseRundownProps {
  tagline?: string;
  title?: string;
  items?: Array<{ time: string; title: string; desc: string }>;
}

export const CraftJavaneseRundownSection: UserComponent<CraftJavaneseRundownProps> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.rundown || props;
  const tagline = data.tagline ?? props.tagline ?? "RUNDOWN";
  const title = data.title ?? props.title ?? "Susunan Acara";
  const items = data.items ?? props.items ?? [
    { time: "07.30", title: "Registrasi Tamu", desc: "Penerimaan tamu dan buku tamu" },
    { time: "08.00", title: "Akad Nikah", desc: "Ijab kabul di masjid" },
    { time: "10.00", title: "Sesi Foto", desc: "Foto bersama keluarga" },
    { time: "11.00", title: "Resepsi Dibuka", desc: "Penyambutan tamu undangan" },
    { time: "12.00", title: "Santap Siang", desc: "Hidangan dan ramah tamah" },
    { time: "14.00", title: "Doa Penutup", desc: "Acara selesai" },
  ];

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-rundown"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`relative min-h-[645px] w-full max-w-[390px] mx-auto flex flex-col justify-between items-center text-center px-4 py-10 bg-[#e4e9d3] text-[#1d2a1b] transition-all cursor-pointer ${
        selected ? "ring-2 ring-[#a6833b] ring-offset-2 ring-offset-[#e4e9d3]" : "hover:outline hover:outline-dashed hover:outline-[#a6833b]/50"
      }`}
      style={{ fontFamily: "'Inter', sans-serif" }}
    >
      <div className="w-full flex flex-col items-center">
        <p className="text-[11px] tracking-[0.25em] uppercase text-[#a6833b] font-bold">
          {tagline}
        </p>
        <h2
          className="text-3xl font-bold text-[#2f3b22] mt-1 mb-1 tracking-tight"
          style={{ fontFamily: "'Amiri', serif" }}
        >
          {title}
        </h2>
        <JavaneseStarDivider color="#a6833b" />

        {/* Timeline List */}
        <div className="w-full max-w-[342px] mt-6 relative text-left">
          {/* Continuous Vertical Line at x=92px */}
          <div className="absolute left-[92px] top-3 bottom-5 w-[1.5px] bg-[#c9b275]" />

          <div className="space-y-6">
            {items.map((item: any, idx: number) => (
              <div key={idx} className="relative flex items-start">
                {/* Time Column (Left) */}
                <div className="w-[82px] pr-3 text-right shrink-0">
                  <span
                    className="text-lg font-bold text-[#2f3b22] tracking-wide inline-block"
                    style={{ fontFamily: "'Amiri', serif" }}
                  >
                    {item.time}
                  </span>
                </div>

                {/* Diamond Marker */}
                <div className="relative z-10 flex items-center justify-center w-[20px] pt-1.5 shrink-0">
                  <div className="w-2.5 h-2.5 bg-[#b8913e] rotate-45 shadow-xs" />
                </div>

                {/* Event Details (Right) */}
                <div className="flex-1 pl-3 pt-0.5">
                  <h4
                    className="text-base sm:text-[17px] font-bold text-[#2f3b22] leading-tight"
                    style={{ fontFamily: "'Amiri', serif" }}
                  >
                    {item.title}
                  </h4>
                  <p className="text-xs text-[#55664d] mt-1 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

CraftJavaneseRundownSection.craft = {
  displayName: "Javanese Rundown",
  rules: {
    canDrag: () => true,
    canDrop: () => true,
  },
  props: {
    tagline: "RUNDOWN",
    title: "Susunan Acara",
    items: [
      { time: "07.30", title: "Registrasi Tamu", desc: "Penerimaan tamu dan buku tamu" },
      { time: "08.00", title: "Akad Nikah", desc: "Ijab kabul di masjid" },
      { time: "10.00", title: "Sesi Foto", desc: "Foto bersama keluarga" },
      { time: "11.00", title: "Resepsi Dibuka", desc: "Penyambutan tamu undangan" },
      { time: "12.00", title: "Santap Siang", desc: "Hidangan dan ramah tamah" },
      { time: "14.00", title: "Doa Penutup", desc: "Acara selesai" },
    ],
  },
};

// Javanese Gallery / Momen Kami Section (Matches Reference: 337 x 1024 / 390 x 1185 Ratio)
export interface CraftJavaneseGalleryProps {
  tagline?: string;
  title?: string;
  videoUrl?: string;
  images?: string[];
}

export const CraftJavaneseGallerySection: UserComponent<CraftJavaneseGalleryProps> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.gallery || props;
  const tagline = data.tagline ?? props.tagline ?? "GALERI";
  const title = data.title ?? props.title ?? "Momen Kami";
  const videoUrl = data.videoUrl ?? props.videoUrl ?? "";
  const images = data.images ?? props.images ?? [];

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-gallery"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`relative min-h-[1100px] w-full max-w-[390px] mx-auto flex flex-col justify-between items-center text-center px-4 py-10 bg-[#f8f4e8] text-[#1d2a1b] transition-all cursor-pointer ${
        selected ? "ring-2 ring-[#a6833b] ring-offset-2 ring-offset-[#f8f4e8]" : "hover:outline hover:outline-dashed hover:outline-[#a6833b]/50"
      }`}
      style={{ fontFamily: "'Inter', sans-serif" }}
    >
      <div className="w-full flex flex-col items-center">
        <p className="text-[11px] tracking-[0.25em] uppercase text-[#a6833b] font-bold">
          {tagline}
        </p>
        <h2
          className="text-3xl font-bold text-[#2f3b22] mt-1 mb-1 tracking-tight"
          style={{ fontFamily: "'Amiri', serif" }}
        >
          {title}
        </h2>
        <JavaneseStarDivider color="#a6833b" />

        {/* Video Card */}
        <div className="w-full max-w-[342px] h-[155px] rounded-2xl overflow-hidden relative border border-[#a6833b]/60 shadow-md flex flex-col items-center justify-center my-3 bg-gradient-to-b from-[#64744d] via-[#4d5c38] to-[#28351e] select-none">
          <div className="w-14 h-14 rounded-full border border-[#d4b97a] bg-[#1e2918]/60 flex items-center justify-center shadow-inner">
            <svg className="w-5 h-5 text-[#d4b97a] fill-current ml-0.5" viewBox="0 0 24 24">
              <polygon points="6,4 20,12 6,20" />
            </svg>
          </div>
          <p className="text-[11px] font-semibold tracking-[0.2em] text-[#e3cb8b] uppercase mt-3">
            VIDEO DOKUMENTASI
          </p>
        </div>

        {/* 6 Arched Pointed Dome Photo Frames Grid */}
        <div className="w-full max-w-[342px] mx-auto grid grid-cols-2 gap-3.5 mt-2">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="relative w-full aspect-[164/215] flex items-center justify-center select-none"
            >
              <svg
                viewBox="0 0 164 215"
                className="absolute inset-0 w-full h-full pointer-events-none z-10"
                fill="none"
              >
                <path
                  d="M 2 213 L 162 213 L 162 90 C 162 48 126 18 82 2 C 38 18 2 48 2 90 Z"
                  stroke="#b8913e"
                  strokeWidth="1.2"
                />
              </svg>
              <div
                className="relative z-0 w-full h-full overflow-hidden flex items-center justify-center"
                style={{
                  clipPath:
                    "path('M 2 213 L 162 213 L 162 90 C 162 48 126 18 82 2 C 38 18 2 48 2 90 Z')",
                }}
              >
                {images[idx] ? (
                  <img
                    src={images[idx]}
                    alt={`Momen Kami ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-b from-[#85926c] to-[#3e4d2e] flex flex-col items-center justify-center text-[#e4e9d3]/60">
                    <svg
                      className="w-8 h-8 stroke-current fill-none opacity-40 mb-1"
                      viewBox="0 0 24 24"
                      strokeWidth="1.5"
                    >
                      <rect x="3" y="3" width="18" height="18" rx="2" />
                      <circle cx="8.5" cy="8.5" r="1.5" />
                      <path d="M21 15l-5-5L5 21" />
                    </svg>
                    <span className="text-[10px] tracking-wider uppercase opacity-50">
                      Ganti Foto
                    </span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

CraftJavaneseGallerySection.craft = {
  displayName: "Javanese Gallery",
  rules: {
    canDrag: () => true,
    canDrop: () => true,
  },
  props: {
    tagline: "GALERI",
    title: "Momen Kami",
    videoUrl: "",
    images: [],
  },
};


// ============================================================================
// ROYAL GOLD CRAFT.JS COMPONENTS
// ============================================================================

export const CraftRoyalGoldContainer: UserComponent<{ children?: React.ReactNode }> = ({
  children,
}) => {
  const {
    connectors: { connect, drag },
  } = useNode();

  return (
    <div
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className="min-h-full w-full bg-[#0b1b3a] text-[#f6f0e1] select-none"
    >
      {children}
    </div>
  );
};

CraftRoyalGoldContainer.craft = {
  displayName: "Royal Gold Container",
  rules: {
    canDrop: () => true,
  },
};

// 1. Royal Gold Cover Section (46:5330)
export const CraftRoyalGoldCoverSection: UserComponent<any> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.cover || props;
  const theWeddingOf = data.theWeddingOf ?? props.theWeddingOf ?? "THE WEDDING OF";
  const coupleTitle = data.coupleTitle ?? props.coupleTitle ?? "Nara & Dimas";
  const eventDate = data.eventDate ?? props.eventDate ?? "SABTU, 20 MARET 2027";
  const venue = data.venue ?? props.venue ?? "Grand Ballroom, Jakarta";
  const inviteeBadge = data.inviteeBadge ?? props.inviteeBadge ?? "Kepada Yth.";
  const inviteeName = data.inviteeName ?? props.inviteeName ?? "Bapak / Ibu / Saudara/i";
  const openButtonText = data.openButtonText ?? props.openButtonText ?? "BUKA UNDANGAN";
  const heroImage = data.heroImage ?? props.heroImage ?? "";

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-cover"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`relative w-full max-w-[390px] mx-auto h-[780px] bg-gradient-to-b from-[#152b55] to-[#06112a] overflow-hidden cursor-pointer transition-all ${
        selected ? "ring-2 ring-[#c9a24b] ring-offset-2 ring-offset-[#0b1b3a]" : "hover:outline hover:outline-dashed hover:outline-[#c9a24b]/60"
      }`}
    >
      <div className="absolute left-0 top-[70px] w-[390px] h-[352px] opacity-25 pointer-events-none">
        <img src="/templates/royal_gold/sunburst.svg" alt="" className="w-full h-full block" />
      </div>

      <div className="absolute left-[18px] top-[18px] w-[354px] h-[744px] border border-[#c9a24b] pointer-events-none" />
      <div className="absolute left-[24px] top-[24px] w-[342px] h-[732px] border-[0.6px] border-[#c9a24b] pointer-events-none" />

      <RoyalGoldDecoCorner position="tl" size={70} className="absolute left-[14px] top-[14px]" />
      <RoyalGoldDecoCorner position="tr" size={70} className="absolute left-[306px] top-[14px]" />
      <RoyalGoldDecoCorner position="bl" size={70} className="absolute left-[14px] top-[696px]" />
      <RoyalGoldDecoCorner position="br" size={70} className="absolute left-[306px] top-[696px]" />

      <p
        className="absolute left-0 top-[44px] w-full text-center italic text-[14px] text-[#ebd79a] tracking-[4px]"
        style={{ fontFamily: "'Cormorant Garamond', serif" }}
      >
        {theWeddingOf}
      </p>

      <div className="absolute left-[91px] top-[76px]">
        <RoyalGoldArchPhoto src={heroImage} width={208} height={278} />
      </div>

      <h1
        className="absolute left-0 top-[372px] w-full text-center text-[52px] leading-none font-normal"
        style={{
          fontFamily: "'Pinyon Script', cursive",
          ...ROYAL_GOLD_GRADIENT_TEXT_STYLE,
        }}
      >
        {coupleTitle}
      </h1>

      <div className="absolute left-[95px] top-[452px] w-[200px] h-[16px]">
        <RoyalGoldDivider />
      </div>

      <p
        className="absolute left-0 top-[476px] w-full text-center font-semibold text-[13px] text-[#ebd79a] tracking-[3px]"
        style={{ fontFamily: "'Cormorant Garamond', serif" }}
      >
        {eventDate}
      </p>

      <p
        className="absolute left-0 top-[502px] w-full text-center italic text-[14px] text-[#ede3cc]"
        style={{ fontFamily: "'Cormorant Garamond', serif" }}
      >
        {venue}
      </p>

      <div className="absolute left-[65px] top-[546px] w-[260px] h-[64px] bg-[#0b1b3a]/70 border border-[#c9a24b] rounded-[4px] flex flex-col items-center justify-center">
        <p
          className="text-[12px] italic text-[#ebd79a] leading-tight"
          style={{ fontFamily: "'Cormorant Garamond', serif" }}
        >
          {inviteeBadge}
        </p>
        <p
          className="text-[14px] font-semibold text-[#f6f0e1] mt-1 leading-tight"
          style={{ fontFamily: "'Playfair Display', serif" }}
        >
          {inviteeName}
        </p>
      </div>

      <div
        className="absolute left-[95px] top-[628px] w-[200px] h-[42px] rounded-[4px] flex items-center justify-center text-[11px] font-semibold text-[#06112a] tracking-[2px]"
        style={{
          fontFamily: "'Inter', sans-serif",
          ...ROYAL_GOLD_BUTTON_GRADIENT_STYLE,
        }}
      >
        {openButtonText}
      </div>
    </div>
  );
};

CraftRoyalGoldCoverSection.craft = {
  displayName: "Royal Gold Cover",
  rules: { canDrag: () => true, canDrop: () => true },
};

// 2. Royal Gold Opening / Pembuka Section (46:5354)
export const CraftRoyalGoldOpeningSection: UserComponent<any> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.opening || props;
  const tagline = data.tagline ?? props.tagline ?? "DENGAN HORMAT";
  const salamTitle = data.salamTitle ?? props.salamTitle ?? "Kami Mengundang";
  const salamBody =
    data.salamBody ??
    props.salamBody ??
    "Dengan memohon rahmat dan ridho Tuhan Yang Maha Esa, kami bermaksud mengundang Bapak/Ibu/Saudara/i untuk menghadiri acara pernikahan kami.";

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-opening"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`relative w-full max-w-[390px] mx-auto min-h-[360px] bg-[#0b1b3a] px-6 pt-12 pb-10 flex flex-col items-center text-center cursor-pointer transition-all ${
        selected ? "ring-2 ring-[#c9a24b] ring-offset-2 ring-offset-[#0b1b3a]" : "hover:outline hover:outline-dashed hover:outline-[#c9a24b]/60"
      }`}
    >
      <RoyalGoldDecoCorner position="tl" size={56} className="absolute left-[16px] top-[16px]" />
      <RoyalGoldDecoCorner position="tr" size={56} className="absolute right-[16px] top-[16px]" />

      <p
        className="text-[12px] italic text-[#ebd79a] tracking-[3px]"
        style={{ fontFamily: "'Cormorant Garamond', serif" }}
      >
        {tagline}
      </p>

      <h2
        className="text-[54px] leading-[1.15] font-normal mt-1"
        style={{
          fontFamily: "'Pinyon Script', cursive",
          ...ROYAL_GOLD_GRADIENT_TEXT_STYLE,
        }}
      >
        {salamTitle}
      </h2>

      <RoyalGoldDivider className="my-4" />

      <p
        className="text-[15px] text-[#ede3cc] leading-[23px] max-w-[310px] mx-auto font-normal"
        style={{ fontFamily: "'Cormorant Garamond', serif" }}
      >
        {salamBody}
      </p>
    </div>
  );
};

CraftRoyalGoldOpeningSection.craft = {
  displayName: "Royal Gold Opening",
  rules: { canDrag: () => true, canDrop: () => true },
};

// 3. Royal Gold Mempelai / Couple Section (46:5361)
export const CraftRoyalGoldCoupleSection: UserComponent<any> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.couple || props;
  const title = data.title ?? props.title ?? "MEMPELAI";
  const brideNickname = data.brideTitle ?? props.brideTitle ?? "Nara";
  const brideFullName = data.brideFullName ?? props.brideFullName ?? "NARA AYU PRAMESTI";
  const brideParents = data.brideParents ?? props.brideParents ?? "Putri kedua Bapak Hartono & Ibu Wulandari";
  const brideImage = data.brideImage ?? props.brideImage ?? "";
  const groomNickname = data.groomTitle ?? props.groomTitle ?? "Dimas";
  const groomFullName = data.groomFullName ?? props.groomFullName ?? "DIMAS ADI PRATAMA";
  const groomParents = data.groomParents ?? props.groomParents ?? "Putra pertama Bapak Slamet Widodo & Ibu Sri Rahayu";
  const groomImage = data.groomImage ?? props.groomImage ?? "";

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-bride-groom"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`relative w-full max-w-[390px] mx-auto min-h-[980px] bg-[#f6f0e1] text-[#0b1b3a] px-6 py-12 flex flex-col items-center text-center cursor-pointer transition-all ${
        selected ? "ring-2 ring-[#c9a24b] ring-offset-2 ring-offset-[#f6f0e1]" : "hover:outline hover:outline-dashed hover:outline-[#c9a24b]/60"
      }`}
    >
      <h2
        className="text-[18px] font-bold text-[#0b1b3a] tracking-[3px] uppercase"
        style={{ fontFamily: "'Playfair Display', serif" }}
      >
        {title}
      </h2>

      <RoyalGoldDivider className="mt-3 mb-7" />

      <RoyalGoldArchPhoto src={brideImage} width={220} height={290} />

      <h3
        className="text-[44px] text-[#c9a24b] leading-none mt-4 font-normal"
        style={{ fontFamily: "'Pinyon Script', cursive" }}
      >
        {brideNickname}
      </h3>

      <p
        className="text-[14px] font-bold text-[#0b1b3a] tracking-[2px] uppercase mt-2"
        style={{ fontFamily: "'Playfair Display', serif" }}
      >
        {brideFullName}
      </p>

      <p
        className="text-[13px] italic text-[#152b55] mt-1 whitespace-pre-line"
        style={{ fontFamily: "'Cormorant Garamond', serif" }}
      >
        {brideParents}
      </p>

      <div
        className="text-[44px] text-[#c9a24b] leading-none my-4 font-normal"
        style={{ fontFamily: "'Pinyon Script', cursive" }}
      >
        &amp;
      </div>

      <RoyalGoldArchPhoto src={groomImage} width={220} height={290} />

      <h3
        className="text-[44px] text-[#c9a24b] leading-none mt-4 font-normal"
        style={{ fontFamily: "'Pinyon Script', cursive" }}
      >
        {groomNickname}
      </h3>

      <p
        className="text-[14px] font-bold text-[#0b1b3a] tracking-[2px] uppercase mt-2"
        style={{ fontFamily: "'Playfair Display', serif" }}
      >
        {groomFullName}
      </p>

      <p
        className="text-[13px] italic text-[#152b55] mt-1 whitespace-pre-line"
        style={{ fontFamily: "'Cormorant Garamond', serif" }}
      >
        {groomParents}
      </p>
    </div>
  );
};

CraftRoyalGoldCoupleSection.craft = {
  displayName: "Royal Gold Couple",
  rules: { canDrag: () => true, canDrop: () => true },
};

// 4. Royal Gold Event Details / Rangkaian Acara Section (46:5379)
export const CraftRoyalGoldEventDetailsSection: UserComponent<any> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.eventDetails || props;
  const title = data.title ?? props.title ?? "RANGKAIAN ACARA";
  const akadTitle = data.akadTitle ?? props.akadTitle ?? "Akad Nikah";
  const akadDate = data.akadDate ?? props.akadDate ?? "SABTU, 20 MARET 2027";
  const akadTime = data.akadTime ?? props.akadTime ?? "08.00 – 10.00 WIB";
  const akadVenue = data.akadVenue ?? props.akadVenue ?? "Grand Ballroom";
  const akadAddress = data.akadAddress ?? props.akadAddress ?? "Jl. Jenderal Sudirman No. 1, Jakarta";
  const resepsiTitle = data.resepsiTitle ?? props.resepsiTitle ?? "Resepsi";
  const resepsiDate = data.resepsiDate ?? props.resepsiDate ?? "SABTU, 20 MARET 2027";
  const resepsiTime = data.resepsiTime ?? props.resepsiTime ?? "11.00 – 14.00 WIB";
  const resepsiVenue = data.resepsiVenue ?? props.resepsiVenue ?? "Grand Ballroom";
  const resepsiAddress = data.resepsiAddress ?? props.resepsiAddress ?? "Jl. Jenderal Sudirman No. 1, Jakarta";

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-event-details"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`relative w-full max-w-[390px] mx-auto min-h-[720px] bg-[#0b1b3a] px-6 py-12 flex flex-col items-center text-center cursor-pointer transition-all ${
        selected ? "ring-2 ring-[#c9a24b] ring-offset-2 ring-offset-[#0b1b3a]" : "hover:outline hover:outline-dashed hover:outline-[#c9a24b]/60"
      }`}
    >
      <h2
        className="text-[18px] font-bold text-[#ebd79a] tracking-[3px] uppercase"
        style={{ fontFamily: "'Playfair Display', serif" }}
      >
        {title}
      </h2>

      <RoyalGoldDivider className="mt-3 mb-7" />

      {/* Akad Card */}
      <div className="relative w-[342px] max-w-full min-h-[260px] bg-[#152b55] border border-[#c9a24b] rounded-[4px] p-6 flex flex-col items-center text-center mb-6">
        <div className="absolute inset-[5px] border-[0.6px] border-[#c9a24b] rounded-[2px] pointer-events-none" />
        <h3
          className="text-[36px] leading-tight font-normal"
          style={{
            fontFamily: "'Pinyon Script', cursive",
            ...ROYAL_GOLD_GRADIENT_TEXT_STYLE,
          }}
        >
          {akadTitle}
        </h3>
        <p
          className="text-[12px] font-bold text-[#f6f0e1] tracking-[2px] uppercase mt-2"
          style={{ fontFamily: "'Playfair Display', serif" }}
        >
          {akadDate}
        </p>
        <p
          className="text-[14px] italic text-[#ebd79a] mt-1"
          style={{ fontFamily: "'Cormorant Garamond', serif" }}
        >
          {akadTime}
        </p>
        <p
          className="text-[13px] text-[#ede3cc] leading-[18px] max-w-[260px] mt-2"
          style={{ fontFamily: "'Cormorant Garamond', serif" }}
        >
          {akadVenue}
          <br />
          {akadAddress}
        </p>
        <div className="flex items-center justify-center gap-3 mt-5 z-10">
          <span
            className="w-[138px] h-[34px] rounded-[4px] flex items-center justify-center text-[10px] font-semibold text-[#06112a] tracking-[1.5px] uppercase"
            style={{
              fontFamily: "'Inter', sans-serif",
              ...ROYAL_GOLD_BUTTON_GRADIENT_STYLE,
            }}
          >
            BUKA PETA
          </span>
          <span
            className="w-[138px] h-[34px] rounded-[4px] border border-[#c9a24b] flex items-center justify-center text-[10px] font-semibold text-[#ebd79a] tracking-[1.5px] uppercase"
            style={{ fontFamily: "'Inter', sans-serif" }}
          >
            SIMPAN KALENDER
          </span>
        </div>
      </div>

      {/* Resepsi Card */}
      <div className="relative w-[342px] max-w-full min-h-[260px] bg-[#152b55] border border-[#c9a24b] rounded-[4px] p-6 flex flex-col items-center text-center">
        <div className="absolute inset-[5px] border-[0.6px] border-[#c9a24b] rounded-[2px] pointer-events-none" />
        <h3
          className="text-[36px] leading-tight font-normal"
          style={{
            fontFamily: "'Pinyon Script', cursive",
            ...ROYAL_GOLD_GRADIENT_TEXT_STYLE,
          }}
        >
          {resepsiTitle}
        </h3>
        <p
          className="text-[12px] font-bold text-[#f6f0e1] tracking-[2px] uppercase mt-2"
          style={{ fontFamily: "'Playfair Display', serif" }}
        >
          {resepsiDate}
        </p>
        <p
          className="text-[14px] italic text-[#ebd79a] mt-1"
          style={{ fontFamily: "'Cormorant Garamond', serif" }}
        >
          {resepsiTime}
        </p>
        <p
          className="text-[13px] text-[#ede3cc] leading-[18px] max-w-[260px] mt-2"
          style={{ fontFamily: "'Cormorant Garamond', serif" }}
        >
          {resepsiVenue}
          <br />
          {resepsiAddress}
        </p>
        <div className="flex items-center justify-center gap-3 mt-5 z-10">
          <span
            className="w-[138px] h-[34px] rounded-[4px] flex items-center justify-center text-[10px] font-semibold text-[#06112a] tracking-[1.5px] uppercase"
            style={{
              fontFamily: "'Inter', sans-serif",
              ...ROYAL_GOLD_BUTTON_GRADIENT_STYLE,
            }}
          >
            BUKA PETA
          </span>
          <span
            className="w-[138px] h-[34px] rounded-[4px] border border-[#c9a24b] flex items-center justify-center text-[10px] font-semibold text-[#ebd79a] tracking-[1.5px] uppercase"
            style={{ fontFamily: "'Inter', sans-serif" }}
          >
            SIMPAN KALENDER
          </span>
        </div>
      </div>
    </div>
  );
};

CraftRoyalGoldEventDetailsSection.craft = {
  displayName: "Royal Gold Event Details",
  rules: { canDrag: () => true, canDrop: () => true },
};

// 5. Royal Gold Countdown Section (46:5406)
export const CraftRoyalGoldCountdownSection: UserComponent<any> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.countdown || props;
  const tagline = data.tagline ?? props.tagline ?? "MENUJU HARI BAHAGIA";
  const days = data.days ?? props.days ?? "151";
  const hours = data.hours ?? props.hours ?? "20";
  const minutes = data.minutes ?? props.minutes ?? "15";
  const seconds = data.seconds ?? props.seconds ?? "39";

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-countdown"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`relative w-full max-w-[390px] mx-auto min-h-[240px] bg-[#06112a] px-6 py-10 flex flex-col items-center justify-center text-center cursor-pointer transition-all ${
        selected ? "ring-2 ring-[#c9a24b] ring-offset-2 ring-offset-[#06112a]" : "hover:outline hover:outline-dashed hover:outline-[#c9a24b]/60"
      }`}
    >
      <h2
        className="text-[14px] font-bold text-[#ebd79a] tracking-[3px] uppercase mb-6"
        style={{ fontFamily: "'Playfair Display', serif" }}
      >
        {tagline}
      </h2>

      <div className="flex items-center justify-center gap-[12px]">
        {[
          { value: days, label: "Hari" },
          { value: hours, label: "Jam" },
          { value: minutes, label: "Menit" },
          { value: seconds, label: "Detik" },
        ].map((item) => (
          <div
            key={item.label}
            className="w-[74px] h-[92px] bg-[#152b55] border border-[#c9a24b] rounded-t-[37px] rounded-b-[6px] flex flex-col items-center justify-center pt-2"
          >
            <span
              className="text-[24px] font-bold leading-none"
              style={{
                fontFamily: "'Playfair Display', serif",
                ...ROYAL_GOLD_GRADIENT_TEXT_STYLE,
              }}
            >
              {item.value}
            </span>
            <span
              className="text-[11px] italic text-[#ede3cc] mt-1.5"
              style={{ fontFamily: "'Cormorant Garamond', serif" }}
            >
              {item.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

CraftRoyalGoldCountdownSection.craft = {
  displayName: "Royal Gold Countdown",
  rules: { canDrag: () => true, canDrop: () => true },
};

// 6. Royal Gold Story / Kisah Kami Section (46:5421)
export const CraftRoyalGoldStorySection: UserComponent<any> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.story || props;
  const heading = data.heading ?? props.heading ?? "KISAH KAMI";
  const storyBertemu =
    data.storyBertemu ??
    props.storyBertemu ??
    "Pertemuan sederhana di sebuah acara kerja berubah menjadi obrolan panjang yang hangat.";
  const storyDekat =
    data.storyDekat ??
    props.storyDekat ??
    "Banyak cerita, tawa, dan doa yang dibagi hingga kami yakin untuk melangkah bersama.";
  const storyMelamar =
    data.storyMelamar ??
    props.storyMelamar ??
    "Di hadapan kedua keluarga, kami mengikat janji untuk menyatukan langkah menuju pernikahan.";

  const [tab, setTab] = useState<"Bertemu" | "Dekat" | "Melamar">("Bertemu");

  const mapContent = {
    Bertemu: { date: "OKTOBER 2023", title: "Pertama Bertemu", text: storyBertemu },
    Dekat: { date: "FEBRUARI 2025", title: "Semakin Dekat", text: storyDekat },
    Melamar: { date: "OKTOBER 2026", title: "Lamaran", text: storyMelamar },
  };

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-story"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`relative w-full max-w-[390px] mx-auto min-h-[380px] bg-[#f6f0e1] text-[#0b1b3a] px-6 py-12 flex flex-col items-center text-center cursor-pointer transition-all ${
        selected ? "ring-2 ring-[#c9a24b] ring-offset-2 ring-offset-[#f6f0e1]" : "hover:outline hover:outline-dashed hover:outline-[#c9a24b]/60"
      }`}
    >
      <h2
        className="text-[18px] font-bold text-[#0b1b3a] tracking-[3px] uppercase"
        style={{ fontFamily: "'Playfair Display', serif" }}
      >
        {heading}
      </h2>

      <RoyalGoldDivider className="mt-3 mb-5" />

      <div className="flex items-center justify-center w-[342px] max-w-full mb-5">
        {(["Bertemu", "Dekat", "Melamar"] as const).map((t) => {
          const active = tab === t;
          return (
            <button
              key={t}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setTab(t);
              }}
              className={`flex-1 h-[36px] flex items-center justify-center text-[12px] tracking-[1px] cursor-pointer transition-colors border-b-2 ${
                active
                  ? "border-[#c9a24b] font-bold text-[#0b1b3a]"
                  : "border-[#ede3cc] font-normal text-[#152b55]"
              }`}
              style={{ fontFamily: "'Playfair Display', serif" }}
            >
              {t}
            </button>
          );
        })}
      </div>

      <div className="relative w-[342px] max-w-full min-h-[168px] bg-white border border-[#c9a24b] rounded-[4px] p-6 text-left flex flex-col justify-center">
        <div className="absolute inset-[5px] border-[0.6px] border-[#c9a24b] rounded-[2px] pointer-events-none" />
        <p
          className="text-[11px] font-semibold text-[#c9a24b] tracking-[2px] uppercase"
          style={{ fontFamily: "'Cormorant Garamond', serif" }}
        >
          {mapContent[tab].date}
        </p>
        <h3
          className="text-[16px] font-bold text-[#0b1b3a] mt-1"
          style={{ fontFamily: "'Playfair Display', serif" }}
        >
          {mapContent[tab].title}
        </h3>
        <p
          className="text-[13px] text-[#152b55] leading-[19px] mt-2"
          style={{ fontFamily: "'Cormorant Garamond', serif" }}
        >
          {mapContent[tab].text}
        </p>
      </div>
    </div>
  );
};

CraftRoyalGoldStorySection.craft = {
  displayName: "Royal Gold Story",
  rules: { canDrag: () => true, canDrop: () => true },
};

// 7. Royal Gold Gallery Section (46:5434)
export const CraftRoyalGoldGallerySection: UserComponent<any> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.gallery || props;
  const title = data.title ?? props.title ?? "GALERI";
  const images: string[] = data.images ?? props.images ?? [];

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-gallery"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`relative w-full max-w-[390px] mx-auto min-h-[820px] bg-[#0b1b3a] px-6 py-12 flex flex-col items-center text-center cursor-pointer transition-all ${
        selected ? "ring-2 ring-[#c9a24b] ring-offset-2 ring-offset-[#0b1b3a]" : "hover:outline hover:outline-dashed hover:outline-[#c9a24b]/60"
      }`}
    >
      <h2
        className="text-[18px] font-bold text-[#ebd79a] tracking-[3px] uppercase"
        style={{ fontFamily: "'Playfair Display', serif" }}
      >
        {title}
      </h2>

      <RoyalGoldDivider className="mt-3 mb-7" />

      <div className="grid grid-cols-2 gap-[10px] w-[342px] max-w-full mx-auto items-start">
        <div className="flex flex-col gap-[10px]">
          <RoyalGoldGalleryArch src={images[0]} tall={false} alt="Galeri 1" />
          <RoyalGoldGalleryArch src={images[2]} tall={true} alt="Galeri 3" />
          <RoyalGoldGalleryArch src={images[4]} tall={false} alt="Galeri 5" />
        </div>
        <div className="flex flex-col gap-[10px]">
          <RoyalGoldGalleryArch src={images[1]} tall={true} alt="Galeri 2" />
          <RoyalGoldGalleryArch src={images[3]} tall={false} alt="Galeri 4" />
          <RoyalGoldGalleryArch src={images[5]} tall={true} alt="Galeri 6" />
        </div>
      </div>
    </div>
  );
};

CraftRoyalGoldGallerySection.craft = {
  displayName: "Royal Gold Gallery",
  rules: { canDrag: () => true, canDrop: () => true },
};

// 8. Royal Gold RSVP Section (46:5444)
export const CraftRoyalGoldRsvpSection: UserComponent<any> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.rsvp || props;
  const title = data.title ?? props.title ?? "KONFIRMASI KEHADIRAN";
  const deadline = data.deadline ?? props.deadline ?? "Mohon konfirmasi sebelum 10 Maret 2027";

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-rsvp"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`relative w-full max-w-[390px] mx-auto min-h-[520px] bg-[#f6f0e1] text-[#0b1b3a] px-6 py-12 flex flex-col items-center text-center cursor-pointer transition-all ${
        selected ? "ring-2 ring-[#c9a24b] ring-offset-2 ring-offset-[#f6f0e1]" : "hover:outline hover:outline-dashed hover:outline-[#c9a24b]/60"
      }`}
    >
      <h2
        className="text-[16px] font-bold text-[#0b1b3a] tracking-[3px] uppercase"
        style={{ fontFamily: "'Playfair Display', serif" }}
      >
        {title}
      </h2>

      <p
        className="text-[13px] italic text-[#152b55] mt-2 mb-5"
        style={{ fontFamily: "'Cormorant Garamond', serif" }}
      >
        {deadline}
      </p>

      <div className="relative w-[342px] max-w-full bg-white border border-[#c9a24b] rounded-[4px] p-5 text-left space-y-4">
        <div className="absolute inset-[5px] border-[0.6px] border-[#c9a24b] rounded-[2px] pointer-events-none" />

        <div>
          <label
            className="block text-[10px] font-semibold text-[#152b55] tracking-[1.5px] uppercase mb-1.5"
            style={{ fontFamily: "'Inter', sans-serif" }}
          >
            NAMA
          </label>
          <div
            className="w-full h-[38px] bg-[#f6f0e1] border border-[#c9a24b] rounded-[4px] px-3 flex items-center text-[13px] italic text-[#152b55]"
            style={{ fontFamily: "'Cormorant Garamond', serif" }}
          >
            Nama lengkap
          </div>
        </div>

        <div className="flex items-center gap-[10px]">
          <div
            className="flex-1 h-[38px] rounded-[4px] bg-[#0b1b3a] text-[#ebd79a] border border-[#c9a24b] flex items-center justify-center text-[11px] font-semibold tracking-[1.5px] uppercase"
            style={{ fontFamily: "'Inter', sans-serif" }}
          >
            HADIR
          </div>
          <div
            className="flex-1 h-[38px] rounded-[4px] bg-[#f6f0e1] text-[#0b1b3a] border border-[#c9a24b] flex items-center justify-center text-[11px] font-semibold tracking-[1.5px] uppercase"
            style={{ fontFamily: "'Inter', sans-serif" }}
          >
            TIDAK HADIR
          </div>
        </div>

        <div>
          <label
            className="block text-[10px] font-semibold text-[#152b55] tracking-[1.5px] uppercase mb-1.5"
            style={{ fontFamily: "'Inter', sans-serif" }}
          >
            JUMLAH TAMU
          </label>
          <div className="flex items-center justify-center gap-4">
            <span className="w-[36px] h-[36px] bg-[#f6f0e1] border border-[#c9a24b] rounded-[4px] font-bold text-[16px] text-[#0b1b3a] flex items-center justify-center">
              -
            </span>
            <span
              className="text-[18px] font-bold text-[#0b1b3a] min-w-[28px] text-center"
              style={{ fontFamily: "'Playfair Display', serif" }}
            >
              2
            </span>
            <span className="w-[36px] h-[36px] bg-[#f6f0e1] border border-[#c9a24b] rounded-[4px] font-bold text-[16px] text-[#0b1b3a] flex items-center justify-center">
              +
            </span>
          </div>
        </div>

        <div
          className="w-full h-[42px] rounded-[4px] flex items-center justify-center text-[11px] font-semibold text-[#06112a] tracking-[2px] uppercase"
          style={{
            fontFamily: "'Inter', sans-serif",
            ...ROYAL_GOLD_BUTTON_GRADIENT_STYLE,
          }}
        >
          KIRIM KONFIRMASI
        </div>
      </div>
    </div>
  );
};

CraftRoyalGoldRsvpSection.craft = {
  displayName: "Royal Gold RSVP",
  rules: { canDrag: () => true, canDrop: () => true },
};

// 9. Royal Gold Wishes / Ucapan & Doa Section (46:5466)
export const CraftRoyalGoldWishesSection: UserComponent<any> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.wishes || props;
  const title = data.title ?? props.title ?? "UCAPAN & DOA";

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-wishes"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`relative w-full max-w-[390px] mx-auto min-h-[600px] bg-[#0b1b3a] px-6 py-12 flex flex-col items-center text-center cursor-pointer transition-all ${
        selected ? "ring-2 ring-[#c9a24b] ring-offset-2 ring-offset-[#0b1b3a]" : "hover:outline hover:outline-dashed hover:outline-[#c9a24b]/60"
      }`}
    >
      <h2
        className="text-[18px] font-bold text-[#ebd79a] tracking-[3px] uppercase"
        style={{ fontFamily: "'Playfair Display', serif" }}
      >
        {title}
      </h2>

      <RoyalGoldDivider className="mt-3 mb-6" />

      <div className="relative w-[342px] max-w-full bg-[#152b55] border border-[#c9a24b] rounded-[4px] p-5 text-left space-y-4">
        <div className="absolute inset-[5px] border-[0.6px] border-[#c9a24b] rounded-[2px] pointer-events-none" />
        <div>
          <label
            className="block text-[10px] font-semibold text-[#ebd79a] tracking-[1.5px] uppercase mb-1.5"
            style={{ fontFamily: "'Inter', sans-serif" }}
          >
            NAMA
          </label>
          <div
            className="w-full h-[38px] bg-[#0b1b3a] border border-[#c9a24b] rounded-[4px] px-3 flex items-center text-[13px] italic text-[#ede3cc]"
            style={{ fontFamily: "'Cormorant Garamond', serif" }}
          >
            Nama
          </div>
        </div>
        <div>
          <label
            className="block text-[10px] font-semibold text-[#ebd79a] tracking-[1.5px] uppercase mb-1.5"
            style={{ fontFamily: "'Inter', sans-serif" }}
          >
            UCAPAN
          </label>
          <div
            className="w-full h-[78px] bg-[#0b1b3a] border border-[#c9a24b] rounded-[4px] p-3 text-[13px] italic text-[#ede3cc]"
            style={{ fontFamily: "'Cormorant Garamond', serif" }}
          >
            Tulis ucapan dan doa...
          </div>
        </div>
        <div
          className="w-full h-[40px] rounded-[4px] flex items-center justify-center text-[11px] font-semibold text-[#06112a] tracking-[2px] uppercase"
          style={{
            fontFamily: "'Inter', sans-serif",
            ...ROYAL_GOLD_BUTTON_GRADIENT_STYLE,
          }}
        >
          KIRIM UCAPAN
        </div>
      </div>

      <div className="w-[342px] max-w-full mt-6 space-y-4 text-left">
        <div className="border-l-2 border-[#c9a24b] pl-3.5 py-0.5">
          <h4 className="text-[13px] font-bold text-[#ebd79a]" style={{ fontFamily: "'Playfair Display', serif" }}>
            Bu Retno
          </h4>
          <p className="text-[13px] text-[#f6f0e1] mt-0.5" style={{ fontFamily: "'Cormorant Garamond', serif" }}>
            Selamat menempuh hidup baru, semoga bahagia selalu.
          </p>
        </div>
        <div className="border-l-2 border-[#c9a24b] pl-3.5 py-0.5">
          <h4 className="text-[13px] font-bold text-[#ebd79a]" style={{ fontFamily: "'Playfair Display', serif" }}>
            Mas Dimas
          </h4>
          <p className="text-[13px] text-[#f6f0e1] mt-0.5" style={{ fontFamily: "'Cormorant Garamond', serif" }}>
            Barakallah untuk Nara dan pasangan, langgeng sampai tua.
          </p>
        </div>
      </div>
    </div>
  );
};

CraftRoyalGoldWishesSection.craft = {
  displayName: "Royal Gold Wishes",
  rules: { canDrag: () => true, canDrop: () => true },
};

// 10. Royal Gold Digital Gift / Kirim Hadiah Section (46:5485)
export const CraftRoyalGoldGiftSection: UserComponent<any> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.gift || props;
  const title = data.title ?? props.title ?? "KIRIM HADIAH";
  const introText =
    data.introText ??
    props.introText ??
    "Doa restu Anda adalah hadiah terindah. Namun bila ingin mengirimkan tanda kasih:";
  const bankName = data.bankName ?? data.bank1Name ?? props.bankName ?? "BCA";
  const accountHolder = data.accountHolder ?? data.bank1Holder ?? props.accountHolder ?? "Dimas Adi Pratama";
  const accountNumber = data.accountNumber ?? data.bank1Account ?? props.accountNumber ?? "1234 5678 90";

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-digital-gift"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`relative w-full max-w-[390px] mx-auto min-h-[400px] bg-[#f6f0e1] text-[#0b1b3a] px-6 py-12 flex flex-col items-center text-center cursor-pointer transition-all ${
        selected ? "ring-2 ring-[#c9a24b] ring-offset-2 ring-offset-[#f6f0e1]" : "hover:outline hover:outline-dashed hover:outline-[#c9a24b]/60"
      }`}
    >
      <h2
        className="text-[18px] font-bold text-[#0b1b3a] tracking-[3px] uppercase"
        style={{ fontFamily: "'Playfair Display', serif" }}
      >
        {title}
      </h2>

      <RoyalGoldDivider className="mt-3 mb-3" />

      <p
        className="text-[13px] italic text-[#152b55] leading-[18px] max-w-[300px] mb-6"
        style={{ fontFamily: "'Cormorant Garamond', serif" }}
      >
        {introText}
      </p>

      <div className="relative w-[342px] max-w-full min-h-[190px] bg-[#0b1b3a] border border-[#c9a24b] rounded-[4px] p-6 flex flex-col items-center justify-center text-center">
        <div className="absolute inset-[5px] border-[0.6px] border-[#c9a24b] rounded-[2px] pointer-events-none" />
        <p
          className="text-[13px] italic text-[#ebd79a]"
          style={{ fontFamily: "'Cormorant Garamond', serif" }}
        >
          {bankName} a.n {accountHolder}
        </p>
        <p
          className="text-[32px] font-bold tracking-[3px] my-3"
          style={{
            fontFamily: "'Playfair Display', serif",
            ...ROYAL_GOLD_GRADIENT_TEXT_STYLE,
          }}
        >
          {accountNumber}
        </p>
        <div
          className="w-[240px] h-[36px] rounded-[4px] flex items-center justify-center text-[10px] font-semibold text-[#06112a] tracking-[1.5px] uppercase"
          style={{
            fontFamily: "'Inter', sans-serif",
            ...ROYAL_GOLD_BUTTON_GRADIENT_STYLE,
          }}
        >
          SALIN NOMOR REKENING
        </div>
      </div>
    </div>
  );
};

CraftRoyalGoldGiftSection.craft = {
  displayName: "Royal Gold Gift",
  rules: { canDrag: () => true, canDrop: () => true },
};

// 11. Royal Gold Closing / Penutup Section (46:5495)
export const CraftRoyalGoldClosingSection: UserComponent<any> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.closing || props;
  const title = data.title ?? props.title ?? "Terima Kasih";
  const message =
    data.message ??
    props.message ??
    "Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu.";
  const coupleName = data.coupleName ?? props.coupleName ?? "Nara & Dimas";

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-closing"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`relative w-full max-w-[390px] mx-auto min-h-[440px] bg-[#06112a] px-6 py-12 flex flex-col items-center justify-center text-center overflow-hidden cursor-pointer transition-all ${
        selected ? "ring-2 ring-[#c9a24b] ring-offset-2 ring-offset-[#06112a]" : "hover:outline hover:outline-dashed hover:outline-[#c9a24b]/60"
      }`}
    >
      <div className="relative w-[110px] h-[110px] flex items-center justify-center mb-4">
        <img src="/templates/royal_gold/crest-outer.svg" alt="" className="absolute inset-0 w-full h-full block" />
        <img src="/templates/royal_gold/crest-inner.svg" alt="" className="absolute left-[6px] top-[6px] w-[98px] h-[98px] block" />
        <span
          className="text-[30px] leading-none font-normal"
          style={{
            fontFamily: "'Pinyon Script', cursive",
            ...ROYAL_GOLD_GRADIENT_TEXT_STYLE,
          }}
        >
          N &amp; D
        </span>
      </div>

      <h2
        className="text-[56px] leading-tight font-normal"
        style={{
          fontFamily: "'Pinyon Script', cursive",
          ...ROYAL_GOLD_GRADIENT_TEXT_STYLE,
        }}
      >
        {title}
      </h2>

      <RoyalGoldDivider className="my-3" />

      <p
        className="text-[14px] text-[#ede3cc] leading-[20px] max-w-[290px]"
        style={{ fontFamily: "'Cormorant Garamond', serif" }}
      >
        {message}
      </p>

      <p
        className="text-[36px] text-[#ebd79a] leading-tight mt-4 font-normal"
        style={{ fontFamily: "'Pinyon Script', cursive" }}
      >
        {coupleName}
      </p>

      <RoyalGoldDecoCorner position="bl" size={56} className="absolute left-[16px] bottom-[16px]" />
      <RoyalGoldDecoCorner position="br" size={56} className="absolute right-[16px] bottom-[16px]" />
    </div>
  );
};

CraftRoyalGoldClosingSection.craft = {
  displayName: "Royal Gold Closing",
  rules: { canDrag: () => true, canDrop: () => true },
};

// ============================================================================
// LAVICIA (NADINE & DIMAS - BOTANICAL GARDEN MEDIUM TEMPLATE) CRAFT COMPONENTS
// ============================================================================
import { LaviciaWindStyles } from "@/app/(partner)/templates/components/LaviciaInvitation";

export const CraftLaviciaContainer: UserComponent<{ children?: React.ReactNode }> = ({
  children,
}) => {
  const {
    connectors: { connect },
  } = useNode();

  return (
    <div
      ref={(dom) => {
        if (dom) connect(dom);
      }}
      className="min-h-full w-full bg-[#f5f5f5] text-[#2d312b] flex flex-col select-none relative overflow-hidden"
      style={{ fontFamily: "'EB Garamond', Georgia, serif" }}
    >
      <LaviciaWindStyles />
      {children}
    </div>
  );
};

CraftLaviciaContainer.craft = {
  displayName: "Lavicia Canvas",
  rules: {
    canDrag: () => false,
  },
};

// 1. Lavicia Cover Section (171:1746)
export const CraftLaviciaCoverSection: UserComponent<any> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.cover || props;
  const inviteeBadge = data.inviteeBadge ?? props.inviteeBadge ?? "Kepada Yth.";
  const inviteeName = data.inviteeName ?? props.inviteeName ?? "[Nama Tamu]";
  const theWeddingOf = data.theWeddingOf ?? props.theWeddingOf ?? "THE WEDDING OF";
  const coupleTitle = data.coupleTitle ?? props.coupleTitle ?? "Nadine & Dimas";
  const eventDate = data.eventDate ?? props.eventDate ?? "December 31st, 2024";
  const openButtonText = data.openButtonText ?? props.openButtonText ?? "Buka Undangan";
  const heroImage = data.heroImage || props.heroImage || "/templates/lavicia/cover-couple.jpg";

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-cover"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`relative w-full max-w-[390px] mx-auto h-[836px] bg-[#f5f5f5] overflow-hidden cursor-pointer transition-all ${
        selected
          ? "ring-2 ring-[#4a5146] ring-offset-2 ring-offset-[#f5f5f5]"
          : "hover:outline hover:outline-dashed hover:outline-[#4a5146]/60"
      }`}
    >
      {/* Top Hanging Foliage with Wind Sway */}
      <div className="absolute left-0 top-0 w-[390px] h-[390px] pointer-events-none z-10 overflow-hidden">
        <img
          src="/templates/lavicia/cover-top-foliage.png"
          alt=""
          className="w-full h-full object-cover lavicia-wind-canopy"
        />
      </div>

      {/* Kepada Yth. + [Nama Tamu] */}
      <div className="absolute left-[138px] top-[151px] w-[114px] text-center z-20">
        <p
          className="text-[12px] text-[#2d312b] leading-[15px]"
          style={{ fontFamily: "'EB Garamond', serif" }}
        >
          {inviteeBadge}
        </p>
        <p
          className="text-[12px] font-bold text-[#2d312b] leading-[15px] mt-[3px]"
          style={{ fontFamily: "'EB Garamond', serif" }}
        >
          {inviteeName}
        </p>
      </div>

      {/* THE WEDDING OF */}
      <p
        className="absolute left-0 right-0 top-[209px] text-center text-[15px] font-medium text-[#2d312b] tracking-[1.2px] uppercase leading-[19.5px] z-20"
        style={{ fontFamily: "'EB Garamond', serif" }}
      >
        {theWeddingOf}
      </p>

      {/* Center Arch Frame + Couple Photo + Swaying Flowers */}
      <div className="absolute left-[49px] top-[239.5px] w-[292px] h-[376px] z-20">
        {/* Arched Couple Photo */}
        <div className="absolute left-[31px] top-0 w-[230px] h-[346px] rounded-t-[200px] border border-[#2d312b] overflow-hidden shadow-[0px_4px_4px_rgba(0,0,0,0.25)] bg-[#e8e6df]">
          <img
            src={heroImage}
            alt={coupleTitle}
            className="w-full h-full object-cover object-top"
          />
        </div>

        {/* Left Floral Stem */}
        <div
          className="absolute flex items-center justify-center pointer-events-none"
          style={{
            left: "7.38px",
            top: "145.65px",
            width: "127.243px",
            height: "205.847px",
          }}
        >
          <div className="rotate-[14.23deg] lavicia-wind-stem-left">
            <img
              src="/templates/lavicia/floral-left.png"
              alt=""
              className="w-[84px] h-[191px] object-cover"
            />
          </div>
        </div>

        {/* Right Floral Stem */}
        <div
          className="absolute flex items-center justify-center pointer-events-none"
          style={{
            left: "163px",
            top: "139px",
            width: "146.979px",
            height: "212.199px",
          }}
        >
          <div className="-scale-y-100 rotate-[160.15deg] lavicia-wind-stem-right">
            <img
              src="/templates/lavicia/floral-right.png"
              alt=""
              className="w-[86.993px] h-[193.757px] object-cover"
            />
          </div>
        </div>

        {/* Bottom Floral Garland */}
        <div className="absolute left-[11px] top-[242px] w-[270px] h-[135px] pointer-events-none">
          <img
            src="/templates/lavicia/floral-bottom.png"
            alt=""
            className="w-full h-full object-cover lavicia-wind-garland"
          />
        </div>
      </div>

      {/* Nadine & Dimas + Date */}
      <div className="absolute left-0 right-0 top-[631.5px] flex flex-col items-center text-center z-20">
        <h2
          className="text-[48px] font-bold text-[#2d312b] leading-[48px]"
          style={{ fontFamily: "'Tangerine', cursive" }}
        >
          {coupleTitle}
        </h2>
        <p
          className="text-[14px] font-semibold text-[#2d312b] leading-[18.2px] mt-[8px]"
          style={{ fontFamily: "'EB Garamond', serif" }}
        >
          {eventDate}
        </p>
      </div>

      {/* Buka Undangan Button */}
      <div className="absolute left-1/2 -translate-x-1/2 top-[733.7px] z-20">
        <div
          className="bg-[#f5f5f5] border border-[#2d312b] rounded-full px-[24px] py-[8px] text-[12px] font-semibold text-[#2d312b]"
          style={{ fontFamily: "'EB Garamond', serif" }}
        >
          {openButtonText}
        </div>
      </div>
    </div>
  );
};

CraftLaviciaCoverSection.craft = {
  displayName: "Lavicia Cover",
  rules: { canDrag: () => true, canDrop: () => true },
};

// 2. Lavicia Greeting - Opening Section (171:1761)
export const CraftLaviciaOpeningSection: UserComponent<any> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.opening || props;
  const inviteeName = data.inviteeName ?? props.inviteeName ?? "[Nama Tamu]";
  const salamTitle =
    data.salamTitle ??
    props.salamTitle ??
    "Assalamu’alaikum Warahmatullahi Wabarakatuh";
  const salamBody =
    data.salamBody ??
    props.salamBody ??
    "By the grace and blessing of Allah SWT, we warmly invite you to attend and share in the joyous celebration of our wedding.";

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-opening"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`relative w-full max-w-[390px] mx-auto h-[300px] bg-[#f5f5f5] overflow-hidden cursor-pointer transition-all ${
        selected
          ? "ring-2 ring-[#4a5146] ring-offset-2 ring-offset-[#f5f5f5]"
          : "hover:outline hover:outline-dashed hover:outline-[#4a5146]/60"
      }`}
    >
      {/* Paper Texture */}
      <img
        src="/templates/lavicia/bg-texture.png"
        alt=""
        className="absolute inset-0 w-full h-full object-cover pointer-events-none"
      />

      {/* Top Olive Header Bar */}
      <div className="relative z-10 w-full h-[35px] bg-[#4a5146] flex items-center justify-center gap-[3px] text-[12px] text-[#f5f5f5]">
        <span>Dear,</span>
        <span className="font-bold">{inviteeName}</span>
      </div>

      {/* Greeting Body */}
      <div className="relative z-10 px-[28px] pt-[33px] flex flex-col items-center text-center">
        <h2
          className="text-[40px] font-bold text-[#2d312b] leading-[40px] max-w-[334px]"
          style={{ fontFamily: "'Tangerine', cursive" }}
        >
          {salamTitle}
        </h2>
        <p
          className="text-[12px] font-normal text-[#2d312b] leading-[15.6px] max-w-[334px] mt-[24px]"
          style={{ fontFamily: "'EB Garamond', serif" }}
        >
          {salamBody}
        </p>
      </div>
    </div>
  );
};

CraftLaviciaOpeningSection.craft = {
  displayName: "Lavicia Opening",
  rules: { canDrag: () => true, canDrop: () => true },
};

// 3. Lavicia Event Introduction - The Wedding Of / Couple Section (171:1767)
export const CraftLaviciaCoupleSection: UserComponent<any> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.couple || props;
  const title = data.title ?? props.title ?? "The Wedding Of";
  const introText =
    data.introText ??
    props.introText ??
    "With the blessing of Allah SWT and the prayers of our beloved parents, we joyfully unite in marriage:";
  const brideFullName = data.brideFullName ?? props.brideFullName ?? "Nadine Aurellia";
  const brideParents =
    data.brideParents ??
    props.brideParents ??
    "Putri Pertama dari\nBapak Mempelai & Ibu Mempelai";
  const brideInstagram = data.brideInstagram ?? props.brideInstagram ?? "@instagram";
  const brideImage = data.brideImage || props.brideImage || "/templates/lavicia/profile-nadine.png";
  const groomFullName = data.groomFullName ?? props.groomFullName ?? "Dimas Anggara";
  const groomParents =
    data.groomParents ??
    props.groomParents ??
    "Putra Pertama dari\nBapak Mempelai & Ibu Mempelai";
  const groomInstagram = data.groomInstagram ?? props.groomInstagram ?? "@instagram";
  const groomImage = data.groomImage || props.groomImage || "/templates/lavicia/profile-dimas.png";

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-bride-groom"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`relative w-full max-w-[390px] mx-auto h-[1200.57px] bg-[#f5f5f5] overflow-hidden cursor-pointer transition-all ${
        selected
          ? "ring-2 ring-[#4a5146] ring-offset-2 ring-offset-[#f5f5f5]"
          : "hover:outline hover:outline-dashed hover:outline-[#4a5146]/60"
      }`}
    >
      {/* Paper Texture */}
      <img
        src="/templates/lavicia/bg-texture.png"
        alt=""
        className="absolute inset-0 w-full h-full object-cover pointer-events-none"
      />

      {/* Left Decorative Branch (Groom Side) */}
      <div
        className="absolute flex items-center justify-center pointer-events-none z-10"
        style={{
          left: "-125px",
          top: "596.95px",
          width: "306.87px",
          height: "603.757px",
        }}
      >
        <div className="rotate-[10.42deg] lavicia-wind-stem-left">
          <img
            src="/templates/lavicia/groom-leaf.png"
            alt=""
            className="w-[205px] h-[576px] object-cover opacity-50"
          />
        </div>
      </div>

      {/* Right Decorative Branch (Bride Side) */}
      <div
        className="absolute flex items-center justify-center pointer-events-none z-10"
        style={{
          left: "166px",
          top: "30.95px",
          width: "391.471px",
          height: "623.956px",
        }}
      >
        <div className="-scale-y-100 rotate-[150.7deg] lavicia-wind-stem-right">
          <img
            src="/templates/lavicia/bride-leaf.png"
            alt=""
            className="w-[144.324px] h-[576px] object-cover opacity-50"
          />
        </div>
      </div>

      {/* Heading & Intro */}
      <div className="relative z-20 pt-[63px] px-[28px] flex flex-col items-center text-center">
        <h2
          className="text-[40px] font-bold text-[#2d312b] leading-[40px]"
          style={{ fontFamily: "'Tangerine', cursive" }}
        >
          {title}
        </h2>
        <p
          className="text-[12px] text-[#2d312b] leading-[15.6px] max-w-[334px] mt-[16px]"
          style={{ fontFamily: "'EB Garamond', serif" }}
        >
          {introText}
        </p>

        {/* Bride Block */}
        <div className="mt-[28px] flex flex-col items-center">
          <div className="w-[197px] h-[277.684px] relative flex items-center justify-center">
            <img
              src={brideImage}
              alt={brideFullName}
              className="w-full h-full object-contain lavicia-wind-wreath"
            />
          </div>
          <h3
            className="text-[40px] font-bold text-[#2d312b] leading-[40px] mt-[14px]"
            style={{ fontFamily: "'Tangerine', cursive" }}
          >
            {brideFullName}
          </h3>
          <p
            className="text-[12px] text-[#2d312b] leading-[15.6px] whitespace-pre-line mt-[10px]"
            style={{ fontFamily: "'EB Garamond', serif" }}
          >
            {brideParents}
          </p>
          <span
            className="mt-[10px] px-[12px] py-[4px] rounded-full bg-[#f5f5f5] border border-[#2d312b] text-[12px] text-[#2d312b] leading-[15.6px]"
            style={{ fontFamily: "'EB Garamond', serif" }}
          >
            {brideInstagram}
          </span>
        </div>

        {/* Ampersand */}
        <p
          className="text-[48px] font-bold text-[#2d312b] leading-[48px] my-[26px]"
          style={{ fontFamily: "'Tangerine', cursive" }}
        >
          &amp;
        </p>

        {/* Groom Block */}
        <div className="flex flex-col items-center">
          <div className="w-[197px] h-[277.684px] relative flex items-center justify-center">
            <img
              src={groomImage}
              alt={groomFullName}
              className="w-full h-full object-contain lavicia-wind-wreath"
            />
          </div>
          <h3
            className="text-[40px] font-bold text-[#2d312b] leading-[40px] mt-[14px]"
            style={{ fontFamily: "'Tangerine', cursive" }}
          >
            {groomFullName}
          </h3>
          <p
            className="text-[12px] text-[#2d312b] leading-[15.6px] whitespace-pre-line mt-[10px]"
            style={{ fontFamily: "'EB Garamond', serif" }}
          >
            {groomParents}
          </p>
          <span
            className="mt-[10px] px-[12px] py-[4px] rounded-full bg-[#f5f5f5] border border-[#2d312b] text-[12px] text-[#2d312b] leading-[15.6px]"
            style={{ fontFamily: "'EB Garamond', serif" }}
          >
            {groomInstagram}
          </span>
        </div>
      </div>
    </div>
  );
};

CraftLaviciaCoupleSection.craft = {
  displayName: "Lavicia Couple",
  rules: { canDrag: () => true, canDrop: () => true },
};

// 4. Lavicia Event Details - Save The Date, Akad, Resepsi Section (171:1785)
export const CraftLaviciaEventDetailsSection: UserComponent<any> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.eventDetails || props;
  const title = data.title ?? props.title ?? "Save The Date";
  const saveTheDateLabel = data.saveTheDateLabel ?? props.saveTheDateLabel ?? "December 31st, 2025";
  const countDays = data.countDays ?? props.countDays ?? "30";
  const countHours = data.countHours ?? props.countHours ?? "19";
  const countMinutes = data.countMinutes ?? props.countMinutes ?? "56";
  const countSeconds = data.countSeconds ?? props.countSeconds ?? "21";

  const akadTitle = data.akadTitle ?? props.akadTitle ?? "Akad Nikah";
  const akadDate = data.akadDate ?? props.akadDate ?? "Sabtu, 30 Desember 2024";
  const akadTime = data.akadTime ?? props.akadTime ?? "09.00 - 12.00";
  const akadVenue = data.akadVenue ?? props.akadVenue ?? "Ballroom Hotel Grand Dafam Q";
  const akadAddress = data.akadAddress ?? props.akadAddress ?? "Jln. Gatot Subroto";

  const resepsiTitle = data.resepsiTitle ?? props.resepsiTitle ?? "Resepsi";
  const resepsiDate = data.resepsiDate ?? props.resepsiDate ?? "Sabtu, 30 Desember 2024";
  const resepsiTime = data.resepsiTime ?? props.resepsiTime ?? "09.00 - 12.00";
  const resepsiVenue = data.resepsiVenue ?? props.resepsiVenue ?? "Ballroom Hotel Grand Dafam Q";
  const resepsiAddress = data.resepsiAddress ?? props.resepsiAddress ?? "Jln. Gatot Subroto";

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-event-details"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`relative w-full max-w-[390px] mx-auto h-[1160.77px] bg-[#f5f5f5] overflow-hidden cursor-pointer transition-all ${
        selected
          ? "ring-2 ring-[#4a5146] ring-offset-2 ring-offset-[#f5f5f5]"
          : "hover:outline hover:outline-dashed hover:outline-[#4a5146]/60"
      }`}
    >
      {/* Background Texture */}
      <img
        src="/templates/lavicia/event-bg.png"
        alt=""
        className="absolute inset-0 w-full h-full object-cover pointer-events-none"
      />

      {/* Top Hanging Foliage */}
      <div className="absolute left-0 top-[4px] w-[390px] h-[390px] pointer-events-none z-10 overflow-hidden">
        <img
          src="/templates/lavicia/cover-top-foliage.png"
          alt=""
          className="w-full h-full object-cover lavicia-wind-canopy"
        />
      </div>

      {/* Save The Date Oval Floral Frame */}
      <div className="relative z-20 pt-[63px] flex flex-col items-center text-center">
        <div className="relative w-[334px] h-[495.524px] flex flex-col items-center justify-center">
          <img
            src="/templates/lavicia/save-date-frame.png"
            alt="Save The Date Frame"
            className="absolute inset-0 w-full h-full object-contain pointer-events-none lavicia-wind-wreath"
          />

          <div className="relative z-10 w-[198px] flex flex-col items-center text-center">
            <h2
              className="text-[40px] font-bold text-[#2d312b] leading-[40px]"
              style={{ fontFamily: "'Tangerine', cursive" }}
            >
              {title}
            </h2>
            <p
              className="text-[16px] font-semibold text-[#2d312b] leading-[20.8px] mt-[8px]"
              style={{ fontFamily: "'EB Garamond', serif" }}
            >
              {saveTheDateLabel}
            </p>

            {/* 2x2 Countdown Grid */}
            <div className="grid grid-cols-2 gap-x-[24px] gap-y-[12px] mt-[16px] w-[140px]">
              <div className="flex flex-col items-center">
                <span className="text-[28px] font-medium text-[#2d312b] leading-[36.4px]">
                  {countDays}
                </span>
                <span className="text-[12px] font-medium text-[#2d312b] leading-[15.6px]">
                  Day
                </span>
              </div>
              <div className="flex flex-col items-center">
                <span className="text-[28px] font-medium text-[#2d312b] leading-[36.4px]">
                  {countHours}
                </span>
                <span className="text-[12px] font-medium text-[#2d312b] leading-[15.6px]">
                  Hour
                </span>
              </div>
              <div className="flex flex-col items-center">
                <span className="text-[28px] font-medium text-[#2d312b] leading-[36.4px]">
                  {countMinutes}
                </span>
                <span className="text-[12px] font-medium text-[#2d312b] leading-[15.6px]">
                  Minute
                </span>
              </div>
              <div className="flex flex-col items-center">
                <span className="text-[28px] font-medium text-[#2d312b] leading-[36.4px]">
                  {countSeconds}
                </span>
                <span className="text-[12px] font-medium text-[#2d312b] leading-[15.6px]">
                  Second
                </span>
              </div>
            </div>

            <div className="mt-[18px] bg-[#f5f5f5] border border-[#2d312b] rounded-full px-[16px] py-[6px] text-[12px] text-[#2d312b] leading-[15.6px]">
              Simpan di Kalender
            </div>
          </div>
        </div>
      </div>

      {/* Akad Nikah & Resepsi Side Foliage + Content */}
      <div className="relative z-20 mt-[40px] px-[28px] flex flex-col items-center text-center">
        {/* Left Leaf */}
        <div
          className="absolute flex items-center justify-center pointer-events-none"
          style={{
            left: "-125px",
            top: "-18px",
            width: "306.87px",
            height: "603.757px",
          }}
        >
          <div className="rotate-[10.42deg] lavicia-wind-stem-left">
            <img
              src="/templates/lavicia/groom-leaf.png"
              alt=""
              className="w-[205px] h-[576px] object-cover opacity-50"
            />
          </div>
        </div>

        {/* Right Leaf */}
        <div
          className="absolute flex items-center justify-center pointer-events-none"
          style={{
            left: "208.13px",
            top: "-18px",
            width: "306.87px",
            height: "603.757px",
          }}
        >
          <div className="-scale-y-100 rotate-[169.58deg] lavicia-wind-stem-right">
            <img
              src="/templates/lavicia/groom-leaf.png"
              alt=""
              className="w-[205px] h-[576px] object-cover opacity-50"
            />
          </div>
        </div>

        {/* Akad Nikah Block */}
        <div className="relative z-10 w-[238px] flex flex-col items-center text-center">
          <h3
            className="text-[40px] font-bold text-[#2d312b] leading-[40px]"
            style={{ fontFamily: "'Tangerine', cursive" }}
          >
            {akadTitle}
          </h3>
          <div className="mt-[16px] space-y-[4px] text-[14px] font-medium text-[#2d312b] leading-[18.2px]">
            <p>{akadDate}</p>
            <p>{akadTime}</p>
          </div>
          <div className="mt-[12px] space-y-[4px] text-[#2d312b]">
            <p className="text-[14px] font-semibold leading-[18.2px]">{akadVenue}</p>
            <p className="text-[12px] font-normal leading-[15.6px]">{akadAddress}</p>
          </div>
          <span className="mt-[16px] bg-[#f5f5f5] border border-[#2d312b] rounded-full px-[16px] py-[6px] text-[12px] text-[#2d312b] leading-[15.6px]">
            Show Location
          </span>
        </div>

        {/* Resepsi Block */}
        <div className="relative z-10 w-[238px] flex flex-col items-center text-center mt-[48px]">
          <h3
            className="text-[40px] font-bold text-[#2d312b] leading-[40px]"
            style={{ fontFamily: "'Tangerine', cursive" }}
          >
            {resepsiTitle}
          </h3>
          <div className="mt-[16px] space-y-[4px] text-[14px] font-medium text-[#2d312b] leading-[18.2px]">
            <p>{resepsiDate}</p>
            <p>{resepsiTime}</p>
          </div>
          <div className="mt-[12px] space-y-[4px] text-[#2d312b]">
            <p className="text-[14px] font-semibold leading-[18.2px]">{resepsiVenue}</p>
            <p className="text-[12px] font-normal leading-[15.6px]">{resepsiAddress}</p>
          </div>
          <span className="mt-[16px] bg-[#f5f5f5] border border-[#2d312b] rounded-full px-[16px] py-[6px] text-[12px] text-[#2d312b] leading-[15.6px]">
            Show Location
          </span>
        </div>
      </div>
    </div>
  );
};

CraftLaviciaEventDetailsSection.craft = {
  displayName: "Lavicia Event Details",
  rules: { canDrag: () => true, canDrop: () => true },
};

// 5. Lavicia Event Agenda / Rundown Section (175:1745)
export const CraftLaviciaRundownSection: UserComponent<any> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.rundown || props;
  const title = data.title ?? props.title ?? "Rundown";
  const tagline = data.tagline ?? props.tagline ?? "The flow of our special day";
  const items = data.items ??
    props.items ?? [
      { time: "08.30", title: "Guest Arrival", desc: "Welcome drink & registration" },
      { time: "09.00", title: "Akad Nikah", desc: "Sacred marriage ceremony" },
      { time: "10.30", title: "Family Photo Session", desc: "Blessings & group portraits" },
      { time: "11.00", title: "Reception Begins", desc: "Grand entrance & luncheon" },
      { time: "12.00", title: "Closing", desc: "Farewell & thank you" },
    ];

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-rundown"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`relative w-full max-w-[390px] mx-auto min-h-[640px] bg-[#f5f5f5] overflow-hidden cursor-pointer transition-all ${
        selected
          ? "ring-2 ring-[#4a5146] ring-offset-2 ring-offset-[#f5f5f5]"
          : "hover:outline hover:outline-dashed hover:outline-[#4a5146]/60"
      }`}
    >
      {/* Background Texture */}
      <img
        src="/templates/lavicia/bg-texture.png"
        alt=""
        className="absolute inset-0 w-full h-full object-cover pointer-events-none"
      />

      {/* Right Swaying Foliage */}
      <div
        className="absolute flex items-center justify-center pointer-events-none z-10"
        style={{
          left: "215px",
          top: "120px",
          width: "260px",
          height: "460px",
        }}
      >
        <div className="-scale-y-100 rotate-[158deg] lavicia-wind-stem-right">
          <img
            src="/templates/lavicia/bride-leaf.png"
            alt=""
            className="w-[120px] h-[420px] object-cover opacity-40"
          />
        </div>
      </div>

      {/* Content */}
      <div className="relative z-20 pt-[56px] pb-[48px] px-[28px]">
        <div className="text-center">
          <h2
            className="text-[40px] font-bold text-[#2d312b] leading-[40px]"
            style={{ fontFamily: "'Tangerine', cursive" }}
          >
            {title}
          </h2>
          <p className="text-[12px] text-[#2d312b]/80 leading-[15.6px] mt-[8px]">
            {tagline}
          </p>
        </div>

        {/* Vertical Timeline */}
        <div className="relative mt-[36px] pl-[18px]">
          <div className="absolute left-[22.5px] top-[8px] bottom-[24px] w-[1px] bg-[#4a5146]/45" />
          <div className="space-y-[26px]">
            {items.map((item: any, idx: number) => (
              <div key={idx} className="relative flex items-start gap-[20px]">
                <div className="relative z-10 mt-[3px] w-[10px] h-[10px] shrink-0 flex items-center justify-center">
                  <img
                    src={
                      idx === 0
                        ? "/templates/lavicia/timeline-dot-active.svg"
                        : "/templates/lavicia/timeline-dot.svg"
                    }
                    alt=""
                    className="w-[10px] h-[10px]"
                  />
                </div>
                <div className="flex-1 text-left">
                  <span className="inline-block px-[10px] py-[2px] rounded-full border border-[#4a5146]/60 text-[11px] font-semibold text-[#2d312b] leading-[14px]">
                    {item.time}
                  </span>
                  <h4 className="text-[15px] font-semibold text-[#2d312b] leading-[19.5px] mt-[4px]">
                    {item.title}
                  </h4>
                  <p className="text-[12px] text-[#2d312b]/75 leading-[15.6px]">
                    {item.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

CraftLaviciaRundownSection.craft = {
  displayName: "Lavicia Rundown",
  rules: { canDrag: () => true, canDrop: () => true },
};

// 6. Lavicia Location - Map Section (175:1769)
export const CraftLaviciaLocationSection: UserComponent<any> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.location || props;
  const title = data.title ?? props.title ?? "Location";
  const venueName = data.venueName ?? props.venueName ?? "Ballroom Hotel Grand Dafam Q";
  const address = data.address ?? props.address ?? "Jln. Gatot Subroto";
  const tagline =
    data.tagline ??
    props.tagline ??
    "Akad Nikah and Resepsi are held at the same venue";

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-location"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`relative w-full max-w-[390px] mx-auto h-[660px] bg-[#f5f5f5] overflow-hidden cursor-pointer transition-all ${
        selected
          ? "ring-2 ring-[#4a5146] ring-offset-2 ring-offset-[#f5f5f5]"
          : "hover:outline hover:outline-dashed hover:outline-[#4a5146]/60"
      }`}
    >
      {/* Background Texture */}
      <img
        src="/templates/lavicia/bg-texture.png"
        alt=""
        className="absolute inset-0 w-full h-full object-cover pointer-events-none"
      />

      {/* Left Swaying Foliage */}
      <div
        className="absolute flex items-center justify-center pointer-events-none z-10"
        style={{
          left: "-115px",
          top: "120px",
          width: "260px",
          height: "460px",
        }}
      >
        <div className="rotate-[12deg] lavicia-wind-stem-left">
          <img
            src="/templates/lavicia/groom-leaf.png"
            alt=""
            className="w-[170px] h-[440px] object-cover opacity-40"
          />
        </div>
      </div>

      <div className="relative z-20 pt-[52px] px-[28px] flex flex-col items-center text-center">
        <h2
          className="text-[40px] font-bold text-[#2d312b] leading-[40px]"
          style={{ fontFamily: "'Tangerine', cursive" }}
        >
          {title}
        </h2>

        {/* Map Card */}
        <div className="mt-[20px] w-[334px] h-[220px] rounded-[12px] border border-[#4a5146] overflow-hidden shadow-xs bg-[#ece9df]">
          <img
            src="/templates/lavicia/map-placeholder.svg"
            alt="Map Preview"
            className="w-full h-full object-cover"
          />
        </div>

        {/* Venue Info */}
        <h3 className="mt-[20px] text-[16px] font-semibold text-[#2d312b] leading-[20.8px]">
          {venueName}
        </h3>
        <p className="mt-[4px] text-[12px] text-[#2d312b] leading-[15.6px]">
          {address}
        </p>
        <p className="mt-[8px] text-[11px] italic text-[#2d312b]/75 leading-[14.3px]">
          {tagline}
        </p>

        <span className="mt-[20px] px-[20px] py-[8px] rounded-full bg-[#f5f5f5] border border-[#2d312b] text-[12px] font-medium text-[#2d312b]">
          Open Google Maps
        </span>
      </div>
    </div>
  );
};

CraftLaviciaLocationSection.craft = {
  displayName: "Lavicia Location",
  rules: { canDrag: () => true, canDrop: () => true },
};

// 7. Lavicia Gallery Section - Portraits of Us (175:1791)
export const CraftLaviciaGallerySection: UserComponent<any> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.gallery || props;
  const title = data.title ?? props.title ?? "Portraits of Us";
  const defaultPhotos = [
    "/templates/lavicia/foto-1.png",
    "/templates/lavicia/foto-2.png",
    "/templates/lavicia/foto-3.png",
    "/templates/lavicia/foto-4.png",
    "/templates/lavicia/foto-5.png",
    "/templates/lavicia/foto-6.png",
    "/templates/lavicia/foto-7.png",
    "/templates/lavicia/foto-8.png",
  ];
  const customImages = Array.isArray(data.images) ? data.images : [];
  const photos = defaultPhotos.map((fallback, idx) =>
    customImages[idx] && customImages[idx].trim() !== "" ? customImages[idx] : fallback
  );

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-gallery"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`relative w-full max-w-[390px] mx-auto h-[1460px] bg-[#f5f5f5] overflow-hidden cursor-pointer transition-all ${
        selected
          ? "ring-2 ring-[#4a5146] ring-offset-2 ring-offset-[#f5f5f5]"
          : "hover:outline hover:outline-dashed hover:outline-[#4a5146]/60"
      }`}
    >
      {/* Background Texture */}
      <img
        src="/templates/lavicia/event-bg.png"
        alt=""
        className="absolute inset-0 w-full h-full object-cover pointer-events-none"
      />

      {/* Heading */}
      <h2
        className="relative z-20 pt-[63px] text-center text-[40px] font-bold text-[#2d312b] leading-[40px]"
        style={{ fontFamily: "'Tangerine', cursive" }}
      >
        {title}
      </h2>

      {/* Video Player Card */}
      <div className="relative z-20 mx-auto mt-[24px] w-[334px] h-[196px] border-[8px] border-[#f5f5f5] shadow-[0px_0px_4px_rgba(0,0,0,0.35)] overflow-hidden">
        <img
          src="/templates/lavicia/video-thumb.png"
          alt="Wedding Film"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-black/25 flex flex-col items-center justify-center">
          <div className="relative w-[48px] h-[48px] flex items-center justify-center">
            <img
              src="/templates/lavicia/play-circle.svg"
              alt=""
              className="absolute inset-0 w-full h-full"
            />
            <img
              src="/templates/lavicia/play-triangle.svg"
              alt=""
              className="relative w-[16px] h-[18px] ml-[3px]"
            />
          </div>
          <span className="mt-[6px] text-[11px] text-[#f5f5f5] tracking-[1px]">
            Our Wedding Film
          </span>
        </div>
      </div>

      {/* 8 Polaroid Photos (Staggered 2-Column Layout matching Figma) */}
      <div className="relative z-20 mx-auto mt-[20px] w-[334px] h-[1082px]">
        {/* Left Column */}
        <div className="absolute left-0 top-0 w-[162px] h-[250px] border-[8px] border-[#f5f5f5] shadow-[0px_0px_4px_rgba(0,0,0,0.35)] overflow-hidden">
          <img src={photos[0]} alt="" className="w-full h-full object-cover" />
        </div>
        <div className="absolute left-0 top-[266px] w-[162px] h-[250px] border-[8px] border-[#f5f5f5] shadow-[0px_0px_4px_rgba(0,0,0,0.35)] overflow-hidden">
          <img src={photos[2]} alt="" className="w-full h-full object-cover" />
        </div>
        <div className="absolute left-0 top-[532px] w-[162px] h-[250px] border-[8px] border-[#f5f5f5] shadow-[0px_0px_4px_rgba(0,0,0,0.35)] overflow-hidden">
          <img src={photos[4]} alt="" className="w-full h-full object-cover" />
        </div>
        <div className="absolute left-0 top-[798px] w-[162px] h-[250px] border-[8px] border-[#f5f5f5] shadow-[0px_0px_4px_rgba(0,0,0,0.35)] overflow-hidden">
          <img src={photos[6]} alt="" className="w-full h-full object-cover" />
        </div>

        {/* Right Column (Staggered +34px) */}
        <div className="absolute left-[172px] top-[34px] w-[162px] h-[250px] border-[8px] border-[#f5f5f5] shadow-[0px_0px_4px_rgba(0,0,0,0.35)] overflow-hidden">
          <img src={photos[1]} alt="" className="w-full h-full object-cover" />
        </div>
        <div className="absolute left-[172px] top-[300px] w-[162px] h-[250px] border-[8px] border-[#f5f5f5] shadow-[0px_0px_4px_rgba(0,0,0,0.35)] overflow-hidden">
          <img src={photos[3]} alt="" className="w-full h-full object-cover" />
        </div>
        <div className="absolute left-[172px] top-[566px] w-[162px] h-[250px] border-[8px] border-[#f5f5f5] shadow-[0px_0px_4px_rgba(0,0,0,0.35)] overflow-hidden">
          <img src={photos[5]} alt="" className="w-full h-full object-cover" />
        </div>
        <div className="absolute left-[172px] top-[832px] w-[162px] h-[250px] border-[8px] border-[#f5f5f5] shadow-[0px_0px_4px_rgba(0,0,0,0.35)] overflow-hidden">
          <img src={photos[7]} alt="" className="w-full h-full object-cover" />
        </div>
      </div>
    </div>
  );
};

CraftLaviciaGallerySection.craft = {
  displayName: "Lavicia Gallery",
  rules: { canDrag: () => true, canDrop: () => true },
};

// 8. Lavicia RSVP Section (175:1805)
export const CraftLaviciaRsvpSection: UserComponent<any> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.rsvp || props;
  const title = data.title ?? props.title ?? "RSVP";
  const deadline = data.deadline ?? props.deadline ?? "Kindly confirm your attendance";

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-rsvp"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`relative w-full max-w-[390px] mx-auto h-[600px] bg-[#f5f5f5] overflow-hidden cursor-pointer transition-all ${
        selected
          ? "ring-2 ring-[#4a5146] ring-offset-2 ring-offset-[#f5f5f5]"
          : "hover:outline hover:outline-dashed hover:outline-[#4a5146]/60"
      }`}
    >
      {/* Background Texture */}
      <img
        src="/templates/lavicia/bg-texture.png"
        alt=""
        className="absolute inset-0 w-full h-full object-cover pointer-events-none"
      />

      <div className="relative z-20 pt-[48px] px-[28px] flex flex-col items-center text-center">
        <h2
          className="text-[40px] font-bold text-[#2d312b] leading-[40px]"
          style={{ fontFamily: "'Tangerine', cursive" }}
        >
          {title}
        </h2>
        <p className="mt-[6px] text-[12px] text-[#2d312b]/80 leading-[15.6px]">
          {deadline}
        </p>

        {/* Form Card */}
        <div className="mt-[22px] w-[334px] text-left space-y-[16px]">
          <div>
            <label className="block text-[12px] font-semibold text-[#2d312b] mb-[6px]">
              Full Name
            </label>
            <div className="w-full h-[40px] px-[14px] rounded-[8px] bg-[#faf8f1] border border-[#4a5146]/60 flex items-center text-[12px] text-[#2d312b]/60">
              Enter your name
            </div>
          </div>

          <div>
            <label className="block text-[12px] font-semibold text-[#2d312b] mb-[6px]">
              Will you attend?
            </label>
            <div className="grid grid-cols-2 gap-[10px]">
              <div className="h-[38px] rounded-full border border-[#4a5146] bg-[#4a5146] text-[#f5f5f5] text-[12px] font-medium flex items-center justify-center">
                Excited to Attend
              </div>
              <div className="h-[38px] rounded-full border border-[#4a5146]/60 bg-[#faf8f1] text-[#2d312b] text-[12px] font-medium flex items-center justify-center">
                Unable to Attend
              </div>
            </div>
          </div>

          <div>
            <label className="block text-[12px] font-semibold text-[#2d312b] mb-[6px]">
              Number of Guests
            </label>
            <div className="flex items-center justify-between w-[140px] h-[38px] px-[10px] rounded-full bg-[#faf8f1] border border-[#4a5146]/60">
              <span className="w-[24px] h-[24px] rounded-full flex items-center justify-center text-[#2d312b] font-bold">
                −
              </span>
              <span className="text-[13px] font-semibold text-[#2d312b]">2</span>
              <span className="w-[24px] h-[24px] rounded-full flex items-center justify-center text-[#2d312b] font-bold">
                +
              </span>
            </div>
          </div>

          <div className="w-full h-[40px] mt-[8px] rounded-full bg-[#4a5146] text-[#f5f5f5] text-[12px] font-semibold tracking-[0.5px] flex items-center justify-center">
            Send
          </div>
        </div>
      </div>
    </div>
  );
};

CraftLaviciaRsvpSection.craft = {
  displayName: "Lavicia RSVP",
  rules: { canDrag: () => true, canDrop: () => true },
};

// 9. Lavicia Personal Message / Voice Note Section (175:1821)
export const CraftLaviciaVoiceNoteSection: UserComponent<any> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.voiceNote || props;
  const title = data.title ?? props.title ?? "Personal Message";
  const desc =
    data.desc ??
    props.desc ??
    "Send a short voice or video note (max 10s) to share your warm wishes for the bride & groom";

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  const waveHeights = [
    10, 18, 14, 24, 30, 16, 22, 28, 12, 20, 26, 15, 19, 25, 14, 18, 12, 22, 16, 10,
  ];

  return (
    <div
      id="section-voice-note"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`relative w-full max-w-[390px] mx-auto h-[880px] bg-[#f5f5f5] overflow-hidden cursor-pointer transition-all ${
        selected
          ? "ring-2 ring-[#4a5146] ring-offset-2 ring-offset-[#f5f5f5]"
          : "hover:outline hover:outline-dashed hover:outline-[#4a5146]/60"
      }`}
    >
      {/* Background Texture */}
      <img
        src="/templates/lavicia/bg-texture.png"
        alt=""
        className="absolute inset-0 w-full h-full object-cover pointer-events-none"
      />

      {/* Right Swaying Foliage */}
      <div
        className="absolute flex items-center justify-center pointer-events-none z-10"
        style={{
          left: "225px",
          top: "180px",
          width: "250px",
          height: "460px",
        }}
      >
        <div className="-scale-y-100 rotate-[160deg] lavicia-wind-stem-right">
          <img
            src="/templates/lavicia/bride-leaf.png"
            alt=""
            className="w-[120px] h-[420px] object-cover opacity-35"
          />
        </div>
      </div>

      <div className="relative z-20 pt-[48px] px-[28px] flex flex-col items-center text-center">
        <h2
          className="text-[40px] font-bold text-[#2d312b] leading-[40px]"
          style={{ fontFamily: "'Tangerine', cursive" }}
        >
          {title}
        </h2>
        <p className="mt-[6px] text-[12px] text-[#2d312b]/80 leading-[15.6px] max-w-[290px]">
          {desc}
        </p>

        {/* Voice / Video Toggle Pill */}
        <div className="mt-[20px] w-[220px] h-[36px] p-[3px] rounded-full bg-[#e8e5dc] border border-[#4a5146]/50 grid grid-cols-2">
          <div className="rounded-full text-[12px] font-medium bg-[#4a5146] text-[#f5f5f5] flex items-center justify-center">
            Voice
          </div>
          <div className="rounded-full text-[12px] font-medium text-[#2d312b] flex items-center justify-center">
            Video
          </div>
        </div>

        {/* Recorder Card */}
        <div className="mt-[20px] w-[334px] rounded-[16px] bg-[#faf8f1] border border-[#4a5146]/60 p-[20px] flex flex-col items-center shadow-xs">
          {/* Waveform Bars */}
          <div className="h-[48px] flex items-center justify-center gap-[4px] my-[8px]">
            {waveHeights.map((h, i) => (
              <span
                key={i}
                style={{ height: `${h}px` }}
                className={`w-[3px] rounded-full ${
                  i < 13 ? "bg-[#4a5146]" : "bg-[#4a5146]/30"
                }`}
              />
            ))}
          </div>

          {/* Timer */}
          <p className="text-[13px] font-semibold text-[#2d312b] mt-[6px]">
            00:07 / 00:10
          </p>

          {/* Mic Record Button */}
          <div className="mt-[16px] w-[66px] h-[66px] rounded-full flex items-center justify-center">
            <img
              src="/templates/lavicia/btn-rekam.svg"
              alt="Record"
              className="w-[66px] h-[66px]"
            />
          </div>
          <span className="mt-[8px] text-[11px] text-[#2d312b]/75">
            Tap to record
          </span>

          {/* Re-record & Play Controls */}
          <div className="mt-[16px] flex items-center gap-[12px]">
            <span className="px-[16px] py-[6px] rounded-full border border-[#4a5146]/60 text-[11px] font-medium text-[#2d312b]">
              Re-record
            </span>
            <span className="px-[16px] py-[6px] rounded-full border border-[#4a5146]/60 text-[11px] font-medium text-[#2d312b]">
              Play
            </span>
          </div>
        </div>

        {/* Caption & Sender Input */}
        <div className="mt-[18px] w-[334px] text-left space-y-[12px]">
          <div>
            <label className="block text-[12px] font-semibold text-[#2d312b] mb-[4px]">
              Your Name
            </label>
            <div className="w-full h-[38px] px-[14px] rounded-[8px] bg-[#faf8f1] border border-[#4a5146]/60 flex items-center text-[12px] text-[#2d312b]/60">
              Your name
            </div>
          </div>
          <div>
            <label className="block text-[12px] font-semibold text-[#2d312b] mb-[4px]">
              Short Written Wish (Optional)
            </label>
            <div className="w-full h-[64px] p-[12px] rounded-[8px] bg-[#faf8f1] border border-[#4a5146]/60 text-[12px] text-[#2d312b]/60">
              Write your sweet wishes...
            </div>
          </div>

          <div className="w-full h-[40px] rounded-full bg-[#4a5146] text-[#f5f5f5] text-[12px] font-semibold flex items-center justify-center">
            Send with RSVP
          </div>
        </div>
      </div>
    </div>
  );
};

CraftLaviciaVoiceNoteSection.craft = {
  displayName: "Lavicia Voice Note",
  rules: { canDrag: () => true, canDrop: () => true },
};

// 10. Lavicia Closing - Footer Section (175:1879)
export const CraftLaviciaClosingSection: UserComponent<any> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.closing || props;
  const title = data.title ?? props.title ?? "Thank You";
  const coupleName = data.coupleName ?? props.coupleName ?? "Nadine & Dimas";
  const message =
    data.message ??
    props.message ??
    "Wassalamu’alaikum Warahmatullahi Wabarakatuh";
  const contactPerson =
    data.contactPerson ??
    props.contactPerson ??
    "For more information: [Organizer contact]";

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-closing"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`relative w-full max-w-[390px] mx-auto h-[617.35px] bg-[#f5f5f5] overflow-hidden cursor-pointer transition-all ${
        selected
          ? "ring-2 ring-[#4a5146] ring-offset-2 ring-offset-[#f5f5f5]"
          : "hover:outline hover:outline-dashed hover:outline-[#4a5146]/60"
      }`}
    >
      {/* Swaying Botanical Frame */}
      <div className="absolute left-0 top-[9px] w-[390px] h-[585px] pointer-events-none z-10 overflow-hidden">
        <img
          src="/templates/lavicia/closing-foliage.png"
          alt=""
          className="w-full h-full object-cover lavicia-wind-canopy"
        />
      </div>

      {/* Content */}
      <div className="relative z-20 pt-[63px] px-[28px] flex flex-col items-center text-center">
        <p className="text-[15px] font-medium text-[#2d312b] leading-[19.5px]">
          {title}
        </p>
        <h2
          className="text-[48px] font-bold text-[#2d312b] leading-[48px] mt-[8px]"
          style={{ fontFamily: "'Tangerine', cursive" }}
        >
          {coupleName}
        </h2>

        {/* Arched Couple Photo + Swaying Flowers */}
        <div className="relative w-[292px] h-[310px] mt-[16px]">
          <div className="absolute left-[49px] top-0 w-[193.562px] h-[258.083px] rounded-t-[200px] border border-[#2d312b] overflow-hidden shadow-[0px_4px_4px_rgba(0,0,0,0.25)] bg-[#e8e6df]">
            <img
              src={liveCtx?.sectionData?.sectionBackgrounds?.closing || "/templates/lavicia/closing-couple.jpg"}
              alt={coupleName}
              className="w-full h-full object-cover object-top"
            />
          </div>

          {/* Left Floral Stem */}
          <div
            className="absolute flex items-center justify-center pointer-events-none"
            style={{
              left: "30.72px",
              top: "123.62px",
              width: "96.265px",
              height: "155.733px",
            }}
          >
            <div className="rotate-[14.23deg] lavicia-wind-stem-left">
              <img
                src="/templates/lavicia/floral-left.png"
                alt=""
                className="w-[63.55px] h-[144.5px] object-cover"
              />
            </div>
          </div>

          {/* Right Floral Stem */}
          <div
            className="absolute flex items-center justify-center pointer-events-none"
            style={{
              left: "148.46px",
              top: "118.59px",
              width: "111.196px",
              height: "160.538px",
            }}
          >
            <div className="-scale-y-100 rotate-[160.15deg] lavicia-wind-stem-right">
              <img
                src="/templates/lavicia/floral-right.png"
                alt=""
                className="w-[65.814px] h-[146.586px] object-cover"
              />
            </div>
          </div>

          {/* Bottom Floral Garland */}
          <div className="absolute left-[33.46px] top-[196.51px] w-[204.267px] h-[102.134px] pointer-events-none">
            <img
              src="/templates/lavicia/floral-bottom.png"
              alt=""
              className="w-full h-full object-cover lavicia-wind-garland"
            />
          </div>
        </div>

        {/* Closing Salam */}
        <h3
          className="mt-[10px] text-[36px] font-bold text-[#2d312b] leading-[36px] max-w-[292px]"
          style={{ fontFamily: "'Tangerine', cursive" }}
        >
          {message}
        </h3>
        <p className="mt-[10px] text-[11px] text-[#2d312b]/80 leading-[14.3px]">
          {contactPerson}
        </p>
      </div>
    </div>
  );
};

CraftLaviciaClosingSection.craft = {
  displayName: "Lavicia Closing",
  rules: { canDrag: () => true, canDrop: () => true },
};

// ============================================================================
// 11. SOFT PASTEL FLORAL (MEDIUM TIER) CRAFT.JS COMPONENTS
// ============================================================================

export const CraftSoftPastelContainer: UserComponent<{ children?: React.ReactNode }> = ({
  children,
}) => {
  const {
    connectors: { connect, drag },
  } = useNode();

  return (
    <div
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className="w-full max-w-[390px] mx-auto bg-[#fff8f2] text-[#4a3550] relative overflow-x-hidden select-none"
    >
      <SoftPastelWindStyles />
      {children}
    </div>
  );
};

CraftSoftPastelContainer.craft = {
  displayName: "Soft Pastel Container",
  rules: {
    canMoveIn: () => true,
  },
};

// 11.1 Cover Section (46:5928 - 390 x 780)
export const CraftSoftPastelCoverSection: UserComponent<any> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.cover || props;
  const tagline = data.theWeddingOf ?? data.tagline ?? props.theWeddingOf ?? props.tagline ?? "THE WEDDING OF";
  const coupleTitle = data.coupleTitle ?? props.coupleTitle ?? "Nara & Dimas";
  const weddingDate = data.eventDate ?? data.weddingDate ?? props.eventDate ?? props.weddingDate ?? "Sabtu, 20 Maret 2027";
  const locationText =
    data.venue ?? data.locationText ?? props.venue ?? props.locationText ?? "Taman Bunga Cibodas, Cianjur";
  const guestLabel =
    data.inviteeBadge ?? data.guestLabel ?? props.inviteeBadge ?? props.guestLabel ?? "Kepada Yth. Bapak/Ibu/Saudara/i";
  const guestPlaceholder = data.inviteeName ?? data.guestPlaceholder ?? props.inviteeName ?? props.guestPlaceholder ?? "Nama Tamu";
  const buttonText = data.openButtonText ?? data.buttonText ?? props.openButtonText ?? props.buttonText ?? "Buka Undangan";
  const heroImage = data.heroImage ?? props.heroImage ?? "";

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-cover"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`bg-gradient-to-b from-[#fff8f2] to-[#f9dfe0] relative w-full max-w-[390px] mx-auto h-[780px] overflow-hidden cursor-pointer transition-all ${
        selected
          ? "ring-2 ring-[#e3939f] ring-offset-2 ring-offset-[#fff8f2]"
          : "hover:outline hover:outline-dashed hover:outline-[#e3939f]/60"
      }`}
    >
      {/* bg-blob-1 (46:5929) */}
      <div className="absolute left-[-80px] size-[280px] top-[300px] pointer-events-none">
        <div className="absolute inset-[-21.43%] pastel-blob-a">
          <img
            alt=""
            className="block max-w-none size-full"
            src="/templates/soft_pastel_floral/bg-blob-1.svg"
          />
        </div>
      </div>

      {/* bg-blob-2 (46:5930) */}
      <div className="absolute left-[190px] size-[260px] top-[360px] pointer-events-none">
        <div className="absolute inset-[-23.08%] pastel-blob-b">
          <img
            alt=""
            className="block max-w-none size-full"
            src="/templates/soft_pastel_floral/bg-blob-2.svg"
          />
        </div>
      </div>

      {/* bg-blob-3 (46:5931) */}
      <div className="absolute left-[60px] size-[220px] top-[560px] pointer-events-none">
        <div className="absolute inset-[-27.27%] pastel-blob-a">
          <img
            alt=""
            className="block max-w-none size-full"
            src="/templates/soft_pastel_floral/bg-blob-3.svg"
          />
        </div>
      </div>

      {/* label (46:5932) */}
      <p
        className="-translate-x-1/2 absolute font-semibold leading-[normal] left-[195px] text-[10px] text-[#7d6585] text-center top-[112px] tracking-[4px] w-[390px]"
        style={{ fontFamily: "'Nunito', sans-serif" }}
      >
        {tagline}
      </p>

      {/* photo (46:5933) */}
      <div className="absolute h-[268px] left-[95px] top-[140px] w-[200px]">
        <div className="absolute inset-[-8.96%_-17%_-16.42%_-17%]">
          <img
            alt=""
            className="block max-w-none size-full"
            src="/templates/soft_pastel_floral/cover-photo-end.svg"
          />
        </div>
        {heroImage && (
          <div className="absolute left-[6px] top-[6px] w-[188px] h-[256px] rounded-[50%] overflow-hidden">
            <img src={heroImage} alt={coupleTitle} className="w-full h-full object-cover" />
          </div>
        )}
      </div>

      {/* orn-tl (46:5934) */}
      <div className="absolute h-[220px] left-[-44px] top-[-36px] w-[240px] pointer-events-none">
        <div className="absolute inset-[-3.79%_0_0_0] pastel-wind-corner-tl">
          <img
            alt=""
            className="block max-w-none size-full"
            src="/templates/soft_pastel_floral/floral-corner-cluster.svg"
          />
        </div>
      </div>

      {/* orn-br (46:5935) */}
      <div className="absolute flex h-[183px] items-center justify-center left-[220px] top-[631px] w-[200px] pointer-events-none">
        <div className="flex-none rotate-180">
          <div className="h-[183px] relative w-[200px]">
            <div className="absolute inset-[-3.79%_0_0_0] pastel-wind-corner-br">
              <img
                alt=""
                className="block max-w-none size-full"
                src="/templates/soft_pastel_floral/floral-corner-cluster.svg"
              />
            </div>
          </div>
        </div>
      </div>

      {/* names (46:5936) */}
      <p
        className="-translate-x-1/2 absolute leading-[normal] left-[195px] not-italic text-[56px] text-[#4a3550] text-center top-[418px] w-[390px]"
        style={{ fontFamily: "'Allura', cursive" }}
      >
        {coupleTitle}
      </p>

      {/* date (46:5937) */}
      <p
        className="-translate-x-1/2 absolute font-semibold leading-[normal] left-[195px] text-[14px] text-[#4a3550] text-center top-[500px] tracking-[1.2px] w-[390px]"
        style={{ fontFamily: "'Nunito', sans-serif" }}
      >
        {weddingDate}
      </p>

      {/* place (46:5938) */}
      <p
        className="-translate-x-1/2 absolute font-medium italic leading-[normal] left-[195px] text-[16px] text-[#7d6585] text-center top-[526px] w-[390px]"
        style={{ fontFamily: "'Cormorant Garamond', serif" }}
      >
        {locationText}
      </p>

      {/* guest-card (46:5939) */}
      <div className="absolute bg-white content-stretch drop-shadow-[0px_4px_7px_rgba(74,54,79,0.08)] flex flex-col h-[56px] items-center justify-center leading-[normal] left-[75px] rounded-[28px] top-[566px] w-[240px] whitespace-nowrap">
        <p
          className="font-normal relative shrink-0 text-[10px] text-[#7d6585]"
          style={{ fontFamily: "'Nunito', sans-serif" }}
        >
          {guestLabel}
        </p>
        <p
          className="font-semibold relative shrink-0 text-[20px] text-[#4a3550]"
          style={{ fontFamily: "'Cormorant Garamond', serif" }}
        >
          {guestPlaceholder}
        </p>
      </div>

      {/* btn-buka (46:5942) */}
      <div className="absolute bg-gradient-to-r from-[#e79aae] to-[#b9a2da] content-stretch drop-shadow-[0px_6px_8px_rgba(74,54,79,0.18)] flex h-[46px] items-center justify-center left-[100px] rounded-[23px] top-[642px] w-[190px]">
        <p
          className="font-semibold leading-[normal] relative shrink-0 text-[12px] text-white tracking-[1px] whitespace-nowrap"
          style={{ fontFamily: "'Nunito', sans-serif" }}
        >
          {buttonText}
        </p>
      </div>

      {/* btn-musik (46:5944) */}
      <div className="absolute bg-white content-stretch flex items-center justify-center left-[338px] rounded-[18px] size-[36px] top-[24px]">
        <p
          className="font-normal leading-[normal] relative shrink-0 text-[15px] text-[#4a3550] whitespace-nowrap"
          style={{ fontFamily: "'Nunito', sans-serif" }}
        >
          ♪
        </p>
      </div>
    </div>
  );
};

CraftSoftPastelCoverSection.craft = {
  displayName: "Soft Pastel Cover",
  rules: { canDrag: () => true, canDrop: () => true },
};

// 11.2 Pembuka Section (46:5953 - 390 x 408)
export const CraftSoftPastelOpeningSection: UserComponent<any> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.opening || props;
  const title = data.salamTitle ?? data.title ?? props.salamTitle ?? props.title ?? "Kami Mengundang";
  const message =
    data.salamBody ??
    data.message ??
    props.salamBody ??
    props.message ??
    "Dengan memohon rahmat dan ridho Tuhan Yang Maha Esa, kami mengundang Bapak/Ibu/Saudara/i untuk hadir dan memberikan doa restu pada hari bahagia kami.";

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-opening"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`bg-[#fff8f2] content-stretch flex flex-col gap-[14px] items-center pb-[72px] pt-[120px] px-[24px] relative w-full max-w-[390px] mx-auto overflow-hidden cursor-pointer transition-all ${
        selected
          ? "ring-2 ring-[#e3939f] ring-offset-2 ring-offset-[#fff8f2]"
          : "hover:outline hover:outline-dashed hover:outline-[#e3939f]/60"
      }`}
    >
      <p
        className="leading-[normal] not-italic relative shrink-0 text-[56px] text-[#4a3550] whitespace-nowrap"
        style={{ fontFamily: "'Allura', cursive" }}
      >
        {title}
      </p>
      <SoftPastelFloralDivider />
      <p
        className="font-normal leading-[23px] relative shrink-0 text-[14px] text-[#7d6585] text-center w-[300px]"
        style={{ fontFamily: "'Nunito', sans-serif" }}
      >
        {message}
      </p>
      <div className="absolute h-[156px] left-[-30px] top-[-24px] w-[170px] pointer-events-none">
        <div className="absolute inset-[-5.35%_-24.85%_-13.04%_0] pastel-wind-corner-tl">
          <img
            alt=""
            className="block max-w-none size-full"
            src="/templates/soft_pastel_floral/pembuka-orn.svg"
          />
        </div>
      </div>
    </div>
  );
};

CraftSoftPastelOpeningSection.craft = {
  displayName: "Soft Pastel Opening",
  rules: { canDrag: () => true, canDrop: () => true },
};

// 11.3 Mempelai Section (46:5958 - 390 x 1116)
export const CraftSoftPastelCoupleSection: UserComponent<any> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.couple || liveCtx?.sectionData?.["bride-groom"] || props;
  const sectionTitle = data.title ?? data.sectionTitle ?? props.title ?? props.sectionTitle ?? "Mempelai";
  const brideName = data.brideFullName ?? data.brideName ?? props.brideFullName ?? props.brideName ?? "NARA AYU PRAMESTI";
  const brideNick = data.brideNick ?? props.brideNick ?? (String(brideName).trim().split(/\s+/)[0] || "Nara");
  const brideParents =
    data.brideParents ??
    props.brideParents ??
    "Putri kedua Bapak Hartono\n& Ibu Wulandari";
  const bridePhoto = data.brideImage ?? data.bridePhoto ?? props.brideImage ?? props.bridePhoto ?? "";

  const groomName = data.groomFullName ?? data.groomName ?? props.groomFullName ?? props.groomName ?? "DIMAS ADI PRATAMA";
  const groomNick = data.groomNick ?? props.groomNick ?? (String(groomName).trim().split(/\s+/)[0] || "Dimas");
  const groomParents =
    data.groomParents ??
    props.groomParents ??
    "Putra pertama Bapak Slamet Widodo\n& Ibu Sri Rahayu";
  const groomPhoto = data.groomImage ?? data.groomPhoto ?? props.groomImage ?? props.groomPhoto ?? "";

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  const brideLines = String(brideParents).split("\n");
  const groomLines = String(groomParents).split("\n");

  return (
    <div
      id="section-bride-groom"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`bg-[#fbeaea] content-stretch flex flex-col gap-[18px] items-center px-[24px] py-[56px] relative w-full max-w-[390px] mx-auto overflow-hidden cursor-pointer transition-all ${
        selected
          ? "ring-2 ring-[#e3939f] ring-offset-2 ring-offset-[#fbeaea]"
          : "hover:outline hover:outline-dashed hover:outline-[#e3939f]/60"
      }`}
    >
      <p
        className="font-medium italic leading-[normal] relative shrink-0 text-[32px] text-[#4a3550] text-center whitespace-nowrap"
        style={{ fontFamily: "'Cormorant Garamond', serif" }}
      >
        {sectionTitle}
      </p>
      <SoftPastelFloralDivider />

      {/* couple-Nara (46:5961) */}
      <div className="content-stretch flex flex-col gap-[8px] items-center relative shrink-0 w-[300px]">
        <div className="h-[268px] relative shrink-0 w-[200px]">
          <div className="absolute inset-[-5.22%_-11%_-11.19%_-11%]">
            <img
              alt=""
              className="block max-w-none size-full"
              src="/templates/soft_pastel_floral/photo-nara-oval.svg"
            />
          </div>
          {bridePhoto && (
            <div className="absolute left-[6px] top-[6px] w-[188px] h-[256px] rounded-[50%] overflow-hidden">
              <img src={bridePhoto} alt={brideName} className="w-full h-full object-cover" />
            </div>
          )}
          <div className="absolute left-[-26px] top-[-14px] w-[130px] h-[110px] pointer-events-none pastel-wind-mini-tl">
            <img
              alt=""
              className="absolute block inset-0 max-w-none size-full"
              src="/templates/soft_pastel_floral/floral-mini-cluster.svg"
            />
          </div>
        </div>
        <p
          className="leading-[normal] not-italic relative shrink-0 text-[48px] text-[#4a3550] whitespace-nowrap"
          style={{ fontFamily: "'Allura', cursive" }}
        >
          {brideNick}
        </p>
        <p
          className="font-semibold leading-[normal] relative shrink-0 text-[12px] text-[#7d6585] tracking-[2px] whitespace-nowrap"
          style={{ fontFamily: "'Nunito', sans-serif" }}
        >
          {brideName}
        </p>
        <div
          className="font-normal relative shrink-0 text-[13px] text-[#7d6585] text-center whitespace-nowrap"
          style={{ fontFamily: "'Nunito', sans-serif" }}
        >
          {brideLines.map((line, i) => (
            <p key={i} className="leading-[19px] mb-0">
              {line}
            </p>
          ))}
        </div>
      </div>

      {/* & (46:5968) */}
      <p
        className="leading-[normal] not-italic relative shrink-0 text-[44px] text-[#e3939f] whitespace-nowrap"
        style={{ fontFamily: "'Allura', cursive" }}
      >
        &amp;
      </p>

      {/* couple-Dimas (46:5969) */}
      <div className="content-stretch flex flex-col gap-[8px] items-center relative shrink-0 w-[300px]">
        <div className="h-[268px] relative shrink-0 w-[200px]">
          <div className="absolute inset-[-5.22%_-11%_-11.19%_-11%]">
            <img
              alt=""
              className="block max-w-none size-full"
              src="/templates/soft_pastel_floral/photo-dimas-oval.svg"
            />
          </div>
          {groomPhoto && (
            <div className="absolute left-[6px] top-[6px] w-[188px] h-[256px] rounded-[50%] overflow-hidden">
              <img src={groomPhoto} alt={groomName} className="w-full h-full object-cover" />
            </div>
          )}
          <div className="absolute left-[96px] top-[172px] w-[130px] h-[110px] flex items-center justify-center pointer-events-none">
            <div className="flex-none rotate-180">
              <div className="w-[130px] h-[110px] relative pastel-wind-mini-br">
                <img
                  alt=""
                  className="absolute block inset-0 max-w-none size-full"
                  src="/templates/soft_pastel_floral/floral-mini-cluster.svg"
                />
              </div>
            </div>
          </div>
        </div>
        <p
          className="leading-[normal] not-italic relative shrink-0 text-[48px] text-[#4a3550] whitespace-nowrap"
          style={{ fontFamily: "'Allura', cursive" }}
        >
          {groomNick}
        </p>
        <p
          className="font-semibold leading-[normal] relative shrink-0 text-[12px] text-[#7d6585] tracking-[2px] whitespace-nowrap"
          style={{ fontFamily: "'Nunito', sans-serif" }}
        >
          {groomName}
        </p>
        <div
          className="font-normal relative shrink-0 text-[13px] text-[#7d6585] text-center whitespace-nowrap"
          style={{ fontFamily: "'Nunito', sans-serif" }}
        >
          {groomLines.map((line, i) => (
            <p key={i} className="leading-[19px] mb-0">
              {line}
            </p>
          ))}
        </div>
      </div>
    </div>
  );
};

CraftSoftPastelCoupleSection.craft = {
  displayName: "Soft Pastel Couple",
  rules: { canDrag: () => true, canDrop: () => true },
};

// 11.4 Acara Section (46:5976 - 390 x 733)
export const CraftSoftPastelEventDetailsSection: UserComponent<any> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.eventDetails || liveCtx?.sectionData?.["event-details"] || props;
  const title = data.title ?? props.title ?? "Rangkaian Acara";
  const akadTitle = data.akadTitle ?? props.akadTitle ?? "Akad Nikah";
  const akadDate = data.akadDate ?? props.akadDate ?? "Sabtu, 20 Maret 2027";
  const akadTime = data.akadTime ?? props.akadTime ?? "08.00 – 10.00 WIB";
  const akadVenue = data.akadVenue ?? props.akadVenue ?? "Taman Bunga Cibodas";
  const akadAddress =
    data.akadAddress ?? props.akadAddress ?? "Jl. Raya Cibodas No. 7, Cianjur";

  const resepsiTitle = data.resepsiTitle ?? props.resepsiTitle ?? "Resepsi";
  const resepsiDate = data.resepsiDate ?? props.resepsiDate ?? "Sabtu, 20 Maret 2027";
  const resepsiTime = data.resepsiTime ?? props.resepsiTime ?? "11.00 – 14.00 WIB";
  const resepsiVenue = data.resepsiVenue ?? props.resepsiVenue ?? "Taman Bunga Cibodas";
  const resepsiAddress =
    data.resepsiAddress ?? props.resepsiAddress ?? "Jl. Raya Cibodas No. 7, Cianjur";

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-event-details"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`bg-[#fff8f2] content-stretch flex flex-col gap-[18px] items-center px-[24px] py-[56px] relative w-full max-w-[390px] mx-auto cursor-pointer transition-all ${
        selected
          ? "ring-2 ring-[#e3939f] ring-offset-2 ring-offset-[#fff8f2]"
          : "hover:outline hover:outline-dashed hover:outline-[#e3939f]/60"
      }`}
    >
      <p
        className="font-medium italic leading-[normal] relative shrink-0 text-[32px] text-[#4a3550] text-center whitespace-nowrap"
        style={{ fontFamily: "'Cormorant Garamond', serif" }}
      >
        {title}
      </p>
      <SoftPastelFloralDivider />

      {/* Card 1: Akad Nikah */}
      <div className="bg-gradient-to-b from-white to-[#fbeaea] content-stretch drop-shadow-[0px_8px_12px_rgba(74,54,79,0.12)] flex flex-col gap-[10px] items-center px-[22px] py-[24px] relative rounded-[26px] shrink-0 w-[342px]">
        <p
          className="leading-[normal] not-italic relative shrink-0 text-[40px] text-[#e3939f] whitespace-nowrap"
          style={{ fontFamily: "'Allura', cursive" }}
        >
          {akadTitle}
        </p>
        <p
          className="font-semibold leading-[normal] relative shrink-0 text-[14px] text-[#4a3550] whitespace-nowrap"
          style={{ fontFamily: "'Nunito', sans-serif" }}
        >
          {akadDate}
        </p>
        <p
          className="font-normal leading-[normal] relative shrink-0 text-[13px] text-[#7d6585] whitespace-nowrap"
          style={{ fontFamily: "'Nunito', sans-serif" }}
        >
          {akadTime}
        </p>
        <div
          className="font-medium italic relative shrink-0 text-[13px] text-[#7d6585] text-center whitespace-nowrap"
          style={{ fontFamily: "'Cormorant Garamond', serif" }}
        >
          <p className="leading-[19px] mb-0">{akadVenue}</p>
          <p className="leading-[19px]">{akadAddress}</p>
        </div>
        <div className="content-stretch flex gap-[8px] h-[38px] items-center justify-center relative shrink-0 w-[290px]">
          <div className="bg-gradient-to-r from-[#e79aae] to-[#b9a2da] content-stretch flex h-[38px] items-center justify-center relative rounded-[19px] shrink-0 w-[116px]">
            <span
              className="font-semibold leading-[normal] relative shrink-0 text-[11px] text-white tracking-[0.6px] whitespace-nowrap"
              style={{ fontFamily: "'Nunito', sans-serif" }}
            >
              Buka Peta
            </span>
          </div>
          <div className="border border-[#9c86c4] border-solid content-stretch flex h-[38px] items-center justify-center relative rounded-[19px] shrink-0 w-[158px]">
            <span
              className="font-semibold leading-[normal] relative shrink-0 text-[11px] text-[#4a3550] tracking-[0.6px] whitespace-nowrap"
              style={{ fontFamily: "'Nunito', sans-serif" }}
            >
              Simpan Kalender
            </span>
          </div>
        </div>
      </div>

      {/* Card 2: Resepsi */}
      <div className="bg-gradient-to-b from-white to-[#fbeaea] content-stretch drop-shadow-[0px_8px_12px_rgba(74,54,79,0.12)] flex flex-col gap-[10px] items-center px-[22px] py-[24px] relative rounded-[26px] shrink-0 w-[342px]">
        <p
          className="leading-[normal] not-italic relative shrink-0 text-[40px] text-[#e3939f] whitespace-nowrap"
          style={{ fontFamily: "'Allura', cursive" }}
        >
          {resepsiTitle}
        </p>
        <p
          className="font-semibold leading-[normal] relative shrink-0 text-[14px] text-[#4a3550] whitespace-nowrap"
          style={{ fontFamily: "'Nunito', sans-serif" }}
        >
          {resepsiDate}
        </p>
        <p
          className="font-normal leading-[normal] relative shrink-0 text-[13px] text-[#7d6585] whitespace-nowrap"
          style={{ fontFamily: "'Nunito', sans-serif" }}
        >
          {resepsiTime}
        </p>
        <div
          className="font-medium italic relative shrink-0 text-[13px] text-[#7d6585] text-center whitespace-nowrap"
          style={{ fontFamily: "'Cormorant Garamond', serif" }}
        >
          <p className="leading-[19px] mb-0">{resepsiVenue}</p>
          <p className="leading-[19px]">{resepsiAddress}</p>
        </div>
        <div className="content-stretch flex gap-[8px] h-[38px] items-center justify-center relative shrink-0 w-[290px]">
          <div className="bg-gradient-to-r from-[#e79aae] to-[#b9a2da] content-stretch flex h-[38px] items-center justify-center relative rounded-[19px] shrink-0 w-[116px]">
            <span
              className="font-semibold leading-[normal] relative shrink-0 text-[11px] text-white tracking-[0.6px] whitespace-nowrap"
              style={{ fontFamily: "'Nunito', sans-serif" }}
            >
              Buka Peta
            </span>
          </div>
          <div className="border border-[#9c86c4] border-solid content-stretch flex h-[38px] items-center justify-center relative rounded-[19px] shrink-0 w-[158px]">
            <span
              className="font-semibold leading-[normal] relative shrink-0 text-[11px] text-[#4a3550] tracking-[0.6px] whitespace-nowrap"
              style={{ fontFamily: "'Nunito', sans-serif" }}
            >
              Simpan Kalender
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

CraftSoftPastelEventDetailsSection.craft = {
  displayName: "Soft Pastel Event Details",
  rules: { canDrag: () => true, canDrop: () => true },
};

// 11.5 Countdown Section (46:5999 - 390 x 263)
export const CraftSoftPastelCountdownSection: UserComponent<any> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.countdown || props;
  const title = data.title ?? props.title ?? "Menuju Hari Bahagia";

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-countdown"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`bg-[#f1ecf8] content-stretch flex flex-col gap-[20px] items-center px-[24px] py-[56px] relative w-full max-w-[390px] mx-auto cursor-pointer transition-all ${
        selected
          ? "ring-2 ring-[#9c86c4] ring-offset-2 ring-offset-[#f1ecf8]"
          : "hover:outline hover:outline-dashed hover:outline-[#9c86c4]/60"
      }`}
    >
      <p
        className="font-medium italic leading-[normal] relative shrink-0 text-[32px] text-[#4a3550] text-center whitespace-nowrap"
        style={{ fontFamily: "'Cormorant Garamond', serif" }}
      >
        {title}
      </p>
      <div className="content-stretch flex gap-[10px] h-[92px] items-center justify-center leading-[normal] relative shrink-0 w-[342px] whitespace-nowrap">
        {[
          { val: "151", label: "Hari" },
          { val: "20", label: "Jam" },
          { val: "15", label: "Menit" },
          { val: "39", label: "Detik" },
        ].map((item) => (
          <div
            key={item.label}
            className="bg-white content-stretch drop-shadow-[0px_6px_8px_rgba(74,54,79,0.1)] flex flex-col h-[92px] items-center justify-center relative rounded-[24px] shrink-0 w-[76px]"
          >
            <p
              className="font-semibold relative shrink-0 text-[32px] text-[#4a3550]"
              style={{ fontFamily: "'Cormorant Garamond', serif" }}
            >
              {item.val}
            </p>
            <p
              className="font-normal relative shrink-0 text-[11px] text-[#7d6585]"
              style={{ fontFamily: "'Nunito', sans-serif" }}
            >
              {item.label}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};

CraftSoftPastelCountdownSection.craft = {
  displayName: "Soft Pastel Countdown",
  rules: { canDrag: () => true, canDrop: () => true },
};

// 11.6 Kisah Kami Section (46:6014 - 390 x 381)
export const CraftSoftPastelStorySection: UserComponent<any> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.story || props;
  const title = data.title ?? props.title ?? "Kisah Kami";
  const story1Text =
    data.story1Text ??
    props.story1Text ??
    "Kami bertemu di sebuah kelas melukis cat air di akhir pekan. Dari goresan warna yang saling bertumpuk, tumbuhlah cerita yang kini kami bawa ke pelaminan.";

  const [activeTab, setActiveTab] = useState<"Bertemu" | "Dekat" | "Melamar">("Bertemu");

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-story"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`bg-[#fff8f2] content-stretch flex flex-col gap-[16px] items-center px-[24px] py-[56px] relative w-full max-w-[390px] mx-auto cursor-pointer transition-all ${
        selected
          ? "ring-2 ring-[#e3939f] ring-offset-2 ring-offset-[#fff8f2]"
          : "hover:outline hover:outline-dashed hover:outline-[#e3939f]/60"
      }`}
    >
      <p
        className="font-medium italic leading-[normal] relative shrink-0 text-[32px] text-[#4a3550] text-center whitespace-nowrap"
        style={{ fontFamily: "'Cormorant Garamond', serif" }}
      >
        {title}
      </p>
      <SoftPastelFloralDivider />
      <div className="content-stretch flex gap-[8px] h-[36px] items-center justify-center relative shrink-0 w-[342px]">
        {(["Bertemu", "Dekat", "Melamar"] as const).map((tab) => {
          const isActive = activeTab === tab;
          return (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={`content-stretch flex h-[36px] items-center justify-center relative rounded-[18px] shrink-0 w-[96px] cursor-pointer ${
                isActive
                  ? "bg-gradient-to-r from-[#e79aae] to-[#b9a2da] text-white"
                  : "bg-[#f1ecf8] text-[#4a3550]"
              }`}
            >
              <span
                className="font-semibold leading-[normal] relative shrink-0 text-[12px] whitespace-nowrap"
                style={{ fontFamily: "'Nunito', sans-serif" }}
              >
                {tab}
              </span>
            </button>
          );
        })}
      </div>
      <div className="bg-[#fbeaea] content-stretch drop-shadow-[0px_8px_12px_rgba(74,54,79,0.12)] flex flex-col items-center px-[22px] py-[24px] relative rounded-[26px] shrink-0 w-[342px]">
        <p
          className="font-medium italic leading-[24px] relative shrink-0 text-[15px] text-[#4a3550] text-center w-[290px]"
          style={{ fontFamily: "'Cormorant Garamond', serif" }}
        >
          {story1Text}
        </p>
      </div>
    </div>
  );
};

CraftSoftPastelStorySection.craft = {
  displayName: "Soft Pastel Story",
  rules: { canDrag: () => true, canDrop: () => true },
};

// 11.7 Galeri Section (46:6026 - 390 x 839)
export const CraftSoftPastelGallerySection: UserComponent<any> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.gallery || props;
  const title = data.title ?? props.title ?? "Galeri";
  const images: string[] = data.images ?? props.images ?? [];

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-gallery"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`bg-[#fbeaea] content-stretch flex flex-col gap-[16px] items-center px-[24px] py-[56px] relative w-full max-w-[390px] mx-auto overflow-hidden cursor-pointer transition-all ${
        selected
          ? "ring-2 ring-[#e3939f] ring-offset-2 ring-offset-[#fbeaea]"
          : "hover:outline hover:outline-dashed hover:outline-[#e3939f]/60"
      }`}
    >
      <p
        className="font-medium italic leading-[normal] relative shrink-0 text-[32px] text-[#4a3550] text-center whitespace-nowrap"
        style={{ fontFamily: "'Cormorant Garamond', serif" }}
      >
        {title}
      </p>
      <SoftPastelFloralDivider />

      {/* Exact Figma coordinates inside 342x630 gallery-grid (46:6029) */}
      <div className="relative shrink-0 w-[342px] h-[630px]">
        <div className="absolute left-0 top-0 bg-gradient-to-b from-[#fbd9c3] to-[#e3939f] h-[220px] rounded-bl-[26px] rounded-br-[26px] rounded-tl-[83px] rounded-tr-[83px] shadow-[0px_6px_16px_0px_rgba(74,54,79,0.1)] w-[166px] overflow-hidden">
          {images[0] && <img src={images[0]} alt="" className="w-full h-full object-cover" />}
        </div>
        <div className="absolute left-[176px] top-0 bg-gradient-to-b from-[#d9cceb] to-[#9c86c4] h-[170px] rounded-[26px] shadow-[0px_6px_16px_0px_rgba(74,54,79,0.1)] w-[166px] overflow-hidden">
          {images[1] && <img src={images[1]} alt="" className="w-full h-full object-cover" />}
        </div>
        <div className="absolute left-0 top-[230px] h-[220px] w-[166px]">
          <div className="absolute inset-[-4.55%_-9.64%_-10%_-9.64%]">
            <img
              alt=""
              className="block max-w-none size-full"
              src="/templates/soft_pastel_floral/gallery-photo-3.svg"
            />
          </div>
          {images[2] && (
            <div className="absolute inset-0 rounded-[50%] overflow-hidden">
              <img src={images[2]} alt="" className="w-full h-full object-cover" />
            </div>
          )}
        </div>
        <div className="absolute left-[176px] top-[230px] bg-gradient-to-b from-[#fbd9c3] to-[#e3939f] h-[170px] rounded-[26px] shadow-[0px_6px_16px_0px_rgba(74,54,79,0.1)] w-[166px] overflow-hidden">
          {images[3] && <img src={images[3]} alt="" className="w-full h-full object-cover" />}
        </div>
        <div className="absolute left-0 top-[460px] bg-gradient-to-b from-[#d9cceb] to-[#9c86c4] h-[170px] rounded-[26px] shadow-[0px_6px_16px_0px_rgba(74,54,79,0.1)] w-[342px] overflow-hidden">
          {images[4] && <img src={images[4]} alt="" className="w-full h-full object-cover" />}
        </div>
      </div>

      {/* Top-right floral ornament at exact Figma position left=250 top=-6 w=130 h=110 (46:6035) */}
      <div className="absolute h-[110px] left-[250px] top-[-6px] w-[130px] pointer-events-none pastel-wind-mini-tr">
        <img
          alt=""
          className="absolute block inset-0 max-w-none size-full"
          src="/templates/soft_pastel_floral/gallery-orn.svg"
        />
      </div>
    </div>
  );
};

CraftSoftPastelGallerySection.craft = {
  displayName: "Soft Pastel Gallery",
  rules: { canDrag: () => true, canDrop: () => true },
};

// 11.8 RSVP Section (46:6036 - 390 x 489)
export const CraftSoftPastelRsvpSection: UserComponent<any> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.rsvp || props;
  const title = data.title ?? props.title ?? "Konfirmasi Kehadiran";
  const subtitle =
    data.subtitle ?? props.subtitle ?? "Mohon konfirmasi sebelum 10 Maret 2027";
  const buttonText = data.buttonText ?? props.buttonText ?? "Kirim Konfirmasi";

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-rsvp"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`bg-[#fff8f2] content-stretch flex flex-col gap-[14px] items-center px-[24px] py-[56px] relative w-full max-w-[390px] mx-auto cursor-pointer transition-all ${
        selected
          ? "ring-2 ring-[#e3939f] ring-offset-2 ring-offset-[#fff8f2]"
          : "hover:outline hover:outline-dashed hover:outline-[#e3939f]/60"
      }`}
    >
      <p
        className="font-medium italic leading-[normal] relative shrink-0 text-[32px] text-[#4a3550] text-center whitespace-nowrap"
        style={{ fontFamily: "'Cormorant Garamond', serif" }}
      >
        {title}
      </p>
      <p
        className="font-normal leading-[normal] relative shrink-0 text-[13px] text-[#7d6585] text-center whitespace-nowrap"
        style={{ fontFamily: "'Nunito', sans-serif" }}
      >
        {subtitle}
      </p>
      <div className="bg-white content-stretch drop-shadow-[0px_8px_12px_rgba(74,54,79,0.12)] flex flex-col gap-[10px] items-center px-[22px] py-[24px] relative rounded-[26px] shrink-0 w-[342px]">
        <p
          className="font-semibold leading-[normal] relative shrink-0 text-[11px] text-[#4a3550] whitespace-nowrap"
          style={{ fontFamily: "'Nunito', sans-serif" }}
        >
          Nama
        </p>
        <div className="bg-white border border-[#d9cceb] border-solid content-stretch flex h-[44px] items-center px-[14px] relative rounded-[16px] shrink-0 w-[298px]">
          <p
            className="font-normal leading-[normal] relative shrink-0 text-[12px] text-[#7d6585] whitespace-nowrap"
            style={{ fontFamily: "'Nunito', sans-serif" }}
          >
            Nama lengkap
          </p>
        </div>
        <div className="content-stretch flex gap-[8px] h-[44px] items-start relative shrink-0 w-[298px]">
          <div className="bg-gradient-to-r from-[#e79aae] to-[#b9a2da] content-stretch flex h-[44px] items-center justify-center relative rounded-[22px] shrink-0 w-[145px]">
            <p
              className="font-semibold leading-[normal] relative shrink-0 text-[11px] text-white whitespace-nowrap"
              style={{ fontFamily: "'Nunito', sans-serif" }}
            >
              Hadir
            </p>
          </div>
          <div className="border border-[#9c86c4] border-solid content-stretch flex h-[44px] items-center justify-center relative rounded-[22px] shrink-0 w-[145px]">
            <p
              className="font-semibold leading-[normal] relative shrink-0 text-[11px] text-[#4a3550] whitespace-nowrap"
              style={{ fontFamily: "'Nunito', sans-serif" }}
            >
              Tidak Hadir
            </p>
          </div>
        </div>
        <p
          className="font-semibold leading-[normal] relative shrink-0 text-[11px] text-[#4a3550] whitespace-nowrap"
          style={{ fontFamily: "'Nunito', sans-serif" }}
        >
          Jumlah tamu
        </p>
        <div className="content-stretch flex gap-[14px] h-[30px] items-center justify-center relative shrink-0 w-[110px]">
          <div className="bg-[#f1ecf8] content-stretch flex items-center justify-center relative rounded-[15px] shrink-0 size-[30px]">
            <p
              className="font-semibold leading-[normal] relative shrink-0 text-[14px] text-[#4a3550] whitespace-nowrap"
              style={{ fontFamily: "'Nunito', sans-serif" }}
            >
              −
            </p>
          </div>
          <p
            className="font-semibold leading-[normal] relative shrink-0 text-[18px] text-[#4a3550] whitespace-nowrap"
            style={{ fontFamily: "'Cormorant Garamond', serif" }}
          >
            2
          </p>
          <div className="bg-[#f1ecf8] content-stretch flex items-center justify-center relative rounded-[15px] shrink-0 size-[30px]">
            <p
              className="font-semibold leading-[normal] relative shrink-0 text-[14px] text-[#4a3550] whitespace-nowrap"
              style={{ fontFamily: "'Nunito', sans-serif" }}
            >
              +
            </p>
          </div>
        </div>
        <div className="bg-gradient-to-r from-[#e79aae] to-[#b9a2da] content-stretch flex h-[46px] items-center justify-center relative rounded-[23px] shrink-0 w-[298px]">
          <p
            className="font-semibold leading-[normal] relative shrink-0 text-[11px] text-white tracking-[0.6px] whitespace-nowrap"
            style={{ fontFamily: "'Nunito', sans-serif" }}
          >
            {buttonText}
          </p>
        </div>
      </div>
    </div>
  );
};

CraftSoftPastelRsvpSection.craft = {
  displayName: "Soft Pastel RSVP",
  rules: { canDrag: () => true, canDrop: () => true },
};

// 11.9 Ucapan & Doa Section (46:6057 - 390 x 692)
export const CraftSoftPastelWishesSection: UserComponent<any> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.wishes || props;
  const title = data.title ?? props.title ?? "Ucapan & Doa";
  const buttonText = data.buttonText ?? props.buttonText ?? "Kirim Ucapan";

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-wishes"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`bg-[#f1ecf8] content-stretch flex flex-col gap-[14px] items-center px-[24px] py-[56px] relative w-full max-w-[390px] mx-auto cursor-pointer transition-all ${
        selected
          ? "ring-2 ring-[#9c86c4] ring-offset-2 ring-offset-[#f1ecf8]"
          : "hover:outline hover:outline-dashed hover:outline-[#9c86c4]/60"
      }`}
    >
      <p
        className="font-medium italic leading-[normal] relative shrink-0 text-[32px] text-[#4a3550] text-center whitespace-nowrap"
        style={{ fontFamily: "'Cormorant Garamond', serif" }}
      >
        {title}
      </p>
      <SoftPastelFloralDivider />
      <div className="bg-white content-stretch drop-shadow-[0px_8px_12px_rgba(74,54,79,0.12)] flex flex-col gap-[10px] items-center px-[22px] py-[24px] relative rounded-[26px] shrink-0 w-[342px]">
        <p
          className="font-semibold leading-[normal] relative shrink-0 text-[11px] text-[#4a3550] whitespace-nowrap"
          style={{ fontFamily: "'Nunito', sans-serif" }}
        >
          Nama
        </p>
        <div className="bg-white border border-[#d9cceb] border-solid content-stretch flex h-[44px] items-center px-[14px] relative rounded-[16px] shrink-0 w-[298px]">
          <p
            className="font-normal leading-[normal] relative shrink-0 text-[12px] text-[#7d6585] whitespace-nowrap"
            style={{ fontFamily: "'Nunito', sans-serif" }}
          >
            Nama
          </p>
        </div>
        <p
          className="font-semibold leading-[normal] relative shrink-0 text-[11px] text-[#4a3550] whitespace-nowrap"
          style={{ fontFamily: "'Nunito', sans-serif" }}
        >
          Ucapan
        </p>
        <div className="bg-white border border-[#d9cceb] border-solid content-stretch flex flex-col h-[96px] items-start px-[14px] py-[12px] relative rounded-[16px] shrink-0 w-[298px]">
          <p
            className="font-normal leading-[normal] relative shrink-0 text-[12px] text-[#7d6585] whitespace-nowrap"
            style={{ fontFamily: "'Nunito', sans-serif" }}
          >
            Tulis ucapan untuk kedua mempelai
          </p>
        </div>
        <div className="bg-gradient-to-r from-[#e79aae] to-[#b9a2da] content-stretch flex h-[46px] items-center justify-center relative rounded-[23px] shrink-0 w-[298px]">
          <p
            className="font-semibold leading-[normal] relative shrink-0 text-[11px] text-white tracking-[0.6px] whitespace-nowrap"
            style={{ fontFamily: "'Nunito', sans-serif" }}
          >
            {buttonText}
          </p>
        </div>
      </div>
      <div className="bg-white content-stretch drop-shadow-[0px_3px_5px_rgba(74,54,79,0.06)] flex flex-col gap-[3px] items-start px-[18px] py-[14px] relative rounded-[20px] shrink-0 text-[13px] w-[342px]">
        <p
          className="font-semibold leading-[normal] relative shrink-0 text-[#e3939f] whitespace-nowrap"
          style={{ fontFamily: "'Nunito', sans-serif" }}
        >
          Bu Retno
        </p>
        <p
          className="font-normal leading-[19px] relative shrink-0 text-[#7d6585] w-[306px]"
          style={{ fontFamily: "'Nunito', sans-serif" }}
        >
          Selamat menempuh hidup baru, semoga sakinah mawaddah warahmah.
        </p>
      </div>
      <div className="bg-white content-stretch drop-shadow-[0px_3px_5px_rgba(74,54,79,0.06)] flex flex-col gap-[3px] items-start px-[18px] py-[14px] relative rounded-[20px] shrink-0 text-[13px] w-[342px]">
        <p
          className="font-semibold leading-[normal] relative shrink-0 text-[#e3939f] whitespace-nowrap"
          style={{ fontFamily: "'Nunito', sans-serif" }}
        >
          Mas Dimas
        </p>
        <p
          className="font-normal leading-[19px] relative shrink-0 text-[#7d6585] w-[306px]"
          style={{ fontFamily: "'Nunito', sans-serif" }}
        >
          Semoga langgeng sampai kakek nenek ya!
        </p>
      </div>
    </div>
  );
};

CraftSoftPastelWishesSection.craft = {
  displayName: "Soft Pastel Wishes",
  rules: { canDrag: () => true, canDrop: () => true },
};

// 11.10 Kirim Hadiah Section (46:6075 - 390 x 450)
export const CraftSoftPastelGiftSection: UserComponent<any> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.gift || liveCtx?.sectionData?.["digital-gift"] || props;
  const title = data.title ?? props.title ?? "Kirim Hadiah";
  const subtitle =
    data.introText ??
    data.subtitle ??
    props.introText ??
    props.subtitle ??
    "Kehadiran Bapak/Ibu/Saudara/i sudah menjadi hadiah terindah. Bila berkenan berbagi kebahagiaan, dapat melalui:";
  const bank1Name = data.bankName ?? data.bank1Name ?? props.bankName ?? props.bank1Name ?? "BCA";
  const bank1Holder = data.accountHolder ?? data.bank1Holder ?? props.accountHolder ?? props.bank1Holder ?? "Dimas Adi Pratama";
  const bank1Account = data.accountNumber ?? data.bank1Account ?? props.accountNumber ?? props.bank1Account ?? "1234 5678 90";

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-digital-gift"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`bg-[#fff8f2] content-stretch flex flex-col gap-[14px] items-center px-[24px] py-[56px] relative w-full max-w-[390px] mx-auto cursor-pointer transition-all ${
        selected
          ? "ring-2 ring-[#e3939f] ring-offset-2 ring-offset-[#fff8f2]"
          : "hover:outline hover:outline-dashed hover:outline-[#e3939f]/60"
      }`}
    >
      <p
        className="font-medium italic leading-[normal] relative shrink-0 text-[32px] text-[#4a3550] text-center whitespace-nowrap"
        style={{ fontFamily: "'Cormorant Garamond', serif" }}
      >
        {title}
      </p>
      <SoftPastelFloralDivider />
      <p
        className="font-normal leading-[22px] relative shrink-0 text-[14px] text-[#7d6585] text-center w-[300px]"
        style={{ fontFamily: "'Nunito', sans-serif" }}
      >
        {subtitle}
      </p>
      <div className="bg-gradient-to-b from-[#fbd9c3] to-[#f4b6c2] content-stretch drop-shadow-[0px_8px_12px_rgba(74,54,79,0.12)] flex flex-col gap-[10px] items-center px-[22px] py-[24px] relative rounded-[26px] shrink-0 w-[342px]">
        <p
          className="font-normal leading-[normal] relative shrink-0 text-[13px] text-[#4a3550] whitespace-nowrap"
          style={{ fontFamily: "'Nunito', sans-serif" }}
        >
          {`${bank1Name} a.n ${bank1Holder}`}
        </p>
        <p
          className="font-semibold leading-[normal] relative shrink-0 text-[32px] text-[#4a3550] tracking-[1.5px] whitespace-nowrap"
          style={{ fontFamily: "'Cormorant Garamond', serif" }}
        >
          {bank1Account}
        </p>
        <div className="bg-gradient-to-r from-[#e79aae] to-[#b9a2da] content-stretch flex h-[40px] items-center justify-center relative rounded-[20px] shrink-0 w-[190px]">
          <p
            className="font-semibold leading-[normal] relative shrink-0 text-[11px] text-white tracking-[0.6px] whitespace-nowrap"
            style={{ fontFamily: "'Nunito', sans-serif" }}
          >
            Salin Nomor Rekening
          </p>
        </div>
      </div>
    </div>
  );
};

CraftSoftPastelGiftSection.craft = {
  displayName: "Soft Pastel Gift",
  rules: { canDrag: () => true, canDrop: () => true },
};

// 11.11 Penutup Section (46:6084 - 390 x 460)
export const CraftSoftPastelClosingSection: UserComponent<any> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.closing || props;
  const title = data.title ?? props.title ?? "Terima Kasih";
  const message =
    data.message ??
    props.message ??
    "Merupakan kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu.";
  const coupleName = data.coupleName ?? props.coupleName ?? "Nara & Dimas";

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-closing"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`bg-[#f6d5d5] content-stretch flex flex-col gap-[12px] items-center pb-[140px] pt-[64px] px-[24px] relative w-full max-w-[390px] mx-auto h-[460px] overflow-hidden cursor-pointer transition-all ${
        selected
          ? "ring-2 ring-[#e3939f] ring-offset-2 ring-offset-[#f6d5d5]"
          : "hover:outline hover:outline-dashed hover:outline-[#e3939f]/60"
      }`}
    >
      <p
        className="leading-[normal] not-italic relative shrink-0 text-[62px] text-[#4a3550] whitespace-nowrap"
        style={{ fontFamily: "'Allura', cursive" }}
      >
        {title}
      </p>
      <SoftPastelFloralDivider />
      <p
        className="font-normal leading-[22px] relative shrink-0 text-[14px] text-[#7d6585] text-center w-[300px]"
        style={{ fontFamily: "'Nunito', sans-serif" }}
      >
        {message}
      </p>
      <p
        className="leading-[normal] not-italic relative shrink-0 text-[40px] text-[#e3939f] whitespace-nowrap"
        style={{ fontFamily: "'Allura', cursive" }}
      >
        {coupleName}
      </p>
      <div className="absolute h-[120px] left-0 top-[310px] w-[390px] pointer-events-none">
        <div className="absolute inset-[0_-1.73%_-3.43%_0] pastel-wind-garland">
          <img
            alt=""
            className="block max-w-none size-full"
            src="/templates/soft_pastel_floral/penutup-garland.svg"
          />
        </div>
      </div>
    </div>
  );
};

CraftSoftPastelClosingSection.craft = {
  displayName: "Soft Pastel Closing",
  rules: { canDrag: () => true, canDrop: () => true },
};

// ============================================================================
// ENVELOPE BURGUNDY (ELYANA & SYAHRIL - MEDIUM TEMPLATE) CRAFT COMPONENTS
// ============================================================================
import {
  EnvelopeBurgundyMotionStyles,
  ENVELOPE_BURGUNDY_WAVE_BARS,
} from "@/app/(partner)/templates/components/EnvelopeBurgundyInvitation";

export const CraftEnvelopeBurgundyContainer: UserComponent<{
  children?: React.ReactNode;
}> = ({ children }) => {
  const {
    connectors: { connect },
  } = useNode();

  return (
    <div
      ref={(dom) => {
        if (dom) connect(dom);
      }}
      className="min-h-full w-full bg-[#fff1f1] text-[#212529] flex flex-col select-none relative overflow-hidden"
      style={{ fontFamily: "'DM Sans', sans-serif" }}
    >
      <EnvelopeBurgundyMotionStyles />
      {children}
    </div>
  );
};

CraftEnvelopeBurgundyContainer.craft = {
  displayName: "Envelope Burgundy Canvas",
  rules: {
    canDrag: () => false,
  },
};

// 12.1 Envelope Burgundy Cover Section (244:1783 - 390 x 800)
export const CraftEnvelopeBurgundyCoverSection: UserComponent<any> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.cover || props;
  const theWeddingOf =
    data.theWeddingOf ?? props.theWeddingOf ?? "The Wedding of";
  const coupleTitle =
    data.coupleTitle ?? props.coupleTitle ?? "Elyana & Syahril";
  const inviteeBadge =
    data.inviteeBadge ?? props.inviteeBadge ?? "Kepada Yth:";
  const inviteeName =
    data.inviteeName ?? props.inviteeName ?? "Tamu Undangan";
  const inviteMessage =
    data.inviteMessage ??
    props.inviteMessage ??
    "Tanpa mengurangi rasa hormat, kami mengundang Anda untuk hadir di acara pernikahan kami.";
  const openButtonText =
    data.openButtonText ?? props.openButtonText ?? "Buka Undangan";
  const heroImage =
    data.heroImage ||
    props.heroImage ||
    "/templates/envelope-burgundy/couple-photo.png";

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-cover"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`bg-[#fff1f1] relative w-full max-w-[390px] mx-auto h-[800px] overflow-hidden cursor-pointer transition-all ${
        selected
          ? "ring-2 ring-[#9e5252] ring-offset-2 ring-offset-[#fff1f1]"
          : "hover:outline hover:outline-dashed hover:outline-[#9e5252]/60"
      }`}
    >
      <div className="absolute bg-[#fff1f1] h-[1170px] left-0 right-0 top-[-150px]">
        <div
          className="-translate-y-1/2 absolute flex flex-col font-medium h-[21.45px] justify-center leading-[0] left-[128.19px] right-[127.9px] text-[#202020] text-[21.45px] text-center top-[calc(50%-360.7px)]"
          style={{ fontFamily: "'Cormorant Infant', serif" }}
        >
          <p className="leading-[21.45px]">{theWeddingOf}</p>
        </div>
        <div
          className="-translate-y-1/2 absolute flex flex-col h-[32.175px] justify-center leading-[0] left-[91.24px] not-italic right-[90.89px] text-[#9e5252] text-[32.175px] text-center top-[calc(50%-324.14px)]"
          style={{ fontFamily: "'Alex Brush', cursive" }}
        >
          <p className="leading-[32.175px]">{coupleTitle}</p>
        </div>
        <div className="-translate-y-1/2 absolute aspect-[376/399.5] left-[11.7px] right-[11.7px] top-[calc(50%-84.05px)]">
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <img
              alt=""
              className="absolute left-0 max-w-none size-full top-0"
              src="/templates/envelope-burgundy/envelope1.png"
            />
          </div>
        </div>
        <div
          className="-translate-y-1/2 absolute aspect-[250.60964840555425/301.5964248270966] flex items-center justify-center left-[69.69px] right-[69.7px] top-[calc(50%-118.15px)]"
          style={{ containerType: "size" }}
        >
          <div className="-rotate-18 flex-none h-[hypot(31.9145cqw,81.6176cqh)] w-[hypot(68.0855cqw,-18.3824cqh)]">
            <div className="border-b-[41.925px] border-l-[4.875px] border-r-[4.875px] border-solid border-t-[4.875px] border-white relative size-full">
              <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <img
                  alt={coupleTitle}
                  className="absolute left-0 max-w-none size-full top-0 object-cover"
                  src={heroImage}
                />
              </div>
            </div>
          </div>
        </div>
        <div className="-translate-y-1/2 absolute aspect-[376/201.58999633789062] left-[11.7px] right-[11.7px] top-[calc(50%+12.43px)]">
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <img
              alt=""
              className="absolute left-0 max-w-none size-full top-0"
              src="/templates/envelope-burgundy/envelope2.png"
            />
          </div>
        </div>
        <div className="eb-flower-right absolute aspect-[132/165.1300048828125] left-[267.15px] right-[-5.85px] top-[calc(50%-61.39px)]">
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <img
              alt=""
              className="absolute left-0 max-w-none size-full top-0"
              src="/templates/envelope-burgundy/flower.png"
            />
          </div>
        </div>
        <div className="eb-flower-left absolute aspect-[132/165.1300048828125] left-[-33.15px] right-[294.45px] top-[calc(50%+83.84px)]">
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <img
              alt=""
              className="absolute left-0 max-w-none size-full top-0"
              src="/templates/envelope-burgundy/flower.png"
            />
          </div>
        </div>
        <div className="eb-butterfly-a absolute aspect-[80/53.61000061035156] left-[35.1px] right-[276.9px] top-[calc(50%-6.1px)]">
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <img
              alt=""
              className="absolute left-0 max-w-none size-full top-0"
              src="/templates/envelope-burgundy/butterfly.png"
            />
          </div>
        </div>
        <div className="eb-butterfly-b absolute aspect-[80/53.61000061035156] left-[245.7px] right-[66.3px] top-[calc(50%-35.96px)]">
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <img
              alt=""
              className="absolute left-0 max-w-none size-full top-0"
              src="/templates/envelope-burgundy/butterfly.png"
            />
          </div>
        </div>
        <div
          className="-translate-y-1/2 absolute flex flex-col font-normal h-[13.65px] justify-center leading-[0] left-[157.83px] right-[157.53px] text-[#212529] text-[13.65px] text-center top-[calc(50%+146.79px)]"
          style={{ fontFamily: "'DM Sans', sans-serif" }}
        >
          <p className="leading-[13.65px]">{inviteeBadge}</p>
        </div>
        <div
          className="-translate-y-1/2 absolute flex flex-col font-bold h-[25.35px] justify-center leading-[0] left-[90px] right-[90px] text-[#2c2c2c] text-[21.45px] text-center top-[calc(50%+177.01px)] tracking-[0.2925px]"
          style={{ fontFamily: "'Cormorant Infant', serif" }}
        >
          <p className="leading-[27.885px]">{inviteeName}</p>
        </div>
        <div
          className="-translate-y-1/2 absolute flex flex-col font-normal h-[35.295px] justify-center leading-[0] left-[35.86px] right-[35.67px] text-[#212529] text-[13.65px] text-center top-[calc(50%+218.63px)]"
          style={{ fontFamily: "'DM Sans', sans-serif" }}
        >
          <p className="leading-[17.745px]">{inviteMessage}</p>
        </div>
        <div className="-translate-y-1/2 absolute bg-[#9e5252] block h-[33.15px] leading-[0] left-[99.72px] right-[99.74px] rounded-[19.5px] text-[13.65px] text-center text-white top-[calc(50%+272.56px)] tracking-[0.4875px]">
          <div className="-translate-x-1/2 -translate-y-1/2 absolute flex items-center justify-center h-[13.65px] left-[calc(50%-58.77px)] top-1/2 w-[14.497px]">
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M21.2 8.4c.5.38.8.97.8 1.6v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V10a2 2 0 0 1 .8-1.6l8-6a2 2 0 0 1 2.4 0l8 6Z" />
              <path d="m22 10-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 10" />
            </svg>
          </div>
          <div
            className="-translate-x-1/2 -translate-y-1/2 absolute flex flex-col font-semibold h-[13.65px] justify-center left-[calc(50%+12.12px)] top-1/2 w-[108.509px]"
            style={{ fontFamily: "'DM Sans', sans-serif" }}
          >
            <p className="leading-[13.65px]">{openButtonText}</p>
          </div>
        </div>
        <div
          className="-translate-y-1/2 absolute flex flex-col font-normal h-[15.6px] italic justify-center leading-[0] left-[38.97px] right-[38.66px] text-[#212529] text-[11.7px] text-center top-[calc(50%+315.46px)]"
          style={{ fontFamily: "'DM Sans', sans-serif" }}
        >
          <p className="leading-[14.04px]">
            Mohon maaf apabila ada kesalahan penulisan nama/gelar.
          </p>
        </div>
      </div>
    </div>
  );
};

CraftEnvelopeBurgundyCoverSection.craft = {
  displayName: "Envelope Burgundy Cover",
  rules: { canDrag: () => true, canDrop: () => true },
};

// 12.2 Envelope Burgundy Greeting - Opening Section (244:1823 - 390 x 440)
export const CraftEnvelopeBurgundyOpeningSection: UserComponent<any> = (
  props
) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.opening || props;
  const salamTitle =
    data.salamTitle ?? props.salamTitle ?? "Assalamualaikum Wr. Wb.";
  const inviteeName =
    data.inviteeName ?? props.inviteeName ?? "[Nama Tamu]";
  const salamBody =
    data.salamBody ??
    props.salamBody ??
    "Dengan memohon rahmat dan ridho Allah Subhanahu Wa Ta’ala, kami mengundang Bapak/Ibu/Saudara/i untuk menghadiri resepsi pernikahan kami.";

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-opening"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`bg-[#fff1f1] relative w-full max-w-[390px] mx-auto h-[440px] overflow-hidden cursor-pointer transition-all ${
        selected
          ? "ring-2 ring-[#9e5252] ring-offset-2 ring-offset-[#fff1f1]"
          : "hover:outline hover:outline-dashed hover:outline-[#9e5252]/60"
      }`}
    >
      <div className="eb-butterfly-plain absolute h-[52px] left-[14px] top-[40px] w-[78px]">
        <img
          alt=""
          className="absolute inset-0 max-w-none object-cover pointer-events-none size-full"
          src="/templates/envelope-burgundy/butterfly.png"
        />
      </div>
      <div className="eb-flower-float absolute h-[160px] left-[262px] top-[30px] w-[128px]">
        <img
          alt=""
          className="absolute inset-0 max-w-none object-cover pointer-events-none size-full"
          src="/templates/envelope-burgundy/flower.png"
        />
      </div>
      <p
        className="-translate-x-1/2 absolute font-medium leading-[normal] left-[195px] text-[#9e5252] text-[28px] text-center top-[100px] w-[390px]"
        style={{ fontFamily: "'Cormorant Infant', serif" }}
      >
        {salamTitle}
      </p>
      <p
        className="-translate-x-1/2 absolute font-normal leading-[normal] left-[195px] text-[#212529] text-[14px] text-center top-[170px] w-[390px]"
        style={{ fontFamily: "'DM Sans', sans-serif" }}
      >
        Kepada Yth:
      </p>
      <p
        className="-translate-x-1/2 absolute font-bold leading-[normal] left-[195px] text-[#2c2c2c] text-[24px] text-center top-[192px] w-[390px]"
        style={{ fontFamily: "'Cormorant Infant', serif" }}
      >
        {inviteeName}
      </p>
      <p
        className="-translate-x-1/2 absolute font-normal leading-[1.5] left-[195px] text-[#212529] text-[15px] text-center top-[250px] w-[300px]"
        style={{ fontFamily: "'DM Sans', sans-serif" }}
      >
        {salamBody}
      </p>
      <div className="absolute bg-[rgba(158,82,82,0.5)] h-px left-[155px] top-[380px] w-[80px]" />
    </div>
  );
};

CraftEnvelopeBurgundyOpeningSection.craft = {
  displayName: "Envelope Burgundy Opening",
  rules: { canDrag: () => true, canDrop: () => true },
};

// 12.3 Envelope Burgundy Event Introduction / Couple Section (244:1831 - 390 x 1490)
export const CraftEnvelopeBurgundyCoupleSection: UserComponent<any> = (
  props
) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.couple || props;
  const title = data.title ?? props.title ?? "The Wedding of";
  const coupleHeadline =
    data.coupleHeadline ?? props.coupleHeadline ?? "Elyana & Syahril";
  const dateSubtitle =
    data.dateSubtitle ?? props.dateSubtitle ?? "Kamis, 31 Desember 2026";
  const introText =
    data.introText ??
    props.introText ??
    "“Dan di antara tanda-tanda (kebesaran)-Nya adalah Dia menciptakan pasangan-pasangan untukmu dari jenismu sendiri, agar kamu cenderung dan merasa tenteram kepadanya.”";
  const verseSource =
    data.verseSource ?? props.verseSource ?? "( Ar-Rum ayat 21 )";

  const brideShortName = data.brideShortName ?? props.brideShortName ?? "Elyana";
  const brideFullName =
    data.brideFullName ?? props.brideFullName ?? "Elyana Azkiya Nur";
  const brideParents =
    data.brideParents ??
    props.brideParents ??
    "Putri dari\nBapak Nasrudin Hatta & Ibu Elma Muna";
  const brideImage =
    data.brideImage ||
    props.brideImage ||
    "/templates/envelope-burgundy/foto-elyana.png";

  const groomShortName =
    data.groomShortName ?? props.groomShortName ?? "Syahril";
  const groomFullName =
    data.groomFullName ?? props.groomFullName ?? "Syahril Rendra Backhtiar";
  const groomParents =
    data.groomParents ??
    props.groomParents ??
    "Putra dari\nBapak Sufian Jadin & Ibu Elmira Ghendis";
  const groomImage =
    data.groomImage ||
    props.groomImage ||
    "/templates/envelope-burgundy/foto-syahril.png";

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-bride-groom"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`bg-[#fff1f1] relative w-full max-w-[390px] mx-auto h-[1490px] overflow-hidden cursor-pointer transition-all ${
        selected
          ? "ring-2 ring-[#9e5252] ring-offset-2 ring-offset-[#fff1f1]"
          : "hover:outline hover:outline-dashed hover:outline-[#9e5252]/60"
      }`}
    >
      <p
        className="-translate-x-1/2 absolute font-medium leading-[normal] left-[195px] text-[#212529] text-[22px] text-center top-[50px] w-[390px]"
        style={{ fontFamily: "'Cormorant Infant', serif" }}
      >
        {title}
      </p>
      <p
        className="-translate-x-1/2 absolute leading-[normal] left-[195px] not-italic text-[#9e5252] text-[46px] text-center top-[84px] w-[390px]"
        style={{ fontFamily: "'Alex Brush', cursive" }}
      >
        {coupleHeadline}
      </p>
      <p
        className="-translate-x-1/2 absolute font-medium leading-[normal] left-[195px] text-[#212529] text-[15px] text-center top-[150px] w-[390px]"
        style={{ fontFamily: "'DM Sans', sans-serif" }}
      >
        {dateSubtitle}
      </p>
      <p
        className="-translate-x-1/2 absolute font-normal leading-[1.5] left-[195px] text-[#212529] text-[14px] text-center top-[196px] w-[300px]"
        style={{ fontFamily: "'DM Sans', sans-serif" }}
      >
        {introText}
      </p>
      <p
        className="-translate-x-1/2 absolute font-semibold leading-[normal] left-[195px] text-[#9e5252] text-[16px] text-center top-[292px] w-[390px]"
        style={{ fontFamily: "'Cormorant Infant', serif" }}
      >
        {verseSource}
      </p>

      {/* Foto Elyana */}
      <div className="absolute border-[#9e5252] border-[1.5px] border-solid h-[300px] left-[95px] rounded-bl-[8px] rounded-br-[8px] rounded-tl-[100px] rounded-tr-[100px] top-[350px] w-[200px]">
        <img
          alt={brideFullName}
          className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-bl-[8px] rounded-br-[8px] rounded-tl-[100px] rounded-tr-[100px] size-full"
          src={brideImage}
        />
      </div>
      <div className="eb-butterfly-plain absolute h-[34px] left-[60px] top-[600px] w-[50px]">
        <img
          alt=""
          className="absolute inset-0 max-w-none object-cover pointer-events-none size-full"
          src="/templates/envelope-burgundy/butterfly-small.png"
        />
      </div>
      <div className="eb-butterfly-plain absolute h-[34px] left-[285px] top-[410px] w-[50px]">
        <img
          alt=""
          className="absolute inset-0 max-w-none object-cover pointer-events-none size-full"
          src="/templates/envelope-burgundy/butterfly-small.png"
        />
      </div>
      <p
        className="-translate-x-1/2 absolute leading-[normal] left-[195px] not-italic text-[#252525] text-[54px] text-center top-[666px] w-[390px]"
        style={{ fontFamily: "'Alex Brush', cursive" }}
      >
        {brideShortName}
      </p>
      <p
        className="-translate-x-1/2 absolute font-semibold leading-[normal] left-[195px] text-[#252525] text-[22px] text-center top-[742px] w-[390px]"
        style={{ fontFamily: "'Cormorant Infant', serif" }}
      >
        {brideFullName}
      </p>
      <div
        className="-translate-x-1/2 absolute font-normal leading-[1.4] left-[195px] text-[#212529] text-[14px] text-center top-[774px] w-[250px] whitespace-pre-line"
        style={{ fontFamily: "'DM Sans', sans-serif" }}
      >
        {brideParents}
      </div>

      <p
        className="-translate-x-1/2 absolute leading-[normal] left-[195px] not-italic text-[#9e5252] text-[60px] text-center top-[822px] w-[390px]"
        style={{ fontFamily: "'Alex Brush', cursive" }}
      >{`&`}</p>

      {/* Foto Syahril */}
      <div className="absolute border-[#9e5252] border-[1.5px] border-solid h-[300px] left-[95px] rounded-bl-[8px] rounded-br-[8px] rounded-tl-[100px] rounded-tr-[100px] top-[940px] w-[200px]">
        <img
          alt={groomFullName}
          className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-bl-[8px] rounded-br-[8px] rounded-tl-[100px] rounded-tr-[100px] size-full"
          src={groomImage}
        />
      </div>
      <div className="eb-butterfly-plain absolute h-[34px] left-[60px] top-[1190px] w-[50px]">
        <img
          alt=""
          className="absolute inset-0 max-w-none object-cover pointer-events-none size-full"
          src="/templates/envelope-burgundy/butterfly-small.png"
        />
      </div>
      <div className="eb-butterfly-plain absolute h-[34px] left-[285px] top-[1000px] w-[50px]">
        <img
          alt=""
          className="absolute inset-0 max-w-none object-cover pointer-events-none size-full"
          src="/templates/envelope-burgundy/butterfly-small.png"
        />
      </div>
      <p
        className="-translate-x-1/2 absolute leading-[normal] left-[195px] not-italic text-[#252525] text-[54px] text-center top-[1256px] w-[390px]"
        style={{ fontFamily: "'Alex Brush', cursive" }}
      >
        {groomShortName}
      </p>
      <p
        className="-translate-x-1/2 absolute font-semibold leading-[normal] left-[195px] text-[#252525] text-[22px] text-center top-[1332px] w-[390px]"
        style={{ fontFamily: "'Cormorant Infant', serif" }}
      >
        {groomFullName}
      </p>
      <div
        className="-translate-x-1/2 absolute font-normal leading-[1.4] left-[195px] text-[#212529] text-[14px] text-center top-[1364px] w-[250px] whitespace-pre-line"
        style={{ fontFamily: "'DM Sans', sans-serif" }}
      >
        {groomParents}
      </div>
    </div>
  );
};

CraftEnvelopeBurgundyCoupleSection.craft = {
  displayName: "Envelope Burgundy Couple",
  rules: { canDrag: () => true, canDrop: () => true },
};

// 12.4 Envelope Burgundy Event Details Section (244:1850 - 390 x 1340)
export const CraftEnvelopeBurgundyEventDetailsSection: UserComponent<any> = (
  props
) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.eventDetails || props;
  const title = data.title ?? props.title ?? "Save The Date";
  const saveTheDateLabel =
    data.saveTheDateLabel ?? props.saveTheDateLabel ?? "Kamis, 31 Desember 2026";
  const countDays = data.countDays ?? props.countDays ?? "60";
  const countHours = data.countHours ?? props.countHours ?? "03";
  const countMinutes = data.countMinutes ?? props.countMinutes ?? "35";
  const countSeconds = data.countSeconds ?? props.countSeconds ?? "27";

  const akadTitle = data.akadTitle ?? props.akadTitle ?? "Akad Nikah";
  const akadDate =
    data.akadDate ?? props.akadDate ?? "Kamis, 31 Desember 2026";
  const akadTime =
    data.akadTime ?? props.akadTime ?? "Pukul 09:00 - 10.00 WIB";
  const akadVenue =
    data.akadVenue ?? props.akadVenue ?? "Kediaman Mempelai Wanita";
  const akadAddress =
    data.akadAddress ??
    props.akadAddress ??
    "Gg. Arjuna. Ngeling, Kec. Pecangaan, Kab. Jepara";

  const resepsiTitle = data.resepsiTitle ?? props.resepsiTitle ?? "Resepsi";
  const resepsiDate =
    data.resepsiDate ?? props.resepsiDate ?? "Kamis, 31 Desember 2026";
  const resepsiTime =
    data.resepsiTime ?? props.resepsiTime ?? "Pukul 10:00 WIB - Selesai";
  const resepsiVenue =
    data.resepsiVenue ?? props.resepsiVenue ?? "Kediaman Mempelai Wanita";
  const resepsiAddress =
    data.resepsiAddress ??
    props.resepsiAddress ??
    "Gg. Arjuna. Ngeling, Kec. Pecangaan, Kab. Jepara";

  const ngunduhTitle =
    data.ngunduhTitle ?? props.ngunduhTitle ?? "Ngunduh Mantu";
  const ngunduhDate =
    data.ngunduhDate ?? props.ngunduhDate ?? "Jumat, 1 Januari 2027";
  const ngunduhTime =
    data.ngunduhTime ?? props.ngunduhTime ?? "Pukul 15:00 WIB - Selesai";
  const ngunduhVenue =
    data.ngunduhVenue ?? props.ngunduhVenue ?? "Kediaman Mempelai Pria";
  const ngunduhAddress =
    data.ngunduhAddress ??
    props.ngunduhAddress ??
    "Jl. Raden Wijaya, Kedung Solo, Kec. Porong, Kab. Sidoarjo";

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-event-details"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`bg-[#fff1f1] relative w-full max-w-[390px] mx-auto h-[1340px] overflow-hidden cursor-pointer transition-all ${
        selected
          ? "ring-2 ring-[#9e5252] ring-offset-2 ring-offset-[#fff1f1]"
          : "hover:outline hover:outline-dashed hover:outline-[#9e5252]/60"
      }`}
    >
      <p
        className="-translate-x-1/2 absolute font-medium leading-[normal] left-[195px] text-[#9e5252] text-[34px] text-center top-[52px] w-[390px]"
        style={{ fontFamily: "'Cormorant Infant', serif" }}
      >
        {title}
      </p>
      <p
        className="-translate-x-1/2 absolute font-medium leading-[normal] left-[195px] text-[#212529] text-[16px] text-center top-[106px] w-[390px]"
        style={{ fontFamily: "'DM Sans', sans-serif" }}
      >
        {saveTheDateLabel}
      </p>

      {[
        { left: 38, val: countDays, label: "Hari" },
        { left: 122, val: countHours, label: "Jam" },
        { left: 206, val: countMinutes, label: "Menit" },
        { left: 290, val: countSeconds, label: "Detik" },
      ].map((item) => (
        <div
          key={item.label}
          className="absolute bg-[#9e5252] h-[84px] leading-[normal] rounded-[14px] text-center text-white top-[150px] w-[74px]"
          style={{ left: item.left }}
        >
          <p
            className="-translate-x-1/2 absolute font-medium left-[37px] text-[30px] top-[14px] w-[74px]"
            style={{ fontFamily: "'DM Sans', sans-serif" }}
          >
            {item.val}
          </p>
          <p
            className="-translate-x-1/2 absolute font-normal left-[37px] text-[13px] top-[56px] w-[74px]"
            style={{ fontFamily: "'DM Sans', sans-serif" }}
          >
            {item.label}
          </p>
        </div>
      ))}

      <div className="absolute bg-[#9e5252] block h-[44px] left-[95px] rounded-[22px] top-[256px] w-[200px]">
        <p
          className="-translate-x-1/2 absolute font-semibold leading-[normal] left-[100px] text-[15px] text-center text-white top-[13px] w-[200px]"
          style={{ fontFamily: "'DM Sans', sans-serif" }}
        >
          Simpan di Kalender
        </p>
      </div>

      {/* Kartu Akad Nikah */}
      <div className="absolute bg-[#fff9f9] border-[#9e5252] border-[1.5px] border-solid h-[212px] left-[24px] rounded-[16px] text-center top-[336px] w-[342px]">
        <p
          className="-translate-x-1/2 absolute font-semibold leading-[normal] left-[169.5px] text-[#9e5252] text-[30px] top-[16.5px] w-[342px]"
          style={{ fontFamily: "'Cormorant Infant', serif" }}
        >
          {akadTitle}
        </p>
        <p
          className="-translate-x-1/2 absolute font-semibold leading-[normal] left-[169.5px] text-[#212529] text-[15px] top-[64.5px] w-[342px]"
          style={{ fontFamily: "'DM Sans', sans-serif" }}
        >
          {akadDate}
        </p>
        <p
          className="-translate-x-1/2 absolute font-normal leading-[normal] left-[169.5px] text-[#212529] text-[15px] top-[88.5px] w-[342px]"
          style={{ fontFamily: "'DM Sans', sans-serif" }}
        >
          {akadTime}
        </p>
        <p
          className="-translate-x-1/2 absolute font-semibold leading-[normal] left-[169.5px] text-[#2c2c2c] text-[19px] top-[120.5px] w-[342px]"
          style={{ fontFamily: "'Cormorant Infant', serif" }}
        >
          {akadVenue}
        </p>
        <p
          className="-translate-x-1/2 absolute font-normal leading-[1.35] left-[169.5px] text-[13px] text-[rgba(33,37,41,0.85)] top-[148.5px] w-[282px]"
          style={{ fontFamily: "'DM Sans', sans-serif" }}
        >
          {akadAddress}
        </p>
      </div>

      {/* Kartu Resepsi */}
      <div className="absolute bg-[#fff9f9] border-[#9e5252] border-[1.5px] border-solid h-[212px] left-[24px] rounded-[16px] text-center top-[568px] w-[342px]">
        <p
          className="-translate-x-1/2 absolute font-semibold leading-[normal] left-[169.5px] text-[#9e5252] text-[30px] top-[16.5px] w-[342px]"
          style={{ fontFamily: "'Cormorant Infant', serif" }}
        >
          {resepsiTitle}
        </p>
        <p
          className="-translate-x-1/2 absolute font-semibold leading-[normal] left-[169.5px] text-[#212529] text-[15px] top-[64.5px] w-[342px]"
          style={{ fontFamily: "'DM Sans', sans-serif" }}
        >
          {resepsiDate}
        </p>
        <p
          className="-translate-x-1/2 absolute font-normal leading-[normal] left-[169.5px] text-[#212529] text-[15px] top-[88.5px] w-[342px]"
          style={{ fontFamily: "'DM Sans', sans-serif" }}
        >
          {resepsiTime}
        </p>
        <p
          className="-translate-x-1/2 absolute font-semibold leading-[normal] left-[169.5px] text-[#2c2c2c] text-[19px] top-[120.5px] w-[342px]"
          style={{ fontFamily: "'Cormorant Infant', serif" }}
        >
          {resepsiVenue}
        </p>
        <p
          className="-translate-x-1/2 absolute font-normal leading-[1.35] left-[169.5px] text-[13px] text-[rgba(33,37,41,0.85)] top-[148.5px] w-[282px]"
          style={{ fontFamily: "'DM Sans', sans-serif" }}
        >
          {resepsiAddress}
        </p>
      </div>

      {/* Kartu Ngunduh Mantu */}
      <div className="absolute bg-[#fff9f9] border-[#9e5252] border-[1.5px] border-solid h-[212px] left-[24px] rounded-[16px] text-center top-[800px] w-[342px]">
        <p
          className="-translate-x-1/2 absolute font-semibold leading-[normal] left-[169.5px] text-[#9e5252] text-[30px] top-[16.5px] w-[342px]"
          style={{ fontFamily: "'Cormorant Infant', serif" }}
        >
          {ngunduhTitle}
        </p>
        <p
          className="-translate-x-1/2 absolute font-semibold leading-[normal] left-[169.5px] text-[#212529] text-[15px] top-[64.5px] w-[342px]"
          style={{ fontFamily: "'DM Sans', sans-serif" }}
        >
          {ngunduhDate}
        </p>
        <p
          className="-translate-x-1/2 absolute font-normal leading-[normal] left-[169.5px] text-[#212529] text-[15px] top-[88.5px] w-[342px]"
          style={{ fontFamily: "'DM Sans', sans-serif" }}
        >
          {ngunduhTime}
        </p>
        <p
          className="-translate-x-1/2 absolute font-semibold leading-[normal] left-[169.5px] text-[#2c2c2c] text-[19px] top-[120.5px] w-[342px]"
          style={{ fontFamily: "'Cormorant Infant', serif" }}
        >
          {ngunduhVenue}
        </p>
        <p
          className="-translate-x-1/2 absolute font-normal leading-[1.35] left-[169.5px] text-[13px] text-[rgba(33,37,41,0.85)] top-[148.5px] w-[282px]"
          style={{ fontFamily: "'DM Sans', sans-serif" }}
        >
          {ngunduhAddress}
        </p>
      </div>

      {/* Dress Code */}
      <div className="absolute bg-[#fff9f9] border-[#9e5252] border-[1.5px] border-solid h-[250px] left-[24px] rounded-[16px] top-[1050px] w-[342px]">
        <p
          className="-translate-x-1/2 absolute font-semibold leading-[normal] left-[169.5px] text-[#9e5252] text-[28px] text-center top-[16.5px] w-[342px]"
          style={{ fontFamily: "'Cormorant Infant', serif" }}
        >
          Dress Code
        </p>
        <p
          className="-translate-x-1/2 absolute font-normal leading-[1.4] left-[169.5px] text-[#212529] text-[14px] text-center top-[64.5px] w-[282px]"
          style={{ fontFamily: "'DM Sans', sans-serif" }}
        >
          Kami menantikan kehadiran Anda dengan busana berwarna:
        </p>
        <div className="absolute left-[91.5px] size-[56px] top-[120.5px]">
          <img
            alt="Burgundy"
            className="absolute block inset-0 max-w-none size-full"
            src="/templates/envelope-burgundy/dresscode-burgundy.svg"
          />
        </div>
        <div className="absolute left-[191.5px] size-[56px] top-[120.5px]">
          <img
            alt="Dusty Pink"
            className="absolute block inset-0 max-w-none size-full"
            src="/templates/envelope-burgundy/dresscode-dustypink.svg"
          />
        </div>
        <p
          className="-translate-x-1/2 absolute font-normal leading-[normal] left-[119.5px] text-[#212529] text-[13px] text-center top-[184.5px] w-[100px]"
          style={{ fontFamily: "'DM Sans', sans-serif" }}
        >
          Burgundy
        </p>
        <p
          className="-translate-x-1/2 absolute font-normal leading-[normal] left-[219.5px] text-[#212529] text-[13px] text-center top-[184.5px] w-[100px]"
          style={{ fontFamily: "'DM Sans', sans-serif" }}
        >
          Dusty Pink
        </p>
      </div>
    </div>
  );
};

CraftEnvelopeBurgundyEventDetailsSection.craft = {
  displayName: "Envelope Burgundy Event Details",
  rules: { canDrag: () => true, canDrop: () => true },
};

// 12.5 Envelope Burgundy Rundown Section (244:1892 - 390 x 640)
export const CraftEnvelopeBurgundyRundownSection: UserComponent<any> = (
  props
) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.rundown || props;
  const title = data.title ?? props.title ?? "Rundown Acara";
  const tagline =
    data.tagline ??
    props.tagline ??
    "Susunan kegiatan di hari bahagia kami";
  const items = data.items ??
    props.items ?? [
      {
        time: "08.30",
        title: "Registrasi tamu",
        desc: "Penyambutan dan pengisian buku tamu",
      },
      {
        time: "09.00",
        title: "Akad Nikah",
        desc: "Kediaman Mempelai Wanita",
      },
      {
        time: "10.00",
        title: "Resepsi dimulai",
        desc: "Ramah tamah bersama keluarga",
      },
      {
        time: "12.00",
        title: "Santap bersama",
        desc: "Hidangan untuk seluruh tamu",
      },
      {
        time: "13.30",
        title: "Penutup",
        desc: "Doa dan ucapan terima kasih",
      },
    ];

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  const rowY = [168, 252, 336, 420, 504];

  return (
    <div
      id="section-rundown"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`bg-[#fff1f1] relative w-full max-w-[390px] mx-auto h-[640px] overflow-hidden cursor-pointer transition-all ${
        selected
          ? "ring-2 ring-[#9e5252] ring-offset-2 ring-offset-[#fff1f1]"
          : "hover:outline hover:outline-dashed hover:outline-[#9e5252]/60"
      }`}
    >
      <p
        className="-translate-x-1/2 absolute font-medium leading-[normal] left-[195px] text-[#9e5252] text-[34px] text-center top-[52px] w-[390px]"
        style={{ fontFamily: "'Cormorant Infant', serif" }}
      >
        {title}
      </p>
      <p
        className="-translate-x-1/2 absolute font-normal leading-[normal] left-[195px] text-[14px] text-[rgba(33,37,41,0.8)] text-center top-[104px] w-[390px]"
        style={{ fontFamily: "'DM Sans', sans-serif" }}
      >
        {tagline}
      </p>
      <div className="absolute h-[336px] left-[132px] top-[184px] w-0">
        <div className="absolute inset-[-0.15%_-0.5px]">
          <img
            alt=""
            className="block max-w-none size-full"
            src="/templates/envelope-burgundy/rundown-line.svg"
          />
        </div>
      </div>

      {items.slice(0, 5).map((item: any, idx: number) => {
        const baseTop = rowY[idx] ?? 168 + idx * 84;
        return (
          <React.Fragment key={idx}>
            <p
              className="-translate-x-full absolute font-medium leading-[normal] left-[116px] text-[#9e5252] text-[18px] text-right w-[92px]"
              style={{
                fontFamily: "'DM Sans', sans-serif",
                top: baseTop + 2,
              }}
            >
              {item.time}
            </p>
            <div
              className="absolute left-[126px] size-[12px]"
              style={{ top: baseTop + 10 }}
            >
              <img
                alt=""
                className="absolute block inset-0 max-w-none size-full"
                src={
                  idx === 0
                    ? "/templates/envelope-burgundy/rundown-dot-1.svg"
                    : "/templates/envelope-burgundy/rundown-dot-2.svg"
                }
              />
            </div>
            <p
              className="absolute font-semibold leading-[normal] left-[154px] text-[#212529] text-[22px] w-[220px]"
              style={{
                fontFamily: "'Cormorant Infant', serif",
                top: baseTop,
              }}
            >
              {item.title}
            </p>
            <p
              className="absolute font-normal leading-[normal] left-[154px] text-[13px] text-[rgba(33,37,41,0.8)] w-[220px]"
              style={{
                fontFamily: "'DM Sans', sans-serif",
                top: baseTop + 30,
              }}
            >
              {item.desc}
            </p>
          </React.Fragment>
        );
      })}
    </div>
  );
};

CraftEnvelopeBurgundyRundownSection.craft = {
  displayName: "Envelope Burgundy Rundown",
  rules: { canDrag: () => true, canDrop: () => true },
};

// 12.6 Envelope Burgundy Location Section (244:1916 - 390 x 1000)
export const CraftEnvelopeBurgundyLocationSection: UserComponent<any> = (
  props
) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.location || props;
  const title = data.title ?? props.title ?? "Lokasi Acara";
  const venueName =
    data.venueName ?? props.venueName ?? "Kediaman Mempelai Wanita";
  const address =
    data.address ??
    props.address ??
    "Gg. Arjuna. Ngeling, Kec. Pecangaan, Kab. Jepara";
  const venue2Name =
    data.venue2Name ?? props.venue2Name ?? "Kediaman Mempelai Pria";
  const address2 =
    data.address2 ??
    props.address2 ??
    "Jl. Raden Wijaya, Kedung Solo, Kec. Porong, Kab. Sidoarjo";

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-location"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`bg-[#fff1f1] relative w-full max-w-[390px] mx-auto h-[1000px] overflow-hidden cursor-pointer transition-all ${
        selected
          ? "ring-2 ring-[#9e5252] ring-offset-2 ring-offset-[#fff1f1]"
          : "hover:outline hover:outline-dashed hover:outline-[#9e5252]/60"
      }`}
    >
      <p
        className="-translate-x-1/2 absolute font-medium leading-[normal] left-[195px] text-[#9e5252] text-[34px] text-center top-[52px] w-[390px]"
        style={{ fontFamily: "'Cormorant Infant', serif" }}
      >
        {title}
      </p>
      <p
        className="-translate-x-1/2 absolute font-medium leading-[normal] left-[195px] text-[#9e5252] text-[12px] text-center top-[130px] w-[390px]"
        style={{ fontFamily: "'DM Sans', sans-serif" }}
      >{`AKAD NIKAH & RESEPSI`}</p>
      <div className="absolute h-[200px] left-[24px] top-[156px] w-[342px]">
        <div className="absolute inset-[-4.5%_-4.09%_-9.5%_-4.09%]">
          <img
            alt=""
            className="block max-w-none size-full"
            src="/templates/envelope-burgundy/map-placeholder.svg"
          />
        </div>
      </div>
      <p
        className="-translate-x-1/2 absolute font-semibold leading-[normal] left-[195px] text-[#2c2c2c] text-[22px] text-center top-[374px] w-[390px]"
        style={{ fontFamily: "'Cormorant Infant', serif" }}
      >
        {venueName}
      </p>
      <p
        className="-translate-x-1/2 absolute font-normal leading-[1.35] left-[195px] text-[13px] text-[rgba(33,37,41,0.85)] text-center top-[404px] w-[300px]"
        style={{ fontFamily: "'DM Sans', sans-serif" }}
      >
        {address}
      </p>
      <div className="absolute bg-[#9e5252] block h-[44px] left-[95px] rounded-[22px] top-[468px] w-[200px]">
        <p
          className="-translate-x-1/2 absolute font-semibold leading-[normal] left-[100px] text-[15px] text-center text-white top-[13px] w-[200px]"
          style={{ fontFamily: "'DM Sans', sans-serif" }}
        >
          Buka Google Maps
        </p>
      </div>

      <p
        className="-translate-x-1/2 absolute font-medium leading-[normal] left-[195px] text-[#9e5252] text-[12px] text-center top-[560px] w-[390px]"
        style={{ fontFamily: "'DM Sans', sans-serif" }}
      >
        NGUNDUH MANTU
      </p>
      <div className="absolute h-[200px] left-[24px] top-[586px] w-[342px]">
        <div className="absolute inset-[-4.5%_-4.09%_-9.5%_-4.09%]">
          <img
            alt=""
            className="block max-w-none size-full"
            src="/templates/envelope-burgundy/map-placeholder.svg"
          />
        </div>
      </div>
      <p
        className="-translate-x-1/2 absolute font-semibold leading-[normal] left-[195px] text-[#2c2c2c] text-[22px] text-center top-[804px] w-[390px]"
        style={{ fontFamily: "'Cormorant Infant', serif" }}
      >
        {venue2Name}
      </p>
      <p
        className="-translate-x-1/2 absolute font-normal leading-[1.35] left-[195px] text-[13px] text-[rgba(33,37,41,0.85)] text-center top-[834px] w-[300px]"
        style={{ fontFamily: "'DM Sans', sans-serif" }}
      >
        {address2}
      </p>
      <div className="absolute bg-[#9e5252] block h-[44px] left-[95px] rounded-[22px] top-[898px] w-[200px]">
        <p
          className="-translate-x-1/2 absolute font-semibold leading-[normal] left-[100px] text-[15px] text-center text-white top-[13px] w-[200px]"
          style={{ fontFamily: "'DM Sans', sans-serif" }}
        >
          Buka Google Maps
        </p>
      </div>
    </div>
  );
};

CraftEnvelopeBurgundyLocationSection.craft = {
  displayName: "Envelope Burgundy Location",
  rules: { canDrag: () => true, canDrop: () => true },
};

// 12.7 Envelope Burgundy Gallery Section (244:1958 - 390 x 1010)
export const CraftEnvelopeBurgundyGallerySection: UserComponent<any> = (
  props
) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.gallery || props;
  const title = data.title ?? props.title ?? "Gallery";
  const imgs: string[] = Array.isArray(data.images) ? data.images : [];

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-gallery"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`bg-[#fff1f1] relative w-full max-w-[390px] mx-auto h-[1010px] overflow-hidden cursor-pointer transition-all ${
        selected
          ? "ring-2 ring-[#9e5252] ring-offset-2 ring-offset-[#fff1f1]"
          : "hover:outline hover:outline-dashed hover:outline-[#9e5252]/60"
      }`}
    >
      <p
        className="-translate-x-1/2 absolute font-medium leading-[normal] left-[195px] text-[#9e5252] text-[34px] text-center top-[52px] w-[390px]"
        style={{ fontFamily: "'Cormorant Infant', serif" }}
      >
        {title}
      </p>
      <div className="absolute h-[192px] left-[24px] overflow-clip rounded-[16px] shadow-[0px_5px_14px_0px_rgba(102,38,38,0.18)] top-[112px] w-[342px]">
        <img
          alt=""
          className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[16px] size-full"
          src={imgs[0] || "/templates/envelope-burgundy/gallery-video.png"}
        />
        <div className="absolute bg-[rgba(0,0,0,0.22)] h-[192px] left-0 top-0 w-[342px]" />
        <div className="absolute left-[141px] size-[60px] top-[66px]">
          <img
            alt=""
            className="absolute block inset-0 max-w-none size-full"
            src="/templates/envelope-burgundy/play-circle.svg"
          />
        </div>
        <div className="absolute h-[24px] left-[165px] top-[84px] w-[20px]">
          <img
            alt=""
            className="absolute block inset-0 max-w-none size-full"
            src="/templates/envelope-burgundy/play-icon.svg"
          />
        </div>
      </div>
      <div className="absolute h-[204px] left-[24px] rounded-[10px] shadow-[0px_5px_14px_0px_rgba(102,38,38,0.18)] top-[324px] w-[109px]">
        <img
          alt=""
          className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[10px] size-full"
          src={imgs[1] || "/templates/envelope-burgundy/gallery-1.png"}
        />
      </div>
      <div className="absolute h-[204px] left-[140.5px] rounded-[10px] shadow-[0px_5px_14px_0px_rgba(102,38,38,0.18)] top-[324px] w-[109px]">
        <img
          alt=""
          className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[10px] size-full"
          src={imgs[2] || "/templates/envelope-burgundy/gallery-2.png"}
        />
      </div>
      <div className="absolute h-[204px] left-[257px] rounded-[10px] shadow-[0px_5px_14px_0px_rgba(102,38,38,0.18)] top-[324px] w-[109px]">
        <img
          alt=""
          className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[10px] size-full"
          src={imgs[3] || "/templates/envelope-burgundy/gallery-3.png"}
        />
      </div>
      <div className="absolute h-[204px] left-[24px] rounded-[10px] shadow-[0px_5px_14px_0px_rgba(102,38,38,0.18)] top-[536px] w-[109px]">
        <img
          alt=""
          className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[10px] size-full"
          src={imgs[4] || "/templates/envelope-burgundy/gallery-4.png"}
        />
      </div>
      <div className="absolute h-[204px] left-[140.5px] rounded-[10px] shadow-[0px_5px_14px_0px_rgba(102,38,38,0.18)] top-[536px] w-[109px]">
        <img
          alt=""
          className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[10px] size-full"
          src={imgs[5] || "/templates/envelope-burgundy/gallery-video.png"}
        />
      </div>
      <div className="absolute h-[204px] left-[257px] rounded-[10px] shadow-[0px_5px_14px_0px_rgba(102,38,38,0.18)] top-[536px] w-[109px]">
        <img
          alt=""
          className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[10px] size-full"
          src={imgs[6] || "/templates/envelope-burgundy/gallery-6.png"}
        />
      </div>
      <div className="absolute h-[200px] left-[24px] rounded-[16px] shadow-[0px_5px_14px_0px_rgba(102,38,38,0.18)] top-[760px] w-[342px]">
        <img
          alt=""
          className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[16px] size-full"
          src={imgs[7] || "/templates/envelope-burgundy/gallery-7.png"}
        />
      </div>
    </div>
  );
};

CraftEnvelopeBurgundyGallerySection.craft = {
  displayName: "Envelope Burgundy Gallery",
  rules: { canDrag: () => true, canDrop: () => true },
};

// 12.8 Envelope Burgundy RSVP Section (244:1971 - 390 x 640)
export const CraftEnvelopeBurgundyRsvpSection: UserComponent<any> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.rsvp || props;
  const title = data.title ?? props.title ?? "RSVP";
  const subtitle =
    data.subtitle ?? props.subtitle ?? "Mohon konfirmasi kehadiran Anda";
  const submitButtonText =
    data.submitButtonText ?? props.submitButtonText ?? "Kirim";

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-rsvp"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`bg-[#fff1f1] relative w-full max-w-[390px] mx-auto h-[640px] overflow-hidden cursor-pointer transition-all ${
        selected
          ? "ring-2 ring-[#9e5252] ring-offset-2 ring-offset-[#fff1f1]"
          : "hover:outline hover:outline-dashed hover:outline-[#9e5252]/60"
      }`}
    >
      <p
        className="-translate-x-1/2 absolute font-medium leading-[normal] left-[195px] text-[#9e5252] text-[38px] text-center top-[52px] w-[390px]"
        style={{ fontFamily: "'Cormorant Infant', serif" }}
      >
        {title}
      </p>
      <p
        className="-translate-x-1/2 absolute font-normal leading-[normal] left-[195px] text-[14px] text-[rgba(33,37,41,0.85)] text-center top-[112px] w-[390px]"
        style={{ fontFamily: "'DM Sans', sans-serif" }}
      >
        {subtitle}
      </p>
      <div className="absolute bg-white border border-[rgba(158,82,82,0.35)] border-solid h-[48px] left-[24px] rounded-[10px] top-[160px] w-[342px]">
        <p
          className="absolute font-normal leading-[normal] left-[15px] text-[15px] text-[rgba(33,37,41,0.5)] top-[13px] w-[300px]"
          style={{ fontFamily: "'DM Sans', sans-serif" }}
        >
          Nama Anda
        </p>
      </div>
      <p
        className="absolute font-medium leading-[normal] left-[24px] text-[#212529] text-[14px] top-[232px] w-[342px]"
        style={{ fontFamily: "'DM Sans', sans-serif" }}
      >
        Konfirmasi Kehadiran
      </p>
      <div className="absolute bg-[#9e5252] border border-[rgba(158,82,82,0.6)] border-solid h-[42px] left-[24px] rounded-[21px] top-[258px] w-[104px]">
        <p
          className="-translate-x-1/2 absolute font-medium leading-[normal] left-[51px] text-[14px] text-center text-white top-[10px] w-[104px]"
          style={{ fontFamily: "'DM Sans', sans-serif" }}
        >
          Hadir
        </p>
      </div>
      <div className="absolute border border-[rgba(158,82,82,0.6)] border-solid h-[42px] left-[136px] rounded-[21px] top-[258px] w-[114px]">
        <p
          className="-translate-x-1/2 absolute font-medium leading-[normal] left-[56px] text-[#9e5252] text-[14px] text-center top-[10px] w-[114px]"
          style={{ fontFamily: "'DM Sans', sans-serif" }}
        >
          Tidak Hadir
        </p>
      </div>
      <div className="absolute border border-[rgba(158,82,82,0.6)] border-solid h-[42px] left-[258px] rounded-[21px] top-[258px] w-[108px]">
        <p
          className="-translate-x-1/2 absolute font-medium leading-[normal] left-[53px] text-[#9e5252] text-[14px] text-center top-[10px] w-[108px]"
          style={{ fontFamily: "'DM Sans', sans-serif" }}
        >
          Ragu
        </p>
      </div>
      <p
        className="absolute font-medium leading-[normal] left-[24px] text-[#212529] text-[14px] top-[328px] w-[342px]"
        style={{ fontFamily: "'DM Sans', sans-serif" }}
      >
        Jumlah Tamu
      </p>
      <div className="absolute bg-white border border-[rgba(158,82,82,0.35)] border-solid h-[48px] left-[24px] rounded-[10px] top-[354px] w-[342px]">
        <p
          className="-translate-x-1/2 absolute font-medium leading-[normal] left-[170px] text-[#212529] text-[20px] text-center top-[11px] w-[342px] whitespace-pre-wrap"
          style={{ fontFamily: "'DM Sans', sans-serif" }}
        >{`−      2      +`}</p>
      </div>
      <div className="absolute bg-[#9e5252] h-[50px] left-[24px] rounded-[25px] top-[432px] w-[342px]">
        <p
          className="-translate-x-1/2 absolute font-semibold leading-[normal] left-[171px] text-[15px] text-center text-white top-[16px] w-[342px]"
          style={{ fontFamily: "'DM Sans', sans-serif" }}
        >
          {submitButtonText}
        </p>
      </div>
      <p
        className="-translate-x-1/2 absolute font-normal leading-[normal] left-[195px] text-[13px] text-[rgba(33,37,41,0.8)] text-center top-[508px] w-[290px]"
        style={{ fontFamily: "'DM Sans', sans-serif" }}
      >
        Anda juga dapat meninggalkan pesan suara atau video singkat di bagian
        berikutnya.
      </p>
    </div>
  );
};

CraftEnvelopeBurgundyRsvpSection.craft = {
  displayName: "Envelope Burgundy RSVP",
  rules: { canDrag: () => true, canDrop: () => true },
};

// 12.9 Envelope Burgundy Personal Message / Voice Note Section (244:1989 - 390 x 900)
export const CraftEnvelopeBurgundyVoiceNoteSection: UserComponent<any> = (
  props
) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.voiceNote || props;
  const title = data.title ?? props.title ?? "Pesan Pribadi";
  const subtitle =
    data.subtitle ??
    props.subtitle ??
    "Rekam pesan suara atau video singkat untuk kedua mempelai (maksimal 10 detik).";
  const submitButtonText =
    data.submitButtonText ?? props.submitButtonText ?? "Kirim Bersama RSVP";

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-voice-note"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`bg-[#fff1f1] relative w-full max-w-[390px] mx-auto h-[900px] overflow-hidden cursor-pointer transition-all ${
        selected
          ? "ring-2 ring-[#9e5252] ring-offset-2 ring-offset-[#fff1f1]"
          : "hover:outline hover:outline-dashed hover:outline-[#9e5252]/60"
      }`}
    >
      <p
        className="-translate-x-1/2 absolute font-medium leading-[normal] left-[195px] text-[#9e5252] text-[34px] text-center top-[52px] w-[390px]"
        style={{ fontFamily: "'Cormorant Infant', serif" }}
      >
        {title}
      </p>
      <p
        className="-translate-x-1/2 absolute font-normal leading-[1.4] left-[195px] text-[#212529] text-[14px] text-center top-[112px] w-[290px]"
        style={{ fontFamily: "'DM Sans', sans-serif" }}
      >
        {subtitle}
      </p>
      <div className="absolute border border-[rgba(158,82,82,0.7)] border-solid h-[40px] left-[95px] rounded-[20px] top-[190px] w-[200px]">
        <div className="absolute bg-[#9e5252] h-[36px] left-px rounded-[18px] top-px w-[98px]" />
        <p
          className="-translate-x-1/2 absolute font-medium leading-[normal] left-[49px] text-[14px] text-center text-white top-[9px] w-[100px]"
          style={{ fontFamily: "'DM Sans', sans-serif" }}
        >
          Suara
        </p>
        <p
          className="-translate-x-1/2 absolute font-medium leading-[normal] left-[149px] text-[#9e5252] text-[14px] text-center top-[9px] w-[100px]"
          style={{ fontFamily: "'DM Sans', sans-serif" }}
        >
          Video
        </p>
      </div>
      <div className="absolute bg-[rgba(255,255,255,0.7)] border border-[rgba(158,82,82,0.35)] border-solid drop-shadow-[0px_5px_7px_rgba(102,38,38,0.18)] h-[430px] left-[24px] rounded-[22px] top-[256px] w-[342px]">
        {ENVELOPE_BURGUNDY_WAVE_BARS.map((bar, idx) => (
          <div
            key={idx}
            className={`absolute rounded-[2px] w-[3.5px] ${
              bar.active ? "bg-[#9e5252]" : "bg-[rgba(158,82,82,0.28)]"
            }`}
            style={{
              left: bar.left,
              top: bar.top,
              height: bar.height,
            }}
          />
        ))}
        <p
          className="-translate-x-1/2 absolute font-medium leading-[normal] left-[170px] text-[#2c2c2c] text-[32px] text-center top-[117px] w-[342px]"
          style={{ fontFamily: "'DM Sans', sans-serif" }}
        >
          00:07 / 00:10
        </p>
        <div className="absolute bg-[rgba(158,82,82,0.2)] h-[3px] left-[23px] rounded-[2px] top-[183px] w-[294px]" />
        <div className="absolute bg-[#9e5252] h-[3px] left-[23px] rounded-[2px] top-[183px] w-[200px]" />
        <div className="absolute left-[130px] size-[80px] top-[207px]">
          <img
            alt=""
            className="absolute block inset-0 max-w-none size-full"
            src="/templates/envelope-burgundy/btn-rekam.svg"
          />
        </div>
        <p
          className="-translate-x-1/2 absolute font-normal leading-[normal] left-[170px] text-[14px] text-[rgba(33,37,41,0.8)] text-center top-[303px] w-[342px]"
          style={{ fontFamily: "'DM Sans', sans-serif" }}
        >
          Ketuk untuk merekam atau berhenti
        </p>
        <div className="absolute border border-[rgba(158,82,82,0.7)] border-solid h-[44px] left-[23px] rounded-[22px] top-[351px] w-[140px]">
          <p
            className="-translate-x-1/2 absolute font-semibold leading-[normal] left-[69px] text-[#9e5252] text-[15px] text-center top-[12px] w-[140px]"
            style={{ fontFamily: "'DM Sans', sans-serif" }}
          >
            Rekam Ulang
          </p>
        </div>
        <div className="absolute border border-[rgba(158,82,82,0.7)] border-solid h-[44px] left-[177px] rounded-[22px] top-[351px] w-[140px]">
          <p
            className="-translate-x-1/2 absolute font-semibold leading-[normal] left-[69px] text-[#9e5252] text-[15px] text-center top-[12px] w-[140px]"
            style={{ fontFamily: "'DM Sans', sans-serif" }}
          >
            Putar
          </p>
        </div>
      </div>
      <p
        className="-translate-x-1/2 absolute font-normal leading-[normal] left-[195px] text-[13px] text-[rgba(33,37,41,0.85)] text-center top-[708px] w-[290px]"
        style={{ fontFamily: "'DM Sans', sans-serif" }}
      >
        Terhubung dengan RSVP: pesan dikirim bersama konfirmasi kehadiran Anda.
      </p>
      <div className="absolute bg-[#9e5252] h-[50px] left-[24px] rounded-[25px] top-[776px] w-[342px]">
        <p
          className="-translate-x-1/2 absolute font-semibold leading-[normal] left-[171px] text-[15px] text-center text-white top-[16px] w-[342px]"
          style={{ fontFamily: "'DM Sans', sans-serif" }}
        >
          {submitButtonText}
        </p>
      </div>
    </div>
  );
};

CraftEnvelopeBurgundyVoiceNoteSection.craft = {
  displayName: "Envelope Burgundy Voice Note",
  rules: { canDrag: () => true, canDrop: () => true },
};

// 12.10 Envelope Burgundy Closing - Footer Section (244:2047 - 390 x 944)
export const CraftEnvelopeBurgundyClosingSection: UserComponent<any> = (
  props
) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.closing || props;
  const title = data.title ?? props.title ?? "Terima Kasih";
  const message =
    data.message ??
    props.message ??
    "Suatu kebahagiaan dan kehormatan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu.";
  const salamClosing =
    data.salamClosing ?? props.salamClosing ?? "Wassalamualaikum Wr. Wb.";
  const coupleName =
    data.coupleName ?? props.coupleName ?? "Elyana & Syahril";
  const familyCredit =
    data.familyCredit ??
    props.familyCredit ??
    "Kami yang berbahagia, Keluarga Besar Mempelai";
  const contactInfo =
    data.contactInfo ??
    props.contactInfo ??
    "Informasi lebih lanjut: [Kontak penyelenggara]";

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-closing"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`bg-[#fff1f1] relative w-full max-w-[390px] mx-auto h-[944px] overflow-hidden cursor-pointer transition-all ${
        selected
          ? "ring-2 ring-[#9e5252] ring-offset-2 ring-offset-[#fff1f1]"
          : "hover:outline hover:outline-dashed hover:outline-[#9e5252]/60"
      }`}
    >
      <p
        className="-translate-x-1/2 absolute font-medium leading-[normal] left-[195px] text-[#9e5252] text-[30px] text-center top-[56px] w-[390px]"
        style={{ fontFamily: "'Cormorant Infant', serif" }}
      >
        {title}
      </p>
      <p
        className="-translate-x-1/2 absolute font-normal leading-[1.5] left-[195px] text-[#212529] text-[15px] text-center top-[108px] w-[300px]"
        style={{ fontFamily: "'DM Sans', sans-serif" }}
      >
        {message}
      </p>
      <p
        className="-translate-x-1/2 absolute font-semibold leading-[normal] left-[195px] text-[#2c2c2c] text-[20px] text-center top-[206px] w-[390px]"
        style={{ fontFamily: "'Cormorant Infant', serif" }}
      >
        {salamClosing}
      </p>
      <p
        className="-translate-x-1/2 absolute leading-[normal] left-[195px] not-italic text-[#9e5252] text-[52px] text-center top-[246px] w-[390px]"
        style={{ fontFamily: "'Alex Brush', cursive" }}
      >
        {coupleName}
      </p>
      <p
        className="-translate-x-1/2 absolute font-normal leading-[normal] left-[195px] text-[14px] text-[rgba(33,37,41,0.85)] text-center top-[330px] w-[390px]"
        style={{ fontFamily: "'DM Sans', sans-serif" }}
      >
        {familyCredit}
      </p>
      <p
        className="-translate-x-1/2 absolute font-normal leading-[normal] left-[195px] text-[13px] text-[rgba(33,37,41,0.8)] text-center top-[380px] w-[390px]"
        style={{ fontFamily: "'DM Sans', sans-serif" }}
      >
        {contactInfo}
      </p>
      <div className="absolute h-[424px] left-0 overflow-clip top-[520px] w-[390px]">
        <div className="absolute bg-[#fff1f1] h-[1170px] left-0 right-0 top-[-300px]">
          <div className="-translate-y-1/2 absolute aspect-[376/399.5] left-[11.7px] right-[11.7px] top-[calc(50%-84.05px)]">
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
              <img
                alt=""
                className="absolute left-0 max-w-none size-full top-0"
                src="/templates/envelope-burgundy/envelope1.png"
              />
            </div>
          </div>
          <div
            className="-translate-y-1/2 absolute aspect-[250.60964840555425/301.5964248270966] flex items-center justify-center left-[69.69px] right-[69.7px] top-[calc(50%-118.15px)]"
            style={{ containerType: "size" }}
          >
            <div className="-rotate-18 flex-none h-[hypot(31.9145cqw,81.6176cqh)] w-[hypot(68.0855cqw,-18.3824cqh)]">
              <div className="border-b-[41.925px] border-l-[4.875px] border-r-[4.875px] border-solid border-t-[4.875px] border-white relative size-full">
                <div className="absolute inset-0 overflow-hidden pointer-events-none">
                  <img
                    alt={coupleName}
                    className="absolute left-0 max-w-none size-full top-0 object-cover"
                    src="/templates/envelope-burgundy/couple-photo.png"
                  />
                </div>
              </div>
            </div>
          </div>
          <div className="-translate-y-1/2 absolute aspect-[376/201.58999633789062] left-[11.7px] right-[11.7px] top-[calc(50%+12.43px)]">
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
              <img
                alt=""
                className="absolute left-0 max-w-none size-full top-0"
                src="/templates/envelope-burgundy/envelope2.png"
              />
            </div>
          </div>
          <div className="eb-flower-right absolute aspect-[132/165.1300048828125] left-[267.15px] right-[-5.85px] top-[calc(50%-61.39px)]">
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
              <img
                alt=""
                className="absolute left-0 max-w-none size-full top-0"
                src="/templates/envelope-burgundy/flower.png"
              />
            </div>
          </div>
          <div className="eb-flower-left absolute aspect-[132/165.1300048828125] left-[-33.15px] right-[294.45px] top-[calc(50%+83.84px)]">
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
              <img
                alt=""
                className="absolute left-0 max-w-none size-full top-0"
                src="/templates/envelope-burgundy/flower.png"
              />
            </div>
          </div>
          <div className="eb-butterfly-a absolute aspect-[80/53.61000061035156] left-[35.1px] right-[276.9px] top-[calc(50%-6.1px)]">
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
              <img
                alt=""
                className="absolute left-0 max-w-none size-full top-0"
                src="/templates/envelope-burgundy/butterfly.png"
              />
            </div>
          </div>
          <div className="eb-butterfly-b absolute aspect-[80/53.61000061035156] left-[245.7px] right-[66.3px] top-[calc(50%-35.96px)]">
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
              <img
                alt=""
                className="absolute left-0 max-w-none size-full top-0"
                src="/templates/envelope-burgundy/butterfly.png"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

CraftEnvelopeBurgundyClosingSection.craft = {
  displayName: "Envelope Burgundy Closing",
  rules: { canDrag: () => true, canDrop: () => true },
};

// ============================================================================
// RUSTIC GARDEN (NARA & DIMAS - MEDIUM TEMPLATE) CRAFT COMPONENTS
// ============================================================================
import {
  RusticGardenMotionStyles,
  RUSTIC_GARDEN_VIGNETTE_STYLE,
  RUSTIC_GARDEN_WAVE_BARS,
} from "@/app/(partner)/templates/components/RusticGardenInvitation";

export const CraftRusticGardenContainer: UserComponent<{
  children?: React.ReactNode;
}> = ({ children }) => {
  const {
    connectors: { connect },
  } = useNode();

  return (
    <div
      ref={(dom) => {
        if (dom) connect(dom);
      }}
      className="min-h-full w-full bg-[#efe6d8] text-[#4a2a10] flex flex-col select-none relative overflow-hidden"
      style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
    >
      <RusticGardenMotionStyles />
      {children}
    </div>
  );
};

CraftRusticGardenContainer.craft = {
  displayName: "Rustic Garden Canvas",
  rules: {
    canDrag: () => false,
  },
};

// 13.1 Rustic Garden Cover Section (95:1980 - 390 x 780)
export const CraftRusticGardenCoverSection: UserComponent<any> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.cover || props;
  const theWeddingOf =
    data.theWeddingOf ??
    props.theWeddingOf ??
    "Dengan penuh sukacita, kami mengundang\nAnda ke hari bahagia kami";
  const coupleTitleRaw = data.coupleTitle ?? props.coupleTitle;
  const splitNames =
    typeof coupleTitleRaw === "string" && coupleTitleRaw.includes("&")
      ? coupleTitleRaw.split("&").map((s) => s.trim())
      : null;
  const brideName = splitNames ? splitNames[0] : (data.brideName ?? props.brideName ?? "Nara");
  const groomName = splitNames ? (splitNames[1] ?? "") : (data.groomName ?? props.groomName ?? "Dimas");
  const inviteSubtext =
    data.inviteSubtext ??
    props.inviteSubtext ??
    "bersama keluarga ingin Anda hadir\nmerayakan hari istimewa kami";
  const eventDate =
    data.eventDate ?? props.eventDate ?? "Sabtu, 20 Maret 2027  |  16.00 WIB";
  const venue =
    data.venue ?? props.venue ?? "Taman Bunga Cibodas, Cianjur";
  const inviteeBadge =
    data.inviteeBadge ??
    props.inviteeBadge ??
    "Kepada Yth. Bapak/Ibu/Saudara/i";
  const inviteeName = data.inviteeName ?? props.inviteeName ?? "Nama Tamu";
  const openButtonText =
    data.openButtonText ?? props.openButtonText ?? "Buka Undangan";

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-cover"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`bg-[#d9ccb9] relative w-full max-w-[390px] mx-auto h-[780px] overflow-hidden cursor-pointer transition-all ${
        selected
          ? "ring-2 ring-[#4a2a10] ring-offset-2 ring-offset-[#d9ccb9]"
          : "hover:outline hover:outline-dashed hover:outline-[#4a2a10]/60"
      }`}
    >
      <div
        className="absolute h-[780px] left-0 top-0 w-[390px] pointer-events-none"
        style={RUSTIC_GARDEN_VIGNETTE_STYLE}
      />
      <div className="absolute h-[780px] left-0 top-0 w-[390px] pointer-events-none">
        <img
          alt=""
          className="absolute block inset-0 max-w-none size-full"
          src="/templates/rustic-garden/kraft-speckles.svg"
        />
        <div className="absolute flex h-[147px] items-center justify-center left-[-7px] top-[-17px] w-[220px]">
          <div className="rg-peony-top flex-none">
            <div className="h-[220px] relative w-[147px]">
              <img
                alt=""
                className="absolute inset-0 max-w-none object-cover pointer-events-none size-full"
                src="/templates/rustic-garden/cover-peony-top.png"
              />
            </div>
          </div>
        </div>
      </div>
      <div className="absolute flex h-[220px] items-center justify-center left-[-34px] top-[592px] w-[147px] pointer-events-none">
        <div className="rg-peony-left flex-none">
          <div className="h-[220px] relative w-[147px]">
            <img
              alt=""
              className="absolute inset-0 max-w-none object-cover pointer-events-none size-full"
              src="/templates/rustic-garden/watercolor-peony.png"
            />
          </div>
        </div>
      </div>
      <div className="absolute flex h-[220px] items-center justify-center left-[277px] top-[592px] w-[147px] pointer-events-none">
        <div className="rg-peony-right flex-none">
          <div className="h-[220px] relative w-[147px]">
            <img
              alt=""
              className="absolute inset-0 max-w-none object-cover pointer-events-none size-full"
              src="/templates/rustic-garden/watercolor-peony.png"
            />
          </div>
        </div>
      </div>
      <div
        className="-translate-x-1/2 absolute font-normal italic leading-[23px] left-[195px] text-[15px] text-[#4a2a10] text-center top-[160px] tracking-[0.6px] w-[390px] whitespace-pre-line"
        style={{ fontFamily: "'Cormorant Garamond', serif" }}
      >
        {theWeddingOf}
      </div>
      <p
        className="-translate-x-1/2 absolute leading-[78px] left-[195px] not-italic text-[84px] text-[#4a2a10] text-center top-[212px] w-[390px]"
        style={{ fontFamily: "'Mrs Saint Delafield', cursive" }}
      >
        {brideName}
      </p>
      <p
        className="-translate-x-1/2 absolute font-bold leading-[normal] left-[195px] text-[20px] text-[#4a2a10] text-center top-[296px] w-[390px]"
        style={{ fontFamily: "'Cormorant Garamond', serif" }}
      >{`&`}</p>
      <p
        className="-translate-x-1/2 absolute leading-[78px] left-[195px] not-italic text-[84px] text-[#4a2a10] text-center top-[322px] w-[390px]"
        style={{ fontFamily: "'Mrs Saint Delafield', cursive" }}
      >
        {groomName}
      </p>
      <div
        className="-translate-x-1/2 absolute font-normal italic leading-[22px] left-[195px] text-[15px] text-[#4a2a10] text-center top-[424px] tracking-[0.5px] w-[390px] whitespace-pre-line"
        style={{ fontFamily: "'Cormorant Garamond', serif" }}
      >
        {inviteSubtext}
      </div>
      <p
        className="-translate-x-1/2 absolute font-bold leading-[normal] left-[195px] text-[17px] text-[#4a2a10] text-center top-[468px] tracking-[0.8px] w-[390px] whitespace-pre-wrap"
        style={{ fontFamily: "'Cormorant Garamond', serif" }}
      >
        {eventDate}
      </p>
      <p
        className="-translate-x-1/2 absolute font-bold leading-[normal] left-[195px] text-[15px] text-[#7a5a3a] text-center top-[494px] tracking-[0.5px] w-[390px]"
        style={{ fontFamily: "'Cormorant Garamond', serif" }}
      >
        {venue}
      </p>
      <div className="absolute border border-[#7a5a3a] border-solid content-stretch flex flex-col gap-[2px] h-[62px] items-center justify-center leading-[normal] left-[75px] rounded-[4px] top-[540px] w-[240px] whitespace-nowrap">
        <p
          className="font-normal not-italic relative shrink-0 text-[10px] text-[#7a5a3a]"
          style={{ fontFamily: "'Inter', sans-serif" }}
        >
          {inviteeBadge}
        </p>
        <p
          className="font-bold relative shrink-0 text-[20px] text-[#4a2a10]"
          style={{ fontFamily: "'Cormorant Garamond', serif" }}
        >
          {inviteeName}
        </p>
      </div>
      <div className="absolute bg-[#4a2a10] content-stretch flex h-[44px] items-center justify-center left-[105px] rounded-[22px] top-[622px] w-[180px]">
        <p
          className="font-semibold leading-[normal] not-italic relative shrink-0 text-[12px] text-[#efe6d8] text-left tracking-[0.8px] whitespace-nowrap"
          style={{ fontFamily: "'Inter', sans-serif" }}
        >
          {openButtonText}
        </p>
      </div>
      <div className="absolute bg-[#efe6d8] border border-[#7a5a3a] border-solid content-stretch flex items-center justify-center left-[336px] rounded-[19px] size-[38px] top-[24px]">
        <p
          className="font-normal leading-[normal] not-italic relative shrink-0 text-[17px] text-[#4a2a10] whitespace-nowrap"
          style={{ fontFamily: "'Inter', sans-serif" }}
        >
          ♪
        </p>
      </div>
    </div>
  );
};

CraftRusticGardenCoverSection.craft = {
  displayName: "Rustic Garden Cover",
  rules: { canDrag: () => true, canDrop: () => true },
};

// 13.2 Rustic Garden Greeting - Opening Section (95:2091 - 390 x 470)
export const CraftRusticGardenOpeningSection: UserComponent<any> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.opening || props;
  const salamTitle =
    data.salamTitle ?? props.salamTitle ?? "Kami Mengundang";
  const salamBody =
    data.salamBody ??
    props.salamBody ??
    "Dengan memohon rahmat dan ridho Tuhan Yang Maha Esa, kami mengundang Bapak/Ibu/Saudara/i untuk hadir dan memberikan doa restu pada pernikahan kami.";
  const inviteeName = data.inviteeName ?? props.inviteeName ?? "Nama Tamu";

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-opening"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`bg-[#efe6d8] relative w-full max-w-[390px] mx-auto h-[470px] overflow-hidden cursor-pointer transition-all ${
        selected
          ? "ring-2 ring-[#4a2a10] ring-offset-2 ring-offset-[#efe6d8]"
          : "hover:outline hover:outline-dashed hover:outline-[#4a2a10]/60"
      }`}
    >
      <div className="rg-leaf-shadow absolute h-[453px] left-[-2px] top-[3px] w-[395px] pointer-events-none">
        <img
          alt=""
          className="absolute inset-0 max-w-none object-bottom pointer-events-none size-full"
          src="/templates/rustic-garden/bayangan-daun.png"
        />
      </div>
      <p
        className="absolute leading-[normal] left-[29.5px] not-italic text-[60px] text-[#4a2a10] top-[96px] whitespace-nowrap"
        style={{ fontFamily: "'Mrs Saint Delafield', cursive" }}
      >
        {salamTitle}
      </p>
      <div className="absolute h-[24px] left-[95px] top-[205px] w-[200px]">
        <img
          alt=""
          className="absolute block inset-0 max-w-none size-full"
          src="/templates/rustic-garden/line-art-divider.svg"
        />
      </div>
      <p
        className="-translate-x-1/2 absolute font-normal italic leading-[25px] left-[195px] text-[16px] text-[#4a2a10] text-center top-[246px] w-[310px]"
        style={{ fontFamily: "'Cormorant Garamond', serif" }}
      >
        {salamBody}
      </p>
      <div className="absolute border border-[#7a5a3a] border-solid content-stretch flex flex-col gap-[2px] h-[62px] items-center justify-center leading-[normal] left-[75px] rounded-[4px] top-[372px] w-[240px] whitespace-nowrap">
        <p
          className="font-normal not-italic relative shrink-0 text-[10px] text-[#7a5a3a]"
          style={{ fontFamily: "'Inter', sans-serif" }}
        >
          Kepada Yth. Bapak/Ibu/Saudara/i
        </p>
        <p
          className="font-bold relative shrink-0 text-[20px] text-[#4a2a10]"
          style={{ fontFamily: "'Cormorant Garamond', serif" }}
        >
          {inviteeName}
        </p>
      </div>
    </div>
  );
};

CraftRusticGardenOpeningSection.craft = {
  displayName: "Rustic Garden Opening",
  rules: { canDrag: () => true, canDrop: () => true },
};

// 13.3 Rustic Garden Event Introduction / Couple Section (96:2048 - 390 x 1260)
export const CraftRusticGardenCoupleSection: UserComponent<any> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.couple || props;
  const title = data.title ?? props.title ?? "TENTANG ACARA";
  const introText =
    data.introText ??
    props.introText ??
    "Dengan penuh rasa syukur, kami mengundang Anda untuk hadir dalam acara akad nikah dan resepsi di tengah taman, bersama keluarga dan sahabat tercinta.";
  const brideShortName =
    data.brideShortName ?? props.brideShortName ?? "Putri";
  const brideFullName =
    data.brideFullName ?? props.brideFullName ?? "PUTRI AYU PRAMESTI";
  const brideParents =
    data.brideParents ??
    props.brideParents ??
    "Putri kedua Bapak Hartono\n& Ibu Wulandari";
  const brideImage =
    data.brideImage ||
    props.brideImage ||
    "/templates/rustic-garden/foto-putri.png";

  const groomShortName =
    data.groomShortName ?? props.groomShortName ?? "Dimas";
  const groomFullName =
    data.groomFullName ?? props.groomFullName ?? "DIMAS ADI PRATAMA";
  const groomParents =
    data.groomParents ??
    props.groomParents ??
    "Putra pertama Bapak Slamet Widodo\n& Ibu Sri Rahayu";
  const groomImage =
    data.groomImage ||
    props.groomImage ||
    "/templates/rustic-garden/foto-dimas.png";

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-bride-groom"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`bg-[#efe6d8] relative w-full max-w-[390px] mx-auto h-[1260px] overflow-hidden cursor-pointer transition-all ${
        selected
          ? "ring-2 ring-[#4a2a10] ring-offset-2 ring-offset-[#efe6d8]"
          : "hover:outline hover:outline-dashed hover:outline-[#4a2a10]/60"
      }`}
    >
      <div className="absolute h-[1040px] left-[45px] top-[60px] w-[300px]">
        <p
          className="-translate-x-1/2 absolute font-bold leading-[normal] left-[150px] text-[24px] text-[#4a2a10] text-center top-0 tracking-[4px] whitespace-nowrap"
          style={{ fontFamily: "'Cormorant Garamond', serif" }}
        >
          {title}
        </p>
        <p
          className="absolute leading-[normal] left-[109px] not-italic text-[58px] text-[#4a2a10] top-[493px] whitespace-nowrap"
          style={{ fontFamily: "'Mrs Saint Delafield', cursive" }}
        >
          {brideShortName}
        </p>
        <p
          className="absolute font-bold leading-[normal] left-[62.5px] text-[14px] text-[#4a2a10] top-[597px] tracking-[2px] whitespace-nowrap"
          style={{ fontFamily: "'Cormorant Garamond', serif" }}
        >
          {brideFullName}
        </p>
        <div
          className="-translate-x-1/2 absolute font-normal italic leading-[20px] left-[150px] text-[14px] text-[#7a5a3a] text-center top-[630px] whitespace-pre-line"
          style={{ fontFamily: "'Cormorant Garamond', serif" }}
        >
          {brideParents}
        </div>
        <div className="-translate-x-1/2 absolute contents left-1/2 top-[224px]">
          <div className="-translate-x-1/2 absolute bg-[#8c6b4c] h-[245px] left-[calc(50%+0.5px)] overflow-clip rounded-[999px] top-[232px] w-[187px]">
            <div className="absolute h-[260px] left-[-10px] top-[-7px] w-[208px]">
              <img
                alt={brideFullName}
                className="absolute inset-0 max-w-none object-cover pointer-events-none size-full"
                src={brideImage}
              />
            </div>
          </div>
          <div className="-translate-x-1/2 absolute bg-transparent border border-[#816142] border-solid h-[262px] left-1/2 rounded-[9999px] top-[224px] w-[200px]" />
        </div>
        <div className="-translate-x-1/2 absolute contents left-1/2 top-[727px]">
          <div className="-translate-x-1/2 absolute bg-[#8c6b4c] h-[245px] left-[calc(50%+0.5px)] overflow-clip rounded-[999px] top-[735px] w-[187px]">
            <div className="absolute h-[254px] left-[-27px] top-0 w-[224px]">
              <img
                alt={groomFullName}
                className="absolute inset-0 max-w-none object-cover pointer-events-none size-full"
                src={groomImage}
              />
            </div>
          </div>
          <div className="-translate-x-1/2 absolute bg-transparent border border-[#816142] border-solid h-[262px] left-1/2 rounded-[9999px] top-[727px] w-[200px]" />
        </div>
        <p
          className="absolute font-bold leading-[normal] left-[140.5px] text-[26px] text-[#c97f7a] top-[686px] whitespace-nowrap"
          style={{ fontFamily: "'Cormorant Garamond', serif" }}
        >{`&`}</p>
        <div className="absolute contents left-[56.5px] top-[999px] whitespace-nowrap">
          <p
            className="absolute leading-[normal] left-[93.5px] not-italic text-[58px] text-[#4a2a10] top-[999px]"
            style={{ fontFamily: "'Mrs Saint Delafield', cursive" }}
          >
            {groomShortName}
          </p>
          <p
            className="absolute font-bold leading-[normal] left-[63px] text-[14px] text-[#4a2a10] top-[1103px] tracking-[2px]"
            style={{ fontFamily: "'Cormorant Garamond', serif" }}
          >
            {groomFullName}
          </p>
          <div
            className="-translate-x-1/2 absolute font-normal italic leading-[20px] left-[150px] text-[14px] text-[#7a5a3a] text-center top-[1136px] whitespace-pre-line"
            style={{ fontFamily: "'Cormorant Garamond', serif" }}
          >
            {groomParents}
          </div>
        </div>
        <div className="absolute flex h-[278.028px] items-center justify-center left-[-146px] top-[282px] w-[230.812px] pointer-events-none">
          <div className="rg-couple-branch flex-none">
            <div className="h-[238px] relative w-[159px]">
              <img
                alt=""
                className="absolute inset-0 max-w-none object-cover pointer-events-none size-full"
                src="/templates/rustic-garden/couple-leaf-branch.png"
              />
            </div>
          </div>
        </div>
        <p
          className="-translate-x-1/2 absolute font-normal italic leading-[25px] left-[150px] text-[16px] text-[#4a2a10] text-center top-[96px] w-[300px]"
          style={{ fontFamily: "'Cormorant Garamond', serif" }}
        >
          {introText}
        </p>
      </div>
      <div className="absolute h-[24px] left-[95px] top-[105px] w-[200px]">
        <img
          alt=""
          className="absolute block inset-0 max-w-none size-full"
          src="/templates/rustic-garden/line-art-divider.svg"
        />
      </div>
    </div>
  );
};

CraftRusticGardenCoupleSection.craft = {
  displayName: "Rustic Garden Couple",
  rules: { canDrag: () => true, canDrop: () => true },
};

// 13.4 Rustic Garden Countdown Section (96:2098 - 390 x 275)
export const CraftRusticGardenCountdownSection: UserComponent<any> = (
  props
) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.countdown || props;
  const tagline =
    data.tagline ?? props.tagline ?? "MENUJU HARI BAHAGIA";
  const days = data.days ?? props.days ?? "151";
  const hours = data.hours ?? props.hours ?? "20";
  const minutes = data.minutes ?? props.minutes ?? "15";
  const seconds = data.seconds ?? props.seconds ?? "39";

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-countdown"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`bg-[#4a2a10] leading-[normal] relative w-full max-w-[390px] mx-auto h-[275px] whitespace-nowrap overflow-hidden cursor-pointer transition-all ${
        selected
          ? "ring-2 ring-[#efe6d8] ring-offset-2 ring-offset-[#4a2a10]"
          : "hover:outline hover:outline-dashed hover:outline-[#efe6d8]/60"
      }`}
    >
      <p
        className="-translate-x-1/2 absolute font-bold left-[195.5px] text-[24px] text-[#efe6d8] text-center top-[52px] tracking-[4px]"
        style={{ fontFamily: "'Cormorant Garamond', serif" }}
      >
        {tagline}
      </p>
      {[
        { left: 37, val: days, label: "Hari" },
        { left: 119, val: hours, label: "Jam" },
        { left: 201, val: minutes, label: "Menit" },
        { left: 283, val: seconds, label: "Detik" },
      ].map((item) => (
        <div
          key={item.label}
          className="absolute border border-[#efe6d8] border-solid content-stretch flex flex-col gap-[2px] h-[88px] items-center justify-center rounded-[12px] top-[99px] w-[72px]"
          style={{ left: item.left }}
        >
          <p
            className="font-bold relative shrink-0 text-[36px] text-[#efe6d8]"
            style={{ fontFamily: "'Cormorant Garamond', serif" }}
          >
            {item.val}
          </p>
          <p
            className="font-normal italic relative shrink-0 text-[11px] text-[#d9ccb9]"
            style={{ fontFamily: "'Cormorant Garamond', serif" }}
          >
            {item.label}
          </p>
        </div>
      ))}
      <p
        className="absolute font-normal italic left-[139px] text-[15px] text-[#d9ccb9] top-[205px]"
        style={{ fontFamily: "'Cormorant Garamond', serif" }}
      >
        Sabtu, 20 Maret 2027
      </p>
    </div>
  );
};

CraftRusticGardenCountdownSection.craft = {
  displayName: "Rustic Garden Countdown",
  rules: { canDrag: () => true, canDrop: () => true },
};

// 13.5 Rustic Garden Event Details Section (96:2114 - 390 x 700)
export const CraftRusticGardenEventDetailsSection: UserComponent<any> = (
  props
) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.eventDetails || props;
  const title = data.title ?? props.title ?? "DETAIL ACARA";
  const akadTitle = data.akadTitle ?? props.akadTitle ?? "Akad Nikah";
  const akadDate = data.akadDate ?? props.akadDate ?? "Sabtu, 20 Maret 2027";
  const akadTime = data.akadTime ?? props.akadTime ?? "08.00 – 10.00 WIB";
  const akadVenue =
    data.akadVenue ?? props.akadVenue ?? "Taman Bunga Cibodas";
  const akadAddress =
    data.akadAddress ??
    props.akadAddress ??
    "Jl. Raya Cibodas No. 7, Cianjur";

  const resepsiTitle = data.resepsiTitle ?? props.resepsiTitle ?? "Resepsi";
  const resepsiDate =
    data.resepsiDate ?? props.resepsiDate ?? "Sabtu, 20 Maret 2027";
  const resepsiTime =
    data.resepsiTime ?? props.resepsiTime ?? "11.00 – 14.00 WIB";
  const resepsiVenue =
    data.resepsiVenue ?? props.resepsiVenue ?? "Taman Bunga Cibodas";
  const resepsiAddress =
    data.resepsiAddress ??
    props.resepsiAddress ??
    "Jl. Raya Cibodas No. 7, Cianjur";

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-event-details"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`bg-[#d9ccb9] relative w-full max-w-[390px] mx-auto h-[700px] overflow-hidden cursor-pointer transition-all ${
        selected
          ? "ring-2 ring-[#4a2a10] ring-offset-2 ring-offset-[#d9ccb9]"
          : "hover:outline hover:outline-dashed hover:outline-[#4a2a10]/60"
      }`}
    >
      <div className="absolute h-[579px] left-[24px] top-[60px] w-[342px]">
        <p
          className="-translate-x-1/2 absolute font-bold leading-[normal] left-[171px] text-[24px] text-[#4a2a10] text-center top-0 tracking-[4px] whitespace-nowrap"
          style={{ fontFamily: "'Cormorant Garamond', serif" }}
        >
          {title}
        </p>
        <div className="absolute bg-[#efe6d8] border border-[#7a5a3a] border-solid content-stretch flex flex-col gap-[8px] items-center left-0 px-[20px] py-[26px] rounded-[18px] top-[91px] w-[342px]">
          <p
            className="font-normal italic leading-[normal] relative shrink-0 text-[30px] text-[#4a2a10] whitespace-nowrap"
            style={{ fontFamily: "'Cormorant Garamond', serif" }}
          >
            {akadTitle}
          </p>
          <p
            className="font-bold leading-[normal] relative shrink-0 text-[16px] text-[#4a2a10] tracking-[0.6px] whitespace-nowrap"
            style={{ fontFamily: "'Cormorant Garamond', serif" }}
          >
            {akadDate}
          </p>
          <p
            className="font-bold leading-[normal] relative shrink-0 text-[14px] text-[#7a5a3a] whitespace-nowrap"
            style={{ fontFamily: "'Cormorant Garamond', serif" }}
          >
            {akadTime}
          </p>
          <div
            className="font-normal italic leading-[20px] relative shrink-0 text-[14px] text-[#4a2a10] text-center"
            style={{ fontFamily: "'Cormorant Garamond', serif" }}
          >
            <p className="mb-0">{akadVenue}</p>
            <p>{akadAddress}</p>
          </div>
          <div className="content-stretch flex gap-[10px] h-[38px] items-start justify-center relative shrink-0 w-[300px]">
            <div className="bg-[#4a2a10] content-stretch flex h-[38px] items-center justify-center relative rounded-[19px] shrink-0 w-[120px]">
              <p
                className="font-semibold leading-[normal] not-italic relative shrink-0 text-[11px] text-[#efe6d8] tracking-[0.4px] whitespace-nowrap"
                style={{ fontFamily: "'Inter', sans-serif" }}
              >
                Buka Peta
              </p>
            </div>
            <div className="border border-[#4a2a10] border-solid content-stretch flex h-[38px] items-center justify-center relative rounded-[19px] shrink-0 w-[160px]">
              <p
                className="font-semibold leading-[normal] not-italic relative shrink-0 text-[11px] text-[#4a2a10] tracking-[0.4px] whitespace-nowrap"
                style={{ fontFamily: "'Inter', sans-serif" }}
              >
                Simpan ke Kalender
              </p>
            </div>
          </div>
        </div>
        <div className="absolute bg-[#efe6d8] border border-[#7a5a3a] border-solid content-stretch flex flex-col gap-[8px] items-center left-0 px-[20px] py-[26px] rounded-[18px] top-[343px] w-[342px]">
          <p
            className="font-normal italic leading-[normal] relative shrink-0 text-[30px] text-[#4a2a10] whitespace-nowrap"
            style={{ fontFamily: "'Cormorant Garamond', serif" }}
          >
            {resepsiTitle}
          </p>
          <p
            className="font-bold leading-[normal] relative shrink-0 text-[16px] text-[#4a2a10] tracking-[0.6px] whitespace-nowrap"
            style={{ fontFamily: "'Cormorant Garamond', serif" }}
          >
            {resepsiDate}
          </p>
          <p
            className="font-bold leading-[normal] relative shrink-0 text-[14px] text-[#7a5a3a] whitespace-nowrap"
            style={{ fontFamily: "'Cormorant Garamond', serif" }}
          >
            {resepsiTime}
          </p>
          <div
            className="font-normal italic leading-[20px] relative shrink-0 text-[14px] text-[#4a2a10] text-center"
            style={{ fontFamily: "'Cormorant Garamond', serif" }}
          >
            <p className="mb-0">{resepsiVenue}</p>
            <p>{resepsiAddress}</p>
          </div>
          <div className="content-stretch flex gap-[10px] h-[38px] items-start justify-center relative shrink-0 w-[300px]">
            <div className="bg-[#4a2a10] content-stretch flex h-[38px] items-center justify-center relative rounded-[19px] shrink-0 w-[120px]">
              <p
                className="font-semibold leading-[normal] not-italic relative shrink-0 text-[11px] text-[#efe6d8] tracking-[0.4px] whitespace-nowrap"
                style={{ fontFamily: "'Inter', sans-serif" }}
              >
                Buka Peta
              </p>
            </div>
            <div className="border border-[#4a2a10] border-solid content-stretch flex h-[38px] items-center justify-center relative rounded-[19px] shrink-0 w-[160px]">
              <p
                className="font-semibold leading-[normal] not-italic relative shrink-0 text-[11px] text-[#4a2a10] tracking-[0.4px] whitespace-nowrap"
                style={{ fontFamily: "'Inter', sans-serif" }}
              >
                Simpan ke Kalender
              </p>
            </div>
          </div>
        </div>
      </div>
      <div className="absolute h-[24px] left-[95px] top-[105px] w-[200px]">
        <img
          alt=""
          className="absolute block inset-0 max-w-none size-full"
          src="/templates/rustic-garden/line-art-divider.svg"
        />
      </div>
    </div>
  );
};

CraftRusticGardenEventDetailsSection.craft = {
  displayName: "Rustic Garden Event Details",
  rules: { canDrag: () => true, canDrop: () => true },
};

// 13.6 Rustic Garden Rundown Section (96:2166 - 390 x 700)
export const CraftRusticGardenRundownSection: UserComponent<any> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.rundown || props;
  const title = data.title ?? props.title ?? "SUSUNAN ACARA";
  const items = data.items ??
    props.items ?? [
      {
        time: "08.30",
        title: "Registrasi tamu",
        desc: "Penyambutan di area taman",
      },
      {
        time: "09.00",
        title: "Akad nikah",
        desc: "Di bawah pohon rindang",
      },
      {
        time: "10.00",
        title: "Sesi foto bersama",
        desc: "Bersama keluarga dan kerabat",
      },
      {
        time: "11.00",
        title: "Resepsi dimulai",
        desc: "Taman Bunga Cibodas",
      },
      {
        time: "12.30",
        title: "Santap bersama",
        desc: "Hidangan untuk seluruh tamu",
      },
      {
        time: "14.00",
        title: "Penutup",
        desc: "Doa dan ucapan terima kasih",
      },
    ];

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  const rowY = [168, 250, 332, 414, 496, 578];

  return (
    <div
      id="section-rundown"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`bg-[#efe6d8] relative w-full max-w-[390px] mx-auto h-[700px] overflow-hidden cursor-pointer transition-all ${
        selected
          ? "ring-2 ring-[#4a2a10] ring-offset-2 ring-offset-[#efe6d8]"
          : "hover:outline hover:outline-dashed hover:outline-[#4a2a10]/60"
      }`}
    >
      <p
        className="-translate-x-1/2 absolute font-bold leading-[normal] left-[195px] text-[24px] text-[#4a2a10] text-center top-[52px] tracking-[4px] whitespace-nowrap"
        style={{ fontFamily: "'Cormorant Garamond', serif" }}
      >
        {title}
      </p>
      <div className="absolute h-[24px] left-[95px] top-[97px] w-[200px]">
        <img
          alt=""
          className="absolute block inset-0 max-w-none size-full"
          src="/templates/rustic-garden/line-art-divider.svg"
        />
      </div>
      <div className="absolute bg-[rgba(122,90,58,0.5)] h-[410px] left-[141px] top-[184px] w-px" />

      {items.slice(0, 6).map((item: any, idx: number) => {
        const baseTop = rowY[idx] ?? 168 + idx * 82;
        return (
          <React.Fragment key={idx}>
            <p
              className="-translate-x-full absolute font-bold leading-[normal] left-[124px] text-[#4a2a10] text-[16px] text-right w-[100px]"
              style={{
                fontFamily: "'Cormorant Garamond', serif",
                top: baseTop + 4,
              }}
            >
              {item.time}
            </p>
            <div
              className="absolute left-[135.5px] size-[12px]"
              style={{ top: baseTop + 10 }}
            >
              <img
                alt=""
                className="absolute block inset-0 max-w-none size-full"
                src={
                  idx === 0
                    ? "/templates/rustic-garden/rundown-dot-active.svg"
                    : "/templates/rustic-garden/rundown-dot.svg"
                }
              />
            </div>
            <p
              className="absolute font-bold leading-[normal] left-[164px] text-[#4a2a10] text-[20px] w-[200px]"
              style={{
                fontFamily: "'Cormorant Garamond', serif",
                top: baseTop,
              }}
            >
              {item.title}
            </p>
            <p
              className="absolute font-normal italic leading-[normal] left-[164px] text-[#7a5a3a] text-[14px] w-[200px]"
              style={{
                fontFamily: "'Cormorant Garamond', serif",
                top: baseTop + 28,
              }}
            >
              {item.desc}
            </p>
          </React.Fragment>
        );
      })}
    </div>
  );
};

CraftRusticGardenRundownSection.craft = {
  displayName: "Rustic Garden Rundown",
  rules: { canDrag: () => true, canDrop: () => true },
};

// 13.7 Rustic Garden Location Section (146:2001 - 390 x 620)
export const CraftRusticGardenLocationSection: UserComponent<any> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.location || props;
  const title = data.title ?? props.title ?? "LOKASI";
  const venueName =
    data.venueName ?? props.venueName ?? "Taman Bunga Cibodas";
  const address =
    data.address ?? props.address ?? "Jl. Raya Cibodas No. 7, Cianjur";
  const tagline =
    data.tagline ??
    props.tagline ??
    "Akad nikah dan resepsi dilangsungkan di lokasi yang sama";

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-location"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`bg-[#d9ccb9] relative w-full max-w-[390px] mx-auto h-[620px] overflow-hidden cursor-pointer transition-all ${
        selected
          ? "ring-2 ring-[#4a2a10] ring-offset-2 ring-offset-[#d9ccb9]"
          : "hover:outline hover:outline-dashed hover:outline-[#4a2a10]/60"
      }`}
    >
      <p
        className="-translate-x-1/2 absolute font-bold leading-[normal] left-[195px] text-[24px] text-[#4a2a10] text-center top-[52px] tracking-[4px] whitespace-nowrap"
        style={{ fontFamily: "'Cormorant Garamond', serif" }}
      >
        {title}
      </p>
      <div className="absolute h-[24px] left-[95px] top-[97px] w-[200px]">
        <img
          alt=""
          className="absolute block inset-0 max-w-none size-full"
          src="/templates/rustic-garden/line-art-divider.svg"
        />
      </div>
      <div className="absolute h-[230px] left-[24px] top-[150px] w-[342px]">
        <div className="absolute inset-[-4.35%_-4.68%_-9.57%_-4.68%]">
          <img
            alt=""
            className="block max-w-none size-full"
            src="/templates/rustic-garden/map-placeholder.svg"
          />
        </div>
      </div>
      <p
        className="-translate-x-1/2 absolute font-bold leading-[normal] left-[195px] text-[24px] text-[#4a2a10] text-center top-[404px] tracking-[4px] whitespace-nowrap"
        style={{ fontFamily: "'Cormorant Garamond', serif" }}
      >
        {venueName}
      </p>
      <p
        className="-translate-x-1/2 absolute font-normal italic leading-[normal] left-[195px] text-[#7a5a3a] text-[16px] text-center top-[442px] w-[300px]"
        style={{ fontFamily: "'Cormorant Garamond', serif" }}
      >
        {address}
      </p>
      <p
        className="-translate-x-1/2 absolute font-normal italic leading-[normal] left-[195px] text-[14px] text-[rgba(122,90,58,0.8)] text-center top-[474px] w-[280px]"
        style={{ fontFamily: "'Cormorant Garamond', serif" }}
      >
        {tagline}
      </p>
      <div className="absolute bg-[#4a2a10] h-[44px] left-[95px] rounded-[22px] top-[522px] w-[200px]">
        <p
          className="-translate-x-1/2 absolute font-semibold leading-[normal] left-[100px] not-italic text-[#efe6d8] text-[12px] text-center top-[15px] w-[200px]"
          style={{ fontFamily: "'Inter', sans-serif" }}
        >
          Buka Google Maps
        </p>
      </div>
    </div>
  );
};

CraftRusticGardenLocationSection.craft = {
  displayName: "Rustic Garden Location",
  rules: { canDrag: () => true, canDrop: () => true },
};

// 13.8 Rustic Garden Gallery Section (146:2033 - 390 x 1060)
export const CraftRusticGardenGallerySection: UserComponent<any> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.gallery || props;
  const title = data.title ?? props.title ?? "GALERI";
  const imgs: string[] = Array.isArray(data.images) ? data.images : [];

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-gallery"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`bg-[#efe6d8] relative w-full max-w-[390px] mx-auto h-[1060px] overflow-hidden cursor-pointer transition-all ${
        selected
          ? "ring-2 ring-[#4a2a10] ring-offset-2 ring-offset-[#efe6d8]"
          : "hover:outline hover:outline-dashed hover:outline-[#4a2a10]/60"
      }`}
    >
      <p
        className="-translate-x-1/2 absolute font-bold leading-[normal] left-[195px] text-[24px] text-[#4a2a10] text-center top-[52px] tracking-[4px] whitespace-nowrap"
        style={{ fontFamily: "'Cormorant Garamond', serif" }}
      >
        {title}
      </p>
      <div className="absolute h-[24px] left-[95px] top-[97px] w-[200px]">
        <img
          alt=""
          className="absolute block inset-0 max-w-none size-full"
          src="/templates/rustic-garden/line-art-divider.svg"
        />
      </div>
      <div className="absolute flex h-[234.24px] items-center justify-center left-[21.02px] top-[147.88px] w-[170.964px]">
        <div className="flex-none rotate-[-1.5deg]">
          <div className="bg-[#faf5ea] drop-shadow-[0px_6px_8px_rgba(74,41,15,0.18)] h-[230px] relative rounded-[3px] w-[165px]">
            <div className="absolute h-[204px] left-[7px] top-[7px] w-[151px]">
              <img
                alt=""
                className="absolute inset-0 max-w-none object-cover pointer-events-none size-full"
                src={imgs[0] || "/templates/rustic-garden/gallery-tall.png"}
              />
            </div>
          </div>
        </div>
      </div>
      <div className="absolute flex h-[203.412px] items-center justify-center left-[198.92px] top-[168.29px] w-[169.152px]">
        <div className="flex-none rotate-[1.2deg]">
          <div className="bg-[#faf5ea] drop-shadow-[0px_6px_8px_rgba(74,41,15,0.18)] h-[200px] relative rounded-[3px] w-[165px]">
            <div className="absolute h-[174px] left-[7px] top-[7px] w-[151px]">
              <img
                alt=""
                className="absolute inset-0 max-w-none object-cover pointer-events-none size-full"
                src={imgs[1] || "/templates/rustic-garden/gallery-short.png"}
              />
            </div>
          </div>
        </div>
      </div>
      <div className="absolute flex h-[202.849px] items-center justify-center left-[22.27px] top-[402.58px] w-[168.465px]">
        <div className="flex-none rotate-1">
          <div className="bg-[#faf5ea] drop-shadow-[0px_6px_8px_rgba(74,41,15,0.18)] h-[200px] relative rounded-[3px] w-[165px]">
            <div className="absolute h-[174px] left-[7px] top-[7px] w-[151px]">
              <img
                alt=""
                className="absolute inset-0 max-w-none object-cover pointer-events-none size-full"
                src={imgs[2] || "/templates/rustic-garden/gallery-short.png"}
              />
            </div>
          </div>
        </div>
      </div>
      <div className="absolute flex h-[233.405px] items-center justify-center left-[198.61px] top-[392.3px] w-[169.781px]">
        <div className="flex-none rotate-[-1.2deg]">
          <div className="bg-[#faf5ea] drop-shadow-[0px_6px_8px_rgba(74,41,15,0.18)] h-[230px] relative rounded-[3px] w-[165px]">
            <div className="absolute h-[204px] left-[7px] top-[7px] w-[151px]">
              <img
                alt=""
                className="absolute inset-0 max-w-none object-cover pointer-events-none size-full"
                src={imgs[3] || "/templates/rustic-garden/gallery-tall.png"}
              />
            </div>
          </div>
        </div>
      </div>
      <div className="absolute flex h-[232.845px] items-center justify-center left-[22.01px] top-[634.58px] w-[168.989px]">
        <div className="-rotate-1 flex-none">
          <div className="bg-[#faf5ea] drop-shadow-[0px_6px_8px_rgba(74,41,15,0.18)] h-[230px] relative rounded-[3px] w-[165px]">
            <div className="absolute h-[204px] left-[7px] top-[7px] w-[151px]">
              <img
                alt=""
                className="absolute inset-0 max-w-none object-cover pointer-events-none size-full"
                src={imgs[4] || "/templates/rustic-garden/gallery-tall.png"}
              />
            </div>
          </div>
        </div>
      </div>
      <div className="absolute flex h-[204.251px] items-center justify-center left-[198.41px] top-[647.87px] w-[170.179px]">
        <div className="flex-none rotate-[1.5deg]">
          <div className="bg-[#faf5ea] drop-shadow-[0px_6px_8px_rgba(74,41,15,0.18)] h-[200px] relative rounded-[3px] w-[165px]">
            <div className="absolute h-[174px] left-[7px] top-[7px] w-[151px]">
              <img
                alt=""
                className="absolute inset-0 max-w-none object-cover pointer-events-none size-full"
                src={imgs[5] || "/templates/rustic-garden/gallery-short.png"}
              />
            </div>
          </div>
        </div>
      </div>
      <div className="absolute bg-[#faf5ea] drop-shadow-[0px_6px_8px_rgba(74,41,15,0.18)] h-[150px] left-[24px] rounded-[3px] top-[892px] w-[342px]">
        <div className="absolute h-[136px] left-[7px] top-[7px] w-[328px]">
          <img
            alt=""
            className="absolute inset-0 max-w-none object-cover pointer-events-none size-full"
            src={imgs[6] || "/templates/rustic-garden/gallery-tall.png"}
          />
        </div>
        <div className="absolute bg-[rgba(0,0,0,0.18)] h-[136px] left-[7px] top-[7px] w-[328px]" />
        <div className="absolute left-[143px] size-[56px] top-[47px]">
          <img
            alt=""
            className="absolute block inset-0 max-w-none size-full"
            src="/templates/rustic-garden/play-circle.svg"
          />
        </div>
        <div className="absolute h-[22px] left-[165px] top-[64px] w-[18px]">
          <img
            alt=""
            className="absolute block inset-0 max-w-none size-full"
            src="/templates/rustic-garden/play-icon.svg"
          />
        </div>
      </div>
    </div>
  );
};

CraftRusticGardenGallerySection.craft = {
  displayName: "Rustic Garden Gallery",
  rules: { canDrag: () => true, canDrop: () => true },
};

// 13.9 Rustic Garden RSVP Section (146:2062 - 390 x 458)
export const CraftRusticGardenRsvpSection: UserComponent<any> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.rsvp || props;
  const title = data.title ?? props.title ?? "KONFIRMASI KEHADIRAN";
  const subtitle =
    data.subtitle ??
    props.subtitle ??
    "Mohon konfirmasi sebelum 10 Maret 2027";
  const submitButtonText =
    data.submitButtonText ?? props.submitButtonText ?? "Kirim Konfirmasi";

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-rsvp"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`bg-[#efe6d8] content-stretch flex flex-col gap-[14px] items-center px-[24px] py-[52px] relative w-full max-w-[390px] mx-auto h-[458px] cursor-pointer transition-all ${
        selected
          ? "ring-2 ring-[#4a2a10] ring-offset-2 ring-offset-[#efe6d8]"
          : "hover:outline hover:outline-dashed hover:outline-[#4a2a10]/60"
      }`}
    >
      <p
        className="font-bold leading-[normal] relative shrink-0 text-[24px] text-[#4a2a10] text-center tracking-[4px] whitespace-nowrap"
        style={{ fontFamily: "'Cormorant Garamond', serif" }}
      >
        {title}
      </p>
      <p
        className="font-normal italic leading-[normal] relative shrink-0 text-[14px] text-[#7a5a3a] whitespace-nowrap"
        style={{ fontFamily: "'Cormorant Garamond', serif" }}
      >
        {subtitle}
      </p>
      <div className="bg-[#d9ccb9] content-stretch flex flex-col gap-[12px] items-start px-[20px] py-[22px] relative rounded-[18px] shrink-0 w-[342px]">
        <p
          className="font-semibold leading-[normal] not-italic relative shrink-0 text-[11px] text-[#4a2a10] whitespace-nowrap"
          style={{ fontFamily: "'Inter', sans-serif" }}
        >
          Nama
        </p>
        <div className="bg-white border border-[#7a5a3a] border-solid h-[40px] relative rounded-[10px] shrink-0 w-full" />
        <div className="content-stretch flex gap-[10px] h-[40px] items-start relative shrink-0 w-full">
          <div className="bg-[#4a2a10] content-stretch flex h-[40px] items-center justify-center relative rounded-[20px] shrink-0 w-[145px]">
            <p
              className="font-semibold leading-[normal] not-italic relative shrink-0 text-[11px] text-[#efe6d8] tracking-[0.4px] whitespace-nowrap"
              style={{ fontFamily: "'Inter', sans-serif" }}
            >
              Hadir
            </p>
          </div>
          <div className="border border-[#4a2a10] border-solid content-stretch flex h-[40px] items-center justify-center relative rounded-[20px] shrink-0 w-[145px]">
            <p
              className="font-semibold leading-[normal] not-italic relative shrink-0 text-[11px] text-[#4a2a10] tracking-[0.4px] whitespace-nowrap"
              style={{ fontFamily: "'Inter', sans-serif" }}
            >
              Tidak Hadir
            </p>
          </div>
        </div>
        <p
          className="font-semibold leading-[normal] not-italic relative shrink-0 text-[11px] text-[#4a2a10] whitespace-nowrap"
          style={{ fontFamily: "'Inter', sans-serif" }}
        >
          Jumlah tamu
        </p>
        <div className="content-stretch flex gap-[12px] h-[28px] items-center relative shrink-0">
          <div className="border border-[#4a2a10] border-solid content-stretch flex items-center justify-center relative rounded-[14px] shrink-0 size-[28px]">
            <p
              className="font-normal leading-[normal] not-italic relative shrink-0 text-[14px] text-[#4a2a10] whitespace-nowrap"
              style={{ fontFamily: "'Inter', sans-serif" }}
            >
              −
            </p>
          </div>
          <p
            className="font-bold leading-[normal] relative shrink-0 text-[16px] text-[#4a2a10] whitespace-nowrap"
            style={{ fontFamily: "'Cormorant Garamond', serif" }}
          >
            2
          </p>
          <div className="border border-[#4a2a10] border-solid content-stretch flex items-center justify-center relative rounded-[14px] shrink-0 size-[28px]">
            <p
              className="font-normal leading-[normal] not-italic relative shrink-0 text-[14px] text-[#4a2a10] whitespace-nowrap"
              style={{ fontFamily: "'Inter', sans-serif" }}
            >
              +
            </p>
          </div>
        </div>
        <div className="bg-[#c97f7a] content-stretch flex h-[42px] items-center justify-center relative rounded-[21px] shrink-0 w-full">
          <p
            className="font-semibold leading-[normal] not-italic relative shrink-0 text-[11px] text-[#efe6d8] tracking-[0.4px] whitespace-nowrap"
            style={{ fontFamily: "'Inter', sans-serif" }}
          >
            {submitButtonText}
          </p>
        </div>
      </div>
    </div>
  );
};

CraftRusticGardenRsvpSection.craft = {
  displayName: "Rustic Garden RSVP",
  rules: { canDrag: () => true, canDrop: () => true },
};

// 13.10 Rustic Garden Personal Message / Voice Note Section (146:2082 - 390 x 880)
export const CraftRusticGardenVoiceNoteSection: UserComponent<any> = (
  props
) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.voiceNote || props;
  const title = data.title ?? props.title ?? "PESAN PRIBADI";
  const subtitle =
    data.subtitle ??
    props.subtitle ??
    "Rekam pesan suara atau video singkat untuk kedua mempelai (maksimal 10 detik).";
  const submitButtonText =
    data.submitButtonText ?? props.submitButtonText ?? "Kirim Bersama RSVP";

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-voice-note"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`bg-[#d9ccb9] relative w-full max-w-[390px] mx-auto h-[880px] overflow-hidden cursor-pointer transition-all ${
        selected
          ? "ring-2 ring-[#4a2a10] ring-offset-2 ring-offset-[#d9ccb9]"
          : "hover:outline hover:outline-dashed hover:outline-[#4a2a10]/60"
      }`}
    >
      <p
        className="-translate-x-1/2 absolute font-bold leading-[normal] left-[195px] text-[24px] text-[#4a2a10] text-center top-[52px] tracking-[4px] whitespace-nowrap"
        style={{ fontFamily: "'Cormorant Garamond', serif" }}
      >
        {title}
      </p>
      <div className="absolute h-[24px] left-[95px] top-[97px] w-[200px]">
        <img
          alt=""
          className="absolute block inset-0 max-w-none size-full"
          src="/templates/rustic-garden/line-art-divider.svg"
        />
      </div>
      <p
        className="-translate-x-1/2 absolute font-normal italic leading-[normal] left-[195px] text-[#4a2a10] text-[16px] text-center top-[138px] w-[280px]"
        style={{ fontFamily: "'Cormorant Garamond', serif" }}
      >
        {subtitle}
      </p>
      <div className="absolute border border-[#4a2a10] border-solid h-[36px] left-[95px] rounded-[18px] top-[216px] w-[200px]">
        <div className="absolute bg-[#4a2a10] h-[32px] left-px rounded-[16px] top-px w-[98px]" />
        <p
          className="-translate-x-1/2 absolute font-semibold leading-[normal] left-[49px] not-italic text-[#efe6d8] text-[11px] text-center top-[10px] tracking-[0.88px] w-[100px]"
          style={{ fontFamily: "'Inter', sans-serif" }}
        >
          SUARA
        </p>
        <p
          className="-translate-x-1/2 absolute font-semibold leading-[normal] left-[149px] not-italic text-[#4a2a10] text-[11px] text-center top-[10px] tracking-[0.88px] w-[100px]"
          style={{ fontFamily: "'Inter', sans-serif" }}
        >
          VIDEO
        </p>
      </div>
      <div className="absolute bg-[#efe6d8] border border-[rgba(122,90,58,0.8)] border-solid drop-shadow-[0px_6px_8px_rgba(74,41,15,0.18)] h-[430px] left-[24px] rounded-[18px] top-[276px] w-[342px]">
        {RUSTIC_GARDEN_WAVE_BARS.map((bar, idx) => (
          <div
            key={idx}
            className={`absolute rounded-[2px] w-[3.5px] ${
              bar.active ? "bg-[#4a2a10]" : "bg-[rgba(122,90,58,0.3)]"
            }`}
            style={{
              left: bar.left,
              top: bar.top,
              height: bar.height,
            }}
          />
        ))}
        <p
          className="-translate-x-1/2 absolute font-bold leading-[normal] left-[170px] text-[#4a2a10] text-[30px] text-center top-[121px] w-[342px]"
          style={{ fontFamily: "'Cormorant Garamond', serif" }}
        >
          00:07 / 00:10
        </p>
        <div className="absolute bg-[rgba(122,90,58,0.25)] h-[3px] left-[23px] rounded-[2px] top-[179px] w-[294px]" />
        <div className="absolute bg-[#4a2a10] h-[3px] left-[23px] rounded-[2px] top-[179px] w-[200px]" />
        <div className="absolute left-[132px] size-[76px] top-[205px]">
          <img
            alt=""
            className="absolute block inset-0 max-w-none size-full"
            src="/templates/rustic-garden/btn-rekam.svg"
          />
        </div>
        <p
          className="-translate-x-1/2 absolute font-normal italic leading-[normal] left-[170px] text-[#7a5a3a] text-[14px] text-center top-[297px] w-[342px]"
          style={{ fontFamily: "'Cormorant Garamond', serif" }}
        >
          Ketuk untuk merekam atau berhenti
        </p>
        <div className="absolute border border-[#4a2a10] border-solid h-[42px] left-[23px] rounded-[21px] top-[345px] w-[140px]">
          <p
            className="-translate-x-1/2 absolute font-semibold leading-[normal] left-[69px] not-italic text-[#4a2a10] text-[12px] text-center top-[13px] w-[140px]"
            style={{ fontFamily: "'Inter', sans-serif" }}
          >
            Rekam Ulang
          </p>
        </div>
        <div className="absolute border border-[#4a2a10] border-solid h-[42px] left-[177px] rounded-[21px] top-[345px] w-[140px]">
          <p
            className="-translate-x-1/2 absolute font-semibold leading-[normal] left-[69px] not-italic text-[#4a2a10] text-[12px] text-center top-[13px] w-[140px]"
            style={{ fontFamily: "'Inter', sans-serif" }}
          >
            Putar
          </p>
        </div>
      </div>
      <p
        className="-translate-x-1/2 absolute font-normal italic leading-[normal] left-[195px] text-[#7a5a3a] text-[14px] text-center top-[730px] w-[280px]"
        style={{ fontFamily: "'Cormorant Garamond', serif" }}
      >
        Terhubung dengan RSVP: pesan dikirim bersama konfirmasi kehadiran Anda.
      </p>
      <div className="absolute bg-[#c97f7a] h-[42px] left-[44px] rounded-[21px] top-[788px] w-[302px]">
        <p
          className="-translate-x-1/2 absolute font-semibold leading-[normal] left-[151px] not-italic text-[#efe6d8] text-[12px] text-center top-[14px] w-[302px]"
          style={{ fontFamily: "'Inter', sans-serif" }}
        >
          {submitButtonText}
        </p>
      </div>
    </div>
  );
};

CraftRusticGardenVoiceNoteSection.craft = {
  displayName: "Rustic Garden Voice Note",
  rules: { canDrag: () => true, canDrop: () => true },
};

// 13.11 Rustic Garden Closing Section (146:2150 - 390 x 600)
export const CraftRusticGardenClosingSection: UserComponent<any> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.closing || props;
  const title = data.title ?? props.title ?? "Terima Kasih";
  const message =
    data.message ??
    props.message ??
    "Merupakan kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu.";
  const salamClosing =
    data.salamClosing ??
    props.salamClosing ??
    "Wassalamu’alaikum Warahmatullahi Wabarakatuh";
  const coupleName = data.coupleName ?? props.coupleName ?? "Nara & Dimas";

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-closing"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`bg-[#efe6d8] relative w-full max-w-[390px] mx-auto h-[600px] overflow-hidden cursor-pointer transition-all ${
        selected
          ? "ring-2 ring-[#4a2a10] ring-offset-2 ring-offset-[#efe6d8]"
          : "hover:outline hover:outline-dashed hover:outline-[#4a2a10]/60"
      }`}
    >
      <div className="absolute h-[24px] left-[95px] top-[50px] w-[200px]">
        <img
          alt=""
          className="absolute block inset-0 max-w-none size-full"
          src="/templates/rustic-garden/line-art-divider.svg"
        />
      </div>
      <p
        className="absolute leading-[normal] left-[79px] not-italic text-[62px] text-[#4a2a10] top-[84px] whitespace-nowrap"
        style={{ fontFamily: "'Mrs Saint Delafield', cursive" }}
      >
        {title}
      </p>
      <p
        className="-translate-x-1/2 absolute font-normal italic leading-[24px] left-[195px] text-[16px] text-[#4a2a10] text-center top-[190px] w-[300px]"
        style={{ fontFamily: "'Cormorant Garamond', serif" }}
      >
        {message}
      </p>
      <p
        className="-translate-x-1/2 absolute font-normal italic leading-[normal] left-[195px] text-[#7a5a3a] text-[15px] text-center top-[278px] w-[300px]"
        style={{ fontFamily: "'Cormorant Garamond', serif" }}
      >
        {salamClosing}
      </p>
      <p
        className="absolute leading-[normal] left-[91.5px] not-italic text-[48px] text-[#c97f7a] top-[318px] whitespace-nowrap"
        style={{ fontFamily: "'Mrs Saint Delafield', cursive" }}
      >
        {coupleName}
      </p>
      <p
        className="-translate-x-1/2 absolute font-normal leading-[normal] left-[195px] not-italic text-[#7a5a3a] text-[12px] text-center top-[416px] w-[300px]"
        style={{ fontFamily: "'Inter', sans-serif" }}
      >
        Informasi lebih lanjut: [Kontak penyelenggara]
      </p>
      <div className="absolute flex h-[220px] items-center justify-center left-[-34px] top-[392px] w-[147px] pointer-events-none">
        <div className="rg-peony-left flex-none">
          <div className="h-[220px] relative w-[147px]">
            <img
              alt=""
              className="absolute inset-0 max-w-none object-cover pointer-events-none size-full"
              src="/templates/rustic-garden/watercolor-peony.png"
            />
          </div>
        </div>
      </div>
      <div className="absolute flex h-[220px] items-center justify-center left-[277px] top-[392px] w-[147px] pointer-events-none">
        <div className="rg-peony-right flex-none">
          <div className="h-[220px] relative w-[147px]">
            <img
              alt=""
              className="absolute inset-0 max-w-none object-cover pointer-events-none size-full"
              src="/templates/rustic-garden/watercolor-peony.png"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

CraftRusticGardenClosingSection.craft = {
  displayName: "Rustic Garden Closing",
  rules: { canDrag: () => true, canDrop: () => true },
};

// =========================================================================
// 14. RETRO TEMPLATE CRAFT.JS COMPONENTS
// =========================================================================
import {
  RetroMotionStyles,
  RetroFilmEdge,
  RetroTicketCard,
  RETRO_FONTS,
} from "@/app/(partner)/templates/components/RetroInvitation";

export const CraftRetroContainer: UserComponent<{
  children?: React.ReactNode;
  className?: string;
}> = ({ children, className = "" }) => {
  const {
    connectors: { connect, drag },
  } = useNode();

  return (
    <div
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`w-full min-h-full flex flex-col bg-[#f3e9d6] text-[#4a3a2a] overflow-x-hidden ${className}`}
    >
      <RetroMotionStyles />
      {children}
    </div>
  );
};

CraftRetroContainer.craft = {
  displayName: "Retro Root Container",
  rules: {
    canDrag: () => false,
  },
};

// 14.1 Retro Cover Section (46:7946 - 390 x 780)
export const CraftRetroCoverSection: UserComponent<any> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.cover || props;
  const theWeddingOf =
    data.theWeddingOf ?? data.tagline ?? props.theWeddingOf ?? "— THE WEDDING OF —";
  const coupleTitle =
    data.coupleTitle ?? props.coupleTitle ?? "NARA & DIMAS";
  const subtitle =
    data.subtitle ?? props.subtitle ?? "are getting married";
  const eventDate =
    data.eventDate ?? data.weddingDate ?? props.eventDate ?? "20 · 03 · '27";
  const venue =
    data.venue ?? data.locationText ?? props.venue ?? "Taman Bunga Cibodas, Cianjur";
  const inviteeBadge =
    data.inviteeBadge ?? data.guestLabel ?? props.inviteeBadge ?? "ADMIT :";
  const inviteeName =
    data.inviteeName ?? data.guestPlaceholder ?? props.inviteeName ?? "Nama Tamu";
  const openButtonText =
    data.openButtonText ?? data.buttonText ?? props.openButtonText ?? "BUKA UNDANGAN  →";

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-cover"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`relative w-full max-w-[390px] mx-auto h-[780px] overflow-hidden bg-gradient-to-b from-[#f6eddb] to-[#e9d9ba] cursor-pointer transition-all ${
        selected
          ? "ring-2 ring-[#b5472e] ring-offset-2 ring-offset-[#f3e9d6]"
          : "hover:outline hover:outline-dashed hover:outline-[#b5472e]/60"
      }`}
    >
      <div className="absolute left-0 top-0 w-[390px] h-[780px] pointer-events-none">
        <img
          alt=""
          className="absolute block inset-0 max-w-none size-full"
          src="/templates/retro/grain.svg"
        />
      </div>

      <RetroFilmEdge className="absolute bg-[#1c1814] h-[34px] left-0 overflow-hidden top-0 w-[390px] z-20" />
      <RetroFilmEdge className="absolute bg-[#1c1814] h-[34px] left-0 overflow-hidden top-[746px] w-[390px] z-20" />

      <div className="absolute bg-[#fbf8f0] border border-[#4a3a2a] border-solid flex items-center justify-center left-[338px] rounded-[18px] size-[36px] top-[50px] z-20">
        <span
          className="text-[15px] text-[#4a3a2a] leading-none inline-block retro-music-spin"
          style={{ fontFamily: RETRO_FONTS.specialElite }}
        >
          ♪
        </span>
      </div>

      <p
        className="-translate-x-1/2 absolute left-[195px] text-[11px] text-[#4a3a2a] text-center top-[62px] tracking-[3px] w-[390px] leading-normal z-10"
        style={{ fontFamily: RETRO_FONTS.specialElite }}
      >
        {theWeddingOf}
      </p>

      {/* Polaroid 1 */}
      <div className="absolute flex h-[229.673px] items-center justify-center left-[50.27px] top-[121.16px] w-[199.465px] z-10">
        <div className="flex-none retro-float-cover-1">
          <div className="bg-[#fbf8f0] drop-shadow-[0px_5.88px_5.88px_rgba(51,33,18,0.28)] h-[203.84px] relative rounded-[1.96px] w-[166.6px]">
            <div className="absolute bg-gradient-to-b from-[#d9b38c] left-[9.8px] size-[147px] to-[#8c5e3c] top-[9.8px]" />
            <div className="absolute bg-gradient-to-b from-[rgba(0,0,0,0)] left-[9.8px] size-[147px] to-[rgba(0,0,0,0.22)] top-[9.8px]" />
            <p
              className="-translate-x-1/2 absolute left-[83.3px] text-[21.56px] text-[#4a3a2a] text-center top-[164.64px] w-[166.6px] leading-normal"
              style={{ fontFamily: RETRO_FONTS.caveat }}
            >
              bertemu
            </p>
          </div>
        </div>
      </div>

      {/* Polaroid 2 */}
      <div className="absolute flex h-[227.392px] items-center justify-center left-[141.78px] top-[116.3px] w-[196.436px] z-10">
        <div className="flex-none retro-float-cover-2">
          <div className="bg-[#fbf8f0] drop-shadow-[0px_5.88px_5.88px_rgba(51,33,18,0.28)] h-[203.84px] relative rounded-[1.96px] w-[166.6px]">
            <div className="absolute bg-gradient-to-b from-[#d9b38c] left-[9.8px] size-[147px] to-[#8c5e3c] top-[9.8px]" />
            <div className="absolute bg-gradient-to-b from-[rgba(0,0,0,0)] left-[9.8px] size-[147px] to-[rgba(0,0,0,0.22)] top-[9.8px]" />
            <p
              className="-translate-x-1/2 absolute left-[83.3px] text-[21.56px] text-[#4a3a2a] text-center top-[164.64px] w-[166.6px] leading-normal"
              style={{ fontFamily: RETRO_FONTS.caveat }}
            >
              berbagi tawa
            </p>
          </div>
        </div>
      </div>

      {/* Polaroid 3 */}
      <div className="absolute flex h-[209.53px] items-center justify-center left-[108.19px] top-[137.23px] w-[173.612px] z-10">
        <div className="flex-none retro-float-cover-3">
          <div className="bg-[#fbf8f0] drop-shadow-[0px_5.88px_5.88px_rgba(51,33,18,0.28)] h-[203.84px] relative rounded-[1.96px] w-[166.6px]">
            <div className="absolute bg-gradient-to-b from-[#d9b38c] left-[9.8px] size-[147px] to-[#8c5e3c] top-[9.8px]" />
            <div className="absolute bg-gradient-to-b from-[rgba(0,0,0,0)] left-[9.8px] size-[147px] to-[rgba(0,0,0,0.22)] top-[9.8px]" />
            <p
              className="-translate-x-1/2 absolute left-[83.3px] text-[21.56px] text-[#4a3a2a] text-center top-[164.64px] w-[166.6px] leading-normal"
              style={{ fontFamily: RETRO_FONTS.caveat }}
            >
              selamanya
            </p>
          </div>
        </div>
      </div>

      {/* Washi Tape */}
      <div className="absolute flex h-[29.383px] items-center justify-center left-[155.26px] top-[125.31px] w-[79.484px] z-20 pointer-events-none">
        <img
          alt=""
          className="absolute block inset-0 max-w-none size-full"
          src="/templates/retro/washi-tape-cover.svg"
        />
      </div>

      <p
        className="-translate-x-1/2 absolute left-[195px] text-[34px] text-[#4a3a2a] text-center top-[372px] tracking-[3px] w-[390px] leading-normal z-10 uppercase"
        style={{ fontFamily: RETRO_FONTS.specialElite }}
      >
        {coupleTitle}
      </p>
      <p
        className="-translate-x-1/2 absolute left-[195px] text-[34px] text-[#b5472e] text-center top-[414px] w-[390px] leading-normal z-10"
        style={{ fontFamily: RETRO_FONTS.caveat }}
      >
        {subtitle}
      </p>
      <p
        className="-translate-x-1/2 absolute left-[195px] text-[22px] font-medium text-[#f28c28] text-center top-[458px] tracking-[2px] w-[390px] leading-normal z-10 retro-led-glow"
        style={{ fontFamily: RETRO_FONTS.dmMono }}
      >
        {eventDate}
      </p>
      <p
        className="-translate-x-1/2 absolute left-[195px] text-[12px] text-[#4a3a2a] text-center top-[492px] w-[390px] leading-normal z-10"
        style={{ fontFamily: RETRO_FONTS.specialElite }}
      >
        {venue}
      </p>

      {/* Guest Card */}
      <div className="absolute bg-[#fbf8f0] drop-shadow-[0px_3px_4px_rgba(51,33,18,0.2)] flex flex-col gap-[2px] h-[72px] items-center justify-center left-[60px] top-[524px] w-[270px] z-10">
        <div className="absolute left-[-9px] size-[18px] top-[27px] pointer-events-none">
          <img
            alt=""
            className="absolute block inset-0 max-w-none size-full"
            src="/templates/retro/cover-notch.svg"
          />
        </div>
        <div className="absolute left-[261px] size-[18px] top-[27px] pointer-events-none">
          <img
            alt=""
            className="absolute block inset-0 max-w-none size-full"
            src="/templates/retro/cover-notch.svg"
          />
        </div>
        <p
          className="text-[10px] text-[#b5472e] tracking-[2px] whitespace-nowrap leading-normal"
          style={{ fontFamily: RETRO_FONTS.specialElite }}
        >
          {inviteeBadge}
        </p>
        <p
          className="text-[22px] text-[#4a3a2a] whitespace-nowrap leading-normal"
          style={{ fontFamily: RETRO_FONTS.caveat }}
        >
          {inviteeName}
        </p>
      </div>

      {/* Button Buka */}
      <div className="absolute bg-[#b5472e] drop-shadow-[4px_4px_0px_#4a3b29] flex h-[48px] items-center justify-center left-[85px] top-[624px] w-[220px] z-20">
        <span
          className="font-bold text-[12px] text-[#fbf8f0] tracking-[1.5px] whitespace-pre leading-normal"
          style={{ fontFamily: RETRO_FONTS.courierPrime }}
        >
          {openButtonText}
        </span>
      </div>
    </div>
  );
};

CraftRetroCoverSection.craft = {
  displayName: "Retro Cover",
  rules: { canDrag: () => true, canDrop: () => true },
};

// 14.2 Retro Pembuka / Opening Section (46:8119 - 390 x 536)
export const CraftRetroOpeningSection: UserComponent<any> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.opening || props;
  const tagline =
    data.bismillah ?? data.tagline ?? props.bismillah ?? "KAMU DIUNDANG";
  const salamTitle =
    data.salamTitle ?? data.title ?? props.salamTitle ?? "Hello, you!";
  const salamBody =
    data.salamBody ??
    data.message ??
    props.salamBody ??
    "Dengan penuh sukacita kami mengundang Bapak/Ibu/Saudara/i untuk menyaksikan satu bab baru dalam cerita kami.";

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-opening"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`relative bg-[#f3e9d6] flex flex-col gap-[12px] items-center px-[24px] py-[64px] w-full max-w-[390px] mx-auto min-h-[536px] cursor-pointer transition-all ${
        selected
          ? "ring-2 ring-[#b5472e] ring-offset-2 ring-offset-[#f3e9d6]"
          : "hover:outline hover:outline-dashed hover:outline-[#b5472e]/60"
      }`}
    >
      <p
        className="text-[11px] text-[#b5472e] text-center tracking-[3px] whitespace-nowrap leading-normal uppercase"
        style={{ fontFamily: RETRO_FONTS.specialElite }}
      >
        {tagline}
      </p>
      <p
        className="text-[38px] text-[#b5472e] text-center whitespace-nowrap leading-normal"
        style={{ fontFamily: RETRO_FONTS.caveat }}
      >
        {salamTitle}
      </p>
      <div className="h-[250px] relative shrink-0 w-[300px]">
        <div className="absolute flex h-[213.399px] items-center justify-center left-[9.36px] top-[21.3px] w-[181.27px]">
          <div className="flex-none retro-tilt-neg6">
            <div className="bg-[#fbf8f0] drop-shadow-[0px_5.7px_5.7px_rgba(51,33,18,0.28)] h-[197.6px] relative rounded-[1.9px] w-[161.5px]">
              <div className="absolute bg-gradient-to-b from-[#d9b38c] left-[9.5px] size-[142.5px] to-[#8c5e3c] top-[9.5px]" />
              <div className="absolute bg-gradient-to-b from-[rgba(0,0,0,0)] left-[9.5px] size-[142.5px] to-[rgba(0,0,0,0.22)] top-[9.5px]" />
              <p
                className="-translate-x-1/2 absolute left-[80.75px] text-[20.9px] text-[#4a3a2a] text-center top-[159.6px] w-[161.5px] leading-normal"
                style={{ fontFamily: RETRO_FONTS.caveat }}
              >
                dulu
              </p>
            </div>
          </div>
        </div>
        <div className="absolute flex h-[210.924px] items-center justify-center left-[110.95px] top-[16.54px] w-[178.107px]">
          <div className="flex-none retro-tilt-pos5">
            <div className="bg-[#fbf8f0] drop-shadow-[0px_5.7px_5.7px_rgba(51,33,18,0.28)] h-[197.6px] relative rounded-[1.9px] w-[161.5px]">
              <div className="absolute bg-gradient-to-b from-[#d9b38c] left-[9.5px] size-[142.5px] to-[#8c5e3c] top-[9.5px]" />
              <div className="absolute bg-gradient-to-b from-[rgba(0,0,0,0)] left-[9.5px] size-[142.5px] to-[rgba(0,0,0,0.22)] top-[9.5px]" />
              <p
                className="-translate-x-1/2 absolute left-[80.75px] text-[20.9px] text-[#4a3a2a] text-center top-[159.6px] w-[161.5px] leading-normal"
                style={{ fontFamily: RETRO_FONTS.caveat }}
              >
                sekarang
              </p>
            </div>
          </div>
        </div>
        <div className="absolute flex h-[28.049px] items-center justify-center left-[110.43px] top-[19.98px] w-[79.149px] pointer-events-none">
          <img
            alt=""
            className="absolute block inset-0 max-w-none size-full"
            src="/templates/retro/washi-tape.svg"
          />
        </div>
      </div>
      <p
        className="leading-[21px] text-[13px] text-[#4a3a2a] text-center w-[300px]"
        style={{ fontFamily: RETRO_FONTS.specialElite }}
      >
        {salamBody}
      </p>
    </div>
  );
};

CraftRetroOpeningSection.craft = {
  displayName: "Retro Opening",
  rules: { canDrag: () => true, canDrop: () => true },
};

// 14.3 Retro Mempelai / Couple Section (46:8127 - 390 x 615)
export const CraftRetroCoupleSection: UserComponent<any> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.couple || props;
  const tagline = data.tagline ?? props.tagline ?? "PEMERAN UTAMA";
  const title = data.title ?? props.title ?? "Mempelai";
  const brideFullName =
    data.brideFullName ?? props.brideFullName ?? "NARA AYU PRAMESTI";
  const brideParents =
    data.brideParents ??
    props.brideParents ??
    "Putri kedua Bapak Hartono & Ibu Wulandari";
  const groomFullName =
    data.groomFullName ?? props.groomFullName ?? "DIMAS ADI PRATAMA";
  const groomParents =
    data.groomParents ??
    props.groomParents ??
    "Putra pertama Bapak Slamet Widodo & Ibu Sri Rahayu";

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-bride-groom"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`relative bg-[#d8c3a0] flex flex-col gap-[16px] items-center px-[24px] py-[56px] w-full max-w-[390px] mx-auto min-h-[615px] cursor-pointer transition-all ${
        selected
          ? "ring-2 ring-[#b5472e] ring-offset-2 ring-offset-[#d8c3a0]"
          : "hover:outline hover:outline-dashed hover:outline-[#b5472e]/60"
      }`}
    >
      <p
        className="text-[11px] text-[#b5472e] text-center tracking-[3px] whitespace-nowrap leading-normal uppercase"
        style={{ fontFamily: RETRO_FONTS.specialElite }}
      >
        {tagline}
      </p>
      <p
        className="text-[38px] text-[#4a3a2a] text-center whitespace-nowrap leading-normal"
        style={{ fontFamily: RETRO_FONTS.caveat }}
      >
        {title}
      </p>
      <div className="h-[260px] relative shrink-0 w-[342px]">
        <div className="absolute flex h-[219.352px] items-center justify-center left-[3.95px] top-[24.32px] w-[184.095px]">
          <div className="flex-none retro-tilt-neg4">
            <div className="bg-[#fbf8f0] drop-shadow-[0px_6px_6px_rgba(51,33,18,0.28)] h-[208px] relative rounded-[2px] w-[170px]">
              <div className="absolute bg-gradient-to-b from-[#d9b38c] left-[10px] size-[150px] to-[#8c5e3c] top-[10px]" />
              <div className="absolute bg-gradient-to-b from-[rgba(0,0,0,0)] left-[10px] size-[150px] to-[rgba(0,0,0,0.22)] top-[10px]" />
              <p
                className="-translate-x-1/2 absolute left-[85px] text-[22px] text-[#4a3a2a] text-center top-[168px] w-[170px] leading-normal"
                style={{ fontFamily: RETRO_FONTS.caveat }}
              >
                Nara
              </p>
            </div>
          </div>
        </div>
        <div className="absolute flex h-[219.352px] items-center justify-center left-[155.95px] top-[38.32px] w-[184.095px]">
          <div className="flex-none retro-tilt-pos4">
            <div className="bg-[#fbf8f0] drop-shadow-[0px_6px_6px_rgba(51,33,18,0.28)] h-[208px] relative rounded-[2px] w-[170px]">
              <div className="absolute bg-gradient-to-b from-[#d9b38c] left-[10px] size-[150px] to-[#8c5e3c] top-[10px]" />
              <div className="absolute bg-gradient-to-b from-[rgba(0,0,0,0)] left-[10px] size-[150px] to-[rgba(0,0,0,0.22)] top-[10px]" />
              <p
                className="-translate-x-1/2 absolute left-[85px] text-[22px] text-[#4a3a2a] text-center top-[168px] w-[170px] leading-normal"
                style={{ fontFamily: RETRO_FONTS.caveat }}
              >
                Dimas
              </p>
            </div>
          </div>
        </div>
        <div className="absolute flex h-[32.022px] items-center justify-center left-[55.96px] top-[13.99px] w-[80.081px] pointer-events-none">
          <div className="-rotate-6 flex-none">
            <div className="h-[24px] relative w-[78px]">
              <img
                alt=""
                className="absolute block inset-0 max-w-none size-full"
                src="/templates/retro/tape-nara.svg"
              />
            </div>
          </div>
        </div>
        <div className="absolute flex h-[30.707px] items-center justify-center left-[208.1px] top-[28.65px] w-[79.795px] pointer-events-none">
          <div className="flex-none rotate-5">
            <div className="h-[24px] relative w-[78px]">
              <img
                alt=""
                className="absolute block inset-0 max-w-none size-full"
                src="/templates/retro/tape-dimas.svg"
              />
            </div>
          </div>
        </div>
      </div>

      <p
        className="font-bold text-[15px] text-[#4a3a2a] text-center tracking-[1.5px] whitespace-nowrap leading-normal uppercase"
        style={{ fontFamily: RETRO_FONTS.courierPrime }}
      >
        {brideFullName}
      </p>
      <p
        className="leading-[18px] opacity-80 text-[12px] text-[#4a3a2a] text-center w-[290px] whitespace-pre-line"
        style={{ fontFamily: RETRO_FONTS.specialElite }}
      >
        {brideParents}
      </p>
      <p
        className="font-bold text-[15px] text-[#4a3a2a] text-center tracking-[1.5px] whitespace-nowrap leading-normal uppercase"
        style={{ fontFamily: RETRO_FONTS.courierPrime }}
      >
        {groomFullName}
      </p>
      <p
        className="leading-[18px] opacity-80 text-[12px] text-[#4a3a2a] text-center w-[290px] whitespace-pre-line"
        style={{ fontFamily: RETRO_FONTS.specialElite }}
      >
        {groomParents}
      </p>
    </div>
  );
};

CraftRetroCoupleSection.craft = {
  displayName: "Retro Couple",
  rules: { canDrag: () => true, canDrop: () => true },
};

// 14.4 Retro Event Details / Acara Section (46:8139 - 390 x 695)
export const CraftRetroEventDetailsSection: UserComponent<any> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.eventDetails || props;
  const tagline = data.tagline ?? props.tagline ?? "JADWAL TAYANG";
  const title = data.title ?? props.title ?? "Rangkaian Acara";

  const akadTitle = data.akadTitle ?? props.akadTitle ?? "AKAD NIKAH";
  const akadDate = data.akadDate ?? props.akadDate ?? "SABTU, 20 MARET 2027";
  const akadTime = data.akadTime ?? props.akadTime ?? "08.00 – 10.00 WIB";
  const akadVenue = data.akadVenue ?? props.akadVenue ?? "Taman Bunga Cibodas";
  const akadAddress =
    data.akadAddress ?? props.akadAddress ?? "Jl. Raya Cibodas No. 7, Cianjur";

  const resepsiTitle = data.resepsiTitle ?? props.resepsiTitle ?? "RESEPSI";
  const resepsiDate =
    data.resepsiDate ?? props.resepsiDate ?? "SABTU, 20 MARET 2027";
  const resepsiTime =
    data.resepsiTime ?? props.resepsiTime ?? "11.00 – 14.00 WIB";
  const resepsiVenue =
    data.resepsiVenue ?? props.resepsiVenue ?? "Taman Bunga Cibodas";
  const resepsiAddress =
    data.resepsiAddress ??
    props.resepsiAddress ??
    "Jl. Raya Cibodas No. 7, Cianjur";

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-event-details"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`relative bg-[#f3e9d6] flex flex-col gap-[16px] items-center px-[24px] py-[56px] w-full max-w-[390px] mx-auto min-h-[695px] cursor-pointer transition-all ${
        selected
          ? "ring-2 ring-[#b5472e] ring-offset-2 ring-offset-[#f3e9d6]"
          : "hover:outline hover:outline-dashed hover:outline-[#b5472e]/60"
      }`}
    >
      <p
        className="text-[11px] text-[#b5472e] text-center tracking-[3px] whitespace-nowrap leading-normal uppercase"
        style={{ fontFamily: RETRO_FONTS.specialElite }}
      >
        {tagline}
      </p>
      <p
        className="text-[38px] text-[#4a3a2a] text-center whitespace-nowrap leading-normal"
        style={{ fontFamily: RETRO_FONTS.caveat }}
      >
        {title}
      </p>

      <RetroTicketCard
        title={akadTitle}
        date={akadDate}
        time={akadTime}
        venue={akadVenue}
        address={akadAddress}
        ticketNumber="NO. 001"
      />

      <div className="flex gap-[10px] h-[40px] items-start justify-center relative shrink-0 w-[342px]">
        <div className="bg-[#b5472e] drop-shadow-[4px_4px_0px_#4a3b29] flex h-[40px] items-center justify-center relative shrink-0 w-[130px]">
          <span
            className="font-bold text-[11px] text-[#fbf8f0] tracking-[1.2px] whitespace-nowrap leading-normal"
            style={{ fontFamily: RETRO_FONTS.courierPrime }}
          >
            BUKA PETA
          </span>
        </div>
        <div className="border border-[#4a3a2a] border-solid flex h-[40px] items-center justify-center relative shrink-0 w-[170px]">
          <span
            className="font-bold text-[11px] text-[#4a3a2a] tracking-[1.2px] whitespace-nowrap leading-normal"
            style={{ fontFamily: RETRO_FONTS.courierPrime }}
          >
            SIMPAN KALENDER
          </span>
        </div>
      </div>

      <RetroTicketCard
        title={resepsiTitle}
        date={resepsiDate}
        time={resepsiTime}
        venue={resepsiVenue}
        address={resepsiAddress}
        ticketNumber="NO. 002"
      />

      <div className="flex gap-[10px] h-[40px] items-start justify-center relative shrink-0 w-[342px]">
        <div className="bg-[#b5472e] drop-shadow-[4px_4px_0px_#4a3b29] flex h-[40px] items-center justify-center relative shrink-0 w-[130px]">
          <span
            className="font-bold text-[11px] text-[#fbf8f0] tracking-[1.2px] whitespace-nowrap leading-normal"
            style={{ fontFamily: RETRO_FONTS.courierPrime }}
          >
            BUKA PETA
          </span>
        </div>
        <div className="border border-[#4a3a2a] border-solid flex h-[40px] items-center justify-center relative shrink-0 w-[170px]">
          <span
            className="font-bold text-[11px] text-[#4a3a2a] tracking-[1.2px] whitespace-nowrap leading-normal"
            style={{ fontFamily: RETRO_FONTS.courierPrime }}
          >
            SIMPAN KALENDER
          </span>
        </div>
      </div>
    </div>
  );
};

CraftRetroEventDetailsSection.craft = {
  displayName: "Retro Event Details",
  rules: { canDrag: () => true, canDrop: () => true },
};

// 14.5 Retro Countdown Section (46:8176 - 390 x 369)
export const CraftRetroCountdownSection: UserComponent<any> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.countdown || props;
  const tagline = data.tagline ?? props.tagline ?? "SEGERA TAYANG";
  const title = data.title ?? props.title ?? "Menuju Hari H";
  const days = data.days ?? props.days ?? "151";
  const hours = data.hours ?? props.hours ?? "20";
  const minutes = data.minutes ?? props.minutes ?? "15";
  const seconds = data.seconds ?? props.seconds ?? "39";

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-countdown"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`relative bg-[#1c1814] flex flex-col gap-[22px] items-center px-[24px] py-[64px] w-full max-w-[390px] mx-auto min-h-[369px] cursor-pointer transition-all ${
        selected
          ? "ring-2 ring-[#f28c28] ring-offset-2 ring-offset-[#1c1814]"
          : "hover:outline hover:outline-dashed hover:outline-[#f28c28]/60"
      }`}
    >
      <RetroFilmEdge className="absolute bg-[#1c1814] h-[34px] left-0 overflow-hidden top-0 w-[390px]" />
      <RetroFilmEdge className="absolute bg-[#1c1814] h-[34px] left-0 overflow-hidden bottom-0 w-[390px]" />

      <p
        className="text-[11px] text-[#d9a441] text-center tracking-[3px] whitespace-nowrap leading-normal uppercase"
        style={{ fontFamily: RETRO_FONTS.specialElite }}
      >
        {tagline}
      </p>
      <p
        className="text-[38px] text-[#f3e9d6] text-center whitespace-nowrap leading-normal"
        style={{ fontFamily: RETRO_FONTS.caveat }}
      >
        {title}
      </p>

      <div className="flex gap-[8px] h-[100px] items-start justify-center relative shrink-0 w-[342px] whitespace-nowrap">
        {[
          { val: days, label: "HARI" },
          { val: hours, label: "JAM" },
          { val: minutes, label: "MENIT" },
          { val: seconds, label: "DETIK" },
        ].map((item) => (
          <div
            key={item.label}
            className="border border-[#f3e9d6] border-solid flex flex-col gap-[4px] h-[100px] items-center justify-center relative shrink-0 w-[78px]"
          >
            <p
              className="text-[38px] font-medium text-[#f28c28] leading-normal retro-led-glow"
              style={{ fontFamily: RETRO_FONTS.dmMono }}
            >
              {item.val}
            </p>
            <p
              className="text-[10px] text-[#f3e9d6] tracking-[2px] leading-normal"
              style={{ fontFamily: RETRO_FONTS.specialElite }}
            >
              {item.label}
            </p>
          </div>
        ))}
      </div>

      <p
        className="text-[12px] font-medium text-[#f3e9d6] tracking-[2px] whitespace-pre leading-normal retro-rec-blink"
        style={{ fontFamily: RETRO_FONTS.dmMono }}
      >
        {"▶ REC  20 · 03 · '27"}
      </p>
    </div>
  );
};

CraftRetroCountdownSection.craft = {
  displayName: "Retro Countdown",
  rules: { canDrag: () => true, canDrop: () => true },
};

// 14.6 Retro Kisah Kami / Story Section (46:8195 - 390 x 413)
export const CraftRetroStorySection: UserComponent<any> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.story || props;
  const tagline = data.tagline ?? props.tagline ?? "ALUR CERITA";
  const heading = data.heading ?? data.title ?? props.heading ?? "Kisah Kami";
  const storyBertemu =
    data.storyBertemu ??
    props.storyBertemu ??
    "Kami bertemu di bangku paling belakang bioskop kampus. Filmnya sudah lupa, tapi obrolan sepanjang pemutaran tidak pernah lupa.";
  const storyDekat =
    data.storyDekat ??
    props.storyDekat ??
    "Dari bertukar kaset lagu favorit hingga berjalan sore menyusuri kota tua, setiap langkah terasa seperti adegan film yang tak ingin usai.";
  const storyMelamar =
    data.storyMelamar ??
    props.storyMelamar ??
    "Di bawah lampu hangat kedai kopi langganan dan disaksikan kedua keluarga, kami sepakat menulis babak baru untuk selamanya.";

  const [tabIdx, setTabIdx] = useState<0 | 1 | 2>(0);
  const stories = [storyBertemu, storyDekat, storyMelamar];

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-story"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`relative bg-[#d8c3a0] flex flex-col gap-[16px] items-center px-[24px] py-[56px] w-full max-w-[390px] mx-auto min-h-[413px] cursor-pointer transition-all ${
        selected
          ? "ring-2 ring-[#b5472e] ring-offset-2 ring-offset-[#d8c3a0]"
          : "hover:outline hover:outline-dashed hover:outline-[#b5472e]/60"
      }`}
    >
      <p
        className="text-[11px] text-[#b5472e] text-center tracking-[3px] whitespace-nowrap leading-normal uppercase"
        style={{ fontFamily: RETRO_FONTS.specialElite }}
      >
        {tagline}
      </p>
      <p
        className="text-[38px] text-[#4a3a2a] text-center whitespace-nowrap leading-normal"
        style={{ fontFamily: RETRO_FONTS.caveat }}
      >
        {heading}
      </p>

      <div className="flex gap-[6px] h-[34px] items-start justify-center relative shrink-0 w-[342px]">
        {["Eps.1 Bertemu", "Eps.2 Dekat", "Eps.3 Melamar"].map((label, idx) => (
          <button
            key={label}
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setTabIdx(idx as 0 | 1 | 2);
            }}
            className={`${
              tabIdx === idx ? "bg-[#fbf8f0]" : "bg-[#bfa57e]"
            } flex h-[34px] items-center justify-center relative rounded-tl-[6px] rounded-tr-[6px] shrink-0 w-[108px] cursor-pointer`}
          >
            <span
              className="font-bold text-[11px] text-[#4a3a2a] whitespace-nowrap leading-normal"
              style={{ fontFamily: RETRO_FONTS.courierPrime }}
            >
              {label}
            </span>
          </button>
        ))}
      </div>

      <div className="bg-[#fbf8f0] drop-shadow-[0px_4px_5px_rgba(51,33,18,0.18)] flex flex-col items-start pl-[52px] pr-[20px] py-[24px] relative shrink-0 w-[342px] min-h-[160px] text-left overflow-hidden">
        <div className="absolute h-[84px] left-0 top-0 w-[342px] pointer-events-none">
          <div className="absolute inset-[-0.6%_0]">
            <img
              alt=""
              className="block max-w-none size-full"
              src="/templates/retro/notebook-ruled-lines.svg"
            />
          </div>
        </div>
        <div className="absolute h-[160px] left-[40px] top-0 w-0 pointer-events-none">
          <div className="absolute inset-[0_-0.75px]">
            <img
              alt=""
              className="block max-w-none size-full"
              src="/templates/retro/notebook-margin.svg"
            />
          </div>
        </div>
        <p
          className="leading-[28px] relative shrink-0 text-[22px] text-[#4a3a2a] w-[270px]"
          style={{ fontFamily: RETRO_FONTS.caveat }}
        >
          {stories[tabIdx]}
        </p>
      </div>
    </div>
  );
};

CraftRetroStorySection.craft = {
  displayName: "Retro Story",
  rules: { canDrag: () => true, canDrop: () => true },
};

// 14.7 Retro Galeri Section (46:8209 - 390 x 983)
export const CraftRetroGallerySection: UserComponent<any> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.gallery || props;
  const tagline = data.tagline ?? props.tagline ?? "CUPLIKAN ADEGAN";
  const title = data.title ?? props.title ?? "Galeri Foto";
  const images: string[] = data.images || props.images || [];

  const galleryItems = [
    {
      caption: "hari pertama",
      wrapperStyle: {
        left: "1.76px",
        top: "7.87px",
        width: "172.483px",
        height: "204.263px",
      },
      tiltClass: "retro-tilt-neg5",
      tapeStyle: {
        left: "54.22px",
        top: "-2.49px",
        width: "67.562px",
        height: "24.975px",
      },
      tapeRotate: "-rotate-4",
      tapeSrc: "/templates/retro/tape-gallery-1.svg",
    },
    {
      caption: "piknik",
      wrapperStyle: {
        left: "171.32px",
        top: "49.1px",
        width: "169.368px",
        height: "201.804px",
      },
      tiltClass: "retro-tilt-pos4",
      tapeStyle: {
        left: "222.33px",
        top: "37.97px",
        width: "67.335px",
        height: "24.069px",
      },
      tapeRotate: "rotate-[3.2deg]",
      tapeSrc: "/templates/retro/tape-gallery-2.svg",
    },
    {
      caption: "nonton",
      wrapperStyle: {
        left: "4.9px",
        top: "255.36px",
        width: "166.201px",
        height: "199.283px",
      },
      tiltClass: "retro-tilt-pos3",
      tapeStyle: {
        left: "54.45px",
        top: "243.42px",
        width: "67.096px",
        height: "23.158px",
      },
      tapeRotate: "rotate-[2.4deg]",
      tapeSrc: "/templates/retro/tape-gallery-3.svg",
    },
    {
      caption: "jalan sore",
      wrapperStyle: {
        left: "171.32px",
        top: "299.1px",
        width: "169.368px",
        height: "201.804px",
      },
      tiltClass: "retro-tilt-neg4",
      tapeStyle: {
        left: "222.33px",
        top: "287.97px",
        width: "67.335px",
        height: "24.069px",
      },
      tapeRotate: "rotate-[-3.2deg]",
      tapeSrc: "/templates/retro/tape-gallery-4.svg",
    },
    {
      caption: "kopi",
      wrapperStyle: {
        left: "4.9px",
        top: "510.36px",
        width: "166.201px",
        height: "199.283px",
      },
      tiltClass: "retro-tilt-neg3",
      tapeStyle: {
        left: "54.45px",
        top: "498.42px",
        width: "67.096px",
        height: "23.158px",
      },
      tapeRotate: "rotate-[-2.4deg]",
      tapeSrc: "/templates/retro/tape-gallery-5.svg",
    },
    {
      caption: "kita",
      wrapperStyle: {
        left: "169.76px",
        top: "547.87px",
        width: "172.483px",
        height: "204.263px",
      },
      tiltClass: "retro-tilt-pos5",
      tapeStyle: {
        left: "222.22px",
        top: "537.51px",
        width: "67.562px",
        height: "24.975px",
      },
      tapeRotate: "rotate-4",
      tapeSrc: "/templates/retro/tape-gallery-6.svg",
    },
  ];

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-gallery"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`relative bg-[#f3e9d6] flex flex-col gap-[16px] items-center px-[24px] py-[56px] w-full max-w-[390px] mx-auto min-h-[983px] cursor-pointer transition-all ${
        selected
          ? "ring-2 ring-[#b5472e] ring-offset-2 ring-offset-[#f3e9d6]"
          : "hover:outline hover:outline-dashed hover:outline-[#b5472e]/60"
      }`}
    >
      <p
        className="text-[11px] text-[#b5472e] text-center tracking-[3px] whitespace-nowrap leading-normal uppercase"
        style={{ fontFamily: RETRO_FONTS.specialElite }}
      >
        {tagline}
      </p>
      <p
        className="text-[38px] text-[#4a3a2a] text-center whitespace-nowrap leading-normal"
        style={{ fontFamily: RETRO_FONTS.caveat }}
      >
        {title}
      </p>
      <div className="h-[780px] relative shrink-0 w-[342px]">
        {galleryItems.map((item, idx) => (
          <React.Fragment key={item.caption}>
            <div
              className="absolute flex items-center justify-center"
              style={item.wrapperStyle}
            >
              <div className={`flex-none ${item.tiltClass}`}>
                <div className="bg-[#fbf8f0] drop-shadow-[0px_5.52px_5.52px_rgba(51,33,18,0.28)] h-[191.36px] relative rounded-[1.84px] w-[156.4px]">
                  {images[idx] ? (
                    <img
                      src={images[idx]}
                      alt={item.caption}
                      className="absolute left-[9.2px] top-[9.2px] size-[138px] object-cover"
                    />
                  ) : (
                    <div className="absolute bg-gradient-to-b from-[#d9b38c] left-[9.2px] size-[138px] to-[#8c5e3c] top-[9.2px]" />
                  )}
                  <div className="absolute bg-gradient-to-b from-[rgba(0,0,0,0)] left-[9.2px] size-[138px] to-[rgba(0,0,0,0.22)] top-[9.2px]" />
                  <p
                    className="-translate-x-1/2 absolute left-[78.2px] text-[20.24px] text-[#4a3a2a] text-center top-[154.56px] w-[156.4px] leading-normal"
                    style={{ fontFamily: RETRO_FONTS.caveat }}
                  >
                    {item.caption}
                  </p>
                </div>
              </div>
            </div>
            <div
              className="absolute flex items-center justify-center pointer-events-none"
              style={item.tapeStyle}
            >
              <div className={`flex-none ${item.tapeRotate}`}>
                <div className="h-[20.4px] relative w-[66.3px]">
                  <img
                    alt=""
                    className="absolute block inset-0 max-w-none size-full"
                    src={item.tapeSrc}
                  />
                </div>
              </div>
            </div>
          </React.Fragment>
        ))}
      </div>
    </div>
  );
};

CraftRetroGallerySection.craft = {
  displayName: "Retro Gallery",
  rules: { canDrag: () => true, canDrop: () => true },
};

// 14.8 Retro RSVP Section (46:8225 - 390 x 509)
export const CraftRetroRsvpSection: UserComponent<any> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.rsvp || props;
  const tagline = data.tagline ?? props.tagline ?? "RESERVASI KURSI";
  const title = data.title ?? props.title ?? "Konfirmasi Kehadiran";
  const deadline =
    data.deadline ??
    data.subtitle ??
    props.deadline ??
    "Mohon konfirmasi sebelum 10 Maret 2027";

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-rsvp"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`relative bg-[#d8c3a0] flex flex-col gap-[14px] items-center px-[24px] py-[56px] w-full max-w-[390px] mx-auto min-h-[509px] cursor-pointer transition-all ${
        selected
          ? "ring-2 ring-[#b5472e] ring-offset-2 ring-offset-[#d8c3a0]"
          : "hover:outline hover:outline-dashed hover:outline-[#b5472e]/60"
      }`}
    >
      <p
        className="text-[11px] text-[#b5472e] text-center tracking-[3px] whitespace-nowrap leading-normal uppercase"
        style={{ fontFamily: RETRO_FONTS.specialElite }}
      >
        {tagline}
      </p>
      <p
        className="text-[38px] text-[#4a3a2a] text-center whitespace-nowrap leading-normal"
        style={{ fontFamily: RETRO_FONTS.caveat }}
      >
        {title}
      </p>
      <p
        className="text-[12px] text-[#4a3a2a] whitespace-nowrap leading-normal"
        style={{ fontFamily: RETRO_FONTS.specialElite }}
      >
        {deadline}
      </p>

      <div className="bg-[#fbf8f0] drop-shadow-[0px_4px_5px_rgba(51,33,18,0.18)] flex flex-col gap-[10px] items-start px-[20px] py-[24px] relative shrink-0 w-[342px] text-left">
        <p
          className="font-bold text-[10px] text-[#4a3a2a] tracking-[2px] whitespace-nowrap leading-normal"
          style={{ fontFamily: RETRO_FONTS.courierPrime }}
        >
          NAMA
        </p>
        <div className="bg-[#fbf8f0] border border-[#4a3a2a] border-solid flex h-[44px] items-center px-[12px] rounded-[2px] w-full">
          <p
            className="opacity-60 text-[12px] text-[#4a3a2a]"
            style={{ fontFamily: RETRO_FONTS.specialElite }}
          >
            Nama lengkap
          </p>
        </div>

        <div className="flex gap-[10px] h-[44px] items-start relative shrink-0 w-[300px]">
          <div className="bg-[#b5472e] drop-shadow-[4px_4px_0px_#4a3b29] flex h-[44px] items-center justify-center relative shrink-0 w-[145px]">
            <p
              className="font-bold text-[11px] text-[#fbf8f0] tracking-[1.2px]"
              style={{ fontFamily: RETRO_FONTS.courierPrime }}
            >
              HADIR
            </p>
          </div>
          <div className="border border-[#4a3a2a] border-solid flex h-[44px] items-center justify-center relative shrink-0 w-[145px]">
            <p
              className="font-bold text-[11px] text-[#4a3a2a] tracking-[1.2px]"
              style={{ fontFamily: RETRO_FONTS.courierPrime }}
            >
              TIDAK HADIR
            </p>
          </div>
        </div>

        <p
          className="font-bold text-[10px] text-[#4a3a2a] tracking-[2px]"
          style={{ fontFamily: RETRO_FONTS.courierPrime }}
        >
          JUMLAH TAMU
        </p>
        <div className="flex gap-[14px] h-[30px] items-center relative shrink-0 w-[110px]">
          <div className="border border-[#4a3a2a] border-solid flex items-center justify-center size-[30px]">
            <span
              className="text-[14px] text-[#4a3a2a]"
              style={{ fontFamily: RETRO_FONTS.specialElite }}
            >
              −
            </span>
          </div>
          <span
            className="font-medium text-[20px] text-[#f28c28]"
            style={{ fontFamily: RETRO_FONTS.dmMono }}
          >
            2
          </span>
          <div className="border border-[#4a3a2a] border-solid flex items-center justify-center size-[30px]">
            <span
              className="text-[14px] text-[#4a3a2a]"
              style={{ fontFamily: RETRO_FONTS.specialElite }}
            >
              +
            </span>
          </div>
        </div>

        <div className="bg-[#b5472e] drop-shadow-[4px_4px_0px_#4a3b29] flex h-[46px] items-center justify-center relative shrink-0 w-[300px]">
          <p
            className="font-bold text-[11px] text-[#fbf8f0] tracking-[1.2px]"
            style={{ fontFamily: RETRO_FONTS.courierPrime }}
          >
            KIRIM KONFIRMASI
          </p>
        </div>
      </div>
    </div>
  );
};

CraftRetroRsvpSection.craft = {
  displayName: "Retro RSVP",
  rules: { canDrag: () => true, canDrop: () => true },
};

// 14.9 Retro Ucapan & Doa / Wishes Section (46:8247 - 390 x 759)
export const CraftRetroWishesSection: UserComponent<any> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.wishes || props;
  const tagline = data.tagline ?? props.tagline ?? "KOTAK SURAT";
  const title = data.title ?? props.title ?? "Ucapan & Doa";

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-wishes"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`relative bg-[#f3e9d6] flex flex-col gap-[14px] items-center px-[24px] py-[56px] w-full max-w-[390px] mx-auto min-h-[759px] cursor-pointer transition-all ${
        selected
          ? "ring-2 ring-[#b5472e] ring-offset-2 ring-offset-[#f3e9d6]"
          : "hover:outline hover:outline-dashed hover:outline-[#b5472e]/60"
      }`}
    >
      <p
        className="text-[11px] text-[#b5472e] text-center tracking-[3px] whitespace-nowrap leading-normal uppercase"
        style={{ fontFamily: RETRO_FONTS.specialElite }}
      >
        {tagline}
      </p>
      <p
        className="text-[38px] text-[#4a3a2a] text-center whitespace-nowrap leading-normal"
        style={{ fontFamily: RETRO_FONTS.caveat }}
      >
        {title}
      </p>

      <div className="bg-[#fbf8f0] drop-shadow-[0px_4px_5px_rgba(51,33,18,0.18)] flex flex-col gap-[10px] items-start px-[20px] py-[24px] relative shrink-0 w-[342px] text-left">
        <p
          className="font-bold text-[10px] text-[#4a3a2a] tracking-[2px]"
          style={{ fontFamily: RETRO_FONTS.courierPrime }}
        >
          NAMA
        </p>
        <div className="bg-[#fbf8f0] border border-[#4a3a2a] border-solid flex h-[44px] items-center px-[12px] rounded-[2px] w-full">
          <p
            className="opacity-60 text-[12px] text-[#4a3a2a]"
            style={{ fontFamily: RETRO_FONTS.specialElite }}
          >
            Nama
          </p>
        </div>

        <p
          className="font-bold text-[10px] text-[#4a3a2a] tracking-[2px]"
          style={{ fontFamily: RETRO_FONTS.courierPrime }}
        >
          UCAPAN
        </p>
        <div className="bg-[#fbf8f0] border border-[#4a3a2a] border-solid flex h-[96px] items-start p-[12px] rounded-[2px] w-full">
          <p
            className="opacity-60 text-[12px] text-[#4a3a2a]"
            style={{ fontFamily: RETRO_FONTS.specialElite }}
          >
            Tulis ucapan untuk kedua mempelai
          </p>
        </div>

        <div className="bg-[#b5472e] drop-shadow-[4px_4px_0px_#4a3b29] flex h-[46px] items-center justify-center relative shrink-0 w-[300px]">
          <p
            className="font-bold text-[11px] text-[#fbf8f0] tracking-[1.2px]"
            style={{ fontFamily: RETRO_FONTS.courierPrime }}
          >
            KIRIM UCAPAN
          </p>
        </div>
      </div>

      {/* Sticky 1 */}
      <div className="h-[118px] relative shrink-0 w-[342px] text-left">
        <div className="absolute flex h-[104.762px] items-center justify-center left-[14.45px] top-[4.62px] w-[313.092px]">
          <div className="flex-none retro-sticky-1">
            <div className="bg-[#f7e28b] drop-shadow-[0px_3px_4px_rgba(51,33,18,0.18)] flex flex-col gap-[4px] items-start p-[16px] relative w-[310px]">
              <p
                className="leading-[23px] text-[20px] text-[#4a3a2a] w-[278px]"
                style={{ fontFamily: RETRO_FONTS.caveat }}
              >
                Selamat menempuh hidup baru, semoga sakinah mawaddah warahmah.
              </p>
              <p
                className="font-bold text-[11px] text-[#b5472e]"
                style={{ fontFamily: RETRO_FONTS.courierPrime }}
              >
                — Bu Retno
              </p>
            </div>
          </div>
        </div>
        <div className="absolute flex h-[19.635px] items-center justify-center left-[143.3px] top-[0.18px] w-[55.404px] pointer-events-none">
          <div className="-rotate-3 flex-none">
            <div className="h-[16.8px] relative w-[54.6px]">
              <img
                alt=""
                className="absolute block inset-0 max-w-none size-full"
                src="/templates/retro/tape-sticky-1.svg"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Sticky 2 */}
      <div className="h-[118px] relative shrink-0 w-[342px] text-left">
        <div className="absolute flex h-[81.776px] items-center justify-center left-[14.86px] top-[4.61px] w-[312.289px]">
          <div className="flex-none retro-sticky-2">
            <div className="bg-[#f4b6b0] drop-shadow-[0px_3px_4px_rgba(51,33,18,0.18)] flex flex-col gap-[4px] items-start p-[16px] relative w-[310px]">
              <p
                className="leading-[23px] text-[20px] text-[#4a3a2a] w-[278px]"
                style={{ fontFamily: RETRO_FONTS.caveat }}
              >
                Semoga langgeng sampai kakek nenek ya!
              </p>
              <p
                className="font-bold text-[11px] text-[#b5472e]"
                style={{ fontFamily: RETRO_FONTS.courierPrime }}
              >
                — Mas Dimas
              </p>
            </div>
          </div>
        </div>
        <div className="absolute flex h-[19.635px] items-center justify-center left-[143.3px] top-[0.18px] w-[55.404px] pointer-events-none">
          <div className="flex-none rotate-3">
            <div className="h-[16.8px] relative w-[54.6px]">
              <img
                alt=""
                className="absolute block inset-0 max-w-none size-full"
                src="/templates/retro/tape-sticky-2.svg"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

CraftRetroWishesSection.craft = {
  displayName: "Retro Wishes",
  rules: { canDrag: () => true, canDrop: () => true },
};

// 14.10 Retro Kirim Hadiah / Digital Gift Section (46:8269 - 390 x 412)
export const CraftRetroGiftSection: UserComponent<any> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.gift || props;
  const tagline = data.tagline ?? props.tagline ?? "KADO";
  const title = data.title ?? props.title ?? "Kirim Hadiah";
  const introText =
    data.introText ??
    data.subtitle ??
    props.introText ??
    "Kehadiran Anda sudah cukup. Bila ingin berbagi kebahagiaan, dapat melalui rekening berikut.";
  const bankName = data.bankName ?? data.bank1Name ?? props.bankName ?? "BCA";
  const accountHolder =
    data.accountHolder ??
    data.bank1Holder ??
    props.accountHolder ??
    "Dimas Adi Pratama";
  const accountNumber =
    data.accountNumber ??
    data.bank1Account ??
    props.accountNumber ??
    "1234 5678 90";

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-digital-gift"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`relative bg-[#d8c3a0] flex flex-col gap-[14px] items-center px-[24px] py-[56px] w-full max-w-[390px] mx-auto min-h-[412px] cursor-pointer transition-all ${
        selected
          ? "ring-2 ring-[#b5472e] ring-offset-2 ring-offset-[#d8c3a0]"
          : "hover:outline hover:outline-dashed hover:outline-[#b5472e]/60"
      }`}
    >
      <p
        className="text-[11px] text-[#b5472e] text-center tracking-[3px] whitespace-nowrap leading-normal uppercase"
        style={{ fontFamily: RETRO_FONTS.specialElite }}
      >
        {tagline}
      </p>
      <p
        className="text-[38px] text-[#4a3a2a] text-center whitespace-nowrap leading-normal"
        style={{ fontFamily: RETRO_FONTS.caveat }}
      >
        {title}
      </p>
      <p
        className="leading-[19px] text-[12px] text-[#4a3a2a] text-center w-[300px]"
        style={{ fontFamily: RETRO_FONTS.specialElite }}
      >
        {introText}
      </p>

      <div className="bg-[#1c1814] border-2 border-[#f3e9d6] border-solid drop-shadow-[0px_5px_6px_rgba(51,33,18,0.25)] flex flex-col gap-[8px] items-center px-[20px] py-[26px] relative shrink-0 w-[342px]">
        <p
          className="text-[12px] text-[#f3e9d6] whitespace-nowrap leading-normal"
          style={{ fontFamily: RETRO_FONTS.specialElite }}
        >
          {bankName} a.n {accountHolder}
        </p>
        <p
          className="font-medium text-[30px] text-[#f28c28] tracking-[1px] whitespace-nowrap leading-normal retro-led-glow"
          style={{ fontFamily: RETRO_FONTS.dmMono }}
        >
          {accountNumber}
        </p>
        <div className="bg-[#d9a441] drop-shadow-[4px_4px_0px_#4a3b29] flex h-[38px] items-center justify-center relative shrink-0 w-[190px]">
          <p
            className="font-bold text-[11px] text-[#1c1814] tracking-[1.2px] whitespace-nowrap leading-normal"
            style={{ fontFamily: RETRO_FONTS.courierPrime }}
          >
            SALIN NOMOR REKENING
          </p>
        </div>
      </div>
    </div>
  );
};

CraftRetroGiftSection.craft = {
  displayName: "Retro Gift",
  rules: { canDrag: () => true, canDrop: () => true },
};

// 14.11 Retro Penutup / Closing Section (46:8278 - 390 x 589)
export const CraftRetroClosingSection: UserComponent<any> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.closing || props;
  const title = data.title ?? props.title ?? "Terima Kasih";
  const message =
    data.message ??
    props.message ??
    "Merupakan kehormatan bagi kami apabila Anda berkenan hadir dan memberikan doa restu.";
  const coupleName =
    data.coupleName ?? props.coupleName ?? "NARA & DIMAS";

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-closing"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`relative bg-[#1c1814] flex flex-col gap-[10px] items-center pb-[84px] pt-[72px] px-[24px] w-full max-w-[390px] mx-auto min-h-[589px] cursor-pointer transition-all ${
        selected
          ? "ring-2 ring-[#d9a441] ring-offset-2 ring-offset-[#1c1814]"
          : "hover:outline hover:outline-dashed hover:outline-[#d9a441]/60"
      }`}
    >
      <p
        className="text-[11px] text-[#d9a441] text-center tracking-[3px] whitespace-nowrap leading-normal"
        style={{ fontFamily: RETRO_FONTS.specialElite }}
      >
        FIN.
      </p>
      <p
        className="text-[70px] text-[#f3e9d6] whitespace-nowrap leading-normal"
        style={{ fontFamily: RETRO_FONTS.caveat }}
      >
        {title}
      </p>

      <div className="h-[240px] relative shrink-0 w-[200px]">
        <div className="absolute flex h-[219.352px] items-center justify-center left-[7.95px] top-[10.32px] w-[184.095px]">
          <div className="flex-none retro-tilt-neg4">
            <div className="bg-[#fbf8f0] drop-shadow-[0px_6px_6px_rgba(51,33,18,0.28)] h-[208px] relative rounded-[2px] w-[170px]">
              <div className="absolute bg-gradient-to-b from-[#d9b38c] left-[10px] size-[150px] to-[#8c5e3c] top-[10px]" />
              <div className="absolute bg-gradient-to-b from-[rgba(0,0,0,0)] left-[10px] size-[150px] to-[rgba(0,0,0,0.22)] top-[10px]" />
              <p
                className="-translate-x-1/2 absolute left-[85px] text-[22px] text-[#4a3a2a] text-center top-[168px] w-[170px] leading-normal"
                style={{ fontFamily: RETRO_FONTS.caveat }}
              >
                sampai jumpa!
              </p>
            </div>
          </div>
        </div>
        <div className="absolute flex h-[28.049px] items-center justify-center left-[60.43px] top-[-2.02px] w-[79.149px] pointer-events-none">
          <img
            alt=""
            className="absolute block inset-0 max-w-none size-full"
            src="/templates/retro/washi-tape.svg"
          />
        </div>
      </div>

      <p
        className="leading-[19px] text-[12px] text-[#f3e9d6] text-center w-[290px]"
        style={{ fontFamily: RETRO_FONTS.specialElite }}
      >
        {message}
      </p>
      <p
        className="font-bold text-[14px] text-[#d9a441] tracking-[3px] whitespace-nowrap leading-normal uppercase"
        style={{ fontFamily: RETRO_FONTS.courierPrime }}
      >
        — {coupleName} —
      </p>

      <RetroFilmEdge className="absolute bg-[#1c1814] h-[34px] left-0 overflow-hidden bottom-0 w-[390px]" />
    </div>
  );
};

CraftRetroClosingSection.craft = {
  displayName: "Retro Closing",
  rules: { canDrag: () => true, canDrop: () => true },
};

// =========================================================================
// 15. NAVYA TEMPLATE CRAFT.JS COMPONENTS
// =========================================================================
import {
  NavyaMotionStyles,
  NAVYA_FONTS,
  NAVYA_WAVE_BARS,
} from "@/app/(partner)/templates/components/NavyaInvitation";

export const CraftNavyaContainer: UserComponent<{
  children?: React.ReactNode;
  className?: string;
}> = ({ children, className = "" }) => {
  const {
    connectors: { connect, drag },
  } = useNode();

  return (
    <div
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`w-full min-h-full flex flex-col bg-[#fbf9f2] text-[#72705f] overflow-x-hidden ${className}`}
    >
      <NavyaMotionStyles />
      {children}
    </div>
  );
};

CraftNavyaContainer.craft = {
  displayName: "Navya Root Container",
  rules: {
    canDrag: () => false,
  },
};

// 15.1 Navya Cover Section (165:2060 - 390 x 812.5)
export const CraftNavyaCoverSection: UserComponent<any> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.cover || props;
  const theWeddingOf =
    data.theWeddingOf ?? data.tagline ?? props.theWeddingOf ?? "We're Getting Married";
  const coupleTitle =
    data.coupleTitle ?? props.coupleTitle ?? "Navya & Arien";
  const eventDate =
    data.eventDate ?? data.weddingDate ?? props.eventDate ?? "Sunday, 28 December 2025";
  const inviteeBadge =
    data.inviteeBadge ?? data.guestLabel ?? props.inviteeBadge ?? "Kepada Yth.";
  const inviteeName =
    data.inviteeName ?? data.guestPlaceholder ?? props.inviteeName ?? "[Nama Tamu]";
  const openButtonText =
    data.openButtonText ?? data.buttonText ?? props.openButtonText ?? "Buka Undangan";

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-cover"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`relative w-full max-w-[390px] mx-auto h-[812.5px] overflow-hidden bg-top-left cursor-pointer transition-all ${
        selected
          ? "ring-2 ring-[#72705f] ring-offset-2 ring-offset-[#fbf9f2]"
          : "hover:outline hover:outline-dashed hover:outline-[#72705f]/60"
      }`}
      style={{
        backgroundImage: `url("/templates/navya/bg-cover-base.png")`,
        backgroundSize: "390px 693.333px",
      }}
    >
      <div className="absolute h-[812.5px] left-0 overflow-hidden right-0 top-0">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <img
            alt=""
            className="absolute h-full left-[-8.59%] max-w-none top-0 w-[117.19%]"
            src={data.heroImage || props.heroImage || "/templates/navya/bg-cover.png"}
          />
        </div>
        <div
          className="-translate-x-1/2 absolute bottom-[635.21px] flex flex-col font-normal h-[10.156px] italic justify-center leading-[0] left-1/2 text-[#72705f] text-[10.156px] text-center translate-y-1/2 w-[140px] whitespace-nowrap"
          style={{ fontFamily: NAVYA_FONTS.ibarra }}
        >
          <p className="leading-[10.156px]">{theWeddingOf}</p>
        </div>
        <div
          className="-translate-x-1/2 absolute bottom-[603.05px] flex flex-col font-medium h-[40.625px] justify-center leading-[0] left-1/2 not-italic text-[#72705f] text-[38.594px] text-center tracking-[0.3385px] translate-y-1/2 w-[280px] whitespace-nowrap"
          style={{ fontFamily: NAVYA_FONTS.inter }}
        >
          <p className="leading-[40.625px]">{coupleTitle}</p>
        </div>
        <div
          className="-translate-x-1/2 absolute bottom-[564.12px] flex flex-col font-normal h-[10.156px] justify-center leading-[0] left-1/2 text-[#72705f] text-[10.156px] text-center translate-y-1/2 w-[160px] whitespace-nowrap"
          style={{ fontFamily: NAVYA_FONTS.ibarra }}
        >
          <p className="leading-[10.156px]">{eventDate}</p>
        </div>
        <div className="absolute aspect-[556/735.6599731445312] bottom-[6.77px] left-[6.77px] right-[6.77px]">
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <img
              alt={coupleTitle}
              className="absolute left-0 max-w-none size-full top-0"
              src="/templates/navya/awal-masuk-navya.png"
            />
          </div>
        </div>
        <div className="absolute aspect-[133.27000427246094/197.52000427246094] bottom-[8.12px] left-[33.85px] right-[265.91px] pointer-events-none">
          <div className="absolute inset-0 overflow-hidden navya-sway-left">
            <img
              alt=""
              className="absolute left-0 max-w-none size-full top-0"
              src="/templates/navya/flowers-awal-1.png"
            />
          </div>
        </div>
        <div className="absolute aspect-[133.27000427246094/197.52000427246094] bottom-[8.12px] flex items-center justify-center left-[265.91px] right-[33.85px] pointer-events-none">
          <div className="relative size-full navya-sway-right">
            <img
              alt=""
              className="absolute left-0 max-w-none size-full top-0"
              src="/templates/navya/flowers-awal-1.png"
            />
          </div>
        </div>
      </div>

      <p
        className="-translate-x-1/2 absolute font-normal italic leading-normal left-[195px] text-[#72705f] text-[13px] text-center top-[54px] w-[390px] z-20"
        style={{ fontFamily: NAVYA_FONTS.ibarra }}
      >
        {inviteeBadge}
      </p>
      <p
        className="-translate-x-1/2 absolute font-bold leading-normal left-[195px] text-[#72705f] text-[20px] text-center top-[74px] w-[390px] z-20"
        style={{ fontFamily: NAVYA_FONTS.ibarra }}
      >
        {inviteeName}
      </p>
      <div className="absolute bg-[rgba(255,255,255,0.85)] border border-[rgba(114,112,95,0.45)] border-solid drop-shadow-[0px_4px_6px_rgba(77,71,51,0.16)] h-[40px] left-[115px] rounded-[20px] top-[712px] w-[160px] z-20">
        <p
          className="-translate-x-1/2 absolute font-normal leading-normal left-[79px] text-[#72705f] text-[15px] text-center top-[9px] w-[160px]"
          style={{ fontFamily: NAVYA_FONTS.ibarra }}
        >
          {openButtonText}
        </p>
      </div>
    </div>
  );
};

CraftNavyaCoverSection.craft = {
  displayName: "Navya Cover",
  rules: { canDrag: () => true, canDrop: () => true },
};

// 15.2 Navya Greeting - Opening Section (165:2090 - 390 x 330)
export const CraftNavyaOpeningSection: UserComponent<any> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.opening || props;
  const salamTitle =
    data.salamTitle ??
    data.title ??
    props.salamTitle ??
    "You’re invited to our wedding ceremony";
  const inviteeName =
    data.inviteeName ?? props.inviteeName ?? "[Nama Tamu]";
  const salamBody =
    data.salamBody ??
    data.message ??
    props.salamBody ??
    "It is with deepest pride and greatest pleasure that we welcome you to the marriage of";
  const coupleSign =
    data.coupleSign ?? props.coupleSign ?? "Navya & Arien";

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-opening"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`relative h-[330px] w-full max-w-[390px] mx-auto overflow-hidden cursor-pointer transition-all ${
        selected
          ? "ring-2 ring-[#72705f] ring-offset-2 ring-offset-[#fbf9f2]"
          : "hover:outline hover:outline-dashed hover:outline-[#72705f]/60"
      }`}
    >
      <img
        alt=""
        className="absolute inset-0 max-w-none object-cover pointer-events-none size-full"
        src="/templates/navya/bg-section.png"
      />
      <p
        className="-translate-x-1/2 absolute font-normal italic leading-normal left-[195px] text-[#72705f] text-[15px] text-center top-[44px] w-[390px]"
        style={{ fontFamily: NAVYA_FONTS.ibarra }}
      >
        {salamTitle}
      </p>
      <p
        className="-translate-x-1/2 absolute font-bold leading-normal left-[195px] text-[#72705f] text-[22px] text-center top-[68px] w-[390px]"
        style={{ fontFamily: NAVYA_FONTS.ibarra }}
      >
        {inviteeName}
      </p>
      <p
        className="-translate-x-1/2 absolute font-normal leading-[1.5] left-[195px] text-[#72705f] text-[15px] text-center top-[122px] w-[290px]"
        style={{ fontFamily: NAVYA_FONTS.ibarra }}
      >
        {salamBody}
      </p>
      <p
        className="-translate-x-1/2 absolute font-medium leading-normal left-[195px] not-italic text-[#72705f] text-[38px] text-center top-[206px] w-[390px]"
        style={{ fontFamily: NAVYA_FONTS.inter }}
      >
        {coupleSign}
      </p>
      <div className="absolute bg-[rgba(114,112,95,0.4)] h-px left-[155px] top-[274px] w-[80px]" />
    </div>
  );
};

CraftNavyaOpeningSection.craft = {
  displayName: "Navya Opening",
  rules: { canDrag: () => true, canDrop: () => true },
};

// 15.3 Navya Getting Started / Story Section (165:2096 - 390 x 650)
export const CraftNavyaStorySection: UserComponent<any> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.story || props;
  const heading = data.heading ?? props.heading ?? "Getting Started";
  const storyBertemu =
    data.storyBertemu ??
    props.storyBertemu ??
    "Lorem ipsum dolor sit amet, consectetur\nadipiscing elit. Donec suscipit vehicula\nmaximus.";
  const storyDekat =
    data.storyDekat ??
    props.storyDekat ??
    "Every conversation turned into shared laughter,\nand every quiet moment brought our hearts\ncloser together.";
  const storyMelamar =
    data.storyMelamar ??
    props.storyMelamar ??
    "With the blessing of our beloved families,\nwe promised to walk hand in hand into\nforever.";

  const [slideIdx, setSlideIdx] = useState(0);
  const slides = [
    { title: "Chapter 1 : The Begining", body: storyBertemu },
    { title: "Chapter 2 : Growing Closer", body: storyDekat },
    { title: "Chapter 3 : The Proposal", body: storyMelamar },
  ];

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-story"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`relative h-[650px] w-full max-w-[390px] mx-auto overflow-hidden cursor-pointer transition-all ${
        selected
          ? "ring-2 ring-[#72705f] ring-offset-2 ring-offset-[#fbf9f2]"
          : "hover:outline hover:outline-dashed hover:outline-[#72705f]/60"
      }`}
    >
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <img
          alt=""
          className="absolute h-[106.67%] left-0 max-w-none top-[-3.33%] w-full"
          src="/templates/navya/bg-section.png"
        />
      </div>
      <div className="-translate-y-1/2 absolute h-[272.865px] left-0 overflow-hidden right-0 top-1/2">
        <div
          className="-translate-y-1/2 absolute flex flex-col font-medium h-[114.427px] justify-center leading-[0] left-[80px] not-italic right-[80px] text-[#72705f] text-[48.885px] text-center top-[53.83px] tracking-[0.3385px]"
          style={{ fontFamily: NAVYA_FONTS.inter }}
        >
          {heading.split(" ").map((word: string, i: number) => (
            <p key={i} className="leading-[54.167px] mb-0">
              {word}
            </p>
          ))}
        </div>

        <div className="absolute h-[144.219px] left-0 overflow-hidden right-0 top-[125.26px]">
          <div className="absolute inset-[0_6.77px_10.83px_6.77px]">
            <div
              className="-translate-y-1/2 absolute flex flex-col font-medium h-[14px] justify-center leading-[0] left-[60.94px] text-[#72705f] text-[11.51px] top-[26.07px]"
              style={{ fontFamily: NAVYA_FONTS.ibarra }}
            >
              <p className="leading-[11.51px]">{slides[slideIdx].title}</p>
            </div>
            <div className="absolute border-[0.677px] border-[rgba(114,112,95,0.3)] border-solid h-[69.74px] left-[60.94px] right-[60.94px] rounded-[6.771px] top-[52.14px]">
              <div
                className="-translate-y-1/2 absolute flex flex-col font-medium h-[44px] justify-center left-[13.54px] right-[20px] text-[#72705f] text-[11.51px] top-[34px] whitespace-pre-line text-left"
                style={{ fontFamily: NAVYA_FONTS.ibarra }}
              >
                <p className="leading-[14px]">{slides[slideIdx].body}</p>
              </div>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setSlideIdx((p) => (p - 1 + slides.length) % slides.length);
          }}
          className="absolute flex h-[24px] w-[24px] items-center justify-center left-[28px] top-[175px] cursor-pointer z-20"
        >
          <div className="-rotate-180 -scale-x-100 w-[10px] h-[13px] relative">
            <img
              alt=""
              className="block max-w-none size-full"
              src="/templates/navya/carousel-prev.svg"
            />
          </div>
        </button>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setSlideIdx((p) => (p + 1) % slides.length);
          }}
          className="absolute flex h-[24px] w-[24px] items-center justify-center right-[28px] top-[175px] cursor-pointer z-20"
        >
          <div className="-rotate-180 -scale-x-100 w-[10px] h-[13px] relative">
            <img
              alt=""
              className="block max-w-none size-full"
              src="/templates/navya/carousel-next.svg"
            />
          </div>
        </button>

        {[0, 1, 2].map((idx) => (
          <div
            key={idx}
            className={`absolute bg-black h-[4.063px] w-[4.063px] rounded-[2.031px] top-[265.42px] ${
              slideIdx === idx ? "opacity-100" : "opacity-20"
            }`}
            style={{ left: `${180.78 + idx * 12.19}px` }}
          />
        ))}

        <div className="absolute aspect-[89.58999633789062/371.1700134277344] flex items-center justify-center left-0 right-[329.34px] top-[35.09px] pointer-events-none">
          <div className="relative size-full navya-stem-left">
            <img
              alt=""
              className="absolute left-0 max-w-none size-full top-0"
              src="/templates/navya/flowers-navya-4.png"
            />
          </div>
        </div>
        <div className="absolute aspect-[89.58999633789062/371.1700134277344] left-[329.34px] right-0 top-[35.09px] pointer-events-none">
          <div className="relative size-full navya-stem-right">
            <img
              alt=""
              className="absolute left-0 max-w-none size-full top-0"
              src="/templates/navya/flowers-navya-4.png"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

CraftNavyaStorySection.craft = {
  displayName: "Navya Story",
  rules: { canDrag: () => true, canDrop: () => true },
};

// 15.4 Navya The Groom & Bride Section (165:2113 - 390 x 1250.573)
export const CraftNavyaCoupleSection: UserComponent<any> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.couple || props;
  const title = data.title ?? props.title ?? "The Groom & Bride";
  const brideFullName =
    data.brideFullName ?? props.brideFullName ?? "Navya Naveli";
  const brideParents =
    data.brideParents ??
    props.brideParents ??
    "The Daughter Of\nMr. Luis & Mrs. Angel";
  const brideImage =
    data.brideImage || props.brideImage || "/templates/navya/profil-navya.png";

  const groomFullName =
    data.groomFullName ?? props.groomFullName ?? "Arien Saputra";
  const groomParents =
    data.groomParents ??
    props.groomParents ??
    "The Son Of\nMr. Luis & Mrs. Angel";
  const groomImage =
    data.groomImage || props.groomImage || "/templates/navya/profil-arien.png";

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-bride-groom"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`relative h-[1250.573px] w-full max-w-[390px] mx-auto overflow-hidden bg-top-left cursor-pointer transition-all ${
        selected
          ? "ring-2 ring-[#72705f] ring-offset-2 ring-offset-[#fbf9f2]"
          : "hover:outline hover:outline-dashed hover:outline-[#72705f]/60"
      }`}
      style={{
        backgroundImage: `url("/templates/navya/bg-section.png"), linear-gradient(90deg, rgb(255, 255, 255) 0%, rgb(255, 255, 255) 100%)`,
        backgroundSize: "36.111px 36.111px, auto auto",
      }}
    >
      <div
        className="-translate-y-1/2 absolute flex flex-col font-medium h-[33.854px] justify-center leading-[0] left-[30px] not-italic right-[30px] text-[#72705f] text-[32.5px] text-center top-[91.41px] tracking-[0.3385px]"
        style={{ fontFamily: NAVYA_FONTS.inter }}
      >
        <p className="leading-[33.854px]">{title}</p>
      </div>

      <div className="absolute aspect-[576/576] left-0 right-0 top-[155.73px]">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <img
            alt={brideFullName}
            className="absolute left-0 max-w-none size-full top-0"
            src={brideImage}
          />
        </div>
      </div>
      <div
        className="-translate-y-1/2 absolute flex flex-col font-medium h-[36.563px] justify-center leading-[0] left-[40px] not-italic right-[40px] text-[#72705f] text-[29.047px] text-center top-[567.4px]"
        style={{ fontFamily: NAVYA_FONTS.inter }}
      >
        <p className="leading-[36.563px]">{brideFullName}</p>
      </div>
      <div
        className="-translate-y-1/2 absolute flex flex-col font-normal h-[30px] justify-center left-[60px] right-[60px] text-[#72705f] text-[10.156px] text-center top-[602.94px] whitespace-pre-line"
        style={{ fontFamily: NAVYA_FONTS.ibarra }}
      >
        <p className="leading-[12.188px]">{brideParents}</p>
      </div>
      <div className="absolute bg-[rgba(255,255,255,0.55)] border-[#c9c9c9] border-[0.677px] border-solid h-[18.281px] left-[158.14px] right-[158.15px] rounded-[6.771px] top-[632.4px]">
        <div
          className="-translate-x-1/2 -translate-y-1/2 absolute flex flex-col font-normal h-[8.802px] justify-center leading-[0] left-[36.28px] text-[#72705f] text-[8.802px] text-center top-[8.46px] w-[55px]"
          style={{ fontFamily: NAVYA_FONTS.ibarra }}
        >
          <p className="leading-[8.802px]">@Instagram</p>
        </div>
      </div>

      <div className="absolute aspect-[576/576] left-0 right-0 top-[654.06px]">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <img
            alt={groomFullName}
            className="absolute left-0 max-w-none size-full top-0"
            src={groomImage}
          />
        </div>
      </div>
      <div
        className="-translate-y-1/2 absolute flex flex-col font-medium h-[36.563px] justify-center leading-[0] left-[40px] not-italic right-[40px] text-[#72705f] text-[28.438px] text-center top-[1065.73px]"
        style={{ fontFamily: NAVYA_FONTS.inter }}
      >
        <p className="leading-[36.563px]">{groomFullName}</p>
      </div>
      <div
        className="-translate-y-1/2 absolute flex flex-col font-normal h-[30px] justify-center left-[60px] right-[60px] text-[#72705f] text-[10.156px] text-center top-[1101.28px] whitespace-pre-line"
        style={{ fontFamily: NAVYA_FONTS.ibarra }}
      >
        <p className="leading-[12.188px]">{groomParents}</p>
      </div>
      <div className="absolute bg-[rgba(255,255,255,0.55)] border-[#c9c9c9] border-[0.677px] border-solid h-[18.281px] left-[158.14px] right-[158.15px] rounded-[6.771px] top-[1130.73px]">
        <div
          className="-translate-x-1/2 -translate-y-1/2 absolute flex flex-col font-normal h-[8.802px] justify-center leading-[0] left-[36.28px] text-[#72705f] text-[8.802px] text-center top-[8.46px] w-[55px]"
          style={{ fontFamily: NAVYA_FONTS.ibarra }}
        >
          <p className="leading-[8.802px]">@Instagram</p>
        </div>
      </div>

      <div className="absolute aspect-[289.44000244140625/350.3599853515625] left-[13.54px] right-[180.48px] top-[275.76px] pointer-events-none">
        <div className="absolute inset-0 overflow-hidden navya-branch-left">
          <img
            alt=""
            className="absolute left-0 max-w-none size-full top-0"
            src="/templates/navya/flowers-profil.png"
          />
        </div>
      </div>
      <div className="absolute aspect-[289.44000244140625/350.3599853515625] flex items-center justify-center left-[180.48px] right-[13.54px] top-[779.08px] pointer-events-none">
        <div className="relative size-full navya-branch-right">
          <img
            alt=""
            className="absolute left-0 max-w-none size-full top-0"
            src="/templates/navya/flowers-profil.png"
          />
        </div>
      </div>
    </div>
  );
};

CraftNavyaCoupleSection.craft = {
  displayName: "Navya Couple",
  rules: { canDrag: () => true, canDrop: () => true },
};

// 15.5 Navya Save The Date / Countdown Section (165:2127 - 390 x 650)
export const CraftNavyaCountdownSection: UserComponent<any> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.countdown || props;
  const days = data.days ?? props.days ?? "30";
  const hours = data.hours ?? props.hours ?? "19";
  const minutes = data.minutes ?? props.minutes ?? "56";
  const seconds = data.seconds ?? props.seconds ?? "21";

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-countdown"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`relative h-[650px] w-full max-w-[390px] mx-auto overflow-hidden cursor-pointer transition-all ${
        selected
          ? "ring-2 ring-[#72705f] ring-offset-2 ring-offset-[#fbf9f2]"
          : "hover:outline hover:outline-dashed hover:outline-[#72705f]/60"
      }`}
    >
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <img
          alt=""
          className="absolute h-[106.67%] left-0 max-w-none top-[-3.33%] w-full"
          src="/templates/navya/bg-section.png"
        />
      </div>
      <div className="-translate-x-1/2 -translate-y-1/2 absolute h-[113.378px] left-1/2 top-[calc(50%-267.11px)] w-[390px]">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <img
            alt=""
            className="absolute left-0 max-w-none size-full top-0"
            src="/templates/navya/pattern-navya-1.png"
          />
        </div>
      </div>

      <div
        className="-translate-x-1/2 -translate-y-1/2 absolute flex flex-col font-medium h-[168.594px] justify-center leading-[0] left-1/2 not-italic text-[#72705f] text-[53.219px] text-center top-[calc(50%-95.66px)] tracking-[0.3385px] w-[140px]"
        style={{ fontFamily: NAVYA_FONTS.inter }}
      >
        <p className="leading-[54.167px] mb-0">Save</p>
        <p className="leading-[54.167px] mb-0">The</p>
        <p className="leading-[54.167px]">Date</p>
      </div>

      <div
        className="-translate-y-1/2 absolute h-[37.917px] leading-[0] left-[33.85px] right-[195px] rounded-[13.542px] text-[#72705f] text-center top-[calc(50%+31.97px)]"
        style={{ fontFamily: NAVYA_FONTS.ibarra }}
      >
        <div className="-translate-y-1/2 absolute flex flex-col font-thin justify-center inset-x-0 text-[20.313px] top-[10.5px]">
          <p className="leading-[20.313px]">{days}</p>
        </div>
        <div className="-translate-y-1/2 absolute flex flex-col font-normal h-[17.604px] justify-center inset-x-0 text-[8.802px] top-[29.11px]">
          <p className="leading-[17.604px]">Days</p>
        </div>
      </div>

      <div
        className="-translate-y-1/2 absolute border-[#212529] border-l-[0.677px] border-solid h-[37.917px] leading-[0] left-[195px] right-[33.85px] text-[#72705f] text-center top-[calc(50%+31.97px)]"
        style={{ fontFamily: NAVYA_FONTS.ibarra }}
      >
        <div className="-translate-y-1/2 absolute flex flex-col font-thin justify-center inset-x-0 text-[20.313px] top-[10.5px]">
          <p className="leading-[20.313px]">{hours}</p>
        </div>
        <div className="-translate-y-1/2 absolute flex flex-col font-normal h-[17.604px] justify-center inset-x-0 text-[8.802px] top-[29.11px]">
          <p className="leading-[17.604px]">Hours</p>
        </div>
      </div>

      <div
        className="-translate-y-1/2 absolute h-[37.917px] leading-[0] left-[33.85px] right-[195px] rounded-[13.542px] text-[#72705f] text-center top-[calc(50%+69.89px)]"
        style={{ fontFamily: NAVYA_FONTS.ibarra }}
      >
        <div className="-translate-y-1/2 absolute flex flex-col font-thin justify-center inset-x-0 text-[20.313px] top-[10.5px]">
          <p className="leading-[20.313px]">{minutes}</p>
        </div>
        <div className="-translate-y-1/2 absolute flex flex-col font-normal h-[17.604px] justify-center inset-x-0 text-[8.802px] top-[29.11px]">
          <p className="leading-[17.604px]">Minutes</p>
        </div>
      </div>

      <div
        className="-translate-y-1/2 absolute border-[#212529] border-l-[0.677px] border-solid h-[37.917px] leading-[0] left-[195px] right-[33.85px] text-[#72705f] text-center top-[calc(50%+69.89px)]"
        style={{ fontFamily: NAVYA_FONTS.ibarra }}
      >
        <div className="-translate-y-1/2 absolute flex flex-col font-thin justify-center inset-x-0 text-[20.313px] top-[10.5px]">
          <p className="leading-[20.313px]">{seconds}</p>
        </div>
        <div className="-translate-y-1/2 absolute flex flex-col font-normal h-[17.604px] justify-center inset-x-0 text-[8.802px] top-[29.11px]">
          <p className="leading-[17.604px]">Seconds</p>
        </div>
      </div>

      <div className="-translate-x-1/2 -translate-y-1/2 absolute bg-[rgba(255,255,255,0.55)] border-[#c9c9c9] border-[0.677px] border-solid h-[18.281px] left-1/2 rounded-[6.771px] top-[calc(50%+111.53px)] w-[72.407px]">
        <div
          className="-translate-x-1/2 -translate-y-1/2 absolute flex flex-col font-normal h-[8.802px] justify-center leading-[0] left-1/2 text-[#72705f] text-[8.802px] text-center top-[8.46px] w-[60px]"
          style={{ fontFamily: NAVYA_FONTS.ibarra }}
        >
          <p className="leading-[8.802px]">Remind Me</p>
        </div>
      </div>

      <div
        className="-translate-x-1/2 -translate-y-1/2 absolute flex flex-col font-medium h-[33.854px] justify-center leading-[0] left-1/2 not-italic text-[#72705f] text-[31.891px] text-center top-[calc(50%+205.31px)] tracking-[0.3385px] w-[200px]"
        style={{ fontFamily: NAVYA_FONTS.inter }}
      >
        <p className="leading-[33.854px]">{`It's The Day`}</p>
      </div>
      <div
        className="-translate-x-1/2 -translate-y-1/2 absolute flex flex-col font-normal h-[23.021px] justify-center leading-[0] left-1/2 text-[#72705f] text-[10.156px] text-center top-[calc(50%+239.16px)] tracking-[0.3385px] w-[320px]"
        style={{ fontFamily: NAVYA_FONTS.ibarra }}
      >
        <p className="leading-[10.156px] mb-0">
          Two souls, destined to be together, joining as one in a journey of
          love,
        </p>
        <p className="leading-[10.156px]">trust, and endless happines.</p>
      </div>
      <div
        className="-translate-x-1/2 -translate-y-1/2 absolute flex flex-col font-normal h-[21.667px] justify-center leading-[0] left-1/2 text-[#72705f] text-[16.927px] text-center top-[calc(50%+284.52px)] w-[90px]"
        style={{ fontFamily: NAVYA_FONTS.ibarra }}
      >
        <p className="leading-[16.927px]">SUNDAY,</p>
      </div>
      <div
        className="-translate-x-1/2 -translate-y-1/2 absolute flex items-baseline justify-center left-1/2 text-[#72705f] text-[16.927px] text-center top-[calc(50%+301.45px)] whitespace-nowrap"
        style={{ fontFamily: NAVYA_FONTS.ibarra }}
      >
        <span>29</span>
        <sup className="text-[11px] ml-0.5">th</sup>
        <span>, DECEMBER 2025</span>
      </div>
    </div>
  );
};

CraftNavyaCountdownSection.craft = {
  displayName: "Navya Countdown",
  rules: { canDrag: () => true, canDrop: () => true },
};

// 15.6 Navya Holy Matrimony & Reception / Event Details Section (165:2150 - 390 x 812.5)
export const CraftNavyaEventDetailsSection: UserComponent<any> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.eventDetails || props;
  const akadTitle = data.akadTitle ?? props.akadTitle ?? "Holy Matrimony";
  const akadTime = data.akadTime ?? props.akadTime ?? "08.00 - 10.00 WITA";
  const akadVenue =
    data.akadVenue ?? props.akadVenue ?? "Ballroom Hotel Grand Dafam Q";
  const akadAddress =
    data.akadAddress ?? props.akadAddress ?? "Jln. Lorem ipsum is a placeh";

  const resepsiTitle = data.resepsiTitle ?? props.resepsiTitle ?? "Reception";
  const resepsiTime =
    data.resepsiTime ?? props.resepsiTime ?? "12.00 - 15.00 WITA";
  const resepsiVenue =
    data.resepsiVenue ?? props.resepsiVenue ?? "Ballroom Hotel Grand Dafam Q";
  const resepsiAddress =
    data.resepsiAddress ??
    props.resepsiAddress ??
    "Jln. Lorem ipsum is a placeh";

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-event-details"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`relative h-[812.5px] w-full max-w-[390px] mx-auto overflow-hidden bg-top-left cursor-pointer transition-all ${
        selected
          ? "ring-2 ring-[#72705f] ring-offset-2 ring-offset-[#fbf9f2]"
          : "hover:outline hover:outline-dashed hover:outline-[#72705f]/60"
      }`}
      style={{
        backgroundImage: `url("/templates/navya/bg-section.png")`,
        backgroundSize: "36.111px 36.111px",
      }}
    >
      <div className="absolute h-[812.5px] left-0 top-0 w-[390px]">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <img
            alt=""
            className="absolute h-full left-[-10.16%] max-w-none top-0 w-[120.32%]"
            src="/templates/navya/event-arch-bg.png"
          />
        </div>
      </div>

      <div
        className="-translate-y-1/2 absolute flex flex-col font-normal h-[27.083px] justify-center leading-[0] left-[60px] not-italic right-[60px] text-[#72705f] text-[25.391px] text-center top-[calc(50%-105.69px)] tracking-[0.3385px]"
        style={{ fontFamily: NAVYA_FONTS.inter }}
      >
        <p className="leading-[27.083px]">{akadTitle}</p>
      </div>
      <div
        className="-translate-y-1/2 absolute flex flex-col font-normal h-[12.188px] justify-center leading-[0] left-[80px] right-[80px] text-[#72705f] text-[12.188px] text-center top-[calc(50%-79.28px)]"
        style={{ fontFamily: NAVYA_FONTS.ibarra }}
      >
        <p className="leading-[12.188px]">{akadTime}</p>
      </div>
      <div
        className="-translate-y-1/2 absolute flex flex-col font-medium h-[14.896px] justify-center leading-[0] left-[60px] right-[60px] text-[#72705f] text-[12.188px] text-center top-[calc(50%-59.64px)]"
        style={{ fontFamily: NAVYA_FONTS.ibarra }}
      >
        <p className="leading-[14.625px]">{akadVenue}</p>
      </div>
      <div
        className="-translate-y-1/2 absolute flex flex-col font-normal h-[15.234px] italic justify-center leading-[0] left-[60px] right-[60px] text-[#72705f] text-[10.156px] text-center top-[calc(50%-44.18px)]"
        style={{ fontFamily: NAVYA_FONTS.ibarra }}
      >
        <p className="leading-[15.234px]">{akadAddress}</p>
      </div>

      <div className="-translate-y-1/2 absolute border-black border-solid border-t-[0.677px] h-[0.677px] left-[134.77px] right-[134.77px] top-[calc(50%-19.3px)]" />

      <div
        className="-translate-y-1/2 absolute flex flex-col font-normal h-[27.083px] justify-center leading-[0] left-[60px] not-italic right-[60px] text-[#72705f] text-[25.729px] text-center top-[calc(50%+11.51px)] tracking-[0.3385px]"
        style={{ fontFamily: NAVYA_FONTS.inter }}
      >
        <p className="leading-[27.083px]">{resepsiTitle}</p>
      </div>
      <div
        className="-translate-y-1/2 absolute flex flex-col font-normal h-[12.188px] justify-center leading-[0] left-[80px] right-[80px] text-[#72705f] text-[12.188px] text-center top-[calc(50%+37.92px)]"
        style={{ fontFamily: NAVYA_FONTS.ibarra }}
      >
        <p className="leading-[12.188px]">{resepsiTime}</p>
      </div>
      <div
        className="-translate-y-1/2 absolute flex flex-col font-medium h-[14.896px] justify-center leading-[0] left-[60px] right-[60px] text-[#72705f] text-[12.188px] text-center top-[calc(50%+57.55px)]"
        style={{ fontFamily: NAVYA_FONTS.ibarra }}
      >
        <p className="leading-[14.625px]">{resepsiVenue}</p>
      </div>
      <div
        className="-translate-y-1/2 absolute flex flex-col font-normal h-[15.234px] italic justify-center leading-[0] left-[60px] right-[60px] text-[#72705f] text-[10.156px] text-center top-[calc(50%+73.02px)]"
        style={{ fontFamily: NAVYA_FONTS.ibarra }}
      >
        <p className="leading-[15.234px]">{resepsiAddress}</p>
      </div>

      <div className="-translate-y-1/2 absolute bg-[rgba(255,255,255,0.55)] border-[#c9c9c9] border-[0.677px] border-solid h-[18.281px] left-[160.26px] right-[160.25px] rounded-[6.771px] top-[calc(50%+110.09px)]">
        <div
          className="-translate-x-1/2 -translate-y-1/2 absolute flex flex-col font-normal h-[8.802px] justify-center leading-[0] left-1/2 text-[#72705f] text-[8.802px] text-center top-[8.46px] w-[60px]"
          style={{ fontFamily: NAVYA_FONTS.ibarra }}
        >
          <p className="leading-[8.802px]">View Maps</p>
        </div>
      </div>
    </div>
  );
};

CraftNavyaEventDetailsSection.craft = {
  displayName: "Navya Event Details",
  rules: { canDrag: () => true, canDrop: () => true },
};

// 15.7 Navya Rundown Section (165:2163 - 390 x 700)
export const CraftNavyaRundownSection: UserComponent<any> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.rundown || props;
  const title = data.title ?? props.title ?? "Rundown";
  const tagline =
    data.tagline ?? props.tagline ?? "The flow of our special day";
  const items = data.items ||
    props.items || [
      {
        time: "07.30",
        title: "Guest Arrival",
        desc: "Welcome drinks and registration",
      },
      {
        time: "08.00",
        title: "Holy Matrimony",
        desc: "Ballroom Hotel Grand Dafam Q",
      },
      {
        time: "10.00",
        title: "Family Photo Session",
        desc: "With family and relatives",
      },
      {
        time: "12.00",
        title: "Reception Begins",
        desc: "Ballroom Hotel Grand Dafam Q",
      },
      {
        time: "13.00",
        title: "Lunch Together",
        desc: "A meal for all our guests",
      },
      {
        time: "15.00",
        title: "Closing",
        desc: "Prayers and thank you",
      },
    ];

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-rundown"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`relative h-[700px] w-full max-w-[390px] mx-auto overflow-hidden cursor-pointer transition-all ${
        selected
          ? "ring-2 ring-[#72705f] ring-offset-2 ring-offset-[#fbf9f2]"
          : "hover:outline hover:outline-dashed hover:outline-[#72705f]/60"
      }`}
    >
      <img
        alt=""
        className="absolute inset-0 max-w-none object-cover pointer-events-none size-full"
        src="/templates/navya/bg-section.png"
      />
      <div className="-translate-x-1/2 -translate-y-1/2 absolute h-[113.378px] left-1/2 top-[calc(50%-293.31px)] w-[390px]">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <img
            alt=""
            className="absolute left-0 max-w-none size-full top-0"
            src="/templates/navya/pattern-navya-1.png"
          />
        </div>
      </div>

      <p
        className="-translate-x-1/2 absolute font-medium leading-normal left-[195px] not-italic text-[#72705f] text-[42px] text-center top-[138px] w-[390px]"
        style={{ fontFamily: NAVYA_FONTS.inter }}
      >
        {title}
      </p>
      <p
        className="-translate-x-1/2 absolute font-normal italic leading-normal left-[195px] text-[#72705f] text-[15px] text-center top-[200px] w-[390px]"
        style={{ fontFamily: NAVYA_FONTS.ibarra }}
      >
        {tagline}
      </p>

      <div className="absolute h-[330px] left-[141px] top-[274px] w-0">
        <div className="absolute inset-[-0.15%_-0.5px]">
          <img
            alt=""
            className="block max-w-none size-full"
            src="/templates/navya/rundown-line.svg"
          />
        </div>
      </div>

      {items.slice(0, 6).map((item: any, idx: number) => {
        const topBase = 258 + idx * 66;
        return (
          <React.Fragment key={idx}>
            <p
              className="-translate-x-full absolute font-normal leading-normal left-[124px] text-[#72705f] text-[18px] text-right w-[100px]"
              style={{ fontFamily: NAVYA_FONTS.ibarra, top: `${topBase + 2}px` }}
            >
              {item.time}
            </p>
            <div
              className="absolute left-[135px] size-[12px]"
              style={{ top: `${topBase + 10}px` }}
            >
              <img
                alt=""
                className="absolute block inset-0 max-w-none size-full"
                src={
                  idx === 0
                    ? "/templates/navya/rundown-dot-active.svg"
                    : "/templates/navya/rundown-dot.svg"
                }
              />
            </div>
            <p
              className="absolute font-bold leading-normal left-[164px] text-[#72705f] text-[18px] w-[210px] text-left"
              style={{ fontFamily: NAVYA_FONTS.ibarra, top: `${topBase}px` }}
            >
              {item.title}
            </p>
            <p
              className="absolute font-normal italic leading-normal left-[164px] text-[14px] text-[rgba(114,112,95,0.8)] w-[210px] text-left"
              style={{
                fontFamily: NAVYA_FONTS.ibarra,
                top: `${topBase + 24}px`,
              }}
            >
              {item.desc}
            </p>
          </React.Fragment>
        );
      })}
    </div>
  );
};

CraftNavyaRundownSection.craft = {
  displayName: "Navya Rundown",
  rules: { canDrag: () => true, canDrop: () => true },
};

// 15.8 Navya Location Section (165:2192 - 390 x 680)
export const CraftNavyaLocationSection: UserComponent<any> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.location || props;
  const title = data.title ?? props.title ?? "Location";
  const venueName =
    data.venueName ?? props.venueName ?? "Ballroom Hotel Grand Dafam Q";
  const address =
    data.address ?? props.address ?? "Jln. Lorem ipsum is a placeholder";
  const tagline =
    data.tagline ??
    props.tagline ??
    "Holy Matrimony and Reception are held at the same venue";

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-location"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`relative h-[680px] w-full max-w-[390px] mx-auto overflow-hidden cursor-pointer transition-all ${
        selected
          ? "ring-2 ring-[#72705f] ring-offset-2 ring-offset-[#fbf9f2]"
          : "hover:outline hover:outline-dashed hover:outline-[#72705f]/60"
      }`}
    >
      <img
        alt=""
        className="absolute inset-0 max-w-none object-cover pointer-events-none size-full"
        src="/templates/navya/bg-section.png"
      />
      <p
        className="-translate-x-1/2 absolute font-medium leading-normal left-[195px] not-italic text-[#72705f] text-[42px] text-center top-[56px] w-[390px]"
        style={{ fontFamily: NAVYA_FONTS.inter }}
      >
        {title}
      </p>
      <div className="absolute h-[240px] left-[24px] top-[132px] w-[342px]">
        <div className="absolute inset-[-3.33%_-3.51%_-6.67%_-3.51%]">
          <img
            alt=""
            className="block max-w-none size-full"
            src="/templates/navya/map-placeholder.svg"
          />
        </div>
      </div>
      <p
        className="-translate-x-1/2 absolute font-bold leading-normal left-[195px] text-[#72705f] text-[19px] text-center top-[398px] w-[390px]"
        style={{ fontFamily: NAVYA_FONTS.ibarra }}
      >
        {venueName}
      </p>
      <p
        className="-translate-x-1/2 absolute font-normal italic leading-normal left-[195px] text-[#72705f] text-[15px] text-center top-[430px] w-[390px]"
        style={{ fontFamily: NAVYA_FONTS.ibarra }}
      >
        {address}
      </p>
      <p
        className="-translate-x-1/2 absolute font-normal italic leading-normal left-[195px] text-[14px] text-[rgba(114,112,95,0.8)] text-center top-[466px] w-[270px]"
        style={{ fontFamily: NAVYA_FONTS.ibarra }}
      >
        {tagline}
      </p>
      <div className="absolute bg-[rgba(255,255,255,0.7)] border border-[rgba(114,112,95,0.4)] border-solid h-[40px] left-[100px] rounded-[20px] top-[520px] w-[190px]">
        <p
          className="-translate-x-1/2 absolute font-normal leading-normal left-[94px] text-[#72705f] text-[15px] text-center top-[10px] w-[190px]"
          style={{ fontFamily: NAVYA_FONTS.ibarra }}
        >
          Open Google Maps
        </p>
      </div>
      <div className="absolute aspect-[89.58999633789062/371.1700134277344] flex items-center justify-center left-[352.37px] right-0 top-[470px] pointer-events-none">
        <div className="relative size-full navya-stem-left">
          <img
            alt=""
            className="absolute left-0 max-w-none size-full top-0"
            src="/templates/navya/flowers-navya-4.png"
          />
        </div>
      </div>
    </div>
  );
};

CraftNavyaLocationSection.craft = {
  displayName: "Navya Location",
  rules: { canDrag: () => true, canDrop: () => true },
};

// 15.9 Navya Gallery Section (165:2216 - 390 x 1080)
export const CraftNavyaGallerySection: UserComponent<any> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.gallery || props;
  const title = data.title ?? props.title ?? "Snapshot of Love";
  const tagline =
    data.tagline ?? props.tagline ?? "Moments we cherish together";
  const imgs: string[] = Array.isArray(data.images) ? data.images : [];

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-gallery"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`relative h-[1080px] w-full max-w-[390px] mx-auto overflow-hidden cursor-pointer transition-all ${
        selected
          ? "ring-2 ring-[#72705f] ring-offset-2 ring-offset-[#fbf9f2]"
          : "hover:outline hover:outline-dashed hover:outline-[#72705f]/60"
      }`}
    >
      <img
        alt=""
        className="absolute inset-0 max-w-none object-cover pointer-events-none size-full"
        src="/templates/navya/bg-section.png"
      />
      <p
        className="-translate-x-1/2 absolute font-medium leading-normal left-[195px] not-italic text-[#72705f] text-[38px] text-center top-[56px] w-[390px]"
        style={{ fontFamily: NAVYA_FONTS.inter }}
      >
        {title}
      </p>
      <p
        className="-translate-x-1/2 absolute font-normal italic leading-normal left-[195px] text-[#72705f] text-[15px] text-center top-[110px] w-[390px]"
        style={{ fontFamily: NAVYA_FONTS.ibarra }}
      >
        {tagline}
      </p>

      <div className="absolute border-3 border-solid border-white h-[230px] left-[24px] rounded-[16px] shadow-[0px_4px_12px_0px_rgba(77,71,51,0.16)] top-[160px] w-[165px]">
        <img
          alt=""
          className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[16px] size-full"
          src={imgs[0] || "/templates/navya/profil-navya.png"}
        />
      </div>
      <div className="absolute border-3 border-solid border-white h-[230px] left-[201px] rounded-[16px] shadow-[0px_4px_12px_0px_rgba(77,71,51,0.16)] top-[184px] w-[165px]">
        <img
          alt=""
          className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[16px] size-full"
          src={imgs[1] || "/templates/navya/profil-arien.png"}
        />
      </div>
      <div className="absolute border-3 border-solid border-white h-[240px] left-[24px] rounded-[16px] shadow-[0px_4px_12px_0px_rgba(77,71,51,0.16)] top-[430px] w-[342px]">
        <img
          alt=""
          className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[16px] size-full"
          src={imgs[2] || "/templates/navya/foto-3.png"}
        />
      </div>
      <div className="absolute border-3 border-solid border-white h-[210px] left-[24px] overflow-hidden rounded-[16px] shadow-[0px_4px_12px_0px_rgba(77,71,51,0.16)] top-[694px] w-[342px]">
        <img
          alt=""
          className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[16px] size-full"
          src={imgs[3] || "/templates/navya/profil-navya.png"}
        />
        <div className="absolute bg-[rgba(0,0,0,0.2)] h-[210px] left-[-3px] top-[-3px] w-[342px]" />
        <div className="absolute left-[140px] size-[56px] top-[74px]">
          <img
            alt=""
            className="absolute block inset-0 max-w-none size-full"
            src="/templates/navya/play-circle.svg"
          />
        </div>
        <div className="absolute h-[22px] left-[162px] top-[91px] w-[18px]">
          <img
            alt=""
            className="absolute block inset-0 max-w-none size-full"
            src="/templates/navya/play-icon.svg"
          />
        </div>
      </div>
      <div className="absolute border-3 border-solid border-white h-[130px] left-[24px] rounded-[12px] shadow-[0px_4px_12px_0px_rgba(77,71,51,0.16)] top-[928px] w-[165px]">
        <img
          alt=""
          className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[12px] size-full"
          src={imgs[4] || "/templates/navya/profil-arien.png"}
        />
      </div>
      <div className="absolute border-3 border-solid border-white h-[130px] left-[201px] rounded-[12px] shadow-[0px_4px_12px_0px_rgba(77,71,51,0.16)] top-[928px] w-[165px]">
        <img
          alt=""
          className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[12px] size-full"
          src={imgs[5] || "/templates/navya/foto-3.png"}
        />
      </div>
    </div>
  );
};

CraftNavyaGallerySection.craft = {
  displayName: "Navya Gallery",
  rules: { canDrag: () => true, canDrop: () => true },
};

// 15.10 Navya RSVP Section (165:2228 - 390 x 600)
export const CraftNavyaRsvpSection: UserComponent<any> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.rsvp || props;
  const title = data.title ?? props.title ?? "RSVP";
  const deadline =
    data.deadline ?? props.deadline ?? "Kindly let us know if you can join us";

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-rsvp"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`relative h-[600px] w-full max-w-[390px] mx-auto overflow-hidden cursor-pointer transition-all ${
        selected
          ? "ring-2 ring-[#72705f] ring-offset-2 ring-offset-[#fbf9f2]"
          : "hover:outline hover:outline-dashed hover:outline-[#72705f]/60"
      }`}
    >
      <img
        alt=""
        className="absolute inset-0 max-w-none object-cover pointer-events-none size-full"
        src="/templates/navya/bg-section.png"
      />
      <p
        className="-translate-x-1/2 absolute font-medium leading-normal left-[195px] not-italic text-[#72705f] text-[46px] text-center top-[56px] w-[390px]"
        style={{ fontFamily: NAVYA_FONTS.inter }}
      >
        {title}
      </p>
      <p
        className="-translate-x-1/2 absolute font-normal italic leading-normal left-[195px] text-[#72705f] text-[15px] text-center top-[122px] w-[390px]"
        style={{ fontFamily: NAVYA_FONTS.ibarra }}
      >
        {deadline}
      </p>
      <div className="absolute bg-[rgba(255,255,255,0.7)] border border-[rgba(114,112,95,0.35)] border-solid h-[44px] left-[24px] rounded-[8px] top-[172px] w-[342px]">
        <p
          className="absolute font-normal leading-normal left-[15px] text-[15px] text-[rgba(114,112,95,0.6)] top-[11px] w-[300px] text-left"
          style={{ fontFamily: NAVYA_FONTS.ibarra }}
        >
          Your name
        </p>
      </div>
      <p
        className="absolute font-normal leading-normal left-[24px] text-[#72705f] text-[15px] top-[238px] w-[342px] text-left"
        style={{ fontFamily: NAVYA_FONTS.ibarra }}
      >
        Will you attend the wedding?
      </p>
      <div className="absolute bg-[#72705f] h-[40px] left-[24px] rounded-[8px] top-[266px] w-[165px]">
        <p
          className="-translate-x-1/2 absolute font-normal leading-normal left-[82.5px] text-[15px] text-center text-white top-[10px] w-[165px]"
          style={{ fontFamily: NAVYA_FONTS.ibarra }}
        >
          Excited to Attend
        </p>
      </div>
      <div className="absolute border border-[rgba(114,112,95,0.5)] border-solid h-[40px] left-[201px] rounded-[8px] top-[266px] w-[165px]">
        <p
          className="-translate-x-1/2 absolute font-normal leading-normal left-[81.5px] text-[#72705f] text-[15px] text-center top-[9px] w-[165px]"
          style={{ fontFamily: NAVYA_FONTS.ibarra }}
        >
          Unable to Attend
        </p>
      </div>
      <p
        className="absolute font-normal leading-normal left-[24px] text-[#72705f] text-[15px] top-[330px] w-[342px] text-left"
        style={{ fontFamily: NAVYA_FONTS.ibarra }}
      >
        Number of guests
      </p>
      <div className="absolute bg-[rgba(255,255,255,0.7)] border border-[rgba(114,112,95,0.35)] border-solid h-[44px] left-[24px] rounded-[8px] top-[358px] w-[342px]">
        <p
          className="-translate-x-1/2 absolute font-medium leading-normal left-[170px] not-italic text-[#72705f] text-[20px] text-center top-[8px] w-[342px] whitespace-pre-wrap"
          style={{ fontFamily: NAVYA_FONTS.inter }}
        >{`−      2      +`}</p>
      </div>
      <div className="absolute bg-[#72705f] h-[46px] left-[24px] rounded-[23px] top-[430px] w-[342px]">
        <p
          className="-translate-x-1/2 absolute font-normal leading-normal left-[171px] text-[17px] text-center text-white top-[12px] w-[342px]"
          style={{ fontFamily: NAVYA_FONTS.ibarra }}
        >
          Send RSVP
        </p>
      </div>
      <p
        className="-translate-x-1/2 absolute font-normal italic leading-normal left-[195px] text-[14px] text-[rgba(114,112,95,0.8)] text-center top-[498px] w-[290px]"
        style={{ fontFamily: NAVYA_FONTS.ibarra }}
      >
        You can also leave a short voice or video message below.
      </p>
    </div>
  );
};

CraftNavyaRsvpSection.craft = {
  displayName: "Navya RSVP",
  rules: { canDrag: () => true, canDrop: () => true },
};

// 15.11 Navya Personal Message / Voice Note Section (165:2244 - 390 x 900)
export const CraftNavyaVoiceNoteSection: UserComponent<any> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.voiceNote || props;
  const title = data.title ?? props.title ?? "Personal Message";
  const desc =
    data.desc ??
    props.desc ??
    "Record a short voice or video message for the couple (maximum 10 seconds).";

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-voice-note"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`relative h-[900px] w-full max-w-[390px] mx-auto overflow-hidden cursor-pointer transition-all ${
        selected
          ? "ring-2 ring-[#72705f] ring-offset-2 ring-offset-[#fbf9f2]"
          : "hover:outline hover:outline-dashed hover:outline-[#72705f]/60"
      }`}
    >
      <img
        alt=""
        className="absolute inset-0 max-w-none object-cover pointer-events-none size-full"
        src="/templates/navya/bg-section.png"
      />
      <p
        className="-translate-x-1/2 absolute font-medium leading-normal left-[195px] not-italic text-[#72705f] text-[36px] text-center top-[56px] w-[390px]"
        style={{ fontFamily: NAVYA_FONTS.inter }}
      >
        {title}
      </p>
      <p
        className="-translate-x-1/2 absolute font-normal italic leading-[1.4] left-[195px] text-[#72705f] text-[15px] text-center top-[112px] w-[290px]"
        style={{ fontFamily: NAVYA_FONTS.ibarra }}
      >
        {desc}
      </p>
      <div className="absolute border border-[rgba(114,112,95,0.6)] border-solid h-[38px] left-[95px] rounded-[19px] top-[184px] w-[200px]">
        <div className="absolute bg-[#72705f] h-[34px] left-px rounded-[17px] top-px w-[98px]" />
        <p
          className="-translate-x-1/2 absolute font-normal leading-normal left-[49px] text-[15px] text-center text-white top-[8px] w-[100px]"
          style={{ fontFamily: NAVYA_FONTS.ibarra }}
        >
          Voice
        </p>
        <p
          className="-translate-x-1/2 absolute font-normal leading-normal left-[149px] text-[#72705f] text-[15px] text-center top-[8px] w-[100px]"
          style={{ fontFamily: NAVYA_FONTS.ibarra }}
        >
          Video
        </p>
      </div>
      <div className="absolute bg-[rgba(255,255,255,0.65)] border border-[rgba(114,112,95,0.3)] border-solid drop-shadow-[0px_4px_6px_rgba(77,71,51,0.16)] h-[440px] left-[24px] rounded-[24px] top-[246px] w-[342px]">
        {NAVYA_WAVE_BARS.map((bar, idx) => (
          <div
            key={idx}
            className={`absolute rounded-[2px] w-[3.5px] ${
              bar.active ? "bg-[#72705f]" : "bg-[rgba(114,112,95,0.28)]"
            }`}
            style={{
              left: bar.left,
              top: bar.top,
              height: bar.height,
            }}
          />
        ))}
        <p
          className="-translate-x-1/2 absolute font-medium leading-normal left-[170px] not-italic text-[#72705f] text-[30px] text-center top-[119px] w-[342px]"
          style={{ fontFamily: NAVYA_FONTS.inter }}
        >
          00:07 / 00:10
        </p>
        <div className="absolute bg-[rgba(114,112,95,0.2)] h-[3px] left-[23px] rounded-[2px] top-[183px] w-[294px]" />
        <div className="absolute bg-[#72705f] h-[3px] left-[23px] rounded-[2px] top-[183px] w-[200px]" />
        <div className="absolute left-[130px] size-[80px] top-[209px]">
          <img
            alt=""
            className="absolute block inset-0 max-w-none size-full"
            src="/templates/navya/btn-rekam.svg"
          />
        </div>
        <p
          className="-translate-x-1/2 absolute font-normal italic leading-normal left-[170px] text-[15px] text-[rgba(114,112,95,0.85)] text-center top-[305px] w-[342px]"
          style={{ fontFamily: NAVYA_FONTS.ibarra }}
        >
          Tap to record or stop
        </p>
        <div className="absolute border border-[rgba(114,112,95,0.4)] border-solid h-[42px] left-[23px] rounded-[21px] top-[355px] w-[140px]">
          <p
            className="-translate-x-1/2 absolute font-normal leading-normal left-[69px] text-[#72705f] text-[15px] text-center top-[11px] w-[140px]"
            style={{ fontFamily: NAVYA_FONTS.ibarra }}
          >
            Re-record
          </p>
        </div>
        <div className="absolute border border-[rgba(114,112,95,0.4)] border-solid h-[42px] left-[177px] rounded-[21px] top-[355px] w-[140px]">
          <p
            className="-translate-x-1/2 absolute font-normal leading-normal left-[69px] text-[#72705f] text-[15px] text-center top-[11px] w-[140px]"
            style={{ fontFamily: NAVYA_FONTS.ibarra }}
          >
            Play
          </p>
        </div>
      </div>
      <p
        className="-translate-x-1/2 absolute font-normal italic leading-normal left-[195px] text-[14px] text-[rgba(114,112,95,0.85)] text-center top-[712px] w-[290px]"
        style={{ fontFamily: NAVYA_FONTS.ibarra }}
      >
        Linked to RSVP: your message is sent together with your attendance
        confirmation.
      </p>
      <div className="absolute bg-[#72705f] h-[46px] left-[24px] rounded-[23px] top-[772px] w-[342px]">
        <p
          className="-translate-x-1/2 absolute font-normal leading-normal left-[171px] text-[17px] text-center text-white top-[12px] w-[342px]"
          style={{ fontFamily: NAVYA_FONTS.ibarra }}
        >
          Send with RSVP
        </p>
      </div>
    </div>
  );
};

CraftNavyaVoiceNoteSection.craft = {
  displayName: "Navya Voice Note",
  rules: { canDrag: () => true, canDrop: () => true },
};

// 15.12 Navya Closing Section (165:2302 - 390 x 660)
export const CraftNavyaClosingSection: UserComponent<any> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.closing || props;
  const message =
    data.message ??
    props.message ??
    "It will be a joy for us if you are still willing to be present on this happy day. Thank you for all the words, prayers and attention given. See you on our special day!";
  const title = data.title ?? props.title ?? "With love and gratitude,";
  const coupleName =
    data.coupleName ?? props.coupleName ?? "Navya & Arien";
  const contactPerson =
    data.contactPerson ??
    props.contactPerson ??
    "For more information: [Organizer contact]";

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-closing"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`relative h-[660px] w-full max-w-[390px] mx-auto overflow-hidden cursor-pointer transition-all ${
        selected
          ? "ring-2 ring-[#72705f] ring-offset-2 ring-offset-[#fbf9f2]"
          : "hover:outline hover:outline-dashed hover:outline-[#72705f]/60"
      }`}
    >
      <img
        alt=""
        className="absolute inset-0 max-w-none object-cover pointer-events-none size-full"
        src="/templates/navya/bg-section.png"
      />
      <p
        className="-translate-x-1/2 absolute font-normal leading-[1.5] left-[195px] text-[#72705f] text-[15px] text-center top-[70px] w-[300px]"
        style={{ fontFamily: NAVYA_FONTS.ibarra }}
      >
        {message}
      </p>
      <p
        className="-translate-x-1/2 absolute font-normal italic leading-normal left-[195px] text-[#72705f] text-[15px] text-center top-[196px] w-[390px]"
        style={{ fontFamily: NAVYA_FONTS.ibarra }}
      >
        {title}
      </p>
      <p
        className="-translate-x-1/2 absolute font-medium leading-normal left-[195px] not-italic text-[#72705f] text-[42px] text-center top-[222px] w-[390px]"
        style={{ fontFamily: NAVYA_FONTS.inter }}
      >
        {coupleName}
      </p>
      <p
        className="-translate-x-1/2 absolute font-normal leading-normal left-[195px] text-[13px] text-[rgba(114,112,95,0.85)] text-center top-[296px] w-[390px]"
        style={{ fontFamily: NAVYA_FONTS.ibarra }}
      >
        {contactPerson}
      </p>

      <div className="absolute bottom-0 h-[201.493px] left-0 w-[390px] pointer-events-none">
        <div className="absolute inset-0 overflow-hidden">
          <img
            alt=""
            className="absolute left-0 max-w-none size-full top-0"
            src="/templates/navya/bunga-dasar-watercolor.png"
          />
        </div>
      </div>
      <div className="absolute aspect-[94.05000305175781/186.97999572753906] bottom-[0.02px] left-0 right-[295.95px] pointer-events-none">
        <div className="absolute inset-0 overflow-hidden navya-sway-left">
          <img
            alt=""
            className="absolute left-0 max-w-none size-full top-0"
            src="/templates/navya/bunga-bawah-kiri.png"
          />
        </div>
      </div>
      <div className="absolute aspect-[94.05000305175781/186.97999572753906] bottom-[0.02px] flex items-center justify-center left-[201.95px] right-[94px] pointer-events-none">
        <div className="relative size-full navya-sway-right">
          <img
            alt=""
            className="absolute left-0 max-w-none size-full top-0"
            src="/templates/navya/bunga-bawah-kiri.png"
          />
        </div>
      </div>
      <div className="absolute aspect-[68.69000244140625/107.97000122070312] bottom-[0.03px] left-[70px] right-[251.31px] pointer-events-none">
        <div className="absolute inset-0 overflow-hidden navya-sway-left">
          <img
            alt=""
            className="absolute left-0 max-w-none size-full top-0"
            src="/templates/navya/bunga-kecil-kiri.png"
          />
        </div>
      </div>
      <div className="absolute aspect-[68.69000244140625/107.97000122070312] bottom-[0.03px] flex items-center justify-center left-[182.31px] right-[139px] pointer-events-none">
        <div className="relative size-full navya-sway-right">
          <img
            alt=""
            className="absolute left-0 max-w-none size-full top-0"
            src="/templates/navya/bunga-kecil-kiri.png"
          />
        </div>
      </div>
    </div>
  );
};

CraftNavyaClosingSection.craft = {
  displayName: "Navya Closing",
  rules: { canDrag: () => true, canDrop: () => true },
};

// ============================================================================
// VINA (FADLI & VINA - MEDIUM TEMPLATE) CRAFT COMPONENTS
// ============================================================================
import {
  VinaMotionStyles,
  VINA_FONTS,
} from "@/app/(partner)/templates/components/VinaInvitation";

export const CraftVinaContainer: UserComponent<{
  children?: React.ReactNode;
}> = ({ children }) => {
  const {
    connectors: { connect },
  } = useNode();

  return (
    <div
      ref={(dom) => {
        if (dom) connect(dom);
      }}
      className="min-h-full w-full bg-[#fbf7f0] text-[#4a3d2f] flex flex-col select-none relative overflow-hidden"
      style={{ fontFamily: VINA_FONTS.poppins }}
    >
      <VinaMotionStyles />
      {children}
    </div>
  );
};

CraftVinaContainer.craft = {
  displayName: "Vina Canvas",
  rules: {
    canDrag: () => false,
  },
};

// 16.1 Vina Cover Section (31:3 - 440 x 900)
export const CraftVinaCoverSection: UserComponent<any> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.cover || props;
  const theWeddingOf =
    data.theWeddingOf ?? props.theWeddingOf ?? "The wedding of";
  const coupleTitleRaw = data.coupleTitle ?? props.coupleTitle;
  const splitNames =
    typeof coupleTitleRaw === "string" && coupleTitleRaw.includes("&")
      ? coupleTitleRaw.split("&").map((s) => s.trim())
      : null;
  const groomName = splitNames ? splitNames[0] : (data.groomName ?? props.groomName ?? "Fadli");
  const brideName = splitNames ? (splitNames[1] ?? "") : (data.brideName ?? props.brideName ?? "Vina");
  const eventDate =
    data.eventDate ?? props.eventDate ?? "Sabtu, 14 Agustus 2027";
  const inviteeBadge =
    data.inviteeBadge ??
    props.inviteeBadge ??
    "Kepada Yth. Bapak/Ibu/Saudara/i";
  const inviteeName = data.inviteeName ?? props.inviteeName ?? "Tamu Undangan";
  const openButtonText =
    data.openButtonText ?? props.openButtonText ?? "Buka undangan";

  const initials = `${String(groomName).charAt(0).toUpperCase()}&${String(
    brideName
  )
    .charAt(0)
    .toUpperCase()}`;

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-cover"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`bg-[#fbf7f0] relative w-full max-w-[440px] mx-auto h-[900px] overflow-hidden cursor-pointer transition-all ${
        selected
          ? "ring-2 ring-[#6b5a45] ring-offset-2 ring-offset-[#fbf7f0]"
          : "hover:outline hover:outline-dashed hover:outline-[#6b5a45]/60"
      }`}
    >
      <div className="absolute bg-[#fbf7f0] h-[900px] left-0 top-0 w-1/2 max-w-[220px]" />
      <div className="absolute bg-[#fbf7f0] h-[900px] left-1/2 top-0 w-1/2 max-w-[220px]" />
      <div className="absolute flex flex-col gap-[8px] h-[900px] items-center justify-center left-0 overflow-clip top-0 w-full">
        <div className="border border-[#cdb08a] border-solid flex flex-col items-center overflow-clip p-[9px] relative rounded-tl-[115px] rounded-tr-[115px] shrink-0 vina-arch-glow">
          <div className="bg-[#f2eadd] flex flex-col h-[272px] items-center justify-center overflow-clip relative rounded-tl-[106px] rounded-tr-[106px] shrink-0 w-[212px]">
            <div className="border border-[#cdb08a] border-solid flex flex-col items-center justify-center overflow-clip relative rounded-[99px] shrink-0 size-[132px] vina-seal-float">
              <p
                className="leading-[normal] not-italic relative shrink-0 text-[#cdb08a] text-[44px] text-center whitespace-nowrap"
                style={{ fontFamily: VINA_FONTS.pinyon }}
              >
                {initials}
              </p>
            </div>
          </div>
        </div>
        <div className="h-[14px] relative shrink-0 w-[10px]" />
        <p
          className="leading-[normal] min-w-full not-italic relative shrink-0 text-[#cdb08a] text-[11px] text-center tracking-[4.4px] uppercase"
          style={{ fontFamily: VINA_FONTS.poppins }}
        >
          {theWeddingOf}
        </p>
        <div
          className="flex gap-[10px] items-center leading-[normal] not-italic overflow-clip relative shrink-0 text-[52px] text-center whitespace-nowrap"
          style={{ fontFamily: VINA_FONTS.pinyon }}
        >
          <p className="relative shrink-0 text-[#6b5a45]">{groomName}</p>
          <p className="relative shrink-0 text-[#cdb08a]">&amp;</p>
          <p className="relative shrink-0 text-[#6b5a45]">{brideName}</p>
        </div>
        <p
          className="font-normal italic leading-[normal] min-w-full relative shrink-0 text-[#4a3d2f] text-[18px] text-center"
          style={{ fontFamily: VINA_FONTS.cormorant }}
        >
          {eventDate}
        </p>
        <div className="bg-[#cdb08a] h-px relative shrink-0 w-[56px]" />
        <p
          className="leading-[normal] min-w-full not-italic relative shrink-0 text-[#4a3d2f] text-[12px] text-center"
          style={{ fontFamily: VINA_FONTS.poppins }}
        >
          {inviteeBadge}
        </p>
        <p
          className="font-semibold leading-[normal] min-w-full relative shrink-0 text-[#4a3d2f] text-[24px] text-center"
          style={{ fontFamily: VINA_FONTS.cormorant }}
        >
          {inviteeName}
        </p>
        <div className="h-[14px] relative shrink-0 w-[10px]" />
        <div className="bg-[#6b5a45] flex items-center overflow-clip px-[28px] py-[13px] relative rounded-[99px] shrink-0">
          <p
            className="leading-[normal] not-italic relative shrink-0 text-[#fbf7f0] text-[14px] text-center whitespace-nowrap"
            style={{ fontFamily: VINA_FONTS.poppins, fontWeight: 500 }}
          >
            {openButtonText}
          </p>
        </div>
      </div>
    </div>
  );
};

CraftVinaCoverSection.craft = {
  displayName: "Vina Cover",
  rules: { canDrag: () => true, canDrop: () => true },
};

// 16.2 Vina Greeting / Opening Section (31:46 - 440 x 553)
export const CraftVinaOpeningSection: UserComponent<any> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.opening || props;
  const quoteText =
    data.quoteText ??
    props.quoteText ??
    "“Dan di antara tanda-tanda kebesaran-Nya ialah Dia menciptakan pasangan-pasangan untukmu dari jenismu sendiri.”";
  const quoteSource = data.quoteSource ?? props.quoteSource ?? "QS. Ar-Rum: 21";
  const bismillah =
    data.bismillah ??
    props.bismillah ??
    "بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيم";
  const salamTitle =
    data.salamTitle ??
    props.salamTitle ??
    "Assalamu’alaikum Warahmatullahi Wabarakatuh";
  const inviteeName = data.inviteeName ?? props.inviteeName ?? "Tamu Undangan";
  const salamBody =
    data.salamBody ??
    props.salamBody ??
    "Dengan memohon rahmat dan rida Allah SWT, kami bermaksud mengundang Anda untuk menghadiri acara pernikahan kami.";

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-opening"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`bg-[#fbf7f0] flex flex-col gap-[14px] items-center overflow-clip px-[28px] py-[72px] relative w-full max-w-[440px] mx-auto cursor-pointer transition-all ${
        selected
          ? "ring-2 ring-[#6b5a45] ring-offset-2 ring-offset-[#fbf7f0]"
          : "hover:outline hover:outline-dashed hover:outline-[#6b5a45]/60"
      }`}
    >
      <p
        className="font-normal italic leading-[28px] min-w-full relative shrink-0 text-[#4a3d2f] text-[18px] text-center"
        style={{ fontFamily: VINA_FONTS.cormorant }}
      >
        {quoteText}
      </p>
      <p
        className="leading-[normal] min-w-full not-italic relative shrink-0 text-[#cdb08a] text-[11px] text-center tracking-[1px]"
        style={{ fontFamily: VINA_FONTS.poppins }}
      >
        {quoteSource}
      </p>
      <div className="bg-[#cdb08a] h-px relative shrink-0 w-[56px]" />
      <p
        className="font-normal leading-[normal] min-w-full relative shrink-0 text-[#6b5a45] text-[28px] text-center"
        style={{ fontFamily: VINA_FONTS.cormorant }}
        dir="auto"
      >
        {bismillah}
      </p>
      <p
        className="font-semibold leading-[28px] min-w-full relative shrink-0 text-[#4a3d2f] text-[22px] text-center"
        style={{ fontFamily: VINA_FONTS.cormorant }}
      >
        {salamTitle}
      </p>
      <p
        className="leading-[normal] min-w-full not-italic relative shrink-0 text-[#4a3d2f] text-[12px] text-center"
        style={{ fontFamily: VINA_FONTS.poppins }}
      >
        Kepada Yth. Bapak/Ibu/Saudara/i
      </p>
      <p
        className="font-semibold leading-[normal] min-w-full relative shrink-0 text-[#4a3d2f] text-[24px] text-center"
        style={{ fontFamily: VINA_FONTS.cormorant }}
      >
        {inviteeName}
      </p>
      <p
        className="leading-[24px] min-w-full not-italic relative shrink-0 text-[#4a3d2f] text-[14px] text-center"
        style={{ fontFamily: VINA_FONTS.poppins }}
      >
        {salamBody}
      </p>
    </div>
  );
};

CraftVinaOpeningSection.craft = {
  displayName: "Vina Opening",
  rules: { canDrag: () => true, canDrop: () => true },
};

// 16.3 Vina Event Introduction / Couple Section (31:55 - 440 x 663)
export const CraftVinaCoupleSection: UserComponent<any> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.couple || props;
  const title = data.title ?? props.title ?? "Dua Hati, Satu Langkah";
  const introText =
    data.introText ??
    props.introText ??
    "Setelah bertahun-tahun saling menguatkan, kami memutuskan melangkah ke jenjang pernikahan. Hadirlah di hari bahagia kami dan sertakan doa terbaik Anda.";
  const groomShortName = data.groomShortName ?? props.groomShortName ?? "Fadli";
  const groomFullName =
    data.groomFullName ?? props.groomFullName ?? "Muhammad Fadli, S.Kom.";
  const groomParents =
    data.groomParents ??
    props.groomParents ??
    "Putra pertama Bapak H. Ahmad Syarif & Ibu Hj. Nurlaila";
  const brideShortName = data.brideShortName ?? props.brideShortName ?? "Vina";
  const brideFullName =
    data.brideFullName ?? props.brideFullName ?? "Vina Aulia Rahma, S.Psi.";
  const brideParents =
    data.brideParents ??
    props.brideParents ??
    "Putri kedua Bapak Budi Santoso & Ibu Rina Marlina";

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-bride-groom"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`bg-[#f2eadd] flex flex-col gap-[14px] items-center overflow-clip px-[28px] py-[72px] relative w-full max-w-[440px] mx-auto cursor-pointer transition-all ${
        selected
          ? "ring-2 ring-[#6b5a45] ring-offset-2 ring-offset-[#f2eadd]"
          : "hover:outline hover:outline-dashed hover:outline-[#6b5a45]/60"
      }`}
    >
      <p
        className="leading-[normal] not-italic relative shrink-0 text-[#6b5a45] text-[44px] text-center w-full"
        style={{ fontFamily: VINA_FONTS.pinyon }}
      >
        {title}
      </p>
      <p
        className="leading-[24px] not-italic relative shrink-0 text-[#4a3d2f] text-[14px] text-center w-full"
        style={{ fontFamily: VINA_FONTS.poppins }}
      >
        {introText}
      </p>
      <div className="bg-[#fffdf9] border border-[#cdb08a] border-solid flex flex-col gap-[6px] items-center overflow-clip px-[22px] py-[26px] relative rounded-[14px] shrink-0 w-full">
        <p
          className="leading-[normal] min-w-full not-italic relative shrink-0 text-[#6b5a45] text-[44px] text-center"
          style={{ fontFamily: VINA_FONTS.pinyon }}
        >
          {groomShortName}
        </p>
        <p
          className="font-semibold leading-[normal] min-w-full relative shrink-0 text-[#4a3d2f] text-[20px] text-center"
          style={{ fontFamily: VINA_FONTS.cormorant }}
        >
          {groomFullName}
        </p>
        <p
          className="leading-[normal] min-w-full not-italic relative shrink-0 text-[#4a3d2f] text-[12px] text-center"
          style={{ fontFamily: VINA_FONTS.poppins }}
        >
          {groomParents}
        </p>
        <div className="bg-[#cdb08a] h-px relative shrink-0 w-[56px]" />
        <p
          className="leading-[normal] min-w-full not-italic relative shrink-0 text-[#6b5a45] text-[44px] text-center"
          style={{ fontFamily: VINA_FONTS.pinyon }}
        >
          {brideShortName}
        </p>
        <p
          className="font-semibold leading-[normal] min-w-full relative shrink-0 text-[#4a3d2f] text-[20px] text-center"
          style={{ fontFamily: VINA_FONTS.cormorant }}
        >
          {brideFullName}
        </p>
        <p
          className="leading-[normal] min-w-full not-italic relative shrink-0 text-[#4a3d2f] text-[12px] text-center"
          style={{ fontFamily: VINA_FONTS.poppins }}
        >
          {brideParents}
        </p>
      </div>
    </div>
  );
};

CraftVinaCoupleSection.craft = {
  displayName: "Vina Couple",
  rules: { canDrag: () => true, canDrop: () => true },
};

// 16.4 Vina Event Details Section (31:66 - 440 x 630)
export const CraftVinaEventDetailsSection: UserComponent<any> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.eventDetails || props;
  const title = data.title ?? props.title ?? "Save the Date";
  const eventDate =
    data.eventDate ?? props.eventDate ?? "Sabtu, 14 Agustus 2027";
  const akadTitle = data.akadTitle ?? props.akadTitle ?? "Akad Nikah";
  const akadTime = data.akadTime ?? props.akadTime ?? "09:00 – 10:00 WIB";
  const akadVenue =
    data.akadVenue ?? props.akadVenue ?? "Masjid Raya Al-Falah";
  const akadAddress =
    data.akadAddress ??
    props.akadAddress ??
    "Jl. Merdeka No. 12, Kota Bandung";
  const resepsiTitle = data.resepsiTitle ?? props.resepsiTitle ?? "Resepsi";
  const resepsiTime =
    data.resepsiTime ?? props.resepsiTime ?? "11:00 – 14:00 WIB";
  const resepsiVenue =
    data.resepsiVenue ?? props.resepsiVenue ?? "Gedung Serbaguna Sabuga";
  const resepsiAddress =
    data.resepsiAddress ??
    props.resepsiAddress ??
    "Jl. Tamansari No. 73, Kota Bandung";

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-event-details"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`bg-[#fbf7f0] flex flex-col gap-[14px] items-center overflow-clip px-[28px] py-[72px] relative w-full max-w-[440px] mx-auto cursor-pointer transition-all ${
        selected
          ? "ring-2 ring-[#6b5a45] ring-offset-2 ring-offset-[#fbf7f0]"
          : "hover:outline hover:outline-dashed hover:outline-[#6b5a45]/60"
      }`}
    >
      <p
        className="leading-[normal] min-w-full not-italic relative shrink-0 text-[#6b5a45] text-[44px] text-center"
        style={{ fontFamily: VINA_FONTS.pinyon }}
      >
        {title}
      </p>
      <p
        className="leading-[24px] min-w-full not-italic relative shrink-0 text-[#4a3d2f] text-[14px] text-center"
        style={{ fontFamily: VINA_FONTS.poppins }}
      >
        {eventDate}
      </p>
      <div className="bg-[#fffdf9] border border-[#cdb08a] border-solid flex flex-col gap-[4px] items-start leading-[normal] overflow-clip px-[22px] py-[24px] relative rounded-[14px] shrink-0 w-full">
        <p
          className="font-semibold relative shrink-0 text-[#4a3d2f] text-[26px] w-full"
          style={{ fontFamily: VINA_FONTS.cormorant }}
        >
          {akadTitle}
        </p>
        <p
          className="not-italic relative shrink-0 text-[#6b5a45] text-[13px] w-full"
          style={{ fontFamily: VINA_FONTS.poppins, fontWeight: 500 }}
        >
          {akadTime}
        </p>
        <p
          className="not-italic relative shrink-0 text-[#4a3d2f] text-[13px] w-full"
          style={{ fontFamily: VINA_FONTS.poppins }}
        >
          {akadVenue}
        </p>
        <p
          className="not-italic relative shrink-0 text-[#4a3d2f] text-[12px] w-full"
          style={{ fontFamily: VINA_FONTS.poppins }}
        >
          {akadAddress}
        </p>
      </div>
      <div className="bg-[#fffdf9] border border-[#cdb08a] border-solid flex flex-col gap-[4px] items-start leading-[normal] overflow-clip px-[22px] py-[24px] relative rounded-[14px] shrink-0 w-full">
        <p
          className="font-semibold relative shrink-0 text-[#4a3d2f] text-[26px] w-full"
          style={{ fontFamily: VINA_FONTS.cormorant }}
        >
          {resepsiTitle}
        </p>
        <p
          className="not-italic relative shrink-0 text-[#6b5a45] text-[13px] w-full"
          style={{ fontFamily: VINA_FONTS.poppins, fontWeight: 500 }}
        >
          {resepsiTime}
        </p>
        <p
          className="not-italic relative shrink-0 text-[#4a3d2f] text-[13px] w-full"
          style={{ fontFamily: VINA_FONTS.poppins }}
        >
          {resepsiVenue}
        </p>
        <p
          className="not-italic relative shrink-0 text-[#4a3d2f] text-[12px] w-full"
          style={{ fontFamily: VINA_FONTS.poppins }}
        >
          {resepsiAddress}
        </p>
      </div>
      <div className="border border-[#cdb08a] border-solid flex items-center overflow-clip px-[28px] py-[13px] relative rounded-[99px] shrink-0">
        <p
          className="leading-[normal] not-italic relative shrink-0 text-[#6b5a45] text-[14px] text-center whitespace-nowrap"
          style={{ fontFamily: VINA_FONTS.poppins, fontWeight: 500 }}
        >
          Simpan di kalender
        </p>
      </div>
    </div>
  );
};

CraftVinaEventDetailsSection.craft = {
  displayName: "Vina Event Details",
  rules: { canDrag: () => true, canDrop: () => true },
};

// 16.5 Vina Event Agenda / Rundown Section (31:81 - 440 x 499)
export const CraftVinaRundownSection: UserComponent<any> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.rundown || props;
  const title = data.title ?? props.title ?? "Susunan Acara";

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-rundown"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`bg-[#f2eadd] flex flex-col gap-[14px] items-center leading-[normal] not-italic overflow-clip px-[28px] py-[72px] relative w-full max-w-[440px] mx-auto cursor-pointer transition-all ${
        selected
          ? "ring-2 ring-[#6b5a45] ring-offset-2 ring-offset-[#f2eadd]"
          : "hover:outline hover:outline-dashed hover:outline-[#6b5a45]/60"
      }`}
    >
      <p
        className="relative shrink-0 text-[#6b5a45] text-[44px] text-center w-full"
        style={{ fontFamily: VINA_FONTS.pinyon }}
      >
        {title}
      </p>
      {[
        { time: "08:30", label: "Tamu dan keluarga tiba" },
        { time: "09:00", label: "Akad nikah" },
        { time: "11:00", label: "Resepsi dibuka" },
        { time: "12:00", label: "Makan siang bersama" },
        { time: "14:00", label: "Acara selesai" },
      ].map((item) => (
        <div
          key={item.time}
          className="bg-[#fffdf9] border border-[#cdb08a] border-solid flex gap-[16px] items-center overflow-clip px-[22px] py-[12px] relative rounded-[10px] shrink-0 text-[13px] w-full"
        >
          <p
            className="relative shrink-0 text-[#6b5a45] text-center whitespace-nowrap"
            style={{ fontFamily: VINA_FONTS.poppins, fontWeight: 500 }}
          >
            {item.time}
          </p>
          <p
            className="flex-1 min-w-px relative text-[#4a3d2f]"
            style={{ fontFamily: VINA_FONTS.poppins }}
          >
            {item.label}
          </p>
        </div>
      ))}
    </div>
  );
};

CraftVinaRundownSection.craft = {
  displayName: "Vina Rundown",
  rules: { canDrag: () => true, canDrop: () => true },
};

// 16.6 Vina Location / Map Section (31:98 - 440 x 526)
export const CraftVinaLocationSection: UserComponent<any> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.location || props;
  const title = data.title ?? props.title ?? "Lokasi";
  const address =
    data.address ??
    props.address ??
    "Gedung Serbaguna Sabuga, Jl. Tamansari No. 73, Kota Bandung";
  const buttonText =
    data.buttonText ?? props.buttonText ?? "Buka Google Maps";

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-location"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`bg-[#fbf7f0] flex flex-col gap-[14px] items-center overflow-clip px-[28px] py-[72px] relative w-full max-w-[440px] mx-auto cursor-pointer transition-all ${
        selected
          ? "ring-2 ring-[#6b5a45] ring-offset-2 ring-offset-[#fbf7f0]"
          : "hover:outline hover:outline-dashed hover:outline-[#6b5a45]/60"
      }`}
    >
      <p
        className="leading-[normal] min-w-full not-italic relative shrink-0 text-[#6b5a45] text-[44px] text-center"
        style={{ fontFamily: VINA_FONTS.pinyon }}
      >
        {title}
      </p>
      <p
        className="leading-[24px] min-w-full not-italic relative shrink-0 text-[#4a3d2f] text-[14px] text-center"
        style={{ fontFamily: VINA_FONTS.poppins }}
      >
        {address}
      </p>
      <div className="bg-[#f2eadd] border border-[#cdb08a] border-solid flex flex-col items-center justify-center min-h-[190px] overflow-clip relative rounded-[14px] shrink-0 w-full">
        <p
          className="font-semibold leading-[normal] relative shrink-0 text-[#6b5a45] text-[20px] text-center w-full"
          style={{ fontFamily: VINA_FONTS.cormorant }}
        >
          Peta lokasi
        </p>
      </div>
      <div className="bg-[#6b5a45] flex items-center overflow-clip px-[28px] py-[13px] relative rounded-[99px] shrink-0">
        <p
          className="leading-[normal] not-italic relative shrink-0 text-[#fbf7f0] text-[14px] text-center whitespace-nowrap"
          style={{ fontFamily: VINA_FONTS.poppins, fontWeight: 500 }}
        >
          {buttonText}
        </p>
      </div>
    </div>
  );
};

CraftVinaLocationSection.craft = {
  displayName: "Vina Location",
  rules: { canDrag: () => true, canDrop: () => true },
};

// 16.7 Vina Gallery Section (31:105 - 440 x 763)
export const CraftVinaGallerySection: UserComponent<any> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.gallery || props;
  const title = data.title ?? props.title ?? "Galeri";
  const subtitle =
    data.subtitle ??
    props.subtitle ??
    "Potret perjalanan kami, dari 2021 sampai hari ini.";
  const imgs: string[] = Array.isArray(data.images) ? data.images : [];

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  const placeholders = ["F", "&", "V", "♡"];

  return (
    <div
      id="section-gallery"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`bg-[#f2eadd] flex flex-col gap-[14px] items-center overflow-clip px-[28px] py-[72px] relative w-full max-w-[440px] mx-auto cursor-pointer transition-all ${
        selected
          ? "ring-2 ring-[#6b5a45] ring-offset-2 ring-offset-[#f2eadd]"
          : "hover:outline hover:outline-dashed hover:outline-[#6b5a45]/60"
      }`}
    >
      <p
        className="leading-[normal] not-italic relative shrink-0 text-[#6b5a45] text-[44px] text-center w-full"
        style={{ fontFamily: VINA_FONTS.pinyon }}
      >
        {title}
      </p>
      <p
        className="leading-[24px] not-italic relative shrink-0 text-[#4a3d2f] text-[14px] text-center w-full"
        style={{ fontFamily: VINA_FONTS.poppins }}
      >
        {subtitle}
      </p>
      <div className="grid grid-cols-2 gap-[10px] w-full">
        {Array.from({ length: Math.max(4, imgs.length) }).map((_, idx) => {
          const src = imgs[idx];
          return (
            <div
              key={idx}
              className="bg-[#fffdf9] border border-[#cdb08a] border-solid flex flex-col h-[249px] items-center justify-center overflow-clip relative rounded-[12px]"
            >
              {src ? (
                <img
                  alt={`Galeri ${idx + 1}`}
                  src={src}
                  className="absolute inset-0 w-full h-full object-cover pointer-events-none"
                />
              ) : (
                <p
                  className="leading-[normal] not-italic relative shrink-0 text-[#cdb08a] text-[34px] text-center w-full"
                  style={{ fontFamily: VINA_FONTS.pinyon }}
                >
                  {placeholders[idx % placeholders.length]}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

CraftVinaGallerySection.craft = {
  displayName: "Vina Gallery",
  rules: { canDrag: () => true, canDrop: () => true },
};

// 16.8 Vina RSVP Section (31:118 - 440 x 576)
export const CraftVinaRSVPSection: UserComponent<any> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.rsvp || props;
  const title = data.title ?? props.title ?? "Konfirmasi Hadir";
  const subtitle =
    data.subtitle ??
    props.subtitle ??
    "Kabari kami agar persiapan berjalan lancar.";
  const buttonText =
    data.buttonText ?? props.buttonText ?? "Kirim konfirmasi";

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-rsvp"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`bg-[#fbf7f0] flex flex-col gap-[14px] items-center overflow-clip px-[28px] py-[72px] relative w-full max-w-[440px] mx-auto cursor-pointer transition-all ${
        selected
          ? "ring-2 ring-[#6b5a45] ring-offset-2 ring-offset-[#fbf7f0]"
          : "hover:outline hover:outline-dashed hover:outline-[#6b5a45]/60"
      }`}
    >
      <p
        className="leading-[normal] min-w-full not-italic relative shrink-0 text-[#6b5a45] text-[44px] text-center"
        style={{ fontFamily: VINA_FONTS.pinyon }}
      >
        {title}
      </p>
      <p
        className="leading-[24px] min-w-full not-italic relative shrink-0 text-[#4a3d2f] text-[14px] text-center"
        style={{ fontFamily: VINA_FONTS.poppins }}
      >
        {subtitle}
      </p>
      <div className="bg-[#fffdf9] border border-[#cdb08a] border-solid flex items-center overflow-clip px-[13px] py-[11px] relative rounded-[10px] shrink-0 w-full">
        <p
          className="flex-1 leading-[normal] min-w-px not-italic relative text-[#9a8a76] text-[13px]"
          style={{ fontFamily: VINA_FONTS.poppins }}
        >
          Nama
        </p>
      </div>
      <div className="flex gap-[8px] items-center overflow-clip relative shrink-0 w-full">
        <div className="bg-[#6b5a45] border border-[#cdb08a] border-solid flex flex-1 items-center min-w-px overflow-clip py-[11px] relative rounded-[10px]">
          <p
            className="flex-1 leading-[normal] min-w-px not-italic relative text-[#fbf7f0] text-[13px] text-center"
            style={{ fontFamily: VINA_FONTS.poppins }}
          >
            Hadir
          </p>
        </div>
        <div className="bg-[#fffdf9] border border-[#cdb08a] border-solid flex flex-1 items-center min-w-px overflow-clip py-[11px] relative rounded-[10px]">
          <p
            className="flex-1 leading-[normal] min-w-px not-italic relative text-[#4a3d2f] text-[13px] text-center"
            style={{ fontFamily: VINA_FONTS.poppins }}
          >
            Tidak bisa
          </p>
        </div>
        <div className="bg-[#fffdf9] border border-[#cdb08a] border-solid flex flex-1 items-center min-w-px overflow-clip py-[11px] relative rounded-[10px]">
          <p
            className="flex-1 leading-[normal] min-w-px not-italic relative text-[#4a3d2f] text-[13px] text-center"
            style={{ fontFamily: VINA_FONTS.poppins }}
          >
            Belum pasti
          </p>
        </div>
      </div>
      <div className="bg-[#fffdf9] border border-[#cdb08a] border-solid flex items-center overflow-clip px-[13px] py-[11px] relative rounded-[10px] shrink-0 w-full">
        <p
          className="flex-1 leading-[normal] min-w-px not-italic relative text-[#9a8a76] text-[13px]"
          style={{ fontFamily: VINA_FONTS.poppins }}
        >
          Jumlah tamu: 1 orang
        </p>
      </div>
      <div className="bg-[#fffdf9] border border-[#cdb08a] border-solid flex items-start min-h-[90px] overflow-clip px-[13px] py-[11px] relative rounded-[10px] shrink-0 w-full">
        <p
          className="flex-1 leading-[normal] min-w-px not-italic relative text-[#9a8a76] text-[13px]"
          style={{ fontFamily: VINA_FONTS.poppins }}
        >
          Tulis ucapan dan doa untuk kedua mempelai
        </p>
      </div>
      <div className="bg-[#6b5a45] flex items-center overflow-clip px-[28px] py-[13px] relative rounded-[99px] shrink-0">
        <p
          className="leading-[normal] not-italic relative shrink-0 text-[#fbf7f0] text-[14px] text-center whitespace-nowrap"
          style={{ fontFamily: VINA_FONTS.poppins, fontWeight: 500 }}
        >
          {buttonText}
        </p>
      </div>
    </div>
  );
};

CraftVinaRSVPSection.craft = {
  displayName: "Vina RSVP",
  rules: { canDrag: () => true, canDrop: () => true },
};

// 16.9 Vina Personal Message Section (31:136 - 440 x 324)
export const CraftVinaVoiceNoteSection: UserComponent<any> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.voiceNote || props;
  const title = data.title ?? props.title ?? "Pesan Personal";
  const subtitle =
    data.subtitle ??
    props.subtitle ??
    "Rekam suara atau video singkat untuk kami, maksimal 10 detik.";

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-voice-note"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`bg-[#f2eadd] flex flex-col gap-[14px] items-center overflow-clip px-[28px] py-[72px] relative w-full max-w-[440px] mx-auto cursor-pointer transition-all ${
        selected
          ? "ring-2 ring-[#6b5a45] ring-offset-2 ring-offset-[#f2eadd]"
          : "hover:outline hover:outline-dashed hover:outline-[#6b5a45]/60"
      }`}
    >
      <p
        className="leading-[normal] min-w-full not-italic relative shrink-0 text-[#6b5a45] text-[44px] text-center"
        style={{ fontFamily: VINA_FONTS.pinyon }}
      >
        {title}
      </p>
      <p
        className="leading-[24px] min-w-full not-italic relative shrink-0 text-[#4a3d2f] text-[14px] text-center"
        style={{ fontFamily: VINA_FONTS.poppins }}
      >
        {subtitle}
      </p>
      <div className="flex gap-[8px] items-center overflow-clip relative shrink-0">
        <div className="border border-[#cdb08a] border-solid flex items-center overflow-clip px-[28px] py-[13px] relative rounded-[99px] shrink-0">
          <p
            className="leading-[normal] not-italic relative shrink-0 text-[#6b5a45] text-[14px] text-center whitespace-nowrap"
            style={{ fontFamily: VINA_FONTS.poppins, fontWeight: 500 }}
          >
            Rekam suara
          </p>
        </div>
        <div className="border border-[#cdb08a] border-solid flex items-center overflow-clip px-[28px] py-[13px] relative rounded-[99px] shrink-0">
          <p
            className="leading-[normal] not-italic relative shrink-0 text-[#6b5a45] text-[14px] text-center whitespace-nowrap"
            style={{ fontFamily: VINA_FONTS.poppins, fontWeight: 500 }}
          >
            Rekam video
          </p>
        </div>
      </div>
    </div>
  );
};

CraftVinaVoiceNoteSection.craft = {
  displayName: "Vina Voice Note",
  rules: { canDrag: () => true, canDrop: () => true },
};

// 16.10 Vina Closing / Footer Section (31:144 - 440 x 373)
export const CraftVinaClosingSection: UserComponent<any> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.closing || props;
  const message =
    data.message ??
    props.message ??
    "Merupakan kehormatan dan kebahagiaan bagi kami apabila Anda berkenan hadir dan memberikan doa restu. Terima kasih.";
  const title = data.title ?? props.title ?? "Kami yang berbahagia";
  const coupleName = data.coupleName ?? props.coupleName ?? "Fadli & Vina";
  const familyCredit =
    data.familyCredit ??
    props.familyCredit ??
    "Keluarga H. Ahmad Syarif & Keluarga Budi Santoso";

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-closing"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`bg-[#6b5a45] flex flex-col gap-[14px] items-center overflow-clip px-[28px] py-[72px] relative w-full max-w-[440px] mx-auto cursor-pointer transition-all ${
        selected
          ? "ring-2 ring-[#cdb08a] ring-offset-2 ring-offset-[#6b5a45]"
          : "hover:outline hover:outline-dashed hover:outline-[#cdb08a]/60"
      }`}
    >
      <p
        className="leading-[24px] min-w-full not-italic relative shrink-0 text-[#fbf7f0] text-[14px] text-center"
        style={{ fontFamily: VINA_FONTS.poppins }}
      >
        {message}
      </p>
      <div className="bg-[#cdb08a] h-px relative shrink-0 w-[56px]" />
      <p
        className="leading-[normal] min-w-full not-italic relative shrink-0 text-[#f2eadd] text-[11px] text-center tracking-[3px] uppercase"
        style={{ fontFamily: VINA_FONTS.poppins }}
      >
        {title}
      </p>
      <p
        className="leading-[normal] min-w-full not-italic relative shrink-0 text-[#fbf7f0] text-[52px] text-center"
        style={{ fontFamily: VINA_FONTS.pinyon }}
      >
        {coupleName}
      </p>
      <p
        className="leading-[normal] min-w-full not-italic relative shrink-0 text-[#f2eadd] text-[12px] text-center"
        style={{ fontFamily: VINA_FONTS.poppins }}
      >
        {familyCredit}
      </p>
    </div>
  );
};

CraftVinaClosingSection.craft = {
  displayName: "Vina Closing",
  rules: { canDrag: () => true, canDrop: () => true },
};

// ============================================================================
// NAVY ELEGANT (FELICIA & JONATHAN - BASIC TEMPLATE) CRAFT COMPONENTS
// ============================================================================
import {
  NavyElegantMotionStyles,
  NAVY_ELEGANT_FONTS,
} from "@/app/(partner)/templates/components/NavyElegantInvitation";

export const CraftNavyElegantContainer: UserComponent<{
  children?: React.ReactNode;
}> = ({ children }) => {
  const {
    connectors: { connect },
  } = useNode();

  return (
    <div
      ref={(dom) => {
        if (dom) connect(dom);
      }}
      className="min-h-full w-full bg-white text-[#222b4b] flex flex-col select-none relative overflow-hidden"
      style={{ fontFamily: NAVY_ELEGANT_FONTS.cormorant }}
    >
      <NavyElegantMotionStyles />
      {children}
    </div>
  );
};

CraftNavyElegantContainer.craft = {
  displayName: "Navy Elegant Canvas",
  rules: {
    canDrag: () => false,
  },
};

// 17.1 Navy Elegant Cover Section (721:124 - 585 x 1266)
export const CraftNavyElegantCoverSection: UserComponent<any> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.cover || props;
  const theWeddingOf =
    data.theWeddingOf ?? props.theWeddingOf ?? "THE WEDDING OF";
  const coupleTitle =
    data.coupleTitle ?? props.coupleTitle ?? "Felicia & Jonathan";
  const eventDate =
    data.eventDate ?? props.eventDate ?? "SABTU · 20 · 03 · 2027";
  const inviteeBadge =
    data.inviteeBadge ??
    props.inviteeBadge ??
    "Kepada Yth. Bapak/Ibu/Saudara/i";
  const inviteeName = data.inviteeName ?? props.inviteeName ?? "Nama Tamu";
  const openButtonText =
    data.openButtonText ?? props.openButtonText ?? "BUKA UNDANGAN";

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-cover"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`bg-gradient-to-b from-[#1b2442] to-[#222b4b] h-[1266px] overflow-clip relative shrink-0 w-full max-w-[585px] mx-auto cursor-pointer transition-all ${
        selected
          ? "ring-2 ring-[#bed0e6] ring-offset-2 ring-offset-[#1b2442]"
          : "hover:outline hover:outline-dashed hover:outline-[#bed0e6]/60"
      }`}
    >
      <p
        className="-translate-x-1/2 absolute font-normal leading-[normal] left-[292.5px] text-[#cfd0d3] text-[16.5px] text-center top-[156px] tracking-[4.95px] w-[585px]"
        style={{ fontFamily: NAVY_ELEGANT_FONTS.cinzel }}
      >
        {theWeddingOf}
      </p>
      <div className="absolute left-[45px] size-[495px] top-[207px] navy-ring-pulse pointer-events-none">
        <img
          alt=""
          className="absolute block inset-0 max-w-none size-full"
          src="/templates/navy_elegant/cincin-luar.svg"
        />
      </div>
      <div className="absolute left-[58.5px] size-[468px] top-[220.5px] pointer-events-none">
        <img
          alt=""
          className="absolute block inset-0 max-w-none size-full"
          src="/templates/navy_elegant/cincin.svg"
        />
      </div>
      <div className="absolute left-[33px] size-[4.5px] top-[300px] navy-star-twinkle-1">
        <img
          alt=""
          className="absolute block inset-0 max-w-none size-full"
          src="/templates/navy_elegant/bintang.svg"
        />
      </div>
      <div className="absolute left-[525px] size-[6px] top-[375px] navy-star-twinkle-2">
        <img
          alt=""
          className="absolute block inset-0 max-w-none size-full"
          src="/templates/navy_elegant/bintang-1.svg"
        />
      </div>
      <div className="absolute left-[90px] size-[3px] top-[750px] navy-star-twinkle-3">
        <img
          alt=""
          className="absolute block inset-0 max-w-none size-full"
          src="/templates/navy_elegant/bintang-2.svg"
        />
      </div>
      <div className="absolute left-[495px] size-[4.5px] top-[705px] navy-star-twinkle-1">
        <img
          alt=""
          className="absolute block inset-0 max-w-none size-full"
          src="/templates/navy_elegant/bintang.svg"
        />
      </div>
      <div className="absolute left-[285px] size-[3px] top-[39px] navy-star-twinkle-2">
        <img
          alt=""
          className="absolute block inset-0 max-w-none size-full"
          src="/templates/navy_elegant/bintang-2.svg"
        />
      </div>
      <div className="absolute left-[450px] size-[4.5px] top-[180px] navy-star-twinkle-3">
        <img
          alt=""
          className="absolute block inset-0 max-w-none size-full"
          src="/templates/navy_elegant/bintang.svg"
        />
      </div>
      <div className="absolute left-[135px] size-[3px] top-[165px] navy-star-twinkle-1">
        <img
          alt=""
          className="absolute block inset-0 max-w-none size-full"
          src="/templates/navy_elegant/bintang-2.svg"
        />
      </div>
      <p
        className="-translate-x-1/2 absolute font-medium leading-[normal] left-1/2 text-[57px] text-center text-white top-[759px] tracking-[1.14px] w-[585px]"
        style={{ fontFamily: NAVY_ELEGANT_FONTS.cormorant }}
      >
        {coupleTitle}
      </p>
      <div className="absolute bg-[rgba(207,208,211,0.7)] h-[1.5px] left-[256.5px] top-[849px] w-[72px]" />
      <p
        className="-translate-x-1/2 absolute font-normal leading-[normal] left-[292.5px] text-[#cfd0d3] text-[18px] text-center top-[879px] tracking-[3.6px] w-[585px]"
        style={{ fontFamily: NAVY_ELEGANT_FONTS.cinzel }}
      >
        {eventDate}
      </p>
      <p
        className="-translate-x-1/2 absolute font-normal italic leading-[normal] left-[292.5px] text-[22.5px] text-[rgba(207,208,211,0.85)] text-center top-[1035px] w-[585px]"
        style={{ fontFamily: NAVY_ELEGANT_FONTS.cormorant }}
      >
        {inviteeBadge}
      </p>
      <p
        className="-translate-x-1/2 absolute font-semibold leading-[normal] left-[292.5px] text-[33px] text-center text-white top-[1071px] w-[585px]"
        style={{ fontFamily: NAVY_ELEGANT_FONTS.cormorant }}
      >
        {inviteeName}
      </p>
      <div className="absolute h-[10.5px] left-[280.5px] top-[1200px] w-[24px] navy-chevron-bounce">
        <div className="absolute inset-[-8.06%_-3.09%_-14.24%_-3.09%]">
          <img
            alt=""
            className="block max-w-none size-full"
            src="/templates/navy_elegant/chevron-down.svg"
          />
        </div>
      </div>
      <div className="absolute bg-gradient-to-b from-[#353d53] to-[#222b4b] left-[78px] overflow-clip rounded-[214.5px] size-[429px] top-[235.5px]">
        <div className="absolute h-[853.5px] left-[-127.5px] top-[-184.5px] w-[684px]">
          <img
            alt={coupleTitle}
            className="absolute inset-0 max-w-none object-cover pointer-events-none size-full"
            src={data.heroImage || props.heroImage || "/templates/navy_elegant/hero-photo.png"}
          />
        </div>
      </div>
      <div className="absolute bg-white drop-shadow-[0px_8px_9px_rgba(0,0,0,0.35)] h-[60px] left-[158px] rounded-[30px] top-[939px] w-[270px]">
        <p
          className="-translate-x-1/2 absolute font-bold leading-[normal] left-[135px] text-[#222b4b] text-[16px] text-center top-[19px] tracking-[2.56px] w-[270px]"
          style={{ fontFamily: NAVY_ELEGANT_FONTS.cinzel }}
        >
          {openButtonText}
        </p>
      </div>
    </div>
  );
};

CraftNavyElegantCoverSection.craft = {
  displayName: "Navy Elegant Cover",
  rules: { canDrag: () => true, canDrop: () => true },
};

// 17.2 Navy Elegant Salam / Opening Section (721:147 - 585 x 675)
export const CraftNavyElegantOpeningSection: UserComponent<any> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.opening || props;
  const salamTitle =
    data.salamTitle ?? props.salamTitle ?? "SALAM SEJAHTERA";
  const salamBody =
    data.salamBody ??
    props.salamBody ??
    "Dengan memohon rahmat dan restu Tuhan Yang Maha Esa, kami mengundang Bapak/Ibu/Saudara/i untuk hadir pada hari bahagia kami.";
  const quoteText =
    data.quoteText ??
    props.quoteText ??
    "“Apa yang telah dipersatukan Allah,\njanganlah diceraikan manusia.”";
  const quoteSource = data.quoteSource ?? props.quoteSource ?? "Markus 10:9";

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-opening"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`bg-white flex flex-col gap-[33px] items-center overflow-clip px-[48px] py-[108px] relative shrink-0 w-full max-w-[585px] mx-auto cursor-pointer transition-all ${
        selected
          ? "ring-2 ring-[#222b4b] ring-offset-2 ring-offset-white"
          : "hover:outline hover:outline-dashed hover:outline-[#222b4b]/60"
      }`}
    >
      <p
        className="font-normal leading-[normal] relative shrink-0 text-[#353d53] text-[16.5px] text-center tracking-[5.28px] whitespace-nowrap"
        style={{ fontFamily: NAVY_ELEGANT_FONTS.cinzel }}
      >
        {salamTitle}
      </p>
      <p
        className="font-medium leading-[1.5] relative shrink-0 text-[28.5px] text-[rgba(34,43,75,0.9)] text-center w-[465px]"
        style={{ fontFamily: NAVY_ELEGANT_FONTS.cormorant }}
      >
        {salamBody}
      </p>
      <div className="h-[9px] relative shrink-0 w-[159px]">
        <img
          alt=""
          className="absolute block inset-0 max-w-none size-full"
          src="/templates/navy_elegant/pembatas-dark.svg"
        />
      </div>
      <div
        className="font-normal italic leading-[1.45] relative shrink-0 text-[#222b4b] text-[34.5px] text-center w-[465px] whitespace-pre-line"
        style={{ fontFamily: NAVY_ELEGANT_FONTS.cormorant }}
      >
        {quoteText}
      </div>
      <p
        className="font-normal leading-[normal] relative shrink-0 text-[18px] text-[rgba(34,43,75,0.8)] text-center tracking-[4.32px] whitespace-nowrap"
        style={{ fontFamily: NAVY_ELEGANT_FONTS.cinzel }}
      >
        {quoteSource}
      </p>
    </div>
  );
};

CraftNavyElegantOpeningSection.craft = {
  displayName: "Navy Elegant Opening",
  rules: { canDrag: () => true, canDrop: () => true },
};

// 17.3 Navy Elegant Mempelai / Couple Section (721:156 - 585 x 868)
export const CraftNavyElegantCoupleSection: UserComponent<any> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.couple || props;
  const tagline = data.tagline ?? props.tagline ?? "MEMPELAI";
  const brideFullName =
    data.brideFullName ?? props.brideFullName ?? "FELICIA";
  const brideParents =
    data.brideParents ??
    props.brideParents ??
    "Bapak Nama Ayah\n& Ibu Nama Ibu";
  const brideImage =
    data.brideImage ||
    props.brideImage ||
    "/templates/navy_elegant/bride-photo.png";
  const groomFullName =
    data.groomFullName ?? props.groomFullName ?? "JONATHAN";
  const groomParents =
    data.groomParents ??
    props.groomParents ??
    "Bapak Nama Ayah\n& Ibu Nama Ibu";
  const groomImage =
    data.groomImage ||
    props.groomImage ||
    "/templates/navy_elegant/groom-photo.png";

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-bride-groom"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`bg-[#eef1f6] flex flex-col gap-[51px] items-center overflow-clip px-[36px] py-[108px] relative shrink-0 w-full max-w-[585px] mx-auto cursor-pointer transition-all ${
        selected
          ? "ring-2 ring-[#222b4b] ring-offset-2 ring-offset-[#eef1f6]"
          : "hover:outline hover:outline-dashed hover:outline-[#222b4b]/60"
      }`}
    >
      <p
        className="font-normal leading-[normal] relative shrink-0 text-[#353d53] text-[16.5px] text-center tracking-[5.28px] whitespace-nowrap"
        style={{ fontFamily: NAVY_ELEGANT_FONTS.cinzel }}
      >
        {tagline}
      </p>
      <div className="flex gap-[27px] items-center overflow-clip relative shrink-0">
        <div className="bg-gradient-to-b from-[#dbe0eb] to-[#c2ccde] h-[264px] overflow-clip relative rounded-[10px] shrink-0 w-[198px]">
          <div className="absolute h-[351px] left-0 top-[-25.5px] w-[237px]">
            <img
              alt={brideFullName}
              className="absolute inset-0 max-w-none object-cover pointer-events-none size-full"
              src={brideImage}
            />
          </div>
        </div>
        <div className="flex flex-col gap-[9px] items-start overflow-clip relative shrink-0 text-left">
          <p
            className="font-normal leading-[normal] relative shrink-0 text-[#222b4b] text-[27px] tracking-[2.16px] whitespace-nowrap"
            style={{ fontFamily: NAVY_ELEGANT_FONTS.cinzel }}
          >
            {brideFullName}
          </p>
          <p
            className="font-normal italic leading-[normal] relative shrink-0 text-[22.5px] text-[rgba(53,61,83,0.8)] whitespace-nowrap"
            style={{ fontFamily: NAVY_ELEGANT_FONTS.cormorant }}
          >
            Putri dari
          </p>
          <div
            className="font-semibold leading-[1.4] relative shrink-0 text-[#222b4b] text-[22.5px] w-[225px] whitespace-pre-line"
            style={{ fontFamily: NAVY_ELEGANT_FONTS.cormorant }}
          >
            {brideParents}
          </div>
        </div>
      </div>
      <div className="flex gap-[27px] items-center overflow-clip relative shrink-0">
        <div className="flex flex-col gap-[9px] items-end overflow-clip relative shrink-0 text-right">
          <p
            className="font-normal leading-[normal] relative shrink-0 text-[#222b4b] text-[27px] tracking-[2.16px] whitespace-nowrap"
            style={{ fontFamily: NAVY_ELEGANT_FONTS.cinzel }}
          >
            {groomFullName}
          </p>
          <p
            className="font-normal italic leading-[normal] relative shrink-0 text-[22.5px] text-[rgba(53,61,83,0.8)] whitespace-nowrap"
            style={{ fontFamily: NAVY_ELEGANT_FONTS.cormorant }}
          >
            Putra dari
          </p>
          <div
            className="font-semibold leading-[1.4] relative shrink-0 text-[#222b4b] text-[22.5px] w-[225px] whitespace-pre-line"
            style={{ fontFamily: NAVY_ELEGANT_FONTS.cormorant }}
          >
            {groomParents}
          </div>
        </div>
        <div className="bg-gradient-to-b from-[#dbe0eb] to-[#c2ccde] h-[264px] overflow-clip relative rounded-[10px] shrink-0 w-[198px]">
          <div className="absolute h-[564px] left-[-118.5px] top-[-178.5px] w-[316.5px]">
            <img
              alt={groomFullName}
              className="absolute inset-0 max-w-none object-cover pointer-events-none size-full"
              src={groomImage}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

CraftNavyElegantCoupleSection.craft = {
  displayName: "Navy Elegant Couple",
  rules: { canDrag: () => true, canDrop: () => true },
};

// 17.4 Navy Elegant Event Details Section (721:174 - 585 x 1082)
export const CraftNavyElegantEventDetailsSection: UserComponent<any> = (
  props
) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.eventDetails || props;
  const tagline = data.tagline ?? props.tagline ?? "WAKTU & TEMPAT";
  const akadTitle = data.akadTitle ?? props.akadTitle ?? "PEMBERKATAN";
  const akadDate = data.akadDate ?? props.akadDate ?? "Sabtu, 20 Maret 2027";
  const akadTime = data.akadTime ?? props.akadTime ?? "Pukul 10.00 WIB";
  const akadVenue = data.akadVenue ?? props.akadVenue ?? "Nama Tempat";
  const akadAddress =
    data.akadAddress ?? props.akadAddress ?? "Jl. Alamat Lengkap, Kota";
  const resepsiTitle = data.resepsiTitle ?? props.resepsiTitle ?? "RESEPSI";
  const resepsiDate =
    data.resepsiDate ?? props.resepsiDate ?? "Sabtu, 20 Maret 2027";
  const resepsiTime =
    data.resepsiTime ?? props.resepsiTime ?? "Pukul 18.00 WIB";
  const resepsiVenue =
    data.resepsiVenue ?? props.resepsiVenue ?? "Nama Tempat";
  const resepsiAddress =
    data.resepsiAddress ?? props.resepsiAddress ?? "Jl. Alamat Lengkap, Kota";

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-event-details"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`bg-white flex flex-col gap-[36px] items-center overflow-clip px-[48px] py-[108px] relative shrink-0 w-full max-w-[585px] mx-auto cursor-pointer transition-all ${
        selected
          ? "ring-2 ring-[#222b4b] ring-offset-2 ring-offset-white"
          : "hover:outline hover:outline-dashed hover:outline-[#222b4b]/60"
      }`}
    >
      <p
        className="font-normal leading-[normal] relative shrink-0 text-[#353d53] text-[16.5px] text-center tracking-[5.28px] whitespace-nowrap"
        style={{ fontFamily: NAVY_ELEGANT_FONTS.cinzel }}
      >
        {tagline}
      </p>
      <div className="bg-white border-[1.5px] border-[rgba(34,43,75,0.25)] border-solid flex flex-col items-start overflow-clip relative rounded-[27px] shrink-0 w-[489px]">
        <div className="bg-gradient-to-b from-[#222b4b] to-[#1b2442] flex items-start justify-center overflow-clip py-[24px] relative shrink-0 w-full">
          <p
            className="font-normal leading-[normal] relative shrink-0 text-[22.5px] text-center text-white tracking-[4.5px] whitespace-nowrap"
            style={{ fontFamily: NAVY_ELEGANT_FONTS.cinzel }}
          >
            {akadTitle}
          </p>
        </div>
        <div className="flex flex-col gap-[12px] items-center overflow-clip px-[30px] py-[39px] relative shrink-0 w-full">
          <p
            className="font-semibold leading-[normal] relative shrink-0 text-[#222b4b] text-[30px] text-center whitespace-nowrap"
            style={{ fontFamily: NAVY_ELEGANT_FONTS.cormorant }}
          >
            {akadDate}
          </p>
          <p
            className="font-medium leading-[normal] relative shrink-0 text-[#353d53] text-[24px] text-center whitespace-nowrap"
            style={{ fontFamily: NAVY_ELEGANT_FONTS.cormorant }}
          >
            {akadTime}
          </p>
          <div
            className="font-medium relative shrink-0 text-[22.5px] text-[rgba(53,61,83,0.85)] text-center w-[390px]"
            style={{ fontFamily: NAVY_ELEGANT_FONTS.cormorant }}
          >
            <p className="leading-[1.4] mb-0">{akadVenue}</p>
            <p className="leading-[1.4]">{akadAddress}</p>
          </div>
          <div className="border-[1.5px] border-[rgba(34,43,75,0.6)] border-solid flex items-center justify-center overflow-clip px-[45px] py-[19.5px] relative rounded-[12px] shrink-0">
            <p
              className="font-bold leading-[normal] relative shrink-0 text-[#222b4b] text-[16.5px] text-center tracking-[2.64px] whitespace-nowrap"
              style={{ fontFamily: NAVY_ELEGANT_FONTS.cinzel }}
            >
              LIHAT LOKASI
            </p>
          </div>
        </div>
      </div>
      <div className="bg-white border-[1.5px] border-[rgba(34,43,75,0.25)] border-solid flex flex-col items-start overflow-clip relative rounded-[27px] shrink-0 w-[489px]">
        <div className="bg-gradient-to-b from-[#222b4b] to-[#1b2442] flex items-start justify-center overflow-clip py-[24px] relative shrink-0 w-full">
          <p
            className="font-normal leading-[normal] relative shrink-0 text-[22.5px] text-center text-white tracking-[4.5px] whitespace-nowrap"
            style={{ fontFamily: NAVY_ELEGANT_FONTS.cinzel }}
          >
            {resepsiTitle}
          </p>
        </div>
        <div className="flex flex-col gap-[12px] items-center overflow-clip px-[30px] py-[39px] relative shrink-0 w-full">
          <p
            className="font-semibold leading-[normal] relative shrink-0 text-[#222b4b] text-[30px] text-center whitespace-nowrap"
            style={{ fontFamily: NAVY_ELEGANT_FONTS.cormorant }}
          >
            {resepsiDate}
          </p>
          <p
            className="font-medium leading-[normal] relative shrink-0 text-[#353d53] text-[24px] text-center whitespace-nowrap"
            style={{ fontFamily: NAVY_ELEGANT_FONTS.cormorant }}
          >
            {resepsiTime}
          </p>
          <div
            className="font-medium relative shrink-0 text-[22.5px] text-[rgba(53,61,83,0.85)] text-center w-[390px]"
            style={{ fontFamily: NAVY_ELEGANT_FONTS.cormorant }}
          >
            <p className="leading-[1.4] mb-0">{resepsiVenue}</p>
            <p className="leading-[1.4]">{resepsiAddress}</p>
          </div>
          <div className="border-[1.5px] border-[rgba(34,43,75,0.6)] border-solid flex items-center justify-center overflow-clip px-[45px] py-[19.5px] relative rounded-[12px] shrink-0">
            <p
              className="font-bold leading-[normal] relative shrink-0 text-[#222b4b] text-[16.5px] text-center tracking-[2.64px] whitespace-nowrap"
              style={{ fontFamily: NAVY_ELEGANT_FONTS.cinzel }}
            >
              LIHAT LOKASI
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

CraftNavyElegantEventDetailsSection.craft = {
  displayName: "Navy Elegant Event Details",
  rules: { canDrag: () => true, canDrop: () => true },
};

// 17.5 Navy Elegant Countdown Section (721:194 - 585 x 408)
export const CraftNavyElegantCountdownSection: UserComponent<any> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.countdown || props;
  const tagline =
    data.tagline ?? props.tagline ?? "MENUJU HARI BAHAGIA";
  const days = data.days ?? props.days ?? "145";
  const hours = data.hours ?? props.hours ?? "08";
  const minutes = data.minutes ?? props.minutes ?? "32";
  const seconds = data.seconds ?? props.seconds ?? "15";

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-countdown"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`bg-gradient-to-b from-[#222b4b] to-[#1b2442] flex flex-col gap-[39px] items-center overflow-clip px-[48px] py-[96px] relative shrink-0 w-full max-w-[585px] mx-auto cursor-pointer transition-all ${
        selected
          ? "ring-2 ring-[#bed0e6] ring-offset-2 ring-offset-[#1b2442]"
          : "hover:outline hover:outline-dashed hover:outline-[#bed0e6]/60"
      }`}
    >
      <p
        className="font-normal leading-[normal] relative shrink-0 text-[#cfd0d3] text-[16.5px] text-center tracking-[5.28px] whitespace-nowrap"
        style={{ fontFamily: NAVY_ELEGANT_FONTS.cinzel }}
      >
        {tagline}
      </p>
      <div className="flex items-center overflow-clip relative shrink-0">
        <div
          className="flex flex-col font-normal gap-[6px] items-center leading-[normal] overflow-clip px-[27px] relative shrink-0 text-center whitespace-nowrap"
          style={{ fontFamily: NAVY_ELEGANT_FONTS.cinzel }}
        >
          <p className="relative shrink-0 text-[45px] text-white">{days}</p>
          <p className="relative shrink-0 text-[#cfd0d3] text-[13.5px] tracking-[2.7px]">
            HARI
          </p>
        </div>
        <div className="bg-[rgba(207,208,211,0.4)] h-[78px] relative shrink-0 w-[1.5px]" />
        <div
          className="flex flex-col font-normal gap-[6px] items-center leading-[normal] overflow-clip px-[27px] relative shrink-0 text-center whitespace-nowrap"
          style={{ fontFamily: NAVY_ELEGANT_FONTS.cinzel }}
        >
          <p className="relative shrink-0 text-[45px] text-white">{hours}</p>
          <p className="relative shrink-0 text-[#cfd0d3] text-[13.5px] tracking-[2.7px]">
            JAM
          </p>
        </div>
        <div className="bg-[rgba(207,208,211,0.4)] h-[78px] relative shrink-0 w-[1.5px]" />
        <div
          className="flex flex-col font-normal gap-[6px] items-center leading-[normal] overflow-clip px-[27px] relative shrink-0 text-center whitespace-nowrap"
          style={{ fontFamily: NAVY_ELEGANT_FONTS.cinzel }}
        >
          <p className="relative shrink-0 text-[45px] text-white">{minutes}</p>
          <p className="relative shrink-0 text-[#cfd0d3] text-[13.5px] tracking-[2.7px]">
            MENIT
          </p>
        </div>
        <div className="bg-[rgba(207,208,211,0.4)] h-[78px] relative shrink-0 w-[1.5px]" />
        <div
          className="flex flex-col font-normal gap-[6px] items-center leading-[normal] overflow-clip px-[27px] relative shrink-0 text-center whitespace-nowrap"
          style={{ fontFamily: NAVY_ELEGANT_FONTS.cinzel }}
        >
          <p className="relative shrink-0 text-[45px] text-white">{seconds}</p>
          <p className="relative shrink-0 text-[#cfd0d3] text-[13.5px] tracking-[2.7px]">
            DETIK
          </p>
        </div>
      </div>
      <p
        className="font-normal italic leading-[normal] relative shrink-0 text-[#cfd0d3] text-[25.5px] text-center whitespace-nowrap"
        style={{ fontFamily: NAVY_ELEGANT_FONTS.cormorant }}
      >
        Sabtu, 20 Maret 2027
      </p>
    </div>
  );
};

CraftNavyElegantCountdownSection.craft = {
  displayName: "Navy Elegant Countdown",
  rules: { canDrag: () => true, canDrop: () => true },
};

// 17.6 Navy Elegant Gallery Section (721:213 - 585 x 1363)
export const CraftNavyElegantGallerySection: UserComponent<any> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.gallery || props;
  const tagline = data.tagline ?? props.tagline ?? "GALERI";
  const imgs: string[] = Array.isArray(data.images) ? data.images : [];

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-gallery"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`bg-white flex flex-col gap-[33px] items-center overflow-clip px-[36px] py-[108px] relative shrink-0 w-full max-w-[585px] mx-auto cursor-pointer transition-all ${
        selected
          ? "ring-2 ring-[#222b4b] ring-offset-2 ring-offset-white"
          : "hover:outline hover:outline-dashed hover:outline-[#222b4b]/60"
      }`}
    >
      <p
        className="font-normal leading-[normal] relative shrink-0 text-[#353d53] text-[16.5px] text-center tracking-[5.28px] whitespace-nowrap"
        style={{ fontFamily: NAVY_ELEGANT_FONTS.cinzel }}
      >
        {tagline}
      </p>
      <div className="flex gap-[18px] items-start overflow-clip relative shrink-0">
        <div className="flex flex-col gap-[18px] items-center overflow-clip relative shrink-0">
          <div className="bg-gradient-to-b from-[#dbe0eb] to-[#c2ccde] h-[375px] overflow-clip relative rounded-[15px] shrink-0 w-[247.5px]">
            <img
              alt=""
              className="absolute inset-0 max-w-none object-cover pointer-events-none size-full"
              src={imgs[0] || "/templates/navy_elegant/gallery-1.png"}
            />
          </div>
          <div className="bg-gradient-to-b from-[#dbe0eb] to-[#c2ccde] h-[285px] overflow-clip relative rounded-[15px] shrink-0 w-[247.5px]">
            <img
              alt=""
              className="absolute inset-0 max-w-none object-cover pointer-events-none size-full"
              src={imgs[1] || "/templates/navy_elegant/gallery-2.png"}
            />
          </div>
        </div>
        <div className="flex flex-col gap-[18px] items-center overflow-clip pt-[66px] relative shrink-0">
          <div className="bg-gradient-to-b from-[#dbe0eb] to-[#c2ccde] h-[285px] overflow-clip relative rounded-[15px] shrink-0 w-[247.5px]">
            <img
              alt=""
              className="absolute inset-0 max-w-none object-cover pointer-events-none size-full"
              src={imgs[2] || "/templates/navy_elegant/gallery-3.png"}
            />
          </div>
          <div className="bg-gradient-to-b from-[#dbe0eb] to-[#c2ccde] h-[375px] overflow-clip relative rounded-[15px] shrink-0 w-[247.5px]">
            <img
              alt=""
              className="absolute inset-0 max-w-none object-cover pointer-events-none size-full"
              src={imgs[3] || "/templates/navy_elegant/gallery-4.png"}
            />
          </div>
        </div>
      </div>
      <div className="bg-gradient-to-b from-[#dbe0eb] to-[#c2ccde] h-[315px] overflow-clip relative rounded-[15px] shrink-0 w-[513px]">
        <img
          alt=""
          className="absolute inset-0 max-w-none object-cover pointer-events-none size-full"
          src={imgs[4] || "/templates/navy_elegant/gallery-5.png"}
        />
      </div>
    </div>
  );
};

CraftNavyElegantGallerySection.craft = {
  displayName: "Navy Elegant Gallery",
  rules: { canDrag: () => true, canDrop: () => true },
};

// 17.7 Navy Elegant Digital Gift Section (721:238 top half)
export const CraftNavyElegantGiftSection: UserComponent<any> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.gift || props;
  const tagline = data.tagline ?? props.tagline ?? "HADIAH PERNIKAHAN";
  const introText =
    data.introText ??
    props.introText ??
    "Doa restu Anda adalah hadiah terindah. Bila ingin memberi tanda kasih, dapat melalui:";
  const bankName = data.bankName ?? props.bankName ?? "BANK NAMA";
  const accountNumber =
    data.accountNumber ?? props.accountNumber ?? "0000 0000 0000";
  const accountHolder = data.accountHolder ?? props.accountHolder ?? "Felicia";

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-digital-gift"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`bg-gradient-to-b from-[#1b2442] to-[#222b4b] flex flex-col gap-[33px] items-center overflow-clip pt-[108px] pb-[48px] px-[48px] relative shrink-0 w-full max-w-[585px] mx-auto cursor-pointer transition-all ${
        selected
          ? "ring-2 ring-[#bed0e6] ring-offset-2 ring-offset-[#1b2442]"
          : "hover:outline hover:outline-dashed hover:outline-[#bed0e6]/60"
      }`}
    >
      <p
        className="font-normal leading-[normal] relative shrink-0 text-[#cfd0d3] text-[16.5px] text-center tracking-[5.28px] whitespace-nowrap"
        style={{ fontFamily: NAVY_ELEGANT_FONTS.cinzel }}
      >
        {tagline}
      </p>
      <p
        className="font-medium leading-[1.5] relative shrink-0 text-[27px] text-[rgba(255,255,255,0.9)] text-center w-[450px]"
        style={{ fontFamily: NAVY_ELEGANT_FONTS.cormorant }}
      >
        {introText}
      </p>
      <div className="bg-[rgba(255,255,255,0.06)] border-[1.5px] border-[rgba(207,208,211,0.6)] border-solid flex flex-col gap-[9px] h-[225px] items-start leading-[normal] overflow-clip px-[39px] py-[36px] relative rounded-[24px] shrink-0 w-[477px] whitespace-nowrap">
        <p
          className="font-bold relative shrink-0 text-[#bed0e6] text-[19.5px] tracking-[3.9px]"
          style={{ fontFamily: NAVY_ELEGANT_FONTS.cinzel }}
        >
          {bankName}
        </p>
        <p
          className="font-normal relative shrink-0 text-[33px] text-white tracking-[2.64px]"
          style={{ fontFamily: NAVY_ELEGANT_FONTS.cinzel }}
        >
          {accountNumber}
        </p>
        <p
          className="font-semibold relative shrink-0 text-[#cfd0d3] text-[24px]"
          style={{ fontFamily: NAVY_ELEGANT_FONTS.cormorant }}
        >
          a.n. {accountHolder}
        </p>
      </div>
      <div className="border-[1.5px] border-[rgba(207,208,211,0.7)] border-solid flex items-center justify-center overflow-clip px-[45px] py-[19.5px] relative rounded-[12px] shrink-0">
        <p
          className="font-bold leading-[normal] relative shrink-0 text-[16.5px] text-center text-white tracking-[2.64px] whitespace-nowrap"
          style={{ fontFamily: NAVY_ELEGANT_FONTS.cinzel }}
        >
          SALIN NOMOR
        </p>
      </div>
    </div>
  );
};

CraftNavyElegantGiftSection.craft = {
  displayName: "Navy Elegant Gift",
  rules: { canDrag: () => true, canDrop: () => true },
};

// 17.8 Navy Elegant RSVP Section (721:238 bottom half)
export const CraftNavyElegantRSVPSection: UserComponent<any> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.rsvp || props;
  const tagline = data.tagline ?? props.tagline ?? "KONFIRMASI KEHADIRAN";

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-rsvp"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`bg-gradient-to-b from-[#222b4b] to-[#1b2442] flex flex-col gap-[33px] items-center overflow-clip pb-[114px] pt-[36px] px-[48px] relative shrink-0 w-full max-w-[585px] mx-auto cursor-pointer transition-all ${
        selected
          ? "ring-2 ring-[#bed0e6] ring-offset-2 ring-offset-[#1b2442]"
          : "hover:outline hover:outline-dashed hover:outline-[#bed0e6]/60"
      }`}
    >
      <div className="h-[9px] relative shrink-0 w-[159px]">
        <img
          alt=""
          className="absolute block inset-0 max-w-none size-full"
          src="/templates/navy_elegant/pembatas-light.svg"
        />
      </div>
      <p
        className="font-normal leading-[normal] relative shrink-0 text-[#cfd0d3] text-[16.5px] text-center tracking-[5.28px] whitespace-nowrap"
        style={{ fontFamily: NAVY_ELEGANT_FONTS.cinzel }}
      >
        {tagline}
      </p>
      <div className="bg-[rgba(255,255,255,0.08)] border-[1.5px] border-[rgba(207,208,211,0.5)] border-solid flex h-[78px] items-center overflow-clip pl-[27px] relative rounded-[15px] shrink-0 w-full">
        <p
          className="font-normal italic leading-[normal] relative shrink-0 text-[24px] text-[rgba(207,208,211,0.8)] whitespace-nowrap"
          style={{ fontFamily: NAVY_ELEGANT_FONTS.cormorant }}
        >
          Nama lengkap Anda
        </p>
      </div>
      <div className="flex gap-[15px] items-center overflow-clip relative shrink-0">
        <div className="bg-[#bed0e6] border-[#bed0e6] border-[1.5px] border-solid flex items-start overflow-clip px-[39px] py-[18px] relative rounded-[36px] shrink-0">
          <p
            className="font-semibold leading-[normal] relative shrink-0 text-[#1b2442] text-[24px] text-center whitespace-nowrap"
            style={{ fontFamily: NAVY_ELEGANT_FONTS.cormorant }}
          >
            Hadir
          </p>
        </div>
        <div className="border-[1.5px] border-[rgba(207,208,211,0.6)] border-solid flex items-start overflow-clip px-[39px] py-[18px] relative rounded-[36px] shrink-0">
          <p
            className="font-semibold leading-[normal] relative shrink-0 text-[24px] text-center text-white whitespace-nowrap"
            style={{ fontFamily: NAVY_ELEGANT_FONTS.cormorant }}
          >
            Tidak Hadir
          </p>
        </div>
      </div>
      <div className="bg-white flex items-center justify-center overflow-clip px-[45px] py-[19.5px] relative rounded-[12px] shrink-0">
        <p
          className="font-bold leading-[normal] relative shrink-0 text-[#222b4b] text-[16.5px] text-center tracking-[2.64px] whitespace-nowrap"
          style={{ fontFamily: NAVY_ELEGANT_FONTS.cinzel }}
        >
          KIRIM KONFIRMASI
        </p>
      </div>
    </div>
  );
};

CraftNavyElegantRSVPSection.craft = {
  displayName: "Navy Elegant RSVP",
  rules: { canDrag: () => true, canDrop: () => true },
};

// 17.9 Navy Elegant Penutup / Closing Section (721:261 - 585 x 832)
export const CraftNavyElegantClosingSection: UserComponent<any> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.closing || props;
  const title = data.title ?? props.title ?? "Terima Kasih";
  const message =
    data.message ??
    props.message ??
    "Merupakan kehormatan bagi kami atas kehadiran dan doa restu Anda.";
  const coupleName =
    data.coupleName ?? props.coupleName ?? "FELICIA & JONATHAN";

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-closing"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`bg-white flex flex-col gap-[30px] items-center overflow-clip px-[48px] py-[108px] relative shrink-0 w-full max-w-[585px] mx-auto cursor-pointer transition-all ${
        selected
          ? "ring-2 ring-[#222b4b] ring-offset-2 ring-offset-white"
          : "hover:outline hover:outline-dashed hover:outline-[#222b4b]/60"
      }`}
    >
      <div className="bg-gradient-to-b from-[#dbe0eb] to-[#c2ccde] overflow-clip relative rounded-[172.5px] shrink-0 size-[345px]">
        <div className="absolute h-[616.5px] left-[-1.5px] top-[-195px] w-[346.5px]">
          <img
            alt={coupleName}
            className="absolute inset-0 max-w-none object-cover pointer-events-none size-full"
            src={liveCtx?.sectionData?.sectionBackgrounds?.closing || "/templates/navy_elegant/closing-photo.png"}
          />
        </div>
      </div>
      <p
        className="font-normal italic leading-[normal] relative shrink-0 text-[#222b4b] text-[57px] text-center whitespace-nowrap"
        style={{ fontFamily: NAVY_ELEGANT_FONTS.cormorant }}
      >
        {title}
      </p>
      <p
        className="font-medium leading-[1.5] relative shrink-0 text-[#353d53] text-[25.5px] text-center w-[435px]"
        style={{ fontFamily: NAVY_ELEGANT_FONTS.cormorant }}
      >
        {message}
      </p>
      <p
        className="font-normal leading-[normal] relative shrink-0 text-[#222b4b] text-[27px] text-center tracking-[3.78px] whitespace-nowrap"
        style={{ fontFamily: NAVY_ELEGANT_FONTS.cinzel }}
      >
        {coupleName}
      </p>
    </div>
  );
};

CraftNavyElegantClosingSection.craft = {
  displayName: "Navy Elegant Closing",
  rules: { canDrag: () => true, canDrop: () => true },
};

// ============================================================================
// ELEGAN BROWN (LUNA & MAX - BASIC TEMPLATE) CRAFT COMPONENTS
// ============================================================================
import {
  EleganBrownMotionStyles,
  ELEGAN_BROWN_FONTS,
} from "@/app/(partner)/templates/components/EleganBrownInvitation";

export const CraftEleganBrownContainer: UserComponent<{
  children?: React.ReactNode;
}> = ({ children }) => {
  const {
    connectors: { connect },
  } = useNode();

  return (
    <div
      ref={(dom) => {
        if (dom) connect(dom);
      }}
      className="min-h-full w-full bg-white text-[#624830] flex flex-col select-none relative overflow-hidden"
      style={{ fontFamily: ELEGAN_BROWN_FONTS.alice }}
    >
      <EleganBrownMotionStyles />
      {children}
    </div>
  );
};

CraftEleganBrownContainer.craft = {
  displayName: "Elegan Brown Canvas",
  rules: {
    canDrag: () => false,
  },
};

// 18.1 Elegan Brown Cover Section (721:645 - 585 x 1266)
export const CraftEleganBrownCoverSection: UserComponent<any> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.cover || props;
  const theWeddingOf =
    data.theWeddingOf ?? props.theWeddingOf ?? "The Wedding of";
  const coupleTitle = data.coupleTitle ?? props.coupleTitle ?? "Luna & Max";
  const inviteeBadge =
    data.inviteeBadge ?? props.inviteeBadge ?? "Kepada Yth.";
  const inviteeName = data.inviteeName ?? props.inviteeName ?? "Nama Tamu";
  const openButtonText =
    data.openButtonText ?? props.openButtonText ?? "BUKA UNDANGAN";

  const parts = String(coupleTitle).split("&");
  const firstPerson = (parts[0] || "Luna").trim();
  const secondPerson = (parts[1] || "Max").trim();

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-cover"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`bg-white h-[1266px] overflow-clip relative shrink-0 w-full max-w-[585px] mx-auto cursor-pointer transition-all ${
        selected
          ? "ring-2 ring-[#624830] ring-offset-2 ring-offset-white"
          : "hover:outline hover:outline-dashed hover:outline-[#624830]/60"
      }`}
    >
      <div className="absolute h-[1266px] left-[-114px] top-0 w-[949.823px]">
        <img
          alt=""
          className="absolute inset-0 max-w-none object-cover pointer-events-none size-full"
          src={data.heroImage || props.heroImage || "/templates/elegan_brown/cover-hero.png"}
        />
      </div>
      <div
        className="absolute flex flex-col font-medium h-[40.5px] justify-center left-[31.5px] text-[#f1ede0] text-[27px] top-[378px] tracking-[3px] w-[228px]"
        style={{
          fontFamily: ELEGAN_BROWN_FONTS.cormorant,
          textShadow: "0px 3px 15px rgba(0,0,0,0.45)",
        }}
      >
        <p className="leading-[40.5px]">{theWeddingOf}</p>
      </div>
      <div
        className="absolute left-[31.5px] top-[400.5px] w-[261px] h-[130.5px]"
        style={{
          fontFamily: ELEGAN_BROWN_FONTS.cormorant,
          textShadow: "0px 3px 21px rgba(0,0,0,0.45)",
        }}
      >
        <div className="absolute left-0 top-0 h-[94.5px] w-[261px] flex flex-col justify-center font-medium text-[78px] text-white tracking-[4.5px] uppercase">
          <p className="leading-[87.36px]">{firstPerson}</p>
        </div>
        <div className="absolute left-[9px] top-[79.5px] h-[51px] w-[55.5px] flex flex-col justify-center font-medium text-[#f1ede0] text-[54px]">
          <p className="leading-[54.165px]">&amp;</p>
        </div>
        <div className="absolute left-[52.5px] top-[60px] h-[94.5px] w-[190.5px] flex flex-col justify-center font-medium text-[#f1ede0] text-[75px] tracking-[4.5px] uppercase">
          <p className="leading-[87.36px]">{secondPerson}</p>
        </div>
      </div>
      <div className="absolute backdrop-blur-[7px] bg-[rgba(255,255,255,0.14)] border-[1.2px] border-[rgba(255,255,255,0.85)] border-solid drop-shadow-[0px_6px_8px_rgba(0,0,0,0.25)] h-[62px] left-[147px] rounded-[31px] top-[1004px] w-[270px]">
        <div className="absolute h-[22px] left-[28px] top-[20px] w-[30px]">
          <img
            alt=""
            className="absolute block inset-0 max-w-none size-full"
            src="/templates/elegan_brown/ikon-amplop.svg"
          />
        </div>
        <p
          className="absolute font-bold leading-[normal] left-[64px] text-[18px] text-white top-[18px] tracking-[2.16px] whitespace-nowrap"
          style={{ fontFamily: ELEGAN_BROWN_FONTS.cormorant }}
        >
          {openButtonText}
        </p>
      </div>
      <div className="absolute h-[200px] leading-[normal] left-[15px] text-center top-[1100px] w-[520px]">
        <p
          className="-translate-x-1/2 absolute font-normal italic left-[260px] text-[27px] text-white top-0 w-[520px]"
          style={{ fontFamily: ELEGAN_BROWN_FONTS.cormorant }}
        >
          {inviteeBadge}
        </p>
        <p
          className="-translate-x-1/2 absolute left-[260px] not-italic text-[21px] text-[rgba(255,255,255,0.9)] top-[38px] w-[520px]"
          style={{ fontFamily: ELEGAN_BROWN_FONTS.alice }}
        >
          Bapak/Ibu/Saudara/i
        </p>
        <p
          className="-translate-x-1/2 absolute font-bold left-1/2 text-[32px] text-white top-[72px] w-[520px]"
          style={{ fontFamily: ELEGAN_BROWN_FONTS.cormorant }}
        >
          {inviteeName}
        </p>
      </div>
    </div>
  );
};

CraftEleganBrownCoverSection.craft = {
  displayName: "Elegan Brown Cover",
  rules: { canDrag: () => true, canDrop: () => true },
};

// 18.2 Elegan Brown Opening / Quote Section (721:652 - 585 x 1266)
export const CraftEleganBrownOpeningSection: UserComponent<any> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.opening || props;
  const salamTitle =
    data.salamTitle ??
    props.salamTitle ??
    "“Apa yang telah dipersatukan Allah,\njanganlah diceraikan manusia.”\nMarkus 10:9";
  const salamBody =
    data.salamBody ??
    props.salamBody ??
    "Dengan penuh rasa syukur dan kebahagiaan, kami mengundang Anda untuk hadir dan berbagi sukacita di hari istimewa kami.";

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-opening"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`bg-white h-[1266px] overflow-clip relative shrink-0 w-full max-w-[585px] mx-auto cursor-pointer transition-all ${
        selected
          ? "ring-2 ring-[#624830] ring-offset-2 ring-offset-white"
          : "hover:outline hover:outline-dashed hover:outline-[#624830]/60"
      }`}
    >
      <div className="absolute h-[1266px] left-[-225px] top-0 w-[999px]">
        <img
          alt=""
          className="absolute inset-0 max-w-none object-cover pointer-events-none size-full"
          src={liveCtx?.sectionData?.sectionBackgrounds?.opening || "/templates/elegan_brown/opening-photo.png"}
        />
      </div>
      <div className="absolute inset-0 bg-gradient-to-b from-black/25 via-black/20 to-black/55 pointer-events-none" />
      <div
        className="-translate-x-1/2 -translate-y-1/2 absolute flex flex-col justify-center left-[300.5px] not-italic text-[36px] text-center text-white top-[472.5px] w-[490px] whitespace-pre-line"
        style={{ fontFamily: ELEGAN_BROWN_FONTS.niconne }}
      >
        <p className="leading-[36px]">{salamTitle}</p>
      </div>
      <div
        className="-translate-x-1/2 -translate-y-1/2 absolute flex flex-col h-[123.75px] justify-center left-[calc(50%-0.6px)] not-italic text-[18.75px] text-center text-white top-[1180px] w-[478.8px]"
        style={{ fontFamily: ELEGAN_BROWN_FONTS.nuosu }}
      >
        <p className="leading-[22.5px]">{salamBody}</p>
      </div>
    </div>
  );
};

CraftEleganBrownOpeningSection.craft = {
  displayName: "Elegan Brown Opening",
  rules: { canDrag: () => true, canDrop: () => true },
};

// 18.3 Elegan Brown Mempelai / Couple Section (721:673 - 585 x 1210)
export const CraftEleganBrownCoupleSection: UserComponent<any> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.couple || props;
  const title = data.title ?? props.title ?? "Mempelai";
  const brideFullName =
    data.brideFullName ?? props.brideFullName ?? "Luna Maya Sugeng S.Pd";
  const brideParents =
    data.brideParents ??
    props.brideParents ??
    "Putri Pertama dari pasangan\nUut Bambang Sugeng\n&\nDesa Maya Waltaurd Maiyer\nBr. Angseri, Desa Angseri, Kec. Baturiti, Kab. Tabanan";
  const brideImage =
    data.brideImage ||
    props.brideImage ||
    "/templates/elegan_brown/bride-photo.png";
  const groomFullName =
    data.groomFullName ?? props.groomFullName ?? "Maxime Bouttier S.Pd";
  const groomParents =
    data.groomParents ??
    props.groomParents ??
    "Putra Pertama dari pasangan\nPatrice Bouttier\n&\nSiti Purwanti (Alm)\nBr. Angseri, Desa Angseri, Kec. Baturiti, Kab. Tabanan";
  const groomImage =
    data.groomImage ||
    props.groomImage ||
    "/templates/elegan_brown/groom-photo.png";

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-bride-groom"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`bg-white h-[1210px] overflow-clip relative shrink-0 w-full max-w-[585px] mx-auto cursor-pointer transition-all ${
        selected
          ? "ring-2 ring-[#624830] ring-offset-2 ring-offset-white"
          : "hover:outline hover:outline-dashed hover:outline-[#624830]/60"
      }`}
    >
      <div
        className="absolute flex flex-col inset-[47.94px_139.43px_1110px_141px] justify-center not-italic text-[36px] text-[rgba(0,0,0,0.69)] text-center"
        style={{ fontFamily: ELEGAN_BROWN_FONTS.alexBrush }}
      >
        <p className="leading-[52.5px]">{title}</p>
      </div>
      <div className="absolute aspect-[150/150] bottom-[1095.79px] flex items-center justify-center left-[442.5px] right-[-0.05px] pointer-events-none">
        <div className="-scale-x-100 size-full ebrown-leaf-sway">
          <img
            alt=""
            className="absolute left-0 max-w-none size-full top-0"
            src="/templates/elegan_brown/daun-corner.png"
          />
        </div>
      </div>
      <div className="-translate-x-1/2 absolute bg-white h-[275.988px] left-[calc(50%+4.5px)] overflow-clip rounded-[225px] top-[110.23px] w-[270px]">
        <div className="absolute flex h-[597.289px] items-center justify-center left-[-33px] top-[-142.5px] w-[337.423px]">
          <div className="flex-none rotate-[-0.14deg]">
            <div className="h-[596.473px] relative w-[335.971px]">
              <img
                alt={brideFullName}
                className="absolute inset-0 max-w-none object-cover pointer-events-none size-full"
                src={brideImage}
              />
            </div>
          </div>
        </div>
      </div>
      <div className="-translate-x-1/2 absolute h-[340.385px] left-[calc(50%+10.5px)] top-[76.5px] w-[369px] pointer-events-none ebrown-wreath-float">
        <img
          alt=""
          className="absolute inset-0 max-w-none object-bottom pointer-events-none size-full"
          src="/templates/elegan_brown/frame-wreath-1.png"
        />
      </div>
      <div
        className="-translate-y-1/2 absolute flex flex-col h-[30px] justify-center left-[17.18%] right-[15.82%] text-[21px] text-[rgba(0,0,0,0.69)] text-center top-[calc(50%-201.42px)]"
        style={{ fontFamily: ELEGAN_BROWN_FONTS.alice }}
      >
        <p className="leading-[30px]">{brideFullName}</p>
      </div>
      <div
        className="-translate-y-1/2 absolute flex flex-col h-[162px] justify-center left-[5.38%] right-[3.82%] text-[16.5px] text-[rgba(0,0,0,0.69)] text-center top-[calc(50%-127.92px)] whitespace-pre-line"
        style={{ fontFamily: ELEGAN_BROWN_FONTS.alice }}
      >
        <p className="leading-[22.5px]">{brideParents}</p>
      </div>
      <div
        className="-translate-y-1/2 absolute flex flex-col h-[75px] justify-center left-[37.44%] not-italic right-[37.51%] text-[#8c6f55] text-[54px] text-center top-[calc(50%-9.42px)]"
        style={{ fontFamily: ELEGAN_BROWN_FONTS.lilyScript }}
      >
        <p className="leading-[75px]">~ &amp; ~</p>
      </div>
      <div className="-translate-x-1/2 absolute bg-white h-[275.988px] left-[calc(50%+1.5px)] overflow-clip rounded-[225px] top-[687.7px] w-[270px]">
        <div className="absolute flex h-[1226.964px] items-center justify-center left-[-505.5px] top-[-466.5px] w-[1055.664px]">
          <div className="flex-none rotate-30">
            <div className="h-[1069.5px] relative w-[601.5px]">
              <img
                alt={groomFullName}
                className="absolute inset-0 max-w-none object-cover pointer-events-none size-full"
                src={groomImage}
              />
            </div>
          </div>
        </div>
      </div>
      <div className="-translate-x-1/2 absolute h-[340.385px] left-[calc(50%+9px)] top-[655.5px] w-[366px] pointer-events-none ebrown-wreath-float">
        <img
          alt=""
          className="absolute left-0 max-w-none size-full top-0"
          src="/templates/elegan_brown/frame-wreath-2.png"
        />
      </div>
      <div
        className="-translate-y-1/2 absolute flex flex-col h-[30.665px] justify-center left-[16.41%] right-[16.59%] text-[22.5px] text-[rgba(0,0,0,0.69)] text-center top-[calc(50%+392.91px)]"
        style={{ fontFamily: ELEGAN_BROWN_FONTS.alice }}
      >
        <p className="leading-[30px]">{groomFullName}</p>
      </div>
      <div
        className="-translate-y-1/2 absolute flex flex-col h-[114.995px] justify-center left-[4.62%] right-[4.58%] text-[16.5px] text-[rgba(0,0,0,0.69)] text-center top-[calc(50%+468.81px)] whitespace-pre-line"
        style={{ fontFamily: ELEGAN_BROWN_FONTS.alice }}
      >
        <p className="leading-[22.5px]">{groomParents}</p>
      </div>
      <div className="absolute aspect-[150/150] bottom-[-0.66px] flex items-center justify-center left-0 right-[444px] pointer-events-none">
        <div className="-rotate-180 -scale-x-100 size-full ebrown-leaf-sway">
          <img
            alt=""
            className="absolute left-0 max-w-none size-full top-0"
            src="/templates/elegan_brown/daun-corner.png"
          />
        </div>
      </div>
    </div>
  );
};

CraftEleganBrownCoupleSection.craft = {
  displayName: "Elegan Brown Couple",
  rules: { canDrag: () => true, canDrop: () => true },
};

// 18.4 Elegan Brown Countdown Section (721:696 - 585 x 340)
export const CraftEleganBrownCountdownSection: UserComponent<any> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.countdown || props;
  const title = data.title ?? props.title ?? "Menuju Hari Bahagia";
  const days = data.days ?? props.days ?? "2";
  const hours = data.hours ?? props.hours ?? "5";
  const minutes = data.minutes ?? props.minutes ?? "42";
  const seconds = data.seconds ?? props.seconds ?? "8";

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-countdown"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`bg-white h-[340px] overflow-clip relative shrink-0 w-full max-w-[585px] mx-auto cursor-pointer transition-all ${
        selected
          ? "ring-2 ring-[#624830] ring-offset-2 ring-offset-white"
          : "hover:outline hover:outline-dashed hover:outline-[#624830]/60"
      }`}
    >
      <div
        className="-translate-y-1/2 absolute flex flex-col h-[57.339px] justify-center left-[45px] not-italic right-[43.14px] text-[#8c6f55] text-[36px] text-center top-[110px]"
        style={{ fontFamily: ELEGAN_BROWN_FONTS.alexBrush }}
      >
        <p className="leading-[60px]">{title}</p>
      </div>
      {[
        { left: "40.5px", right: "428.73px", val: days, label: "Hari" },
        { left: "166.8px", right: "302.43px", val: hours, label: "Jam" },
        { left: "293.09px", right: "176.13px", val: minutes, label: "Menit" },
        { left: "419.39px", right: "49.84px", val: seconds, label: "detik" },
      ].map((item) => (
        <div
          key={item.label}
          className="absolute bg-[rgba(255,255,255,0.8)] border-3 border-[#aa8852] border-solid h-[78.84px] text-[#aa8852] text-center top-[160px]"
          style={{
            left: item.left,
            right: item.right,
            fontFamily: ELEGAN_BROWN_FONTS.cormorantSC,
          }}
        >
          <div className="-translate-y-1/2 absolute flex flex-col h-[45px] justify-center inset-x-0 text-[45px] top-[23px]">
            <p className="leading-[45px]">{item.val}</p>
          </div>
          <div className="-translate-y-1/2 absolute flex flex-col h-[24px] justify-center inset-x-0 text-[24px] top-[55px]">
            <p className="leading-[24px]">{item.label}</p>
          </div>
        </div>
      ))}
    </div>
  );
};

CraftEleganBrownCountdownSection.craft = {
  displayName: "Elegan Brown Countdown",
  rules: { canDrag: () => true, canDrop: () => true },
};

// 18.5 Elegan Brown Event Details Section (721:715 - 585 x 820)
export const CraftEleganBrownEventDetailsSection: UserComponent<any> = (
  props
) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.eventDetails || props;
  const title = data.title ?? props.title ?? "Waktu & Tempat";
  const akadTitle = data.akadTitle ?? props.akadTitle ?? "KAMIS";
  const akadDate = data.akadDate ?? props.akadDate ?? "29 Oktober 2026";
  const akadTime =
    data.akadTime ?? props.akadTime ?? "11:00 Wita s/d Selesai";
  const akadVenue = data.akadVenue ?? props.akadVenue ?? "Bertempat di";
  const akadAddress =
    data.akadAddress ??
    props.akadAddress ??
    "Br. Pande, Desa Abiansemal, Kab. Badung";

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-event-details"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`bg-white h-[820px] overflow-clip relative shrink-0 w-full max-w-[585px] mx-auto cursor-pointer transition-all ${
        selected
          ? "ring-2 ring-[#624830] ring-offset-2 ring-offset-white"
          : "hover:outline hover:outline-dashed hover:outline-[#624830]/60"
      }`}
    >
      <div className="absolute right-[-160px] top-0 w-[480px] h-[700px] opacity-80 pointer-events-none">
        <img
          alt=""
          className="w-full h-full object-contain"
          src="/templates/elegan_brown/leaf-watermark.svg"
        />
      </div>
      <div
        className="-translate-y-1/2 absolute flex flex-col h-[57.339px] justify-center left-[105px] not-italic right-[91.8px] text-[#8c6f55] text-[36px] text-center top-[70px]"
        style={{ fontFamily: ELEGAN_BROWN_FONTS.alexBrush }}
      >
        <p className="leading-[60px]">{title}</p>
      </div>
      <div className="-translate-y-1/2 absolute aspect-[300/19] left-[208.31px] right-[210.41px] top-[105px]">
        <img
          alt=""
          className="absolute left-0 max-w-none size-full top-0"
          src="/templates/elegan_brown/divider-ornament.png"
        />
      </div>
      <div
        className="-translate-y-1/2 absolute flex flex-col h-[43px] justify-center inset-x-0 text-[36px] text-[rgba(0,0,0,0.69)] text-center top-[155px]"
        style={{ fontFamily: ELEGAN_BROWN_FONTS.alice }}
      >
        <p className="leading-[45px]">{akadTitle}</p>
      </div>
      <div
        className="-translate-y-1/2 absolute flex flex-col h-[27px] justify-center inset-x-0 text-[24px] text-[rgba(0,0,0,0.69)] text-center top-[210px]"
        style={{ fontFamily: ELEGAN_BROWN_FONTS.alice }}
      >
        <p className="leading-[24px]">{akadDate}</p>
      </div>
      <div className="-translate-y-1/2 absolute border-black border-solid border-t-[1.5px] h-[1.5px] left-[233px] right-[231px] top-[250px]" />
      <div
        className="-translate-y-1/2 absolute flex flex-col h-[27px] justify-center inset-x-0 text-[24px] text-[rgba(0,0,0,0.69)] text-center top-[292px]"
        style={{ fontFamily: ELEGAN_BROWN_FONTS.alice }}
      >
        <p className="leading-[24px]">{akadTime}</p>
      </div>
      <div className="-translate-y-1/2 absolute border-black border-solid border-t-[1.5px] h-[1.5px] left-[233px] right-[231px] top-[332px]" />
      <div
        className="-translate-y-1/2 absolute flex flex-col h-[27px] justify-center inset-x-0 text-[24px] text-[rgba(0,0,0,0.69)] text-center top-[370px]"
        style={{ fontFamily: ELEGAN_BROWN_FONTS.alice }}
      >
        <p className="leading-[24px]">{akadVenue}</p>
      </div>
      <div
        className="-translate-y-1/2 absolute flex flex-col h-[25px] justify-center inset-x-4 text-[24px] text-[rgba(0,0,0,0.69)] text-center top-[412px]"
        style={{ fontFamily: ELEGAN_BROWN_FONTS.alice }}
      >
        <p className="leading-[25.5px]">{akadAddress}</p>
      </div>
      <div className="-translate-y-1/2 absolute bg-[#624830] h-[61.5px] left-[183px] right-[153px] rounded-[4.5px] top-[560px] flex items-center justify-center gap-3 text-white px-4">
        <svg className="w-5 h-5 fill-current shrink-0" viewBox="0 0 384 512">
          <path d="M172.268 501.67C26.97 291.031 0 269.413 0 192 0 85.961 85.961 0 192 0s192 85.961 192 192c0 77.413-26.97 99.031-172.268 309.67-9.535 13.774-29.93 13.773-39.464 0zM192 272c44.183 0 80-35.817 80-80s-35.817-80-80-80-80 35.817-80 80 35.817 80 80 80z" />
        </svg>
        <span
          className="font-medium text-[22.5px] leading-[22.5px] whitespace-nowrap"
          style={{ fontFamily: ELEGAN_BROWN_FONTS.roboto }}
        >
          Map Lokasi Acara
        </span>
      </div>
      <div className="-translate-x-1/2 absolute h-[75px] left-[calc(50%+0.75px)] top-[710px] w-[576.977px] pointer-events-none">
        <img
          alt=""
          className="absolute inset-0 max-w-none object-bottom pointer-events-none size-full"
          src="/templates/elegan_brown/floral-divider-wide.png"
        />
      </div>
    </div>
  );
};

CraftEleganBrownEventDetailsSection.craft = {
  displayName: "Elegan Brown Event Details",
  rules: { canDrag: () => true, canDrop: () => true },
};

// 18.6 Elegan Brown Gallery Section (721:743 - 585 x 1820)
export const CraftEleganBrownGallerySection: UserComponent<any> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.gallery || props;
  const title = data.title ?? props.title ?? "Galeri";
  const imgs: string[] = Array.isArray(data.images) ? data.images : [];

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-gallery"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`bg-white h-[1820px] overflow-clip relative shrink-0 w-full max-w-[585px] mx-auto cursor-pointer transition-all ${
        selected
          ? "ring-2 ring-[#624830] ring-offset-2 ring-offset-white"
          : "hover:outline hover:outline-dashed hover:outline-[#624830]/60"
      }`}
    >
      <div
        className="absolute flex flex-col left-[129px] right-[99.43px] top-[20px] h-[60px] justify-center not-italic text-[#8c6f55] text-[36px] text-center"
        style={{ fontFamily: ELEGAN_BROWN_FONTS.alexBrush }}
      >
        <p className="leading-[60px]">{title}</p>
      </div>
      <div className="absolute aspect-[171/10.8] left-[222px] right-[192px] top-[68px]">
        <img
          alt=""
          className="absolute left-0 max-w-none size-full top-0"
          src="/templates/elegan_brown/divider-ornament.png"
        />
      </div>
      <div className="absolute h-[403.5px] left-[27px] top-[118px] w-[264.266px] overflow-hidden">
        <img
          alt=""
          className="absolute inset-0 max-w-none object-cover size-full"
          src={imgs[0] || "/templates/elegan_brown/gallery-1.png"}
        />
      </div>
      <div className="absolute h-[403.5px] left-[307.5px] top-[118px] w-[264.266px] overflow-hidden">
        <img
          alt=""
          className="absolute inset-0 max-w-none object-cover size-full"
          src={imgs[1] || "/templates/elegan_brown/gallery-1.png"}
        />
      </div>
      <div className="absolute h-[418.5px] left-[28.5px] top-[529px] w-[264px] overflow-hidden">
        <img
          alt=""
          className="absolute inset-0 max-w-none object-cover size-full"
          src={imgs[2] || "/templates/elegan_brown/gallery-2.png"}
        />
      </div>
      <div className="absolute h-[418.5px] left-[307.5px] top-[529px] w-[264px] overflow-hidden">
        <img
          alt=""
          className="absolute inset-0 max-w-none object-cover size-full"
          src={imgs[3] || "/templates/elegan_brown/gallery-2.png"}
        />
      </div>
      <div className="absolute h-[363px] left-[28.5px] top-[955px] w-[545.068px] overflow-hidden">
        <img
          alt=""
          className="absolute inset-0 max-w-none object-cover size-full"
          src={imgs[4] || "/templates/elegan_brown/gallery-wide.png"}
        />
      </div>
      <div className="absolute h-[451.5px] left-[28.5px] top-[1325.5px] w-[264px] overflow-hidden">
        <img
          alt=""
          className="absolute inset-0 max-w-none object-cover size-full"
          src={imgs[5] || "/templates/elegan_brown/gallery-3.png"}
        />
      </div>
      <div className="absolute h-[451.5px] left-[306px] top-[1325.5px] w-[264px] overflow-hidden">
        <img
          alt=""
          className="absolute inset-0 max-w-none object-cover size-full"
          src={imgs[6] || "/templates/elegan_brown/gallery-3.png"}
        />
      </div>
    </div>
  );
};

CraftEleganBrownGallerySection.craft = {
  displayName: "Elegan Brown Gallery",
  rules: { canDrag: () => true, canDrop: () => true },
};

// 18.7 Elegan Brown Buku Tamu / Wishes & RSVP Section (721:746 & 721:720 - 585 x 620)
export const CraftEleganBrownWishesSection: UserComponent<any> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.wishes || props;
  const title = data.title ?? props.title ?? "Buku Tamu";

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-wishes"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`bg-white h-[620px] overflow-clip relative shrink-0 w-full max-w-[585px] mx-auto cursor-pointer transition-all ${
        selected
          ? "ring-2 ring-[#624830] ring-offset-2 ring-offset-white"
          : "hover:outline hover:outline-dashed hover:outline-[#624830]/60"
      }`}
    >
      <div
        className="absolute flex flex-col left-[128px] right-[100.43px] top-[16px] h-[60px] justify-center not-italic text-[#8c6f55] text-[36px] text-center"
        style={{ fontFamily: ELEGAN_BROWN_FONTS.alexBrush }}
      >
        <p className="leading-[60px]">{title}</p>
      </div>
      <div className="absolute aspect-[171/10.8] left-[221px] right-[193px] top-[64px]">
        <img
          alt=""
          className="absolute left-0 max-w-none size-full top-0"
          src="/templates/elegan_brown/divider-ornament.png"
        />
      </div>
      <div className="absolute bg-[#f5f3ee] border-[#e0dcd1] border-[1.5px] border-solid left-[29px] right-[16px] top-[100px] h-[490.5px] overflow-clip rounded-[15px]">
        <div className="flex items-center gap-2 px-3 pt-3">
          <span className="text-[#624830] text-[18px]">🕊️</span>
          <p
            className="font-bold text-[#624830] text-[21px] leading-[31.5px]"
            style={{ fontFamily: ELEGAN_BROWN_FONTS.poppins }}
          >
            Ucapan &amp; Doa
          </p>
        </div>
        <div className="absolute border-[#e0dcd1] border-solid border-t-[1.5px] h-[429px] left-0 right-0 top-[49.5px]">
          <div className="absolute h-[363px] left-[22.5px] right-[22.5px] top-[27px]">
            <div className="absolute bg-white border-[#e0dcd1] border-[1.5px] border-solid h-[42px] left-0 right-0 top-0 flex items-center px-[18px]">
              <p
                className="text-[#bbb] text-[21px]"
                style={{ fontFamily: ELEGAN_BROWN_FONTS.poppins }}
              >
                Nama
              </p>
            </div>
            <div className="absolute bg-white border-[#e0dcd1] border-[1.5px] border-solid h-[105px] left-0 right-0 top-[79.5px] p-[9px]">
              <p
                className="text-[#bbb] text-[21px]"
                style={{ fontFamily: ELEGAN_BROWN_FONTS.poppins }}
              >
                Tulis Ucapan &amp; Doa
              </p>
            </div>
            <div className="absolute bg-white border-[#e0dcd1] border-[1.5px] border-solid h-[42px] left-0 right-0 top-[229.5px] flex items-center px-[7.5px]">
              <p
                className="text-[#625b4f] text-[21px]"
                style={{ fontFamily: ELEGAN_BROWN_FONTS.poppins }}
              >
                Konfirmasi Kehadiran
              </p>
            </div>
            <div className="absolute bg-[#624830] h-[46.5px] left-0 rounded-[4.5px] top-[291px] px-6 flex items-center justify-center">
              <p
                className="font-bold text-[21px] text-white"
                style={{ fontFamily: ELEGAN_BROWN_FONTS.poppins }}
              >
                Kirim
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

CraftEleganBrownWishesSection.craft = {
  displayName: "Elegan Brown Wishes",
  rules: { canDrag: () => true, canDrop: () => true },
};

// 18.8 Elegan Brown Amplop Digital / Gift Section (721:771 - 585 x 950)
export const CraftEleganBrownGiftSection: UserComponent<any> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.gift || props;
  const title = data.title ?? props.title ?? "Amplop Digital";
  const introText =
    data.introText ??
    props.introText ??
    "Doa restu Bapak/Ibu/Saudara/i adalah hadiah terindah bagi kami. Bila ingin memberikan tanda kasih, dapat melalui rekening berikut:";
  const bankName = data.bankName ?? props.bankName ?? "BANK BCA";
  const accountNumber =
    data.accountNumber ?? props.accountNumber ?? "1234 5678 90";
  const accountHolder =
    data.accountHolder ?? props.accountHolder ?? "Luna Maya Sugeng";

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-digital-gift"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`bg-white h-[950px] overflow-clip relative shrink-0 w-full max-w-[585px] mx-auto cursor-pointer transition-all ${
        selected
          ? "ring-2 ring-[#624830] ring-offset-2 ring-offset-white"
          : "hover:outline hover:outline-dashed hover:outline-[#624830]/60"
      }`}
    >
      <div className="relative h-[650px] w-[585px]">
        <p
          className="-translate-x-1/2 absolute leading-[normal] left-[292.5px] not-italic text-[#8c6f55] text-[54px] text-center top-0 w-[585px]"
          style={{ fontFamily: ELEGAN_BROWN_FONTS.alexBrush }}
        >
          {title}
        </p>
        <div className="absolute bg-[rgba(98,72,48,0.6)] h-[1.5px] left-[247.5px] top-[74px] w-[90px]" />
        <p
          className="-translate-x-1/2 absolute leading-[1.5] left-[292.5px] not-italic text-[21px] text-black text-center top-[96px] w-[450px]"
          style={{ fontFamily: ELEGAN_BROWN_FONTS.alice }}
        >
          {introText}
        </p>
        <div className="absolute border-[#624830] border-[1.5px] border-solid h-[200px] left-[37.5px] overflow-clip rounded-[22px] top-[215px] w-[510px]">
          <div className="absolute border border-[rgba(98,72,48,0.35)] border-solid h-[180px] left-[8.5px] rounded-[16px] top-[8.5px] w-[490px]" />
          <p
            className="absolute font-bold leading-[normal] left-[32.5px] text-[#624830] text-[32px] top-[28.5px] tracking-[2.56px] whitespace-nowrap"
            style={{ fontFamily: ELEGAN_BROWN_FONTS.cormorant }}
          >
            {bankName}
          </p>
          <p
            className="absolute leading-[normal] left-[32.5px] not-italic text-[#624830] text-[36px] top-[82.5px] tracking-[2.16px] whitespace-nowrap"
            style={{ fontFamily: ELEGAN_BROWN_FONTS.alice }}
          >
            {accountNumber}
          </p>
          <p
            className="absolute leading-[normal] left-[32.5px] not-italic text-[21px] text-[rgba(98,72,48,0.9)] top-[140.5px] whitespace-nowrap"
            style={{ fontFamily: ELEGAN_BROWN_FONTS.alice }}
          >
            a.n. {accountHolder}
          </p>
          <div className="absolute border border-[rgba(98,72,48,0.8)] border-solid h-[42px] left-[324.5px] overflow-clip rounded-[21px] top-[132.5px] w-[150px]">
            <p
              className="-translate-x-1/2 absolute leading-[normal] left-[74px] not-italic text-[#624830] text-[16px] text-center top-[8px] w-[150px]"
              style={{ fontFamily: ELEGAN_BROWN_FONTS.poppins }}
            >
              Salin Nomor
            </p>
          </div>
        </div>
        <div className="absolute border-[#624830] border-[1.5px] border-solid h-[200px] left-[37.5px] overflow-clip rounded-[22px] top-[439px] w-[510px]">
          <div className="absolute border border-[rgba(98,72,48,0.35)] border-solid h-[180px] left-[8.5px] rounded-[16px] top-[8.5px] w-[490px]" />
          <p
            className="absolute font-bold leading-[normal] left-[32.5px] text-[#624830] text-[32px] top-[28.5px] tracking-[2.56px] whitespace-nowrap"
            style={{ fontFamily: ELEGAN_BROWN_FONTS.cormorant }}
          >
            BANK MANDIRI
          </p>
          <p
            className="absolute leading-[normal] left-[32.5px] not-italic text-[#624830] text-[36px] top-[82.5px] tracking-[2.16px] whitespace-nowrap"
            style={{ fontFamily: ELEGAN_BROWN_FONTS.alice }}
          >
            1380 0012 3456 7
          </p>
          <p
            className="absolute leading-[normal] left-[32.5px] not-italic text-[21px] text-[rgba(98,72,48,0.9)] top-[140.5px] whitespace-nowrap"
            style={{ fontFamily: ELEGAN_BROWN_FONTS.alice }}
          >
            a.n. Maxime Bouttier
          </p>
          <div className="absolute border border-[rgba(98,72,48,0.8)] border-solid h-[42px] left-[324.5px] overflow-clip rounded-[21px] top-[132.5px] w-[150px]">
            <p
              className="-translate-x-1/2 absolute leading-[normal] left-[74px] not-italic text-[#624830] text-[16px] text-center top-[8px] w-[150px]"
              style={{ fontFamily: ELEGAN_BROWN_FONTS.poppins }}
            >
              Salin Nomor
            </p>
          </div>
        </div>
      </div>
      <div className="absolute h-[249px] left-[12px] top-[680px] w-[556.77px] overflow-hidden">
        <img
          alt=""
          className="absolute h-[397.52%] left-0 max-w-none top-[-156.52%] w-full object-cover"
          src={liveCtx?.sectionData?.sectionBackgrounds?.["digital-gift"] || "/templates/elegan_brown/closing-banner.png"}
        />
      </div>
    </div>
  );
};

CraftEleganBrownGiftSection.craft = {
  displayName: "Elegan Brown Gift",
  rules: { canDrag: () => true, canDrop: () => true },
};

// 18.9 Elegan Brown Footer / Closing Section (721:763 - 585 x 500)
export const CraftEleganBrownClosingSection: UserComponent<any> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.closing || props;
  const title = data.title ?? props.title ?? "Terima Kasih";
  const message =
    data.message ??
    props.message ??
    "Merupakan kebahagiaan dan kehormatan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu.";
  const coupleName = data.coupleName ?? props.coupleName ?? "Luna & Max";

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-closing"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`bg-white h-[500px] overflow-clip relative shrink-0 w-full max-w-[585px] mx-auto cursor-pointer transition-all ${
        selected
          ? "ring-2 ring-[#624830] ring-offset-2 ring-offset-white"
          : "hover:outline hover:outline-dashed hover:outline-[#624830]/60"
      }`}
    >
      <div className="absolute border-[1.5px] border-[rgba(98,72,48,0.6)] border-solid h-[460px] left-[20px] top-[20px] w-[545px]" />
      <p
        className="-translate-x-1/2 absolute leading-[normal] left-[292.5px] not-italic text-[#624830] text-[68px] text-center top-[60px] w-[585px]"
        style={{ fontFamily: ELEGAN_BROWN_FONTS.alexBrush }}
      >
        {title}
      </p>
      <p
        className="-translate-x-1/2 absolute leading-[1.5] left-[292.5px] not-italic text-[21px] text-[rgba(98,72,48,0.92)] text-center top-[160px] w-[450px]"
        style={{ fontFamily: ELEGAN_BROWN_FONTS.alice }}
      >
        {message}
      </p>
      <p
        className="-translate-x-1/2 absolute leading-[normal] left-[292.5px] not-italic text-[#624830] text-[40px] text-center top-[290px] w-[585px]"
        style={{ fontFamily: ELEGAN_BROWN_FONTS.alexBrush }}
      >
        Kami yang berbahagia,
      </p>
      <p
        className="-translate-x-1/2 absolute font-medium leading-[normal] left-[292.5px] text-[#624830] text-[56px] text-center top-[340px] tracking-[2.24px] w-[585px]"
        style={{ fontFamily: ELEGAN_BROWN_FONTS.cormorant }}
      >
        {coupleName}
      </p>
      <div className="absolute bg-[rgba(98,72,48,0.5)] h-px left-[247.5px] top-[432px] w-[90px]" />
      <p
        className="-translate-x-1/2 absolute leading-[normal] left-[292.5px] not-italic text-[16px] text-[rgba(98,72,48,0.7)] text-center top-[446px] tracking-[0.96px] w-[585px]"
        style={{ fontFamily: ELEGAN_BROWN_FONTS.alice }}
      >
        {`Undangan Digital · ${coupleName} · 2026`}
      </p>
    </div>
  );
};

CraftEleganBrownClosingSection.craft = {
  displayName: "Elegan Brown Closing",
  rules: { canDrag: () => true, canDrop: () => true },
};








// ============================================================================
// 19. SOFT MOCA TEMPLATE (585px - Basic Tier - Cormorant Garamond & Cinzel)
// ============================================================================
import {
  SOFT_MOCA_FONTS,
  SoftMocaMotionStyles,
} from "@/app/(partner)/templates/components/SoftMocaInvitation";

export const CraftSoftMocaContainer: UserComponent<{
  children?: React.ReactNode;
}> = ({ children }) => {
  const {
    connectors: { connect },
  } = useNode();

  return (
    <div
      ref={(dom) => {
        if (dom) connect(dom);
      }}
      className="w-[585px] mx-auto bg-[#f6f3f0] relative overflow-hidden"
    >
      <SoftMocaMotionStyles />
      {children}
    </div>
  );
};

CraftSoftMocaContainer.craft = {
  displayName: "Soft Moca Container",
  rules: { canDrag: () => false, canDrop: () => true },
};

// 19.1 Soft Moca Cover / Hero Section (767:4 - 585 x 1266)
export const CraftSoftMocaCoverSection: UserComponent<any> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.cover || props;
  const theWeddingOf = data.theWeddingOf ?? props.theWeddingOf ?? "THE WEDDING OF";
  const coupleTitle = data.coupleTitle ?? props.coupleTitle ?? "Stephanie & Kevin";
  const inviteeBadge =
    data.inviteeBadge ?? props.inviteeBadge ?? "Kepada Yth. Bapak/Ibu/Saudara/i";
  const inviteeName = data.inviteeName ?? props.inviteeName ?? "Nama Tamu";
  const openButtonText =
    data.openButtonText ?? props.openButtonText ?? "BUKA UNDANGAN";

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-cover"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`bg-[#f6f3f0] h-[1266px] overflow-clip relative shrink-0 w-full max-w-[585px] mx-auto cursor-pointer transition-all ${
        selected
          ? "ring-2 ring-[#8d7666] ring-offset-2 ring-offset-[#f6f3f0]"
          : "hover:outline hover:outline-dashed hover:outline-[#8d7666]/60"
      }`}
    >
      <div className="absolute bg-gradient-to-b from-[#ece6dd] h-[810px] left-0 overflow-clip rounded-bl-[292.5px] rounded-br-[292.5px] to-[#d6ccbf] top-0 w-[585px]">
        <div className="absolute h-[894px] left-[-86px] top-[-14px] w-[671px]">
          <img
            alt={coupleTitle}
            className="absolute inset-0 max-w-none object-cover pointer-events-none size-full"
            src={data.heroImage || props.heroImage || "/templates/soft_moca/hero-photo.png"}
          />
        </div>
      </div>

      <div className="absolute h-[160px] left-[-16px] top-[738px] w-[200px] pointer-events-none soft-moca-splash-left">
        <img
          alt=""
          className="absolute block inset-0 max-w-none size-full"
          src="/templates/soft_moca/ornamen-percikan-emas.svg"
        />
      </div>

      <div className="absolute flex h-[160px] items-center justify-center left-[412px] top-[738px] w-[200px] pointer-events-none soft-moca-splash-right">
        <div className="-scale-y-100 flex-none rotate-180">
          <div className="h-[160px] relative w-[200px]">
            <img
              alt=""
              className="absolute block inset-0 max-w-none size-full"
              src="/templates/soft_moca/ornamen-percikan-emas-right.svg"
            />
          </div>
        </div>
      </div>

      <p
        className="-translate-x-1/2 absolute font-normal leading-normal left-[292.5px] text-[#8d7666] text-[16.5px] text-center top-[864px] tracking-[4.95px] w-[585px]"
        style={{ fontFamily: SOFT_MOCA_FONTS.cinzel }}
      >
        {theWeddingOf}
      </p>

      <p
        className="-translate-x-1/2 absolute font-medium leading-normal left-[292.5px] text-[#5c4e41] text-[57px] text-center top-[898px] tracking-[0.57px] w-[585px]"
        style={{ fontFamily: SOFT_MOCA_FONTS.cormorant }}
      >
        {coupleTitle}
      </p>

      <div className="absolute bg-[#5c4e41] drop-shadow-[0px_8px_9px_rgba(92,77,64,0.3)] h-[60px] left-[157.5px] rounded-[30px] top-[990px] w-[270px] flex items-center justify-center">
        <p
          className="font-bold leading-normal text-[#f6f3f0] text-[16px] text-center tracking-[2.56px]"
          style={{ fontFamily: SOFT_MOCA_FONTS.cinzel }}
        >
          {openButtonText}
        </p>
      </div>

      <p
        className="-translate-x-1/2 absolute font-normal italic leading-normal left-[292.5px] text-[22.5px] text-[rgba(92,78,65,0.85)] text-center top-[1100px] w-[585px]"
        style={{ fontFamily: SOFT_MOCA_FONTS.cormorant }}
      >
        {inviteeBadge}
      </p>
      <p
        className="-translate-x-1/2 absolute font-semibold leading-normal left-[292.5px] text-[#5c4e41] text-[33px] text-center top-[1132px] w-[585px]"
        style={{ fontFamily: SOFT_MOCA_FONTS.cormorant }}
      >
        {inviteeName}
      </p>

      <div className="absolute h-[10.5px] left-[280.5px] top-[1223px] w-[24px] soft-moca-chevron-bounce">
        <img
          alt=""
          className="block max-w-none size-full"
          src="/templates/soft_moca/chevron-down.svg"
        />
      </div>
    </div>
  );
};

CraftSoftMocaCoverSection.craft = {
  displayName: "Soft Moca Cover",
  rules: { canDrag: () => true, canDrop: () => true },
};

// 19.2 Soft Moca Salam / Opening Section (767:35 - 585 x 846)
export const CraftSoftMocaOpeningSection: UserComponent<any> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.opening || props;
  const heading = data.salamTitle ?? props.salamTitle ?? "SALAM SEJAHTERA";
  const body =
    data.salamBody ??
    props.salamBody ??
    "Dengan memohon rahmat dan restu Tuhan Yang Maha Esa, kami mengundang Bapak/Ibu/Saudara/i untuk berbagi sukacita di hari istimewa kami.";
  const verse = data.bismillah ?? props.bismillah ?? "Markus 10:9";

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-opening"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`bg-gradient-to-b from-[#8d7666] h-[846px] overflow-clip relative shrink-0 to-[#5c4e41] w-full max-w-[585px] mx-auto cursor-pointer transition-all ${
        selected
          ? "ring-2 ring-[#ece6dd] ring-offset-2 ring-offset-[#5c4e41]"
          : "hover:outline hover:outline-dashed hover:outline-[#ece6dd]/60"
      }`}
    >
      <div className="absolute border-[1.5px] border-[rgba(236,230,221,0.9)] border-solid flex items-center justify-center left-[223.5px] overflow-clip rounded-[69px] size-[138px] top-[108px]">
        <p
          className="font-medium leading-none text-[#f6f3f0] text-[39px] text-center tracking-[2.34px] whitespace-nowrap"
          style={{ fontFamily: SOFT_MOCA_FONTS.cormorant }}
        >
          <span>S </span>
          <span className="italic">&amp;</span>
          <span> K</span>
        </p>
      </div>

      <p
        className="-translate-x-1/2 absolute font-normal leading-normal left-[292.5px] text-[#ece6dd] text-[16.5px] text-center top-[279px] tracking-[5.28px] whitespace-nowrap"
        style={{ fontFamily: SOFT_MOCA_FONTS.cinzel }}
      >
        {heading}
      </p>

      <p
        className="-translate-x-1/2 absolute font-medium leading-[1.5] left-[292.5px] text-[28.5px] text-[rgba(246,243,240,0.95)] text-center top-[334px] w-[465px]"
        style={{ fontFamily: SOFT_MOCA_FONTS.cormorant }}
      >
        {body}
      </p>

      <div className="absolute h-[9px] left-[201px] top-[539px] w-[183px]">
        <img
          alt=""
          className="absolute block inset-0 max-w-none size-full"
          src="/templates/soft_moca/pembatas-salam.svg"
        />
      </div>

      <div
        className="-translate-x-1/2 absolute font-normal italic leading-[1.45] left-[292.5px] text-[#f6f3f0] text-[34.5px] text-center top-[581px] w-[465px]"
        style={{ fontFamily: SOFT_MOCA_FONTS.cormorant }}
      >
        <p className="mb-0">“Apa yang telah dipersatukan Allah,</p>
        <p>janganlah diceraikan manusia.”</p>
      </div>

      <p
        className="-translate-x-1/2 absolute font-normal leading-normal left-[292.5px] text-[18px] text-[rgba(246,243,240,0.8)] text-center top-[714px] tracking-[4.32px] whitespace-nowrap"
        style={{ fontFamily: SOFT_MOCA_FONTS.cinzel }}
      >
        {verse}
      </p>
    </div>
  );
};

CraftSoftMocaOpeningSection.craft = {
  displayName: "Soft Moca Opening",
  rules: { canDrag: () => true, canDrop: () => true },
};

// 19.3 Soft Moca Mempelai Section (767:48 - 585 x 1812)
export const CraftSoftMocaCoupleSection: UserComponent<any> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.couple || props;
  const tagline = data.tagline ?? props.tagline ?? "MEMPELAI";
  const brideFullName = data.brideFullName ?? props.brideFullName ?? "STEPHANIE";
  const brideParents =
    data.brideParents ?? props.brideParents ?? "Bapak Nama Ayah\n& Ibu Nama Ibu";
  const groomFullName = data.groomFullName ?? props.groomFullName ?? "KEVIN";
  const groomParents =
    data.groomParents ?? props.groomParents ?? "Bapak Nama Ayah\n& Ibu Nama Ibu";

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-bride-groom"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`bg-[#f6f3f0] flex flex-col gap-[39px] items-center overflow-clip pb-[114px] pt-[108px] px-[48px] relative shrink-0 w-full max-w-[585px] mx-auto cursor-pointer transition-all ${
        selected
          ? "ring-2 ring-[#8d7666] ring-offset-2 ring-offset-[#f6f3f0]"
          : "hover:outline hover:outline-dashed hover:outline-[#8d7666]/60"
      }`}
    >
      <p
        className="font-normal leading-normal text-[#8d7666] text-[16.5px] text-center tracking-[5.28px] whitespace-nowrap"
        style={{ fontFamily: SOFT_MOCA_FONTS.cinzel }}
      >
        {tagline}
      </p>

      <div className="bg-white flex flex-col gap-[18px] items-center overflow-clip pb-[39px] pt-[21px] px-[21px] relative rounded-[9px] shadow-[0px_15px_39px_0px_rgba(92,77,64,0.16)] shrink-0">
        <div className="bg-gradient-to-b from-[#ece6dd] h-[450px] overflow-clip relative rounded-[6px] shrink-0 to-[#d6ccbf] w-[378px]">
          <div className="absolute h-[466px] left-[0.5px] top-0 w-[378px]">
            <img
              alt={brideFullName}
              className="absolute inset-0 max-w-none object-cover pointer-events-none size-full"
              src={data.brideImage || props.brideImage || "/templates/soft_moca/bride-photo.png"}
            />
          </div>
        </div>
        <p
          className="font-normal leading-normal text-[#5c4e41] text-[27px] text-center tracking-[2.7px] whitespace-nowrap"
          style={{ fontFamily: SOFT_MOCA_FONTS.cinzel }}
        >
          {brideFullName}
        </p>
        <p
          className="font-normal italic leading-normal text-[#8d7666] text-[22.5px] text-center whitespace-nowrap"
          style={{ fontFamily: SOFT_MOCA_FONTS.cormorant }}
        >
          Putri dari
        </p>
        <div
          className="font-semibold leading-[1.4] text-[#5c4e41] text-[22.5px] text-center w-[345px] whitespace-pre-line"
          style={{ fontFamily: SOFT_MOCA_FONTS.cormorant }}
        >
          {brideParents}
        </div>
      </div>

      <p
        className="font-normal italic leading-normal text-[#9d8b7d] text-[60px] text-center whitespace-nowrap"
        style={{ fontFamily: SOFT_MOCA_FONTS.cormorant }}
      >
        &amp;
      </p>

      <div className="bg-white flex flex-col gap-[18px] items-center overflow-clip pb-[39px] pt-[21px] px-[21px] relative rounded-[9px] shadow-[0px_15px_39px_0px_rgba(92,77,64,0.16)] shrink-0">
        <div className="bg-gradient-to-b from-[#ece6dd] h-[450px] overflow-clip relative rounded-[6px] shrink-0 to-[#d6ccbf] w-[378px]">
          <div className="absolute h-[479px] left-[-5.5px] top-0 w-[384px]">
            <img
              alt={groomFullName}
              className="absolute inset-0 max-w-none object-cover pointer-events-none size-full"
              src={data.groomImage || props.groomImage || "/templates/soft_moca/groom-photo.png"}
            />
          </div>
        </div>
        <p
          className="font-normal leading-normal text-[#5c4e41] text-[27px] text-center tracking-[2.7px] whitespace-nowrap"
          style={{ fontFamily: SOFT_MOCA_FONTS.cinzel }}
        >
          {groomFullName}
        </p>
        <p
          className="font-normal italic leading-normal text-[#8d7666] text-[22.5px] text-center whitespace-nowrap"
          style={{ fontFamily: SOFT_MOCA_FONTS.cormorant }}
        >
          Putra dari
        </p>
        <div
          className="font-semibold leading-[1.4] text-[#5c4e41] text-[22.5px] text-center w-[345px] whitespace-pre-line"
          style={{ fontFamily: SOFT_MOCA_FONTS.cormorant }}
        >
          {groomParents}
        </div>
      </div>
    </div>
  );
};

CraftSoftMocaCoupleSection.craft = {
  displayName: "Soft Moca Couple",
  rules: { canDrag: () => true, canDrop: () => true },
};

// 19.4 Soft Moca Acara Section (767:65 - 585 x 698)
export const CraftSoftMocaEventDetailsSection: UserComponent<any> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.eventDetails || props;
  const tagline = data.tagline ?? props.tagline ?? "WAKTU & TEMPAT";
  const resepsiTitle = data.resepsiTitle ?? props.resepsiTitle ?? "RESEPSI";
  const resepsiDate =
    data.resepsiDate ?? props.resepsiDate ?? "Sabtu, 20 Maret 2027";
  const resepsiTime = data.resepsiTime ?? props.resepsiTime ?? "Pukul 18.00 WIB";
  const resepsiVenue = data.resepsiVenue ?? props.resepsiVenue ?? "Nama Tempat";
  const resepsiAddress =
    data.resepsiAddress ?? props.resepsiAddress ?? "Jl. Alamat Lengkap, Kota";

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-event-details"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`bg-[#5c4e41] flex flex-col gap-[39px] items-center overflow-clip pb-[114px] pt-[108px] px-[48px] relative shrink-0 w-full max-w-[585px] mx-auto cursor-pointer transition-all ${
        selected
          ? "ring-2 ring-[#ece6dd] ring-offset-2 ring-offset-[#5c4e41]"
          : "hover:outline hover:outline-dashed hover:outline-[#ece6dd]/60"
      }`}
    >
      <p
        className="font-normal leading-normal text-[#ece6dd] text-[16.5px] text-center tracking-[5.28px] whitespace-nowrap"
        style={{ fontFamily: SOFT_MOCA_FONTS.cinzel }}
      >
        {tagline}
      </p>

      <div className="bg-[#ece6dd] flex flex-col gap-[21px] items-center overflow-clip px-[36px] py-[54px] relative rounded-[39px] shrink-0 w-[489px]">
        <div className="flex flex-col gap-[12px] items-center overflow-clip relative shrink-0">
          <p
            className="font-normal leading-normal text-[#8d7666] text-[28.5px] text-center tracking-[3.99px] whitespace-nowrap"
            style={{ fontFamily: SOFT_MOCA_FONTS.cinzel }}
          >
            {resepsiTitle}
          </p>
          <p
            className="font-semibold leading-normal text-[#5c4e41] text-[30px] text-center whitespace-nowrap"
            style={{ fontFamily: SOFT_MOCA_FONTS.cormorant }}
          >
            {resepsiDate}
          </p>
          <p
            className="font-medium leading-normal text-[24px] text-[rgba(92,78,65,0.85)] text-center whitespace-nowrap"
            style={{ fontFamily: SOFT_MOCA_FONTS.cormorant }}
          >
            {resepsiTime}
          </p>
          <div
            className="font-medium leading-[1.4] text-[22.5px] text-[rgba(92,78,65,0.7)] text-center w-[375px]"
            style={{ fontFamily: SOFT_MOCA_FONTS.cormorant }}
          >
            <p className="mb-0">{resepsiVenue}</p>
            <p>{resepsiAddress}</p>
          </div>
          <div className="border-[#8d7666] border-[1.5px] border-solid flex items-center justify-center overflow-clip px-[45px] py-[19.5px] relative rounded-[39px] shrink-0 mt-2">
            <p
              className="font-bold leading-normal text-[#8d7666] text-[16.5px] text-center tracking-[2.64px] whitespace-nowrap"
              style={{ fontFamily: SOFT_MOCA_FONTS.cinzel }}
            >
              LIHAT LOKASI
            </p>
          </div>
        </div>
        <div className="h-[9px] relative shrink-0 w-[183px]">
          <img
            alt=""
            className="absolute block inset-0 max-w-none size-full"
            src="/templates/soft_moca/pembatas-acara.svg"
          />
        </div>
      </div>
    </div>
  );
};

CraftSoftMocaEventDetailsSection.craft = {
  displayName: "Soft Moca Event Details",
  rules: { canDrag: () => true, canDrop: () => true },
};

// 19.5 Soft Moca Countdown Section (767:81 - 585 x 385)
export const CraftSoftMocaCountdownSection: UserComponent<any> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.countdown || props;
  const tagline = data.tagline ?? props.tagline ?? "MENUJU HARI BAHAGIA";
  const days = data.days ?? props.days ?? "145";
  const hours = data.hours ?? props.hours ?? "08";
  const minutes = data.minutes ?? props.minutes ?? "32";
  const seconds = data.seconds ?? props.seconds ?? "15";

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-countdown"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`bg-[#f6f3f0] flex flex-col gap-[36px] items-center overflow-clip px-[48px] py-[96px] relative shrink-0 w-full max-w-[585px] mx-auto cursor-pointer transition-all border-b-2 border-[rgba(236,230,221,0.6)] ${
        selected
          ? "ring-2 ring-[#8d7666] ring-offset-2 ring-offset-[#f6f3f0]"
          : "hover:outline hover:outline-dashed hover:outline-[#8d7666]/60"
      }`}
    >
      <p
        className="font-normal leading-normal text-[#8d7666] text-[16.5px] text-center tracking-[5.28px] whitespace-nowrap"
        style={{ fontFamily: SOFT_MOCA_FONTS.cinzel }}
      >
        {tagline}
      </p>
      <div className="flex gap-[18px] items-start overflow-clip relative shrink-0">
        {[
          { value: days, label: "HARI" },
          { value: hours, label: "JAM" },
          { value: minutes, label: "MENIT" },
          { value: seconds, label: "DETIK" },
        ].map((item) => (
          <div
            key={item.label}
            className="flex flex-col gap-[12px] items-center overflow-clip relative shrink-0"
          >
            <div className="bg-[#f6f3f0] border-[1.5px] border-[rgba(141,118,102,0.7)] border-solid flex items-center justify-center overflow-clip relative rounded-[52.5px] shrink-0 size-[105px]">
              <p
                className="font-normal leading-normal text-[#5c4e41] text-[33px] text-center whitespace-nowrap"
                style={{ fontFamily: SOFT_MOCA_FONTS.cinzel }}
              >
                {item.value}
              </p>
            </div>
            <p
              className="font-normal leading-normal text-[#8d7666] text-[13.5px] text-center tracking-[2.7px] whitespace-nowrap"
              style={{ fontFamily: SOFT_MOCA_FONTS.cinzel }}
            >
              {item.label}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};

CraftSoftMocaCountdownSection.craft = {
  displayName: "Soft Moca Countdown",
  rules: { canDrag: () => true, canDrop: () => true },
};

// 19.6 Soft Moca Galeri Section (767:101 - 585 x 1480)
export const CraftSoftMocaGallerySection: UserComponent<any> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.gallery || props;
  const tagline = data.tagline ?? props.tagline ?? "GALERI";
  const imgs: string[] = Array.isArray(data.images) ? data.images : [];

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-gallery"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`bg-[#f6f3f0] flex flex-col gap-[33px] items-center overflow-clip px-[36px] py-[108px] relative shrink-0 w-full max-w-[585px] mx-auto cursor-pointer transition-all ${
        selected
          ? "ring-2 ring-[#8d7666] ring-offset-2 ring-offset-[#f6f3f0]"
          : "hover:outline hover:outline-dashed hover:outline-[#8d7666]/60"
      }`}
    >
      <p
        className="font-normal leading-normal text-[#8d7666] text-[16.5px] text-center tracking-[5.28px] whitespace-nowrap"
        style={{ fontFamily: SOFT_MOCA_FONTS.cinzel }}
      >
        {tagline}
      </p>

      <div className="flex gap-[18px] items-start overflow-clip relative shrink-0">
        <div className="bg-gradient-to-b from-[#ece6dd] h-[513px] overflow-clip relative rounded-[10px] shrink-0 to-[#d6ccbf] w-[247.5px]">
          <img
            alt="Galeri 1"
            className="absolute inset-0 max-w-none object-cover pointer-events-none size-full"
            src={imgs[0] || "/templates/soft_moca/gallery-1.png"}
          />
        </div>
        <div className="flex flex-col gap-[18px] items-center overflow-clip relative shrink-0">
          <div className="bg-gradient-to-b from-[#ece6dd] overflow-clip relative rounded-[18px] shrink-0 size-[247.5px] to-[#d6ccbf]">
            <img
              alt="Galeri 2"
              className="absolute inset-0 max-w-none object-cover pointer-events-none size-full"
              src={imgs[1] || "/templates/soft_moca/gallery-2.png"}
            />
          </div>
          <div className="bg-gradient-to-b from-[#ece6dd] overflow-clip relative rounded-[18px] shrink-0 size-[247.5px] to-[#d6ccbf]">
            <img
              alt="Galeri 3"
              className="absolute inset-0 max-w-none object-cover pointer-events-none size-full"
              src={imgs[2] || "/templates/soft_moca/gallery-3.png"}
            />
          </div>
        </div>
      </div>

      <div className="bg-gradient-to-b from-[#ece6dd] h-[315px] overflow-clip relative rounded-[18px] shrink-0 to-[#d6ccbf] w-[513px]">
        <img
          alt="Galeri 4"
          className="absolute inset-0 max-w-none object-cover pointer-events-none size-full"
          src={imgs[3] || "/templates/soft_moca/gallery-4.png"}
        />
      </div>

      <div className="bg-gradient-to-b from-[#ece6dd] h-[315px] overflow-clip relative rounded-[18px] shrink-0 to-[#d6ccbf] w-[513px]">
        <img
          alt="Galeri 5"
          className="absolute inset-0 max-w-none object-cover pointer-events-none size-full"
          src={imgs[4] || "/templates/soft_moca/gallery-5.png"}
        />
      </div>
    </div>
  );
};

CraftSoftMocaGallerySection.craft = {
  displayName: "Soft Moca Gallery",
  rules: { canDrag: () => true, canDrop: () => true },
};

// 19.7 Soft Moca Hadiah Pernikahan Section (Top half of 767:117)
export const CraftSoftMocaGiftSection: UserComponent<any> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.gift || props;
  const tagline = data.tagline ?? props.tagline ?? "HADIAH PERNIKAHAN";
  const introText =
    data.introText ??
    props.introText ??
    "Doa restu Anda adalah hadiah terindah. Bila ingin memberi tanda kasih, dapat melalui:";
  const bankName = data.bankName ?? props.bankName ?? "BANK NAMA";
  const accountNumber =
    data.accountNumber ?? props.accountNumber ?? "0000 0000 0000";
  const accountHolder =
    data.accountHolder ?? props.accountHolder ?? "Stephanie";

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-digital-gift"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`bg-gradient-to-b from-[#8d7666] to-[#746253] flex flex-col gap-[33px] items-center overflow-clip pt-[108px] pb-[48px] px-[48px] relative shrink-0 w-full max-w-[585px] mx-auto cursor-pointer transition-all ${
        selected
          ? "ring-2 ring-[#ece6dd] ring-offset-2 ring-offset-[#5c4e41]"
          : "hover:outline hover:outline-dashed hover:outline-[#ece6dd]/60"
      }`}
    >
      <p
        className="font-normal leading-normal text-[#ece6dd] text-[16.5px] text-center tracking-[5.28px] whitespace-nowrap"
        style={{ fontFamily: SOFT_MOCA_FONTS.cinzel }}
      >
        {tagline}
      </p>
      <p
        className="font-medium leading-[1.5] text-[27px] text-[rgba(246,243,240,0.95)] text-center w-[450px]"
        style={{ fontFamily: SOFT_MOCA_FONTS.cormorant }}
      >
        {introText}
      </p>
      <div className="bg-[#ece6dd] flex flex-col gap-[9px] h-[225px] items-start justify-center leading-normal overflow-clip px-[39px] py-[36px] relative rounded-[27px] shrink-0 w-[477px]">
        <p
          className="font-bold text-[#8d7666] text-[19.5px] tracking-[3.9px]"
          style={{ fontFamily: SOFT_MOCA_FONTS.cinzel }}
        >
          {bankName}
        </p>
        <p
          className="font-normal text-[#5c4e41] text-[33px] tracking-[2.64px]"
          style={{ fontFamily: SOFT_MOCA_FONTS.cinzel }}
        >
          {accountNumber}
        </p>
        <p
          className="font-semibold text-[#5c4e41] text-[24px]"
          style={{ fontFamily: SOFT_MOCA_FONTS.cormorant }}
        >
          a.n. {accountHolder}
        </p>
      </div>
      <div className="border-[1.5px] border-[rgba(236,230,221,0.8)] border-solid flex items-center justify-center overflow-clip px-[45px] py-[19.5px] relative rounded-[39px] shrink-0">
        <p
          className="font-bold leading-normal text-[#ece6dd] text-[16.5px] text-center tracking-[2.64px] whitespace-nowrap"
          style={{ fontFamily: SOFT_MOCA_FONTS.cinzel }}
        >
          SALIN NOMOR
        </p>
      </div>
      <div className="h-[9px] relative shrink-0 w-[183px]">
        <img
          alt=""
          className="absolute block inset-0 max-w-none size-full"
          src="/templates/soft_moca/pembatas-hadiah.svg"
        />
      </div>
    </div>
  );
};

CraftSoftMocaGiftSection.craft = {
  displayName: "Soft Moca Gift",
  rules: { canDrag: () => true, canDrop: () => true },
};

// 19.8 Soft Moca RSVP Section (Bottom half of 767:117)
export const CraftSoftMocaRsvpSection: UserComponent<any> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.rsvp || props;
  const tagline = data.tagline ?? props.tagline ?? "KONFIRMASI KEHADIRAN";

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-rsvp"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`bg-gradient-to-b from-[#746253] to-[#5c4e41] flex flex-col gap-[33px] items-center overflow-clip pt-[18px] pb-[114px] px-[48px] relative shrink-0 w-full max-w-[585px] mx-auto cursor-pointer transition-all ${
        selected
          ? "ring-2 ring-[#ece6dd] ring-offset-2 ring-offset-[#5c4e41]"
          : "hover:outline hover:outline-dashed hover:outline-[#ece6dd]/60"
      }`}
    >
      <p
        className="font-normal leading-normal text-[#ece6dd] text-[16.5px] text-center tracking-[5.28px] whitespace-nowrap"
        style={{ fontFamily: SOFT_MOCA_FONTS.cinzel }}
      >
        {tagline}
      </p>
      <div className="bg-[rgba(246,243,240,0.12)] border-[1.5px] border-[rgba(236,230,221,0.6)] border-solid flex h-[150px] items-start overflow-clip pl-[27px] pt-[24px] relative rounded-[21px] shrink-0 w-full">
        <p
          className="font-normal italic leading-normal text-[24px] text-[rgba(236,230,221,0.85)] whitespace-nowrap"
          style={{ fontFamily: SOFT_MOCA_FONTS.cormorant }}
        >
          Tulis ucapan &amp; doa…
        </p>
      </div>
      <div className="flex gap-[15px] items-center overflow-clip relative shrink-0">
        <div className="bg-[#ece6dd] border-[#ece6dd] border-[1.5px] border-solid flex items-start overflow-clip px-[39px] py-[18px] relative rounded-[36px] shrink-0">
          <p
            className="font-semibold leading-normal text-[#5c4e41] text-[24px] text-center whitespace-nowrap"
            style={{ fontFamily: SOFT_MOCA_FONTS.cormorant }}
          >
            Hadir
          </p>
        </div>
        <div className="border-[1.5px] border-[rgba(236,230,221,0.7)] border-solid flex items-start overflow-clip px-[39px] py-[18px] relative rounded-[36px] shrink-0">
          <p
            className="font-semibold leading-normal text-[#f6f3f0] text-[24px] text-center whitespace-nowrap"
            style={{ fontFamily: SOFT_MOCA_FONTS.cormorant }}
          >
            Tidak Hadir
          </p>
        </div>
      </div>
      <div className="bg-[#ece6dd] flex items-center justify-center overflow-clip px-[45px] py-[19.5px] relative rounded-[39px] shrink-0">
        <p
          className="font-bold leading-normal text-[#5c4e41] text-[16.5px] text-center tracking-[2.64px] whitespace-nowrap"
          style={{ fontFamily: SOFT_MOCA_FONTS.cinzel }}
        >
          KIRIM KONFIRMASI
        </p>
      </div>
    </div>
  );
};

CraftSoftMocaRsvpSection.craft = {
  displayName: "Soft Moca RSVP",
  rules: { canDrag: () => true, canDrop: () => true },
};

// 19.9 Soft Moca Penutup / Closing Section (767:142 - 585 x 935)
export const CraftSoftMocaClosingSection: UserComponent<any> = (props) => {
  const liveCtx = useContext(BuilderLiveContext);
  const data = liveCtx?.sectionData?.closing || props;
  const title = data.title ?? props.title ?? "Terima Kasih";
  const message =
    data.message ?? props.message ?? "Atas kehadiran dan doa restu Anda";
  const coupleName = data.coupleName ?? props.coupleName ?? "Stephanie & Kevin";

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id="section-closing"
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`bg-[#f6f3f0] flex flex-col gap-[33px] items-center overflow-clip pb-[96px] relative shrink-0 w-full max-w-[585px] mx-auto cursor-pointer transition-all ${
        selected
          ? "ring-2 ring-[#8d7666] ring-offset-2 ring-offset-[#f6f3f0]"
          : "hover:outline hover:outline-dashed hover:outline-[#8d7666]/60"
      }`}
    >
      <div className="bg-gradient-to-b from-[#ece6dd] h-[600px] overflow-clip relative rounded-bl-[292.5px] rounded-br-[292.5px] shrink-0 to-[#d6ccbf] w-[585px]">
        <div className="absolute h-[789px] left-[-4px] top-[-95px] w-[593px]">
          <img
            alt="Terima Kasih"
            className="absolute inset-0 max-w-none object-cover pointer-events-none size-full"
            src={liveCtx?.sectionData?.sectionBackgrounds?.closing || "/templates/soft_moca/closing-photo.png"}
          />
        </div>
      </div>
      <p
        className="font-normal italic leading-normal text-[#5c4e41] text-[60px] text-center whitespace-nowrap"
        style={{ fontFamily: SOFT_MOCA_FONTS.cormorant }}
      >
        {title}
      </p>
      <p
        className="font-medium leading-normal text-[#8d7666] text-[25.5px] text-center w-[450px]"
        style={{ fontFamily: SOFT_MOCA_FONTS.cormorant }}
      >
        {message}
      </p>
      <p
        className="font-normal leading-normal text-[#5c4e41] text-[27px] text-center tracking-[3.78px] whitespace-nowrap"
        style={{ fontFamily: SOFT_MOCA_FONTS.cinzel }}
      >
        {coupleName}
      </p>
    </div>
  );
};

CraftSoftMocaClosingSection.craft = {
  displayName: "Soft Moca Closing",
  rules: { canDrag: () => true, canDrop: () => true },
};

// ============================================================================
// 20. PRO TIER TEMPLATES COLLECTION (11 TEMPLATES - 430px)
// ============================================================================
import {
  ProTemplateSectionView,
  PRO_TEMPLATE_META,
  type ProTemplateSlug,
} from "@/app/(partner)/templates/components/ProTemplateRenderer";

export const CraftProTemplateContainer: UserComponent<{
  themeSlug?: ProTemplateSlug;
  children?: React.ReactNode;
}> = ({ themeSlug = "pro-crimson-floral", children }) => {
  const {
    connectors: { connect },
  } = useNode();
  const meta = PRO_TEMPLATE_META[themeSlug] || PRO_TEMPLATE_META["pro-crimson-floral"];

  return (
    <div
      ref={(dom) => {
        if (dom) connect(dom);
      }}
      className="w-[430px] mx-auto relative overflow-hidden flex flex-col"
      style={{ backgroundColor: meta.bgColor }}
    >
      {children}
    </div>
  );
};

CraftProTemplateContainer.craft = {
  displayName: "Pro Template Container",
  rules: { canDrag: () => false, canDrop: () => true },
};

export const CraftProTemplateSection: UserComponent<{
  themeSlug: ProTemplateSlug;
  sectionKey: string;
}> = ({ themeSlug, sectionKey }) => {
  const liveCtx = useContext(BuilderLiveContext);
  const guestName = liveCtx?.sectionData?.cover?.inviteeName ?? "Tamu Undangan";

  const {
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({
    selected: node.events.selected,
  }));

  return (
    <div
      id={`section-${sectionKey}`}
      ref={(dom) => {
        if (dom) connect(drag(dom));
      }}
      className={`w-[430px] relative cursor-pointer transition-all ${
        selected
          ? "ring-2 ring-[#f5a638] ring-offset-1"
          : "hover:outline hover:outline-dashed hover:outline-[#f5a638]/60"
      }`}
    >
      <ProTemplateSectionView
        themeSlug={themeSlug}
        sectionKey={sectionKey}
        guestName={guestName}
        liveSectionData={liveCtx?.sectionData}
      />
    </div>
  );
};

CraftProTemplateSection.craft = {
  displayName: "Pro Template Section",
  rules: { canDrag: () => true, canDrop: () => true },
};
