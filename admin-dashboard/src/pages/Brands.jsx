import React, { useState, useEffect, useCallback } from 'react';
import { 
  Plus, Search, Edit2, Trash2, Tag,
  Package, CheckCircle2, AlertCircle, LayoutGrid, Star, Loader2 as Spinner, Image as ImageIcon
} from 'lucide-react';
import api from '../utils/api';
import useSettingsStore from '../store/settingsStore';

const Brands = () => {
  const { t, settings } = useSettingsStore();

  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBrand, setEditingBrand] = useState(null);

  // Form states
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [logoPreview, setLogoPreview] = useState(null);
  const [logoFile, setLogoFile] = useState(null);
  const [isFeatured, setIsFeatured] = useState(false);
  const [selectedIds, setSelectedIds] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  const fetchBrands = useCallback(async () => {
    try {
      setLoading(true);
      // Assuming api-gateway routes /api/catalog/** to product-catalog-service
      const res = await api.get('/api/brand/v1/brands');
      setBrands(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error("Failed to fetch brands", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBrands();
  }, [fetchBrands]);

  const handleAdd = () => {
    setEditingBrand(null);
    setName('');
    setDescription('');
    setLogoFile(null);
    setIsFeatured(false);
    setIsModalOpen(true);
  };

  const handleEdit = (brand) => {
    setEditingBrand(brand);
    setName(brand.name || '');
    setDescription(brand.description || '');
    setLogoFile(null);
    setIsFeatured(brand.featured || false);
    setIsModalOpen(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm(t('brands.confirm_delete'))) return;
    try {
      await api.delete(`/api/brand/v1/brands/${id}`);
      setSelectedIds(prev => prev.filter(item => item !== id));
      fetchBrands();
    } catch (err) {
      console.error("Failed to delete", err);
    }
  };

  const handleBulkDelete = async () => {
    if (!window.confirm(t('common.confirm_bulk_delete').replace('{count}', selectedIds.length))) return;
    try {
      setSubmitting(true);
      await api.post('/api/brand/v1/brands/bulk-delete', selectedIds);
      setSelectedIds([]);
      fetchBrands();
    } catch (err) {
      console.error("Bulk delete failed", err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleBulkStatusChange = async (status) => {
    try {
      setSubmitting(true);
      await api.post('/api/brand/v1/brands/bulk-status', { ids: selectedIds, status });
      setSelectedIds([]);
      fetchBrands();
    } catch (err) {
      console.error("Bulk status change failed", err);
    } finally {
      setSubmitting(false);
    }
  };

  const toggleSelect = (id) => {
    setSelectedIds(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === filteredBrands.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredBrands.map(b => b.id));
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setLogoFile(file);
      setLogoPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    
    try {
      const formData = new FormData();
      formData.append('name', name);
      formData.append('description', description);
      formData.append('isFeatured', isFeatured);
      if (logoFile) {
        formData.append('logo', logoFile);
      }

      if (editingBrand) {
        await api.put(`/api/brand/v1/brands/${editingBrand.id}`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
      } else {
        await api.post(`/api/brand/v1/brands`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
      }
      setIsModalOpen(false);
      fetchBrands();
    } catch (err) {
      console.error("Submit failed", err);
      alert("Failed to save brand");
    } finally {
      setSubmitting(false);
    }
  };

  const filteredBrands = (Array.isArray(brands) ? brands : []).filter(b => 
    b.name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="animate-fade-in" style={{ paddingBottom: '3rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '2rem' }}>
        <div>
          <h1 style={{ fontSize: '2rem', fontWeight: 700, marginBottom: '0.5rem', letterSpacing: '-0.025em' }}>
            {t('brands.title')}
          </h1>
          <p style={{ color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Star size={16} /> {brands.length} {t('brands.total')}
          </p>
        </div>
        <div>
          <button onClick={handleAdd} className="btn btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Plus size={18} /> {t('brands.add')}
          </button>
        </div>
      </div>

      <div className="glass-panel" style={{ padding: '1rem', marginBottom: '1.5rem' }}>
        <div style={{ position: 'relative', width: '100%', maxWidth: '400px' }}>
          <Search size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
          <input 
            type="text" 
            placeholder={t('brands.search_placeholder')}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="glass-input"
            style={{ paddingLeft: '2.75rem', borderRadius: '0.75rem', width: '100%' }}
          />
        </div>
      </div>

      <div className="glass-panel" style={{ overflow: 'hidden', padding: 0 }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--glass-border)', background: 'rgba(255, 255, 255, 0.03)' }}>
                <th style={{ padding: '1.25rem', width: '50px' }}>
                  <input 
                    type="checkbox" 
                    checked={filteredBrands.length > 0 && selectedIds.length === filteredBrands.length}
                    onChange={toggleSelectAll}
                    style={{ cursor: 'pointer' }}
                  />
                </th>
                <th style={{ padding: '1.25rem', color: 'var(--text-secondary)' }}>{t('brands.table.info')}</th>
                <th style={{ padding: '1.25rem', color: 'var(--text-secondary)' }}>{t('brands.table.description')}</th>
                <th style={{ padding: '1.25rem', color: 'var(--text-secondary)' }}>{t('brands.table.status')}</th>
                <th style={{ padding: '1.25rem', textAlign: 'right', color: 'var(--text-secondary)' }}>{t('brands.table.actions')}</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="4" style={{ padding: '4rem', textAlign: 'center' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
                      <Spinner size={32} className="animate-spin" color="var(--accent)" />
                    </div>
                  </td>
                </tr>
              ) : filteredBrands.length === 0 ? (
                <tr>
                  <td colSpan="4" style={{ padding: '4rem', textAlign: 'center' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem', color: 'var(--text-secondary)' }}>
                      <Star size={48} opacity={0.2} />
                      <p>No brands found</p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredBrands.map((b) => (
                  <tr key={b.id} className="table-row-hover" style={{ borderBottom: '1px solid var(--glass-border)', background: selectedIds.includes(b.id) ? 'rgba(var(--accent-rgb), 0.05)' : 'transparent' }}>
                    <td style={{ padding: '1.25rem' }}>
                      <input 
                        type="checkbox" 
                        checked={selectedIds.includes(b.id)}
                        onChange={() => toggleSelect(b.id)}
                        style={{ cursor: 'pointer' }}
                      />
                    </td>
                    <td style={{ padding: '1.25rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <div style={{ width: '48px', height: '48px', borderRadius: '0.75rem', overflow: 'hidden', background: 'rgba(255,255,255,0.05)', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          {b.logoUrl ? (
                            <img src={b.logoUrl} alt={b.name} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                          ) : (
                            <ImageIcon size={24} color="var(--text-secondary)" />
                          )}
                        </div>
                        <div style={{ fontWeight: 600, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          {b.name}
                          {b.featured && <Star size={14} fill="var(--accent)" color="var(--accent)" />}
                        </div>
                      </div>
                    </td>
                    <td style={{ padding: '1.25rem', maxWidth: '300px' }}>
                      <div style={{ color: 'var(--text-secondary)', fontSize: '0.875rem',  whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {b.description || 'No description'}
                      </div>
                    </td>
                    <td style={{ padding: '1.25rem' }}>
                      {b.status === 'ACTIVE' ? (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#10b981', fontSize: '0.875rem' }}>
                          <CheckCircle2 size={16} /> <span>{t('brands.status.active')}</span>
                        </div>
                      ) : (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                          <AlertCircle size={16} /> <span>{t('brands.status.inactive')}</span>
                        </div>
                      )}
                    </td>
                    <td style={{ padding: '1.25rem', textAlign: 'right' }}>
                      <div style={{ display: 'flex', gap: '0.25rem', justifyContent: 'flex-end' }}>
                        <button onClick={() => handleEdit(b)} className="btn-icon" title="Edit">
                          <Edit2 size={16} />
                        </button>
                        <button onClick={() => handleDelete(b.id)} className="btn-icon text-danger" title="Delete">
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
          <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(5, 8, 15, 0.8)', backdropFilter: 'blur(10px)' }} onClick={() => setIsModalOpen(false)}></div>
          
          <div className="glass-panel modal-glass animate-scale-in" style={{ 
            width: '100%', 
            maxWidth: '750px', 
            maxHeight: '90vh', 
            overflowY: 'auto',
            position: 'relative',
            padding: 0,
            border: '1px solid rgba(255, 255, 255, 0.1)'
          }}>
            {/* Header */}
            <div style={{
              padding: '1.5rem',
              borderBottom: '1px solid var(--glass-border)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              position: 'sticky',
              top: 0,
              background: 'rgba(15, 23, 42, 0.8)',
              backdropFilter: 'blur(10px)',
              zIndex: 10
            }}>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <div style={{ width: '8px', height: '24px', background: 'var(--accent)', borderRadius: '4px' }}></div>
                {editingBrand ? t('brands.modal.edit') : t('brands.modal.add')}
              </h2>
              <button 
                onClick={() => setIsModalOpen(false)} 
                style={{ background: 'rgba(255,255,255,0.05)', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', width: '32px', height: '32px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              >
                <Plus size={20} style={{ transform: 'rotate(45deg)' }} />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} style={{ padding: '2rem' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '220px 1fr', gap: '2rem' }}>
                {/* Left Column: Logo */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    <label style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                      {t('brands.modal.logo')}
                    </label>
                    <div style={{ 
                      aspectRatio: '1', 
                      borderRadius: '1.25rem', 
                      background: 'rgba(255,255,255,0.02)', 
                      border: '2px dashed rgba(255, 255, 255, 0.1)',
                      overflow: 'hidden', 
                      display: 'flex', 
                      alignItems: 'center', 
                      justifyContent: 'center',
                      position: 'relative',
                      transition: 'all 0.3s ease',
                      cursor: 'pointer'
                    }} className="group hvr-glow">
                      {logoPreview ? (
                        <img src={logoPreview} alt="Preview" style={{ width: '100%', height: '100%', objectFit: 'contain', padding: '1rem' }} />
                      ) : (
                        <div style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>
                          <ImageIcon size={32} style={{ marginBottom: '0.5rem', opacity: 0.5 }} />
                          <p style={{ fontSize: '0.75rem' }}>Upload Brand Logo</p>
                        </div>
                      )}
                      <label style={{ 
                        position: 'absolute', 
                        inset: 0, 
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        background: 'rgba(0,0,0,0.4)',
                        opacity: logoPreview ? 0 : 1,
                        transition: 'opacity 0.3s'
                      }}>
                        <input type="file" hidden accept="image/*" onChange={handleFileChange} />
                      </label>
                    </div>
                    <p style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', textAlign: 'center', marginTop: '0.5rem' }}>
                      Recommended: 512x512px (PNG/SVG)
                    </p>
                  </div>

                  <div style={{ 
                    padding: '1rem', 
                    borderRadius: '12px', 
                    background: 'rgba(59, 130, 246, 0.05)', 
                    border: '1px solid rgba(59, 130, 246, 0.1)',
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '0.75rem'
                  }}>
                    <Star size={18} color="var(--accent)" style={{ flexShrink: 0, marginTop: '2px' }} />
                    <div>
                      <h4 style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--accent)', marginBottom: '0.25rem' }}>Featured Brand</h4>
                      <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
                        Featured brands will be highlighted and shown at the top of lists.
                      </p>
                      <label style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', cursor: 'pointer', marginTop: '0.75rem' }}>
                        <div style={{ position: 'relative' }}>
                          <input 
                            type="checkbox" 
                            checked={isFeatured} 
                            onChange={(e) => setIsFeatured(e.target.checked)} 
                            style={{ opacity: 0, position: 'absolute', width: '100%', height: '100%', cursor: 'pointer' }}
                          />
                          <div style={{ 
                            width: '40px', 
                            height: '20px', 
                            background: isFeatured ? 'var(--accent)' : 'rgba(255,255,255,0.1)',
                            borderRadius: '20px',
                            transition: 'all 0.3s'
                          }}>
                            <div style={{ 
                              width: '16px', 
                              height: '16px', 
                              background: 'white', 
                              borderRadius: '50%', 
                              position: 'absolute',
                              top: '2px',
                              left: isFeatured ? '22px' : '2px',
                              transition: 'all 0.3s'
                            }}></div>
                          </div>
                        </div>
                        <span style={{ fontSize: '0.8125rem', fontWeight: 500, color: isFeatured ? 'var(--accent)' : 'var(--text-secondary)' }}>
                          {isFeatured ? 'Enabled' : 'Disabled'}
                        </span>
                      </label>
                    </div>
                  </div>
                </div>
                
                {/* Right Column: Info */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                  <div className="input-group">
                    <label style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem', display: 'block' }}>
                      {t('brands.modal.name')}
                    </label>
                    <div style={{ position: 'relative' }}>
                      <Tag size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--accent)', opacity: 0.5 }} />
                      <input 
                        required 
                        type="text" 
                        value={name} 
                        onChange={(e) => setName(e.target.value)} 
                        className="glass-input" 
                        style={{ width: '100%', padding: '0.875rem 1rem 0.875rem 2.75rem', fontSize: '1rem' }} 
                        placeholder="e.g. Nike, Adidas, Sony..." 
                      />
                    </div>
                  </div>
                  
                  <div className="input-group">
                    <label style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem', display: 'block' }}>
                      {t('brands.modal.description')}
                    </label>
                    <textarea 
                      rows={8} 
                      value={description} 
                      onChange={(e) => setDescription(e.target.value)} 
                      className="glass-input" 
                      style={{ width: '100%', padding: '1rem', resize: 'none', lineHeight: 1.6 }} 
                      placeholder="Tell the story of this brand or provide a detailed description..."
                    ></textarea>
                  </div>

                  <div style={{ 
                    marginTop: '1rem', 
                    paddingTop: '1.5rem', 
                    borderTop: '1px solid rgba(255,255,255,0.05)',
                    display: 'flex', 
                    gap: '1rem',
                    justifyContent: 'flex-end'
                  }}>
                    <button type="button" onClick={() => setIsModalOpen(false)} className="btn" style={{ background: 'rgba(255,255,255,0.05)', padding: '0.875rem 2rem' }}>
                      {t('brands.modal.cancel')}
                    </button>
                    <button 
                      type="submit" 
                      disabled={submitting} 
                      className="btn btn-primary hvr-glow" 
                      style={{ padding: '0.875rem 2.5rem', minWidth: '160px' }}
                    >
                      {submitting ? <Spinner className="animate-spin" size={20} /> : (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <CheckCircle2 size={18} />
                          {t('brands.modal.save')}
                        </div>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {selectedIds.length > 0 && (
        <div className="animate-slide-up" style={{ position: 'fixed', bottom: '2rem', left: '50%', transform: 'translateX(-50%)', zIndex: 1000, minWidth: '400px' }}>
          <div className="glass-panel" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '1rem 2rem', background: 'rgba(15, 23, 42, 0.9)', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.3)', border: '1px solid var(--accent)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <span style={{ color: 'var(--accent)', fontWeight: 700, fontSize: '1.125rem' }}>{selectedIds.length}</span>
              <span style={{ color: 'white' }}>{t('common.selected')}</span>
            </div>
            <div style={{ display: 'flex', gap: '1rem' }}>
              <button onClick={() => handleBulkStatusChange('ACTIVE')} className="btn" style={{ background: 'rgba(16, 185, 129, 0.1)', color: '#10b981', border: '1px solid rgba(16, 185, 129, 0.2)', fontSize: '0.875rem' }}>
                {t('common.activate_selected')}
              </button>
              <button onClick={() => handleBulkStatusChange('INACTIVE')} className="btn" style={{ background: 'rgba(239, 68, 68, 0.1)', color: 'var(--danger)', border: '1px solid rgba(239, 68, 68, 0.2)', fontSize: '0.875rem' }}>
                {t('common.deactivate_selected')}
              </button>
              <button onClick={handleBulkDelete} className="btn text-danger" style={{ background: 'rgba(239, 68, 68, 0.2)', border: '1px solid var(--danger)', fontSize: '0.875rem' }}>
                {t('common.delete_selected')}
              </button>
              <button onClick={() => setSelectedIds([])} className="btn-icon" style={{ color: 'white' }}>
                <Plus size={18} style={{ transform: 'rotate(45deg)' }} />
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        .btn-icon {
          background: transparent;
          border: none;
          color: var(--text-secondary);
          cursor: pointer;
          padding: 0.5rem;
          border-radius: 0.5rem;
          transition: all 0.2s;
        }
        .btn-icon:hover {
          background: rgba(255, 255, 255, 0.05);
          color: var(--text-primary);
        }
        .btn-icon.text-danger:hover {
          background: rgba(239, 68, 68, 0.1);
          color: var(--danger);
        }
        .table-row-hover { transition: background 0.2s; }
        .table-row-hover:hover { background: rgba(255, 255, 255, 0.02); }
      `}</style>
    </div>
  );
};

export default Brands;
