import { useState, useEffect } from 'react';
import {
  Table,
  Button,
  Select,
  DatePicker,
  Space,
  message,
  Spin,
  Alert,
  Tag,
  Checkbox,
  Card,
  Row,
  Col,
  Typography,
  Grid,
} from 'antd';
import { SaveOutlined, ReloadOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import type { Dayjs } from 'dayjs';
import { listarTurmas } from '../services/turmasService';
import { listarAlunosPorTurma } from '../services/alunosService';
import {
  criarFrequencia,
  atualizarFrequencia,
  listarFrequenciasPorDataTurma,
  ouvirFrequenciasPorDataTurma,
} from '../services/frequenciaService';
import type { Turma, Aluno, Frequencia } from '../types';

const { Option } = Select;
const { Text } = Typography;
const { useBreakpoint } = Grid;

export const FrequenciaPage = () => {
  const screens = useBreakpoint();
  const [turmas, setTurmas] = useState<Turma[]>([]);
  const [selectedTurma, setSelectedTurma] = useState<string>('');
  const [selectedData, setSelectedData] = useState<Dayjs>(dayjs());
  const [alunos, setAlunos] = useState<Aluno[]>([]);
  const [frequencias, setFrequencias] = useState<Frequencia[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [carregandoAlunos, setCarregandoAlunos] = useState(false);

  // Carregar turmas
  useEffect(() => {
    const carregarTurmas = async () => {
      try {
        const data = await listarTurmas();
        setTurmas(data);
        if (data.length > 0) {
          setSelectedTurma(data[0].id!);
        }
      } catch (err) {
        console.error('Erro ao carregar turmas:', err);
      }
    };
    carregarTurmas();
  }, []);

  // Escutar frequências em tempo real para a data/turma selecionada
  useEffect(() => {
    if (!selectedTurma) return;

    const dataStr = selectedData.format('YYYY-MM-DD');
    const unsubscribe = ouvirFrequenciasPorDataTurma(dataStr, selectedTurma, (freqs) => {
      setFrequencias(freqs);
    });
    return () => unsubscribe();
  }, [selectedTurma, selectedData]);

  // Carregar alunos da turma quando a turma mudar
  const carregarAlunos = async () => {
    if (!selectedTurma) return;
    setCarregandoAlunos(true);
    setError(null);
    try {
      const alunosData = await listarAlunosPorTurma(selectedTurma);
      setAlunos(alunosData);
    } catch (err) {
      setError('Erro ao carregar alunos da turma.');
      console.error(err);
    } finally {
      setCarregandoAlunos(false);
    }
  };

  // Quando a turma mudar, recarregar alunos
  useEffect(() => {
    if (selectedTurma) {
      carregarAlunos();
    }
  }, [selectedTurma]);

  // Verifica se um aluno já tem frequência registrada para esta data
  const getFrequenciaByAlunoId = (alunoId: string): Frequencia | undefined => {
    return frequencias.find((f) => f.alunoId === alunoId);
  };

  // Atualiza a presença de um aluno (cria ou atualiza)
  const handlePresencaChange = (alunoId: string, checked: boolean) => {
    const existing = getFrequenciaByAlunoId(alunoId);
    const aluno = alunos.find((a) => a.id === alunoId);
    if (!aluno) return;

    if (existing) {
      const updated = frequencias.map((f) => {
        if (f.id === existing.id) {
          return { ...f, presenca: checked };
        }
        return f;
      });
      setFrequencias(updated);
    } else {
      const newFreq: Frequencia = {
        id: 'temp-' + Date.now(),
        data: selectedData.format('YYYY-MM-DD'),
        alunoId: alunoId,
        turmaId: selectedTurma,
        nome: aluno.nome,
        modalidade: aluno.modalidade,
        presenca: checked,
      };
      setFrequencias([...frequencias, newFreq]);
    }
  };

  // Salvar todas as frequências
  const handleSave = async () => {
    setSaving(true);
    try {
      const dataStr = selectedData.format('YYYY-MM-DD');

      for (const freq of frequencias) {
        if (freq.id?.startsWith('temp-')) {
          await criarFrequencia({
            data: dataStr,
            alunoId: freq.alunoId,
            turmaId: selectedTurma,
            nome: freq.nome,
            modalidade: freq.modalidade || '',
            presenca: freq.presenca,
          });
        } else {
          await atualizarFrequencia(freq.id!, {
            presenca: freq.presenca,
          });
        }
      }

      message.success('Frequência salva com sucesso!');
      await carregarAlunos();
    } catch (error: any) {
      message.error('Erro ao salvar frequência: ' + error.message);
    } finally {
      setSaving(false);
    }
  };

  // Recarregar dados
  const handleRefresh = () => {
    carregarAlunos();
    const dataStr = selectedData.format('YYYY-MM-DD');
    listarFrequenciasPorDataTurma(dataStr, selectedTurma).then((freqs) => {
      setFrequencias(freqs);
    });
  };

  // Verifica se todos os alunos da turma têm frequência registrada
  const todosRegistrados = alunos.every((aluno) =>
    frequencias.some((f) => f.alunoId === aluno.id)
  );

  // Contagem de presentes
  const presentes = frequencias.filter((f) => f.presenca).length;

  return (
    <div>
      <Card>
        <Row gutter={[16, 16]} align="middle">
          <Col xs={24} md={18} lg={20}>
            <Space wrap style={{ width: '100%' }} size="middle">
              <div style={{ flex: 1, minWidth: 160 }}>
                <Text strong>Turma:</Text>
                <Select
                  value={selectedTurma}
                  onChange={setSelectedTurma}
                  style={{ width: '100%', marginTop: 4 }}
                  placeholder="Selecione a turma"
                >
                  {turmas.map((t) => (
                    <Option key={t.id} value={t.id!}>
                      {t.modalidade} {t.turma} - {t.professor}
                    </Option>
                  ))}
                </Select>
              </div>
              <div style={{ flex: 1, minWidth: 140 }}>
                <Text strong>Data:</Text>
                <DatePicker
                  value={selectedData}
                  onChange={(date) => date && setSelectedData(date)}
                  style={{ width: '100%', marginTop: 4 }}
                  format="DD/MM/YYYY"
                />
              </div>
              <Button icon={<ReloadOutlined />} onClick={handleRefresh} style={{ marginTop: 4 }}>
                Recarregar
              </Button>
            </Space>
          </Col>
          <Col xs={24} md={6} lg={4}>
            <Space wrap style={{ width: '100%', justifyContent: screens.xs ? 'flex-start' : 'flex-end' }}>
              <Tag color={todosRegistrados ? 'green' : 'orange'}>
                {todosRegistrados ? 'Todos registrados' : 'Pendente'}
              </Tag>
              <Tag color="blue">
                Presentes: {presentes} / {alunos.length}
              </Tag>
            </Space>
          </Col>
        </Row>
      </Card>

      {error && (
        <Alert message={error} type="error" showIcon style={{ marginTop: 16 }} />
      )}

      <Card style={{ marginTop: 16 }}>
        {carregandoAlunos ? (
          <div style={{ textAlign: 'center', padding: '40px 0' }}>
            <Spin description="Carregando alunos..." />
          </div>
        ) : alunos.length === 0 ? (
          <Alert
            message="Nenhum aluno encontrado para esta turma."
            type="info"
            showIcon
          />
        ) : (
          <>
            <Table
              dataSource={alunos}
              rowKey="id"
              pagination={false}
              scroll={{ x: 'max-content' }}
              size="small"
              columns={[
                {
                  title: '#',
                  dataIndex: 'id',
                  key: 'id',
                  width: 50,
                  render: (_, __, index) => index + 1,
                },
                {
                  title: 'Nome',
                  dataIndex: 'nome',
                  key: 'nome',
                  // sempre visível
                },
                {
                  title: 'Modalidade',
                  dataIndex: 'modalidade',
                  key: 'modalidade',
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
                  key: 'status',
                  render: (val) => (
                    <Tag color={val === 'ativo' ? 'green' : 'red'}>
                      {val.toUpperCase()}
                    </Tag>
                  ),
                  responsive: ['md', 'lg'] as const,
                },
                {
                  title: 'Presença',
                  key: 'presenca',
                  width: 120,
                  render: (_, record) => {
                    const freq = getFrequenciaByAlunoId(record.id!);
                    const isPresent = freq ? freq.presenca : false;
                    const isChecked = freq !== undefined;
                    return (
                      <Checkbox
                        checked={isPresent}
                        indeterminate={!isChecked}
                        onChange={(e) => handlePresencaChange(record.id!, e.target.checked)}
                      />
                    );
                  },
                },
                {
                  title: 'Situação',
                  key: 'situacao',
                  width: 120,
                  render: (_, record) => {
                    const freq = getFrequenciaByAlunoId(record.id!);
                    if (!freq) {
                      return <Tag color="default">Não registrado</Tag>;
                    }
                    return (
                      <Tag color={freq.presenca ? 'green' : 'red'}>
                        {freq.presenca ? 'Presente' : 'Ausente'}
                      </Tag>
                    );
                  },
                  responsive: ['sm', 'md', 'lg'] as const,
                },
              ]}
            />
            <div style={{ marginTop: 16, display: 'flex', justifyContent: 'flex-end' }}>
              <Button
                type="primary"
                icon={<SaveOutlined />}
                onClick={handleSave}
                loading={saving}
                size={screens.xs ? 'middle' : 'large'}
                block={screens.xs}
                style={screens.xs ? { width: '100%' } : { width: 'auto' }}
              >
                Salvar Frequência
              </Button>
            </div>
          </>
        )}
      </Card>
    </div>
  );
};