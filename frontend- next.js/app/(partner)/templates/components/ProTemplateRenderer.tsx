"use client";

import React, { useEffect, useRef } from "react";
import "../pro/pro-animations.css";

// 1. Crimson Floral Velvet (Dea & Juna / Felicya & Hito)
import { DeaJunaCover } from "../pro/templates/dea-juna/components/DeaJunaCover";
import { DeaJunaGreeting } from "../pro/templates/dea-juna/components/DeaJunaGreeting";
import { DeaJunaCouple } from "../pro/templates/dea-juna/components/DeaJunaCouple";
import { DeaJunaCountdown } from "../pro/templates/dea-juna/components/DeaJunaCountdown";
import { DeaJunaEvent } from "../pro/templates/dea-juna/components/DeaJunaEvent";
import { DeaJunaStory } from "../pro/templates/dea-juna/components/DeaJunaStory";
import { DeaJunaGallery } from "../pro/templates/dea-juna/components/DeaJunaGallery";
import { DeaJunaRsvpWishes } from "../pro/templates/dea-juna/components/DeaJunaRsvpWishes";
import { DeaJunaPersonalMessage } from "../pro/templates/dea-juna/components/DeaJunaPersonalMessage";
import { DeaJunaGift } from "../pro/templates/dea-juna/components/DeaJunaGift";
import { DeaJunaClosing } from "../pro/templates/dea-juna/components/DeaJunaClosing";

// 2. Balinese Coastal Romance (Partha & Star)
import { ParthaStarCover } from "../pro/templates/partha-star/components/ParthaStarCover";
import { ParthaStarGreeting } from "../pro/templates/partha-star/components/ParthaStarGreeting";
import { ParthaStarCouple } from "../pro/templates/partha-star/components/ParthaStarCouple";
import { ParthaStarCountdown } from "../pro/templates/partha-star/components/ParthaStarCountdown";
import { ParthaStarEvent } from "../pro/templates/partha-star/components/ParthaStarEvent";
import { ParthaStarStory } from "../pro/templates/partha-star/components/ParthaStarStory";
import { ParthaStarGallery } from "../pro/templates/partha-star/components/ParthaStarGallery";
import { ParthaStarRsvp } from "../pro/templates/partha-star/components/ParthaStarRsvp";
import { ParthaStarPersonalMessage } from "../pro/templates/partha-star/components/ParthaStarPersonalMessage";
import { ParthaStarGift } from "../pro/templates/partha-star/components/ParthaStarGift";
import { ParthaStarClosing } from "../pro/templates/partha-star/components/ParthaStarClosing";

// 3. Modern Vogue Editorial
import { VogueCover } from "../pro/templates/vogue-editorial/components/VogueCover";
import { VogueGreeting } from "../pro/templates/vogue-editorial/components/VogueGreeting";
import { VogueCouple } from "../pro/templates/vogue-editorial/components/VogueCouple";
import { VogueCountdown } from "../pro/templates/vogue-editorial/components/VogueCountdown";
import { VogueEvent } from "../pro/templates/vogue-editorial/components/VogueEvent";
import { VogueStory } from "../pro/templates/vogue-editorial/components/VogueStory";
import { VogueGallery } from "../pro/templates/vogue-editorial/components/VogueGallery";
import { VogueRsvp } from "../pro/templates/vogue-editorial/components/VogueRsvp";
import { VoguePersonalMessage } from "../pro/templates/vogue-editorial/components/VoguePersonalMessage";
import { VogueGift } from "../pro/templates/vogue-editorial/components/VogueGift";
import { VogueClosing } from "../pro/templates/vogue-editorial/components/VogueClosing";

// 4. Quiet Luxury Pearl
import { PearlCover } from "../pro/templates/pearl-luxury/components/PearlCover";
import { PearlGreeting } from "../pro/templates/pearl-luxury/components/PearlGreeting";
import { PearlCouple } from "../pro/templates/pearl-luxury/components/PearlCouple";
import { PearlCountdown } from "../pro/templates/pearl-luxury/components/PearlCountdown";
import { PearlEvent } from "../pro/templates/pearl-luxury/components/PearlEvent";
import { PearlStory } from "../pro/templates/pearl-luxury/components/PearlStory";
import { PearlGallery } from "../pro/templates/pearl-luxury/components/PearlGallery";
import { PearlRsvp } from "../pro/templates/pearl-luxury/components/PearlRsvp";
import { PearlPersonalMessage } from "../pro/templates/pearl-luxury/components/PearlPersonalMessage";
import { PearlGift } from "../pro/templates/pearl-luxury/components/PearlGift";
import { PearlClosing } from "../pro/templates/pearl-luxury/components/PearlClosing";

// 5. Emerald Botanical Glasshouse
import { EmeraldCover } from "../pro/templates/emerald-garden/components/EmeraldCover";
import { EmeraldGreeting } from "../pro/templates/emerald-garden/components/EmeraldGreeting";
import { EmeraldCouple } from "../pro/templates/emerald-garden/components/EmeraldCouple";
import { EmeraldCountdown } from "../pro/templates/emerald-garden/components/EmeraldCountdown";
import { EmeraldEvent } from "../pro/templates/emerald-garden/components/EmeraldEvent";
import { EmeraldStory } from "../pro/templates/emerald-garden/components/EmeraldStory";
import { EmeraldGallery } from "../pro/templates/emerald-garden/components/EmeraldGallery";
import { EmeraldRsvp } from "../pro/templates/emerald-garden/components/EmeraldRsvp";
import { EmeraldPersonalMessage } from "../pro/templates/emerald-garden/components/EmeraldPersonalMessage";
import { EmeraldGift } from "../pro/templates/emerald-garden/components/EmeraldGift";
import { EmeraldClosing } from "../pro/templates/emerald-garden/components/EmeraldClosing";

// 6. Modern Javanese Royal
import { JavaneseCover } from "../pro/templates/javanese-royal/components/JavaneseCover";
import { JavaneseGreeting } from "../pro/templates/javanese-royal/components/JavaneseGreeting";
import { JavaneseCouple } from "../pro/templates/javanese-royal/components/JavaneseCouple";
import { JavaneseCountdown } from "../pro/templates/javanese-royal/components/JavaneseCountdown";
import { JavaneseEvent } from "../pro/templates/javanese-royal/components/JavaneseEvent";
import { JavaneseStory } from "../pro/templates/javanese-royal/components/JavaneseStory";
import { JavaneseGallery } from "../pro/templates/javanese-royal/components/JavaneseGallery";
import { JavaneseRsvp } from "../pro/templates/javanese-royal/components/JavaneseRsvp";
import { JavanesePersonalMessage } from "../pro/templates/javanese-royal/components/JavanesePersonalMessage";
import { JavaneseGift } from "../pro/templates/javanese-royal/components/JavaneseGift";
import { JavaneseClosing } from "../pro/templates/javanese-royal/components/JavaneseClosing";

// 7. Celestial Midnight Gala
import { CelestialCover } from "../pro/templates/celestial-midnight/components/CelestialCover";
import { CelestialGreeting } from "../pro/templates/celestial-midnight/components/CelestialGreeting";
import { CelestialCouple } from "../pro/templates/celestial-midnight/components/CelestialCouple";
import { CelestialCountdown } from "../pro/templates/celestial-midnight/components/CelestialCountdown";
import { CelestialEvent } from "../pro/templates/celestial-midnight/components/CelestialEvent";
import { CelestialStory } from "../pro/templates/celestial-midnight/components/CelestialStory";
import { CelestialGallery } from "../pro/templates/celestial-midnight/components/CelestialGallery";
import { CelestialRsvp } from "../pro/templates/celestial-midnight/components/CelestialRsvp";
import { CelestialPersonalMessage } from "../pro/templates/celestial-midnight/components/CelestialPersonalMessage";
import { CelestialGift } from "../pro/templates/celestial-midnight/components/CelestialGift";
import { CelestialClosing } from "../pro/templates/celestial-midnight/components/CelestialClosing";

// 8. Tuscan Terracotta Sunset
import { TuscanCover } from "../pro/templates/tuscan-terracotta/components/TuscanCover";
import { TuscanGreeting } from "../pro/templates/tuscan-terracotta/components/TuscanGreeting";
import { TuscanCouple } from "../pro/templates/tuscan-terracotta/components/TuscanCouple";
import { TuscanCountdown } from "../pro/templates/tuscan-terracotta/components/TuscanCountdown";
import { TuscanEvent } from "../pro/templates/tuscan-terracotta/components/TuscanEvent";
import { TuscanStory } from "../pro/templates/tuscan-terracotta/components/TuscanStory";
import { TuscanGallery } from "../pro/templates/tuscan-terracotta/components/TuscanGallery";
import { TuscanRsvp } from "../pro/templates/tuscan-terracotta/components/TuscanRsvp";
import { TuscanPersonalMessage } from "../pro/templates/tuscan-terracotta/components/TuscanPersonalMessage";
import { TuscanGift } from "../pro/templates/tuscan-terracotta/components/TuscanGift";
import { TuscanClosing } from "../pro/templates/tuscan-terracotta/components/TuscanClosing";

// 9. Sakura Kyoto Silk
import { SakuraCover } from "../pro/templates/sakura-kyoto/components/SakuraCover";
import { SakuraGreeting } from "../pro/templates/sakura-kyoto/components/SakuraGreeting";
import { SakuraCouple } from "../pro/templates/sakura-kyoto/components/SakuraCouple";
import { SakuraCountdown } from "../pro/templates/sakura-kyoto/components/SakuraCountdown";
import { SakuraEvent } from "../pro/templates/sakura-kyoto/components/SakuraEvent";
import { SakuraStory } from "../pro/templates/sakura-kyoto/components/SakuraStory";
import { SakuraGallery } from "../pro/templates/sakura-kyoto/components/SakuraGallery";
import { SakuraRsvp } from "../pro/templates/sakura-kyoto/components/SakuraRsvp";
import { SakuraPersonalMessage } from "../pro/templates/sakura-kyoto/components/SakuraPersonalMessage";
import { SakuraGift } from "../pro/templates/sakura-kyoto/components/SakuraGift";
import { SakuraClosing } from "../pro/templates/sakura-kyoto/components/SakuraClosing";

// 10. Royal Batak Ulos Heritage
import { BatakCover } from "../pro/templates/batak-ulos/components/BatakCover";
import { BatakGreeting } from "../pro/templates/batak-ulos/components/BatakGreeting";
import { BatakCouple } from "../pro/templates/batak-ulos/components/BatakCouple";
import { BatakCountdown } from "../pro/templates/batak-ulos/components/BatakCountdown";
import { BatakEvent } from "../pro/templates/batak-ulos/components/BatakEvent";
import { BatakStory } from "../pro/templates/batak-ulos/components/BatakStory";
import { BatakGallery } from "../pro/templates/batak-ulos/components/BatakGallery";
import { BatakRsvp } from "../pro/templates/batak-ulos/components/BatakRsvp";
import { BatakPersonalMessage } from "../pro/templates/batak-ulos/components/BatakPersonalMessage";
import { BatakGift } from "../pro/templates/batak-ulos/components/BatakGift";
import { BatakClosing } from "../pro/templates/batak-ulos/components/BatakClosing";

// 11. Imperial Chinoiserie Silk
import { ChineseCover } from "../pro/templates/chinese-imperial/components/ChineseCover";
import { ChineseGreeting } from "../pro/templates/chinese-imperial/components/ChineseGreeting";
import { ChineseCouple } from "../pro/templates/chinese-imperial/components/ChineseCouple";
import { ChineseCountdown } from "../pro/templates/chinese-imperial/components/ChineseCountdown";
import { ChineseEvent } from "../pro/templates/chinese-imperial/components/ChineseEvent";
import { ChineseStory } from "../pro/templates/chinese-imperial/components/ChineseStory";
import { ChineseGallery } from "../pro/templates/chinese-imperial/components/ChineseGallery";
import { ChineseRsvp } from "../pro/templates/chinese-imperial/components/ChineseRsvp";
import { ChinesePersonalMessage } from "../pro/templates/chinese-imperial/components/ChinesePersonalMessage";
import { ChineseGift } from "../pro/templates/chinese-imperial/components/ChineseGift";
import { ChineseClosing } from "../pro/templates/chinese-imperial/components/ChineseClosing";

// Default weddingData constants from each Pro template
import { DEFAULT_PARTHA_STAR_DATA } from "../pro/templates/partha-star/types";
import { DEFAULT_VOGUE_DATA } from "../pro/templates/vogue-editorial/types";
import { DEFAULT_PEARL_DATA } from "../pro/templates/pearl-luxury/types";
import { DEFAULT_EMERALD_DATA } from "../pro/templates/emerald-garden/types";
import { DEFAULT_JAVANESE_DATA } from "../pro/templates/javanese-royal/types";
import { DEFAULT_CELESTIAL_DATA } from "../pro/templates/celestial-midnight/types";
import { DEFAULT_TUSCAN_DATA } from "../pro/templates/tuscan-terracotta/types";
import { DEFAULT_SAKURA_DATA } from "../pro/templates/sakura-kyoto/types";
import { DEFAULT_BATAK_DATA } from "../pro/templates/batak-ulos/types";
import { DEFAULT_CHINESE_DATA } from "../pro/templates/chinese-imperial/types";

const DEFAULT_CRIMSON_DATA = {
  editionLabel: "The Wedding of",
  groom: {
    nickname: "Hito",
    fullName: "Immanuel Caesar Hito, S.E.",
    parents: "Bapak Pratikto Honggo Prasetyo & Ibu Happy Mustikasari",
    address: "Jakarta Selatan",
    instagram: "@hitocaesar",
    photoUrl: "/assets/dea-juna/hito-profile.png",
  },
  bride: {
    nickname: "Felicya",
    fullName: "Felicya Angelista, S.E.",
    parents: "Bapak Michael Pattimahu & Ibu Novita Ratumbusyang",
    address: "Jakarta Selatan",
    instagram: "@felicyangelista_",
    photoUrl: "/assets/dea-juna/feli-profile.png",
  },
  event: {
    dateDisplay: "Sabtu, 12 Desember 2026",
    isoDate: "2026-12-12T08:00:00+07:00",
    blessingTime: "09.00 WITA – Selesai",
    receptionTime: "12.00 – 16.00 WITA",
    venueName: "Gereja Katedral Denpasar (Gedung Utama)",
    resepsiVenueName: "Gedung Serbaguna Katedral Denpasar",
    address: "Jl. Tukad Musi No. 1, Renon, Denpasar Selatan, Bali",
  },
  story: [
    {
      phase: "Babak I · The First Sight",
      date: "17 Maret 2013",
      title: "Pertemuan Pertama",
      story:
        "Pertama kali bertegur sapa di sebuah lokasi syuting iklan. Berawal dari tatapan mata dan obrolan hangat sederhana yang menumbuhkan rasa nyaman di lubuk hati terdalam.",
      photoUrl: "/assets/dea-juna/gallery-3.png",
    },
    {
      phase: "Babak II · The Proposal",
      date: "02 November 2019",
      title: "Momen Lamaran",
      story:
        "Tepat di hari ulang tahun Felicya, setelah 6 tahun saling setia mendampingi, Hito berlutut melamar sang kekasih hati menuju ikatan suci pernikahan.",
      photoUrl: "/assets/dea-juna/gallery-2.png",
    },
    {
      phase: "Babak III · The Holy Matrimony",
      date: "12 Desember 2026",
      title: "Janji Suci Seumur Hidup",
      story:
        "Puncak dari 13 tahun perjalanan cinta yang kami rawat bersama. Di hadapan altar kudus Tuhan Yesus Kristus dan keluarga tercinta, kami mengikat janji suci seumur hidup.",
      photoUrl: "/assets/dea-juna/gallery-1.png",
    },
  ],
  gallery: [
    { url: "/assets/dea-juna/gallery-1.png", src: "/assets/dea-juna/gallery-1.png" },
    { url: "/assets/dea-juna/gallery-2.png", src: "/assets/dea-juna/gallery-2.png" },
    { url: "/assets/dea-juna/gallery-3.png", src: "/assets/dea-juna/gallery-3.png" },
    { url: "/assets/dea-juna/gallery-4.png", src: "/assets/dea-juna/gallery-4.png" },
    { url: "/assets/dea-juna/gallery-5.png", src: "/assets/dea-juna/gallery-5.png" },
  ],
  giftAccounts: [
    { bank: "BCA", accountNumber: "1234 5678 9012", accountHolder: "Felicya Angelista" },
    { bank: "MANDIRI", accountNumber: "8765 4321 0987", accountHolder: "Immanuel Caesar Hito" },
  ],
};

const DEFAULT_PRO_DATA: Partial<Record<ProTemplateSlug, any>> = {
  "pro-crimson-floral": DEFAULT_CRIMSON_DATA,
  "pro-balinese-coastal": DEFAULT_PARTHA_STAR_DATA,
  "pro-vogue-editorial": DEFAULT_VOGUE_DATA,
  "pro-pearl-luxury": DEFAULT_PEARL_DATA,
  "pro-emerald-glasshouse": DEFAULT_EMERALD_DATA,
  "pro-javanese-royal": DEFAULT_JAVANESE_DATA,
  "pro-celestial-midnight": DEFAULT_CELESTIAL_DATA,
  "pro-tuscan-terracotta": DEFAULT_TUSCAN_DATA,
  "pro-sakura-kyoto": DEFAULT_SAKURA_DATA,
  "pro-batak-ulos": DEFAULT_BATAK_DATA,
  "pro-chinese-imperial": DEFAULT_CHINESE_DATA,
};

export function getInitialProSectionData(themeSlug: ProTemplateSlug) {
  const base = DEFAULT_PRO_DATA[themeSlug];
  const meta = PRO_TEMPLATE_META[themeSlug];
  if (!base) {
    return {
      cover: {
        theWeddingOf: "THE WEDDING OF",
        coupleTitle: meta.couple,
        eventDate: "Sabtu, 12 Desember 2026",
        venue: "The Glasshouse & Grand Ballroom, Jakarta",
        inviteeBadge: "Kepada Yth. Bapak/Ibu/Saudara/i",
        inviteeName: "Tamu Undangan",
        openButtonText: "BUKA UNDANGAN",
      },
      opening: {
        salamTitle: "Salam Sejahtera",
        salamBody:
          "Dengan memohon rahmat dan karunia Tuhan Yang Maha Esa, kami mengundang Bapak/Ibu/Saudara/i untuk hadir di hari bahagia kami.",
        inviteeName: "Tamu Undangan",
      },
      couple: {
        tagline: "MEMPELAI",
        title: "Kedua Mempelai",
        groomFullName: "Immanuel Caesar Hito, S.E.",
        groomParents:
          "Putra tercinta dari Bapak Pratikto H.P. & Ibu Happy Mustikasari",
        brideFullName: "Felicya Angelista, S.E.",
        brideParents:
          "Putri tercinta dari Bapak Michael E. & Ibu Novita R.",
      },
      countdown: {
        tagline: "SAVE THE DATE",
        title: "Menuju Hari Bahagia",
        targetDate: "2026-12-12T08:00",
      },
      eventDetails: {
        tagline: "WAKTU & TEMPAT",
        title: "Rangkaian Acara",
        akadTitle: "Pemberkatan / Akad",
        akadDate: "Sabtu, 12 Desember 2026",
        akadTime: "09:00 - 11:00 WIB",
        akadVenue: "The Glasshouse & Grand Ballroom",
        akadAddress: "Jl. Jenderal Sudirman Kav. 52-53, Jakarta Selatan",
        resepsiTitle: "Resepsi",
        resepsiDate: "Sabtu, 12 Desember 2026",
        resepsiTime: "12:00 - Selesai WIB",
        resepsiVenue: "The Glasshouse & Grand Ballroom",
        resepsiAddress: "Jl. Jenderal Sudirman Kav. 52-53, Jakarta Selatan",
      },
      story: {
        tagline: "LOVE STORY",
        heading: "Kisah Cinta Kami",
        storyBertemu: "Pertemuan pertama yang menjadi awal perjalanan cinta kami.",
        storyDekat: "Melangkah bersama dalam komitmen dan restu kedua keluarga.",
        storyMelamar: "Mengikat janji suci menuju hari pernikahan kami.",
      },
      gallery: {
        tagline: "GALERI",
        title: "Galeri Foto",
        images: [
          "/assets/dea-juna/gallery-1.png",
          "/assets/dea-juna/gallery-2.png",
          "/assets/dea-juna/gallery-3.png",
          "/assets/dea-juna/gallery-4.png",
          "/assets/dea-juna/gallery-5.png",
        ],
      },
      rsvp: {
        tagline: "RSVP",
        title: "Konfirmasi Kehadiran",
        deadline: "Mohon konfirmasi kehadiran Anda",
      },
      voiceNote: {
        tagline: "PESAN PERSONAL",
        title: "Pesan Personal",
        desc: "Kirimkan ucapan dan doa terbaik Anda untuk kedua mempelai.",
      },
      gift: {
        tagline: "HADIAH DIGITAL",
        title: "Hadiah Pernikahan",
        introText:
          "Doa restu Anda merupakan karunia terindah bagi kami. Bila berkenan memberi tanda kasih, dapat melalui:",
        bankName: "BCA",
        accountNumber: "8930182799",
        accountHolder: "Immanuel Caesar Hito",
      },
      closing: {
        title: "Terima Kasih",
        message:
          "Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu.",
        coupleName: meta.couple,
      },
    };
  }

  const coupleTitle = `${base.groom?.nickname || ""} & ${base.bride?.nickname || ""}`.trim();
  const firstAcc = base.giftAccounts?.[0];
  const secondAcc = base.giftAccounts?.[1];

  const PRO_TEXT_DEFAULTS: Partial<Record<ProTemplateSlug, {
    coverTheWeddingOf?: string;
    coverDate?: string;
    coverBadge?: string;
    openingTagline: string;
    openingTitle: string;
    openingBody: string;
    coupleTagline: string;
    coupleTitle: string;
    countdownTagline: string;
    countdownTitle: string;
    eventTagline: string;
    eventTitle: string;
    akadTitle: string;
    resepsiTitle: string;
    storyTagline: string;
    storyHeading: string;
    galleryTagline: string;
    galleryTitle: string;
    rsvpTagline: string;
    rsvpTitle: string;
    rsvpDeadline: string;
    voiceTagline: string;
    voiceTitle: string;
    voiceDesc: string;
    giftTagline: string;
    giftTitle: string;
    giftIntro: string;
    closingTitle: string;
    closingMessage: string;
  }>> = {
    "pro-crimson-floral": {
      coverTheWeddingOf: "The Wedding of",
      coverDate: "Sabtu, 12 Desember 2026",
      coverBadge: "Kepada Yth. Bapak/Ibu/Saudara/i",
      openingTagline: "dalam Kasih Tuhan",
      openingTitle: "Salam Sejahtera",
      openingBody:
        "Dengan penuh rasa syukur atas kasih dan karunia Tuhan Yesus Kristus, kami bermaksud menyelenggarakan Pemberkatan Pernikahan putra-putri kami:",
      coupleTagline: "MATIUS 19 : 6",
      coupleTitle: "Mempelai Bahagia",
      countdownTagline: "Menuju Hari Bahagia",
      countdownTitle: "Save The Date",
      eventTagline: "Jadwal Rangkaian Acara",
      eventTitle: "Pemberkatan & Resepsi",
      akadTitle: "Pemberkatan Nikah",
      resepsiTitle: "Resepsi Pernikahan",
      storyTagline: "Kisah Kasih Kami",
      storyHeading: "Our Love Story",
      galleryTagline: "Momen Bahagia Kami",
      galleryTitle: "Galeri Foto & Video",
      rsvpTagline: "Konfirmasi & Ucapan",
      rsvpTitle: "Buku Tamu & RSVP",
      rsvpDeadline: "Konfirmasikan kehadiran Anda dan kirimkan doa restu bagi kedua mempelai.",
      voiceTagline: "Pesan Suara & Video",
      voiceTitle: "Pesan Personal",
      voiceDesc: "Kirimkan doa dan ucapan terbaik melalui rekaman suara atau video singkat.",
      giftTagline: "Tanda Kasih",
      giftTitle: "Hadiah Pernikahan",
      giftIntro: "Doa restu Anda merupakan karunia terindah bagi kami. Namun jika Anda bermaksud memberikan tanda kasih, dapat melalui:",
      closingTitle: "Terima Kasih",
      closingMessage:
        "Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir untuk memberikan doa restu bagi kami berdua.",
    },
    "pro-balinese-coastal": {
      coverTheWeddingOf: "THE WEDDING OF",
      coverDate: "18 07 2027",
      coverBadge: "KEPADA BPK/IBU/SAUDARA/I",
      openingTagline: "Om Swastyastu",
      openingTitle: "Pawiwahan & Resepsi",
      openingBody:
        "Atas Asung Kertha Wara Nugraha Ida Sang Hyang Widhi Wasa / Tuhan Yang Maha Esa, perkenankan kami mengundang Bapak/Ibu/Saudara/i untuk menghadiri dan memberikan doa restu pada upacara pernikahan putra-putri kami:",
      coupleTagline: "Sang Mempelai",
      coupleTitle: "Mempelai Bahagia",
      countdownTagline: "MENUJU HARI BAHAGIA",
      countdownTitle: "Save The Date",
      eventTagline: "Rangkaian Acara",
      eventTitle: "Detail Acara",
      akadTitle: "Upacara Pawiwahan",
      resepsiTitle: "Resepsi Pernikahan",
      storyTagline: "KISAH KASIH KAMI",
      storyHeading: "Our Love Story",
      galleryTagline: "Galeri Bahagia",
      galleryTitle: "Momen Bahagia",
      rsvpTagline: "Konfirmasi & Ucapan",
      rsvpTitle: "Buku Tamu & RSVP",
      rsvpDeadline: "Konfirmasikan kehadiran Anda dan kirimkan doa restu hangat bagi kedua mempelai.",
      voiceTagline: "Pesan Suara & Video",
      voiceTitle: "Pesan Personal",
      voiceDesc: "Kirimkan doa dan kehangatan suara atau video langsung untuk Partha & Star di hari bahagia mereka.",
      giftTagline: "Tanda Kasih",
      giftTitle: "Hadiah Pernikahan",
      giftIntro: "Doa restu Anda merupakan karunia terindah bagi kami. Namun jika ingin memberikan tanda kasih, Anda dapat menyalurkannya melalui:",
      closingTitle: "Om Shanti Shanti Shanti Om",
      closingMessage:
        "Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir serta memberikan doa restu kepada kedua mempelai demi kelanggengan bahtera rumah tangga kami.",
    },
    "pro-batak-ulos": {
      openingTagline: "HORAS • PAMASU-MASUON",
      openingTitle: "Janji Suci Abadi",
      openingBody:
        "Dengan mengucap syukur dan memohon berkat Tuhan Yang Maha Esa, kami mengundang Bapak/Ibu/Saudara/i untuk menghadiri Pemberkatan Nikah & Pesta Adat putra-putri kami.",
      coupleTagline: "THE BRIDE & GROOM",
      coupleTitle: "Sang Mempelai",
      countdownTagline: "SAVE THE DATE",
      countdownTitle: "Menghitung Hari",
      eventTagline: "THE CELEBRATION",
      eventTitle: "Rangkaian Acara",
      akadTitle: "Pemberkatan Nikah",
      resepsiTitle: "Pesta Adat & Resepsi",
      storyTagline: "OUR JOURNEY",
      storyHeading: "Kisah Kasih Kami",
      galleryTagline: "CINEMATIC MOMENTS",
      galleryTitle: "Galeri & Sinema",
      rsvpTagline: "RSVP & PASU-PASU",
      rsvpTitle: "Reservasi & Ucapan",
      rsvpDeadline: "Konfirmasikan kehadiran dan doa restu Anda untuk kedua mempelai.",
      voiceTagline: "PERSONAL TRIBUTE",
      voiceTitle: "Kirim Pesan Suara & Video",
      voiceDesc: "Abadikan ucapan Horas dan pasu-pasu Anda lewat rekaman suara atau video singkat.",
      giftTagline: "WEDDING GIFT • TUMPAK",
      giftTitle: "Tanda Kasih",
      giftIntro: "Doa restu Anda merupakan karunia terindah bagi kami.",
      closingTitle: "MAULIATE GODANG • HORAS",
      closingMessage:
        "Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu.",
    },
    "pro-chinese-imperial": {
      openingTagline: "囍 • 龙凤呈祥 • SHUANGXI BLESSING",
      openingTitle: "Salam Sejahtera dalam Kasih & Harmoni",
      openingBody:
        "Dengan mengucap syukur kepada Tuhan Yang Maha Esa, kami bermaksud menyelenggarakan upacara Tea Pai, Pemberkatan Pernikahan, dan Wedding Banquet putra-putri kami:",
      coupleTagline: "THE BRIDE & GROOM",
      coupleTitle: "Mempelai Berbahagia",
      countdownTagline: "SAVE THE DATE",
      countdownTitle: "Save The Date",
      eventTagline: "THE CELEBRATION",
      eventTitle: "Tea Pai & Banquet",
      akadTitle: "Tea Pai & Pemberkatan",
      resepsiTitle: "Wedding Banquet",
      storyTagline: "OUR JOURNEY",
      storyHeading: "Kisah Kasih Kami",
      galleryTagline: "CINEMATIC MOMENTS",
      galleryTitle: "Galeri & Sinema",
      rsvpTagline: "RSVP & UCAPAN",
      rsvpTitle: "RSVP & Ucapan Doa",
      rsvpDeadline: "Konfirmasikan kehadiran dan doa restu Anda untuk kedua mempelai.",
      voiceTagline: "PESAN PRIBADI",
      voiceTitle: "Pesan Pribadi",
      voiceDesc: "Rekam pesan suara atau video singkat penuh restu untuk kedua mempelai.",
      giftTagline: "WEDDING GIFT",
      giftTitle: "Angpao & Tanda Kasih",
      giftIntro: "Doa restu Anda merupakan karunia terindah bagi kami.",
      closingTitle: "XIE XIE • TERIMA KASIH",
      closingMessage:
        "Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu bagi kedua mempelai.",
    },
    "pro-vogue-editorial": {
      coverTheWeddingOf: "THE UNION",
      coverBadge: "Honored Guest / Kepada Yth:",
      openingTagline: "PROLOGUE • THE OPENING",
      openingTitle: "Holy Matrimony",
      openingBody:
        "Dengan penuh rasa syukur dan sukacita atas berkat serta kasih karunia Tuhan, kami bermaksud mengundang Anda untuk menjadi saksi pengikrar janji suci kami.",
      coupleTagline: "PORTRAIT OF THE COUPLE",
      coupleTitle: "Sang Mempelai",
      countdownTagline: "SAVE THE DATE",
      countdownTitle: "Menghitung Hari",
      eventTagline: "THE CELEBRATION",
      eventTitle: "Rangkaian Acara",
      akadTitle: "Pemberkatan Nikah",
      resepsiTitle: "Resepsi Pernikahan",
      storyTagline: "THE LOVE STORY",
      storyHeading: "Kisah Kasih Kami",
      galleryTagline: "CINEMATIC MOMENTS",
      galleryTitle: "Galeri & Sinema",
      rsvpTagline: "GUESTBOOK & RSVP",
      rsvpTitle: "Konfirmasi & Ucapan",
      rsvpDeadline: "Doa Restu Anda Adalah Berkat Terindah",
      voiceTagline: "AUDIO & VIDEO WISHES",
      voiceTitle: "Pesan Personal",
      voiceDesc: "Kirimkan Kehangatan Suara & Video Langsung",
      giftTagline: "WEDDING GIFT",
      giftTitle: "Hadiah Pernikahan",
      giftIntro: "Doa restu Anda merupakan karunia terindah bagi kami.",
      closingTitle: "EPILOGUE • UNTUK SAHABAT & KELUARGA",
      closingMessage: "Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu.",
    },
  };

  const td = PRO_TEXT_DEFAULTS[themeSlug];

  return {
    cover: {
      theWeddingOf: td?.coverTheWeddingOf || base.editionLabel || "THE WEDDING OF",
      coupleTitle: themeSlug === "pro-crimson-floral" ? meta.couple : (coupleTitle || meta.couple),
      eventDate: td?.coverDate || base.event?.dateDisplay || "",
      venue: base.event?.venueName || "",
      inviteeBadge: td?.coverBadge || "Kepada Yth. Bapak/Ibu/Saudara/i",
      inviteeName: "Tamu Undangan",
      openButtonText: "BUKA UNDANGAN",
    },
    opening: {
      tagline: td?.openingTagline || "PROLOGUE • HOLY MATRIMONY",
      salamTitle: td?.openingTitle || "Janji Suci Abadi",
      salamBody:
        td?.openingBody ||
        "Dengan memohon rahmat dan berkat Tuhan Yang Maha Esa, kami bermaksud mengundang Bapak/Ibu/Saudara/i untuk menghadiri upacara pernikahan putra-putri kami.",
      inviteeName: "Tamu Undangan",
    },
    couple: {
      tagline: td?.coupleTagline || "THE BRIDE & GROOM",
      title: td?.coupleTitle || "Sang Mempelai",
      subtitle:
        themeSlug === "pro-balinese-coastal"
          ? "Dua jiwa yang dipersatukan oleh semesta, berlayar bersama mengarungi samudera kasih nan abadi."
          : themeSlug === "pro-crimson-floral"
          ? "“Demikianlah mereka bukan lagi dua, melainkan satu. Karena itu, apa yang telah dipersatukan Allah, tidak boleh diceraikan manusia.”"
          : "",
      groomNickname: base.groom?.nickname || "",
      groomFullName: base.groom?.fullName || "",
      groomParents: base.groom?.parents || "",
      groomAddress: base.groom?.address || "",
      groomInstagram: base.groom?.instagram || "",
      groomImage: base.groom?.photoUrl || "",
      brideNickname: base.bride?.nickname || "",
      brideFullName: base.bride?.fullName || "",
      brideParents: base.bride?.parents || "",
      brideAddress: base.bride?.address || "",
      brideInstagram: base.bride?.instagram || "",
      brideImage: base.bride?.photoUrl || "",
    },
    countdown: {
      tagline: td?.countdownTagline || "SAVE THE DATE",
      title: td?.countdownTitle || "Menghitung Hari",
      targetDate: base.event?.isoDate ? String(base.event.isoDate).slice(0, 16) : "2027-07-18T09:00",
    },
    eventDetails: {
      tagline: td?.eventTagline || "THE CELEBRATION",
      title: td?.eventTitle || "Rangkaian Acara",
      akadTitle: td?.akadTitle || "Pemberkatan Nikah",
      akadDate: base.event?.dateDisplay || "",
      akadTime: base.event?.blessingTime || "",
      akadVenue: base.event?.venueName || "",
      akadAddress: base.event?.address || "",
      resepsiTitle: td?.resepsiTitle || "Resepsi Pernikahan",
      resepsiDate: base.event?.dateDisplay || "",
      resepsiTime: base.event?.receptionTime || "",
      resepsiVenue: base.event?.resepsiVenueName || base.event?.venueName || "",
      resepsiAddress: base.event?.address || "",
    },
    story: {
      tagline: td?.storyTagline || "OUR JOURNEY",
      heading: td?.storyHeading || "Kisah Kasih Kami",
      story1Phase:
        themeSlug === "pro-balinese-coastal"
          ? `${base.story?.[0]?.phase || "BAB I"} • THE FIRST SIGHT`
          : base.story?.[0]?.phase || "Bab 1",
      story1Date: base.story?.[0]?.date || "",
      story1Title: base.story?.[0]?.title || "",
      storyBertemu: base.story?.[0]?.story || "",
      story2Phase:
        themeSlug === "pro-balinese-coastal"
          ? `${base.story?.[1]?.phase || "BAB II"} • SAILING TOGETHER`
          : base.story?.[1]?.phase || "Bab 2",
      story2Date: base.story?.[1]?.date || "",
      story2Title: base.story?.[1]?.title || "",
      storyDekat: base.story?.[1]?.story || "",
      story3Phase:
        themeSlug === "pro-balinese-coastal"
          ? `${base.story?.[2]?.phase || "BAB III"} • ENGAGEMENT & PROMISE`
          : base.story?.[2]?.phase || "Bab 3",
      story3Date: base.story?.[2]?.date || "",
      story3Title: base.story?.[2]?.title || "",
      storyMelamar: base.story?.[2]?.story || "",
    },
    gallery: {
      tagline: td?.galleryTagline || "CINEMATIC MOMENTS",
      title: td?.galleryTitle || "Galeri & Sinema",
      images: Array.isArray(base.gallery) ? base.gallery.map((g: any) => g.url || g.src).filter(Boolean) : [],
    },
    rsvp: {
      tagline: td?.rsvpTagline || "RSVP & GUESTBOOK",
      title: td?.rsvpTitle || "Konfirmasi & Ucapan",
      deadline: td?.rsvpDeadline || "Konfirmasikan kehadiran Anda dan kirimkan doa restu hangat bagi kedua mempelai.",
    },
    voiceNote: {
      tagline: td?.voiceTagline || "PERSONAL TRIBUTE",
      title: td?.voiceTitle || "Pesan Personal",
      desc: td?.voiceDesc || "Kirimkan ucapan dan doa terbaik Anda untuk kedua mempelai.",
    },
    gift: {
      tagline: td?.giftTagline || "WEDDING GIFT",
      title: td?.giftTitle || "Tanda Kasih",
      introText:
        td?.giftIntro ||
        "Doa restu Anda merupakan karunia terindah bagi kami. Bila berkenan memberi tanda kasih, dapat melalui:",
      bankName: firstAcc?.bank || firstAcc?.bankName || "BCA",
      accountNumber: firstAcc?.accountNumber || "",
      accountHolder: firstAcc?.accountHolder || firstAcc?.accountName || "",
      bank2Name: secondAcc?.bank || secondAcc?.bankName || "Bank Mandiri",
      bank2Account: secondAcc?.accountNumber || "",
      bank2Holder: secondAcc?.accountHolder || secondAcc?.accountName || "",
      recipientName:
        themeSlug === "pro-balinese-coastal"
          ? "I Putu Partha & Ni Kadek Bintang (Partha & Star)"
          : coupleTitle || meta.couple,
      recipientPhone: "0812-3456-7890",
      giftAddress:
        themeSlug === "pro-balinese-coastal"
          ? "Villa Segara Lestari, Jl. Pantai Balangan Gang Lotus No. 12, Jimbaran, Kuta Selatan, Badung - Bali 80361 (u.p. Partha & Star / 081234567890)"
          : themeSlug === "pro-crimson-floral"
          ? "Jl. Melati No. 10, RT 02/RW 05, Kebayoran Baru, Jakarta Selatan 12110 (Penerima: Felicya & Hito - 081234567890)"
          : base.event?.address || "",
    },
    closing: {
      title: td?.closingTitle || "THANK YOU",
      message:
        td?.closingMessage ||
        "Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu.",
      coupleName: themeSlug === "pro-crimson-floral" ? "Felicya & Hito" : (coupleTitle || meta.couple),
      familyTitle:
        themeSlug === "pro-crimson-floral"
          ? "Sampai jumpa di hari bahagia kami."
          : "Beserta Keluarga Besar",
      familyNames:
        themeSlug === "pro-balinese-coastal"
          ? "Keluarga I Ketut Wijaya & Keluarga I Wayan Pratista"
          : themeSlug === "pro-crimson-floral"
          ? "12 . 12 . 2026"
          : "Keluarga Besar Kedua Mempelai",
      footerSubtitle:
        themeSlug === "pro-crimson-floral"
          ? "Crimson Floral · Pro Template"
          : `${meta.name.toUpperCase()} · PRO TEMPLATE`,
      footerCredit: "Dibuat dengan penuh cinta oleh INVITEU",
    },
  };
}

function mergeProWeddingData(themeSlug: ProTemplateSlug, liveSectionData?: any) {
  const base = DEFAULT_PRO_DATA[themeSlug];
  if (!base) return null;
  if (!liveSectionData) return base;

  const cover = liveSectionData.cover;
  const opening = liveSectionData.opening;
  const couple = liveSectionData.couple;
  const ev = liveSectionData.eventDetails;
  const st = liveSectionData.story;
  const gift = liveSectionData.gift;
  const galImages: string[] = Array.isArray(liveSectionData.gallery?.images)
    ? liveSectionData.gallery.images.filter((u: string) => u && u.trim())
    : [];

  const splitCouple =
    typeof cover?.coupleTitle === "string" && cover.coupleTitle.includes("&")
      ? cover.coupleTitle.split("&").map((s: string) => s.trim())
      : null;

  const mergedGallery =
    galImages.length > 0
      ? galImages.map((url, idx) => ({
          ...(base.gallery?.[idx] || {}),
          id: `custom-${idx + 1}`,
          url,
          src: url,
          caption: base.gallery?.[idx]?.caption || `Momen #${idx + 1}`,
          alt: `Galeri #${idx + 1}`,
        }))
      : base.gallery;

  const mergedAccounts =
    Array.isArray(base.giftAccounts) && gift
      ? base.giftAccounts.map((acc: any, idx: number) => {
          if (idx === 0) {
            return {
              ...acc,
              bank: gift.bankName ?? gift.bank1Name ?? acc.bank,
              bankName: gift.bankName ?? gift.bank1Name ?? acc.bankName,
              accountNumber: gift.accountNumber ?? gift.bank1Account ?? acc.accountNumber,
              accountName: gift.accountHolder ?? gift.bank1Holder ?? acc.accountName,
              accountHolder: gift.accountHolder ?? gift.bank1Holder ?? acc.accountHolder,
            };
          }
          if (idx === 1) {
            return {
              ...acc,
              bank: gift.bank2Name ?? acc.bank,
              bankName: gift.bank2Name ?? acc.bankName,
              accountNumber: gift.bank2Account ?? acc.accountNumber,
              accountName: gift.bank2Holder ?? acc.accountName,
              accountHolder: gift.bank2Holder ?? acc.accountHolder,
            };
          }
          return acc;
        })
      : base.giftAccounts;

  const mergedStory =
    Array.isArray(base.story) && st
      ? base.story.map((item: any, idx: number) => {
          if (idx === 0) {
            return {
              ...item,
              phase: st.story1Phase ?? item.phase,
              phaseLabel: st.story1Phase,
              date: st.story1Date ?? item.date,
              title: st.story1Title ?? item.title,
              story: st.storyBertemu ?? item.story,
            };
          }
          if (idx === 1) {
            return {
              ...item,
              phase: st.story2Phase ?? item.phase,
              phaseLabel: st.story2Phase,
              date: st.story2Date ?? item.date,
              title: st.story2Title ?? item.title,
              story: st.storyDekat ?? item.story,
            };
          }
          if (idx === 2) {
            return {
              ...item,
              phase: st.story3Phase ?? item.phase,
              phaseLabel: st.story3Phase,
              date: st.story3Date ?? item.date,
              title: st.story3Title ?? item.title,
              story: st.storyMelamar ?? item.story,
            };
          }
          return item;
        })
      : base.story;

  return {
    ...base,
    editionLabel: cover?.theWeddingOf ?? base.editionLabel,
    tagline: opening?.salamBody ?? base.tagline,
    groom: {
      ...base.groom,
      nickname: couple?.groomNickname ?? (splitCouple ? splitCouple[0] : base.groom?.nickname),
      fullName: couple?.groomFullName ?? base.groom?.fullName,
      parents: couple?.groomParents ?? base.groom?.parents,
      address: couple?.groomAddress ?? base.groom?.address,
      instagram: couple?.groomInstagram ?? base.groom?.instagram,
      photoUrl: couple?.groomImage || base.groom?.photoUrl,
    },
    bride: {
      ...base.bride,
      nickname: couple?.brideNickname ?? (splitCouple ? (splitCouple[1] ?? base.bride?.nickname) : base.bride?.nickname),
      fullName: couple?.brideFullName ?? base.bride?.fullName,
      parents: couple?.brideParents ?? base.bride?.parents,
      address: couple?.brideAddress ?? base.bride?.address,
      instagram: couple?.brideInstagram ?? base.bride?.instagram,
      photoUrl: couple?.brideImage || base.bride?.photoUrl,
    },
    event: {
      ...base.event,
      dateDisplay: cover?.eventDate ?? ev?.akadDate ?? base.event?.dateDisplay,
      isoDate: liveSectionData.countdown?.targetDate
        ? `${liveSectionData.countdown.targetDate}:00+07:00`
        : base.event?.isoDate,
      blessingTime: ev?.akadTime ?? base.event?.blessingTime,
      receptionTime: ev?.resepsiTime ?? base.event?.receptionTime,
      venueName: ev?.akadVenue ?? ev?.resepsiVenue ?? base.event?.venueName,
      resepsiVenueName: ev?.resepsiVenue ?? base.event?.resepsiVenueName ?? base.event?.venueName,
      address: ev?.akadAddress ?? ev?.resepsiAddress ?? base.event?.address,
    },
    story: mergedStory,
    gallery: mergedGallery,
    giftAccounts: mergedAccounts,
  };
}

export type ProTemplateSlug =
  | "pro-crimson-floral"
  | "pro-balinese-coastal"
  | "pro-vogue-editorial"
  | "pro-pearl-luxury"
  | "pro-emerald-glasshouse"
  | "pro-javanese-royal"
  | "pro-celestial-midnight"
  | "pro-tuscan-terracotta"
  | "pro-sakura-kyoto"
  | "pro-batak-ulos"
  | "pro-chinese-imperial";

export interface ProTemplateMeta {
  slug: ProTemplateSlug;
  name: string;
  couple: string;
  bgColor: string;
  palette: [string, string, string];
  thumbnail: string;
}

export const PRO_TEMPLATE_META: Record<ProTemplateSlug, ProTemplateMeta> = {
  "pro-crimson-floral": {
    slug: "pro-crimson-floral",
    name: "Crimson Floral Velvet",
    couple: "Felicya & Hito",
    bgColor: "#fffdf9",
    palette: ["#fffdf9", "#c6a36a", "#8e1220"],
    thumbnail: "/assets/dea-juna/gallery-1.png",
  },
  "pro-balinese-coastal": {
    slug: "pro-balinese-coastal",
    name: "Balinese Coastal Romance",
    couple: "Partha & Star",
    bgColor: "#f8fafc",
    palette: ["#f8fafc", "#c8a45d", "#0c223d"],
    thumbnail: "/assets/partha-star/photo-3.jpg",
  },
  "pro-vogue-editorial": {
    slug: "pro-vogue-editorial",
    name: "Modern Vogue Editorial",
    couple: "Felicya & Hito",
    bgColor: "#f7f4ef",
    palette: ["#f7f4ef", "#a69888", "#1f1d1a"],
    thumbnail: "/assets/dea-juna/gallery-3.png",
  },
  "pro-pearl-luxury": {
    slug: "pro-pearl-luxury",
    name: "Quiet Luxury Pearl",
    couple: "Felicya & Hito",
    bgColor: "#fbfaf7",
    palette: ["#fbfaf7", "#d4be98", "#6d5f4d"],
    thumbnail: "/assets/dea-juna/gallery-2.png",
  },
  "pro-emerald-glasshouse": {
    slug: "pro-emerald-glasshouse",
    name: "Emerald Botanical Glasshouse",
    couple: "Felicya & Hito",
    bgColor: "#f6f8f5",
    palette: ["#f6f8f5", "#c5a059", "#0f3d2e"],
    thumbnail: "/assets/dea-juna/couple-bg-1.jpg",
  },
  "pro-javanese-royal": {
    slug: "pro-javanese-royal",
    name: "Modern Javanese Royal",
    couple: "Felicya & Hito",
    bgColor: "#fbf7f0",
    palette: ["#fbf7f0", "#c89d4e", "#3d2214"],
    thumbnail: "/assets/dea-juna/couple-bg-2.jpg",
  },
  "pro-celestial-midnight": {
    slug: "pro-celestial-midnight",
    name: "Celestial Midnight Gala",
    couple: "Felicya & Hito",
    bgColor: "#091124",
    palette: ["#e5ebf7", "#8da4cc", "#091124"],
    thumbnail: "/assets/dea-juna/gallery-4.png",
  },
  "pro-tuscan-terracotta": {
    slug: "pro-tuscan-terracotta",
    name: "Tuscan Terracotta Sunset",
    couple: "Felicya & Hito",
    bgColor: "#fbf6f0",
    palette: ["#fbf6f0", "#c46b48", "#5f6c4f"],
    thumbnail: "/assets/dea-juna/couple-bg-3.jpg",
  },
  "pro-sakura-kyoto": {
    slug: "pro-sakura-kyoto",
    name: "Sakura Kyoto Silk",
    couple: "Felicya & Hito",
    bgColor: "#fdf8f7",
    palette: ["#fdf8f7", "#e6a5b2", "#9e2a2b"],
    thumbnail: "/assets/dea-juna/gallery-5.png",
  },
  "pro-batak-ulos": {
    slug: "pro-batak-ulos",
    name: "Royal Batak Ulos Heritage",
    couple: "Felicya & Hito",
    bgColor: "#140b0b",
    palette: ["#f6efe4", "#d4a650", "#6e141a"],
    thumbnail: "/assets/dea-juna/cover-poster.jpg",
  },
  "pro-chinese-imperial": {
    slug: "pro-chinese-imperial",
    name: "Imperial Chinoiserie Silk",
    couple: "Felicya & Hito",
    bgColor: "#240608",
    palette: ["#fdf4e3", "#d4af37", "#8b0000"],
    thumbnail: "/assets/dea-juna/story-pernikahan.png",
  },
};

export const PRO_TEMPLATE_SLUGS = Object.keys(
  PRO_TEMPLATE_META
) as ProTemplateSlug[];

export function isProTemplateSlug(slug?: string | null): slug is ProTemplateSlug {
  if (!slug) return false;
  return slug in PRO_TEMPLATE_META;
}

const SECTION_REGISTRY: Record<
  ProTemplateSlug,
  {
    Cover: React.ComponentType<any>;
    Greeting: React.ComponentType<any>;
    Couple: React.ComponentType<any>;
    Countdown: React.ComponentType<any>;
    Event: React.ComponentType<any>;
    Story: React.ComponentType<any>;
    Gallery: React.ComponentType<any>;
    Rsvp: React.ComponentType<any>;
    PersonalMessage: React.ComponentType<any>;
    Gift: React.ComponentType<any>;
    Closing: React.ComponentType<any>;
  }
> = {
  "pro-crimson-floral": {
    Cover: DeaJunaCover,
    Greeting: DeaJunaGreeting,
    Couple: DeaJunaCouple,
    Countdown: DeaJunaCountdown,
    Event: DeaJunaEvent,
    Story: DeaJunaStory,
    Gallery: DeaJunaGallery,
    Rsvp: DeaJunaRsvpWishes,
    PersonalMessage: DeaJunaPersonalMessage,
    Gift: DeaJunaGift,
    Closing: DeaJunaClosing,
  },
  "pro-balinese-coastal": {
    Cover: ParthaStarCover,
    Greeting: ParthaStarGreeting,
    Couple: ParthaStarCouple,
    Countdown: ParthaStarCountdown,
    Event: ParthaStarEvent,
    Story: ParthaStarStory,
    Gallery: ParthaStarGallery,
    Rsvp: ParthaStarRsvp,
    PersonalMessage: ParthaStarPersonalMessage,
    Gift: ParthaStarGift,
    Closing: ParthaStarClosing,
  },
  "pro-vogue-editorial": {
    Cover: VogueCover,
    Greeting: VogueGreeting,
    Couple: VogueCouple,
    Countdown: VogueCountdown,
    Event: VogueEvent,
    Story: VogueStory,
    Gallery: VogueGallery,
    Rsvp: VogueRsvp,
    PersonalMessage: VoguePersonalMessage,
    Gift: VogueGift,
    Closing: VogueClosing,
  },
  "pro-pearl-luxury": {
    Cover: PearlCover,
    Greeting: PearlGreeting,
    Couple: PearlCouple,
    Countdown: PearlCountdown,
    Event: PearlEvent,
    Story: PearlStory,
    Gallery: PearlGallery,
    Rsvp: PearlRsvp,
    PersonalMessage: PearlPersonalMessage,
    Gift: PearlGift,
    Closing: PearlClosing,
  },
  "pro-emerald-glasshouse": {
    Cover: EmeraldCover,
    Greeting: EmeraldGreeting,
    Couple: EmeraldCouple,
    Countdown: EmeraldCountdown,
    Event: EmeraldEvent,
    Story: EmeraldStory,
    Gallery: EmeraldGallery,
    Rsvp: EmeraldRsvp,
    PersonalMessage: EmeraldPersonalMessage,
    Gift: EmeraldGift,
    Closing: EmeraldClosing,
  },
  "pro-javanese-royal": {
    Cover: JavaneseCover,
    Greeting: JavaneseGreeting,
    Couple: JavaneseCouple,
    Countdown: JavaneseCountdown,
    Event: JavaneseEvent,
    Story: JavaneseStory,
    Gallery: JavaneseGallery,
    Rsvp: JavaneseRsvp,
    PersonalMessage: JavanesePersonalMessage,
    Gift: JavaneseGift,
    Closing: JavaneseClosing,
  },
  "pro-celestial-midnight": {
    Cover: CelestialCover,
    Greeting: CelestialGreeting,
    Couple: CelestialCouple,
    Countdown: CelestialCountdown,
    Event: CelestialEvent,
    Story: CelestialStory,
    Gallery: CelestialGallery,
    Rsvp: CelestialRsvp,
    PersonalMessage: CelestialPersonalMessage,
    Gift: CelestialGift,
    Closing: CelestialClosing,
  },
  "pro-tuscan-terracotta": {
    Cover: TuscanCover,
    Greeting: TuscanGreeting,
    Couple: TuscanCouple,
    Countdown: TuscanCountdown,
    Event: TuscanEvent,
    Story: TuscanStory,
    Gallery: TuscanGallery,
    Rsvp: TuscanRsvp,
    PersonalMessage: TuscanPersonalMessage,
    Gift: TuscanGift,
    Closing: TuscanClosing,
  },
  "pro-sakura-kyoto": {
    Cover: SakuraCover,
    Greeting: SakuraGreeting,
    Couple: SakuraCouple,
    Countdown: SakuraCountdown,
    Event: SakuraEvent,
    Story: SakuraStory,
    Gallery: SakuraGallery,
    Rsvp: SakuraRsvp,
    PersonalMessage: SakuraPersonalMessage,
    Gift: SakuraGift,
    Closing: SakuraClosing,
  },
  "pro-batak-ulos": {
    Cover: BatakCover,
    Greeting: BatakGreeting,
    Couple: BatakCouple,
    Countdown: BatakCountdown,
    Event: BatakEvent,
    Story: BatakStory,
    Gallery: BatakGallery,
    Rsvp: BatakRsvp,
    PersonalMessage: BatakPersonalMessage,
    Gift: BatakGift,
    Closing: BatakClosing,
  },
  "pro-chinese-imperial": {
    Cover: ChineseCover,
    Greeting: ChineseGreeting,
    Couple: ChineseCouple,
    Countdown: ChineseCountdown,
    Event: ChineseEvent,
    Story: ChineseStory,
    Gallery: ChineseGallery,
    Rsvp: ChineseRsvp,
    PersonalMessage: ChinesePersonalMessage,
    Gift: ChineseGift,
    Closing: ChineseClosing,
  },
};

function ProSectionBgWrapper({
  customBg,
  customBgType,
  children,
}: {
  customBg?: string;
  customBgType?: "image" | "video";
  children: React.ReactNode;
}) {
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = wrapperRef.current;
    if (!root) return;

    const cleanup = () => {
      root.querySelectorAll("[data-custom-section-bg='true']").forEach((el) => el.remove());
      root.querySelectorAll<HTMLElement>("[data-orig-bg-hidden='true']").forEach((el) => {
        el.style.display = el.dataset.origDisplay ?? "";
        delete el.dataset.origBgHidden;
        delete el.dataset.origDisplay;
      });
      root.querySelectorAll<HTMLElement>("[data-orig-bg-opacity]").forEach((el) => {
        el.style.opacity = el.dataset.origBgOpacity ?? "";
        delete el.dataset.origBgOpacity;
      });
    };

    cleanup();
    if (!customBg || !customBg.trim()) return;

    const isVideo =
      customBgType === "video" ||
      customBg.startsWith("data:video/") ||
      /\.(mp4|webm|ogg|mov)(\?.*)?$/i.test(customBg);

    const createMediaNode = () => {
      if (isVideo) {
        const video = document.createElement("video");
        video.src = customBg;
        video.autoplay = true;
        video.loop = true;
        video.muted = true;
        video.defaultMuted = true;
        video.playsInline = true;
        video.dataset.customSectionBg = "true";
        video.style.position = "absolute";
        video.style.inset = "0";
        video.style.width = "100%";
        video.style.height = "100%";
        video.style.objectFit = "cover";
        video.style.objectPosition = "center";
        video.style.pointerEvents = "none";
        video.play().catch(() => {});
        return video;
      }
      const img = document.createElement("img");
      img.src = customBg;
      img.alt = "Custom Section Background";
      img.dataset.customSectionBg = "true";
      img.style.position = "absolute";
      img.style.inset = "0";
      img.style.width = "100%";
      img.style.height = "100%";
      img.style.objectFit = "cover";
      img.style.objectPosition = "center";
      img.style.pointerEvents = "none";
      return img;
    };

    // Find the section's backdrop layer (absolute inset-0 container holding video or slideshow imgs)
    const sectionEl = root.querySelector("section, footer") || root.firstElementChild;
    if (!sectionEl) return;

    const allDivs = Array.from(sectionEl.querySelectorAll<HTMLElement>("div"));
    const backdropDiv = allDivs.find((div) => {
      const cls = div.className || "";
      if (typeof cls !== "string") return false;
      const isAbsoluteInset = cls.includes("absolute") && cls.includes("inset-0");
      if (!isAbsoluteInset) return false;
      const hasMedia = div.querySelector("video, img") !== null;
      const isBackdropZ = cls.includes("z-0") || cls.includes("pointer-events-none");
      return hasMedia && isBackdropZ;
    });

    if (backdropDiv) {
      // Hide original video & background images inside the backdrop container, keeping scrim overlays intact
      const mediaNodes = Array.from(backdropDiv.querySelectorAll<HTMLElement>("video, img"));
      mediaNodes.forEach((node) => {
        node.dataset.origDisplay = node.style.display;
        node.dataset.origBgHidden = "true";
        node.style.display = "none";
      });

      // Ensure backdrop container isn't overly faint (e.g. opacity-20 on closing)
      const computedOpacity = parseFloat(window.getComputedStyle(backdropDiv).opacity || "1");
      if (computedOpacity < 0.45) {
        backdropDiv.dataset.origBgOpacity = backdropDiv.style.opacity;
        backdropDiv.style.opacity = "0.55";
      }

      backdropDiv.insertBefore(createMediaNode(), backdropDiv.firstChild);
    } else if (sectionEl instanceof HTMLElement) {
      // Fallback: inject a backdrop div as the first child of the section
      const layer = document.createElement("div");
      layer.dataset.customSectionBg = "true";
      layer.style.position = "absolute";
      layer.style.inset = "0";
      layer.style.zIndex = "0";
      layer.style.pointerEvents = "none";
      layer.style.overflow = "hidden";

      const mediaEl = createMediaNode();
      delete mediaEl.dataset.customSectionBg;

      const scrim = document.createElement("div");
      scrim.style.position = "absolute";
      scrim.style.inset = "0";
      scrim.style.background = "linear-gradient(to bottom, rgba(0,0,0,0.45), rgba(0,0,0,0.35), rgba(0,0,0,0.55))";

      layer.appendChild(mediaEl);
      layer.appendChild(scrim);
      sectionEl.insertBefore(layer, sectionEl.firstChild);
    }

    return cleanup;
  }, [customBg, customBgType]);

  return (
    <div ref={wrapperRef} className="w-full">
      {children}
    </div>
  );
}

export function ProTemplateSectionView({
  themeSlug,
  sectionKey,
  guestName = "Tamu Undangan",
  onOpenCover,
  liveSectionData,
}: {
  themeSlug: ProTemplateSlug;
  sectionKey: string;
  guestName?: string;
  onOpenCover?: () => void;
  liveSectionData?: any;
}) {
  const parts = SECTION_REGISTRY[themeSlug];
  if (!parts) return null;

  const weddingData = mergeProWeddingData(themeSlug, liveSectionData);
  const resolvedGuest = liveSectionData?.cover?.inviteeName ?? guestName;
  const customBg: string | undefined = liveSectionData?.sectionBackgrounds?.[sectionKey];
  const customBgType: "image" | "video" | undefined = liveSectionData?.sectionBackgroundTypes?.[sectionKey];

  const renderSection = () => {
    switch (sectionKey) {
    case "cover": {
      const CoverComp = parts.Cover;
      return (
        <div
          className="relative w-[430px] h-[820px] overflow-hidden shrink-0"
          style={{ transform: "translateZ(0)" }}
        >
          <CoverComp
            data={weddingData || undefined}
            guestName={resolvedGuest}
            theWeddingOf={liveSectionData?.cover?.theWeddingOf}
            coupleTitle={liveSectionData?.cover?.coupleTitle}
            eventDate={liveSectionData?.cover?.eventDate}
            inviteeBadge={liveSectionData?.cover?.inviteeBadge}
            openButtonText={liveSectionData?.cover?.openButtonText}
            onOpen={() => onOpenCover?.()}
            onTransitionStart={() => onOpenCover?.()}
          />
        </div>
      );
    }
    case "opening": {
      const Comp = parts.Greeting;
      return (
        <Comp
          data={weddingData || undefined}
          tagline={liveSectionData?.opening?.tagline}
          salamTitle={liveSectionData?.opening?.salamTitle}
          coupleTitle={liveSectionData?.cover?.coupleTitle}
          salamBody={liveSectionData?.opening?.salamBody}
        />
      );
    }
    case "bride-groom": {
      const Comp = parts.Couple;
      return (
        <Comp
          groom={weddingData?.groom}
          bride={weddingData?.bride}
          data={weddingData || undefined}
          tagline={liveSectionData?.couple?.tagline}
          title={liveSectionData?.couple?.title}
          subtitle={liveSectionData?.couple?.subtitle}
        />
      );
    }
    case "countdown": {
      const Comp = parts.Countdown;
      const iso =
        liveSectionData?.countdown?.targetDate ||
        weddingData?.event?.isoDate ||
        "2026-12-12T08:00:00+07:00";
      return (
        <Comp
          targetDateIso={iso}
          targetDate={iso}
          tagline={liveSectionData?.countdown?.tagline}
          title={liveSectionData?.countdown?.title}
          akadTitle={liveSectionData?.eventDetails?.akadTitle}
          akadTime={liveSectionData?.eventDetails?.akadTime}
          resepsiTitle={liveSectionData?.eventDetails?.resepsiTitle}
          resepsiTime={liveSectionData?.eventDetails?.resepsiTime}
        />
      );
    }
    case "event-details": {
      const Comp = parts.Event;
      return (
        <Comp
          event={weddingData?.event}
          data={weddingData || undefined}
          tagline={liveSectionData?.eventDetails?.tagline}
          title={liveSectionData?.eventDetails?.title}
          akadTitle={liveSectionData?.eventDetails?.akadTitle}
          resepsiTitle={liveSectionData?.eventDetails?.resepsiTitle}
        />
      );
    }
    case "story": {
      const Comp = parts.Story;
      return (
        <Comp
          story={weddingData?.story}
          data={weddingData || undefined}
          tagline={liveSectionData?.story?.tagline}
          heading={liveSectionData?.story?.heading}
        />
      );
    }
    case "gallery": {
      const Comp = parts.Gallery;
      return (
        <Comp
          gallery={weddingData?.gallery}
          data={weddingData || undefined}
          tagline={liveSectionData?.gallery?.tagline}
          title={liveSectionData?.gallery?.title}
        />
      );
    }
    case "rsvp": {
      const Comp = parts.Rsvp;
      return (
        <Comp
          guestName={resolvedGuest}
          tagline={liveSectionData?.rsvp?.tagline}
          title={liveSectionData?.rsvp?.title}
          deadline={liveSectionData?.rsvp?.deadline}
        />
      );
    }
    case "voice-note": {
      const Comp = parts.PersonalMessage;
      return (
        <Comp
          data={weddingData || undefined}
          tagline={liveSectionData?.voiceNote?.tagline}
          title={liveSectionData?.voiceNote?.title}
          desc={liveSectionData?.voiceNote?.desc}
        />
      );
    }
    case "digital-gift": {
      const Comp = parts.Gift;
      return (
        <Comp
          accounts={weddingData?.giftAccounts}
          giftAccounts={weddingData?.giftAccounts}
          tagline={liveSectionData?.gift?.tagline}
          title={liveSectionData?.gift?.title}
          introText={liveSectionData?.gift?.introText}
          recipientName={liveSectionData?.gift?.recipientName}
          recipientPhone={liveSectionData?.gift?.recipientPhone}
          giftAddress={liveSectionData?.gift?.giftAddress}
        />
      );
    }
    case "closing": {
      const Comp = parts.Closing;
      return (
        <Comp
          data={weddingData || undefined}
          title={liveSectionData?.closing?.title}
          message={liveSectionData?.closing?.message}
          coupleName={liveSectionData?.closing?.coupleName}
          familyTitle={liveSectionData?.closing?.familyTitle}
          familyNames={liveSectionData?.closing?.familyNames}
          footerSubtitle={liveSectionData?.closing?.footerSubtitle}
          footerCredit={liveSectionData?.closing?.footerCredit}
        />
      );
    }
    default:
      return null;
    }
  };

  return (
    <ProSectionBgWrapper customBg={customBg} customBgType={customBgType}>
      {renderSection()}
    </ProSectionBgWrapper>
  );
}

export function ProCoverCardPreview({
  themeSlug,
}: {
  themeSlug: ProTemplateSlug;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = React.useState(0.28);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const update = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      if (w > 0 && h > 0) {
        setScale(Math.max(w / 430, h / 820));
      }
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const meta = PRO_TEMPLATE_META[themeSlug];

  return (
    <div
      ref={containerRef}
      className="relative w-full h-full overflow-hidden pointer-events-none select-none"
      style={{ backgroundColor: meta.bgColor }}
    >
      <div
        className="absolute top-0 left-1/2"
        style={{
          width: 430,
          height: 820,
          transform: `translateX(-50%) scale(${scale})`,
          transformOrigin: "top center",
        }}
      >
        <ProTemplateSectionView
          themeSlug={themeSlug}
          sectionKey="cover"
          guestName="Tamu Undangan"
        />
      </div>
    </div>
  );
}

export function ProTemplateInvitation({
  themeSlug,
  guestName = "Tamu Undangan",
}: {
  themeSlug: ProTemplateSlug;
  guestName?: string;
}) {
  const meta = PRO_TEMPLATE_META[themeSlug];
  const scrollToGreeting = () => {
    const el = document.getElementById(`pro-greeting-${themeSlug}`);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div
      className="w-[430px] mx-auto relative overflow-hidden flex flex-col"
      style={{ backgroundColor: meta.bgColor }}
    >
      <ProTemplateSectionView
        themeSlug={themeSlug}
        sectionKey="cover"
        guestName={guestName}
        onOpenCover={scrollToGreeting}
      />
      <div id={`pro-greeting-${themeSlug}`}>
        <ProTemplateSectionView themeSlug={themeSlug} sectionKey="opening" />
      </div>
      <ProTemplateSectionView themeSlug={themeSlug} sectionKey="bride-groom" />
      <ProTemplateSectionView themeSlug={themeSlug} sectionKey="countdown" />
      <ProTemplateSectionView themeSlug={themeSlug} sectionKey="event-details" />
      <ProTemplateSectionView themeSlug={themeSlug} sectionKey="story" />
      <ProTemplateSectionView themeSlug={themeSlug} sectionKey="gallery" />
      <ProTemplateSectionView themeSlug={themeSlug} sectionKey="rsvp" />
      <ProTemplateSectionView themeSlug={themeSlug} sectionKey="voice-note" />
      <ProTemplateSectionView themeSlug={themeSlug} sectionKey="digital-gift" />
      <ProTemplateSectionView themeSlug={themeSlug} sectionKey="closing" />
    </div>
  );
}

export default ProTemplateInvitation;
