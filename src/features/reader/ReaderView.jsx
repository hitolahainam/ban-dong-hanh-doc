import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Play,
  Save,
  Sparkles,
  Square,
  Volume2,
} from 'lucide-react';
import { analyzeReadingSession } from '../../core/adaptiveEngine';
import { saveReadingSession } from '../../services/sessionService';
import { playLessonHybrid, speakText, stopSpeech } from '../../services/ttsService';
import DictionaryModal from './DictionaryModal';
import QuizPanel from './QuizPanel';

const SPEED_OPTIONS = [
  { label: 'Chậm', value: 0.8 },
  { label: 'Vừa', value: 0.95 },
  { label: 'Nhanh', value: 1.15 },
];

export default function ReaderView({ lesson, profile, studentName, onUpdateProfile }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPlayingAll, setIsPlayingAll] = useState(false);
  const [selectedWord, setSelectedWord] = useState(null);

  // Telemetry state
  const startedAtRef = useRef(Date.now());
  const [replaysBySentence, setReplaysBySentence] = useState({});
  const [lookedUpWords, setLookedUpWords] = useState([]);
  const [quizResult, setQuizResult] = useState({ score: 0, total: 0 });
  const [savingSession, setSavingSession] = useState(false);
  const [adaptiveResult, setAdaptiveResult] = useState(null);

  const sentences = lesson?.sentences || [];
  const difficultWords = lesson?.difficultWords || [];

  useEffect(() => {
    stopSpeech();
    setIsPlayingAll(false);
    setActiveIndex(0);
    setSelectedWord(null);
    startedAtRef.current = Date.now();
    setReplaysBySentence({});
    setLookedUpWords([]);
    setAdaptiveResult(null);
    return () => stopSpeech();
  }, [lesson?.id]);

  const handleSpeakCurrentSentence = useCallback(() => {
    const sentence = sentences[activeIndex];
    if (!sentence) return;
    setIsPlayingAll(false);
    setReplaysBySentence((prev) => ({
      ...prev,
      [sentence.id]: (prev[sentence.id] || 0) + 1,
    }));
    speakText(sentence.text, profile.speechRate);
  }, [sentences, activeIndex, profile.speechRate]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName)) return;
      if (e.key === 'ArrowDown' || e.key === ' ') {
        e.preventDefault();
        setActiveIndex((prev) => Math.min(sentences.length - 1, prev + 1));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((prev) => Math.max(0, prev - 1));
      } else if (e.key.toLowerCase() === 'r') {
        handleSpeakCurrentSentence();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [sentences.length, handleSpeakCurrentSentence]);

  const handleScoreChange = useCallback((score, total) => {
    setQuizResult({ score, total });
  }, []);

  if (!lesson) return null;

  const handleTogglePlayAll = () => {
    if (isPlayingAll) {
      stopSpeech();
      setIsPlayingAll(false);
      return;
    }
    setIsPlayingAll(true);
    playLessonHybrid({
      lesson,
      startIndex: activeIndex,
      rate: profile.speechRate,
      onSentenceChange: (idx) => setActiveIndex(idx),
      onEnd: () => setIsPlayingAll(false),
    });
  };

  const handleOpenWord = (wordObj) => {
    setSelectedWord(wordObj);
    setLookedUpWords((prev) =>
      prev.includes(wordObj.word) ? prev : [...prev, wordObj.word]
    );
  };

  const handleFinishSession = async () => {
    setSavingSession(true);
    try {
      const durationSec = Math.max(
        1,
        Math.round((Date.now() - startedAtRef.current) / 1000)
      );
      const analysis = analyzeReadingSession({
        replaysBySentence,
        lookedUpWords,
        quizScore: quizResult.score,
        quizTotal: quizResult.total,
        currentProfile: profile,
      });

      await saveReadingSession({
        studentName: studentName || 'Học sinh',
        lessonId: lesson.id,
        lessonTitle: lesson.title,
        presetId: profile.presetId,
        durationSec,
        replaysBySentence,
        totalReplays: analysis.totalReplays,
        lookedUpWords,
        quizScore: quizResult.score,
        quizTotal: quizResult.total,
        suggestions: analysis.suggestions,
      });

      setAdaptiveResult({ ...analysis, durationSec });
    } catch (err) {
      alert('Không lưu được phiên đọc: ' + err.message);
    } finally {
      setSavingSession(false);
    }
  };

  const renderSentenceWithWords = (text) => {
    if (difficultWords.length === 0) return text;
    const escaped = difficultWords
      .map((w) => w.word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
      .join('|');
    const regex = new RegExp(`(${escaped})`, 'gi');
    const parts = text.split(regex);

    return parts.map((part, i) => {
      const match = difficultWords.find(
        (w) => w.word.toLowerCase() === part.toLowerCase()
      );
      if (!match) return <span key={i}>{part}</span>;
      return (
        <button
          key={i}
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            handleOpenWord(match);
          }}
          className="underline decoration-dotted decoration-2 underline-offset-4 font-semibold px-1 rounded hover:opacity-80 cursor-pointer"
          style={{ color: 'var(--accent)' }}
          title="Bấm để xem giải nghĩa từ khó"
        >
          {part}
        </button>
      );
    });
  };

  return (
    <div className="space-y-6">
      <article
        className="rounded-2xl p-5 sm:p-8 border border-black/10 space-y-6"
        style={{ backgroundColor: 'var(--bg-card)' }}
      >
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-black/10 pb-4">
          <div>
            <span
              className="inline-block text-xs font-bold px-3 py-1 rounded-full mb-2"
              style={{ backgroundColor: 'var(--focus-bg)', color: 'var(--accent)' }}
            >
              {lesson.grade}
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold">{lesson.title}</h2>
          </div>

          <div className="text-sm font-semibold px-3 py-1.5 rounded-xl border border-black/10">
            Câu {activeIndex + 1} / {sentences.length}
          </div>
        </header>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleSpeakCurrentSentence}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-sm text-white cursor-pointer"
            style={{ backgroundColor: 'var(--accent)' }}
          >
            <Volume2 className="w-4 h-4" />
            <span>Đọc câu này (R)</span>
          </button>

          <button
            type="button"
            onClick={handleTogglePlayAll}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-sm border-2 cursor-pointer"
            style={{ backgroundColor: 'var(--bg-page)', borderColor: 'var(--accent)' }}
          >
            {isPlayingAll ? <Square className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            <span>{isPlayingAll ? 'Dừng đọc' : 'Đọc cả bài'}</span>
          </button>

          <div className="flex items-center gap-1.5 ml-auto">
            <span className="text-xs font-semibold mr-1">Tốc độ:</span>
            {SPEED_OPTIONS.map((opt) => {
              const active = Math.abs(profile.speechRate - opt.value) < 0.08;
              return (
                <button
                  key={opt.label}
                  type="button"
                  onClick={() => onUpdateProfile?.({ speechRate: opt.value })}
                  className="px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer"
                  style={{
                    backgroundColor: active ? 'var(--accent)' : 'var(--bg-page)',
                    color: active ? '#ffffff' : 'var(--text-main)',
                    borderColor: 'var(--accent)',
                  }}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        <div
          className="space-y-3"
          style={{
            fontSize: `${profile.fontSize}px`,
            lineHeight: profile.lineHeight,
            letterSpacing: `${profile.letterSpacing}px`,
          }}
        >
          {sentences.map((sentence, idx) => {
            const isFocused = idx === activeIndex;
            const rulerClass = profile.rulerEnabled
              ? isFocused
                ? 'sentence-focused'
                : 'sentence-dimmed'
              : 'hover:bg-black/5';

            return (
              <p
                key={sentence.id}
                onClick={() => setActiveIndex(idx)}
                className={`p-3.5 rounded-xl cursor-pointer select-none ${rulerClass}`}
              >
                {renderSentenceWithWords(sentence.text)}
              </p>
            );
          })}
        </div>

        <footer className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-black/10">
          <button
            type="button"
            disabled={activeIndex === 0}
            onClick={() => setActiveIndex((prev) => Math.max(0, prev - 1))}
            className="flex items-center gap-2 px-5 py-3.5 rounded-xl font-bold text-base border-2 cursor-pointer disabled:opacity-40"
            style={{ backgroundColor: 'var(--bg-page)', borderColor: 'var(--accent)' }}
          >
            <ChevronLeft className="w-5 h-5" />
            <span>Câu trước</span>
          </button>

          <span className="text-xs sm:text-sm" style={{ color: 'var(--text-muted)' }}>
            Phím ↑ / ↓ hoặc Space chuyển dòng • Phím R đọc lại • Bấm từ gạch chân để tra nghĩa
          </span>

          <button
            type="button"
            disabled={activeIndex === sentences.length - 1}
            onClick={() => setActiveIndex((prev) => Math.min(sentences.length - 1, prev + 1))}
            className="flex items-center gap-2 px-5 py-3.5 rounded-xl font-bold text-base text-white cursor-pointer disabled:opacity-40"
            style={{ backgroundColor: 'var(--accent)' }}
          >
            <span>Câu tiếp theo</span>
            <ChevronRight className="w-5 h-5" />
          </button>
        </footer>
      </article>

      <QuizPanel
        lesson={lesson}
        speechRate={profile.speechRate}
        onScoreChange={handleScoreChange}
      />

      {/* Nút hoàn thành & Thẻ Gợi ý cá nhân hóa */}
      <section
        className="rounded-2xl p-5 sm:p-6 border border-black/10 space-y-4"
        style={{ backgroundColor: 'var(--bg-card)' }}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="text-sm">
            Đã nghe lại: <strong>{Object.values(replaysBySentence).reduce((a, b) => a + b, 0)} lần</strong> •
            Đã tra: <strong>{lookedUpWords.length} từ khó</strong>
          </div>
          <button
            type="button"
            disabled={savingSession}
            onClick={handleFinishSession}
            className="flex items-center gap-2 px-5 py-3 rounded-xl font-bold text-white cursor-pointer disabled:opacity-50"
            style={{ backgroundColor: 'var(--accent)' }}
          >
            <Save className="w-5 h-5" />
            <span>{savingSession ? 'Đang lưu...' : 'Hoàn thành & Lưu kết quả đọc'}</span>
          </button>
        </div>

        {adaptiveResult && (
          <div
            className="p-4 rounded-xl border-2 space-y-3"
            style={{ backgroundColor: 'var(--bg-page)', borderColor: 'var(--accent)' }}
          >
            <div className="flex items-center gap-2 font-bold">
              <Sparkles className="w-5 h-5" style={{ color: 'var(--accent)' }} />
              <span>Gợi ý cá nhân hóa sau buổi đọc ({adaptiveResult.durationSec} giây)</span>
            </div>
            <ul className="list-disc pl-5 space-y-1 text-sm">
              {adaptiveResult.suggestions.map((s, i) => (
                <li key={i}>{s}</li>
              ))}
            </ul>
            {adaptiveResult.recommendedPatch && (
              <button
                type="button"
                onClick={() => onUpdateProfile?.(adaptiveResult.recommendedPatch)}
                className="px-4 py-2 rounded-xl text-sm font-bold text-white cursor-pointer"
                style={{ backgroundColor: 'var(--accent)' }}
              >
                Áp dụng cấu hình đề xuất ngay
              </button>
            )}
          </div>
        )}
      </section>

      <DictionaryModal
        wordItem={selectedWord}
        speechRate={profile.speechRate}
        onClose={() => setSelectedWord(null)}
      />
    </div>
  );
}