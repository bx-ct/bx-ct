const admin = require('firebase-admin');
const fs = require('fs');
const path = require('path');

// Carrega a chave da conta de serviço
const serviceAccount = JSON.parse(
  fs.readFileSync(path.resolve(__dirname, '../serviceAccountKey.json'), 'utf8')
);

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
});

const db = admin.firestore();

const alunosData = [
  {
    nome: 'João Pereira',
    telefone: '(71) 99999-1111',
    modalidade: 'jiu-jitsu',
    turma: 'avancado',
    horario: '19:00',
    dataMatricula: '2026-01-10',
    plano: 'mensal',
    valor: 250,
    vencimento: 10,
    status: 'ativo',
    createdAt: admin.firestore.FieldValue.serverTimestamp(),
    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
  },
  {
    nome: 'Ana Clara',
    telefone: '(71) 98888-2222',
    modalidade: 'mma',
    turma: 'iniciante',
    horario: '20:00',
    dataMatricula: '2026-02-05',
    plano: 'trimestral',
    valor: 700,
    vencimento: 15,
    status: 'ativo',
    createdAt: admin.firestore.FieldValue.serverTimestamp(),
    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
  },
  {
    nome: 'Lucas Mendes',
    telefone: '(71) 97777-3333',
    modalidade: 'boxe',
    turma: 'infantil',
    horario: '17:00',
    dataMatricula: '2026-02-20',
    plano: 'mensal',
    valor: 200,
    vencimento: 20,
    status: 'inativo',
    createdAt: admin.firestore.FieldValue.serverTimestamp(),
    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
  },
  {
    nome: 'Mariana Souza',
    telefone: '(71) 96666-4444',
    modalidade: 'jiu-jitsu',
    turma: 'infantil',
    horario: '17:30',
    dataMatricula: '2026-03-01',
    plano: 'mensal',
    valor: 200,
    vencimento: 5,
    status: 'ativo',
    createdAt: admin.firestore.FieldValue.serverTimestamp(),
    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
  },
];

const turmasData = [
  {
    modalidade: 'jiu-jitsu',
    turma: 'avancado',
    professor: 'Carlos Silva',
    dias: ['segunda', 'quarta'],
    horario: '19:00',
    limiteVagas: 20,
    matriculados: 18,
  },
  {
    modalidade: 'mma',
    turma: 'iniciante',
    professor: 'Fernanda Lima',
    dias: ['terça', 'quinta'],
    horario: '20:00',
    limiteVagas: 15,
    matriculados: 12,
  },
  {
    modalidade: 'boxe',
    turma: 'infantil',
    professor: 'Marcos Rocha',
    dias: ['segunda', 'quarta'],
    horario: '17:00',
    limiteVagas: 12,
    matriculados: 10,
  },
  {
    modalidade: 'muay-thai',
    turma: 'avancado',
    professor: 'André Souza',
    dias: ['sexta'],
    horario: '19:30',
    limiteVagas: 10,
    matriculados: 8,
  },
];

async function seed() {
  try {
    console.log('🌱 Iniciando seed...');

    // 1. Inserir alunos e guardar IDs
    const alunoRefs = await Promise.all(
      alunosData.map(async (aluno) => {
        const ref = await db.collection('alunos').add(aluno);
        return { id: ref.id, ...aluno };
      })
    );

    // 2. Inserir turmas
    await Promise.all(
      turmasData.map(async (turma) => {
        await db.collection('turmas').add(turma);
      })
    );

    // 3. Inserir mensalidades (com base nos alunos)
    const hoje = new Date();
    const mesAtual = hoje.toISOString().slice(0, 7);
    for (const aluno of alunoRefs) {
      if (aluno.status === 'ativo') {
        const pago = Math.random() > 0.3;
        await db.collection('mensalidades').add({
          alunoId: aluno.id,
          alunoNome: aluno.nome,
          modalidade: aluno.modalidade,
          valor: aluno.valor,
          vencimento: new Date(hoje.getFullYear(), hoje.getMonth(), aluno.vencimento).toISOString(),
          pago,
          dataPagamento: pago ? new Date().toISOString() : null,
          formaPagamento: pago ? 'pix' : null,
          mesReferencia: mesAtual,
          createdAt: admin.firestore.FieldValue.serverTimestamp(),
        });
      }
    }

    // 4. Inserir despesas
    const despesasData = [
      { descricao: 'Aluguel do espaço', categoria: 'aluguel', valor: 3000 },
      { descricao: 'Compra de luvas e protetores', categoria: 'material', valor: 800 },
      { descricao: 'Pagamento Professor MMA', categoria: 'professor', valor: 1200 },
    ];
    await Promise.all(
      despesasData.map(async (d) => {
        await db.collection('despesas').add({
          ...d,
          data: new Date().toISOString(),
          createdAt: admin.firestore.FieldValue.serverTimestamp(),
        });
      })
    );

    console.log('✅ Seed concluído com sucesso!');
  } catch (error) {
    console.error('❌ Erro no seed:', error);
  }
}

seed();