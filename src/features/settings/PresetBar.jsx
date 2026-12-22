import { Eye, EyeOff, Minus, Plus, Sparkles } from 'lucide-react';
import { READING_PRESETS } from '../../core/presets';

export default function PresetBar({ profile, onSelectPreset, onUpdateProfile }) {
  return (
    <section
      className="rounded-2xl p-4 sm:p-5 border border-black/10 space-y-4"
      style={{ backgroundColor: 'var(--bg-card)' }}
      aria-label="Tùy chỉnh hiển thị và hồ sơ nhanh"
    >
      <div className="flex items-center gap-2 font-semibold text-base">
        <Sparkles className="w-5 h-5" style={{ color: 'var(--accent)' }} />
        <span>Hồ sơ hỗ trợ 1 chạm</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {READING_PRESETS.map((preset) => {
          const active = profile.presetId === preset.id;
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => onSelectPreset(preset)}
              className={`text-left p-3.5 rounded-xl border-2 transition cursor-pointer ${
                active ? 'shadow-md scale-[1.01]' : 'border-transparent hover:border-black/20'
              }`}
              style={{
                backgroundColor: 'var(--bg-page)',
                borderColor: active ? 'var(--accent)' : undefined,
              }}
            >
              <div className="font-bold text-sm sm:text-base">{preset.label}</div>
              <p className="text-xs mt-1 leading-snug" style={{ color: 'var(--text-muted)' }}>
                {preset.description}
              </p>
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-black/10">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium">Cỡ chữ:</span>
          <button
            type="button"
            onClick={() =>
              onUpdateProfile({ fontSize: Math.max(16, profile.fontSize - 2) })
            }
            className="p-2.5 rounded-xl border border-black/15 cursor-pointer hover:opacity-80"
            style={{ backgroundColor: 'var(--bg-page)' }}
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
            className="p-2.5 rounded-xl border border-black/15 cursor-pointer hover:opacity-80"
            style={{ backgroundColor: 'var(--bg-page)' }}
            aria-label="Tăng cỡ chữ"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>

        <button
          type="button"
          onClick={() => onUpdateProfile({ rulerEnabled: !profile.rulerEnabled })}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl font-semibold text-sm border-2 cursor-pointer transition"
          style={{
            backgroundColor: profile.rulerEnabled ? 'var(--accent)' : 'var(--bg-page)',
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