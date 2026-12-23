import { useState } from 'react';
import {
  FileText,
  Calculator,
  BookOpen,
  Upload,
  Sparkles,
  Send,
  CheckCircle2,
  Clock,
  Loader2,
  AlertCircle,
  Lightbulb,
} from 'lucide-react';
import { extractDocxText } from '../../utils/docxExtractor';
import { normalizeStructuredLesson, SUBJECT_TYPES } from '../../utils/lessonPlanSchema';
import { createLesson } from '../../services/lessonService';

const KIND_LABELS = {
  warmup: { label: 'Khởi động', color: 'bg-amber-100 text-amber-800' },
  discovery: { label: 'Khám phá', color: 'bg-blue-100 text-blue-800' },
  practice: { label: 'Luyện tập', color: 'bg-teal-100 text-teal-800' },
  application: { label: 'Vận dụng', color: 'bg-purple-100 text-purple-800' },
};

export default function LessonPlanImporter({ classes = [] }) {
  const [subject, setSubject] = useState(SUBJECT_TYPES.VIETNAMESE);
  const [selectedClassId, setSelectedClassId] = useState('');
  const [fileName, setFileName] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [error, setError] = useState('');
  const [successNotice, setSuccessNotice] = useState('');
  const [draftLesson, setDraftLesson] = useState(null);

  // Tải file .docx -> trích xuất text -> gửi AI phân tích
  const handleSelectDocx = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setError('');
    setSuccessNotice('');
    setDraftLesson(null);
    setFileName(file.name);
    setAnalyzing(true);

    try {
      const rawText = await extractDocxText(file);

      const res = await fetch('/api/parse-lesson', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rawText, subject }),
      });

      const data = await res.json();
      if (!res.ok || !data?.lesson) {
        throw new Error(data?.error || 'AI không phân tích được giáo án này.');
      }

      const normalized = normalizeStructuredLesson(data.lesson, subject);
      setDraftLesson(normalized);
    } catch (err) {
      setError(err.message || 'Có lỗi xảy ra khi xử lý tệp giáo án.');
    } finally {
      setAnalyzing(false);
      e.target.value = '';
    }
  };

  // Xuất bản bài học tiến trình lên Firestore (tương thích ngược với bài cũ)
  const handlePublish = async () => {
    if (!draftLesson) return;

    setPublishing(true);
    setError('');
    setSuccessNotice('');

    try {
      // Tạo mảng sentences & difficultWords dự phòng để tương thích với trình đọc cũ nếu cần
      const fallbackSentences = [];
      const fallbackWords = [];
      const fallbackQuiz = [];

      draftLesson.steps.forEach((step) => {
        if (step.studentInstruction) {
          fallbackSentences.push({
            id: `s_${fallbackSentences.length + 1}`,
            text: step.studentInstruction,
            wordCount: step.studentInstruction.split(/\s+/).filter(Boolean).length,
          });
        }
        (step.contentLines || []).forEach((line) => {
          fallbackSentences.push({
            id: `s_${fallbackSentences.length + 1}`,
            text: line,
            wordCount: line.split(/\s+/).filter(Boolean).length,
          });
        });
        (step.glossary || []).forEach((g) => {
          if (g?.word) fallbackWords.push({ word: g.word, meaning: g.meaning || '' });
        });
        (step.tasks || []).forEach((t) => {
          if (t.taskType === 'choice' && Array.isArray(t.options) && t.options.length >= 2) {
            const correctIdx = Math.max(0, t.options.indexOf(t.correctAnswer));
            fallbackQuiz.push({
              question: t.prompt,
              options: t.options,
              correctIndex: correctIdx,
            });
          }
        });
      });

      await createLesson({
        ...draftLesson,
        classId: selectedClassId || null,
        isSample: false,
        audioUrl: '',
        sentences: fallbackSentences,
        difficultWords: fallbackWords,
        quiz: fallbackQuiz,
        createdBy: 'Giáo viên (AI Giáo án)',
      });

      setSuccessNotice(
        `Đã xuất bản bài "${draftLesson.title}" (${
          draftLesson.subject === SUBJECT_TYPES.MATH ? 'Toán' : 'Tiếng Việt'
        }) thành công!`
      );
      setDraftLesson(null);
      setFileName('');
    } catch (err) {
      setError('Không lưu được bài học lên Firestore: ' + err.message);
    } finally {
      setPublishing(false);
    }
  };

  return (
    <section className="space-y-6">
      {/* Khung chọn môn & tải file giáo án Word */}
      <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-[0_12px_36px_rgba(15,23,42,0.06)] space-y-5">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-extrabold text-indigo-700">
            <Sparkles className="h-3.5 w-3.5" />
            AI Chuyển hóa Kế hoạch bài dạy (35 phút)
          </span>
          <h2 className="mt-2 text-lg font-extrabold text-slate-900">
            Tải giáo án Word (.docx) theo từng môn học
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Chọn đúng phân môn trước khi tải tệp. Hệ thống sẽ tự động chia chặng, đơn giản hóa hướng dẫn và tạo bài tập dẫn dắt cho học sinh hòa nhập.
          </p>
        </div>

        {/* 2 Thẻ chọn môn rõ ràng: Tiếng Việt vs Toán */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <button
            type="button"
            onClick={() => setSubject(SUBJECT_TYPES.VIETNAMESE)}
            className={`text-left rounded-2xl border-2 p-4 transition cursor-pointer ${
              subject === SUBJECT_TYPES.VIETNAMESE
                ? 'border-blue-600 bg-blue-50/60 shadow-sm'
                : 'border-slate-200 bg-white hover:border-blue-300'
            }`}
          >
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600 text-white">
                <BookOpen className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-extrabold text-slate-900">
                  Môn Tiếng Việt (.docx)
                </p>
                <p className="text-xs text-slate-500">
                  Tập đọc, Luyện từ và câu, Tập làm văn (tách câu + từ khó + đọc hiểu)
                </p>
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setSubject(SUBJECT_TYPES.MATH)}
            className={`text-left rounded-2xl border-2 p-4 transition cursor-pointer ${
              subject === SUBJECT_TYPES.MATH
                ? 'border-teal-600 bg-teal-50/60 shadow-sm'
                : 'border-slate-200 bg-white hover:border-teal-300'
            }`}
          >
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-600 text-white">
                <Calculator className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-extrabold text-slate-900">
                  Môn Toán (.docx)
                </p>
                <p className="text-xs text-slate-500">
                  Ôn tập, Phép tính, Toán có lời văn (tóm tắt dữ kiện + gợi ý từng bước)
                </p>
              </div>
            </div>
          </button>
        </div>

        {/* Chọn lớp giao bài & Nút Upload .docx */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
          <div className="md:col-span-5">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
              Giao bài cho lớp học
            </label>
            <select
              value={selectedClassId}
              onChange={(e) => setSelectedClassId(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-semibold focus:border-blue-500 focus:outline-none"
            >
              <option value="">Tất cả các lớp (Bài chung)</option>
              {classes.map((cls) => (
                <option key={cls.id} value={cls.id}>
                  Chỉ giao cho: {cls.name} ({cls.code})
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-7">
            <label
              className={`flex items-center justify-center gap-2.5 rounded-2xl border-2 border-dashed px-5 py-3 text-sm font-bold transition ${
                analyzing
                  ? 'border-slate-300 bg-slate-50 text-slate-400 cursor-wait'
                  : subject === SUBJECT_TYPES.MATH
                    ? 'border-teal-400 bg-teal-50/40 text-teal-800 hover:bg-teal-50 cursor-pointer'
                    : 'border-blue-400 bg-blue-50/40 text-blue-800 hover:bg-blue-50 cursor-pointer'
              }`}
            >
              {analyzing ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" />
                  <span>AI đang phân tích giáo án "{fileName}"... (5–10 giây)</span>
                </>
              ) : (
                <>
                  <Upload className="h-5 w-5" />
                  <span>
                    Chọn tệp Kế hoạch bài dạy{' '}
                    {subject === SUBJECT_TYPES.MATH ? 'môn Toán' : 'môn Tiếng Việt'} (.docx)
                  </span>
                </>
              )}
              <input
                type="file"
                accept=".docx"
                disabled={analyzing}
                onChange={handleSelectDocx}
                className="hidden"
              />
            </label>
          </div>
        </div>

        {error && (
          <div className="flex items-start gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-800">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {successNotice && (
          <div className="flex items-start gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-bold text-emerald-800">
            <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{successNotice}</span>
          </div>
        )}
      </div>

      {/* Bản xem trước tiến trình bài học AI vừa tạo để thầy duyệt trước khi xuất bản */}
      {draftLesson && (
        <div className="rounded-[28px] border border-blue-200 bg-white p-6 shadow-[0_14px_40px_rgba(37,99,235,0.08)] space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
            <div className="space-y-1 flex-1 min-w-[240px]">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`rounded-full px-3 py-0.5 text-xs font-extrabold ${
                    draftLesson.subject === SUBJECT_TYPES.MATH
                      ? 'bg-teal-100 text-teal-800'
                      : 'bg-blue-100 text-blue-800'
                  }`}
                >
                  {draftLesson.subject === SUBJECT_TYPES.MATH ? 'Môn Toán' : 'Môn Tiếng Việt'}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-bold text-slate-600">
                  <Clock className="h-3.5 w-3.5" />
                  {draftLesson.durationMinutes} phút • {draftLesson.steps.length} chặng
                </span>
              </div>

              <input
                type="text"
                value={draftLesson.title}
                onChange={(e) =>
                  setDraftLesson((prev) => ({ ...prev, title: e.target.value }))
                }
                className="w-full text-xl font-black text-slate-900 border-b border-transparent hover:border-slate-300 focus:border-blue-500 focus:outline-none py-1"
              />
              {draftLesson.keyTakeaway && (
                <p className="text-xs font-medium text-slate-600">
                  <strong>Chốt kiến thức:</strong> {draftLesson.keyTakeaway}
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={handlePublish}
              disabled={publishing}
              className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-blue-600 to-teal-600 px-5 py-3 text-sm font-bold text-white shadow-md hover:opacity-95 disabled:opacity-50 cursor-pointer transition"
            >
              <Send className="h-4 w-4" />
              {publishing ? 'Đang xuất bản...' : 'Xuất bản bài học này'}
            </button>
          </div>

          {/* Danh sách các chặng trong tiết học 35 phút */}
          <div className="space-y-4">
            {draftLesson.steps.map((step, idx) => {
              const badge = KIND_LABELS[step.kind] || KIND_LABELS.practice;
              return (
                <div
                  key={step.id || idx}
                  className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-900 text-xs font-black text-white">
                        {idx + 1}
                      </span>
                      <span className={`rounded-full px-2.5 py-0.5 text-xs font-extrabold ${badge.color}`}>
                        {badge.label}
                      </span>
                      <h3 className="text-sm font-extrabold text-slate-900">{step.title}</h3>
                    </div>
                    <span className="text-xs font-bold text-slate-500">
                      ~{step.durationMinutes} phút
                    </span>
                  </div>

                  {step.studentInstruction && (
                    <p className="rounded-xl bg-white border border-slate-200/80 px-3.5 py-2.5 text-sm text-slate-700">
                      <strong className="text-blue-700">Hướng dẫn cho HS: </strong>
                      {step.studentInstruction}
                    </p>
                  )}

                  {step.contentLines?.length > 0 && (
                    <div className="rounded-xl bg-white border border-slate-200/80 p-3 space-y-1">
                      <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
                        Ngữ liệu / Nội dung chính ({step.contentLines.length} dòng)
                      </p>
                      {step.contentLines.map((line, i) => (
                        <p key={i} className="text-sm text-slate-800 leading-relaxed">
                          • {line}
                        </p>
                      ))}
                    </div>
                  )}

                  {step.glossary?.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {step.glossary.map((g, i) => (
                        <span
                          key={i}
                          className="rounded-lg bg-blue-50 border border-blue-200 px-2.5 py-1 text-xs text-blue-800"
                        >
                          <strong>{g.word}:</strong> {g.meaning}
                        </span>
                      ))}
                    </div>
                  )}

                  {step.tasks?.length > 0 && (
                    <div className="space-y-2">
                      <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
                        Nhiệm vụ tương tác ({step.tasks.length})
                      </p>
                      {step.tasks.map((task, tIdx) => (
                        <div
                          key={task.id || tIdx}
                          className="rounded-xl bg-white border border-slate-200 p-3 text-xs space-y-1.5"
                        >
                          <p className="font-bold text-slate-900 text-sm">
                            Câu {tIdx + 1}: {task.prompt}
                          </p>
                          {task.visualHint && (
                            <p className="inline-flex items-center gap-1.5 text-amber-800 bg-amber-50 rounded-lg px-2.5 py-1 font-medium">
                              <Lightbulb className="h-3.5 w-3.5 shrink-0" />
                              Gợi ý trực quan: {task.visualHint}
                            </p>
                          )}
                          {task.options?.length > 0 && (
                            <div className="flex flex-wrap gap-1.5 pt-1">
                              {task.options.map((opt, oIdx) => (
                                <span
                                  key={oIdx}
                                  className={`rounded-lg px-2.5 py-1 font-semibold border ${
                                    opt === task.correctAnswer
                                      ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                                      : 'bg-slate-50 border-slate-200 text-slate-600'
                                  }`}
                                >
                                  {opt}
                                </span>
                              ))}
                            </div>
                          )}
                          {!task.options?.length && task.correctAnswer && (
                            <p className="text-emerald-700 font-bold">
                              Đáp án chuẩn: {task.correctAnswer}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}