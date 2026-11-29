import React, { useState } from 'react';
import { Check, Copy, Send, X } from 'lucide-react';
import { WeddingConfig } from '../types/wedding';
import {
  buildGuestInvitationUrl,
  buildWhatsappMessage,
  buildWhatsappShareUrl,
} from '../utils/calendar';

interface ShareWhatsappModalProps {
  isOpen: boolean;
  onClose: () => void;
  projectId: string;
  config: WeddingConfig;
}

export const ShareWhatsappModal: React.FC<ShareWhatsappModalProps> = ({
  isOpen,
  onClose,
  projectId,
  config,
}) => {
  const [guestName, setGuestName] = useState(
    config.guests[0]?.name || 'Bapak/Ibu/Saudara/i'
  );
  const [phone, setPhone] = useState('');
  const [copied, setCopied] = useState<'link' | 'msg' | null>(null);

  if (!isOpen) return null;

  const invitationLink = buildGuestInvitationUrl(guestName.trim() || 'Tamu Undangan', projectId);
  const messagePreview = buildWhatsappMessage(
    config,
    guestName.trim() || 'Tamu Undangan',
    projectId
  );
  const waShareHref = buildWhatsappShareUrl(
    config,
    guestName.trim() || 'Tamu Undangan',
    phone,
    projectId
  );

  const handleCopy = async (type: 'link' | 'msg', text: string) => {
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
    setCopied(type);
    window.setTimeout(() => setCopied(null), 2000);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Bagikan Undangan ke WhatsApp"
    >
      <div
        className="w-full max-w-lg bg-white rounded-2xl border border-stone-200 shadow-xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-stone-200 flex items-center justify-between">
          <div>
            <h2 className="font-editorial text-2xl font-medium text-stone-900">
              Bagikan Undangan ke WhatsApp
            </h2>
            <p className="text-xs text-stone-500 mt-0.5">
              Undangan {config.groom.nickname} &amp; {config.bride.nickname}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="p-2 text-stone-400 hover:text-stone-900 rounded-lg cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-stone-700 mb-1">
                Nama Tamu yang Diundang
              </label>
              <input
                type="text"
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                placeholder="Contoh: Rina & Partner"
                className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg focus:outline-none focus:border-stone-900"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-stone-700 mb-1">
                No. WhatsApp (Opsional)
              </label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="0812... (kosongkan untuk pilih kontak)"
                className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg font-mono-num focus:outline-none focus:border-stone-900"
              />
            </div>
          </div>

          {config.guests.length > 0 && (
            <div>
              <p className="text-xs text-stone-500 mb-1.5">Atau pilih dari daftar tamu:</p>
              <select
                value=""
                onChange={(e) => {
                  const found = config.guests.find((g) => g.id === e.target.value);
                  if (found) {
                    setGuestName(found.name);
                    setPhone(found.phone || '');
                  }
                }}
                className="w-full px-3 py-2 text-xs border border-stone-200 rounded-lg bg-stone-50 text-stone-800"
              >
                <option value="">Pilih nama tamu terdaftar...</option>
                {config.guests.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.name} ({g.group})
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-stone-700 mb-1">
              Pratinjau Pesan WhatsApp
            </label>
            <textarea
              readOnly
              rows={6}
              value={messagePreview}
              className="w-full px-3 py-2.5 text-xs leading-relaxed bg-stone-50 border border-stone-200 rounded-lg text-stone-700"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleCopy('link', invitationLink)}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border border-stone-200 rounded-lg hover:bg-stone-50 cursor-pointer"
              >
                {copied === 'link' ? <Check className="w-3.5 h-3.5 text-emerald-700" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied === 'link' ? 'Link Tersalin' : 'Salin Link'}</span>
              </button>
              <button
                type="button"
                onClick={() => handleCopy('msg', messagePreview)}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border border-stone-200 rounded-lg hover:bg-stone-50 cursor-pointer"
              >
                {copied === 'msg' ? <Check className="w-3.5 h-3.5 text-emerald-700" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied === 'msg' ? 'Pesan Tersalin' : 'Salin Pesan'}</span>
              </button>
            </div>

            <a
              href={waShareHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 min-h-[40px] px-4 py-2 text-xs font-semibold bg-emerald-700 text-white rounded-lg hover:bg-emerald-800 whitespace-nowrap"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Kirim via WhatsApp</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
