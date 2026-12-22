import { useEffect, useState } from 'react';
import { BookOpen, GraduationCap, User } from 'lucide-react';
import { READING_PRESETS } from './core/presets';
import { seedSampleLessonsIfEmpty, subscribeLessons } from './services/lessonService';
import PresetBar from './features/settings/PresetBar';
import ReaderView from './features/reader/ReaderView';
import TeacherStudio from './features/teacher/TeacherStudio';

const PROFILE_STORAGE_KEY = 'bdh_reading_profile';

const defaultProfile = {
  presetId: READING_PRESETS[1].id,
  theme: READING_PRESETS[1].theme,
  fontSize: READING_PRESETS[1].fontSize,
  lineHeight: READING_PRESETS[1].lineHeight,
  letterSpacing: READING_PRESETS[1].letterSpacing,
  rulerEnabled: READING_PRESETS[1].rulerEnabled,
  speechRate: READING_PRESETS[1].speechRate,
};

export default function App() {
  const [mode, setMode] = useState('student');
  const [studentName, setStudentName] = useState('Bé Minh');
  const [lessons, setLessons] = useState([]);
  const [selectedLessonId, setSelectedLessonId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState(() => {
    try {
      const saved = localStorage.getItem(PROFILE_STORAGE_KEY);
      return saved ? JSON.parse(saved) : defaultProfile;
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
    setProfile({
      presetId: preset.id,
      theme: preset.theme,
      fontSize: preset.fontSize,
      lineHeight: preset.lineHeight,
      letterSpacing: preset.letterSpacing,
      rulerEnabled: preset.rulerEnabled,
      speechRate: preset.speechRate,
    });
  };

  const handleUpdateProfile = (patch) => {
    setProfile((prev) => ({ ...prev, ...patch }));
  };

  return (
    <div data-theme={profile.theme} className="reading-surface min-h-screen pb-14">
      {/* Thanh điều hướng trên cùng */}
      <nav
        className="sticky top-0 z-30 border-b backdrop-blur-md"
        style={{
          backgroundColor: 'color-mix(in srgb, var(--bg-card) 88%, transparent)',
          borderColor: 'var(--border-soft)',
        }}
      >
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className="w-11 h-11 rounded-2xl flex items-center justify-center text-white shadow-sm"
              style={{ backgroundColor: 'var(--accent)' }}
            >
              <BookOpen className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg sm:text-xl font-extrabold tracking-tight">
                  Bạn Đồng Hành Đọc Cùng Em
                </h1>
                <span
                  className="hidden sm:inline-block text-[11px] font-bold px-2.5 py-0.5 rounded-full"
                  style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
                >
                  Giáo dục hòa nhập
                </span>
              </div>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                Trợ lý đọc và học tập cá nhân hóa cho học sinh Tiểu học
              </p>
            </div>
          </div>

          {/* Bộ chuyển chế độ dạng pill */}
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
              onClick={() => setMode('teacher')}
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
      </nav>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 pt-6 space-y-6">
        {mode === 'teacher' ? (
          <TeacherStudio />
        ) : (
          <>
            {/* Thanh chọn bài đọc + tên học sinh */}
            <section className="card-elevated rounded-3xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-2 flex-1 min-w-[240px]">
                <div className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                  Thư viện bài đọc ({lessons.length})
                </div>
                <div className="flex flex-wrap gap-2">
                  {lessons.map((lesson) => {
                    const active = lesson.id === currentLesson?.id;
                    return (
                      <button
                        key={lesson.id}
                        type="button"
                        onClick={() => setSelectedLessonId(lesson.id)}
                        className="px-4 py-2.5 rounded-2xl text-sm font-bold border-2 cursor-pointer transition active:scale-[0.98]"
                        style={{
                          backgroundColor: active ? 'var(--accent)' : 'var(--bg-subtle)',
                          color: active ? '#ffffff' : 'var(--text-main)',
                          borderColor: active ? 'var(--accent)' : 'transparent',
                        }}
                      >
                        {lesson.title}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div
                className="flex items-center gap-2.5 px-3.5 py-2 rounded-2xl border"
                style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border-soft)' }}
              >
                <span
                  className="w-8 h-8 rounded-xl flex items-center justify-center text-white shrink-0"
                  style={{ backgroundColor: 'var(--accent)' }}
                >
                  <User className="w-4 h-4" />
                </span>
                <div>
                  <div className="text-[10px] font-bold uppercase" style={{ color: 'var(--text-muted)' }}>
                    Học sinh đang đọc
                  </div>
                  <input
                    type="text"
                    value={studentName}
                    onChange={(e) => setStudentName(e.target.value)}
                    className="bg-transparent font-bold text-sm w-32 focus:outline-none"
                  />
                </div>
              </div>
            </section>

            <PresetBar
              profile={profile}
              onSelectPreset={handleSelectPreset}
              onUpdateProfile={handleUpdateProfile}
            />

            {loading ? (
              <div className="text-center py-14 font-semibold">Đang tải bài đọc...</div>
            ) : (
              <ReaderView
                lesson={currentLesson}
                profile={profile}
                studentName={studentName}
                onUpdateProfile={handleUpdateProfile}
              />
            )}
          </>
        )}
      </main>
    </div>
  );
}