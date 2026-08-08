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
import type { Despesa } from '../types';

const COLLECTION = 'despesas';

export const criarDespesa = async (dados: Omit<Despesa, 'id' | 'createdAt'>): Promise<string> => {
  const docRef = await addDoc(collection(db, COLLECTION), {
    ...dados,
    createdAt: new Date().toISOString(),
  });
  return docRef.id;
};

export const listarDespesas = async (): Promise<Despesa[]> => {
  const q = query(collection(db, COLLECTION), orderBy('data', 'desc'));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })) as Despesa[];
};

export const listarDespesasComFiltros = async (
  filtros: {
    categoria?: string;
    dataInicio?: string;
    dataFim?: string;
  }
): Promise<Despesa[]> => {
  const ref = collection(db, COLLECTION);
  const conditions = [];
  if (filtros.categoria) conditions.push(where('categoria', '==', filtros.categoria));
  if (filtros.dataInicio) conditions.push(where('data', '>=', filtros.dataInicio));
  if (filtros.dataFim) conditions.push(where('data', '<=', filtros.dataFim));

  const q = query(ref, ...conditions, orderBy('data', 'desc'));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })) as Despesa[];
};

export const atualizarDespesa = async (id: string, dados: Partial<Omit<Despesa, 'id' | 'createdAt'>>): Promise<void> => {
  const docRef = doc(db, COLLECTION, id);
  await updateDoc(docRef, dados);
};

export const excluirDespesa = async (id: string): Promise<void> => {
  const docRef = doc(db, COLLECTION, id);
  await deleteDoc(docRef);
};

export const ouvirDespesas = (callback: (despesas: Despesa[]) => void): Unsubscribe => {
  const q = query(collection(db, COLLECTION), orderBy('data', 'desc'));
  return onSnapshot(q, (snapshot) => {
    const despesas = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })) as Despesa[];
    callback(despesas);
  });
};