import { useState, useEffect } from 'react';
import {
  Table,
  Button,
  Space,
  Modal,
  Form,
  Input,
  Select,
  message,
  Popconfirm,
  Spin,
  Alert,
  Tag,
  Row,
  Col,
  Card,
  Grid,
} from 'antd';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  EyeOutlined,
  UserAddOutlined,
  UserDeleteOutlined,
} from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import type { Turma, Aluno } from '../types';
import {
  criarTurma,
  atualizarTurma,
  excluirTurma,
  ouvirTurmas,
} from '../services/turmasService';
import {
  listarAlunosPorTurma,
  listarAlunosDisponiveis,
  atualizarAluno,
} from '../services/alunosService';

const { Option } = Select;
const { useBreakpoint } = Grid;

// ============================================================
// COMPONENTE PARA CÉLULA "MATRICULADOS" (com hooks válidos)
// ============================================================
const MatriculadosCell = ({ turmaId, limiteVagas }: { turmaId: string; limiteVagas: number }) => {
  const [count, setCount] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const carregarContagem = async () => {
      try {
        const alunos = await listarAlunosPorTurma(turmaId);
        setCount(alunos.length);
      } catch {
        setCount(0);
      } finally {
        setLoading(false);
      }
    };
    carregarContagem();
  }, [turmaId]);

  if (loading) return <Spin size="small" />;
  return (
    <Tag color={count >= limiteVagas ? 'red' : 'green'}>
      {count} / {limiteVagas}
    </Tag>
  );
};

// ============================================================
// COMPONENTE PRINCIPAL
// ============================================================
export const Turmas = () => {
  const screens = useBreakpoint();
  const [turmas, setTurmas] = useState<Turma[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editingTurma, setEditingTurma] = useState<Turma | null>(null);
  const [form] = Form.useForm();
  const [editForm] = Form.useForm();
  const [submitting, setSubmitting] = useState(false);

  // Estados para o modal de visualização de alunos
  const [alunosModalOpen, setAlunosModalOpen] = useState(false);
  const [alunosDaTurma, setAlunosDaTurma] = useState<Aluno[]>([]);
  const [turmaSelecionada, setTurmaSelecionada] = useState<Turma | null>(null);
  const [carregandoAlunos, setCarregandoAlunos] = useState(false);

  // Estados para o modal de gerenciamento
  const [gerenciarModalOpen, setGerenciarModalOpen] = useState(false);
  const [turmaGerenciar, setTurmaGerenciar] = useState<Turma | null>(null);
  const [alunosNaTurma, setAlunosNaTurma] = useState<Aluno[]>([]);
  const [alunosDisponiveis, setAlunosDisponiveis] = useState<Aluno[]>([]);
  const [carregandoGerenciar, setCarregandoGerenciar] = useState(false);
  const [searchDisponiveis, setSearchDisponiveis] = useState('');

  // Escutar turmas em tempo real
  useEffect(() => {
    setLoading(true);
    setError(null);
    const unsubscribe = ouvirTurmas((data) => {
      try {
        setTurmas(data);
      } catch {
        setError('Erro ao carregar turmas.');
      } finally {
        setLoading(false);
      }
    });
    return () => unsubscribe();
  }, []);

  const handleOpenModal = () => {
    form.resetFields();
    setModalOpen(true);
  };

  const handleEdit = (record: Turma) => {
    setEditingTurma(record);
    editForm.setFieldsValue({
      ...record,
      dias: record.dias.join(', '),
    });
    setEditModalOpen(true);
  };

  const handleSubmit = async (values: any) => {
    try {
      setSubmitting(true);
      const dados = {
        modalidade: values.modalidade,
        turma: values.turma,
        professor: values.professor,
        dias: values.dias.split(',').map((d: string) => d.trim()),
        horario: values.horario,
        limiteVagas: Number(values.limiteVagas),
      };
      await criarTurma(dados);
      message.success('Turma criada com sucesso!');
      setModalOpen(false);
    } catch (error: any) {
      message.error('Erro ao criar turma: ' + error.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleEditSubmit = async (values: any) => {
    try {
      setSubmitting(true);
      const dados = {
        modalidade: values.modalidade,
        turma: values.turma,
        professor: values.professor,
        dias: values.dias.split(',').map((d: string) => d.trim()),
        horario: values.horario,
        limiteVagas: Number(values.limiteVagas),
      };
      await atualizarTurma(editingTurma!.id!, dados);
      message.success('Turma atualizada!');
      setEditModalOpen(false);
    } catch (error: any) {
      message.error('Erro ao atualizar turma: ' + error.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const alunos = await listarAlunosPorTurma(id);
      if (alunos.length > 0) {
        message.warning('Não é possível excluir uma turma com alunos vinculados.');
        return;
      }
      await excluirTurma(id);
      message.success('Turma excluída!');
    } catch (error: any) {
      message.error('Erro ao excluir turma: ' + error.message);
    }
  };

  const handleVerAlunos = async (turma: Turma) => {
    try {
      setCarregandoAlunos(true);
      setTurmaSelecionada(turma);
      const alunos = await listarAlunosPorTurma(turma.id!);
      setAlunosDaTurma(alunos);
      setAlunosModalOpen(true);
    } catch (error: any) {
      message.error('Erro ao carregar alunos da turma: ' + error.message);
    } finally {
      setCarregandoAlunos(false);
    }
  };

  const handleGerenciar = async (turma: Turma) => {
    try {
      setCarregandoGerenciar(true);
      setTurmaGerenciar(turma);
      setSearchDisponiveis('');
      const [naTurma, disponiveis] = await Promise.all([
        listarAlunosPorTurma(turma.id!),
        listarAlunosDisponiveis(turma.id!),
      ]);
      setAlunosNaTurma(naTurma);
      setAlunosDisponiveis(disponiveis);
      setGerenciarModalOpen(true);
    } catch (error) {
      console.error('Erro detalhado no gerenciamento:', error);
      message.error('Erro ao carregar dados para gerenciamento.');
    } finally {
      setCarregandoGerenciar(false);
    }
  };

  const handleAdicionarAluno = async (alunoId: string) => {
    try {
      const aluno = alunosDisponiveis.find((a) => a.id === alunoId);
      if (!aluno) return;

      const turmasAtuais = aluno.turmas || [];
      if (turmasAtuais.includes(turmaGerenciar!.id!)) {
        message.info('Aluno já está nesta turma.');
        return;
      }

      await atualizarAluno(alunoId, {
        turmas: [...turmasAtuais, turmaGerenciar!.id!],
      });

      const [naTurma, disponiveis] = await Promise.all([
        listarAlunosPorTurma(turmaGerenciar!.id!),
        listarAlunosDisponiveis(turmaGerenciar!.id!),
      ]);
      setAlunosNaTurma(naTurma);
      setAlunosDisponiveis(disponiveis);
      message.success('Aluno adicionado à turma!');
    } catch (error) {
      message.error('Erro ao adicionar aluno.');
    }
  };

  const handleRemoverAluno = async (alunoId: string) => {
    try {
      const aluno = alunosNaTurma.find((a) => a.id === alunoId);
      if (!aluno) return;

      const turmasAtuais = aluno.turmas || [];
      const novasTurmas = turmasAtuais.filter((id) => id !== turmaGerenciar!.id!);

      await atualizarAluno(alunoId, {
        turmas: novasTurmas,
      });

      const [naTurma, disponiveis] = await Promise.all([
        listarAlunosPorTurma(turmaGerenciar!.id!),
        listarAlunosDisponiveis(turmaGerenciar!.id!),
      ]);
      setAlunosNaTurma(naTurma);
      setAlunosDisponiveis(disponiveis);
      message.success('Aluno removido da turma!');
    } catch (error) {
      message.error('Erro ao remover aluno.');
    }
  };

  const columns: ColumnsType<Turma> = [
    {
      title: 'Modalidade',
      dataIndex: 'modalidade',
      key: 'modalidade',
      render: (val) => (
        <Tag color={val === 'jiu-jitsu' ? 'red' : val === 'mma' ? 'blue' : val === 'boxe' ? 'orange' : 'green'}>
          {val.toUpperCase()}
        </Tag>
      ),
    },
    {
      title: 'Turma',
      dataIndex: 'turma',
      key: 'turma',
      render: (val) => val.toUpperCase(),
      // sempre visível
    },
    {
      title: 'Professor',
      dataIndex: 'professor',
      key: 'professor',
    },
    {
      title: 'Dias',
      dataIndex: 'dias',
      key: 'dias',
      render: (dias: string[]) => dias.join(', '),
      responsive: ['md', 'lg'] as const, // oculta apenas em telas < 768px
    },
    {
      title: 'Horário',
      dataIndex: 'horario',
      key: 'horario',
      responsive: ['sm', 'md', 'lg'] as const, // visível a partir de 576px
    },
    {
      title: 'Limite',
      dataIndex: 'limiteVagas',
      key: 'limiteVagas',
      responsive: ['md', 'lg'] as const,
    },
    {
      title: 'Matriculados',
      key: 'matriculados',
      render: (_, record) => (
        <MatriculadosCell turmaId={record.id!} limiteVagas={record.limiteVagas} />
      ),
    },
    {
      title: 'Ações',
      key: 'actions',
      width: screens.xs ? 160 : 200,
      render: (_, record) => (
        <Space size="middle" style={{ display: 'flex', flexWrap: screens.xs ? 'wrap' : 'nowrap' }}>
          <Button
            icon={<EyeOutlined />}
            size="small"
            onClick={() => handleVerAlunos(record)}
            title="Ver alunos"
            style={{ padding: '0 4px' }}
          />
          <Button
            icon={<UserAddOutlined />}
            size="small"
            onClick={() => handleGerenciar(record)}
            title="Gerenciar alunos"
            style={{ padding: '0 4px' }}
          />
          <Button
            icon={<EditOutlined />}
            size="small"
            onClick={() => handleEdit(record)}
            title="Editar"
            style={{ padding: '0 4px' }}
          />
          <Popconfirm title="Excluir esta turma?" onConfirm={() => handleDelete(record.id!)}>
            <Button
              icon={<DeleteOutlined />}
              size="small"
              danger
              style={{ padding: '0 4px' }}
            />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', padding: '40px 0' }}>
        <Spin description="Carregando turmas..." />
      </div>
    );
  }

  if (error) {
    return <Alert message={error} type="error" showIcon />;
  }

  return (
    <div>
      <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'flex-end' }}>
        <Button type="primary" icon={<PlusOutlined />} onClick={handleOpenModal}>
          Nova Turma
        </Button>
      </div>

      <Table
        columns={columns}
        dataSource={turmas}
        rowKey="id"
        pagination={{
          pageSize: 10,
          responsive: true,
          showSizeChanger: false,
          size: 'small',
        }}
        scroll={{ x: 'max-content' }}
        size="small"
        locale={{ emptyText: 'Nenhuma turma cadastrada.' }}
      />

      {/* MODAL DE CRIAÇÃO */}
      <Modal
        title="Nova Turma"
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        footer={null}
        confirmLoading={submitting}
        width="90%"
        style={{ maxWidth: 500 }}
      >
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Form.Item name="modalidade" label="Modalidade" rules={[{ required: true }]}>
            <Select>
              <Option value="jiu-jitsu">Jiu‑Jitsu</Option>
              <Option value="mma">MMA</Option>
              <Option value="boxe">Boxe</Option>
              <Option value="muay-thai">Muay Thai</Option>
            </Select>
          </Form.Item>
          <Form.Item name="turma" label="Turma" rules={[{ required: true }]}>
            <Select>
              <Option value="iniciante">Iniciante</Option>
              <Option value="avancado">Avançado</Option>
              <Option value="infantil">Infantil</Option>
            </Select>
          </Form.Item>
          <Form.Item name="professor" label="Professor" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="dias" label="Dias (separe por vírgula)" rules={[{ required: true }]}>
            <Input placeholder="Ex: segunda, quarta" />
          </Form.Item>
          <Form.Item name="horario" label="Horário" rules={[{ required: true }]}>
            <Input placeholder="Ex: 19:00" />
          </Form.Item>
          <Form.Item name="limiteVagas" label="Limite de Vagas" rules={[{ required: true }]}>
            <Input type="number" min={1} />
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit" block loading={submitting}>
              Salvar
            </Button>
          </Form.Item>
        </Form>
      </Modal>

      {/* MODAL DE EDIÇÃO */}
      <Modal
        title="Editar Turma"
        open={editModalOpen}
        onCancel={() => setEditModalOpen(false)}
        footer={null}
        confirmLoading={submitting}
        width="90%"
        style={{ maxWidth: 500 }}
      >
        <Form form={editForm} layout="vertical" onFinish={handleEditSubmit}>
          <Form.Item name="modalidade" label="Modalidade" rules={[{ required: true }]}>
            <Select>
              <Option value="jiu-jitsu">Jiu‑Jitsu</Option>
              <Option value="mma">MMA</Option>
              <Option value="boxe">Boxe</Option>
              <Option value="muay-thai">Muay Thai</Option>
            </Select>
          </Form.Item>
          <Form.Item name="turma" label="Turma" rules={[{ required: true }]}>
            <Select>
              <Option value="iniciante">Iniciante</Option>
              <Option value="avancado">Avançado</Option>
              <Option value="infantil">Infantil</Option>
            </Select>
          </Form.Item>
          <Form.Item name="professor" label="Professor" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="dias" label="Dias (separe por vírgula)" rules={[{ required: true }]}>
            <Input placeholder="Ex: segunda, quarta" />
          </Form.Item>
          <Form.Item name="horario" label="Horário" rules={[{ required: true }]}>
            <Input placeholder="Ex: 19:00" />
          </Form.Item>
          <Form.Item name="limiteVagas" label="Limite de Vagas" rules={[{ required: true }]}>
            <Input type="number" min={1} />
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit" block loading={submitting}>
              Atualizar
            </Button>
          </Form.Item>
        </Form>
      </Modal>

      {/* MODAL DE VISUALIZAÇÃO DE ALUNOS */}
      <Modal
        title={`Alunos da Turma: ${turmaSelecionada?.modalidade} ${turmaSelecionada?.turma}`}
        open={alunosModalOpen}
        onCancel={() => setAlunosModalOpen(false)}
        footer={null}
        width="90%"
        style={{ maxWidth: 700 }}
      >
        {carregandoAlunos ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '20px 0' }}>
            <Spin description="Carregando alunos..." />
          </div>
        ) : alunosDaTurma.length === 0 ? (
          <Alert message="Nenhum aluno matriculado nesta turma." type="info" showIcon />
        ) : (
          <Table
            dataSource={alunosDaTurma}
            rowKey="id"
            columns={[
              { title: 'Nome', dataIndex: 'nome' },
              { title: 'Telefone', dataIndex: 'telefone', responsive: ['sm', 'md', 'lg'] as const },
              {
                title: 'Modalidade',
                dataIndex: 'modalidade',
                render: (val) => (
                  <Tag color={val === 'jiu-jitsu' ? 'red' : val === 'mma' ? 'blue' : val === 'boxe' ? 'orange' : 'green'}>
                    {val.toUpperCase()}
                  </Tag>
                ),
                responsive: ['sm', 'md', 'lg'] as const,
              },
              {
                title: 'Status',
                dataIndex: 'status',
                render: (val) => (
                  <Tag color={val === 'ativo' ? 'green' : 'red'}>
                    {val.toUpperCase()}
                  </Tag>
                ),
                responsive: ['sm', 'md', 'lg'] as const,
              },
            ]}
            pagination={false}
            size="small"
            scroll={{ x: 'max-content' }}
          />
        )}
      </Modal>

      {/* MODAL DE GERENCIAMENTO DE ALUNOS */}
      <Modal
        open={gerenciarModalOpen}
        onCancel={() => {
          setGerenciarModalOpen(false);
          setSearchDisponiveis('');
        }}
        footer={null}
        width="95%"
        style={{ maxWidth: 900 }}
        title={
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 8, paddingRight: 40 }}>
            <span style={{ fontSize: 16, fontWeight: 600 }}>
              Gerenciar Alunos - {turmaGerenciar?.modalidade} {turmaGerenciar?.turma}
            </span>
            <Input.Search
              placeholder="Buscar por nome..."
              value={searchDisponiveis}
              onChange={(e) => setSearchDisponiveis(e.target.value)}
              style={{ width: screens.xs ? '100%' : 250, minWidth: 120 }}
              allowClear
            />
          </div>
        }
      >
        {carregandoGerenciar ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '40px 0' }}>
            <Spin description="Carregando dados..." />
          </div>
        ) : (
          <Row gutter={[16, 16]}>
            <Col xs={24} md={12}>
              <Card
                title={`Alunos na Turma (${alunosNaTurma.length})`}
                size="small"
                style={{ height: 350, overflow: 'auto' }}
              >
                {alunosNaTurma
                  .filter((aluno) => {
                    const term = searchDisponiveis.toLowerCase();
                    return aluno.nome.toLowerCase().includes(term);
                  })
                  .map((aluno) => (
                    <div
                      key={aluno.id}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: '6px 0',
                        borderBottom: '1px solid #2a2a2a',
                      }}
                    >
                      <span>{aluno.nome}</span>
                      <Button
                        size="small"
                        danger
                        icon={<UserDeleteOutlined />}
                        onClick={() => handleRemoverAluno(aluno.id!)}
                      >
                        Remover
                      </Button>
                    </div>
                  ))}
                {alunosNaTurma.filter((a) => {
                  const term = searchDisponiveis.toLowerCase();
                  return a.nome.toLowerCase().includes(term);
                }).length === 0 && (
                  <div style={{ color: '#b0b0b0', textAlign: 'center', padding: '8px 0' }}>
                    {searchDisponiveis ? 'Nenhum aluno encontrado.' : 'Nenhum aluno na turma.'}
                  </div>
                )}
              </Card>
            </Col>
            <Col xs={24} md={12}>
              <Card
                title={`Alunos Disponíveis (${alunosDisponiveis.length})`}
                size="small"
                style={{ height: 350, overflow: 'auto' }}
              >
                {alunosDisponiveis
                  .filter((aluno) => {
                    const term = searchDisponiveis.toLowerCase();
                    return aluno.nome.toLowerCase().includes(term);
                  })
                  .map((aluno) => (
                    <div
                      key={aluno.id}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: '6px 0',
                        borderBottom: '1px solid #2a2a2a',
                      }}
                    >
                      <span>{aluno.nome}</span>
                      <Button
                        size="small"
                        type="primary"
                        icon={<UserAddOutlined />}
                        onClick={() => handleAdicionarAluno(aluno.id!)}
                      >
                        Adicionar
                      </Button>
                    </div>
                  ))}
                {alunosDisponiveis.filter((a) => {
                  const term = searchDisponiveis.toLowerCase();
                  return a.nome.toLowerCase().includes(term);
                }).length === 0 && (
                  <div style={{ color: '#b0b0b0', textAlign: 'center', padding: '8px 0' }}>
                    {searchDisponiveis ? 'Nenhum aluno encontrado.' : 'Nenhum aluno disponível.'}
                  </div>
                )}
              </Card>
            </Col>
          </Row>
        )}
      </Modal>
    </div>
  );
};