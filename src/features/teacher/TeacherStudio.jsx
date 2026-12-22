import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  Download,
  PlusCircle,
  Upload,
} from 'lucide-react';
import {
  extractDifficultWords,
  findLongSentences,
  splitIntoSentences,
} from '../../core/textProcessor';
import { createLesson } from '../../services/lessonService';
import { exportSessionsToCsv, subscribeSessions } from '../../services/sessionService';

export default function TeacherStudio() {
  const [title, setTitle] = useState('');
  const [grade, setGrade] = useState('Lớp 2');
  const [rawText, setRawText] = useState('');
  const [quizQuestion, setQuizQuestion] = useState('');
  const [quizOptionsText, setQuizOptionsText] = useState('');
  const [baseDict, setBaseDict] = useState([]);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState('');
  const [sessions, setSessions] = useState([]);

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

  const avgDuration = sessions.length
    ? Math.round(
        sessions.reduce((sum, s) => sum + (s.durationSec || 0), 0) / sessions.length
      )
    : 0;

  return (
    <div className="space-y-6">
      {/* Khối 1: Tạo bài đọc động */}
      <section
        className="rounded-2xl p-5 sm:p-7 border border-black/10 space-y-5"
        style={{ backgroundColor: 'var(--bg-card)' }}
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-black/10 pb-3">
          <div className="flex items-center gap-2 font-bold text-xl">
            <PlusCircle className="w-6 h-6" style={{ color: 'var(--accent)' }} />
            <span>Soạn / Nhập bài đọc mới (Tự động chuẩn hóa)</span>
          </div>

          <label
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold border-2 cursor-pointer"
            style={{ backgroundColor: 'var(--bg-page)', borderColor: 'var(--accent)' }}
          >
            <Upload className="w-4 h-4" />
            <span>Tải file .txt</span>
            <input type="file" accept=".txt" onChange={handleImportTxt} className="hidden" />
          </label>
        </div>

        <form onSubmit={handlePublish} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="text"
              required
              placeholder="Tên bài đọc (ví dụ: Buổi sáng ở quê em)"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="sm:col-span-2 px-4 py-3 rounded-xl border border-black/20"
              style={{ backgroundColor: 'var(--bg-page)' }}
            />
            <input
              type="text"
              placeholder="Khối lớp (ví dụ: Lớp 2)"
              value={grade}
              onChange={(e) => setGrade(e.target.value)}
              className="px-4 py-3 rounded-xl border border-black/20"
              style={{ backgroundColor: 'var(--bg-page)' }}
            />
          </div>

          <textarea
            rows={5}
            required
            placeholder="Dán đoạn văn tiếng Việt vào đây... Hệ thống sẽ tự động tách câu, cảnh báo câu quá dài và quét từ khó."
            value={rawText}
            onChange={(e) => setRawText(e.target.value)}
            className="w-full p-4 rounded-xl border border-black/20 leading-relaxed"
            style={{ backgroundColor: 'var(--bg-page)' }}
          />

          {/* Xem trước kết quả xử lý tự động */}
          {previewSentences.length > 0 && (
            <div
              className="p-4 rounded-xl border border-black/10 space-y-2 text-sm"
              style={{ backgroundColor: 'var(--bg-page)' }}
            >
              <div className="font-bold">
                Phân tích tự động: {previewSentences.length} câu •{' '}
                {matchedWords.length} từ khó được gắn nghĩa sẵn
              </div>

              {matchedWords.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {matchedWords.map((w) => (
                    <span
                      key={w.word}
                      className="px-2.5 py-1 rounded-full text-xs font-semibold"
                      style={{ backgroundColor: 'var(--focus-bg)', color: 'var(--accent)' }}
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

          {/* Tùy chọn thêm 1 câu hỏi ôn tập */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              placeholder="(Tùy chọn) Câu hỏi ôn tập cuối bài"
              value={quizQuestion}
              onChange={(e) => setQuizQuestion(e.target.value)}
              className="px-4 py-3 rounded-xl border border-black/20 text-sm"
              style={{ backgroundColor: 'var(--bg-page)' }}
            />
            <textarea
              rows={2}
              placeholder="(Tùy chọn) Mỗi dòng 1 đáp án (dòng đầu là đáp án đúng)"
              value={quizOptionsText}
              onChange={(e) => setQuizOptionsText(e.target.value)}
              className="px-4 py-2.5 rounded-xl border border-black/20 text-sm"
              style={{ backgroundColor: 'var(--bg-page)' }}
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

      {/* Khối 2: Bảng theo dõi tiến độ Real-time */}
      <section
        className="rounded-2xl p-5 sm:p-7 border border-black/10 space-y-5"
        style={{ backgroundColor: 'var(--bg-card)' }}
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-black/10 pb-3">
          <div className="flex items-center gap-2 font-bold text-xl">
            <BarChart3 className="w-6 h-6" style={{ color: 'var(--accent)' }} />
            <span>Theo dõi tiến độ học sinh (Real-time)</span>
          </div>

          <button
            type="button"
            disabled={sessions.length === 0}
            onClick={() => exportSessionsToCsv(sessions)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold text-white cursor-pointer disabled:opacity-40"
            style={{ backgroundColor: 'var(--accent)' }}
          >
            <Download className="w-4 h-4" />
            <span>Xuất báo cáo CSV</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="p-4 rounded-xl border border-black/10" style={{ backgroundColor: 'var(--bg-page)' }}>
            <div className="text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
              Tổng số buổi đọc đã ghi nhận
            </div>
            <div className="text-2xl font-bold mt-1">{sessions.length}</div>
          </div>
          <div className="p-4 rounded-xl border border-black/10" style={{ backgroundColor: 'var(--bg-page)' }}>
            <div className="text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
              Thời gian đọc trung bình
            </div>
            <div className="text-2xl font-bold mt-1">{avgDuration} giây</div>
          </div>
          <div className="p-4 rounded-xl border border-black/10" style={{ backgroundColor: 'var(--bg-page)' }}>
            <div className="text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
              Trạng thái đồng bộ
            </div>
            <div className="text-base font-bold mt-2 text-green-700">
              Đang đồng bộ trực tiếp Firestore
            </div>
          </div>
        </div>

        {sessions.length === 0 ? (
          <p className="text-sm py-4" style={{ color: 'var(--text-muted)' }}>
            Chưa có buổi đọc nào được lưu. Hãy chuyển sang Chế độ Học sinh, đọc thử 1 bài và bấm "Hoàn thành & Lưu kết quả đọc".
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="border-b border-black/15">
                  <th className="py-2.5 pr-3">Học sinh</th>
                  <th className="py-2.5 pr-3">Bài đọc</th>
                  <th className="py-2.5 pr-3">Thời gian</th>
                  <th className="py-2.5 pr-3">Nghe lại</th>
                  <th className="py-2.5 pr-3">Tra từ</th>
                  <th className="py-2.5 pr-3">Quiz</th>
                  <th className="py-2.5">Gợi ý cá nhân hóa</th>
                </tr>
              </thead>
              <tbody>
                {sessions.map((s) => (
                  <tr key={s.id} className="border-b border-black/10 align-top">
                    <td className="py-3 pr-3 font-semibold">{s.studentName}</td>
                    <td className="py-3 pr-3">{s.lessonTitle}</td>
                    <td className="py-3 pr-3">{s.durationSec}s</td>
                    <td className="py-3 pr-3">{s.totalReplays} lần</td>
                    <td className="py-3 pr-3">{(s.lookedUpWords || []).length} từ</td>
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