import {
  addDoc,
  collection,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from './firebase';

const SESSIONS_COL = 'sessions';

export async function saveReadingSession(sessionData) {
  const ref = await addDoc(collection(db, SESSIONS_COL), {
    ...sessionData,
    createdAt: serverTimestamp(),
  });
  return ref.id;
}

export function subscribeSessions(onUpdate) {
  const q = query(collection(db, SESSIONS_COL), orderBy('createdAt', 'desc'));
  return onSnapshot(q, (snap) => {
    const list = snap.docs.map((d) => ({
      id: d.id,
      ...d.data(),
    }));
    onUpdate(list);
  });
}

export function exportSessionsToCsv(sessions) {
  const headers = [
    'Học sinh',
    'Bài đọc',
    'Chế độ hỗ trợ',
    'Thời gian đọc (giây)',
    'Số lần nghe lại',
    'Số từ đã tra',
    'Điểm ôn tập',
    'Gợi ý cá nhân hóa',
  ];

  const rows = sessions.map((s) => [
    s.studentName || 'Học sinh',
    s.lessonTitle || '',
    s.presetId || '',
    s.durationSec ?? 0,
    s.totalReplays ?? 0,
    (s.lookedUpWords || []).length,

    `${s.quizScore ?? 0} / ${s.quizTotal ?? 0} câu`,
    (s.suggestions || []).join(' | '),
  ]);

  const escapeCsv = (val) => `"${String(val).replace(/"/g, '""')}"`;
  const csvContent =
    '\uFEFF' +
    [headers, ...rows].map((row) => row.map(escapeCsv).join(',')).join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `bao-cao-doc-hoc-sinh-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}