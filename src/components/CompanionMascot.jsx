import { useState, useEffect, useRef } from 'react';
import { Volume2, VolumeX, HelpCircle, Star } from 'lucide-react';
import * as ttsService from '../services/ttsService';

const speak = (text, voice = 'hue-maingoc', speed = 0.95) => {
  if (typeof ttsService.speakText === 'function') {
    return ttsService.speakText(text, speed, voice);
  }
  return Promise.resolve();
};

const stopAudio = () => {
  ttsService.stopSpeech?.();
};

function MiniOwlSvg({ isSpeaking }) {
  return (
    <svg
      className={`w-20 h-20 transition-transform duration-300 ${
        isSpeaking ? 'animate-bounce' : ''
      }`}
      viewBox="0 0 220 220"
      fill="none"
      aria-hidden="true"
    >
      <circle cx="110" cy="112" r="92" fill="#EFF6FF" />
      <ellipse cx="110" cy="128" rx="60" ry="64" fill="#3B82F6" />
      <ellipse cx="110" cy="142" rx="40" ry="44" fill="#FEF3C7" />
      <path d="M62 78 L52 44 L86 64 Z" fill="#2563EB" />
      <path d="M158 78 L168 44 L134 64 Z" fill="#2563EB" />
      <circle cx="88" cy="100" r="21" fill="#FFFFFF" stroke="#1E3A8A" strokeWidth="4" />
      <circle cx="132" cy="100" r="21" fill="#FFFFFF" stroke="#1E3A8A" strokeWidth="4" />
      <circle cx="91" cy="100" r="9" fill="#0F172A" />
      <circle cx="135" cy="100" r="9" fill="#0F172A" />
      <circle cx="94" cy="96" r="3" fill="#FFFFFF" />
      <circle cx="138" cy="96" r="3" fill="#FFFFFF" />
      <path d="M110 112 L101 124 L119 124 Z" fill="#F59E0B" />
      <path d="M62 162 Q110 148 158 162 L154 192 Q110 180 66 192 Z" fill="#0D9488" />
      <line x1="110" y1="154" x2="110" y2="186" stroke="#CCFBF1" strokeWidth="3" />
      <path d="M180 50 L184 59 L194 60 L186 66 L188 76 L180 71 L172 76 L174 66 L166 60 L176 59 Z" fill="#F59E0B" />
    </svg>
  );
}

export default function CompanionMascot({
  studentName = 'bạn nhỏ',
  currentIndex = 0,
  totalSentences = 0,
  completed = false,
  voice = 'hue-maingoc',
  speechRate = 0.95,
}) {
  const [muted, setMuted] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const hasSpokenCompleteRef = useRef(false);

  const progress =
    totalSentences > 0 ? (currentIndex + 1) / totalSentences : 0;
  const stars = completed || progress >= 1 ? 3 : progress >= 0.5 ? 2 : 1;

  const getMessage = () => {
    if (completed) {
      return `Tuyệt vời quá ${studentName} ơi! Bạn đã đọc xong bài rồi. Hãy kéo xuống dưới trả lời câu hỏi vui và bấm Lưu kết quả nhé!`;
    }
    if (totalSentences > 0 && currentIndex === totalSentences - 1) {
      return `Cố lên ${studentName} ơi, câu cuối cùng rồi! Đọc xong bấm nút xanh để xuống làm câu hỏi nhé.`;
    }
    if (progress >= 0.5) {
      return `${studentName} đọc tốt lắm, đã đi được nửa bài rồi! Mình đọc tiếp chậm rãi nhé.`;
    }
    return `Chào ${studentName}! Mình cùng đọc chậm từng câu nhé. Bấm Đọc câu này để nghe mẫu nha!`;
  };

  const message = getMessage();

  const say = async (text) => {
    if (muted) return;
    setIsSpeaking(true);
    try {
      await speak(text, voice, speechRate);
    } catch {
      // Bỏ qua nếu bị ngắt bởi thao tác khác
    } finally {
      setIsSpeaking(false);
    }
  };

  useEffect(() => {
    if (!completed) {
      hasSpokenCompleteRef.current = false;
    }
  }, [completed, totalSentences]);

  // Chỉ tự động nói sau khi học sinh bấm hoàn thành phần đọc
  useEffect(() => {
    if (completed && !muted && !hasSpokenCompleteRef.current) {
      hasSpokenCompleteRef.current = true;
      say(
        `Tuyệt vời quá ${studentName} ơi! Bạn đã đọc xong bài rồi. Bây giờ bạn trả lời câu hỏi vui bên dưới và bấm Lưu kết quả nhé!`
      );
    }
  }, [completed, muted, studentName]);

  const handleGuide = () => {
    say(
      `Chào ${studentName}! Bạn bấm nút Đọc câu này để nghe mẫu, bấm Em đọc thử để luyện đọc thành tiếng, chạm vào từ in đậm để xem giải nghĩa, đọc xong câu cuối thì bấm nút xanh để xuống làm câu hỏi nhé!`
    );
  };

  return (
    <div
      className="rounded-3xl border p-5 shadow-[0_12px_32px_rgba(37,99,235,0.08)] transition-colors"
      style={{
        backgroundColor: 'var(--bg-card)',
        borderColor: 'var(--border-soft)',
      }}
    >
      <div className="flex items-start justify-between gap-2">
        <span className="inline-flex items-center rounded-full bg-amber-100 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-amber-800">
          Bạn Cú Đồng Hành
        </span>

        <button
          type="button"
          onClick={() => {
            if (!muted) stopAudio();
            setMuted((prev) => !prev);
          }}
          title={muted ? 'Bật tiếng bạn Cú' : 'Tắt tiếng bạn Cú'}
          className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer transition"
        >
          {muted ? (
            <VolumeX className="h-4 w-4 text-rose-500" />
          ) : (
            <Volume2 className="h-4 w-4 text-blue-600" />
          )}
        </button>
      </div>

      <div className="mt-2 flex flex-col items-center text-center">
        <MiniOwlSvg isSpeaking={isSpeaking} />

        <div className="mt-1 flex items-center gap-1" aria-label={`${stars} trên 3 sao`}>
          {[1, 2, 3].map((n) => (
            <Star
              key={n}
              className={`h-4 w-4 transition-transform ${
                n <= stars
                  ? 'fill-amber-400 text-amber-400 scale-110'
                  : 'text-slate-300'
              }`}
            />
          ))}
        </div>
      </div>

      <div
        className="mt-3 rounded-2xl p-3.5 text-sm leading-relaxed font-medium"
        style={{
          backgroundColor: 'var(--bg-subtle)',
          color: 'var(--text-main)',
        }}
      >
        “{message}”
      </div>

      <div className="mt-3.5 flex gap-2">
        <button
          type="button"
          onClick={() => say(message)}
          disabled={muted}
          className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-teal-600 px-3 py-2 text-xs font-bold text-white shadow-sm hover:opacity-95 disabled:opacity-40 cursor-pointer transition"
        >
          <Volume2 className="h-3.5 w-3.5" />
          Nghe Cú nói
        </button>
        <button
          type="button"
          onClick={handleGuide}
          disabled={muted}
          className="inline-flex items-center justify-center gap-1 rounded-xl border px-3 py-2 text-xs font-bold hover:opacity-85 disabled:opacity-40 cursor-pointer transition"
          style={{
            backgroundColor: 'var(--bg-card)',
            borderColor: 'var(--border-soft)',
            color: 'var(--text-main)',
          }}
        >
          <HelpCircle className="h-3.5 w-3.5" />
          Hướng dẫn
        </button>
      </div>
    </div>
  );
}