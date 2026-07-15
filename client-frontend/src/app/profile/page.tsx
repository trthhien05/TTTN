'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  getMe, 
  updateProfile, 
  changePassword, 
  getAddresses, 
  addAddress, 
  updateAddress, 
  deleteAddress, 
  setDefaultAddress, 
  getUserOrders,
  Address 
} from '@/lib/api';
import { 
  User as UserIcon, Mail, Shield, Calendar, MapPin, Edit2, 
  Lock, Key, Plus, Trash2, CheckCircle2, ChevronRight, 
  ShoppingBag, Loader2, Info, Check, Phone, Eye, EyeOff, Star, ArrowLeft
} from 'lucide-react';
import { Navbar } from "@/components/Navbar"
import { Footer } from "@/components/Footer"
import { useTranslation } from "@/lib/i18n/useTranslation"
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';

export default function ProfilePage() {
    const { t, langCode } = useTranslation();
    const router = useRouter();
    const [profile, setProfile] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<'profile' | 'addresses' | 'orders'>('profile');

    // Stats
    const [orders, setOrders] = useState<any[]>([]);
    const [ordersLoading, setOrdersLoading] = useState(false);

    // Address Book States
    const [addresses, setAddresses] = useState<Address[]>([]);
    const [addressesLoading, setAddressesLoading] = useState(false);
    const [isAddressModalOpen, setIsAddressModalOpen] = useState(false);
    const [editingAddress, setEditingAddress] = useState<Address | null>(null);
    
    // Address Form
    const [addressForm, setAddressForm] = useState({
        fullName: '',
        phoneNumber: '',
        addressLine: '',
        city: '',
        district: '',
        ward: '',
        isDefault: false
    });
    const [addressError, setAddressError] = useState('');
    const [addressSubmitting, setAddressSubmitting] = useState(false);

    // Profile Edit States
    const [editForm, setEditForm] = useState({
        firstName: '',
        lastName: '',
        phoneNumber: '',
        email: ''
    });
    const [profileSuccess, setProfileSuccess] = useState('');
    const [profileError, setProfileError] = useState('');
    const [profileUpdating, setProfileUpdating] = useState(false);

    // Password States
    const [passwordForm, setPasswordForm] = useState({
        password: '',
        confirmPassword: ''
    });
    const [showPassword, setShowPassword] = useState(false);
    const [passwordSuccess, setPasswordSuccess] = useState('');
    const [passwordError, setPasswordError] = useState('');
    const [passwordUpdating, setPasswordUpdating] = useState(false);

    const formatCurrency = (value: number) => {
        return new Intl.NumberFormat(langCode === 'EN' ? 'en-US' : 'vi-VN', { style: 'currency', currency: 'VND' }).format(value || 0);
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case "COMPLETED": return "text-green-600 bg-green-500/10 border-green-500/20"
            case "PROCESSING": return "text-blue-600 bg-blue-500/10 border-blue-500/20"
            case "CANCELLED": return "text-red-600 bg-red-500/10 border-red-500/20"
            default: return "text-yellow-600 bg-yellow-500/10 border-yellow-500/20"
        }
    }

    const loadProfileData = async () => {
        try {
            const data = await getMe();
            if (!data) {
                router.push('/');
                return;
            }
            setProfile(data);
            setEditForm({
                firstName: data.firstName || '',
                lastName: data.lastName || '',
                phoneNumber: data.phoneNumber || '',
                email: data.email || ''
            });

            // Fetch Addresses & Orders
            fetchAddresses(data.id);
            fetchOrders(data.id);
        } catch (error) {
            console.error('Failed to fetch profile:', error);
            router.push('/');
        } finally {
            setLoading(false);
        }
    };

    const fetchAddresses = async (userId: number) => {
        setAddressesLoading(true);
        try {
            const data = await getAddresses(userId);
            // Sort to display default address first
            const sorted = [...data].sort((a, b) => (b.isDefault ? 1 : 0) - (a.isDefault ? 1 : 0));
            setAddresses(sorted);
        } catch (error) {
            console.error('Failed to fetch addresses:', error);
        } finally {
            setAddressesLoading(false);
        }
    };

    const fetchOrders = async (userId: number) => {
        setOrdersLoading(true);
        try {
            const response = await getUserOrders(userId, 0, 20);
            setOrders(response.content || []);
        } catch (error) {
            console.error('Failed to fetch orders:', error);
        } finally {
            setOrdersLoading(false);
        }
    };

    useEffect(() => {
        loadProfileData();
    }, []);

    // Handle profile update
    const handleProfileUpdate = async (e: React.FormEvent) => {
        e.preventDefault();
        setProfileError('');
        setProfileSuccess('');
        setProfileUpdating(true);
        try {
            await updateProfile(profile.id, {
                firstName: editForm.firstName,
                lastName: editForm.lastName,
                phoneNumber: editForm.phoneNumber,
                email: editForm.email
            });
            setProfileSuccess(langCode === 'EN' ? 'Profile updated successfully!' : 'Cập nhật hồ sơ thành công!');
            // Refresh local profile state
            setProfile((prev: any) => ({
                ...prev,
                firstName: editForm.firstName,
                lastName: editForm.lastName,
                phoneNumber: editForm.phoneNumber,
                email: editForm.email
            }));
        } catch (error: any) {
            setProfileError(error.message || (langCode === 'EN' ? 'Failed to update profile.' : 'Cập nhật thất bại.'));
        } finally {
            setProfileUpdating(false);
        }
    };

    // Handle password change
    const handlePasswordChange = async (e: React.FormEvent) => {
        e.preventDefault();
        setPasswordError('');
        setPasswordSuccess('');

        if (passwordForm.password.length < 6) {
            setPasswordError(langCode === 'EN' ? 'Password must be at least 6 characters.' : 'Mật khẩu phải chứa ít nhất 6 ký tự.');
            return;
        }

        if (passwordForm.password !== passwordForm.confirmPassword) {
            setPasswordError(langCode === 'EN' ? 'Passwords do not match.' : 'Mật khẩu xác nhận không trùng khớp.');
            return;
        }

        setPasswordUpdating(true);
        try {
            await changePassword(profile.id, { password: passwordForm.password });
            setPasswordSuccess(langCode === 'EN' ? 'Password updated successfully!' : 'Thay đổi mật khẩu thành công!');
            setPasswordForm({ password: '', confirmPassword: '' });
        } catch (error: any) {
            setPasswordError(error.message || (langCode === 'EN' ? 'Failed to update password.' : 'Cập nhật mật khẩu thất bại.'));
        } finally {
            setPasswordUpdating(false);
        }
    };

    // Handle address modals / actions
    const openAddAddress = () => {
        setEditingAddress(null);
        setAddressForm({
            fullName: '',
            phoneNumber: '',
            addressLine: '',
            city: '',
            district: '',
            ward: '',
            isDefault: addresses.length === 0 // Default if first address
        });
        setAddressError('');
        setIsAddressModalOpen(true);
    };

    const openEditAddress = (address: Address) => {
        setEditingAddress(address);
        setAddressForm({
            fullName: address.fullName,
            phoneNumber: address.phoneNumber,
            addressLine: address.addressLine,
            city: address.city,
            district: address.district,
            ward: address.ward,
            isDefault: address.isDefault
        });
        setAddressError('');
        setIsAddressModalOpen(true);
    };

    const handleAddressSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setAddressError('');
        setAddressSubmitting(true);
        try {
            if (editingAddress?.id) {
                await updateAddress(profile.id, editingAddress.id, addressForm);
            } else {
                await addAddress(profile.id, addressForm);
            }
            setIsAddressModalOpen(false);
            fetchAddresses(profile.id);
        } catch (error: any) {
            setAddressError(langCode === 'EN' ? 'Failed to save address.' : 'Lưu địa chỉ thất bại.');
        } finally {
            setAddressSubmitting(false);
        }
    };

    const handleDeleteAddress = async (addressId: number) => {
        if (!confirm(langCode === 'EN' ? 'Are you sure you want to delete this address?' : 'Bạn có chắc chắn muốn xóa địa chỉ này?')) return;
        try {
            const ok = await deleteAddress(profile.id, addressId);
            if (ok) fetchAddresses(profile.id);
        } catch (error) {
            console.error('Failed to delete address:', error);
        }
    };

    const handleSetDefault = async (addressId: number) => {
        try {
            const ok = await setDefaultAddress(profile.id, addressId);
            if (ok) fetchAddresses(profile.id);
        } catch (error) {
            console.error('Failed to set default address:', error);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-[#f7f7f7]">
                <div className="flex flex-col items-center gap-3">
                    <Loader2 className="animate-spin text-[#548cfc]" size={40} />
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">
                        {langCode === 'EN' ? 'LOADING PROFILE...' : 'ĐANG TẢI HỒ SƠ...'}
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#f7f7f7] font-sans text-gray-900 pb-24">
            <Navbar />
            
            <main className="pt-24 lg:pt-32 pb-12 px-4 sm:px-6 lg:px-8">
                <div className="max-w-4xl mx-auto space-y-8">
                    
                    {/* Header Card */}
                    <div className="relative bg-white border border-neutral-200/60 rounded-2xl p-6 md:p-8 shadow-sm overflow-hidden">
                        {/* Decorative Background */}
                        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 bg-[#548cfc]/5 rounded-full blur-3xl wave-animation"></div>
                        
                        <div className="relative flex flex-col md:flex-row items-center gap-6">
                            <div className="relative group">
                                <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-[#548cfc] to-[#2d5dbb] p-1 flex items-center justify-center shadow-lg shadow-[#548cfc]/20">
                                    <div className="w-full h-full rounded-[14px] bg-white flex items-center justify-center text-4xl font-black text-[#548cfc] uppercase italic">
                                        {profile?.username?.charAt(0)}
                                    </div>
                                </div>
                            </div>

                            <div className="flex-1 text-center md:text-left">
                                <div className="flex flex-wrap items-center justify-center md:justify-start gap-2 mb-2">
                                    <span className="px-2.5 py-0.5 bg-[#548cfc]/10 text-[#548cfc] rounded-full text-[10px] font-black uppercase tracking-widest border border-[#548cfc]/20">
                                        {profile?.role || 'Customer'}
                                    </span>
                                    <span className="px-2.5 py-0.5 bg-emerald-500/10 text-emerald-600 rounded-full text-[10px] font-black uppercase tracking-widest border border-emerald-500/20">
                                        {langCode === 'EN' ? 'ACTIVE' : 'ĐANG HOẠT ĐỘNG'}
                                    </span>
                                </div>
                                <h1 className="text-2xl font-black uppercase tracking-tight text-gray-900 leading-none mb-1">
                                    {profile?.firstName} {profile?.lastName}
                                </h1>
                                <p className="text-gray-400 font-bold text-xs uppercase tracking-widest">@{profile?.username}</p>
                            </div>
                        </div>
                    </div>

                    {/* Stats Dashboard */}
                    <div className="grid grid-cols-3 bg-white border border-neutral-200/60 rounded-2xl shadow-sm overflow-hidden divide-x divide-gray-100">
                        <div className="p-5 text-center">
                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">
                                {langCode === 'EN' ? 'REWARD POINTS' : 'DIỂM THƯỞNG'}
                            </p>
                            <div className="flex items-center justify-center gap-1 text-[#548cfc]">
                                <Star size={14} fill="currentColor" />
                                <span className="font-black italic text-sm">1,250</span>
                            </div>
                        </div>
                        <div className="p-5 text-center">
                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">
                                {langCode === 'EN' ? 'WALLET BALANCE' : 'SỐ ĐƯ VÍ'}
                            </p>
                            <div className="flex items-center justify-center gap-1 text-gray-950">
                                <span className="font-black italic text-sm">0đ</span>
                            </div>
                        </div>
                        <div className="p-5 text-center">
                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">
                                {langCode === 'EN' ? 'TOTAL ORDERS' : 'ĐƠN HÀNG'}
                            </p>
                            <div className="flex items-center justify-center gap-1 text-gray-950">
                                <span className="font-black italic text-sm">
                                    {orders.length < 10 ? `0${orders.length}` : orders.length}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Tabs system */}
                    <div className="flex border-b border-gray-200 gap-6 select-none overflow-x-auto no-scrollbar">
                        {[
                            { id: 'profile', label: langCode === 'EN' ? 'Profile & Security' : 'Hồ sơ & Bảo mật', icon: UserIcon },
                            { id: 'addresses', label: langCode === 'EN' ? 'Address Book' : 'Sổ địa chỉ', icon: MapPin },
                            { id: 'orders', label: langCode === 'EN' ? 'My Orders' : 'Lịch sử đơn hàng', icon: ShoppingBag }
                        ].map(tab => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id as any)}
                                className={`relative pb-3 text-xs font-bold uppercase tracking-widest flex items-center gap-2 transition-colors cursor-pointer shrink-0 ${
                                    activeTab === tab.id ? 'text-gray-900' : 'text-gray-400 hover:text-gray-600'
                                }`}
                            >
                                <tab.icon size={15} />
                                {tab.label}
                                {activeTab === tab.id && (
                                    <motion.div layoutId="profileTab" className="absolute bottom-[-1px] left-0 right-0 h-[2px] bg-[#548cfc]" />
                                )}
                            </button>
                        ))}
                    </div>

                    {/* Tab Panels */}
                    <div className="mt-4">
                        <AnimatePresence mode="wait">
                            {activeTab === 'profile' && (
                                <motion.div
                                    key="tab-profile"
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -10 }}
                                    transition={{ duration: 0.15 }}
                                    className="grid grid-cols-1 md:grid-cols-2 gap-6"
                                >
                                    {/* Edit Details */}
                                    <div className="bg-white border border-neutral-200/60 rounded-2xl p-6 md:p-8 shadow-sm flex flex-col justify-between">
                                        <div>
                                            <h2 className="text-sm font-black text-gray-900 uppercase tracking-widest mb-6 flex items-center gap-2">
                                                <Info size={16} className="text-[#548cfc]" />
                                                {langCode === 'EN' ? 'PERSONAL INFORMATION' : 'THÔNG TIN CÁ NHÂN'}
                                            </h2>
                                            
                                            {profileSuccess && (
                                                <div className="mb-4 p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-600 text-xs font-semibold flex items-center gap-2">
                                                    <Check size={16} />
                                                    {profileSuccess}
                                                </div>
                                            )}
                                            {profileError && (
                                                <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-xs font-semibold flex items-center gap-2">
                                                    <Info size={16} />
                                                    {profileError}
                                                </div>
                                            )}

                                            <form onSubmit={handleProfileUpdate} className="space-y-4">
                                                <div className="grid grid-cols-2 gap-4">
                                                    <div>
                                                        <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">{langCode === 'EN' ? 'First Name' : 'Tên'}</label>
                                                        <input required type="text" value={editForm.firstName} onChange={e => setEditForm(prev => ({ ...prev, firstName: e.target.value }))} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm focus:bg-white focus:ring-2 focus:ring-[#548cfc]/10 focus:border-[#548cfc] transition-all outline-none" />
                                                    </div>
                                                    <div>
                                                        <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">{langCode === 'EN' ? 'Last Name' : 'Họ'}</label>
                                                        <input required type="text" value={editForm.lastName} onChange={e => setEditForm(prev => ({ ...prev, lastName: e.target.value }))} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm focus:bg-white focus:ring-2 focus:ring-[#548cfc]/10 focus:border-[#548cfc] transition-all outline-none" />
                                                    </div>
                                                </div>
                                                <div>
                                                    <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">{langCode === 'EN' ? 'Email Address' : 'Địa chỉ Email'}</label>
                                                    <input required type="email" value={editForm.email} onChange={e => setEditForm(prev => ({ ...prev, email: e.target.value }))} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm focus:bg-white focus:ring-2 focus:ring-[#548cfc]/10 focus:border-[#548cfc] transition-all outline-none" />
                                                </div>
                                                <div>
                                                    <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">{langCode === 'EN' ? 'Phone Number' : 'Số điện thoại'}</label>
                                                    <input type="text" value={editForm.phoneNumber} onChange={e => setEditForm(prev => ({ ...prev, phoneNumber: e.target.value }))} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm focus:bg-white focus:ring-2 focus:ring-[#548cfc]/10 focus:border-[#548cfc] transition-all outline-none" />
                                                </div>
                                                <button type="submit" disabled={profileUpdating} className="w-full bg-black text-white hover:bg-neutral-800 font-bold uppercase tracking-widest text-xs py-3.5 rounded-xl transition-all active:scale-[0.99] flex items-center justify-center gap-2">
                                                    {profileUpdating && <Loader2 className="animate-spin" size={14} />}
                                                    {langCode === 'EN' ? 'SAVE DETAILS' : 'LƯU THAY ĐỔI'}
                                                </button>
                                            </form>
                                        </div>
                                    </div>

                                    {/* Change Password */}
                                    <div className="bg-white border border-neutral-200/60 rounded-2xl p-6 md:p-8 shadow-sm flex flex-col justify-between">
                                        <div>
                                            <h2 className="text-sm font-black text-gray-900 uppercase tracking-widest mb-6 flex items-center gap-2">
                                                <Lock size={16} className="text-[#548cfc]" />
                                                {langCode === 'EN' ? 'SECURITY & PASSWORD' : 'MẬT KHẨU & BẢO MẬT'}
                                            </h2>
                                            
                                            {passwordSuccess && (
                                                <div className="mb-4 p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-600 text-xs font-semibold flex items-center gap-2">
                                                    <Check size={16} />
                                                    {passwordSuccess}
                                                </div>
                                            )}
                                            {passwordError && (
                                                <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-xs font-semibold flex items-center gap-2">
                                                    <Info size={16} />
                                                    {passwordError}
                                                </div>
                                            )}

                                            <form onSubmit={handlePasswordChange} className="space-y-4">
                                                <div className="relative">
                                                    <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">{langCode === 'EN' ? 'New Password' : 'Mật khẩu mới'}</label>
                                                    <input required type={showPassword ? "text" : "password"} value={passwordForm.password} onChange={e => setPasswordForm(prev => ({ ...prev, password: e.target.value }))} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm focus:bg-white focus:ring-2 focus:ring-[#548cfc]/10 focus:border-[#548cfc] transition-all outline-none" />
                                                    <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 bottom-3 text-gray-400 hover:text-gray-600">
                                                        {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                                                    </button>
                                                </div>
                                                <div>
                                                    <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">{langCode === 'EN' ? 'Confirm New Password' : 'Xác nhận mật khẩu mới'}</label>
                                                    <input required type={showPassword ? "text" : "password"} value={passwordForm.confirmPassword} onChange={e => setPasswordForm(prev => ({ ...prev, confirmPassword: e.target.value }))} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm focus:bg-white focus:ring-2 focus:ring-[#548cfc]/10 focus:border-[#548cfc] transition-all outline-none" />
                                                </div>
                                                <button type="submit" disabled={passwordUpdating} className="w-full bg-black text-white hover:bg-neutral-800 font-bold uppercase tracking-widest text-xs py-3.5 rounded-xl transition-all active:scale-[0.99] flex items-center justify-center gap-2">
                                                    {passwordUpdating && <Loader2 className="animate-spin" size={14} />}
                                                    {langCode === 'EN' ? 'UPDATE PASSWORD' : 'ĐỔI MẬT KHẨU'}
                                                </button>
                                            </form>
                                        </div>
                                    </div>
                                </motion.div>
                            )}

                            {activeTab === 'addresses' && (
                                <motion.div
                                    key="tab-addresses"
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -10 }}
                                    transition={{ duration: 0.15 }}
                                    className="bg-white border border-neutral-200/60 rounded-2xl p-6 md:p-8 shadow-sm"
                                >
                                    <div className="flex justify-between items-center mb-6">
                                        <h2 className="text-sm font-black text-gray-900 uppercase tracking-widest flex items-center gap-2">
                                            <MapPin size={16} className="text-[#548cfc]" />
                                            {langCode === 'EN' ? 'SHIPPING ADDRESS BOOK' : 'DANH SÁCH ĐỊA CHỈ GIAO HÀNG'}
                                        </h2>
                                        <button onClick={openAddAddress} className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-[#548cfc] hover:text-[#2d5dbb] transition-colors cursor-pointer select-none">
                                            <Plus size={16} />
                                            {langCode === 'EN' ? 'ADD NEW' : 'THÊM MỚI'}
                                        </button>
                                    </div>

                                    {addressesLoading ? (
                                        <div className="py-12 flex justify-center">
                                            <Loader2 className="animate-spin text-[#548cfc]" size={30} />
                                        </div>
                                    ) : addresses.length === 0 ? (
                                        <div className="py-12 text-center text-gray-400 space-y-4">
                                            <p className="text-sm">{langCode === 'EN' ? 'No addresses saved.' : 'Bạn chưa lưu địa chỉ giao hàng nào.'}</p>
                                            <button onClick={openAddAddress} className="bg-black text-white hover:bg-neutral-800 text-xs font-bold uppercase tracking-widest px-5 py-3 rounded-xl transition-all">
                                                {langCode === 'EN' ? 'ADD FIRST ADDRESS' : 'THÊM ĐỊA CHỈ ĐẦU TIÊN'}
                                            </button>
                                        </div>
                                    ) : (
                                        <div className="space-y-4">
                                            {addresses.map(addr => (
                                                <div key={addr.id} className={`p-5 rounded-2xl border transition-all flex flex-col md:flex-row justify-between items-start md:items-center gap-4 ${
                                                    addr.isDefault ? 'border-[#548cfc] bg-[#548cfc]/5' : 'border-gray-150 hover:border-gray-300'
                                                }`}>
                                                    <div className="space-y-1.5">
                                                        <div className="flex items-center gap-2 flex-wrap">
                                                            <span className="font-bold text-sm text-gray-900">{addr.fullName}</span>
                                                            <span className="text-xs text-gray-400 font-medium">| {addr.phoneNumber}</span>
                                                            {addr.isDefault && (
                                                                <span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-600 rounded-full text-[9px] font-black uppercase tracking-wider border border-emerald-500/20">
                                                                    {langCode === 'EN' ? 'DEFAULT' : 'MẶC ĐỊNH'}
                                                                </span>
                                                            )}
                                                        </div>
                                                        <p className="text-xs text-gray-600 font-medium">
                                                            {addr.addressLine}, {addr.ward}, {addr.district}, {addr.city}
                                                        </p>
                                                    </div>

                                                    <div className="flex items-center gap-3 w-full md:w-auto shrink-0 justify-end">
                                                        {!addr.isDefault && (
                                                            <button onClick={() => handleSetDefault(addr.id!)} className="text-[10px] font-black uppercase tracking-widest text-gray-400 hover:text-gray-900 transition-colors cursor-pointer">
                                                                {langCode === 'EN' ? 'SET DEFAULT' : 'ĐẶT MẶC ĐỊNH'}
                                                            </button>
                                                        )}
                                                        <button onClick={() => openEditAddress(addr)} className="p-2 text-gray-400 hover:text-[#548cfc] hover:bg-gray-50 rounded-xl transition-all cursor-pointer">
                                                            <Edit2 size={16} />
                                                        </button>
                                                        <button onClick={() => handleDeleteAddress(addr.id!)} className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all cursor-pointer">
                                                            <Trash2 size={16} />
                                                        </button>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </motion.div>
                            )}

                            {activeTab === 'orders' && (
                                <motion.div
                                    key="tab-orders"
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -10 }}
                                    transition={{ duration: 0.15 }}
                                    className="bg-white border border-neutral-200/60 rounded-2xl p-6 md:p-8 shadow-sm"
                                >
                                    <h2 className="text-sm font-black text-gray-900 uppercase tracking-widest mb-6 flex items-center gap-2">
                                        <ShoppingBag size={16} className="text-[#548cfc]" />
                                        {langCode === 'EN' ? 'RECENT ORDERS' : 'LỊCH SỬ ĐƠN HÀNG GẦN ĐÂY'}
                                    </h2>

                                    {ordersLoading ? (
                                        <div className="py-12 flex justify-center">
                                            <Loader2 className="animate-spin text-[#548cfc]" size={30} />
                                        </div>
                                    ) : orders.length === 0 ? (
                                        <div className="py-12 text-center text-gray-400 space-y-4">
                                            <p className="text-sm">{langCode === 'EN' ? 'You have not placed any orders yet.' : 'Bạn chưa có đơn hàng nào.'}</p>
                                            <Link href="/collections/shop-all" className="inline-block bg-black text-white hover:bg-neutral-800 text-xs font-bold uppercase tracking-widest px-6 py-3 rounded-xl transition-all">
                                                {langCode === 'EN' ? 'SHOP NOW' : 'MUA SẮM NGAY'}
                                            </Link>
                                        </div>
                                    ) : (
                                        <div className="divide-y divide-gray-100">
                                            {orders.map(order => (
                                                <div key={order.id} className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                                                    <div>
                                                        <div className="flex items-center gap-2 flex-wrap">
                                                            <span className="font-bold text-sm text-gray-900">#{order.id}</span>
                                                            <span className={`px-2 py-0.5 text-[9px] font-black uppercase tracking-wider border rounded-full ${getStatusColor(order.status)}`}>
                                                                {order.status}
                                                            </span>
                                                        </div>
                                                        <p className="text-[10px] text-gray-400 font-bold uppercase mt-1">
                                                            {new Date(order.createdAt).toLocaleDateString()} • {order.items?.length || 0} {langCode === 'EN' ? 'Items' : 'Món'}
                                                        </p>
                                                    </div>

                                                    <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-end">
                                                        <span className="font-black text-sm text-gray-900">{formatCurrency(order.totalPrice)}</span>
                                                        <Link href={`/profile/orders/${order.id}`} className="p-2 text-gray-400 hover:text-gray-900 hover:bg-gray-50 rounded-xl transition-all flex items-center gap-1 text-xs font-bold uppercase tracking-widest cursor-pointer">
                                                            {langCode === 'EN' ? 'DETAILS' : 'CHI TIẾT'}
                                                            <ChevronRight size={14} />
                                                        </Link>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>

                    {/* Return Link */}
                    <div className="text-center pt-4">
                        <Link href="/" className="inline-flex items-center gap-2 text-xs font-black uppercase tracking-widest text-gray-400 hover:text-gray-900 transition-colors">
                            <ArrowLeft size={14} />
                            {langCode === 'EN' ? 'Back to Home' : 'Quay lại Trang chủ'}
                        </Link>
                    </div>

                </div>
            </main>

            {/* Address Modal */}
            <AnimatePresence>
                {isAddressModalOpen && (
                    <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="bg-white border border-neutral-200/60 rounded-2xl w-full max-w-lg p-6 md:p-8 shadow-2xl relative"
                        >
                            <div className="flex justify-between items-center mb-6">
                                <h3 className="text-base font-black text-gray-900 uppercase tracking-widest">
                                    {editingAddress ? (langCode === 'EN' ? 'EDIT ADDRESS' : 'CẬP NHẬT ĐỊA CHỈ') : (langCode === 'EN' ? 'ADD NEW ADDRESS' : 'THÊM ĐỊA CHỈ MỚI')}
                                </h3>
                                <button onClick={() => setIsAddressModalOpen(false)} className="p-1 text-gray-400 hover:text-gray-600 transition-colors cursor-pointer">
                                    <Plus className="rotate-45" size={24} />
                                </button>
                            </div>

                            {addressError && (
                                <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-xs font-semibold flex items-center gap-2">
                                    <Info size={16} />
                                    {addressError}
                                </div>
                            )}

                            <form onSubmit={handleAddressSubmit} className="space-y-4">
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">{langCode === 'EN' ? 'Full Name' : 'Họ và tên'}</label>
                                        <input required type="text" value={addressForm.fullName} onChange={e => setAddressForm(prev => ({ ...prev, fullName: e.target.value }))} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm focus:bg-white focus:ring-2 focus:ring-[#548cfc]/10 focus:border-[#548cfc] transition-all outline-none" placeholder="e.g. John Doe" />
                                    </div>
                                    <div>
                                        <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">{langCode === 'EN' ? 'Phone Number' : 'Số điện thoại'}</label>
                                        <input required type="text" value={addressForm.phoneNumber} onChange={e => setAddressForm(prev => ({ ...prev, phoneNumber: e.target.value }))} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm focus:bg-white focus:ring-2 focus:ring-[#548cfc]/10 focus:border-[#548cfc] transition-all outline-none" placeholder="e.g. 0987654321" />
                                    </div>
                                </div>

                                <div className="grid grid-cols-3 gap-4">
                                    <div>
                                        <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">{langCode === 'EN' ? 'City' : 'Tỉnh/Thành'}</label>
                                        <input required type="text" value={addressForm.city} onChange={e => setAddressForm(prev => ({ ...prev, city: e.target.value }))} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm focus:bg-white focus:ring-2 focus:ring-[#548cfc]/10 focus:border-[#548cfc] transition-all outline-none" placeholder="Hà Nội" />
                                    </div>
                                    <div>
                                        <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">{langCode === 'EN' ? 'District' : 'Quận/Huyện'}</label>
                                        <input required type="text" value={addressForm.district} onChange={e => setAddressForm(prev => ({ ...prev, district: e.target.value }))} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm focus:bg-white focus:ring-2 focus:ring-[#548cfc]/10 focus:border-[#548cfc] transition-all outline-none" placeholder="Cầu Giấy" />
                                    </div>
                                    <div>
                                        <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">{langCode === 'EN' ? 'Ward' : 'Phường/Xã'}</label>
                                        <input required type="text" value={addressForm.ward} onChange={e => setAddressForm(prev => ({ ...prev, ward: e.target.value }))} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm focus:bg-white focus:ring-2 focus:ring-[#548cfc]/10 focus:border-[#548cfc] transition-all outline-none" placeholder="Dịch Vọng" />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">{langCode === 'EN' ? 'Address Details' : 'Số nhà, tên đường...'}</label>
                                    <input required type="text" value={addressForm.addressLine} onChange={e => setAddressForm(prev => ({ ...prev, addressLine: e.target.value }))} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm focus:bg-white focus:ring-2 focus:ring-[#548cfc]/10 focus:border-[#548cfc] transition-all outline-none" placeholder="e.g. 123 Đường Cầu Giấy" />
                                </div>

                                <div className="flex items-center gap-2 pt-2">
                                    <input type="checkbox" id="default-checkbox" checked={addressForm.isDefault} disabled={editingAddress?.isDefault} onChange={e => setAddressForm(prev => ({ ...prev, isDefault: e.target.checked }))} className="w-4 h-4 text-[#548cfc] rounded border-gray-300 focus:ring-[#548cfc]" />
                                    <label htmlFor="default-checkbox" className="text-xs font-bold text-gray-500 uppercase tracking-widest select-none cursor-pointer">
                                        {langCode === 'EN' ? 'SET AS DEFAULT ADDRESS' : 'ĐẶT LÀM ĐỊA CHỈ MẶC ĐỊNH'}
                                    </label>
                                </div>

                                <div className="flex items-center gap-3 pt-4">
                                    <button type="button" onClick={() => setIsAddressModalOpen(false)} className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold uppercase tracking-widest text-xs py-3.5 rounded-xl transition-all cursor-pointer">
                                        {langCode === 'EN' ? 'CANCEL' : 'HỦY'}
                                    </button>
                                    <button type="submit" disabled={addressSubmitting} className="flex-1 bg-black text-white hover:bg-neutral-800 font-bold uppercase tracking-widest text-xs py-3.5 rounded-xl transition-all active:scale-[0.99] flex items-center justify-center gap-2 cursor-pointer">
                                        {addressSubmitting && <Loader2 className="animate-spin" size={14} />}
                                        {langCode === 'EN' ? 'SAVE ADDRESS' : 'LƯU ĐỊA CHỈ'}
                                    </button>
                                </div>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            <Footer />
        </div>
    );
}
