import { useEffect, useState } from 'react';
import { List, Card, Avatar, Button, Input, message, Spin, Typography } from 'antd';
import { UserPlus, UserMinus, Search } from 'lucide-react';
import api from '../services/api';
import { getCurrentUser } from '../services/auth';

const { Search: SearchInput } = Input;
const { Text } = Typography;

export default function UsersList() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const currentUser = getCurrentUser();

  const fetchUsers = async (query = '') => {
    setLoading(true);
    try {
      const url = query ? `/users/search?q=${query}` : '/users';
      const res = await api.get(url);
      setUsers(res.data);
    } catch (err) {
      message.error('Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  const handleFollow = async (userId, isFollowing) => {
    try {
      if (isFollowing) {
        await api.delete(`/users/${userId}/follow`);
      } else {
        await api.post(`/users/${userId}/follow`);
      }
      // Refresh list after follow/unfollow
      fetchUsers(search);
      message.success(isFollowing ? 'Unfollowed' : 'Followed');
    } catch (err) {
      message.error('Action failed');
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []); // Only once on mount

  return (
    <div style={{ maxWidth: 600, margin: '0 auto' }}>
      <SearchInput
        placeholder="Search by name or username"
        onSearch={(val) => { setSearch(val); fetchUsers(val); }}
        style={{ marginBottom: 20 }}
        prefix={<Search size={16} />}
      />
      <List
        loading={loading}
        dataSource={users}
        renderItem={(user) => (
          <Card style={{ marginBottom: 12, background: '#1a1a1a' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <Avatar style={{ backgroundColor: '#800020' }}>{user.fullName?.[0] || user.username?.[0]}</Avatar>
                <div>
                  <Text strong style={{ color: '#ff69b4' }}>{user.fullName || user.username}</Text>
                  <div><Text type="secondary">@{user.username}</Text></div>
                  <Text type="secondary">{user.bio || '✨ no bio yet'}</Text>
                </div>
              </div>
              <Button
                icon={user.isFollowing ? <UserMinus size={16} /> : <UserPlus size={16} />}
                onClick={() => handleFollow(user.id, user.isFollowing)}
                type={user.isFollowing ? 'default' : 'primary'}
              >
                {user.isFollowing ? 'Unfollow' : 'Follow'}
              </Button>
            </div>
          </Card>
        )}
      />
    </div>
  );
}