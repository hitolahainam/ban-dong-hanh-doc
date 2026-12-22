import {
  addDoc,
  collection,
  doc,
  getDocs,
  onSnapshot,
  setDoc,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from './firebase';

const LESSONS_COL = 'lessons';

export async function seedSampleLessonsIfEmpty() {
  const snap = await getDocs(collection(db, LESSONS_COL));
  if (!snap.empty) {
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  }

  const res = await fetch('/data/sample-lessons.json');
  const samples = await res.json();

  await Promise.all(
    samples.map((lesson) =>
      setDoc(doc(db, LESSONS_COL, lesson.id), {
        ...lesson,
        createdBy: 'system',
        createdAt: serverTimestamp(),
      })
    )
  );

  return samples;
}

export async function getAllLessons() {
  try {
    return await seedSampleLessonsIfEmpty();
  } catch (err) {
    console.warn('Fallback bài mẫu local:', err);
    const res = await fetch('/data/sample-lessons.json');
    return res.json();
  }
}

export function subscribeLessons(onUpdate) {
  return onSnapshot(collection(db, LESSONS_COL), (snap) => {
    const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    onUpdate(list);
  });
}

export async function createLesson(lessonData) {
  const ref = await addDoc(collection(db, LESSONS_COL), {
    ...lessonData,
    isSample: false,
    audioUrl: null,
    createdAt: serverTimestamp(),
  });
  return ref.id;
}