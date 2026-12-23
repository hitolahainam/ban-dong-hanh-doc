import { useCallback, useEffect, useState } from 'react';
import { BookOpen, GraduationCap, Lock, Maximize2, Minimize2, User } from 'lucide-react';
import { READING_PRESETS } from './core/presets';
import { seedSampleLessonsIfEmpty, subscribeLessons } from './services/lessonService';
import { DEFAULT_VOICE } from './services/ttsService';
import CompanionMascot from './components/CompanionMascot';
import TeacherPinModal from './components/TeacherPinModal';
import PresetBar from './features/settings/PresetBar';
import ReaderView from './features/reader/ReaderView';
import TeacherStudio from './features/teacher/TeacherStudio';

const PROFILE_STORAGE_KEY = 'bdh_reading_profile';
const TEACHER_UNLOCK_KEY = 'bdh_teacher_unlocked';

const defaultProfile = {
  presetId: READING_PRESETS[1].id,
  theme: READING_PRESETS[1].theme,
  fontSize: READING_PRESETS[1].fontSize,
  lineHeight: READING_PRESETS[1].lineHeight,
  letterSpacing: READING_PRESETS[1].letterSpacing,
  rulerEnabled: READING_PRESETS[1].rulerEnabled,
  speechRate: READING_PRESETS[1].speechRate,
  voice: DEFAULT_VOICE,
};

export default function App() {
  const [mode, setMode] = useState('student');
  const [focusMode, setFocusMode] = useState(false);
  const [showPinModal, setShowPinModal] = useState(false);
  const [teacherUnlocked, setTeacherUnlocked] = useState(
    () => sessionStorage.getItem(TEACHER_UNLOCK_KEY) === '1'
  );
  const [studentName, setStudentName] = useState('Bé Minh');
  const [lessons, setLessons] = useState([]);
  const [selectedLessonId, setSelectedLessonId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [progress, setProgress] = useState({ currentIndex: 0, total: 0 });
  const [profile, setProfile] = useState(() => {
    try {
      const saved = localStorage.getItem(PROFILE_STORAGE_KEY);
      return saved ? { ...defaultProfile, ...JSON.parse(saved) } : defaultProfile;
    } catch {
      return defaultProfile;
    }
  });

  useEffect(() => {
    localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile));
  }, [profile]);

  useEffect(() => {
    let unsub = () => {};
    seedSampleLessonsIfEmpty()
      .catch(() => {})
      .finally(() => {
        unsub = subscribeLessons((data) => {
          setLessons(data);
          setSelectedLessonId((prev) => prev || data[0]?.id || null);
          setLoading(false);
        });
      });
    return () => unsub();
  }, []);

  const currentLesson = lessons.find((l) => l.id === selectedLessonId) || lessons[0];

  const handleSelectPreset = (preset) => {
    setProfile((prev) => ({
      ...prev,
      presetId: preset.id,
      theme: preset.theme,
      fontSize: preset.fontSize,
      lineHeight: preset.lineHeight,
      letterSpacing: preset.letterSpacing,
      rulerEnabled: preset.rulerEnabled,
      speechRate: preset.speechRate,
    }));
  };

  const handleUpdateProfile = (patch) => {
    setProfile((prev) => ({ ...prev, ...patch }));
  };

  const handleProgressChange = useCallback((currentIndex, total) => {
    setProgress({ currentIndex, total });
  }, []);

  const handleOpenTeacherMode = () => {
    if (teacherUnlocked) {
      setMode('teacher');
    } else {
      setShowPinModal(true);
    }
  };

  const handleUnlockTeacher = () => {
    sessionStorage.setItem(TEACHER_UNLOCK_KEY, '1');
    setTeacherUnlocked(true);
    setShowPinModal(false);
    setMode('teacher');
  };

  const handleLockTeacher = () => {
    sessionStorage.removeItem(TEACHER_UNLOCK_KEY);
    setTeacherUnlocked(false);
    setMode('student');
  };

  return (
    <div data-theme={profile.theme} className="reading-surface min-h-screen pb-14">
      <nav
        className="sticky top-0 z-30 border-b backdrop-blur-md"
        style={{
          backgroundColor: 'color-mix(in srgb, var(--bg-card) 90%, transparent)',
          borderColor: 'var(--border-soft)',
        }}
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-2xl flex items-center justify-center text-white shadow-sm"
              style={{ backgroundColor: 'var(--accent)' }}
            >
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base sm:text-xl font-extrabold tracking-tight">
                  Bạn Đồng Hành Đọc Cùng Em
                </h1>
                <span
                  className="hidden md:inline-block text-[11px] font-bold px-2.5 py-0.5 rounded-full"
                  style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
                >
                  Giáo dục hòa nhập
                </span>
              </div>
              <p className="text-xs hidden sm:block" style={{ color: 'var(--text-muted)' }}>
                Trợ lý đọc và học tập cá nhân hóa cho học sinh Tiểu học
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {mode === 'student' && (
              <button
                type="button"
                onClick={() => setFocusMode((f) => !f)}
                className="hidden lg:flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border cursor-pointer transition"
                style={{
                  backgroundColor: focusMode ? 'var(--accent-soft)' : 'var(--bg-subtle)',
                  borderColor: focusMode ? 'var(--accent)' : 'transparent',
                  color: focusMode ? 'var(--accent)' : 'var(--text-main)',
                }}
              >
                {focusMode ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
                <span>{focusMode ? 'Hiện 2 cột hỗ trợ' : 'Chế độ Tập trung'}</span>
              </button>
            )}

            {mode === 'teacher' && (
              <button
                type="button"
                onClick={handleLockTeacher}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border cursor-pointer transition"
                style={{
                  backgroundColor: 'var(--bg-subtle)',
                  borderColor: 'var(--border-soft)',
                }}
              >
                <Lock className="w-3.5 h-3.5" />
                <span>Khóa trang GV</span>
              </button>
            )}

            <div
              className="inline-flex p-1 rounded-2xl gap-1"
              style={{ backgroundColor: 'var(--bg-subtle)' }}
            >
              <button
                type="button"
                onClick={() => setMode('student')}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-bold cursor-pointer transition"
                style={{
                  backgroundColor: mode === 'student' ? 'var(--accent)' : 'transparent',
                  color: mode === 'student' ? '#ffffff' : 'var(--text-main)',
                }}
              >
                <BookOpen className="w-4 h-4" />
                <span>Học sinh</span>
              </button>
              <button
                type="button"
                onClick={handleOpenTeacherMode}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-bold cursor-pointer transition"
                style={{
                  backgroundColor: mode === 'teacher' ? 'var(--accent)' : 'transparent',
                  color: mode === 'teacher' ? '#ffffff' : 'var(--text-main)',
                }}
              >
                <GraduationCap className="w-4 h-4" />
                <span>Giáo viên / Phụ huynh</span>
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-[1440px] mx-auto px-4 sm:px-6 pt-6">
        {mode === 'teacher' ? (
          <div className="max-w-5xl mx-auto">
            <TeacherStudio />
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {!focusMode && (
              <aside className="lg:col-span-3 space-y-5 lg:sticky lg:top-20">
                <div className="card-elevated rounded-3xl p-4 flex items-center gap-3">
                  <span
                    className="w-11 h-11 rounded-2xl flex items-center justify-center text-white shrink-0"
                    style={{ backgroundColor: 'var(--accent)' }}
                  >
                    <User className="w-5 h-5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div
                      className="text-[11px] font-bold uppercase"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      Học sinh đang đọc
                    </div>
                    <input
                      type="text"
                      value={studentName}
                      onChange={(e) => setStudentName(e.target.value)}
                      className="bg-transparent font-extrabold text-base w-full focus:outline-none"
                    />
                  </div>
                </div>

                <div className="card-elevated rounded-3xl p-4 sm:p-5 space-y-3">
                  <div
                    className="text-xs font-extrabold uppercase tracking-wider"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    Thư viện bài đọc ({lessons.length})
                  </div>
                  <div className="space-y-2">
                    {lessons.map((lesson) => {
                      const active = lesson.id === currentLesson?.id;
                      return (
                        <button
                          key={lesson.id}
                          type="button"
                          onClick={() => setSelectedLessonId(lesson.id)}
                          className="w-full text-left p-3.5 rounded-2xl border-2 transition cursor-pointer active:scale-[0.98]"
                          style={{
                            backgroundColor: active ? 'var(--focus-bg)' : 'var(--bg-subtle)',
                            borderColor: active ? 'var(--accent)' : 'transparent',
                          }}
                        >
                          <div className="font-bold text-sm leading-snug">{lesson.title}</div>
                          <div
                            className="text-xs mt-1 flex items-center justify-between"
                            style={{ color: 'var(--text-muted)' }}
                          >
                            <span>{lesson.grade}</span>
                            <span>{lesson.sentences?.length || 0} câu</span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </aside>
            )}

            <section className={focusMode ? 'lg:col-span-8 lg:col-start-3' : 'lg:col-span-6'}>
              {loading ? (
                <div className="card-elevated rounded-3xl p-12 text-center font-semibold">
                  Đang tải bài đọc...
                </div>
              ) : (
                <ReaderView
                  lesson={currentLesson}
                  profile={profile}
                  studentName={studentName}
                  onUpdateProfile={handleUpdateProfile}
                  onProgressChange={handleProgressChange}
                />
              )}
            </section>

            {!focusMode && (
              <aside className="lg:col-span-3 space-y-5 lg:sticky lg:top-20">
                <CompanionMascot
                  studentName={studentName}
                  currentIndex={progress.currentIndex}
                  totalSentences={progress.total}
                />
                <PresetBar
                  profile={profile}
                  onSelectPreset={handleSelectPreset}
                  onUpdateProfile={handleUpdateProfile}
                />
              </aside>
            )}
          </div>
        )}
      </main>

      <TeacherPinModal
        open={showPinModal}
        onSuccess={handleUnlockTeacher}
        onClose={() => setShowPinModal(false)}
      />
    </div>
  );
}