import { useState, useEffect } from 'react';
import {
  Card,
  Row,
  Col,
  Statistic,
  Table,
  DatePicker,
  Button,
  Space,
  Spin,
  Alert,
  Select,
} from 'antd';
import { ReloadOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import type { Dayjs } from 'dayjs';
import {
  getResumoMensal,
  getHistoricoMensal,
  getReceitasPorModalidade,
  getInadimplentes,
  type ResumoMensal,
  type ReceitaPorModalidade,
  type Inadimplente,
} from '../services/financeiroService';

const { Option } = Select;

export const Financeiro = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [mes, setMes] = useState<string>(dayjs().format('YYYY-MM'));
  const [modalidadeFiltro, setModalidadeFiltro] = useState<string | undefined>(undefined);
  const [statusFiltro, setStatusFiltro] = useState<string | undefined>(undefined);
  const [resumo, setResumo] = useState<ResumoMensal>({ mes: '', receitas: 0, despesas: 0, lucro: 0 });
  const [historico, setHistorico] = useState<ResumoMensal[]>([]);
  const [modalidades, setModalidades] = useState<ReceitaPorModalidade[]>([]);
  const [inadimplentes, setInadimplentes] = useState<Inadimplente[]>([]);

  const carregarDados = async () => {
    setLoading(true);
    setError(null);
    try {
      const [resumoData, historicoData, modalidadesData, inadimplentesData] = await Promise.all([
        getResumoMensal(mes, modalidadeFiltro, statusFiltro),
        getHistoricoMensal(12, modalidadeFiltro, statusFiltro),
        getReceitasPorModalidade(mes, modalidadeFiltro, statusFiltro),
        getInadimplentes(mes, modalidadeFiltro),
      ]);
      setResumo(resumoData);
      setHistorico(historicoData);
      setModalidades(modalidadesData);
      setInadimplentes(inadimplentesData);
    } catch (err) {
      setError('Erro ao carregar dados financeiros.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    carregarDados();
  }, [mes, modalidadeFiltro, statusFiltro]);

  const columnsHistorico = [
    { title: 'Mês', dataIndex: 'mes', key: 'mes' },
    { title: 'Receitas', dataIndex: 'receitas', key: 'receitas', render: (val: number) => `R$ ${val.toFixed(2)}` },
    { title: 'Despesas', dataIndex: 'despesas', key: 'despesas', render: (val: number) => `R$ ${val.toFixed(2)}` },
    { title: 'Lucro', dataIndex: 'lucro', key: 'lucro', render: (val: number) => `R$ ${val.toFixed(2)}` },
  ];

  if (loading) return <Spin description="Carregando dados financeiros..." />;
  if (error) return <Alert message={error} type="error" showIcon />;

  return (
    <div>
      {/* ===== FILTROS ===== */}
      <div style={{ marginBottom: 16, display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        <Space wrap style={{ flex: 1, minWidth: 0 }}>
          <DatePicker
            picker="month"
            value={dayjs(mes)}
            onChange={(date: Dayjs | null) => date && setMes(date.format('YYYY-MM'))}
            format="MM/YYYY"
            allowClear={false}
            style={{ flex: 1, minWidth: 140 }}
          />
          <Select
            value={modalidadeFiltro}
            onChange={setModalidadeFiltro}
            style={{ flex: 1, minWidth: 130 }}
            placeholder="Modalidade"
            allowClear
          >
            <Option value="jiu-jitsu">Jiu‑Jitsu</Option>
            <Option value="mma">MMA</Option>
            <Option value="boxe">Boxe</Option>
            <Option value="muay-thai">Muay Thai</Option>
          </Select>
          <Select
            value={statusFiltro}
            onChange={setStatusFiltro}
            style={{ flex: 1, minWidth: 130 }}
            placeholder="Status PGTO"
            allowClear
          >
            <Option value="pagos">Pagos</Option>
            <Option value="nao-pagos">Não pagos</Option>
          </Select>
          <Button icon={<ReloadOutlined />} onClick={carregarDados} style={{ flexShrink: 0 }}>
            Recarregar
          </Button>
        </Space>
      </div>

      {/* ===== CARDS PRINCIPAIS ===== */}
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic title="Receitas" value={resumo.receitas} precision={2} prefix="R$" />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic title="Despesas" value={resumo.despesas} precision={2} prefix="R$" />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic title="Lucro" value={resumo.lucro} precision={2} prefix="R$" />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic title="Inadimplentes" value={inadimplentes.length} />
          </Card>
        </Col>
      </Row>

      {/* ===== TABELAS INTERNAS ===== */}
      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col xs={24} md={12}>
          <Card title="Receitas por Modalidade" size="small">
            {modalidades.length === 0 ? (
              <p style={{ color: '#b0b0b0' }}>Nenhuma receita registrada.</p>
            ) : (
              <Table
                dataSource={modalidades}
                rowKey="name"
                columns={[
                  { title: 'Modalidade', dataIndex: 'name' },
                  { title: 'Valor', dataIndex: 'value', render: (val: number) => `R$ ${val.toFixed(2)}` },
                ]}
                pagination={false}
                size="small"
                scroll={{ x: 'max-content' }}
              />
            )}
          </Card>
        </Col>
        <Col xs={24} md={12}>
          <Card title="Lista de Inadimplentes" size="small">
            {inadimplentes.length === 0 ? (
              <p style={{ color: '#b0b0b0' }}>Nenhum inadimplente no mês.</p>
            ) : (
              <Table
                dataSource={inadimplentes}
                rowKey="alunoNome"
                columns={[
                  { title: 'Aluno', dataIndex: 'alunoNome' },
                  { title: 'Valor', dataIndex: 'valor', render: (val: number) => `R$ ${val.toFixed(2)}` },
                ]}
                pagination={false}
                size="small"
                scroll={{ x: 'max-content' }}
              />
            )}
          </Card>
        </Col>
      </Row>

      {/* ===== HISTÓRICO MENSAL ===== */}
      <Card title="Histórico Mensal" style={{ marginTop: 16 }} size="small">
        <Table
          dataSource={historico}
          rowKey="mes"
          columns={columnsHistorico}
          pagination={false}
          size="small"
          scroll={{ x: 'max-content' }}
        />
      </Card>
    </div>
  );
};