export interface Aluno {
  id?: string;
  nome: string;
  telefone: string;
  modalidade: 'jiu-jitsu' | 'mma' | 'boxe' | 'muay-thai';
  turmas: string[];
  horario: string;
  dataMatricula: string;
  plano: 'mensal' | 'trimestral' | 'semestral';
  valor: number;
  vencimento: number;
  status: 'ativo' | 'inativo' | 'suspenso';
  createdAt?: string;
  updatedAt?: string;
}

export interface Mensalidade {
  id?: string;
  alunoId: string;
  alunoNome: string;
  modalidade: string;
  valor: number;
  vencimento: string;
  pago: boolean;
  dataPagamento?: string | null;
  formaPagamento?: 'dinheiro' | 'cartao' | 'pix' | 'boleto';
  observacao?: string;
  mesReferencia: string;
  createdAt?: string;
}

export interface Turma {
  id?: string;
  modalidade: string;
  turma: string;
  professor: string;
  dias: string[];
  horario: string;
  limiteVagas: number;
}

export interface Frequencia {
  id?: string;
  data: string;
  alunoId: string;
  turmaId: string;
  nome: string;
  modalidade?: string;
  presenca: boolean;
  createdAt?: string;
}

export interface Despesa {
  id?: string;
  data: string;
  descricao: string;
  categoria: 'aluguel' | 'agua' | 'luz' | 'internet' | 'material' | 'professor' | 'outros';
  valor: number;
  createdAt?: string;
}

export interface FinanceiroResumo {
  mes: string;
  receitas: number;
  despesas: number;
  lucro: number;
}