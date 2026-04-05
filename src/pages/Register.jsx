import { useState } from 'react';
import { Form, Input, Button, Card, message, Typography } from 'antd';
import { User, Mail, Lock, Heart } from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';
import { register, setAuthData } from '../services/auth';

const { Title } = Typography;

export default function Register() {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const onFinish = async (values) => {
    setLoading(true);
    try {
      const res = await register(values);
      setAuthData(res.data.user, res.data.token);
      message.success('Welcome!');
      navigate('/dashboard');
    } catch (err) {
      message.error(err.response?.data?.error || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', background: '#0a0a0a' }}>
      <Card style={{ width: 400, background: '#1a1a1a', borderColor: '#800020' }}>
        <Title level={2} style={{ textAlign: 'center', color: '#ff69b4' }}>♡ Register ♡</Title>
        <Form onFinish={onFinish} layout="vertical">
          <Form.Item name="username" rules={[{ required: true }]}>
            <Input prefix={<User size={16} />} placeholder="Username" size="large" />
          </Form.Item>
          <Form.Item name="fullName" rules={[{ required: true }]}>
            <Input prefix={<Heart size={16} />} placeholder="Full Name" size="large" />
          </Form.Item>
          <Form.Item name="email" rules={[{ required: true, type: 'email' }]}>
            <Input prefix={<Mail size={16} />} placeholder="Email" size="large" />
          </Form.Item>
          <Form.Item name="password" rules={[{ required: true, min: 4 }]}>
            <Input.Password placeholder="Password" size="large" />
          </Form.Item>
          <Button type="primary" htmlType="submit" loading={loading} block size="large">
            Create Account
          </Button>
          <div style={{ marginTop: 16, textAlign: 'center' }}>
            <Link to="/login">Already have an account? Login</Link>
          </div>
        </Form>
      </Card>
    </div>
  );
}