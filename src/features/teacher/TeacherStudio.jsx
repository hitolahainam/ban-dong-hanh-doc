import { useState, useEffect, useMemo } from 'react';
import {
  Users,
  BookOpen,
  BarChart3,
  Plus,
  Trash2,
  Copy,
  Check,
  Download,
  Upload,
  AlertTriangle,
  Sparkles,
  KeyRound,
  FileText,
  Send,
  
} from 'lucide-react';
import LessonPlanImporter from './LessonPlanImporter';
import StudentAnalyticsChart from './StudentAnalyticsChart';
import { createClass, deleteClass } from '../../services/classService';
import { createLesson } from '../../services/lessonService';
import {
  subscribeSessions,
  exportSessionsToCsv,
} from '../../services/sessionService';
import * as textProcessor from '../../core/textProcessor';

// Tách câu & cảnh báo câu > 18 từ (ưu tiên hàm trong textProcessor.js, có dự phòng)
function parseSentencesSafe(rawText) {
  if (typeof textProcessor.splitIntoSentences === 'function') {
    return textProcessor.splitIntoSentences(rawText);
  }
  if (typeof textProcessor.processTextToSentences === 'function') {
    return textProcessor.processTextToSentences(rawText);
  }
  const chunks = (rawText || '')
    .split(/(?<=[.!?…])\s+|\n+/)
    .map((s) => s.trim())
    .filter(Boolean);

  return chunks.map((text, idx) => {
    const wordCount = text.split(/\s+/).filter(Boolean).length;
    return {
      id: `s${idx + 1}`,
      text,
      wordCount,
      startSec: 0,
      endSec: 0,
    };
  });
}

function extractWordsSafe(rawText, dictionary = []) {
  if (typeof textProcessor.extractDifficultWords === 'function') {
    try {
      return textProcessor.extractDifficultWords(rawText, dictionary);
    } catch {
      // fallback bên dưới
    }
  }
  const lower = (rawText || '').toLowerCase();
  return dictionary.filter((item) =>
    item?.word ? lower.includes(item.word.toLowerCase()) : false
  );
}

export default function TeacherStudio({ classes = [], lessons = [] }) {
  const [activeTab, setActiveTab] = useState('progress'); // 'progress' | 'classes' | 'composer'
  const [sessions, setSessions] = useState([]);
  const [selectedClassFilter, setSelectedClassFilter] = useState('all');

  // Quản lý lớp học
  const [newClassName, setNewClassName] = useState('');
  const [newClassCode, setNewClassCode] = useState('');
  const [creatingClass, setCreatingClass] = useState(false);
  const [classNotice, setClassNotice] = useState('');
  const [copiedCode, setCopiedCode] = useState('');

  // Soạn bài đọc
  const [dictionary, setDictionary] = useState([]);
  const [lessonTitle, setLessonTitle] = useState('');
  const [lessonGrade, setLessonGrade] = useState('Lớp 2');
  const [lessonClassId, setLessonClassId] = useState(''); // '' = tất cả các lớp
  const [rawContent, setRawContent] = useState('');
  const [quizQuestion, setQuizQuestion] = useState('');
  const [quizOptA, setQuizOptA] = useState('');
  const [quizOptB, setQuizOptB] = useState('');
  const [quizOptC, setQuizOptC] = useState('');
  const [quizCorrect, setQuizCorrect] = useState(0);
  const [publishing, setPublishing] = useState(false);
  const [publishNotice, setPublishNotice] = useState('');

  useEffect(() => {
    const unsub = subscribeSessions(setSessions);
    return () => unsub?.();
  }, []);

  useEffect(() => {
    fetch('/data/dictionary.json')
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => setDictionary(Array.isArray(data) ? data : []))
      .catch(() => setDictionary([]));
  }, []);

  // Lọc phiên đọc theo lớp
  const filteredSessions = useMemo(() => {
    if (selectedClassFilter === 'all') return sessions;
    return sessions.filter((s) => s.classId === selectedClassFilter);
  }, [sessions, selectedClassFilter]);

  const avgDurationSec = useMemo(() => {
    if (filteredSessions.length === 0) return 0;
    const total = filteredSessions.reduce((sum, s) => sum + (s.durationSec || 0), 0);
    return Math.round(total / filteredSessions.length);
  }, [filteredSessions]);

  // Xem trước bài soạn
  const previewSentences = useMemo(() => parseSentencesSafe(rawContent), [rawContent]);
  const longSentenceCount = useMemo(
    () => previewSentences.filter((s) => (s.wordCount || 0) > 18).length,
    [previewSentences]
  );
  const previewWords = useMemo(
    () => extractWordsSafe(rawContent, dictionary),
    [rawContent, dictionary]
  );

  // Tạo lớp mới
  const handleCreateClass = async (e) => {
    e.preventDefault();
    const name = newClassName.trim();
    const code = newClassCode.trim().toUpperCase();
    if (!name || !code) {
      setClassNotice('Vui lòng nhập đầy đủ tên lớp và mật khẩu vào lớp.');
      return;
    }
    const duplicated = classes.some(
      (c) => (c.code || '').trim().toUpperCase() === code
    );
    if (duplicated) {
      setClassNotice(`Mã mật khẩu "${code}" đã tồn tại. Vui lòng chọn mã khác.`);
      return;
    }

    setCreatingClass(true);
    setClassNotice('');
    try {
      await createClass({ name, code });
      setNewClassName('');
      setNewClassCode('');
      setClassNotice(`Đã tạo lớp "${name}" với mật khẩu "${code}".`);
    } catch (err) {
      setClassNotice('Không tạo được lớp: ' + err.message);
    } finally {
      setCreatingClass(false);
    }
  };

  // Xóa lớp
  const handleDeleteClass = async (cls) => {
    const ok = window.confirm(
      `Thầy có chắc muốn xóa lớp "${cls.name}" (mã ${cls.code})? Học sinh đang trong lớp này sẽ được đưa về màn hình cổng.`
    );
    if (!ok) return;
    try {
      await deleteClass(cls.id);
      if (selectedClassFilter === cls.id) setSelectedClassFilter('all');
    } catch (err) {
      alert('Không xóa được lớp: ' + err.message);
    }
  };

  const handleCopyCode = (code) => {
    navigator.clipboard?.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(''), 1500);
  };

  // Nhập file .txt
  const handleImportTxt = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setRawContent(String(reader.result || ''));
      if (!lessonTitle) {
        setLessonTitle(file.name.replace(/\.txt$/i, ''));
      }
    };
    reader.readAsText(file, 'UTF-8');
  };

  // Xuất bản bài đọc mới lên Firestore
  const handlePublishLesson = async (e) => {
    e.preventDefault();
    const title = lessonTitle.trim();
    if (!title || previewSentences.length === 0) {
      setPublishNotice('Vui lòng nhập tên bài đọc và nội dung văn bản.');
      return;
    }

    const quiz = [];
    if (quizQuestion.trim() && quizOptA.trim() && quizOptB.trim()) {
      const options = [quizOptA.trim(), quizOptB.trim()];
      if (quizOptC.trim()) options.push(quizOptC.trim());
      quiz.push({
        question: quizQuestion.trim(),
        options,
        correctIndex: Math.min(quizCorrect, options.length - 1),
      });
    }

    setPublishing(true);
    setPublishNotice('');
    try {
      await createLesson({
        title,
        grade: lessonGrade,
        classId: lessonClassId || null,
        isSample: false,
        audioUrl: '',
        sentences: previewSentences,
        difficultWords: previewWords,
        quiz,
        createdBy: 'Giáo viên',
      });
      setLessonTitle('');
      setRawContent('');
      setQuizQuestion('');
      setQuizOptA('');
      setQuizOptB('');
      setQuizOptC('');
      setQuizCorrect(0);
      setPublishNotice(`Đã xuất bản bài "${title}" thành công! Học sinh sẽ thấy bài ngay lập tức.`);
    } catch (err) {
      setPublishNotice('Không lưu được bài đọc: ' + err.message);
    } finally {
      setPublishing(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* 4 Thẻ KPI Tổng quan theo phong cách Slide 1 */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-3xl border border-blue-100 bg-white p-5 shadow-[0_10px_28px_rgba(37,99,235,0.06)]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
              Lớp học đang mở
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <Users className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-2 text-3xl font-black text-slate-900">{classes.length}</p>
          <p className="mt-1 text-xs font-medium text-slate-500">
            Mỗi lớp có mật khẩu truy cập riêng
          </p>
        </div>

        <div className="rounded-3xl border border-teal-100 bg-white p-5 shadow-[0_10px_28px_rgba(13,148,136,0.06)]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
              Thư viện bài đọc
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-50 text-teal-600">
              <BookOpen className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-2 text-3xl font-black text-slate-900">{lessons.length}</p>
          <p className="mt-1 text-xs font-medium text-slate-500">
            Đồng bộ tức thì tới học sinh
          </p>
        </div>

        <div className="rounded-3xl border border-amber-100 bg-white p-5 shadow-[0_10px_28px_rgba(217,119,6,0.06)]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
              Buổi đọc ghi nhận
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
              <BarChart3 className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-2 text-3xl font-black text-slate-900">
            {filteredSessions.length}
          </p>
          <p className="mt-1 text-xs font-medium text-slate-500">
            {selectedClassFilter === 'all' ? 'Tính trên tất cả các lớp' : 'Đang lọc theo lớp đã chọn'}
          </p>
        </div>

        <div className="rounded-3xl border border-emerald-100 bg-white p-5 shadow-[0_10px_28px_rgba(16,185,129,0.06)]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
              Thời gian đọc TB
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              Real-time
            </span>
          </div>
          <p className="mt-2 text-3xl font-black text-slate-900">{avgDurationSec} giây</p>
          <p className="mt-1 text-xs font-medium text-emerald-700">
            Đang đồng bộ trực tiếp Firestore
          </p>
        </div>
      </section>

      {/* Thanh chuyển 3 Tab hiện đại */}
      <nav className="flex flex-wrap items-center gap-2 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-xs w-fit">
      {[
          { id: 'progress', label: 'Theo dõi tiến độ', icon: BarChart3 },
          { id: 'classes', label: `Quản lý lớp học (${classes.length})`, icon: Users },
          { id: 'composer', label: 'Soạn bài đọc mới', icon: Sparkles },
          { id: 'ai-plan', label: 'AI Giáo án (.docx)', icon: FileText },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition cursor-pointer ${
                isActive
                  ? 'bg-gradient-to-r from-blue-600 to-teal-600 text-white shadow-sm'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </nav>

      {/* TAB 1: THEO DÕI TIẾN ĐỘ HỌC SINH */}
      {activeTab === 'progress' && (
        <section className="rounded-[28px] border border-slate-200 bg-white p-5 sm:p-6 shadow-[0_12px_36px_rgba(15,23,42,0.06)] space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-extrabold text-slate-900">
                Bảng theo dõi tiến độ học sinh (Real-time)
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Lọc nhanh theo từng lớp học và xuất báo cáo CSV mở trực tiếp trên Excel
              </p>
            </div>

            <button
              type="button"
              onClick={() => exportSessionsToCsv(filteredSessions)}
              disabled={filteredSessions.length === 0}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-blue-700 px-4 py-2.5 text-sm font-bold text-white shadow-sm hover:opacity-95 disabled:opacity-40 cursor-pointer transition"
            >
              <Download className="h-4 w-4" />
              Xuất CSV ({filteredSessions.length})
            </button>
          </div>

          {/* Nút lọc theo từng lớp */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedClassFilter('all')}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition cursor-pointer ${
                selectedClassFilter === 'all'
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              Tất cả lớp ({sessions.length})
            </button>
            {classes.map((cls) => {
              const count = sessions.filter((s) => s.classId === cls.id).length;
              const active = selectedClassFilter === cls.id;
              return (
                <button
                  key={cls.id}
                  type="button"
                  onClick={() => setSelectedClassFilter(cls.id)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition cursor-pointer ${
                    active
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'bg-blue-50 text-blue-700 hover:bg-blue-100'
                  }`}
                >
                  {cls.name} ({count})
                </button>
              );
            })}
          </div>
          <StudentAnalyticsChart sessions={filteredSessions} />

          {/* Bảng kết quả */}
          <div className="overflow-x-auto rounded-2xl border border-slate-200">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs font-extrabold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3.5">Học sinh</th>
                  <th className="px-4 py-3.5">Lớp</th>
                  <th className="px-4 py-3.5">Bài đọc</th>
                  <th className="px-4 py-3.5">Thời gian</th>
                  <th className="px-4 py-3.5">Nghe lại</th>
                  <th className="px-4 py-3.5">Quiz</th>
                  <th className="px-4 py-3.5">Gợi ý cá nhân hóa</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredSessions.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-10 text-center text-slate-400">
                      Chưa có phiên đọc nào trong lớp này.
                    </td>
                  </tr>
                ) : (
                  filteredSessions.map((s) => (
                    <tr key={s.id} className="hover:bg-blue-50/30 transition">
                      <td className="px-4 py-3.5 font-bold text-slate-900 whitespace-nowrap">
                        {s.studentName || 'Học sinh'}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <span
                          className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-bold ${
                            s.className && s.className !== 'Chung'
                              ? 'bg-teal-50 text-teal-700 border border-teal-200'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {s.className || 'Chung'}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 font-medium text-slate-700">
                        {s.lessonTitle || '—'}
                      </td>
                      <td className="px-4 py-3.5 text-slate-600 whitespace-nowrap">
                        {s.durationSec ?? 0}s
                      </td>
                      <td className="px-4 py-3.5 text-slate-600 whitespace-nowrap">
                        {s.totalReplays ?? 0} lần
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <span className="inline-block rounded-lg bg-blue-50 px-2.5 py-0.5 text-xs font-extrabold text-blue-700">
                          {s.quizScore ?? 0}/{s.quizTotal ?? 0}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-xs leading-relaxed text-slate-600 max-w-md">
                        {(s.suggestions || []).join(' • ') || 'Tiến độ đọc ổn định.'}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* TAB 2: QUẢN LÝ LỚP HỌC & MẬT KHẨU */}
      {activeTab === 'classes' && (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Form tạo lớp mới */}
          <div className="lg:col-span-4">
            <form
              onSubmit={handleCreateClass}
              className="rounded-[28px] border border-blue-100 bg-white p-6 shadow-[0_12px_36px_rgba(37,99,235,0.08)] space-y-4"
            >
              <div>
                <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-3 py-1 text-xs font-extrabold text-blue-700">
                  <Plus className="h-3.5 w-3.5" />
                  Tạo lớp mới
                </span>
                <h2 className="mt-2 text-lg font-extrabold text-slate-900">
                  Thêm lớp &amp; cấp mật khẩu
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Học sinh phải nhập đúng mật khẩu lớp mới vào được không gian đọc.
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                  Tên lớp học
                </label>
                <input
                  type="text"
                  value={newClassName}
                  onChange={(e) => setNewClassName(e.target.value)}
                  placeholder="Ví dụ: Lớp 3A - Hòa Nhập"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-medium focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                  Mật khẩu vào lớp
                </label>
                <input
                  type="text"
                  value={newClassCode}
                  onChange={(e) => setNewClassCode(e.target.value.toUpperCase())}
                  placeholder="Ví dụ: 3A2026"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-extrabold uppercase tracking-wider focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
                />
              </div>

              {classNotice && (
                <p className="rounded-xl bg-blue-50 border border-blue-200 px-3 py-2 text-xs font-semibold text-blue-800">
                  {classNotice}
                </p>
              )}

              <button
                type="submit"
                disabled={creatingClass}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-teal-600 px-4 py-3 text-sm font-bold text-white shadow-sm hover:opacity-95 disabled:opacity-50 cursor-pointer transition"
              >
                <Plus className="h-4 w-4" />
                {creatingClass ? 'Đang tạo lớp...' : 'Tạo lớp học'}
              </button>
            </form>
          </div>

          {/* Danh sách các lớp hiện có */}
          <div className="lg:col-span-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {classes.length === 0 ? (
                <div className="sm:col-span-2 rounded-3xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-500">
                  Chưa có lớp học nào. Thầy tạo lớp đầu tiên ở khung bên trái nhé!
                </div>
              ) : (
                classes.map((cls) => {
                  const classSessions = sessions.filter((s) => s.classId === cls.id).length;
                  const classLessons = lessons.filter((l) => l.classId === cls.id).length;
                  const isCopied = copiedCode === cls.code;

                  return (
                    <div
                      key={cls.id}
                      className="rounded-3xl border border-slate-200 bg-white p-5 shadow-[0_10px_26px_rgba(15,23,42,0.05)] flex flex-col justify-between gap-4"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="text-base font-extrabold text-slate-900">
                            {cls.name}
                          </h3>
                          <p className="mt-1 text-xs text-slate-500">
                            {classSessions} lượt đọc • {classLessons} bài riêng
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleDeleteClass(cls)}
                          className="rounded-xl p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600 cursor-pointer transition"
                          title="Xóa lớp học này"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      <div className="flex items-center justify-between rounded-2xl bg-slate-50 border border-slate-200/80 px-3.5 py-2.5">
                        <div className="flex items-center gap-2">
                          <KeyRound className="h-4 w-4 text-blue-600" />
                          <span className="text-xs font-semibold text-slate-500">
                            Mật khẩu:
                          </span>
                          <span className="font-mono text-sm font-black tracking-wider text-slate-900">
                            {cls.code}
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleCopyCode(cls.code)}
                          className="inline-flex items-center gap-1 rounded-lg bg-white border border-slate-200 px-2.5 py-1 text-xs font-bold text-slate-700 hover:bg-blue-50 hover:text-blue-700 cursor-pointer transition"
                        >
                          {isCopied ? (
                            <>
                              <Check className="h-3.5 w-3.5 text-emerald-600" />
                              Đã chép
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5" />
                              Chép mã
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </section>
      )}

      {/* TAB 3: SOẠN BÀI ĐỌC HÒA NHẬP */}
      {activeTab === 'composer' && (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={handlePublishLesson}
            className="lg:col-span-7 rounded-[28px] border border-slate-200 bg-white p-6 shadow-[0_12px_36px_rgba(15,23,42,0.06)] space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-lg font-extrabold text-slate-900">
                  Soạn &amp; Xuất bản bài đọc mới
                </h2>
                <p className="text-xs text-slate-500">
                  Hệ thống tự tách câu, cảnh báo câu dài (&gt;18 từ) và gợi ý từ khó
                </p>
              </div>

              <label className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 cursor-pointer transition">
                <Upload className="h-3.5 w-3.5" />
                Nhập file .txt
                <input
                  type="file"
                  accept=".txt"
                  onChange={handleImportTxt}
                  className="hidden"
                />
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-1">
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Khối lớp
                </label>
                <select
                  value={lessonGrade}
                  onChange={(e) => setLessonGrade(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-semibold focus:border-blue-500 focus:outline-none"
                >
                  {['Lớp 1', 'Lớp 2', 'Lớp 3', 'Lớp 4', 'Lớp 5'].map((g) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Giao cho lớp học
                </label>
                <select
                  value={lessonClassId}
                  onChange={(e) => setLessonClassId(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-semibold focus:border-blue-500 focus:outline-none"
                >
                  <option value="">Tất cả các lớp (Bài chung)</option>
                  {classes.map((cls) => (
                    <option key={cls.id} value={cls.id}>
                      Chỉ giao cho: {cls.name} ({cls.code})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Tên bài đọc
              </label>
              <input
                type="text"
                value={lessonTitle}
                onChange={(e) => setLessonTitle(e.target.value)}
                placeholder="Ví dụ: Khu vườn buổi sáng"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-semibold focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Nội dung bài đọc (mỗi câu cách nhau bằng dấu chấm hoặc xuống dòng)
              </label>
              <textarea
                rows={6}
                value={rawContent}
                onChange={(e) => setRawContent(e.target.value)}
                placeholder="Dán đoạn văn tiếng Việt vào đây..."
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm leading-relaxed focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
              />
            </div>

            {/* Câu hỏi đọc hiểu nhanh (tùy chọn) */}
            <div className="rounded-2xl bg-slate-50 border border-slate-200/80 p-4 space-y-3">
              <p className="text-xs font-extrabold uppercase tracking-wider text-slate-600">
                Câu hỏi đọc hiểu cuối bài (Tùy chọn)
              </p>
              <input
                type="text"
                value={quizQuestion}
                onChange={(e) => setQuizQuestion(e.target.value)}
                placeholder="Câu hỏi: Ví dụ Nhím đã làm gì giúp bạn Sóc?"
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
              />
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <input
                  type="text"
                  value={quizOptA}
                  onChange={(e) => setQuizOptA(e.target.value)}
                  placeholder="Đáp án A"
                  className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  value={quizOptB}
                  onChange={(e) => setQuizOptB(e.target.value)}
                  placeholder="Đáp án B"
                  className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  value={quizOptC}
                  onChange={(e) => setQuizOptC(e.target.value)}
                  placeholder="Đáp án C (tùy chọn)"
                  className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                />
              </div>
              <div className="flex items-center gap-2 text-xs font-bold text-slate-600">
                <span>Đáp án đúng:</span>
                {['A', 'B', 'C'].map((lbl, idx) => (
                  <button
                    key={lbl}
                    type="button"
                    onClick={() => setQuizCorrect(idx)}
                    className={`rounded-lg px-3 py-1 cursor-pointer transition ${
                      quizCorrect === idx
                        ? 'bg-emerald-600 text-white'
                        : 'bg-white border border-slate-200 text-slate-600'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
            </div>

            {publishNotice && (
              <p className="rounded-xl bg-teal-50 border border-teal-200 px-3.5 py-2.5 text-xs font-bold text-teal-800">
                {publishNotice}
              </p>
            )}

            <button
              type="submit"
              disabled={publishing}
              className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-blue-600 to-teal-600 px-5 py-3.5 text-sm font-bold text-white shadow-md hover:opacity-95 disabled:opacity-50 cursor-pointer transition"
            >
              <Send className="h-4 w-4" />
              {publishing ? 'Đang xuất bản...' : 'Xuất bản bài đọc lên Firestore'}
            </button>
          </form>

          {/* Cột phải: Xem trước câu tách & cảnh báo >18 từ */}
          <div className="lg:col-span-5 rounded-[28px] border border-slate-200 bg-white p-6 shadow-[0_12px_36px_rgba(15,23,42,0.06)] space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-slate-900">
                Xem trước tự động ({previewSentences.length} câu)
              </h3>
              {longSentenceCount > 0 && (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-1 text-xs font-extrabold text-amber-800">
                  <AlertTriangle className="h-3.5 w-3.5" />
                  {longSentenceCount} câu &gt; 18 từ
                </span>
              )}
            </div>

            {previewSentences.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-200 p-8 text-center text-sm text-slate-400">
                Dán văn bản bên trái để hệ thống tự tách câu và kiểm tra độ dài câu cho học sinh khó hòa nhập.
              </div>
            ) : (
              <div className="space-y-2.5 max-h-[380px] overflow-y-auto pr-1">
                {previewSentences.map((s, idx) => {
                  const isLong = (s.wordCount || 0) > 18;
                  return (
                    <div
                      key={s.id || idx}
                      className={`rounded-2xl border p-3 text-sm ${
                        isLong
                          ? 'border-amber-300 bg-amber-50/70'
                          : 'border-slate-200 bg-slate-50/60'
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs font-bold mb-1">
                        <span className="text-blue-700">Câu {idx + 1}</span>
                        <span className={isLong ? 'text-amber-700' : 'text-slate-500'}>
                          {s.wordCount} từ {isLong ? '• Nên tách ngắn' : ''}
                        </span>
                      </div>
                      <p className="text-slate-800 leading-relaxed">{s.text}</p>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="border-t border-slate-100 pt-3">
              <p className="text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-2">
                Từ khó tự nhận diện ({previewWords.length})
              </p>
              {previewWords.length === 0 ? (
                <p className="text-xs text-slate-400">
                  Chưa phát hiện từ khó khớp kho từ điển mẫu.
                </p>
              ) : (
                <div className="flex flex-wrap gap-1.5">
                  {previewWords.map((w, i) => (
                    <span
                      key={i}
                      className="rounded-lg bg-blue-50 border border-blue-200 px-2.5 py-1 text-xs font-bold text-blue-700"
                    >
                      {w.word}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>
      )}
      {/* TAB 4: AI PHÂN TÍCH KẾ HOẠCH BÀI DẠY (.DOCX) */}
      {activeTab === 'ai-plan' && <LessonPlanImporter classes={classes} />}
    </div>
  );
}