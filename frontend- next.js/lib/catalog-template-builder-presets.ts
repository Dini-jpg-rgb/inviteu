import {
  isProTemplateSlug,
  PRO_TEMPLATE_META,
  getInitialProSectionData,
  type ProTemplateSlug,
} from "@/app/(partner)/templates/components/ProTemplateRenderer";
import { getPartnerTemplateBySlug } from "@/app/(partner)/templates/data";

export type PresetSectionKey =
  | "cover"
  | "opening"
  | "about"
  | "bride-groom"
  | "event-details"
  | "countdown"
  | "rundown"
  | "location"
  | "story"
  | "gallery"
  | "rsvp"
  | "voice-note"
  | "wishes"
  | "digital-gift"
  | "closing";

export interface TemplatePresetFlags {
  themeParam: string;
  isBali: boolean;
  isEmerald: boolean;
  isJavanese: boolean;
  isRoyalGold: boolean;
  isLavicia: boolean;
  isSoftPastelFloral: boolean;
  isEnvelopeBurgundy: boolean;
  isRusticGarden: boolean;
  isRetro: boolean;
  isNavya: boolean;
  isVina: boolean;
  isNavyElegant: boolean;
  isEleganBrown: boolean;
  isSoftMoca: boolean;
  isProTemplate: boolean;
  proThemeSlug: ProTemplateSlug | null;
  designWidth: number;
}

export function resolveTemplatePresetFlags(rawSlug: string): TemplatePresetFlags {
  const preset = getPartnerTemplateBySlug(rawSlug);
  const themeParam = (preset?.themeSlug || rawSlug || "wedding").toLowerCase();
  const isBali = themeParam === "bali-tropical" || themeParam === "bali";
  const isEmerald =
    themeParam === "emerald-gold-basic" ||
    themeParam === "emerald_gold_basic" ||
    themeParam === "emerald-gold";
  const isJavanese =
    themeParam === "javanesse-elegant" ||
    themeParam === "javanese-elegant" ||
    themeParam === "javanesse" ||
    themeParam === "javanese";
  const isRoyalGold =
    themeParam === "royal-gold" ||
    themeParam === "royal_gold" ||
    themeParam === "royalgold";
  const isLavicia = themeParam === "lavicia";
  const isSoftPastelFloral =
    themeParam === "soft-pastel-floral" ||
    themeParam === "soft_pastel_floral" ||
    themeParam === "softpastelfloral";
  const isEnvelopeBurgundy =
    themeParam === "envelope-burgundy" ||
    themeParam === "envelope_burgundy" ||
    themeParam === "envelopeburgundy";
  const isRusticGarden =
    themeParam === "rustic-garden" ||
    themeParam === "rustic_garden" ||
    themeParam === "rusticgarden";
  const isRetro = themeParam === "retro";
  const isNavya = themeParam === "navya";
  const isVina = themeParam === "vina";
  const isNavyElegant =
    themeParam === "navy-elegant" ||
    themeParam === "navy_elegant" ||
    themeParam === "navyelegant";
  const isEleganBrown =
    themeParam === "elegan-brown" ||
    themeParam === "elegan_brown" ||
    themeParam === "eleganbrown";
  const isSoftMoca =
    themeParam === "soft-moca" ||
    themeParam === "soft_moca" ||
    themeParam === "softmoca";
  const isProTemplate = isProTemplateSlug(themeParam);
  const proThemeSlug: ProTemplateSlug | null = isProTemplate ? themeParam : null;
  const designWidth =
    isNavyElegant || isEleganBrown || isSoftMoca
      ? 585
      : isVina
      ? 440
      : isProTemplate
      ? 430
      : 390;
  return {
    themeParam,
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
    isProTemplate,
    proThemeSlug,
    designWidth,
  };
}

export function getTemplatePresetSections(
  flags: TemplatePresetFlags
): { key: PresetSectionKey; label: string }[] {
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
    if (proThemeSlug) {
      const meta = PRO_TEMPLATE_META[proThemeSlug];
      return [
        { key: "cover", label: `Cover (${meta.name})` },
        { key: "opening", label: "Greeting / Pembuka" },
        { key: "bride-groom", label: `Mempelai (${meta.couple})` },
        { key: "countdown", label: "Save The Date (Countdown)" },
        { key: "event-details", label: "Waktu & Tempat Acara" },
        { key: "story", label: "Kisah Cinta (Love Story)" },
        { key: "gallery", label: "Galeri Foto" },
        { key: "rsvp", label: "Konfirmasi Kehadiran (RSVP)" },
        { key: "voice-note", label: "Pesan Personal (Video/Suara)" },
        { key: "digital-gift", label: "Hadiah Digital" },
        { key: "closing", label: "Penutup (Terima Kasih)" },
      ];
    }
    if (isSoftMoca) {
      return [
        { key: "cover", label: "Cover (Soft Moca)" },
        { key: "opening", label: "Salam Sejahtera & Kutipan" },
        { key: "bride-groom", label: "Mempelai (Stephanie & Kevin)" },
        { key: "event-details", label: "Waktu & Tempat (Resepsi)" },
        { key: "countdown", label: "Menuju Hari Bahagia (Countdown)" },
        { key: "gallery", label: "Galeri Foto" },
        { key: "digital-gift", label: "Hadiah Pernikahan" },
        { key: "rsvp", label: "Konfirmasi Kehadiran (RSVP)" },
        { key: "closing", label: "Penutup (Terima Kasih)" },
      ];
    }
    if (isEleganBrown) {
      return [
        { key: "cover", label: "Cover (Elegan Brown)" },
        { key: "opening", label: "Kutipan & Salam (Markus 10:9)" },
        { key: "bride-groom", label: "Mempelai (Luna & Max)" },
        { key: "countdown", label: "Menuju Hari Bahagia (Countdown)" },
        { key: "event-details", label: "Waktu & Tempat Acara" },
        { key: "gallery", label: "Galeri Foto" },
        { key: "wishes", label: "Buku Tamu (Ucapan & Doa)" },
        { key: "digital-gift", label: "Amplop Digital" },
        { key: "closing", label: "Penutup (Terima Kasih)" },
      ];
    }
    if (isNavyElegant) {
      return [
        { key: "cover", label: "Cover (Navy Elegant)" },
        { key: "opening", label: "Salam Sejahtera (Opening)" },
        { key: "bride-groom", label: "Mempelai (Felicia & Jonathan)" },
        { key: "event-details", label: "Waktu & Tempat (Pemberkatan & Resepsi)" },
        { key: "countdown", label: "Menuju Hari Bahagia (Countdown)" },
        { key: "gallery", label: "Galeri Foto" },
        { key: "digital-gift", label: "Hadiah Pernikahan" },
        { key: "rsvp", label: "Konfirmasi Kehadiran (RSVP)" },
        { key: "closing", label: "Penutup (Terima Kasih)" },
      ];
    }
    if (isVina) {
      return [
        { key: "cover", label: "Cover (Double-Door Arch)" },
        { key: "opening", label: "Greeting / Opening (QS. Ar-Rum)" },
        { key: "bride-groom", label: "Event Introduction (Mempelai)" },
        { key: "event-details", label: "Save the Date (Akad & Resepsi)" },
        { key: "rundown", label: "Susunan Acara (Agenda)" },
        { key: "location", label: "Lokasi / Map" },
        { key: "gallery", label: "Galeri" },
        { key: "rsvp", label: "Konfirmasi Hadir (RSVP)" },
        { key: "voice-note", label: "Pesan Personal (Suara/Video)" },
        { key: "closing", label: "Closing / Footer" },
      ];
    }
    if (isNavya) {
      return [
        { key: "cover", label: "Cover (Navya Arch)" },
        { key: "opening", label: "Greeting (Opening)" },
        { key: "story", label: "Getting Started (Carousel)" },
        { key: "bride-groom", label: "The Groom & Bride" },
        { key: "countdown", label: "Save The Date (Countdown)" },
        { key: "event-details", label: "Holy Matrimony & Reception" },
        { key: "rundown", label: "Rundown (Event Agenda)" },
        { key: "location", label: "Location (Map)" },
        { key: "gallery", label: "Snapshot of Love (Gallery)" },
        { key: "rsvp", label: "RSVP" },
        { key: "voice-note", label: "Personal Message (Voice/Video)" },
        { key: "closing", label: "Closing (With Love & Gratitude)" },
      ];
    }
    if (isRetro) {
      return [
        { key: "cover", label: "Cover (Retro Film & Polaroid)" },
        { key: "opening", label: "Pembuka (Hello, you!)" },
        { key: "bride-groom", label: "Mempelai (Pemeran Utama)" },
        { key: "event-details", label: "Rangkaian Acara (Tiket Bioskop)" },
        { key: "countdown", label: "Menuju Hari H (Countdown)" },
        { key: "story", label: "Kisah Kami (Alur Cerita)" },
        { key: "gallery", label: "Galeri Foto (Cuplikan Adegan)" },
        { key: "rsvp", label: "Konfirmasi Kehadiran (RSVP)" },
        { key: "wishes", label: "Ucapan & Doa (Kotak Surat)" },
        { key: "digital-gift", label: "Kirim Hadiah (Kado)" },
        { key: "closing", label: "Penutup (FIN. Terima Kasih)" },
      ];
    }
    if (isRusticGarden) {
      return [
        { key: "cover", label: "Cover (Rustic Garden)" },
        { key: "opening", label: "Greeting (Opening)" },
        { key: "bride-groom", label: "Event Introduction (Mempelai)" },
        { key: "countdown", label: "Hitung Mundur" },
        { key: "event-details", label: "Event Details (Akad & Resepsi)" },
        { key: "rundown", label: "Susunan Acara (Event Agenda)" },
        { key: "location", label: "Lokasi Acara (Map)" },
        { key: "gallery", label: "Gallery" },
        { key: "rsvp", label: "RSVP (Konfirmasi Kehadiran)" },
        { key: "voice-note", label: "Pesan Personal (Suara/Video)" },
        { key: "closing", label: "Closing (Terima Kasih)" },
      ];
    }
    if (isEnvelopeBurgundy) {
      return [
        { key: "cover", label: "Cover (Envelope Burgundy)" },
        { key: "opening", label: "Greeting (Opening)" },
        { key: "bride-groom", label: "Event Introduction (Mempelai)" },
        { key: "event-details", label: "Save The Date & Acara" },
        { key: "rundown", label: "Rundown Acara" },
        { key: "location", label: "Lokasi Acara (Map)" },
        { key: "gallery", label: "Gallery" },
        { key: "rsvp", label: "RSVP (Konfirmasi Kehadiran)" },
        { key: "voice-note", label: "Pesan Pribadi (Suara/Video)" },
        { key: "closing", label: "Closing (Terima Kasih)" },
      ];
    }
    if (isSoftPastelFloral) {
      return [
        { key: "cover", label: "Cover (Soft Pastel Floral)" },
        { key: "opening", label: "Pembuka (Kami Mengundang)" },
        { key: "bride-groom", label: "Mempelai (Nara & Dimas)" },
        { key: "event-details", label: "Rangkaian Acara" },
        { key: "countdown", label: "Menuju Hari Bahagia (Countdown)" },
        { key: "story", label: "Kisah Kami" },
        { key: "gallery", label: "Galeri" },
        { key: "rsvp", label: "Konfirmasi Kehadiran (RSVP)" },
        { key: "wishes", label: "Ucapan & Doa" },
        { key: "digital-gift", label: "Kirim Hadiah" },
        { key: "closing", label: "Penutup (Terima Kasih)" },
      ];
    }
    if (isLavicia) {
      return [
        { key: "cover", label: "Cover (Lavicia Hero)" },
        { key: "opening", label: "Greeting (Opening)" },
        { key: "bride-groom", label: "The Wedding Of (Mempelai)" },
        { key: "event-details", label: "Save The Date, Akad & Resepsi" },
        { key: "rundown", label: "Rundown (Event Agenda)" },
        { key: "location", label: "Location (Map)" },
        { key: "gallery", label: "Portraits of Us (Gallery)" },
        { key: "rsvp", label: "RSVP (Attendance)" },
        { key: "voice-note", label: "Personal Message (Voice/Video)" },
        { key: "closing", label: "Closing (Thank You)" },
      ];
    }
    if (isRoyalGold) {
      return [
        { key: "cover", label: "Cover (Royal Gold)" },
        { key: "opening", label: "Pembuka (Kami Mengundang)" },
        { key: "bride-groom", label: "Mempelai (Nara & Dimas)" },
        { key: "event-details", label: "Rangkaian Acara" },
        { key: "countdown", label: "Countdown Hari Bahagia" },
        { key: "story", label: "Kisah Kami" },
        { key: "gallery", label: "Galeri" },
        { key: "rsvp", label: "Konfirmasi Kehadiran (RSVP)" },
        { key: "wishes", label: "Ucapan & Doa" },
        { key: "digital-gift", label: "Kirim Hadiah" },
        { key: "closing", label: "Penutup (Terima Kasih)" },
      ];
    }
    if (isJavanese) {
      return [
        { key: "cover", label: "Cover" },
        { key: "opening", label: "Opening (Assalamu'alaikum)" },
        { key: "about", label: "Tentang Acara (Pernikahan Nara & Dimas)" },
        { key: "bride-groom", label: "Mempelai (Kedua Mempelai)" },
        { key: "story", label: "Kisah Kami (Perjalanan Kami)" },
        { key: "event-details", label: "Detail Acara (Waktu & Tempat)" },
        { key: "countdown", label: "Hitung Mundur" },
        { key: "rundown", label: "Susunan Acara (Rundown)" },
        { key: "location", label: "Peta Lokasi" },
        { key: "gallery", label: "Galeri Momen Kami" },
        { key: "rsvp", label: "Konfirmasi Kehadiran (RSVP)" },
        { key: "voice-note", label: "Pesan Personal (Voice Note)" },
        { key: "wishes", label: "Buku Tamu (Ucapan & Doa)" },
        { key: "digital-gift", label: "Kirim Hadiah" },
        { key: "closing", label: "Penutup (Jazakumullahu Khairan)" },
      ];
    }
    if (isEmerald) {
      return [
        { key: "cover", label: "Cover (Art Deco)" },
        { key: "opening", label: "Opening (QS. Ar-Rum: 21)" },
        { key: "bride-groom", label: "Mempelai (Dua Hati, Satu Cerita)" },
        { key: "event-details", label: "Save The Date & Acara" },
        { key: "location", label: "Peta Lokasi" },
        { key: "gallery", label: "Galeri Momen Kami" },
        { key: "rsvp", label: "Konfirmasi Kehadiran (RSVP)" },
        { key: "voice-note", label: "Pesan Personal (Voice Note)" },
        { key: "wishes", label: "Buku Tamu (Ucapan & Doa)" },
        { key: "digital-gift", label: "Kirim Hadiah" },
        { key: "closing", label: "Penutup (Jazakumullahu Khairan)" },
      ];
    }
    if (isBali) {
      return [
        { key: "cover", label: "Cover" },
        { key: "opening", label: "Opening (Om Swastiastu)" },
        { key: "bride-groom", label: "Mempelai (Bride & Groom)" },
        { key: "event-details", label: "Rangkaian Acara" },
        { key: "countdown", label: "Countdown Hari Bahagia" },
        { key: "story", label: "Kisah Kami" },
        { key: "gallery", label: "Galeri Foto" },
        { key: "rsvp", label: "Konfirmasi Kehadiran (RSVP)" },
        { key: "voice-note", label: "Pesan Pribadi (Voice Note)" },
        { key: "wishes", label: "Ucapan & Doa" },
        { key: "digital-gift", label: "Kirim Hadiah" },
        { key: "closing", label: "Closing (Suksma)" },
      ];
    }
    return [
      { key: "cover", label: "Cover" },
      { key: "opening", label: "Opening" },
      { key: "bride-groom", label: "Bride and Groom" },
      { key: "event-details", label: "Event Details" },
      { key: "countdown", label: "Countdown" },
      { key: "story", label: "Story" },
      { key: "gallery", label: "Gallery" },
      { key: "rsvp", label: "RSVP" },
      { key: "digital-gift", label: "Digital Gift" },
      { key: "closing", label: "Closing" },
    ];
}

export function getInitialTemplatePresetSectionData(
  flags: TemplatePresetFlags
): Record<string, any> {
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
    if (proThemeSlug) {
      return getInitialProSectionData(proThemeSlug);
    }
    if (isSoftMoca) {
      return {
        cover: {
          theWeddingOf: "THE WEDDING OF",
          coupleTitle: "Stephanie & Kevin",
          eventDate: "Sabtu, 20 Maret 2027",
          venue: "Nama Tempat · Kota",
          inviteeBadge: "Kepada Yth. Bapak/Ibu/Saudara/i",
          inviteeName: "Nama Tamu",
          openButtonText: "BUKA UNDANGAN",
        },
        opening: {
          bismillah: "Markus 10:9",
          salamTitle: "SALAM SEJAHTERA",
          salamBody:
            "Dengan memohon rahmat dan restu Tuhan Yang Maha Esa, kami mengundang Bapak/Ibu/Saudara/i untuk berbagi sukacita di hari istimewa kami.",
          inviteeBadge: "Kepada Yth. Bapak/Ibu/Saudara/i",
          inviteeName: "Nama Tamu",
        },
        couple: {
          tagline: "MEMPELAI",
          title: "Mempelai",
          brideFullName: "STEPHANIE",
          brideParents: "Bapak Nama Ayah\n& Ibu Nama Ibu",
          brideImage: "/templates/soft_moca/bride-photo.png",
          groomFullName: "KEVIN",
          groomParents: "Bapak Nama Ayah\n& Ibu Nama Ibu",
          groomImage: "/templates/soft_moca/groom-photo.png",
        },
        eventDetails: {
          tagline: "WAKTU & TEMPAT",
          title: "Waktu & Tempat",
          akadTitle: "RESEPSI",
          akadDate: "Sabtu, 20 Maret 2027",
          akadTime: "Pukul 18.00 WIB",
          akadVenue: "Nama Tempat",
          akadAddress: "Jl. Alamat Lengkap, Kota",
          resepsiTitle: "RESEPSI",
          resepsiDate: "Sabtu, 20 Maret 2027",
          resepsiTime: "Pukul 18.00 WIB",
          resepsiVenue: "Nama Tempat",
          resepsiAddress: "Jl. Alamat Lengkap, Kota",
        },
        countdown: {
          tagline: "MENUJU HARI BAHAGIA",
          title: "Menuju Hari Bahagia",
          targetDate: "2027-03-20T18:00",
          days: "145",
          hours: "08",
          minutes: "32",
          seconds: "15",
        },
        gallery: {
          tagline: "GALERI",
          title: "Galeri",
          videoUrl: "",
          images: [],
        },
        gift: {
          tagline: "HADIAH PERNIKAHAN",
          title: "Hadiah Pernikahan",
          introText:
            "Doa restu Anda adalah hadiah terindah. Bila ingin memberi tanda kasih, dapat melalui:",
          bankName: "BANK NAMA",
          accountNumber: "0000 0000 0000",
          accountHolder: "Stephanie",
          bank1Name: "BANK NAMA",
          bank1Account: "0000 0000 0000",
          bank1Holder: "Stephanie",
        },
        rsvp: {
          tagline: "KONFIRMASI KEHADIRAN",
          title: "Konfirmasi Kehadiran",
          subtitle: "Tulis ucapan & doa serta konfirmasi kehadiran Anda.",
        },
        closing: {
          title: "Terima Kasih",
          message: "Atas kehadiran dan doa restu Anda",
          coupleName: "Stephanie & Kevin",
        },
      };
    }
    if (isEleganBrown) {
      return {
        cover: {
          theWeddingOf: "The Wedding of",
          coupleTitle: "Luna & Max",
          eventDate: "KAMIS, 29 OKTOBER 2026",
          venue: "Br. Pande, Desa Abiansemal, Kab. Badung",
          inviteeBadge: "Kepada Yth.",
          inviteeName: "Nama Tamu",
          openButtonText: "BUKA UNDANGAN",
        },
        opening: {
          bismillah: "Markus 10:9",
          salamTitle:
            "“Apa yang telah dipersatukan Allah,\njanganlah diceraikan manusia.”\nMarkus 10:9",
          salamBody:
            "Dengan penuh rasa syukur dan kebahagiaan, kami mengundang Anda untuk hadir dan berbagi sukacita di hari istimewa kami.",
          inviteeBadge: "Kepada Yth. Bapak/Ibu/Saudara/i",
          inviteeName: "Nama Tamu",
        },
        couple: {
          tagline: "MEMPELAI",
          title: "Mempelai",
          brideFullName: "Luna Maya Sugeng S.Pd",
          brideParents:
            "Putri Pertama dari pasangan\nUut Bambang Sugeng\n&\nDesa Maya Waltaurd Maiyer\nBr. Angseri, Desa Angseri, Kec. Baturiti, Kab. Tabanan",
          brideImage: "/templates/elegan_brown/bride-photo.png",
          groomFullName: "Maxime Bouttier S.Pd",
          groomParents:
            "Putra Pertama dari pasangan\nPatrice Bouttier\n&\nSiti Purwanti (Alm)\nBr. Angseri, Desa Angseri, Kec. Baturiti, Kab. Tabanan",
          groomImage: "/templates/elegan_brown/groom-photo.png",
        },
        countdown: {
          tagline: "MENUJU HARI BAHAGIA",
          title: "Menuju Hari Bahagia",
          targetDate: "2027-10-29T11:00",
          days: "2",
          hours: "5",
          minutes: "42",
          seconds: "8",
        },
        eventDetails: {
          tagline: "WAKTU & TEMPAT",
          title: "Waktu & Tempat",
          akadTitle: "KAMIS",
          akadDate: "29 Oktober 2026",
          akadTime: "11:00 Wita s/d Selesai",
          akadVenue: "Bertempat di",
          akadAddress: "Br. Pande, Desa Abiansemal, Kab. Badung",
          resepsiTitle: "RESEPSI",
          resepsiDate: "29 Oktober 2026",
          resepsiTime: "11:00 Wita s/d Selesai",
          resepsiVenue: "Bertempat di",
          resepsiAddress: "Br. Pande, Desa Abiansemal, Kab. Badung",
        },
        gallery: {
          tagline: "GALERI",
          title: "Galeri",
          videoUrl: "",
          images: [],
        },
        wishes: {
          tagline: "BUKU TAMU",
          title: "Buku Tamu",
        },
        gift: {
          tagline: "AMPLOP DIGITAL",
          title: "Amplop Digital",
          introText:
            "Doa restu Bapak/Ibu/Saudara/i adalah hadiah terindah bagi kami. Bila ingin memberikan tanda kasih, dapat melalui rekening berikut:",
          bankName: "BANK BCA",
          accountNumber: "1234 5678 90",
          accountHolder: "Luna Maya Sugeng",
          bank1Name: "BANK BCA",
          bank1Account: "1234 5678 90",
          bank1Holder: "Luna Maya Sugeng",
        },
        closing: {
          title: "Terima Kasih",
          message:
            "Merupakan kebahagiaan dan kehormatan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu.",
          coupleName: "Luna & Max",
        },
      };
    }
    if (isNavyElegant) {
      return {
        cover: {
          theWeddingOf: "THE WEDDING OF",
          coupleTitle: "Felicia & Jonathan",
          eventDate: "SABTU · 20 · 03 · 2027",
          venue: "Nama Tempat · Kota",
          inviteeBadge: "Kepada Yth. Bapak/Ibu/Saudara/i",
          inviteeName: "Nama Tamu",
          openButtonText: "BUKA UNDANGAN",
        },
        opening: {
          bismillah: "SALAM SEJAHTERA",
          salamTitle: "SALAM SEJAHTERA",
          salamBody:
            "Dengan memohon rahmat dan restu Tuhan Yang Maha Esa, kami mengundang Bapak/Ibu/Saudara/i untuk hadir pada hari bahagia kami.",
          quoteText:
            "“Apa yang telah dipersatukan Allah,\njanganlah diceraikan manusia.”",
          quoteSource: "Markus 10:9",
          inviteeBadge: "Kepada Yth. Bapak/Ibu/Saudara/i",
          inviteeName: "Nama Tamu",
        },
        couple: {
          tagline: "MEMPELAI",
          title: "Mempelai",
          brideFullName: "FELICIA",
          brideParents: "Bapak Nama Ayah\n& Ibu Nama Ibu",
          brideImage: "/templates/navy_elegant/bride-photo.png",
          groomFullName: "JONATHAN",
          groomParents: "Bapak Nama Ayah\n& Ibu Nama Ibu",
          groomImage: "/templates/navy_elegant/groom-photo.png",
        },
        eventDetails: {
          tagline: "WAKTU & TEMPAT",
          title: "Waktu & Tempat",
          akadTitle: "PEMBERKATAN",
          akadDate: "Sabtu, 20 Maret 2027",
          akadTime: "Pukul 10.00 WIB",
          akadVenue: "Nama Tempat",
          akadAddress: "Jl. Alamat Lengkap, Kota",
          resepsiTitle: "RESEPSI",
          resepsiDate: "Sabtu, 20 Maret 2027",
          resepsiTime: "Pukul 18.00 WIB",
          resepsiVenue: "Nama Tempat",
          resepsiAddress: "Jl. Alamat Lengkap, Kota",
        },
        countdown: {
          tagline: "MENUJU HARI BAHAGIA",
          title: "Menuju Hari Bahagia",
          targetDate: "2027-03-20T10:00",
          days: "145",
          hours: "08",
          minutes: "32",
          seconds: "15",
        },
        gallery: {
          tagline: "GALERI",
          title: "Galeri",
          videoUrl: "",
          images: [],
        },
        gift: {
          tagline: "HADIAH PERNIKAHAN",
          title: "Hadiah Pernikahan",
          introText:
            "Doa restu Anda adalah hadiah terindah. Bila ingin memberi tanda kasih, dapat melalui:",
          bankName: "BANK NAMA",
          accountNumber: "0000 0000 0000",
          accountHolder: "Felicia",
          bank1Name: "BANK NAMA",
          bank1Account: "0000 0000 0000",
          bank1Holder: "Felicia",
        },
        rsvp: {
          tagline: "KONFIRMASI KEHADIRAN",
          title: "Konfirmasi Kehadiran",
          deadline: "Mohon konfirmasi kehadiran Anda",
        },
        closing: {
          title: "Terima Kasih",
          message:
            "Merupakan kehormatan bagi kami atas kehadiran dan doa restu Anda.",
          coupleName: "FELICIA & JONATHAN",
        },
      };
    }
    if (isVina) {
      return {
        cover: {
          theWeddingOf: "The wedding of",
          coupleTitle: "Fadli & Vina",
          groomName: "Fadli",
          brideName: "Vina",
          eventDate: "Sabtu, 14 Agustus 2027",
          venue: "Gedung Serbaguna Sabuga, Kota Bandung",
          inviteeBadge: "Kepada Yth. Bapak/Ibu/Saudara/i",
          inviteeName: "Tamu Undangan",
          openButtonText: "Buka undangan",
        },
        opening: {
          bismillah: "بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيم",
          quoteText:
            "“Dan di antara tanda-tanda kebesaran-Nya ialah Dia menciptakan pasangan-pasangan untukmu dari jenismu sendiri.”",
          quoteSource: "QS. Ar-Rum: 21",
          salamTitle: "Assalamu’alaikum Warahmatullahi Wabarakatuh",
          inviteeBadge: "Kepada Yth. Bapak/Ibu/Saudara/i",
          inviteeName: "Tamu Undangan",
          salamBody:
            "Dengan memohon rahmat dan rida Allah SWT, kami bermaksud mengundang Anda untuk menghadiri acara pernikahan kami.",
        },
        couple: {
          tagline: "MEMPELAI",
          title: "Dua Hati, Satu Langkah",
          introText:
            "Setelah bertahun-tahun saling menguatkan, kami memutuskan melangkah ke jenjang pernikahan. Hadirlah di hari bahagia kami dan sertakan doa terbaik Anda.",
          groomShortName: "Fadli",
          groomFullName: "Muhammad Fadli, S.Kom.",
          groomParents: "Putra pertama Bapak H. Ahmad Syarif & Ibu Hj. Nurlaila",
          brideShortName: "Vina",
          brideFullName: "Vina Aulia Rahma, S.Psi.",
          brideParents: "Putri kedua Bapak Budi Santoso & Ibu Rina Marlina",
        },
        eventDetails: {
          tagline: "SAVE THE DATE",
          title: "Save the Date",
          eventDate: "Sabtu, 14 Agustus 2027",
          akadTitle: "Akad Nikah",
          akadDate: "Sabtu, 14 Agustus 2027",
          akadTime: "09:00 – 10:00 WIB",
          akadVenue: "Masjid Raya Al-Falah",
          akadAddress: "Jl. Merdeka No. 12, Kota Bandung",
          resepsiTitle: "Resepsi",
          resepsiDate: "Sabtu, 14 Agustus 2027",
          resepsiTime: "11:00 – 14:00 WIB",
          resepsiVenue: "Gedung Serbaguna Sabuga",
          resepsiAddress: "Jl. Tamansari No. 73, Kota Bandung",
        },
        rundown: {
          tagline: "AGENDA ACARA",
          title: "Susunan Acara",
          items: [
            { time: "08:30", title: "Tamu dan keluarga tiba", desc: "Registrasi tamu" },
            { time: "09:00", title: "Akad nikah", desc: "Prosesi ijab kabul" },
            { time: "11:00", title: "Resepsi dibuka", desc: "Gedung Serbaguna Sabuga" },
            { time: "12:00", title: "Makan siang bersama", desc: "Ramah tamah" },
            { time: "14:00", title: "Acara selesai", desc: "Penutup & doa" },
          ],
        },
        location: {
          tagline: "LOKASI ACARA",
          title: "Lokasi",
          venueName: "Gedung Serbaguna Sabuga",
          address: "Gedung Serbaguna Sabuga, Jl. Tamansari No. 73, Kota Bandung",
          buttonText: "Buka Google Maps",
          mapsUrl: "https://maps.google.com",
        },
        gallery: {
          tagline: "GALERI",
          title: "Galeri",
          subtitle: "Potret perjalanan kami, dari 2021 sampai hari ini.",
          videoUrl: "",
          images: [],
        },
        rsvp: {
          tagline: "KONFIRMASI HADIR",
          title: "Konfirmasi Hadir",
          subtitle: "Kabari kami agar persiapan berjalan lancar.",
          deadline: "Kabari kami agar persiapan berjalan lancar.",
          buttonText: "Kirim konfirmasi",
        },
        voiceNote: {
          tagline: "PESAN PERSONAL",
          title: "Pesan Personal",
          subtitle: "Rekam suara atau video singkat untuk kami, maksimal 10 detik.",
          desc: "Rekam suara atau video singkat untuk kami, maksimal 10 detik.",
        },
        closing: {
          title: "Kami yang berbahagia",
          message:
            "Merupakan kehormatan dan kebahagiaan bagi kami apabila Anda berkenan hadir dan memberikan doa restu. Terima kasih.",
          coupleName: "Fadli & Vina",
          familyCredit: "Keluarga H. Ahmad Syarif & Keluarga Budi Santoso",
        },
      };
    }
    if (isNavya) {
      return {
        cover: {
          tagline: "We're Getting Married",
          theWeddingOf: "We're Getting Married",
          coupleTitle: "Navya & Arien",
          weddingDate: "Sunday, 28 December 2025",
          eventDate: "Sunday, 28 December 2025",
          venue: "Ballroom Hotel Grand Dafam Q",
          inviteeBadge: "Kepada Yth.",
          inviteeName: "[Nama Tamu]",
          openButtonText: "Buka Undangan",
        },
        opening: {
          bismillah: "You’re invited to our wedding ceremony",
          salamTitle: "You’re invited to our wedding ceremony",
          inviteeName: "[Nama Tamu]",
          salamBody:
            "It is with deepest pride and greatest pleasure that we welcome you to the marriage of",
          coupleSign: "Navya & Arien",
        },
        story: {
          tagline: "GETTING STARTED",
          heading: "Getting Started",
          storyBertemu:
            "Lorem ipsum dolor sit amet, consectetur\nadipiscing elit. Donec suscipit vehicula\nmaximus.",
          storyDekat:
            "Every conversation turned into shared laughter,\nand every quiet moment brought our hearts\ncloser together.",
          storyMelamar:
            "With the blessing of our beloved families,\nwe promised to walk hand in hand into\nforever.",
        },
        couple: {
          tagline: "THE GROOM & BRIDE",
          title: "The Groom & Bride",
          brideFullName: "Navya Naveli",
          brideParents: "The Daughter Of\nMr. Luis & Mrs. Angel",
          brideImage: "/templates/navya/profil-navya.png",
          groomFullName: "Arien Saputra",
          groomParents: "The Son Of\nMr. Luis & Mrs. Angel",
          groomImage: "/templates/navya/profil-arien.png",
        },
        countdown: {
          tagline: "SAVE THE DATE",
          title: "Save The Date",
          targetDate: "2026-12-28T08:00",
          days: "30",
          hours: "19",
          minutes: "56",
          seconds: "21",
        },
        eventDetails: {
          tagline: "EVENT DETAILS",
          title: "Holy Matrimony & Reception",
          akadTitle: "Holy Matrimony",
          akadDate: "SUNDAY, 28 DECEMBER 2025",
          akadTime: "08.00 - 10.00 WITA",
          akadVenue: "Ballroom Hotel Grand Dafam Q",
          akadAddress: "Jln. Lorem ipsum is a placeh",
          resepsiTitle: "Reception",
          resepsiDate: "SUNDAY, 28 DECEMBER 2025",
          resepsiTime: "12.00 - 15.00 WITA",
          resepsiVenue: "Ballroom Hotel Grand Dafam Q",
          resepsiAddress: "Jln. Lorem ipsum is a placeh",
        },
        rundown: {
          tagline: "The flow of our special day",
          title: "Rundown",
          items: [
            { time: "07.30", title: "Guest Arrival", desc: "Welcome drinks and registration" },
            { time: "08.00", title: "Holy Matrimony", desc: "Ballroom Hotel Grand Dafam Q" },
            { time: "10.00", title: "Family Photo Session", desc: "With family and relatives" },
            { time: "12.00", title: "Reception Begins", desc: "Ballroom Hotel Grand Dafam Q" },
            { time: "13.00", title: "Lunch Together", desc: "A meal for all our guests" },
            { time: "15.00", title: "Closing", desc: "Prayers and thank you" },
          ],
        },
        location: {
          tagline: "Holy Matrimony and Reception are held at the same venue",
          title: "Location",
          venueName: "Ballroom Hotel Grand Dafam Q",
          address: "Jln. Lorem ipsum is a placeholder",
          mapsUrl: "https://maps.google.com",
        },
        gallery: {
          tagline: "Moments we cherish together",
          title: "Snapshot of Love",
          videoUrl: "",
          images: [],
        },
        rsvp: {
          tagline: "RSVP",
          title: "RSVP",
          deadline: "Kindly let us know if you can join us",
        },
        voiceNote: {
          tagline: "PERSONAL MESSAGE",
          title: "Personal Message",
          desc: "Record a short voice or video message for the couple (maximum 10 seconds).",
        },
        closing: {
          title: "With love and gratitude,",
          message:
            "It will be a joy for us if you are still willing to be present on this happy day. Thank you for all the words, prayers and attention given. See you on our special day!",
          coupleName: "Navya & Arien",
          contactPerson: "For more information: [Organizer contact]",
        },
      };
    }
    if (isRetro) {
      return {
        cover: {
          tagline: "— THE WEDDING OF —",
          theWeddingOf: "— THE WEDDING OF —",
          coupleTitle: "NARA & DIMAS",
          subtitle: "are getting married",
          weddingDate: "20 · 03 · '27",
          eventDate: "20 · 03 · '27",
          locationText: "Taman Bunga Cibodas, Cianjur",
          venue: "Taman Bunga Cibodas, Cianjur",
          guestLabel: "ADMIT :",
          inviteeBadge: "ADMIT :",
          guestPlaceholder: "Nama Tamu",
          inviteeName: "Nama Tamu",
          buttonText: "BUKA UNDANGAN  →",
          openButtonText: "BUKA UNDANGAN  →",
        },
        opening: {
          bismillah: "KAMU DIUNDANG",
          tagline: "KAMU DIUNDANG",
          salamTitle: "Hello, you!",
          title: "Hello, you!",
          salamBody:
            "Dengan penuh sukacita kami mengundang Bapak/Ibu/Saudara/i untuk menyaksikan satu bab baru dalam cerita kami.",
          message:
            "Dengan penuh sukacita kami mengundang Bapak/Ibu/Saudara/i untuk menyaksikan satu bab baru dalam cerita kami.",
        },
        couple: {
          tagline: "PEMERAN UTAMA",
          title: "Mempelai",
          brideFullName: "NARA AYU PRAMESTI",
          brideParents: "Putri kedua Bapak Hartono & Ibu Wulandari",
          groomFullName: "DIMAS ADI PRATAMA",
          groomParents: "Putra pertama Bapak Slamet Widodo & Ibu Sri Rahayu",
        },
        eventDetails: {
          tagline: "JADWAL TAYANG",
          title: "Rangkaian Acara",
          akadTitle: "AKAD NIKAH",
          akadDate: "SABTU, 20 MARET 2027",
          akadTime: "08.00 – 10.00 WIB",
          akadVenue: "Taman Bunga Cibodas",
          akadAddress: "Jl. Raya Cibodas No. 7, Cianjur",
          resepsiTitle: "RESEPSI",
          resepsiDate: "SABTU, 20 MARET 2027",
          resepsiTime: "11.00 – 14.00 WIB",
          resepsiVenue: "Taman Bunga Cibodas",
          resepsiAddress: "Jl. Raya Cibodas No. 7, Cianjur",
        },
        countdown: {
          tagline: "SEGERA TAYANG",
          title: "Menuju Hari H",
          targetDate: "2027-03-20T08:00",
          days: "151",
          hours: "20",
          minutes: "15",
          seconds: "39",
        },
        story: {
          tagline: "ALUR CERITA",
          heading: "Kisah Kami",
          storyBertemu:
            "Kami bertemu di bangku paling belakang bioskop kampus. Filmnya sudah lupa, tapi obrolan sepanjang pemutaran tidak pernah lupa.",
          storyDekat:
            "Dari bertukar kaset lagu favorit hingga berjalan sore menyusuri kota tua, setiap langkah terasa seperti adegan film yang tak ingin usai.",
          storyMelamar:
            "Di bawah lampu hangat kedai kopi langganan dan disaksikan kedua keluarga, kami sepakat menulis babak baru untuk selamanya.",
        },
        gallery: {
          tagline: "CUPLIKAN ADEGAN",
          title: "Galeri Foto",
          videoUrl: "",
          images: [],
        },
        rsvp: {
          tagline: "RESERVASI KURSI",
          title: "Konfirmasi Kehadiran",
          deadline: "Mohon konfirmasi sebelum 10 Maret 2027",
        },
        wishes: {
          tagline: "KOTAK SURAT",
          title: "Ucapan & Doa",
        },
        gift: {
          tagline: "KADO",
          title: "Kirim Hadiah",
          introText:
            "Kehadiran Anda sudah cukup. Bila ingin berbagi kebahagiaan, dapat melalui rekening berikut.",
          bankName: "BCA",
          accountHolder: "Dimas Adi Pratama",
          accountNumber: "1234 5678 90",
          bank1Name: "BCA",
          bank1Holder: "Dimas Adi Pratama",
          bank1Account: "1234 5678 90",
        },
        closing: {
          title: "Terima Kasih",
          message:
            "Merupakan kehormatan bagi kami apabila Anda berkenan hadir dan memberikan doa restu.",
          coupleName: "NARA & DIMAS",
        },
      };
    }
    if (isRusticGarden) {
      return {
        cover: {
          tagline: "THE WEDDING OF",
          theWeddingOf: "THE WEDDING OF",
          coupleTitle: "Putri & Dimas",
          weddingDate: "Sabtu, 20 Maret 2027",
          eventDate: "Sabtu, 20 Maret 2027",
          locationText: "Rumah Kebun · Bogor",
          venue: "Rumah Kebun · Bogor",
          guestLabel: "Kepada Yth. Bapak/Ibu/Saudara/i",
          inviteeBadge: "Kepada Yth. Bapak/Ibu/Saudara/i",
          guestPlaceholder: "Nama Tamu",
          inviteeName: "Nama Tamu",
          buttonText: "Buka Undangan",
          openButtonText: "Buka Undangan",
        },
        opening: {
          bismillah: "DENGAN HORMAT",
          salamTitle: "Assalamu'alaikum Warahmatullahi Wabarakatuh",
          salamBody:
            "Dengan memohon rahmat dan ridha Allah SWT, kami mengundang Bapak/Ibu/Saudara/i untuk hadir dan memberikan doa restu pada acara pernikahan kami.",
          inviteeBadge: "Kepada Yth. Bapak/Ibu/Saudara/i",
          inviteeName: "Nama Tamu",
          inviteeNote: "di tempat",
        },
        couple: {
          tagline: "MEMPELAI",
          title: "Pernikahan Nara & Dimas",
          introText:
            "Dan di antara tanda-tanda (kebesaran)-Nya ialah Dia menciptakan pasangan-pasangan untukmu dari jenismu sendiri, agar kamu cenderung dan merasa tenteram kepadanya.",
          verseSource: "QS. Ar-Rum: 21",
          badge1: "Acara di Kebun Terbuka",
          badge2: "Dresscode: Earth Tone",
          brideShortName: "Putri",
          brideFullName: "Nara Ayu Pramesti",
          brideParents: "Putri kedua Bapak Hartono & Ibu Wulandari",
          brideImage: "/templates/rustic-garden/foto-putri.png",
          groomShortName: "Dimas",
          groomFullName: "Dimas Adi Pratama",
          groomParents: "Putra pertama Bapak Slamet Widodo & Ibu Sri Rahayu",
          groomImage: "/templates/rustic-garden/foto-dimas.png",
        },
        countdown: {
          tagline: "MENUJU HARI BAHAGIA",
          title: "Hitung Mundur",
          targetDate: "2027-03-20T08:00",
          days: "151",
          hours: "20",
          minutes: "15",
          seconds: "39",
        },
        eventDetails: {
          tagline: "RANGKAIAN ACARA",
          title: "Rangkaian Acara",
          akadTitle: "Akad Nikah",
          akadDate: "Sabtu, 20 Maret 2027",
          akadTime: "08.00 – 10.00 WIB",
          akadVenue: "Rumah Kebun Bogor",
          akadAddress: "Jl. Kebun Raya No. 12, Bogor",
          resepsiTitle: "Resepsi",
          resepsiDate: "Sabtu, 20 Maret 2027",
          resepsiTime: "11.00 – 14.00 WIB",
          resepsiVenue: "Rumah Kebun Bogor",
          resepsiAddress: "Jl. Kebun Raya No. 12, Bogor",
        },
        rundown: {
          tagline: "RUNDOWN",
          title: "Susunan Acara",
          items: [
            { time: "07.30", title: "Registrasi Tamu", desc: "Penyambutan & buku tamu" },
            { time: "08.00", title: "Akad Nikah", desc: "Prosesi ijab kabul" },
            { time: "10.00", title: "Sesi Foto Keluarga", desc: "Foto bersama keluarga inti" },
            { time: "11.00", title: "Resepsi Dibuka", desc: "Ramah tamah di taman" },
            { time: "12.00", title: "Jamuan Makan Siang", desc: "Hidangan kebun & musik akustik" },
            { time: "14.00", title: "Penutup", desc: "Doa & ucapan terima kasih" },
          ],
        },
        location: {
          tagline: "LOKASI ACARA",
          title: "Lokasi Acara",
          venueName: "Rumah Kebun Bogor",
          address: "Jl. Kebun Raya No. 12, Kota Bogor, Jawa Barat",
          mapsUrl: "https://maps.google.com",
        },
        gallery: {
          tagline: "GALERI",
          title: "Galeri Momen",
          subtitle: "Potret perjalanan menuju hari bahagia",
          videoUrl: "",
          images: [],
        },
        rsvp: {
          tagline: "KONFIRMASI",
          title: "Konfirmasi Kehadiran",
          deadline: "Mohon konfirmasi sebelum 10 Maret 2027",
          submitButtonText: "Kirim Konfirmasi",
        },
        voiceNote: {
          tagline: "FITUR TAMBAHAN",
          title: "Pesan Personal",
          desc: "Tinggalkan ucapan dalam rekaman suara atau video singkat, maksimal 10 detik.",
          submitButtonText: "Kirim Bersama RSVP",
        },
        closing: {
          title: "Terima Kasih",
          message:
            "Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu.",
          salamClosing: "Wassalamu'alaikum Warahmatullahi Wabarakatuh",
          coupleName: "Putri & Dimas",
          dresscode: "Dresscode: Earth Tone / Linen",
          eventNotes: "Acara berlangsung di area taman terbuka (outdoor).",
          contactPerson: "Kontak keluarga: 0812-3456-7890",
        },
      };
    }
    if (isEnvelopeBurgundy) {
      return {
        cover: {
          tagline: "The Wedding of",
          theWeddingOf: "The Wedding of",
          coupleTitle: "Elyana & Syahril",
          weddingDate: "Kamis, 31 Desember 2026",
          eventDate: "Kamis, 31 Desember 2026",
          locationText: "Kediaman Mempelai Wanita, Jepara",
          venue: "Kediaman Mempelai Wanita, Jepara",
          guestLabel: "Kepada Yth:",
          inviteeBadge: "Kepada Yth:",
          guestPlaceholder: "Tamu Undangan",
          inviteeName: "Tamu Undangan",
          inviteMessage:
            "Tanpa mengurangi rasa hormat, kami mengundang Anda untuk hadir di acara pernikahan kami.",
          buttonText: "Buka Undangan",
          openButtonText: "Buka Undangan",
          heroImage: "/templates/envelope-burgundy/couple-photo.png",
        },
        opening: {
          title: "Assalamualaikum Wr. Wb.",
          salamTitle: "Assalamualaikum Wr. Wb.",
          inviteeName: "[Nama Tamu]",
          verse:
            "Dengan memohon rahmat dan ridho Allah Subhanahu Wa Ta’ala, kami mengundang Bapak/Ibu/Saudara/i untuk menghadiri resepsi pernikahan kami.",
          salamBody:
            "Dengan memohon rahmat dan ridho Allah Subhanahu Wa Ta’ala, kami mengundang Bapak/Ibu/Saudara/i untuk menghadiri resepsi pernikahan kami.",
        },
        couple: {
          title: "The Wedding of",
          coupleHeadline: "Elyana & Syahril",
          dateSubtitle: "Kamis, 31 Desember 2026",
          introText:
            "“Dan di antara tanda-tanda (kebesaran)-Nya adalah Dia menciptakan pasangan-pasangan untukmu dari jenismu sendiri, agar kamu cenderung dan merasa tenteram kepadanya.”",
          verseSource: "( Ar-Rum ayat 21 )",
          brideShortName: "Elyana",
          brideFullName: "Elyana Azkiya Nur",
          brideParents: "Putri dari\nBapak Nasrudin Hatta & Ibu Elma Muna",
          brideInstagram: "@elyana",
          brideImage: "/templates/envelope-burgundy/foto-elyana.png",
          groomShortName: "Syahril",
          groomFullName: "Syahril Rendra Backhtiar",
          groomParents: "Putra dari\nBapak Sufian Jadin & Ibu Elmira Ghendis",
          groomInstagram: "@syahril",
          groomImage: "/templates/envelope-burgundy/foto-syahril.png",
        },
        eventDetails: {
          title: "Save The Date",
          saveTheDateLabel: "Kamis, 31 Desember 2026",
          countDays: "60",
          countHours: "03",
          countMinutes: "35",
          countSeconds: "27",
          akadTitle: "Akad Nikah",
          akadDate: "Kamis, 31 Desember 2026",
          akadTime: "Pukul 09:00 - 10.00 WIB",
          akadVenue: "Kediaman Mempelai Wanita",
          akadAddress: "Gg. Arjuna. Ngeling, Kec. Pecangaan, Kab. Jepara",
          resepsiTitle: "Resepsi",
          resepsiDate: "Kamis, 31 Desember 2026",
          resepsiTime: "Pukul 10:00 WIB - Selesai",
          resepsiVenue: "Kediaman Mempelai Wanita",
          resepsiAddress: "Gg. Arjuna. Ngeling, Kec. Pecangaan, Kab. Jepara",
          ngunduhTitle: "Ngunduh Mantu",
          ngunduhDate: "Jumat, 1 Januari 2027",
          ngunduhTime: "Pukul 15:00 WIB - Selesai",
          ngunduhVenue: "Kediaman Mempelai Pria",
          ngunduhAddress: "Jl. Raden Wijaya, Kedung Solo, Kec. Porong, Kab. Sidoarjo",
        },
        rundown: {
          title: "Rundown Acara",
          tagline: "Susunan kegiatan di hari bahagia kami",
          items: [
            { time: "08.30", title: "Registrasi tamu", desc: "Penyambutan dan pengisian buku tamu" },
            { time: "09.00", title: "Akad Nikah", desc: "Kediaman Mempelai Wanita" },
            { time: "10.00", title: "Resepsi dimulai", desc: "Ramah tamah bersama keluarga" },
            { time: "12.00", title: "Santap bersama", desc: "Hidangan untuk seluruh tamu" },
            { time: "13.30", title: "Penutup", desc: "Doa dan ucapan terima kasih" },
          ],
        },
        location: {
          title: "Lokasi Acara",
          venueName: "Kediaman Mempelai Wanita",
          address: "Gg. Arjuna. Ngeling, Kec. Pecangaan, Kab. Jepara",
          venue2Name: "Kediaman Mempelai Pria",
          address2: "Jl. Raden Wijaya, Kedung Solo, Kec. Porong, Kab. Sidoarjo",
          tagline: "AKAD NIKAH & RESEPSI",
        },
        gallery: {
          title: "Gallery",
          subtitle: "Momen kebersamaan kami",
        },
        rsvp: {
          title: "RSVP",
          subtitle: "Mohon konfirmasi kehadiran Anda",
          submitButtonText: "Kirim",
        },
        voiceNote: {
          title: "Pesan Pribadi",
          subtitle: "Rekam pesan suara atau video singkat untuk kedua mempelai (maksimal 10 detik).",
          submitButtonText: "Kirim Bersama RSVP",
        },
        closing: {
          title: "Terima Kasih",
          message:
            "Suatu kebahagiaan dan kehormatan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu.",
          salamClosing: "Wassalamualaikum Wr. Wb.",
          coupleName: "Elyana & Syahril",
          familyCredit: "Kami yang berbahagia, Keluarga Besar Mempelai",
          contactInfo: "Informasi lebih lanjut: [Kontak penyelenggara]",
        },
      };
    }
    if (isSoftPastelFloral) {
      return {
        cover: {
          tagline: "THE WEDDING OF",
          theWeddingOf: "THE WEDDING OF",
          coupleTitle: "Nara & Dimas",
          weddingDate: "Sabtu, 20 Maret 2027",
          eventDate: "Sabtu, 20 Maret 2027",
          locationText: "Taman Bunga Cibodas, Cianjur",
          venue: "Taman Bunga Cibodas, Cianjur",
          guestLabel: "Kepada Yth. Bapak/Ibu/Saudara/i",
          inviteeBadge: "Kepada Yth. Bapak/Ibu/Saudara/i",
          guestPlaceholder: "Nama Tamu",
          inviteeName: "Nama Tamu",
          buttonText: "Buka Undangan",
          openButtonText: "Buka Undangan",
          heroImage: "",
        },
        opening: {
          title: "Kami Mengundang",
          salamTitle: "Kami Mengundang",
          message:
            "Dengan memohon rahmat dan ridho Tuhan Yang Maha Esa, kami mengundang Bapak/Ibu/Saudara/i untuk hadir dan memberikan doa restu pada hari bahagia kami.",
          salamBody:
            "Dengan memohon rahmat dan ridho Tuhan Yang Maha Esa, kami mengundang Bapak/Ibu/Saudara/i untuk hadir dan memberikan doa restu pada hari bahagia kami.",
        },
        couple: {
          tagline: "Mempelai",
          title: "Mempelai",
          sectionTitle: "Mempelai",
          brideNick: "Nara",
          brideTitle: "Nara",
          brideName: "NARA AYU PRAMESTI",
          brideFullName: "NARA AYU PRAMESTI",
          brideParents: "Putri kedua Bapak Hartono\n& Ibu Wulandari",
          brideImage: "",
          groomNick: "Dimas",
          groomTitle: "Dimas",
          groomName: "DIMAS ADI PRATAMA",
          groomFullName: "DIMAS ADI PRATAMA",
          groomParents: "Putra pertama Bapak Slamet Widodo\n& Ibu Sri Rahayu",
          groomImage: "",
        },
        story: {
          tagline: "Kisah Kami",
          title: "Kisah Kami",
          heading: "Kisah Kami",
          story1Text:
            "Kami bertemu di sebuah kelas melukis cat air di akhir pekan. Dari goresan warna yang saling bertumpuk, tumbuhlah cerita yang kini kami bawa ke pelaminan.",
          storyBertemu:
            "Kami bertemu di sebuah kelas melukis cat air di akhir pekan. Dari goresan warna yang saling bertumpuk, tumbuhlah cerita yang kini kami bawa ke pelaminan.",
          storyDekat:
            "Dari obrolan sore ditemani teh hangat hingga berbagi mimpi masa depan, langkah kami semakin seirama dan saling menguatkan satu sama lain.",
          storyMelamar:
            "Di bawah langit senja dan disaksikan keluarga tercinta, janji suci pun terucap untuk melangkah bersama menuju ikatan pernikahan.",
        },
        eventDetails: {
          tagline: "Rangkaian Acara",
          title: "Rangkaian Acara",
          akadTitle: "Akad Nikah",
          akadDate: "Sabtu, 20 Maret 2027",
          akadTime: "08.00 – 10.00 WIB",
          akadVenue: "Taman Bunga Cibodas",
          akadAddress: "Jl. Raya Cibodas No. 7, Cianjur",
          resepsiTitle: "Resepsi",
          resepsiDate: "Sabtu, 20 Maret 2027",
          resepsiTime: "11.00 – 14.00 WIB",
          resepsiVenue: "Taman Bunga Cibodas",
          resepsiAddress: "Jl. Raya Cibodas No. 7, Cianjur",
        },
        countdown: {
          tagline: "Menuju Hari Bahagia",
          title: "Menuju Hari Bahagia",
          targetDate: "2027-03-20T08:00",
          days: "151",
          hours: "20",
          minutes: "15",
          seconds: "39",
        },
        gallery: {
          tagline: "Galeri",
          title: "Galeri",
          videoUrl: "",
          images: [],
        },
        rsvp: {
          tagline: "Konfirmasi Kehadiran",
          title: "Konfirmasi Kehadiran",
          subtitle: "Mohon konfirmasi sebelum 10 Maret 2027",
          deadline: "Mohon konfirmasi sebelum 10 Maret 2027",
          buttonText: "Kirim Konfirmasi",
        },
        wishes: {
          tagline: "Ucapan & Doa",
          title: "Ucapan & Doa",
          buttonText: "Kirim Ucapan",
        },
        gift: {
          tagline: "Kirim Hadiah",
          title: "Kirim Hadiah",
          subtitle:
            "Kehadiran Bapak/Ibu/Saudara/i sudah menjadi hadiah terindah. Bila berkenan berbagi kebahagiaan, dapat melalui:",
          introText:
            "Kehadiran Bapak/Ibu/Saudara/i sudah menjadi hadiah terindah. Bila berkenan berbagi kebahagiaan, dapat melalui:",
          bankName: "BCA",
          accountHolder: "Dimas Adi Pratama",
          accountNumber: "1234 5678 90",
          bank1Name: "BCA",
          bank1Holder: "Dimas Adi Pratama",
          bank1Account: "1234 5678 90",
        },
        closing: {
          title: "Terima Kasih",
          message:
            "Merupakan kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu.",
          coupleName: "Nara & Dimas",
        },
      };
    }
    if (isLavicia) {
      return {
        cover: {
          theWeddingOf: "THE WEDDING OF",
          coupleTitle: "Nadine & Dimas",
          eventDate: "December 31st, 2024",
          venue: "Ballroom Hotel Grand Dafam Q",
          inviteeBadge: "Kepada Yth.",
          inviteeName: "[Nama Tamu]",
          openButtonText: "Buka Undangan",
          bismillah: "Assalamu’alaikum Warahmatullahi Wabarakatuh",
          heroImage: "/templates/lavicia/cover-couple.jpg",
        },
        opening: {
          bismillah: "Dear, [Nama Tamu]",
          salamTitle: "Assalamu’alaikum Warahmatullahi Wabarakatuh",
          salamBody:
            "By the grace and blessing of Allah SWT, we warmly invite you to attend and share in the joyous celebration of our wedding.",
          inviteeBadge: "Dear,",
          inviteeName: "[Nama Tamu]",
          inviteeNote: "",
        },
        couple: {
          tagline: "THE WEDDING OF",
          title: "The Wedding Of",
          introText:
            "With the blessing of Allah SWT and the prayers of our beloved parents, we joyfully unite in marriage:",
          brideTitle: "THE BRIDE",
          brideFullName: "Nadine Aurellia",
          brideParents: "Putri Pertama dari\nBapak Mempelai & Ibu Mempelai",
          brideInstagram: "@instagram",
          brideImage: "/templates/lavicia/profile-nadine.png",
          groomTitle: "THE GROOM",
          groomFullName: "Dimas Anggara",
          groomParents: "Putra Pertama dari\nBapak Mempelai & Ibu Mempelai",
          groomInstagram: "@instagram",
          groomImage: "/templates/lavicia/profile-dimas.png",
        },
        eventDetails: {
          tagline: "SAVE THE DATE",
          title: "Save The Date",
          saveTheDateLabel: "December 31st, 2025",
          countDays: "30",
          countHours: "19",
          countMinutes: "56",
          countSeconds: "21",
          akadTitle: "Akad Nikah",
          akadDate: "Sabtu, 30 Desember 2024",
          akadTime: "09.00 - 12.00",
          akadVenue: "Ballroom Hotel Grand Dafam Q",
          akadAddress: "Jln. Gatot Subroto",
          resepsiTitle: "Resepsi",
          resepsiDate: "Sabtu, 30 Desember 2024",
          resepsiTime: "09.00 - 12.00",
          resepsiVenue: "Ballroom Hotel Grand Dafam Q",
          resepsiAddress: "Jln. Gatot Subroto",
        },
        rundown: {
          tagline: "The flow of our special day",
          title: "Rundown",
          items: [
            { time: "08.30", title: "Guest Arrival", desc: "Welcome drink & registration" },
            { time: "09.00", title: "Akad Nikah", desc: "Sacred marriage ceremony" },
            { time: "10.30", title: "Family Photo Session", desc: "Blessings & group portraits" },
            { time: "11.00", title: "Reception Begins", desc: "Grand entrance & luncheon" },
            { time: "12.00", title: "Closing", desc: "Farewell & thank you" },
          ],
        },
        location: {
          tagline: "Akad Nikah and Resepsi are held at the same venue",
          title: "Location",
          venueName: "Ballroom Hotel Grand Dafam Q",
          address: "Jln. Gatot Subroto",
          mapsUrl: "https://maps.google.com",
        },
        gallery: {
          tagline: "PORTRAITS OF US",
          title: "Portraits of Us",
          videoUrl: "",
          images: [],
        },
        rsvp: {
          tagline: "RSVP",
          title: "RSVP",
          deadline: "Kindly confirm your attendance",
        },
        voiceNote: {
          tagline: "PERSONAL MESSAGE",
          title: "Personal Message",
          desc: "Send a short voice or video note (max 10s) to share your warm wishes for the bride & groom",
        },
        closing: {
          title: "Thank You",
          message: "Wassalamu’alaikum Warahmatullahi Wabarakatuh",
          coupleName: "Nadine & Dimas",
          contactPerson: "For more information: [Organizer contact]",
        },
      };
    }
    if (isRoyalGold) {
      return {
        cover: {
          theWeddingOf: "THE WEDDING OF",
          coupleTitle: "Nara & Dimas",
          eventDate: "SABTU, 20 MARET 2027",
          venue: "Grand Ballroom, Jakarta",
          inviteeBadge: "Kepada Yth.",
          inviteeName: "Bapak / Ibu / Saudara/i",
          openButtonText: "BUKA UNDANGAN",
          bismillah: "DENGAN HORMAT",
          heroImage: "",
        },
        opening: {
          tagline: "DENGAN HORMAT",
          bismillah: "DENGAN HORMAT",
          salamTitle: "Kami Mengundang",
          salamBody:
            "Dengan memohon rahmat dan ridho Tuhan Yang Maha Esa, kami bermaksud mengundang Bapak/Ibu/Saudara/i untuk menghadiri acara pernikahan kami.",
          inviteeBadge: "Kepada Yth.",
          inviteeName: "Bapak / Ibu / Saudara/i",
          inviteeNote: "di tempat",
        },
        couple: {
          tagline: "MEMPELAI",
          title: "MEMPELAI",
          introText: "",
          brideTitle: "Nara",
          brideFullName: "NARA AYU PRAMESTI",
          brideParents: "Putri kedua Bapak Hartono & Ibu Wulandari",
          brideInstagram: "",
          brideImage: "",
          groomTitle: "Dimas",
          groomFullName: "DIMAS ADI PRATAMA",
          groomParents: "Putra pertama Bapak Slamet Widodo & Ibu Sri Rahayu",
          groomInstagram: "",
          groomImage: "",
        },
        story: {
          tagline: "KISAH KAMI",
          heading: "KISAH KAMI",
          storyBertemu:
            "Pertemuan sederhana di sebuah acara kerja berubah menjadi obrolan panjang yang hangat.",
          storyDekat:
            "Banyak cerita, tawa, dan doa yang dibagi hingga kami yakin untuk melangkah bersama.",
          storyMelamar:
            "Di hadapan kedua keluarga, kami mengikat janji untuk menyatukan langkah menuju pernikahan.",
        },
        eventDetails: {
          tagline: "RANGKAIAN ACARA",
          title: "RANGKAIAN ACARA",
          akadTitle: "Akad Nikah",
          akadDate: "SABTU, 20 MARET 2027",
          akadTime: "08.00 – 10.00 WIB",
          akadVenue: "Grand Ballroom",
          akadAddress: "Jl. Jenderal Sudirman No. 1, Jakarta",
          resepsiTitle: "Resepsi",
          resepsiDate: "SABTU, 20 MARET 2027",
          resepsiTime: "11.00 – 14.00 WIB",
          resepsiVenue: "Grand Ballroom",
          resepsiAddress: "Jl. Jenderal Sudirman No. 1, Jakarta",
        },
        countdown: {
          tagline: "MENUJU HARI BAHAGIA",
          title: "MENUJU HARI BAHAGIA",
          targetDate: "2027-03-20T08:00",
          days: "151",
          hours: "20",
          minutes: "15",
          seconds: "39",
        },
        gallery: {
          tagline: "GALERI",
          title: "GALERI",
          videoUrl: "",
          images: [],
        },
        rsvp: {
          tagline: "KONFIRMASI KEHADIRAN",
          title: "KONFIRMASI KEHADIRAN",
          deadline: "Mohon konfirmasi sebelum 10 Maret 2027",
        },
        wishes: {
          tagline: "UCAPAN & DOA",
          title: "UCAPAN & DOA",
          introText: "Tulis ucapan dan doa...",
        },
        gift: {
          tagline: "KIRIM HADIAH",
          title: "KIRIM HADIAH",
          introText:
            "Doa restu Anda adalah hadiah terindah. Namun bila ingin mengirimkan tanda kasih:",
          bankName: "BCA",
          accountHolder: "Dimas Adi Pratama",
          accountNumber: "1234 5678 90",
          bank1Name: "BCA",
          bank1Holder: "Dimas Adi Pratama",
          bank1Account: "1234 5678 90",
        },
        closing: {
          title: "Terima Kasih",
          message:
            "Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu.",
          coupleName: "Nara & Dimas",
        },
      };
    }
    if (isJavanese) {
      return {
        cover: {
          theWeddingOf: "THE WEDDING OF",
          coupleTitle: "Nara & Dimas",
          eventDate: "SABTU, 20 MARET 2027",
          venue: "Masjid Al-Ikhlas · Bandung",
          inviteeBadge: "Kepada Yth. Bapak/Ibu/Saudara/i",
          inviteeName: "Nama Tamu",
          openButtonText: "BUKA UNDANGAN",
          bismillah: "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ",
          heroImage: "",
          patternWashImage: "/templates/javanesse-elegant/pattern-wash.png",
          skylineImage: "/templates/javanesse-elegant/skyline.png",
        },
        opening: {
          bismillah: "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ",
          salamTitle: "Assalamu'alaikum Warahmatullahi Wabarakatuh",
          salamBody:
            "Dengan memohon rahmat dan ridha Allah SWT, kami mengundang Bapak/Ibu/Saudara/i untuk hadir dan memberikan doa restu pada pernikahan kami.",
          inviteeBadge: "Kepada Yth. Bapak/Ibu/Saudara/i",
          inviteeName: "Nama Tamu",
          inviteeNote: "di tempat",
        },
        about: {
          tagline: "TENTANG ACARA",
          title: "Pernikahan Nara & Dimas",
          quote:
            "Dan di antara tanda-tanda (kebesaran)-Nya ialah Dia menciptakan pasangan-pasangan untukmu dari jenismu sendiri, agar kamu cenderung dan merasa tenteram kepadanya, dan Dia menjadikan di antara kamu rasa kasih dan sayang.",
          quoteSource: "QS. Ar-Rum: 21",
          badge1: "Akad di masjid",
          badge2: "Dresscode: Sage & Ivory",
        },
        couple: {
          tagline: "MEMPELAI",
          title: "Kedua Mempelai",
          introText: "",
          brideTitle: "THE BRIDE",
          brideFullName: "Nara Ayu Pramesti",
          brideParents: "Putri kedua Bapak Hartono\n& Ibu Wulandari",
          brideInstagram: "",
          brideImage: "",
          groomTitle: "THE GROOM",
          groomFullName: "Dimas Adi Pratama",
          groomParents: "Putra pertama Bapak Slamet Widodo\n& Ibu Sri Rahayu",
          groomInstagram: "",
          groomImage: "",
        },
        story: {
          tagline: "PERJALANAN KAMI",
          heading: "Kisah Kami",
          storyBertemu:
            "Kami dipertemukan dalam sebuah kajian di kampus. Dari obrolan sederhana, tumbuh rasa saling percaya hingga kami memantapkan niat untuk menyempurnakan separuh agama.",
          storyDekat:
            "Seiring berjalannya waktu dan restu kedua keluarga, kedekatan kami semakin bertumbuh dalam komitmen untuk saling melengkapi dan membimbing menuju ridha-Nya.",
          storyMelamar:
            "Dengan memohon doa restu orang tua dan bimbingan Allah SWT, niat suci kami diikat dalam prosesi lamaran hangat yang menjadi awal langkah menuju pelaminan.",
          quoteText:
            "Dan di antara tanda-tanda (kebesaran)-Nya ialah Dia menciptakan pasangan-pasangan untukmu dari jenismu sendiri, agar kamu cenderung dan merasa tenteram kepadanya, dan Dia menjadikan di antara kamu rasa kasih dan sayang.",
          quoteSource: "QS. Ar-Rum: 21",
        },
        eventDetails: {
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
        countdown: {
          tagline: "MENUJU HARI BAHAGIA",
          title: "Hitung Mundur",
          targetDate: "2027-03-20T08:00",
          days: "151",
          hours: "20",
          minutes: "15",
          seconds: "39",
        },
        rundown: {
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
        location: {
          tagline: "LOKASI ACARA",
          title: "Peta Lokasi",
          venueName: "Masjid Al-Ikhlas",
          address: "Jl. Cendana No. 5, Bandung 40111",
          mapsUrl: "https://maps.google.com",
        },
        gallery: {
          tagline: "GALERI",
          title: "Momen Kami",
          videoUrl: "",
          images: [],
        },
        rsvp: {
          tagline: "KONFIRMASI",
          title: "Konfirmasi Kehadiran",
          deadline: "Mohon konfirmasi sebelum 10 Maret 2027",
        },
        voiceNote: {
          tagline: "FITUR TAMBAHAN",
          title: "Pesan Personal",
          desc: "Tinggalkan ucapan dalam rekaman suara atau video singkat, maksimal 10 detik.",
        },
        wishes: {
          tagline: "BUKU TAMU",
          title: "Ucapan & Doa",
          introText: "Tuliskan doa dan ucapan terbaik Anda untuk kedua mempelai.",
        },
        gift: {
          tagline: "INFORMASI TAMBAHAN",
          title: "Kirim Hadiah",
          introText:
            "Kehadiran dan doa Bapak/Ibu/Saudara/i sudah menjadi hadiah terindah. Bila berkenan berbagi kebahagiaan, dapat melalui:",
          bankName: "BCA",
          accountHolder: "Dimas Adi Pratama",
          accountNumber: "1234 5678 90",
          bank1Name: "BCA",
          bank1Holder: "Dimas Adi Pratama",
          bank1Account: "1234 5678 90",
        },
        closing: {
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
    }
    if (isEmerald) {
      return {
        cover: {
          theWeddingOf: "THE WEDDING OF",
          groomName: "ANGGA",
          brideName: "SHENINA",
          eventDate: "SABTU · 12 DESEMBER 2026",
          inviteeBadge: "Kepada Yth. Bapak/Ibu/Saudara/i",
          inviteeName: "Nama Tamu",
          heroImage: "/templates/emerald-gold-basic/thumbnail.png",
        },
        opening: {
          bismillah: "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ",
          quoteTitle: "BISMILLAHIRRAHMANIRRAHIM",
          quoteMessage:
            "Dan di antara tanda-tanda kebesaran-Nya ialah Dia menciptakan pasangan-pasangan untukmu dari jenismu sendiri, agar kamu merasa tenteram kepadanya.",
          surahCitation: "QS. AR-RUM : 21",
        },
        brideGroom: {
          sectionTitle: "MEMPELAI",
          heading: "Dua Hati, Satu Cerita",
          brideSubtitle: "THE BRIDE",
          brideName: "Shenina Syawalita Cinnamon",
          brideBio: "Putri dari Bpk. Nama & Ibu Nama",
          brideImage: "",
          groomSubtitle: "THE GROOM",
          groomName: "Angga Aldi Yunanda",
          groomBio: "Putra dari Bpk. Nama & Ibu Nama",
          groomImage: "",
        },
        eventDetails: {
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
        location: {
          sectionTitle: "LOKASI ACARA",
          heading: "Peta Lokasi",
          venueName: "Masjid Al-Ikhlasiah",
          venueAddress: "Jl. Contoh No. 7, Kota Bogor, Jawa Barat",
          buttonText: "LIHAT LOKASI",
          mapUrl: "https://maps.google.com",
        },
        countdown: {
          countdownTitle: "COUNTDOWN HARI BAHAGIA",
          targetDate: "2026-12-12T08:00:00+07:00",
        },
        rsvp: {
          sectionTitle: "RSVP",
          heading: "Konfirmasi Kehadiran",
          subtitle: "Mohon kabari kami kehadiran Anda melalui formulir berikut.",
          submitButtonText: "KIRIM KONFIRMASI",
        },
        wishes: {
          sectionTitle: "DOA & UCAPAN",
          heading: "Doa dan Ucapan",
          subtitle: "Tuliskan doa dan ucapan terbaik Anda untuk kedua mempelai.",
          buttonText: "KIRIM UCAPAN",
        },
        digitalGift: {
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
        closing: {
          heading: "Terima Kasih",
          message:
            "Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu.",
          monogram: "A & S",
          coupleNames: "ANGGA & SHENINA",
          eventDate: "",
        },
        voiceNote: undefined,
      };
    }

    if (isBali) {
      return {
        cover: {
          tagline: "OM SWASTIASTU",
          theWeddingOf: "THE WEDDING OF",
          coupleTitle: "Chyntia & Rian",
          eventDate: "MINGGU · 22 NOVEMBER 2026",
          locationShort: "The Kayana Sunset Garden, Badung, Bali",
          inviteeName: "Tamu Undangan",
          heroImage: "/templates/wedding/couple-main.jpg",
        },
        opening: {
          quoteTitle: "Om Swastiastu",
          quoteMessage:
            "Atas asung kerta wara nugraha Ida Sang Hyang Widhi Wasa, kami mengundang Bapak/Ibu/Saudara/i untuk hadir dan memberikan doa restu pada hari pernikahan kami.",
          gapuraImage: "/templates/bali-tropical/gapura-full.png",
        },
        brideGroom: {
          brideName: "Ni Putu Chyntia Dewi, S.Ked",
          brideBio: "Putri pertama dari Bapak I Wayan Suartana & Ibu Ni Ketut Murniati",
          groomName: "I Made Rian Arisatya, S.T",
          groomBio: "Putra pertama dari Bapak I Made Hendra & Ibu Ni Luh Sukerti",
        },
        eventDetails: {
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
        countdown: {
          countdownTitle: "COUNTDOWN HARI BAHAGIA",
          targetDate: "2026-11-22T09:00:00+08:00",
        },
        story: {
          storyTitle: "KISAH KAMI",
          storyMessage:
            "Kami bertemu pada sebuah momen sederhana. Dari obrolan ringan, tumbuhlah rasa yang kini kami bawa ke pelaminan dalam ikatan suci Dharma.",
        },
        gallery: {
          galleryTitle: "GALERI",
          gallerySubtitle: "Potret kebersamaan dan momen sakral kami berdua.",
        },
        rsvp: {
          rsvpTitle: "KONFIRMASI KEHADIRAN",
          rsvpDeadline: "Mohon konfirmasi kehadiran sebelum 15 November 2026",
          submitButtonText: "KIRIM KONFIRMASI",
        },
        voiceNote: {
          voiceTitle: "PESAN PRIBADI",
          voiceSubtitle: "Rekam pesan suara atau video singkat untuk kedua mempelai (maks. 10 detik)",
          submitButtonText: "KIRIM BERSAMA RSVP",
        },
        wishes: {
          wishesTitle: "UCAPAN & DOA",
          submitButtonText: "KIRIM UCAPAN",
        },
        digitalGift: {
          giftTitle: "KIRIM HADIAH",
          giftSubtitle:
            "Kehadiran Bapak/Ibu/Saudara/i sudah menjadi hadiah terindah. Bila berkenan berbagi kebahagiaan, dapat melalui:",
          bankName: "[NAMA BANK]",
          accountNumber: "[NOMOR REKENING]",
          accountHolder: "Pramarta Chyntia Andita",
          buttonText: "SALIN NOMOR REKENING",
        },
        closing: {
          closingTitle: "Suksma",
          closingSubtitle: "TERIMA KASIH",
          closingMessage:
            "Merupakan kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu.",
          coupleNames: "Chyntia & Rian",
          mantra: "OM SHANTI, SHANTI, SHANTI, OM",
        },
      };
    }

    return {
      cover: {
        monogram: "M / L",
        coupleNames: "MOGRAN & LAURA",
        inviteeName: "Caine",
        subtitle: "We would be delighted to have you with us as we celebrate the beginning of our forever.",
        date: "20 Januari 2027",
      },
      opening: {
        quoteTitle: "Two Hearts, One Journey",
        quoteMessage: "With joyful hearts, we invite you to witness and celebrate the beginning of our new chapter together.",
        coupleSign: "MOGRAN & LAURA",
      },
      brideGroom: {
        groomName: "Mogran Arisatya, S.T",
        groomParents: "Putra pertama dari Bapak Hendra & Ibu Sukerti",
        brideName: "Laura Chyntia, S.Ked",
        brideParents: "Putri pertama dari Bapak Suartana & Ibu Murniati",
      },
      eventDetails: {
        eventName: "Akad dan resepsi",
        eventDate: "20 Januari 2027",
        eventTime: "10.00 - 13.00 WITA",
        eventLocation: "Jl Pererenan, Canggu",
      },
      countdown: {
        countdownTitle: "Menuju Hari Bahagia",
        targetDate: "2027-01-20T10:00:00",
      },
      story: {
        storyTitle: "Kisah Kami",
        storyMessage:
          "Pertemuan sederhana yang bermula dari tatap pertama, tumbuh menjadi persahabatan, hingga akhirnya bermuara pada janji suci pernikahan seumur hidup.",
      },
      gallery: {
        galleryTitle: "Galeri Momen",
        gallerySubtitle: "Potret kebersamaan dan kenangan indah kami berdua.",
      },
      rsvp: {
        rsvpTitle: "Konfirmasi Kehadiran",
        rsvpDeadline: "Mohon konfirmasi kehadiran sebelum 10 Januari 2027",
        submitButtonText: "Kirim Konfirmasi",
      },
      digitalGift: {
        giftTitle: "Tanda Kasih Digital",
        giftSubtitle: "Bila berkenan memberikan tanda kasih digital untuk kedua mempelai:",
        bankName: "Bank BCA",
        accountNumber: "7720918231",
        accountHolder: "Mogran Arisatya",
      },
      closing: {
        closingTitle: "Terima Kasih",
        closingMessage:
          "Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu kepada kami.",
        signature: "Mogran & Laura",
      },
      voiceNote: undefined,
      wishes: undefined,
    };
}

export interface PresetFieldDescriptor {
  sectionDataKey: string;
  fieldKey: string;
  label: string;
  multiline: boolean;
}

export interface PresetSectionFormGroup {
  sectionKey: PresetSectionKey;
  sectionDataKey: string;
  sectionLabel: string;
  fields: PresetFieldDescriptor[];
}

const SKIPPED_FIELD_PATTERNS = [
  /image$/i,
  /photo$/i,
  /avatar$/i,
  /url$/i,
  /^openbuttontext$/i,
  /^submitbuttontext$/i,
  /^inviteebadge$/i,
  /^tagline$/i,
  /^days$/i,
  /^hours$/i,
  /^minutes$/i,
  /^seconds$/i,
  /^monogram$/i,
  /^badge$/i,
  /^maplinktext$/i,
];

const FIELD_LABEL_MAP: Record<string, string> = {
  theweddingof: "Teks Pembuka (The Wedding Of)",
  coupletitle: "Nama Pasangan di Cover",
  couplenames: "Nama Pasangan",
  couplename: "Nama Pasangan",
  signature: "Tanda Tangan Pasangan",
  eventdate: "Tanggal Acara",
  date: "Tanggal Acara",
  venue: "Lokasi / Tempat Acara",
  inviteename: "Nama Tamu (Simulasi)",
  bismillah: "Teks Doa / Ayat",
  salamtitle: "Judul Salam Pembuka",
  salambody: "Isi Salam Pembuka",
  quotetitle: "Judul Kutipan",
  quotemessage: "Isi Kutipan",
  title: "Judul Bagian",
  subtitle: "Subjudul",
  message: "Pesan / Ucapan",
  introtext: "Teks Pengantar",
  bridefullname: "Nama Mempelai Wanita",
  bridename: "Nama Mempelai Wanita",
  brideparents: "Orang Tua Mempelai Wanita",
  bridebio: "Keterangan Mempelai Wanita",
  groomfullname: "Nama Mempelai Pria",
  groomname: "Nama Mempelai Pria",
  groomparents: "Orang Tua Mempelai Pria",
  groombio: "Keterangan Mempelai Pria",
  akadtitle: "Judul Acara 1 (Akad / Pemberkatan)",
  akaddate: "Tanggal Acara 1",
  akadtime: "Waktu Acara 1",
  akadvenue: "Tempat Acara 1",
  akadaddress: "Alamat Acara 1",
  resepsititle: "Judul Acara 2 (Resepsi)",
  resepsidate: "Tanggal Acara 2",
  resepsitime: "Waktu Acara 2",
  resepsivenue: "Tempat Acara 2",
  resepsiaddress: "Alamat Acara 2",
  eventname: "Nama Acara",
  eventtime: "Waktu Acara",
  eventlocation: "Lokasi Acara",
  targetdate: "Target Waktu Countdown (YYYY-MM-DDTHH:mm)",
  countdowntitle: "Judul Countdown",
  storytitle: "Judul Kisah Cinta",
  storymessage: "Isi Kisah Cinta",
  gallerytitle: "Judul Galeri",
  gallerysubtitle: "Subjudul Galeri",
  gifttitle: "Judul Amplop Digital",
  giftsubtitle: "Keterangan Amplop Digital",
  bankname: "Nama Bank",
  accountnumber: "Nomor Rekening",
  accountholder: "Atas Nama Rekening",
  bank1name: "Nama Bank 1",
  bank1account: "Nomor Rekening 1",
  bank1holder: "Atas Nama Rekening 1",
  bank2name: "Nama Bank 2",
  bank2account: "Nomor Rekening 2",
  bank2holder: "Atas Nama Rekening 2",
  rsvptitle: "Judul RSVP",
  rsvpdeadline: "Batas Konfirmasi RSVP",
  closingtitle: "Judul Penutup",
  closingsubtitle: "Subjudul Penutup",
  closingmessage: "Pesan Penutup",
  mantra: "Salam Penutup / Mantra",
};

function humanizeFieldKey(key: string): string {
  const mapped = FIELD_LABEL_MAP[key.toLowerCase()];
  if (mapped) return mapped;
  return key
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/[_-]+/g, " ")
    .replace(/^./, (c) => c.toUpperCase());
}

function resolveSectionDataKey(
  sectionKey: PresetSectionKey,
  sectionData: Record<string, any>
): string | null {
  const candidates: Record<PresetSectionKey, string[]> = {
    cover: ["cover"],
    opening: ["opening"],
    about: ["about", "opening"],
    "bride-groom": ["couple", "brideGroom"],
    "event-details": ["eventDetails"],
    countdown: ["countdown"],
    rundown: ["rundown", "eventDetails"],
    location: ["location", "eventDetails"],
    story: ["story"],
    gallery: ["gallery"],
    rsvp: ["rsvp"],
    "voice-note": ["voiceNote"],
    wishes: ["wishes"],
    "digital-gift": ["gift", "digitalGift"],
    closing: ["closing"],
  };

  for (const k of candidates[sectionKey] || [sectionKey]) {
    if (sectionData && typeof sectionData[k] === "object" && sectionData[k] !== null) {
      return k;
    }
  }
  return null;
}

export function extractPresetSectionFormGroups(
  sectionsList: { key: PresetSectionKey; label: string }[],
  initialSectionData: Record<string, any>
): PresetSectionFormGroup[] {
  const groups: PresetSectionFormGroup[] = [];

  for (const sec of sectionsList) {
    const dataKey = resolveSectionDataKey(sec.key, initialSectionData);
    if (!dataKey) continue;

    const obj = initialSectionData[dataKey];
    const fields: PresetFieldDescriptor[] = [];

    for (const [fieldKey, val] of Object.entries(obj)) {
      if (typeof val !== "string") continue;
      if (SKIPPED_FIELD_PATTERNS.some((re) => re.test(fieldKey))) continue;

      const multiline =
        val.includes("\n") ||
        val.length > 75 ||
        /body|message|address|story|intro|subtitle|salam/i.test(fieldKey);

      fields.push({
        sectionDataKey: dataKey,
        fieldKey,
        label: humanizeFieldKey(fieldKey),
        multiline,
      });
    }

    if (fields.length > 0) {
      groups.push({
        sectionKey: sec.key,
        sectionDataKey: dataKey,
        sectionLabel: sec.label,
        fields,
      });
    }
  }

  return groups;
}

export function extractCoreOrderValuesFromSectionData(
  sectionData: Record<string, any>
): {
  brideName: string;
  groomName: string;
  eventLocation: string;
  eventDate: string;
} {
  const couple = sectionData?.couple || sectionData?.brideGroom || {};
  const event = sectionData?.eventDetails || {};
  const cover = sectionData?.cover || {};
  const countdown = sectionData?.countdown || {};

  const brideName =
    String(
      couple.brideFullName ||
        couple.brideName ||
        couple.bride ||
        ""
    ).trim();
  const groomName =
    String(
      couple.groomFullName ||
        couple.groomName ||
        couple.groom ||
        ""
    ).trim();
  const eventLocation =
    String(
      event.akadVenue ||
        event.resepsiVenue ||
        event.eventLocation ||
        event.akadAddress ||
        event.resepsiAddress ||
        event.venue ||
        event.address ||
        cover.venue ||
        ""
    ).trim();

  let eventDate = "";
  const rawTarget = String(countdown.targetDate || "").trim();
  const isoMatch = rawTarget.match(/^(\d{4}-\d{2}-\d{2})/);
  if (isoMatch) {
    eventDate = isoMatch[1];
  } else {
    const rawSave = String(sectionData?.saveTheDate?.isoDate || "").trim();
    const saveMatch = rawSave.match(/^(\d{4}-\d{2}-\d{2})/);
    if (saveMatch) {
      eventDate = saveMatch[1];
    }
  }

  return { brideName, groomName, eventLocation, eventDate };
}


