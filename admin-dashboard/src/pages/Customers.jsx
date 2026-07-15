import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, UserCheck, UserX, Plus, X, ChevronLeft, ChevronRight, ShoppingBag, Eye, RefreshCw, Edit2, Key, AlertTriangle, ExternalLink } from 'lucide-react';
import api from '../utils/api';
import useSettingsStore from '../store/settingsStore';



const ROLES = ['ROLE_USER', 'ROLE_ORDER_MANAGER', 'ROLE_INVENTORY_STAFF', 'ROLE_STAFF', 'ROLE_ADMIN'];

const StatusBadge = ({ active }) => {
  const { t } = useSettingsStore();
  return (
    <span style={{
      padding:'0.25rem 0.75rem', borderRadius:99, fontSize:'0.75rem', fontWeight:600,
      color: active === 1 ? '#10b981' : '#ef4444',
      background: active === 1 ? 'rgba(16,185,129,0.1)' : 'rgba(239,68,68,0.1)'
    }}>{active === 1 ? t('customers.status.active') : t('customers.status.locked')}</span>
  );
};


// --- Action Confirmation Modal ---
const ConfirmModal = ({ title, message, onConfirm, onClose, loading }) => {
  const { t, settings } = useSettingsStore();
  return (
    <div style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.7)', zIndex:1100, display:'flex', alignItems:'center', justifyContent:'center', padding:'1rem' }} onClick={onClose}>
      <div style={{ background:'#0d1117', border:'1px solid rgba(255,255,255,0.08)', borderRadius:16, width:'100%', maxWidth:400, padding:'2rem', textAlign:'center' }} onClick={e => e.stopPropagation()}>
        <div style={{ width:60, height:60, borderRadius:30, background:'rgba(245,158,11,0.1)', color:'#f59e0b', display:'flex', alignItems:'center', justifyContent:'center', margin:'0 auto 1.5rem' }}>
          <AlertTriangle size={32}/>
        </div>
        <h2 style={{ fontSize:'1.25rem', fontWeight:700, marginBottom:'0.5rem' }}>{title}</h2>
        <p style={{ color:'var(--text-secondary)', fontSize:'0.9rem', marginBottom:'2rem' }}>{message}</p>
        <div style={{ display:'flex', gap:'1rem' }}>
          <button onClick={onClose} style={{ flex:1, padding:'0.75rem', background:'rgba(255,255,255,0.05)', border:'1px solid rgba(255,255,255,0.08)', borderRadius:8, color:'var(--text-primary)', fontWeight:600, cursor:'pointer' }}>{t('products.modal.cancel')}</button>
          <button onClick={onConfirm} disabled={loading} style={{ flex:1, padding:'0.75rem', background:'#ef4444', border:'none', borderRadius:8, color:'#fff', fontWeight:600, cursor:loading?'not-allowed':'pointer' }}>
            {loading ? t('orders.modal.saving') : t('settings.save')}
          </button>
        </div>
      </div>
    </div>
  );
};


// --- Customer Detail Modal ---
const CustomerDetailModal = ({ userId, onClose }) => {
  const { t } = useSettingsStore();
  const navigate = useNavigate();


  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/api/accounts/api/admin/users/${userId}`)
      .then(r => setData(r.data))
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, [userId]);

  const user = data?.user;
  const orders = data?.orders;

  return (
    <div style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.7)', zIndex:1000, display:'flex', alignItems:'center', justifyContent:'center', padding:'1rem' }} onClick={onClose}>
      <div style={{ background:'#0d1117', border:'1px solid rgba(255,255,255,0.08)', borderRadius:16, width:'100%', maxWidth:680, maxHeight:'90vh', overflowY:'auto', padding:'2rem' }} onClick={e => e.stopPropagation()}>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'1.5rem' }}>
          <h2 style={{ fontSize:'1.25rem', fontWeight:700 }}>{t('customers.modal.detail')}</h2>
          <button onClick={onClose} style={{ background:'transparent', border:'none', color:'var(--text-secondary)', cursor:'pointer' }}><X size={20}/></button>
        </div>
        {loading ? <div style={{ textAlign:'center', padding:'4rem', color:'var(--text-secondary)' }}>{t('common.loading')}</div> : !user ? (
          <div style={{ textAlign:'center', padding:'4rem', color:'#ef4444' }}>{t('common.no_results')}</div>

        ) : (
          <>
            <div className="glass-card" style={{ marginBottom:'1rem' }}>
              <h3 style={{ fontWeight:600, marginBottom:'0.75rem', fontSize:'0.85rem', color:'var(--text-secondary)', textTransform:'uppercase' }}>{t('customers.modal.personal_info')}</h3>

              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'0.6rem', fontSize:'0.9rem' }}>
                <div><span style={{ color:'var(--text-secondary)' }}>{t('customers.filter.username')}:</span> <strong style={{ color:'var(--accent)' }}>@{user.userName}</strong></div>
                <div><span style={{ color:'var(--text-secondary)' }}>{t('customers.filter.status')}:</span> <StatusBadge active={user.active}/></div>
                <div><span style={{ color:'var(--text-secondary)' }}>{t('customers.filter.role')}:</span> <strong>{user.role?.roleName || '—'}</strong></div>
                <div><span style={{ color:'var(--text-secondary)' }}>Email:</span> <strong>{user.userDetails?.email || '—'}</strong></div>
                <div><span style={{ color:'var(--text-secondary)' }}>{t('customers.table.fullname')}:</span> <strong>{user.userDetails?.firstName} {user.userDetails?.lastName}</strong></div>
                <div><span style={{ color:'var(--text-secondary)' }}>{t('common.id').split(':')[0]}:</span> <strong>{user.userDetails?.phoneNumber || '—'}</strong></div>

              </div>
            </div>
            <div className="glass-card">
              <h3 style={{ fontWeight:600, marginBottom:'0.75rem', fontSize:'0.85rem', color:'var(--text-secondary)', textTransform:'uppercase', display:'flex', alignItems:'center', gap:'0.5rem' }}>
                <ShoppingBag size={14}/> {t('customers.modal.order_history')}
              </h3>
              {!orders?.content?.length ? (
                <div style={{ color:'var(--text-secondary)', textAlign:'center', padding:'2rem', fontSize:'0.875rem' }}>{t('customers.modal.no_orders')}</div>

              ) : (
                <div style={{ display:'flex', flexDirection:'column', gap:'0.5rem' }}>
                  {orders.content.slice(0,5).map(o => (
                    <div key={o.id} style={{ display:'flex', justifyContent:'space-between', padding:'0.6rem 0.75rem', background:'rgba(255,255,255,0.02)', borderRadius:8, fontSize:'0.875rem' }}>
                      <span style={{ color:'var(--accent)', fontWeight:700 }}>#{o.id}</span>
                      <span style={{ color:'var(--text-secondary)' }}>{o.orderedDate}</span>
                      <span style={{ color:'#10b981', fontWeight:600 }}>{(o.total||0).toLocaleString('vi-VN')}đ</span>
                    </div>
                  ))}
                </div>
              )}
              {orders?.content?.length > 0 && (
                <button 
                  onClick={() => navigate(`/orders?userId=${userId}`)}
                  style={{ width:'100%', marginTop:'1rem', padding:'0.75rem', background:'rgba(0,242,255,0.05)', border:'1px solid rgba(0,242,255,0.1)', borderRadius:8, color:'var(--accent)', fontWeight:600, cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', gap:'0.5rem', fontSize:'0.85rem' }}
                >
                  {t('customers.modal.view_all_orders')} <ExternalLink size={14}/>
                </button>

              )}
            </div>

          </>
        )}
      </div>
    </div>
  );
};

// --- Create Staff Modal ---
const CreateStaffModal = ({ onClose, onCreated }) => {
  const { t } = useSettingsStore();
  const [form, setForm] = useState({ userName:'', password:'', roleName:'ROLE_ORDER_MANAGER' });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');


  const handleSubmit = async (e) => {
    e.preventDefault(); setError(''); setSaving(true);
    try {
      await api.post('/api/accounts/api/admin/users/staff', form);
      onCreated();
      onClose();
    } catch (err) {
      setError(err.response?.data?.error || 'Có lỗi xảy ra');
    } finally { setSaving(false); }
  };

  return (
    <div style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.7)', zIndex:1000, display:'flex', alignItems:'center', justifyContent:'center', padding:'1rem' }} onClick={onClose}>
      <div style={{ background:'#0d1117', border:'1px solid rgba(255,255,255,0.08)', borderRadius:16, width:'100%', maxWidth:440, padding:'2rem' }} onClick={e => e.stopPropagation()}>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'1.5rem' }}>
          <h2 style={{ fontSize:'1.125rem', fontWeight:700 }}>{t('customers.add_staff')}</h2>
          <button onClick={onClose} style={{ background:'transparent', border:'none', color:'var(--text-secondary)', cursor:'pointer' }}><X size={18}/></button>
        </div>

        {error && <div style={{ background:'rgba(239,68,68,0.1)', border:'1px solid rgba(239,68,68,0.3)', borderRadius:8, padding:'0.75rem', color:'#ef4444', marginBottom:'1rem', fontSize:'0.875rem' }}>{error}</div>}
        <form onSubmit={handleSubmit} style={{ display:'flex', flexDirection:'column', gap:'1rem' }}>
          {[
            { label:'Tên đăng nhập', field:'userName', type:'text', placeholder:'e.g. staff_john' },
            { label:'Mật khẩu', field:'password', type:'password', placeholder:'Mật khẩu mạnh...' },
          ].map(({ label, field, type, placeholder }) => (
            <div key={field}>
              <label style={{ display:'block', fontSize:'0.8rem', color:'var(--text-secondary)', fontWeight:600, marginBottom:'0.4rem', textTransform:'uppercase' }}>{field === 'userName' ? t('customers.filter.username') : t('customers.modal.new_pw')}</label>
              <input required type={type} value={form[field]} onChange={e => setForm(p => ({...p, [field]: e.target.value}))} placeholder={placeholder} style={{ width:'100%', boxSizing:'border-box', height:40, borderRadius:8, fontSize:'0.875rem' }}/>
            </div>

          ))}
          <div>
            <label style={{ display:'block', fontSize:'0.8rem', color:'var(--text-secondary)', fontWeight:600, marginBottom:'0.4rem', textTransform:'uppercase' }}>Vai trò</label>
            <select value={form.roleName} onChange={e => setForm(p => ({...p, roleName: e.target.value}))} style={{ width:'100%', height:40, borderRadius:8, background:'var(--glass-bg)', border:'1px solid var(--glass-border)', color:'var(--text-primary)', padding:'0 0.75rem', fontSize:'0.875rem' }}>
              {ROLES.map(r => <option key={r} value={r}>{r}</option>)}
            </select>
          </div>
          <button type="submit" disabled={saving} style={{ marginTop:'0.5rem', padding:'0.75rem', background:'var(--accent)', color:'#000', border:'none', borderRadius:8, fontWeight:700, cursor: saving ? 'not-allowed' : 'pointer', fontSize:'0.9rem' }}>
            {saving ? t('products.modal.saving') : t('customers.add_staff')}
          </button>

        </form>
      </div>
    </div>
  );
};

// --- Edit User Modal ---
const EditUserModal = ({ user, onClose, onUpdated }) => {
  const { t } = useSettingsStore();
  const [form, setForm] = useState({
    firstName: user.userDetails?.firstName || '',
    lastName: user.userDetails?.lastName || '',
    email: user.userDetails?.email || '',
    phoneNumber: user.userDetails?.phoneNumber || ''
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');


  const handleSubmit = async (e) => {
    e.preventDefault(); setError(''); setSaving(true);
    try {
      await api.put(`/api/accounts/api/admin/users/${user.id}`, form);
      onUpdated();
      onClose();
    } catch (err) {
      setError(err.response?.data?.error || 'Có lỗi xảy ra');
    } finally { setSaving(false); }
  };

  return (
    <div style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.7)', zIndex:1000, display:'flex', alignItems:'center', justifyContent:'center', padding:'1rem' }} onClick={onClose}>
      <div style={{ background:'#0d1117', border:'1px solid rgba(255,255,255,0.08)', borderRadius:16, width:'100%', maxWidth:440, padding:'2rem' }} onClick={e => e.stopPropagation()}>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'1.5rem' }}>
          <h2 style={{ fontSize:'1.125rem', fontWeight:700 }}>{t('customers.modal.edit_title')}</h2>
          <button onClick={onClose} style={{ background:'transparent', border:'none', color:'var(--text-secondary)', cursor:'pointer' }}><X size={18}/></button>
        </div>

        {error && <div style={{ background:'rgba(239,68,68,0.1)', border:'1px solid rgba(239,68,68,0.3)', borderRadius:8, padding:'0.75rem', color:'#ef4444', marginBottom:'1rem', fontSize:'0.875rem' }}>{error}</div>}
        <form onSubmit={handleSubmit} style={{ display:'flex', flexDirection:'column', gap:'1rem' }}>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'1rem' }}>
            <div>
              <label style={{ display:'block', fontSize:'0.75rem', color:'var(--text-secondary)', fontWeight:600, marginBottom:'0.4rem', textTransform:'uppercase' }}>Họ</label>
              <input required value={form.firstName} onChange={e => setForm(p => ({...p, firstName: e.target.value}))} style={{ width:'100%', boxSizing:'border-box', height:40, borderRadius:8 }}/>
            </div>
            <div>
              <label style={{ display:'block', fontSize:'0.75rem', color:'var(--text-secondary)', fontWeight:600, marginBottom:'0.4rem', textTransform:'uppercase' }}>Tên</label>
              <input required value={form.lastName} onChange={e => setForm(p => ({...p, lastName: e.target.value}))} style={{ width:'100%', boxSizing:'border-box', height:40, borderRadius:8 }}/>
            </div>
          </div>
          <div>
            <label style={{ display:'block', fontSize:'0.75rem', color:'var(--text-secondary)', fontWeight:600, marginBottom:'0.4rem', textTransform:'uppercase' }}>Email</label>
            <input required type="email" value={form.email} onChange={e => setForm(p => ({...p, email: e.target.value}))} style={{ width:'100%', boxSizing:'border-box', height:40, borderRadius:8 }}/>
          </div>
          <div>
            <label style={{ display:'block', fontSize:'0.75rem', color:'var(--text-secondary)', fontWeight:600, marginBottom:'0.4rem', textTransform:'uppercase' }}>Số điện thoại</label>
            <input value={form.phoneNumber} onChange={e => setForm(p => ({...p, phoneNumber: e.target.value}))} style={{ width:'100%', boxSizing:'border-box', height:40, borderRadius:8 }}/>
          </div>
          <button type="submit" disabled={saving} style={{ marginTop:'0.5rem', padding:'0.75rem', background:'var(--accent)', color:'#000', border:'none', borderRadius:8, fontWeight:700, cursor: saving ? 'not-allowed' : 'pointer' }}>
            {saving ? t('products.modal.saving') : t('settings.save')}
          </button>

        </form>
      </div>
    </div>
  );
};

// --- Reset Password Modal ---
const ResetPasswordModal = ({ user, onClose }) => {
  const { t } = useSettingsStore();
  const [password, setPassword] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');


  const handleSubmit = async (e) => {
    e.preventDefault(); setError(''); setSaving(true);
    try {
      await api.put(`/api/accounts/api/admin/users/${user.id}/password`, { password });
      alert('Đã đặt lại mật khẩu thành công');
      onClose();
    } catch (err) {
      setError(err.response?.data?.error || 'Có lỗi xảy ra');
    } finally { setSaving(false); }
  };

  return (
    <div style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.7)', zIndex:1000, display:'flex', alignItems:'center', justifyContent:'center', padding:'1rem' }} onClick={onClose}>
      <div style={{ background:'#0d1117', border:'1px solid rgba(255,255,255,0.08)', borderRadius:16, width:'100%', maxWidth:400, padding:'2rem' }} onClick={e => e.stopPropagation()}>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'1.5rem' }}>
          <h2 style={{ fontSize:'1.125rem', fontWeight:700 }}>{t('customers.modal.reset_pw_title')}</h2>
          <button onClick={onClose} style={{ background:'transparent', border:'none', color:'var(--text-secondary)', cursor:'pointer' }}><X size={18}/></button>
        </div>
        <p style={{ color:'var(--text-secondary)', fontSize:'0.875rem', marginBottom:'1.5rem' }}>{t('customers.modal.reset_pw_title')} <strong>@{user.userName}</strong></p>

        {error && <div style={{ background:'rgba(239,68,68,0.1)', border:'1px solid rgba(239,68,68,0.3)', borderRadius:8, padding:'0.75rem', color:'#ef4444', marginBottom:'1rem', fontSize:'0.875rem' }}>{error}</div>}
        <form onSubmit={handleSubmit} style={{ display:'flex', flexDirection:'column', gap:'1rem' }}>
          <div>
            <label style={{ display:'block', fontSize:'0.75rem', color:'var(--text-secondary)', fontWeight:600, marginBottom:'0.4rem', textTransform:'uppercase' }}>{t('customers.modal.new_pw')}</label>
            <input required type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder={t('customers.modal.new_pw')} style={{ width:'100%', boxSizing:'border-box', height:40, borderRadius:8 }}/>
          </div>
          <button type="submit" disabled={saving || !password} style={{ marginTop:'0.5rem', padding:'0.75rem', background:'#ef4444', color:'#fff', border:'none', borderRadius:8, fontWeight:700, cursor: (saving || !password) ? 'not-allowed' : 'pointer' }}>
            {saving ? t('products.modal.saving') : t('customers.modal.confirm_reset')}
          </button>

        </form>
      </div>
    </div>
  );
};

// --- Main Page ---
const Customers = () => {
  const { t, settings } = useSettingsStore();


  const [users, setUsers] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ userName:'', active:'', roleName:'' });
  const [activeFilters, setActiveFilters] = useState({});
  const [selectedUserId, setSelectedUserId] = useState(null);
  const [showCreateStaff, setShowCreateStaff] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [resettingUser, setResettingUser] = useState(null);
  const [confirmAction, setConfirmAction] = useState(null);


  const fetchUsers = useCallback(async (pg = 0, flt = activeFilters) => {
    setLoading(true);
    try {
      const params = { page: pg, size: 20, ...flt };
      Object.keys(params).forEach(k => !String(params[k]) && delete params[k]);
      const res = await api.get('/api/accounts/api/admin/users', { params });
      setUsers(res.data.content || []);
      setTotal(res.data.totalElements || 0);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  }, [activeFilters]);

  useEffect(() => { fetchUsers(page, activeFilters); }, [page]);

  const applyFilters = () => { setPage(0); setActiveFilters(filters); fetchUsers(0, filters); };
  const clearFilters = () => { const empty = { userName:'', active:'', roleName:'' }; setFilters(empty); setActiveFilters(empty); fetchUsers(0, empty); };

  const handleBanToggle = (user) => {
    const isBanning = user.active === 1;
    setConfirmAction({
      title: isBanning ? t('customers.modal.banning_title') : t('customers.modal.unbanning_title'),
      message: isBanning 
        ? t('customers.modal.confirm_banning', { username: user.userName }) 
        : t('customers.modal.confirm_unbanning', { username: user.userName }),
      onConfirm: async () => {
        try {
          const newActive = isBanning ? 0 : 1;
          await api.put(`/api/accounts/api/admin/users/${user.id}/status`, { active: newActive });
          setUsers(prev => prev.map(u => u.id === user.id ? { ...u, active: newActive } : u));
          setConfirmAction(null);
        } catch { alert(t('products.modal.error_generic')); }
      }
    });

  };


  const totalPages = Math.ceil(total / 20);

  return (
    <div className="animate-fade-in">
      <div style={{ marginBottom:'2rem', display:'flex', justifyContent:'space-between', alignItems:'flex-end' }}>
        <div>
          <h1 style={{ fontSize:'2rem', fontWeight:800, letterSpacing:'-0.02em' }}>
            <span style={{ color:'var(--accent)' }}>{t('nav.customers').split(' ')[0]}</span> {t('nav.customers').split(' ').slice(1).join(' ')}
          </h1>
          <p style={{ color:'var(--text-secondary)', fontSize:'0.9rem', marginTop:'0.25rem' }}>{total.toLocaleString()} {t('customers.total')}</p>
        </div>
        <div style={{ display:'flex', gap:'0.75rem' }}>
          <button onClick={() => fetchUsers(page)} style={{ display:'flex', alignItems:'center', gap:'0.5rem', padding:'0.6rem 1.25rem', background:'rgba(255,255,255,0.05)', border:'1px solid rgba(255,255,255,0.1)', borderRadius:10, color:'var(--text-secondary)', cursor:'pointer', fontWeight:600, fontSize:'0.875rem' }}>
            <RefreshCw size={16}/>
          </button>
          <button onClick={() => setShowCreateStaff(true)} style={{ display:'flex', alignItems:'center', gap:'0.5rem', padding:'0.6rem 1.25rem', background:'var(--accent)', border:'none', borderRadius:10, color:'#000', cursor:'pointer', fontWeight:700, fontSize:'0.875rem' }}>
            <Plus size={16}/> {t('customers.add_staff')}
          </button>
        </div>
      </div>


      {/* Filters */}
      <div className="glass-card" style={{ marginBottom:'1.5rem', display:'flex', gap:'1rem', flexWrap:'wrap', alignItems:'flex-end' }}>
        <div style={{ display:'flex', flexDirection:'column', gap:'0.4rem', flex:'1 1 200px' }}>
          <label style={{ fontSize:'0.75rem', color:'var(--text-secondary)', fontWeight:600, textTransform:'uppercase' }}>{t('customers.filter.username')}</label>
          <div style={{ position:'relative' }}>
            <Search size={14} style={{ position:'absolute', left:10, top:'50%', transform:'translateY(-50%)', color:'var(--text-secondary)' }}/>
            <input value={filters.userName} onChange={e => setFilters(p => ({...p, userName: e.target.value}))} placeholder={t('customers.search_placeholder')} style={{ paddingLeft:'2rem', height:40, fontSize:'0.875rem', width:'100%', boxSizing:'border-box', borderRadius:8 }}/>
          </div>
        </div>
        <div style={{ display:'flex', flexDirection:'column', gap:'0.4rem', flex:'0 1 150px' }}>
          <label style={{ fontSize:'0.75rem', color:'var(--text-secondary)', fontWeight:600, textTransform:'uppercase' }}>{t('customers.filter.status')}</label>
          <select value={filters.active} onChange={e => setFilters(p => ({...p, active: e.target.value}))} style={{ height:40, fontSize:'0.875rem', borderRadius:8, background:'var(--glass-bg)', border:'1px solid var(--glass-border)', color:'var(--text-primary)', padding:'0 0.75rem' }}>
            <option value="">{t('products.all_categories')}</option>
            <option value="1">{t('customers.status.active')}</option>
            <option value="0">{t('customers.status.locked')}</option>
          </select>
        </div>

        <div style={{ display:'flex', flexDirection:'column', gap:'0.4rem', flex:'0 1 200px' }}>
          <label style={{ fontSize:'0.75rem', color:'var(--text-secondary)', fontWeight:600, textTransform:'uppercase' }}>{t('customers.filter.role')}</label>
          <select value={filters.roleName} onChange={e => setFilters(p => ({...p, roleName: e.target.value}))} style={{ height:40, fontSize:'0.875rem', borderRadius:8, background:'var(--glass-bg)', border:'1px solid var(--glass-border)', color:'var(--text-primary)', padding:'0 0.75rem' }}>
            <option value="">{t('products.all_categories')}</option>
            {ROLES.map(r => <option key={r} value={r}>{r}</option>)}
          </select>
        </div>
        <div style={{ display:'flex', gap:'0.5rem' }}>
          <button onClick={applyFilters} style={{ height:40, padding:'0 1.25rem', background:'var(--accent)', color:'#000', border:'none', borderRadius:8, fontWeight:700, cursor:'pointer' }}>{t('orders.filter.apply')}</button>
          <button onClick={clearFilters} style={{ height:40, padding:'0 1rem', background:'rgba(255,255,255,0.05)', color:'var(--text-secondary)', border:'1px solid rgba(255,255,255,0.08)', borderRadius:8, cursor:'pointer' }}><X size={14}/></button>
        </div>

      </div>

      {/* Table */}
      <div className="glass-card" style={{ padding:0, overflow:'hidden' }}>
        {loading ? (
          <div style={{ padding:'4rem', textAlign:'center', color:'var(--text-secondary)' }}>{t('common.loading')}</div>
        ) : (

          <div style={{ overflowX:'auto' }}>
            <table style={{ width:'100%', borderCollapse:'collapse' }}>
              <thead>
                <tr style={{ borderBottom:'1px solid rgba(255,255,255,0.06)' }}>
                  {['customers.table.id','customers.table.username','customers.table.fullname','customers.table.role','customers.table.status','customers.table.actions'].map(h => (
                    <th key={h} style={{ padding:'1rem 1.25rem', textAlign:'left', fontSize:'0.75rem', color:'var(--text-secondary)', fontWeight:700, textTransform:'uppercase', letterSpacing:'0.05em', whiteSpace:'nowrap' }}>{t(h)}</th>
                  ))}
                </tr>

              </thead>
              <tbody>
                {users.length === 0 ? (
                  <tr><td colSpan={6} style={{ padding:'4rem', textAlign:'center', color:'var(--text-secondary)' }}>{t('common.no_results')}</td></tr>
                ) : users.map(user => (

                  <tr key={user.id} style={{ borderBottom:'1px solid rgba(255,255,255,0.04)' }}
                    onMouseOver={e => e.currentTarget.style.background = 'rgba(255,255,255,0.02)'}
                    onMouseOut={e => e.currentTarget.style.background = 'transparent'}>
                    <td style={{ padding:'1rem 1.25rem', fontWeight:700, color:'var(--text-secondary)', fontFamily:'monospace' }}>#{user.id}</td>
                    <td style={{ padding:'1rem 1.25rem', fontWeight:600, color:'var(--accent)' }}>@{user.userName}</td>
                    <td style={{ padding:'1rem 1.25rem', fontSize:'0.875rem' }}>
                      {user.userDetails ? `${user.userDetails.firstName || ''} ${user.userDetails.lastName || ''}`.trim() || '—' : '—'}
                    </td>
                    <td style={{ padding:'1rem 1.25rem' }}>
                      <span style={{ padding:'0.2rem 0.6rem', borderRadius:6, fontSize:'0.75rem', fontWeight:600, background:'rgba(139,92,246,0.1)', color:'#8b5cf6' }}>
                        {user.role?.roleName || 'N/A'}
                      </span>
                    </td>
                    <td style={{ padding:'1rem 1.25rem' }}><StatusBadge active={user.active}/></td>
                    <td style={{ padding:'1rem 1.25rem' }}>
                      <div style={{ display:'flex', gap:'0.4rem', flexWrap:'wrap' }}>
                        <button onClick={() => setSelectedUserId(user.id)} style={{ background:'rgba(0,242,255,0.08)', border:'1px solid rgba(0,242,255,0.2)', color:'var(--accent)', padding:'0.35rem 0.6rem', borderRadius:8, cursor:'pointer', fontSize:'0.75rem', fontWeight:600, display:'inline-flex', alignItems:'center', gap:'0.3rem' }} title={t('audit.table.details')}>
                          <Eye size={13}/>
                        </button>
                        <button onClick={() => setEditingUser(user)} style={{ background:'rgba(255,255,255,0.05)', border:'1px solid rgba(255,255,255,0.1)', color:'var(--text-primary)', padding:'0.35rem 0.6rem', borderRadius:8, cursor:'pointer', fontSize:'0.75rem', fontWeight:600, display:'inline-flex', alignItems:'center', gap:'0.3rem' }} title={t('common.edit')}>
                          <Edit2 size={13}/>
                        </button>
                        <button onClick={() => setResettingUser(user)} style={{ background:'rgba(239,68,68,0.05)', border:'1px solid rgba(239,68,68,0.1)', color:'#ef4444', padding:'0.35rem 0.6rem', borderRadius:8, cursor:'pointer', fontSize:'0.75rem', fontWeight:600, display:'inline-flex', alignItems:'center', gap:'0.3rem' }} title={t('customers.modal.reset_pw_title')}>
                          <Key size={13}/>
                        </button>
                        <button onClick={() => handleBanToggle(user)} style={{ background: user.active===1 ? 'rgba(239,68,68,0.08)' : 'rgba(16,185,129,0.08)', border: `1px solid ${user.active===1 ? 'rgba(239,68,68,0.2)' : 'rgba(16,185,129,0.2)'}`, color: user.active===1 ? '#ef4444' : '#10b981', padding:'0.35rem 0.6rem', borderRadius:8, cursor:'pointer', fontSize:'0.75rem', fontWeight:600, display:'inline-flex', alignItems:'center', gap:'0.3rem' }} title={user.active===1 ? t('customers.modal.banning_title') : t('customers.modal.unbanning_title')}>
                          {user.active===1 ? <UserX size={13}/> : <UserCheck size={13}/>}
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

      {selectedUserId && <CustomerDetailModal userId={selectedUserId} onClose={() => setSelectedUserId(null)}/>}
      {showCreateStaff && <CreateStaffModal onClose={() => setShowCreateStaff(false)} onCreated={() => fetchUsers(0)}/>}
      {editingUser && <EditUserModal user={editingUser} onClose={() => setEditingUser(null)} onUpdated={() => fetchUsers(page)}/>}
      {resettingUser && <ResetPasswordModal user={resettingUser} onClose={() => setResettingUser(null)}/>}
      {confirmAction && <ConfirmModal {...confirmAction} onClose={() => setConfirmAction(null)}/>}

    </div>
  );
};

export default Customers;
