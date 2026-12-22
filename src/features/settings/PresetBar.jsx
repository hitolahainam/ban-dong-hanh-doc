import { Check, Eye, EyeOff, Minus, Plus, SlidersHorizontal, Sparkles } from 'lucide-react';
import { READING_PRESETS } from '../../core/presets';

const PRESET_SWATCHES = {
  default: { bg: '#ffffff', dot: '#2563eb' },
  dyslexia: { bg: '#faf3e0', dot: '#c2590a' },
  'low-vision': { bg: '#0b1120', dot: '#fde047' },
  'slow-learner': { bg: '#eaf4fb', dot: '#0284c7' },
};

const LINE_HEIGHT_OPTIONS = [
  { label: 'Gọn', value: 1.5 },
  { label: 'Thoáng', value: 1.9 },
  { label: 'Rộng', value: 2.2 },
];

export default function PresetBar({ profile, onSelectPreset, onUpdateProfile }) {
  return (
    <section
      className="card-elevated rounded-3xl p-5 sm:p-6 space-y-5"
      aria-label="Tùy chỉnh hiển thị và hồ sơ nhanh"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 font-bold text-base sm:text-lg">
          <span
            className="p-1.5 rounded-xl"
            style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
          >
            <Sparkles className="w-4 h-4" />
          </span>
          <span>Chọn nhanh chế độ hỗ trợ 1 chạm</span>
        </div>
        <span className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
          Tự động lưu cho lần đọc sau
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {READING_PRESETS.map((preset) => {
          const active = profile.presetId === preset.id;
          const swatch = PRESET_SWATCHES[preset.id] || PRESET_SWATCHES.default;
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => onSelectPreset(preset)}
              className={`relative text-left p-4 rounded-2xl border-2 transition-all cursor-pointer active:scale-[0.98] ${
                active ? 'shadow-md' : 'hover:-translate-y-0.5'
              }`}
              style={{
                backgroundColor: active ? 'var(--focus-bg)' : 'var(--bg-subtle)',
                borderColor: active ? 'var(--accent)' : 'transparent',
              }}
            >
              <div className="flex items-center justify-between mb-2">
                <span
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border border-black/10"
                  style={{ backgroundColor: swatch.bg, color: swatch.dot }}
                >
                  <span
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: swatch.dot }}
                  />
                  Aa
                </span>
                {active && (
                  <span
                    className="w-6 h-6 rounded-full flex items-center justify-center text-white"
                    style={{ backgroundColor: 'var(--accent)' }}
                  >
                    <Check className="w-3.5 h-3.5" />
                  </span>
                )}
              </div>
              <div className="font-bold text-sm sm:text-base leading-snug">
                {preset.label}
              </div>
              <p
                className="text-xs mt-1.5 leading-relaxed"
                style={{ color: 'var(--text-muted)' }}
              >
                {preset.description}
              </p>
            </button>
          );
        })}
      </div>

      {/* Thanh tinh chỉnh nhanh */}
      <div
        className="flex flex-wrap items-center gap-4 pt-4 border-t"
        style={{ borderColor: 'var(--border-soft)' }}
      >
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="w-4 h-4" style={{ color: 'var(--text-muted)' }} />
          <span className="text-sm font-semibold">Cỡ chữ:</span>
          <div
            className="inline-flex items-center rounded-xl p-1 gap-1"
            style={{ backgroundColor: 'var(--bg-subtle)' }}
          >
            <button
              type="button"
              onClick={() =>
                onUpdateProfile({ fontSize: Math.max(16, profile.fontSize - 2) })
              }
              className="p-2 rounded-lg cursor-pointer hover:opacity-80 active:scale-95"
              style={{ backgroundColor: 'var(--bg-card)' }}
              aria-label="Giảm cỡ chữ"
            >
              <Minus className="w-4 h-4" />
            </button>
            <span className="w-12 text-center font-bold text-sm">{profile.fontSize}px</span>
            <button
              type="button"
              onClick={() =>
                onUpdateProfile({ fontSize: Math.min(36, profile.fontSize + 2) })
              }
              className="p-2 rounded-lg cursor-pointer hover:opacity-80 active:scale-95"
              style={{ backgroundColor: 'var(--bg-card)' }}
              aria-label="Tăng cỡ chữ"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold">Giãn dòng:</span>
          <div
            className="inline-flex items-center rounded-xl p-1 gap-1"
            style={{ backgroundColor: 'var(--bg-subtle)' }}
          >
            {LINE_HEIGHT_OPTIONS.map((opt) => {
              const isSelected = Math.abs(profile.lineHeight - opt.value) < 0.15;
              return (
                <button
                  key={opt.label}
                  type="button"
                  onClick={() => onUpdateProfile({ lineHeight: opt.value })}
                  className="px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition"
                  style={{
                    backgroundColor: isSelected ? 'var(--accent)' : 'transparent',
                    color: isSelected ? '#ffffff' : 'var(--text-main)',
                  }}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        <button
          type="button"
          onClick={() => onUpdateProfile({ rulerEnabled: !profile.rulerEnabled })}
          className="ml-auto flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-sm border-2 cursor-pointer transition active:scale-[0.98]"
          style={{
            backgroundColor: profile.rulerEnabled ? 'var(--accent)' : 'var(--bg-card)',
            color: profile.rulerEnabled ? '#ffffff' : 'var(--text-main)',
            borderColor: 'var(--accent)',
          }}
        >
          {profile.rulerEnabled ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
          <span>{profile.rulerEnabled ? 'Đang bật Soi dòng' : 'Bật Soi dòng / Che nhiễu'}</span>
        </button>
      </div>
    </section>
  );
}