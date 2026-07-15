import React, { useState, useEffect } from 'react';
import { Plus, Truck, ClipboardList, Activity, X, Check, RefreshCw, Edit } from 'lucide-react';
import api from '../utils/api';
import useSettingsStore from '../store/settingsStore';


// --- Suppliers Tab ---
const SuppliersTab = () => {
  const { t } = useSettingsStore();
  const [suppliers, setSuppliers] = useState([]);

  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState(null);
  const [form, setForm] = useState({ name:'', contactEmail:'', contactPhone:'', address:'' });
  const [saving, setSaving] = useState(false);

  const fetchSuppliers = async () => {
    setLoading(true);
    try { const r = await api.get('/api/catalog/admin/suppliers'); setSuppliers(Array.isArray(r.data) ? r.data : []); }
    catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchSuppliers(); }, []);

  const openCreate = () => { setEditingSupplier(null); setForm({ name:'', contactEmail:'', contactPhone:'', address:'' }); setShowForm(true); };
  const openEdit = (s) => { setEditingSupplier(s); setForm({ name:s.name, contactEmail:s.contactEmail||'', contactPhone:s.contactPhone||'', address:s.address||'' }); setShowForm(true); };

  const handleSave = async (e) => {
    e.preventDefault(); setSaving(true);
    try {
      if (editingSupplier) await api.put(`/api/catalog/admin/suppliers/${editingSupplier.id}`, form);
      else await api.post('/api/catalog/admin/suppliers', form);
      fetchSuppliers(); setShowForm(false);
    } catch { alert(t('products.modal.error_generic')); }
    finally { setSaving(false); }

  };

  return (
    <div>
      <div style={{ display:'flex', justifyContent:'flex-end', marginBottom:'1rem' }}>
        <button onClick={openCreate} style={{ display:'flex', alignItems:'center', gap:'0.5rem', padding:'0.6rem 1.25rem', background:'var(--accent)', border:'none', borderRadius:10, color:'#000', cursor:'pointer', fontWeight:700, fontSize:'0.875rem' }}>
          <Plus size={16}/> {t('inventory.suppliers.add')}
        </button>
      </div>


      {showForm && (
        <div className="glass-card" style={{ marginBottom:'1.5rem', border:'1px solid rgba(0,242,255,0.2)' }}>
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'1rem' }}>
            <h3 style={{ fontWeight:700, fontSize:'1rem' }}>{editingSupplier ? t('common.edit') : t('common.id')} {t('inventory.tab.suppliers')}</h3>
            <button onClick={() => setShowForm(false)} style={{ background:'transparent', border:'none', color:'var(--text-secondary)', cursor:'pointer' }}><X size={18}/></button>
          </div>

          <form onSubmit={handleSave} style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'1rem' }}>
            {[[t('inventory.suppliers.name') + ' *','name','text'],['Email','contactEmail','email'],[t('profile.phone'),'contactPhone','text']].map(([label, field, type]) => (
              <div key={field}>
                <label style={{ display:'block', fontSize:'0.78rem', color:'var(--text-secondary)', fontWeight:600, marginBottom:'0.35rem', textTransform:'uppercase' }}>{label}</label>
                <input required={field==='name'} type={type} value={form[field]} onChange={e => setForm(p => ({...p, [field]: e.target.value}))} style={{ width:'100%', boxSizing:'border-box', height:40, borderRadius:8, fontSize:'0.875rem' }}/>
              </div>
            ))}

            <div>
              <label style={{ display:'block', fontSize:'0.78rem', color:'var(--text-secondary)', fontWeight:600, marginBottom:'0.35rem', textTransform:'uppercase' }}>{t('inventory.suppliers.address')}</label>

              <input type="text" value={form.address} onChange={e => setForm(p => ({...p, address: e.target.value}))} style={{ width:'100%', boxSizing:'border-box', height:40, borderRadius:8, fontSize:'0.875rem' }}/>
            </div>
            <div style={{ gridColumn:'1/-1', display:'flex', justifyContent:'flex-end', gap:'0.75rem' }}>
              <button type="button" onClick={() => setShowForm(false)} style={{ padding:'0.5rem 1.25rem', background:'rgba(255,255,255,0.05)', border:'1px solid rgba(255,255,255,0.1)', borderRadius:8, color:'var(--text-secondary)', cursor:'pointer', fontWeight:600 }}>{t('products.modal.cancel')}</button>

              <button type="submit" disabled={saving} style={{ padding:'0.5rem 1.5rem', background:'var(--accent)', border:'none', borderRadius:8, color:'#000', cursor:'pointer', fontWeight:700, display:'flex', alignItems:'center', gap:'0.4rem' }}>
                <Check size={14}/> {saving ? t('products.modal.saving') : t('settings.save')}
              </button>

            </div>
          </form>
        </div>
      )}

      <div className="glass-card" style={{ padding:0, overflow:'hidden' }}>
        {loading ? <div style={{ padding:'4rem', textAlign:'center', color:'var(--text-secondary)' }}>{t('common.loading')}</div> : (

          <table style={{ width:'100%', borderCollapse:'collapse' }}>
            <thead>
              <tr style={{ borderBottom:'1px solid rgba(255,255,255,0.06)' }}>
                {['#',t('inventory.suppliers.name'),'Email',t('profile.phone'),t('inventory.suppliers.address'),t('customers.filter.status'),''].map(h => (
                  <th key={h} style={{ padding:'1rem 1.25rem', textAlign:'left', fontSize:'0.75rem', color:'var(--text-secondary)', fontWeight:700, textTransform:'uppercase', letterSpacing:'0.05em', whiteSpace:'nowrap' }}>{h}</th>
                ))}
              </tr>
            </thead>

            <tbody>
              {suppliers.length === 0 ? (
                <tr><td colSpan={7} style={{ padding:'4rem', textAlign:'center', color:'var(--text-secondary)' }}>{t('common.no_results')}</td></tr>
              ) : suppliers.map(s => (

                <tr key={s.id} style={{ borderBottom:'1px solid rgba(255,255,255,0.04)' }}
                  onMouseOver={e => e.currentTarget.style.background='rgba(255,255,255,0.02)'}
                  onMouseOut={e => e.currentTarget.style.background='transparent'}>
                  <td style={{ padding:'1rem 1.25rem', color:'var(--text-secondary)', fontFamily:'monospace' }}>#{s.id}</td>
                  <td style={{ padding:'1rem 1.25rem', fontWeight:600 }}>{s.name}</td>
                  <td style={{ padding:'1rem 1.25rem', color:'var(--text-secondary)', fontSize:'0.875rem' }}>{s.contactEmail||'—'}</td>
                  <td style={{ padding:'1rem 1.25rem', color:'var(--text-secondary)', fontSize:'0.875rem' }}>{s.contactPhone||'—'}</td>
                  <td style={{ padding:'1rem 1.25rem', color:'var(--text-secondary)', fontSize:'0.875rem', maxWidth:200, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{s.address||'—'}</td>
                  <td style={{ padding:'1rem 1.25rem' }}>
                    <span style={{ padding:'0.2rem 0.6rem', borderRadius:99, fontSize:'0.75rem', fontWeight:600, color: s.active ? '#10b981' : '#ef4444', background: s.active ? 'rgba(16,185,129,0.1)' : 'rgba(239,68,68,0.1)' }}>
                      {s.active ? t('inventory.suppliers.active') : t('inventory.suppliers.inactive')}
                    </span>

                  </td>
                  <td style={{ padding:'1rem 1.25rem' }}>
                    <button onClick={() => openEdit(s)} style={{ background:'rgba(255,255,255,0.05)', border:'1px solid rgba(255,255,255,0.1)', color:'var(--text-primary)', padding:'0.35rem 0.75rem', borderRadius:8, cursor:'pointer', fontSize:'0.8rem', fontWeight:600 }}>{t('common.edit')}</button>
                  </td>

                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

// --- Purchase Orders Tab ---
const PurchaseOrdersTab = ({ products }) => {
  const { t, settings } = useSettingsStore();
  const [orders, setOrders] = useState([]);

  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ supplierId:'', notes:'', items:[{ productId:'', quantity:1, unitCost:0 }] });
  const [saving, setSaving] = useState(false);
  const [completing, setCompleting] = useState(null);
  const [editingPoId, setEditingPoId] = useState(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const po = await api.get('/api/catalog/admin/inventory/purchase-orders');
      console.log("[DEBUG] PO response:", po.data);
      setOrders(Array.isArray(po.data) ? po.data : po.data?.content || []);
    } catch (e) {
      console.error("Failed to fetch purchase orders", e);
    }
    try {
      const sup = await api.get('/api/catalog/admin/suppliers');
      console.log("[DEBUG] Suppliers response:", sup.data);
      setSuppliers(Array.isArray(sup.data) ? sup.data : sup.data?.content || []);
    } catch (e) {
      console.error("Failed to fetch suppliers", e);
    }
    setLoading(false);
  };

  useEffect(() => { fetchData(); }, []);

  const addItem = () => setForm(p => ({ ...p, items:[...p.items, { productId:'', quantity:1, unitCost:0 }] }));
  const removeItem = (i) => setForm(p => ({ ...p, items: p.items.filter((_,idx) => idx !== i) }));
  const updateItem = (i, field, val) => setForm(p => ({ ...p, items: p.items.map((item, idx) => idx === i ? { ...item, [field]: val } : item) }));

  const closeForm = () => {
    setShowForm(false);
    setEditingPoId(null);
    setForm({ supplierId:'', notes:'', items:[{ productId:'', quantity:1, unitCost:0 }] });
  };

  const handleEdit = (po) => {
    setEditingPoId(po.id);
    setForm({
      supplierId: po.supplier?.id || '',
      notes: po.notes || '',
      items: po.items.map(it => ({
        productId: it.product?.id || '',
        quantity: it.quantity,
        unitCost: it.unitCost
      }))
    });
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault(); setSaving(true);
    try {
      const payload = {
        supplier: { id: Number(form.supplierId) },
        notes: form.notes,
        items: form.items.map(it => ({ product:{ id: Number(it.productId) }, quantity: Number(it.quantity), unitCost: Number(it.unitCost) }))
      };
      if (editingPoId) {
        await api.put(`/api/catalog/admin/inventory/purchase-orders/${editingPoId}`, payload);
      } else {
        await api.post('/api/catalog/admin/inventory/purchase-orders', payload);
      }
      fetchData(); setShowForm(false); setEditingPoId(null); setForm({ supplierId:'', notes:'', items:[{ productId:'', quantity:1, unitCost:0 }] });
    } catch { alert(t('products.modal.error_generic')); }
    finally { setSaving(false); }
  };

  const handleComplete = async (id) => {
    if (!window.confirm(t('common.confirm_bulk_delete'))) return; // Simplified confirm
    setCompleting(id);

    try { await api.put(`/api/catalog/admin/inventory/purchase-orders/${id}/complete`); fetchData(); }
    catch { alert('Lỗi khi hoàn tất phiếu'); }
    finally { setCompleting(null); }
  };

  return (
    <div>
      <div style={{ display:'flex', justifyContent:'flex-end', marginBottom:'1rem' }}>
        <button onClick={() => { if (showForm) { closeForm(); } else { setShowForm(true); } }} style={{ display:'flex', alignItems:'center', gap:'0.5rem', padding:'0.6rem 1.25rem', background:'var(--accent)', border:'none', borderRadius:10, color:'#000', cursor:'pointer', fontWeight:700, fontSize:'0.875rem' }}>
          <Plus size={16}/> {t('inventory.po.create')}
        </button>
      </div>


      {showForm && (
        <div className="glass-card" style={{ marginBottom:'1.5rem', border:'1px solid rgba(0,242,255,0.2)' }}>
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'1rem' }}>
            <h3 style={{ fontWeight:700 }}>{editingPoId ? t('inventory.po.edit') : t('inventory.po.create')}</h3>
            <button onClick={closeForm} style={{ background:'transparent', border:'none', color:'var(--text-secondary)', cursor:'pointer' }}><X size={18}/></button>
          </div>



          <form onSubmit={handleSubmit}>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'1rem', marginBottom:'1rem' }}>
              <div>
                <label style={{ display:'block', fontSize:'0.78rem', color:'var(--text-secondary)', fontWeight:600, marginBottom:'0.35rem', textTransform:'uppercase' }}>{t('inventory.tab.suppliers')} *</label>
                <select required value={form.supplierId} onChange={e => setForm(p => ({...p, supplierId: e.target.value}))} style={{ width:'100%', height:40, borderRadius:8, background:'var(--glass-bg)', border:'1px solid var(--glass-border)', color:'var(--text-primary)', padding:'0 0.75rem', fontSize:'0.875rem' }}>
                  <option value="">{t('inventory.po.supplier')}...</option>

                  {suppliers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>
              <div>
                <label style={{ display:'block', fontSize:'0.78rem', color:'var(--text-secondary)', fontWeight:600, marginBottom:'0.35rem', textTransform:'uppercase' }}>{t('inventory.po.notes')}</label>
                <input value={form.notes} onChange={e => setForm(p => ({...p, notes: e.target.value}))} placeholder={t('inventory.po.notes') + "..."} style={{ width:'100%', boxSizing:'border-box', height:40, borderRadius:8, fontSize:'0.875rem' }}/>
              </div>

            </div>

            <div style={{ marginBottom:'1rem' }}>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'0.5rem' }}>
                <label style={{ fontSize:'0.78rem', color:'var(--text-secondary)', fontWeight:600, textTransform:'uppercase' }}>{t('inventory.po.items')}</label>
                <button type="button" onClick={addItem} style={{ background:'rgba(0,242,255,0.1)', border:'1px solid rgba(0,242,255,0.2)', color:'var(--accent)', padding:'0.25rem 0.75rem', borderRadius:6, cursor:'pointer', fontSize:'0.8rem', fontWeight:600 }}>+ {t('inventory.po.add_line')}</button>
              </div>

              {/* Column Headers */}
              <div style={{ display:'grid', gridTemplateColumns:'2fr 1fr 1fr auto', gap:'0.5rem', marginBottom:'0.35rem', paddingRight:'1.8rem' }}>
                <span style={{ fontSize:'0.75rem', color:'var(--text-secondary)', fontWeight:600 }}>{t('inventory.po.product_name')}</span>
                <span style={{ fontSize:'0.75rem', color:'var(--text-secondary)', fontWeight:600, textAlign:'center' }}>{t('inventory.po.quantity')}</span>
                <span style={{ fontSize:'0.75rem', color:'var(--text-secondary)', fontWeight:600 }}>{t('inventory.po.unit_cost')}</span>
                <span></span>
              </div>

              {form.items.map((item, i) => (
                <div key={i} style={{ display:'grid', gridTemplateColumns:'2fr 1fr 1fr auto', gap:'0.5rem', marginBottom:'0.5rem', alignItems:'center' }}>
                  <select required value={item.productId} onChange={e => updateItem(i, 'productId', e.target.value)} style={{ height:38, borderRadius:8, background:'var(--glass-bg)', border:'1px solid var(--glass-border)', color:'var(--text-primary)', padding:'0 0.75rem', fontSize:'0.875rem' }}>
                    <option value="">{t('inventory.po.product')}...</option>

                    {products.map(p => <option key={p.id} value={p.id}>{p.productName}</option>)}
                  </select>
                  <input type="number" min={1} value={item.quantity} onChange={e => updateItem(i, 'quantity', e.target.value)} placeholder="Số lượng" style={{ height:38, borderRadius:8, fontSize:'0.875rem', textAlign:'center' }}/>
                  <input type="number" min={0} value={item.unitCost} onChange={e => updateItem(i, 'unitCost', e.target.value)} placeholder="Đơn giá" style={{ height:38, borderRadius:8, fontSize:'0.875rem' }}/>
                  <button type="button" onClick={() => removeItem(i)} disabled={form.items.length===1} style={{ background:'rgba(239,68,68,0.1)', border:'none', color:'#ef4444', padding:'0.4rem 0.6rem', borderRadius:8, cursor:'pointer' }}><X size={14}/></button>
                </div>
              ))}
            </div>

            <div style={{ display:'flex', justifyContent:'flex-end', gap:'0.75rem' }}>
              <button type="button" onClick={closeForm} style={{ padding:'0.5rem 1.25rem', background:'rgba(255,255,255,0.05)', border:'1px solid rgba(255,255,255,0.1)', borderRadius:8, color:'var(--text-secondary)', cursor:'pointer', fontWeight:600 }}>{t('products.modal.cancel')}</button>
              <button type="submit" disabled={saving} style={{ padding:'0.5rem 1.5rem', background:'var(--accent)', border:'none', borderRadius:8, color:'#000', cursor:'pointer', fontWeight:700 }}>
                {saving ? t('inventory.po.completing') : (editingPoId ? t('inventory.po.edit') : t('inventory.po.create'))}
              </button>

            </div>
          </form>
        </div>
      )}

      <div className="glass-card" style={{ padding:0, overflow:'hidden' }}>
        {loading ? <div style={{ padding:'4rem', textAlign:'center', color:'var(--text-secondary)' }}>{t('common.loading')}</div> : (

          <table style={{ width:'100%', borderCollapse:'collapse' }}>
            <thead>
              <tr style={{ borderBottom:'1px solid rgba(255,255,255,0.06)' }}>
                {['#',t('inventory.tab.suppliers'),t('orders.table.date'),t('orders.table.total'),t('inventory.po.notes'),t('customers.filter.status'),''].map(h => (

                  <th key={h} style={{ padding:'1rem 1.25rem', textAlign:'left', fontSize:'0.75rem', color:'var(--text-secondary)', fontWeight:700, textTransform:'uppercase' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {orders.length === 0 ? (
                <tr><td colSpan={7} style={{ padding:'4rem', textAlign:'center', color:'var(--text-secondary)' }}>{t('common.no_results')}</td></tr>
              ) : orders.map(o => (

                <tr key={o.id} style={{ borderBottom:'1px solid rgba(255,255,255,0.04)' }}
                  onMouseOver={e => e.currentTarget.style.background='rgba(255,255,255,0.02)'}
                  onMouseOut={e => e.currentTarget.style.background='transparent'}>
                  <td style={{ padding:'1rem 1.25rem', fontWeight:700, color:'var(--accent)', fontFamily:'monospace' }}>#{o.id}</td>
                  <td style={{ padding:'1rem 1.25rem', fontWeight:600 }}>{o.supplier?.name || '—'}</td>
                  <td style={{ padding:'1rem 1.25rem', color:'var(--text-secondary)', fontSize:'0.875rem', whiteSpace:'nowrap' }}>{o.orderDate ? new Date(o.orderDate).toLocaleDateString(settings.language === 'Tiếng Việt' ? 'vi-VN' : 'en-US') : '—'}</td>
                  <td style={{ padding:'1rem 1.25rem', fontWeight:700, color:'#10b981' }}>{o.totalAmount ? (o.totalAmount).toLocaleString(settings.language === 'Tiếng Việt' ? 'vi-VN' : 'en-US')+(settings.language === 'Tiếng Việt' ? 'đ' : '$') : '—'}</td>
                  <td style={{ padding:'1rem 1.25rem', color:'var(--text-secondary)', fontSize:'0.85rem', maxWidth:180, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{o.notes||'—'}</td>

                  <td style={{ padding:'1rem 1.25rem' }}>
                    <span style={{ padding:'0.2rem 0.7rem', borderRadius:99, fontSize:'0.75rem', fontWeight:700, color: o.status==='COMPLETED'?'#10b981':o.status==='CANCELLED'?'#ef4444':'#f59e0b', background: o.status==='COMPLETED'?'rgba(16,185,129,0.1)':o.status==='CANCELLED'?'rgba(239,68,68,0.1)':'rgba(245,158,11,0.1)' }}>
                      {o.status}
                    </span>
                  </td>
                  <td style={{ padding:'1rem 1.25rem', display:'flex', gap:'0.5rem', alignItems:'center' }}>
                    {o.status === 'PENDING' && (
                      <>
                        <button onClick={() => handleEdit(o)} style={{ background:'rgba(0,242,255,0.1)', border:'1px solid rgba(0,242,255,0.2)', color:'var(--accent)', padding:'0.35rem 0.75rem', borderRadius:8, cursor:'pointer', fontSize:'0.8rem', fontWeight:700, display:'inline-flex', alignItems:'center', gap:'0.3rem' }}>
                          <Edit size={13}/>{t('common.edit')}
                        </button>
                        <button onClick={() => handleComplete(o.id)} disabled={completing===o.id} style={{ background:'rgba(16,185,129,0.1)', border:'1px solid rgba(16,185,129,0.2)', color:'#10b981', padding:'0.35rem 0.75rem', borderRadius:8, cursor:'pointer', fontSize:'0.8rem', fontWeight:700, display:'inline-flex', alignItems:'center', gap:'0.3rem' }}>
                          <Check size={13}/>{completing===o.id ? '...' : t('inventory.po.complete')}
                        </button>
                      </>
                    )}

                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

// --- Inventory Logs Tab ---
const InventoryLogsTab = () => {
  const { t, settings } = useSettingsStore();
  const [logs, setLogs] = useState([]);

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/api/catalog/admin/inventory/logs')
      .then(r => setLogs(Array.isArray(r.data) ? r.data : []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const TYPE_CFG = { IN:{ color:'#10b981', bg:'rgba(16,185,129,0.1)', label:t('inventory.logs.type.in') }, OUT:{ color:'#ef4444', bg:'rgba(239,68,68,0.1)', label:t('inventory.logs.type.out') }, ADJUST:{ color:'#f59e0b', bg:'rgba(245,158,11,0.1)', label:t('inventory.logs.type.adjust') } };


  return (
    <div className="glass-card" style={{ padding:0, overflow:'hidden' }}>
      {loading ? <div style={{ padding:'4rem', textAlign:'center', color:'var(--text-secondary)' }}>{t('common.loading')}</div> : (

        <div style={{ overflowX:'auto' }}>
          <table style={{ width:'100%', borderCollapse:'collapse' }}>
            <thead>
              <tr style={{ borderBottom:'1px solid rgba(255,255,255,0.06)' }}>
                {['#',t('nav.products'),t('customers.filter.role'),t('inventory.logs.quantity'),t('inventory.logs.reference'),t('inventory.po.notes'),t('audit.table.time')].map(h => (
                  <th key={h} style={{ padding:'1rem 1.25rem', textAlign:'left', fontSize:'0.75rem', color:'var(--text-secondary)', fontWeight:700, textTransform:'uppercase' }}>{h}</th>
                ))}
              </tr>
            </thead>

            <tbody>
              {logs.length === 0 ? (
                <tr><td colSpan={7} style={{ padding:'4rem', textAlign:'center', color:'var(--text-secondary)' }}>{t('common.no_results')}</td></tr>
              ) : logs.map(log => {

                const tc = TYPE_CFG[log.type] || { color:'#6b7280', bg:'rgba(107,114,128,0.1)', label:log.type };
                return (
                  <tr key={log.id} style={{ borderBottom:'1px solid rgba(255,255,255,0.04)' }}
                    onMouseOver={e => e.currentTarget.style.background='rgba(255,255,255,0.02)'}
                    onMouseOut={e => e.currentTarget.style.background='transparent'}>
                    <td style={{ padding:'1rem 1.25rem', color:'var(--text-secondary)', fontFamily:'monospace' }}>#{log.id}</td>
                    <td style={{ padding:'1rem 1.25rem', fontWeight:600, fontSize:'0.875rem' }}>{log.product?.productName || `#${log.product?.id}`}</td>
                    <td style={{ padding:'1rem 1.25rem' }}><span style={{ padding:'0.2rem 0.7rem', borderRadius:99, fontSize:'0.75rem', fontWeight:700, color:tc.color, background:tc.bg }}>{tc.label}</span></td>
                    <td style={{ padding:'1rem 1.25rem', fontWeight:700, color: log.quantityChanged > 0 ? '#10b981' : '#ef4444' }}>
                      {log.quantityChanged > 0 ? '+' : ''}{log.quantityChanged}
                    </td>
                    <td style={{ padding:'1rem 1.25rem', color:'var(--accent)', fontFamily:'monospace', fontSize:'0.85rem' }}>{log.referenceId||'—'}</td>
                    <td style={{ padding:'1rem 1.25rem', color:'var(--text-secondary)', fontSize:'0.85rem', maxWidth:180, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{log.notes||'—'}</td>
                    <td style={{ padding:'1rem 1.25rem', color:'var(--text-secondary)', fontSize:'0.8rem', whiteSpace:'nowrap' }}>{log.timestamp ? new Date(log.timestamp).toLocaleString(settings.language === 'Tiếng Việt' ? 'vi-VN' : 'en-US') : '—'}</td>
                  </tr>

                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

// --- Main Page ---
const Inventory = () => {
  const { t, settings } = useSettingsStore();
  const [tab, setTab] = useState('suppliers');

  const [products, setProducts] = useState([]);

  useEffect(() => {
    api.get('/api/catalog/products')
      .then(r => setProducts(Array.isArray(r.data) ? r.data : r.data?.content || []))
      .catch(err => console.error("Failed to fetch products for inventory", err));
  }, []);

  const TABS = [
    { key:'suppliers', label:t('inventory.tab.suppliers'), icon:<Truck size={16}/> },
    { key:'purchase-orders', label:t('inventory.tab.purchase_orders'), icon:<ClipboardList size={16}/> },
    { key:'logs', label:t('inventory.tab.logs'), icon:<Activity size={16}/> },
  ];


  return (
    <div className="animate-fade-in">
      <div style={{ marginBottom:'2rem' }}>
        <h1 style={{ fontSize:'2rem', fontWeight:800, letterSpacing:'-0.02em' }}>
          <span style={{ color:'var(--accent)' }}>{t('inventory.title').split(' ')[0]}</span> {t('inventory.title').split(' ').slice(1).join(' ')}
        </h1>
        <p style={{ color:'var(--text-secondary)', fontSize:'0.9rem', marginTop:'0.25rem' }}>{t('inventory.subtitle')}</p>
      </div>


      {/* Tabs */}
      <div style={{ display:'flex', gap:'0.5rem', marginBottom:'1.5rem', borderBottom:'1px solid rgba(255,255,255,0.06)', paddingBottom:'0' }}>
        {TABS.map(t => (
          <button key={t.key} onClick={() => setTab(t.key)} style={{
            display:'flex', alignItems:'center', gap:'0.5rem', padding:'0.75rem 1.5rem',
            background:'transparent', border:'none', cursor:'pointer', fontWeight:600, fontSize:'0.875rem',
            color: tab===t.key ? 'var(--accent)' : 'var(--text-secondary)',
            borderBottom: tab===t.key ? '2px solid var(--accent)' : '2px solid transparent',
            marginBottom:'-1px', transition:'all 0.2s'
          }}>
            {t.icon} {t.label}
          </button>
        ))}
      </div>

      {tab === 'suppliers' && <SuppliersTab />}
      {tab === 'purchase-orders' && <PurchaseOrdersTab products={products} />}
      {tab === 'logs' && <InventoryLogsTab />}
    </div>
  );
};

export default Inventory;
