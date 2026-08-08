import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ConfigProvider, theme } from 'antd';
import ptBR from 'antd/locale/pt_BR';

// Contexto e proteção
import { AuthProvider } from './contexts/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';

// Layout e páginas
import { MainLayout } from './components/Layout/MainLayout';
import { HomePage } from './pages/HomePage';
import { Dashboard } from './pages/Dashboard';
import { Alunos } from './pages/Alunos';
import { Mensalidades } from './pages/Mensalidades';
import { Turmas } from './pages/Turmas';
import { FrequenciaPage } from './pages/FrequenciaPage';
import { Financeiro } from './pages/Financeiro';
import { Despesas } from './pages/Despesas';

function App() {
  return (
    <ConfigProvider
      locale={ptBR}
      theme={{
        algorithm: theme.darkAlgorithm,
        token: {
          colorPrimary: '#e63946',
          colorBgBase: '#0b0b0b',
          colorBgContainer: '#1a1a1a',
          colorBgElevated: '#252525',
          colorBorder: '#2a2a2a',
          colorText: '#f0f0f0',
          colorTextSecondary: '#b0b0b0',
          borderRadius: 8,
          fontFamily: "'Sora', system-ui, sans-serif",
          fontSize: 14,
          controlHeight: 40,
          fontSizeHeading1: 32,
          fontSizeHeading2: 24,
          fontSizeHeading3: 20,
        },
        components: {
          Layout: {
            headerBg: '#1a1a1a',
            siderBg: '#1a1a1a',
          },
          Menu: {
            darkItemColor: '#b0b0b0',               // cor padrão dos itens
            darkItemSelectedColor: '#ffffff',        // cor do texto do item ativo (branco)
            darkItemSelectedBg: '#e63946',           // fundo do item ativo (vermelho)
            darkItemBg: 'transparent',
            itemHoverBg: '#2a2a2a',
          },
          Card: {
            colorBgContainer: '#1a1a1a',
            boxShadow: '0 2px 8px rgba(0,0,0,0.4)',
          },
          Table: {
            colorBgContainer: '#1a1a1a',
            colorBgElevated: '#252525',
          },
          Statistic: {
            contentFontSize: 28,
            titleFontSize: 14,
          },
          Input: {
            colorBgContainer: '#0b0b0b',
            colorBorder: '#2a2a2a',
          },
          Button: {
            primaryColor: '#fff',
          },
        },
      }}
    >
      <BrowserRouter basename="/bx-ct">
        <AuthProvider>
          <Routes>
            {/* Página pública */}
            <Route path="/" element={<HomePage />} />
            <Route path="/login" element={<Navigate to="/" replace />} />

            {/* Rotas protegidas com layout compartilhado */}
            <Route element={<ProtectedRoute><MainLayout /></ProtectedRoute>}>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/alunos" element={<Alunos />} />
              <Route path="/mensalidades" element={<Mensalidades />} />
              <Route path="/turmas" element={<Turmas />} />
              <Route path="/frequencia" element={<FrequenciaPage />} />
              <Route path="/financeiro" element={<Financeiro />} />
              <Route path="/despesas" element={<Despesas />} />
            </Route>
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </ConfigProvider>
  );
}

export default App;