import { useState } from 'react';
import { Layout, Tabs, Avatar, Dropdown, Button, Typography, message } from 'antd';
import { LogOut, MessageCircle, Rss, Users } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { logout, getCurrentUser } from '../services/auth';
import Feed from '../components/Feed';
import UsersList from '../components/UsersList';
import Chat from '../components/Chat';

const { Header, Content, Sider } = Layout;
const { Title } = Typography;

export default function Dashboard() {
  const navigate = useNavigate();
  const user = getCurrentUser();
  const [activeTab, setActiveTab] = useState('feed');

  const handleLogout = () => {
    logout();
    navigate('/login');
    message.info('Logged out');
  };

  const menuItems = [
    { key: 'feed', icon: <Rss size={18} />, label: 'Feed' },
    { key: 'chat', icon: <MessageCircle size={18} />, label: 'Messages' },
    { key: 'users', icon: <Users size={18} />, label: 'Discover' },
  ];

  return (
    <Layout style={{ minHeight: '100vh', background: '#0a0a0a' }}>
      <Header style={{ background: '#0f0f0f', borderBottom: '1px solid #800020', padding: '0 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Title level={3} style={{ margin: 0, color: '#ff69b4' }}>♡ ROSS Social ♡</Title>
        <Dropdown menu={{ items: [{ key: 'logout', label: 'Logout', icon: <LogOut size={14} />, onClick: handleLogout }] }} placement="bottomRight">
          <Avatar style={{ backgroundColor: '#800020', cursor: 'pointer' }}>
            {user?.fullName?.[0] || user?.username?.[0]}
          </Avatar>
        </Dropdown>
      </Header>
      <Layout>
        <Sider width={250} style={{ background: '#0f0f0f', borderRight: '1px solid #1e1e1e' }}>
          <div style={{ padding: '20px 16px' }}>
            {menuItems.map(item => (
              <Button
                key={item.key}
                type={activeTab === item.key ? 'primary' : 'text'}
                icon={item.icon}
                onClick={() => setActiveTab(item.key)}
                block
                style={{ marginBottom: 12, textAlign: 'left', justifyContent: 'start' }}
              >
                {item.label}
              </Button>
            ))}
          </div>
        </Sider>
        <Content style={{ padding: '24px', background: '#0a0a0a', overflow: 'auto' }}>
          {activeTab === 'feed' && <Feed />}
          {activeTab === 'chat' && <Chat />}
          {activeTab === 'users' && <UsersList />}
        </Content>
      </Layout>
    </Layout>
  );
}