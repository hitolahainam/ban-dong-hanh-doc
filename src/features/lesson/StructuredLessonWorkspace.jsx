import { useState, useEffect, useRef } from 'react';
import {
  Volume2,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Lightbulb,
  BookOpen,
  Calculator,
  Clock,
  Award,
  Sparkles,
} from 'lucide-react';
import * as ttsService from '../../services/ttsService';
import MathVisualizer from './MathVisualizer';

const KIND_LABELS = {
  warmup: 'Khởi động',
  discovery: 'Khám phá',
  practice: 'Luyện tập',
  application: 'Vận dụng',
};

function stopAudioSafe() {
  ttsService.stopSpeech?.();
  ttsService.stopSpeaking?.();
  ttsService.stopAudio?.();
  ttsService.stop?.();
}

function normalizeAnswer(val) {
  return String(val ?? '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .replace(/\./g, ',');
}

export default function StructuredLessonWorkspace({
  lesson,
  profile,
  studentName,
  onProgressChange,
  onLessonComplete,
}) {
  const steps = lesson?.steps || [];
  const isMath = lesson?.subject === 'math';
  const voice = profile?.voice || 'hue-maingoc';
  const speechRate = profile?.speechRate || 0.95;

  const [stepIdx, setStepIdx] = useState(0);
  const [selectedGlossary, setSelectedGlossary] = useState(null);
  const [answers, setAnswers] = useState({}); // { [taskId]: { value, status: 'correct' | 'wrong' } }
  const [fillInputs, setFillInputs] = useState({});
  const [completedAll, setCompletedAll] = useState(false);
  const [savingResult, setSavingResult] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [saveError, setSaveError] = useState('');
  const lookedUpRef = useRef([]);
  const startTimeRef = useRef(Date.now());
  const replayCountRef = useRef(0);

  const currentStep = steps[stepIdx] || null;

  useEffect(() => {
    setStepIdx(0);
    setSelectedGlossary(null);
    setAnswers({});
    setFillInputs({});
    setCompletedAll(false);
    setSavingResult(false);
    setSavedSuccess(false);
    setSaveError('');
    lookedUpRef.current = [];
    startTimeRef.current = Date.now();
    replayCountRef.current = 0;
  }, [lesson?.id]);

  useEffect(() => {
    onProgressChange?.({
      currentIndex: stepIdx,
      totalSentences: Math.max(steps.length, 1),
      completed: completedAll,
    });
  }, [stepIdx, steps.length, completedAll, onProgressChange]);

  const handleSpeak = (text) => {
    if (!text) return;
    stopAudioSafe();
    replayCountRef.current += 1;
    if (typeof ttsService.speakText === 'function') {
      ttsService.speakText(text, speechRate, voice);
    }
  };
  const handleSelectChoice = (task, option) => {
    const isCorrect = normalizeAnswer(option) === normalizeAnswer(task.correctAnswer);
    setAnswers((prev) => ({
      ...prev,
      [task.id]: { value: option, status: isCorrect ? 'correct' : 'wrong' },
    }));
    if (isCorrect && task.explanation) {
      handleSpeak(`Đúng rồi! ${task.explanation}`);
    } else if (!isCorrect && task.gentleHint) {
      handleSpeak(task.gentleHint);
    }
  };

  const handleCheckFill = (task) => {
    const userVal = fillInputs[task.id] || '';
    if (!userVal.trim()) return;
    const isCorrect = normalizeAnswer(userVal) === normalizeAnswer(task.correctAnswer);
    setAnswers((prev) => ({
      ...prev,
      [task.id]: { value: userVal, status: isCorrect ? 'correct' : 'wrong' },
    }));
    if (isCorrect && task.explanation) {
      handleSpeak(`Giỏi lắm! ${task.explanation}`);
    } else if (!isCorrect && task.gentleHint) {
      handleSpeak(task.gentleHint);
    }
  };

  const handleSaveSession = async () => {
    if (savingResult || savedSuccess) return;
    setSavingResult(true);
    setSaveError('');
    try {
      const totalTasks = steps.reduce((sum, s) => sum + (s.tasks?.length || 0), 0);
      const correctTasks = Object.values(answers).filter((a) => a.status === 'correct').length;
      const durationSec = Math.max(5, Math.round((Date.now() - startTimeRef.current) / 1000));

      await onLessonComplete?.({
        lessonId: lesson.id,
        lessonTitle: lesson.title,
        subject: lesson.subject || 'vietnamese',
        durationSec,
        totalReplays: replayCountRef.current,
        lookedUpWords: lookedUpRef.current,
        quizScore: correctTasks,
        quizTotal: totalTasks,
      });
      setSavedSuccess(true);
    } catch (err) {
      setSaveError('Chưa lưu được kết quả: ' + (err?.message || 'Lỗi kết nối'));
    } finally {
      setSavingResult(false);
    }
  };

  const handleFinishLesson = async () => {
    stopAudioSafe();
    setCompletedAll(true);
    await handleSaveSession();
  };

  if (!currentStep) {
    return (
      <div className="rounded-3xl border p-8 text-center text-slate-500 bg-white">
        Bài học chưa có các chặng tiến trình.
      </div>
    );
  }

  return (
    <div
      className="rounded-[28px] border p-5 sm:p-6 shadow-[0_14px_38px_rgba(15,23,42,0.06)] space-y-5 transition-colors"
      style={{
        backgroundColor: 'var(--bg-card)',
        borderColor: 'var(--border-soft)',
      }}
    >
      {/* Tiêu đề bài học & Thanh chọn chặng 35 phút */}
      <div className="space-y-3 border-b pb-4" style={{ borderColor: 'var(--border-soft)' }}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-extrabold ${
                isMath ? 'bg-teal-100 text-teal-800' : 'bg-blue-100 text-blue-800'
              }`}
            >
              {isMath ? <Calculator className="h-3.5 w-3.5" /> : <BookOpen className="h-3.5 w-3.5" />}
              {isMath ? 'Môn Toán trực quan' : 'Môn Tiếng Việt'}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-600">
              <Clock className="h-3.5 w-3.5" />
              Tiết học {lesson.durationMinutes || 35} phút
            </span>
          </div>

          <span className="text-xs font-extrabold" style={{ color: 'var(--text-muted)' }}>
            Chặng {stepIdx + 1} / {steps.length}
          </span>
        </div>

        <h2 className="text-xl sm:text-2xl font-black leading-snug">{lesson.title}</h2>

        {/* Thanh chặng bấm chuyển nhanh */}
        <div className="flex flex-wrap gap-2">
          {steps.map((s, idx) => {
            const active = idx === stepIdx;
            const passed = idx < stepIdx;
            return (
              <button
                key={s.id || idx}
                type="button"
                onClick={() => {
                  stopAudioSafe();
                  setSelectedGlossary(null);
                  setStepIdx(idx);
                }}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                  active
                    ? isMath
                      ? 'bg-teal-600 text-white shadow-xs'
                      : 'bg-blue-600 text-white shadow-xs'
                    : passed
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                <span>{idx + 1}.</span>
                <span>{KIND_LABELS[s.kind] || s.title}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Màn hình chúc mừng khi hoàn thành cả tiết học */}
     {completedAll ? (
        <div className="rounded-3xl border-2 border-emerald-200 bg-emerald-50/70 p-6 text-center space-y-4">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-600 text-white shadow-sm">
            <Award className="h-8 w-8" />
          </div>
          <h3 className="text-xl font-black text-emerald-900">
            Tuyệt vời lắm, {studentName || 'em'} đã hoàn thành tiết học!
          </h3>

          {/* Thẻ tóm tắt kết quả buổi học */}
          <div className="mx-auto grid max-w-md grid-cols-3 gap-2.5 text-center">
            <div className="rounded-2xl bg-white border border-emerald-200 p-3">
              <p className="text-[11px] font-bold uppercase text-slate-500">Làm đúng</p>
              <p className="mt-1 text-lg font-black text-emerald-700">
                {Object.values(answers).filter((a) => a.status === 'correct').length}/
                {steps.reduce((sum, s) => sum + (s.tasks?.length || 0), 0)}
              </p>
            </div>
            <div className="rounded-2xl bg-white border border-emerald-200 p-3">
              <p className="text-[11px] font-bold uppercase text-slate-500">Thời gian</p>
              <p className="mt-1 text-lg font-black text-blue-700">
                {Math.max(5, Math.round((Date.now() - startTimeRef.current) / 1000))}s
              </p>
            </div>
            <div className="rounded-2xl bg-white border border-emerald-200 p-3">
              <p className="text-[11px] font-bold uppercase text-slate-500">Nghe đọc AI</p>
              <p className="mt-1 text-lg font-black text-amber-700">
                {replayCountRef.current} lần
              </p>
            </div>
          </div>

          {lesson.keyTakeaway && (
            <p className="mx-auto max-w-xl rounded-2xl bg-white border border-emerald-200 px-4 py-3 text-sm font-semibold text-slate-800">
              <strong className="text-emerald-700">Ghi nhớ hôm nay: </strong>
              {lesson.keyTakeaway}
            </p>
          )}

          {/* Trạng thái lưu kết quả về bảng Giáo viên */}
          <div className="flex flex-col items-center gap-2">
            {savedSuccess ? (
              <p className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-extrabold text-white shadow-xs">
                <CheckCircle2 className="h-4 w-4" />
                Đã lưu tổng kết buổi học về bảng theo dõi của thầy cô!
              </p>
            ) : (
              <button
                type="button"
                onClick={handleSaveSession}
                disabled={savingResult}
                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-blue-700 disabled:opacity-50 cursor-pointer transition"
              >
                {savingResult ? 'Đang lưu kết quả...' : 'Lưu kết quả gửi thầy cô'}
              </button>
            )}
            {saveError && <p className="text-xs font-bold text-rose-700">{saveError}</p>}
          </div>

          <button
            type="button"
            onClick={() => {
              setCompletedAll(false);
              setSavedSuccess(false);
              setStepIdx(0);
            }}
            className="inline-flex items-center gap-2 rounded-xl border border-emerald-300 bg-white px-5 py-2 text-sm font-bold text-emerald-800 hover:bg-emerald-50 cursor-pointer transition"
          >
            Xem lại bài học từ đầu
          </button>
        </div>
      ) : (
        <div className="space-y-5">
          {/* Tiêu đề chặng & Lời hướng dẫn có nút Nghe AI 3 miền */}
          <div
            className={`rounded-2xl border p-4 space-y-2 ${
              isMath ? 'border-teal-200 bg-teal-50/40' : 'border-blue-200 bg-blue-50/40'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-base font-extrabold">
                Chặng {stepIdx + 1}: {currentStep.title}
              </h3>
              {currentStep.studentInstruction && (
                <button
                  type="button"
                  onClick={() => handleSpeak(currentStep.studentInstruction)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold text-white shadow-xs cursor-pointer transition ${
                    isMath ? 'bg-teal-600 hover:bg-teal-700' : 'bg-blue-600 hover:bg-blue-700'
                  }`}
                >
                  <Volume2 className="h-3.5 w-3.5" />
                  Nghe hướng dẫn
                </button>
              )}
            </div>
            {currentStep.studentInstruction && (
              <p
                className="font-medium leading-relaxed"
                style={{
                  fontSize: `${profile?.fontSize || 18}px`,
                  lineHeight: profile?.lineHeight || 1.75,
                }}
              >
                {currentStep.studentInstruction}
              </p>
            )}
          </div>

          {/* Minh họa Toán trực quan động (nếu chặng có cấu hình visual) */}
          {currentStep.visual && <MathVisualizer visual={currentStep.visual} />}

          {/* Ngữ liệu / Các câu đọc chính (mỗi dòng có nút nghe riêng) */}
          {currentStep.contentLines?.length > 0 && (
            <div className="space-y-2.5">
              {currentStep.contentLines.map((line, i) => (
                <div
                  key={i}
                  className="flex items-start justify-between gap-3 rounded-2xl border p-3.5 transition hover:border-blue-300"
                  style={{
                    backgroundColor: 'var(--bg-subtle)',
                    borderColor: 'var(--border-soft)',
                  }}
                >
                  <p
                    className="flex-1 font-medium"
                    style={{
                      fontSize: `${profile?.fontSize || 18}px`,
                      lineHeight: profile?.lineHeight || 1.8,
                      letterSpacing: `${profile?.letterSpacing || 0.02}em`,
                    }}
                  >
                    {line}
                  </p>
                  <button
                    type="button"
                    onClick={() => handleSpeak(line)}
                    className="shrink-0 rounded-xl bg-white border border-slate-200 p-2 text-blue-600 hover:bg-blue-50 cursor-pointer transition"
                    title="Nghe đọc dòng này"
                  >
                    <Volume2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Thẻ giải nghĩa từ khó (đặc biệt hữu ích cho Tiếng Việt) */}
          {currentStep.glossary?.length > 0 && (
            <div className="rounded-2xl border border-amber-200 bg-amber-50/50 p-4 space-y-2.5">
              <p className="text-xs font-extrabold uppercase tracking-wider text-amber-800 flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5" />
                Bấm vào từ khó để xem giải thích dễ hiểu
              </p>
              <div className="flex flex-wrap gap-2">
                {currentStep.glossary.map((g, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => {
                      setSelectedGlossary(g);
                      handleSpeak(`${g.word}: ${g.meaning}`);
                    }}
                    className={`rounded-xl px-3 py-1.5 text-sm font-bold border transition cursor-pointer ${
                      selectedGlossary?.word === g.word
                        ? 'bg-amber-500 text-white border-amber-600'
                        : 'bg-white text-amber-900 border-amber-200 hover:bg-amber-100'
                    }`}
                  >
                    {g.word}
                  </button>
                ))}
              </div>
              {selectedGlossary && (
                <div className="rounded-xl bg-white border border-amber-200 px-3.5 py-2.5 text-sm text-slate-800">
                  <strong className="text-amber-700">{selectedGlossary.word}: </strong>
                  {selectedGlossary.meaning}
                </div>
              )}
            </div>
          )}

          {/* Danh sách nhiệm vụ / bài tập tương tác chia bước */}
          {currentStep.tasks?.length > 0 && (
            <div className="space-y-4">
              {currentStep.tasks.map((task, tIdx) => {
                const state = answers[task.id];
                const isCorrect = state?.status === 'correct';
                const isWrong = state?.status === 'wrong';

                return (
                  <div
                    key={task.id || tIdx}
                    className="rounded-2xl border p-4 sm:p-5 space-y-3"
                    style={{
                      backgroundColor: 'var(--bg-subtle)',
                      borderColor: isCorrect ? '#10b981' : 'var(--border-soft)',
                    }}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <p
                        className="font-extrabold"
                        style={{ fontSize: `${Math.max(16, (profile?.fontSize || 18) - 1)}px` }}
                      >
                        Nhiệm vụ {tIdx + 1}: {task.prompt}
                      </p>
                      <button
                        type="button"
                        onClick={() => handleSpeak(task.prompt)}
                        className="shrink-0 rounded-xl bg-white border border-slate-200 p-2 text-teal-600 hover:bg-teal-50 cursor-pointer transition"
                        title="Nghe đọc câu hỏi"
                      >
                        <Volume2 className="h-4 w-4" />
                      </button>
                    </div>

                    {task.visualHint && (
                      <div className="inline-flex items-start gap-2 rounded-xl bg-amber-50 border border-amber-200 px-3 py-2 text-xs font-semibold text-amber-900">
                        <Lightbulb className="h-4 w-4 shrink-0 text-amber-600 mt-0.5" />
                        <span>Gợi ý trực quan: {task.visualHint}</span>
                      </div>
                    )}

                    {/* Dạng chọn đáp án */}
                    {task.options?.length > 0 ? (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                        {task.options.map((opt, oIdx) => {
                          const picked = state?.value === opt;
                          let btnStyle =
                            'bg-white border-slate-200 text-slate-800 hover:border-blue-400 hover:bg-blue-50/40';
                          if (picked && isCorrect) {
                            btnStyle = 'bg-emerald-600 border-emerald-700 text-white shadow-sm';
                          } else if (picked && isWrong) {
                            btnStyle = 'bg-amber-100 border-amber-400 text-amber-900';
                          }
                          return (
                            <button
                              key={oIdx}
                              type="button"
                              onClick={() => handleSelectChoice(task, opt)}
                              className={`rounded-xl border-2 px-4 py-3 text-left text-sm font-bold transition cursor-pointer ${btnStyle}`}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>
                    ) : (
                      /* Dạng điền kết quả ngắn (Toán / Tiếng Việt) */
                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <input
                          type="text"
                          value={fillInputs[task.id] || ''}
                          onChange={(e) =>
                            setFillInputs((prev) => ({ ...prev, [task.id]: e.target.value }))
                          }
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') handleCheckFill(task);
                          }}
                          placeholder="Nhập câu trả lời của em..."
                          className="flex-1 min-w-[180px] rounded-xl border-2 border-slate-300 bg-white px-4 py-2.5 text-base font-bold text-slate-900 focus:border-teal-500 focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => handleCheckFill(task)}
                          className="rounded-xl bg-teal-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-teal-700 cursor-pointer transition"
                        >
                          Kiểm tra
                        </button>
                      </div>
                    )}

                    {/* Phản hồi khích lệ nhẹ nhàng */}
                    {isCorrect && (
                      <div className="flex items-start gap-2 rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 text-sm font-bold text-emerald-800">
                        <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600 mt-0.5" />
                        <span>
                          Chính xác! {task.explanation || 'Em làm rất tốt!'}
                        </span>
                      </div>
                    )}

                    {isWrong && (
                      <div className="flex items-start gap-2 rounded-xl bg-amber-50 border border-amber-300 px-3.5 py-2.5 text-sm font-semibold text-amber-900">
                        <Lightbulb className="h-5 w-5 shrink-0 text-amber-600 mt-0.5" />
                        <span>{task.gentleHint}</span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* Thanh điều hướng chuyển chặng Trước / Tiếp theo */}
          <div className="flex items-center justify-between pt-3 border-t" style={{ borderColor: 'var(--border-soft)' }}>
            <button
              type="button"
              disabled={stepIdx === 0}
              onClick={() => {
                stopAudioSafe();
                setSelectedGlossary(null);
                setStepIdx((i) => Math.max(0, i - 1));
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer transition"
            >
              <ChevronLeft className="h-4 w-4" />
              Chặng trước
            </button>

            {stepIdx < steps.length - 1 ? (
              <button
                type="button"
                onClick={() => {
                  stopAudioSafe();
                  setSelectedGlossary(null);
                  setStepIdx((i) => Math.min(steps.length - 1, i + 1));
                }}
                className={`inline-flex items-center gap-1.5 rounded-xl px-5 py-2.5 text-sm font-bold text-white shadow-sm cursor-pointer transition ${
                  isMath ? 'bg-teal-600 hover:bg-teal-700' : 'bg-blue-600 hover:bg-blue-700'
                }`}
              >
                Sang chặng tiếp theo
                <ChevronRight className="h-4 w-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleFinishLesson}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-emerald-700 cursor-pointer transition"
              >
                <Award className="h-4 w-4" />
                Hoàn thành tiết học
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}