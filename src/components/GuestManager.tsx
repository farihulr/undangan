import React, { useMemo, useState } from 'react';
import { Check, Copy, ExternalLink, Plus, Search, Send, Trash2 } from 'lucide-react';
import { GuestEntry, WeddingConfig } from '../types/wedding';
import {
  buildGuestInvitationUrl,
  buildWhatsappMessage,
  buildWhatsappShareUrl,
} from '../utils/calendar';

interface GuestManagerProps {
  projectId: string;
  config: WeddingConfig;
  onChange: (updater: (prev: WeddingConfig) => WeddingConfig) => void;
  onPreviewAsGuest: (guestName: string) => void;
}

export const GuestManager: React.FC<GuestManagerProps> = ({
  projectId,
  config,
  onChange,
  onPreviewAsGuest,
}) => {
  const [name, setName] = useState('');
  const [group, setGroup] = useState('Keluarga & Sahabat');
  const [phone, setPhone] = useState('');
  const [invitedCount, setInvitedCount] = useState(2);
  const [search, setSearch] = useState('');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const filteredGuests = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return config.guests;
    return config.guests.filter(
      (g) =>
        g.name.toLowerCase().includes(q) ||
        g.group.toLowerCase().includes(q)
    );
  }, [config.guests, search]);

  const handleAddGuest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const newGuest: GuestEntry = {
      id: `guest-${Date.now()}`,
      name: name.trim(),
      group: group.trim() || 'Umum',
      phone: phone.trim(),
      invitedCount: Math.max(1, invitedCount),
    };
    onChange((prev) => ({
      ...prev,
      guests: [newGuest, ...prev.guests],
    }));
    setName('');
    setPhone('');
  };

  const copyText = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey(null), 2000);
  };

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-stone-200 pb-6">
        <div>
          <h1 className="font-editorial text-3xl sm:text-4xl font-medium text-stone-900">
            Daftar Tamu &amp; Bagikan ke WhatsApp
          </h1>
          <p className="text-sm text-stone-600 mt-1.5 max-w-2xl">
            Buat tautan undangan personal untuk setiap tamu agar nama mereka langsung tampil di sampul undangan, lalu kirim langsung melalui WhatsApp atau salin pesannya.
          </p>
        </div>
        <div className="text-xs text-stone-500 font-mono-num">
          {config.guests.length} Tamu Terdaftar · {config.guests.reduce((acc, g) => acc + g.invitedCount, 0)} Total Kuota Kursi
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[360px_1fr] gap-8 items-start">
        {/* Left: Add Guest & WA Template */}
        <div className="space-y-6">
          <form
            onSubmit={handleAddGuest}
            className="bg-white border border-stone-200 rounded-xl p-5 space-y-4"
          >
            <h2 className="text-sm font-semibold text-stone-900">Tambah Tamu Baru</h2>
            <div>
              <label className="block text-xs font-medium text-stone-600 mb-1">
                Nama Tamu / Instansi
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Contoh: Ibu Sarah & Keluarga"
                className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg focus:outline-none focus:border-stone-900"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-stone-600 mb-1">
                  Kategori
                </label>
                <input
                  type="text"
                  value={group}
                  onChange={(e) => setGroup(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-stone-600 mb-1">
                  Kuota Orang
                </label>
                <input
                  type="number"
                  min={1}
                  max={10}
                  value={invitedCount}
                  onChange={(e) => setInvitedCount(Number(e.target.value))}
                  className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg font-mono-num"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-stone-600 mb-1">
                No. WhatsApp (Opsional)
              </label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="0812..."
                className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg font-mono-num"
              />
            </div>

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 min-h-[42px] px-4 py-2 text-sm font-semibold bg-stone-900 text-white rounded-lg hover:bg-stone-800 transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Tambahkan ke Daftar</span>
            </button>
          </form>

          <div className="bg-white border border-stone-200 rounded-xl p-5 space-y-3">
            <h2 className="text-sm font-semibold text-stone-900">Template Pesan WhatsApp</h2>
            <p className="text-xs text-stone-500 leading-relaxed">
              Variabel tersedia: {'{nama_tamu}'}, {'{mempelai_pria}'}, {'{mempelai_wanita}'}, {'{tanggal_acara}'}, {'{link_undangan}'}.
            </p>
            <textarea
              rows={7}
              value={config.whatsappTemplate}
              onChange={(e) =>
                onChange((prev) => ({ ...prev, whatsappTemplate: e.target.value }))
              }
              className="w-full px-3 py-2 text-xs leading-relaxed border border-stone-200 rounded-lg focus:outline-none focus:border-stone-900"
            />
          </div>
        </div>

        {/* Right: Guest Table */}
        <div className="bg-white border border-stone-200 rounded-xl overflow-hidden">
          <div className="p-4 border-b border-stone-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-sm">
              <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari nama tamu atau kategori..."
                className="w-full pl-9 pr-3 py-2 text-sm border border-stone-200 rounded-lg focus:outline-none focus:border-stone-900"
              />
            </div>
            <span className="text-xs text-stone-500 font-mono-num">
              Menampilkan {filteredGuests.length} tamu
            </span>
          </div>

          {filteredGuests.length === 0 ? (
            <div className="p-10 text-center">
              <p className="text-sm font-medium text-stone-800">Belum ada tamu yang cocok</p>
              <p className="text-xs text-stone-500 mt-1">
                Tambahkan tamu baru melalui formulir di sebelah kiri untuk membuat link undangan personal.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-stone-200">
              {filteredGuests.map((guest) => {
                const link = buildGuestInvitationUrl(guest.name, projectId);
                const waMsg = buildWhatsappMessage(config, guest.name, projectId);
                const waHref = buildWhatsappShareUrl(
                  config,
                  guest.name,
                  guest.phone,
                  projectId
                );
                const linkCopied = copiedKey === `link-${guest.id}`;
                const waCopied = copiedKey === `wa-${guest.id}`;

                return (
                  <div
                    key={guest.id}
                    className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-stone-50/70 transition-colors"
                  >
                    <div className="min-w-0">
                      <h3 className="text-sm font-semibold text-stone-900 truncate">
                        {guest.name}
                      </h3>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500 mt-1">
                        <span>{guest.group}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-num">{guest.invitedCount} Kursi</span>
                        {guest.phone && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono-num">{guest.phone}</span>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <a
                        href={waHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold bg-emerald-700 text-white rounded-lg hover:bg-emerald-800 whitespace-nowrap"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>Kirim WA</span>
                      </a>

                      <button
                        type="button"
                        onClick={() => copyText(`wa-${guest.id}`, waMsg)}
                        className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border border-stone-200 bg-white rounded-lg hover:bg-stone-50 cursor-pointer whitespace-nowrap"
                      >
                        {waCopied ? <Check className="w-3.5 h-3.5 text-emerald-700" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{waCopied ? 'Teks Tersalin' : 'Salin Teks'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => copyText(`link-${guest.id}`, link)}
                        className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border border-stone-200 bg-white rounded-lg hover:bg-stone-50 cursor-pointer whitespace-nowrap"
                      >
                        {linkCopied ? <Check className="w-3.5 h-3.5 text-emerald-700" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{linkCopied ? 'Link Tersalin' : 'Link'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onPreviewAsGuest(guest.name)}
                        className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium bg-stone-900 text-white rounded-lg hover:bg-stone-800 cursor-pointer whitespace-nowrap"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>Buka</span>
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          onChange((prev) => ({
                            ...prev,
                            guests: prev.guests.filter((g) => g.id !== guest.id),
                          }))
                        }
                        aria-label={`Hapus ${guest.name}`}
                        className="p-2 text-stone-400 hover:text-red-600 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
