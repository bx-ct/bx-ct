// src/components/LoginModal.tsx
import { useState } from 'react';
import { Modal, Form, Input, Button, message } from 'antd';
import { UserOutlined, LockOutlined } from '@ant-design/icons';
import { useAuth } from '../contexts/AuthContext';

interface LoginModalProps {
  open: boolean;
  onCancel: () => void;
  onLoginSuccess: () => void;
}

export const LoginModal = ({ open, onCancel, onLoginSuccess }: LoginModalProps) => {
  const { login } = useAuth();
  const [loading, setLoading] = useState(false);

  const onFinish = async (values: { email: string; password: string }) => {
    try {
      setLoading(true);
      await login(values.email, values.password);
      message.success('Login realizado com sucesso!');
      onLoginSuccess();
    } catch (error) {
      message.error('Falha no login. Verifique suas credenciais.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      title="Área do Aluno"
      open={open}
      onCancel={onCancel}
      footer={null}
      style={{ maxWidth: 400 }}
      mask={{ closable: false }}
      destroyOnHidden={true}
    >
      <Form name="login_modal" onFinish={onFinish} layout="vertical">
        <Form.Item name="email" rules={[{ required: true, message: 'E-mail obrigatório' }]}>
          <Input prefix={<UserOutlined />} placeholder="E-mail" size="large" />
        </Form.Item>
        <Form.Item name="password" rules={[{ required: true, message: 'Senha obrigatória' }]}>
          <Input.Password prefix={<LockOutlined />} placeholder="Senha" size="large" />
        </Form.Item>
        <Form.Item>
          <Button type="primary" htmlType="submit" loading={loading} block size="large">
            Entrar
          </Button>
        </Form.Item>
      </Form>
    </Modal>
  );
};