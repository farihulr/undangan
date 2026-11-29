import { MusicTrackId } from '../types/wedding';

export interface WeddingSongDefinition {
  id: MusicTrackId;
  title: string;
  genre: string;
  subtitle: string;
  tempoMs: number;
  waveType: OscillatorType;
  notes: number[];
  /** Opsional: isi dengan URL MP3 dari backend/CDN bila ingin memutar berkas audio asli */
  audioUrl?: string;
}

/**
 * Registry Lagu Latar Undangan.
 * Untuk menambah lagu baru (atau mengganti dengan URL MP3 dari backend),
 * cukup tambahkan entri baru ke WEDDING_SONGS.
 */
export const WEDDING_SONGS: WeddingSongDefinition[] = [
  {
    id: 'piano-romantis',
    title: 'Alunan Piano Senja',
    genre: 'Piano Klasik',
    subtitle: 'Arpeggio lembut nada hangat',
    tempoMs: 950,
    waveType: 'sine',
    notes: [261.63, 349.23, 440.0, 523.25, 329.63, 392.0, 493.88, 587.33],
  },
  {
    id: 'gamelan-lembut',
    title: 'Saron & Kecapi Pelog',
    genre: 'Tradisional Jawa',
    subtitle: 'Nuansa klasik Jawa yang tenang',
    tempoMs: 1100,
    waveType: 'sine',
    notes: [293.66, 329.63, 392.0, 440.0, 523.25, 440.0, 392.0, 329.63],
  },
  {
    id: 'senja-akustik',
    title: 'Akustik Taman Pagi',
    genre: 'Akustik',
    subtitle: 'Petikan dawai harmonis ringan',
    tempoMs: 880,
    waveType: 'triangle',
    notes: [261.63, 329.63, 392.0, 493.88, 587.33, 493.88, 392.0, 329.63],
  },
  {
    id: 'cello-nocturne',
    title: 'Serenade Senar Malam',
    genre: 'Strings Lembut',
    subtitle: 'Nada rendah tenang untuk acara malam',
    tempoMs: 1200,
    waveType: 'triangle',
    notes: [196.0, 246.94, 293.66, 392.0, 329.63, 293.66, 246.94, 220.0],
  },
  {
    id: 'harp-ivory',
    title: 'Harpa Katedral Putih',
    genre: 'Harpa Sakral',
    subtitle: 'Irama lembut penuh keteduhan',
    tempoMs: 820,
    waveType: 'sine',
    notes: [329.63, 392.0, 493.88, 659.25, 587.33, 493.88, 392.0, 329.63],
  },
];

export function getSongById(id: MusicTrackId): WeddingSongDefinition {
  return WEDDING_SONGS.find((s) => s.id === id) ?? WEDDING_SONGS[0];
}
