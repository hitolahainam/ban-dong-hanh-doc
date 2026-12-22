import { Star } from 'lucide-react';

export default function CompanionMascot({ studentName, currentIndex, totalSentences }) {
  const ratio = totalSentences > 0 ? (currentIndex + 1) / totalSentences : 0;
  const stars = ratio >= 1 ? 3 : ratio >= 0.5 ? 2 : 1;

  let message = `Chào ${studentName || 'bé'}! Mình cùng đọc chậm từng câu nhé.`;
  if (ratio >= 1 && totalSentences > 0) {
    message = `Tuyệt vời! ${studentName || 'Bé'} đã đọc đến câu cuối cùng rồi!`;
  } else if (ratio >= 0.5) {
    message = `Cố lên ${studentName || 'bé'} ơi, mình đã đi được nửa bài rồi đó!`;
  }

  return (
    <div className="card-elevated rounded-3xl p-4 space-y-3">
      <div className="flex items-center gap-3">
        {/* Linh vật Cú Mèo SVG dịu mắt */}
        <div
          className="w-14 h-14 rounded-2xl flex items-center justify-center shrink-0"
          style={{ backgroundColor: 'var(--accent-soft)' }}
          aria-hidden="true"
        >
          <svg viewBox="0 0 64 64" className="w-11 h-11">
            <circle cx="32" cy="34" r="22" fill="#64748b" />
            <circle cx="32" cy="39" r="15" fill="#e2e8f0" />
            <path d="M16 18 L24 22 L18 28 Z" fill="#475569" />
            <path d="M48 18 L40 22 L46 28 Z" fill="#475569" />
            <circle cx="24" cy="30" r="7" fill="#ffffff" />
            <circle cx="40" cy="30" r="7" fill="#ffffff" />
            <circle cx="24" cy="30" r="3.5" fill="#0f172a" />
            <circle cx="40" cy="30" r="3.5" fill="#0f172a" />
            <circle cx="25.2" cy="28.8" r="1.2" fill="#ffffff" />
            <circle cx="41.2" cy="28.8" r="1.2" fill="#ffffff" />
            <polygon points="32,34 28,39 36,39" fill="#f59e0b" />
            <rect x="20" y="45" width="24" height="10" rx="3" fill="#f59e0b" />
            <line x1="32" y1="45" x2="32" y2="55" stroke="#ffffff" strokeWidth="2" />
          </svg>
        </div>

        <div className="min-w-0">
          <div className="font-extrabold text-sm">Bạn Cú Đồng Hành</div>
          <div className="flex items-center gap-1 mt-1">
            {[1, 2, 3].map((n) => (
              <Star
                key={n}
                className="w-4 h-4 transition"
                fill={n <= stars ? '#f59e0b' : 'transparent'}
                color={n <= stars ? '#f59e0b' : '#94a3b8'}
              />
            ))}
          </div>
        </div>
      </div>

      <div
        className="p-3 rounded-2xl text-xs sm:text-sm leading-relaxed font-medium"
        style={{ backgroundColor: 'var(--focus-bg)' }}
      >
        “{message}”
      </div>
    </div>
  );
}