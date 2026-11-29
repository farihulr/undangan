import React, { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { GENERATED_IMAGES } from '../data/defaultWedding';
import { UserSession } from '../types/wedding';
import { ResilientImage } from './ResilientImage';

interface AuthGateProps {
  onLogin: (user: UserSession) => void;
  onPreviewSampleInvitation: () => void;
}

export const AuthGate: React.FC<AuthGateProps> = ({
  onLogin,
  onPreviewSampleInvitation,
}) => {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setError('Masukkan alamat email yang valid.');
      return;
    }
    if (password.trim().length < 4) {
      setError('Kata sandi minimal 4 karakter.');
      return;
    }
    const displayName =
      mode === 'register' && name.trim()
        ? name.trim()
        : trimmedEmail.split('@')[0].replace(/[._-]+/g, ' ');

    onLogin({
      id: `user-${Date.now()}`,
      name: displayName.replace(/\b\w/g, (c) => c.toUpperCase()),
      email: trimmedEmail,
      createdAt: new Date().toISOString(),
    });
  };

  const handleQuickDemoLogin = () => {
    onLogin({
      id: 'user-demo-1',
      name: 'Bagas & Nadia',
      email: 'bagas.nadia@kalanikah.demo',
      createdAt: new Date().toISOString(),
    });
  };

  return (
    <div className="min-h-screen bg-[#FAFAF9] text-stone-900 flex flex-col">
      {/* 3-Zone Top Bar */}
      <header className="border-b border-stone-200 bg-white">
        <div className="max-w-[1440px] mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <span className="font-editorial text-2xl font-semibold tracking-tight text-stone-900 whitespace-nowrap shrink-0">
            KalaNikah
          </span>
          <div className="hidden md:flex items-center gap-6 text-sm text-stone-500">
            <span>Studio Undangan Digital</span>
            <span aria-hidden="true">·</span>
            <span>Editor Langsung</span>
            <span aria-hidden="true">·</span>
            <span>Amplop &amp; RSVP</span>
          </div>
          <button
            type="button"
            onClick={onPreviewSampleInvitation}
            className="inline-flex items-center justify-center min-h-[40px] px-4 py-2 text-xs font-semibold border border-stone-200 bg-white text-stone-900 rounded-lg hover:bg-stone-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Lihat Contoh Undangan
          </button>
        </div>
      </header>

      {/* Split Editorial Auth Layout */}
      <main className="flex-1 max-w-[1440px] w-full mx-auto px-6 py-10 lg:py-14 grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-14 items-stretch">
        {/* Left Column: Auth Form */}
        <div className="flex flex-col justify-center max-w-md w-full mx-auto lg:mx-0">
          <p className="text-xs font-medium tracking-[0.16em] uppercase text-stone-500 mb-3">
            Akses Studio Sementara
          </p>
          <h1
            className="font-editorial text-4xl sm:text-5xl font-medium tracking-tight text-stone-900 mb-3"
            style={{ textWrap: 'balance' }}
          >
            Buat undangan pernikahan digital Anda sendiri.
          </h1>
          <p className="text-sm text-stone-600 leading-relaxed mb-8">
            Masuk untuk menyusun undangan, mengunggah foto, mengatur rekening hadiah transfer, dan memantau konfirmasi kehadiran serta komentar tamu secara lokal di peramban Anda.
          </p>

          {/* Segmented Mode Switch */}
          <div className="grid grid-cols-2 gap-1 p-1 bg-stone-200/70 rounded-lg mb-6">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError(null);
              }}
              className={`py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                mode === 'login'
                  ? 'bg-white text-stone-900 shadow-sm'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              Masuk Akun
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setError(null);
              }}
              className={`py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                mode === 'register'
                  ? 'bg-white text-stone-900 shadow-sm'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              Daftar Baru
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1.5">
                  Nama Lengkap / Pasangan
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Contoh: Raka & Citra"
                  className="w-full min-h-[42px] px-3.5 py-2 text-sm bg-white border border-stone-200 rounded-lg focus:outline-none focus:border-stone-900"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-stone-700 mb-1.5">
                Alamat Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@email.com"
                className="w-full min-h-[42px] px-3.5 py-2 text-sm bg-white border border-stone-200 rounded-lg focus:outline-none focus:border-stone-900"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-stone-700 mb-1.5">
                Kata Sandi
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimal 4 karakter"
                className="w-full min-h-[42px] px-3.5 py-2 text-sm bg-white border border-stone-200 rounded-lg focus:outline-none focus:border-stone-900"
              />
            </div>

            {error && (
              <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 text-sm font-semibold bg-stone-900 text-white rounded-lg hover:bg-stone-800 transition-colors cursor-pointer"
            >
              <span>{mode === 'login' ? 'Masuk ke Studio' : 'Buat Akun & Mulai'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="mt-5 pt-5 border-t border-stone-200">
            <button
              type="button"
              onClick={handleQuickDemoLogin}
              className="w-full min-h-[42px] px-4 py-2 text-xs font-semibold border border-stone-300 bg-white text-stone-900 rounded-lg hover:bg-stone-50 transition-colors cursor-pointer"
            >
              Masuk Cepat dengan Akun Demo (Bagas &amp; Nadia)
            </button>
            <p className="text-xs text-stone-500 mt-2.5 text-center">
              Sesi login, foto unggahan, dan komentar tamu disimpan sementara di penyimpanan peramban (localStorage) tanpa database server.
            </p>
          </div>
        </div>

        {/* Right Column: Editorial Visual Showcase */}
        <div className="relative rounded-2xl overflow-hidden border border-stone-200 min-h-[420px] lg:h-full">
          <ResilientImage
            src={GENERATED_IMAGES.heroCouple}
            alt="Pratinjau Studio Undangan Pernikahan KalaNikah"
            className="w-full h-full object-cover"
            fallbackTitle="KalaNikah Studio"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-7 sm:p-9 text-white">
            <p className="text-xs tracking-[0.18em] uppercase text-white/80 mb-2">
              Siap Bagikan dalam Hitungan Menit
            </p>
            <h2 className="font-editorial text-3xl sm:text-4xl font-medium mb-2">
              Tema Editorial, Amplop Digital &amp; RSVP Tamu
            </h2>
            <p className="text-sm text-white/85 max-w-lg leading-relaxed">
              Unggah foto prewedding langsung, atur rekening transfer kado, buat link khusus untuk tiap tamu, dan terima ucapan doa secara langsung.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
};
