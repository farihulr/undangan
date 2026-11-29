import React, { useState } from 'react';
import { Plus, RotateCcw, Trash2, Upload } from 'lucide-react';
import { WEDDING_SONGS } from '../registry/songs';
import { INVITATION_TEMPLATES } from '../registry/templates';
import { EventDetail, MusicTrackId, WeddingConfig } from '../types/wedding';
import { weddingAudio } from '../utils/audioPlayer';
import { resizeImageToDataUrl } from '../utils/imageUpload';

interface StudioEditorProps {
  config: WeddingConfig;
  onChange: (updater: (prev: WeddingConfig) => WeddingConfig) => void;
  onReset: () => void;
}

type EditorTab = 'tema' | 'mempelai' | 'acara' | 'cerita' | 'amplop';

export const StudioEditor: React.FC<StudioEditorProps> = ({ config, onChange, onReset }) => {
  const [activeTab, setActiveTab] = useState<EditorTab>('tema');
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [playingTrackId, setPlayingTrackId] = useState<MusicTrackId | null>(null);

  const handlePhotoUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    onSuccess: (dataUrl: string) => void
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError(null);
    try {
      const dataUrl = await resizeImageToDataUrl(file);
      onSuccess(dataUrl);
    } catch {
      setUploadError('Format gambar tidak didukung. Gunakan JPG atau PNG.');
    } finally {
      e.target.value = '';
    }
  };

  const updateEvent = (key: 'akad' | 'resepsi', patch: Partial<EventDetail>) => {
    onChange((prev) => ({
      ...prev,
      events: {
        ...prev.events,
        [key]: {
          ...prev.events[key],
          ...patch,
        },
      },
    }));
  };

  const tabs: { id: EditorTab; label: string }[] = [
    { id: 'tema', label: 'Tema' },
    { id: 'mempelai', label: 'Mempelai' },
    { id: 'acara', label: 'Acara' },
    { id: 'cerita', label: 'Cerita & Galeri' },
    { id: 'amplop', label: 'Amplop & Musik' },
  ];

  return (
    <div className="bg-white border border-stone-200 rounded-xl flex flex-col overflow-hidden">
      {/* Editor Sub-navigation */}
      <div className="px-4 pt-4 pb-3 border-b border-stone-200 flex items-center justify-between gap-3">
        <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-3 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-stone-900 text-white'
                    : 'text-stone-600 hover:text-stone-900 hover:bg-stone-100'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
        <button
          type="button"
          onClick={onReset}
          title="Kembalikan ke data contoh awal"
          className="inline-flex items-center gap-1.5 px-2.5 py-2 text-xs font-medium text-stone-600 hover:text-stone-900 rounded-lg hover:bg-stone-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset</span>
        </button>
      </div>

      {uploadError && (
        <div className="mx-5 mt-4 px-3.5 py-2.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
          {uploadError}
        </div>
      )}

      {/* Editor Body */}
      <div className="p-5 space-y-6 overflow-y-auto max-h-[calc(100vh-220px)]">
        {/* TAB 1: TEMA & SAMPUL */}
        {activeTab === 'tema' && (
          <>
            <div>
              <h3 className="text-sm font-semibold text-stone-900 mb-3">Pilih Template Undangan</h3>
              <div className="grid grid-cols-1 gap-3">
                {INVITATION_TEMPLATES.map((t) => {
                  const selected = config.theme === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => onChange((prev) => ({ ...prev, theme: t.id }))}
                      className={`w-full text-left p-4 rounded-xl border transition-colors cursor-pointer flex items-start justify-between gap-4 ${
                        selected
                          ? 'border-stone-900 bg-stone-50'
                          : 'border-stone-200 hover:border-stone-300 bg-white'
                      }`}
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-semibold text-stone-900">{t.name}</span>
                          <span className="text-xs text-stone-500">· {t.subtitle}</span>
                        </div>
                        <p className="text-xs text-stone-600 mt-1 leading-relaxed">
                          {t.description}
                        </p>
                      </div>
                      <div className="flex items-center gap-1 shrink-0 pt-0.5">
                        {t.swatchColors.map((hex) => (
                          <span
                            key={hex}
                            className="w-4 h-4 rounded-full border border-stone-300"
                            style={{ backgroundColor: hex }}
                          />
                        ))}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-5 border-t border-stone-200 space-y-4">
              <h3 className="text-sm font-semibold text-stone-900">Teks Sampul &amp; Kutipan</h3>
              <div>
                <label className="block text-xs font-medium text-stone-600 mb-1.5">
                  Judul Pembuka Sampul
                </label>
                <input
                  type="text"
                  value={config.coverGreeting}
                  onChange={(e) =>
                    onChange((prev) => ({ ...prev, coverGreeting: e.target.value }))
                  }
                  className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg focus:outline-none focus:border-stone-900"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-600 mb-1.5">
                  Foto Utama Sampul
                </label>
                <div className="flex items-center gap-3">
                  <label className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium border border-stone-200 rounded-lg hover:bg-stone-50 cursor-pointer whitespace-nowrap">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Unggah Foto Sampul</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) =>
                        handlePhotoUpload(e, (url) =>
                          onChange((prev) => ({ ...prev, heroImage: url }))
                        )
                      }
                    />
                  </label>
                  <span className="text-xs text-stone-500 truncate">
                    Rekomendasi rasio lanskap 16:9
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-600 mb-1.5">
                  Kutipan / Doa Pembuka
                </label>
                <textarea
                  rows={3}
                  value={config.quote}
                  onChange={(e) => onChange((prev) => ({ ...prev, quote: e.target.value }))}
                  className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg focus:outline-none focus:border-stone-900"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-600 mb-1.5">
                  Sumber Kutipan
                </label>
                <input
                  type="text"
                  value={config.quoteSource}
                  onChange={(e) =>
                    onChange((prev) => ({ ...prev, quoteSource: e.target.value }))
                  }
                  className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg focus:outline-none focus:border-stone-900"
                />
              </div>
            </div>
          </>
        )}

        {/* TAB 2: MEMPELAI */}
        {activeTab === 'mempelai' && (
          <div className="space-y-8">
            {[
              { key: 'groom' as const, heading: 'Mempelai Pria' },
              { key: 'bride' as const, heading: 'Mempelai Wanita' },
            ].map(({ key, heading }) => {
              const person = config[key];
              const updatePerson = (patch: Partial<typeof person>) =>
                onChange((prev) => ({
                  ...prev,
                  [key]: { ...prev[key], ...patch },
                }));

              return (
                <div key={key} className="space-y-4 pb-6 border-b border-stone-200 last:border-b-0 last:pb-0">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-stone-900">{heading}</h3>
                    <label className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-stone-200 rounded-lg hover:bg-stone-50 cursor-pointer">
                      <Upload className="w-3.5 h-3.5" />
                      <span>Ganti Foto</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) =>
                          handlePhotoUpload(e, (url) => updatePerson({ photo: url }))
                        }
                      />
                    </label>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-stone-600 mb-1">
                        Nama Panggilan
                      </label>
                      <input
                        type="text"
                        value={person.nickname}
                        onChange={(e) => updatePerson({ nickname: e.target.value })}
                        className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg focus:outline-none focus:border-stone-900"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-stone-600 mb-1">
                        Keterangan Anak
                      </label>
                      <input
                        type="text"
                        value={person.childOrder}
                        onChange={(e) => updatePerson({ childOrder: e.target.value })}
                        placeholder="Putra pertama / Putri kedua"
                        className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg focus:outline-none focus:border-stone-900"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-stone-600 mb-1">
                      Nama Lengkap &amp; Gelar
                    </label>
                    <input
                      type="text"
                      value={person.fullName}
                      onChange={(e) => updatePerson({ fullName: e.target.value })}
                      className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg focus:outline-none focus:border-stone-900"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-stone-600 mb-1">
                        Nama Ayah
                      </label>
                      <input
                        type="text"
                        value={person.fatherName}
                        onChange={(e) => updatePerson({ fatherName: e.target.value })}
                        className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg focus:outline-none focus:border-stone-900"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-stone-600 mb-1">
                        Nama Ibu
                      </label>
                      <input
                        type="text"
                        value={person.motherName}
                        onChange={(e) => updatePerson({ motherName: e.target.value })}
                        className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg focus:outline-none focus:border-stone-900"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-stone-600 mb-1">
                      Akun Instagram (Opsional)
                    </label>
                    <input
                      type="text"
                      value={person.instagram}
                      onChange={(e) => updatePerson({ instagram: e.target.value })}
                      className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg focus:outline-none focus:border-stone-900"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* TAB 3: ACARA */}
        {activeTab === 'acara' && (
          <div className="space-y-8">
            {(['akad', 'resepsi'] as const).map((evKey) => {
              const ev = config.events[evKey];
              return (
                <div
                  key={evKey}
                  className="space-y-3.5 pb-6 border-b border-stone-200 last:border-b-0 last:pb-0"
                >
                  <h3 className="text-sm font-semibold text-stone-900">
                    {evKey === 'akad' ? 'Sesi 1: Akad / Pemberkatan' : 'Sesi 2: Resepsi'}
                  </h3>

                  <div>
                    <label className="block text-xs font-medium text-stone-600 mb-1">
                      Judul Sesi
                    </label>
                    <input
                      type="text"
                      value={ev.title}
                      onChange={(e) => updateEvent(evKey, { title: e.target.value })}
                      className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg focus:outline-none focus:border-stone-900"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-stone-600 mb-1">
                        Tanggal
                      </label>
                      <input
                        type="date"
                        value={ev.date}
                        onChange={(e) => updateEvent(evKey, { date: e.target.value })}
                        className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg focus:outline-none focus:border-stone-900"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-stone-600 mb-1">
                        Mulai
                      </label>
                      <input
                        type="time"
                        value={ev.startTime}
                        onChange={(e) => updateEvent(evKey, { startTime: e.target.value })}
                        className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg focus:outline-none focus:border-stone-900"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-stone-600 mb-1">
                        Selesai
                      </label>
                      <input
                        type="time"
                        value={ev.endTime}
                        onChange={(e) => updateEvent(evKey, { endTime: e.target.value })}
                        className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg focus:outline-none focus:border-stone-900"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-stone-600 mb-1">
                      Nama Gedung / Venue
                    </label>
                    <input
                      type="text"
                      value={ev.venueName}
                      onChange={(e) => updateEvent(evKey, { venueName: e.target.value })}
                      className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg focus:outline-none focus:border-stone-900"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-stone-600 mb-1">
                      Alamat Lengkap
                    </label>
                    <textarea
                      rows={2}
                      value={ev.address}
                      onChange={(e) => updateEvent(evKey, { address: e.target.value })}
                      className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg focus:outline-none focus:border-stone-900"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-stone-600 mb-1">
                        Tautan Google Maps
                      </label>
                      <input
                        type="url"
                        value={ev.mapsUrl}
                        onChange={(e) => updateEvent(evKey, { mapsUrl: e.target.value })}
                        className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg focus:outline-none focus:border-stone-900"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-stone-600 mb-1">
                        Dress Code
                      </label>
                      <input
                        type="text"
                        value={ev.dressCode}
                        onChange={(e) => updateEvent(evKey, { dressCode: e.target.value })}
                        className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg focus:outline-none focus:border-stone-900"
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* TAB 4: CERITA & GALERI */}
        {activeTab === 'cerita' && (
          <div className="space-y-8">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-stone-900">Linimasa Kisah Cinta</h3>
                <button
                  type="button"
                  onClick={() =>
                    onChange((prev) => ({
                      ...prev,
                      stories: [
                        ...prev.stories,
                        {
                          id: `story-${Date.now()}`,
                          year: '2026',
                          title: 'Momen Baru',
                          description: 'Ceritakan momen berkesan Anda berdua di sini.',
                        },
                      ],
                    }))
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-stone-900 text-white rounded-lg hover:bg-stone-800 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Tambah Cerita</span>
                </button>
              </div>

              {config.stories.map((story, idx) => (
                <div
                  key={story.id}
                  className="p-4 rounded-xl border border-stone-200 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono-num text-stone-500">
                      Bab {String(idx + 1).padStart(2, '0')}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        onChange((prev) => ({
                          ...prev,
                          stories: prev.stories.filter((s) => s.id !== story.id),
                        }))
                      }
                      aria-label="Hapus cerita"
                      className="text-stone-400 hover:text-red-600 p-1 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="grid grid-cols-[90px_1fr] gap-2.5">
                    <input
                      type="text"
                      value={story.year}
                      onChange={(e) =>
                        onChange((prev) => ({
                          ...prev,
                          stories: prev.stories.map((s) =>
                            s.id === story.id ? { ...s, year: e.target.value } : s
                          ),
                        }))
                      }
                      placeholder="Tahun"
                      className="px-3 py-2 text-sm border border-stone-200 rounded-lg font-mono-num"
                    />
                    <input
                      type="text"
                      value={story.title}
                      onChange={(e) =>
                        onChange((prev) => ({
                          ...prev,
                          stories: prev.stories.map((s) =>
                            s.id === story.id ? { ...s, title: e.target.value } : s
                          ),
                        }))
                      }
                      placeholder="Judul momen"
                      className="px-3 py-2 text-sm border border-stone-200 rounded-lg"
                    />
                  </div>
                  <textarea
                    rows={2}
                    value={story.description}
                    onChange={(e) =>
                      onChange((prev) => ({
                        ...prev,
                        stories: prev.stories.map((s) =>
                          s.id === story.id ? { ...s, description: e.target.value } : s
                        ),
                      }))
                    }
                    className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg"
                  />
                </div>
              ))}
            </div>

            <div className="pt-6 border-t border-stone-200 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-stone-900">Galeri Foto</h3>
                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-stone-900 text-white rounded-lg hover:bg-stone-800 cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  <span>Tambah Foto</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) =>
                      handlePhotoUpload(e, (url) =>
                        onChange((prev) => ({
                          ...prev,
                          gallery: [
                            ...prev.gallery,
                            {
                              id: `gal-${Date.now()}`,
                              url,
                              caption: 'Momen prewedding bersama pasangan.',
                            },
                          ],
                        }))
                      )
                    }
                  />
                </label>
              </div>

              <div className="space-y-3">
                {config.gallery.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center gap-3 p-2.5 rounded-xl border border-stone-200"
                  >
                    <img
                      src={item.url}
                      alt={item.caption}
                      className="w-16 h-12 rounded-lg object-cover shrink-0 bg-stone-100"
                    />
                    <input
                      type="text"
                      value={item.caption}
                      onChange={(e) =>
                        onChange((prev) => ({
                          ...prev,
                          gallery: prev.gallery.map((g) =>
                            g.id === item.id ? { ...g, caption: e.target.value } : g
                          ),
                        }))
                      }
                      className="flex-1 min-w-0 px-2.5 py-1.5 text-xs border border-stone-200 rounded-lg"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        onChange((prev) => ({
                          ...prev,
                          gallery: prev.gallery.filter((g) => g.id !== item.id),
                        }))
                      }
                      aria-label="Hapus foto"
                      className="text-stone-400 hover:text-red-600 p-1.5 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: AMPLOP & MUSIK */}
        {activeTab === 'amplop' && (
          <div className="space-y-8">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-stone-900">Rekening Amplop Digital</h3>
                <button
                  type="button"
                  onClick={() =>
                    onChange((prev) => ({
                      ...prev,
                      gifts: [
                        ...prev.gifts,
                        {
                          id: `gift-${Date.now()}`,
                          bankName: 'Bank BRI / E-Wallet',
                          accountNumber: '0000000000',
                          accountHolder: config.groom.fullName,
                        },
                      ],
                    }))
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-stone-900 text-white rounded-lg hover:bg-stone-800 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Tambah Rekening</span>
                </button>
              </div>

              {config.gifts.map((gift) => (
                <div key={gift.id} className="p-4 rounded-xl border border-stone-200 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-stone-500">Akun Tujuan</span>
                    <button
                      type="button"
                      onClick={() =>
                        onChange((prev) => ({
                          ...prev,
                          gifts: prev.gifts.filter((g) => g.id !== gift.id),
                        }))
                      }
                      aria-label="Hapus rekening"
                      className="text-stone-400 hover:text-red-600 p-1 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <input
                      type="text"
                      value={gift.bankName}
                      onChange={(e) =>
                        onChange((prev) => ({
                          ...prev,
                          gifts: prev.gifts.map((g) =>
                            g.id === gift.id ? { ...g, bankName: e.target.value } : g
                          ),
                        }))
                      }
                      placeholder="Nama Bank / E-Wallet"
                      className="px-3 py-2 text-sm border border-stone-200 rounded-lg"
                    />
                    <input
                      type="text"
                      value={gift.accountNumber}
                      onChange={(e) =>
                        onChange((prev) => ({
                          ...prev,
                          gifts: prev.gifts.map((g) =>
                            g.id === gift.id ? { ...g, accountNumber: e.target.value } : g
                          ),
                        }))
                      }
                      placeholder="Nomor Rekening"
                      className="px-3 py-2 text-sm border border-stone-200 rounded-lg font-mono-num"
                    />
                  </div>
                  <input
                    type="text"
                    value={gift.accountHolder}
                    onChange={(e) =>
                      onChange((prev) => ({
                        ...prev,
                        gifts: prev.gifts.map((g) =>
                          g.id === gift.id ? { ...g, accountHolder: e.target.value } : g
                        ),
                      }))
                    }
                    placeholder="Atas Nama"
                    className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg"
                  />
                </div>
              ))}

              <div>
                <label className="block text-xs font-medium text-stone-600 mb-1.5">
                  Alamat Kirim Kado Fisik
                </label>
                <textarea
                  rows={2}
                  value={config.giftAddress}
                  onChange={(e) =>
                    onChange((prev) => ({ ...prev, giftAddress: e.target.value }))
                  }
                  className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg"
                />
              </div>
            </div>

            <div className="pt-6 border-t border-stone-200 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-semibold text-stone-900">Musik Latar Undangan</h3>
                  <p className="text-xs text-stone-500 mt-0.5">
                    Diputar otomatis saat tamu menekan tombol Buka Undangan.
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={config.musicEnabled}
                  onClick={() =>
                    onChange((prev) => ({ ...prev, musicEnabled: !prev.musicEnabled }))
                  }
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border cursor-pointer transition-colors ${
                    config.musicEnabled
                      ? 'bg-stone-900 text-white border-stone-900'
                      : 'bg-white text-stone-600 border-stone-200'
                  }`}
                >
                  {config.musicEnabled ? 'Aktif' : 'Nonaktif'}
                </button>
              </div>

              {config.musicEnabled && (
                <div className="space-y-3">
                  <div className="space-y-2">
                    {WEDDING_SONGS.map((song) => {
                      const selected = config.musicTrack === song.id;
                      const isPlayingThis = playingTrackId === song.id && weddingAudio.getPlaying();
                      return (
                        <div
                          key={song.id}
                          className={`flex items-center justify-between p-3.5 rounded-xl border transition-colors ${
                            selected ? 'border-stone-900 bg-stone-50' : 'border-stone-200'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => {
                              onChange((prev) => ({
                                ...prev,
                                musicTrack: song.id,
                              }));
                              weddingAudio.setTrack(song.id, config.customMusicUrl);
                            }}
                            className="text-left flex-1 cursor-pointer pr-3"
                          >
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-medium text-stone-900">{song.title}</span>
                              <span className="text-xs text-stone-500">· {song.genre}</span>
                            </div>
                            <p className="text-xs text-stone-500 mt-0.5">{song.subtitle}</p>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              if (isPlayingThis) {
                                weddingAudio.stop();
                                setPlayingTrackId(null);
                              } else {
                                onChange((prev) => ({
                                  ...prev,
                                  musicTrack: song.id,
                                }));
                                weddingAudio.start(song.id, config.customMusicUrl);
                                setPlayingTrackId(song.id);
                              }
                            }}
                            className="px-3 py-1.5 text-xs font-medium border border-stone-200 bg-white rounded-lg hover:bg-stone-50 cursor-pointer whitespace-nowrap"
                          >
                            {isPlayingThis ? 'Hentikan' : 'Putar Lagu'}
                          </button>
                        </div>
                      );
                    })}
                  </div>

                  <div className="pt-2">
                    <label className="block text-xs font-medium text-stone-600 mb-1">
                      URL Audio MP3 Kustom (Opsional)
                    </label>
                    <input
                      type="url"
                      value={config.customMusicUrl || ''}
                      onChange={(e) =>
                        onChange((prev) => ({ ...prev, customMusicUrl: e.target.value }))
                      }
                      placeholder="https://contoh.com/lagu-pernikahan.mp3"
                      className="w-full px-3 py-2 text-xs border border-stone-200 rounded-lg focus:outline-none focus:border-stone-900"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
