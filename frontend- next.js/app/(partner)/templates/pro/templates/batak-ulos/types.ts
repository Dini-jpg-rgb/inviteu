export interface BatakUlosData {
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
    blessingTime: string;
    receptionTime: string;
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

export const DEFAULT_BATAK_DATA: BatakUlosData = {
  editionLabel: 'THE ULOS HERITAGE • N° 10',
  tagline: 'Horas! Sai dipasupasu Tuhan ma pardongansaripeon on ro di salelenglelengna.',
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
    isoDate: '2026-12-12T09:00:00+07:00',
    blessingTime: '09:00 - 11:00 WIB',
    receptionTime: '12:00 - Selesai WIB',
    venueName: 'The Glasshouse & Grand Ballroom',
    address: 'Jl. Jenderal Sudirman Kav. 52-53, SCBD, Kebayoran Baru, Jakarta Selatan',
    googleMapsUrl: 'https://maps.google.com/?q=The+Glasshouse+SCBD+Jakarta',
  },
  story: [
    {
      chapter: 'CHAPTER I',
      title: 'A Decade of Sweet Romance',
      date: '17 Maret 2013',
      story:
        'Bermula dari perjumpaan di lokasi syuting iklan. Dari tatapan mata malu-malu dan percakapan sederhana, tumbuh keyakinan bahwa kami ditakdirkan untuk berlayar bersama.',
      photoUrl: '/assets/dea-juna/story-lamaran.png',
    },
    {
      chapter: 'CHAPTER II',
      title: 'Marhusip & Janji Setia',
      date: '02 November 2019',
      story:
        'Dengan restu kedua keluarga besar dan doa yang tulus, satu pertanyaan terucap dan satu kata "Yes" menjadi komitmen suci untuk melangkah ke jenjang pelaminan abadi.',
      photoUrl: '/assets/dea-juna/story-pernikahan.png',
    },
    {
      chapter: 'CHAPTER III',
      title: 'Pamasu-masuon & Ulaon Unjuk',
      date: '12 Desember 2026',
      story:
        'Di hadapan Tuhan, keluarga besar, dan para sahabat terkasih, kami mengikrarkan janji setia seumur hidup dalam ikatan kasih dan adat yang mulia.',
      photoUrl: '/assets/dea-juna/gallery-3.png',
    },
  ],
  gallery: [
    { url: '/assets/dea-juna/gallery-1.png', caption: 'Royal Heritage Portrait I' },
    { url: '/assets/dea-juna/gallery-2.png', caption: 'The Sweet Embrace' },
    { url: '/assets/dea-juna/gallery-3.png', caption: 'Ulos & Elegance' },
    { url: '/assets/dea-juna/gallery-4.png', caption: 'Sacred Moments' },
    { url: '/assets/dea-juna/gallery-5.png', caption: 'Timeless Devotion' },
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
