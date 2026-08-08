import { useState, useEffect } from 'react';
import {
  Table,
  Button,
  Space,
  Modal,
  Form,
  Input,
  Select,
  DatePicker,
  message,
  Popconfirm,
  Spin,
  Alert,
  Tag,
} from 'antd';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  ReloadOutlined,
} from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import type { Despesa } from '../types';
import {
  criarDespesa,
  atualizarDespesa,
  excluirDespesa,
  ouvirDespesas,
} from '../services/despesasService';
import dayjs from 'dayjs';
import type { Dayjs } from 'dayjs';

const { Option } = Select;
const { RangePicker } = DatePicker;

export const Despesas = () => {
  const [despesas, setDespesas] = useState<Despesa[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editingDespesa, setEditingDespesa] = useState<Despesa | null>(null);
  const [form] = Form.useForm();
  const [editForm] = Form.useForm();
  const [submitting, setSubmitting] = useState(false);
  const [filtros, setFiltros] = useState<{
    categoria?: string;
    dataInicio?: string;
    dataFim?: string;
  }>({});

  // Escuta em tempo real (sem filtros)
  useEffect(() => {
    setLoading(true);
    setError(null);
    const unsubscribe = ouvirDespesas((data) => {
      setDespesas(data);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // Filtro client-side
  const despesasFiltradas = despesas.filter((d) => {
    let match = true;
    if (filtros.categoria && d.categoria !== filtros.categoria) match = false;
    if (filtros.dataInicio && d.data < filtros.dataInicio) match = false;
    if (filtros.dataFim && d.data > filtros.dataFim) match = false;
    return match;
  });

  const handleOpenModal = () => {
    form.resetFields();
    setModalOpen(true);
  };

  const handleEdit = (record: Despesa) => {
    setEditingDespesa(record);
    editForm.setFieldsValue({
      ...record,
      data: dayjs(record.data),
    });
    setEditModalOpen(true);
  };

  const handleSubmit = async (values: any) => {
    try {
      setSubmitting(true);
      const dados = {
        data: values.data.format('YYYY-MM-DD'),
        descricao: values.descricao,
        categoria: values.categoria,
        valor: Number(values.valor),
      };
      await criarDespesa(dados);
      message.success('Despesa criada com sucesso!');
      setModalOpen(false);
    } catch (error: any) {
      message.error('Erro ao criar despesa: ' + error.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleEditSubmit = async (values: any) => {
    try {
      setSubmitting(true);
      const dados = {
        data: values.data.format('YYYY-MM-DD'),
        descricao: values.descricao,
        categoria: values.categoria,
        valor: Number(values.valor),
      };
      await atualizarDespesa(editingDespesa!.id!, dados);
      message.success('Despesa atualizada!');
      setEditModalOpen(false);
    } catch (error: any) {
      message.error('Erro ao atualizar despesa: ' + error.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await excluirDespesa(id);
      message.success('Despesa excluída!');
    } catch (error: any) {
      message.error('Erro ao excluir despesa: ' + error.message);
    }
  };

  const handleRangeChange = (dates: [Dayjs | null, Dayjs | null] | null) => {
    if (dates && dates[0] && dates[1]) {
      setFiltros({
        ...filtros,
        dataInicio: dates[0].format('YYYY-MM-DD'),
        dataFim: dates[1].format('YYYY-MM-DD'),
      });
    } else {
      setFiltros({ ...filtros, dataInicio: undefined, dataFim: undefined });
    }
  };

  const columns: ColumnsType<Despesa> = [
    {
      title: 'Data',
      dataIndex: 'data',
      key: 'data',
      render: (val) => dayjs(val).format('DD/MM/YYYY'),
      sorter: (a, b) => dayjs(a.data).unix() - dayjs(b.data).unix(),
      responsive: ['sm', 'md', 'lg'] as const,
    },
    {
      title: 'Descrição',
      dataIndex: 'descricao',
      key: 'descricao',
      sorter: (a, b) => a.descricao.localeCompare(b.descricao),
      // sempre visível
    },
    {
      title: 'Categoria',
      dataIndex: 'categoria',
      key: 'categoria',
      render: (val) => (
        <Tag color={
          val === 'aluguel' ? 'red' :
          val === 'agua' ? 'blue' :
          val === 'luz' ? 'orange' :
          val === 'internet' ? 'cyan' :
          val === 'material' ? 'purple' :
          val === 'professor' ? 'green' : 'default'
        }>
          {val.toUpperCase()}
        </Tag>
      ),
      responsive: ['sm', 'md', 'lg'] as const,
    },
    {
      title: 'Valor',
      dataIndex: 'valor',
      key: 'valor',
      render: (val) => `R$ ${Number(val).toFixed(2)}`,
      sorter: (a, b) => a.valor - b.valor,
      responsive: ['md', 'lg'] as const,
    },
    {
      title: 'Ações',
      key: 'actions',
      width: 120,
      render: (_, record) => (
        <Space size="middle" wrap>
          <Button icon={<EditOutlined />} size="small" onClick={() => handleEdit(record)} />
          <Popconfirm title="Excluir esta despesa?" onConfirm={() => handleDelete(record.id!)}>
            <Button icon={<DeleteOutlined />} size="small" danger />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', padding: '40px 0' }}>
        <Spin description="Carregando despesas..." />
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
          <Select
            placeholder="Categoria"
            allowClear
            style={{ flex: 1, minWidth: 130 }}
            onChange={(value) => setFiltros({ ...filtros, categoria: value })}
          >
            <Option value="aluguel">Aluguel</Option>
            <Option value="agua">Água</Option>
            <Option value="luz">Luz</Option>
            <Option value="internet">Internet</Option>
            <Option value="material">Material</Option>
            <Option value="professor">Professor</Option>
            <Option value="outros">Outros</Option>
          </Select>
          <RangePicker
            onChange={handleRangeChange}
            placeholder={['Data Inicial', 'Data Final']}
            format="DD/MM/YYYY"
            style={{ flex: 1, minWidth: 200 }}
          />
          <Button icon={<ReloadOutlined />} onClick={() => setFiltros({})} style={{ flexShrink: 0 }}>
            Limpar Filtros
          </Button>
        </Space>
        <Button type="primary" icon={<PlusOutlined />} onClick={handleOpenModal} style={{ flexShrink: 0 }}>
          Nova Despesa
        </Button>
      </div>

      <Table
        columns={columns}
        dataSource={despesasFiltradas}
        rowKey="id"
        pagination={{
          pageSize: 10,
          responsive: true,
          showSizeChanger: false,
          size: 'small',
        }}
        scroll={{ x: 'max-content' }}
        size="small"
        locale={{ emptyText: 'Nenhuma despesa cadastrada.' }}
      />

      {/* MODAL DE CRIAÇÃO */}
      <Modal
        title="Nova Despesa"
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        footer={null}
        confirmLoading={submitting}
        width="90%"
        style={{ maxWidth: 500 }}
      >
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Form.Item name="data" label="Data" rules={[{ required: true }]}>
            <DatePicker style={{ width: '100%' }} format="DD/MM/YYYY" />
          </Form.Item>
          <Form.Item name="descricao" label="Descrição" rules={[{ required: true }]}>
            <Input placeholder="Ex: Compra de luvas" />
          </Form.Item>
          <Form.Item name="categoria" label="Categoria" rules={[{ required: true }]}>
            <Select placeholder="Selecione a categoria">
              <Option value="aluguel">Aluguel</Option>
              <Option value="agua">Água</Option>
              <Option value="luz">Luz</Option>
              <Option value="internet">Internet</Option>
              <Option value="material">Material</Option>
              <Option value="professor">Professor</Option>
              <Option value="outros">Outros</Option>
            </Select>
          </Form.Item>
          <Form.Item name="valor" label="Valor (R$)" rules={[{ required: true }]}>
            <Input type="number" step="0.01" min={0} />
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
        title="Editar Despesa"
        open={editModalOpen}
        onCancel={() => setEditModalOpen(false)}
        footer={null}
        confirmLoading={submitting}
        width="90%"
        style={{ maxWidth: 500 }}
      >
        <Form form={editForm} layout="vertical" onFinish={handleEditSubmit}>
          <Form.Item name="data" label="Data" rules={[{ required: true }]}>
            <DatePicker style={{ width: '100%' }} format="DD/MM/YYYY" />
          </Form.Item>
          <Form.Item name="descricao" label="Descrição" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="categoria" label="Categoria" rules={[{ required: true }]}>
            <Select>
              <Option value="aluguel">Aluguel</Option>
              <Option value="agua">Água</Option>
              <Option value="luz">Luz</Option>
              <Option value="internet">Internet</Option>
              <Option value="material">Material</Option>
              <Option value="professor">Professor</Option>
              <Option value="outros">Outros</Option>
            </Select>
          </Form.Item>
          <Form.Item name="valor" label="Valor (R$)" rules={[{ required: true }]}>
            <Input type="number" step="0.01" min={0} />
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit" block loading={submitting}>
              Atualizar
            </Button>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};