import { useState, useEffect } from 'react';
import {
  Table,
  Button,
  Select,
  Space,
  Modal,
  Form,
  message,
  Popconfirm,
  Tag,
  DatePicker,
  Input,
  Spin,
  Alert,
  Switch,
  Grid,
} from 'antd';
import {
  CheckOutlined,
  DeleteOutlined,
  DollarOutlined,
  EyeOutlined,
  EditOutlined,
  CalendarOutlined,
} from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import type { Mensalidade } from '../types';
import {
  atualizarMensalidade,
  excluirMensalidade,
  ouvirMensalidades,
  criarMensalidade,
  listarMensalidadesPorAluno,
} from '../services/mensalidadesService';
import { listarAlunos } from '../services/alunosService';
import dayjs from 'dayjs';

const { Option } = Select;
const { useBreakpoint } = Grid;

export const Mensalidades = () => {
  const [mensalidades, setMensalidades] = useState<Mensalidade[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [historyModalOpen, setHistoryModalOpen] = useState(false);
  const [form] = Form.useForm();
  const [editForm] = Form.useForm();
  const [mesFiltro, setMesFiltro] = useState<string>(dayjs().format('YYYY-MM'));
  const [alunos, setAlunos] = useState<{ id: string; nome: string; modalidade: string }[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [editingMensalidade, setEditingMensalidade] = useState<Mensalidade | null>(null);
  const [historyData, setHistoryData] = useState<Mensalidade[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  const screens = useBreakpoint();

  // Carregar alunos para o select
  useEffect(() => {
    const carregarAlunos = async () => {
      try {
        const lista = await listarAlunos();
        setAlunos(lista.map((a) => ({ id: a.id!, nome: a.nome, modalidade: a.modalidade })));
      } catch (err) {
        console.error('Erro ao carregar alunos:', err);
      }
    };
    carregarAlunos();
  }, []);

  // Escutar mensalidades em tempo real com filtro por mês
  useEffect(() => {
    setLoading(true);
    setError(null);
    const unsubscribe = ouvirMensalidades((data) => {
      try {
        const filtradas = data.filter((m) => m.mesReferencia === mesFiltro);
        setMensalidades(filtradas);
      } catch (err) {
        setError('Erro ao carregar mensalidades.');
      } finally {
        setLoading(false);
      }
    });
    return () => unsubscribe();
  }, [mesFiltro]);

  // Handlers
  const handlePagar = async (id: string) => {
    try {
      await atualizarMensalidade(id, {
        pago: true,
        dataPagamento: new Date().toISOString(),
        formaPagamento: 'pix',
      });
      message.success('Pagamento registrado!');
    } catch (error) {
      message.error('Erro ao registrar pagamento.');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await excluirMensalidade(id);
      message.success('Mensalidade excluída!');
    } catch (error) {
      message.error('Erro ao excluir.');
    }
  };

  const handleOpenModal = () => {
    form.resetFields();
    setModalOpen(true);
  };

  const handleSubmit = async (values: any) => {
    try {
      setSubmitting(true);
      const alunoSelecionado = alunos.find((a) => a.id === values.alunoId);
      if (!alunoSelecionado) {
        message.error('Aluno não encontrado.');
        return;
      }

      const data = {
        alunoId: values.alunoId,
        alunoNome: alunoSelecionado.nome,
        modalidade: alunoSelecionado.modalidade,
        valor: Number(values.valor),
        vencimento: values.vencimento.toISOString(),
        pago: false,
        dataPagamento: null,
        mesReferencia: dayjs(values.vencimento).format('YYYY-MM'),
        observacao: values.observacao || '',
      };

      await criarMensalidade(data);
      message.success('Mensalidade criada!');
      setModalOpen(false);
    } catch (error: any) {
      console.error('Erro ao criar:', error);
      message.error('Erro ao criar mensalidade: ' + error.message);
    } finally {
      setSubmitting(false);
    }
  };

  // Abrir modal de edição
  const handleEdit = (record: Mensalidade) => {
    setEditingMensalidade(record);
    editForm.setFieldsValue({
      ...record,
      vencimento: dayjs(record.vencimento),
    });
    setEditModalOpen(true);
  };

  // Salvar edição
  const handleEditSubmit = async (values: any) => {
    try {
      setSubmitting(true);
      const data = {
        valor: Number(values.valor),
        vencimento: values.vencimento.toISOString(),
        pago: values.pago,
        observacao: values.observacao || '',
        formaPagamento: values.pago ? (values.formaPagamento || 'pix') : null,
        dataPagamento: values.pago ? (editingMensalidade?.dataPagamento || new Date().toISOString()) : null,
      };

      await atualizarMensalidade(editingMensalidade!.id!, data);
      message.success('Mensalidade atualizada!');
      setEditModalOpen(false);
    } catch (error: any) {
      console.error('Erro ao editar:', error);
      message.error('Erro ao atualizar mensalidade: ' + error.message);
    } finally {
      setSubmitting(false);
    }
  };

  // Abrir histórico do aluno
  const handleViewHistory = async (alunoId: string) => {
    try {
      setHistoryLoading(true);
      const data = await listarMensalidadesPorAluno(alunoId);
      setHistoryData(data);
      setHistoryModalOpen(true);
    } catch (error: any) {
      console.error('Erro detalhado:', error);
      message.error('Erro ao carregar histórico: ' + error.message);
    } finally {
      setHistoryLoading(false);
    }
  };

  const columns: ColumnsType<Mensalidade> = [
    {
      title: 'Aluno',
      dataIndex: 'alunoNome',
      key: 'alunoNome',
      sorter: (a, b) => a.alunoNome.localeCompare(b.alunoNome),
      // SEM responsive – sempre visível
    },
    {
      title: 'Modalidade',
      dataIndex: 'modalidade',
      key: 'modalidade',
      // SEM responsive – sempre visível (importante)
    },
    {
      title: 'Valor',
      dataIndex: 'valor',
      key: 'valor',
      render: (val) => `R$ ${Number(val).toFixed(2)}`,
      sorter: (a, b) => a.valor - b.valor,
      responsive: ['md', 'lg'] as const, // oculta em telas < 768px
    },
    {
      title: 'Vencimento',
      dataIndex: 'vencimento',
      key: 'vencimento',
      render: (val) => dayjs(val).format('DD/MM/YYYY'),
      sorter: (a, b) => dayjs(a.vencimento).unix() - dayjs(b.vencimento).unix(),
      responsive: ['sm', 'md', 'lg'] as const, // visível a partir de 576px
    },
    {
      title: 'Pago?',
      dataIndex: 'pago',
      key: 'pago',
      render: (val) => <Tag color={val ? 'green' : 'red'}>{val ? 'Sim' : 'Não'}</Tag>,
      responsive: ['sm', 'md', 'lg'] as const,
    },
    {
      title: 'Data Pag.',
      dataIndex: 'dataPagamento',
      key: 'dataPagamento',
      render: (val) => (val ? dayjs(val).format('DD/MM/YYYY') : '-'),
      responsive: ['lg'] as const,
    },
    {
      title: 'Forma',
      dataIndex: 'formaPagamento',
      key: 'formaPagamento',
      render: (val) => val || '-',
      responsive: ['lg'] as const,
    },
    {
      title: 'Obs',
      dataIndex: 'observacao',
      key: 'observacao',
      render: (val) => val || '-',
      responsive: ['lg'] as const,
    },
    {
      title: 'Ações',
      key: 'actions',
      width: screens.xs ? 160 : 220,
      render: (_, record) => (
        <Space size="middle" wrap>
          <Button
            type="text"
            icon={<EyeOutlined />}
            onClick={() => handleViewHistory(record.alunoId)}
            title="Ver histórico do aluno"
            size={screens.xs ? 'small' : 'middle'}
          />
          <Button
            type="text"
            icon={<EditOutlined />}
            onClick={() => handleEdit(record)}
            title="Editar mensalidade"
            size={screens.xs ? 'small' : 'middle'}
          />
          {!record.pago && (
            <Button
              type="primary"
              size={screens.xs ? 'small' : 'middle'}
              icon={<CheckOutlined />}
              onClick={() => handlePagar(record.id!)}
            >
              {screens.xs ? '' : 'Pagar'}
            </Button>
          )}
          <Popconfirm title="Excluir esta mensalidade?" onConfirm={() => handleDelete(record.id!)}>
            <Button type="primary" danger size={screens.xs ? 'small' : 'middle'} icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', padding: '40px 0' }}>
        <Spin tip="Carregando mensalidades..." />
      </div>
    );
  }

  if (error) {
    return <Alert message={error} type="error" showIcon />;
  }

  return (
    <div>
      <div style={{ marginBottom: 16, display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        <Space wrap style={{ flex: 1, minWidth: 0 }}>
          <DatePicker
            picker="month"
            value={dayjs(mesFiltro)}
            onChange={(date) => setMesFiltro(date ? date.format('YYYY-MM') : dayjs().format('YYYY-MM'))}
            style={{ flex: 1, minWidth: 140 }}
            suffixIcon={<CalendarOutlined />}
            format="MM/YYYY"
            allowClear={false}
          />
          <Button type="default" onClick={() => setMesFiltro(dayjs().format('YYYY-MM'))}>
            Mês Atual
          </Button>
        </Space>
        <Button type="primary" icon={<DollarOutlined />} onClick={handleOpenModal} style={{ flexShrink: 0 }}>
          Nova Mensalidade
        </Button>
      </div>

      <Table
        columns={columns}
        dataSource={mensalidades}
        rowKey="id"
        pagination={{
          pageSize: 10,
          responsive: true,
          showSizeChanger: false,
          size: 'small',
        }}
        scroll={{ x: 'max-content' }}
        size="small"
        locale={{ emptyText: 'Nenhuma mensalidade encontrada para este mês.' }}
      />

      {/* ========== MODAL DE CRIAÇÃO ========== */}
      <Modal
        title="Nova Mensalidade"
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        footer={null}
        confirmLoading={submitting}
        width="90%"
        style={{ maxWidth: 500 }}
      >
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Form.Item name="alunoId" label="Aluno" rules={[{ required: true }]}>
            <Select
              showSearch
              placeholder="Selecione o aluno"
              optionFilterProp="children"
              filterOption={(input, option) =>
                (option?.children as unknown as string).toLowerCase().includes(input.toLowerCase())
              }
            >
              {alunos.map((a) => (
                <Option key={a.id} value={a.id}>
                  {a.nome} - {a.modalidade}
                </Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item name="valor" label="Valor (R$)" rules={[{ required: true }]}>
            <Input type="number" step="0.01" min={0} />
          </Form.Item>
          <Form.Item name="vencimento" label="Data de Vencimento" rules={[{ required: true }]}>
            <DatePicker style={{ width: '100%' }} format="DD/MM/YYYY" />
          </Form.Item>
          <Form.Item name="observacao" label="Observação">
            <Input.TextArea rows={2} />
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit" block loading={submitting}>
              Salvar
            </Button>
          </Form.Item>
        </Form>
      </Modal>

      {/* ========== MODAL DE EDIÇÃO ========== */}
      <Modal
        title="Editar Mensalidade"
        open={editModalOpen}
        onCancel={() => setEditModalOpen(false)}
        footer={null}
        confirmLoading={submitting}
        width="90%"
        style={{ maxWidth: 500 }}
      >
        <Form form={editForm} layout="vertical" onFinish={handleEditSubmit}>
          <Form.Item name="valor" label="Valor (R$)" rules={[{ required: true }]}>
            <Input type="number" step="0.01" min={0} />
          </Form.Item>
          <Form.Item name="vencimento" label="Data de Vencimento" rules={[{ required: true }]}>
            <DatePicker style={{ width: '100%' }} format="DD/MM/YYYY" />
          </Form.Item>
          <Form.Item name="pago" label="Pago?" valuePropName="checked">
            <Switch
              checkedChildren="Sim"
              unCheckedChildren="Não"
              onChange={(checked) => {
                if (checked) {
                  editForm.setFieldsValue({ formaPagamento: 'pix' });
                } else {
                  editForm.setFieldsValue({ formaPagamento: undefined, dataPagamento: null });
                }
              }}
            />
          </Form.Item>
          <Form.Item
            name="formaPagamento"
            label="Forma de Pagamento"
            rules={[{ required: true, message: 'Selecione a forma de pagamento' }]}
          >
            <Select placeholder="Selecione" allowClear>
              <Option value="dinheiro">Dinheiro</Option>
              <Option value="cartao">Cartão</Option>
              <Option value="pix">Pix</Option>
              <Option value="boleto">Boleto</Option>
            </Select>
          </Form.Item>
          <Form.Item name="observacao" label="Observação">
            <Input.TextArea rows={2} />
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit" block loading={submitting}>
              Atualizar
            </Button>
          </Form.Item>
        </Form>
      </Modal>

      {/* ========== MODAL DE HISTÓRICO ========== */}
      <Modal
        title="Histórico de Mensalidades"
        open={historyModalOpen}
        onCancel={() => setHistoryModalOpen(false)}
        footer={null}
        width="95%"
        style={{ maxWidth: 900 }}
      >
        {historyLoading ? (
          <Spin tip="Carregando histórico..." />
        ) : historyData.length === 0 ? (
          <Alert message="Este aluno não possui mensalidades registradas." type="info" showIcon />
        ) : (
          <Table
            dataSource={historyData}
            rowKey="id"
            columns={[
              { title: 'Mês', dataIndex: 'mesReferencia', key: 'mesReferencia' },
              {
                title: 'Valor',
                dataIndex: 'valor',
                key: 'valor',
                render: (val) => `R$ ${Number(val).toFixed(2)}`,
              },
              {
                title: 'Vencimento',
                dataIndex: 'vencimento',
                key: 'vencimento',
                render: (val) => dayjs(val).format('DD/MM/YYYY'),
              },
              {
                title: 'Pago?',
                dataIndex: 'pago',
                key: 'pago',
                render: (val) => <Tag color={val ? 'green' : 'red'}>{val ? 'Sim' : 'Não'}</Tag>,
              },
              {
                title: 'Data Pag.',
                dataIndex: 'dataPagamento',
                key: 'dataPagamento',
                render: (val) => (val ? dayjs(val).format('DD/MM/YYYY') : '-'),
              },
              { title: 'Forma', dataIndex: 'formaPagamento', key: 'formaPagamento', render: (val) => val || '-' },
              { title: 'Obs', dataIndex: 'observacao', key: 'observacao', render: (val) => val || '-' },
            ]}
            pagination={false}
            size="small"
            scroll={{ x: 'max-content' }}
          />
        )}
      </Modal>
    </div>
  );
};