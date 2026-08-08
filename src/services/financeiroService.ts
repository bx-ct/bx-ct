import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../api/firebase';

// Tipos exportados para uso no componente
export type ResumoMensal = {
  mes: string;
  receitas: number;
  despesas: number;
  lucro: number;
};

export type ReceitaPorModalidade = {
  name: string;
  value: number;
};

export type Inadimplente = {
  alunoNome: string;
  valor: number;
  vencimento: string;
};

// Função auxiliar para construir filtros
const buildFiltros = (modalidade?: string, status?: string) => {
  const filtros = [];
  if (modalidade) {
    filtros.push(where('modalidade', '==', modalidade));
  }
  if (status === 'pagos') {
    filtros.push(where('pago', '==', true));
  } else if (status === 'nao-pagos') {
    filtros.push(where('pago', '==', false));
  }
  return filtros;
};

export const getResumoMensal = async (
  mes: string,
  modalidade?: string,
  status?: string
): Promise<ResumoMensal> => {
  const filtros = buildFiltros(modalidade, status);
  const mensalidadesQuery = query(
    collection(db, 'mensalidades'),
    where('mesReferencia', '==', mes),
    ...filtros
  );
  const mensalidadesSnap = await getDocs(mensalidadesQuery);
  const receitas = mensalidadesSnap.docs.reduce((acc, doc) => acc + (doc.data().valor || 0), 0);

  // Despesas não são filtradas por modalidade/status (apenas por mês)
  const inicioMes = `${mes}-01`;
  const fimMes = `${mes}-31`;
  const despesasQuery = query(
    collection(db, 'despesas'),
    where('data', '>=', inicioMes),
    where('data', '<=', fimMes)
  );
  const despesasSnap = await getDocs(despesasQuery);
  const despesas = despesasSnap.docs.reduce((acc, doc) => acc + (doc.data().valor || 0), 0);

  return { mes, receitas, despesas, lucro: receitas - despesas };
};

export const getHistoricoMensal = async (
  quantidadeMeses: number = 6,
  modalidade?: string,
  status?: string
): Promise<ResumoMensal[]> => {
  const meses = [];
  const hoje = new Date();
  for (let i = 0; i < quantidadeMeses; i++) {
    const d = new Date(hoje.getFullYear(), hoje.getMonth() - i, 1);
    meses.push(d.toISOString().slice(0, 7));
  }
  const historico = await Promise.all(
    meses.map((mes) => getResumoMensal(mes, modalidade, status))
  );
  return historico;
};

export const getReceitasPorModalidade = async (
  mes: string,
  modalidade?: string,
  status?: string
): Promise<ReceitaPorModalidade[]> => {
  const filtros = buildFiltros(modalidade, status);
  const mensalidadesQuery = query(
    collection(db, 'mensalidades'),
    where('mesReferencia', '==', mes),
    ...filtros
  );
  const snap = await getDocs(mensalidadesQuery);
  const modalidades: Record<string, number> = {};
  snap.docs.forEach((doc) => {
    const data = doc.data();
    const mod = data.modalidade || 'outras';
    modalidades[mod] = (modalidades[mod] || 0) + (data.valor || 0);
  });
  return Object.entries(modalidades).map(([name, value]) => ({ name, value }));
};

// REMOVIDO O PARÂMETRO 'status' NÃO UTILIZADO
export const getInadimplentes = async (
  mes: string,
  modalidade?: string
): Promise<Inadimplente[]> => {
  // Força status = 'nao-pagos' para inadimplentes
  const filtros = buildFiltros(modalidade, 'nao-pagos');
  const mensalidadesQuery = query(
    collection(db, 'mensalidades'),
    where('mesReferencia', '==', mes),
    ...filtros
  );
  const snap = await getDocs(mensalidadesQuery);
  const alunos = snap.docs.map((doc) => ({
    alunoNome: doc.data().alunoNome || 'N/A',
    valor: doc.data().valor || 0,
    vencimento: doc.data().vencimento,
  }));
  return alunos;
};