import React, { useMemo, useState } from 'react';
import { Download, MessageSquare, Search, Trash2, X } from 'lucide-react';
import { RsvpStatus, WeddingConfig } from '../types/wedding';
import { formatRupiah } from '../utils/imageUpload';

interface RsvpDashboardProps {
  config: WeddingConfig;
  onDeleteRsvp: (id: string) => void;
  onReplyRsvp: (id: string, reply: string) => void;
  onDeleteGiftTransfer: (id: string) => void;
}

export const RsvpDashboard: React.FC<RsvpDashboardProps> = ({
  config,
  onDeleteRsvp,
  onReplyRsvp,
  onDeleteGiftTransfer,
}) => {
  const [activeTab, setActiveTab] = useState<'rsvp' | 'gifts'>('rsvp');
  const [filter, setFilter] = useState<'all' | RsvpStatus>('all');
  const [search, setSearch] = useState('');
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [openReplyId, setOpenReplyId] = useState<string | null>(null);
  const [receiptPreview, setReceiptPreview] = useState<string | null>(null);

  const metrics = useMemo(() => {
    const attending = config.rsvps.filter((r) => r.status === 'hadir');
    const totalAttendingPeople = attending.reduce((sum, r) => sum + r.guestCount, 0);
    const totalGiftAmount = (config.giftTransfers || []).reduce(
      (sum, t) => sum + t.amount,
      0
    );
    return {
      totalResponses: config.rsvps.length,
      attendingResponses: attending.length,
      totalAttendingPeople,
      totalGiftAmount,
    };
  }, [config.rsvps, config.giftTransfers]);

  const filteredRsvps = useMemo(() => {
    return config.rsvps.filter((r) => {
      if (filter !== 'all' && r.status !== filter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          r.name.toLowerCase().includes(q) ||
          r.message.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [config.rsvps, filter, search]);

  const filteredTransfers = useMemo(() => {
    const list = config.giftTransfers || [];
    if (!search.trim()) return list;
    const q = search.toLowerCase();
    return list.filter(
      (t) =>
        t.senderName.toLowerCase().includes(q) ||
        t.bankName.toLowerCase().includes(q) ||
        t.note.toLowerCase().includes(q)
    );
  }, [config.giftTransfers, search]);

  const handleExportCsv = () => {
    if (activeTab === 'gifts') {
      const header = ['Pengirim', 'Rekening Tujuan', 'Nominal', 'Catatan', 'Waktu'];
      const rows = (config.giftTransfers || []).map((t) => [
        `"${t.senderName.replaceAll('"', '""')}"`,
        `"${t.bankName.replaceAll('"', '""')}"`,
        String(t.amount),
        `"${t.note.replaceAll('"', '""')}"`,
        t.createdAt,
      ]);
      const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `hadiah-transfer-${config.groom.nickname.toLowerCase()}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      return;
    }

    const header = ['Nama', 'Status', 'Jumlah Tamu', 'Komentar', 'Balasan', 'Waktu'];
    const rows = config.rsvps.map((r) => [
      `"${r.name.replaceAll('"', '""')}"`,
      r.status,
      String(r.guestCount),
      `"${r.message.replaceAll('"', '""')}"`,
      `"${(r.reply || '').replaceAll('"', '""')}"`,
      r.createdAt,
    ]);
    const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `rsvp-${config.groom.nickname.toLowerCase()}-${config.bride.nickname.toLowerCase()}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-stone-200 pb-6">
        <div>
          <h1 className="font-editorial text-3xl sm:text-4xl font-medium text-stone-900">
            Buku RSVP, Komentar &amp; Hadiah Transfer
          </h1>
          <p className="text-sm text-stone-600 mt-1.5">
            Pantau konfirmasi kehadiran, balas komentar tamu undangan, serta cek catatan transfer hadiah uang yang masuk.
          </p>
        </div>
        <button
          type="button"
          onClick={handleExportCsv}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium border border-stone-200 bg-white rounded-lg hover:bg-stone-50 cursor-pointer whitespace-nowrap self-start md:self-auto"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Unduh CSV</span>
        </button>
      </div>

      {/* 4-column summary strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Respons RSVP', value: String(metrics.totalResponses), unit: 'Entri' },
          { label: 'Konfirmasi Hadir', value: String(metrics.attendingResponses), unit: 'Undangan' },
          { label: 'Estimasi Tamu Hadir', value: String(metrics.totalAttendingPeople), unit: 'Orang' },
          {
            label: 'Total Hadiah Transfer',
            value: formatRupiah(metrics.totalGiftAmount),
            unit: `${(config.giftTransfers || []).length} Transaksi`,
          },
        ].map((item) => (
          <div key={item.label} className="bg-white border border-stone-200 rounded-xl p-5">
            <p className="text-xs text-stone-500">{item.label}</p>
            <div className="flex flex-wrap items-baseline gap-2 mt-2">
              <span className="font-mono-num text-xl sm:text-2xl font-medium text-stone-900">
                {item.value}
              </span>
              <span className="text-xs text-stone-500">{item.unit}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Primary View Switcher: RSVP & Comments vs Gift Transfers */}
      <div className="bg-white border border-stone-200 rounded-xl overflow-hidden">
        <div className="p-4 border-b border-stone-200 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1 p-1 bg-stone-100 rounded-lg">
              <button
                type="button"
                onClick={() => setActiveTab('rsvp')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  activeTab === 'rsvp'
                    ? 'bg-white text-stone-900 shadow-sm'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                RSVP &amp; Komentar ({config.rsvps.length})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('gifts')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  activeTab === 'gifts'
                    ? 'bg-white text-stone-900 shadow-sm'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                Hadiah Transfer ({(config.giftTransfers || []).length})
              </button>
            </div>

            {activeTab === 'rsvp' && (
              <div className="flex items-center gap-1 p-1 bg-stone-100 rounded-lg">
                {[
                  { id: 'all' as const, label: 'Semua' },
                  { id: 'hadir' as const, label: 'Hadir' },
                  { id: 'ragu' as const, label: 'Ragu' },
                  { id: 'tidak-hadir' as const, label: 'Tidak Hadir' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setFilter(tab.id)}
                    className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                      filter === tab.id
                        ? 'bg-white text-stone-900 shadow-sm'
                        : 'text-stone-600 hover:text-stone-900'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="relative w-full lg:w-72">
            <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={
                activeTab === 'rsvp'
                  ? 'Cari nama atau isi komentar...'
                  : 'Cari pengirim atau bank...'
              }
              className="w-full pl-9 pr-3 py-2 text-sm border border-stone-200 rounded-lg focus:outline-none focus:border-stone-900"
            />
          </div>
        </div>

        {/* Tab 1: RSVP & Comments */}
        {activeTab === 'rsvp' && (
          <>
            {filteredRsvps.length === 0 ? (
              <div className="p-10 text-center">
                <p className="text-sm font-medium text-stone-800">
                  Belum ada data RSVP untuk filter ini
                </p>
                <p className="text-xs text-stone-500 mt-1">
                  Coba kirim formulir RSVP di dalam pratinjau undangan untuk melihat hasilnya muncul di sini secara langsung.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-stone-200">
                {filteredRsvps.map((rsvp) => {
                  const statusText =
                    rsvp.status === 'hadir'
                      ? `Hadir · ${rsvp.guestCount} orang`
                      : rsvp.status === 'ragu'
                      ? 'Masih Ragu'
                      : 'Tidak Hadir';
                  const statusColor =
                    rsvp.status === 'hadir'
                      ? 'text-emerald-700'
                      : rsvp.status === 'ragu'
                      ? 'text-amber-700'
                      : 'text-stone-500';

                  const isReplying = openReplyId === rsvp.id;

                  return (
                    <div
                      key={rsvp.id}
                      className="p-5 space-y-3 hover:bg-stone-50/70 transition-colors"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="space-y-1.5 min-w-0">
                          <div className="flex flex-wrap items-center gap-2.5">
                            <h3 className="text-sm font-semibold text-stone-900">
                              {rsvp.name}
                            </h3>
                            <span aria-hidden="true" className="text-stone-300">
                              ·
                            </span>
                            <span className={`text-xs font-medium ${statusColor}`}>
                              {statusText}
                            </span>
                          </div>
                          <p className="text-sm text-stone-600 leading-relaxed">
                            &ldquo;{rsvp.message}&rdquo;
                          </p>
                          {rsvp.reply && (
                            <p className="text-xs text-stone-700 bg-stone-100 rounded-lg px-3 py-2 mt-2">
                              <span className="font-semibold">Balasan Anda: </span>
                              {rsvp.reply}
                            </p>
                          )}
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              setOpenReplyId(isReplying ? null : rsvp.id);
                              setReplyDrafts((prev) => ({
                                ...prev,
                                [rsvp.id]: prev[rsvp.id] ?? rsvp.reply ?? '',
                              }));
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-stone-600 hover:text-stone-900 border border-stone-200 rounded-lg bg-white cursor-pointer"
                          >
                            <MessageSquare className="w-3.5 h-3.5" />
                            <span>{rsvp.reply ? 'Ubah Balasan' : 'Balas'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteRsvp(rsvp.id)}
                            aria-label={`Hapus ucapan dari ${rsvp.name}`}
                            className="p-2 text-stone-400 hover:text-red-600 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      {isReplying && (
                        <form
                          onSubmit={(e) => {
                            e.preventDefault();
                            onReplyRsvp(rsvp.id, (replyDrafts[rsvp.id] || '').trim());
                            setOpenReplyId(null);
                          }}
                          className="flex items-center gap-2 pt-1"
                        >
                          <input
                            type="text"
                            value={replyDrafts[rsvp.id] || ''}
                            onChange={(e) =>
                              setReplyDrafts((prev) => ({
                                ...prev,
                                [rsvp.id]: e.target.value,
                              }))
                            }
                            placeholder="Tulis balasan untuk komentar tamu ini..."
                            className="flex-1 px-3 py-2 text-xs border border-stone-200 rounded-lg focus:outline-none focus:border-stone-900"
                          />
                          <button
                            type="submit"
                            className="px-3.5 py-2 text-xs font-semibold bg-stone-900 text-white rounded-lg hover:bg-stone-800 cursor-pointer whitespace-nowrap"
                          >
                            Simpan Balasan
                          </button>
                        </form>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}

        {/* Tab 2: Gift Transfers */}
        {activeTab === 'gifts' && (
          <>
            {filteredTransfers.length === 0 ? (
              <div className="p-10 text-center">
                <p className="text-sm font-medium text-stone-800">
                  Belum ada catatan hadiah transfer
                </p>
                <p className="text-xs text-stone-500 mt-1">
                  Ketika tamu mengisi konfirmasi transfer uang di undangan, catatannya akan tampil di sini.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-stone-200">
                {filteredTransfers.map((tf) => (
                  <div
                    key={tf.id}
                    className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-stone-50/70 transition-colors"
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <h3 className="text-sm font-semibold text-stone-900">
                          {tf.senderName}
                        </h3>
                        <span aria-hidden="true" className="text-stone-300">
                          ·
                        </span>
                        <span className="text-xs font-medium text-stone-600">
                          {tf.bankName}
                        </span>
                      </div>
                      <p className="text-xs text-stone-600">{tf.note}</p>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <span className="font-mono-num text-sm font-semibold text-emerald-700">
                        {formatRupiah(tf.amount)}
                      </span>
                      {tf.receiptPhoto && (
                        <button
                          type="button"
                          onClick={() => setReceiptPreview(tf.receiptPhoto || null)}
                          className="px-2.5 py-1.5 text-xs font-medium border border-stone-200 rounded-lg bg-white hover:bg-stone-50 cursor-pointer"
                        >
                          Lihat Bukti
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onDeleteGiftTransfer(tf.id)}
                        aria-label={`Hapus catatan transfer dari ${tf.senderName}`}
                        className="p-2 text-stone-400 hover:text-red-600 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>

      {/* Receipt Lightbox */}
      {receiptPreview && (
        <div
          className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4"
          onClick={() => setReceiptPreview(null)}
        >
          <button
            type="button"
            onClick={() => setReceiptPreview(null)}
            aria-label="Tutup bukti transfer"
            className="absolute top-5 right-5 w-10 h-10 rounded-full bg-white/15 text-white flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
          <img
            src={receiptPreview}
            alt="Bukti Transfer Tamu"
            className="max-h-[80vh] w-auto rounded-lg"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
};
