import { useState, useEffect, useRef } from 'react';
import {
  Volume2,
  ArrowRight,
  GraduationCap,
  KeyRound,
  User,
} from 'lucide-react';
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

function OwlMascotSvg({ isSpeaking }) {
  return (
    <svg
      className={`w-28 h-28 sm:w-32 sm:h-32 transition-transform duration-300 ${
        isSpeaking ? 'animate-bounce' : 'hover:-translate-y-1'
      }`}
      viewBox="0 0 220 220"
      fill="none"
      role="img"
      aria-label="Linh vật Cú Mèo Đồng Hành"
    >
      <circle cx="110" cy="112" r="92" fill="#EFF6FF" />
      <ellipse cx="110" cy="128" rx="60" ry="64" fill="#3B82F6" />
      <ellipse cx="110" cy="142" rx="40" ry="44" fill="#FEF3C7" />
      {/* Tai cú */}
      <path d="M62 78 L52 44 L86 64 Z" fill="#2563EB" />
      <path d="M158 78 L168 44 L134 64 Z" fill="#2563EB" />
      {/* Mắt */}
      <circle cx="88" cy="100" r="21" fill="#FFFFFF" stroke="#1E3A8A" strokeWidth="4" />
      <circle cx="132" cy="100" r="21" fill="#FFFFFF" stroke="#1E3A8A" strokeWidth="4" />
      <circle cx="91" cy="100" r="9" fill="#0F172A" />
      <circle cx="135" cy="100" r="9" fill="#0F172A" />
      <circle cx="94" cy="96" r="3" fill="#FFFFFF" />
      <circle cx="138" cy="96" r="3" fill="#FFFFFF" />
      {/* Mỏ */}
      <path d="M110 112 L101 124 L119 124 Z" fill="#F59E0B" />
      {/* Quyển sách */}
      <path d="M62 162 Q110 148 158 162 L154 192 Q110 180 66 192 Z" fill="#0D9488" />
      <line x1="110" y1="154" x2="110" y2="186" stroke="#CCFBF1" strokeWidth="3" />
      {/* Ngôi sao */}
      <path d="M180 50 L184 59 L194 60 L186 66 L188 76 L180 71 L172 76 L174 66 L166 60 L176 59 Z" fill="#F59E0B" />
      <path d="M36 74 L39 80 L46 81 L41 85 L42 92 L36 88 L30 92 L31 85 L26 81 L33 80 Z" fill="#F59E0B" />
    </svg>
  );
}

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

  const hasGreetedRef = useRef(false);

  const handleSpeakWelcome = async () => {
    hasGreetedRef.current = true;
    setIsSpeaking(true);
    try {
      await speak(WELCOME_SPEECH, voice, 0.95);
    } catch {
      // Bỏ qua nếu trình duyệt chặn tự phát
    } finally {
      setIsSpeaking(false);
    }
  };

  // Tự động chào khi vào trang; nếu trình duyệt chặn Autoplay thì chào ngay ở lần chạm đầu tiên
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

      const personalGuide = `Chào bạn ${cleanName}! Chào mừng bạn đến với ${matched.name}. Bạn hãy chọn bài đọc ở bên trái, bấm Đọc câu này để nghe mẫu, hoặc bấm Em đọc thử để luyện đọc cùng bạn Cú nhé!`;
      speak(personalGuide, voice, 0.95).catch(() => {});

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
    <div
      className="min-h-screen flex flex-col text-slate-900"
      style={{
        background:
          'radial-gradient(circle at 85% 18%, rgba(13, 148, 136, 0.14) 0%, transparent 42%), radial-gradient(circle at 12% 88%, rgba(245, 158, 11, 0.16) 0%, transparent 40%), linear-gradient(135deg, #fffdf7 0%, #eff6ff 100%)',
      }}
    >
      {/* Thanh trên cùng tối giản: lối vào duy nhất cho Giáo viên */}
      <header className="w-full max-w-6xl mx-auto flex items-center justify-end px-5 py-4 sm:px-8">
        <button
          type="button"
          onClick={() => {
            stopAudio();
            onOpenTeacher?.();
          }}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200/90 bg-white/90 backdrop-blur px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm hover:bg-indigo-50 hover:text-indigo-700 hover:border-indigo-200 transition cursor-pointer"
        >
          <GraduationCap className="h-4 w-4" />
          Giáo viên / Phụ huynh
        </button>
      </header>

      {/* Bố cục 2 cột kiểu Slide 1 */}
      <main className="flex-1 flex items-center justify-center px-5 pb-10 sm:px-8">
        <div className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Cột trái: Giới thiệu & Quảng bá hệ thống */}
          <div className="lg:col-span-7 space-y-5">
            <div className="inline-flex items-center rounded-full bg-slate-900 text-amber-100 px-4 py-1.5 text-xs sm:text-sm font-bold tracking-wide shadow-sm">
              Sáng tạo Thanh thiếu niên Nhi đồng • Phần mềm &amp; Công nghệ
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-[54px] font-black leading-[1.08] tracking-tight text-slate-900">
              Bạn Đồng Hành
              <br />
              <span className="bg-gradient-to-r from-blue-600 to-teal-600 bg-clip-text text-transparent">
                Đọc Cùng Em
              </span>
            </h1>

            <p className="text-base sm:text-lg leading-relaxed text-slate-600 max-w-xl">
              Hệ thống web học tập hòa nhập và luyện đọc cá nhân hóa, đồng hành cùng học sinh tiểu học gặp khó khăn trong việc đọc hiểu và hòa nhập lớp học.
            </p>

            <div className="flex flex-wrap gap-2.5 pt-1">
              {[
                'Giao diện 3 cột hòa nhập',
                'Giọng đọc AI 3 miền',
                'Luyện đọc giọng nói',
                'Teacher Studio & Adaptive AI',
              ].map((tag) => (
                <span
                  key={tag}
                  className="rounded-xl border border-slate-200/90 bg-white/90 px-3.5 py-2 text-xs sm:text-sm font-semibold text-slate-700 shadow-xs"
                >
                  {tag}
                </span>
              ))}
            </div>

            <div className="inline-block rounded-2xl bg-amber-100/80 border border-amber-200/70 px-4 py-3 text-sm font-bold text-amber-900">
              “Mỗi em nhỏ đều có tốc độ đọc riêng — công nghệ giúp các em tự tin tỏa sáng!”
            </div>
          </div>

          {/* Cột phải: Linh vật Cú SVG + Khung đăng nhập gọn sạch */}
          <div className="lg:col-span-5">
            <div className="rounded-[28px] border border-blue-100 bg-white p-6 sm:p-8 shadow-[0_20px_50px_rgba(37,99,235,0.12)]">
              {/* Cú SVG + Nút nghe gọn gàng, không còn khối chữ dài */}
              <div className="flex flex-col items-center text-center mb-5">
                <OwlMascotSvg isSpeaking={isSpeaking} />

                <button
                  type="button"
                  onClick={handleSpeakWelcome}
                  className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50/80 px-3.5 py-1.5 text-xs font-bold text-blue-700 hover:bg-blue-100 transition cursor-pointer"
                >
                  <Volume2 className={`h-3.5 w-3.5 ${isSpeaking ? 'animate-pulse' : ''}`} />
                  {isSpeaking ? 'Bạn Cú đang chào...' : 'Nghe Bạn Cú chào'}
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1.5">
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
                      className="w-full rounded-xl border border-slate-300 bg-slate-50/50 pl-10 pr-4 py-3 text-base text-slate-800 focus:bg-white focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200 transition"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1.5">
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
                      className="w-full rounded-xl border border-slate-300 bg-slate-50/50 pl-10 pr-4 py-3 text-base font-bold uppercase tracking-wider text-slate-800 focus:bg-white focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200 transition"
                    />
                  </div>
                </div>

                {error && (
                  <div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-sm font-semibold text-rose-700">
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-blue-600 to-blue-700 px-5 py-3.5 text-base font-bold text-white shadow-[0_10px_22px_rgba(37,99,235,0.28)] hover:shadow-[0_14px_26px_rgba(37,99,235,0.36)] hover:-translate-y-0.5 disabled:opacity-60 transition cursor-pointer"
                >
                  <span>{submitting ? 'Đang vào lớp...' : 'Vào lớp học ngay'}</span>
                  <ArrowRight className="h-5 w-5" />
                </button>
              </form>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}