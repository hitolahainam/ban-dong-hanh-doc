import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from './firebase';

const CLASSES_COL = 'classes';

export async function seedDefaultClassIfEmpty() {
  const snap = await getDocs(collection(db, CLASSES_COL));
  if (!snap.empty) return;

  await addDoc(collection(db, CLASSES_COL), {
    name: 'Lớp 2A',
    code: '2A01',
    createdAt: serverTimestamp(),
  });
}

export function subscribeClasses(onUpdate) {
  const q = query(collection(db, CLASSES_COL), orderBy('createdAt', 'desc'));
  return onSnapshot(q, (snap) => {
    const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    onUpdate(list);
  });
}

export async function createClass({ name, code }) {
  const cleanName = name.trim();
  const cleanCode = code.trim().toUpperCase();
  if (!cleanName || !cleanCode) {
    throw new Error('Vui lòng nhập đầy đủ tên lớp và mật khẩu lớp.');
  }

  const ref = await addDoc(collection(db, CLASSES_COL), {
    name: cleanName,
    code: cleanCode,
    createdAt: serverTimestamp(),
  });
  return ref.id;
}

export async function deleteClass(classId) {
  await deleteDoc(doc(db, CLASSES_COL, classId));
}

export function findClassByCode(classes, inputCode) {
  const normalized = (inputCode || '').trim().toUpperCase();
  if (!normalized) return null;
  return classes.find((c) => (c.code || '').trim().toUpperCase() === normalized) || null;
}