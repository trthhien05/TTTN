import React, { useState, useEffect, useRef } from 'react';
import {
  X, Upload, Loader2, DollarSign, Package, AlignLeft,
  Trash2, Plus, ImageIcon, CheckCircle2, GripVertical, Star, Camera, Video
} from 'lucide-react';
import api from '../utils/api';
import useSettingsStore from '../store/settingsStore';

// ── Helpers ─────────────────────────────────────────────────
const parseGallery = (jsonStr) => {
  if (!jsonStr) return [];
  if (Array.isArray(jsonStr)) return jsonStr;
  try { return JSON.parse(jsonStr); } catch { return []; }
};
const serializeGallery = (arr) => JSON.stringify(arr.filter(Boolean));

// ── Single Image Card ────────────────────────────────────────
const ImageCard = ({ url, index, isMain, isHover, uploading, onRemove, onReplace, onDragStart, onDragOver, onDrop }) => {
  const { t } = useSettingsStore();
  const inputRef = useRef(null);
  const [dragOver, setDragOver] = useState(false);

  const handleFileDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file?.type.startsWith('image/')) onReplace(file, index);
  };

  return (
    <div
      draggable={!!url}
      onDragStart={() => onDragStart(index)}
      onDragOver={(e) => { e.preventDefault(); setDragOver(true); onDragOver(index); }}
      onDragLeave={() => setDragOver(false)}
      onDrop={(e) => {
        setDragOver(false);
        if (e.dataTransfer.files.length > 0) {
          handleFileDrop(e);
        } else {
          onDrop(index);
        }
      }}
      style={{
        display: 'flex', flexDirection: 'column', gap: '6px',
        cursor: url ? 'grab' : 'default',
      }}
    >
      <div style={{ fontSize: '0.62rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: isMain ? '#568eff' : isHover ? '#10b981' : 'rgba(255,255,255,0.3)', display: 'flex', alignItems: 'center', gap: '4px', minHeight: '16px' }}>
        {isMain && <><Star size={9} style={{ fill: '#568eff' }} /> {t('products.modal.main_image')}</>}
        {isHover && <><Camera size={9} /> {t('products.modal.hover_image')}</>}
        {!isMain && !isHover && url && <><GripVertical size={9} /> {t('products.modal.drag_reorder')}</>}
      </div>

      <div
        onClick={() => !url && !uploading && inputRef.current?.click()}
        style={{
          aspectRatio: '1',
          borderRadius: '10px',
          border: dragOver ? '2px solid #568eff' : url ? '2px solid rgba(86,142,255,0.25)' : '2px dashed rgba(255,255,255,0.1)',
          background: dragOver ? 'rgba(86,142,255,0.06)' : url ? 'rgba(0,0,0,0.3)' : 'rgba(255,255,255,0.02)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          position: 'relative', overflow: 'hidden',
          cursor: url ? 'grab' : 'pointer',
          transition: 'border-color 0.15s, background 0.15s',
        }}
      >
        {uploading ? (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.4rem', color: 'rgba(255,255,255,0.4)' }}>
            <Loader2 size={20} className="animate-spin" style={{ color: '#568eff' }} />
            <span style={{ fontSize: '0.6rem', fontWeight: 700 }}>{t('products.modal.uploading')}</span>
          </div>
        ) : url ? (
          <>
            <img src={url} alt="" style={{ width: '100%', height: '100%', objectFit: 'contain', padding: '6px' }} />
            <div className="img-card-overlay" style={{
              position: 'absolute', inset: 0,
              background: 'linear-gradient(to top, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.2) 60%, transparent 100%)',
              display: 'flex', alignItems: 'flex-end', justifyContent: 'center',
              padding: '8px', gap: '6px', transition: 'opacity 0.15s',
            }}>
              <button type="button" onClick={(e) => { e.stopPropagation(); inputRef.current?.click(); }}
                style={{ background: 'rgba(255,255,255,0.15)', border: 'none', color: 'white', cursor: 'pointer', borderRadius: '6px', padding: '4px 10px', fontSize: '0.6rem', fontWeight: 700, backdropFilter: 'blur(4px)' }}>
                <Upload size={9} style={{ display: 'inline', marginRight: 3 }} />{t('products.modal.change')}
              </button>
              <button type="button" onClick={(e) => { e.stopPropagation(); onRemove(index); }}
                style={{ background: 'rgba(239,68,68,0.25)', border: 'none', color: '#f87171', cursor: 'pointer', borderRadius: '6px', padding: '4px 10px', fontSize: '0.6rem', fontWeight: 700, backdropFilter: 'blur(4px)' }}>
                <Trash2 size={9} style={{ display: 'inline', marginRight: 3 }} />{t('products.modal.remove')}
              </button>
            </div>
          </>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px', color: 'rgba(255,255,255,0.2)' }}>
            <ImageIcon size={20} />
            <span style={{ fontSize: '0.6rem', fontWeight: 700, textAlign: 'center', lineHeight: 1.4 }}>
              {t('products.modal.drop_hint')}
            </span>
          </div>
        )}
        <input ref={inputRef} type="file" accept="image/*" style={{ display: 'none' }}
          onChange={(e) => { if (e.target.files[0]) onReplace(e.target.files[0], index); e.target.value = ''; }} />
      </div>
    </div>
  );
};

// ── Add More Button ──────────────────────────────────────────
const AddMoreCard = ({ onAdd, uploading }) => {
  const { t } = useSettingsStore();
  const inputRef = useRef(null);
  const [dragOver, setDragOver] = useState(false);

  const handleFiles = (files) => {
    Array.from(files).forEach(f => { if (f.type.startsWith('image/')) onAdd(f); });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
      <div style={{ fontSize: '0.62rem', fontWeight: 700, color: 'transparent', minHeight: '16px' }}>_</div>
      <div
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => { e.preventDefault(); setDragOver(false); handleFiles(e.dataTransfer.files); }}
        onClick={() => inputRef.current?.click()}
        style={{
          aspectRatio: '1',
          borderRadius: '10px',
          border: dragOver ? '2px solid #568eff' : '2px dashed rgba(255,255,255,0.08)',
          background: dragOver ? 'rgba(86,142,255,0.06)' : 'rgba(255,255,255,0.015)',
          display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
          gap: '6px', cursor: 'pointer', transition: 'all 0.15s',
          color: dragOver ? '#568eff' : 'rgba(255,255,255,0.2)',
        }}
      >
        {uploading ? <Loader2 size={18} className="animate-spin" style={{ color: '#568eff' }} /> : <Plus size={20} />}
        <span style={{ fontSize: '0.6rem', fontWeight: 700 }}>{t('products.modal.add_image')}</span>
        <input ref={inputRef} type="file" accept="image/*" multiple style={{ display: 'none' }}
          onChange={(e) => { handleFiles(e.target.files); e.target.value = ''; }} />
      </div>
    </div>
  );
};

// Helper to group categories hierarchically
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

// ── Main Modal ────────────────────────────────────────────────
const ProductFormModal = ({ isOpen, onClose, product, onSuccess }) => {
  const { t } = useSettingsStore();

  const [formData, setFormData] = useState({
    productName: '', sku: '', category: '', brand: '',
    price: '', costPrice: '', stockLevel: '', minStockThreshold: 10,
    discription: '', status: 'ACTIVE', availability: '',
    imageUrl: '', hoverImageUrl: '', galleryImages: [],
    videoUrl: '', variants: [],
    productImages: [], // New structured images list
    specifications: []
  });

  const [uploadingIndex, setUploadingIndex] = useState(null);
  const [uploadingVideo, setUploadingVideo] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [activeTab, setActiveTab] = useState('images');
  const [saveSuccess, setSaveSuccess] = useState(false);
  const dragFrom = useRef(null);
  const videoInputRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;
    Promise.all([
      api.get('/api/category/v1/categories'),
      api.get('/api/brand/v1/brands')
    ]).then(([catsRes, brandsRes]) => {
      setCategories(catsRes.data || []);
      setBrands(brandsRes.data || []);
    }).catch(console.error);
  }, [isOpen]);

  useEffect(() => {
    if (product) {
      setFormData({
        ...product,
        category: product.categoryId?.toString() || '',
        brand: product.brandId?.toString() || '',
        price: product.price || '',
        costPrice: product.costPrice || '',
        stockLevel: product.stockLevel || '',
        availability: product.availability || '',
        variants: product.variants || [],
        galleryImages: parseGallery(product.galleryImages),
        videoUrl: product.videoUrl || '',
        productImages: product.images || [],
        specifications: []
      });
      
      // If product exists, fetch fresh images
      api.get(`/api/catalog/admin/products/${product.id}/images`)
        .then(res => {
          const fetchedImages = res.data || [];
          setFormData(prev => {
            const baseImages = fetchedImages.filter(img => !img.variantId);
            return {
              ...prev,
              productImages: fetchedImages,
              imageUrl: baseImages.length > 0 ? baseImages[0].url : prev.imageUrl,
              hoverImageUrl: baseImages.length > 1 ? baseImages[1].url : prev.hoverImageUrl
            };
          });
        })
        .catch(console.error);
      
      // Fetch fresh specifications
      api.get(`/api/catalog/admin/products/${product.id}/specifications`)
        .then(res => {
          setFormData(prev => ({
            ...prev,
            specifications: res.data || []
          }));
        })
        .catch(console.error);
    } else {
      setFormData({
        productName: '', sku: '', category: '', brand: '',
        price: '', costPrice: '', stockLevel: '', minStockThreshold: 10,
        discription: '', status: 'ACTIVE', availability: '',
        imageUrl: '', hoverImageUrl: '', galleryImages: [],
        videoUrl: '', variants: [], productImages: []
      });
    }
    setError('');
    setActiveTab('images');
    setSaveSuccess(false);
  }, [product, isOpen]);

  const filledCount = product 
    ? formData.productImages.filter(img => !img.variantId).length 
    : formData.galleryImages.filter(Boolean).length;
  
  const gridImages = [...formData.galleryImages];
  while (gridImages.length < 6) gridImages.push('');

  const handleImageUpload = async (file, index, variantId = null) => {
    try {
      const uploadId = variantId ? `variant-${variantId}-${index}` : index;
      setUploadingIndex(uploadId);

      // If replacing an existing image for a product, delete it from the server first
      if (product) {
        const baseImages = formData.productImages.filter(img => img.variantId === variantId);
        const existingImg = baseImages[index];
        if (existingImg && existingImg.id) {
          try {
            await api.delete(`/api/catalog/admin/products/${product.id}/images/${existingImg.id}`);
          } catch (e) {
            console.error("Failed to delete old image", e);
          }
        }
      }

      const fd = new FormData();
      fd.append('file', file);
      
      // Use the new endpoint if we have a product ID
      if (product) {
        let imageType = 'GALLERY';
        if (!variantId) {
          if (index === 0) imageType = 'MAIN';
          else if (index === 1) imageType = 'HOVER';
        }

        const res = await api.post(`/api/catalog/admin/products/${product.id}/images`, fd, {
          params: { variantId, imageType, displayOrder: index },
          headers: { 'Content-Type': 'multipart/form-data' },
          timeout: 600000
        });
        
        const newImage = res.data;
        setFormData(prev => {
          const newGallery = [...prev.galleryImages];
          if (!variantId) {
            if (index < newGallery.length) {
              newGallery[index] = newImage.url;
            } else {
              newGallery.push(newImage.url);
            }
          }
          
          let newProductImages = [...prev.productImages];
          const existingImages = newProductImages.filter(img => img.variantId === variantId);
          const oldImg = existingImages[index];
          if (oldImg) {
            newProductImages = newProductImages.filter(img => img.id !== oldImg.id);
          }
          newProductImages.push(newImage);
          newProductImages.sort((a, b) => a.displayOrder - b.displayOrder);
          
          const baseImages = newProductImages.filter(img => !img.variantId);

          return {
            ...prev,
            productImages: newProductImages,
            galleryImages: newGallery,
            imageUrl: baseImages.length > 0 ? baseImages[0].url : prev.imageUrl,
            hoverImageUrl: baseImages.length > 1 ? baseImages[1].url : prev.hoverImageUrl
          };
        });
      } else {
        // Fallback for new product creation (not yet saved)
        const res = await api.post('/api/catalog/admin/products/upload-image', fd, {
          headers: { 'Content-Type': 'multipart/form-data' },
          timeout: 600000
        });
        const url = res.data;
        setFormData(prev => {
          const newImages = [...prev.galleryImages];
          newImages[index] = url;
          return { 
            ...prev, 
            galleryImages: newImages,
            imageUrl: index === 0 ? url : prev.imageUrl,
            hoverImageUrl: index === 1 ? url : prev.hoverImageUrl
          };
        });
      }
    } catch (err) {
      console.error("Upload failed", err);
      setError("Không thể upload ảnh: " + err.message);
    } finally {
      setUploadingIndex(null);
    }
  };

  const handleRemoveImage = async (index, imageId = null) => {
    if (imageId && product) {
      try {
        await api.delete(`/api/catalog/admin/products/${product.id}/images/${imageId}`);
        setFormData(prev => {
          const removedImg = prev.productImages.find(img => img.id === imageId);
          const newProductImages = prev.productImages.filter(img => img.id !== imageId);
          const baseImages = newProductImages.filter(img => !img.variantId);
          const newGallery = prev.galleryImages.filter(url => url !== removedImg?.url);
          return {
            ...prev,
            productImages: newProductImages,
            galleryImages: newGallery,
            imageUrl: baseImages.length > 0 ? baseImages[0].url : newGallery[0] || '',
            hoverImageUrl: baseImages.length > 1 ? baseImages[1].url : newGallery[1] || ''
          };
        });
      } catch (err) {
        setError("Không thể xóa ảnh: " + err.message);
      }
    } else {
      setFormData(prev => {
        const newImages = prev.galleryImages.filter((_, i) => i !== index);
        return {
          ...prev,
          galleryImages: newImages,
          imageUrl: newImages[0] || '',
          hoverImageUrl: newImages[1] || ''
        };
      });
    }
  };

  const handleDragStart = (index) => { dragFrom.current = index; };
  const handleDrop = (toIndex) => {
    const fromIndex = dragFrom.current;
    if (fromIndex === null || fromIndex === toIndex) return;

    setFormData(prev => {
      const newImages = [...prev.galleryImages];
      const [moved] = newImages.splice(fromIndex, 1);
      newImages.splice(toIndex, 0, moved);

      let newProductImages = [...prev.productImages];
      const baseImages = newProductImages.filter(img => !img.variantId);
      const otherImages = newProductImages.filter(img => img.variantId);
      
      if (baseImages.length > 0 && fromIndex < baseImages.length && toIndex < baseImages.length) {
        const [movedBase] = baseImages.splice(fromIndex, 1);
        baseImages.splice(toIndex, 0, movedBase);
        
        // Update displayOrders
        baseImages.forEach((img, i) => { img.displayOrder = i; });
        newProductImages = [...baseImages, ...otherImages];

        // Send to backend
        if (product) {
          const imageIds = baseImages.map(img => img.id);
          api.put(`/api/catalog/admin/products/${product.id}/images/reorder`, imageIds).catch(console.error);
        }
      }

      return {
        ...prev,
        productImages: newProductImages,
        galleryImages: newImages,
        imageUrl: baseImages.length > 0 ? baseImages[0].url : newImages[0] || '',
        hoverImageUrl: baseImages.length > 1 ? baseImages[1].url : newImages[1] || ''
      };
    });
    dragFrom.current = null;
  };

  const handleVideoUpload = async (file) => {
    if (!file) return;
    try {
      setUploadingVideo(true);
      const fd = new FormData();
      fd.append('file', file);
      const res = await api.post('/api/catalog/admin/products/upload-image', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 600000 // 10 minutes
      });
      setFormData(prev => ({ ...prev, videoUrl: res.data }));
    } catch (err) {
      console.error("Video upload failed", err);
      setError("Không thể upload video: " + err.message);
    } finally {
      setUploadingVideo(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const addVariant = () => {
    const newVariant = { sku: `${formData.sku}-V${formData.variants.length + 1}`, price: formData.price, stockLevel: 0, attributes: '{"Color": "", "Switch Type": ""}' };
    setFormData(prev => ({ ...prev, variants: [...prev.variants, newVariant] }));
  };

  const removeVariant = (index) => {
    setFormData(prev => ({ ...prev, variants: prev.variants.filter((_, i) => i !== index) }));
  };

  const updateVariant = (index, field, value) => {
    setFormData(prev => {
      const updated = [...prev.variants];
      updated[index] = { ...updated[index], [field]: value };
      return { ...prev, variants: updated };
    });
  };

  const addSpecRow = () => {
    setFormData(prev => ({
      ...prev,
      specifications: [...(prev.specifications || []), { specKey: '', specValue: '' }]
    }));
  };

  const removeSpecRow = (index) => {
    setFormData(prev => ({
      ...prev,
      specifications: (prev.specifications || []).filter((_, i) => i !== index)
    }));
  };

  const handleSpecChange = (index, field, value) => {
    setFormData(prev => {
      const updated = [...(prev.specifications || [])];
      updated[index] = { ...updated[index], [field]: value };
      return { ...prev, specifications: updated };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const { category, brand, specifications, ...restData } = formData;
      const payload = {
        ...restData,
        galleryImages: serializeGallery(formData.galleryImages),
        categoryId: category ? parseInt(category) : null,
        brandId: brand ? parseInt(brand) : null,
        price: parseFloat(formData.price),
        costPrice: formData.costPrice ? parseFloat(formData.costPrice) : 0,
        stockLevel: parseInt(formData.stockLevel),
        availability: parseInt(formData.stockLevel),
        minStockThreshold: parseInt(formData.minStockThreshold),
        variants: formData.variants.map(v => ({
          ...v,
          price: Number(v.price) || 0,
          stockLevel: Number(v.stockLevel) || 0,
          images: undefined // Do not send transient images field
        }))
      };

      let savedProduct;
      if (product) {
        const res = await api.put(`/api/catalog/admin/products/${product.id}`, payload);
        savedProduct = res.data;
      } else {
        const res = await api.post('/api/catalog/admin/products', payload);
        savedProduct = res.data;
      }

      // Save specifications
      const productId = product ? product.id : savedProduct.id;
      const specsPayload = (specifications || [])
        .filter(s => s.specKey.trim() !== '' || s.specValue.trim() !== '')
        .map(s => ({
          specKey: s.specKey.trim(),
          specValue: s.specValue.trim()
        }));

      await api.post(`/api/catalog/admin/products/${productId}/specifications`, specsPayload);

      setSaveSuccess(true);
      setTimeout(() => { onSuccess(); onClose(); }, 700);
    } catch (err) {
      setError(err.response?.data?.message || t('products.modal.error_generic'));
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  const tabs = [
    { id: 'images', label: t('products.modal.tab_media') || 'Media', badge: filledCount > 0 ? filledCount : null },
    { id: 'info', label: t('products.modal.tab_info') },
    { id: 'pricing', label: t('products.modal.tab_pricing') },
    { id: 'variants', label: t('products.modal.tab_variants'), badge: formData.variants?.length > 0 ? formData.variants.length : null },
    { id: 'specs', label: 'Thông số kỹ thuật', badge: formData.specifications?.length > 0 ? formData.specifications.length : null },
    { id: 'description', label: t('products.modal.tab_description') },
  ];

  return (
    <div style={{
      position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
      background: 'rgba(0,0,0,0.88)', backdropFilter: 'blur(16px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      zIndex: 1000, padding: '1rem'
    }}>
      <div className="glass-panel modal-glass" style={{
        width: '100%', maxWidth: '1020px', maxHeight: '94vh',
        overflowY: 'auto', position: 'relative', padding: 0,
        border: '1px solid rgba(86,142,255,0.2)', borderRadius: '20px',
      }}>

        {/* Header */}
        <div style={{
          padding: '1.25rem 1.75rem',
          borderBottom: '1px solid rgba(255,255,255,0.06)',
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          position: 'sticky', top: 0,
          background: 'rgba(8,12,20,0.97)', backdropFilter: 'blur(12px)',
          zIndex: 10, borderRadius: '20px 20px 0 0',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ width: '5px', height: '32px', background: 'linear-gradient(to bottom, #568eff, #a855f7)', borderRadius: '3px' }} />
            <div>
              <h2 style={{ fontSize: '1.1rem', fontWeight: 700 }}>
                {product ? t('products.modal.edit_title') : t('products.modal.add_title')}
              </h2>
              {product && (
                <div style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.35)', fontWeight: 600, marginTop: '2px' }}>
                  #{product.id} · SKU: {product.sku}
                </div>
              )}
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            {saveSuccess && (
              <span style={{ color: '#10b981', fontSize: '0.8rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <CheckCircle2 size={14} /> {t('products.modal.saved')}
              </span>
            )}
            <button onClick={onClose} style={{
              background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)',
              color: 'rgba(255,255,255,0.5)', cursor: 'pointer',
              width: '32px', height: '32px', borderRadius: '8px',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Tab Nav */}
        <div style={{ display: 'flex', borderBottom: '1px solid rgba(255,255,255,0.06)', background: 'rgba(255,255,255,0.01)', padding: '0 1.75rem' }}>
          {tabs.map(tab => (
            <button key={tab.id} type="button" onClick={() => setActiveTab(tab.id)}
              style={{
                padding: '0.85rem 1.1rem', background: 'none', border: 'none',
                color: activeTab === tab.id ? '#568eff' : 'rgba(255,255,255,0.35)',
                fontWeight: 700, fontSize: '0.8rem', cursor: 'pointer',
                borderBottom: activeTab === tab.id ? '2px solid #568eff' : '2px solid transparent',
                marginBottom: '-1px', transition: 'all 0.15s',
                display: 'flex', alignItems: 'center', gap: '0.4rem'
              }}>
              {tab.label}
              {tab.badge && (
                <span style={{ background: '#568eff', color: 'white', borderRadius: '99px', fontSize: '0.6rem', fontWeight: 800, padding: '1px 6px' }}>
                  {tab.badge}
                </span>
              )}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit}>
          <div style={{ padding: '1.75rem' }}>
            {error && (
              <div style={{ color: '#ef4444', background: 'rgba(239,68,68,0.08)', padding: '0.875rem 1.25rem', borderRadius: '10px', marginBottom: '1.25rem', fontSize: '0.85rem', border: '1px solid rgba(239,68,68,0.2)', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <X size={14} /> {error}
              </div>
            )}

            {/* TAB: MEDIA */}
            {activeTab === 'images' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))', gap: '1.25rem' }}>
                  {(product ? formData.productImages.filter(img => !img.variantId) : gridImages).map((item, i) => {
                    const url = product ? item.url : item;
                    const imageId = product ? item.id : null;
                    return (
                      <ImageCard
                        key={imageId || i}
                        index={i}
                        url={url}
                        isMain={i === 0}
                        isHover={i === 1}
                        uploading={uploadingIndex === i}
                        onRemove={() => handleRemoveImage(i, imageId)}
                        onReplace={(file) => handleImageUpload(file, i)}
                        onDragStart={handleDragStart}
                        onDragOver={() => {}}
                        onDrop={handleDrop}
                      />
                    );
                  })}
                  <AddMoreCard onAdd={(file) => handleImageUpload(file, formData.productImages.length)} uploading={uploadingIndex === 'adding'} />
                </div>

                <div style={{ borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '1.5rem' }}>
                  <div style={{ fontSize: '0.62rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'rgba(255,255,255,0.35)', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '1rem' }}>
                    <Video size={12} /> {t('products.modal.product_video') || 'Video giới thiệu'}
                  </div>
                  
                  <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1.5rem' }}>
                    <div 
                      onClick={() => !uploadingVideo && videoInputRef.current?.click()}
                      style={{ 
                        height: '160px', borderRadius: '12px', border: '2px dashed rgba(255,255,255,0.1)', 
                        background: 'rgba(255,255,255,0.01)', display: 'flex', alignItems: 'center', justifyContent: 'center',
                        cursor: 'pointer', position: 'relative', overflow: 'hidden'
                      }}
                    >
                      {uploadingVideo ? (
                        <Loader2 className="animate-spin" size={24} style={{ color: '#568eff' }} />
                      ) : formData.videoUrl ? (
                        <video src={formData.videoUrl} style={{ width: '100%', height: '100%', objectFit: 'cover' }} muted autoPlay loop />
                      ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem', color: 'rgba(255,255,255,0.25)' }}>
                          <Upload size={24} />
                          <span style={{ fontSize: '0.75rem', fontWeight: 600 }}>Tải lên video sản phẩm (MP4)</span>
                        </div>
                      )}
                      <input type="file" ref={videoInputRef} hidden accept="video/*" onChange={(e) => handleVideoUpload(e.target.files[0])} />
                    </div>
                    <div className="glass-panel" style={{ padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.75rem', background: 'rgba(255,255,255,0.02)' }}>
                      <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.5)', lineHeight: 1.6 }}>
                        Hỗ trợ video định dạng <b>MP4</b>. Video sẽ tự động phát lặp lại trong trang chi tiết sản phẩm.
                      </div>
                      {formData.videoUrl && (
                        <button type="button" onClick={() => setFormData(p => ({...p, videoUrl: ''}))} className="btn" style={{ background: 'rgba(239, 68, 68, 0.1)', color: '#f87171', border: '1px solid rgba(239, 68, 68, 0.1)', fontSize: '0.75rem', marginTop: 'auto' }}>
                          Gỡ video
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB: INFO */}
            {activeTab === 'info' && (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem' }}>
                <div className="input-group" style={{ gridColumn: '1 / -1' }}>
                  <label className="modal-label">{t('products.modal.name_label')} *</label>
                  <input type="text" name="productName" value={formData.productName} onChange={handleChange} required className="glass-input" />
                </div>
                <div className="input-group">
                  <label className="modal-label">{t('products.modal.sku_label')} *</label>
                  <input type="text" name="sku" value={formData.sku} onChange={handleChange} required className="glass-input" />
                </div>
                <div className="input-group">
                  <label className="modal-label">{t('products.modal.status_label')}</label>
                  <select name="status" value={formData.status} onChange={handleChange} className="glass-input" style={{ background: 'rgba(255,255,255,0.03)', color: '#fff' }}>
                    <option value="ACTIVE" style={{ background: '#111', color: '#fff' }}>✅ Đang kinh doanh</option>
                    <option value="INACTIVE" style={{ background: '#111', color: '#fff' }}>⏸ Ngừng kinh doanh</option>
                    <option value="ARCHIVED" style={{ background: '#111', color: '#fff' }}>📦 Lưu trữ</option>
                  </select>
                </div>
                <div className="input-group">
                  <label className="modal-label">{t('products.modal.category_label')} *</label>
                  <select name="category" value={formData.category} onChange={handleChange} required className="glass-input" style={{ background: 'rgba(255,255,255,0.03)', color: '#fff' }}>
                    <option value="" style={{ background: '#111', color: '#fff' }}>-- Chọn danh mục --</option>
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
                <div className="input-group">
                  <label className="modal-label">{t('products.modal.brand_label')}</label>
                  <select name="brand" value={formData.brand} onChange={handleChange} className="glass-input" style={{ background: 'rgba(255,255,255,0.03)', color: '#fff' }}>
                    <option value="" style={{ background: '#111', color: '#fff' }}>-- Không có thương hiệu --</option>
                    {brands.map(b => <option key={b.id} value={b.id} style={{ background: '#111', color: '#fff' }}>{b.name}</option>)}
                  </select>
                </div>
              </div>
            )}

            {/* TAB: PRICING */}
            {activeTab === 'pricing' && (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem' }}>
                <div className="input-group">
                  <label className="modal-label">{t('products.modal.price_label')} ($) *</label>
                  <div style={{ position: 'relative' }}>
                    <DollarSign size={15} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', opacity: 0.35 }} />
                    <input type="number" step="0.01" name="price" value={formData.price} onChange={handleChange} required className="glass-input" style={{ paddingLeft: '2.5rem' }} />
                  </div>
                </div>
                <div className="input-group">
                  <label className="modal-label">{t('products.modal.cost_price_label')} ($)</label>
                  <div style={{ position: 'relative' }}>
                    <DollarSign size={15} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', opacity: 0.35 }} />
                    <input type="number" step="0.01" name="costPrice" value={formData.costPrice} onChange={handleChange} className="glass-input" style={{ paddingLeft: '2.5rem' }} />
                  </div>
                </div>
                <div className="input-group">
                  <label className="modal-label">{t('products.modal.stock_label')} *</label>
                  <div style={{ position: 'relative' }}>
                    <Package size={15} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', opacity: 0.35 }} />
                    <input type="number" name="stockLevel" value={formData.stockLevel} onChange={handleChange} required className="glass-input" style={{ paddingLeft: '2.5rem' }} />
                  </div>
                </div>
              </div>
            )}

            {/* TAB: VARIANTS */}
            {activeTab === 'variants' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {formData.variants.map((variant, index) => (
                  <div key={index} className="glass-panel" style={{ padding: '1.25rem', background: 'rgba(255,255,255,0.02)', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr 1fr 1fr 1fr auto', gap: '0.8rem', alignItems: 'flex-end' }}>
                      <div className="input-group">
                        <label style={{ fontSize: '0.6rem', color: 'rgba(255,255,255,0.3)', marginBottom: '0.3rem', display: 'block' }}>SKU</label>
                        <input type="text" value={variant.sku} onChange={(e) => updateVariant(index, 'sku', e.target.value)} className="glass-input" style={{ fontSize: '0.75rem' }} />
                      </div>
                      
                      <div className="input-group">
                        <label style={{ fontSize: '0.6rem', color: 'rgba(255,255,255,0.3)', marginBottom: '0.3rem', display: 'block' }}>Màu sắc</label>
                        <input 
                          type="text" 
                          placeholder="Ví dụ: Gradient Black"
                          value={(() => {
                            try { 
                              const attr = JSON.parse(variant.attributes);
                              return attr['Color'] || attr['color'] || ''; 
                            } catch { return ''; }
                          })()} 
                          onChange={(e) => {
                            let attr = {};
                            try { attr = JSON.parse(variant.attributes); } catch {}
                            // Clean up old lowercase key if exists
                            if (attr.color) delete attr.color;
                            attr['Color'] = e.target.value;
                            updateVariant(index, 'attributes', JSON.stringify(attr));
                          }} 
                          className="glass-input" 
                          style={{ fontSize: '0.75rem' }}
                        />
                      </div>

                      <div className="input-group">
                        <label style={{ fontSize: '0.6rem', color: 'rgba(255,255,255,0.3)', marginBottom: '0.3rem', display: 'block' }}>Loại Switch</label>
                        <input 
                          type="text" 
                          placeholder="Ví dụ: Linear White Jade Switch"
                          value={(() => {
                            try { 
                              const attr = JSON.parse(variant.attributes);
                              return attr['Switch Type'] || attr['size'] || ''; 
                            } catch { return ''; }
                          })()} 
                          onChange={(e) => {
                            let attr = {};
                            try { attr = JSON.parse(variant.attributes); } catch {}
                            // Clean up old size key if exists
                            if (attr.size) delete attr.size;
                            attr['Switch Type'] = e.target.value;
                            updateVariant(index, 'attributes', JSON.stringify(attr));
                          }} 
                          className="glass-input" 
                          style={{ fontSize: '0.75rem' }}
                        />
                      </div>

                      <div className="input-group">
                        <label style={{ fontSize: '0.6rem', color: 'rgba(255,255,255,0.3)', marginBottom: '0.3rem', display: 'block' }}>Giá lẻ ($)</label>
                        <input type="number" value={variant.price} onChange={(e) => updateVariant(index, 'price', e.target.value)} className="glass-input" style={{ fontSize: '0.75rem' }} />
                      </div>

                      <div className="input-group">
                        <label style={{ fontSize: '0.6rem', color: 'rgba(255,255,255,0.3)', marginBottom: '0.3rem', display: 'block' }}>Tồn kho</label>
                        <input type="number" value={variant.stockLevel} onChange={(e) => updateVariant(index, 'stockLevel', e.target.value)} className="glass-input" style={{ fontSize: '0.75rem' }} />
                      </div>

                      <button type="button" onClick={() => removeVariant(index)} style={{ color: '#ef4444', background: 'rgba(239, 68, 68, 0.1)', border: 'none', cursor: 'pointer', padding: '0.6rem', borderRadius: '8px', marginBottom: '2px' }}>
                        <Trash2 size={16} />
                      </button>
                    </div>
                    
                    {/* Variant Specific Images */}
                    {product && variant.id && (
                      <div style={{ borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '1rem' }}>
                        <div style={{ fontSize: '0.65rem', fontWeight: 700, color: 'rgba(255,255,255,0.3)', marginBottom: '0.75rem', textTransform: 'uppercase' }}>
                          Ảnh riêng cho biến thể này
                        </div>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
                          {formData.productImages.filter(img => img.variantId === variant.id).map((img) => (
                            <div key={img.id} style={{ position: 'relative', width: '60px', height: '60px', borderRadius: '6px', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.1)' }}>
                              <img src={img.url} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                              <button 
                                type="button" 
                                onClick={() => handleRemoveImage(null, img.id)}
                                style={{ position: 'absolute', top: 2, right: 2, background: 'rgba(239, 68, 68, 0.8)', color: 'white', border: 'none', borderRadius: '4px', padding: '2px' }}
                              >
                                <X size={10} />
                              </button>
                            </div>
                          ))}
                          <button 
                            type="button"
                            onClick={() => {
                              const input = document.createElement('input');
                              input.type = 'file';
                              input.accept = 'image/*';
                              input.onchange = (e) => {
                                const file = e.target.files[0];
                                if (file) handleImageUpload(file, 99, variant.id);
                              };
                              input.click();
                            }}
                            style={{ width: '60px', height: '60px', borderRadius: '6px', border: '1px dashed rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'rgba(255,255,255,0.3)', cursor: 'pointer' }}
                          >
                            <Plus size={16} />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
                <button type="button" onClick={addVariant} className="btn" style={{ border: '1px dashed rgba(86,142,255,0.3)', color: '#568eff' }}><Plus size={18} /> {t('products.modal.add_variant')}</button>
              </div>
            )}

            {/* TAB: SPECS */}
            {activeTab === 'specs' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem', padding: '0.5rem 0' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                  <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <h4 style={{ fontSize: '0.85rem', fontWeight: 700, color: 'white', margin: 0 }}>THÔNG SỐ KỸ THUẬT</h4>
                    <span style={{ fontSize: '0.68rem', color: 'rgba(255,255,255,0.4)', marginTop: '2px' }}>Nhập các cặp thông số (Khóa - Giá trị) hiển thị ở chi tiết sản phẩm</span>
                  </div>
                  <button 
                    type="button" 
                    onClick={addSpecRow} 
                    className="btn" 
                    style={{ fontSize: '0.75rem', padding: '0.4rem 0.8rem', borderColor: 'rgba(86,142,255,0.4)', color: '#568eff', display: 'flex', alignItems: 'center', gap: '4px' }}
                  >
                    <Plus size={14} /> Thêm dòng
                  </button>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', maxHeight: '350px', overflowY: 'auto', paddingRight: '0.5rem' }}>
                  {(formData.specifications || []).length === 0 ? (
                    <div style={{ padding: '2.5rem', textAlign: 'center', background: 'rgba(255,255,255,0.01)', borderRadius: '10px', border: '1px dashed rgba(255,255,255,0.08)', color: 'rgba(255,255,255,0.3)', fontSize: '0.8rem' }}>
                      Chưa có thông số kỹ thuật nào. Hãy bấm "Thêm dòng" để bắt đầu thiết lập.
                    </div>
                  ) : (
                    (formData.specifications || []).map((spec, index) => (
                      <div key={index} style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                        <div style={{ flex: 1 }}>
                          <input 
                            type="text" 
                            placeholder="Tên thông số (e.g. KẾT NỐI, CÂN NẶNG)" 
                            value={spec.specKey || ''} 
                            onChange={(e) => handleSpecChange(index, 'specKey', e.target.value)}
                            className="glass-input"
                            style={{ fontSize: '0.8rem', padding: '0.5rem 0.75rem' }}
                          />
                        </div>
                        <div style={{ flex: 1.5 }}>
                          <input 
                            type="text" 
                            placeholder="Giá trị (e.g. Bluetooth 5.0 / 2.4G / Type-C, 0,9kg)" 
                            value={spec.specValue || ''} 
                            onChange={(e) => handleSpecChange(index, 'specValue', e.target.value)}
                            className="glass-input"
                            style={{ fontSize: '0.8rem', padding: '0.5rem 0.75rem' }}
                          />
                        </div>
                        <button 
                          type="button" 
                          onClick={() => removeSpecRow(index)} 
                          className="btn"
                          style={{ padding: '0.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center', borderColor: 'rgba(239, 68, 68, 0.2)', color: '#ef4444' }}
                          title="Xóa dòng"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {/* TAB: DESCRIPTION */}
            {activeTab === 'description' && (
              <div className="input-group" style={{ height: '400px', display: 'flex', flexDirection: 'column' }}>
                <div style={{ padding: '0.5rem 1rem', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderBottom: 'none', borderRadius: '10px 10px 0 0', display: 'flex', gap: '1rem' }}>
                   <div style={{ fontSize: '0.7rem', fontWeight: 700, color: '#568eff' }}>Editor Mode: Markdown/Plain Text</div>
                </div>
                <textarea 
                  name="discription" 
                  value={formData.discription} 
                  onChange={handleChange} 
                  placeholder="Nhập mô tả sản phẩm tại đây..."
                  className="glass-input" 
                  style={{ 
                    fontFamily: 'inherit', 
                    flex: 1, 
                    borderRadius: '0 0 10px 10px', 
                    padding: '1.5rem',
                    lineHeight: '1.6',
                    resize: 'none'
                  }} 
                />
              </div>
            )}
          </div>

          {/* Footer */}
          <div style={{
            padding: '1.1rem 1.75rem', borderTop: '1px solid rgba(255,255,255,0.06)',
            display: 'flex', justifyContent: 'flex-end', gap: '0.75rem',
            background: 'rgba(8,12,20,0.97)', position: 'sticky', bottom: 0, borderRadius: '0 0 20px 20px',
          }}>
            <button type="button" onClick={onClose} className="btn">{t('products.modal.cancel')}</button>
            <button type="submit" disabled={loading} className="btn btn-primary" style={{ minWidth: '120px' }}>
              {loading ? <Loader2 size={15} className="animate-spin" /> : product ? t('products.modal.save_edit') : t('products.modal.save_new')}
            </button>
          </div>
        </form>
      </div>

      <style>{`
        .modal-label { font-size: 0.72rem; font-weight: 700; color: rgba(255,255,255,0.35); text-transform: uppercase; margin-bottom: 0.5rem; display: block; }
        .glass-input { background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.08); color: white; padding: 0.6rem 1rem; border-radius: 8px; width: 100%; outline: none; }
        .glass-input:focus { border-color: #568eff; background: rgba(86,142,255,0.05); }
        .btn { padding: 0.6rem 1.2rem; border-radius: 8px; font-weight: 600; cursor: pointer; transition: all 0.2s; border: 1px solid rgba(255,255,255,0.1); background: rgba(255,255,255,0.05); color: white; }
        .btn-primary { background: linear-gradient(135deg, #568eff, #a855f7); border: none; }
        .btn:hover { transform: translateY(-1px); background: rgba(255,255,255,0.1); }
        .animate-spin { animation: spin 1s linear infinite; }
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        div:hover > .img-card-overlay { opacity: 1 !important; }
        .img-card-overlay { opacity: 0; }
      `}</style>
    </div>
  );
};

export default ProductFormModal;
