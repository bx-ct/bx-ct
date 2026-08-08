import { useState } from 'react';
import { Layout, Carousel, Button, Typography, Card, Row, Col, Tag, Grid } from 'antd';
import { useNavigate } from 'react-router-dom';
import { FireOutlined, TrophyOutlined, UserOutlined } from '@ant-design/icons';
import { LoginModal } from '../components/LoginModal';
import logo from '../assets/logo.webp';

const { Header, Content, Footer } = Layout;
const { Title, Paragraph, Text } = Typography;
const { useBreakpoint } = Grid;

// Dados exatos do template HTML
const announcements = [
  {
    tag: "Infantil",
    date: "10 Abr 2026",
    title: "Nova turma de Jiu‑Jitsu Kids",
    desc: "Segundas e quartas, 17h. Para crianças de 6 a 12 anos. Inscrições abertas!",
    icon: <FireOutlined />,
    accent: "#f4a261",
    image: "linear-gradient(135deg, #f4a261 0%, #e76f51 100%)",
  },
  {
    tag: "Iniciante",
    date: "05 Abr 2026",
    title: "Aula experimental de MMA",
    desc: "Terças e quintas, 19h. Venha conhecer nossa metodologia sem compromisso.",
    icon: <TrophyOutlined />,
    accent: "#2a9d8f",
    image: "linear-gradient(135deg, #2a9d8f 0%, #264653 100%)",
  },
  {
    tag: "Avançado",
    date: "20 Mar 2026",
    title: "Treino de alto rendimento",
    desc: "Sextas, 20h. Exclusivo para faixas acima de roxa e atletas de MMA.",
    icon: <UserOutlined />,
    accent: "#e63946",
    image: "linear-gradient(135deg, #e63946 0%, #d62828 100%)",
  },
  {
    tag: "Evento",
    date: "01 Mai 2026",
    title: "1º BX Open",
    desc: "Inscrições para o campeonato interno de Jiu‑Jitsu e MMA. Categorias adulto e infantil.",
    icon: <TrophyOutlined />,
    accent: "#f4a261",
    image: "linear-gradient(135deg, #f4a261 0%, #e76f51 100%)",
  },
];

const instructors = [
  { name: "João Henrique", desc: "Jiu‑Jitsu / Avançado", color: "#e63946" },
  { name: "Brandão", desc: "Jiu‑Jitsu / Infantil", color: "#f4a261" },
  { name: "João Henrique", desc: "MMA / Avançado", color: "#e76f51" },
  { name: "Xarope", desc: "Jiu‑Jitsu / Iniciante", color: "#264653" },
];

export const HomePage = () => {
  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const navigate = useNavigate();
  const screens = useBreakpoint();

  const handleLoginSuccess = () => {
    setLoginModalOpen(false);
    navigate('/dashboard');
  };

  return (
    <Layout style={{ minHeight: '100vh', background: '#0b0b0b' }}>
      {/* NAVBAR */}
      <Header
        style={{
          background: '#1a1a1a',
          borderBottom: '1px solid #2a2a2a',
          padding: '0 16px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          height: 64,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <img src={logo} alt="BX" style={{ height: 35 }} />
          <Title level={3} style={{ color: '#f0f0f0', margin: 0, fontSize: screens.xs ? '1.2rem' : '1.5rem' }}>
            BX
          </Title>
        </div>
        <Button
          type="primary"
          onClick={() => setLoginModalOpen(true)}
          style={{
            background: 'linear-gradient(135deg, #e63946, #d62828)',
            border: 'none',
            fontSize: screens.xs ? 12 : 14,
            padding: screens.xs ? '4px 12px' : '8px 20px',
          }}
        >
          {screens.xs ? 'Gestão' : 'Área de Gestão'}
        </Button>
      </Header>

      {/* HERO / CARROSSEL */}
      <Content style={{ padding: screens.xs ? '16px' : '24px 50px' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <div style={{ marginBottom: screens.xs ? 16 : 32 }}>
            <Title
              level={1}
              style={{
                color: '#f0f0f0',
                marginBottom: 8,
                fontSize: screens.xs ? 24 : 38,
              }}
            >
              Bem‑vindo ao BX
            </Title>
            <Paragraph
              style={{
                color: '#b0b0b0',
                fontSize: screens.xs ? 14 : 18,
              }}
            >
              Jiu‑Jitsu · MMA · Infantil, Iniciante e Avançado
            </Paragraph>
          </div>

          {/* Carrossel principal */}
          <Carousel autoplay style={{ marginBottom: screens.xs ? 24 : 48 }}>
            {announcements.map((item, index) => (
              <div key={index}>
                <Card
                  style={{
                    background: `linear-gradient(135deg, ${item.accent}22, ${item.accent}44)`,
                    border: `1px solid ${item.accent}`,
                    borderRadius: 16,
                    padding: screens.xs ? 20 : 40,
                    textAlign: 'center',
                  }}
                >
                  <div style={{ fontSize: screens.xs ? 32 : 48, color: item.accent }}>
                    {item.icon}
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'center', gap: 12, marginTop: 8 }}>
                    <Tag color={item.accent}>{item.tag}</Tag>
                    <Text style={{ color: '#b0b0b0', fontSize: screens.xs ? 10 : 12 }}>
                      {item.date}
                    </Text>
                  </div>
                  <Title
                    level={2}
                    style={{
                      color: '#f0f0f0',
                      marginTop: 16,
                      fontSize: screens.xs ? 18 : 30,
                    }}
                  >
                    {item.title}
                  </Title>
                  <Paragraph
                    style={{
                      color: '#b0b0b0',
                      fontSize: screens.xs ? 13 : 16,
                      marginBottom: 0,
                    }}
                  >
                    {item.desc}
                  </Paragraph>
                </Card>
              </div>
            ))}
          </Carousel>

          {/* Seção "Nossos Instrutores" */}
          <Title
            level={2}
            style={{
              color: '#f0f0f0',
              textAlign: 'center',
              marginBottom: 24,
              fontSize: screens.xs ? 20 : 30,
            }}
          >
            Nossos Instrutores
          </Title>
          <Row gutter={[16, 16]} justify="center">
            {instructors.map((inst, idx) => (
              <Col xs={12} sm={12} md={8} lg={6} key={idx}>
                <Card
                  hoverable
                  style={{
                    background: '#1a1a1a',
                    border: '1px solid #2a2a2a',
                    textAlign: 'center',
                    height: '100%',
                  }}
                  bodyStyle={{ padding: screens.xs ? 12 : 20 }}
                >
                  <div
                    style={{
                      width: screens.xs ? 60 : 80,
                      height: screens.xs ? 60 : 80,
                      borderRadius: '50%',
                      background: `${inst.color}30`,
                      margin: '0 auto 12px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: screens.xs ? 28 : 36,
                      color: inst.color,
                    }}
                  >
                    <UserOutlined />
                  </div>
                  <Title
                    level={4}
                    style={{
                      color: '#f0f0f0',
                      marginBottom: 4,
                      fontSize: screens.xs ? 13 : 18,
                    }}
                  >
                    {inst.name}
                  </Title>
                  <Text
                    style={{
                      color: '#b0b0b0',
                      fontSize: screens.xs ? 11 : 14,
                    }}
                  >
                    {inst.desc}
                  </Text>
                </Card>
              </Col>
            ))}
          </Row>
        </div>
      </Content>

      {/* FOOTER */}
      <Footer
        style={{
          background: '#1a1a1a',
          borderTop: '1px solid #2a2a2a',
          textAlign: 'center',
          color: '#888',
          padding: screens.xs ? '12px 16px' : '24px 50px',
        }}
      >
        <Text type="secondary" style={{ fontSize: screens.xs ? 10 : 14 }}>
          © 2026 BX — Todos os direitos reservados.
        </Text>
      </Footer>

      {/* MODAL DE LOGIN */}
      <LoginModal
        open={loginModalOpen}
        onCancel={() => setLoginModalOpen(false)}
        onLoginSuccess={handleLoginSuccess}
      />
    </Layout>
  );
};