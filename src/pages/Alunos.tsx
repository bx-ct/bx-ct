import { useState, useEffect } from 'react';
import {
  Table,
  Button,
  Input,
  Select,
  Space,
  Modal,
  Form,
  message,
  Popconfirm,
  Tag,
} from 'antd';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  SearchOutlined,
} from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import type { Aluno, Turma } from '../types';
import {
  criarAluno,
  atualizarAluno,
  excluirAluno,
  ouvirAlunos,
} from '../services/alunosService';
import { listarTurmas } from '../services/turmasService';

const { Option } = Select;

export const Alunos = () => {
  const [alunos, setAlunos] = useState<Aluno[]>([]);
  const [turmas, setTurmas] = useState<Turma[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingAluno, setEditingAluno] = useState<Aluno | null>(null);
  const [form] = Form.useForm();
  const [filtros, setFiltros] = useState<{
    modalidade?: string;
    turma?: string;
    status?: string;
    search?: string;
  }>({});

  // 🔥 CARREGAR TURMAS para o select
  useEffect(() => {
    const carregarTurmas = async () => {
      try {
        const data = await listarTurmas();
        setTurmas(data);
      } catch (error) {
        console.error('Erro ao carregar turmas:', error);
      }
    };
    carregarTurmas();
  }, []);

  // 🔥 LISTENING EM TEMPO REAL
  useEffect(() => {
    setLoading(true);
    const unsubscribe = ouvirAlunos((data) => {
      setAlunos(data);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // FILTROS (client-side)
  const alunosFiltrados = alunos.filter((aluno) => {
    let match = true;
    if (filtros.modalidade && aluno.modalidade !== filtros.modalidade) match = false;
    if (filtros.turma && !aluno.turmas?.includes(filtros.turma)) match = false;
    if (filtros.status && aluno.status !== filtros.status) match = false;
    if (filtros.search) {
      const searchLower = filtros.search.toLowerCase();
      if (!aluno.nome.toLowerCase().includes(searchLower)) match = false;
    }
    return match;
  });

  const handleOpenModal = (aluno?: Aluno) => {
    if (aluno) {
      setEditingAluno(aluno);
      form.setFieldsValue({
        ...aluno,
        turmas: aluno.turmas || [], // Garante que seja um array
      });
    } else {
      setEditingAluno(null);
      form.resetFields();
    }
    setModalOpen(true);
  };

  const handleSubmit = async (values: any) => {
    try {
      // Converte o valor para número
      const data = {
        ...values,
        valor: Number(values.valor),
        vencimento: Number(values.vencimento),
        turmas: values.turmas || [], // Array de IDs
      };
      if (editingAluno) {
        await atualizarAluno(editingAluno.id!, data);
        message.success('Aluno atualizado com sucesso!');
      } else {
        await criarAluno(data);
        message.success('Aluno cadastrado com sucesso!');
      }
      setModalOpen(false);
    } catch (error) {
      message.error('Erro ao salvar aluno.');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await excluirAluno(id);
      message.success('Aluno excluído com sucesso!');
    } catch (error) {
      message.error('Erro ao excluir aluno.');
    }
  };

  // Função para obter o nome da turma a partir do ID
  const getNomeTurma = (turmaId: string): string => {
    const turma = turmas.find((t) => t.id === turmaId);
    if (!turma) return turmaId;
    return `${turma.modalidade} ${turma.turma}`;
  };

  const columns: ColumnsType<Aluno> = [
    { title: 'Nº', dataIndex: 'id', key: 'id', width: 60, render: (_, __, index) => index + 1 },
    { title: 'Nome', dataIndex: 'nome', key: 'nome', sorter: (a, b) => a.nome.localeCompare(b.nome) },
    { title: 'Telefone', dataIndex: 'telefone', key: 'telefone' },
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
      title: 'Turmas',
      dataIndex: 'turmas',
      key: 'turmas',
      render: (turmas: string[]) => {
        if (!turmas || turmas.length === 0) return <span style={{ color: '#666' }}>Nenhuma</span>;
        return (
          <Space size="small" wrap>
            {turmas.map((id) => (
              <Tag key={id} color="blue">{getNomeTurma(id)}</Tag>
            ))}
          </Space>
        );
      },
    },
    { title: 'Horário', dataIndex: 'horario', key: 'horario' },
    { title: 'Data Matr.', dataIndex: 'dataMatricula', key: 'dataMatricula' },
    { title: 'Plano', dataIndex: 'plano', key: 'plano' },
    {
      title: 'Valor',
      dataIndex: 'valor',
      key: 'valor',
      render: (val) => (Number(val) || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }),
    },
    { title: 'Venc.', dataIndex: 'vencimento', key: 'vencimento', render: (val) => val || '-' },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (val) => (
        <Tag color={val === 'ativo' ? 'green' : val === 'inativo' ? 'red' : 'orange'}>
          {val.toUpperCase()}
        </Tag>
      ),
    },
    {
      title: 'Ações',
      key: 'actions',
      width: 120,
      render: (_, record) => (
        <Space size="middle">
          <Button type="primary" size="small" icon={<EditOutlined />} onClick={() => handleOpenModal(record)} />
          <Popconfirm title="Excluir aluno?" onConfirm={() => handleDelete(record.id!)}>
            <Button type="primary" danger size="small" icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <Space wrap>
          <Input
            placeholder="Buscar por nome..."
            prefix={<SearchOutlined />}
            value={filtros.search}
            onChange={(e) => setFiltros({ ...filtros, search: e.target.value })}
            style={{ width: 200 }}
          />
          <Select
            placeholder="Modalidade"
            allowClear
            style={{ width: 150 }}
            onChange={(value) => setFiltros({ ...filtros, modalidade: value })}
          >
            <Option value="jiu-jitsu">Jiu‑Jitsu</Option>
            <Option value="mma">MMA</Option>
            <Option value="boxe">Boxe</Option>
            <Option value="muay-thai">Muay Thai</Option>
          </Select>
          <Select
            placeholder="Turma"
            allowClear
            style={{ width: 180 }}
            onChange={(value) => setFiltros({ ...filtros, turma: value })}
          >
            {turmas.map((turma) => (
              <Option key={turma.id} value={turma.id!}>
                {turma.modalidade} {turma.turma}
              </Option>
            ))}
          </Select>
          <Select
            placeholder="Status"
            allowClear
            style={{ width: 150 }}
            onChange={(value) => setFiltros({ ...filtros, status: value })}
          >
            <Option value="ativo">Ativo</Option>
            <Option value="inativo">Inativo</Option>
            <Option value="suspenso">Suspenso</Option>
          </Select>
        </Space>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => handleOpenModal()}>
          Novo Aluno
        </Button>
      </div>

      <Table
        columns={columns}
        dataSource={alunosFiltrados}
        rowKey="id"
        loading={loading}
        scroll={{ x: 1300 }}
        pagination={{ pageSize: 10 }}
      />

      <Modal
        title={editingAluno ? 'Editar Aluno' : 'Novo Aluno'}
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        footer={null}
        width={700}
      >
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Form.Item name="nome" label="Nome" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="telefone" label="Telefone" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="modalidade" label="Modalidade" rules={[{ required: true }]}>
            <Select>
              <Option value="jiu-jitsu">Jiu‑Jitsu</Option>
              <Option value="mma">MMA</Option>
              <Option value="boxe">Boxe</Option>
              <Option value="muay-thai">Muay Thai</Option>
            </Select>
          </Form.Item>
          <Form.Item name="turmas" label="Turmas" rules={[{ required: true, message: 'Selecione pelo menos uma turma' }]}>
            <Select
              mode="multiple"
              placeholder="Selecione as turmas"
              style={{ width: '100%' }}
              optionFilterProp="children"
            >
              {turmas.map((turma) => (
                <Option key={turma.id} value={turma.id!}>
                  {turma.modalidade} {turma.turma} - {turma.professor}
                </Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item name="horario" label="Horário" rules={[{ required: true }]}>
            <Input placeholder="Ex: 19:00" />
          </Form.Item>
          <Form.Item name="dataMatricula" label="Data de Matrícula" rules={[{ required: true }]}>
            <Input type="date" />
          </Form.Item>
          <Form.Item name="plano" label="Plano" rules={[{ required: true }]}>
            <Select>
              <Option value="mensal">Mensal</Option>
              <Option value="trimestral">Trimestral</Option>
              <Option value="semestral">Semestral</Option>
            </Select>
          </Form.Item>
          <Form.Item name="valor" label="Valor (R$)" rules={[{ required: true }]}>
            <Input type="number" step="0.01" min={0} />
          </Form.Item>
          <Form.Item name="vencimento" label="Dia de Vencimento" rules={[{ required: true }]}>
            <Input type="number" min={1} max={31} />
          </Form.Item>
          <Form.Item name="status" label="Status" rules={[{ required: true }]}>
            <Select>
              <Option value="ativo">Ativo</Option>
              <Option value="inativo">Inativo</Option>
              <Option value="suspenso">Suspenso</Option>
            </Select>
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit" block>
              Salvar
            </Button>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};