import React, { useState, useEffect, useCallback } from 'react';
import * as XLSX from 'xlsx';
import { 
  Plus, Search, Edit2, Trash2, Filter, Download, 
  Upload, MoreVertical, Package, AlertCircle, CheckCircle2,
  ChevronLeft, ChevronRight, LayoutGrid, List as ListIcon,
  FileType, ArrowUpDown, Loader2 as Spinner, RotateCcw, Trash, X, Video
} from 'lucide-react';
import api from '../utils/api';
import ProductFormModal from '../components/ProductFormModal';
import useSettingsStore from '../store/settingsStore';

const getGroupedCategories = (cats) => {
  if (!Array.isArray(cats)) return [];
  const parents = cats.filter(c => !c.parentId);
  const result = [];
  const addedIds = new Set();

  parents.forEach(parent => {
    result.push({ ...parent, level: 0 });
    addedIds.add(parent.id);
    
    const children = cats.filter(c => String(c.parentId) === String(parent.id));
    children.forEach(child => {
      result.push({ ...child, level: 1 });
      addedIds.add(child.id);
      
      const grandChildren = cats.filter(c => String(c.parentId) === String(child.id));
      grandChildren.forEach(gc => {
        result.push({ ...gc, level: 2 });
        addedIds.add(gc.id);
      });
    });
  });

  cats.forEach(c => {
    if (!addedIds.has(c.id)) {
      result.push({ ...c, level: 0 });
    }
  });

  return result;
};

const Products = () => {
  const { t, settings } = useSettingsStore();

  const [view, setView] = useState('active'); // 'active' or 'trash'
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [bulkLoading, setBulkLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedBrand, setSelectedBrand] = useState('All');
  const [selectedStockStatus, setSelectedStockStatus] = useState('All');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [selectedProducts, setSelectedProducts] = useState([]);
  const [sortBy, setSortBy] = useState({ field: 'productName', direction: 'asc' });
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);

  const fetchProductsAndCategories = useCallback(async () => {
    try {
      setLoading(true);
      const endpoint = view === 'active' ? '/api/catalog/products' : '/api/catalog/admin/products/deleted';
      const [prodRes, catRes, brandRes] = await Promise.all([
        api.get(endpoint),
        api.get('/api/category/v1/categories'),
        api.get('/api/brand/v1/brands')
      ]);
      setProducts(Array.isArray(prodRes.data) ? prodRes.data : []);
      setCategories(Array.isArray(catRes.data) ? catRes.data : []);
      setBrands(Array.isArray(brandRes.data) ? brandRes.data : []);
    } catch (err) {
      console.error("Failed to fetch data", err);
    } finally {
      setLoading(false);
    }
  }, [view]);

  useEffect(() => {
    fetchProductsAndCategories();
  }, [fetchProductsAndCategories]);

  const exportToExcel = () => {
    // Prepare data for export
    const dataToExport = filteredProducts.map(p => ({
      'Product Name': p.productName,
      'SKU': p.sku || '',
      'Category': categories.find(c => c.id === p.categoryId)?.name || 'Uncategorized',
      'Price': p.price,
      'Cost Price': p.costPrice || 0,
      'Stock Level': p.stockLevel,
      'Min Threshold': p.minStockThreshold,
      'Status': p.status,
      'Description': p.discription || ''
    }));

    const worksheet = XLSX.utils.json_to_sheet(dataToExport);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Products");
    
    // Generate buffer and download
    XLSX.writeFile(workbook, `Products_Export_${new Date().toLocaleDateString()}.xlsx`);
  };

  const importFromExcel = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (evt) => {
      try {
        setBulkLoading(true);
        const bstr = evt.target.result;
        const wb = XLSX.read(bstr, { type: 'binary' });
        const wsname = wb.SheetNames[0];
        const ws = wb.Sheets[wsname];
        const data = XLSX.utils.sheet_to_json(ws);

        // Map Excel headers to Product entity fields
        const formattedData = data.map(row => ({
          productName: row['Product Name'] || row['name'],
          sku: row['SKU'] || row['sku'],
          category: row['Category'] || row['category'] || 'Uncategorized',
          price: parseFloat(row['Price'] || row['price'] || 0),
          costPrice: parseFloat(row['Cost Price'] || row['cost_price'] || row['cost'] || 0),
          stockLevel: parseInt(row['Stock Level'] || row['stock'] || 0),
          minStockThreshold: parseInt(row['Min Threshold'] || row['min'] || 10),
          status: row['Status'] || row['status'] || 'ACTIVE',
          discription: row['Description'] || row['description'] || ''
        }));

        await api.post('/api/catalog/admin/products/bulk', formattedData);
        alert(`Successfully imported ${formattedData.length} products!`);
        fetchProductsAndCategories();
      } catch (err) {
        console.error("Import failed", err);
        alert("Failed to import data. Please check the file format.");
      } finally {
        setBulkLoading(false);
        e.target.value = ''; // Reset input
      }
    };
    reader.readAsBinaryString(file);
  };

  const handleAdd = () => {
    setEditingProduct(null);
    setIsModalOpen(true);
  };

  const handleEdit = (product) => {
    setEditingProduct(product);
    setIsModalOpen(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm(t('products.confirm_delete'))) return;
    try {
      await api.delete(`/api/catalog/admin/products/${id}`);
      fetchProductsAndCategories();
    } catch (err) {
      console.error("Failed to delete", err);
    }
  };

  const handleRestore = async (id) => {
    try {
      await api.post(`/api/catalog/admin/products/${id}/restore`);
      fetchProductsAndCategories();
    } catch (err) {
      console.error("Failed to restore", err);
    }
  };

  const handleBulkRestore = async () => {
    try {
      setBulkLoading(true);
      await api.post('/api/catalog/admin/products/bulk-restore', selectedProducts);
      setSelectedProducts([]);
      fetchProductsAndCategories();
    } catch (err) {
      console.error("Bulk restore failed", err);
    } finally {
      setBulkLoading(false);
    }
  };

  const toggleSelectAll = () => {
    if (selectedProducts.length === filteredProducts.length) {
      setSelectedProducts([]);
    } else {
      setSelectedProducts(filteredProducts.map(p => p.id));
    }
  };

  const toggleSelectProduct = (id) => {
    setSelectedProducts(prev => 
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const handleBulkDelete = async () => {
    if (!window.confirm(t('common.confirm_bulk_delete').replace('{count}', selectedProducts.length))) return;
    try {
      setBulkLoading(true);
      await api.post('/api/catalog/admin/products/bulk-delete', selectedProducts);
      setSelectedProducts([]);
      fetchProductsAndCategories();
    } catch (err) {
      console.error("Bulk delete failed", err);
    } finally {
      setBulkLoading(false);
    }
  };

  const handleBulkStatusChange = async (status) => {
    try {
      setBulkLoading(true);
      await api.post('/api/catalog/admin/products/bulk-status', { ids: selectedProducts, status });
      setSelectedProducts([]);
      fetchProductsAndCategories();
    } catch (err) {
      console.error("Bulk status change failed", err);
    } finally {
      setBulkLoading(false);
    }
  };

  const handleSort = (field) => {
    setSortBy(prev => ({
      field,
      direction: prev.field === field && prev.direction === 'asc' ? 'desc' : 'asc'
    }));
  };

  // No static array anymore

  const filteredProducts = (Array.isArray(products) ? products : [])
    .filter(p => {
      const matchesSearch = (p.productName?.toLowerCase().includes(searchTerm.toLowerCase()) || 
                             p.sku?.toLowerCase().includes(searchTerm.toLowerCase()));
      const matchesCategory = selectedCategory === 'All' || p.categoryId?.toString() === selectedCategory;
      const matchesBrand = selectedBrand === 'All' || p.brandId?.toString() === selectedBrand;
      
      let matchesStock = true;
      if (selectedStockStatus === 'Out') matchesStock = p.stockLevel <= 0;
      else if (selectedStockStatus === 'Low') matchesStock = p.stockLevel > 0 && p.stockLevel <= p.minStockThreshold;
      else if (selectedStockStatus === 'In') matchesStock = p.stockLevel > p.minStockThreshold;

      return matchesSearch && matchesCategory && matchesBrand && matchesStock;
    })
    .sort((a, b) => {
      const aVal = a[sortBy.field] || '';
      const bVal = b[sortBy.field] || '';
      return sortBy.direction === 'asc' 
        ? aVal.toString().localeCompare(bVal.toString(), undefined, { numeric: true })
        : bVal.toString().localeCompare(aVal.toString(), undefined, { numeric: true });
    });

  const getStockColor = (level, threshold) => {
    if (level <= 0) return 'var(--danger)';
    if (level <= threshold) return '#fbbf24'; // Warning amber
    return 'var(--accent)';
  };

  return (
    <div className="animate-fade-in" style={{ paddingBottom: '3rem' }}>
      {/* Header Section */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '2.5rem', gap: '2rem' }}>
        <div>
          <h1 style={{ 
            fontSize: '2.5rem', 
            fontWeight: 800, 
            marginBottom: '0.25rem', 
            letterSpacing: '-0.02em',
            fontFamily: 'var(--font-heading)'
          }}>
            <span style={{ color: 'var(--accent)' }}>{t('products.title').split(' ')[0]}</span> {t('products.title').split(' ').slice(1).join(' ')}

          </h1>
          <div style={{ color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.95rem' }}>
            <div style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--accent)', boxShadow: '0 0 10px var(--accent)' }}></div>
            {products.length} {view === 'active' ? t('products.inventory_count') : 'Sản phẩm trong thùng rác'}
          </div>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem', background: 'rgba(255,255,255,0.03)', padding: '0.4rem', borderRadius: '12px', border: '1px solid var(--glass-border)' }}>
          <button 
            onClick={() => setView('active')}
            className={`btn ${view === 'active' ? 'active' : ''}`}
            style={{ 
              padding: '0.5rem 1rem', fontSize: '0.85rem', borderRadius: '8px', border: 'none',
              background: view === 'active' ? 'var(--accent)' : 'transparent',
              color: view === 'active' ? 'white' : 'var(--text-secondary)',
              cursor: 'pointer', transition: 'all 0.2s'
            }}
          >
            {t('products.status.active') || 'Hoạt động'}
          </button>
          <button 
            onClick={() => setView('trash')}
            className={`btn ${view === 'trash' ? 'active' : ''}`}
            style={{ 
              padding: '0.5rem 1rem', fontSize: '0.85rem', borderRadius: '8px', border: 'none',
              background: view === 'trash' ? 'var(--danger)' : 'transparent',
              color: view === 'trash' ? 'white' : 'var(--text-secondary)',
              cursor: 'pointer', transition: 'all 0.2s'
            }}
          >
            {t('products.trash') || 'Thùng rác'}
          </button>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button 
            onClick={exportToExcel}
            className="btn" 
            style={{ 
              background: 'rgba(255, 255, 255, 0.03)', 
              border: '1px solid var(--glass-border)',
              display: 'flex', 
              alignItems: 'center', 
              gap: '0.5rem',
              color: 'var(--text-secondary)'
            }}
          >
            <Download size={18} /> {t('products.export')}
          </button>
          
          <label className="btn" style={{ 
            background: 'rgba(255, 255, 255, 0.05)', 
            display: 'flex', 
            alignItems: 'center', 
            gap: '0.5rem',
            cursor: 'pointer'
          }}>
            {bulkLoading ? <Spinner size={18} className="animate-spin" /> : <Upload size={18} />}
            {t('products.import')}
            <input type="file" onChange={importFromExcel} hidden accept=".xlsx, .xls, .csv" />
          </label>

          <button 
            onClick={async () => {
              if (window.confirm(t('products.confirm_reindex'))) {
                try {
                  await api.post('/api/catalog/admin/products/reindex');
                  alert(t('products.reindex_started'));
                } catch (err) { alert("Error: " + err.message); }
              }
            }}
            className="btn" 
            style={{ background: 'rgba(0, 242, 255, 0.1)', color: '#00F2FF', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
          >
            <Spinner size={18} /> {t('products.sync_search')}
          </button>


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
            <Plus size={18} strokeWidth={3} /> {t('products.add')}
          </button>
        </div>
      </div>

      {/* Toolbar Section */}
      <div className="glass-panel" style={{ padding: '1rem', marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div style={{ display: 'flex', gap: '1rem', flex: 1, minWidth: '300px' }}>
          <div style={{ position: 'relative', flex: 1, maxWidth: '300px' }}>
            <Search size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
            <input 
              type="text" 
              placeholder={t('products.search_placeholder')}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="glass-input"
              style={{ paddingLeft: '2.75rem', borderRadius: '0.75rem' }}
            />
          </div>
          
          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            <div style={{ position: 'relative' }}>
              <select 
                value={selectedCategory} 
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="glass-input"
                style={{ paddingLeft: '1rem', borderRadius: '0.75rem', width: '160px', fontSize: '0.85rem', background: 'rgba(255,255,255,0.03)', color: '#fff' }}
              >
                <option value="All" style={{ background: '#111', color: '#fff' }}>Tất cả danh mục</option>
                {getGroupedCategories(categories).map(c => {
                  const prefix = c.level > 0 ? '\u00A0\u00A0'.repeat(c.level) + '— ' : '';
                  return (
                    <option key={c.id} value={c.id} style={{ background: '#111', color: '#fff' }}>
                      {prefix}{c.name}
                    </option>
                  );
                })}
              </select>
            </div>

            <div style={{ position: 'relative' }}>
              <select 
                value={selectedBrand} 
                onChange={(e) => setSelectedBrand(e.target.value)}
                className="glass-input"
                style={{ paddingLeft: '1rem', borderRadius: '0.75rem', width: '160px', fontSize: '0.85rem', background: 'rgba(255,255,255,0.03)', color: '#fff' }}
              >
                <option value="All" style={{ background: '#111', color: '#fff' }}>Tất cả thương hiệu</option>
                {brands.map(b => <option key={b.id} value={b.id} style={{ background: '#111', color: '#fff' }}>{b.name}</option>)}
              </select>
            </div>

            <div style={{ position: 'relative' }}>
              <select 
                value={selectedStockStatus} 
                onChange={(e) => setSelectedStockStatus(e.target.value)}
                className="glass-input"
                style={{ paddingLeft: '1rem', borderRadius: '0.75rem', width: '160px', fontSize: '0.85rem', background: 'rgba(255,255,255,0.03)', color: '#fff' }}
              >
                <option value="All" style={{ background: '#111', color: '#fff' }}>Tất cả kho</option>
                <option value="In" style={{ background: '#111', color: '#fff' }}>Còn hàng</option>
                <option value="Low" style={{ background: '#111', color: '#fff' }}>Sắp hết hàng</option>
                <option value="Out" style={{ background: '#111', color: '#fff' }}>Hết hàng</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Table Section */}
      <div className="glass-panel" style={{ overflow: 'hidden', padding: 0 }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--glass-border)', background: 'rgba(255, 255, 255, 0.03)' }}>
                <th style={{ padding: '1.25rem' }}>
                  <input type="checkbox" checked={selectedProducts.length === filteredProducts.length && filteredProducts.length > 0} onChange={toggleSelectAll} className="glass-checkbox" />
                </th>
                <th onClick={() => handleSort('productName')} style={{ padding: '1.25rem', cursor: 'pointer', color: 'var(--text-secondary)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    {t('products.table.info')} <ArrowUpDown size={14} />
                  </div>
                </th>
                <th onClick={() => handleSort('category')} style={{ padding: '1.25rem', cursor: 'pointer', color: 'var(--text-secondary)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    {t('products.table.category')} <ArrowUpDown size={14} />
                  </div>
                </th>
                <th onClick={() => handleSort('price')} style={{ padding: '1.25rem', cursor: 'pointer', color: 'var(--text-secondary)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    {t('products.table.price')} <ArrowUpDown size={14} />
                  </div>
                </th>
                <th onClick={() => handleSort('stockLevel')} style={{ padding: '1.25rem', cursor: 'pointer', color: 'var(--text-secondary)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    {t('products.table.stock')} <ArrowUpDown size={14} />
                  </div>
                </th>
                <th style={{ padding: '1.25rem', color: 'var(--text-secondary)' }}>{t('products.table.status')}</th>
                <th style={{ padding: '1.25rem', textAlign: 'right', color: 'var(--text-secondary)' }}>{t('products.table.actions')}</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="7" style={{ padding: '4rem', textAlign: 'center' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
                      <Spinner size={32} className="animate-spin" color="var(--accent)" />
                      <span style={{ color: 'var(--text-secondary)' }}>{t('common.loading')}</span>
                    </div>
                  </td>
                </tr>
              ) : filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan="7" style={{ padding: '4rem', textAlign: 'center' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem', color: 'var(--text-secondary)' }}>
                      <Package size={48} opacity={0.2} />
                      <p>{t('common.no_results')}</p>
                      <button onClick={() => {setSearchTerm(''); setSelectedCategory('All')}} className="btn" style={{ background: 'rgba(255,255,255,0.05)' }}>{t('common.clear_filters')}</button>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredProducts.map((p) => (
                  <tr key={p.id} className="table-row-hover" style={{ borderBottom: '1px solid var(--glass-border)', background: selectedProducts.includes(p.id) ? 'rgba(var(--accent-rgb), 0.05)' : 'transparent' }}>
                    <td style={{ padding: '1.25rem' }}>
                      <input 
                        type="checkbox" 
                        checked={selectedProducts.includes(p.id)} 
                        onChange={() => toggleSelectProduct(p.id)} 
                        className="glass-checkbox"
                      />
                    </td>
                    <td style={{ padding: '1.25rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <div style={{ 
                          width: '52px', 
                          height: '52px', 
                          borderRadius: '12px', 
                          overflow: 'hidden', 
                          background: 'rgba(255,255,255,0.03)', 
                          flexShrink: 0,
                          border: '1px solid var(--glass-border)',
                          boxShadow: '0 4px 10px rgba(0,0,0,0.2)'
                        }}>
                          <img 
                            src={p.imageUrl || 'https://images.unsplash.com/photo-1595246140625-573b715d11dc?auto=format&fit=crop&q=80&w=100'} 
                            alt={p.productName} 
                            style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.3s' }} 
                            onMouseOver={e => e.currentTarget.style.transform = 'scale(1.1)'}
                            onMouseOut={e => e.currentTarget.style.transform = 'scale(1)'}
                            onError={(e) => {e.target.src = 'https://images.unsplash.com/photo-1595246140625-573b715d11dc?auto=format&fit=crop&q=80&w=100'}}
                          />
                        </div>
                        <div>
                          <div style={{ fontWeight: 600, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            {p.productName}
                            {p.videoUrl && <Video size={12} style={{ color: 'var(--accent)' }} title="Có video giới thiệu" />}
                          </div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                            <FileType size={12} /> {p.sku || `SKU-${p.id}`}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td style={{ padding: '1.25rem' }}>
                      <span style={{ 
                        padding: '0.25rem 0.75rem', 
                        background: 'rgba(59, 130, 246, 0.1)', 
                        color: 'var(--accent)', 
                        borderRadius: '0.5rem', 
                        fontSize: '0.75rem',
                        fontWeight: 600
                      }}>
                        {categories.find(c => c.id === p.categoryId)?.name || t('common.uncategorized')}
                      </span>
                    </td>
                    <td style={{ padding: '1.25rem', fontWeight: 600 }}>${p.price?.toFixed(2)}</td>
                    <td style={{ padding: '1.25rem' }}>
                      <div style={{ width: '120px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', marginBottom: '0.25rem' }}>
                          <span style={{ color: getStockColor(p.stockLevel, p.minStockThreshold) }}>
                            {p.stockLevel <= 0 ? t('products.stock.out') : `${p.stockLevel} ${t('products.stock.units')}`}
                          </span>
                        </div>
                        <div style={{ width: '100%', height: '4px', background: 'rgba(255,255,255,0.05)', borderRadius: '2px', overflow: 'hidden' }}>
                          <div style={{ 
                            width: `${Math.min(100, (p.stockLevel/50)*100)}%`, 
                            height: '100%', 
                            background: getStockColor(p.stockLevel, p.minStockThreshold),
                            boxShadow: `0 0 10px ${getStockColor(p.stockLevel, p.minStockThreshold)}`,
                            transition: 'width 0.5s cubic-bezier(0.4, 0, 0.2, 1)'
                          }} />
                        </div>
                      </div>
                    </td>
                    <td style={{ padding: '1.25rem' }}>
                      {p.status === 'ACTIVE' ? (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#10b981', fontSize: '0.875rem' }}>
                          <CheckCircle2 size={16} /> <span>{t('products.status.active')}</span>
                        </div>
                      ) : (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                          <AlertCircle size={16} /> <span>{t('products.status.inactive')}</span>
                        </div>
                      )}
                    </td>
                    <td style={{ padding: '1.25rem', textAlign: 'right' }}>
                      <div style={{ display: 'flex', gap: '0.25rem', justifyContent: 'flex-end' }}>
                        {view === 'active' ? (
                          <>
                            <button onClick={() => handleEdit(p)} className="btn-icon" title={t('common.edit')}>
                              <Edit2 size={16} />
                            </button>
                            <button onClick={() => handleDelete(p.id)} className="btn-icon text-danger" title={t('common.delete')}>
                              <Trash2 size={16} />
                            </button>
                          </>
                        ) : (
                          <>
                            <button onClick={() => handleRestore(p.id)} className="btn-icon" style={{ color: 'var(--accent)' }} title={t('common.restore') || 'Khôi phục'}>
                              <RotateCcw size={16} />
                            </button>
                            <button onClick={() => handleDelete(p.id)} className="btn-icon text-danger" title={t('common.permanent_delete') || 'Xóa vĩnh viễn'}>
                              <Trash size={16} />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Footer / Pagination */}
        <div style={{ padding: '1.25rem', borderTop: '1px solid var(--glass-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
            {t('common.showing')} <b>{filteredProducts.length}</b> {t('common.products')}
          </div>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button className="btn-pagination" disabled><ChevronLeft size={18} /></button>
            <button className="btn-pagination active">1</button>
            <button className="btn-pagination"><ChevronRight size={18} /></button>
          </div>
        </div>
      </div>

      <ProductFormModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        product={editingProduct}
        onSuccess={fetchProductsAndCategories}
      />

      {selectedProducts.length > 0 && (
        <div className="animate-slide-up" style={{ 
          position: 'fixed', 
          bottom: '2.5rem', 
          left: '50%', 
          transform: 'translateX(-50%)', 
          zIndex: 1000, 
          minWidth: '500px' 
        }}>
          <div className="glass-panel" style={{ 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'space-between', 
            padding: '1.25rem 2.5rem', 
            background: 'rgba(5, 7, 10, 0.95)', 
            boxShadow: '0 0 40px rgba(0, 0, 0, 0.5)', 
            border: '1px solid var(--accent)',
            borderRadius: '100px'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <span style={{ color: 'var(--accent)', fontWeight: 800, fontSize: '1.25rem', lineHeight: 1 }}>{selectedProducts.length}</span>
                <span style={{ color: 'var(--text-secondary)', fontSize: '0.75rem', textTransform: 'uppercase' }}>Selected</span>
              </div>
              <div style={{ width: '1px', height: '30px', background: 'var(--glass-border)' }}></div>
            </div>
            <div style={{ display: 'flex', gap: '1rem' }}>
              {view === 'active' ? (
                <>
                  <button onClick={() => handleBulkStatusChange('ACTIVE')} className="btn" style={{ background: 'rgba(16, 185, 129, 0.1)', color: '#10b981', border: '1px solid rgba(16, 185, 129, 0.2)', fontSize: '0.875rem', borderRadius: '99px' }}>
                    {t('common.activate') || 'Kích hoạt'}
                  </button>
                  <button onClick={handleBulkDelete} className="btn" style={{ background: 'rgba(239, 68, 68, 0.1)', color: 'var(--danger)', border: '1px solid rgba(239, 68, 68, 0.2)', fontSize: '0.875rem', borderRadius: '99px' }}>
                    {t('common.delete') || 'Xóa'}
                  </button>
                </>
              ) : (
                <>
                  <button onClick={handleBulkRestore} className="btn" style={{ background: 'rgba(0, 242, 255, 0.1)', color: 'var(--accent)', border: '1px solid rgba(0, 242, 255, 0.2)', fontSize: '0.875rem', borderRadius: '99px' }}>
                    {t('common.restore') || 'Khôi phục'}
                  </button>
                  <button onClick={handleBulkDelete} className="btn" style={{ background: 'rgba(239, 68, 68, 0.1)', color: 'var(--danger)', border: '1px solid rgba(239, 68, 68, 0.2)', fontSize: '0.875rem', borderRadius: '99px' }}>
                    {t('common.permanent_delete') || 'Xóa vĩnh viễn'}
                  </button>
                </>
              )}
              <button onClick={() => setSelectedProducts([])} style={{ background: 'rgba(255,255,255,0.05)', border: 'none', color: 'white', cursor: 'pointer', borderRadius: '50%', width: 32, height: 32, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <X size={16} />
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
        .table-row-hover {
          transition: background 0.2s;
        }
        .table-row-hover:hover {
          background: rgba(255, 255, 255, 0.02);
        }
        .glass-checkbox {
          width: 18px;
          height: 18px;
          border-radius: 4px;
          border: 1px solid var(--glass-border);
          background: rgba(255,255,255,0.05);
          cursor: pointer;
        }
        .btn-pagination {
          width: 36px;
          height: 36px;
          display: flex;
          alignItems: center;
          justifyContent: center;
          border: 1px solid var(--glass-border);
          background: transparent;
          border-radius: 0.5rem;
          color: var(--text-secondary);
          cursor: pointer;
          transition: all 0.2s;
        }
        .btn-pagination.active {
          background: var(--primary);
          color: white;
          border: none;
        }
        .btn-pagination:disabled {
          opacity: 0.3;
          cursor: not-allowed;
        }
      `}</style>
    </div>
  );
};

const Loader2 = ({ size, className, color }) => (
  <LayoutGrid size={size} className={className} color={color} />
);

export default Products;
