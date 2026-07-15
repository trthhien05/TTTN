import React, { useState, useEffect } from 'react';
import { 
  Plus, Edit, Trash2, Search, FileText, CheckCircle2, AlertTriangle, Eye, ArrowRight, Loader2
} from 'lucide-react';
import api from '../utils/api';
import BlogFormModal from '../components/BlogFormModal';

export default function Blogs() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedPost, setSelectedPost] = useState(null);

  const fetchPosts = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/api/blogs/admin/all?query=${search}&page=${currentPage}&size=10`);
      if (res.data) {
        setPosts(res.data.content || []);
        setTotalPages(res.data.totalPages || 0);
      }
    } catch (err) {
      console.error("Error loading blog posts:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, [currentPage]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setCurrentPage(0);
    fetchPosts();
  };

  const handleOpenAddModal = () => {
    setSelectedPost(null);
    setModalOpen(true);
  };

  const handleOpenEditModal = (post) => {
    setSelectedPost(post);
    setModalOpen(true);
  };

  const handleDeletePost = async (id) => {
    if (!window.confirm("Bạn có chắc chắn muốn xóa bài viết này không?")) return;
    try {
      await api.delete(`/api/blogs/admin/${id}`);
      fetchPosts();
    } catch (err) {
      console.error(err);
      alert("Xóa bài viết thất bại.");
    }
  };

  const handleToggleStatus = async (post) => {
    const newStatus = post.status === 'PUBLISHED' ? 'DRAFT' : 'PUBLISHED';
    try {
      await api.put(`/api/blogs/admin/${post.id}`, {
        ...post,
        status: newStatus
      });
      fetchPosts();
    } catch (err) {
      console.error(err);
      alert("Thay đổi trạng thái thất bại.");
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800, margin: 0, letterSpacing: '-0.02em' }}>
            Quản Lý Bài Viết Blogs
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginTop: '4px' }}>
            Quản lý, xuất bản tin tức công nghệ và hướng dẫn mua sắm.
          </p>
        </div>
        <button onClick={handleOpenAddModal} style={addBtnStyles}>
          <Plus size={16} /> Viết Bài Mới
        </button>
      </div>

      {/* Filter Toolbar */}
      <div className="glass-panel" style={toolbarStyles}>
        <form onSubmit={handleSearchSubmit} style={{ display: 'flex', gap: '10px', flex: 1, maxWidth: '400px' }}>
          <input 
            type="text" 
            placeholder="Tìm kiếm bài viết theo tiêu đề..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={inputStyles}
          />
          <button type="submit" style={searchBtnStyles}>
            <Search size={16} />
          </button>
        </form>
      </div>

      {/* Blogs Table */}
      <div className="glass-panel" style={{ overflow: 'hidden' }}>
        {loading ? (
          <div style={{ padding: '4rem', display: 'flex', justifyContent: 'center', color: 'var(--accent)' }}>
            <Loader2 size={32} className="animate-spin" />
          </div>
        ) : posts.length === 0 ? (
          <div style={emptyStateStyles}>
            <FileText size={48} style={{ opacity: 0.2, marginBottom: '12px' }} />
            <h4 style={{ margin: 0 }}>Không có bài viết nào</h4>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginTop: '6px' }}>
              Hãy nhấn nút "Viết Bài Mới" để bắt đầu sáng tạo nội dung.
            </p>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={tableStyles}>
              <thead>
                <tr style={thRowStyles}>
                  <th style={thStyles}>Ảnh</th>
                  <th style={thStyles}>Bài Viết</th>
                  <th style={thStyles}>Tác Giả</th>
                  <th style={thStyles}>Lượt Xem</th>
                  <th style={thStyles}>Trạng Thái</th>
                  <th style={thStyles}>Ngày Tạo</th>
                  <th style={{ ...thStyles, textAlign: 'right' }}>Hành Động</th>
                </tr>
              </thead>
              <tbody>
                {posts.map(post => (
                  <tr key={post.id} style={trStyles}>
                    <td style={tdStyles}>
                      {post.coverImage ? (
                        <img 
                          src={post.coverImage} 
                          alt="Cover" 
                          style={{ width: '60px', height: '40px', objectFit: 'cover', borderRadius: '4px', border: '1px solid var(--glass-border)' }}
                        />
                      ) : (
                        <div style={emptyImageStyles}><FileText size={16} /></div>
                      )}
                    </td>
                    <td style={tdStyles}>
                      <div style={{ fontWeight: 600, color: 'white' }}>{post.title}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '2px', fontFamily: 'monospace' }}>
                        /{post.slug}
                      </div>
                    </td>
                    <td style={tdStyles}>{post.author}</td>
                    <td style={tdStyles}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Eye size={12} style={{ color: 'var(--text-secondary)' }} />
                        {post.viewCount}
                      </div>
                    </td>
                    <td style={tdStyles}>
                      <button 
                        onClick={() => handleToggleStatus(post)}
                        style={post.status === 'PUBLISHED' ? statusPublishedStyles : statusDraftStyles}
                      >
                        {post.status === 'PUBLISHED' ? (
                          <><CheckCircle2 size={12} /> Đã xuất bản</>
                        ) : (
                          <><AlertTriangle size={12} /> Bản nháp</>
                        )}
                      </button>
                    </td>
                    <td style={tdStyles}>
                      {new Date(post.createdAt).toLocaleDateString('vi-VN')}
                    </td>
                    <td style={{ ...tdStyles, textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', gap: '6px' }}>
                        <button onClick={() => handleOpenEditModal(post)} style={actionBtnStyles} title="Chỉnh sửa">
                          <Edit size={14} />
                        </button>
                        <button onClick={() => handleDeletePost(post.id)} style={{ ...actionBtnStyles, color: '#f87171' }} title="Xóa">
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div style={paginationStyles}>
            <button 
              disabled={currentPage === 0}
              onClick={() => setCurrentPage(prev => prev - 1)}
              style={pageBtnStyles}
            >
              Trước
            </button>
            <span style={{ fontSize: '0.85rem' }}>
              Trang {currentPage + 1} / {totalPages}
            </span>
            <button 
              disabled={currentPage === totalPages - 1}
              onClick={() => setCurrentPage(prev => prev + 1)}
              style={pageBtnStyles}
            >
              Sau
            </button>
          </div>
        )}
      </div>

      {/* Edit/Create Modal */}
      <BlogFormModal 
        isOpen={modalOpen} 
        onClose={() => setModalOpen(false)}
        post={selectedPost}
        onSuccess={fetchPosts}
      />
    </div>
  );
}

// ── Styles ──────────────────────────────────────────────────
const addBtnStyles = {
  background: 'var(--accent)',
  border: 'none',
  borderRadius: '10px',
  color: 'black',
  padding: '0.75rem 1.25rem',
  fontSize: '0.875rem',
  fontWeight: 700,
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  gap: '8px',
  boxShadow: '0 0 15px rgba(0, 242, 255, 0.3)',
  transition: 'all 0.15s'
};

const toolbarStyles = {
  padding: '1rem',
  display: 'flex',
  alignItems: 'center'
};

const inputStyles = {
  background: 'rgba(0, 0, 0, 0.2)',
  border: '1px solid var(--glass-border)',
  borderRadius: '8px',
  padding: '0.5rem 0.875rem',
  color: 'white',
  fontSize: '0.875rem',
  outline: 'none',
  width: '100%'
};

const searchBtnStyles = {
  background: 'rgba(255, 255, 255, 0.05)',
  border: '1px solid var(--glass-border)',
  borderRadius: '8px',
  color: 'white',
  padding: '0 12px',
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center'
};

const emptyStateStyles = {
  padding: '4rem 2rem',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  textAlign: 'center'
};

const tableStyles = {
  width: '100%',
  borderCollapse: 'collapse',
  textAlign: 'left'
};

const thRowStyles = {
  borderBottom: '1px solid var(--glass-border)',
  background: 'rgba(255,255,255,0.01)'
};

const thStyles = {
  padding: '1rem 1.5rem',
  fontSize: '0.75rem',
  fontWeight: 700,
  textTransform: 'uppercase',
  letterSpacing: '0.05em',
  color: 'var(--text-secondary)'
};

const trStyles = {
  borderBottom: '1px solid var(--glass-border)',
  transition: 'background 0.15s'
};

const tdStyles = {
  padding: '1rem 1.5rem',
  fontSize: '0.875rem',
  color: 'var(--text-primary)'
};

const emptyImageStyles = {
  width: '60px',
  height: '40px',
  background: 'rgba(255,255,255,0.02)',
  border: '1px dashed var(--glass-border)',
  borderRadius: '4px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  color: 'var(--text-secondary)'
};

const statusPublishedStyles = {
  background: 'rgba(16, 185, 129, 0.1)',
  border: '1px solid rgba(16, 185, 129, 0.3)',
  borderRadius: '20px',
  color: '#34d399',
  fontSize: '0.75rem',
  fontWeight: 600,
  padding: '4px 10px',
  display: 'inline-flex',
  alignItems: 'center',
  gap: '4px',
  cursor: 'pointer'
};

const statusDraftStyles = {
  background: 'rgba(245, 158, 11, 0.1)',
  border: '1px solid rgba(245, 158, 11, 0.3)',
  borderRadius: '20px',
  color: '#fbbf24',
  fontSize: '0.75rem',
  fontWeight: 600,
  padding: '4px 10px',
  display: 'inline-flex',
  alignItems: 'center',
  gap: '4px',
  cursor: 'pointer'
};

const actionBtnStyles = {
  background: 'rgba(255, 255, 255, 0.03)',
  border: '1px solid var(--glass-border)',
  borderRadius: '6px',
  color: 'white',
  padding: '6px',
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  transition: 'all 0.15s'
};

const paginationStyles = {
  padding: '1rem 1.5rem',
  borderTop: '1px solid var(--glass-border)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between'
};

const pageBtnStyles = {
  background: 'rgba(255, 255, 255, 0.05)',
  border: '1px solid var(--glass-border)',
  borderRadius: '6px',
  color: 'white',
  padding: '6px 12px',
  fontSize: '0.8rem',
  fontWeight: 600,
  cursor: 'pointer',
  transition: 'all 0.15s'
};
