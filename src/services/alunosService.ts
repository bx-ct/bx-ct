import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  getDocs,
  getDoc,
  query,
  orderBy,
  where,
  onSnapshot,
} from 'firebase/firestore';
import type { Unsubscribe } from 'firebase/firestore';
import { db } from '../api/firebase';
import type { Aluno } from '../types';

const COLLECTION = 'alunos';

// Criação
export const criarAluno = async (dados: Omit<Aluno, 'id' | 'createdAt' | 'updatedAt'>): Promise<string> => {
  const now = new Date().toISOString();
  const docRef = await addDoc(collection(db, COLLECTION), {
    ...dados,
    createdAt: now,
    updatedAt: now,
  });
  return docRef.id;
};

// Listagem geral
export const listarAlunos = async (): Promise<Aluno[]> => {
  const q = query(collection(db, COLLECTION), orderBy('nome', 'asc'));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  })) as Aluno[];
};

// Listagem com filtros (modalidade, turma, status)
// O filtro 'turma' agora aceita o ID da turma (string) e usa array-contains
export const listarAlunosComFiltros = async (
  filtros: Partial<Pick<Aluno, 'modalidade' | 'status'> & { turma?: string }>
): Promise<Aluno[]> => {
  const ref = collection(db, COLLECTION);
  const conditions = [];
  if (filtros.modalidade) conditions.push(where('modalidade', '==', filtros.modalidade));
  if (filtros.turma) conditions.push(where('turmas', 'array-contains', filtros.turma));
  if (filtros.status) conditions.push(where('status', '==', filtros.status));

  // Ordenação por nome (sempre)
  const q = query(ref, ...conditions, orderBy('nome', 'asc'));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  })) as Aluno[];
};

// Busca por ID
export const buscarAlunoPorId = async (id: string): Promise<Aluno | null> => {
  const docRef = doc(db, COLLECTION, id);
  const snapshot = await getDoc(docRef);
  if (!snapshot.exists()) return null;
  return { id: snapshot.id, ...snapshot.data() } as Aluno;
};

// Atualização
export const atualizarAluno = async (id: string, dados: Partial<Omit<Aluno, 'id' | 'createdAt' | 'updatedAt'>>): Promise<void> => {
  const docRef = doc(db, COLLECTION, id);
  await updateDoc(docRef, {
    ...dados,
    updatedAt: new Date().toISOString(),
  });
};

// Exclusão
export const excluirAluno = async (id: string): Promise<void> => {
  const docRef = doc(db, COLLECTION, id);
  await deleteDoc(docRef);
};

// Escuta em tempo real
export const ouvirAlunos = (callback: (alunos: Aluno[]) => void): Unsubscribe => {
  const q = query(collection(db, COLLECTION), orderBy('nome', 'asc'));
  return onSnapshot(q, (snapshot) => {
    const alunos = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as Aluno[];
    callback(alunos);
  });
};

// LISTAR ALUNOS POR TURMA (usando array-contains com o ID da turma)
export const listarAlunosPorTurma = async (turmaId: string): Promise<Aluno[]> => {
  const q = query(
    collection(db, COLLECTION),
    where('turmas', 'array-contains', turmaId),
    orderBy('nome', 'asc')
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  })) as Aluno[];
};

// LISTAR ALUNOS DISPONÍVEIS (que NÃO estão em uma determinada turma)
// Como o Firestore não suporta "not contains", buscamos todos e filtramos no front-end.
// Para uma lista pequena/média, é aceitável.
// NOVA VERSÃO DE listarAlunosDisponiveis
export const listarAlunosDisponiveis = async (turmaId: string): Promise<Aluno[]> => {
  const todos = await listarAlunos();
  // Garante que turmas seja um array e filtra
  return todos.filter((aluno) => !(aluno.turmas || []).includes(turmaId));
};