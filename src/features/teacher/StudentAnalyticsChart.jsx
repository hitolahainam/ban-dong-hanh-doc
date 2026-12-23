import { useState, useMemo } from 'react';
import { BarChart3, Clock, BookOpen, Calculator, UserCheck, TrendingUp } from 'lucide-react';

function formatDuration(sec) {
  const s = Math.round(Number(sec) || 0);
  if (s < 60) return `${s}s`;
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return rem > 0 ? `${m}p ${rem}s` : `${m} phút`;
}

export default function StudentAnalyticsChart({ sessions = [] }) {
  const [selectedStudent, setSelectedStudent] = useState('all');

  // Tổng hợp dữ liệu theo từng học sinh
  const studentStats = useMemo(() => {
    const map = new Map();
    sessions.forEach((s) => {
      const name = (s.studentName || 'Học sinh').trim();
      if (!map.has(name)) {
        map.set(name, {
          name,
          totalSessions: 0,
          tvSessions: 0,
          mathSessions: 0,
          totalSec: 0,
          totalReplays: 0,
          scoreSum: 0,
          totalQuiz: 0,
          records: [],
        });
      }
      const item = map.get(name);
      item.totalSessions += 1;
      if (s.subject === 'math') item.mathSessions += 1;
      else item.tvSessions += 1;

      item.totalSec += Number(s.durationSec) || 0;
      item.totalReplays += Number(s.totalReplays) || 0;
      item.scoreSum += Number(s.quizScore) || 0;
      item.totalQuiz += Number(s.quizTotal) || 0;
      item.records.push(s);
    });

    return Array.from(map.values()).map((st) => ({
      ...st,
      accuracyPct: st.totalQuiz > 0 ? Math.round((st.scoreSum / st.totalQuiz) * 100) : 100,
    }));
  }, [sessions]);

  const activeStudentObj = useMemo(() => {
    if (selectedStudent === 'all') return null;
    return studentStats.find((s) => s.name === selectedStudent) || null;
  }, [studentStats, selectedStudent]);

  if (sessions.length === 0) return null;

  const maxTotalSec = Math.max(...studentStats.map((s) => s.totalSec), 1);

  return (
    <div className="rounded-3xl border border-blue-100 bg-gradient-to-br from-slate-50/70 to-white p-5 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white shadow-xs">
            <BarChart3 className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-base font-extrabold text-slate-900">
              Biểu đồ đánh giá trực quan theo từng học sinh
            </h3>
            <p className="text-xs text-slate-500">
              Bấm chọn tên một học sinh để xem chi tiết thời gian học, môn đã học và tỉ lệ hoàn thành từng bài
            </p>
          </div>
        </div>

        {/* Chú thích màu môn học */}
        <div className="flex items-center gap-3 text-xs font-bold">
          <span className="inline-flex items-center gap-1.5 text-blue-700">
            <span className="h-2.5 w-2.5 rounded-full bg-blue-500" />
            Tiếng Việt
          </span>
          <span className="inline-flex items-center gap-1.5 text-teal-700">
            <span className="h-2.5 w-2.5 rounded-full bg-teal-500" />
            Môn Toán
          </span>
        </div>
      </div>

      {/* Thanh chọn học sinh */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setSelectedStudent('all')}
          className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition cursor-pointer ${
            selectedStudent === 'all'
              ? 'bg-slate-900 text-white'
              : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
          }`}
        >
          So sánh cả lớp ({studentStats.length} HS)
        </button>
        {studentStats.map((st) => (
          <button
            key={st.name}
            type="button"
            onClick={() => setSelectedStudent(st.name)}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition cursor-pointer ${
              selectedStudent === st.name
                ? 'bg-blue-600 text-white shadow-xs'
                : 'bg-white border border-slate-200 text-slate-700 hover:bg-blue-50'
            }`}
          >
            <UserCheck className="h-3.5 w-3.5" />
            {st.name} ({st.totalSessions})
          </button>
        ))}
      </div>

      {/* CHẾ ĐỘ 1: SO SÁNH TẤT CẢ HỌC SINH */}
      {!activeStudentObj ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Biểu đồ 1: Thời gian học & phân bổ môn */}
          <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
            <p className="text-xs font-extrabold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-blue-600" />
              Tổng thời gian học &amp; số buổi theo môn
            </p>
            <div className="space-y-3">
              {studentStats.map((st) => {
                const widthPct = Math.max(10, Math.round((st.totalSec / maxTotalSec) * 100));
                const tvRatio = st.totalSessions ? (st.tvSessions / st.totalSessions) * 100 : 100;
                return (
                  <button
                    key={st.name}
                    type="button"
                    onClick={() => setSelectedStudent(st.name)}
                    className="w-full text-left space-y-1 hover:bg-slate-50 rounded-xl p-1.5 transition cursor-pointer"
                  >
                    <div className="flex items-center justify-between text-xs font-bold text-slate-800">
                      <span>{st.name}</span>
                      <span className="text-slate-500">
                        {formatDuration(st.totalSec)} • {st.tvSessions} TV / {st.mathSessions} Toán
                      </span>
                    </div>
                    <div className="h-4 w-full rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full flex rounded-full overflow-hidden transition-all duration-500"
                        style={{ width: `${widthPct}%` }}
                      >
                        <div className="bg-blue-500 h-full" style={{ width: `${tvRatio}%` }} />
                        <div className="bg-teal-500 h-full flex-1" />
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Biểu đồ 2: Tỉ lệ làm đúng (%) trung bình */}
          <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
            <p className="text-xs font-extrabold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
              <TrendingUp className="h-3.5 w-3.5 text-emerald-600" />
              Tỉ lệ làm đúng trung bình (%)
            </p>
            <div className="space-y-3">
              {studentStats.map((st) => {
                const barColor =
                  st.accuracyPct >= 80
                    ? 'bg-emerald-500'
                    : st.accuracyPct >= 50
                      ? 'bg-amber-400'
                      : 'bg-rose-400';
                return (
                  <button
                    key={st.name}
                    type="button"
                    onClick={() => setSelectedStudent(st.name)}
                    className="w-full text-left space-y-1 hover:bg-slate-50 rounded-xl p-1.5 transition cursor-pointer"
                  >
                    <div className="flex items-center justify-between text-xs font-bold text-slate-800">
                      <span>{st.name}</span>
                      <span className="text-slate-600">
                        {st.accuracyPct}% ({st.scoreSum}/{st.totalQuiz} câu)
                      </span>
                    </div>
                    <div className="h-4 w-full rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className={`h-full rounded-full ${barColor} transition-all duration-500`}
                        style={{ width: `${Math.max(6, st.accuracyPct)}%` }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        /* CHẾ ĐỘ 2: CHI TIẾT TỪNG HỌC SINH */
        <div className="space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-3.5">
              <p className="text-[11px] font-bold uppercase text-slate-500">Tổng số buổi</p>
              <p className="mt-1 text-2xl font-black text-slate-900">
                {activeStudentObj.totalSessions}
              </p>
              <p className="text-[11px] font-semibold text-slate-500">
                {activeStudentObj.tvSessions} Tiếng Việt • {activeStudentObj.mathSessions} Toán
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-3.5">
              <p className="text-[11px] font-bold uppercase text-slate-500">Tổng thời gian</p>
              <p className="mt-1 text-2xl font-black text-blue-700">
                {formatDuration(activeStudentObj.totalSec)}
              </p>
              <p className="text-[11px] font-semibold text-slate-500">
                TB {formatDuration(activeStudentObj.totalSec / activeStudentObj.totalSessions)}/bài
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-3.5">
              <p className="text-[11px] font-bold uppercase text-slate-500">Tỉ lệ làm đúng</p>
              <p className="mt-1 text-2xl font-black text-emerald-700">
                {activeStudentObj.accuracyPct}%
              </p>
              <p className="text-[11px] font-semibold text-slate-500">
                {activeStudentObj.scoreSum}/{activeStudentObj.totalQuiz} câu hỏi
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-3.5">
              <p className="text-[11px] font-bold uppercase text-slate-500">Nghe giọng AI</p>
              <p className="mt-1 text-2xl font-black text-amber-700">
                {activeStudentObj.totalReplays} lần
              </p>
              <p className="text-[11px] font-semibold text-slate-500">
                Mức độ dùng hỗ trợ nghe
              </p>
            </div>
          </div>

          {/* Danh sách trực quan từng bài học em đã hoàn thành */}
          <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
            <p className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
              Tiến trình từng bài học của {activeStudentObj.name}
            </p>
            <div className="space-y-2.5">
              {activeStudentObj.records.map((rec) => {
                const isMath = rec.subject === 'math';
                const pct =
                  rec.quizTotal > 0
                    ? Math.round(((rec.quizScore || 0) / rec.quizTotal) * 100)
                    : 100;
                return (
                  <div
                    key={rec.id}
                    className="rounded-xl border border-slate-100 bg-slate-50/70 p-3 space-y-1.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div className="flex items-center gap-2 font-bold text-slate-900">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-extrabold ${
                            isMath
                              ? 'bg-teal-100 text-teal-800'
                              : 'bg-blue-100 text-blue-800'
                          }`}
                        >
                          {isMath ? (
                            <Calculator className="h-3 w-3" />
                          ) : (
                            <BookOpen className="h-3 w-3" />
                          )}
                          {isMath ? 'Toán' : 'Tiếng Việt'}
                        </span>
                        <span>{rec.lessonTitle || 'Bài học'}</span>
                      </div>
                      <span className="font-semibold text-slate-600">
                        {formatDuration(rec.durationSec)} • Đúng {rec.quizScore ?? 0}/{rec.quizTotal ?? 0} ({pct}%)
                      </span>
                    </div>
                    <div className="h-2.5 w-full rounded-full bg-slate-200/70 overflow-hidden">
                      <div
                        className={`h-full rounded-full ${isMath ? 'bg-teal-500' : 'bg-blue-500'}`}
                        style={{ width: `${Math.max(8, pct)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}