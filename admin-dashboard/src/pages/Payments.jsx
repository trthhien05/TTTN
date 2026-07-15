import React, { useState, useEffect, useCallback } from 'react';
import { 
  Search, 
  RefreshCw, 
  Eye, 
  X, 
  ChevronLeft, 
  ChevronRight, 
  CreditCard, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  TrendingUp, 
  DollarSign,
  AlertCircle
} from 'lucide-react';
import api from '../utils/api';
import useSettingsStore from '../store/settingsStore';

const StatusBadge = ({ status }) => {
  const { t } = useSettingsStore();
  const STATUS_CONFIG = {
    COMPLETED: { color: '#10b981', bg: 'rgba(16,185,129,0.1)', icon: <CheckCircle2 size={12}/> },
    PENDING:   { color: '#f59e0b', bg: 'rgba(245,158,11,0.1)', icon: <Clock size={12}/> },
    FAILED:    { color: '#ef4444', bg: 'rgba(239,68,68,0.1)', icon: <XCircle size={12}/> },
    REFUNDED:  { color: '#6b7280', bg: 'rgba(107,114,128,0.1)', icon: <RefreshCw size={12}/> },
    INVALID_SIGNATURE: { color: '#ef4444', bg: 'rgba(239,68,68,0.1)', icon: <AlertCircle size={12}/> },
  };
  const cfg = STATUS_CONFIG[status] || { color: '#6b7280', bg: 'rgba(107,114,128,0.1)', icon: null };
  
  return (
    <span style={{
      padding: '0.35rem 0.75rem', borderRadius: '12px', fontSize: '0.7rem',
      fontWeight: 700, color: cfg.color, background: cfg.bg, whiteSpace: 'nowrap',
      display: 'inline-flex', alignItems: 'center', gap: '0.4rem', border: `1px solid ${cfg.color}33`
    }}>
      {cfg.icon}
      {t(`payments.status.${status.toLowerCase()}`) || status}
    </span>
  );
};

const renderRawResponse = (raw) => {
  if (!raw) return 'No data';
  try {
    const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
    return JSON.stringify(parsed, null, 2);
  } catch (e) {
    return raw;
  }
};

const PaymentDetailModal = ({ payment, onClose, onStatusUpdate }) => {
  const { t } = useSettingsStore();
  const [newStatus, setNewStatus] = useState(payment.status);
  const [saving, setSaving] = useState(false);

  const handleStatusSave = async () => {
    setSaving(true);
    try {
      await api.put(`/api/payments/admin/${payment.id}/status`, { status: newStatus });
      onStatusUpdate(payment.id, newStatus);
      alert('Cập nhật trạng thái thanh toán thành công!');
    } catch (e) {
      alert('Cập nhật trạng thái thanh toán thất bại!');
    } finally {
      setSaving(false);
    }
  };
  
  return (
    <div style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.8)', zIndex:1000, display:'flex', alignItems:'center', justifyContent:'center', padding:'1rem' }} onClick={onClose}>
      <div className="glass-card animate-scale-in" style={{ width:'100%', maxWidth:700, maxHeight:'90vh', overflowY:'auto', padding:'2.5rem' }} onClick={e => e.stopPropagation()}>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:'2rem' }}>
          <div>
            <div style={{ fontSize:'0.75rem', color:'var(--accent)', fontWeight:800, marginBottom:'0.25rem', letterSpacing:'0.1em' }}>{t('payments.modal.title')}</div>
            <h2 style={{ fontSize:'1.75rem', fontWeight:800 }}>{t('payments.modal.payment_id')}{payment.id}</h2>
          </div>
          <button onClick={onClose} style={{ background:'rgba(255,255,255,0.05)', border:'none', borderRadius:'50%', width:40, height:40, display:'flex', alignItems:'center', justifyContent:'center', color:'var(--text-secondary)', cursor:'pointer' }}><X size={20}/></button>
        </div>

        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'1.5rem', marginBottom:'2rem' }}>
          <div className="glass-panel" style={{ padding:'1.25rem' }}>
            <div style={{ fontSize:'0.75rem', color:'var(--text-secondary)', marginBottom:'0.5rem', fontWeight:700, textTransform:'uppercase' }}>{t('payments.modal.order_id')}</div>
            <div style={{ fontSize:'1.1rem', fontWeight:800, color:'var(--accent)' }}>#{payment.orderId}</div>
          </div>
          <div className="glass-panel" style={{ padding:'1.25rem' }}>
            <div style={{ fontSize:'0.75rem', color:'var(--text-secondary)', marginBottom:'0.5rem', fontWeight:700, textTransform:'uppercase' }}>{t('payments.modal.gateway_id')}</div>
            <div style={{ fontSize:'1rem', fontWeight:700, fontFamily:'monospace' }}>{payment.transactionId || 'N/A'}</div>
          </div>
          <div className="glass-panel" style={{ padding:'1.25rem' }}>
            <div style={{ fontSize:'0.75rem', color:'var(--text-secondary)', marginBottom:'0.5rem', fontWeight:700, textTransform:'uppercase' }}>{t('payments.modal.amount')}</div>
            <div style={{ fontSize:'1.1rem', fontWeight:800, color:'#10b981' }}>{payment.amount?.toLocaleString()}đ</div>
          </div>
          <div className="glass-panel" style={{ padding:'1.25rem' }}>
            <div style={{ fontSize:'0.75rem', color:'var(--text-secondary)', marginBottom:'0.5rem', fontWeight:700, textTransform:'uppercase' }}>{t('payments.modal.status')}</div>
            <StatusBadge status={payment.status}/>
          </div>
        </div>

        <div className="glass-panel" style={{ padding:'1.5rem', marginBottom:'2rem' }}>
          <h3 style={{ fontSize:'0.85rem', fontWeight:800, marginBottom:'1rem' }}>{t('payments.modal.customer_info')}</h3>
          <div style={{ display:'flex', justifyContent:'space-between', marginBottom:'0.5rem' }}>
            <span style={{ color:'var(--text-secondary)' }}>Email:</span>
            <span style={{ fontWeight:700 }}>{payment.customerEmail || 'N/A'}</span>
          </div>
          <div style={{ display:'flex', justifyContent:'space-between' }}>
            <span style={{ color:'var(--text-secondary)' }}>{t('payments.table.method')}:</span>
            <span style={{ fontWeight:700 }}>{payment.paymentMethod}</span>
          </div>
        </div>

        {/* Manual Status Modification Panel */}
        <div className="glass-panel" style={{ padding:'1.5rem', marginBottom:'2rem' }}>
          <h3 style={{ fontSize:'0.85rem', fontWeight:800, marginBottom:'1rem' }}>Cập nhật trạng thái thanh toán (Quyền Admin)</h3>
          <div style={{ display:'flex', gap:'1rem', alignItems:'center' }}>
            <select 
              value={newStatus} 
              onChange={e => setNewStatus(e.target.value)}
              style={{ flex:1, height:42, borderRadius:8, background:'var(--glass-bg)', border:'1px solid var(--glass-border)', color:'var(--text-primary)', padding:'0 0.75rem', outline:'none' }}
            >
              <option value="PENDING">Chờ xử lý (PENDING)</option>
              <option value="COMPLETED">Hoàn thành (COMPLETED)</option>
              <option value="FAILED">Thất bại (FAILED)</option>
              <option value="REFUNDED">Hoàn tiền (REFUNDED)</option>
            </select>
            <button 
              onClick={handleStatusSave} 
              disabled={saving || newStatus === payment.status}
              style={{ 
                height:42, padding:'0 1.5rem', background:'var(--accent)', color:'#000', 
                border:'none', borderRadius:8, fontWeight:800, 
                cursor: (saving || newStatus === payment.status) ? 'not-allowed' : 'pointer',
                opacity: (saving || newStatus === payment.status) ? 0.5 : 1
              }}
            >
              {saving ? 'Đang lưu...' : 'Lưu thay đổi'}
            </button>
          </div>
        </div>

        <div className="glass-panel" style={{ padding:'1.5rem' }}>
          <h3 style={{ fontSize:'0.85rem', fontWeight:800, marginBottom:'1rem' }}>{t('payments.modal.raw_response')}</h3>
          <pre style={{ 
            background:'rgba(0,0,0,0.3)', 
            padding:'1rem', 
            borderRadius:8, 
            fontSize:'0.75rem', 
            overflowX:'auto',
            color:'var(--text-secondary)',
            fontFamily:'monospace',
            border:'1px solid rgba(255,255,255,0.05)'
          }}>
            {renderRawResponse(payment.rawResponse)}
          </pre>
        </div>
      </div>
    </div>
  );
};;

const Payments = () => {
  const { t } = useSettingsStore();
  const [payments, setPayments] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [total, setTotal] = useState(0);
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [filters, setFilters] = useState({ status: 'ALL', method: 'ALL', query: '' });
  const [activeFilters, setActiveFilters] = useState({ status: 'ALL', method: 'ALL', query: '' });

  const fetchStats = async () => {
    try {
      const res = await api.get('/api/payments/admin/stats');
      setStats(res.data);
    } catch (e) { console.error(e); }
  };

  const fetchPayments = useCallback(async (pg = 0, flt = activeFilters) => {
    setLoading(true);
    try {
      const params = { 
        page: pg, 
        size: 15, 
        status: flt.status, 
        method: flt.method, 
        query: flt.query,
        sort: 'id,desc'
      };
      const res = await api.get('/api/payments/admin/all', { params });
      setPayments(res.data.content || []);
      setTotal(res.data.totalElements || 0);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  }, [activeFilters]);

  useEffect(() => { 
    fetchStats();
    fetchPayments(page, activeFilters); 
  }, [page, fetchPayments]);

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const applyFilters = () => {
    setPage(0);
    setActiveFilters(filters);
  };

  const totalPages = Math.ceil(total / 15);

  return (
    <div className="animate-fade-in" style={{ maxWidth: '1400px', margin: '0 auto' }}>
      {/* Header */}
      <div style={{ marginBottom:'2.5rem', display:'flex', justifyContent:'space-between', alignItems:'flex-end' }}>
        <div>
          <h1 style={{ fontSize:'2.25rem', fontWeight:800, letterSpacing:'-0.03em' }}>
            {t('payments.title')}
          </h1>
          <p style={{ color:'var(--text-secondary)', fontSize:'0.95rem', marginTop:'0.5rem' }}>{t('payments.subtitle')}</p>
        </div>
        <button onClick={() => { fetchStats(); fetchPayments(page); }} style={{ display:'flex', alignItems:'center', gap:'0.5rem', padding:'0.75rem 1.5rem', background:'rgba(255,255,255,0.05)', border:'1px solid rgba(255,255,255,0.1)', borderRadius:12, color:'var(--text-primary)', cursor:'pointer', fontWeight:600 }}>
          <RefreshCw size={18}/> {t('common.refresh')}
        </button>
      </div>

      {/* Stats Cards */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(240px, 1fr))', gap:'1.5rem', marginBottom:'2.5rem' }}>
        <div className="glass-card" style={{ padding:'1.5rem', position:'relative', overflow:'hidden' }}>
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start' }}>
            <div>
              <div style={{ fontSize:'0.75rem', fontWeight:800, color:'var(--text-secondary)', textTransform:'uppercase', letterSpacing:'0.05em' }}>{t('payments.stats.revenue')}</div>
              <div style={{ fontSize:'1.75rem', fontWeight:800, marginTop:'0.5rem', color:'#10b981' }}>{stats?.totalRevenue?.toLocaleString()}đ</div>
            </div>
            <div style={{ padding:'0.75rem', background:'rgba(16,185,129,0.1)', borderRadius:12, color:'#10b981' }}>
              <TrendingUp size={24}/>
            </div>
          </div>
          <div style={{ position:'absolute', bottom:-10, right:-10, opacity:0.05 }}>
            <DollarSign size={80}/>
          </div>
        </div>

        <div className="glass-card" style={{ padding:'1.5rem' }}>
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start' }}>
            <div>
              <div style={{ fontSize:'0.75rem', fontWeight:800, color:'var(--text-secondary)', textTransform:'uppercase', letterSpacing:'0.05em' }}>{t('payments.stats.transactions')}</div>
              <div style={{ fontSize:'1.75rem', fontWeight:800, marginTop:'0.5rem' }}>{stats?.totalTransactions}</div>
            </div>
            <div style={{ padding:'0.75rem', background:'rgba(59,130,246,0.1)', borderRadius:12, color:'#3b82f6' }}>
              <CreditCard size={24}/>
            </div>
          </div>
          <div style={{ display:'flex', gap:'1rem', marginTop:'1rem', fontSize:'0.75rem' }}>
            <span style={{ color:'#10b981' }}>● {stats?.completedTransactions} {t('payments.stats.success')}</span>
            <span style={{ color:'#ef4444' }}>● {stats?.failedTransactions} {t('payments.stats.failed')}</span>
          </div>
        </div>

        {stats?.methodDistribution && Object.entries(stats.methodDistribution).map(([method, count]) => (
          <div key={method} className="glass-card" style={{ padding:'1.5rem' }}>
            <div style={{ fontSize:'0.75rem', fontWeight:800, color:'var(--text-secondary)', textTransform:'uppercase', letterSpacing:'0.05em' }}>{method}</div>
            <div style={{ fontSize:'1.75rem', fontWeight:800, marginTop:'0.5rem' }}>{count}</div>
            <div style={{ color:'var(--accent)', fontSize:'0.75rem', marginTop:'0.5rem', fontWeight:600 }}>
              {((count / stats.totalTransactions) * 100).toFixed(1)}% {t('payments.stats.distribution')}
            </div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="glass-card" style={{ padding:'1.25rem', marginBottom:'1.5rem', display:'flex', gap:'1rem', flexWrap:'wrap', alignItems:'center' }}>
        <div style={{ position:'relative', flex:1, minWidth:'300px' }}>
          <Search size={18} style={{ position:'absolute', left:14, top:'50%', transform:'translateY(-50%)', color:'var(--text-secondary)' }}/>
          <input 
            type="text" 
            placeholder={t('payments.filter.query')}
            value={filters.query}
            onChange={(e) => handleFilterChange('query', e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && applyFilters()}
            style={{ 
              width:'100%', padding:'0.75rem 1rem 0.75rem 2.75rem', 
              background:'rgba(255,255,255,0.03)', border:'1px solid rgba(255,255,255,0.1)', 
              borderRadius:12, color:'var(--text-primary)', outline:'none' 
            }}
          />
        </div>
        
        <select 
          value={filters.status}
          onChange={(e) => handleFilterChange('status', e.target.value)}
          style={{ padding:'0.75rem 1rem', background:'rgba(255,255,255,0.03)', border:'1px solid rgba(255,255,255,0.1)', borderRadius:12, color:'#fff', outline:'none' }}
        >
          <option value="ALL" style={{ background: '#111', color: '#fff' }}>{t('payments.filter.status')}</option>
          <option value="COMPLETED" style={{ background: '#111', color: '#fff' }}>{t('payments.status.completed')}</option>
          <option value="PENDING" style={{ background: '#111', color: '#fff' }}>{t('payments.status.pending')}</option>
          <option value="FAILED" style={{ background: '#111', color: '#fff' }}>{t('payments.status.failed')}</option>
          <option value="REFUNDED" style={{ background: '#111', color: '#fff' }}>{t('payments.status.refunded')}</option>
        </select>

        <select 
          value={filters.method}
          onChange={(e) => handleFilterChange('method', e.target.value)}
          style={{ padding:'0.75rem 1rem', background:'rgba(255,255,255,0.03)', border:'1px solid rgba(255,255,255,0.1)', borderRadius:12, color:'#fff', outline:'none' }}
        >
          <option value="ALL" style={{ background: '#111', color: '#fff' }}>{t('payments.filter.method')}</option>
          <option value="MOMO" style={{ background: '#111', color: '#fff' }}>MoMo</option>
          <option value="VNPAY" style={{ background: '#111', color: '#fff' }}>VNPay</option>
          <option value="ZALOPAY" style={{ background: '#111', color: '#fff' }}>ZaloPay</option>
          <option value="COD" style={{ background: '#111', color: '#fff' }}>COD</option>
        </select>

        <button 
          onClick={applyFilters}
          style={{ padding:'0.75rem 2rem', background:'var(--accent)', color:'#000', border:'none', borderRadius:12, fontWeight:800, cursor:'pointer' }}
        >
          {t('payments.filter.apply')}
        </button>
      </div>

      {/* Table */}
      <div className="glass-card" style={{ padding:0, overflow:'hidden' }}>
        <div style={{ overflowX:'auto' }}>
          <table style={{ width:'100%', borderCollapse:'collapse' }}>
            <thead>
              <tr style={{ background:'rgba(255,255,255,0.02)', borderBottom:'1px solid rgba(255,255,255,0.06)' }}>
                <th style={{ padding:'1.25rem', textAlign:'left', fontSize:'0.75rem', fontWeight:800, color:'var(--text-secondary)', textTransform:'uppercase' }}>{t('payments.table.order')}</th>
                <th style={{ padding:'1.25rem', textAlign:'left', fontSize:'0.75rem', fontWeight:800, color:'var(--text-secondary)', textTransform:'uppercase' }}>{t('payments.table.customer')}</th>
                <th style={{ padding:'1.25rem', textAlign:'left', fontSize:'0.75rem', fontWeight:800, color:'var(--text-secondary)', textTransform:'uppercase' }}>{t('payments.table.method')}</th>
                <th style={{ padding:'1.25rem', textAlign:'left', fontSize:'0.75rem', fontWeight:800, color:'var(--text-secondary)', textTransform:'uppercase' }}>{t('payments.table.amount')}</th>
                <th style={{ padding:'1.25rem', textAlign:'left', fontSize:'0.75rem', fontWeight:800, color:'var(--text-secondary)', textTransform:'uppercase' }}>{t('payments.table.status')}</th>
                <th style={{ padding:'1.25rem', textAlign:'left', fontSize:'0.75rem', fontWeight:800, color:'var(--text-secondary)', textTransform:'uppercase' }}>{t('payments.table.date')}</th>
                <th style={{ padding:'1.25rem', textAlign:'center', fontSize:'0.75rem', fontWeight:800, color:'var(--text-secondary)', textTransform:'uppercase' }}>{t('payments.table.action')}</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={7} style={{ padding:'4rem', textAlign:'center', color:'var(--text-secondary)' }}>{t('common.loading')}</td></tr>
              ) : payments.length === 0 ? (
                <tr><td colSpan={7} style={{ padding:'4rem', textAlign:'center', color:'var(--text-secondary)' }}>{t('common.no_results')}</td></tr>
              ) : payments.map(payment => (
                <tr key={payment.id} style={{ borderBottom:'1px solid rgba(255,255,255,0.04)', transition:'background 0.2s' }} onMouseOver={e => e.currentTarget.style.background = 'rgba(255,255,255,0.02)'} onMouseOut={e => e.currentTarget.style.background = 'transparent'}>
                  <td style={{ padding:'1.25rem' }}>
                    <div style={{ fontWeight:800, color:'var(--accent)' }}>#{payment.orderId}</div>
                    <div style={{ fontSize:'0.7rem', color:'var(--text-secondary)', fontFamily:'monospace', marginTop:'0.2rem' }}>ID: {payment.transactionId || 'N/A'}</div>
                  </td>
                  <td style={{ padding:'1.25rem' }}>
                    <div style={{ fontWeight:600, fontSize:'0.9rem' }}>{payment.customerEmail || 'Guest'}</div>
                  </td>
                  <td style={{ padding:'1.25rem' }}>
                    <div style={{ fontWeight:700, fontSize:'0.85rem' }}>{payment.paymentMethod}</div>
                  </td>
                  <td style={{ padding:'1.25rem', fontWeight:800, color:'#10b981' }}>
                    {payment.amount?.toLocaleString()}đ
                  </td>
                  <td style={{ padding:'1.25rem' }}>
                    <StatusBadge status={payment.status}/>
                  </td>
                  <td style={{ padding:'1.25rem', fontSize:'0.85rem', color:'var(--text-secondary)' }}>
                    {new Date(payment.transactionDate).toLocaleDateString()}<br/>
                    {new Date(payment.transactionDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </td>
                  <td style={{ padding:'1.25rem', textAlign:'center' }}>
                    <button 
                      onClick={() => setSelectedPayment(payment)}
                      style={{ 
                        background:'rgba(255,255,255,0.05)', border:'1px solid rgba(255,255,255,0.1)', 
                        padding:'0.5rem 1rem', borderRadius:10, color:'var(--text-primary)', 
                        cursor:'pointer', fontSize:'0.75rem', fontWeight:700,
                        display:'inline-flex', alignItems:'center', gap:'0.4rem'
                      }}
                    >
                      <Eye size={14}/> {t('common.details')}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div style={{ display:'flex', justifyContent:'center', alignItems:'center', gap:'1.5rem', padding:'1.5rem', borderTop:'1px solid rgba(255,255,255,0.06)' }}>
            <button 
              onClick={() => setPage(p => Math.max(0, p - 1))} 
              disabled={page === 0} 
              style={{ background:'rgba(255,255,255,0.05)', border:'1px solid rgba(255,255,255,0.1)', color:'var(--text-primary)', padding:'0.6rem 1rem', borderRadius:10, cursor:page===0?'not-allowed':'pointer', opacity:page===0?0.4:1 }}
            >
              <ChevronLeft size={18}/>
            </button>
            <span style={{ fontSize:'0.9rem', fontWeight:600, color:'var(--text-secondary)' }}>{t('common.showing')} {page + 1} / {totalPages}</span>
            <button 
              onClick={() => setPage(p => Math.min(totalPages - 1, p + 1))} 
              disabled={page >= totalPages - 1} 
              style={{ background:'rgba(255,255,255,0.05)', border:'1px solid rgba(255,255,255,0.1)', color:'var(--text-primary)', padding:'0.6rem 1rem', borderRadius:10, cursor:page>=totalPages-1?'not-allowed':'pointer', opacity:page>=totalPages-1?0.4:1 }}
            >
              <ChevronRight size={18}/>
            </button>
          </div>
        )}
      </div>

      {selectedPayment && (
        <PaymentDetailModal 
          payment={selectedPayment} 
          onClose={() => setSelectedPayment(null)} 
          onStatusUpdate={(id, nextStatus) => {
            setPayments(prev => prev.map(p => p.id === id ? { ...p, status: nextStatus } : p));
            setSelectedPayment(prev => ({ ...prev, status: nextStatus }));
            fetchStats();
          }}
        />
      )}
    </div>
  );
};

export default Payments;
