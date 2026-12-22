import { useEffect, useState } from 'react';
import { BookOpen, GraduationCap } from 'lucide-react';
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
  const [mode, setMode] = useState('student'); // 'student' | 'teacher'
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
    <div data-theme={profile.theme} className="reading-surface min-h-screen py-6 px-4 sm:px-6">
      <div className="max-w-4xl mx-auto space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-black/10 pb-4">
          <div className="flex items-center gap-3">
            <div
              className="p-2.5 rounded-xl text-white"
              style={{ backgroundColor: 'var(--accent)' }}
            >
              <BookOpen className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold">Bạn Đồng Hành Đọc Cùng Em</h1>
              <p className="text-xs sm:text-sm" style={{ color: 'var(--text-muted)' }}>
                Trợ lý đọc và học tập cá nhân hóa
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setMode('student')}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-bold border-2 cursor-pointer"
              style={{
                backgroundColor: mode === 'student' ? 'var(--accent)' : 'var(--bg-card)',
                color: mode === 'student' ? '#ffffff' : 'var(--text-main)',
                borderColor: 'var(--accent)',
              }}
            >
              <BookOpen className="w-4 h-4" />
              <span>Học sinh</span>
            </button>
            <button
              type="button"
              onClick={() => setMode('teacher')}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-bold border-2 cursor-pointer"
              style={{
                backgroundColor: mode === 'teacher' ? 'var(--accent)' : 'var(--bg-card)',
                color: mode === 'teacher' ? '#ffffff' : 'var(--text-main)',
                borderColor: 'var(--accent)',
              }}
            >
              <GraduationCap className="w-4 h-4" />
              <span>Giáo viên / Phụ huynh</span>
            </button>
          </div>
        </header>

        {mode === 'teacher' ? (
          <TeacherStudio />
        ) : (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-2">
                {lessons.map((lesson) => (
                  <button
                    key={lesson.id}
                    type="button"
                    onClick={() => setSelectedLessonId(lesson.id)}
                    className="px-4 py-2 rounded-xl text-sm font-semibold border-2 cursor-pointer transition"
                    style={{
                      backgroundColor:
                        lesson.id === currentLesson?.id ? 'var(--accent)' : 'var(--bg-card)',
                      color: lesson.id === currentLesson?.id ? '#ffffff' : 'var(--text-main)',
                      borderColor: 'var(--accent)',
                    }}
                  >
                    {lesson.title}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2 text-sm">
                <span className="font-medium">Tên em:</span>
                <input
                  type="text"
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  className="px-3 py-1.5 rounded-lg border border-black/20 w-36 font-semibold"
                  style={{ backgroundColor: 'var(--bg-card)' }}
                />
              </div>
            </div>

            <PresetBar
              profile={profile}
              onSelectPreset={handleSelectPreset}
              onUpdateProfile={handleUpdateProfile}
            />

            {loading ? (
              <div className="text-center py-12 font-medium">Đang tải bài đọc...</div>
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
      </div>
    </div>
  );
}