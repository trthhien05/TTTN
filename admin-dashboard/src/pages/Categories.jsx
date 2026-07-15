import React, { useState, useEffect, useCallback, useRef } from 'react';
import { createPortal } from 'react-dom';
import { 
  Plus, Search, Edit2, Trash2, FolderTree, CheckCircle2, AlertCircle, Loader2 as Spinner, Image as ImageIcon, Upload, X
} from 'lucide-react';
import api from '../utils/api';
import useSettingsStore from '../store/settingsStore';

const Categories = () => {
  const { t, settings } = useSettingsStore();

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [expandedIds, setExpandedIds] = useState([]); // State để lưu ID các danh mục đang mở

  // Form states
  const [name, setName] = useState('');
  const [parentId, setParentId] = useState('');
  const [sortIndex, setSortIndex] = useState(0);
  const [showOnHome, setShowOnHome] = useState(false);
  const [iconPreview, setIconPreview] = useState(null);
  const [iconFile, setIconFile] = useState(null);
  const [bannerPreview, setBannerPreview] = useState(null);
  const [bannerFile, setBannerFile] = useState(null);
  const [seoTitle, setSeoTitle] = useState('');
  const [seoDescription, setSeoDescription] = useState('');
  const [selectedIds, setSelectedIds] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  // Refs for file inputs
  const iconInputRef = useRef(null);
  const bannerInputRef = useRef(null);

  const fetchCategories = useCallback(async () => {
    try {
      setLoading(true);
      const res = await api.get('/api/category/v1/categories');
      setCategories(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error("Failed to fetch categories", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  const handleAdd = () => {
    setEditingCategory(null);
    setName('');
    setParentId('');
    setSortIndex(0);
    setShowOnHome(false);
    setBannerPreview(null);
    setBannerFile(null);
    setSeoTitle('');
    setSeoDescription('');
    setIsModalOpen(true);
  };

  const handleEdit = (cat) => {
    setEditingCategory(cat);
    setName(cat.name || '');
    setParentId(cat.parentId || '');
    setSortIndex(cat.sortIndex || 0);
    setShowOnHome(cat.showOnHome || false);
    setBannerPreview(cat.bannerUrl);
    setBannerFile(null);
    setSeoTitle(cat.seoTitle || '');
    setSeoDescription(cat.seoDescription || '');
    setIsModalOpen(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm(t('categories.confirm_delete'))) return;
    try {
      await api.delete(`/api/category/v1/categories/${id}`);
      setSelectedIds(prev => prev.filter(item => item !== id));
      fetchCategories();
    } catch (err) {
      console.error("Failed to delete", err);
    }
  };

  const handleBulkDelete = async () => {
    if (!window.confirm(t('common.confirm_bulk_delete').replace('{count}', selectedIds.length))) return;
    try {
      setSubmitting(true);
      await api.post('/api/category/v1/categories/bulk-delete', selectedIds);
      setSelectedIds([]);
      fetchCategories();
    } catch (err) {
      console.error("Bulk delete failed", err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleBulkStatusChange = async (status) => {
    try {
      setSubmitting(true);
      await api.post('/api/category/v1/categories/bulk-status', { ids: selectedIds, status });
      setSelectedIds([]);
      fetchCategories();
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
    if (selectedIds.length === filteredCategories.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredCategories.map(c => c.id));
    }
  };

  const handleIconChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setIconFile(file);
      setIconPreview(URL.createObjectURL(file));
    }
  };

  const handleBannerChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setBannerFile(file);
      setBannerPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    
    try {
      const formData = new FormData();
      formData.append('name', name);
      if (parentId) formData.append('parentId', parentId);
      formData.append('sortIndex', sortIndex);
      formData.append('showOnHome', showOnHome);
      formData.append('seoTitle', seoTitle);
      formData.append('seoDescription', seoDescription);

      if (iconFile) formData.append('icon', iconFile);
      if (bannerFile) formData.append('banner', bannerFile);

      if (editingCategory) {
        await api.put(`/api/category/v1/categories/${editingCategory.id}`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
      } else {
        await api.post(`/api/category/v1/categories`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
      }
      setIsModalOpen(false);
      fetchCategories();
    } catch (err) {
      console.error("Submit failed", err);
      alert("Failed to save category");
    } finally {
      setSubmitting(false);
    }
  };

  const toggleExpanded = (id) => {
    setExpandedIds(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  // Helper function to build a tree structure
  const buildTree = (items) => {
    const rootItems = items.filter(item => !item.parentId);
    const getChildren = (parentId) => {
      return items
        .filter(item => item.parentId === parentId)
        .sort((a, b) => (a.sortIndex || 0) - (b.sortIndex || 0));
    };

    const result = [];
    const flatten = (nodes, depth = 0) => {
      nodes.forEach(node => {
        result.push({ ...node, depth });
        const children = getChildren(node.id);
        if (children.length > 0 && (expandedIds.includes(node.id) || searchTerm)) {
          flatten(children, depth + 1);
        }
      });
    };

    flatten(rootItems.sort((a, b) => (a.sortIndex || 0) - (b.sortIndex || 0)));
    return result;
  };

  const filteredCategories = (Array.isArray(categories) ? categories : []).filter(c => 
    c.name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const treeCategories = searchTerm ? filteredCategories : buildTree(categories);

  // Helper to get parent name
  const getParentName = (pid) => {
    if (!pid) return t('categories.modal.parent_none');
    const parent = categories.find(c => String(c.id) === String(pid));
    return parent ? parent.name : pid; // Fallback to pid if name not found, but should not happen
  };

  // Logic for hierarchical indentation
  const getIndent = (cat) => {
    if (!cat.parentId) return 0;
    let depth = 0;
    let current = cat;
    const maxDepth = 5;
    while (current.parentId && depth < maxDepth) {
      const parent = categories.find(c => String(c.id) === String(current.parentId));
      if (parent) {
        depth++;
        current = parent;
      } else break;
    }
    return depth;
  };

  const handleToggleStatus = async (cat) => {
    const newStatus = cat.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    try {
      await api.post('/api/category/v1/categories/bulk-status', { ids: [cat.id], status: newStatus });
      fetchCategories();
    } catch (err) {
      console.error("Status toggle failed", err);
    }
  };

  useEffect(() => {
    if (isModalOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isModalOpen]);

  return (
    <div className="animate-fade-in" style={{ paddingBottom: '3rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '2.5rem', gap: '2rem' }}>
        <div>
          <h1 style={{ 
            fontSize: '2.5rem', 
            fontWeight: 800, 
            marginBottom: '0.25rem', 
            letterSpacing: '-0.02em',
            fontFamily: 'var(--font-heading)'
          }}>
            <span style={{ color: 'var(--accent)' }}>{t('categories.title').split(' ')[0]}</span> {t('categories.title').split(' ').slice(1).join(' ')}
          </h1>
          <div style={{ color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.95rem' }}>
            <div style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--accent)', boxShadow: '0 0 10px var(--accent)' }}></div>
            {categories.length} {t('categories.total')}
          </div>

        </div>
        <div>
          <button 
            onClick={handleAdd} 
            className="btn" 
            style={{ 
              background: 'linear-gradient(135deg, var(--accent), var(--accent-purple))',
              color: 'white',
              display: 'flex', 
              alignItems: 'center', 
              gap: '0.5rem',
              boxShadow: '0 8px 20px rgba(0, 242, 255, 0.2)',
              border: 'none',
              padding: '0.875rem 1.5rem',
              borderRadius: '12px',
              cursor: 'pointer',
              fontWeight: 600
            }}
          >
            <Plus size={18} strokeWidth={3} /> {t('categories.add')}
          </button>
        </div>
      </div>

      <div className="glass-panel" style={{ padding: '1rem', marginBottom: '1.5rem' }}>
        <div style={{ position: 'relative', width: '100%', maxWidth: '400px' }}>
          <Search size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
          <input 
            type="text" 
            placeholder={t('categories.search_placeholder')}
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
                    checked={filteredCategories.length > 0 && selectedIds.length === filteredCategories.length}
                    onChange={toggleSelectAll}
                    style={{ cursor: 'pointer' }}
                  />
                </th>
                <th style={{ padding: '1.25rem', color: 'var(--text-secondary)' }}>{t('categories.table.info')}</th>
                <th style={{ padding: '1.25rem', color: 'var(--text-secondary)' }}>{t('categories.table.parent')}</th>
                <th style={{ padding: '1.25rem', color: 'var(--text-secondary)' }}>{t('categories.table.sort')}</th>
                <th style={{ padding: '1.25rem', color: 'var(--text-secondary)' }}>{t('categories.table.on_home')}</th>
                <th style={{ padding: '1.25rem', color: 'var(--text-secondary)' }}>{t('brands.table.status')}</th>
                <th style={{ padding: '1.25rem', textAlign: 'right', color: 'var(--text-secondary)' }}>{t('brands.table.actions')}</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="7" style={{ padding: '4rem', textAlign: 'center' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
                      <Spinner size={32} className="animate-spin" color="var(--accent)" />
                    </div>
                  </td>
                </tr>
              ) : treeCategories.length === 0 ? (
                <tr>
                  <td colSpan="7" style={{ padding: '4rem', textAlign: 'center' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem', color: 'var(--text-secondary)' }}>
                      <FolderTree size={48} opacity={0.2} />
                      <p>{t('common.no_results')}</p>
                    </div>
                  </td>
                </tr>
              ) : (
                treeCategories.map((c) => {
                  const hasChildren = categories.some(child => child.parentId === c.id);
                  const isExpanded = expandedIds.includes(c.id);
                  const depth = c.depth || 0;

                  return (
                    <tr key={c.id} className="table-row-hover" style={{ 
                      borderBottom: '1px solid var(--glass-border)', 
                      background: selectedIds.includes(c.id) ? 'rgba(var(--accent-rgb), 0.05)' : 'transparent',
                      opacity: c.status === 'ACTIVE' ? 1 : 0.6
                    }}>
                      <td style={{ padding: '1.25rem' }}>
                        <input 
                          type="checkbox" 
                          checked={selectedIds.includes(c.id)}
                          onChange={() => toggleSelect(c.id)}
                          style={{ cursor: 'pointer' }}
                        />
                      </td>
                      <td style={{ padding: '1.25rem' }}>
                        <div style={{ 
                          marginLeft: `${depth * 2.5}rem`,
                          display: 'flex', 
                          alignItems: 'center', 
                          gap: '0.75rem' 
                        }}>
                          {/* Chevron for expanding */}
                          {hasChildren ? (
                            <button 
                              onClick={() => toggleExpanded(c.id)}
                              style={{ 
                                background: 'none', 
                                border: 'none', 
                                padding: 0, 
                                cursor: 'pointer',
                                color: isExpanded ? 'var(--accent)' : 'var(--text-secondary)',
                                display: 'flex',
                                alignItems: 'center',
                                transition: 'transform 0.2s'
                              }}
                            >
                              <Plus 
                                size={14} 
                                style={{ transform: isExpanded ? 'rotate(45deg)' : 'none', transition: 'transform 0.2s' }} 
                              />
                            </button>
                          ) : (
                            <div style={{ width: 14 }} />
                          )}

                          <div style={{ 
                            width: '36px', 
                            height: '36px', 
                            borderRadius: '8px', 
                            background: depth === 0 ? 'rgba(86,142,255,0.05)' : 'rgba(255,255,255,0.02)', 
                            overflow: 'hidden', 
                            display: 'flex', 
                            alignItems: 'center', 
                            justifyContent: 'center',
                            border: '1px solid var(--glass-border)',
                          }}>
                            {c.iconUrl ? (
                              <img src={c.iconUrl} alt={c.name} style={{ width: '100%', height: '100%', objectFit: 'contain', padding: '4px' }} />
                            ) : (
                              <ImageIcon size={16} color="var(--text-secondary)" />
                            )}
                          </div>
                          <div>
                            <div style={{ 
                              fontWeight: depth === 0 ? 800 : 600, 
                              color: depth === 0 ? 'white' : 'var(--text-primary)', 
                              fontSize: depth === 0 ? '1rem' : '0.9rem',
                              letterSpacing: depth === 0 ? '-0.01em' : 'normal'
                            }}>
                              {c.name}
                            </div>
                            {hasChildren && !isExpanded && (
                              <div style={{ fontSize: '0.7rem', color: 'var(--accent)', fontWeight: 700, marginTop: '2px', opacity: 0.7 }}>
                                {categories.filter(child => child.parentId === c.id).length} DANH MỤC CON
                              </div>
                            )}
                          </div>
                        </div>
                      </td>
                      <td style={{ padding: '1.25rem', color: 'var(--text-secondary)' }}>
                        <span style={{ fontSize: '0.875rem', opacity: 0.6 }}>
                          {!c.parentId ? <span style={{ color: 'var(--accent)', fontWeight: 700, fontSize: '0.7rem' }}>ROOT</span> : getParentName(c.parentId)}
                        </span>
                      </td>
                      <td style={{ padding: '1.25rem', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                        {c.sortIndex}
                      </td>
                      <td style={{ padding: '1.25rem' }}>
                        {c.showOnHome ? (
                          <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#10b981', boxShadow: '0 0 10px #10b981' }} title="On Home" />
                        ) : (
                          <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'rgba(255,255,255,0.1)' }} title="Off Home" />
                        )}
                      </td>
                      <td style={{ padding: '1.25rem' }}>
                        <button 
                          onClick={() => handleToggleStatus(c)}
                          style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
                        >
                          <div style={{ 
                            display: 'flex', 
                            alignItems: 'center', 
                            gap: '0.5rem', 
                            color: c.status === 'ACTIVE' ? '#10b981' : 'var(--text-secondary)', 
                            fontSize: '0.8rem',
                            fontWeight: 700,
                            padding: '0.25rem 0.75rem',
                            background: c.status === 'ACTIVE' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(255, 255, 255, 0.05)',
                            borderRadius: '20px',
                            border: `1px solid ${c.status === 'ACTIVE' ? 'rgba(16, 185, 129, 0.2)' : 'rgba(255, 255, 255, 0.1)'}`
                          }}>
                            {c.status === 'ACTIVE' ? 'ACTIVE' : 'INACTIVE'}
                          </div>
                        </button>
                      </td>
                      <td style={{ padding: '1.25rem', textAlign: 'right' }}>
                        <div style={{ display: 'flex', gap: '0.25rem', justifyContent: 'flex-end' }}>
                          <button onClick={() => handleEdit(c)} className="btn-icon" title="Edit">
                            <Edit2 size={14} />
                          </button>
                          <button onClick={() => handleDelete(c.id)} className="btn-icon text-danger" title="Delete">
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && createPortal(
        <div style={{ 
          position: 'fixed', 
          top: 0, 
          left: 0, 
          right: 0, 
          bottom: 0, 
          zIndex: 1000, 
          display: 'flex', 
          alignItems: 'flex-start', 
          justifyContent: 'center', 
          padding: '2rem',
          overflowY: 'auto',
          background: 'rgba(5, 8, 15, 0.85)', 
          backdropFilter: 'blur(12px)'
        }}>
          <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0 }} onClick={() => setIsModalOpen(false)} />
          
          <div className="glass-panel modal-glass animate-scale-in" style={{ 
            width: '100%', 
            maxWidth: '780px',
            maxHeight: '90vh',
            display: 'flex',
            flexDirection: 'column',
            position: 'relative',
            padding: 0,
            border: '1px solid rgba(86,142,255,0.15)',
            borderRadius: '18px',
            overflow: 'hidden',
            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)'
          }}>
            {/* ── Sticky Header ── */}
            <div style={{
              padding: '1.5rem 2rem',
              borderBottom: '1px solid var(--glass-border)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              background: 'rgba(10,14,23,0.98)',
              backdropFilter: 'blur(10px)',
              borderRadius: '18px 18px 0 0',
            }}>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '0.75rem', fontFamily: 'var(--font-heading)' }}>
                <div style={{ width: '6px', height: '30px', background: 'linear-gradient(to bottom, var(--accent), var(--accent-purple))', borderRadius: '3px', boxShadow: '0 0 15px var(--accent)' }} />
                <span>
                  {editingCategory ? t('categories.modal.edit_title') : t('categories.modal.add_title')}
                </span>

              </h2>
              <button 
                onClick={() => setIsModalOpen(false)} 
                style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid var(--glass-border)', color: 'var(--text-secondary)', cursor: 'pointer', width: '36px', height: '36px', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'var(--transition)' }}
                onMouseOver={e => e.currentTarget.style.color = 'white'}
                onMouseOut={e => e.currentTarget.style.color = 'var(--text-secondary)'}
              >
                <X size={18} />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} style={{ 
              padding: '2rem', 
              display: 'flex', 
              flexDirection: 'column', 
              gap: '1.5rem',
              flex: 1,
              overflowY: 'auto',
              minHeight: 0
            }}>

              {/* ── ROW 1: Images side-by-side ── */}
              <div style={{ display: 'grid', gridTemplateColumns: '120px 1fr', gap: '1.25rem', padding: '1.25rem', background: 'rgba(255,255,255,0.02)', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)' }}>
                {/* Icon */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  <label style={{ fontSize: '0.68rem', fontWeight: 700, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Icon</label>
                  <div
                    onClick={() => iconInputRef.current?.click()}
                    style={{
                      width: '100px', height: '100px',
                      borderRadius: '10px',
                      background: 'rgba(255,255,255,0.02)',
                      border: iconPreview ? '2px solid rgba(86,142,255,0.5)' : '2px dashed rgba(255,255,255,0.12)',
                      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                      position: 'relative', overflow: 'hidden', cursor: 'pointer', gap: '0.35rem',
                      transition: 'all 0.2s',
                    }}
                    onMouseEnter={e => e.currentTarget.style.background = 'rgba(86,142,255,0.06)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.02)'}
                  >
                    {iconPreview ? (
                      <img src={iconPreview} alt="Icon" style={{ width: '100%', height: '100%', objectFit: 'contain', padding: '8px' }} />
                    ) : (
                      <>
                        <ImageIcon size={22} color="rgba(255,255,255,0.2)" />
                        <span style={{ fontSize: '0.58rem', color: 'rgba(255,255,255,0.25)', fontWeight: 700, textAlign: 'center' }}>{t('categories.modal.click_upload')}</span>
                      </>

                    )}
                    <input ref={iconInputRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handleIconChange} />
                  </div>
                  {iconPreview && (
                    <button type="button" onClick={() => { setIconPreview(null); setIconFile(null); }}
                      style={{ fontSize: '0.62rem', color: '#ef4444', background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '3px', fontWeight: 700, padding: 0 }}>
                      <X size={9} /> {t('categories.modal.delete_image')}
                    </button>
                  )}
                </div>

                {/* Banner */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  <label style={{ fontSize: '0.68rem', fontWeight: 700, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>{t('categories.modal.banner')} ({t('categories.modal.banner_size')})</label>
                  <div
                    onClick={() => bannerInputRef.current?.click()}
                    style={{
                      width: '100%', aspectRatio: '16/5',
                      borderRadius: '10px',
                      background: 'rgba(255,255,255,0.02)',
                      border: bannerPreview ? '2px solid rgba(86,142,255,0.5)' : '2px dashed rgba(255,255,255,0.12)',
                      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                      position: 'relative', overflow: 'hidden', cursor: 'pointer', gap: '0.4rem',
                      transition: 'all 0.2s',
                    }}
                    onMouseEnter={e => e.currentTarget.style.background = 'rgba(86,142,255,0.06)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.02)'}
                  >
                    {bannerPreview ? (
                      <>
                        <img src={bannerPreview} alt="Banner" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        <div className="banner-hover-overlay" style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', flexDirection: 'column', opacity: 0, transition: 'opacity 0.2s' }}
                          onMouseEnter={e => e.currentTarget.style.opacity = 1}
                          onMouseLeave={e => e.currentTarget.style.opacity = 0}>
                          <Upload size={20} color="white" />
                          <span style={{ color: 'white', fontSize: '0.75rem', fontWeight: 700 }}>{t('categories.modal.change_image')}</span>
                        </div>
                      </>
                    ) : (
                      <>
                        <Upload size={22} color="rgba(255,255,255,0.2)" />
                        <span style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.3)', fontWeight: 700 }}>{t('categories.modal.upload_banner')}</span>
                        <span style={{ fontSize: '0.62rem', color: 'rgba(255,255,255,0.18)' }}>{t('categories.modal.banner_desc')}</span>
                      </>
                    )}
                    <input ref={bannerInputRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handleBannerChange} />
                  </div>
                  {bannerPreview && (
                    <button type="button" onClick={() => { setBannerPreview(null); setBannerFile(null); }}
                      style={{ fontSize: '0.62rem', color: '#ef4444', background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '3px', fontWeight: 700, padding: 0 }}>
                      <X size={9} /> {t('categories.modal.delete_banner')}
                    </button>
                  )}
                </div>
              </div>

              {/* ── ROW 2: General Information ── */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <div style={{ width: '3px', height: '16px', background: 'var(--accent)', borderRadius: '2px' }} />
                  <h3 style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--accent)', textTransform: 'uppercase', letterSpacing: '0.1em', margin: 0 }}>{t('categories.modal.general_info')}</h3>
                </div>

                <div className="input-group">
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.5rem', display: 'block' }}>{t('categories.modal.name')} *</label>
                  <input required type="text" value={name} onChange={(e) => setName(e.target.value)} className="glass-input" placeholder="e.g. Gaming Peripherals" />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 140px', gap: '1rem' }}>
                  <div className="input-group">
                    <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.5rem', display: 'block' }}>{t('categories.modal.parent')}</label>
                    <select value={parentId} onChange={(e) => setParentId(e.target.value)} className="glass-input" style={{ background: 'rgba(255,255,255,0.03)', color: '#fff' }}>
                      <option value="" style={{ background: '#111', color: '#fff' }}>- Không có danh mục cha -</option>
                      {categories.filter(c => String(c.id) !== String(editingCategory?.id)).map(c => (
                        <option key={c.id} value={c.id} style={{ background: '#111', color: '#fff' }}>{c.name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="input-group">
                    <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.5rem', display: 'block' }}>{t('categories.modal.sort')}</label>
                    <input type="number" value={sortIndex} onChange={(e) => setSortIndex(e.target.value)} className="glass-input" />
                  </div>
                </div>

                {/* Show on Home toggle */}
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', cursor: 'pointer', padding: '0.875rem 1rem', background: 'rgba(255,255,255,0.02)', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.05)' }}>
                  <div style={{ position: 'relative', flexShrink: 0 }}>
                    <input type="checkbox" checked={showOnHome} onChange={(e) => setShowOnHome(e.target.checked)} style={{ opacity: 0, position: 'absolute', width: 0, height: 0 }} />
                    <div style={{ width: '38px', height: '20px', background: showOnHome ? 'var(--accent)' : 'rgba(255,255,255,0.1)', borderRadius: '20px', transition: '0.25s', position: 'relative' }}>
                      <div style={{ width: '14px', height: '14px', background: 'white', borderRadius: '50%', position: 'absolute', top: '3px', left: showOnHome ? '21px' : '3px', transition: '0.25s', boxShadow: '0 1px 3px rgba(0,0,0,0.3)' }} />
                    </div>
                  </div>
                  <div>
                    <div style={{ fontSize: '0.85rem', fontWeight: 600, color: showOnHome ? 'white' : 'var(--text-secondary)' }}>{t('categories.modal.show_on_home')}</div>
                    <div style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.3)', marginTop: '1px' }}>{t('categories.modal.home_desc')}</div>
                  </div>
                </label>
              </div>

              {/* ── ROW 3: SEO ── */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', padding: '1.25rem', background: 'rgba(16,185,129,0.04)', borderRadius: '12px', border: '1px solid rgba(16,185,129,0.12)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <CheckCircle2 size={14} color="#10b981" />
                  <h3 style={{ fontSize: '0.8rem', fontWeight: 700, color: '#10b981', textTransform: 'uppercase', letterSpacing: '0.1em', margin: 0 }}>{t('categories.modal.seo_section')}</h3>
                </div>
                <div className="input-group">
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.5rem', display: 'block' }}>{t('categories.modal.seo_title')}</label>
                  <input type="text" value={seoTitle} onChange={(e) => setSeoTitle(e.target.value)} className="glass-input" placeholder={t('categories.modal.seo_title_placeholder')} />
                </div>
                <div className="input-group">
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.5rem', display: 'block' }}>{t('categories.modal.seo_description')}</label>
                  <textarea rows={2} value={seoDescription} onChange={(e) => setSeoDescription(e.target.value)} className="glass-input" style={{ resize: 'none' }} placeholder={t('categories.modal.seo_description_placeholder')} />
                </div>
              </div>

              {/* ── Actions ── */}
              <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', paddingTop: '0.5rem', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                <button type="button" onClick={() => setIsModalOpen(false)} className="btn" style={{ background: 'rgba(255,255,255,0.05)', padding: '0.75rem 1.5rem' }}>
                  {t('categories.modal.cancel')}
                </button>
                <button type="submit" disabled={submitting} className="btn btn-primary hvr-glow" style={{ padding: '0.75rem 2.5rem', minWidth: '150px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                  {submitting ? <><Spinner className="animate-spin" size={16} /> {t('categories.modal.saving')}</> : t('categories.modal.save')}
                </button>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
};

export default Categories;

