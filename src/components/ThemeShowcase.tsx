import React from 'react';
import { Check, Eye } from 'lucide-react';
import { INVITATION_TEMPLATES } from '../registry/templates';
import { ThemeId, WeddingConfig } from '../types/wedding';
import { formatShortDate } from '../utils/calendar';

interface ThemeShowcaseProps {
  config: WeddingConfig;
  onSelectTheme: (themeId: ThemeId) => void;
  onOpenGuestPreview: () => void;
}

export const ThemeShowcase: React.FC<ThemeShowcaseProps> = ({
  config,
  onSelectTheme,
  onOpenGuestPreview,
}) => {
  const coupleTitle = `${config.groom.nickname} & ${config.bride.nickname}`;
  const dateText = formatShortDate(config.events.akad.date);

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div className="border-b border-stone-200 pb-6">
        <h1 className="font-editorial text-3xl sm:text-4xl font-medium text-stone-900">
          Galeri Template Undangan
        </h1>
        <p className="text-sm text-stone-600 mt-1.5 max-w-2xl">
          Pilih template visual dari katalog yang tersedia. Seluruh data mempelai, foto, rekening, lagu latar, dan daftar tamu tetap terjaga saat Anda berganti template.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {INVITATION_TEMPLATES.map((t) => {
          const isActive = config.theme === t.id;

          return (
            <div
              key={t.id}
              className={`rounded-xl border overflow-hidden flex flex-col justify-between transition-colors ${
                isActive ? 'border-stone-900 bg-white' : 'border-stone-200 bg-white'
              }`}
            >
              {/* Miniature Template Specimen Card */}
              <div
                className="p-8 text-center border-b flex flex-col items-center justify-center min-h-[240px]"
                style={{
                  backgroundColor: t.pageBg,
                  color: t.textPrimary,
                  borderColor: t.borderSubtle,
                }}
              >
                <p
                  className="text-[11px] uppercase tracking-[0.2em] mb-2"
                  style={{ color: t.accentText }}
                >
                  {config.coverGreeting}
                </p>
                <h2 className="font-editorial text-3xl sm:text-4xl font-medium mb-1">
                  {coupleTitle}
                </h2>
                <p className="text-xs font-mono-num mb-5" style={{ color: t.textMuted }}>
                  {dateText}
                </p>
                <span
                  className="inline-block px-4 py-1.5 rounded-md text-xs font-medium"
                  style={{
                    backgroundColor: t.buttonBg,
                    color: t.buttonText,
                  }}
                >
                  Buka Undangan
                </span>
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between space-y-5">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <h3 className="text-base font-semibold text-stone-900">{t.name}</h3>
                    <div className="flex items-center gap-1">
                      {t.swatchColors.map((hex) => (
                        <span
                          key={hex}
                          className="w-3.5 h-3.5 rounded-full border border-stone-300"
                          style={{ backgroundColor: hex }}
                        />
                      ))}
                    </div>
                  </div>
                  <p className="text-xs text-stone-500 mb-2">
                    {t.subtitle} · {t.recommendedFor}
                  </p>
                  <p className="text-sm text-stone-600 leading-relaxed">{t.description}</p>
                </div>

                <div className="flex items-center gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => onSelectTheme(t.id)}
                    className={`flex-1 inline-flex items-center justify-center gap-1.5 min-h-[40px] px-4 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      isActive
                        ? 'bg-stone-900 text-white'
                        : 'border border-stone-200 text-stone-900 hover:bg-stone-50'
                    }`}
                  >
                    {isActive && <Check className="w-3.5 h-3.5" />}
                    <span>{isActive ? 'Template Aktif' : 'Gunakan Template'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onSelectTheme(t.id);
                      onOpenGuestPreview();
                    }}
                    className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-lg text-xs font-medium border border-stone-200 text-stone-700 hover:bg-stone-50 cursor-pointer whitespace-nowrap"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Pratinjau</span>
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
