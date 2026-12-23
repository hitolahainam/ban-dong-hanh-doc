import { useState, useEffect, useRef } from 'react';
import { Volume2, LogIn, GraduationCap, Sparkles, KeyRound, User } from 'lucide-react';
import { findClassByCode } from '../services/classService';
import * as ttsService from '../services/ttsService';

const WELCOME_SPEECH =
  'Xin chào các bạn nhỏ đến với Bạn Đồng Hành Đọc Cùng Em, người bạn giúp các bạn luyện đọc thật dễ dàng và vui vẻ mỗi ngày. Hãy nhập tên và mật khẩu lớp học để cùng bắt đầu nhé!';

const speak = (text, voice = 'hue-maingoc', speed = 0.95) => {
  if (typeof ttsService.speakText === 'function') {
    return ttsService.speakText(text, speed, voice);
  }
  return Promise.resolve();
};

const stopAudio = () => {
  ttsService.stopSpeech?.();
};

export default function StudentGate({
  classes = [],
  voice = 'hue-maingoc',
  onEnterStudent,
  onOpenTeacher,
}) {
  const [studentName, setStudentName] = useState('');
  const [classCode, setClassCode] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [waitingFirstTouch, setWaitingFirstTouch] = useState(false);

  const hasGreetedRef = useRef(false);

  const handleSpeakWelcome = async () => {
    hasGreetedRef.current = true;
    setWaitingFirstTouch(false);
    setIsSpeaking(true);
    try {
      await speak(WELCOME_SPEECH, voice);
    } catch {
      // Bỏ qua nếu trình duyệt chặn phát tự động
    } finally {
      setIsSpeaking(false);
    }
  };

  // Tự động chào khi mở trang; nếu trình duyệt chặn Autoplay thì chào ngay ở lần chạm đầu tiên
  useEffect(() => {
    if (hasGreetedRef.current) return;

    let autoplayAllowed = false;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        const ctx = new AudioCtx();
        autoplayAllowed = ctx.state === 'running';
        ctx.close();
      }
    } catch {
      autoplayAllowed = false;
    }

    if (autoplayAllowed) {
      handleSpeakWelcome();
      return;
    }

    setWaitingFirstTouch(true);
    const onFirstInteraction = () => {
      if (!hasGreetedRef.current) {
        handleSpeakWelcome();
      }
    };

    window.addEventListener('pointerdown', onFirstInteraction, { once: true });
    window.addEventListener('keydown', onFirstInteraction, { once: true });

    return () => {
      window.removeEventListener('pointerdown', onFirstInteraction);
      window.removeEventListener('keydown', onFirstInteraction);
    };
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleanName = studentName.trim();
    const cleanCode = classCode.trim().toUpperCase();

    if (!cleanName) {
      setError('Em hãy nhập tên của mình nhé!');
      return;
    }
    if (!cleanCode) {
      setError('Em hãy nhập mật khẩu lớp học thầy cô đã phát nhé!');
      return;
    }

    setError('');
    setSubmitting(true);

    try {
      let matched = classes.find(
        (c) => (c.code || '').trim().toUpperCase() === cleanCode
      );
      if (!matched && typeof findClassByCode === 'function') {
        matched = await findClassByCode(cleanCode);
      }

      if (!matched) {
        setError('Mật khẩu lớp học chưa đúng. Em kiểm tra lại với thầy cô nhé!');
        setSubmitting(false);
        return;
      }

      hasGreetedRef.current = true;
      stopAudio();

      // Cú chào riêng tên học sinh và hướng dẫn nhanh cách sử dụng
      const personalGuide = `Chào bạn ${cleanName}! Chào mừng bạn đến với ${matched.name}. Để luyện đọc thật vui, bạn hãy chọn bài đọc ở bên trái, bấm nút Đọc câu này để nghe mẫu, hoặc bấm Em đọc thử để luyện đọc cùng bạn Cú nhé!`;
      speak(personalGuide, voice).catch(() => {});

      onEnterStudent?.({
        studentName: cleanName,
        classId: matched.id,
        className: matched.name,
        classCode: matched.code,
      });
    } catch {
      setError('Không thể kiểm tra lớp học lúc này. Em thử lại nhé!');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-50 via-white to-amber-50 flex flex-col">
      {/* Thanh trên cùng: lối vào duy nhất cho Giáo viên */}
      <header className="w-full max-w-5xl mx-auto flex items-center justify-between px-4 py-4 sm:px-6">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white text-xl shadow-sm">
            🦉
          </div>
          <div>
            <p className="text-sm font-bold text-slate-800 leading-tight">
              Bạn Đồng Hành Đọc Cùng Em
            </p>
            <p className="text-xs text-slate-500">Hỗ trợ học sinh Tiểu học hòa nhập</p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            stopAudio();
            onOpenTeacher?.();
          }}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 shadow-sm hover:bg-indigo-50 hover:text-indigo-700 hover:border-indigo-200 transition"
        >
          <GraduationCap className="h-4 w-4" />
          Giáo viên / Phụ huynh
        </button>
      </header>

      {/* Thẻ đăng nhập trung tâm */}
      <main className="flex-1 flex items-center justify-center px-4 pb-10">
        <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xl">
          {/* Bong bóng lời chào của bạn Cú */}
          <div className="mb-6 rounded-2xl bg-amber-50/90 border border-amber-200/80 p-4">
            <div className="flex items-start gap-3">
              <div
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white text-3xl shadow-sm border border-amber-100 ${
                  isSpeaking ? 'animate-bounce' : ''
                }`}
              >
                🦉
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wide text-amber-800">
                    <Sparkles className="h-3.5 w-3.5" />
                    Bạn Cú Đồng Hành
                  </span>
                  <button
                    type="button"
                    onClick={handleSpeakWelcome}
                    className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-xs font-semibold text-blue-700 border border-blue-200 hover:bg-blue-50 transition"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                    {isSpeaking ? 'Đang nói...' : 'Nghe Cú chào'}
                  </button>
                </div>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
                  “{WELCOME_SPEECH}”
                </p>
                {waitingFirstTouch && (
                  <p className="mt-1.5 text-xs font-medium text-amber-700">
                    Chạm bất kỳ đâu trên màn hình để nghe bạn Cú chào nhé!
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Form học sinh vào lớp */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                Tên của em
              </label>
              <div className="relative">
                <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={studentName}
                  onChange={(e) => {
                    setStudentName(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="Ví dụ: Bé Minh"
                  className="w-full rounded-xl border border-slate-300 pl-10 pr-4 py-3 text-base text-slate-800 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                Mật khẩu lớp học
              </label>
              <div className="relative">
                <KeyRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  autoComplete="off"
                  value={classCode}
                  onChange={(e) => {
                    setClassCode(e.target.value.toUpperCase());
                    if (error) setError('');
                  }}
                  placeholder="Nhập mã lớp thầy cô cấp"
                  className="w-full rounded-xl border border-slate-300 pl-10 pr-4 py-3 text-base font-semibold uppercase tracking-wider text-slate-800 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
                />
              </div>
            </div>

            {error && (
              <div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-sm font-medium text-rose-700">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3.5 text-base font-bold text-white shadow-md hover:bg-blue-700 disabled:opacity-60 transition"
            >
              <LogIn className="h-5 w-5" />
              {submitting ? 'Đang vào lớp...' : 'Vào lớp học ngay'}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}