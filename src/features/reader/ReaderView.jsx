import { useCallback, useEffect, useRef, useState } from 'react';
import {
  BookMarked,
  ChevronLeft,
  ChevronRight,
  ArrowDownCircle,
  Mic,
  MicOff,
  Play,
  Save,
  Sparkles,
  Square,
  Volume2,
} from 'lucide-react';
import { analyzeReadingSession } from '../../core/adaptiveEngine';
import { saveReadingSession } from '../../services/sessionService';
import {
  evaluateReading,
  isSpeechRecognitionSupported,
  startListening,
  stopListening,
} from '../../services/speechRecognitionService';
import { playLessonHybrid, speakText, stopSpeech } from '../../services/ttsService';
import DictionaryModal from './DictionaryModal';
import QuizPanel from './QuizPanel';

const SPEED_OPTIONS = [
  { label: 'Chậm', value: 0.8 },
  { label: 'Vừa', value: 0.95 },
  { label: 'Nhanh', value: 1.15 },
];

export default function ReaderView({
  lesson,
  profile,
  studentName,
  classItem,
  onUpdateProfile,
  onProgressChange,
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPlayingAll, setIsPlayingAll] = useState(false);
  const [selectedWord, setSelectedWord] = useState(null);
  const [readingCompleted, setReadingCompleted] = useState(false);

  // Luyện đọc bằng giọng nói
  const [isListening, setIsListening] = useState(false);
  const [practiceResult, setPracticeResult] = useState(null);
  const [micError, setMicError] = useState('');

  // Telemetry & cuộn xuống Quiz
  const startedAtRef = useRef(Date.now());
  const quizSectionRef = useRef(null);
  const [replaysBySentence, setReplaysBySentence] = useState({});
  const [lookedUpWords, setLookedUpWords] = useState([]);
  const [quizResult, setQuizResult] = useState({ score: 0, total: 0 });
  const [savingSession, setSavingSession] = useState(false);
  const [adaptiveResult, setAdaptiveResult] = useState(null);

  const sentences = lesson?.sentences || [];
  const difficultWords = lesson?.difficultWords || [];

  useEffect(() => {
    stopSpeech();
    stopListening();
    setIsPlayingAll(false);
    setIsListening(false);
    setPracticeResult(null);
    setMicError('');
    setActiveIndex(0);
    setReadingCompleted(false);
    setSelectedWord(null);
    startedAtRef.current = Date.now();
    setReplaysBySentence({});
    setLookedUpWords([]);
    setAdaptiveResult(null);
    return () => {
      stopSpeech();
      stopListening();
    };
  }, [lesson?.id]);

  useEffect(() => {
    setPracticeResult(null);
    setMicError('');
    stopListening();
    setIsListening(false);
    onProgressChange?.(activeIndex, sentences.length, readingCompleted);
  }, [activeIndex, sentences.length, readingCompleted, onProgressChange]);

  const handleSpeakCurrentSentence = useCallback(() => {
    const sentence = sentences[activeIndex];
    if (!sentence) return;
    stopListening();
    setIsListening(false);
    setIsPlayingAll(false);
    setReplaysBySentence((prev) => ({
      ...prev,
      [sentence.id]: (prev[sentence.id] || 0) + 1,
    }));
    speakText(sentence.text, profile.speechRate, profile.voice);
  }, [sentences, activeIndex, profile.speechRate, profile.voice]);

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

  const isLastSentence = sentences.length > 0 && activeIndex === sentences.length - 1;
  const progressPct = sentences.length
    ? Math.round(((activeIndex + 1) / sentences.length) * 100)
    : 0;

  const handleTogglePlayAll = () => {
    stopListening();
    setIsListening(false);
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
      voice: profile.voice,
      onSentenceChange: (idx) => setActiveIndex(idx),
      onEnd: () => setIsPlayingAll(false),
    });
  };

  const handleTogglePracticeMic = () => {
    if (isListening) {
      stopListening();
      setIsListening(false);
      return;
    }
    const targetSentence = sentences[activeIndex]?.text || '';
    if (!targetSentence) return;

    stopSpeech();
    setIsPlayingAll(false);
    setMicError('');
    setPracticeResult(null);
    setIsListening(true);

    startListening({
      onResult: (spokenText) => {
        setPracticeResult(evaluateReading(targetSentence, spokenText));
      },
      onError: (msg) => setMicError(msg),
      onEnd: () => setIsListening(false),
    });
  };

  // Khi học sinh bấm xong phần đọc ở câu cuối → cuộn xuống Quiz & báo Bạn Cú hướng dẫn
  const handleDoneReadingGoQuiz = () => {
    stopSpeech();
    stopListening();
    setIsPlayingAll(false);
    setIsListening(false);
    setReadingCompleted(true);
    quizSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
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
        classId: classItem?.id || null,
        className: classItem?.name || 'Chung',
        lessonId: lesson.id,
        lessonTitle: lesson.title,
        presetId: profile.presetId || profile.id || 'standard',
        durationSec,
        replaysBySentence,
        totalReplays: analysis.totalReplays,
        lookedUpWords,
        quizScore: quizResult.score,
        quizTotal: quizResult.total,
        suggestions: analysis.suggestions,
      });

      setAdaptiveResult({ ...analysis, durationSec });
      speakText(
        `Chúc mừng ${studentName || 'bé'} đã hoàn thành bài đọc ${lesson.title}! Em giỏi lắm!`,
        0.92,
        profile.voice
      );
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
          className="inline-block underline decoration-dotted decoration-2 underline-offset-4 font-bold px-1.5 rounded-lg transition hover:opacity-80 cursor-pointer"
          style={{
            color: 'var(--accent)',
            backgroundColor: 'var(--accent-soft)',
          }}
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
  className="card-elevated rounded-[28px] border p-5 sm:p-8 space-y-6 shadow-[0_14px_40px_rgba(37,99,235,0.08)]"
  style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-soft)' }}
>
        <header
          className="space-y-4 pb-5 border-b"
          style={{ borderColor: 'var(--border-soft)' }}
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full"
                  style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
                >
                  <BookMarked className="w-3.5 h-3.5" />
                  {lesson.grade}
                </span>
                {difficultWords.length > 0 && (
                  <span
                    className="text-xs font-semibold px-3 py-1 rounded-full"
                    style={{ backgroundColor: 'var(--bg-subtle)', color: 'var(--text-muted)' }}
                  >
                    {difficultWords.length} từ khó có giải nghĩa
                  </span>
                )}
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                {lesson.title}
              </h2>
            </div>

            <div
              className="text-sm font-bold px-4 py-2 rounded-2xl"
              style={{ backgroundColor: 'var(--bg-subtle)' }}
            >
              Câu {activeIndex + 1} / {sentences.length}
            </div>
          </div>

          <div
            className="w-full h-2.5 rounded-full overflow-hidden"
            style={{ backgroundColor: 'var(--bg-subtle)' }}
          >
            <div
              className="h-full rounded-full transition-all duration-300"
             style={{
  width: `${progressPct}%`,
  background: 'linear-gradient(90deg, #2563eb, #0d9488, #f59e0b)',
}}
            />
          </div>
        </header>

        {/* Thanh điều khiển đọc & Luyện đọc bằng giọng nói */}
        <div
          className="flex flex-wrap items-center gap-2.5 p-3.5 rounded-2xl"
          style={{ backgroundColor: 'var(--bg-subtle)' }}
        >
          <button
            type="button"
            onClick={handleSpeakCurrentSentence}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-sm text-white shadow-sm cursor-pointer transition active:scale-[0.98]"
            style={{ backgroundColor: 'var(--accent)' }}
          >
            <Volume2 className="w-4 h-4" />
            <span>Đọc câu này (R)</span>
          </button>

          <button
            type="button"
            onClick={handleTogglePlayAll}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-sm border-2 cursor-pointer transition active:scale-[0.98]"
            style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--accent)' }}
          >
            {isPlayingAll ? (
              <>
                <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse" />
                <Square className="w-4 h-4" />
                <span>Dừng</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4" />
                <span>Đọc cả bài</span>
              </>
            )}
          </button>

          {isSpeechRecognitionSupported() && (
            <button
              type="button"
              onClick={handleTogglePracticeMic}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-sm border-2 cursor-pointer transition active:scale-[0.98]"
              style={{
                backgroundColor: isListening ? '#dc2626' : 'var(--bg-card)',
                color: isListening ? '#ffffff' : 'var(--text-main)',
                borderColor: isListening ? '#dc2626' : '#16a34a',
              }}
            >
              {isListening ? (
                <>
                  <MicOff className="w-4 h-4 animate-pulse" />
                  <span>Đang nghe bé đọc...</span>
                </>
              ) : (
                <>
                  <Mic className="w-4 h-4 text-green-600" />
                  <span>Em đọc thử</span>
                </>
              )}
            </button>
          )}

          <div className="flex items-center gap-1.5 ml-auto">
            <span className="text-xs font-bold mr-1" style={{ color: 'var(--text-muted)' }}>
              Tốc độ:
            </span>
            <div
              className="inline-flex rounded-xl p-1 gap-1"
              style={{ backgroundColor: 'var(--bg-card)' }}
            >
              {SPEED_OPTIONS.map((opt) => {
                const active = Math.abs(profile.speechRate - opt.value) < 0.08;
                return (
                  <button
                    key={opt.label}
                    type="button"
                    onClick={() => onUpdateProfile?.({ speechRate: opt.value })}
                    className="px-2.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition"
                    style={{
                      backgroundColor: active ? 'var(--accent)' : 'transparent',
                      color: active ? '#ffffff' : 'var(--text-main)',
                    }}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Kết quả luyện đọc bằng giọng nói */}
        {micError && (
          <div className="p-3.5 rounded-2xl text-sm font-semibold bg-amber-50 text-amber-800 border border-amber-300">
            {micError}
          </div>
        )}

        {practiceResult && (
          <div
            className="p-4 rounded-2xl border-2 space-y-2.5"
            style={{ backgroundColor: 'var(--focus-bg)', borderColor: '#16a34a' }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-extrabold text-sm text-green-700">
                {practiceResult.feedback}
              </span>
              <span className="text-xs font-extrabold px-3 py-1 rounded-full bg-green-600 text-white">
                Đúng {practiceResult.matchedCount}/{practiceResult.totalWords} từ ({practiceResult.accuracyPct}%)
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5 text-sm">
              {practiceResult.wordResults.map((item, idx) => (
                <span
                  key={idx}
                  className={`px-2 py-0.5 rounded-lg font-bold ${
                    item.matched
                      ? 'bg-green-100 text-green-800'
                      : 'bg-amber-100 text-amber-800 underline decoration-dotted'
                  }`}
                >
                  {item.word}
                </span>
              ))}
            </div>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
              Máy nghe được: “{practiceResult.spokenText}”
            </p>
          </div>
        )}

        {/* Nội dung bài đọc */}
        <div
          className="space-y-3.5 py-2"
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
                className={`px-5 py-4 rounded-2xl cursor-pointer select-none ${rulerClass}`}
              >
                {renderSentenceWithWords(sentence.text)}
              </p>
            );
          })}
        </div>

        <footer
          className="space-y-3 pt-5 border-t"
          style={{ borderColor: 'var(--border-soft)' }}
        >
          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              disabled={activeIndex === 0}
              onClick={() => setActiveIndex((prev) => Math.max(0, prev - 1))}
              className="flex items-center gap-2 px-5 sm:px-6 py-3.5 rounded-2xl font-bold text-sm sm:text-base border-2 cursor-pointer transition active:scale-[0.98] disabled:opacity-35"
              style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--accent)' }}
            >
              <ChevronLeft className="w-5 h-5" />
              <span>Câu trước</span>
            </button>

            {isLastSentence ? (
              <button
                type="button"
                onClick={handleDoneReadingGoQuiz}
                className="flex items-center gap-2 px-5 sm:px-6 py-3.5 rounded-2xl font-bold text-sm sm:text-base text-white bg-emerald-600 hover:bg-emerald-700 shadow-sm cursor-pointer transition active:scale-[0.98]"
              >
                <span>Đọc xong → Làm câu hỏi</span>
                <ArrowDownCircle className="w-5 h-5" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() =>
                  setActiveIndex((prev) => Math.min(sentences.length - 1, prev + 1))
                }
                className="flex items-center gap-2 px-5 sm:px-6 py-3.5 rounded-2xl font-bold text-sm sm:text-base text-white shadow-sm cursor-pointer transition active:scale-[0.98]"
                style={{ backgroundColor: 'var(--accent)' }}
              >
                <span>Câu tiếp theo</span>
                <ChevronRight className="w-5 h-5" />
              </button>
            )}
          </div>

          <p className="text-xs text-center" style={{ color: 'var(--text-muted)' }}>
            Mẹo: Phím ↑ / ↓ hoặc Space chuyển dòng • Phím R đọc lại • Chạm từ in đậm để tra nghĩa
          </p>
        </footer>
      </article>

      <div ref={quizSectionRef} className="scroll-mt-24">
        <QuizPanel
          lesson={lesson}
          speechRate={profile.speechRate}
          voice={profile.voice}
          onScoreChange={handleScoreChange}
        />
      </div>

      <section className="card-elevated rounded-3xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span
              className="px-3 py-1.5 rounded-xl font-semibold"
              style={{ backgroundColor: 'var(--bg-subtle)' }}
            >
              Nghe lại:{' '}
              <strong>{Object.values(replaysBySentence).reduce((a, b) => a + b, 0)} lần</strong>
            </span>
            <span
              className="px-3 py-1.5 rounded-xl font-semibold"
              style={{ backgroundColor: 'var(--bg-subtle)' }}
            >
              Đã tra: <strong>{lookedUpWords.length} từ khó</strong>
            </span>
          </div>

          <button
            type="button"
            disabled={savingSession}
            onClick={handleFinishSession}
            className="flex items-center gap-2 px-6 py-3.5 rounded-2xl font-bold text-white shadow-sm cursor-pointer transition active:scale-[0.98] disabled:opacity-50"
            style={{ backgroundColor: 'var(--accent)' }}
          >
            <Save className="w-5 h-5" />
            <span>{savingSession ? 'Đang lưu...' : 'Hoàn thành & Lưu kết quả đọc'}</span>
          </button>
        </div>

        {adaptiveResult && (
          <div
            className="p-5 rounded-2xl border-2 space-y-3"
            style={{ backgroundColor: 'var(--focus-bg)', borderColor: 'var(--accent)' }}
          >
            <div className="flex items-center gap-2 font-bold text-base">
              <Sparkles className="w-5 h-5" style={{ color: 'var(--accent)' }} />
              <span>Gợi ý cá nhân hóa sau buổi đọc ({adaptiveResult.durationSec} giây)</span>
            </div>
            <ul className="list-disc pl-5 space-y-1.5 text-sm leading-relaxed">
              {adaptiveResult.suggestions.map((s, i) => (
                <li key={i}>{s}</li>
              ))}
            </ul>
            {adaptiveResult.recommendedPatch && (
              <button
                type="button"
                onClick={() => onUpdateProfile?.(adaptiveResult.recommendedPatch)}
                className="px-5 py-2.5 rounded-xl text-sm font-bold text-white cursor-pointer transition active:scale-[0.98]"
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
        voice={profile.voice}
        onClose={() => setSelectedWord(null)}
      />
    </div>
  );
}