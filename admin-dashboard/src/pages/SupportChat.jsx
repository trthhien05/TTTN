import React, { useState, useEffect, useRef } from 'react';
import api from '../utils/api';
import useAuthStore from '../store/authStore';
import { 
  Headphones, 
  Send, 
  MessageSquare, 
  Play, 
  XCircle, 
  RotateCw, 
  User,
  Bot
} from 'lucide-react';

function ProductRecommendationPreview({ sku }) {
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!sku) return;
    const fetchProduct = async () => {
      setLoading(true);
      try {
        const res = await api.get(`/api/catalog/products/sku/${sku.trim()}`);
        if (res.status === 200) {
          setProduct(res.data);
        }
      } catch (err) {
        console.error('Failed to fetch product for SKU ' + sku, err);
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [sku]);

  if (loading) {
    return <div style={{ fontSize: '11px', color: 'var(--text-secondary)', padding: '0.25rem 0.5rem' }}>Đang tải...</div>;
  }

  if (!product) return null;

  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      gap: '0.75rem',
      padding: '0.5rem 0.75rem',
      background: 'rgba(255, 255, 255, 0.03)',
      border: '1px solid var(--glass-border)',
      borderRadius: '12px',
      marginTop: '0.5rem',
      width: '100%',
      maxWidth: '280px'
    }}>
      {product.imageUrl && (
        <img 
          src={product.imageUrl} 
          alt={product.productName} 
          style={{ width: '40px', height: '40px', objectFit: 'cover', borderRadius: '6px', background: 'rgba(255,255,255,0.05)' }} 
        />
      )}
      <div style={{ display: 'flex', flexDirection: 'column', flex: 1, overflow: 'hidden' }}>
        <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {product.productName}
        </span>
        <span style={{ fontSize: '11px', color: 'var(--accent)', fontWeight: 700 }}>
          {product.price ? product.price.toLocaleString() : '0'} VND
        </span>
        <span style={{ fontSize: '9px', color: 'var(--text-secondary)' }}>
          SKU: {product.sku}
        </span>
      </div>
    </div>
  );
}

const playNotificationSound = () => {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    osc.type = 'sine';
    osc.frequency.setValueAtTime(523.25, ctx.currentTime); // C5
    osc.frequency.setValueAtTime(783.99, ctx.currentTime + 0.12); // G5
    
    gain.gain.setValueAtTime(0.12, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.35);
    
    osc.connect(gain);
    gain.connect(ctx.destination);
    
    osc.start();
    osc.stop(ctx.currentTime + 0.35);
  } catch (err) {
    console.error('Audio playback failed', err);
  }
};

export default function SupportChat() {
  const { admin } = useAuthStore();
  const [sessions, setSessions] = useState([]);
  const [selectedSession, setSelectedSession] = useState(null);
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [loadingSessions, setLoadingSessions] = useState(false);
  const [loadingMessages, setLoadingMessages] = useState(false);
  
  const messagesEndRef = useRef(null);
  const agentId = admin?.username || 'admin';
  const selectedSessionRef = useRef(null);

  useEffect(() => {
    selectedSessionRef.current = selectedSession;
  }, [selectedSession]);

  // Fetch active and pending support sessions
  const fetchSessions = async () => {
    setLoadingSessions(true);
    try {
      const response = await api.get('/api/catalog/ai/support/sessions');
      setSessions(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      console.error('Failed to fetch support sessions:', err);
    } finally {
      setLoadingSessions(false);
    }
  };

  // Fetch chat messages for selected session
  const fetchMessages = async (sessionId) => {
    if (!sessionId) return;
    try {
      const response = await api.get(`/api/catalog/ai/chat/messages/${sessionId}`);
      setMessages(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      console.error('Failed to fetch messages:', err);
    }
  };

  // SSE stream for real-time support updates (session list and messages)
  useEffect(() => {
    fetchSessions();
    
    // Setup EventSource with credentials so the auth_token cookie is sent
    const eventSource = new EventSource('http://localhost:8900/api/catalog/ai/support/stream', {
      withCredentials: true
    });

    eventSource.addEventListener('message', (event) => {
      try {
        const msg = JSON.parse(event.data);
        const currentSession = selectedSessionRef.current;
        
        // If the message belongs to the currently active session, update messages
        if (currentSession && msg.sessionId === currentSession.sessionId) {
          setMessages(prev => {
            const exists = prev.some(m => 
              (m.id && msg.id && m.id === msg.id) || 
              (m.text === msg.text && m.sender === msg.sender)
            );
            if (exists) return prev;
            return [...prev, msg];
          });
        }
        
        // Play notification sound when a client (user) sends a message
        if (msg.sender === 'user') {
          playNotificationSound();
        }
        
        // Refresh sessions list to update last active time
        fetchSessions();
      } catch (err) {
        console.error('Error parsing SSE message:', err);
      }
    });

    eventSource.addEventListener('session', (event) => {
      try {
        const sessionData = JSON.parse(event.data);
        const currentSession = selectedSessionRef.current;
        
        // Update selected session status if it's the one currently open
        if (currentSession && sessionData.sessionId === currentSession.sessionId) {
          setSelectedSession(sessionData);
        }
        
        // Refresh sessions list
        fetchSessions();
      } catch (err) {
        console.error('Error parsing SSE session:', err);
      }
    });

    eventSource.onerror = (err) => {
      console.error('SSE Support stream error:', err);
    };

    return () => {
      eventSource.close();
    };
  }, []);

  // Handle session selection
  const handleSelectSession = async (session) => {
    setSelectedSession(session);
    setLoadingMessages(true);
    await fetchMessages(session.sessionId);
    setLoadingMessages(false);
  };

  // Scroll messages to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Takeover session (AI -> Human Support)
  const handleTakeover = async () => {
    if (!selectedSession) return;
    try {
      const response = await api.post(`/api/catalog/ai/support/takeover/${selectedSession.sessionId}`);
      if (response.status === 200) {
        const updatedSession = response.data;
        setSelectedSession(updatedSession);
        // Refresh session list
        fetchSessions();
        // Load messages (will include system takeover log)
        fetchMessages(updatedSession.sessionId);
      }
    } catch (err) {
      console.error('Takeover failed:', err);
    }
  };

  // Close session (Support -> Closed)
  const handleCloseSession = async () => {
    if (!selectedSession) return;
    if (!window.confirm('Bạn có chắc chắn muốn kết thúc cuộc hỗ trợ này?')) return;
    try {
      const response = await api.post(`/api/catalog/ai/support/close/${selectedSession.sessionId}`);
      if (response.status === 200) {
        setSelectedSession(null);
        setMessages([]);
        fetchSessions();
      }
    } catch (err) {
      console.error('Failed to close session:', err);
    }
  };

  // Send message as support agent
  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!inputText.trim() || !selectedSession) return;
    
    const textToSend = inputText;
    setInputText('');

    try {
      const response = await api.post(
        `/api/catalog/ai/support/send/${selectedSession.sessionId}`,
        textToSend,
        { headers: { 'Content-Type': 'text/plain' } }
      );
      if (response.status === 200) {
        setMessages(prev => {
          const exists = prev.some(m => 
            (m.id && response.data.id && m.id === response.data.id) || 
            (m.text === response.data.text && m.sender === response.data.sender)
          );
          if (exists) return prev;
          return [...prev, response.data];
        });
      }
    } catch (err) {
      console.error('Failed to send message:', err);
    }
  };

  // Clean tag annotations from display text
  const cleanMessageText = (text) => {
    if (!text) return '';
    return text
      .replace(/\[ORDER_STEPPER:\s*\w+\]/g, '')
      .replace(/\[PRODUCTS:[^\]]+\]/g, '')
      .replace(/\[AGENT_HANDOFF\]/g, '')
      .trim();
  };

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', height: 'calc(100vh - 140px)' }}>
      {/* Title */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <div>
          <h1 style={{ fontSize: '1.875rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <Headphones size={32} className="text-accent" />
            Hỗ trợ khách hàng trực tuyến
          </h1>
          <p style={{ color: 'var(--text-secondary)' }}>Tiếp nhận cuộc gọi và trò chuyện trực tiếp với khách hàng từ chatbot AI.</p>
        </div>
        <button onClick={fetchSessions} className="btn" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(255,255,255,0.05)' }}>
          <RotateCw size={18} className={loadingSessions ? 'animate-spin' : ''} />
          Làm mới
        </button>
      </div>

      {/* Main Workspace Layout */}
      <div style={{ display: 'flex', flex: 1, gap: '1.5rem', overflow: 'hidden' }}>
        
        {/* Left Side: Sessions Sidebar */}
        <div className="glass-panel" style={{ width: '300px', display: 'flex', flexDirection: 'column', padding: '1rem', overflowY: 'auto' }}>
          <h3 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '1rem' }}>Danh sách cuộc gọi</h3>
          {sessions.length === 0 ? (
            <div style={{ padding: '2rem 1rem', textAlign: 'center', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
              Không có cuộc gọi nào cần hỗ trợ.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {sessions.map((s) => {
                const isSelected = selectedSession?.sessionId === s.sessionId;
                const isPending = s.status === 'PENDING_SUPPORT';
                
                return (
                  <div 
                    key={s.id}
                    onClick={() => handleSelectSession(s)}
                    style={{
                      padding: '1rem',
                      borderRadius: '12px',
                      cursor: 'pointer',
                      border: isSelected ? '1px solid var(--accent)' : '1px solid var(--glass-border)',
                      background: isSelected ? 'rgba(0, 242, 255, 0.05)' : 'rgba(255, 255, 255, 0.02)',
                      transition: 'var(--transition)'
                    }}
                    className="hover-highlight"
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                      <span style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                        Client #{s.sessionId.substring(8, 14).toUpperCase()}
                      </span>
                      <span style={{
                        fontSize: '10px',
                        padding: '0.2rem 0.5rem',
                        borderRadius: '10px',
                        fontWeight: 700,
                        background: isPending ? 'rgba(245, 158, 11, 0.15)' : 'rgba(16, 185, 129, 0.15)',
                        color: isPending ? '#f59e0b' : '#10b981',
                        border: isPending ? '1px solid rgba(245, 158, 11, 0.3)' : '1px solid rgba(16, 185, 129, 0.3)'
                      }}>
                        {isPending ? 'Đợi phản hồi' : 'Đang hỗ trợ'}
                      </span>
                    </div>
                    
                    <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>
                      Hoạt động: {new Date(s.lastActiveTime).toLocaleTimeString()}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Side: Chat Panel */}
        <div className="glass-panel" style={{ flex: 1, display: 'flex', flexDirection: 'column', padding: 0, overflow: 'hidden' }}>
          {!selectedSession ? (
            /* Splash Placeholder screen */
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'var(--text-secondary)', padding: '2rem' }}>
              <div style={{ width: 64, height: 64, borderRadius: '50%', background: 'rgba(255,255,255,0.03)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.5rem', border: '1px solid var(--glass-border)' }}>
                <MessageSquare size={32} className="text-accent" />
              </div>
              <h3 style={{ color: 'var(--text-primary)', fontSize: '1.25rem', fontWeight: 700, marginBottom: '0.5rem' }}>Bắt đầu cuộc trò chuyện</h3>
              <p style={{ maxWidth: '350px', textAlign: 'center', fontSize: '0.9rem' }}>Chọn một phiên khách hàng từ thanh bên trái để bắt đầu chat trực tiếp hoặc tiếp quản cuộc gọi.</p>
            </div>
          ) : (
            /* Active Chat Pane */
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
              
              {/* Active Chat Header */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem 1.5rem', borderBottom: '1px solid var(--glass-border)', background: 'rgba(255,255,255,0.02)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <div style={{ width: 40, height: 40, borderRadius: '50%', background: 'linear-gradient(135deg, var(--accent), var(--accent-purple))', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 750 }}>
                    C
                  </div>
                  <div>
                    <h3 style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>
                      Khách hàng #{selectedSession.sessionId.substring(8, 16).toUpperCase()}
                    </h3>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                      Trạng thái: {selectedSession.status === 'PENDING_SUPPORT' ? 'Đang chờ xử lý' : 'Bạn đang trò chuyện'}
                    </span>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '0.75rem' }}>
                  {selectedSession.status === 'PENDING_SUPPORT' ? (
                    <button onClick={handleTakeover} className="btn" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'var(--accent)', color: 'var(--bg-primary)' }}>
                      <Play size={16} />
                      Tiếp quản cuộc trò chuyện
                    </button>
                  ) : (
                    <button onClick={handleCloseSession} className="btn btn-danger" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: '#ef4444', color: 'white' }}>
                      <XCircle size={16} />
                      Kết thúc cuộc trò chuyện
                    </button>
                  )}
                </div>
              </div>

              {/* Chat Message History Area */}
              <div style={{ flex: 1, overflowY: 'auto', padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem', background: 'rgba(10, 14, 23, 0.2)' }}>
                {loadingMessages ? (
                  <div style={{ display: 'flex', flex: 1, alignItems: 'center', justifyContent: 'center' }}>
                    <div className="animate-spin" style={{ width: '2rem', height: '2rem', border: '3px solid var(--accent)', borderTopColor: 'transparent', borderRadius: '50%' }}></div>
                  </div>
                ) : (
                  <>
                    {messages.map((msg, idx) => {
                      const isAgent = msg.sender === 'agent';
                      const isBot = msg.sender === 'bot';
                      const isSystem = msg.sender === 'system';

                      if (isSystem) {
                        return (
                          <div key={idx} style={{ display: 'flex', justifyContent: 'center', margin: '0.5rem 0' }}>
                            <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', background: 'rgba(255,255,255,0.05)', padding: '0.25rem 0.75rem', borderRadius: '20px', border: '1px solid var(--glass-border)' }}>
                              {cleanMessageText(msg.text)}
                            </span>
                          </div>
                        );
                      }

                      // Extract SKUs if present in the message text
                      const skus = [];
                      if (msg.text) {
                        const match = msg.text.match(/\[PRODUCTS:\s*([^\]]+)\]/i);
                        if (match) {
                          const skuList = match[1].split(/[,;|\\s]+/);
                          skuList.forEach(s => {
                            if (s.trim()) skus.push(s.trim());
                          });
                        }
                      }

                      return (
                        <div 
                          key={idx} 
                          style={{ 
                            display: 'flex', 
                            justifyContent: isAgent ? 'flex-end' : 'flex-start',
                            alignItems: 'flex-start',
                            gap: '0.5rem'
                          }}
                        >
                          {!isAgent && (
                            <div style={{ width: 28, height: 28, borderRadius: '50%', background: isBot ? '#8b5cf6' : 'rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white' }}>
                              {isBot ? <Bot size={14} /> : <User size={14} />}
                            </div>
                          )}
                          
                          <div style={{ display: 'flex', flexDirection: 'column', maxWidth: '70%', alignItems: isAgent ? 'flex-end' : 'flex-start' }}>
                            <div style={{
                              padding: '0.85rem 1rem',
                              borderRadius: '16px',
                              fontSize: '0.875rem',
                              lineHeight: '1.4',
                              color: isAgent ? 'var(--bg-primary)' : 'var(--text-primary)',
                              background: isAgent ? 'var(--accent)' : 'rgba(255, 255, 255, 0.05)',
                              border: isAgent ? 'none' : '1px solid var(--glass-border)',
                              borderTopLeftRadius: !isAgent ? '0' : '16px',
                              borderTopRightRadius: isAgent ? '0' : '16px',
                              boxShadow: isAgent ? '0 4px 15px rgba(0, 242, 255, 0.2)' : 'none',
                              whiteSpace: 'pre-line'
                            }}>
                              {cleanMessageText(msg.text)}
                            </div>

                            {/* Render product recommendation cards */}
                            {skus.length > 0 && (
                              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', width: '100%', marginTop: '0.25rem' }}>
                                {skus.map((sku, sIdx) => (
                                  <ProductRecommendationPreview key={sIdx} sku={sku} />
                                ))}
                              </div>
                            )}

                            <span style={{ fontSize: '10px', color: 'var(--text-secondary)', marginTop: '0.25rem', padding: '0 0.25rem' }}>
                              {isBot ? 'Kyubee AI' : (isAgent ? 'Bạn' : 'Khách hàng')} • {new Date(msg.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                    <div ref={messagesEndRef} />
                  </>
                )}
              </div>

              {/* Canned Responses / Quick Templates */}
              {selectedSession.status === 'ACTIVE_SUPPORT' && (
                <div style={{
                  display: 'flex',
                  gap: '0.5rem',
                  padding: '0.5rem 1.5rem',
                  overflowX: 'auto',
                  borderTop: '1px solid var(--glass-border)',
                  background: 'rgba(255, 255, 255, 0.01)',
                  scrollbarWidth: 'none'
                }}>
                  {[
                    { label: '👋 Chào khách', text: 'Xin chào! Tôi là nhân viên tư vấn của Kyubee. Tôi có thể hỗ trợ gì cho bạn ạ?' },
                    { label: '📦 Check kho', text: 'Bạn vui lòng chờ một lát để tôi kiểm tra tình trạng tồn kho của sản phẩm này nhé.' },
                    { label: '🚚 Giao hàng', text: 'Đơn hàng của bạn sẽ được Kyubee đóng gói và bàn giao cho đơn vị vận chuyển trong vòng 24h tới.' },
                    { label: '❤️ Cảm ơn', text: 'Kyubee xin cảm ơn bạn. Chúc bạn có những trải nghiệm tuyệt vời cùng sản phẩm!' }
                  ].map((tpl, tIdx) => (
                    <button
                      key={tIdx}
                      type="button"
                      onClick={() => setInputText(tpl.text)}
                      className="hover-highlight"
                      style={{
                        padding: '0.35rem 0.75rem',
                        fontSize: '11px',
                        background: 'rgba(255,255,255,0.03)',
                        border: '1px solid var(--glass-border)',
                        borderRadius: '20px',
                        color: 'var(--text-secondary)',
                        cursor: 'pointer',
                        whiteSpace: 'nowrap',
                        transition: 'var(--transition)'
                      }}
                    >
                      {tpl.label}
                    </button>
                  ))}
                </div>
              )}

              {/* Chat Input Field Bar */}
              <form 
                onSubmit={handleSendMessage}
                style={{ 
                  padding: '1.25rem 1.5rem', 
                  borderTop: '1px solid var(--glass-border)', 
                  display: 'flex', 
                  gap: '0.75rem', 
                  background: 'rgba(10, 14, 23, 0.5)' 
                }}
              >
                <input
                  type="text"
                  placeholder={
                    selectedSession.status === 'ACTIVE_SUPPORT' 
                      ? 'Nhập tin nhắn hỗ trợ khách hàng...' 
                      : 'Hãy nhấn "Tiếp quản cuộc trò chuyện" để bắt đầu tư vấn...'
                  }
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  disabled={selectedSession.status !== 'ACTIVE_SUPPORT'}
                  style={{
                    flex: 1,
                    height: '46px',
                    borderRadius: '10px',
                    padding: '0 1rem',
                    fontSize: '0.875rem',
                    background: 'rgba(255, 255, 255, 0.03)',
                    border: '1px solid var(--glass-border)',
                    color: 'var(--text-primary)',
                    outline: 'none',
                    transition: 'var(--transition)'
                  }}
                  onFocus={(e) => e.target.style.borderColor = 'var(--accent)'}
                  onBlur={(e) => e.target.style.borderColor = 'var(--glass-border)'}
                />
                <button
                  type="submit"
                  disabled={selectedSession.status !== 'ACTIVE_SUPPORT' || !inputText.trim()}
                  className="btn"
                  style={{
                    height: '46px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: selectedSession.status === 'ACTIVE_SUPPORT' && inputText.trim() ? 'var(--accent)' : 'rgba(255,255,255,0.03)',
                    color: selectedSession.status === 'ACTIVE_SUPPORT' && inputText.trim() ? 'var(--bg-primary)' : 'var(--text-secondary)',
                    border: selectedSession.status === 'ACTIVE_SUPPORT' && inputText.trim() ? 'none' : '1px solid var(--glass-border)',
                    cursor: selectedSession.status === 'ACTIVE_SUPPORT' && inputText.trim() ? 'pointer' : 'not-allowed',
                    padding: '0 1.25rem',
                    borderRadius: '10px'
                  }}
                >
                  <Send size={18} />
                </button>
              </form>

            </div>
          )}
        </div>

      </div>
    </div>
  );
}
