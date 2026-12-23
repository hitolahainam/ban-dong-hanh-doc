import { useState, useEffect, useMemo, useCallback } from 'react';
import {
  BookOpen,
  Maximize2,
  Minimize2,
  Calculator,
  LogOut,
  User,
  GraduationCap,
  Lock,
  Sparkles,
} from 'lucide-react';
import * as sessionService from './services/sessionService';
import StructuredLessonWorkspace from './features/lesson/StructuredLessonWorkspace';
import { DEMO_STRUCTURED_LESSONS } from './features/lesson/demoStructuredLessons';
import * as presetsModule from './core/presets';
import { subscribeClasses } from './services/classService';
import { subscribeLessons } from './services/lessonService';
import * as ttsService from './services/ttsService';
import StudentGate from './components/StudentGate';
import TeacherPinModal from './components/TeacherPinModal';
import CompanionMascot from './components/CompanionMascot';
import ReaderView from './features/reader/ReaderView';
import PresetBar from './features/settings/PresetBar';
import TeacherStudio from './features/teacher/TeacherStudio';

const rawPresets =
  presetsModule.PRESETS ||
  presetsModule.SUPPORT_PRESETS ||
  presetsModule.READING_PRESETS ||
  presetsModule.default ||
  Object.values(presetsModule).find(
    (v) => Array.isArray(v) || (v && typeof v === 'object')
  );

const PRESETS = Array.isArray(rawPresets)
  ? rawPresets
  : rawPresets
  ? Object.values(rawPresets)
  : [];

const stopSpeaking = () => {
  ttsService.stopSpeech?.();
  ttsService.stopSpeaking?.();
  ttsService.stopAudio?.();
  ttsService.stop?.();
};

export default function App() {
  const [mode, setMode] = useState('student');
  const [studentSession, setStudentSession] = useState(null);
  const [teacherUnlocked, setTeacherUnlocked] = useState(false);
  const [showPinModal, setShowPinModal] = useState(false);

  const [classes, setClasses] = useState([]);
  const [lessons, setLessons] = useState([]);

  const [selectedLessonId, setSelectedLessonId] = useState(null);
  const [selectedSubject, setSelectedSubject] = useState('vietnamese'); // 'vietnamese' | 'math'

  const [voice, setVoice] = useState('hue-maingoc');
  const [profile, setProfile] = useState(() => {
    const first = PRESETS[0] || {};
    const initialPresetId = first.presetId || first.id || 'standard';
    return {
      id: initialPresetId,
      presetId: initialPresetId,
      theme: 'default',
      fontSize: 18,
      lineHeight: 1.8,
      letterSpacing: 0.02,
      wordSpacing: 0.08,
      readingRuler: false,
      rulerEnabled: false,
      sentenceMode: false,
      focusSentence: false,
      speechRate: 0.95,
      voice: 'hue-maingoc',
      ...first,
    };
  });

  const [focusMode, setFocusMode] = useState(false);
  const [readingProgress, setReadingProgress] = useState({
    currentIndex: 0,
    totalSentences: 0,
    completed: false,
  });

  useEffect(() => {
    const unsubClasses = subscribeClasses(setClasses);
    const unsubLessons = subscribeLessons(setLessons);
    return () => {
      unsubClasses?.();
      unsubLessons?.();
    };
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', profile.theme || 'default');
  }, [profile.theme]);

  useEffect(() => {
    if (!studentSession || classes.length === 0) return;
    const stillExists = classes.some((c) => c.id === studentSession.classId);
    if (!stillExists) {
      stopSpeaking();
      setStudentSession(null);
      setFocusMode(false);
      alert(`Lớp "${studentSession.className}" hiện không còn hoạt động. Em hãy chọn lớp khác nhé.`);
    }
  }, [classes, studentSession]);

  const visibleLessons = useMemo(() => {
    const merged = [...DEMO_STRUCTURED_LESSONS, ...lessons];
    const byClass = !studentSession
      ? merged
      : merged.filter((l) => !l.classId || l.classId === studentSession.classId);

    return byClass.filter((l) => {
      const lessonSubject = l.subject || 'vietnamese';
      return lessonSubject === selectedSubject;
    });
  }, [lessons, studentSession, selectedSubject]);

  const activeLesson = useMemo(() => {
    if (visibleLessons.length === 0) return null;
    return (
      visibleLessons.find((l) => l.id === selectedLessonId) || visibleLessons[0]
    );
  }, [visibleLessons, selectedLessonId]);

  useEffect(() => {
    if (activeLesson) {
      setReadingProgress({
        currentIndex: 0,
        totalSentences: activeLesson.sentences?.length || 0,
        completed: false,
      });
    }
  }, [activeLesson?.id]);

  const handleProgressChange = useCallback((arg1, arg2, arg3) => {
    setReadingProgress((prev) => {
      const next =
        arg1 && typeof arg1 === 'object'
          ? {
              currentIndex: arg1.currentIndex ?? prev.currentIndex,
              totalSentences: arg1.totalSentences ?? prev.totalSentences,
              completed: arg1.completed ?? prev.completed,
            }
          : {
              currentIndex: arg1 ?? prev.currentIndex,
              totalSentences: arg2 ?? prev.totalSentences,
              completed: arg3 ?? prev.completed,
            };

      if (
        prev.currentIndex === next.currentIndex &&
        prev.totalSentences === next.totalSentences &&
        prev.completed === next.completed
      ) {
        return prev;
      }
      return next;
    });
  }, []);

  const handleUpdateProfile = useCallback((next) => {
    setProfile((prev) => {
      const raw = typeof next === 'function' ? next(prev) : { ...prev, ...next };
      const resolvedId = raw.presetId || raw.id || prev.presetId || 'standard';
      const updated = { ...raw, id: resolvedId, presetId: resolvedId };
      if (updated.voice) {
        setVoice(updated.voice);
      }
      return updated;
    });
  }, []);

  const handleSelectPreset = useCallback((presetOrId) => {
    const target =
      typeof presetOrId === 'string'
        ? PRESETS.find((p) => p.id === presetOrId || p.presetId === presetOrId)
        : presetOrId;
    if (!target) return;
    const resolvedId = target.presetId || target.id || 'standard';
    setProfile((prev) => ({
      ...prev,
      ...target,
      id: resolvedId,
      presetId: resolvedId,
      voice: target.voice || prev.voice || 'hue-maingoc',
    }));
  }, []);

  const handleVoiceChange = useCallback(
    (v) => {
      setVoice(v);
      handleUpdateProfile({ voice: v });
    },
    [handleUpdateProfile]
  );

  const handleOpenTeacher = () => {
    if (studentSession) return;
    stopSpeaking();
    setTeacherUnlocked(false);
    setShowPinModal(true);
  };

  const handlePinSuccess = () => {
    setShowPinModal(false);
    setTeacherUnlocked(true);
    setMode('teacher');
  };

  const handleExitTeacher = () => {
    stopSpeaking();
    setTeacherUnlocked(false);
    setMode('student');
  };

  const handleEnterStudent = (sessionInfo) => {
    setStudentSession(sessionInfo);
    setMode('student');
    setTeacherUnlocked(false);
    setShowPinModal(false);
  };
const handleExitStudent = () => {
    stopSpeaking();
    setStudentSession(null);
    setFocusMode(false);
  };
const handleStructuredComplete = useCallback(
    async (summary) => {
      if (!studentSession) return false;

      const accuracy = summary.quizTotal
        ? Math.round((summary.quizScore / summary.quizTotal) * 100)
        : 100;
      const autoSuggestions = [];
      if (summary.subject === 'math') {
        if (accuracy < 60) {
          autoSuggestions.push('Môn Toán: nên bật lại minh họa từng bước và kèm thêm phần đặt tính.');
        } else {
          autoSuggestions.push('Môn Toán: nắm tốt các bước giải trực quan.');
        }
      } else if (accuracy < 60) {
        autoSuggestions.push('Tiếng Việt: nên giảm tốc độ giọng đọc AI và cho em nghe lại từng dòng.');
      } else {
        autoSuggestions.push('Tiếng Việt: hoàn thành tốt tiến trình 35 phút.');
      }
      if ((summary.totalReplays || 0) >= 6) {
        autoSuggestions.push('Nghe lại nhiều lần — nên duy trì giọng đọc 3 miền hỗ trợ.');
      }

      await sessionService.saveReadingSession({
        studentName: studentSession.studentName,
        classId: studentSession.classId,
        className: studentSession.className,
        lessonId: summary.lessonId,
        lessonTitle: summary.lessonTitle,
        subject: summary.subject || 'vietnamese',
        presetId: profile.presetId || profile.id || 'standard',
        durationSec: summary.durationSec,
        totalReplays: summary.totalReplays,
        lookedUpWords: summary.lookedUpWords || [],
        quizScore: summary.quizScore,
        quizTotal: summary.quizTotal,
        suggestions: autoSuggestions,
      });

      return true;
    },
    [studentSession, profile.id, profile.presetId]
  );

  const activeVoice = profile.voice || voice;
  const activePresetId = profile.presetId || profile.id || 'standard';
  const isDefaultTheme =
    !profile.theme || profile.theme === 'default' || profile.theme === 'standard';

  const topProgressPct = readingProgress.totalSentences
    ? Math.round(((readingProgress.currentIndex + 1) / readingProgress.totalSentences) * 100)
    : 0;

  // --- MÀN HÌNH 1: CỔNG ĐĂNG NHẬP ---
  if (mode === 'student' && !studentSession) {
    return (
      <>
        <StudentGate
          classes={classes}
          voice={activeVoice}
          onEnterStudent={handleEnterStudent}
          onOpenTeacher={handleOpenTeacher}
        />
        <TeacherPinModal
          isOpen={showPinModal}
          onClose={() => setShowPinModal(false)}
          onSuccess={handlePinSuccess}
        />
      </>
    );
  }

  // --- MÀN HÌNH 2: GIÁO VIÊN ---
  if (mode === 'teacher' && teacherUnlocked) {
    return (
      <div className="min-h-screen bg-slate-50 text-slate-900">
        <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
          <div className="mx-auto flex max-w-[1440px] items-center justify-between px-4 py-3 sm:px-6">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-sm">
                <GraduationCap className="h-5 w-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-base font-extrabold text-slate-900 sm:text-lg">
                    Bạn Đồng Hành Đọc Cùng Em
                  </h1>
                  <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-bold text-indigo-700">
                    Quản lý Giáo viên
                  </span>
                </div>
                <p className="text-xs text-slate-500">
                  Quản lý lớp học, bài đọc và theo dõi tiến độ học sinh
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleExitTeacher}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-bold text-slate-700 hover:bg-slate-100 cursor-pointer transition"
            >
              <Lock className="h-4 w-4 text-slate-500" />
              Thoát & Khóa PIN
            </button>
          </div>
        </header>

        <main className="mx-auto max-w-[1440px] p-4 sm:p-6">
          <TeacherStudio classes={classes} lessons={lessons} />
        </main>
      </div>
    );
  }

  // --- MÀN HÌNH 3: KHÔNG GIAN HỌC TẬP HỌC SINH (ĐỒNG BỘ PHONG CÁCH SLIDE 1) ---
  return (
    <div
      className="min-h-screen transition-colors duration-200"
      style={{
        color: 'var(--text-main)',
        background: isDefaultTheme
          ? 'radial-gradient(circle at 88% 12%, rgba(13, 148, 136, 0.11) 0%, transparent 38%), radial-gradient(circle at 8% 90%, rgba(245, 158, 11, 0.12) 0%, transparent 36%), linear-gradient(135deg, #fffdf7 0%, #eff6ff 100%)'
          : 'var(--bg-page)',
      }}
    >
      {/* Header kính mờ hiện đại + thanh tiến trình gradient */}
      <header
        className="sticky top-0 z-30 border-b backdrop-blur-md transition-colors"
        style={{
          backgroundColor: isDefaultTheme ? 'rgba(255, 255, 255, 0.88)' : 'var(--bg-card)',
          borderColor: 'var(--border-soft)',
        }}
      >
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-teal-500 text-white shadow-sm">
              <BookOpen className="h-5 w-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-base sm:text-lg font-black tracking-tight">
                  Bạn Đồng Hành{' '}
                  <span className="bg-gradient-to-r from-blue-600 to-teal-600 bg-clip-text text-transparent">
                    Đọc Cùng Em
                  </span>
                </h1>
                <span className="hidden sm:inline-flex items-center gap-1 rounded-full bg-teal-50 border border-teal-200 px-2.5 py-0.5 text-xs font-bold text-teal-700">
                  <Sparkles className="h-3 w-3" />
                  {studentSession.className}
                </span>
              </div>
              <p className="text-xs hidden sm:block" style={{ color: 'var(--text-muted)' }}>
                Không gian luyện đọc hòa nhập cá nhân hóa
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setFocusMode((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-sm font-bold transition cursor-pointer ${
                focusMode
                  ? 'border-blue-600 bg-blue-600 text-white shadow-sm'
                  : 'hover:opacity-90'
              }`}
              style={
                focusMode
                  ? undefined
                  : {
                      backgroundColor: 'var(--bg-card)',
                      borderColor: 'var(--border-soft)',
                      color: 'var(--text-main)',
                    }
              }
            >
              {focusMode ? (
                <>
                  <Minimize2 className="h-4 w-4" />
                  <span className="hidden sm:inline">Hiện lại 3 cột</span>
                </>
              ) : (
                <>
                  <Maximize2 className="h-4 w-4" />
                  <span className="hidden sm:inline">Chế độ Tập trung</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleExitStudent}
              className="inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-sm font-bold hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200 transition cursor-pointer"
              style={{
                backgroundColor: 'var(--bg-card)',
                borderColor: 'var(--border-soft)',
                color: 'var(--text-main)',
              }}
            >
              <LogOut className="h-4 w-4" />
              <span>Thoát lớp</span>
            </button>
          </div>
        </div>

        {/* Thanh tiến độ đọc mảnh gradient chuẩn Slide 1 */}
        <div className="h-1 w-full bg-slate-200/50">
          <div
            className="h-full transition-all duration-300"
            style={{
              width: `${topProgressPct}%`,
              background: 'linear-gradient(90deg, #2563eb, #0d9488, #f59e0b)',
            }}
          />
        </div>
      </header>

      <main className="mx-auto max-w-[1440px] p-4 sm:p-6">
        <div
          className={`grid gap-6 ${
            focusMode
              ? 'mx-auto max-w-4xl grid-cols-1'
              : 'grid-cols-1 lg:grid-cols-12'
          }`}
        >
          {/* Cột trái: Thẻ học sinh & Thư viện bài đọc */}
          {!focusMode && (
            <aside className="space-y-4 lg:col-span-3">
              <div
                className="rounded-3xl border p-5 shadow-[0_12px_32px_rgba(15,23,42,0.06)]"
                style={{
                  backgroundColor: 'var(--bg-card)',
                  borderColor: 'var(--border-soft)',
                }}
              >
                <div className="flex items-center gap-3.5">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-teal-500 text-white shadow-sm">
                    <User className="h-6 w-6" />
                  </div>
                  <div className="min-w-0">
                    <p
                      className="text-[11px] font-extrabold uppercase tracking-wider"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      Học sinh đang đọc
                    </p>
                    <p className="truncate text-lg font-extrabold">
                      {studentSession.studentName}
                    </p>
                    <span className="mt-0.5 inline-block rounded-lg bg-blue-50 px-2 py-0.5 text-xs font-bold text-blue-700">
                      {studentSession.className}
                    </span>
                  </div>
                </div>
              </div>

              <div
                className="rounded-3xl border p-5 shadow-[0_12px_32px_rgba(15,23,42,0.06)]"
                style={{
                  backgroundColor: 'var(--bg-card)',
                  borderColor: 'var(--border-soft)',
                }}
              >
                {/* Bộ chuyển Môn Tiếng Việt / Môn Toán */}
                <div className="mb-4 grid grid-cols-2 gap-1.5 rounded-2xl bg-slate-100 p-1">
                  <button
                    type="button"
                    onClick={() => {
                      stopSpeaking();
                      setSelectedSubject('vietnamese');
                      setSelectedLessonId(null);
                    }}
                    className={`inline-flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-extrabold transition cursor-pointer ${
                      selectedSubject === 'vietnamese'
                        ? 'bg-blue-600 text-white shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <BookOpen className="h-3.5 w-3.5" />
                    Tiếng Việt
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      stopSpeaking();
                      setSelectedSubject('math');
                      setSelectedLessonId(null);
                    }}
                    className={`inline-flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-extrabold transition cursor-pointer ${
                      selectedSubject === 'math'
                        ? 'bg-teal-600 text-white shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Calculator className="h-3.5 w-3.5" />
                    Môn Toán
                  </button>
                </div>
                <div className="mb-3.5 flex items-center justify-between">
                  <h2
                    className="text-xs font-extrabold uppercase tracking-wider"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    Thư viện bài đọc
                  </h2>
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-bold text-slate-700">
                    {visibleLessons.length} bài
                  </span>
                </div>

                {visibleLessons.length === 0 ? (
                  <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
                    Lớp hiện chưa có bài đọc nào.
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {visibleLessons.map((lesson) => {
                      const isSelected = activeLesson?.id === lesson.id;
                      return (
                        <button
                          key={lesson.id}
                          type="button"
                          onClick={() => {
                            stopSpeaking();
                            setSelectedLessonId(lesson.id);
                          }}
                          className={`w-full rounded-2xl border-2 p-3.5 text-left transition cursor-pointer ${
                            isSelected ? 'shadow-sm' : 'hover:opacity-90'
                          }`}
                          style={{
                            borderColor: isSelected ? 'var(--accent)' : 'var(--border-soft)',
                            backgroundColor: isSelected ? 'var(--accent-soft)' : 'var(--bg-subtle)',
                          }}
                        >
                          <p className="font-extrabold text-sm line-clamp-1">
                            {lesson.title}
                          </p>
                          <div
                            className="mt-1.5 flex items-center justify-between text-xs font-semibold"
                            style={{ color: 'var(--text-muted)' }}
                          >
                            <span>{lesson.grade || 'Lớp 2'}</span>
                            <span>{lesson.sentences?.length || 0} câu</span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </aside>
          )}

          {/* Cột giữa: Không gian đọc chính */}
          <section className={focusMode ? 'col-span-1' : 'lg:col-span-6'}>
            {activeLesson ? (
            activeLesson.format === 'structured_lesson' || activeLesson.steps?.length > 0 ? (
                <StructuredLessonWorkspace
                  key={`${studentSession.classId}-${activeLesson.id}`}
                  lesson={activeLesson}
                  profile={profile}
                  studentName={studentSession.studentName}
                  onProgressChange={handleProgressChange}
                  onLessonComplete={handleStructuredComplete}
                />
              ) : (
                <ReaderView
                  key={`${studentSession.classId}-${activeLesson.id}`}
                  lesson={activeLesson}
                  profile={profile}
                  studentName={studentSession.studentName}
                  classItem={{
                    id: studentSession.classId,
                    name: studentSession.className,
                    code: studentSession.classCode,
                  }}
                  onUpdateProfile={handleUpdateProfile}
                  onProgressChange={handleProgressChange}
                />
              )
            ) : (
              <div
                className="rounded-3xl border p-10 text-center shadow-sm"
                style={{
                  backgroundColor: 'var(--bg-card)',
                  borderColor: 'var(--border-soft)',
                  color: 'var(--text-muted)',
                }}
              >
                Đang tải bài đọc...
              </div>
            )}
          </section>

          {/* Cột phải: Linh vật Cú & Hồ sơ hỗ trợ 1 chạm */}
          {!focusMode && (
            <aside className="space-y-4 lg:col-span-3">
              <CompanionMascot
                studentName={studentSession.studentName}
                currentIndex={readingProgress.currentIndex}
                totalSentences={readingProgress.totalSentences}
                completed={readingProgress.completed}
                voice={activeVoice}
                speechRate={profile.speechRate || 0.95}
              />

              <PresetBar
                profile={profile}
                activePresetId={activePresetId}
                settings={profile}
                voice={activeVoice}
                onSelectPreset={handleSelectPreset}
                onChange={handleUpdateProfile}
                onChangeProfile={handleUpdateProfile}
                onUpdateProfile={handleUpdateProfile}
                onUpdateSettings={handleUpdateProfile}
                onVoiceChange={handleVoiceChange}
              />
            </aside>
          )}
        </div>
      </main>
    </div>
  );
}