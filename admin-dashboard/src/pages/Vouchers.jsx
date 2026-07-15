import React, { useState, useEffect } from 'react';
import { Ticket, Plus, Search, Filter, Calendar, Trash2, Edit2, CheckCircle, XCircle, Copy, Check } from 'lucide-react';
import api from '../utils/api';
import useSettingsStore from '../store/settingsStore';

const Vouchers = () => {
    const { t, settings } = useSettingsStore();

    const [vouchers, setVouchers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [editingVoucher, setEditingVoucher] = useState(null);
    const [typeFilter, setTypeFilter] = useState('');
    const [statusFilter, setStatusFilter] = useState('');
    const [copiedCode, setCopiedCode] = useState(null);
    const [formData, setFormData] = useState({
        code: '',
        description: '',
        discountType: 'PERCENTAGE',
        discountValue: '',
        minOrderValue: '',
        usageLimit: '',
        validFrom: '',
        validUntil: '',
        isActive: true
    });

    useEffect(() => {
        fetchVouchers();
    }, []);

    const fetchVouchers = async () => {
        setLoading(true);
        try {
            const res = await api.get('/api/admin/vouchers');
            setVouchers(Array.isArray(res.data) ? res.data : []);
        } catch (err) {
            console.error("Failed to fetch vouchers", err);
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async (e) => {
        e.preventDefault();

        const val = Number(formData.discountValue);
        if (val <= 0) {
            alert(settings.language === 'Tiếng Việt' ? "Giá trị giảm phải lớn hơn 0" : "Discount value must be greater than 0");
            return;
        }

        if (formData.discountType === 'PERCENTAGE' && val > 100) {
            alert(settings.language === 'Tiếng Việt' ? "Phần trăm giảm giá không thể lớn hơn 100%" : "Percentage discount cannot exceed 100%");
            return;
        }

        if (formData.validFrom && formData.validUntil && new Date(formData.validUntil) < new Date(formData.validFrom)) {
            alert(settings.language === 'Tiếng Việt' ? "Ngày hết hạn không thể trước ngày bắt đầu" : "Expiry date cannot be before start date");
            return;
        }

        try {
            const payload = {
                ...formData,
                active: formData.isActive
            };
            if (editingVoucher) {
                await api.put(`/api/admin/vouchers/${editingVoucher.id}`, payload);
            } else {
                await api.post('/api/admin/vouchers', payload);
            }
            setShowModal(false);
            setEditingVoucher(null);
            fetchVouchers();
        } catch (err) {
            alert("Lỗi khi lưu voucher: " + (err.response?.data?.message || err.message));
        }
    };

    const handleEdit = (v) => {
        setEditingVoucher(v);
        setFormData({
            code: v.code,
            description: v.description || '',
            discountType: v.discountType,
            discountValue: v.discountValue,
            minOrderValue: v.minOrderValue || '',
            usageLimit: v.usageLimit || '',
            validFrom: v.validFrom ? v.validFrom.substring(0, 16) : '',
            validUntil: v.validUntil ? v.validUntil.substring(0, 16) : '',
            isActive: v.active
        });
        setShowModal(true);
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Bạn có chắc chắn muốn xóa mã giảm giá này?")) return;
        try {
            await api.delete(`/api/admin/vouchers/${id}`);
            fetchVouchers();
        } catch (err) {
            console.error("Delete failed", err);
        }
    };

    const isExpired = (v) => {
        return v.validUntil && new Date(v.validUntil) < new Date();
    };

    const handleCopyCode = (code) => {
        navigator.clipboard.writeText(code);
        setCopiedCode(code);
        setTimeout(() => setCopiedCode(null), 1000);
    };

    const filteredVouchers = vouchers.filter(v => {
        const matchesSearch = v.code.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesType = !typeFilter || v.discountType === typeFilter;
        
        let matchesStatus = true;
        if (statusFilter === 'ACTIVE') {
            matchesStatus = v.active && !isExpired(v);
        } else if (statusFilter === 'INACTIVE') {
            matchesStatus = !v.active;
        } else if (statusFilter === 'EXPIRED') {
            matchesStatus = isExpired(v);
        }
        
        return matchesSearch && matchesType && matchesStatus;
    });

    return (
        <div className="animate-fade-in">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '2.5rem', gap: '2rem' }}>
                <div>
                    <h1 style={{ 
                        fontSize: '2.5rem', 
                        fontWeight: 800, 
                        marginBottom: '0.25rem', 
                        letterSpacing: '-0.02em',
                        fontFamily: 'var(--font-heading)'
                    }}>
                        <span style={{ color: 'var(--accent)' }}>Promo</span> Engine
                    </h1>
                    <div style={{ color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.95rem' }}>
                        <div style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--accent)', boxShadow: '0 0 10px var(--accent)' }}></div>
                        {vouchers.length} Active Vouchers
                    </div>
                </div>
                <button 
                    onClick={() => { setFormData({
                        code: '',
                        description: '',
                        discountType: 'PERCENTAGE',
                        discountValue: '',
                        minOrderValue: '',
                        usageLimit: '',
                        validFrom: '',
                        validUntil: '',
                        isActive: true
                    }); setEditingVoucher(null); setShowModal(true); }}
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
                    <Plus size={18} strokeWidth={3} />
                    Thêm Voucher
                </button>
            </div>

            {/* Filters */}
            <div className="glass-card" style={{ marginBottom: '2rem', padding: '1rem' }}>
                <div style={{ display: 'flex', gap: '1rem' }}>
                    <div style={{ flex: 2, position: 'relative' }}>
                        <Search style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} size={18} />
                        <input 
                            type="text" 
                            placeholder="Tìm kiếm theo mã..." 
                            className="form-input"
                            style={{ paddingLeft: '3rem' }}
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <div style={{ flex: 1 }}>
                        <select 
                            className="form-input"
                            style={{ background: 'rgba(255,255,255,0.03)', color: '#fff', border: '1px solid rgba(255,255,255,0.1)', padding: '0.75rem', borderRadius: '8px', width: '100%', outline: 'none' }}
                            value={typeFilter}
                            onChange={e => setTypeFilter(e.target.value)}
                        >
                            <option value="" style={{ background: '#111', color: '#fff' }}>{t('voucher.filter.all_types')}</option>
                            <option value="PERCENTAGE" style={{ background: '#111', color: '#fff' }}>{t('voucher.filter.percentage')}</option>
                            <option value="FIXED" style={{ background: '#111', color: '#fff' }}>{t('voucher.filter.fixed')}</option>
                        </select>
                    </div>
                    <div style={{ flex: 1 }}>
                        <select 
                            className="form-input"
                            style={{ background: 'rgba(255,255,255,0.03)', color: '#fff', border: '1px solid rgba(255,255,255,0.1)', padding: '0.75rem', borderRadius: '8px', width: '100%', outline: 'none' }}
                            value={statusFilter}
                            onChange={e => setStatusFilter(e.target.value)}
                        >
                            <option value="" style={{ background: '#111', color: '#fff' }}>{t('voucher.filter.all_status')}</option>
                            <option value="ACTIVE" style={{ background: '#111', color: '#fff' }}>{t('voucher.filter.active')}</option>
                            <option value="INACTIVE" style={{ background: '#111', color: '#fff' }}>{t('voucher.filter.inactive')}</option>
                            <option value="EXPIRED" style={{ background: '#111', color: '#fff' }}>{t('voucher.filter.expired')}</option>
                        </select>
                    </div>
                </div>
            </div>

            {/* List */}
            <div className="glass-card" style={{ padding: 0, overflow: 'hidden' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                        <tr style={{ borderBottom: '1px solid var(--glass-border)', background: 'rgba(255,255,255,0.02)' }}>
                            <th style={{ textAlign: 'left', padding: '1.25rem 1.5rem', fontSize: '0.875rem', fontWeight: 600 }}>Mã Voucher</th>
                            <th style={{ textAlign: 'left', padding: '1.25rem 1.5rem', fontSize: '0.875rem', fontWeight: 600 }}>Loại</th>
                            <th style={{ textAlign: 'left', padding: '1.25rem 1.5rem', fontSize: '0.875rem', fontWeight: 600 }}>Giá trị</th>
                            <th style={{ textAlign: 'left', padding: '1.25rem 1.5rem', fontSize: '0.875rem', fontWeight: 600 }}>Đã dùng</th>
                            <th style={{ textAlign: 'left', padding: '1.25rem 1.5rem', fontSize: '0.875rem', fontWeight: 600 }}>{t('voucher.table.validity')}</th>
                            <th style={{ textAlign: 'left', padding: '1.25rem 1.5rem', fontSize: '0.875rem', fontWeight: 600 }}>Trạng thái</th>
                            <th style={{ textAlign: 'right', padding: '1.25rem 1.5rem', fontSize: '0.875rem', fontWeight: 600 }}>Thao tác</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading ? (
                            <tr>
                                <td colSpan="7" style={{ padding: '4rem', textAlign: 'center', color: 'var(--text-secondary)' }}>Đang tải...</td>
                            </tr>
                        ) : filteredVouchers.length === 0 ? (
                            <tr>
                                <td colSpan="7" style={{ padding: '4rem', textAlign: 'center', color: 'var(--text-secondary)' }}>Không tìm thấy voucher nào.</td>
                            </tr>
                        ) : (
                            filteredVouchers.map((v) => (
                                <tr key={v.id} style={{ borderBottom: '1px solid var(--glass-border)' }}>
                                    <td style={{ padding: '1.25rem 1.5rem' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                            <div style={{ 
                                                background: 'rgba(0, 242, 255, 0.05)', 
                                                color: '#00F2FF', 
                                                padding: '0.75rem', 
                                                borderRadius: '12px',
                                                border: '1px solid rgba(0, 242, 255, 0.1)',
                                                boxShadow: '0 4px 15px rgba(0, 242, 255, 0.1)'
                                            }}>
                                                <Ticket size={22} />
                                            </div>
                                            <div>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                                    <span style={{ 
                                                        fontWeight: 800, 
                                                        fontSize: '1.125rem', 
                                                        color: 'var(--accent)', 
                                                        fontFamily: 'var(--font-heading)',
                                                        letterSpacing: '0.05em'
                                                    }}>{v.code}</span>
                                                    <button 
                                                        onClick={() => handleCopyCode(v.code)}
                                                        style={{ 
                                                            background: 'transparent', 
                                                            border: 'none', 
                                                            cursor: 'pointer', 
                                                            color: copiedCode === v.code ? 'var(--success)' : 'var(--text-secondary)',
                                                            padding: '2px', 
                                                            display: 'flex', 
                                                            alignItems: 'center', 
                                                            justifyContent: 'center',
                                                            transition: 'color 0.2s' 
                                                        }}
                                                        title="Sao chép mã"
                                                    >
                                                        {copiedCode === v.code ? <Check size={14} /> : <Copy size={14} />}
                                                    </button>
                                                </div>
                                                <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '2px' }}>{v.description}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td style={{ padding: '1.25rem 1.5rem' }}>
                                        <span style={{ fontSize: '0.75rem', fontWeight: 600, background: 'rgba(255,255,255,0.05)', padding: '0.25rem 0.5rem', borderRadius: '4px' }}>
                                            {v.discountType === 'PERCENTAGE' ? t('voucher.filter.percentage') : t('voucher.filter.fixed')}
                                        </span>
                                    </td>
                                    <td style={{ padding: '1.25rem 1.5rem', fontWeight: 700, color: 'var(--success)' }}>
                                        {v.discountType === 'PERCENTAGE' 
                                            ? `${Number(v.discountValue)}%` 
                                            : `${Number(v.discountValue).toLocaleString(settings.language === 'Tiếng Việt' ? 'vi-VN' : 'en-US')}đ`
                                        }
                                    </td>
                                    <td style={{ padding: '1.25rem 1.5rem' }}>
                                        {v.usedCount} / {v.usageLimit || '∞'}
                                    </td>
                                    <td style={{ padding: '1.25rem 1.5rem', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                                            <div>
                                                <span style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.3)', marginRight: '4px' }}>Từ:</span>
                                                {v.validFrom ? new Date(v.validFrom).toLocaleDateString(settings.language === 'Tiếng Việt' ? 'vi-VN' : 'en-US') : '—'}
                                            </div>
                                            <div>
                                                <span style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.3)', marginRight: '4px' }}>Đến:</span>
                                                {v.validUntil ? new Date(v.validUntil).toLocaleDateString(settings.language === 'Tiếng Việt' ? 'vi-VN' : 'en-US') : '—'}
                                            </div>
                                        </div>
                                    </td>
                                    <td style={{ padding: '1.25rem 1.5rem' }}>
                                        {isExpired(v) ? (
                                            <span style={{ color: 'var(--danger)', display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.875rem' }}>
                                                <XCircle size={14} /> {t('voucher.filter.expired')}
                                            </span>
                                        ) : v.active ? (
                                            <span style={{ color: 'var(--success)', display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.875rem' }}>
                                                <CheckCircle size={14} /> {t('voucher.filter.active')}
                                            </span>
                                        ) : (
                                            <span style={{ color: 'var(--danger)', display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.875rem' }}>
                                                <XCircle size={14} /> {t('voucher.filter.inactive')}
                                            </span>
                                        )}
                                    </td>
                                    <td style={{ padding: '1.25rem 1.5rem', textAlign: 'right' }}>
                                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                                            <button 
                                                onClick={() => handleEdit(v)}
                                                className="btn-icon" 
                                                style={{ color: 'var(--accent)' }}
                                            >
                                                <Edit2 size={18} />
                                            </button>
                                            <button 
                                                onClick={() => handleDelete(v.id)}
                                                className="btn-icon" 
                                                style={{ color: 'var(--danger)' }}
                                            >
                                                <Trash2 size={18} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {/* Modal */}
            {showModal && (
                <div style={{
                    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                    background: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center',
                    zIndex: 1000, padding: '1rem'
                }}>
                    <div className="glass-card animate-scale-in" style={{ width: '100%', maxWidth: '500px', padding: '2rem' }}>
                        <h2 style={{ marginBottom: '1.5rem' }}>{editingVoucher ? "Cập nhật Voucher" : "Thêm Voucher Mới"}</h2>
                        <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                <div>
                                    <label className="form-label">Mã Voucher</label>
                                    <input 
                                        type="text" required className="form-input" 
                                        value={formData.code} onChange={e => setFormData({...formData, code: e.target.value})}
                                        placeholder="SALE50"
                                    />
                                </div>
                                <div>
                                    <label className="form-label">Loại giảm giá</label>
                                    <select 
                                        className="form-input"
                                        style={{ background: 'rgba(255,255,255,0.03)', color: '#fff', border: '1px solid rgba(255,255,255,0.1)', padding: '0.75rem', borderRadius: '8px', width: '100%', outline: 'none' }}
                                        value={formData.discountType} onChange={e => setFormData({...formData, discountType: e.target.value})}
                                    >
                                        <option value="PERCENTAGE" style={{ background: '#111', color: '#fff' }}>Phần trăm (%)</option>
                                        <option value="FIXED" style={{ background: '#111', color: '#fff' }}>Số tiền cố định (đ)</option>
                                    </select>
                                </div>
                            </div>

                            <div>
                                <label className="form-label">Mô tả</label>
                                <input 
                                    type="text" className="form-input" 
                                    value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})}
                                    placeholder="VD: Giảm 10% cho mọi đơn hàng"
                                />
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                <div>
                                    <label className="form-label">Giá trị giảm</label>
                                    <input 
                                        type="number" required className="form-input" 
                                        value={formData.discountValue} onChange={e => setFormData({...formData, discountValue: e.target.value})}
                                    />
                                </div>
                                <div>
                                    <label className="form-label">
                                        Đơn hàng tối thiểu <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 400 }}>(VD: 300.000đ, để trống nếu không yêu cầu)</span>
                                    </label>
                                    <input 
                                        type="number" className="form-input" 
                                        value={formData.minOrderValue} onChange={e => setFormData({...formData, minOrderValue: e.target.value})}
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="form-label">Giới hạn số lần dùng</label>
                                <input 
                                    type="number" className="form-input" 
                                    value={formData.usageLimit} onChange={e => setFormData({...formData, usageLimit: e.target.value})}
                                    placeholder="Để trống nếu không giới hạn"
                                />
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                <div>
                                    <label className="form-label">Ngày bắt đầu</label>
                                    <input 
                                        type="datetime-local" className="form-input" 
                                        value={formData.validFrom} onChange={e => setFormData({...formData, validFrom: e.target.value})}
                                        onClick={e => { try { e.target.showPicker(); } catch(err) {} }}
                                        style={{ cursor: 'pointer' }}
                                    />
                                </div>
                                <div>
                                    <label className="form-label">Ngày hết hạn</label>
                                    <input 
                                        type="datetime-local" className="form-input" 
                                        value={formData.validUntil} onChange={e => setFormData({...formData, validUntil: e.target.value})}
                                        onClick={e => { try { e.target.showPicker(); } catch(err) {} }}
                                        style={{ cursor: 'pointer' }}
                                    />
                                </div>
                            </div>

                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.5rem' }}>
                                <input 
                                    type="checkbox" 
                                    id="isActive" 
                                    checked={formData.isActive} 
                                    onChange={e => setFormData({...formData, isActive: e.target.checked})}
                                    style={{ width: 18, height: 18, cursor: 'pointer' }}
                                />
                                <label htmlFor="isActive" style={{ fontSize: '0.875rem', fontWeight: 600, cursor: 'pointer' }}>Kích hoạt hoạt động</label>
                            </div>

                            <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                                <button 
                                    type="button" 
                                    onClick={() => setShowModal(false)} 
                                    style={{ flex: 1, height: '42px', borderRadius: '10px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: 'var(--text-secondary)', fontWeight: 600, cursor: 'pointer', transition: 'all 0.2s' }}
                                    onMouseOver={e => e.currentTarget.style.background = 'rgba(255,255,255,0.1)'}
                                    onMouseOut={e => e.currentTarget.style.background = 'rgba(255,255,255,0.05)'}
                                >
                                    Hủy
                                </button>
                                <button 
                                    type="submit" 
                                    style={{ flex: 1, height: '42px', borderRadius: '10px', background: 'linear-gradient(135deg, var(--accent), var(--accent-purple))', border: 'none', color: '#fff', fontWeight: 700, cursor: 'pointer', transition: 'all 0.2s', boxShadow: '0 4px 15px rgba(0, 242, 255, 0.2)' }}
                                    onMouseOver={e => e.currentTarget.style.transform = 'scale(1.02)'}
                                    onMouseOut={e => e.currentTarget.style.transform = 'scale(1)'}
                                >
                                    Lưu Voucher
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Vouchers;
