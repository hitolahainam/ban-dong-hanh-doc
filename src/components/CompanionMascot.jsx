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

export default function CompanionMascot({
  studentName = 'bạn nhỏ',
  currentIndex = 0,
  totalSentences = 0,
  completed = false,
  voice = 'hue-maingoc',
  speechRate = 1.0,
}) {
  const [muted, setMuted] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const hasSpokenCompleteRef = useRef(false);

  // Tính số sao động viên (1 -> 3 sao)
  const progress =
    totalSentences > 0 ? (currentIndex + 1) / totalSentences : 0;
  const stars = completed || progress >= 1 ? 3 : progress >= 0.5 ? 2 : 1;

  // Lời thoại hiển thị trên thẻ (chỉ hiện chữ trong lúc học, không chen tiếng)
  const getMessage = () => {
    if (completed) {
      return `Tuyệt vời quá ${studentName} ơi! Bạn đã đọc xong bài rồi. Hãy kéo xuống dưới trả lời câu hỏi vui và bấm Lưu kết quả nhé!`;
    }
    if (totalSentences > 0 && currentIndex === totalSentences - 1) {
      return `Cố lên ${studentName} ơi, câu cuối cùng rồi! Đọc xong bạn kéo xuống làm câu hỏi nhé.`;
    }
    if (progress >= 0.5) {
      return `${studentName} đọc tốt lắm, đã đi được nửa bài rồi! Mình đọc tiếp chậm rãi nhé.`;
    }
    return `Chào ${studentName}! Mình cùng đọc chậm từng câu nhé. Cứ bấm Đọc câu này để nghe mẫu nha!`;
  };

  const message = getMessage();

  const say = async (text) => {
    if (muted) return;
    setIsSpeaking(true);
    try {
      await speak(text, voice, speechRate);
    } catch {
      // Bỏ qua AbortError khi học sinh bấm thao tác khác
    } finally {
      setIsSpeaking(false);
    }
  };

  // Reset cờ khi chuyển bài mới
  useEffect(() => {
    if (!completed) {
      hasSpokenCompleteRef.current = false;
    }
  }, [completed, totalSentences]);

  // CHỈ tự động cất giọng khi học sinh đã hoàn thành phần đọc
  useEffect(() => {
    if (completed && !muted && !hasSpokenCompleteRef.current) {
      hasSpokenCompleteRef.current = true;
      say(
        `Tuyệt vời quá ${studentName} ơi! Bạn đã đọc xong bài rồi. Bây giờ bạn kéo xuống dưới trả lời câu hỏi vui và bấm Lưu kết quả nhé!`
      );
    }
  }, [completed, muted, studentName]);

  const handleGuide = () => {
    say(
      `Chào ${studentName}! Để học bài, bạn bấm nút Đọc câu này để nghe mẫu, bấm Em đọc thử để luyện đọc thành tiếng, chạm vào từ màu xanh để xem giải nghĩa, đọc xong thì kéo xuống dưới trả lời câu hỏi nhé!`
    );
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-3">
          <div
            className={`flex h-11 w-11 items-center justify-center rounded-2xl bg-sky-50 text-2xl border border-sky-100 ${
              isSpeaking ? 'animate-bounce' : ''
            }`}
          >
            🦉
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-800">Bạn Cú Đồng Hành</h3>
            <div className="mt-0.5 flex items-center gap-0.5">
              {[1, 2, 3].map((n) => (
                <Star
                  key={n}
                  className={`h-3.5 w-3.5 ${
                    n <= stars
                      ? 'fill-amber-400 text-amber-400'
                      : 'text-slate-300'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            if (!muted) stopAudio();
            setMuted((prev) => !prev);
          }}
          title={muted ? 'Bật tiếng bạn Cú' : 'Tắt tiếng bạn Cú'}
          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
        >
          {muted ? (
            <VolumeX className="h-4 w-4 text-rose-500" />
          ) : (
            <Volume2 className="h-4 w-4 text-blue-600" />
          )}
        </button>
      </div>

      <p className="mt-3 rounded-xl bg-slate-50 p-3 text-sm leading-relaxed text-slate-700">
        “{message}”
      </p>

      <div className="mt-3 flex gap-2">
        <button
          type="button"
          onClick={() => say(message)}
          disabled={muted}
          className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-100 disabled:opacity-40 transition"
        >
          <Volume2 className="h-3.5 w-3.5" />
          Nghe Cú nói
        </button>
        <button
          type="button"
          onClick={handleGuide}
          disabled={muted}
          className="inline-flex items-center justify-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-40 transition"
        >
          <HelpCircle className="h-3.5 w-3.5" />
          Hướng dẫn
        </button>
      </div>
    </div>
  );
}