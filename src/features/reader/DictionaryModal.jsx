import { Volume2, X } from 'lucide-react';
import { speakText } from '../../services/ttsService';

export default function DictionaryModal({ wordItem, speechRate, onClose }) {
  if (!wordItem) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="w-full max-w-md rounded-2xl p-6 shadow-2xl border-2 space-y-4"
        style={{
          backgroundColor: 'var(--bg-page)',
          color: 'var(--text-main)',
          borderColor: 'var(--accent)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <span
              className="text-xs font-bold uppercase tracking-wide px-2.5 py-1 rounded-full"
              style={{ backgroundColor: 'var(--focus-bg)', color: 'var(--accent)' }}
            >
              Giải nghĩa từ khó
            </span>
            <h3 className="text-2xl font-bold mt-2">{wordItem.word}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl hover:bg-black/10 cursor-pointer"
            aria-label="Đóng"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-lg leading-relaxed">{wordItem.meaning}</p>

        {wordItem.example && (
          <div
            className="p-3.5 rounded-xl text-sm italic"
            style={{ backgroundColor: 'var(--bg-card)' }}
          >
            Ví dụ: "{wordItem.example}"
          </div>
        )}

        <div className="flex items-center justify-between gap-3 pt-2">
          <button
            type="button"
            onClick={() =>
              speakText(`${wordItem.word}. ${wordItem.meaning}`, speechRate)
            }
            className="flex items-center gap-2 px-4 py-3 rounded-xl font-bold text-white cursor-pointer"
            style={{ backgroundColor: 'var(--accent)' }}
          >
            <Volume2 className="w-5 h-5" />
            <span>Nghe giải nghĩa</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="px-4 py-3 rounded-xl font-semibold border border-black/20 cursor-pointer"
          >
            Đã hiểu
          </button>
        </div>
      </div>
    </div>
  );
}