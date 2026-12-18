export interface ChineseImperialData {
  editionLabel: string;
  tagline: string;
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
    teapaiTime: string;
    teapaiVenue: string;
    blessingTime: string;
    blessingVenue: string;
    banquetTime: string;
    banquetVenue: string;
    venueName: string;
    address: string;
    googleMapsUrl: string;
  };
  story: Array<{
    chapter: string;
    title: string;
    date: string;
    story: string;
    photoUrl: string;
  }>;
  gallery: Array<{
    url: string;
    caption?: string;
  }>;
  giftAccounts: Array<{
    bank: string;
    accountNumber: string;
    accountHolder: string;
  }>;
}

export const DEFAULT_CHINESE_DATA: ChineseImperialData = {
  editionLabel: 'IMPERIAL CHINOISERIE • N° 11',
  tagline: '百年好合 • Semoga ikatan kasih abadi harmonis seratus tahun lamanya.',
  groom: {
    nickname: 'Hito',
    fullName: 'Immanuel Caesar Hito, S.E.',
    parents: 'Putra tercinta dari Bapak Pratikto H.P. & Ibu Happy Mustikasari',
    address: 'Jakarta Selatan, DKI Jakarta',
    instagram: '@hitocaesar',
    photoUrl: '/assets/dea-juna/hito-profile.png',
  },
  bride: {
    nickname: 'Felicya',
    fullName: 'Felicya Angelista, S.E.',
    parents: 'Putri tercinta dari Bapak Michael E. & Ibu Novita R.',
    address: 'Jakarta Barat, DKI Jakarta',
    instagram: '@felicyangelista_',
    photoUrl: '/assets/dea-juna/feli-profile.png',
  },
  event: {
    dateDisplay: 'Sabtu, 12 Desember 2026',
    isoDate: '2026-12-12T08:00:00+07:00',
    teapaiTime: '08:00 - 09:30 WIB',
    teapaiVenue: 'Imperial Jade Lounge (Keluarga Inti)',
    blessingTime: '10:30 - 12:00 WIB',
    blessingVenue: 'Grand Chapel Hall, Hotel Mulia Senayan',
    banquetTime: '18:30 - 21:30 WIB',
    banquetVenue: 'Grand Ballroom (Ciatok Dinner Reception)',
    venueName: 'The Imperial Grand Ballroom & Jade Pavilion',
    address: 'Jl. Asia Afrika Senayan No. 8, Gelora, Tanah Abang, Jakarta Pusat',
    googleMapsUrl: 'https://maps.google.com/?q=Hotel+Mulia+Senayan+Jakarta',
  },
  story: [
    {
      chapter: 'BABAK I • 缘分 (YUANFEN)',
      title: 'Pertemuan Pertama yang Indah',
      date: '17 Maret 2013',
      story:
        'Bermula dari perjumpaan hangat yang sederhana. Seperti benang merah takdir yang mempertemukan dua hati, obrolan tulus menumbuhkan rasa nyaman yang kian dalam.',
      photoUrl: '/assets/dea-juna/story-lamaran.png',
    },
    {
      chapter: 'BABAK II • 订婚 (SANGJIT)',
      title: 'Lamaran & Prosesi Sangjit',
      date: '02 November 2019',
      story:
        'Di hadapan kedua keluarga besar dalam balutan tradisi yang penuh hormat, kami mengikat janji setia dan merajut restu menuju hari pernikahan yang dinanti.',
      photoUrl: '/assets/dea-juna/story-pernikahan.png',
    },
    {
      chapter: 'BABAK III • 囍 (SHUANGXI)',
      title: 'Tea Pai, Pemberkatan & Banquet',
      date: '12 Desember 2026',
      story:
        'Puncak perjalanan kasih kami. Di hadapan Tuhan, orang tua, dan seluruh kerabat terkasih, kami melangkah bersama menuju bahtera rumah tangga yang harmonis selamanya.',
      photoUrl: '/assets/dea-juna/gallery-3.png',
    },
  ],
  gallery: [
    { url: '/assets/dea-juna/gallery-1.png', caption: 'Imperial Silk Portrait I' },
    { url: '/assets/dea-juna/gallery-2.png', caption: 'Eternal Devotion' },
    { url: '/assets/dea-juna/gallery-3.png', caption: 'Jade & Cinnabar Elegance' },
    { url: '/assets/dea-juna/gallery-4.png', caption: 'Sacred Promise' },
    { url: '/assets/dea-juna/gallery-5.png', caption: 'Forever Harmony' },
  ],
  giftAccounts: [
    {
      bank: 'BCA',
      accountNumber: '8930182799',
      accountHolder: 'Immanuel Caesar Hito',
    },
    {
      bank: 'Mandiri',
      accountNumber: '1370019283741',
      accountHolder: 'Felicya Angelista',
    },
  ],
};
