'use client';

import React, { useState, useRef, useEffect } from 'react';
import {
  MessageSquare, X, Send, Bot, User, Minus, Maximize2,
  Headphones, ArrowRight, ShoppingCart, ExternalLink,
  Package, PackageCheck, Truck, CheckCircle2, ChevronLeft, ChevronRight,
  Tag, Sparkles, Clock
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from '@/lib/i18n/useTranslation';
import { useCartStore } from '@/store/cartStore';

// ─── Types ────────────────────────────────────────────────────────────────────

interface RecommendedProduct {
  id: number;
  productName: string;
  price: number;
  originalPrice?: number;
  imageUrl: string;
  sku: string;
  discount?: number;
}

interface Message {
  id?: number;
  role: 'user' | 'ai' | 'agent' | 'system';
  text: string;
  timestamp?: string;
  recommendedProducts?: RecommendedProduct[];
}

// ─── Markdown Text Renderer ───────────────────────────────────────────────────

const MarkdownText: React.FC<{ text: string }> = ({ text }) => {
  if (!text) return null;

  // Parse the text line by line
  const lines = text.split('\n');

  return (
    <div className="markdown-content space-y-1">
      {lines.map((line, i) => {
        // Empty line → small gap
        if (line.trim() === '') return <div key={i} className="h-1" />;

        // Heading: ## Heading
        if (/^#{1,3}\s/.test(line)) {
          const content = line.replace(/^#+\s/, '');
          return (
            <p key={i} className="font-bold text-[#7000FF] text-[13px] mt-2 mb-1">
              {renderInline(content)}
            </p>
          );
        }

        // Bullet: - item or • item or * item
        if (/^[-•*]\s/.test(line.trim())) {
          const content = line.trim().replace(/^[-•*]\s/, '');
          return (
            <div key={i} className="flex items-start gap-2">
              <span className="mt-[3px] w-1.5 h-1.5 rounded-full bg-[#7000FF]/60 flex-shrink-0" />
              <span className="text-[12px] leading-relaxed text-gray-700">{renderInline(content)}</span>
            </div>
          );
        }

        // Numbered: 1. item
        if (/^\d+\.\s/.test(line.trim())) {
          const num = line.trim().match(/^(\d+)\./)?.[1];
          const content = line.trim().replace(/^\d+\.\s/, '');
          return (
            <div key={i} className="flex items-start gap-2">
              <span className="mt-0.5 text-[10px] font-bold text-[#7000FF] bg-[#7000FF]/10 rounded-full w-4 h-4 flex items-center justify-center flex-shrink-0">
                {num}
              </span>
              <span className="text-[12px] leading-relaxed text-gray-700">{renderInline(content)}</span>
            </div>
          );
        }

        // Normal paragraph
        return (
          <p key={i} className="text-[12px] leading-relaxed text-gray-700">
            {renderInline(line)}
          </p>
        );
      })}
    </div>
  );
};

// Parse inline: **bold**, `code`, emoji-leading lines
const renderInline = (text: string): React.ReactNode => {
  const parts: React.ReactNode[] = [];
  const regex = /\*\*(.+?)\*\*|`(.+?)`/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }
    if (match[1]) {
      // Bold
      parts.push(
        <strong key={match.index} className="font-bold text-gray-900">
          {match[1]}
        </strong>
      );
    } else if (match[2]) {
      // Code
      parts.push(
        <code
          key={match.index}
          className="bg-gray-100 text-[#7000FF] px-1 py-0.5 rounded text-[11px] font-mono"
        >
          {match[2]}
        </code>
      );
    }
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }

  return parts.length === 1 && typeof parts[0] === 'string' ? parts[0] : <>{parts}</>;
};

// ─── Product Carousel ─────────────────────────────────────────────────────────

const ProductCarousel: React.FC<{
  products: RecommendedProduct[];
  onAddToCart: (p: RecommendedProduct) => void;
}> = ({ products, onAddToCart }) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const checkScroll = () => {
    if (!scrollRef.current) return;
    const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
    setCanScrollLeft(scrollLeft > 0);
    setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 4);
  };

  useEffect(() => {
    checkScroll();
    const el = scrollRef.current;
    el?.addEventListener('scroll', checkScroll);
    return () => el?.removeEventListener('scroll', checkScroll);
  }, [products]);

  const scroll = (dir: 'left' | 'right') => {
    if (!scrollRef.current) return;
    scrollRef.current.scrollBy({ left: dir === 'right' ? 180 : -180, behavior: 'smooth' });
  };

  if (!products || products.length === 0) return null;

  return (
    <div className="relative mt-3">
      {/* Label */}
      <div className="flex items-center gap-1.5 mb-2">
        <Sparkles size={11} className="text-[#7000FF]" />
        <span className="text-[10px] font-bold text-[#7000FF] uppercase tracking-wider">
          Gợi ý cho bạn
        </span>
        <span className="text-[10px] text-gray-400">({products.length} sản phẩm)</span>
      </div>

      {/* Scroll Arrows */}
      {canScrollLeft && (
        <button
          onClick={() => scroll('left')}
          className="absolute left-0 top-[55px] z-10 -translate-x-1 w-6 h-6 rounded-full bg-white shadow-md border border-gray-200 flex items-center justify-center hover:bg-gray-50 transition-all"
        >
          <ChevronLeft size={13} className="text-gray-600" />
        </button>
      )}
      {canScrollRight && (
        <button
          onClick={() => scroll('right')}
          className="absolute right-0 top-[55px] z-10 translate-x-1 w-6 h-6 rounded-full bg-white shadow-md border border-gray-200 flex items-center justify-center hover:bg-gray-50 transition-all"
        >
          <ChevronRight size={13} className="text-gray-600" />
        </button>
      )}

      {/* Cards */}
      <div
        ref={scrollRef}
        className="flex gap-2.5 overflow-x-auto pb-2 scrollbar-none select-none"
        style={{ scrollbarWidth: 'none' }}
      >
        {products.map((p, idx) => {
          const hasDiscount = p.originalPrice && p.originalPrice > p.price;
          const discountPct = hasDiscount
            ? Math.round(((p.originalPrice! - p.price) / p.originalPrice!) * 100)
            : (p.discount ?? 0);

          const imgSrc = p.imageUrl
            ? p.imageUrl.startsWith('http')
              ? p.imageUrl
              : `http://localhost:8900/api/catalog/images/${p.imageUrl}`
            : '/placeholder.png';

          return (
            <motion.div
              key={p.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.07 }}
              className="w-[160px] flex-shrink-0 bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-lg transition-all duration-300 flex flex-col overflow-hidden group"
            >
              {/* Image area */}
              <div className="relative h-[105px] bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-3 overflow-hidden">
                <img
                  src={imgSrc}
                  alt={p.productName}
                  className="max-h-full max-w-full object-contain pointer-events-none group-hover:scale-105 transition-transform duration-300"
                />
                {discountPct > 0 && (
                  <span className="absolute top-2 left-2 bg-gradient-to-r from-rose-500 to-orange-400 text-white text-[9px] font-extrabold px-1.5 py-0.5 rounded-md flex items-center gap-0.5">
                    <Tag size={8} />
                    -{discountPct}%
                  </span>
                )}
              </div>

              {/* Info */}
              <div className="p-2.5 flex flex-col gap-1.5 flex-1">
                <h4 className="text-[11px] font-semibold text-gray-800 leading-tight line-clamp-2 min-h-[28px]">
                  {p.productName}
                </h4>

                {/* Price */}
                <div className="flex flex-col gap-0.5">
                  <span className="text-[13px] font-extrabold text-[#7000FF]">
                    {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(p.price)}
                  </span>
                  {hasDiscount && (
                    <span className="text-[10px] text-gray-400 line-through">
                      {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(p.originalPrice!)}
                    </span>
                  )}
                </div>

                {/* Action Buttons */}
                <div className="mt-auto space-y-1.5">
                  <a
                    href={`/product/${p.id}`}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-center gap-1 text-[10px] font-semibold text-gray-600 bg-gray-50 hover:bg-gray-100 py-1.5 rounded-lg border border-gray-200 transition-colors"
                  >
                    <ExternalLink size={9} />
                    Xem chi tiết
                  </a>
                  <button
                    onClick={() => onAddToCart(p)}
                    className="w-full flex items-center justify-center gap-1 text-[10px] font-bold text-white bg-gradient-to-r from-[#7000FF] to-[#00C8FF] py-1.5 rounded-lg hover:opacity-90 hover:scale-[1.02] transition-all"
                  >
                    <ShoppingCart size={9} />
                    Thêm vào giỏ
                  </button>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};

// ─── Order Stepper ─────────────────────────────────────────────────────────────

const ORDER_STEPS = [
  { key: 'CONFIRMED',  label: 'Đã xác nhận',   Icon: PackageCheck, color: '#10b981' },
  { key: 'PACKING',   label: 'Đóng gói',       Icon: Package,      color: '#f59e0b' },
  { key: 'SHIPPING',  label: 'Đang giao',      Icon: Truck,        color: '#3b82f6' },
  { key: 'DELIVERED', label: 'Đã nhận hàng',   Icon: CheckCircle2, color: '#7000FF' },
];

const OrderStepper: React.FC<{ status: string }> = ({ status }) => {
  const activeIndex = ORDER_STEPS.findIndex(s => s.key === status);

  return (
    <div className="mt-3 bg-gradient-to-br from-gray-50 to-white border border-gray-100 rounded-2xl p-3.5 shadow-sm">
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-1.5">
          <Truck size={13} className="text-[#7000FF]" />
          <span className="text-[11px] font-bold text-gray-700 uppercase tracking-wide">
            Trạng thái đơn hàng
          </span>
        </div>
        <span className="text-[10px] font-semibold text-[#7000FF] bg-[#7000FF]/10 px-2 py-0.5 rounded-full flex items-center gap-1">
          <Clock size={9} />
          Cập nhật mới nhất
        </span>
      </div>

      {/* Timeline */}
      <div className="relative">
        {/* Connector line */}
        <div className="absolute top-4 left-4 right-4 h-[2px] bg-gray-200 rounded-full" />
        <div
          className="absolute top-4 left-4 h-[2px] bg-gradient-to-r from-[#10b981] to-[#7000FF] rounded-full transition-all duration-700"
          style={{
            width: activeIndex >= 0
              ? `calc(${(activeIndex / (ORDER_STEPS.length - 1)) * 100}% * (1 - 8px / 100%))`
              : '0%',
            maxWidth: 'calc(100% - 8px)'
          }}
        />

        {/* Steps */}
        <div className="relative flex justify-between">
          {ORDER_STEPS.map((step, idx) => {
            const isCompleted = idx <= activeIndex;
            const isCurrent = idx === activeIndex;
            const { Icon } = step;

            return (
              <div key={step.key} className="flex flex-col items-center gap-1.5 flex-1">
                {/* Circle */}
                <motion.div
                  initial={false}
                  animate={isCurrent ? { scale: [1, 1.15, 1] } : {}}
                  transition={{ repeat: Infinity, duration: 2, ease: 'easeInOut' }}
                  className={`relative w-8 h-8 rounded-full flex items-center justify-center border-2 transition-all duration-500 ${
                    isCompleted
                      ? 'border-transparent shadow-md'
                      : 'border-gray-200 bg-white'
                  }`}
                  style={isCompleted ? { background: `linear-gradient(135deg, ${step.color}cc, ${step.color})`, boxShadow: `0 2px 8px ${step.color}55` } : {}}
                >
                  <Icon size={14} className={isCompleted ? 'text-white' : 'text-gray-300'} />
                  {isCurrent && (
                    <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-green-400 border-2 border-white animate-pulse" />
                  )}
                </motion.div>

                {/* Label */}
                <span
                  className={`text-[9px] text-center leading-tight font-semibold whitespace-nowrap ${
                    isCurrent ? 'text-[#7000FF] font-extrabold' : isCompleted ? 'text-gray-600' : 'text-gray-300'
                  }`}
                >
                  {step.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* CTA */}
      <a
        href="/orders"
        className="mt-3 flex items-center justify-center gap-1.5 text-[10px] font-bold text-white bg-gradient-to-r from-[#7000FF] to-[#00C8FF] py-2 rounded-xl hover:opacity-90 transition-opacity"
      >
        <ExternalLink size={10} />
        Xem chi tiết đơn hàng
      </a>
    </div>
  );
};

// ─── Main Widget ──────────────────────────────────────────────────────────────

const AIChatWidget = () => {
  const { t } = useTranslation();
  const { addItem } = useCartStore();

  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [sessionId, setSessionId] = useState<string>('');
  const [sessionStatus, setSessionStatus] = useState<string>('AI_ASSISTING');

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      let id = localStorage.getItem('kyubee_chat_session_id');
      if (!id) {
        id = 'session_' + Math.random().toString(36).substring(2, 9) + '_' + Date.now();
        localStorage.setItem('kyubee_chat_session_id', id);
      }
      setSessionId(id);
    }
  }, []);

  useEffect(() => {
    if (!sessionId) return;

    const initSession = async () => {
      try {
        const statusRes = await fetch(`http://localhost:8900/api/catalog/ai/session/${sessionId}`);
        if (statusRes.ok) {
          const sessionData = await statusRes.json();
          setSessionStatus(sessionData.status);
        }

        const historyRes = await fetch(`http://localhost:8900/api/catalog/ai/chat/messages/${sessionId}`);
        if (historyRes.ok) {
          const dbMessages = await historyRes.json();
          if (dbMessages.length > 0) {
            const formatted: Message[] = dbMessages.map((msg: any) => ({
              role: msg.sender === 'user' ? 'user' : (msg.sender === 'bot' ? 'ai' : (msg.sender === 'system' ? 'system' : 'agent')),
              text: msg.text,
              timestamp: msg.timestamp
            }));
            setMessages(formatted);
          } else {
            setMessages([{ role: 'ai', text: t('ai.greeting') }]);
          }
        } else {
          setMessages([{ role: 'ai', text: t('ai.greeting') }]);
        }
      } catch {
        setMessages([{ role: 'ai', text: t('ai.greeting') }]);
      }
    };

    initSession();
  }, [sessionId]);

  // SSE stream for real-time messages and session status updates
  useEffect(() => {
    if (!sessionId) return;

    const eventSource = new EventSource(`http://localhost:8900/api/catalog/ai/chat/stream/${sessionId}`);

    eventSource.addEventListener('message', (event) => {
      try {
        const msg = JSON.parse(event.data);
        const role = msg.sender === 'user' ? 'user' : (msg.sender === 'bot' ? 'ai' : (msg.sender === 'system' ? 'system' : 'agent'));
        
        setMessages(prev => {
          // Deduplicate by database ID or content match
          const exists = prev.some(m => 
            (m.id && msg.id && m.id === msg.id) || 
            (m.text === msg.text && m.role === role)
          );
          if (exists) return prev;

          return [...prev, {
            id: msg.id,
            role,
            text: msg.text,
            timestamp: msg.timestamp
          }];
        });
      } catch (err) {
        console.error('Error parsing SSE message:', err);
      }
    });

    eventSource.addEventListener('session', (event) => {
      try {
        const sessionData = JSON.parse(event.data);
        if (sessionData.status) {
          setSessionStatus(sessionData.status);
        }
      } catch (err) {
        console.error('Error parsing SSE session:', err);
      }
    });

    eventSource.onerror = (err) => {
      console.error('SSE Error:', err);
    };

    return () => {
      eventSource.close();
    };
  }, [sessionId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const cleanMessageText = (text: string) => {
    if (!text) return '';
    return text
      .replace(/\[ORDER[-_]STEP(?:PER)?\s*:\s*\w+\]/gi, '')
      .replace(/\[PRODUCT(?:S)?\s*:\s*[^\]]+\]/gi, '')
      .replace(/\[AGENT[-_]HANDOFF\]/gi, '')
      .trim();
  };

  const extractOrderStatus = (text: string): string | null => {
    const match = text.match(/\[ORDER[-_]STEP(?:PER)?\s*:\s*(\w+)\]/i);
    return match ? match[1].toUpperCase() : null;
  };

  const handleSend = async (messageText = input) => {
    const textToSend = messageText.trim();
    if (!textToSend) return;

    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: textToSend }]);
    setIsLoading(true);

    try {
      const response = await fetch('http://localhost:8900/api/catalog/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: textToSend, sessionId })
      });

      if (response.ok) {
        const data = await response.json();
        setMessages(prev => [...prev, {
          role: 'ai',
          text: data.response,
          recommendedProducts: data.recommendedProducts
        }]);
        setSessionStatus(data.status);
      } else {
        setMessages(prev => [...prev, { role: 'ai', text: t('ai.error') }]);
      }
    } catch {
      setMessages(prev => [...prev, { role: 'ai', text: t('ai.error') }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleHandoff = async () => {
    if (!sessionId) return;
    setIsLoading(true);
    try {
      const response = await fetch(`http://localhost:8900/api/catalog/ai/handoff?sessionId=${sessionId}`, {
        method: 'POST'
      });
      if (response.ok) {
        const data = await response.json();
        setSessionStatus(data.status);
        setMessages(prev => [...prev, {
          role: 'system',
          text: 'Đang kết nối bạn với nhân viên tư vấn. Vui lòng chờ...'
        }]);
      }
    } catch { /* ignore */ } finally {
      setIsLoading(false);
    }
  };

  const handleAddToCart = async (product: RecommendedProduct) => {
    try {
      await addItem({ id: product.id });
    } catch { /* ignore */ }
  };

  const quickReplies =
    sessionStatus === 'PENDING_SUPPORT' || sessionStatus === 'ACTIVE_SUPPORT'
      ? []
      : [
          { text: '🖱️ Tìm chuột gaming', action: () => handleSend('Tìm chuột gaming') },
          { text: '⌨️ Bàn phím cơ bán chạy', action: () => handleSend('Bàn phím cơ bán chạy') },
          { text: '🏷️ Săn mã giảm giá', action: () => handleSend('Săn mã giảm giá') },
          { text: '🎧 Gặp tư vấn viên', action: handleHandoff },
        ];

  // ─ Render ──────────────────────────────────────────────────────────────────

  return (
    <div className="fixed bottom-8 right-8 z-[100] flex flex-col items-end">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1, height: isMinimized ? '64px' : '560px' }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="mb-4 w-[390px] bg-white/97 backdrop-blur-2xl rounded-[24px] border border-gray-100 shadow-[0_24px_60px_rgba(0,0,0,0.16)] overflow-hidden flex flex-col"
          >
            {/* ── Header ── */}
            <div className="px-4 py-3.5 bg-gradient-to-r from-[#7000FF] via-[#5500cc] to-[#00C8FF] text-white flex items-center justify-between flex-shrink-0">
              <div className="flex items-center gap-3">
                <div className="relative w-10 h-10 rounded-full bg-white/15 backdrop-blur flex items-center justify-center border border-white/25">
                  {sessionStatus === 'ACTIVE_SUPPORT'
                    ? <Headphones size={20} className="text-white animate-pulse" />
                    : <span className="text-lg">🤖</span>
                  }
                  <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-400 border-2 border-[#5500cc] rounded-full" />
                </div>
                <div>
                  <h3 className="font-bold text-[13px] leading-none">
                    {sessionStatus === 'ACTIVE_SUPPORT' ? 'Tư vấn viên Kyubee' : 'Kyubee AI'}
                  </h3>
                  <span className="text-[10px] opacity-80 mt-0.5 block">
                    {sessionStatus === 'ACTIVE_SUPPORT'
                      ? '● Đang trò chuyện trực tiếp'
                      : sessionStatus === 'PENDING_SUPPORT'
                      ? '⏳ Đang kết nối nhân viên...'
                      : `● ${t('ai.online')}`}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button onClick={() => setIsMinimized(!isMinimized)} className="p-1.5 hover:bg-white/15 rounded-lg transition-colors">
                  {isMinimized ? <Maximize2 size={15} /> : <Minus size={15} />}
                </button>
                <button onClick={() => setIsOpen(false)} className="p-1.5 hover:bg-white/15 rounded-lg transition-colors">
                  <X size={15} />
                </button>
              </div>
            </div>

            {!isMinimized && (
              <>
                {/* ── Messages ── */}
                <div className="flex-1 overflow-y-auto px-4 py-3 space-y-4 bg-[#f8f7ff]/40" style={{ scrollbarWidth: 'none' }}>
                  {messages.map((msg, idx) => {
                    const isAi = msg.role === 'ai';
                    const isAgent = msg.role === 'agent';
                    const isSystem = msg.role === 'system';
                    const orderStatus = (isAi || isAgent) ? extractOrderStatus(msg.text) : null;
                    const cleanText = cleanMessageText(msg.text);

                    if (isSystem) {
                      return (
                        <div key={idx} className="flex justify-center my-1">
                          <span className="bg-gray-100 text-gray-500 text-[10px] px-3 py-1 rounded-full border border-gray-200">
                            {cleanText}
                          </span>
                        </div>
                      );
                    }

                    return (
                      <motion.div
                        key={idx}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.25 }}
                        className={`flex ${(isAi || isAgent) ? 'justify-start' : 'justify-end'}`}
                      >
                        {/* Avatar for AI/agent */}
                        {(isAi || isAgent) && (
                          <div className="w-7 h-7 rounded-full bg-gradient-to-br from-[#7000FF] to-[#00C8FF] flex items-center justify-center flex-shrink-0 mt-0.5 mr-2 text-[12px]">
                            {isAgent ? '🎧' : '🤖'}
                          </div>
                        )}

                        <div className="max-w-[80%] flex flex-col gap-1">
                          {/* Message bubble */}
                          <div className={`px-3.5 py-2.5 rounded-[18px] shadow-sm ${
                            (isAi || isAgent)
                              ? 'bg-white border border-gray-100 rounded-tl-sm'
                              : 'bg-gradient-to-br from-[#7000FF] to-[#5500cc] text-white rounded-tr-sm'
                          }`}>
                            {isAgent && (
                              <p className="text-[9px] font-bold text-[#7000FF] uppercase mb-1.5 flex items-center gap-1">
                                <Headphones size={9} /> Nhân viên hỗ trợ
                              </p>
                            )}

                            {/* Render text: markdown for AI, plain for user */}
                            {(isAi || isAgent)
                              ? <MarkdownText text={cleanText} />
                              : <span className="text-[12px] leading-relaxed text-white">{cleanText}</span>
                            }
                          </div>

                          {/* Order stepper outside bubble */}
                          {orderStatus && <OrderStepper status={orderStatus} />}

                          {/* Product carousel outside bubble */}
                          {isAi && msg.recommendedProducts && msg.recommendedProducts.length > 0 && (
                            <ProductCarousel products={msg.recommendedProducts} onAddToCart={handleAddToCart} />
                          )}
                        </div>
                      </motion.div>
                    );
                  })}

                  {/* Loading dots */}
                  {isLoading && (
                    <div className="flex justify-start">
                      <div className="w-7 h-7 rounded-full bg-gradient-to-br from-[#7000FF] to-[#00C8FF] flex items-center justify-center mr-2 text-[12px]">🤖</div>
                      <div className="bg-white border border-gray-100 px-4 py-3 rounded-[18px] rounded-tl-sm shadow-sm flex gap-1.5 items-center">
                        {[0, 0.2, 0.4].map((delay, i) => (
                          <div key={i} className="w-1.5 h-1.5 bg-[#7000FF]/50 rounded-full animate-bounce" style={{ animationDelay: `${delay}s` }} />
                        ))}
                      </div>
                    </div>
                  )}
                  <div ref={messagesEndRef} />
                </div>

                {/* ── Quick Replies ── */}
                {quickReplies.length > 0 && (
                  <div className="px-3 py-2 bg-white border-t border-gray-100 flex gap-1.5 overflow-x-auto" style={{ scrollbarWidth: 'none' }}>
                    {quickReplies.map((reply, idx) => (
                      <button
                        key={idx}
                        onClick={reply.action}
                        className="text-[10px] font-semibold text-gray-700 bg-white hover:bg-[#7000FF]/5 hover:text-[#7000FF] hover:border-[#7000FF]/30 border border-gray-200 rounded-full px-3 py-1.5 whitespace-nowrap transition-all flex-shrink-0 shadow-sm"
                      >
                        {reply.text}
                      </button>
                    ))}
                  </div>
                )}

                {/* ── Input ── */}
                <div className="px-4 pt-3 pb-4 bg-white border-t border-gray-100 flex-shrink-0">
                  <div className="relative flex items-center">
                    <input
                      type="text"
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                      placeholder={
                        sessionStatus === 'PENDING_SUPPORT'
                          ? 'Đang chờ nhân viên phản hồi...'
                          : t('ai.placeholder')
                      }
                      disabled={sessionStatus === 'PENDING_SUPPORT'}
                      className="w-full pl-4 pr-11 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:border-[#7000FF] focus:bg-white focus:ring-2 focus:ring-[#7000FF]/10 text-[12px] transition-all disabled:opacity-50 placeholder:text-gray-400"
                    />
                    <button
                      onClick={() => handleSend()}
                      disabled={sessionStatus === 'PENDING_SUPPORT' || !input.trim()}
                      className="absolute right-2 w-7 h-7 bg-[#7000FF] text-white rounded-lg flex items-center justify-center hover:opacity-90 hover:scale-105 transition-all disabled:opacity-40 disabled:scale-100"
                    >
                      <Send size={13} />
                    </button>
                  </div>

                  {sessionStatus === 'AI_ASSISTING' && (
                    <button
                      onClick={handleHandoff}
                      className="mt-2 w-full flex items-center justify-center gap-1.5 text-[10px] font-semibold text-gray-400 hover:text-[#7000FF] transition-colors py-1 hover:bg-[#7000FF]/5 rounded-lg"
                    >
                      <Headphones size={11} />
                      Bạn muốn chat với tư vấn viên? Kết nối ngay
                      <ArrowRight size={10} />
                    </button>
                  )}
                </div>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Toggle FAB ── */}
      <motion.button
        whileHover={{ scale: 1.06 }}
        whileTap={{ scale: 0.94 }}
        onClick={() => { setIsOpen(!isOpen); setIsMinimized(false); }}
        className="relative w-16 h-16 rounded-full flex items-center justify-center shadow-2xl overflow-hidden"
        style={{ background: isOpen ? '#fff' : 'linear-gradient(135deg, #7000FF, #00C8FF)' }}
      >
        {!isOpen && (
          <motion.span
            className="absolute -top-1 -right-1 w-5 h-5 bg-rose-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center border-2 border-white"
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ repeat: Infinity, duration: 2 }}
          >
            AI
          </motion.span>
        )}
        {isOpen
          ? <X size={26} className="text-[#7000FF]" />
          : <MessageSquare size={26} className="text-white" />
        }
      </motion.button>
    </div>
  );
};

export default AIChatWidget;
