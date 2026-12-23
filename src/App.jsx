import { useState, useEffect, useMemo, useCallback } from 'react';
import {
  BookOpen,
  Maximize2,
  Minimize2,
  LogOut,
  User,
  GraduationCap,
  Lock,
} from 'lucide-react';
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
  const [mode, setMode] = useState('student'); // 'student' | 'teacher'
  const [studentSession, setStudentSession] = useState(null);
  const [teacherUnlocked, setTeacherUnlocked] = useState(false);
  const [showPinModal, setShowPinModal] = useState(false);

  const [classes, setClasses] = useState([]);
  const [lessons, setLessons] = useState([]);
  const [selectedLessonId, setSelectedLessonId] = useState(null);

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
      sentenceMode: false,
      focusSentence: false,
      speechRate: 1.0,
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

  // 1. Lắng nghe danh sách lớp & bài đọc real-time từ Firestore
  useEffect(() => {
    const unsubClasses = subscribeClasses(setClasses);
    const unsubLessons = subscribeLessons(setLessons);
    return () => {
      unsubClasses?.();
      unsubLessons?.();
    };
  }, []);

  // 2. Đồng bộ theme lên thẻ html
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', profile.theme || 'default');
  }, [profile.theme]);

  // 3. Nếu giáo viên xóa lớp mà học sinh đang học → tự đẩy về màn hình cổng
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

  // 4. Lọc bài đọc theo lớp của học sinh
  const visibleLessons = useMemo(() => {
    if (!studentSession) return lessons;
    return lessons.filter((l) => !l.classId || l.classId === studentSession.classId);
  }, [lessons, studentSession]);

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

  // Fix lỗi lặp vô hạn: giữ cố định tham chiếu hàm và chỉ cập nhật khi tiến độ thực sự thay đổi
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

  // Fix lỗi presetId undefined: luôn giữ đồng bộ cả id và presetId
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

  // Chỉ cho mở PIN Giáo viên từ màn hình cổng, luôn khóa lại PIN trước khi mở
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

  // Thoát chế độ Giáo viên → khóa PIN ngay lập tức
  const handleExitTeacher = () => {
    stopSpeaking();
    setTeacherUnlocked(false);
    setMode('student');
  };

  // Học sinh đăng nhập vào lớp
  const handleEnterStudent = (sessionInfo) => {
    setStudentSession(sessionInfo);
    setMode('student');
    setTeacherUnlocked(false);
    setShowPinModal(false);
  };

  // Học sinh thoát lớp về màn hình cổng
  const handleExitStudent = () => {
    stopSpeaking();
    setStudentSession(null);
    setFocusMode(false);
  };

  const activeVoice = profile.voice || voice;
  const activePresetId = profile.presetId || profile.id || 'standard';

  // --- MÀN HÌNH 1: CỔNG ĐĂNG NHẬP HỌC SINH & LỐI VÀO GIÁO VIÊN ---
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

  // --- MÀN HÌNH 2: KHU VỰC GIÁO VIÊN ---
  if (mode === 'teacher' && teacherUnlocked) {
    return (
      <div className="min-h-screen bg-slate-50 text-slate-900">
        <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
          <div className="mx-auto flex max-w-[1440px] items-center justify-between px-4 py-3 sm:px-6">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
                <GraduationCap className="h-5 w-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-base font-bold text-slate-900 sm:text-lg">
                    Bạn Đồng Hành Đọc Cùng Em
                  </h1>
                  <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700">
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
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100"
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

  // --- MÀN HÌNH 3: KHÔNG GIAN HỌC TẬP CỦA HỌC SINH (KHÔNG CÓ NÚT GIÁO VIÊN) ---
  return (
    <div className="min-h-screen bg-[var(--bg-page)] text-[var(--text-main)] transition-colors duration-200">
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm">
              <BookOpen className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base font-bold text-slate-900 sm:text-lg">
                  Bạn Đồng Hành Đọc Cùng Em
                </h1>
                <span className="hidden rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700 sm:inline-block">
                  {studentSession.className}
                </span>
              </div>
              <p className="text-xs text-slate-500">
                Trợ lý đọc và học tập cá nhân hóa cho học sinh Tiểu học
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setFocusMode((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-sm font-medium transition ${
                focusMode
                  ? 'border-blue-600 bg-blue-50 text-blue-700'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              {focusMode ? (
                <>
                  <Minimize2 className="h-4 w-4" />
                  <span className="hidden sm:inline">Thoát Tập trung</span>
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
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200 transition"
            >
              <LogOut className="h-4 w-4" />
              <span>Thoát lớp</span>
            </button>
          </div>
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
          {/* Cột trái: Thông tin học sinh & Thư viện bài đọc của lớp */}
          {!focusMode && (
            <aside className="space-y-4 lg:col-span-3">
              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-blue-50 text-blue-600">
                    <User className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      Học sinh đang đọc
                    </p>
                    <p className="truncate text-base font-bold text-slate-800">
                      {studentSession.studentName}
                    </p>
                    <p className="text-xs font-medium text-blue-600">
                      {studentSession.className}
                    </p>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                <h2 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-500">
                  Thư viện bài đọc ({visibleLessons.length})
                </h2>

                {visibleLessons.length === 0 ? (
                  <p className="text-sm text-slate-500">
                    Lớp hiện chưa có bài đọc nào.
                  </p>
                ) : (
                  <div className="space-y-2">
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
                          className={`w-full rounded-xl border p-3 text-left transition ${
                            isSelected
                              ? 'border-blue-500 bg-blue-50/70 shadow-sm'
                              : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
                          }`}
                        >
                          <p className="font-semibold text-slate-800 line-clamp-1">
                            {lesson.title}
                          </p>
                          <div className="mt-1 flex items-center justify-between text-xs text-slate-500">
                            <span>Lớp {lesson.grade || 2}</span>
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
              <ReaderView
  key={`${studentSession.classId}-${activeLesson.id}`}
  lesson={activeLesson}
  profile={profile}
  preset={profile}
  presetId={activePresetId}
  settings={profile}
  voice={activeVoice}
  onChangeProfile={handleUpdateProfile}
  onUpdateProfile={handleUpdateProfile}
  studentName={studentSession.studentName}
  classItem={{
    id: studentSession.classId,
    name: studentSession.className,
    code: studentSession.classCode,
  }}
  activeClass={{
    id: studentSession.classId,
    name: studentSession.className,
    code: studentSession.classCode,
  }}
  studentClass={{
    id: studentSession.classId,
    name: studentSession.className,
    classId: studentSession.classId,
    className: studentSession.className,
  }}
  classId={studentSession.classId}
  className={studentSession.className}
  onProgressChange={handleProgressChange}
/>
            ) : (
              <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-slate-500 shadow-sm">
                Đang tải bài đọc...
              </div>
            )}
          </section>

          {/* Cột phải: Linh vật Cú đồng hành & Hồ sơ hỗ trợ 1 chạm */}
          {!focusMode && (
            <aside className="space-y-4 lg:col-span-3">
              <CompanionMascot
                studentName={studentSession.studentName}
                currentIndex={readingProgress.currentIndex}
                currentSentenceIndex={readingProgress.currentIndex}
                totalSentences={readingProgress.totalSentences}
                completed={readingProgress.completed}
                isCompleted={readingProgress.completed}
                voice={activeVoice}
                speechRate={profile.speechRate || 1.0}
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