import { useState } from 'react';
import { Form, Input, Button, Card, message, Typography } from 'antd';
import { Mail, Lock } from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';
import { login, setAuthData } from '../services/auth';

const { Title } = Typography;

export default function Login() {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const onFinish = async (values) => {
    setLoading(true);
    try {
      const res = await login(values);
      setAuthData(res.data.user, res.data.token);
      message.success('Login successful');
      navigate('/dashboard');
    } catch (err) {
      message.error(err.response?.data?.error || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', background: '#0a0a0a' }}>
      <Card style={{ width: 400, background: '#1a1a1a', borderColor: '#800020' }}>
        <Title level={2} style={{ textAlign: 'center', color: '#ff69b4' }}>♡ Login ♡</Title>
        <Form onFinish={onFinish} layout="vertical">
          <Form.Item name="email" rules={[{ required: true, type: 'email' }]}>
            <Input prefix={<Mail size={16} />} placeholder="Email" size="large" />
          </Form.Item>
          <Form.Item name="password" rules={[{ required: true }]}>
            <Input.Password prefix={<Lock size={16} />} placeholder="Password" size="large" />
          </Form.Item>
          <Button type="primary" htmlType="submit" loading={loading} block size="large">
            Enter
          </Button>
          <div style={{ marginTop: 16, textAlign: 'center' }}>
            <Link to="/register">No account? Register</Link>
          </div>
        </Form>
      </Card>
    </div>
  );
}