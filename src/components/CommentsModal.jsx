import { useEffect, useState } from 'react';
import { Modal, List, Input, Button, Avatar, Typography, Space, message } from 'antd';
import { Send } from 'lucide-react';
import api from '../services/api';
import { getCurrentUser } from '../services/auth';

const { Text } = Typography;
const { TextArea } = Input;

export default function CommentsModal({ visible, postId, onClose, refreshFeed }) {
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(false);
  const user = getCurrentUser();

  const fetchComments = async () => {
    if (!postId) return;
    setLoading(true);
    try {
      const res = await api.get(`/posts/${postId}/comments`);
      setComments(res.data);
    } catch (err) {
      message.error('Failed to load comments ',err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddComment = async () => {
    if (!newComment.trim()) return;
    try {
      await api.post(`/posts/${postId}/comments`, { text: newComment });
      message.success('Comment added');
      setNewComment('');
      fetchComments();
      refreshFeed(); // update comment count
    } catch (err) {
      message.error('Failed to add comment ',err);
    }
  };

  useEffect(() => {
    if (visible && postId) fetchComments();
  }, [visible, postId]);

  return (
    <Modal open={visible} onCancel={onClose} footer={null} title="Comments" width={600}>
      <List
        loading={loading}
        dataSource={comments}
        renderItem={(comment) => (
          <List.Item>
            <Space align="start">
              <Avatar>{comment.author?.fullName?.[0] || comment.author?.username?.[0]}</Avatar>
              <div>
                <Text strong style={{ color: '#ff69b4' }}>{comment.author?.fullName || comment.author?.username}</Text>
                <div>{comment.text}</div>
              </div>
            </Space>
          </List.Item>
        )}
      />
      <div style={{ marginTop: 16 }}>
        <TextArea rows={2} value={newComment} onChange={(e) => setNewComment(e.target.value)} placeholder="Write a comment..." />
        <Button type="primary" onClick={handleAddComment} icon={<Send size={16} />} style={{ marginTop: 8 }} block>
          Send
        </Button>
      </div>
    </Modal>
  );
}