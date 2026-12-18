export interface PartnerTemplateItem {
  id: string;
  name: string;
  fullName: string;
  slug: string;
  themeSlug: string;
  category: string;
  style: string;
  color: string;
  dotColor: string;
  thumbnail: string;
  sections: string;
  description: string;
  tier?: "basic" | "medium" | "pro" | "premium";
  tierBadge?: string;
  designerTemplateId?: number;
  designerSlug?: string;
  colorPalette?: string[];
  detectedWidgets?: string[];
  supportVideoGreeting?: boolean;
}

export const PARTNER_TEMPLATES: PartnerTemplateItem[] = [
  {
    id: "soft-moca",
    name: "Soft Moca",
    fullName: "Soft Moca - Stephanie & Kevin",
    slug: "soft-moca",
    themeSlug: "soft-moca",
    category: "Wedding",
    style: "Soft Minimalist",
    color: "Soft Mocha, Warm Cream dan Gold",
    dotColor: "#8d7666",
    thumbnail: "/templates/soft_moca/thumbnail.png",
    sections: "Cover (Hero Arch), Salam Sejahtera & Kutipan, Mempelai (Stephanie & Kevin), Waktu & Tempat (Resepsi), Hitung Mundur, Galeri (5 Foto), Hadiah Pernikahan & Konfirmasi Kehadiran (RSVP), Penutup (Terima Kasih)",
    description: "Undangan hangat dan elegan bernuansa Soft Mocha, Warm Cream & Gold dengan bingkai lengkung arch pada foto utama & penutup, ornamen percikan emas, tipografi Cormorant Garamond & Cinzel, galeri mosaik 5 foto, serta fitur Hadiah Pernikahan & RSVP.",
    tier: "basic",
    tierBadge: "Akun Basic",
  },
  {
    id: "elegan-brown",
    name: "Elegan Brown",
    fullName: "Elegan Brown - Luna & Max",
    slug: "elegan-brown",
    themeSlug: "elegan-brown",
    category: "Wedding",
    style: "Elegant",
    color: "Warm Brown dan Cream",
    dotColor: "#624830",
    thumbnail: "/templates/elegan_brown/thumbnail.png",
    sections: "Cover, Opening (Kutipan & Salam), Mempelai (Luna & Max), Menuju Hari Bahagia (Countdown), Waktu & Tempat, Galeri, Buku Tamu (Ucapan & Doa), Amplop Digital, Penutup (Terima Kasih)",
    description: "Undangan elegan bernuansa Warm Brown, Bronze Gold & Ivory dengan bingkai wreath dedaunan, tipografi Cormorant Garamond, Cinzel, Niconne, Nuosu SIL, Alex Brush, Alice, Cormorant SC, Roboto & Poppins, galeri kolase 7 foto, Buku Tamu, dan Amplop Digital.",
    tier: "basic",
    tierBadge: "Akun Basic",
  },
  {
    id: "navy-elegant",
    name: "Navy Elegant",
    fullName: "Navy Elegant - Felicia & Jonathan",
    slug: "navy-elegant",
    themeSlug: "navy-elegant",
    category: "Wedding",
    style: "Elegant",
    color: "Navy Blue dan Putih",
    dotColor: "#1b2442",
    thumbnail: "/templates/navy_elegant/thumbnail.png",
    sections: "Cover, Salam Sejahtera, Mempelai, Waktu & Tempat (Pemberkatan & Resepsi), Hitung Mundur, Galeri, Hadiah Pernikahan, Konfirmasi Kehadiran (RSVP), Penutup",
    description: "Keanggunan klasik bernuansa Royal Navy Blue & Crisp White dengan bingkai lingkaran ganda bercahaya bintang, tipografi Cormorant Garamond & Cinzel, galeri kolase 5 foto, serta fitur Hadiah Pernikahan & Konfirmasi Kehadiran.",
    tier: "basic",
    tierBadge: "Akun Basic",
  },
  {
    id: "vina",
    name: "Vina",
    fullName: "Vina - Fadli & Vina",
    slug: "vina",
    themeSlug: "vina",
    category: "Wedding",
    style: "Minimalist Warm Arch",
    color: "Warm Cream, Sand Beige dan Earth Brown",
    dotColor: "#6b5a45",
    thumbnail: "/templates/vina/thumbnail.png",
    sections: "Cover (Double-Door Split), Greeting / Opening, Event Introduction (Mempelai), Save the Date (Akad & Resepsi), Susunan Acara, Lokasi / Map, Galeri, Konfirmasi Hadir (RSVP), Pesan Personal, Closing / Footer",
    description: "Undangan minimalis hangat bernuansa Warm Cream, Sand Beige & Earth Brown dengan animasi Smart Animate pintu ganda terbelah (doorL & doorR) pada Cover bersegel monogram F&V, tipografi Pinyon Script, Cormorant Garamond & Poppins, serta fitur rekam Pesan Personal.",
    tier: "medium",
    tierBadge: "Akun Medium",
  },
  {
    id: "navya",
    name: "Navya",
    fullName: "Navya - Navya & Arien",
    slug: "navya",
    themeSlug: "navya",
    category: "Wedding",
    style: "Classical Floral Arch",
    color: "Sage Olive dan Warm Ivory",
    dotColor: "#72705f",
    thumbnail: "/templates/navya/thumbnail.png",
    sections: "Cover, Greeting - Opening, Getting Started, The Groom & Bride, Save The Date, Holy Matrimony & Reception, Rundown, Location, Snapshot of Love, RSVP, Personal Message, Closing",
    description: "Keanggunan klasik bernuansa Warm Ivory & Sage Olive dengan animasi Smart Animate 4 tahap (zoom menembus gapura bunga saat Buka Undangan diklik), bunga & ranting yang berayun tertiup angin, carousel kisah cinta, serta fitur rekam Personal Message.",
    tier: "medium",
    tierBadge: "Akun Medium",
  },
  {
    id: "retro",
    name: "Retro",
    fullName: "Retro - Nara & Dimas",
    slug: "retro",
    themeSlug: "retro",
    category: "Wedding",
    style: "Retro Film & Polaroid",
    color: "Vintage Cream, Brick Red dan Film Black",
    dotColor: "#b5472e",
    thumbnail: "/templates/retro/thumbnail.png",
    sections: "Cover, Pembuka, Mempelai, Rangkaian Acara, Countdown, Kisah Kami, Galeri Foto, Konfirmasi Kehadiran, Ucapan & Doa, Kirim Hadiah, Penutup",
    description: "Nuansa sinema analog & scrapbook retro dengan pita film 35mm, tumpukan Polaroid berwashi-tape yang menyebar otomatis (Smart Animate), tiket bioskop bernomor, buku catatan bergaris, sticky notes ucapan, serta angka LED oranye menyala.",
    tier: "medium",
    tierBadge: "Akun Medium",
  },
  {
    id: "rustic-garden",
    name: "Rustic Garden",
    fullName: "Rustic Garden - Nara & Dimas",
    slug: "rustic-garden",
    themeSlug: "rustic-garden",
    category: "Wedding",
    style: "Rustic Garden",
    color: "Kraft Brown dan Peony Pink",
    dotColor: "#4a2a10",
    thumbnail: "/templates/rustic-garden/thumbnail.png",
    sections: "Cover, Greeting - Opening, Tentang Acara & Mempelai, Hitung Mundur, Detail Acara, Susunan Acara, Lokasi, Galeri, Konfirmasi Kehadiran, Pesan Pribadi, Closing - Footer",
    description: "Nuansa taman rustic hangat di atas kertas Kraft bertekstur bintik alami dengan bunga cat air Peony yang berayun lembut, siluet bayangan dedaunan, galeri foto Polaroid, serta fitur rekam Pesan Pribadi.",
    tier: "medium",
    tierBadge: "Akun Medium",
  },
  {
    id: "envelope-burgundy",
    name: "Envelope Burgundy",
    fullName: "Envelope Burgundy - Elyana & Syahril",
    slug: "envelope-burgundy",
    themeSlug: "envelope-burgundy",
    category: "Wedding",
    style: "Romantic Envelope",
    color: "Burgundy dan Blush Pink",
    dotColor: "#9e5252",
    thumbnail: "/templates/envelope-burgundy/thumbnail.png",
    sections: "Cover, Greeting - Opening, Event Introduction, Event Details, Rundown Acara, Lokasi Acara, Gallery, RSVP, Pesan Pribadi, Closing - Footer",
    description: "Undangan romantis berkonsep amplop interaktif bernuansa Burgundy & Blush Pink dengan animasi Smart Animate pembukaan amplop dan foto Polaroid, bunga anggrek & kupu-kupu, serta fitur rekam Pesan Pribadi.",
    tier: "medium",
    tierBadge: "Akun Medium",
  },
  {
    id: "soft-pastel-floral",
    name: "Soft Pastel Floral",
    fullName: "Soft Pastel Floral - Nara & Dimas",
    slug: "soft-pastel-floral",
    themeSlug: "soft-pastel-floral",
    category: "Wedding",
    style: "Soft Pastel Floral",
    color: "Blush Pink dan Lavender",
    dotColor: "#e3939f",
    thumbnail: "/templates/soft_pastel_floral/thumbnail.png",
    sections: "Cover, Pembuka, Mempelai, Rangkaian Acara, Countdown, Kisah Kami, Galeri, Konfirmasi Kehadiran, Ucapan & Doa, Kirim Hadiah, Penutup",
    description: "Kelembutan floral pastel bernuansa Blush Pink, Cream & Lavender dengan animasi bunga dan dedaunan yang berayun lembut tertiup angin, Smart Animate cover, serta tipografi Allura, Cormorant Garamond & Nunito.",
    tier: "medium",
    tierBadge: "Akun Medium",
  },
  {
    id: "lavicia",
    name: "Lavicia",
    fullName: "Lavicia - Nadine & Dimas",
    slug: "lavicia",
    themeSlug: "lavicia",
    category: "Wedding",
    style: "Botanical Garden",
    color: "Sage Olive dan Cream",
    dotColor: "#4a5146",
    thumbnail: "/templates/lavicia/thumbnail.png",
    sections: "Cover, Opening, The Wedding Of, Save The Date & Acara, Rundown, Location, Portraits of Us, RSVP, Personal Message, Thank You",
    description: "Keanggunan taman botanis romantis bernuansa Sage Olive & Warm Cream dengan animasi bunga dan dedaunan yang bergerak lembut tertiup angin, lengkung cermin floral, serta tipografi Tangerine & EB Garamond.",
    tier: "medium",
    tierBadge: "Akun Medium",
  },
  {
    id: "royal-gold",
    name: "Royal Gold",
    fullName: "Royal Gold - Nara & Dimas",
    slug: "royal-gold",
    themeSlug: "royal-gold",
    category: "Wedding",
    style: "Royal Classic",
    color: "Navy dan Emas",
    dotColor: "#0b1b3a",
    thumbnail: "/templates/royal_gold/thumbnail.png",
    sections: "Cover, Pembuka, Mempelai, Rangkaian Acara, Countdown, Kisah Kami, Galeri, RSVP, Ucapan & Doa, Kirim Hadiah, Penutup",
    description: "Kemewahan kerajaan bernuansa Royal Navy & Metallic Gold dengan ornamen sudut Art Deco, sinar sunburst emas, bingkai lengkung klasik, serta tipografi Pinyon Script & Playfair Display.",
    tier: "medium",
    tierBadge: "Akun Medium",
  },
  {
    id: "javanesse-elegant",
    name: "Javanese Elegant",
    fullName: "Javanese Elegant - Nara & Dimas",
    slug: "javanesse-elegant",
    themeSlug: "javanesse-elegant",
    category: "Wedding",
    style: "Traditional Javanese",
    color: "Hijau dan Emas",
    dotColor: "#243320",
    thumbnail: "/templates/javanesse-elegant/Cover 2 - End.png",
    sections: "Cover, Opening, Tentang Acara, Mempelai, Rangkaian Acara, Peta Lokasi, RSVP, Doa & Ucapan, Tanda Kasih, Penutup",
    description: "Keanggunan tradisi bernuansa Islami Jawa modern dengan palet dark olive green, aksen bintang segi delapan emas, tipografi Amiri & Inter, dan lengkungan kubah masjid yang sakral.",
    tier: "medium",
    tierBadge: "Akun Medium",
  },
  {
    id: "emerald-gold-basic",
    name: "Emerald Gold Basic",
    fullName: "Emerald Gold Basic - Angga & Shenina",
    slug: "emerald-gold-basic",
    themeSlug: "emerald-gold-basic",
    category: "Wedding",
    style: "Art Deco",
    color: "Emerald dan Emas",
    dotColor: "#0f4a38",
    thumbnail: "/templates/emerald-gold-basic/thumbnail.png",
    sections: "Cover, Opening, Mempelai, Save The Date & Acara, Peta Lokasi, RSVP, Doa & Ucapan, Tanda Kasih, Terima Kasih",
    description: "Desain undangan Art Deco bertema Emerald & Gold yang megah dan eksklusif untuk akun paket Basic, menampilkan monogram kaligrafi dan ornamen emas mewah.",
    tier: "basic",
    tierBadge: "Akun Basic",
  },
  {
    id: "elegant-gold",
    name: "Elegant",
    fullName: "Elegant Gold",
    slug: "wedding",
    themeSlug: "wedding",
    category: "Wedding",
    style: "Elegant",
    color: "Emas dan krem",
    dotColor: "#8b7e66",
    thumbnail: "/templates/wedding/couple-main.jpg",
    sections: "Cover, Opening, Couple, Event Details, Gallery, RSVP, Guestbook, Digital Gift, Closing",
    description: "Nuansa alam botanis hijau sage elegan, kaligrafi anggun, bingkai cermin klasik, RSVP digital, dan live countdown.",
    tier: "basic",
    tierBadge: "Akun Basic",
  },
  {
    id: "minimalist-navy",
    name: "Minimalist",
    fullName: "Minimalist Navy",
    slug: "minimalist",
    themeSlug: "wedding",
    category: "Wedding",
    style: "Minimalist",
    color: "Navy dan Emas",
    dotColor: "#2c3e50",
    thumbnail: "/templates/wedding/gallery-2.jpg",
    sections: "Cover, Opening, Couple, Event Details, Gallery, RSVP, Guestbook, Digital Gift, Closing",
    description: "Desain minimalis berkelas dengan palet navy blue malam dan aksen emas tipis yang modern.",
    tier: "basic",
    tierBadge: "Akun Basic",
  },
  {
    id: "floral-terracotta",
    name: "Floral",
    fullName: "Floral Terracotta",
    slug: "floral",
    themeSlug: "wedding",
    category: "Wedding",
    style: "Floral",
    color: "Terracotta dan Rose",
    dotColor: "#d9777f",
    thumbnail: "/templates/wedding/gallery-1.jpg",
    sections: "Cover, Opening, Couple, Event Details, Story, Gallery, RSVP, Digital Gift, Closing",
    description: "Sentuhan bunga mekar bernuansa terracotta hangat dan mawar lembut untuk pernikahan romantis.",
    tier: "pro",
    tierBadge: "Akun Pro",
  },
  {
    id: "modern-greenery",
    name: "Modern",
    fullName: "Modern Greenery",
    slug: "modern",
    themeSlug: "wedding",
    category: "Wedding",
    style: "Modern",
    color: "Hijau dan Emas",
    dotColor: "#2563eb",
    thumbnail: "/templates/wedding/venue.jpg",
    sections: "Cover, Opening, Couple, Event Details, Countdown, Gallery, RSVP, Digital Gift, Closing",
    description: "Kombinasi modern geometri mewah dengan dedaunan botanis segar dan tata letak kontemporer.",
    tier: "pro",
    tierBadge: "Akun Pro",
  },
  {
    id: "traditional-bali",
    name: "Traditional",
    fullName: "Traditional - Bali Tropical Luxury",
    slug: "bali-tropical",
    themeSlug: "bali-tropical",
    category: "Wedding",
    style: "Traditional Bali",
    color: "Emerald dan Emas",
    dotColor: "#d7ab58",
    thumbnail: "/templates/bali-tropical/thumbnail.png",
    sections: "Cover, Opening (Om Swastiastu), Mempelai, Rangkaian Acara, Countdown, Kisah Kami, Galeri, RSVP, Pesan Pribadi (Voice Note), Ucapan & Doa, Kirim Hadiah, Suksma",
    description: "Kemegahan ornamen Pulau Dewata dengan Gapura Bali, penjor artistik, bunga kamboja putih mekar, dan aksen emas suci.",
    tier: "medium",
    tierBadge: "Akun Medium",
  },
  {
    id: "romantic-rose",
    name: "Romantic",
    fullName: "Romantic Rose",
    slug: "romantic",
    themeSlug: "wedding",
    category: "Wedding",
    style: "Romantic",
    color: "Pastel Pink dan Krem",
    dotColor: "#e11d48",
    thumbnail: "/templates/wedding/gallery-3.jpg",
    sections: "Cover, Opening, Couple, Event Details, Kisah Kami, Gallery, RSVP, Digital Gift, Closing",
    description: "Nuansa manis penuh cinta dengan gradasi pastel pink, bingkai bunga romantis, dan doa restu.",
    tier: "medium",
    tierBadge: "Akun Medium",
  },
  {
    id: "rustic-earth",
    name: "Rustic",
    fullName: "Rustic Earth",
    slug: "rustic",
    themeSlug: "wedding",
    category: "Wedding",
    style: "Rustic",
    color: "Earth Tone dan Cokelat",
    dotColor: "#15803d",
    thumbnail: "/templates/wedding/gallery-4.jpg",
    sections: "Cover, Opening, Couple, Event Details, Countdown, Gallery, RSVP, Digital Gift, Closing",
    description: "Kehangatan elemen kayu alami, dedaunan kering rustic, dan pencahayaan hangat temaram.",
    tier: "pro",
    tierBadge: "Akun Pro",
  },
  {
    id: "classic-vintage",
    name: "Classic",
    fullName: "Classic Vintage",
    slug: "classic",
    themeSlug: "wedding",
    category: "Wedding",
    style: "Classic",
    color: "Putih dan Emas",
    dotColor: "#ca8a04",
    thumbnail: "/templates/wedding/couple-main.jpg",
    sections: "Cover, Opening, Couple, Event Details, Story, Gallery, RSVP, Digital Gift, Closing",
    description: "Kemewahan klasik abadi dengan monogram kaligrafi formal, kertas bertekstur, dan ornamen vintage.",
    tier: "pro",
    tierBadge: "Akun Pro",
  },
];

export function getPartnerTemplateBySlug(slug: string): PartnerTemplateItem | undefined {
  return PARTNER_TEMPLATES.find(
    (t) =>
      t.slug === slug ||
      t.id === slug ||
      (slug === "elegan-brown" && t.slug === "elegan-brown") ||
      (slug === "elegan_brown" && t.slug === "elegan-brown") ||
      (slug === "navy-elegant" && t.slug === "navy-elegant") ||
      (slug === "navy_elegant" && t.slug === "navy-elegant") ||
      (slug === "vina" && t.slug === "vina") ||
      (slug === "navya" && t.slug === "navya") ||
      (slug === "retro" && t.slug === "retro") ||
      (slug === "rustic-garden" && t.slug === "rustic-garden") ||
      (slug === "rustic_garden" && t.slug === "rustic-garden") ||
      (slug === "envelope-burgundy" && t.slug === "envelope-burgundy") ||
      (slug === "envelope_burgundy" && t.slug === "envelope-burgundy") ||
      (slug === "soft-pastel-floral" && t.slug === "soft-pastel-floral") ||
      (slug === "soft_pastel_floral" && t.slug === "soft-pastel-floral") ||
      (slug === "lavicia" && t.slug === "lavicia") ||
      (slug === "royal-gold" && t.slug === "royal-gold") ||
      (slug === "royal_gold" && t.slug === "royal-gold") ||
      (slug === "royalgold" && t.slug === "royal-gold") ||
      (slug === "javanesse-elegant" && t.slug === "javanesse-elegant") ||
      (slug === "javanese-elegant" && t.slug === "javanesse-elegant") ||
      (slug === "javanesse" && t.slug === "javanesse-elegant") ||
      (slug === "javanese" && t.slug === "javanesse-elegant") ||
      (slug === "emerald-gold-basic" && t.slug === "emerald-gold-basic") ||
      (slug === "emerald_gold_basic" && t.slug === "emerald-gold-basic") ||
      (slug === "emerald-gold" && t.slug === "emerald-gold-basic") ||
      (slug === "wedding" && t.slug === "wedding") ||
      (slug === "bali" && t.slug === "bali-tropical") ||
      (slug === "traditional" && t.slug === "bali-tropical") ||
      (slug === "elegant" && t.slug === "wedding") ||
      (slug === "elegant-gold" && t.slug === "wedding")
  );
}
