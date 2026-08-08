import {
  collection,
  query,
  where,
  getDocs,
} from 'firebase/firestore';
import { db } from '../api/firebase';

export const getDashboardMetrics = async () => {
  try {
    // 1. Total de alunos ativos
    const alunosQuery = query(collection(db, 'alunos'), where('status', '==', 'ativo'));
    const alunosSnapshot = await getDocs(alunosQuery);
    const totalAlunos = alunosSnapshot.size;

    // 2. Faturamento do mês atual (mensalidades pagas no mês corrente)
    const mesAtual = new Date().toISOString().slice(0, 7); // YYYY-MM
    const mensalidadesQuery = query(
      collection(db, 'mensalidades'),
      where('mesReferencia', '==', mesAtual),
      where('pago', '==', true)
    );
    const mensalidadesSnapshot = await getDocs(mensalidadesQuery);
    let faturamentoMes = 0;
    mensalidadesSnapshot.forEach((doc) => {
      faturamentoMes += doc.data().valor || 0;
    });

    // 3. Inadimplentes (mensalidades não pagas no mês atual)
    const inadimplentesQuery = query(
      collection(db, 'mensalidades'),
      where('mesReferencia', '==', mesAtual),
      where('pago', '==', false)
    );
    const inadimplentesSnapshot = await getDocs(inadimplentesQuery);
    const inadimplentes = inadimplentesSnapshot.size;

    // 4. Distribuição por modalidade (alunos ativos)
    const modalidades = ['jiu-jitsu', 'mma', 'boxe', 'muay-thai'];
    const modalidadesCount = await Promise.all(
      modalidades.map(async (mod) => {
        const q = query(
          collection(db, 'alunos'),
          where('status', '==', 'ativo'),
          where('modalidade', '==', mod)
        );
        const snap = await getDocs(q);
        return { name: mod, value: snap.size };
      })
    );

    // 5. Últimas atividades (mock fixo por enquanto – depois podemos buscar de um log)
    const ultimasAtividades = [
      '✅ Carlos Silva pagou mensalidade (MMA)',
      '➕ Novo aluno: Mariana Souza (Jiu‑Jitsu Infantil)',
      '📊 Frequência de hoje registrada para turma Avançado',
    ];

    return {
      totalAlunos,
      faturamentoMes,
      inadimplentes,
      frequenciaHoje: 87, // mock fixo – depois podemos calcular de verdade
      modalidadesCount,
      ultimasAtividades,
    };
  } catch (error) {
    console.error('Erro ao buscar métricas do dashboard:', error);
    throw error;
  }
};