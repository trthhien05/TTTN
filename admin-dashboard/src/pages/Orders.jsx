import React, { useState, useEffect, useCallback } from 'react';
import { useLocation } from 'react-router-dom';
import { Search, Filter, RefreshCw, Eye, Edit2, StickyNote, ChevronLeft, ChevronRight, X, CheckSquare, Square, Trash2, CheckCircle, Truck, Package, Clock, Calendar, CreditCard, User as UserIcon, Phone, Download, Printer } from 'lucide-react';
import api from '../utils/api';
import useSettingsStore from '../store/settingsStore';

const printOrderInvoice = (order) => {
  const printWindow = window.open('', '_blank', 'width=800,height=900');
  const itemsHtml = (order.items || []).map(item => `
    <tr style="border-bottom: 1px solid #ddd;">
      <td style="padding: 10px; text-align: left;">${item.product?.productName || item.productName || 'Sản phẩm'}</td>
      <td style="padding: 10px; text-align: center;">${item.product?.sku || 'N/A'}</td>
      <td style="padding: 10px; text-align: right;">${(item.product?.price || item.price || 0).toLocaleString()}đ</td>
      <td style="padding: 10px; text-align: center;">${item.quantity}</td>
      <td style="padding: 10px; text-align: right; font-weight: bold;">${((item.product?.price || item.price || 0) * item.quantity).toLocaleString()}đ</td>
    </tr>
  `).join('');

  printWindow.document.write(`
    <html>
      <head>
        <title>Hóa đơn đơn hàng #${order.id}</title>
        <style>
          body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; color: #333; padding: 20px; line-height: 1.4; }
          .header { display: flex; justify-content: space-between; border-bottom: 2px solid #333; padding-bottom: 15px; margin-bottom: 20px; }
          .logo { font-size: 24px; font-weight: bold; color: #7000FF; }
          .invoice-title { font-size: 20px; font-weight: bold; text-align: right; }
          .section { display: flex; justify-content: space-between; margin-bottom: 20px; }
          .info-block { width: 48%; }
          .info-title { font-weight: bold; border-bottom: 1px solid #ccc; padding-bottom: 5px; margin-bottom: 10px; text-transform: uppercase; font-size: 12px; color: #666; }
          table { width: 100%; border-collapse: collapse; margin-top: 15px; }
          th { background: #f4f4f4; padding: 10px; font-size: 12px; text-transform: uppercase; border-bottom: 2px solid #ddd; }
          .total-section { display: flex; justify-content: flex-end; margin-top: 20px; font-size: 16px; }
          .total-box { border-top: 2px solid #333; padding-top: 10px; width: 250px; text-align: right; }
          .footer { margin-top: 50px; text-align: center; font-size: 11px; color: #888; border-top: 1px dashed #ccc; padding-top: 15px; }
          @media print {
            body { padding: 0; }
            .no-print { display: none; }
          }
        </style>
      </head>
      <body>
        <div class="header">
          <div>
            <div class="logo">KYUBEE GEAR</div>
            <div style="font-size: 12px; color: #666; margin-top: 4px;">Cửa hàng gaming gear chuyên nghiệp</div>
          </div>
          <div class="invoice-title">
            HÓA ĐƠN BÁN HÀNG
            <div style="font-size: 12px; font-weight: normal; color: #666; margin-top: 4px;">Mã đơn: #${order.id}</div>
            <div style="font-size: 12px; font-weight: normal; color: #666;">Ngày: ${new Date(order.orderedDate).toLocaleDateString('vi-VN')}</div>
          </div>
        </div>

        <div class="section">
          <div class="info-block">
            <div class="info-title">Người nhận hàng</div>
            <div style="font-weight: bold; font-size: 14px;">${order.shippingName}</div>
            <div>SĐT: ${order.shippingPhone}</div>
            <div>Địa chỉ: ${order.shippingAddress}</div>
          </div>
          <div class="info-block" style="text-align: right;">
            <div class="info-title">Thông tin thanh toán</div>
            <div>Phương thức: <strong>${order.paymentMethod === 'COD' ? 'Thanh toán COD' : order.paymentMethod}</strong></div>
            <div>Trạng thái: <strong style="color: ${order.paymentStatus === 'PAID' ? '#10b981' : '#f59e0b'};">${order.paymentStatus === 'PAID' ? 'Đã thanh toán' : 'Chưa thanh toán'}</strong></div>
            <div>Trạng thái đơn: <strong>${order.status}</strong></div>
          </div>
        </div>

        <table>
          <thead>
            <tr>
              <th style="text-align: left;">Tên sản phẩm</th>
              <th style="text-align: center; width: 120px;">Mã SKU</th>
              <th style="text-align: right; width: 120px;">Đơn giá</th>
              <th style="text-align: center; width: 80px;">SL</th>
              <th style="text-align: right; width: 120px;">Thành tiền</th>
            </tr>
          </thead>
          <tbody>
            ${itemsHtml}
          </tbody>
        </table>

        <div class="total-section">
          <div class="total-box">
            <div style="display: flex; justify-content: space-between; margin-bottom: 5px;">
              <span>Tổng tiền hàng:</span>
              <span>${order.total?.toLocaleString()}đ</span>
            </div>
            <div style="display: flex; justify-content: space-between; margin-bottom: 5px;">
              <span>Phí vận chuyển:</span>
              <span>Miễn phí</span>
            </div>
            <div style="display: flex; justify-content: space-between; font-weight: bold; font-size: 18px; margin-top: 10px; color: #7000FF;">
              <span>TỔNG CỘNG:</span>
              <span>${order.total?.toLocaleString()}đ</span>
            </div>
          </div>
        </div>

        <div class="footer">
          Cảm ơn bạn đã mua hàng tại Kyubee Gear!<br>
          Mọi thắc mắc vui lòng liên hệ hotline hoặc gửi email về support@kyubee.com
        </div>

        <script>
          window.onload = function() {
            window.print();
            setTimeout(function() { window.close(); }, 500);
          }
        </script>
      </body>
    </html>
  `);
  printWindow.document.close();
};

const STATUS_FLOW = ['PENDING','PAYMENT_EXPECTED','PAID','PROCESSING','SHIPPING','DELIVERED'];

const StatusBadge = ({ status }) => {
  const { t } = useSettingsStore();
  const STATUS_CONFIG = {
    PENDING:          { color: '#f59e0b', bg: 'rgba(245,158,11,0.1)' },
    PAYMENT_EXPECTED: { color: '#8b5cf6', bg: 'rgba(139,92,246,0.1)' },
    PAID:             { color: '#06b6d4', bg: 'rgba(6,182,212,0.1)' },
    PROCESSING:       { color: '#3b82f6', bg: 'rgba(59,130,246,0.1)' },
    SHIPPING:         { color: '#f97316', bg: 'rgba(249,115,22,0.1)' },
    DELIVERED:        { color: '#10b981', bg: 'rgba(16,185,129,0.1)' },
    CANCELLED:        { color: '#ef4444', bg: 'rgba(239,68,68,0.1)' },
    REFUNDED:         { color: '#6b7280', bg: 'rgba(107,114,128,0.1)' },
  };
  const cfg = STATUS_CONFIG[status] || { color: '#6b7280', bg: 'rgba(107,114,128,0.1)' };
  
  return (
    <span style={{
      padding: '0.25rem 0.75rem', borderRadius: '99px', fontSize: '0.75rem',
      fontWeight: 600, color: cfg.color, background: cfg.bg, whiteSpace: 'nowrap'
    }}>{t(`orders.status.${status.toLowerCase()}`)}</span>
  );
};

// --- Detail Modal ---
const OrderDetailModal = ({ order, onClose, onStatusChange, onNotesSave, onTrackingUpdate, onShippingUpdate }) => {
  const { t } = useSettingsStore();
  const [newStatus, setNewStatus] = useState(order.status);
  const [notes, setNotes] = useState(order.internalNotes || '');
  const [trackingNumber, setTrackingNumber] = useState(order.trackingNumber || '');
  const [carrier, setCarrier] = useState(order.carrier || '');
  const [saving, setSaving] = useState(false);

  const [isEditingShipping, setIsEditingShipping] = useState(false);
  const [shippingName, setShippingName] = useState(order.shippingName || '');
  const [shippingPhone, setShippingPhone] = useState(order.shippingPhone || '');
  const [shippingAddress, setShippingAddress] = useState(order.shippingAddress || '');

  const isShippingEditable = ['PENDING', 'PAYMENT_EXPECTED', 'PAID'].includes(order.status);

  const handleShippingSave = async () => {
    setSaving(true);
    try {
      await api.put(`/api/shop/admin/orders/${order.id}/shipping`, { shippingName, shippingPhone, shippingAddress });
      onShippingUpdate(order.id, { shippingName, shippingPhone, shippingAddress });
      setIsEditingShipping(false);
    } catch (e) {
      alert(e.response?.data?.error || t('products.modal.error_generic'));
    } finally {
      setSaving(false);
    }
  };

  const handleStatusSave = async () => {
    setSaving(true);
    try {
      await api.put(`/api/shop/admin/orders/${order.id}/status`, { status: newStatus });
      onStatusChange(order.id, newStatus);
    } catch (e) { alert(t('products.modal.error_generic')); }
    finally { setSaving(false); }
  };

  const handleTrackingSave = async () => {
    setSaving(true);
    try {
      await api.put(`/api/shop/admin/orders/${order.id}/tracking-number`, { trackingNumber, carrier });
      onTrackingUpdate(order.id, trackingNumber, carrier);
      alert(t('common.save_success') || 'Saved');
    } catch (e) { alert(t('products.modal.error_generic')); }
    finally { setSaving(false); }
  };

  const handleNotesSave = async () => {
    setSaving(true);
    try {
      await api.put(`/api/shop/admin/orders/${order.id}/notes`, { internalNotes: notes });
      onNotesSave(order.id, notes);
    } catch (e) { alert(t('products.modal.error_generic')); }
    finally { setSaving(false); }
  };

  return (
    <div style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.8)', zIndex:1000, display:'flex', alignItems:'center', justifyContent:'center', padding:'1rem' }} onClick={onClose}>
      <div className="glass-card animate-scale-in" style={{ width:'100%', maxWidth:850, maxHeight:'90vh', overflowY:'auto', padding:'2.5rem' }} onClick={e => e.stopPropagation()}>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:'2rem' }}>
          <div>
            <div style={{ fontSize:'0.75rem', color:'var(--accent)', fontWeight:800, marginBottom:'0.25rem', letterSpacing:'0.1em' }}>{t('orders.modal.title')}</div>
            <h2 style={{ fontSize:'1.75rem', fontWeight:800 }}>{t('nav.orders')} #{order.id}</h2>
          </div>
          <div style={{ display:'flex', gap:'0.75rem', alignItems:'center' }}>
            <button onClick={() => printOrderInvoice(order)} style={{ background:'rgba(0,242,255,0.08)', border:'1px solid rgba(0,242,255,0.2)', borderRadius:8, height:40, padding:'0 1rem', display:'flex', alignItems:'center', gap:'0.5rem', color:'var(--accent)', fontWeight:700, fontSize:'0.85rem', cursor:'pointer' }}>
              <Printer size={15}/> In hóa đơn
            </button>
            <button onClick={onClose} style={{ background:'rgba(255,255,255,0.05)', border:'none', borderRadius:'50%', width:40, height:40, display:'flex', alignItems:'center', justifyContent:'center', color:'var(--text-secondary)', cursor:'pointer' }}><X size={20}/></button>
          </div>
        </div>

        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'2rem', marginBottom:'2rem' }}>
          {/* Shipping & Payment */}
          <div style={{ display:'flex', flexDirection:'column', gap:'1.5rem' }}>
            <div className="glass-panel" style={{ padding:'1.5rem' }}>
              <div style={{ display:'flex', justifycontent:'space-between', alignItems:'center', marginBottom:'1.25rem' }}>
                <h3 style={{ fontSize:'0.75rem', fontWeight:800, color:'var(--text-secondary)', letterSpacing:'0.05em', display:'flex', alignItems:'center', gap:'0.5rem', margin:0 }}>
                  <Truck size={14}/> {t('orders.modal.shipping')}
                </h3>
                {isShippingEditable && !isEditingShipping && (
                  <button 
                    onClick={() => setIsEditingShipping(true)}
                    style={{ background:'none', border:'none', color:'var(--accent)', fontSize:'0.75rem', fontWeight:700, cursor:'pointer', marginLeft:'auto' }}
                  >
                    Chỉnh sửa
                  </button>
                )}
              </div>
              
              {isEditingShipping ? (
                <div style={{ display:'flex', flexDirection:'column', gap:'0.5rem' }}>
                  <input 
                    value={shippingName} 
                    onChange={e => setShippingName(e.target.value)} 
                    placeholder="Tên người nhận"
                    style={{ width:'100%', height:34, borderRadius:6, background:'rgba(255,255,255,0.03)', border:'1px solid rgba(255,255,255,0.1)', color:'var(--text-primary)', padding:'0 0.5rem', fontSize:'0.8rem' }}
                  />
                  <input 
                    value={shippingPhone} 
                    onChange={e => setShippingPhone(e.target.value)} 
                    placeholder="Số điện thoại"
                    style={{ width:'100%', height:34, borderRadius:6, background:'rgba(255,255,255,0.03)', border:'1px solid rgba(255,255,255,0.1)', color:'var(--text-primary)', padding:'0 0.5rem', fontSize:'0.8rem' }}
                  />
                  <textarea 
                    value={shippingAddress} 
                    onChange={e => setShippingAddress(e.target.value)} 
                    placeholder="Địa chỉ giao hàng"
                    rows={2}
                    style={{ width:'100%', borderRadius:6, background:'rgba(255,255,255,0.03)', border:'1px solid rgba(255,255,255,0.1)', color:'var(--text-primary)', padding:'0.4rem 0.5rem', fontSize:'0.8rem', resize:'none' }}
                  />
                  <div style={{ display:'flex', gap:'0.5rem', marginTop:'0.25rem' }}>
                    <button 
                      onClick={handleShippingSave} 
                      disabled={saving}
                      style={{ padding:'0.35rem 0.75rem', background:'var(--accent)', color:'#000', border:'none', borderRadius:6, fontSize:'0.75rem', fontWeight:700, cursor:'pointer' }}
                    >
                      Lưu
                    </button>
                    <button 
                      onClick={() => {
                        setShippingName(order.shippingName || '');
                        setShippingPhone(order.shippingPhone || '');
                        setShippingAddress(order.shippingAddress || '');
                        setIsEditingShipping(false);
                      }}
                      style={{ padding:'0.35rem 0.75rem', background:'rgba(255,255,255,0.05)', color:'var(--text-secondary)', border:'none', borderRadius:6, fontSize:'0.75rem', fontWeight:700, cursor:'pointer' }}
                    >
                      Hủy
                    </button>
                  </div>
                </div>
              ) : (
                <div style={{ fontSize:'0.9rem', lineHeight:1.6 }}>
                  <div style={{ fontWeight:700, marginBottom:'0.25rem' }}>{order.shippingName}</div>
                  <div style={{ color:'var(--text-secondary)' }}>{order.shippingAddress}</div>
                  <div style={{ color:'var(--text-secondary)' }}>{order.shippingPhone}</div>
                </div>
              )}
            </div>
            <div className="glass-panel" style={{ padding:'1.5rem' }}>
              <h3 style={{ fontSize:'0.75rem', fontWeight:800, color:'var(--text-secondary)', marginBottom:'1.25rem', letterSpacing:'0.05em', display:'flex', alignItems:'center', gap:'0.5rem' }}>
                <CreditCard size={14}/> {t('orders.table.payment') || 'Payment'}
              </h3>
              <div style={{ fontSize:'0.9rem' }}>
                <div style={{ display:'flex', justifyContent:'space-between', marginBottom:'0.5rem' }}>
                  <span style={{ color:'var(--text-secondary)' }}>{t('orders.payment.method') || 'Method'}:</span>
                  <span style={{ fontWeight:700 }}>{order.paymentMethod === 'COD' ? t('orders.payment.method.cod') : order.paymentMethod}</span>
                </div>
                <div style={{ display:'flex', justifyContent:'space-between' }}>
                  <span style={{ color:'var(--text-secondary)' }}>{t('orders.payment.status') || 'Status'}:</span>
                  <span style={{ fontWeight:700, color: order.paymentStatus === 'PAID' ? '#10b981' : '#f59e0b' }}>
                    {order.paymentStatus === 'PAID' ? t('orders.payment.status.paid') : t('orders.payment.status.unpaid')}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Timeline */}
          <div className="glass-panel" style={{ padding:'1.5rem' }}>
            <h3 style={{ fontSize:'0.75rem', fontWeight:800, color:'var(--text-secondary)', marginBottom:'1.25rem', letterSpacing:'0.05em', display:'flex', alignItems:'center', gap:'0.5rem' }}>
              <Clock size={14}/> {t('orders.modal.timeline') || 'Timeline'}
            </h3>
            <div style={{ display:'flex', flexDirection:'column', gap:'1rem' }}>
              {(order.history || []).length === 0 ? (
                <div style={{ color:'var(--text-secondary)', fontSize:'0.85rem' }}>{t('orders.timeline.empty') || 'No history recorded'}</div>
              ) : order.history.map((h, i) => (
                <div key={i} style={{ display:'flex', gap:'1rem', position:'relative' }}>
                  <div style={{ display:'flex', flexDirection:'column', alignItems:'center' }}>
                    <div style={{ width:10, height:10, borderRadius:'50%', background:'var(--accent)', zIndex:1 }}/>
                    {i < order.history.length - 1 && <div style={{ width:2, flex:1, background:'rgba(255,255,255,0.1)', margin:'0.25rem 0' }}/>}
                  </div>
                  <div>
                    <div style={{ fontSize:'0.85rem', fontWeight:700 }}>{h.status}</div>
                    <div style={{ fontSize:'0.75rem', color:'var(--text-secondary)' }}>{h.message}</div>
                    <div style={{ fontSize:'0.7rem', color:'rgba(255,255,255,0.3)', marginTop:'0.2rem' }}>{new Date(h.timestamp).toLocaleString()} • {h.adminName}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'2rem', marginBottom:'2rem' }}>
          {/* Tracking */}
          <div className="glass-panel" style={{ padding:'1.5rem' }}>
            <h3 style={{ fontSize:'0.75rem', fontWeight:800, color:'var(--text-secondary)', marginBottom:'1rem', letterSpacing:'0.05em' }}>{t('orders.modal.tracking') || 'Tracking'}</h3>
            <div style={{ display:'flex', flexDirection:'column', gap:'0.75rem' }}>
              <input value={carrier} onChange={e => setCarrier(e.target.value)} placeholder={t('orders.modal.carrier_placeholder') || 'Carrier (GHTK, GHN...)'} style={{ width:'100%', height:38, borderRadius:8, background:'rgba(255,255,255,0.03)', border:'1px solid rgba(255,255,255,0.1)', color:'var(--text-primary)', padding:'0 0.75rem' }}/>
              <input value={trackingNumber} onChange={e => setTrackingNumber(e.target.value)} placeholder={t('orders.modal.tracking_placeholder') || 'Tracking ID'} style={{ width:'100%', height:38, borderRadius:8, background:'rgba(255,255,255,0.03)', border:'1px solid rgba(255,255,255,0.1)', color:'var(--text-primary)', padding:'0 0.75rem' }}/>
              <button onClick={handleTrackingSave} disabled={saving} style={{ width:'100%', padding:'0.6rem', background:'rgba(0,242,255,0.1)', color:'var(--accent)', border:'1px solid rgba(0,242,255,0.2)', borderRadius:8, fontWeight:700, cursor:'pointer' }}>{t('orders.modal.save_tracking') || 'Save Tracking'}</button>
            </div>
          </div>
          {/* Products */}
          <div className="glass-panel" style={{ padding:'1.5rem' }}>
            <h3 style={{ fontSize:'0.75rem', fontWeight:800, color:'var(--text-secondary)', marginBottom:'1.25rem', letterSpacing:'0.05em' }}>{t('orders.modal.products')}</h3>
            <div style={{ display:'flex', flexDirection:'column', gap:'0.75rem' }}>
              {(order.items || []).map((item, i) => (
                <div key={i} style={{ display:'flex', justifyContent:'space-between', fontSize:'0.9rem', borderBottom:'1px solid rgba(255,255,255,0.05)', paddingBottom:'0.5rem' }}>
                  <div style={{ display:'flex', gap:'0.75rem' }}>
                    <span style={{ color:'var(--accent)', fontWeight:700 }}>{item.quantity}x</span>
                    <span>{item.product?.productName || item.productName || 'Unknown Product'}</span>
                  </div>
                  <div style={{ fontWeight:700 }}>{(item.product?.price || item.price || 0).toLocaleString()}đ</div>
                </div>
              ))}
              <div style={{ display:'flex', justifyContent:'space-between', marginTop:'0.5rem', fontSize:'1.1rem', fontWeight:800, color:'var(--accent)' }}>
                <span>{t('orders.table.total')}</span>
                <span>{order.total?.toLocaleString()}đ</span>
              </div>
            </div>
          </div>
        </div>

        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'2rem' }}>
          <div>
            <h3 style={{ fontSize:'0.75rem', fontWeight:800, color:'var(--text-secondary)', marginBottom:'1rem', letterSpacing:'0.05em' }}>{t('orders.modal.update_status')}</h3>
            <select value={newStatus} onChange={e => setNewStatus(e.target.value)} style={{ width:'100%', height:42, borderRadius:8, background:'var(--glass-bg)', border:'1px solid var(--glass-border)', color:'var(--text-primary)', padding:'0 0.75rem', marginBottom:'1rem' }}>
              {STATUS_FLOW.concat(['CANCELLED','REFUNDED']).map(s => <option key={s} value={s}>{t('orders.status.' + s.toLowerCase())}</option>)}
            </select>
            <button onClick={handleStatusSave} disabled={saving || newStatus === order.status} style={{
              width:'100%', padding:'0.75rem', background:'var(--accent)', color:'#000', border:'none',
              borderRadius:8, fontWeight:700, cursor: (saving || newStatus === order.status) ? 'not-allowed' : 'pointer', opacity: (saving || newStatus === order.status) ? 0.5 : 1
            }}>{saving ? t('orders.modal.saving') : t('orders.modal.save_status')}</button>
          </div>
          <div>
            <h3 style={{ fontSize:'0.75rem', fontWeight:800, color:'var(--text-secondary)', marginBottom:'1rem', letterSpacing:'0.05em' }}>{t('orders.modal.notes')}</h3>
            <textarea
              value={notes} onChange={e => setNotes(e.target.value)}
              placeholder={t('orders.modal.notes_placeholder')}
              style={{
                width:'100%', background:'rgba(255,255,255,0.03)', border:'1px solid rgba(255,255,255,0.08)',
                borderRadius:8, color:'var(--text-primary)', padding:'0.75rem', fontSize:'0.9rem', resize:'vertical', boxSizing:'border-box', height:80
              }}
            />
            <button onClick={handleNotesSave} disabled={saving} style={{
              marginTop:'0.75rem', padding:'0.5rem 1.5rem', background:'rgba(0,242,255,0.1)',
              color:'var(--accent)', border:'1px solid rgba(0,242,255,0.2)', borderRadius:8, fontWeight:700, cursor:'pointer'
            }}>{saving ? t('orders.modal.saving') : t('orders.modal.save_notes')}</button>
          </div>
        </div>
      </div>
    </div>
  );
};

const CreateOrderModal = ({ onClose, onCreated }) => {
  const { t } = useSettingsStore();
  const [products, setProducts] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(false);
  
  // Selected items in the new order
  const [orderItems, setOrderItems] = useState([]);
  const [selectedProductId, setSelectedProductId] = useState('');
  const [selectedQty, setSelectedQty] = useState(1);

  // Shipping & Payment states
  const [shippingName, setShippingName] = useState('');
  const [shippingPhone, setShippingPhone] = useState('');
  const [shippingAddress, setShippingAddress] = useState('');
  const [carrier, setCarrier] = useState('GHN');
  const [shippingFee, setShippingFee] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState('COD');
  const [paymentStatus, setPaymentStatus] = useState('UNPAID');
  const [saving, setSaving] = useState(false);

  // Fetch catalog products to choose from
  useEffect(() => {
    const fetchCatalogProducts = async () => {
      setLoadingProducts(true);
      try {
        const res = await api.get('/api/catalog/products?size=100');
        setProducts(res.data.content || []);
      } catch (err) {
        console.error('Failed to fetch catalog products', err);
      } finally {
        setLoadingProducts(false);
      }
    };
    fetchCatalogProducts();
  }, []);

  const handleAddItem = () => {
    if (!selectedProductId) return;
    const prod = products.find(p => p.id === Number(selectedProductId));
    if (!prod) return;

    // Check if item already added
    const existing = orderItems.find(item => item.productId === prod.id);
    if (existing) {
      setOrderItems(prev => prev.map(item => 
        item.productId === prod.id ? { ...item, quantity: item.quantity + Number(selectedQty) } : item
      ));
    } else {
      setOrderItems(prev => [...prev, {
        productId: prod.id,
        productName: prod.productName,
        price: prod.price,
        quantity: Number(selectedQty)
      }]);
    }
    setSelectedProductId('');
    setSelectedQty(1);
  };

  const handleRemoveItem = (prodId) => {
    setOrderItems(prev => prev.filter(item => item.productId !== prodId));
  };

  const itemsTotal = orderItems.reduce((acc, item) => acc + (item.price * item.quantity), 0);
  const orderTotal = itemsTotal + Number(shippingFee);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (orderItems.length === 0) {
      alert('Vui lòng chọn ít nhất một sản phẩm!');
      return;
    }
    if (!shippingName.trim() || !shippingPhone.trim() || !shippingAddress.trim()) {
      alert('Vui lòng điền đầy đủ thông tin giao hàng!');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        shippingName,
        shippingPhone,
        shippingAddress,
        carrier,
        shippingFee: Number(shippingFee),
        paymentMethod,
        paymentStatus,
        items: orderItems
      };
      await api.post('/api/shop/admin/orders/create', payload);
      alert('Tạo đơn hàng thành công!');
      onCreated();
    } catch (err) {
      alert(err.response?.data?.error || 'Tạo đơn hàng thất bại!');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.8)', zIndex:1000, display:'flex', alignItems:'center', justifyContent:'center', padding:'1rem' }} onClick={onClose}>
      <div className="glass-card animate-scale-in" style={{ width:'100%', maxWidth:850, maxHeight:'90vh', overflowY:'auto', padding:'2.5rem' }} onClick={e => e.stopPropagation()}>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:'2rem' }}>
          <div>
            <div style={{ fontSize:'0.75rem', color:'var(--accent)', fontWeight:800, marginBottom:'0.25rem', letterSpacing:'0.1em' }}>QUẢN TRỊ VIÊN</div>
            <h2 style={{ fontSize:'1.75rem', fontWeight:800 }}>Tạo đơn hàng mới thủ công</h2>
          </div>
          <button onClick={onClose} style={{ background:'rgba(255,255,255,0.05)', border:'none', borderRadius:'50%', width:40, height:40, display:'flex', alignItems:'center', justifyContent:'center', color:'var(--text-secondary)', cursor:'pointer' }}><X size={20}/></button>
        </div>

        <form onSubmit={handleSubmit} style={{ display:'grid', gridTemplateColumns:'1.2fr 1fr', gap:'2rem' }}>
          {/* Left Side: Product Selector & List */}
          <div style={{ display:'flex', flexDirection:'column', gap:'1.5rem' }}>
            <div className="glass-panel" style={{ padding:'1.5rem' }}>
              <h3 style={{ fontSize:'0.85rem', fontWeight:800, color:'var(--text-secondary)', marginBottom:'1rem', textTransform:'uppercase' }}>Chọn sản phẩm</h3>
              
              <div style={{ display:'flex', gap:'0.5rem', marginBottom:'1rem' }}>
                <select 
                  value={selectedProductId}
                  onChange={e => setSelectedProductId(e.target.value)}
                  style={{ flex:1, height:38, borderRadius:8, background:'var(--glass-bg)', border:'1px solid var(--glass-border)', color:'var(--text-primary)', padding:'0 0.5rem', fontSize:'0.85rem', outline:'none' }}
                >
                  <option value="">-- Chọn sản phẩm trong kho --</option>
                  {products.map(p => (
                    <option key={p.id} value={p.id}>{p.productName} ({p.price?.toLocaleString()}đ)</option>
                  ))}
                </select>
                <input 
                  type="number" 
                  min={1} 
                  value={selectedQty} 
                  onChange={e => setSelectedQty(e.target.value)}
                  style={{ width:60, height:38, borderRadius:8, background:'rgba(255,255,255,0.03)', border:'1px solid var(--glass-border)', color:'var(--text-primary)', textAlign:'center', fontSize:'0.85rem' }}
                />
                <button 
                  type="button" 
                  onClick={handleAddItem}
                  style={{ height:38, padding:'0 1rem', background:'var(--accent)', border:'none', borderRadius:8, color:'#000', fontWeight:700, fontSize:'0.85rem', cursor:'pointer' }}
                >
                  Thêm
                </button>
              </div>

              {/* Added Items List */}
              <div style={{ display:'flex', flexDirection:'column', gap:'0.75rem', marginTop:'1.5rem', maxHeight:250, overflowY:'auto' }}>
                {orderItems.length === 0 ? (
                  <div style={{ color:'var(--text-secondary)', fontSize:'0.85rem', textAlign:'center', padding:'2rem 0' }}>Chưa có sản phẩm nào được chọn</div>
                ) : (
                  orderItems.map((item) => (
                    <div key={item.productId} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', borderBottom:'1px solid rgba(255,255,255,0.05)', paddingBottom:'0.5rem' }}>
                      <div style={{ maxWidth:'60%' }}>
                        <div style={{ fontSize:'0.85rem', fontWeight:600 }}>{item.productName}</div>
                        <div style={{ fontSize:'0.75rem', color:'var(--text-secondary)' }}>{item.price?.toLocaleString()}đ x {item.quantity}</div>
                      </div>
                      <div style={{ display:'flex', gap:'1rem', alignItems:'center' }}>
                        <div style={{ fontSize:'0.85rem', fontWeight:700, color:'var(--accent)' }}>{(item.price * item.quantity).toLocaleString()}đ</div>
                        <button 
                          type="button" 
                          onClick={() => handleRemoveItem(item.productId)}
                          style={{ background:'none', border:'none', color:'var(--error)', cursor:'pointer' }}
                        >
                          <X size={16} />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Price Calculations */}
            <div className="glass-panel" style={{ padding:'1.5rem' }}>
              <div style={{ display:'flex', justifyContent:'space-between', fontSize:'0.9rem', marginBottom:'0.5rem' }}>
                <span style={{ color:'var(--text-secondary)' }}>Tạm tính:</span>
                <span>{itemsTotal.toLocaleString()}đ</span>
              </div>
              <div style={{ display:'flex', justifyContent:'space-between', fontSize:'0.9rem', marginBottom:'0.75rem' }}>
                <span style={{ color:'var(--text-secondary)' }}>Phí vận chuyển:</span>
                <span>{Number(shippingFee).toLocaleString()}đ</span>
              </div>
              <div style={{ display:'flex', justifyContent:'space-between', fontSize:'1.2rem', fontWeight:800, color:'var(--accent)', borderTop:'1px solid var(--glass-border)', paddingTop:'0.75rem' }}>
                <span>Tổng cộng:</span>
                <span>{orderTotal.toLocaleString()}đ</span>
              </div>
            </div>
          </div>

          {/* Right Side: Shipping & Payment Form */}
          <div style={{ display:'flex', flexDirection:'column', gap:'1.5rem' }}>
            <div className="glass-panel" style={{ padding:'1.5rem', display:'flex', flexDirection:'column', gap:'0.85rem' }}>
              <h3 style={{ fontSize:'0.85rem', fontWeight:800, color:'var(--text-secondary)', marginBottom:'0.25rem', textTransform:'uppercase' }}>Thông tin giao nhận</h3>
              
              <div>
                <label style={{ fontSize:'0.75rem', color:'var(--text-secondary)', display:'block', marginBottom:'0.25rem' }}>Họ và tên khách hàng *</label>
                <input 
                  required
                  value={shippingName} 
                  onChange={e => setShippingName(e.target.value)}
                  placeholder="Nguyễn Văn A" 
                  style={{ width:'100%', height:38, borderRadius:8, background:'rgba(255,255,255,0.03)', border:'1px solid var(--glass-border)', color:'var(--text-primary)', padding:'0 0.75rem', fontSize:'0.85rem' }}
                />
              </div>

              <div>
                <label style={{ fontSize:'0.75rem', color:'var(--text-secondary)', display:'block', marginBottom:'0.25rem' }}>Số điện thoại liên lạc *</label>
                <input 
                  required
                  value={shippingPhone} 
                  onChange={e => setShippingPhone(e.target.value)}
                  placeholder="09xxxxxxxx" 
                  style={{ width:'100%', height:38, borderRadius:8, background:'rgba(255,255,255,0.03)', border:'1px solid var(--glass-border)', color:'var(--text-primary)', padding:'0 0.75rem', fontSize:'0.85rem' }}
                />
              </div>

              <div>
                <label style={{ fontSize:'0.75rem', color:'var(--text-secondary)', display:'block', marginBottom:'0.25rem' }}>Địa chỉ nhận hàng *</label>
                <textarea 
                  required
                  value={shippingAddress} 
                  onChange={e => setShippingAddress(e.target.value)}
                  placeholder="Số nhà, Tên đường, Quận, Thành phố..." 
                  rows={2}
                  style={{ width:'100%', borderRadius:8, background:'rgba(255,255,255,0.03)', border:'1px solid var(--glass-border)', color:'var(--text-primary)', padding:'0.5rem 0.75rem', fontSize:'0.85rem', resize:'none' }}
                />
              </div>

              <div>
                <label style={{ fontSize:'0.75rem', color:'var(--text-secondary)', display:'block', marginBottom:'0.25rem' }}>Hãng vận chuyển</label>
                <select 
                  value={carrier} 
                  onChange={e => setCarrier(e.target.value)}
                  style={{ width:'100%', height:38, borderRadius:8, background:'var(--glass-bg)', border:'1px solid var(--glass-border)', color:'var(--text-primary)', padding:'0 0.5rem', fontSize:'0.85rem' }}
                >
                  <option value="GHN">Giao Hàng Nhanh (GHN)</option>
                  <option value="GHTK">Giao Hàng Tiết Kiệm (GHTK)</option>
                  <option value="VIETTEL_POST">Viettel Post</option>
                </select>
              </div>

              <div>
                <label style={{ fontSize:'0.75rem', color:'var(--text-secondary)', display:'block', marginBottom:'0.25rem' }}>Phí vận chuyển (đ)</label>
                <input 
                  type="number"
                  min={0}
                  value={shippingFee} 
                  onChange={e => setShippingFee(e.target.value)}
                  style={{ width:'100%', height:38, borderRadius:8, background:'rgba(255,255,255,0.03)', border:'1px solid var(--glass-border)', color:'var(--text-primary)', padding:'0 0.75rem', fontSize:'0.85rem' }}
                />
              </div>

              <div>
                <label style={{ fontSize:'0.75rem', color:'var(--text-secondary)', display:'block', marginBottom:'0.25rem' }}>Phương thức thanh toán</label>
                <select 
                  value={paymentMethod} 
                  onChange={e => setPaymentMethod(e.target.value)}
                  style={{ width:'100%', height:38, borderRadius:8, background:'var(--glass-bg)', border:'1px solid var(--glass-border)', color:'var(--text-primary)', padding:'0 0.5rem', fontSize:'0.85rem' }}
                >
                  <option value="COD">Thanh toán COD</option>
                  <option value="BANK_TRANSFER">Chuyển khoản ngân hàng</option>
                </select>
              </div>

              <div>
                <label style={{ fontSize:'0.75rem', color:'var(--text-secondary)', display:'block', marginBottom:'0.25rem' }}>Trạng thái thanh toán</label>
                <select 
                  value={paymentStatus} 
                  onChange={e => setPaymentStatus(e.target.value)}
                  style={{ width:'100%', height:38, borderRadius:8, background:'var(--glass-bg)', border:'1px solid var(--glass-border)', color:'var(--text-primary)', padding:'0 0.5rem', fontSize:'0.85rem' }}
                >
                  <option value="UNPAID">Chưa thanh toán</option>
                  <option value="PAID">Đã thanh toán</option>
                </select>
              </div>
            </div>

            <button 
              type="submit" 
              disabled={saving}
              style={{
                width:'100%', padding:'0.85rem', background:'var(--accent)', color:'#000', border:'none',
                borderRadius:10, fontWeight:800, cursor: saving ? 'not-allowed' : 'pointer', fontSize:'0.95rem'
              }}
            >
              {saving ? 'Đang tạo đơn...' : 'Xác nhận tạo đơn'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// --- Main Page ---
const Orders = () => {
  const { t, settings } = useSettingsStore();
  const [orders, setOrders] = useState([]);
  const [counts, setCounts] = useState({});
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [selectedIds, setSelectedIds] = useState([]);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const location = useLocation();
  const [filters, setFilters] = useState(() => {
    const params = new URLSearchParams(location.search);
    return { query: '', status: '', fromDate: '', toDate: '', minTotal: '', maxTotal: '', userId: params.get('userId') || '' };
  });
  const [activeFilters, setActiveFilters] = useState(() => {
    const params = new URLSearchParams(location.search);
    return { userId: params.get('userId') || '', minTotal: '', maxTotal: '' };
  });

  const fetchCounts = async () => {
    try {
      const res = await api.get('/api/shop/admin/orders/counts');
      setCounts(res.data);
    } catch (e) { console.error(e); }
  };

  const fetchOrders = useCallback(async (pg = 0, flt = activeFilters) => {
    setLoading(true);
    try {
      const params = { page: pg, size: 20, ...flt, sortBy: 'id', sortDir: 'DESC' };
      // Handle multi-search query
      if (flt.query) {
        if (/^\d+$/.test(flt.query)) params.orderId = flt.query;
        else if (flt.query.startsWith('0')) params.customerPhone = flt.query;
        else params.customerName = flt.query;
      }
      Object.keys(params).forEach(k => !params[k] && delete params[k]);
      const res = await api.get('/api/shop/admin/orders', { params });
      setOrders(res.data.content || []);
      setTotal(res.data.totalElements || 0);
      fetchCounts();
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  }, [activeFilters]);

  useEffect(() => { fetchOrders(page, activeFilters); }, [page, fetchOrders]);

  const applyFilters = () => { setPage(0); setActiveFilters(filters); fetchOrders(0, filters); };
  const clearFilters = () => { const empty = { query:'', status:'', fromDate:'', toDate:'', minTotal:'', maxTotal:'', userId:'' }; setFilters(empty); setActiveFilters(empty); fetchOrders(0, empty); };

  const handleBulkStatus = async (status) => {
    if (!window.confirm(`Update ${selectedIds.length} orders to ${status}?`)) return;
    try {
      await api.post('/api/shop/admin/orders/bulk-status', { ids: selectedIds, status });
      setSelectedIds([]);
      fetchOrders(page);
    } catch (e) { alert(t('products.modal.error_generic') || 'Bulk update failed'); }
  };

  const handleExport = async () => {
    try {
      const params = { ...activeFilters };
      if (params.query) {
        if (/^\d+$/.test(params.query)) params.orderId = params.query;
        else if (params.query.startsWith('0')) params.customerPhone = params.query;
        else params.customerName = params.query;
      }
      delete params.query;
      
      const res = await api.get('/api/shop/admin/orders/export', { params, responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `orders_report_${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (e) { alert(t('products.modal.error_generic') || 'Export failed'); }
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === orders.length) setSelectedIds([]);
    else setSelectedIds(orders.map(o => o.id));
  };

  const toggleSelect = (id) => {
    if (selectedIds.includes(id)) setSelectedIds(p => p.filter(x => x !== id));
    else setSelectedIds(p => [...p, id]);
  };

  const totalPages = Math.ceil(total / 20);

  const TABS = [
    { id: '', label: t('orders.status.all') || 'All' },
    { id: 'PENDING', label: t('orders.status.pending'), count: counts.PENDING },
    { id: 'PAID', label: t('orders.status.paid'), count: counts.PAID },
    { id: 'PROCESSING', label: t('orders.status.processing'), count: counts.PROCESSING },
    { id: 'SHIPPING', label: t('orders.status.shipping'), count: counts.SHIPPING },
    { id: 'DELIVERED', label: t('orders.status.delivered'), count: counts.DELIVERED },
    { id: 'CANCELLED', label: t('orders.status.cancelled'), count: counts.CANCELLED },
  ];

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div style={{ marginBottom:'2rem', display:'flex', justifyContent:'space-between', alignItems:'flex-end' }}>
        <div>
          <h1 style={{ fontSize:'2rem', fontWeight:800, letterSpacing:'-0.02em' }}>
            <span style={{ color:'var(--accent)' }}>{t('nav.orders').split(' ')[0]}</span> {t('nav.orders').split(' ').slice(1).join(' ')}
          </h1>
          <p style={{ color:'var(--text-secondary)', fontSize:'0.9rem', marginTop:'0.25rem' }}>{total.toLocaleString()} {t('nav.orders').toLowerCase()}</p>
        </div>
        <div style={{ display:'flex', gap:'0.75rem' }}>
          <button onClick={() => setIsCreateModalOpen(true)} style={{ display:'flex', alignItems:'center', gap:'0.5rem', padding:'0.6rem 1.25rem', background:'var(--accent)', border:'none', borderRadius:10, color:'#000', cursor:'pointer', fontWeight:700, fontSize:'0.875rem' }}>
            + Tạo đơn hàng
          </button>
          <button onClick={() => fetchOrders(page)} style={{ display:'flex', alignItems:'center', gap:'0.5rem', padding:'0.6rem 1.25rem', background:'rgba(255,255,255,0.05)', border:'1px solid rgba(255,255,255,0.1)', borderRadius:10, color:'var(--text-secondary)', cursor:'pointer', fontWeight:600, fontSize:'0.875rem' }}>
            <RefreshCw size={16}/> {t('common.refresh')}
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display:'flex', gap:'0.5rem', marginBottom:'1.5rem', overflowX:'auto', paddingBottom:'0.5rem' }}>
        {TABS.map(tab => (
          <button
            key={tab.id}
            onClick={() => { setFilters(p => ({...p, status: tab.id})); setPage(0); setActiveFilters(p => ({...p, status: tab.id})); }}
            style={{
              padding:'0.75rem 1.25rem', borderRadius:12, background: activeFilters.status === tab.id ? 'var(--accent)' : 'rgba(255,255,255,0.03)',
              color: activeFilters.status === tab.id ? '#000' : 'var(--text-secondary)', border:'1px solid ' + (activeFilters.status === tab.id ? 'var(--accent)' : 'rgba(255,255,255,0.08)'),
              fontWeight:700, fontSize:'0.85rem', cursor:'pointer', whiteSpace:'nowrap', display:'flex', alignItems:'center', gap:'0.5rem', transition:'all 0.2s'
            }}
          >
            {tab.label}
            {tab.count > 0 && <span style={{ background: activeFilters.status === tab.id ? 'rgba(0,0,0,0.1)' : 'rgba(255,255,255,0.1)', padding:'0.1rem 0.4rem', borderRadius:6, fontSize:'0.7rem' }}>{tab.count}</span>}
          </button>
        ))}
      </div>

      {/* Search & Bulk */}
      <div style={{ display:'flex', gap:'1rem', marginBottom:'1.5rem', flexWrap:'wrap', alignItems:'center' }}>
        <div className="glass-card" style={{ flex:1, display:'flex', gap:'1rem', alignItems:'center', padding:'0.75rem 1.25rem' }}>
          <div style={{ position:'relative', flex:1 }}>
            <Search size={16} style={{ position:'absolute', left:12, top:'50%', transform:'translateY(-50%)', color:'var(--text-secondary)' }}/>
            <input 
              value={filters.query} 
              onChange={e => setFilters(p => ({...p, query: e.target.value}))} 
              onKeyDown={e => e.key === 'Enter' && applyFilters()}
              placeholder={t('orders.search.placeholder') || "Search ID, Customer, Phone..."} 
              style={{ paddingLeft:'2.5rem', height:42, fontSize:'0.9rem', width:'100%', borderRadius:10, background:'rgba(0,0,0,0.2)', border:'1px solid rgba(255,255,255,0.1)', color:'var(--text-primary)' }}
            />
          </div>
          <div style={{ display:'flex', gap:'0.5rem', alignItems:'center' }}>
            <Calendar size={16} style={{ color:'var(--text-secondary)' }}/>
            <input type="date" value={filters.fromDate} onChange={e => setFilters(p => ({...p, fromDate: e.target.value}))} style={{ height:42, borderRadius:8, background:'rgba(0,0,0,0.2)', border:'1px solid rgba(255,255,255,0.1)', color:'var(--text-primary)', padding:'0 0.5rem', fontSize:'0.8rem' }}/>
            <span style={{ color:'var(--text-secondary)' }}>-</span>
            <input type="date" value={filters.toDate} onChange={e => setFilters(p => ({...p, toDate: e.target.value}))} style={{ height:42, borderRadius:8, background:'rgba(0,0,0,0.2)', border:'1px solid rgba(255,255,255,0.1)', color:'var(--text-primary)', padding:'0 0.5rem', fontSize:'0.8rem' }}/>
          </div>
          <div style={{ display:'flex', gap:'0.4rem', alignItems:'center' }}>
            <span style={{ fontSize:'0.75rem', color:'var(--text-secondary)' }}>Giá từ:</span>
            <input type="number" placeholder="Min" value={filters.minTotal} onChange={e => setFilters(p => ({...p, minTotal: e.target.value}))} style={{ width: 85, height: 42, borderRadius: 8, background:'rgba(0,0,0,0.2)', border:'1px solid rgba(255,255,255,0.1)', color:'var(--text-primary)', padding:'0 0.5rem', fontSize:'0.8rem' }}/>
            <span style={{ color:'var(--text-secondary)' }}>-</span>
            <input type="number" placeholder="Max" value={filters.maxTotal} onChange={e => setFilters(p => ({...p, maxTotal: e.target.value}))} style={{ width: 85, height: 42, borderRadius: 8, background:'rgba(0,0,0,0.2)', border:'1px solid rgba(255,255,255,0.1)', color:'var(--text-primary)', padding:'0 0.5rem', fontSize:'0.8rem' }}/>
          </div>
          <button onClick={applyFilters} style={{ height:42, padding:'0 1.5rem', background:'var(--accent)', color:'#000', border:'none', borderRadius:10, fontWeight:800, cursor:'pointer' }}>{t('common.filter') || 'Filter'}</button>
          <button onClick={handleExport} style={{ display:'flex', alignItems:'center', gap:'0.5rem', padding:'0.6rem 1.25rem', background:'rgba(16,185,129,0.1)', border:'1px solid rgba(16,185,129,0.2)', borderRadius:10, color:'#10b981', cursor:'pointer', fontWeight:700, fontSize:'0.85rem' }}>
            <Download size={16}/> {t('common.export') || 'Export'}
          </button>
          <button onClick={clearFilters} style={{ color:'var(--text-secondary)', background:'none', border:'none', cursor:'pointer' }}><X size={20}/></button>
        </div>

        {selectedIds.length > 0 && (
          <div className="glass-card animate-slide-up" style={{ padding:'0.75rem 1.5rem', background:'rgba(0,242,255,0.1)', border:'1px solid var(--accent)', display:'flex', alignItems:'center', gap:'1.5rem' }}>
            <span style={{ fontWeight:800, fontSize:'0.9rem', color:'var(--accent)' }}>{selectedIds.length} {t('orders.bulk.selected') || 'Selected'}</span>
            <div style={{ display:'flex', gap:'0.5rem' }}>
              <button onClick={() => handleBulkStatus('PROCESSING')} style={{ padding:'0.5rem 1rem', background:'#3b82f6', color:'#fff', border:'none', borderRadius:8, fontSize:'0.75rem', fontWeight:700, cursor:'pointer' }}>{t('orders.bulk.confirm') || 'Confirm'}</button>
              <button onClick={() => handleBulkStatus('SHIPPING')} style={{ padding:'0.5rem 1rem', background:'#f97316', color:'#fff', border:'none', borderRadius:8, fontSize:'0.75rem', fontWeight:700, cursor:'pointer' }}>{t('orders.bulk.ship') || 'Ship'}</button>
              <button onClick={() => handleBulkStatus('CANCELLED')} style={{ padding:'0.5rem 1rem', background:'#ef4444', color:'#fff', border:'none', borderRadius:8, fontSize:'0.75rem', fontWeight:700, cursor:'pointer' }}>{t('orders.bulk.cancel') || 'Cancel'}</button>
            </div>
          </div>
        )}
      </div>

      {/* Table */}
      <div className="glass-card" style={{ padding:0, overflow:'hidden' }}>
        {loading ? <div style={{ padding:'4rem', textAlign:'center', color:'var(--text-secondary)' }}>{t('common.loading')}</div> : (
          <div style={{ overflowX:'auto' }}>
            <table style={{ width:'100%', borderCollapse:'collapse' }}>
              <thead>
                <tr style={{ borderBottom:'1px solid rgba(255,255,255,0.06)', background:'rgba(255,255,255,0.02)' }}>
                  <th style={{ padding:'1rem 1.25rem', textAlign:'left' }}>
                    <button onClick={toggleSelectAll} style={{ background:'none', border:'none', color:'var(--accent)', cursor:'pointer' }}>
                      {selectedIds.length === orders.length && orders.length > 0 ? <CheckSquare size={18}/> : <Square size={18}/>}
                    </button>
                  </th>
                  <th style={{ padding:'1rem 1.25rem', textAlign:'left', fontSize:'0.75rem', color:'var(--text-secondary)', fontWeight:700, textTransform:'uppercase' }}>{t('orders.table.id')}</th>
                  <th style={{ padding:'1rem 1.25rem', textAlign:'left', fontSize:'0.75rem', color:'var(--text-secondary)', fontWeight:700, textTransform:'uppercase' }}>{t('orders.table.customer') || 'Customer'}</th>
                  <th style={{ padding:'1rem 1.25rem', textAlign:'left', fontSize:'0.75rem', color:'var(--text-secondary)', fontWeight:700, textTransform:'uppercase' }}>{t('orders.table.payment') || 'Payment'}</th>
                  <th style={{ padding:'1rem 1.25rem', textAlign:'left', fontSize:'0.75rem', color:'var(--text-secondary)', fontWeight:700, textTransform:'uppercase' }}>{t('orders.table.total')}</th>
                  <th style={{ padding:'1rem 1.25rem', textAlign:'left', fontSize:'0.75rem', color:'var(--text-secondary)', fontWeight:700, textTransform:'uppercase' }}>{t('orders.table.status')}</th>
                  <th style={{ padding:'1rem 1.25rem', textAlign:'left', fontSize:'0.75rem', color:'var(--text-secondary)', fontWeight:700, textTransform:'uppercase' }}>{t('orders.table.actions')}</th>
                </tr>
              </thead>
              <tbody>
                {orders.length === 0 ? (
                  <tr><td colSpan={7} style={{ padding:'4rem', textAlign:'center', color:'var(--text-secondary)' }}>{t('common.no_results')}</td></tr>
                ) : orders.map(order => (
                  <tr key={order.id} style={{ borderBottom:'1px solid rgba(255,255,255,0.04)', background: selectedIds.includes(order.id) ? 'rgba(0,242,255,0.05)' : 'transparent' }}
                    onMouseOver={e => !selectedIds.includes(order.id) && (e.currentTarget.style.background = 'rgba(255,255,255,0.02)')}
                    onMouseOut={e => !selectedIds.includes(order.id) && (e.currentTarget.style.background = 'transparent')}>
                    <td style={{ padding:'1rem 1.25rem' }}>
                      <button onClick={() => toggleSelect(order.id)} style={{ background:'none', border:'none', color: selectedIds.includes(order.id) ? 'var(--accent)' : 'rgba(255,255,255,0.2)', cursor:'pointer' }}>
                        {selectedIds.includes(order.id) ? <CheckSquare size={18}/> : <Square size={18}/>}
                      </button>
                    </td>
                    <td style={{ padding:'1rem 1.25rem' }}>
                      <div style={{ fontWeight:700, color:'var(--accent)', fontFamily:'monospace' }}>#{order.id}</div>
                      <div style={{ fontSize:'0.7rem', color:'var(--text-secondary)' }}>
                        {new Date(order.orderedDate).toLocaleDateString()} {new Date(order.orderedDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </td>
                    <td style={{ padding:'1rem 1.25rem' }}>
                      <div style={{ fontWeight:600, fontSize:'0.9rem' }}>{order.shippingName}</div>
                      <div style={{ fontSize:'0.75rem', color:'var(--text-secondary)', display:'flex', alignItems:'center', gap:'0.3rem', marginBottom:'0.25rem' }}><Phone size={10}/> {order.shippingPhone}</div>
                      
                      {/* Inline Product Summary */}
                      <div style={{ display:'flex', flexDirection:'column', gap:'0.15rem', marginTop:'0.25rem' }}>
                        {(order.items || []).slice(0, 3).map((item, itemIdx) => (
                          <div key={itemIdx} style={{ fontSize:'0.7rem', color:'var(--text-secondary)', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap', maxWidth:'220px' }}>
                            • {item.product?.productName || item.productName || 'Sản phẩm'} <span style={{ color:'var(--accent)', fontWeight:700 }}>(x{item.quantity})</span>
                          </div>
                        ))}
                        {(order.items || []).length > 3 && (
                          <div style={{ fontSize:'0.65rem', color:'var(--accent)', fontStyle:'italic' }}>...và {(order.items || []).length - 3} sản phẩm khác</div>
                        )}
                      </div>
                    </td>
                    <td style={{ padding:'1rem 1.25rem' }}>
                      <div style={{ fontSize:'0.85rem', fontWeight:700 }}>{order.paymentMethod === 'COD' ? t('orders.payment.method.cod') : order.paymentMethod}</div>
                      <div style={{ fontSize:'0.7rem', color: order.paymentStatus === 'PAID' ? '#10b981' : '#f59e0b', fontWeight:600 }}>
                        {order.paymentStatus === 'PAID' ? t('orders.payment.status.paid') : t('orders.payment.status.unpaid')}
                      </div>
                    </td>
                    <td style={{ padding:'1rem 1.25rem', fontWeight:800, color:'#10b981' }}>{order.total?.toLocaleString()}đ</td>
                    <td style={{ padding:'1rem 1.25rem' }}><StatusBadge status={order.status}/></td>
                    <td style={{ padding:'1rem 1.25rem' }}>
                      <div style={{ display:'flex', gap:'0.5rem', alignItems:'center' }}>
                        <button onClick={() => setSelectedOrder(order)} style={{ background:'rgba(255,255,255,0.05)', border:'1px solid rgba(255,255,255,0.1)', color:'var(--text-primary)', padding:'0.4rem 0.8rem', borderRadius:8, cursor:'pointer', fontSize:'0.8rem', fontWeight:600, display:'inline-flex', alignItems:'center', gap:'0.4rem' }}>
                          <Eye size={14}/> {t('common.details') || 'Details'}
                        </button>
                        <button onClick={() => printOrderInvoice(order)} style={{ background:'rgba(0,242,255,0.05)', border:'1px solid rgba(0,242,255,0.1)', color:'var(--accent)', padding:'0.4rem', borderRadius:8, cursor:'pointer', display:'inline-flex', alignItems:'center', justifyContent:'center' }} title="In hóa đơn">
                          <Printer size={14}/>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {totalPages > 1 && (
          <div style={{ display:'flex', justifyContent:'center', alignItems:'center', gap:'1rem', padding:'1.25rem', borderTop:'1px solid rgba(255,255,255,0.06)' }}>
            <button onClick={() => setPage(p => Math.max(0,p-1))} disabled={page===0} style={{ background:'rgba(255,255,255,0.05)', border:'1px solid rgba(255,255,255,0.08)', color:'var(--text-primary)', padding:'0.5rem 0.75rem', borderRadius:8, cursor:page===0?'not-allowed':'pointer', opacity:page===0?0.4:1 }}><ChevronLeft size={16}/></button>
            <span style={{ color:'var(--text-secondary)', fontSize:'0.875rem' }}>{t('common.showing')} {page+1} / {totalPages}</span>
            <button onClick={() => setPage(p => Math.min(totalPages-1,p+1))} disabled={page>=totalPages-1} style={{ background:'rgba(255,255,255,0.05)', border:'1px solid rgba(255,255,255,0.08)', color:'var(--text-primary)', padding:'0.5rem 0.75rem', borderRadius:8, cursor:page>=totalPages-1?'not-allowed':'pointer', opacity:page>=totalPages-1?0.4:1 }}><ChevronRight size={16}/></button>
          </div>
        )}
      </div>

      {selectedOrder && (
        <OrderDetailModal
          order={selectedOrder}
          onClose={() => setSelectedOrder(null)}
          onStatusChange={(id, st) => {
            setOrders(prev => prev.map(o => o.id === id ? { ...o, status: st } : o));
            setSelectedOrder(prev => ({ ...prev, status: st }));
            fetchCounts();
          }}
          onNotesSave={(id, nt) => {
            setOrders(prev => prev.map(o => o.id === id ? { ...o, internalNotes: nt } : o));
            setSelectedOrder(prev => ({ ...prev, internalNotes: nt }));
          }}
          onTrackingUpdate={(id, num, car) => {
            setOrders(prev => prev.map(o => o.id === id ? { ...o, trackingNumber: num, carrier: car } : o));
            setSelectedOrder(prev => ({ ...prev, trackingNumber: num, carrier: car }));
          }}
          onShippingUpdate={(id, data) => {
            setOrders(prev => prev.map(o => o.id === id ? { ...o, ...data } : o));
            setSelectedOrder(prev => ({ ...prev, ...data }));
          }}
        />
      )}

      {isCreateModalOpen && (
        <CreateOrderModal
          onClose={() => setIsCreateModalOpen(false)}
          onCreated={() => {
            setIsCreateModalOpen(false);
            fetchOrders(0);
          }}
        />
      )}
    </div>
  );
};

export default Orders;
