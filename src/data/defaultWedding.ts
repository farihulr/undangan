import { INVITATION_TEMPLATES } from '../registry/templates';
import { ThemeId, ThemePalette, WeddingConfig } from '../types/wedding';

export const GENERATED_IMAGES = {
  heroCouple: '/src/assets/images/wedding_hero_couple_1795988392454.jpg',
  bridePortrait: '/src/assets/images/bride_portrait_1795988393482.jpg',
  groomPortrait: '/src/assets/images/groom_portrait_1795988392558.jpg',
  ceremonyRings: '/src/assets/images/gallery_ceremony_rings_1795988393202.jpg',
  receptionTable: '/src/assets/images/gallery_reception_table_1795988393880.jpg',
  prewedWalk: '/src/assets/images/gallery_prewed_walk_1795988393789.jpg',
};

export const THEME_PALETTES: Record<ThemeId, ThemePalette> = INVITATION_TEMPLATES.reduce(
  (acc, tpl) => {
    acc[tpl.id] = tpl;
    return acc;
  },
  {} as Record<ThemeId, ThemePalette>
);

export const DEFAULT_WEDDING_CONFIG: WeddingConfig = {
  theme: 'heritage',
  coverGreeting: 'The Wedding Of',
  quote:
    'Dan di antara tanda-tanda kekuasaan-Nya ialah Dia menciptakan untukmu pasangan hidup dari jenismu sendiri, supaya kamu merasa tenteram kepadanya, dan dijadikan-Nya di antaramu rasa kasih dan sayang.',
  quoteSource: 'QS. Ar-Rum : 21',
  heroImage: GENERATED_IMAGES.heroCouple,
  groom: {
    nickname: 'Bagas',
    fullName: 'Bagas Pradipta Kusuma, S.T.',
    childOrder: 'Putra pertama',
    fatherName: 'Bapak Ir. Hendro Kusumo',
    motherName: 'Ibu Ratna Dewi Sari',
    instagram: '@bagaspradipta',
    photo: GENERATED_IMAGES.groomPortrait,
  },
  bride: {
    nickname: 'Nadia',
    fullName: 'Nadia Larasati Putri, S.Ds.',
    childOrder: 'Putri kedua',
    fatherName: 'Bapak Drs. Arifin Wijaya',
    motherName: 'Ibu Endah Sulistyowati',
    instagram: '@nadialarasati',
    photo: GENERATED_IMAGES.bridePortrait,
  },
  events: {
    akad: {
      id: 'akad',
      title: 'Akad Nikah',
      date: '2027-02-14',
      startTime: '08:00',
      endTime: '10:00',
      timezone: 'WIB',
      venueName: 'Pendopo Agung Taman Sari',
      address: 'Jl. Kemang Timur Raya No. 48, Jakarta Selatan',
      mapsUrl: 'https://maps.google.com/?q=Kemang+Jakarta+Selatan',
      dressCode: 'Putih Gading / Batik Klasik',
    },
    resepsi: {
      id: 'resepsi',
      title: 'Resepsi Pernikahan',
      date: '2027-02-14',
      startTime: '11:30',
      endTime: '15:00',
      timezone: 'WIB',
      venueName: 'Pendopo Agung Taman Sari',
      address: 'Jl. Kemang Timur Raya No. 48, Jakarta Selatan',
      mapsUrl: 'https://maps.google.com/?q=Kemang+Jakarta+Selatan',
      dressCode: 'Formal / Kebaya & Beskap Modern',
    },
  },
  stories: [
    {
      id: 'story-1',
      year: '2022',
      title: 'Pertemuan Pertama di Yogyakarta',
      description:
        'Berawal dari sebuah proyek pameran arsitektur dan kriya di Kotabaru, diskusi singkat di kedai kopi sore hari menjadi awal percakapan panjang kami.',
    },
    {
      id: 'story-2',
      year: '2024',
      title: 'Menapak Langkah Bersama',
      description:
        'Dua tahun berjalan beriringan melewati suka duka pekerjaan dan jarak kota, kami belajar bahwa rumah sejati selalu terasa saat saling mendengarkan.',
    },
    {
      id: 'story-3',
      year: '2026',
      title: 'Lamaran & Restu Keluarga',
      description:
        'Di hadapan kedua keluarga besar di Semarang, kami mengikat niat baik untuk melangkah menuju babak baru kehidupan berdua.',
    },
  ],
  gallery: [
    {
      id: 'gal-1',
      url: GENERATED_IMAGES.heroCouple,
      caption: 'Menanti hari bahagia di bawah lengkung bunga anggrek putih.',
    },
    {
      id: 'gal-2',
      url: GENERATED_IMAGES.prewedWalk,
      caption: 'Langkah beriringan di pelataran batu klasik sore hari.',
    },
    {
      id: 'gal-3',
      url: GENERATED_IMAGES.ceremonyRings,
      caption: 'Cincin ikatan janji suci dan undangan kertas kapas buatan tangan.',
    },
    {
      id: 'gal-4',
      url: GENERATED_IMAGES.receptionTable,
      caption: 'Kehangatan jamuan malam bersama keluarga dan sahabat terdekat.',
    },
  ],
  gifts: [
    {
      id: 'gift-1',
      bankName: 'Bank BCA',
      accountNumber: '5210948372',
      accountHolder: 'Bagas Pradipta Kusuma',
    },
    {
      id: 'gift-2',
      bankName: 'Bank Mandiri',
      accountNumber: '1370019283746',
      accountHolder: 'Nadia Larasati Putri',
    },
  ],
  giftAddress:
    'Jl. Wijaya Kusuma No. 19, Kebayoran Baru, Jakarta Selatan 12170 (Penerima: Nadia Larasati · 0812-3456-7890)',
  musicEnabled: true,
  musicTrack: 'piano-romantis',
  whatsappTemplate:
    'Kepada Yth. Bapak/Ibu/Saudara/i {nama_tamu},\n\nTanpa mengurangi rasa hormat, perkenankan kami mengundang Anda untuk menghadiri acara pernikahan kami:\n\n{mempelai_pria} & {mempelai_wanita}\n{tanggal_acara}\n\nInformasi lengkap undangan digital dapat diakses melalui tautan berikut:\n{link_undangan}\n\nMerupakan suatu kehormatan dan kebahagiaan bagi kami apabila Anda berkenan hadir serta memberikan doa restu.\n\nTerima kasih.',
  guests: [
    {
      id: 'guest-1',
      name: 'Bapak H. Hendrawan & Ibu',
      group: 'Keluarga Besar',
      phone: '08118290123',
      invitedCount: 2,
    },
    {
      id: 'guest-2',
      name: 'Rani Pratiwi & Partner',
      group: 'Sahabat Kuliah',
      phone: '08129384712',
      invitedCount: 2,
    },
    {
      id: 'guest-3',
      name: 'Dimas Aditya Putra',
      group: 'Rekan Kantor',
      phone: '08137482910',
      invitedCount: 1,
    },
    {
      id: 'guest-4',
      name: 'Keluarga Besar Studio Karsa',
      group: 'Kolega',
      phone: '08158392011',
      invitedCount: 4,
    },
  ],
  rsvps: [
    {
      id: 'rsvp-1',
      name: 'Rani Pratiwi',
      status: 'hadir',
      guestCount: 2,
      message: 'Selamat menempuh hidup baru Bagas & Nadia! Semoga menjadi keluarga yang sakinah, mawaddah, warahmah.',
      reply: 'Terima kasih banyak Rani! Sampai jumpa di acara ya.',
      createdAt: '2026-11-28T10:15:00Z',
    },
    {
      id: 'rsvp-2',
      name: 'Bapak H. Hendrawan',
      status: 'hadir',
      guestCount: 2,
      message: 'Alhamdulillah, turut berbahagia atas rencana baik ananda berdua. InsyaAllah kami sekeluarga hadir saat Akad.',
      createdAt: '2026-11-28T14:40:00Z',
    },
    {
      id: 'rsvp-3',
      name: 'Dimas Aditya Putra',
      status: 'ragu',
      guestCount: 1,
      message: 'Selamat ya Bagas dan Nadia! Sedang mengusahakan tukar jadwal dinas supaya bisa hadir pas resepsi.',
      createdAt: '2026-11-29T08:20:00Z',
    },
  ],
  giftTransfers: [
    {
      id: 'tf-1',
      senderName: 'Rani Pratiwi',
      bankName: 'Bank BCA',
      amount: 500000,
      note: 'Kado pernikahan untuk Bagas & Nadia, semoga berkah selalu.',
      createdAt: '2026-11-28T11:20:00Z',
    },
    {
      id: 'tf-2',
      senderName: 'Hendra Wijaya & Keluarga',
      bankName: 'Bank Mandiri',
      amount: 1000000,
      note: 'Turut berbahagia dari Surabaya.',
      createdAt: '2026-11-29T09:05:00Z',
    },
  ],
};
