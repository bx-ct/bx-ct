// src/services/frequenciaService.ts
import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  getDocs,
  query,
  where,
  onSnapshot,
} from 'firebase/firestore';
import type { Unsubscribe } from 'firebase/firestore';
import { db } from '../api/firebase';
import type { Frequencia } from '../types';

const COLLECTION = 'frequencia';

export const criarFrequencia = async (dados: Omit<Frequencia, 'id' | 'createdAt'>): Promise<string> => {
  const docRef = await addDoc(collection(db, COLLECTION), {
    ...dados,
    createdAt: new Date().toISOString(),
  });
  return docRef.id;
};

export const listarFrequenciasPorDataTurma = async (data: string, turmaId: string): Promise<Frequencia[]> => {
  const q = query(
    collection(db, COLLECTION),
    where('data', '==', data),
    where('turmaId', '==', turmaId)
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })) as Frequencia[];
};

export const atualizarFrequencia = async (id: string, dados: Partial<Frequencia>): Promise<void> => {
  const docRef = doc(db, COLLECTION, id);
  await updateDoc(docRef, dados);
};

export const excluirFrequencia = async (id: string): Promise<void> => {
  const docRef = doc(db, COLLECTION, id);
  await deleteDoc(docRef);
};

export const ouvirFrequenciasPorDataTurma = (
  data: string,
  turmaId: string,
  callback: (frequencias: Frequencia[]) => void
): Unsubscribe => {
  const q = query(
    collection(db, COLLECTION),
    where('data', '==', data),
    where('turmaId', '==', turmaId)
  );
  return onSnapshot(q, (snapshot) => {
    const frequencias = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })) as Frequencia[];
    callback(frequencias);
  });
};