import React, { useState, useEffect, useCallback } from 'react';
import { 
  Search, Trash2, Star, User, Package, 
  ArrowUpDown, Loader2 as Spinner, AlertCircle
} from 'lucide-react';
import api from '../utils/api';
import useSettingsStore from '../store/settingsStore';

const Recommendations = () => {
  const { t, settings } = useSettingsStore();

  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState({ field: 'id', direction: 'desc' });

  const fetchRecommendations = useCallback(async () => {
    try {
      setLoading(true);
      const res = await api.get('/api/recommendations/all');
      setRecommendations(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error("Failed to fetch recommendations", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRecommendations();
  }, [fetchRecommendations]);

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this review?')) return;
    try {
      await api.delete(`/api/recommendations/${id}`);
      fetchRecommendations();
    } catch (err) {
      console.error("Failed to delete recommendation", err);
    }
  };

  const handleSort = (field) => {
    setSortBy(prev => ({
      field,
      direction: prev.field === field && prev.direction === 'asc' ? 'desc' : 'asc'
    }));
  };

  const filteredRecommendations = recommendations
    .filter(r => 
      r.user?.username?.toLowerCase().includes(searchTerm.toLowerCase()) || 
      r.product?.productName?.toLowerCase().includes(searchTerm.toLowerCase())
    )
    .sort((a, b) => {
      let aVal, bVal;
      if (sortBy.field === 'user') aVal = a.user?.username || '';
      else if (sortBy.field === 'product') aVal = a.product?.productName || '';
      else aVal = a[sortBy.field] || '';

      if (sortBy.field === 'user') bVal = b.user?.username || '';
      else if (sortBy.field === 'product') bVal = b.product?.productName || '';
      else bVal = b[sortBy.field] || '';

      return sortBy.direction === 'asc' 
        ? aVal.toString().localeCompare(bVal.toString(), undefined, { numeric: true })
        : bVal.toString().localeCompare(aVal.toString(), undefined, { numeric: true });
    });

  const renderStars = (rating) => {
    return (
      <div className="flex gap-0.5">
        {[...Array(5)].map((_, i) => (
          <Star 
            key={i} 
            size={14} 
            className={i < rating ? "fill-primary text-primary" : "text-zinc-700"} 
          />
        ))}
      </div>
    );
  };

  return (
    <div className="animate-fade-in" style={{ paddingBottom: '3rem' }}>
      {/* Header Section */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '2rem', gap: '2rem' }}>
        <div>
          <h1 style={{ fontSize: '2rem', fontWeight: 700, marginBottom: '0.5rem', letterSpacing: '-0.025em' }}>
            User Reviews
          </h1>
          <p style={{ color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Star size={16} /> {recommendations.length} total recommendations
          </p>
        </div>
      </div>

      {/* Toolbar Section */}
      <div className="glass-panel" style={{ padding: '1.25rem', marginBottom: '1.5rem', display: 'flex', gap: '1rem' }}>
        <div style={{ position: 'relative', flex: 1, maxWidth: '400px' }}>
          <Search size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
          <input 
            type="text" 
            placeholder="Search by user or product..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="glass-input"
            style={{ paddingLeft: '2.75rem', borderRadius: '0.75rem' }}
          />
        </div>
      </div>

      {/* Table Section */}
      <div className="glass-panel" style={{ overflow: 'hidden', padding: 0 }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--glass-border)', background: 'rgba(255, 255, 255, 0.03)' }}>
                <th onClick={() => handleSort('id')} style={{ padding: '1.25rem', cursor: 'pointer', color: 'var(--text-secondary)', width: '80px' }}>
                    ID <ArrowUpDown size={12} className="inline ml-1" />
                </th>
                <th onClick={() => handleSort('user')} style={{ padding: '1.25rem', cursor: 'pointer', color: 'var(--text-secondary)' }}>
                    User <ArrowUpDown size={12} className="inline ml-1" />
                </th>
                <th onClick={() => handleSort('product')} style={{ padding: '1.25rem', cursor: 'pointer', color: 'var(--text-secondary)' }}>
                    Product <ArrowUpDown size={12} className="inline ml-1" />
                </th>
                <th onClick={() => handleSort('rating')} style={{ padding: '1.25rem', cursor: 'pointer', color: 'var(--text-secondary)' }}>
                    Rating <ArrowUpDown size={12} className="inline ml-1" />
                </th>
                <th style={{ padding: '1.25rem', textAlign: 'right', color: 'var(--text-secondary)' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="5" style={{ padding: '4rem', textAlign: 'center' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
                      <Spinner size={32} className="animate-spin text-primary" />
                      <span style={{ color: 'var(--text-secondary)' }}>Loading reviews...</span>
                    </div>
                  </td>
                </tr>
              ) : filteredRecommendations.length === 0 ? (
                <tr>
                  <td colSpan="5" style={{ padding: '4rem', textAlign: 'center' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem', color: 'var(--text-secondary)' }}>
                      <AlertCircle size={48} opacity={0.2} />
                      <p>No reviews found matching your search.</p>
                      <button onClick={() => setSearchTerm('')} className="btn" style={{ background: 'rgba(255,255,255,0.05)' }}>Clear search</button>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredRecommendations.map((r) => (
                  <tr key={r.id} className="table-row-hover" style={{ borderBottom: '1px solid var(--glass-border)' }}>
                    <td style={{ padding: '1.25rem', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>#{r.id}</td>
                    <td style={{ padding: '1.25rem' }}>
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center border border-primary/20">
                          <User size={14} className="text-primary" />
                        </div>
                        <span className="font-semibold text-white">{r.user?.username || 'Unknown User'}</span>
                      </div>
                    </td>
                    <td style={{ padding: '1.25rem' }}>
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center border border-white/5">
                          <Package size={14} className="text-zinc-400" />
                        </div>
                        <span className="text-zinc-300">{r.product?.productName || 'Unknown Product'}</span>
                      </div>
                    </td>
                    <td style={{ padding: '1.25rem' }}>
                      {renderStars(r.rating)}
                    </td>
                    <td style={{ padding: '1.25rem', textAlign: 'right' }}>
                      <button 
                        onClick={() => handleDelete(r.id)} 
                        className="btn-icon text-danger" 
                        title="Delete Review"
                        style={{ background: 'rgba(239, 68, 68, 0.05)', borderRadius: '8px' }}
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <style>{`
        .btn-icon {
          background: transparent;
          border: none;
          color: var(--text-secondary);
          cursor: pointer;
          padding: 0.625rem;
          transition: all 0.2s;
        }
        .btn-icon:hover {
          background: rgba(255, 255, 255, 0.05);
          color: var(--text-primary);
        }
        .btn-icon.text-danger:hover {
          background: rgba(239, 68, 68, 0.2) !important;
          color: #ef4444 !important;
        }
        .table-row-hover {
          transition: background 0.2s;
        }
        .table-row-hover:hover {
          background: rgba(255, 255, 255, 0.02);
        }
        .text-primary { color: #00F2FF; }
        .bg-primary\/10 { background: rgba(0, 242, 255, 0.1); }
        .bg-primary\/20 { background: rgba(0, 242, 255, 0.2); }
        .fill-primary { fill: #00F2FF; }
        .border-primary\/20 { border-color: rgba(0, 242, 255, 0.2); }
      `}</style>
    </div>
  );
};

export default Recommendations;
