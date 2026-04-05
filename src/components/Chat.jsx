import { useEffect, useState, useRef, useCallback, memo } from 'react';
import { List, Input, Button, Card, Avatar, Typography, Spin, message, Badge } from 'antd';
import { Send, MessageSquare } from 'lucide-react';
import api from '../services/api';
import { getCurrentUser } from '../services/auth';

const { Text } = Typography;
const { TextArea } = Input;

// Message bubble component (left/right styling)
const MessageBubble = memo(({ message, isMine }) => (
  <div
    style={{
      display: 'flex',
      justifyContent: isMine ? 'flex-end' : 'flex-start',
      marginBottom: 8,
    }}
  >
    <div
      style={{
        maxWidth: '70%',
        padding: '8px 12px',
        borderRadius: 18,
        backgroundColor: isMine ? '#ff69b4' : '#800020',
        color: 'white',
        borderBottomRightRadius: isMine ? 4 : 18,
        borderBottomLeftRadius: isMine ? 18 : 4,
      }}
    >
      <div>{message.content}</div>
      <Text style={{ fontSize: 10, color: '#f0f0f0', display: 'block', marginTop: 4 }}>
        {new Date(message.createdAt).toLocaleTimeString()}
      </Text>
    </div>
  </div>
));

export default function Chat() {
  const [users, setUsers] = useState([]);
  const [activeChat, setActiveChat] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [unreadCounts, setUnreadCounts] = useState({});
  const currentUser = getCurrentUser();
  const messagesEndRef = useRef(null);
  const pollingInterval = useRef(null);
  const unreadInterval = useRef(null);

  // Fetch all users (exclude self)
  const fetchUsers = useCallback(async () => {
    try {
      const res = await api.get('/users');
      setUsers(res.data.filter(u => u.id !== currentUser?.id));
    } catch (err) {
      console.error('Failed to fetch users', err);
    }
  }, [currentUser]);

  // Mark conversation as read
  const markConversationRead = useCallback(async (otherUserId) => {
    try {
      await api.put(`/messages/conversation/${otherUserId}/read`);
    } catch (err) {
      console.error('Failed to mark as read', err);
    }
  }, []);

  // Fetch conversation messages – FIXED: no reverse()
  const fetchConversation = useCallback(async (userId) => {
    if (!userId) return;
    setLoading(true);
    try {
      const res = await api.get(`/messages/conversation/${userId}`);
      // Backend returns messages in ascending order (oldest first)
      const newMessages = Array.isArray(res.data) ? res.data : [];
      setMessages(newMessages);
      // Mark as read and clear badge
      await markConversationRead(userId);
      setUnreadCounts(prev => ({ ...prev, [userId]: 0 }));
    } catch (err) {
      console.error('Failed to load messages', err);
      message.error('Could not load conversation');
      setMessages([]);
    } finally {
      setLoading(false);
    }
  }, [markConversationRead]);

  // Fetch unread counts
  const fetchUnreadCounts = useCallback(async () => {
    try {
      const res = await api.get('/messages/unread');
      const unreads = res.data;
      const newCounts = {};
      unreads.forEach(msg => {
        if (msg.senderId) newCounts[msg.senderId] = (newCounts[msg.senderId] || 0) + 1;
      });
      setUnreadCounts(prev => {
        if (JSON.stringify(prev) === JSON.stringify(newCounts)) return prev;
        return newCounts;
      });
      if (activeChat && newCounts[activeChat.id]) {
        fetchConversation(activeChat.id);
      }
    } catch (err) {
      console.error('Failed to fetch unread counts', err);
    }
  }, [activeChat, fetchConversation]);

  // Send message
  const sendMessage = useCallback(async () => {
    if (!newMessage.trim() || !activeChat) return;
    const content = newMessage.trim();
    setNewMessage('');
    try {
      await api.post('/messages', {
        receiverId: activeChat.id,
        content,
        type: 'text',
      });
      await fetchConversation(activeChat.id);
      // Scroll after render
      setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
    } catch (err) {
      message.error('Failed to send message');
      setNewMessage(content);
    }
  }, [newMessage, activeChat, fetchConversation]);

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Poll for new messages every 5 seconds
  useEffect(() => {
    if (!activeChat) return;
    pollingInterval.current = setInterval(() => {
      fetchConversation(activeChat.id);
    }, 5000);
    return () => clearInterval(pollingInterval.current);
  }, [activeChat, fetchConversation]);

  // Poll for unread counts every 5 seconds
  useEffect(() => {
    unreadInterval.current = setInterval(fetchUnreadCounts, 5000);
    fetchUnreadCounts();
    return () => clearInterval(unreadInterval.current);
  }, [fetchUnreadCounts]);

  // Initial load users
  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  return (
    <div style={{ display: 'flex', gap: 20, height: 'calc(100vh - 100px)' }}>
      {/* User list sidebar */}
      <Card style={{ width: 280, background: '#1a1a1a', overflowY: 'auto' }} title="💬 Chats">
        <List
          dataSource={users}
          renderItem={(user) => (
            <List.Item
              onClick={() => {
                setActiveChat(user);
                fetchConversation(user.id);
              }}
              style={{ cursor: 'pointer', padding: '8px 0' }}
            >
              <Badge count={unreadCounts[user.id] || 0} offset={[-10, 0]} size="small">
                <Avatar style={{ backgroundColor: '#800020' }}>
                  {user.fullName?.[0] || user.username?.[0]}
                </Avatar>
              </Badge>
              <Text style={{ marginLeft: 12, color: activeChat?.id === user.id ? '#ff69b4' : 'white' }}>
                {user.fullName || user.username}
              </Text>
            </List.Item>
          )}
        />
      </Card>

      {/* Chat area – fixed layout without absolute positioning */}
      <Card
        style={{
          flex: 1,
          background: '#1a1a1a',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}
      >
        {activeChat ? (
          <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
            {/* Header */}
            <div style={{ borderBottom: '1px solid #800020', paddingBottom: 12, marginBottom: 12 }}>
              <Text strong style={{ fontSize: 18, color: '#ff69b4' }}>
                Chat with {activeChat.fullName || activeChat.username}
              </Text>
            </div>

            {/* Messages container – scrollable */}
            <div style={{ flex: 1, overflowY: 'auto', paddingBottom: 8 }}>
              {loading && <Spin />}
              {messages.length === 0 && !loading && (
                <div style={{ textAlign: 'center', marginTop: 40, color: '#aaa' }}>
                  No messages yet. Say hi!
                </div>
              )}
              {messages.map((msg) => (
                <MessageBubble
                  key={msg.id}
                  message={msg}
                  isMine={msg.senderId === currentUser?.id}
                />
              ))}
              <div ref={messagesEndRef} />
            </div>

            {/* Input area – pushed to bottom with margin-top: auto */}
            <div style={{ padding: '12px 16px', borderTop: '1px solid #2c2c2c', marginTop: 'auto' }}>
              <div style={{ display: 'flex', gap: 8 }}>
                <TextArea
                  key="chat-input"  // stable key prevents unmount/recreate flicker
                  rows={1}
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  onPressEnter={(e) => {
                    if (!e.shiftKey) {
                      e.preventDefault();
                      sendMessage();
                    }
                  }}
                  placeholder="Type a message..."
                  style={{ flex: 1, resize: 'none' }}
                />
                <Button type="primary" icon={<Send size={16} />} onClick={sendMessage} />
              </div>
            </div>
          </div>
        ) : (
          <div style={{ textAlign: 'center', marginTop: '20%' }}>
            <MessageSquare size={48} color="#800020" />
            <Text type="secondary" style={{ display: 'block', marginTop: 12 }}>
              Select a user to start messaging
            </Text>
          </div>
        )}
      </Card>
    </div>
  );
}