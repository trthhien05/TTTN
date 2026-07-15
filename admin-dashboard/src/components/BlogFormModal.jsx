import React, { useState, useEffect, useRef } from 'react';
import { 
  X, Upload, Loader2, FileText, Image, Link, Bold, Italic, Underline, List, ListOrdered, Heading1, Heading2, Quote, Trash2, Plus, Sparkles
} from 'lucide-react';
import api from '../utils/api';

export default function BlogFormModal({ isOpen, onClose, post, onSuccess }) {
  const [formData, setFormData] = useState({
    title: '',
    slug: '',
    summary: '',
    content: '',
    coverImage: '',
    author: 'Admin',
    tags: '',
    status: 'DRAFT',
    recommendedProductIds: ''
  });

  const [loading, setLoading] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [error, setError] = useState('');
  const [products, setProducts] = useState([]);
  const [selectedProducts, setSelectedProducts] = useState([]);
  const [showCode, setShowCode] = useState(false);

  const editorRef = useRef(null);
  const coverInputRef = useRef(null);
  const editorImageInputRef = useRef(null);

  // Load all products for recommendation list
  useEffect(() => {
    if (isOpen) {
      api.get('/api/products?size=100')
        .then(res => {
          if (res.data && res.data.content) {
            setProducts(res.data.content);
          }
        })
        .catch(err => console.error("Error loading products:", err));
    }
  }, [isOpen]);

  // Load editing post data
  useEffect(() => {
    if (isOpen) {
      if (post) {
        setFormData({
          title: post.title || '',
          slug: post.slug || '',
          summary: post.summary || '',
          content: post.content || '',
          coverImage: post.coverImage || '',
          author: post.author || 'Admin',
          tags: post.tags || '',
          status: post.status || 'DRAFT',
          recommendedProductIds: post.recommendedProductIds || ''
        });

        // Initialize editor content
        if (editorRef.current) {
          editorRef.current.innerHTML = post.content || '';
        }

        // Set selected products
        if (post.recommendedProductIds) {
          const ids = post.recommendedProductIds.split(',').map(id => id.trim()).filter(Boolean);
          setSelectedProducts(ids);
        } else {
          setSelectedProducts([]);
        }
      } else {
        setFormData({
          title: '',
          slug: '',
          summary: '',
          content: '',
          coverImage: '',
          author: 'Admin',
          tags: '',
          status: 'DRAFT',
          recommendedProductIds: ''
        });
        setSelectedProducts([]);
        if (editorRef.current) {
          editorRef.current.innerHTML = '';
        }
      }
      setError('');
    }
  }, [isOpen, post]);

  if (!isOpen) return null;

  const handleCommand = (command, value = null) => {
    document.execCommand(command, false, value);
    if (editorRef.current) {
      setFormData(prev => ({ ...prev, content: editorRef.current.innerHTML }));
    }
  };

  // Strip background-color and unwanted inline styles from editor HTML
  const sanitizeHtml = (html) => {
    const parser = new DOMParser();
    const doc = parser.parseFromString(html, 'text/html');

    doc.body.querySelectorAll('*').forEach(el => {
      // Remove background-color inline style
      el.style.removeProperty('background-color');
      el.style.removeProperty('background');
      // Remove font-color overrides that could clash with theme
      // el.style.removeProperty('color'); // keep color for intentional formatting

      // If the element has no remaining inline style, clean up empty style attr
      if (el.getAttribute('style') === '' || el.getAttribute('style') === null) {
        el.removeAttribute('style');
      }

      // Remove empty <span> tags left behind by execCommand
      if (
        el.tagName === 'SPAN' &&
        !el.getAttribute('style') &&
        !el.className
      ) {
        el.replaceWith(...el.childNodes);
      }
    });

    return doc.body.innerHTML;
  };

  const handleEditorInput = () => {
    if (editorRef.current) {
      const cleaned = sanitizeHtml(editorRef.current.innerHTML);
      setFormData(prev => ({ ...prev, content: cleaned }));
    }
  };

  const handleCoverUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploadingImage(true);
    setError('');

    const uploadData = new FormData();
    uploadData.append('file', file);

    try {
      const res = await api.post('/api/blogs/admin/upload', uploadData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setFormData(prev => ({ ...prev, coverImage: res.data.url }));
    } catch (err) {
      console.error(err);
      setError('Tải ảnh bìa lên thất bại.');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleEditorImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setError('');

    const uploadData = new FormData();
    uploadData.append('file', file);

    try {
      const res = await api.post('/api/blogs/admin/upload', uploadData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      
      // Focus and insert image at cursor
      if (editorRef.current) {
        editorRef.current.focus();
        document.execCommand('insertImage', false, res.data.url);
        setFormData(prev => ({ ...prev, content: editorRef.current.innerHTML }));
      }
    } catch (err) {
      console.error(err);
      setError('Tải ảnh bài viết thất bại.');
    }
  };

  const handleAddProductRecommendation = (productId) => {
    const idStr = String(productId);
    if (!selectedProducts.includes(idStr)) {
      const updated = [...selectedProducts, idStr];
      setSelectedProducts(updated);
      setFormData(prev => ({ ...prev, recommendedProductIds: updated.join(',') }));
    }
  };

  const handleRemoveProductRecommendation = (idStr) => {
    const updated = selectedProducts.filter(id => id !== idStr);
    setSelectedProducts(updated);
    setFormData(prev => ({ ...prev, recommendedProductIds: updated.join(',') }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title.trim()) {
      setError('Vui lòng nhập tiêu đề bài viết');
      return;
    }
    if (!formData.content.trim() || formData.content === '<br>') {
      setError('Vui lòng nhập nội dung bài viết');
      return;
    }

    setLoading(true);
    setError('');

    try {
      // Final sanitize before saving to DB
      const cleanContent = sanitizeHtml(formData.content);
      const payload = { ...formData, content: cleanContent };

      if (post) {
        await api.put(`/api/blogs/admin/${post.id}`, payload);
      } else {
        await api.post('/api/blogs/admin', payload);
      }
      onSuccess();
      onClose();
    } catch (err) {
      console.error(err);
      setError('Lưu bài viết thất bại. Hãy kiểm tra lại dữ liệu.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={modalOverlayStyles}>
      <div className="glass-panel" style={modalContentStyles}>
        <div style={modalHeaderStyles}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <FileText style={{ color: 'var(--accent)' }} />
            <h3 style={{ margin: 0, fontWeight: 700 }}>
              {post ? 'Chỉnh Sửa Bài Viết' : 'Tạo Bài Viết Mới'}
            </h3>
          </div>
          <button onClick={onClose} style={closeBtnStyles}>
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} style={modalBodyStyles}>
          {error && <div style={errorBannerStyles}>{error}</div>}

          <div style={gridTwoCols}>
            {/* Title */}
            <div style={formGroupStyles}>
              <label style={labelStyles}>Tiêu đề bài viết <span style={{ color: 'red' }}>*</span></label>
              <input 
                type="text" 
                value={formData.title}
                onChange={e => setFormData(prev => ({ ...prev, title: e.target.value }))}
                placeholder="Nhập tiêu đề..."
                style={inputStyles}
                required
              />
            </div>

            {/* Author */}
            <div style={formGroupStyles}>
              <label style={labelStyles}>Tác giả</label>
              <input 
                type="text" 
                value={formData.author}
                onChange={e => setFormData(prev => ({ ...prev, author: e.target.value }))}
                style={inputStyles}
              />
            </div>
          </div>

          <div style={gridTwoCols}>
            {/* Slug */}
            <div style={formGroupStyles}>
              <label style={labelStyles}>Slug (Đường dẫn tĩnh - Để trống sẽ tự tạo)</label>
              <input 
                type="text" 
                value={formData.slug}
                onChange={e => setFormData(prev => ({ ...prev, slug: e.target.value }))}
                placeholder="vd: huong-dan-chon-ban-phim-co"
                style={inputStyles}
              />
            </div>

            {/* Tags */}
            <div style={formGroupStyles}>
              <label style={labelStyles}>Thẻ Tags (Ngăn cách bằng dấu phẩy)</label>
              <input 
                type="text" 
                value={formData.tags}
                onChange={e => setFormData(prev => ({ ...prev, tags: e.target.value }))}
                placeholder="keyboard, switch, gaming"
                style={inputStyles}
              />
            </div>
          </div>

          {/* Summary */}
          <div style={formGroupStyles}>
            <label style={labelStyles}>Tóm tắt ngắn (Hiển thị ngoài trang danh sách)</label>
            <textarea 
              value={formData.summary}
              onChange={e => setFormData(prev => ({ ...prev, summary: e.target.value }))}
              placeholder="Viết tóm tắt ngắn cho bài viết..."
              style={{ ...inputStyles, height: '70px', resize: 'vertical' }}
            />
          </div>

          <div style={gridTwoCols}>
            {/* Status */}
            <div style={formGroupStyles}>
              <label style={labelStyles}>Trạng thái xuất bản</label>
              <select 
                value={formData.status} 
                onChange={e => setFormData(prev => ({ ...prev, status: e.target.value }))}
                style={inputStyles}
              >
                <option value="DRAFT">Nháp (Draft)</option>
                <option value="PUBLISHED">Xuất bản công khai (Published)</option>
              </select>
            </div>

            {/* Cover Image */}
            <div style={formGroupStyles}>
              <label style={labelStyles}>Ảnh bìa (Cover Image)</label>
              <div style={{ display: 'flex', gap: '8px' }}>
                <input 
                  type="text" 
                  value={formData.coverImage}
                  onChange={e => setFormData(prev => ({ ...prev, coverImage: e.target.value }))}
                  placeholder="URL hình ảnh hoặc tải lên..."
                  style={{ ...inputStyles, flex: 1 }}
                />
                <button 
                  type="button" 
                  onClick={() => coverInputRef.current?.click()}
                  style={uploadBtnStyles}
                  disabled={uploadingImage}
                >
                  {uploadingImage ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />}
                  Tải lên
                </button>
                <input 
                  type="file" 
                  ref={coverInputRef} 
                  accept="image/*" 
                  style={{ display: 'none' }} 
                  onChange={handleCoverUpload}
                />
              </div>
            </div>
          </div>

          {formData.coverImage && (
            <div style={{ marginBottom: '16px' }}>
              <img 
                src={formData.coverImage} 
                alt="Preview Cover" 
                style={{ maxHeight: '150px', borderRadius: '8px', border: '1px solid var(--glass-border)', objectFit: 'cover' }}
              />
            </div>
          )}

          {/* Recommended Products */}
          <div style={formGroupStyles}>
            <label style={labelStyles}>Gợi ý sản phẩm trong bài viết</label>
            <div style={{ display: 'flex', gap: '8px', marginBottom: '8px', flexWrap: 'wrap' }}>
              {selectedProducts.map(id => {
                const prod = products.find(p => String(p.id) === id);
                return (
                  <div key={id} style={productBadgeStyles}>
                    <span>{prod ? prod.productName : `ID: ${id}`}</span>
                    <button type="button" onClick={() => handleRemoveProductRecommendation(id)} style={removeBadgeBtnStyles}>
                      <X size={10} />
                    </button>
                  </div>
                );
              })}
            </div>
            <select 
              onChange={e => {
                if (e.target.value) {
                  handleAddProductRecommendation(e.target.value);
                  e.target.value = '';
                }
              }}
              style={inputStyles}
            >
              <option value="">-- Chọn sản phẩm để gắn kèm gợi ý --</option>
              {products.map(p => (
                <option key={p.id} value={p.id}>{p.productName} ({p.sku})</option>
              ))}
            </select>
          </div>

          {/* Content Editor */}
          <div style={formGroupStyles}>
            <div style={{ display: 'flex', justifyContent: 'between', alignItems: 'center', marginBottom: '6px' }}>
              <label style={{ ...labelStyles, margin: 0 }}>Nội dung bài viết <span style={{ color: 'red' }}>*</span></label>
              <button 
                type="button" 
                onClick={() => setShowCode(!showCode)}
                style={codeToggleBtnStyles}
              >
                {showCode ? 'Xem Giao Diện' : 'Xem Mã HTML'}
              </button>
            </div>

            {showCode ? (
              <textarea 
                value={formData.content}
                onChange={e => {
                  setFormData(prev => ({ ...prev, content: e.target.value }));
                  if (editorRef.current) {
                    editorRef.current.innerHTML = e.target.value;
                  }
                }}
                style={codeTextareaStyles}
              />
            ) : (
              <div style={editorContainerStyles}>
                {/* Editor Toolbar */}
                <div style={editorToolbarStyles}>
                  <button type="button" onClick={() => handleCommand('bold')} style={toolbarBtnStyles} title="Bôi đậm"><Bold size={14} /></button>
                  <button type="button" onClick={() => handleCommand('italic')} style={toolbarBtnStyles} title="In nghiêng"><Italic size={14} /></button>
                  <button type="button" onClick={() => handleCommand('underline')} style={toolbarBtnStyles} title="Gạch chân"><Underline size={14} /></button>
                  <div style={toolbarDivider}></div>
                  <button type="button" onClick={() => handleCommand('formatBlock', 'H2')} style={toolbarBtnStyles} title="Tiêu đề 2"><Heading1 size={14} /></button>
                  <button type="button" onClick={() => handleCommand('formatBlock', 'H3')} style={toolbarBtnStyles} title="Tiêu đề 3"><Heading2 size={14} /></button>
                  <button type="button" onClick={() => handleCommand('formatBlock', 'BLOCKQUOTE')} style={toolbarBtnStyles} title="Khối trích dẫn"><Quote size={14} /></button>
                  <div style={toolbarDivider}></div>
                  <button type="button" onClick={() => handleCommand('insertUnorderedList')} style={toolbarBtnStyles} title="Danh sách chấm tròn"><List size={14} /></button>
                  <button type="button" onClick={() => handleCommand('insertOrderedList')} style={toolbarBtnStyles} title="Danh sách số"><ListOrdered size={14} /></button>
                  <div style={toolbarDivider}></div>
                  <button type="button" onClick={() => {
                    const url = prompt('Nhập liên kết URL:');
                    if (url) handleCommand('createLink', url);
                  }} style={toolbarBtnStyles} title="Chèn liên kết"><Link size={14} /></button>
                  <button type="button" onClick={() => editorImageInputRef.current?.click()} style={toolbarBtnStyles} title="Chèn ảnh"><Image size={14} /></button>
                  <input 
                    type="file" 
                    ref={editorImageInputRef} 
                    accept="image/*" 
                    style={{ display: 'none' }} 
                    onChange={handleEditorImageUpload}
                  />
                </div>

                {/* Editor Body */}
                <style>{`
                  .blog-editor-body::selection,
                  .blog-editor-body *::selection {
                    background: rgba(0, 242, 255, 0.25);
                    color: white;
                  }
                  .blog-editor-body::-moz-selection,
                  .blog-editor-body *::-moz-selection {
                    background: rgba(0, 242, 255, 0.25);
                    color: white;
                  }
                `}</style>
                <div 
                  ref={editorRef}
                  contentEditable
                  onInput={handleEditorInput}
                  style={editorBodyStyles}
                  className="blog-editor-body"
                  placeholder="Bắt đầu viết nội dung bài viết tại đây..."
                />
              </div>
            )}
          </div>

          {/* Footer Actions */}
          <div style={modalFooterStyles}>
            <button 
              type="button" 
              onClick={onClose}
              style={cancelBtnStyles}
              disabled={loading}
            >
              Hủy bỏ
            </button>
            <button 
              type="submit" 
              style={saveSubmitBtnStyles}
              disabled={loading}
            >
              {loading && <Loader2 size={16} className="animate-spin" />}
              {post ? 'Lưu cập nhật' : 'Đăng bài viết'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ── Styles ──────────────────────────────────────────────────
const modalOverlayStyles = {
  position: 'fixed',
  inset: 0,
  background: 'rgba(5, 7, 10, 0.75)',
  backdropFilter: 'blur(10px)',
  zIndex: 1000,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  padding: '1.5rem',
  overflowY: 'auto'
};

const modalContentStyles = {
  width: '100%',
  maxWidth: '900px',
  background: 'rgba(17, 24, 39, 0.95)',
  border: '1px solid var(--glass-border)',
  borderRadius: '16px',
  boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.5)',
  display: 'flex',
  flexDirection: 'column',
  maxHeight: '90vh'
};

const modalHeaderStyles = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  padding: '1.25rem 1.5rem',
  borderBottom: '1px solid var(--glass-border)'
};

const closeBtnStyles = {
  background: 'transparent',
  border: 'none',
  color: 'var(--text-secondary)',
  cursor: 'pointer',
  padding: '4px',
  borderRadius: '6px',
  transition: 'all 0.15s'
};

const modalBodyStyles = {
  padding: '1.5rem',
  overflowY: 'auto',
  flex: 1,
  display: 'flex',
  flexDirection: 'column',
  gap: '16px'
};

const gridTwoCols = {
  display: 'grid',
  gridTemplateColumns: '1fr 1fr',
  gap: '16px'
};

const formGroupStyles = {
  display: 'flex',
  flexDirection: 'column',
  gap: '6px'
};

const labelStyles = {
  fontSize: '0.8rem',
  fontWeight: 700,
  textTransform: 'uppercase',
  letterSpacing: '0.05em',
  color: 'var(--text-secondary)'
};

const inputStyles = {
  background: 'rgba(0, 0, 0, 0.2)',
  border: '1px solid var(--glass-border)',
  borderRadius: '8px',
  padding: '0.625rem 0.875rem',
  color: 'white',
  fontSize: '0.9rem',
  outline: 'none',
  transition: 'border-color 0.15s'
};

const uploadBtnStyles = {
  background: 'rgba(255, 255, 255, 0.05)',
  border: '1px solid var(--glass-border)',
  borderRadius: '8px',
  color: 'white',
  padding: '0 1rem',
  fontSize: '0.85rem',
  display: 'flex',
  alignItems: 'center',
  gap: '6px',
  cursor: 'pointer',
  transition: 'all 0.15s'
};

const codeToggleBtnStyles = {
  background: 'transparent',
  border: 'none',
  color: 'var(--accent)',
  fontSize: '0.75rem',
  fontWeight: 600,
  cursor: 'pointer'
};

const codeTextareaStyles = {
  background: '#090d16',
  border: '1px solid var(--glass-border)',
  borderRadius: '8px',
  padding: '1rem',
  color: '#39ff14',
  fontFamily: 'monospace',
  fontSize: '0.85rem',
  height: '280px',
  width: '100%',
  outline: 'none',
  resize: 'vertical'
};

const editorContainerStyles = {
  border: '1px solid var(--glass-border)',
  borderRadius: '8px',
  overflow: 'hidden',
  display: 'flex',
  flexDirection: 'column'
};

const editorToolbarStyles = {
  background: 'rgba(255, 255, 255, 0.02)',
  borderBottom: '1px solid var(--glass-border)',
  padding: '6px',
  display: 'flex',
  alignItems: 'center',
  gap: '4px',
  flexWrap: 'wrap'
};

const toolbarBtnStyles = {
  background: 'transparent',
  border: 'none',
  color: 'var(--text-secondary)',
  padding: '6px',
  borderRadius: '4px',
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  transition: 'all 0.1s'
};

const toolbarDivider = {
  width: '1px',
  height: '16px',
  background: 'var(--glass-border)',
  margin: '0 4px'
};

const editorBodyStyles = {
  minHeight: '280px',
  maxHeight: '400px',
  overflowY: 'auto',
  background: 'rgba(0, 0, 0, 0.15)',
  padding: '1rem',
  color: 'white',
  fontSize: '0.95rem',
  lineHeight: '1.6',
  outline: 'none',
  caretColor: 'white'
};

const productBadgeStyles = {
  background: 'rgba(86, 142, 255, 0.1)',
  border: '1px solid rgba(86, 142, 255, 0.3)',
  borderRadius: '20px',
  padding: '4px 10px',
  fontSize: '0.75rem',
  color: '#a0c4ff',
  display: 'flex',
  alignItems: 'center',
  gap: '6px'
};

const removeBadgeBtnStyles = {
  background: 'transparent',
  border: 'none',
  color: 'rgba(255, 255, 255, 0.4)',
  cursor: 'pointer',
  padding: 0,
  display: 'flex',
  alignItems: 'center'
};

const errorBannerStyles = {
  background: 'rgba(239, 68, 68, 0.1)',
  border: '1px solid rgba(239, 68, 68, 0.3)',
  color: '#f87171',
  padding: '10px 12px',
  borderRadius: '8px',
  fontSize: '0.85rem',
  fontWeight: 600
};

const modalFooterStyles = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'flex-end',
  gap: '12px',
  padding: '1.25rem 1.5rem',
  borderTop: '1px solid var(--glass-border)'
};

const cancelBtnStyles = {
  background: 'transparent',
  border: '1px solid var(--glass-border)',
  borderRadius: '8px',
  color: 'var(--text-secondary)',
  padding: '0.625rem 1.25rem',
  fontSize: '0.9rem',
  fontWeight: 600,
  cursor: 'pointer',
  transition: 'all 0.15s'
};

const saveSubmitBtnStyles = {
  background: 'var(--accent)',
  border: 'none',
  borderRadius: '8px',
  color: 'black',
  padding: '0.625rem 1.5rem',
  fontSize: '0.9rem',
  fontWeight: 700,
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  gap: '6px',
  boxShadow: '0 0 15px rgba(0, 242, 255, 0.3)',
  transition: 'all 0.15s'
};
