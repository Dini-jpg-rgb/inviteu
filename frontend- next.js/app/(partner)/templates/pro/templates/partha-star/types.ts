export interface ParthaStarData {
  groom: {
    nickname: string;
    fullName: string;
    parents: string;
    address: string;
    instagram?: string;
    photoUrl: string;
  };
  bride: {
    nickname: string;
    fullName: string;
    parents: string;
    address: string;
    instagram?: string;
    photoUrl: string;
  };
  event: {
    dateDisplay: string;
    isoDate: string;
    blessingTime: string;
    receptionTime: string;
    venueName: string;
    address: string;
    googleMapsUrl: string;
  };
  story: Array<{
    phase: string;
    title: string;
    date: string;
    story: string;
    photoUrl: string;
  }>;
  gallery: Array<{
    url: string;
    caption?: string;
    span?: string;
  }>;
  giftAccounts: Array<{
    bank: string;
    accountNumber: string;
    accountHolder: string;
  }>;
}

export const DEFAULT_PARTHA_STAR_DATA: ParthaStarData = {
  groom: {
    nickname: 'Partha',
    fullName: 'I Putu Partha Wijaya, S.T.',
    parents: 'Putra pertama dari Bapak I Ketut Wijaya & Ibu Ni Made Sukerti',
    address: 'Kuta Selatan, Badung - Bali',
    instagram: '@partha.wijaya',
    photoUrl: '/assets/partha-star/groom.jpg',
  },
  bride: {
    nickname: 'Star',
    fullName: 'Ni Kadek Bintang Pratista, S.E., M.M.',
    parents: 'Putri kedua dari Bapak I Wayan Pratista & Ibu Ni Luh Suryani',
    address: 'Sanur, Denpasar Selatan - Bali',
    instagram: '@star.pratista',
    photoUrl: '/assets/partha-star/bride.jpg',
  },
  event: {
    dateDisplay: 'Minggu, 18 Juli 2027',
    isoDate: '2027-07-18T09:00:00+08:00',
    blessingTime: '09:00 - 11:00 WITA',
    receptionTime: '13:00 - Selesai WITA',
    venueName: 'The Royal Beachfront Resort & Chapel',
    address: 'Jl. Pantai Balangan No. 88, Jimbaran, Kuta Selatan, Badung - Bali',
    googleMapsUrl: 'https://maps.google.com/?q=Jimbaran+Beach+Bali',
  },
  story: [
    {
      phase: 'BAB I',
      title: 'Pertemuan Pertama di Tepi Pantai',
      date: '14 Februari 2021',
      story: 'Takdir mempertemukan kami saat sore senja di pesisir pantai Sanur. Dari sekadar obrolan sederhana tentang keindahan samudra, benih cinta mulai bersemi.',
      photoUrl: '/assets/partha-star/photo-9.jpg',
    },
    {
      phase: 'BAB II',
      title: 'Mengukir Janji di Atas Gelombang',
      date: '20 November 2023',
      story: 'Bersama mengarungi suka dan duka bagai nahkoda dan kompas yang saling melengkapi di tengah deburan ombak samudra kehidupan.',
      photoUrl: '/assets/partha-star/photo-1.jpg',
    },
    {
      phase: 'BAB III',
      title: 'Lamaran di Bawah Langit Senja',
      date: '08 Agustus 2025',
      story: 'Di ujung anjungan kapal berlatar langit keemasan, Partha berlutut dan Star mengucap "Ya" untuk melangkah bersama menuju bahtera rumah tangga selamanya.',
      photoUrl: '/assets/partha-star/photo-2.jpg',
    },
  ],
  gallery: [
    { url: '/assets/partha-star/photo-3.jpg', caption: 'Sunset Kiss on the Shore' },
    { url: '/assets/partha-star/photo-2.jpg', caption: 'Sailing at Golden Hour' },
    { url: '/assets/partha-star/photo-1.jpg', caption: 'Navigating Love' },
    { url: '/assets/partha-star/photo-4.jpg', caption: 'Captain & His Queen' },
    { url: '/assets/partha-star/photo-9.jpg', caption: 'Swing in the Sea Breeze' },
    { url: '/assets/partha-star/photo-11.jpg', caption: 'Forever by Your Side' },
    { url: '/assets/partha-star/photo-7.jpg', caption: 'On the Wooden Mast' },
    { url: '/assets/partha-star/photo-8.jpg', caption: 'Whispers Beneath the Sail' },
  ],
  giftAccounts: [
    {
      bank: 'BCA',
      accountNumber: '7720984112',
      accountHolder: 'I Putu Partha Wijaya',
    },
    {
      bank: 'Mandiri',
      accountNumber: '1450019283741',
      accountHolder: 'Ni Kadek Bintang Pratista',
    },
  ],
};
