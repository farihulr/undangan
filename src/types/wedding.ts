export type ThemeId = 'heritage' | 'botanical' | 'celadon' | 'noir';

export type MusicTrackId =
  | 'piano-romantis'
  | 'gamelan-lembut'
  | 'senja-akustik'
  | 'cello-nocturne'
  | 'harp-ivory';

export interface UserSession {
  id: string;
  name: string;
  email: string;
  createdAt: string;
}

export interface PersonProfile {
  nickname: string;
  fullName: string;
  childOrder: string;
  fatherName: string;
  motherName: string;
  instagram: string;
  photo: string;
}

export interface EventDetail {
  id: 'akad' | 'resepsi';
  title: string;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  timezone: string;
  venueName: string;
  address: string;
  mapsUrl: string;
  dressCode: string;
}

export interface StoryMilestone {
  id: string;
  year: string;
  title: string;
  description: string;
}

export interface GalleryItem {
  id: string;
  url: string;
  caption: string;
}

export interface DigitalGiftAccount {
  id: string;
  bankName: string;
  accountNumber: string;
  accountHolder: string;
}

export interface GiftTransferEntry {
  id: string;
  senderName: string;
  bankName: string;
  amount: number;
  note: string;
  receiptPhoto?: string;
  createdAt: string;
}

export interface GuestEntry {
  id: string;
  name: string;
  group: string;
  phone: string;
  invitedCount: number;
}

export type RsvpStatus = 'hadir' | 'ragu' | 'tidak-hadir';

export interface RsvpEntry {
  id: string;
  name: string;
  status: RsvpStatus;
  guestCount: number;
  message: string;
  reply?: string;
  createdAt: string;
}

export interface WeddingConfig {
  theme: ThemeId;
  coverGreeting: string;
  quote: string;
  quoteSource: string;
  heroImage: string;
  groom: PersonProfile;
  bride: PersonProfile;
  events: {
    akad: EventDetail;
    resepsi: EventDetail;
  };
  stories: StoryMilestone[];
  gallery: GalleryItem[];
  gifts: DigitalGiftAccount[];
  giftAddress: string;
  musicEnabled: boolean;
  musicTrack: MusicTrackId;
  customMusicUrl?: string;
  whatsappTemplate: string;
  guests: GuestEntry[];
  rsvps: RsvpEntry[];
  giftTransfers: GiftTransferEntry[];
}

export interface WeddingProject {
  id: string;
  ownerEmail: string;
  updatedAt: string;
  config: WeddingConfig;
}

export interface ThemePalette {
  id: ThemeId;
  name: string;
  subtitle: string;
  description: string;
  pageBg: string;
  surfaceBg: string;
  surfaceAltBg: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  accentBg: string;
  accentText: string;
  accentBorder: string;
  borderSubtle: string;
  buttonBg: string;
  buttonText: string;
  isDark: boolean;
  swatchColors: [string, string, string];
}
