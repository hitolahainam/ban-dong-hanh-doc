import { useEffect, useState } from 'react';
import { CheckCircle2, HelpCircle, Volume2, XCircle } from 'lucide-react';
import { speakText } from '../../services/ttsService';

export default function QuizPanel({ lesson, speechRate, onScoreChange }) {
  const [answers, setAnswers] = useState({});
  const quiz = lesson?.quiz || [];

  useEffect(() => {
    setAnswers({});
  }, [lesson?.id]);

  const correctCount = quiz.filter(
    (q, idx) => answers[idx] === q.correctIndex
  ).length;

  useEffect(() => {
    onScoreChange?.(correctCount, quiz.length);
  }, [correctCount, quiz.length, onScoreChange]);

  if (quiz.length === 0) return null;

  return (
    <section
      className="rounded-2xl p-5 sm:p-8 border border-black/10 space-y-5"
      style={{ backgroundColor: 'var(--bg-card)' }}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-black/10 pb-3">
        <div className="flex items-center gap-2 font-bold text-xl">
          <HelpCircle className="w-6 h-6" style={{ color: 'var(--accent)' }} />
          <span>Ôn tập nhẹ cuối bài</span>
        </div>
        <span className="text-sm font-bold px-3 py-1 rounded-full border border-black/15">
          Đúng: {correctCount} / {quiz.length}
        </span>
      </div>

      <div className="space-y-5">
        {quiz.map((q, qIdx) => {
          const picked = answers[qIdx];
          return (
            <div
              key={qIdx}
              className="p-4 rounded-xl border border-black/10 space-y-3"
              style={{ backgroundColor: 'var(--bg-page)' }}
            >
              <div className="flex items-start justify-between gap-3">
                <p className="font-bold text-lg">
                  Câu {qIdx + 1}: {q.question}
                </p>
                <button
                  type="button"
                  onClick={() => speakText(q.question, speechRate)}
                  className="shrink-0 flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-semibold text-white cursor-pointer"
                  style={{ backgroundColor: 'var(--accent)' }}
                >
                  <Volume2 className="w-4 h-4" />
                  <span>Nghe</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {q.options.map((opt, oIdx) => {
                  const isPicked = picked === oIdx;
                  const isCorrect = oIdx === q.correctIndex;
                  let borderColor = 'rgba(0,0,0,0.15)';
                  if (isPicked) {
                    borderColor = isCorrect ? '#16a34a' : '#dc2626';
                  }

                  return (
                    <button
                      key={oIdx}
                      type="button"
                      onClick={() => setAnswers((prev) => ({ ...prev, [qIdx]: oIdx }))}
                      className="flex items-center justify-between gap-2 text-left p-3.5 rounded-xl border-2 font-medium cursor-pointer transition"
                      style={{ borderColor, backgroundColor: 'var(--bg-card)' }}
                    >
                      <span>{opt}</span>
                      {isPicked &&
                        (isCorrect ? (
                          <CheckCircle2 className="w-5 h-5 text-green-600 shrink-0" />
                        ) : (
                          <XCircle className="w-5 h-5 text-red-600 shrink-0" />
                        ))}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}