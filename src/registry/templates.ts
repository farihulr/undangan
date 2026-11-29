import { ThemeId, ThemePalette } from '../types/wedding';

export type TemplateLayoutVariant = 'centered-classic' | 'editorial-arch' | 'minimal-monolith';

export interface InvitationTemplateDefinition extends ThemePalette {
  layoutVariant: TemplateLayoutVariant;
  recommendedFor: string;
}

/**
 * Registry Template Undangan.
 * Untuk menambah template baru (atau memuat dari backend API),
 * cukup tambahkan objek konfigurasi baru ke array INVITATION_TEMPLATES ini.
 */
export const INVITATION_TEMPLATES: InvitationTemplateDefinition[] = [
  {
    id: 'heritage',
    name: 'Sogan Heritage',
    subtitle: 'Klasik Jawa Modern',
    recommendedFor: 'Akad & Resepsi Adat / Pendopo',
    description:
      'Palet perkamen hangat dipadu cokelat sogan dan aksen emas antik untuk nuansa sakral yang berkelas.',
    layoutVariant: 'centered-classic',
    pageBg: '#F7F3EB',
    surfaceBg: '#EFE9DD',
    surfaceAltBg: '#FFFFFF',
    textPrimary: '#241C16',
    textSecondary: '#54463A',
    textMuted: '#7E6E5E',
    accentBg: '#8A6B3F',
    accentText: '#8A6B3F',
    accentBorder: '#C7B293',
    borderSubtle: 'rgba(36, 28, 22, 0.12)',
    buttonBg: '#241C16',
    buttonText: '#F7F3EB',
    isDark: false,
    swatchColors: ['#F7F3EB', '#8A6B3F', '#241C16'],
  },
  {
    id: 'botanical',
    name: 'Botanical Ivory',
    subtitle: 'Taman Alabaster & Sage',
    recommendedFor: 'Garden Party & Semi-Outdoor',
    description:
      'Kanvas putih gading bersih dengan sentuhan hijau sage teduh, cocok untuk resepsi taman dan siang hari.',
    layoutVariant: 'editorial-arch',
    pageBg: '#F9FAF7',
    surfaceBg: '#EFF2EC',
    surfaceAltBg: '#FFFFFF',
    textPrimary: '#1A261E',
    textSecondary: '#3E5145',
    textMuted: '#6A7C70',
    accentBg: '#365542',
    accentText: '#365542',
    accentBorder: '#B7C6BA',
    borderSubtle: 'rgba(26, 38, 30, 0.11)',
    buttonBg: '#274232',
    buttonText: '#F9FAF7',
    isDark: false,
    swatchColors: ['#F9FAF7', '#365542', '#1A261E'],
  },
  {
    id: 'celadon',
    name: 'Pesisir Celadon',
    subtitle: 'Biru Langit & Porselen',
    recommendedFor: 'Intimate Wedding & Hotel Ballroom',
    description:
      'Nuansa biru porselen yang tenang dengan kontras biru dongker tegas untuk tampilan modern minimalis.',
    layoutVariant: 'minimal-monolith',
    pageBg: '#F4F7FA',
    surfaceBg: '#E9EFF5',
    surfaceAltBg: '#FFFFFF',
    textPrimary: '#142233',
    textSecondary: '#384C63',
    textMuted: '#64768C',
    accentBg: '#2C5282',
    accentText: '#2C5282',
    accentBorder: '#B8C9DC',
    borderSubtle: 'rgba(20, 34, 51, 0.11)',
    buttonBg: '#142233',
    buttonText: '#F4F7FA',
    isDark: false,
    swatchColors: ['#F4F7FA', '#2C5282', '#142233'],
  },
  {
    id: 'noir',
    name: 'Editorial Noir',
    subtitle: 'Monokrom Malam & Sampanye',
    recommendedFor: 'Resepsi Malam & Gala Dinner',
    description:
      'Atmosfer malam yang intim dengan latar obsidian pekat, tipografi tajam, dan aksen sampanye hangat.',
    layoutVariant: 'minimal-monolith',
    pageBg: '#111110',
    surfaceBg: '#1B1A18',
    surfaceAltBg: '#23211E',
    textPrimary: '#F3EFE8',
    textSecondary: '#C8C0B4',
    textMuted: '#928A7E',
    accentBg: '#C8AE82',
    accentText: '#D6BC90',
    accentBorder: 'rgba(214, 188, 144, 0.35)',
    borderSubtle: 'rgba(243, 239, 232, 0.12)',
    buttonBg: '#D6BC90',
    buttonText: '#111110',
    isDark: true,
    swatchColors: ['#111110', '#D6BC90', '#F3EFE8'],
  },
];

export function getTemplateById(id: ThemeId): InvitationTemplateDefinition {
  return (
    INVITATION_TEMPLATES.find((t) => t.id === id) ?? INVITATION_TEMPLATES[0]
  );
}
