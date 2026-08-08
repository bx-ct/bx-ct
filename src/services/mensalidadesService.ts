import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  getDocs,
  query,
  orderBy,
  where,
  onSnapshot,
} from 'firebase/firestore';
import type { Unsubscribe } from 'firebase/firestore';
import { db } from '../api/firebase';
import type { Mensalidade } from '../types';

const COLLECTION = 'mensalidades';

export const criarMensalidade = async (dados: Omit<Mensalidade, 'id' | 'createdAt'>): Promise<string> => {
  // Remove undefined fields
  const data = Object.fromEntries(
    Object.entries(dados).filter(([_, value]) => value !== undefined)
  );
  const docRef = await addDoc(collection(db, COLLECTION), {
    ...data,
    createdAt: new Date().toISOString(),
  });
  return docRef.id;
};

export const listarMensalidades = async (): Promise<Mensalidade[]> => {
  const q = query(collection(db, COLLECTION), orderBy('vencimento', 'desc'));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })) as Mensalidade[];
};

export const listarMensalidadesPorMes = async (mesReferencia: string): Promise<Mensalidade[]> => {
  const q = query(
    collection(db, COLLECTION),
    where('mesReferencia', '==', mesReferencia),
    orderBy('vencimento', 'asc')
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })) as Mensalidade[];
};

export const listarMensalidadesPorAluno = async (alunoId: string): Promise<Mensalidade[]> => {
  const q = query(
    collection(db, COLLECTION),
    where('alunoId', '==', alunoId),
    orderBy('vencimento', 'desc')
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })) as Mensalidade[];
};

export const atualizarMensalidade = async (
  id: string,
  dados: Partial<Omit<Mensalidade, 'id' | 'createdAt'>>
): Promise<void> => {
  const docRef = doc(db, COLLECTION, id);
  // Remove undefined fields
  const data = Object.fromEntries(
    Object.entries(dados).filter(([_, value]) => value !== undefined)
  );
  await updateDoc(docRef, data);
};

export const excluirMensalidade = async (id: string): Promise<void> => {
  const docRef = doc(db, COLLECTION, id);
  await deleteDoc(docRef);
};

export const ouvirMensalidades = (callback: (mensalidades: Mensalidade[]) => void): Unsubscribe => {
  const q = query(collection(db, COLLECTION), orderBy('vencimento', 'desc'));
  return onSnapshot(q, (snapshot) => {
    const mensalidades = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as Mensalidade[];
    callback(mensalidades);
  });
};