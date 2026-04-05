import { useEffect, useState } from 'react';
import { Card, List, Button, Input, Modal, Form, Avatar, Typography, Space, message, Spin } from 'antd';
import { Heart, HeartOff, MessageCircle, Send } from 'lucide-react';
import api from '../services/api';
import { getCurrentUser } from '../services/auth';
import CommentsModal from './CommentsModal';

const { TextArea } = Input;
const { Text } = Typography;

export default function Feed() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [createModal, setCreateModal] = useState(false);
  const [commentModal, setCommentModal] = useState({ visible: false, postId: null });
  const user = getCurrentUser();

  const fetchFeed = async () => {
    setLoading(true);
    try {
      const res = await api.get('/posts/feed?page=1');
      setPosts(res.data);
    } catch (err) {
      message.error('Failed to load feed ',err);
    } finally {
      setLoading(false);
    }
  };

  const handleLike = async (postId, isLiked) => {
    try {
      if (isLiked) {
        await api.delete(`/posts/${postId}/likes`);
      } else {
        await api.post(`/posts/${postId}/likes`);
      }
      fetchFeed();
    } catch (err) {
      message.error('Error toggling like ', err);
    }
  };

  const handleCreatePost = async (values) => {
    try {
      await api.post('/posts', values);
      message.success('Post created');
      setCreateModal(false);
      fetchFeed();
    } catch (err) {
      message.error('Failed to create post ', err);
    }
  };

  useEffect(() => {
    fetchFeed();
  }, []);

  return (
    <div style={{ maxWidth: 600, margin: '0 auto' }}>
      <Button type="primary" onClick={() => setCreateModal(true)} icon={<Send />} block style={{ marginBottom: 20 }}>
        Write a new post...
      </Button>

      <List
        loading={loading}
        dataSource={posts}
        renderItem={(post) => (
          <Card style={{ marginBottom: 16, background: '#1a1a1a', borderColor: '#2c2c2c' }}>
            <Space align="start">
              <Avatar>{post.author?.fullName?.[0] || post.author?.username?.[0]}</Avatar>
              <div>
                <Text strong style={{ color: '#ff69b4' }}>{post.author?.fullName || post.author?.username}</Text>
                <Text type="secondary" style={{ marginLeft: 8 }}>{new Date(post.createdAt).toLocaleString()}</Text>
                <div style={{ marginTop: 8 }}>{post.content}</div>
                {post.mediaUrl && <img src={post.mediaUrl} alt="media" style={{ maxWidth: '100%', marginTop: 8, borderRadius: 8 }} />}
                <Space style={{ marginTop: 12 }}>
                  <Button
                    icon={post.likedByUser ? <HeartOff size={16} /> : <Heart size={16} />}
                    onClick={() => handleLike(post.id, post.likedByUser)}
                    type="text"
                  >
                    {post._count?.likes || 0}
                  </Button>
                  <Button
                    icon={<MessageCircle size={16} />}
                    onClick={() => setCommentModal({ visible: true, postId: post.id })}
                    type="text"
                  >
                    {post._count?.comments || 0}
                  </Button>
                </Space>
              </div>
            </Space>
          </Card>
        )}
      />

      <Modal open={createModal} onCancel={() => setCreateModal(false)} footer={null} title="Create Post">
        <Form onFinish={handleCreatePost}>
          <Form.Item name="content" rules={[{ required: true }]}>
            <TextArea rows={3} placeholder="What's on your mind?" />
          </Form.Item>
          <Form.Item name="mediaUrl">
            <Input placeholder="Image URL (optional)" />
          </Form.Item>
          <Button type="primary" htmlType="submit" block>Post</Button>
        </Form>
      </Modal>

      <CommentsModal
        visible={commentModal.visible}
        postId={commentModal.postId}
        onClose={() => setCommentModal({ visible: false, postId: null })}
        refreshFeed={fetchFeed}
      />
    </div>
  );
}