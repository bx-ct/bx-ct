import { useState, useEffect } from 'react';
import { Card, Row, Col, Statistic, List, Spin, Alert } from 'antd';
import { UserOutlined, BankFilled, WarningOutlined, CheckCircleOutlined } from '@ant-design/icons';
import { getDashboardMetrics } from '../services/dashboardService';

export const Dashboard = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState({
    totalAlunos: 0,
    faturamentoMes: 0,
    inadimplentes: 0,
    frequenciaHoje: 0,
    modalidadesCount: [] as { name: string; value: number }[],
    ultimasAtividades: [] as string[],
  });

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        const result = await getDashboardMetrics();
        setData(result);
        setError(null);
      } catch (err) {
        setError('Erro ao carregar dados do dashboard.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
        <Spin size="large" tip="Carregando dados..." />
      </div>
    );
  }

  if (error) {
    return <Alert message={error} type="error" showIcon />;
  }

  return (
    <div>
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic title="Alunos Ativos" value={data.totalAlunos} prefix={<UserOutlined />} />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Faturamento Mês"
              value={data.faturamentoMes}
              prefix={<BankFilled />}
              formatter={(value) =>
                Number(value).toLocaleString('pt-BR', {
                  style: 'currency',
                  currency: 'BRL',
                })
              }
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic title="Inadimplentes" value={data.inadimplentes} prefix={<WarningOutlined />} />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic title="Frequência Hoje" value={data.frequenciaHoje} suffix="%" prefix={<CheckCircleOutlined />} />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col xs={24} md={12}>
          <Card title="Distribuição por Modalidade" bordered={false}>
            {data.modalidadesCount.length === 0 ? (
              <div style={{ color: '#b0b0b0', textAlign: 'center' }}>Nenhum dado disponível</div>
            ) : (
              data.modalidadesCount.map((item) => (
                <div key={item.name} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #2a2a2a' }}>
                  <span>{item.name.toUpperCase()}</span>
                  <span style={{ color: '#e63946', fontWeight: 600 }}>{item.value}</span>
                </div>
              ))
            )}
          </Card>
        </Col>
        <Col xs={24} md={12}>
          <Card title="Últimas Atividades" bordered={false}>
            <List
              dataSource={data.ultimasAtividades}
              renderItem={(item) => (
                <List.Item style={{ borderBottom: '1px solid #2a2a2a', color: '#b0b0b0' }}>
                  {item}
                </List.Item>
              )}
              locale={{ emptyText: 'Nenhuma atividade recente' }}
            />
          </Card>
        </Col>
      </Row>
    </div>
  );
};