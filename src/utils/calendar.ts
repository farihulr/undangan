import { EventDetail, WeddingConfig } from '../types/wedding';

const HARI_ID = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const BULAN_ID = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

export function formatIndonesianDate(isoDate: string): string {
  if (!isoDate) return '-';
  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return isoDate;
  const [year, month, day] = parts;
  const d = new Date(year, month - 1, day);
  const dayName = HARI_ID[d.getDay()] ?? '';
  const monthName = BULAN_ID[month - 1] ?? '';
  return `${dayName}, ${day} ${monthName} ${year}`;
}

export function formatShortDate(isoDate: string): string {
  if (!isoDate) return '-';
  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return isoDate;
  const [year, month, day] = parts;
  const monthName = BULAN_ID[month - 1] ?? '';
  return `${day} ${monthName} ${year}`;
}

export function buildGuestInvitationUrl(guestName: string, projectId?: string): string {
  const url = new URL(window.location.href);
  if (projectId) {
    url.searchParams.set('id', projectId);
  }
  url.searchParams.set('to', guestName);
  url.searchParams.set('view', 'invitation');
  return url.toString();
}

export function buildWhatsappMessage(
  config: WeddingConfig,
  guestName: string,
  projectId?: string
): string {
  const link = buildGuestInvitationUrl(guestName, projectId);
  return config.whatsappTemplate
    .replaceAll('{nama_tamu}', guestName)
    .replaceAll('{mempelai_pria}', config.groom.nickname)
    .replaceAll('{mempelai_wanita}', config.bride.nickname)
    .replaceAll('{tanggal_acara}', formatIndonesianDate(config.events.akad.date))
    .replaceAll('{link_undangan}', link);
}

export function normalizeIndonesianPhone(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('0')) return `62${digits.slice(1)}`;
  if (digits.startsWith('8')) return `62${digits}`;
  return digits;
}

export function buildWhatsappShareUrl(
  config: WeddingConfig,
  guestName: string,
  phone?: string,
  projectId?: string
): string {
  const text = buildWhatsappMessage(config, guestName, projectId);
  const normalizedPhone = phone ? normalizeIndonesianPhone(phone) : '';
  const base = normalizedPhone ? `https://wa.me/${normalizedPhone}` : 'https://wa.me/';
  return `${base}?text=${encodeURIComponent(text)}`;
}

export function downloadEventIcs(event: EventDetail, coupleTitle: string) {
  const cleanDate = event.date.replaceAll('-', '');
  const cleanStart = event.startTime.replaceAll(':', '') + '00';
  const cleanEnd = event.endTime.replaceAll(':', '') + '00';

  const icsContent = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//KalaNikah//Undangan Digital//ID',
    'BEGIN:VEVENT',
    `UID:${event.id}-${cleanDate}@kalanikah.demo`,
    `DTSTAMP:${cleanDate}T${cleanStart}`,
    `DTSTART:${cleanDate}T${cleanStart}`,
    `DTEND:${cleanDate}T${cleanEnd}`,
    `SUMMARY:${event.title} - ${coupleTitle}`,
    `LOCATION:${event.venueName}, ${event.address}`,
    `DESCRIPTION:Undangan Pernikahan ${coupleTitle}. Dress code: ${event.dressCode}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${event.id}-${coupleTitle.toLowerCase().replaceAll(/\s+/g, '-')}.ics`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
