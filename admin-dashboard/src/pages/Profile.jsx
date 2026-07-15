import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { 
  User, 
  Mail, 
  Phone, 
  Lock, 
  Camera, 
  Save, 
  Loader2, 
  CheckCircle, 
  AlertCircle,
  Key,
  Shield,
  Monitor,
  Activity,
  Globe,
  Settings,
  LogOut,
  ChevronRight
} from 'lucide-react';
import { createPortal } from 'react-dom';
import api from '../utils/api';
import useSettingsStore from '../store/settingsStore';


// Schemas are defined dynamically inside the component using useMemo to support language changes

const Profile = () => {
  const { t, settings } = useSettingsStore();
  const [loading, setLoading] = useState(true);

  const [profile, setProfile] = useState(null);
  const [avatarLoading, setAvatarLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  const profileSchema = React.useMemo(() => z.object({
    firstName: z.string().min(2, settings.language === 'Tiếng Việt' ? 'Họ tên đệm phải có ít nhất 2 ký tự' : 'First name must be at least 2 characters'),
    lastName: z.string().min(2, settings.language === 'Tiếng Việt' ? 'Tên phải có ít nhất 2 ký tự' : 'Last name must be at least 2 characters'),
    email: z.string().email(settings.language === 'Tiếng Việt' ? 'Địa chỉ email không hợp lệ' : 'Invalid email address'),
    phoneNumber: z.string().regex(/^0\d{9}$/, settings.language === 'Tiếng Việt' ? 'Số điện thoại phải gồm 10 chữ số và bắt đầu bằng số 0' : 'Phone number must be 10 digits and start with 0'),
  }), [settings.language]);

  const passwordSchema = React.useMemo(() => z.object({
    currentPassword: z.string().min(1, settings.language === 'Tiếng Việt' ? 'Vui lòng nhập mật khẩu hiện tại' : 'Current password is required'),
    newPassword: z.string().min(8, settings.language === 'Tiếng Việt' ? 'Mật khẩu mới phải có ít nhất 8 ký tự' : 'New password must be at least 8 characters'),
    confirmPassword: z.string().min(1, settings.language === 'Tiếng Việt' ? 'Vui lòng xác nhận mật khẩu mới' : 'Please confirm your new password'),
  }).refine((data) => data.newPassword === data.confirmPassword, {
    message: settings.language === 'Tiếng Việt' ? 'Mật khẩu xác nhận không khớp' : "Passwords don't match",
    path: ["confirmPassword"],
  }), [settings.language]);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting }
  } = useForm({
    resolver: zodResolver(profileSchema)
  });

  const {
    register: registerPass,
    handleSubmit: handleSubmitPass,
    reset: resetPass,
    formState: { errors: errorsPass, isSubmitting: isSubmittingPass }
  } = useForm({
    resolver: zodResolver(passwordSchema)
  });

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const { data } = await api.get('/api/accounts/api/admin/profile');
      setProfile(data);
      setIsTwoFactorEnabled(data.isTwoFactorEnabled || false);
      reset({
        firstName: data.firstName || '',
        lastName: data.lastName || '',
        email: data.email || '',
        phoneNumber: data.phoneNumber || '',
      });
      fetchExtraData();
    } catch (err) {
      console.error('Failed to fetch profile', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchExtraData = async () => {
    try {
      const [activitiesRes, sessionsRes] = await Promise.all([
        api.get('/api/accounts/api/admin/activities'),
        api.get('/api/accounts/api/admin/sessions')
      ]);
      setRecentActivities(activitiesRes.data || []);
      setActiveSessions(sessionsRes.data || []);
    } catch (err) {
      console.error('Failed to fetch extra data', err);
    }
  };

  const handleToggle2FA = async () => {
    try {
      const { data } = await api.post('/api/accounts/api/admin/2fa/toggle');
      setIsTwoFactorEnabled(data.enabled);
      setMessage({ type: 'success', text: `Đã ${data.enabled ? 'Bật' : 'Tắt'} xác thực 2FA thành công!` });
    } catch (err) {
      setMessage({ type: 'error', text: t('profile.error_2fa') });
    }
  };


  const parseUserAgent = (ua) => {
    if (!ua) return t('profile.device_unknown');
    if (ua.includes('Windows')) return t('profile.device_windows');
    if (ua.includes('iPhone')) return t('profile.device_iphone');
    if (ua.includes('Android')) return t('profile.device_android');
    if (ua.includes('Macintosh')) return t('profile.device_mac');
    return ua.split(' ')[0];
  };


  const formatTime = (timestamp) => {
    if (!timestamp) return '';
    const date = new Date(timestamp);
    const now = new Date();
    const diff = (now - date) / 1000; // seconds

    if (diff < 60) return t('profile.time_just_now');
    if (diff < 3600) return t('profile.time_minutes_ago', { n: Math.floor(diff / 60) });
    if (diff < 86400) return t('profile.time_hours_ago', { n: Math.floor(diff / 3600) });
    return date.toLocaleDateString(settings.language === 'Tiếng Việt' ? 'vi-VN' : 'en-US');
  };


  const onUpdateProfile = async (data) => {
    setMessage({ type: '', text: '' });
    try {
      await api.put('/api/accounts/api/admin/profile', data);
      setMessage({ type: 'success', text: t('profile.success_update') });
      setTimeout(() => setMessage({ type: '', text: '' }), 3000);
      fetchProfile();

    } catch (err) {
      const errorData = err.response?.data;
      const errorMessage = typeof errorData === 'object'
        ? (errorData.message || errorData.error || t('profile.error_update'))
        : (errorData || t('profile.error_update'));
      setMessage({ type: 'error', text: errorMessage });
    }
  };


  const onChangePassword = async (data) => {
    setMessage({ type: '', text: '' });
    try {
      await api.put('/api/accounts/api/admin/change-password', data);
      setMessage({ type: 'success', text: t('profile.success_password') });
      resetPass({ currentPassword: '', newPassword: '', confirmPassword: '' });

    } catch (err) {
      const errorData = err.response?.data;
      const errorMessage = typeof errorData === 'object'
        ? (errorData.message || errorData.error || t('profile.error_update'))
        : (errorData || t('profile.error_update'));
      setMessage({ type: 'error', text: errorMessage });
    }
  };


  const onAvatarChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);

    setAvatarLoading(true);
    try {
      const { data } = await api.post('/api/accounts/api/admin/upload-avatar', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setProfile(prev => ({ ...prev, avatarUrl: data.url }));
      setMessage({ type: 'success', text: t('profile.success_update') });
    } catch (err) {
      setMessage({ type: 'error', text: t('profile.error_update') });
    } finally {

      setAvatarLoading(false);
    }
  };

  // Real data states
  const [activeSessions, setActiveSessions] = useState([]);
  const [recentActivities, setRecentActivities] = useState([]);
  const [isTwoFactorEnabled, setIsTwoFactorEnabled] = useState(false);

  // Utility to format authority strings to readable labels
  const formatAuthority = (auth) => {
    if (auth === 'ROLE_ADMIN') return { label: t('profile.auth_full'), group: t('profile.auth_group_sys') };
    if (auth.startsWith('OP_')) {
      const parts = auth.split('_');
      const group = parts[1].charAt(0) + parts[1].slice(1).toLowerCase();
      const action = parts[2] === 'W' ? t('profile.auth_action_manage') : t('profile.auth_action_view');
      return { label: `${group} ${action}`, group: parts[1] };
    }
    return { label: auth, group: t('profile.auth_group_other') };
  };


  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh' }}>
        <Loader2 className="animate-spin" size={48} color="var(--accent)" />
      </div>
    );
  }

  return (
    <div className="animate-fade-in" style={{ paddingBottom: '3rem' }}>
      <div style={{ marginBottom: '2.5rem' }}>
        <h1 style={{ 
          fontSize: '2.5rem', 
          fontWeight: 800, 
          marginBottom: '0.25rem', 
          letterSpacing: '-0.02em',
          fontFamily: 'var(--font-heading)'
        }}>
          <span style={{ color: 'var(--accent)' }}>{t('profile.title').split(' ')[0]}</span> {t('profile.title').split(' ').slice(1).join(' ')}
        </h1>
        <div style={{ color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.95rem' }}>
          <div style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--accent)', boxShadow: '0 0 10px var(--accent)' }}></div>
          {t('profile.subtitle')}: {profile?.role || 'Quản trị viên'}
        </div>
      </div>


      {message.text && (
        <div style={{ 
          padding: '1rem', 
          borderRadius: '0.75rem', 
          marginBottom: '2rem',
          display: 'flex',
          alignItems: 'center',
          gap: '0.75rem',
          background: message.type === 'success' ? 'rgba(34, 197, 94, 0.1)' : 'rgba(239, 68, 68, 0.1)',
          border: `1px solid ${message.type === 'success' ? 'rgba(34, 197, 94, 0.2)' : 'rgba(239, 68, 68, 0.2)'}`,
          color: message.type === 'success' ? 'var(--success)' : 'var(--danger)'
        }}>
          {message.type === 'success' ? <CheckCircle size={20} /> : <AlertCircle size={20} />}
          {message.text}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '2rem', alignItems: 'start' }}>
        
        {/* LEFT COLUMN: Main Profile Info */}
        <div style={{ gridColumn: 'span 1', display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          <div className="glass-panel" style={{ padding: '2.5rem', border: '1px solid var(--glass-border)', position: 'relative', overflow: 'hidden' }}>
            <div style={{ position: 'absolute', top: 0, right: 0, width: '150px', height: '150px', background: 'radial-gradient(circle, rgba(0, 242, 255, 0.05) 0%, transparent 70%)', zIndex: 0 }}></div>
            
            <div style={{ textAlign: 'center', marginBottom: '3rem', position: 'relative', zIndex: 1 }}>
              <div style={{ position: 'relative', display: 'inline-block' }}>
                <div style={{ position: 'absolute', inset: '-12px', border: '1px solid rgba(0, 242, 255, 0.1)', borderRadius: '50%', animation: 'spin 10s linear infinite' }}></div>
                <div style={{ position: 'absolute', inset: '-6px', border: '2px solid rgba(0, 242, 255, 0.2)', borderRadius: '50%', borderTopColor: 'transparent', animation: 'spin 4s linear infinite reverse' }}></div>
                
                <div style={{ 
                  width: '140px', 
                  height: '140px', 
                  borderRadius: '50%', 
                  overflow: 'hidden',
                  border: '3px solid var(--accent)',
                  padding: '4px',
                  background: 'rgba(10, 14, 23, 0.8)',
                  boxShadow: '0 0 25px rgba(0, 242, 255, 0.2)'
                }}>
                  <div style={{ width: '100%', height: '100%', borderRadius: '50%', overflow: 'hidden', background: 'rgba(255, 255, 255, 0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    {avatarLoading ? (
                      <Loader2 className="animate-spin" size={32} color="var(--accent)" />
                    ) : profile?.avatarUrl ? (
                      <img src={profile.avatarUrl} alt="Avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    ) : (
                      <User size={56} color="var(--text-secondary)" />
                    )}
                  </div>
                </div>
                <label style={{ 
                  position: 'absolute', 
                  bottom: '8px', 
                  right: '8px', 
                  padding: '0.625rem', 
                  background: 'linear-gradient(135deg, var(--accent), var(--accent-purple))',
                  borderRadius: '50%', 
                  cursor: 'pointer',
                  boxShadow: '0 8px 16px rgba(0, 242, 255, 0.3)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  border: '2px solid rgba(255, 255, 255, 0.2)',
                  transition: 'var(--transition)'
                }}>
                  <Camera size={18} color="white" />
                  <input type="file" hidden accept="image/*" onChange={onAvatarChange} disabled={avatarLoading} />
                </label>
              </div>
              <h3 style={{ 
                marginTop: '1.75rem', 
                fontSize: '1.75rem', 
                fontWeight: 800, 
                fontFamily: 'var(--font-heading)'
              }}>{profile?.username}</h3>
              <div style={{ 
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.5rem',
                padding: '0.375rem 1rem', 
                background: 'rgba(0, 242, 255, 0.05)', 
                color: 'var(--accent)', 
                borderRadius: '99px', 
                fontSize: '0.8125rem',
                fontWeight: '700',
                marginTop: '0.75rem',
                border: '1px solid rgba(0, 242, 255, 0.15)'
              }}>
                <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--accent)', boxShadow: '0 0 10px var(--accent)' }}></div>
                {profile?.role}
              </div>
            </div>

            <form onSubmit={handleSubmit(onUpdateProfile)} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="input-group">
                  <label className="label" style={{ fontSize: '0.7rem' }}>{t('profile.first_name')}</label>
                  <input {...register('firstName')} className="glass-input" />
                  {errors.firstName && <span style={{ color: 'var(--danger)', fontSize: '0.7rem', marginTop: '0.25rem', display: 'block' }}>{errors.firstName.message}</span>}
                </div>
                <div className="input-group">
                  <label className="label" style={{ fontSize: '0.7rem' }}>{t('profile.last_name')}</label>
                  <input {...register('lastName')} className="glass-input" />
                  {errors.lastName && <span style={{ color: 'var(--danger)', fontSize: '0.7rem', marginTop: '0.25rem', display: 'block' }}>{errors.lastName.message}</span>}
                </div>
              </div>
              <div className="input-group">
                <label className="label" style={{ fontSize: '0.7rem' }}>Email</label>
                <div style={{ position: 'relative' }}>
                  <Mail size={14} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', opacity: 0.4 }} />
                  <input {...register('email')} className="glass-input" style={{ paddingLeft: '2.5rem' }} />
                </div>
                {errors.email && <span style={{ color: 'var(--danger)', fontSize: '0.7rem', marginTop: '0.25rem', display: 'block' }}>{errors.email.message}</span>}
              </div>
              <div className="input-group">
                <label className="label" style={{ fontSize: '0.7rem' }}>{t('profile.phone')}</label>
                <div style={{ position: 'relative' }}>
                  <Phone size={14} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', opacity: 0.4 }} />
                  <input {...register('phoneNumber')} className="glass-input" style={{ paddingLeft: '2.5rem' }} />
                </div>
                {errors.phoneNumber && <span style={{ color: 'var(--danger)', fontSize: '0.7rem', marginTop: '0.25rem', display: 'block' }}>{errors.phoneNumber.message}</span>}
              </div>
              <button type="submit" className="btn btn-primary" style={{ marginTop: '1rem' }} disabled={isSubmitting}>
                {t('profile.update_btn')}
              </button>
            </form>
          </div>

          {/* Authorization Section */}
          <div className="glass-panel" style={{ padding: '2rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
              <Shield size={20} color="var(--accent)" />
              <h3 style={{ fontSize: '1rem', fontWeight: 700 }}>{t('profile.system_auth')}</h3>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
              {profile?.permissions?.length > 0 ? profile.permissions.map((p, idx) => {
                const formatted = formatAuthority(p);
                return (
                  <div key={idx} style={{ 
                    padding: '0.5rem 0.875rem', 
                    background: 'rgba(255, 255, 255, 0.03)', 
                    border: '1px solid var(--glass-border)', 
                    borderRadius: '8px',
                    fontSize: '0.75rem',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem'
                  }}>
                    <div style={{ width: 4, height: 4, borderRadius: '50%', background: 'var(--accent)' }}></div>
                    <span style={{ color: 'var(--text-secondary)' }}>{formatted.group}:</span>
                    <span style={{ fontWeight: 600 }}>{formatted.label}</span>
                  </div>
                );
              }) : (
                <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Không có quyền hạn cụ thể nào được gán</p>
              )}
            </div>
          </div>
        </div>

        {/* MIDDLE COLUMN: Security & Sessions */}
        <div style={{ gridColumn: 'span 1', display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          <div className="glass-panel" style={{ padding: '2.5rem', border: '1px solid var(--glass-border)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', marginBottom: '2.5rem' }}>
              <div style={{ padding: '1rem', borderRadius: '16px', background: 'rgba(168, 85, 247, 0.1)', border: '1px solid rgba(168, 85, 247, 0.2)' }}>
                <Key size={28} color="var(--accent-purple)" />
              </div>
              <div>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 800 }}>{t('profile.security_mgmt')}</h3>
                <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>{t('profile.credentials_desc')}</p>
              </div>
            </div>


            <form onSubmit={handleSubmitPass(onChangePassword)} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <div>
                <label className="label" style={{ fontSize: '0.7rem' }}>{t('profile.current_pw')}</label>
                <input type="password" {...registerPass('currentPassword')} className="glass-input" />
                {errorsPass.currentPassword && <span style={{ color: 'var(--danger)', fontSize: '0.7rem', marginTop: '0.25rem', display: 'block' }}>{errorsPass.currentPassword.message}</span>}
              </div>
              <div>
                <label className="label" style={{ fontSize: '0.7rem' }}>{t('profile.new_pw')}</label>
                <input type="password" {...registerPass('newPassword')} className="glass-input" />
                {errorsPass.newPassword && <span style={{ color: 'var(--danger)', fontSize: '0.7rem', marginTop: '0.25rem', display: 'block' }}>{errorsPass.newPassword.message}</span>}
              </div>
              <div>
                <label className="label" style={{ fontSize: '0.7rem' }}>{t('profile.confirm_pw')}</label>
                <input type="password" {...registerPass('confirmPassword')} className="glass-input" />
                {errorsPass.confirmPassword && <span style={{ color: 'var(--danger)', fontSize: '0.7rem', marginTop: '0.25rem', display: 'block' }}>{errorsPass.confirmPassword.message}</span>}
              </div>
              <button type="submit" className="btn btn-secondary" style={{ width: '100%', marginTop: '1rem' }} disabled={isSubmittingPass}>
                {t('profile.change_pw_btn')}
              </button>
            </form>
          </div>
        </div>

        {/* RIGHT COLUMN: Activity Timeline */}
        <div style={{ gridColumn: 'span 1' }}>
          <div className="glass-panel" style={{ padding: '2rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '2rem' }}>
              <Activity size={20} color="var(--accent)" />
              <h3 style={{ fontSize: '1rem', fontWeight: 700 }}>{t('profile.timeline')}</h3>
            </div>

            <div style={{ position: 'relative', paddingLeft: '1.5rem' }}>
              {/* Timeline Line */}
              <div style={{ position: 'absolute', left: '3px', top: '0', bottom: '0', width: '2px', background: 'linear-gradient(to bottom, var(--accent), transparent)' }}></div>
              
              {recentActivities.length === 0 ? (
                <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>{t('common.no_results')}</p>
              ) : recentActivities.map((act, idx) => (

                <div key={act.id} style={{ position: 'relative', marginBottom: '2rem' }}>
                  {/* Timeline Dot */}
                  <div style={{ 
                    position: 'absolute', 
                    left: '-1.5rem', 
                    top: '4px', 
                    width: '8px', 
                    height: '8px', 
                    borderRadius: '50%', 
                    background: idx === 0 ? 'var(--accent)' : 'rgba(255,255,255,0.1)',
                    boxShadow: idx === 0 ? '0 0 10px var(--accent)' : 'none',
                    border: '2px solid var(--bg-dark)'
                  }}></div>
                  
                  <div style={{ fontSize: '0.875rem', fontWeight: 700, marginBottom: '0.25rem' }}>{act.action}</div>
                  <div style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>{act.message}</div>
                  <div style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.2)', marginTop: '0.5rem' }}>{formatTime(act.timestamp)}</div>
                </div>
              ))}
              
              <button style={{ width: '100%', padding: '0.75rem', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--glass-border)', borderRadius: '10px', fontSize: '0.75rem', color: 'var(--text-secondary)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                {t('profile.view_all_logs')} <ChevronRight size={14} />
              </button>

            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Profile;
