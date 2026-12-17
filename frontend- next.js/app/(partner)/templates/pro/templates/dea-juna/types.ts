export interface DeaJunaConfig {
  couple: {
    bride: {
      name: string;
      fullName: string;
      father: string;
      mother: string;
      photo: string;
      instagram?: string;
    };
    groom: {
      name: string;
      fullName: string;
      father: string;
      mother: string;
      photo: string;
      instagram?: string;
    };
  };
  eventDate: string; // ISO date string e.g. "2026-12-12T08:00:00+07:00"
  akad: {
    title: string;
    date: string;
    time: string;
    venue: string;
    address: string;
    mapsUrl: string;
  };
  resepsi: {
    title: string;
    date: string;
    time: string;
    venue: string;
    address: string;
    mapsUrl: string;
  };
  bankAccounts: Array<{
    bank: string;
    accountNumber: string;
    accountHolder: string;
  }>;
  physicalGift: {
    recipient: string;
    phone: string;
    address: string;
  };
  loveStory: Array<{
    date: string;
    title: string;
    story: string;
    photo: string;
  }>;
  gallery: string[];
  coverVideo: string;
  coverPoster: string;
  preweddingVideo: string;
  // Modular section ordering allows partners to reorder or disable sections
  sectionOrder?: Array<
    | 'greeting'
    | 'couple'
    | 'countdown'
    | 'event'
    | 'story'
    | 'gallery'
    | 'rsvp'
    | 'gift'
    | 'closing'
  >;
}

export interface WishItem {
  id: string;
  name: string;
  status: 'Hadir' | 'Tidak Hadir' | 'Ragu-ragu';
  pax: number;
  message: string;
  createdAt: string;
  isExample?: boolean;
}
