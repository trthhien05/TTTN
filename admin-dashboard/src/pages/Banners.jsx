import React, { useState, useEffect, useCallback } from 'react';
import { 
  Plus, Search, Edit2, Trash2, CheckCircle2, AlertCircle, Star, Loader2 as Spinner, ImageIcon, Upload
} from 'lucide-react';
import api from '../utils/api';
import useSettingsStore from '../store/settingsStore';

const Banners = () => {
  const { t, settings } = useSettingsStore();

  const [banners, setBanners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBanner, setEditingBanner] = useState(null);

  // Form states
  const [title, setTitle] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [linkUrl, setLinkUrl] = useState('');
  const [type, setType] = useState('HERO_SLIDER');
  const [isActive, setIsActive] = useState(true);
  const [displayOrder, setDisplayOrder] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [previewUrl, setPreviewUrl] = useState('');
  const fileInputRef = React.useRef(null);

  const fetchBanners = useCallback(async () => {
    try {
      setLoading(true);
      // Axios baseURL is already '/' so we need '/api' prefix for Nginx proxy
      const res = await api.get('/api/catalog/api/banners').catch(() => api.get('/api/banners'));
      setBanners(res.data || []);
    } catch (err) {
      console.error("Failed to fetch banners", err);
      // Fallback data for preview/development if backend fails to connect
      if (banners.length === 0) {
        setBanners([
            { id: 1, title: 'Chuột Gaming Mới', imageUrl: 'https://example.com/a.jpg', type: 'VERTICAL', active: true, displayOrder: 1 }
        ]);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBanners();
  }, [fetchBanners]);

  const handleAdd = () => {
    setEditingBanner(null);
    setTitle('');
    setImageUrl('');
    setLinkUrl('');
    setType('HERO_SLIDER');
    setIsActive(true);
    setDisplayOrder(0);
    setPreviewUrl('');
    setIsModalOpen(true);
  };

  const handleEdit = (banner) => {
    setEditingBanner(banner);
    setTitle(banner.title || '');
    setImageUrl(banner.imageUrl || '');
    setLinkUrl(banner.linkUrl || '');
    setType(banner.type || 'HERO_SLIDER');
    setIsActive(banner.active ?? true);
    setDisplayOrder(banner.displayOrder || 0);
    setPreviewUrl('');
    setIsModalOpen(true);
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);

    // Use FileReader for a robust base64 preview (avoids 'Not allowed to load local resource' blob errors)
    const reader = new FileReader();
    reader.onloadend = () => {
      setPreviewUrl(reader.result);
    };
    reader.readAsDataURL(file);

    setUploading(true);
    try {
      const res = await api.post('/api/catalog/api/banners/upload-image', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      }).catch(() => api.post('/api/banners/upload-image', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      }));
      
      setImageUrl(res.data);
      setPreviewUrl(''); // Clear preview once we have the real URL
    } catch (err) {
      console.error("Upload failed", err);
      alert("Tải ảnh thất bại: " + (err.response?.data || err.message));
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Bạn có chắc chắn muốn xóa banner này?')) return;
    try {
      await api.delete(`/api/catalog/api/banners/${id}`).catch(() => api.delete(`/api/banners/${id}`));
      fetchBanners();
    } catch (err) {
      console.error("Failed to delete", err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    
    const bannerData = { title, imageUrl, linkUrl, type, active: isActive, displayOrder: parseInt(displayOrder) };
    
    try {
      if (editingBanner) {
        await api.put(`/api/catalog/api/banners/${editingBanner.id}`, bannerData)
          .catch(() => api.put(`/api/banners/${editingBanner.id}`, bannerData));
      } else {
        await api.post('/api/catalog/api/banners', bannerData)
          .catch(() => api.post('/api/banners', bannerData));
      }
      setIsModalOpen(false);
      fetchBanners();
    } catch (err) {
      console.error("Submit failed", err);
      alert("Failed to save banner");
    } finally {
      setSubmitting(false);
    }
  };

  const filteredBanners = (Array.isArray(banners) ? banners : []).filter(b => 
    b.title?.toLowerCase().includes(searchTerm.toLowerCase())
  );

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
            <span style={{ color: 'var(--accent)' }}>Visual</span> Assets
          </h1>
          <div style={{ color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.95rem' }}>
            <div style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--accent)', boxShadow: '0 0 10px var(--accent)' }}></div>
            {banners.length} Active Banners
          </div>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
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
              border: 'none'
            }}
          >
            <Plus size={18} strokeWidth={3} /> {t('banners.add') || 'Thêm Banner'}
          </button>
        </div>
      </div>

      <div className="glass-panel" style={{ padding: '1rem', marginBottom: '1.5rem' }}>
        <div style={{ position: 'relative', width: '100%', maxWidth: '400px' }}>
          <Search size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
          <input 
            type="text" 
            placeholder="Tìm kiếm banner..."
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
                <th style={{ padding: '1.25rem', color: 'var(--text-secondary)' }}>Banner Info</th>
                <th style={{ padding: '1.25rem', color: 'var(--text-secondary)' }}>Link / Type</th>
                <th style={{ padding: '1.25rem', color: 'var(--text-secondary)' }}>Status</th>
                <th style={{ padding: '1.25rem', textAlign: 'right', color: 'var(--text-secondary)' }}>Actions</th>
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
              ) : filteredBanners.length === 0 ? (
                <tr>
                  <td colSpan="4" style={{ padding: '4rem', textAlign: 'center' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem', color: 'var(--text-secondary)' }}>
                      <Star size={48} opacity={0.2} />
                      <p>Không có banner nào</p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredBanners.map((b) => (
                  <tr key={b.id} className="table-row-hover" style={{ borderBottom: '1px solid var(--glass-border)' }}>
                    <td style={{ padding: '1.25rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
                        <div style={{ 
                          width: '120px', 
                          height: '64px', 
                          borderRadius: '10px', 
                          overflow: 'hidden', 
                          background: 'rgba(255,255,255,0.03)', 
                          flexShrink: 0,
                          border: '1px solid var(--glass-border)',
                          boxShadow: '0 4px 15px rgba(0,0,0,0.3)'
                        }}>
                          {b.imageUrl ? (
                            <img src={b.imageUrl} alt={b.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                          ) : (
                            <ImageIcon size={24} color="var(--text-secondary)" />
                          )}
                        </div>
                        <div style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: '1rem' }}>
                          {b.title}
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 400, marginTop: '2px' }}>
                            Order Index: <span style={{ color: 'var(--accent)' }}>{b.displayOrder}</span>
                          </div>
                        </div>
                      </div>
                    </td>
                    <td style={{ padding: '1.25rem' }}>
                      <div style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                        <span style={{ display: 'inline-block', padding: '2px 8px', borderRadius: '4px', background: 'rgba(59, 130, 246, 0.1)', color: 'var(--accent)', marginBottom: '4px' }}>
                          {b.type || 'HERO_SLIDER'}
                        </span>
                        <br/>
                        <a href={b.linkUrl} target="_blank" rel="noreferrer" style={{ color: 'var(--text-secondary)',textDecoration: 'none' }}>
                            {b.linkUrl || 'No Link'}
                        </a>
                      </div>
                    </td>
                    <td style={{ padding: '1.25rem' }}>
                      {b.active ? (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#10b981', fontSize: '0.875rem' }}>
                          <CheckCircle2 size={16} /> <span>Đang bật</span>
                        </div>
                      ) : (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                          <AlertCircle size={16} /> <span>Đang tắt</span>
                        </div>
                      )}
                    </td>
                    <td style={{ padding: '1.25rem', textAlign: 'right' }}>
                      <div style={{ display: 'flex', gap: '0.25rem', justifyContent: 'flex-end' }}>
                        <button onClick={() => handleEdit(b)} className="btn-icon" title="Sửa">
                          <Edit2 size={16} />
                        </button>
                        <button onClick={() => handleDelete(b.id)} className="btn-icon text-danger" title="Xóa">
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
            maxWidth: '600px', 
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
                {editingBanner ? "Cập nhật Banner" : "Thêm Banner Mới"}
              </h2>
              <button 
                onClick={() => setIsModalOpen(false)} 
                style={{ background: 'rgba(255,255,255,0.05)', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', width: '32px', height: '32px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              >
                <Plus size={20} style={{ transform: 'rotate(45deg)' }} />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} style={{ padding: '2rem' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                
                <div className="input-group">
                  <label style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem', display: 'block' }}>
                    Tên/Chi tiết Banner
                  </label>
                  <input 
                    required 
                    type="text" 
                    value={title} 
                    onChange={(e) => setTitle(e.target.value)} 
                    className="glass-input" 
                    style={{ width: '100%', padding: '0.875rem 1rem', fontSize: '1rem' }} 
                    placeholder="VD: Khuyến mãi Tết 2024" 
                  />
                </div>

                <div className="input-group">
                  <label style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem', display: 'block' }}>
                    URL Mẫu Ảnh
                  </label>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <input 
                      required 
                      type="text" 
                      value={imageUrl} 
                      onChange={(e) => setImageUrl(e.target.value)} 
                      className="glass-input" 
                      style={{ flex: 1, padding: '0.875rem 1rem', fontSize: '1rem' }} 
                      placeholder="https://..." 
                    />
                    <input 
                      type="file" 
                      ref={fileInputRef} 
                      onChange={handleImageUpload} 
                      style={{ display: 'none' }} 
                      accept="image/*"
                    />
                    <button 
                      type="button" 
                      onClick={() => fileInputRef.current.click()}
                      disabled={uploading}
                      className="btn"
                      style={{ background: 'rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', gap: '0.5rem', minWidth: '120px' }}
                    >
                      {uploading ? <Spinner size={16} className="animate-spin" /> : <Upload size={16} />}
                      {uploading ? 'Đang tải...' : 'Tải ảnh'}
                    </button>
                  </div>
                  {imageUrl && (
                      <div style={{ marginTop: '0.5rem', width: '100%', height: '140px', borderRadius: '12px', overflow: 'hidden', border: '1px solid var(--glass-border)', backgroundColor: 'rgba(0,0,0,0.2)' }}>
                          <img src={previewUrl || imageUrl} alt="preview" style={{width: '100%', height:'100%', objectFit: 'contain'}} />
                      </div>
                  )}
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div className="input-group">
                    <label style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem', display: 'block' }}>
                      Phân Loại (Type)
                    </label>
                    <select 
                      value={type} 
                      onChange={(e) => setType(e.target.value)} 
                      className="glass-input" 
                      style={{ width: '100%', padding: '0.875rem 1rem', fontSize: '1rem', backgroundColor: 'rgba(255,255,255,0.05)' }} 
                    >
                        <option value="HERO_SLIDER">Slider Khung Hero</option>
                        <option value="VERTICAL">Banner Dọc Trang Chủ</option>
                        <option value="TOP_PROMO">Banner Khuyến Mãi Đầu Trang</option>
                        <option value="TICKER">Ticker Text</option>
                    </select>
                  </div>
                  <div className="input-group">
                    <label style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem', display: 'block' }}>
                      Đường Dẫn Đích (Link URL)
                    </label>
                    <input 
                      type="text" 
                      value={linkUrl} 
                      onChange={(e) => setLinkUrl(e.target.value)} 
                      className="glass-input" 
                      style={{ width: '100%', padding: '0.875rem 1rem', fontSize: '1rem' }} 
                      placeholder="/shop hoặc https://..." 
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div className="input-group">
                    <label style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem', display: 'block' }}>
                      Thứ Tự (Order)
                    </label>
                    <input 
                      type="number" 
                      value={displayOrder} 
                      onChange={(e) => setDisplayOrder(e.target.value)} 
                      className="glass-input" 
                      style={{ width: '100%', padding: '0.875rem 1rem', fontSize: '1rem' }} 
                    />
                  </div>
                  
                  <div style={{ display: 'flex', alignItems: 'center', marginTop: '1.5rem' }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', cursor: 'pointer' }}>
                      <div style={{ position: 'relative' }}>
                        <input 
                          type="checkbox" 
                          checked={isActive} 
                          onChange={(e) => setIsActive(e.target.checked)} 
                          style={{ opacity: 0, position: 'absolute', width: '100%', height: '100%', cursor: 'pointer' }}
                        />
                        <div style={{ 
                          width: '40px', 
                          height: '20px', 
                          background: isActive ? 'var(--accent)' : 'rgba(255,255,255,0.1)',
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
                            left: isActive ? '22px' : '2px',
                            transition: 'all 0.3s'
                          }}></div>
                        </div>
                      </div>
                      <span style={{ fontSize: '0.875rem', fontWeight: 500, color: isActive ? 'var(--accent)' : 'var(--text-secondary)' }}>
                        Trạng thái Hoạt động
                      </span>
                    </label>
                  </div>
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
                    Hủy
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
                        Lưu Thay Đổi
                      </div>
                    )}
                  </button>
                </div>
              </div>
            </form>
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
        
        select.glass-input option {
          background-color: #131b2c; /* match --bg-secondary */
          color: #f8fafc; /* match --text-primary */
          padding: 10px;
        }
      `}</style>
    </div>
  );
};

export default Banners;
