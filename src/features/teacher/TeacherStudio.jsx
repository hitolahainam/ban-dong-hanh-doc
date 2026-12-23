import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  Download,
  KeyRound,
  PlusCircle,
  Trash2,
  Upload,
  Users,
} from 'lucide-react';
import {
  extractDifficultWords,
  findLongSentences,
  splitIntoSentences,
} from '../../core/textProcessor';
import { createClass, deleteClass } from '../../services/classService';
import { createLesson } from '../../services/lessonService';
import { exportSessionsToCsv, subscribeSessions } from '../../services/sessionService';

export default function TeacherStudio({ classes = [] }) {
  // Quản lý lớp học
  const [newClassName, setNewClassName] = useState('');
  const [newClassCode, setNewClassCode] = useState('');
  const [classLoading, setClassLoading] = useState(false);

  // Soạn bài đọc
  const [title, setTitle] = useState('');
  const [grade, setGrade] = useState('Lớp 2');
  const [targetClassId, setTargetClassId] = useState(''); // '' = Tất cả các lớp
  const [rawText, setRawText] = useState('');
  const [quizQuestion, setQuizQuestion] = useState('');
  const [quizOptionsText, setQuizOptionsText] = useState('');
  const [baseDict, setBaseDict] = useState([]);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState('');

  // Tiến độ học sinh
  const [sessions, setSessions] = useState([]);
  const [filterClassId, setFilterClassId] = useState('all');

  useEffect(() => {
    fetch('/data/dictionary.json')
      .then((r) => r.json())
      .then(setBaseDict)
      .catch(() => setBaseDict([]));

    const unsub = subscribeSessions(setSessions);
    return () => unsub();
  }, []);

  const previewSentences = useMemo(() => splitIntoSentences(rawText), [rawText]);
  const longSentences = useMemo(
    () => findLongSentences(previewSentences, 18),
    [previewSentences]
  );
  const matchedWords = useMemo(
    () => extractDifficultWords(rawText, baseDict),
    [rawText, baseDict]
  );

  const filteredSessions = useMemo(() => {
    if (filterClassId === 'all') return sessions;
    return sessions.filter((s) => s.classId === filterClassId);
  }, [sessions, filterClassId]);

  const handleCreateClass = async (e) => {
    e.preventDefault();
    if (!newClassName.trim() || !newClassCode.trim()) return;
    setClassLoading(true);
    try {
      await createClass({ name: newClassName, code: newClassCode });
      setNewClassName('');
      setNewClassCode('');
    } catch (err) {
      alert('Lỗi tạo lớp: ' + err.message);
    } finally {
      setClassLoading(false);
    }
  };

  const handleDeleteClass = async (cls) => {
    const ok = window.confirm(
      `Bạn có chắc muốn xóa "${cls.name}" (mật khẩu: ${cls.code})? Học sinh sẽ không thể dùng mật khẩu lớp này nữa.`
    );
    if (!ok) return;
    try {
      await deleteClass(cls.id);
    } catch (err) {
      alert('Lỗi xóa lớp: ' + err.message);
    }
  };

  const handleImportTxt = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!title) setTitle(file.name.replace(/\.txt$/i, ''));
    const reader = new FileReader();
    reader.onload = (ev) => setRawText(String(ev.target?.result || ''));
    reader.readAsText(file, 'UTF-8');
  };

  const handlePublish = async (e) => {
    e.preventDefault();
    if (!title.trim() || previewSentences.length === 0) return;

    setSaving(true);
    setSavedMsg('');
    try {
      const options = quizOptionsText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean);

      const quiz =
        quizQuestion.trim() && options.length >= 2
          ? [{ question: quizQuestion.trim(), options, correctIndex: 0 }]
          : [];

      await createLesson({
        title: title.trim(),
        grade: grade.trim() || 'Tiểu học',
        classId: targetClassId || null,
        sentences: previewSentences,
        difficultWords: matchedWords,
        quiz,
        createdBy: 'teacher',
      });

      setTitle('');
      setRawText('');
      setQuizQuestion('');
      setQuizOptionsText('');
      setSavedMsg('Đã xuất bản bài đọc lên Firestore! Máy học sinh đã nhận ngay.');
    } catch (err) {
      alert('Lỗi lưu bài đọc: ' + err.message);
    } finally {
      setSaving(false);
    }
  };

  const avgDuration = filteredSessions.length
    ? Math.round(
        filteredSessions.reduce((sum, s) => sum + (s.durationSec || 0), 0) /
          filteredSessions.length
      )
    : 0;

  return (
    <div className="space-y-6">
      {/* KHỐI 1: Quản lý Lớp học (Tạo lớp + Mật khẩu riêng + Xóa lớp) */}
      <section className="card-elevated rounded-3xl p-5 sm:p-7 space-y-5">
        <div
          className="flex flex-wrap items-center justify-between gap-3 border-b pb-3"
          style={{ borderColor: 'var(--border-soft)' }}
        >
          <div className="flex items-center gap-2 font-extrabold text-xl">
            <Users className="w-6 h-6" style={{ color: 'var(--accent)' }} />
            <span>Quản lý Lớp học & Mật khẩu vào lớp ({classes.length})</span>
          </div>
        </div>

        <form onSubmit={handleCreateClass} className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          <input
            type="text"
            required
            placeholder="Tên lớp (ví dụ: Lớp 2B - Hòa nhập)"
            value={newClassName}
            onChange={(e) => setNewClassName(e.target.value)}
            className="sm:col-span-5 px-4 py-3 rounded-xl border border-black/15"
            style={{ backgroundColor: 'var(--bg-subtle)' }}
          />
          <input
            type="text"
            required
            placeholder="Mật khẩu lớp (ví dụ: 2B2026)"
            value={newClassCode}
            onChange={(e) => setNewClassCode(e.target.value)}
            className="sm:col-span-4 px-4 py-3 rounded-xl border border-black/15 uppercase font-bold"
            style={{ backgroundColor: 'var(--bg-subtle)' }}
          />
          <button
            type="submit"
            disabled={classLoading}
            className="sm:col-span-3 px-5 py-3 rounded-xl font-bold text-white cursor-pointer transition active:scale-[0.98] disabled:opacity-50"
            style={{ backgroundColor: 'var(--accent)' }}
          >
            {classLoading ? 'Đang tạo...' : '+ Tạo lớp mới'}
          </button>
        </form>

        {classes.length === 0 ? (
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
            Chưa có lớp học nào. Hãy tạo ít nhất 1 lớp để học sinh có thể nhập mật khẩu vào học.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {classes.map((cls) => (
              <div
                key={cls.id}
                className="flex items-center justify-between gap-3 p-4 rounded-2xl border"
                style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border-soft)' }}
              >
                <div className="min-w-0">
                  <div className="font-extrabold text-sm truncate">{cls.name}</div>
                  <div
                    className="flex items-center gap-1.5 text-xs font-bold mt-1"
                    style={{ color: 'var(--accent)' }}
                  >
                    <KeyRound className="w-3.5 h-3.5" />
                    <span>Mật khẩu: {cls.code}</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteClass(cls)}
                  className="p-2 rounded-xl text-red-600 hover:bg-red-100 cursor-pointer transition shrink-0"
                  title="Xóa lớp học này"
                  aria-label={`Xóa ${cls.name}`}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* KHỐI 2: Tạo bài đọc động */}
      <section className="card-elevated rounded-3xl p-5 sm:p-7 space-y-5">
        <div
          className="flex flex-wrap items-center justify-between gap-3 border-b pb-3"
          style={{ borderColor: 'var(--border-soft)' }}
        >
          <div className="flex items-center gap-2 font-extrabold text-xl">
            <PlusCircle className="w-6 h-6" style={{ color: 'var(--accent)' }} />
            <span>Soạn / Nhập bài đọc mới (Tự động chuẩn hóa)</span>
          </div>

          <label
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold border-2 cursor-pointer"
            style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--accent)' }}
          >
            <Upload className="w-4 h-4" />
            <span>Tải file .txt</span>
            <input type="file" accept=".txt" onChange={handleImportTxt} className="hidden" />
          </label>
        </div>

        <form onSubmit={handlePublish} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
            <input
              type="text"
              required
              placeholder="Tên bài đọc (ví dụ: Buổi sáng ở quê em)"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="sm:col-span-6 px-4 py-3 rounded-xl border border-black/15"
              style={{ backgroundColor: 'var(--bg-subtle)' }}
            />
            <input
              type="text"
              placeholder="Khối lớp (Lớp 2)"
              value={grade}
              onChange={(e) => setGrade(e.target.value)}
              className="sm:col-span-3 px-4 py-3 rounded-xl border border-black/15"
              style={{ backgroundColor: 'var(--bg-subtle)' }}
            />
            <select
              value={targetClassId}
              onChange={(e) => setTargetClassId(e.target.value)}
              className="sm:col-span-3 px-3 py-3 rounded-xl border border-black/15 font-semibold text-sm"
              style={{ backgroundColor: 'var(--bg-subtle)' }}
            >
              <option value="">Giao cho: Tất cả lớp</option>
              {classes.map((cls) => (
                <option key={cls.id} value={cls.id}>
                  Chỉ riêng: {cls.name}
                </option>
              ))}
            </select>
          </div>

          <textarea
            rows={5}
            required
            placeholder="Dán đoạn văn tiếng Việt vào đây... Hệ thống sẽ tự động tách câu, cảnh báo câu quá dài và quét từ khó."
            value={rawText}
            onChange={(e) => setRawText(e.target.value)}
            className="w-full p-4 rounded-xl border border-black/15 leading-relaxed"
            style={{ backgroundColor: 'var(--bg-subtle)' }}
          />

          {previewSentences.length > 0 && (
            <div
              className="p-4 rounded-xl border border-black/10 space-y-2 text-sm"
              style={{ backgroundColor: 'var(--bg-card)' }}
            >
              <div className="font-bold">
                Phân tích tự động: {previewSentences.length} câu • {matchedWords.length} từ khó được gắn nghĩa sẵn
              </div>

              {matchedWords.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {matchedWords.map((w) => (
                    <span
                      key={w.word}
                      className="px-2.5 py-1 rounded-full text-xs font-semibold"
                      style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
                    >
                      {w.word}
                    </span>
                  ))}
                </div>
              )}

              {longSentences.length > 0 && (
                <div className="flex items-start gap-2 text-amber-700 bg-amber-50 p-2.5 rounded-lg border border-amber-300">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>
                    Có {longSentences.length} câu dài trên 18 từ. Nên tách ngắn để học sinh tiếp thu chậm dễ đọc hơn.
                  </span>
                </div>
              )}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              placeholder="(Tùy chọn) Câu hỏi ôn tập cuối bài"
              value={quizQuestion}
              onChange={(e) => setQuizQuestion(e.target.value)}
              className="px-4 py-3 rounded-xl border border-black/15 text-sm"
              style={{ backgroundColor: 'var(--bg-subtle)' }}
            />
            <textarea
              rows={2}
              placeholder="(Tùy chọn) Mỗi dòng 1 đáp án (dòng đầu là đáp án đúng)"
              value={quizOptionsText}
              onChange={(e) => setQuizOptionsText(e.target.value)}
              className="px-4 py-2.5 rounded-xl border border-black/15 text-sm"
              style={{ backgroundColor: 'var(--bg-subtle)' }}
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="submit"
              disabled={saving || previewSentences.length === 0}
              className="px-6 py-3 rounded-xl font-bold text-white cursor-pointer disabled:opacity-50"
              style={{ backgroundColor: 'var(--accent)' }}
            >
              {saving ? 'Đang lưu...' : 'Xuất bản bài đọc lên Firestore'}
            </button>

            {savedMsg && (
              <span className="flex items-center gap-1.5 text-sm font-semibold text-green-700">
                <CheckCircle2 className="w-4 h-4" />
                {savedMsg}
              </span>
            )}
          </div>
        </form>
      </section>

      {/* KHỐI 3: Bảng theo dõi tiến độ Real-time */}
      <section className="card-elevated rounded-3xl p-5 sm:p-7 space-y-5">
        <div
          className="flex flex-wrap items-center justify-between gap-3 border-b pb-3"
          style={{ borderColor: 'var(--border-soft)' }}
        >
          <div className="flex items-center gap-2 font-extrabold text-xl">
            <BarChart3 className="w-6 h-6" style={{ color: 'var(--accent)' }} />
            <span>Theo dõi tiến độ học sinh (Real-time)</span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={filterClassId}
              onChange={(e) => setFilterClassId(e.target.value)}
              className="px-3.5 py-2.5 rounded-xl border border-black/15 text-sm font-bold"
              style={{ backgroundColor: 'var(--bg-subtle)' }}
            >
              <option value="all">Tất cả các lớp</option>
              {classes.map((cls) => (
                <option key={cls.id} value={cls.id}>
                  {cls.name}
                </option>
              ))}
            </select>

            <button
              type="button"
              disabled={filteredSessions.length === 0}
              onClick={() => exportSessionsToCsv(filteredSessions)}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold text-white cursor-pointer disabled:opacity-40"
              style={{ backgroundColor: 'var(--accent)' }}
            >
              <Download className="w-4 h-4" />
              <span>Xuất báo cáo CSV</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="p-4 rounded-2xl" style={{ backgroundColor: 'var(--bg-subtle)' }}>
            <div className="text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
              Số buổi đọc ghi nhận
            </div>
            <div className="text-2xl font-extrabold mt-1">{filteredSessions.length}</div>
          </div>
          <div className="p-4 rounded-2xl" style={{ backgroundColor: 'var(--bg-subtle)' }}>
            <div className="text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
              Thời gian đọc trung bình
            </div>
            <div className="text-2xl font-extrabold mt-1">{avgDuration} giây</div>
          </div>
          <div className="p-4 rounded-2xl" style={{ backgroundColor: 'var(--bg-subtle)' }}>
            <div className="text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
              Trạng thái đồng bộ
            </div>
            <div className="text-base font-bold mt-2 text-green-700">
              Đang đồng bộ trực tiếp Firestore
            </div>
          </div>
        </div>

        {filteredSessions.length === 0 ? (
          <p className="text-sm py-4" style={{ color: 'var(--text-muted)' }}>
            Chưa có buổi đọc nào cho bộ lọc này.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="border-b border-black/15">
                  <th className="py-2.5 pr-3">Học sinh</th>
                  <th className="py-2.5 pr-3">Lớp</th>
                  <th className="py-2.5 pr-3">Bài đọc</th>
                  <th className="py-2.5 pr-3">Thời gian</th>
                  <th className="py-2.5 pr-3">Nghe lại</th>
                  <th className="py-2.5 pr-3">Quiz</th>
                  <th className="py-2.5">Gợi ý cá nhân hóa</th>
                </tr>
              </thead>
              <tbody>
                {filteredSessions.map((s) => (
                  <tr key={s.id} className="border-b border-black/10 align-top">
                    <td className="py-3 pr-3 font-bold">{s.studentName}</td>
                    <td className="py-3 pr-3 text-xs font-semibold">{s.className || 'Chung'}</td>
                    <td className="py-3 pr-3">{s.lessonTitle}</td>
                    <td className="py-3 pr-3">{s.durationSec}s</td>
                    <td className="py-3 pr-3">{s.totalReplays} lần</td>
                    <td className="py-3 pr-3 font-bold">
                      {s.quizScore}/{s.quizTotal}
                    </td>
                    <td className="py-3 text-xs leading-relaxed">
                      {(s.suggestions || []).join(' ')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}