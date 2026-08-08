import { useState } from 'react';
import { Layout, Menu, Typography, Button, Grid } from 'antd';
import type { MenuProps } from 'antd';
import {
  DashboardOutlined,
  UserOutlined,
  DollarOutlined,
  TagOutlined,
  CalendarOutlined,
  LineChartOutlined,
  FileTextOutlined,
  LogoutOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
} from '@ant-design/icons';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import logo from '../../assets/logo.webp';

const { Header, Content, Sider } = Layout;
const { Title } = Typography;
const { useBreakpoint } = Grid;

export const MainLayout = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { logout } = useAuth();
  const [collapsed, setCollapsed] = useState(false);
  const screens = useBreakpoint();

  const menuItems: MenuProps['items'] = [
    { key: '/dashboard', icon: <DashboardOutlined />, label: <Link to="/dashboard">Dashboard</Link> },
    { key: '/alunos', icon: <UserOutlined />, label: <Link to="/alunos">Alunos</Link> },
    { key: '/mensalidades', icon: <DollarOutlined />, label: <Link to="/mensalidades">Mensalidades</Link> },
    { key: '/turmas', icon: <TagOutlined />, label: <Link to="/turmas">Turmas</Link> },
    { key: '/frequencia', icon: <CalendarOutlined />, label: <Link to="/frequencia">Frequência</Link> },
    { key: '/financeiro', icon: <LineChartOutlined />, label: <Link to="/financeiro">Financeiro</Link> },
    { key: '/despesas', icon: <FileTextOutlined />, label: <Link to="/despesas">Despesas</Link> },
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: 'Sair',
      onClick: () => {
        logout();
        navigate('/');
      },
    },
  ];

  const getPageTitle = () => {
    const path = location.pathname;
    if (path === '/dashboard') return 'Dashboard';
    const name = path.replace('/', '');
    return name.charAt(0).toUpperCase() + name.slice(1);
  };

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider
        width={240}
        theme="dark"
        collapsible
        collapsed={collapsed}
        onCollapse={setCollapsed}
        breakpoint="lg"
        collapsedWidth="0"
        style={{
          background: '#1a1a1a',
          borderRight: '1px solid #2a2a2a',
          position: 'sticky',
          top: 0,
          height: '100vh',
          overflow: 'auto',
        }}
      >
        <div style={{ padding: '20px 16px 30px', display: 'flex', alignItems: 'center', gap: 12, borderBottom: '1px solid #2a2a2a' }}>
          <img src={logo} alt="BX CT" style={{ height: 45, objectFit: 'contain' }} />
          {!collapsed && (
            <Title level={4} style={{ color: '#f0f0f0', margin: 0, fontFamily: 'Poppins, sans-serif' }}>
              BX CT
            </Title>
          )}
        </div>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[location.pathname]}
          items={menuItems}
          style={{ background: 'transparent', color: '#b0b0b0' }}
        />
        <div style={{ padding: '20px', fontSize: '0.7rem', color: '#666', borderTop: '1px solid #2a2a2a', textAlign: 'center', lineHeight: 1.5 }}>
          Rua Desembargador Moacir Pitta Lima, 4<br />
          Mussurunga 2 - Ao lado HPA
        </div>
      </Sider>

      <Layout>
        <Header
          style={{
            background: '#1a1a1a',
            padding: '0 16px',
            borderBottom: '1px solid #2a2a2a',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            height: 64,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <Button
              type="text"
              icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
              onClick={() => setCollapsed(!collapsed)}
              style={{ color: '#fff', fontSize: 16 }}
            />
            <Title level={4} style={{ color: '#f0f0f0', margin: 0, fontFamily: 'Poppins, sans-serif', fontSize: '1.1rem' }}>
              {getPageTitle()}
            </Title>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, color: '#b0b0b0' }}>
            {screens.md && <span style={{ color: '#b0b0b0' }}>Admin</span>}
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: '50%',
                background: '#e63946',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 700,
                color: '#fff',
              }}
            >
              A
            </div>
          </div>
        </Header>

        <Content
          style={{
            padding: '16px',
            background: '#0b0b0b',
            overflow: 'auto',
            minHeight: 'calc(100vh - 64px)',
          }}
        >
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
};