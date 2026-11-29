import React, { useEffect, useMemo, useState } from 'react';
import {
  CalendarPlus,
  Check,
  Copy,
  Gift,
  Heart,
  MapPin,
  Music,
  Pause,
  Send,
  Upload,
  X,
} from 'lucide-react';
import { getTemplateById } from '../registry/templates';
import {
  GalleryItem,
  GiftTransferEntry,
  RsvpEntry,
  RsvpStatus,
  WeddingConfig,
} from '../types/wedding';
import { weddingAudio } from '../utils/audioPlayer';
import { downloadEventIcs, formatIndonesianDate, formatShortDate } from '../utils/calendar';
import { formatRupiah, resizeImageToDataUrl } from '../utils/imageUpload';
import { ResilientImage } from './ResilientImage';

interface InvitationPreviewProps {
  config: WeddingConfig;
  guestName: string;
  isCompact: boolean;
  isOpened: boolean;
  onOpenInvitation: () => void;
  onAddRsvp: (entry: Omit<RsvpEntry, 'id' | 'createdAt'>) => void;
  onAddGiftTransfer: (entry: Omit<GiftTransferEntry, 'id' | 'createdAt'>) => void;
}

interface CountdownParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isPast: boolean;
}

function getCountdown(targetDate: string, targetTime: string): CountdownParts {
  const target = new Date(`${targetDate}T${targetTime || '08:00'}:00`);
  const diff = target.getTime() - Date.now();
  if (Number.isNaN(diff) || diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isPast: true };
  }
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);
  return { days, hours, minutes, seconds, isPast: false };
}

export const InvitationPreview: React.FC<InvitationPreviewProps> = ({
  config,
  guestName,
  isCompact,
  isOpened,
  onOpenInvitation,
  onAddRsvp,
  onAddGiftTransfer,
}) => {
  const palette = getTemplateById(config.theme);
  const coupleTitle = `${config.groom.nickname} & ${config.bride.nickname}`;

  const [countdown, setCountdown] = useState<CountdownParts>(() =>
    getCountdown(config.events.akad.date, config.events.akad.startTime)
  );
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [lightboxItem, setLightboxItem] = useState<GalleryItem | null>(null);
  const [musicPlaying, setMusicPlaying] = useState<boolean>(false);

  // Digital gift transfer confirmation state
  const [showGiftForm, setShowGiftForm] = useState<boolean>(false);
  const [giftSender, setGiftSender] = useState<string>(
    guestName !== 'Tamu Undangan' ? guestName : ''
  );
  const [giftBank, setGiftBank] = useState<string>(config.gifts[0]?.bankName || 'Transfer Bank');
  const [giftAmount, setGiftAmount] = useState<number>(250000);
  const [giftNote, setGiftNote] = useState<string>('');
  const [giftReceipt, setGiftReceipt] = useState<string>('');
  const [giftSuccess, setGiftSuccess] = useState<boolean>(false);

  // RSVP & Comment form state
  const [rsvpName, setRsvpName] = useState<string>(guestName !== 'Tamu Undangan' ? guestName : '');
  const [rsvpStatus, setRsvpStatus] = useState<RsvpStatus>('hadir');
  const [rsvpCount, setRsvpCount] = useState<number>(2);
  const [rsvpMessage, setRsvpMessage] = useState<string>('');
  const [rsvpSuccess, setRsvpSuccess] = useState<boolean>(false);

  useEffect(() => {
    setCountdown(getCountdown(config.events.akad.date, config.events.akad.startTime));
    const interval = window.setInterval(() => {
      setCountdown(getCountdown(config.events.akad.date, config.events.akad.startTime));
    }, 1000);
    return () => window.clearInterval(interval);
  }, [config.events.akad.date, config.events.akad.startTime]);

  useEffect(() => {
    if (guestName && guestName !== 'Tamu Undangan') {
      setRsvpName(guestName);
      setGiftSender(guestName);
    }
  }, [guestName]);

  useEffect(() => {
    if (config.gifts.length > 0 && !config.gifts.some((g) => g.bankName === giftBank)) {
      setGiftBank(config.gifts[0].bankName);
    }
  }, [config.gifts, giftBank]);

  useEffect(() => {
    weddingAudio.setTrack(config.musicTrack, config.customMusicUrl);
    if (!config.musicEnabled && musicPlaying) {
      weddingAudio.stop();
      setMusicPlaying(false);
    }
  }, [config.musicTrack, config.customMusicUrl, config.musicEnabled, musicPlaying]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxItem(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleOpen = () => {
    onOpenInvitation();
    if (config.musicEnabled) {
      weddingAudio.start(config.musicTrack, config.customMusicUrl);
      setMusicPlaying(true);
    }
  };

  const toggleMusic = () => {
    if (musicPlaying) {
      weddingAudio.stop();
      setMusicPlaying(false);
    } else {
      weddingAudio.start(config.musicTrack, config.customMusicUrl);
      setMusicPlaying(true);
    }
  };

  const handleCopyText = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const area = document.createElement('textarea');
      area.value = text;
      document.body.appendChild(area);
      area.select();
      document.execCommand('copy');
      document.body.removeChild(area);
    }
    setCopiedId(id);
    window.setTimeout(() => setCopiedId(null), 2200);
  };

  const handleGiftReceiptUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await resizeImageToDataUrl(file, 800, 0.75);
      setGiftReceipt(dataUrl);
    } catch {
      // Ignore invalid image
    } finally {
      e.target.value = '';
    }
  };

  const handleSubmitGiftTransfer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!giftSender.trim() || giftAmount <= 0) return;
    onAddGiftTransfer({
      senderName: giftSender.trim(),
      bankName: giftBank,
      amount: giftAmount,
      note: giftNote.trim() || 'Tanda kasih pernikahan',
      receiptPhoto: giftReceipt || undefined,
    });
    setGiftNote('');
    setGiftReceipt('');
    setShowGiftForm(false);
    setGiftSuccess(true);
    window.setTimeout(() => setGiftSuccess(false), 4000);
  };

  const handleSubmitRsvp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rsvpName.trim() || !rsvpMessage.trim()) return;
    onAddRsvp({
      name: rsvpName.trim(),
      status: rsvpStatus,
      guestCount: rsvpStatus === 'tidak-hadir' ? 0 : Math.max(1, rsvpCount),
      message: rsvpMessage.trim(),
    });
    setRsvpMessage('');
    setRsvpSuccess(true);
    window.setTimeout(() => setRsvpSuccess(false), 3000);
  };

  const formattedEventDate = useMemo(
    () => formatShortDate(config.events.akad.date),
    [config.events.akad.date]
  );

  // 1. COVER GATE / AMPLOP PEMBUKA
  if (!isOpened) {
    return (
      <div
        className="relative w-full h-full min-h-[620px] flex flex-col justify-between overflow-hidden select-none"
        style={{ backgroundColor: palette.pageBg, color: '#FFFFFF' }}
      >
        <div className="absolute inset-0">
          <ResilientImage
            src={config.heroImage}
            alt={`Sampul Undangan ${coupleTitle}`}
            className="w-full h-full object-cover object-center"
            fallbackTitle={coupleTitle}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/45 to-black/35" />
        </div>

        {/* Top Monogram */}
        <div className="relative z-10 pt-10 px-6 text-center">
          <div className="inline-flex flex-col items-center">
            <svg
              width="36"
              height="24"
              viewBox="0 0 36 24"
              fill="none"
              className="mb-3 opacity-85"
              aria-hidden="true"
            >
              <path
                d="M18 2C14.5 8 9 11 2 12C9 13 14.5 16 18 22C21.5 16 27 13 34 12C27 11 21.5 8 18 2Z"
                stroke="currentColor"
                strokeWidth="1.2"
              />
            </svg>
            <p className="text-xs tracking-[0.22em] uppercase text-white/85 font-medium">
              {config.coverGreeting}
            </p>
          </div>
        </div>

        {/* Center / Bottom Invitation Card */}
        <div className="relative z-10 pb-12 px-6 text-center max-w-lg mx-auto w-full">
          <h1
            className="font-editorial text-4xl sm:text-5xl font-medium tracking-tight text-white mb-2"
            style={{ textWrap: 'balance' }}
          >
            {config.groom.nickname} &amp; {config.bride.nickname}
          </h1>
          <p className="text-sm text-white/85 tracking-wide mb-8 font-mono-num">
            {formattedEventDate}
          </p>

          <div className="border border-white/25 bg-black/40 backdrop-blur-md rounded-xl p-5 mb-6">
            <p className="text-xs text-white/75 mb-1">Kepada Yth. Bapak/Ibu/Saudara/i</p>
            <p className="text-base sm:text-lg font-medium text-white tracking-tight">
              {guestName || 'Tamu Undangan'}
            </p>
          </div>

          <button
            type="button"
            onClick={handleOpen}
            className="inline-flex items-center justify-center gap-2.5 min-h-[44px] px-7 py-3 rounded-lg text-sm font-semibold transition-transform duration-200 active:scale-[0.98] cursor-pointer shadow-lg"
            style={{
              backgroundColor: palette.isDark ? palette.accentBg : '#FFFFFF',
              color: palette.isDark ? '#111110' : '#1C1917',
            }}
          >
            <span>Buka Undangan</span>
          </button>
        </div>
      </div>
    );
  }

  // 2. FULL OPENED DIGITAL INVITATION
  return (
    <div
      className="relative w-full min-h-full transition-colors duration-200"
      style={{
        backgroundColor: palette.pageBg,
        color: palette.textPrimary,
      }}
    >
      {/* Floating Audio Toggle */}
      {config.musicEnabled && (
        <button
          type="button"
          onClick={toggleMusic}
          aria-label={musicPlaying ? 'Hentikan musik latar' : 'Putar musik latar'}
          title={musicPlaying ? 'Hentikan musik' : 'Putar musik'}
          className="fixed bottom-5 right-5 z-30 w-11 h-11 rounded-full flex items-center justify-center shadow-md border transition-transform duration-150 active:scale-95 cursor-pointer"
          style={{
            backgroundColor: palette.surfaceAltBg,
            color: palette.textPrimary,
            borderColor: palette.borderSubtle,
          }}
        >
          {musicPlaying ? <Pause className="w-4 h-4" /> : <Music className="w-4 h-4" />}
        </button>
      )}

      {/* Section 1: Hero Editorial */}
      <section className="relative w-full min-h-[520px] flex items-end overflow-hidden">
        <div className="absolute inset-0">
          <ResilientImage
            src={config.heroImage}
            alt={`Foto Utama ${coupleTitle}`}
            className="w-full h-full object-cover object-center"
            fallbackTitle={coupleTitle}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent" />
        </div>
        <div className="relative z-10 w-full max-w-3xl mx-auto px-6 pb-12 pt-28 text-center text-white">
          <p className="text-xs tracking-[0.2em] uppercase text-white/80 mb-3">
            {config.coverGreeting}
          </p>
          <h1
            className="font-editorial text-4xl sm:text-6xl font-medium tracking-tight mb-3"
            style={{ textWrap: 'balance' }}
          >
            {config.groom.nickname} &amp; {config.bride.nickname}
          </h1>
          <div className="flex items-center justify-center gap-3 text-xs sm:text-sm text-white/85">
            <span>{formatIndonesianDate(config.events.akad.date)}</span>
            <span aria-hidden="true">·</span>
            <span>{config.events.akad.venueName}</span>
          </div>
        </div>
      </section>

      {/* Section 2: Quote & Salam Pembuka */}
      <section
        className="px-6 py-14 border-b"
        style={{ borderColor: palette.borderSubtle }}
      >
        <div className="max-w-2xl mx-auto text-center">
          <svg
            width="28"
            height="18"
            viewBox="0 0 36 24"
            fill="none"
            className="mx-auto mb-5"
            style={{ color: palette.accentText }}
            aria-hidden="true"
          >
            <path
              d="M18 2C14.5 8 9 11 2 12C9 13 14.5 16 18 22C21.5 16 27 13 34 12C27 11 21.5 8 18 2Z"
              stroke="currentColor"
              strokeWidth="1.4"
            />
          </svg>
          <blockquote
            className="font-editorial italic text-xl sm:text-2xl leading-relaxed mb-4"
            style={{ color: palette.textPrimary }}
          >
            &ldquo;{config.quote}&rdquo;
          </blockquote>
          <p
            className="text-xs font-medium tracking-[0.14em] uppercase"
            style={{ color: palette.textMuted }}
          >
            {config.quoteSource}
          </p>
        </div>
      </section>

      {/* Section 3: Profil Mempelai */}
      <section
        className="px-6 py-16 border-b"
        style={{ borderColor: palette.borderSubtle }}
      >
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-10">
            <p
              className="text-xs font-medium tracking-[0.18em] uppercase mb-2"
              style={{ color: palette.accentText }}
            >
              Mempelai Berbahagia
            </p>
            <h2
              className="font-editorial text-3xl sm:text-4xl font-medium"
              style={{ color: palette.textPrimary, textWrap: 'balance' }}
            >
              Assalamu&rsquo;alaikum Warahmatullahi Wabarakatuh
            </h2>
            <p
              className="text-sm mt-3 max-w-xl mx-auto leading-relaxed"
              style={{ color: palette.textSecondary }}
            >
              Dengan memohon rahmat dan ridho Allah SWT, kami bermaksud mengundang Bapak/Ibu/Saudara/i untuk menghadiri acara pernikahan putra-putri kami:
            </p>
          </div>

          <div
            className={`grid gap-8 ${
              isCompact ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-2'
            }`}
          >
            {[
              { role: 'Mempelai Pria', person: config.groom, connector: 'dari' },
              { role: 'Mempelai Wanita', person: config.bride, connector: 'dari' },
            ].map(({ role, person, connector }) => (
              <div
                key={role}
                className="rounded-xl border overflow-hidden flex flex-col"
                style={{
                  backgroundColor: palette.surfaceAltBg,
                  borderColor: palette.borderSubtle,
                }}
              >
                <div className="aspect-[3/4] w-full overflow-hidden">
                  <ResilientImage
                    src={person.photo}
                    alt={person.fullName}
                    className="w-full h-full object-cover object-top"
                    fallbackTitle={person.fullName}
                  />
                </div>
                <div className="p-6 text-center">
                  <p
                    className="text-xs font-medium tracking-[0.14em] uppercase mb-1.5"
                    style={{ color: palette.accentText }}
                  >
                    {role}
                  </p>
                  <h3
                    className="font-editorial text-2xl sm:text-3xl font-medium mb-2"
                    style={{ color: palette.textPrimary }}
                  >
                    {person.fullName}
                  </h3>
                  <p className="text-sm leading-relaxed mb-3" style={{ color: palette.textSecondary }}>
                    {person.childOrder} {connector}
                    <br />
                    {person.fatherName} &amp; {person.motherName}
                  </p>
                  {person.instagram && (
                    <p className="text-xs font-medium" style={{ color: palette.textMuted }}>
                      {person.instagram}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 4: Hitung Mundur & Rangkaian Acara */}
      <section
        className="px-6 py-16 border-b"
        style={{
          backgroundColor: palette.surfaceBg,
          borderColor: palette.borderSubtle,
        }}
      >
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-10">
            <p
              className="text-xs font-medium tracking-[0.18em] uppercase mb-2"
              style={{ color: palette.accentText }}
            >
              Waktu &amp; Tempat
            </p>
            <h2
              className="font-editorial text-3xl sm:text-4xl font-medium mb-6"
              style={{ color: palette.textPrimary }}
            >
              Rangkaian Acara
            </h2>

            {/* Countdown Strip */}
            <div
              className="inline-grid grid-cols-4 gap-3 sm:gap-5 px-5 py-4 rounded-xl border"
              style={{
                backgroundColor: palette.surfaceAltBg,
                borderColor: palette.borderSubtle,
              }}
            >
              {[
                { label: 'Hari', value: countdown.days },
                { label: 'Jam', value: countdown.hours },
                { label: 'Menit', value: countdown.minutes },
                { label: 'Detik', value: countdown.seconds },
              ].map((item) => (
                <div key={item.label} className="min-w-[54px] sm:min-w-[68px] text-center">
                  <div
                    className="font-mono-num text-2xl sm:text-3xl font-medium"
                    style={{ color: palette.textPrimary }}
                  >
                    {String(item.value).padStart(2, '0')}
                  </div>
                  <div className="text-xs mt-0.5" style={{ color: palette.textMuted }}>
                    {item.label}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div
            className={`grid gap-6 ${
              isCompact ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-2'
            }`}
          >
            {[config.events.akad, config.events.resepsi].map((ev) => (
              <div
                key={ev.id}
                className="rounded-xl border p-6 sm:p-7 flex flex-col justify-between"
                style={{
                  backgroundColor: palette.surfaceAltBg,
                  borderColor: palette.borderSubtle,
                }}
              >
                <div>
                  <h3
                    className="font-editorial text-2xl sm:text-3xl font-medium mb-4"
                    style={{ color: palette.textPrimary }}
                  >
                    {ev.title}
                  </h3>

                  <div className="space-y-3 text-sm" style={{ color: palette.textSecondary }}>
                    <div>
                      <p className="text-xs uppercase tracking-wider mb-0.5" style={{ color: palette.textMuted }}>
                        Hari &amp; Tanggal
                      </p>
                      <p className="font-medium" style={{ color: palette.textPrimary }}>
                        {formatIndonesianDate(ev.date)}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs uppercase tracking-wider mb-0.5" style={{ color: palette.textMuted }}>
                        Pukul
                      </p>
                      <p className="font-mono-num font-medium" style={{ color: palette.textPrimary }}>
                        {ev.startTime} – {ev.endTime} {ev.timezone}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs uppercase tracking-wider mb-0.5" style={{ color: palette.textMuted }}>
                        Lokasi
                      </p>
                      <p className="font-medium" style={{ color: palette.textPrimary }}>
                        {ev.venueName}
                      </p>
                      <p className="mt-0.5 leading-relaxed">{ev.address}</p>
                    </div>
                    {ev.dressCode && (
                      <div>
                        <p className="text-xs uppercase tracking-wider mb-0.5" style={{ color: palette.textMuted }}>
                          Dress Code
                        </p>
                        <p>{ev.dressCode}</p>
                      </div>
                    )}
                  </div>
                </div>

                <div
                  className="flex flex-wrap items-center gap-3 mt-6 pt-5 border-t"
                  style={{ borderColor: palette.borderSubtle }}
                >
                  <a
                    href={ev.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 min-h-[40px] px-4 py-2 rounded-lg text-xs font-semibold transition-opacity hover:opacity-90 whitespace-nowrap"
                    style={{
                      backgroundColor: palette.buttonBg,
                      color: palette.buttonText,
                    }}
                  >
                    <MapPin className="w-3.5 h-3.5" />
                    <span>Petunjuk Arah</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => downloadEventIcs(ev, coupleTitle)}
                    className="inline-flex items-center justify-center gap-2 min-h-[40px] px-4 py-2 rounded-lg text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap"
                    style={{
                      borderColor: palette.borderSubtle,
                      color: palette.textPrimary,
                    }}
                  >
                    <CalendarPlus className="w-3.5 h-3.5" />
                    <span>Simpan Kalender</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 5: Kisah Cinta */}
      {config.stories.length > 0 && (
        <section
          className="px-6 py-16 border-b"
          style={{ borderColor: palette.borderSubtle }}
        >
          <div className="max-w-3xl mx-auto">
            <div className="text-center mb-10">
              <p
                className="text-xs font-medium tracking-[0.18em] uppercase mb-2"
                style={{ color: palette.accentText }}
              >
                Perjalanan Kami
              </p>
              <h2
                className="font-editorial text-3xl sm:text-4xl font-medium"
                style={{ color: palette.textPrimary }}
              >
                Kisah Cinta
              </h2>
            </div>

            <div className="divide-y" style={{ borderColor: palette.borderSubtle }}>
              {config.stories.map((story, idx) => (
                <div
                  key={story.id}
                  className="py-6 first:pt-0 last:pb-0 grid grid-cols-1 sm:grid-cols-[110px_1fr] gap-2 sm:gap-6 items-baseline"
                  style={{ borderColor: palette.borderSubtle }}
                >
                  <div
                    className="flex items-center gap-2 text-xs font-mono-num"
                    style={{ color: palette.accentText }}
                  >
                    <span>{String(idx + 1).padStart(2, '0')}.</span>
                    <span aria-hidden="true">/</span>
                    <span className="font-medium">{story.year}</span>
                  </div>
                  <div>
                    <h3
                      className="font-editorial text-2xl font-medium mb-1.5"
                      style={{ color: palette.textPrimary }}
                    >
                      {story.title}
                    </h3>
                    <p className="text-sm leading-relaxed" style={{ color: palette.textSecondary }}>
                      {story.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Section 6: Galeri Foto */}
      {config.gallery.length > 0 && (
        <section
          className="px-6 py-16 border-b"
          style={{
            backgroundColor: palette.surfaceBg,
            borderColor: palette.borderSubtle,
          }}
        >
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-10">
              <p
                className="text-xs font-medium tracking-[0.18em] uppercase mb-2"
                style={{ color: palette.accentText }}
              >
                Dokumentasi
              </p>
              <h2
                className="font-editorial text-3xl sm:text-4xl font-medium"
                style={{ color: palette.textPrimary }}
              >
                Galeri Momen
              </h2>
            </div>

            <div
              className={`grid gap-4 ${
                isCompact ? 'grid-cols-1' : 'grid-cols-2'
              }`}
            >
              {config.gallery.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setLightboxItem(item)}
                  className="group relative aspect-[4/3] rounded-xl overflow-hidden border text-left cursor-pointer"
                  style={{ borderColor: palette.borderSubtle }}
                >
                  <ResilientImage
                    src={item.url}
                    alt={item.caption}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    fallbackTitle={item.caption}
                  />
                  <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-black/75 via-black/30 to-transparent">
                    <p className="text-xs text-white/90 line-clamp-2">{item.caption}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Section 7: Amplop Digital & Kirim Hadiah Transfer */}
      {config.gifts.length > 0 && (
        <section
          className="px-6 py-16 border-b"
          style={{ borderColor: palette.borderSubtle }}
        >
          <div className="max-w-3xl mx-auto">
            <div className="text-center mb-10">
              <Gift
                className="w-6 h-6 mx-auto mb-3"
                style={{ color: palette.accentText }}
                strokeWidth={1.5}
              />
              <h2
                className="font-editorial text-3xl sm:text-4xl font-medium mb-3"
                style={{ color: palette.textPrimary }}
              >
                Tanda Kasih &amp; Amplop Digital
              </h2>
              <p
                className="text-sm max-w-xl mx-auto leading-relaxed"
                style={{ color: palette.textSecondary }}
              >
                Doa restu Anda merupakan karunia terindah bagi kami. Namun apabila berkenan memberikan tanda kasih, dapat disalurkan melalui rekening berikut dan dikonfirmasi di bawah ini:
              </p>
            </div>

            <div
              className={`grid gap-4 ${
                isCompact ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2'
              }`}
            >
              {config.gifts.map((gift) => {
                const isCopied = copiedId === gift.id;
                return (
                  <div
                    key={gift.id}
                    className="rounded-xl border p-5 flex flex-col justify-between"
                    style={{
                      backgroundColor: palette.surfaceAltBg,
                      borderColor: palette.borderSubtle,
                    }}
                  >
                    <div>
                      <p
                        className="text-xs font-semibold uppercase tracking-wider mb-2"
                        style={{ color: palette.accentText }}
                      >
                        {gift.bankName}
                      </p>
                      <p
                        className="font-mono-num text-xl font-medium mb-1"
                        style={{ color: palette.textPrimary }}
                      >
                        {gift.accountNumber}
                      </p>
                      <p className="text-sm mb-4" style={{ color: palette.textSecondary }}>
                        a.n. {gift.accountHolder}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopyText(gift.id, gift.accountNumber)}
                      className="inline-flex items-center justify-center gap-2 min-h-[40px] px-4 py-2 rounded-lg text-xs font-medium border transition-colors cursor-pointer"
                      style={{
                        borderColor: palette.borderSubtle,
                        color: palette.textPrimary,
                      }}
                    >
                      {isCopied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{isCopied ? 'Nomor Rekening Tersalin' : 'Salin No. Rekening'}</span>
                    </button>
                  </div>
                );
              })}
            </div>

            {config.giftAddress && (
              <div
                className="mt-5 rounded-xl border p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                style={{
                  backgroundColor: palette.surfaceBg,
                  borderColor: palette.borderSubtle,
                }}
              >
                <div>
                  <p
                    className="text-xs font-semibold uppercase tracking-wider mb-1"
                    style={{ color: palette.textMuted }}
                  >
                    Alamat Pengiriman Kado
                  </p>
                  <p className="text-sm leading-relaxed" style={{ color: palette.textPrimary }}>
                    {config.giftAddress}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopyText('gift-address', config.giftAddress)}
                  className="inline-flex items-center justify-center gap-2 min-h-[40px] px-4 py-2 rounded-lg text-xs font-medium border shrink-0 cursor-pointer whitespace-nowrap"
                  style={{
                    backgroundColor: palette.surfaceAltBg,
                    borderColor: palette.borderSubtle,
                    color: palette.textPrimary,
                  }}
                >
                  {copiedId === 'gift-address' ? (
                    <Check className="w-3.5 h-3.5" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  <span>{copiedId === 'gift-address' ? 'Alamat Tersalin' : 'Salin Alamat'}</span>
                </button>
              </div>
            )}

            {/* Interactive Transfer Gift Confirmation */}
            <div className="mt-6 text-center">
              <button
                type="button"
                onClick={() => setShowGiftForm((prev) => !prev)}
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-6 py-2.5 rounded-lg text-xs font-semibold transition-opacity hover:opacity-90 cursor-pointer"
                style={{
                  backgroundColor: palette.buttonBg,
                  color: palette.buttonText,
                }}
              >
                <Gift className="w-4 h-4" />
                <span>
                  {showGiftForm ? 'Tutup Form Konfirmasi Hadiah' : 'Konfirmasi Kirim Hadiah / Transfer'}
                </span>
              </button>

              {giftSuccess && (
                <p className="text-xs font-medium mt-3" style={{ color: palette.accentText }}>
                  Terima kasih banyak! Catatan hadiah transfer Anda telah dikirim ke mempelai.
                </p>
              )}
            </div>

            {showGiftForm && (
              <form
                onSubmit={handleSubmitGiftTransfer}
                className="mt-5 rounded-xl border p-6 space-y-4 text-left"
                style={{
                  backgroundColor: palette.surfaceAltBg,
                  borderColor: palette.borderSubtle,
                }}
              >
                <h3
                  className="font-editorial text-2xl font-medium"
                  style={{ color: palette.textPrimary }}
                >
                  Konfirmasi Pengiriman Hadiah
                </h3>

                <div className={`grid gap-4 ${isCompact ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2'}`}>
                  <div>
                    <label
                      className="block text-xs font-medium mb-1.5"
                      style={{ color: palette.textSecondary }}
                    >
                      Nama Pengirim
                    </label>
                    <input
                      type="text"
                      required
                      value={giftSender}
                      onChange={(e) => setGiftSender(e.target.value)}
                      placeholder="Nama Anda"
                      className="w-full min-h-[42px] px-3.5 py-2 rounded-lg border text-sm bg-transparent"
                      style={{
                        borderColor: palette.borderSubtle,
                        color: palette.textPrimary,
                      }}
                    />
                  </div>
                  <div>
                    <label
                      className="block text-xs font-medium mb-1.5"
                      style={{ color: palette.textSecondary }}
                    >
                      Rekening / E-Wallet Tujuan
                    </label>
                    <select
                      value={giftBank}
                      onChange={(e) => setGiftBank(e.target.value)}
                      className="w-full min-h-[42px] px-3.5 py-2 rounded-lg border text-sm bg-transparent"
                      style={{
                        borderColor: palette.borderSubtle,
                        color: palette.textPrimary,
                      }}
                    >
                      {config.gifts.map((g) => (
                        <option key={g.id} value={g.bankName} className="text-stone-900">
                          {g.bankName} — {g.accountNumber}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    className="block text-xs font-medium mb-1.5"
                    style={{ color: palette.textSecondary }}
                  >
                    Nominal Hadiah ({formatRupiah(giftAmount || 0)})
                  </label>
                  <div className="flex flex-wrap gap-2 mb-2.5">
                    {[100000, 250000, 500000, 1000000].map((preset) => {
                      const active = giftAmount === preset;
                      return (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => setGiftAmount(preset)}
                          className="px-3 py-1.5 rounded-lg text-xs font-mono-num border cursor-pointer transition-colors"
                          style={{
                            backgroundColor: active ? palette.buttonBg : 'transparent',
                            color: active ? palette.buttonText : palette.textSecondary,
                            borderColor: active ? palette.buttonBg : palette.borderSubtle,
                          }}
                        >
                          {formatRupiah(preset)}
                        </button>
                      );
                    })}
                  </div>
                  <input
                    type="number"
                    min={10000}
                    step={10000}
                    required
                    value={giftAmount}
                    onChange={(e) => setGiftAmount(Number(e.target.value))}
                    className="w-full min-h-[42px] px-3.5 py-2 rounded-lg border text-sm font-mono-num bg-transparent"
                    style={{
                      borderColor: palette.borderSubtle,
                      color: palette.textPrimary,
                    }}
                  />
                </div>

                <div>
                  <label
                    className="block text-xs font-medium mb-1.5"
                    style={{ color: palette.textSecondary }}
                  >
                    Catatan / Pesan Singkat
                  </label>
                  <input
                    type="text"
                    value={giftNote}
                    onChange={(e) => setGiftNote(e.target.value)}
                    placeholder="Contoh: Semoga bahagia selalu"
                    className="w-full min-h-[42px] px-3.5 py-2 rounded-lg border text-sm bg-transparent"
                    style={{
                      borderColor: palette.borderSubtle,
                      color: palette.textPrimary,
                    }}
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <label
                    className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border text-xs font-medium cursor-pointer"
                    style={{
                      borderColor: palette.borderSubtle,
                      color: palette.textPrimary,
                    }}
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>{giftReceipt ? 'Bukti Terlampir (Ganti)' : 'Lampirkan Bukti Transfer (Opsional)'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleGiftReceiptUpload}
                    />
                  </label>

                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-2 min-h-[42px] px-5 py-2 rounded-lg text-xs font-semibold cursor-pointer"
                    style={{
                      backgroundColor: palette.buttonBg,
                      color: palette.buttonText,
                    }}
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Kirim Konfirmasi Hadiah</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </section>
      )}

      {/* Section 8: RSVP & Komentar Ucapan Doa */}
      <section className="px-6 py-16">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-10">
            <p
              className="text-xs font-medium tracking-[0.18em] uppercase mb-2"
              style={{ color: palette.accentText }}
            >
              Konfirmasi Kehadiran &amp; Komentar
            </p>
            <h2
              className="font-editorial text-3xl sm:text-4xl font-medium"
              style={{ color: palette.textPrimary }}
            >
              RSVP &amp; Ucapan Doa
            </h2>
          </div>

          <form
            onSubmit={handleSubmitRsvp}
            className="rounded-xl border p-6 mb-10 space-y-4"
            style={{
              backgroundColor: palette.surfaceAltBg,
              borderColor: palette.borderSubtle,
            }}
          >
            <div className={`grid gap-4 ${isCompact ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2'}`}>
              <div>
                <label className="block text-xs font-medium mb-1.5" style={{ color: palette.textSecondary }}>
                  Nama Lengkap
                </label>
                <input
                  type="text"
                  required
                  value={rsvpName}
                  onChange={(e) => setRsvpName(e.target.value)}
                  placeholder="Tulis nama Anda"
                  className="w-full min-h-[42px] px-3.5 py-2 rounded-lg border text-sm bg-transparent focus:outline-none focus:ring-2"
                  style={{
                    borderColor: palette.borderSubtle,
                    color: palette.textPrimary,
                  }}
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1.5" style={{ color: palette.textSecondary }}>
                  Konfirmasi Kehadiran
                </label>
                <div className="grid grid-cols-3 gap-1.5">
                  {[
                    { value: 'hadir' as const, label: 'Hadir' },
                    { value: 'ragu' as const, label: 'Ragu' },
                    { value: 'tidak-hadir' as const, label: 'Tidak Hadir' },
                  ].map((opt) => {
                    const active = rsvpStatus === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setRsvpStatus(opt.value)}
                        className="min-h-[42px] px-2 py-2 rounded-lg text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap"
                        style={{
                          backgroundColor: active ? palette.buttonBg : 'transparent',
                          color: active ? palette.buttonText : palette.textSecondary,
                          borderColor: active ? palette.buttonBg : palette.borderSubtle,
                        }}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {rsvpStatus !== 'tidak-hadir' && (
              <div>
                <label className="block text-xs font-medium mb-1.5" style={{ color: palette.textSecondary }}>
                  Jumlah Tamu yang Hadir
                </label>
                <select
                  value={rsvpCount}
                  onChange={(e) => setRsvpCount(Number(e.target.value))}
                  className="w-full sm:w-48 min-h-[42px] px-3.5 py-2 rounded-lg border text-sm bg-transparent"
                  style={{
                    borderColor: palette.borderSubtle,
                    color: palette.textPrimary,
                  }}
                >
                  {[1, 2, 3, 4, 5].map((n) => (
                    <option key={n} value={n} className="text-stone-900">
                      {n} Orang
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: palette.textSecondary }}>
                Komentar &amp; Doa untuk Mempelai
              </label>
              <textarea
                rows={3}
                required
                value={rsvpMessage}
                onChange={(e) => setRsvpMessage(e.target.value)}
                placeholder="Tuliskan komentar atau doa terbaik Anda..."
                className="w-full px-3.5 py-2.5 rounded-lg border text-sm bg-transparent focus:outline-none focus:ring-2"
                style={{
                  borderColor: palette.borderSubtle,
                  color: palette.textPrimary,
                }}
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-6 py-2.5 rounded-lg text-sm font-semibold cursor-pointer transition-opacity hover:opacity-90"
                style={{
                  backgroundColor: palette.buttonBg,
                  color: palette.buttonText,
                }}
              >
                <Send className="w-4 h-4" />
                <span>Kirim Kehadiran &amp; Komentar</span>
              </button>
              {rsvpSuccess && (
                <span className="text-xs font-medium" style={{ color: palette.accentText }}>
                  Terima kasih, kehadiran &amp; komentar Anda telah tampil di bawah.
                </span>
              )}
            </div>
          </form>

          {/* Guest Comments Feed */}
          <div className="space-y-4">
            <div
              className="flex items-center justify-between text-xs pb-2 border-b"
              style={{ borderColor: palette.borderSubtle, color: palette.textMuted }}
            >
              <span>Komentar &amp; Ucapan Tamu</span>
              <span className="font-mono-num">{config.rsvps.length} Komentar</span>
            </div>
            {config.rsvps.map((rsvp) => {
              const statusLabel =
                rsvp.status === 'hadir'
                  ? `Hadir (${rsvp.guestCount} orang)`
                  : rsvp.status === 'ragu'
                  ? 'Masih Ragu'
                  : 'Tidak Hadir';
              return (
                <div
                  key={rsvp.id}
                  className="py-4 border-b last:border-b-0 space-y-2"
                  style={{ borderColor: palette.borderSubtle }}
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h4 className="font-medium text-sm" style={{ color: palette.textPrimary }}>
                      {rsvp.name}
                    </h4>
                    <span className="text-xs" style={{ color: palette.accentText }}>
                      {statusLabel}
                    </span>
                  </div>
                  <p className="text-sm leading-relaxed" style={{ color: palette.textSecondary }}>
                    &ldquo;{rsvp.message}&rdquo;
                  </p>
                  {rsvp.reply && (
                    <div
                      className="mt-2 pl-3.5 py-1.5 text-xs rounded-md"
                      style={{
                        backgroundColor: palette.surfaceBg,
                        color: palette.textSecondary,
                      }}
                    >
                      <span className="font-semibold" style={{ color: palette.textPrimary }}>
                        Balasan {coupleTitle}:{' '}
                      </span>
                      {rsvp.reply}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer
        className="px-6 py-12 text-center border-t"
        style={{
          backgroundColor: palette.surfaceBg,
          borderColor: palette.borderSubtle,
        }}
      >
        <Heart className="w-4 h-4 mx-auto mb-3 opacity-70" style={{ color: palette.accentText }} />
        <p className="text-xs mb-2" style={{ color: palette.textSecondary }}>
          Merupakan kehormatan dan kebahagiaan bagi kami apabila Anda berkenan hadir.
        </p>
        <h3 className="font-editorial text-2xl font-medium" style={{ color: palette.textPrimary }}>
          {config.groom.nickname} &amp; {config.bride.nickname}
        </h3>
      </footer>

      {/* Lightbox Modal */}
      {lightboxItem && (
        <div
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
          onClick={() => setLightboxItem(null)}
          role="dialog"
          aria-modal="true"
          aria-label="Tampilan penuh foto galeri"
        >
          <button
            type="button"
            onClick={() => setLightboxItem(null)}
            aria-label="Tutup galeri"
            className="absolute top-5 right-5 w-11 h-11 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
          <div
            className="max-w-4xl w-full flex flex-col items-center"
            onClick={(e) => e.stopPropagation()}
          >
            <ResilientImage
              src={lightboxItem.url}
              alt={lightboxItem.caption}
              className="max-h-[80vh] w-auto rounded-lg object-contain"
              fallbackTitle={lightboxItem.caption}
            />
            <p className="text-sm text-white/90 mt-4 text-center">{lightboxItem.caption}</p>
          </div>
        </div>
      )}
    </div>
  );
};
