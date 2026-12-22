import { useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  Minus,
  Plus,
  SlidersHorizontal,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { READING_PRESETS } from '../../core/presets';
import { VOICE_OPTIONS } from '../../services/ttsService';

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
  const [showAdvanced, setShowAdvanced] = useState(false);

  return (
    <section
      className="card-elevated rounded-3xl p-4 sm:p-5 space-y-4"
      aria-label="Bảng cá nhân hóa đọc"
    >
      {/* 1. Hồ sơ 1 chạm */}
      <div className="space-y-2.5">
        <div className="flex items-center gap-2 font-bold text-sm">
          <Sparkles className="w-4 h-4" style={{ color: 'var(--accent)' }} />
          <span>Chế độ đọc 1 chạm</span>
        </div>

        <div className="grid grid-cols-1 gap-2">
          {READING_PRESETS.map((preset) => {
            const active = profile.presetId === preset.id;
            const swatch = PRESET_SWATCHES[preset.id] || PRESET_SWATCHES.default;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => onSelectPreset(preset)}
                className="flex items-center justify-between gap-2 text-left px-3 py-2.5 rounded-2xl border-2 transition cursor-pointer active:scale-[0.98]"
                style={{
                  backgroundColor: active ? 'var(--focus-bg)' : 'var(--bg-subtle)',
                  borderColor: active ? 'var(--accent)' : 'transparent',
                }}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className="w-7 h-7 rounded-xl flex items-center justify-center text-[11px] font-extrabold border border-black/10 shrink-0"
                    style={{ backgroundColor: swatch.bg, color: swatch.dot }}
                  >
                    Aa
                  </span>
                  <span className="font-bold text-xs sm:text-sm truncate">
                    {preset.label}
                  </span>
                </div>
                {active && (
                  <span
                    className="w-5 h-5 rounded-full flex items-center justify-center text-white shrink-0"
                    style={{ backgroundColor: 'var(--accent)' }}
                  >
                    <Check className="w-3 h-3" />
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Nút Soi dòng luôn sẵn tay */}
      <button
        type="button"
        onClick={() => onUpdateProfile({ rulerEnabled: !profile.rulerEnabled })}
        className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl font-bold text-xs sm:text-sm border-2 cursor-pointer transition active:scale-[0.98]"
        style={{
          backgroundColor: profile.rulerEnabled ? 'var(--accent)' : 'var(--bg-card)',
          color: profile.rulerEnabled ? '#ffffff' : 'var(--text-main)',
          borderColor: 'var(--accent)',
        }}
      >
        {profile.rulerEnabled ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
        <span>{profile.rulerEnabled ? 'Đang bật Soi dòng' : 'Bật Soi dòng / Che nhiễu'}</span>
      </button>

      {/* 3. Nút gập / mở Tùy chỉnh nâng cao */}
      <div className="pt-2 border-t" style={{ borderColor: 'var(--border-soft)' }}>
        <button
          type="button"
          onClick={() => setShowAdvanced((v) => !v)}
          className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold cursor-pointer transition"
          style={{ backgroundColor: 'var(--bg-subtle)' }}
        >
          <span className="flex items-center gap-2">
            <SlidersHorizontal className="w-3.5 h-3.5" style={{ color: 'var(--accent)' }} />
            <span>Tùy chỉnh nâng cao (Giọng, Cỡ chữ)</span>
          </span>
          {showAdvanced ? (
            <ChevronUp className="w-4 h-4" />
          ) : (
            <ChevronDown className="w-4 h-4" />
          )}
        </button>

        {showAdvanced && (
          <div className="mt-3 space-y-4">
            <div className="space-y-2">
              <div className="flex items-center gap-1.5 font-bold text-xs">
                <Volume2 className="w-3.5 h-3.5" style={{ color: 'var(--accent)' }} />
                <span>Giọng đọc 3 miền</span>
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {VOICE_OPTIONS.map((v) => {
                  const active = (profile.voice || 'hn-quynhanh') === v.id;
                  return (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => onUpdateProfile({ voice: v.id })}
                      className="px-2 py-2 rounded-xl text-xs font-bold border-2 cursor-pointer transition text-center"
                      style={{
                        backgroundColor: active ? 'var(--accent)' : 'var(--bg-subtle)',
                        color: active ? '#ffffff' : 'var(--text-main)',
                        borderColor: active ? 'var(--accent)' : 'transparent',
                      }}
                      title={v.desc}
                    >
                      {v.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-xs font-bold">Cỡ chữ</span>
              <div
                className="inline-flex items-center rounded-xl p-1 gap-1"
                style={{ backgroundColor: 'var(--bg-subtle)' }}
              >
                <button
                  type="button"
                  onClick={() =>
                    onUpdateProfile({ fontSize: Math.max(16, profile.fontSize - 2) })
                  }
                  className="p-1.5 rounded-lg cursor-pointer"
                  style={{ backgroundColor: 'var(--bg-card)' }}
                  aria-label="Giảm cỡ chữ"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="w-11 text-center font-bold text-xs">
                  {profile.fontSize}px
                </span>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateProfile({ fontSize: Math.min(36, profile.fontSize + 2) })
                  }
                  className="p-1.5 rounded-lg cursor-pointer"
                  style={{ backgroundColor: 'var(--bg-card)' }}
                  aria-label="Tăng cỡ chữ"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-xs font-bold">Giãn dòng</span>
              <div
                className="inline-flex rounded-xl p-1 gap-1"
                style={{ backgroundColor: 'var(--bg-subtle)' }}
              >
                {LINE_HEIGHT_OPTIONS.map((opt) => {
                  const isSelected = Math.abs(profile.lineHeight - opt.value) < 0.15;
                  return (
                    <button
                      key={opt.label}
                      type="button"
                      onClick={() => onUpdateProfile({ lineHeight: opt.value })}
                      className="px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer"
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
          </div>
        )}
      </div>
    </section>
  );
}