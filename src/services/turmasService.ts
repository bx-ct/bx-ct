// src/services/turmasService.ts
import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  getDocs,
  query,
  orderBy,
  onSnapshot,
} from 'firebase/firestore';
import type { Unsubscribe } from 'firebase/firestore';
import { db } from '../api/firebase';
import type { Turma } from '../types';

const COLLECTION = 'turmas';

export const criarTurma = async (dados: Omit<Turma, 'id'>): Promise<string> => {
  const docRef = await addDoc(collection(db, COLLECTION), dados);
  return docRef.id;
};

export const listarTurmas = async (): Promise<Turma[]> => {
  const q = query(collection(db, COLLECTION), orderBy('modalidade', 'asc'));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })) as Turma[];
};

export const atualizarTurma = async (id: string, dados: Partial<Omit<Turma, 'id'>>): Promise<void> => {
  const docRef = doc(db, COLLECTION, id);
  const data = Object.fromEntries(
    Object.entries(dados).filter(([_, value]) => value !== undefined)
  );
  await updateDoc(docRef, data);
};

export const excluirTurma = async (id: string): Promise<void> => {
  const docRef = doc(db, COLLECTION, id);
  await deleteDoc(docRef);
};

export const ouvirTurmas = (callback: (turmas: Turma[]) => void): Unsubscribe => {
  const q = query(collection(db, COLLECTION), orderBy('modalidade', 'asc'));
  return onSnapshot(q, (snapshot) => {
    const turmas = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as Turma[];
    callback(turmas);
  });
};