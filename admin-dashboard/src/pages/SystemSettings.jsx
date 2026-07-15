import React, { useState, useEffect } from 'react';
import { Save, Loader2 as Spinner, Globe, Link as LinkIcon, DollarSign, Mail, Upload, Image as ImageIcon } from 'lucide-react';
import api from '../utils/api';
import useSettingsStore from '../store/settingsStore';

const LANGUAGES = [
  { code: 'VI', label: 'Tiếng Việt' },
  { code: 'EN', label: 'English' }
];

const CURRENCIES = [
  { code: 'USD', label: '🇺🇸 United States (USD $)' },
  { code: 'VND', label: '🇻🇳 Vietnam (VND ₫)' }
];

const SystemSettings = () => {
  const { t } = useSettingsStore();
  const [settings, setSettings] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const fileInputRef = React.useRef(null);

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      setLoading(true);
      const response = await api.get('/api/accounts/system-settings');
      setSettings(response.data);
    } catch (error) {
      console.error('Error fetching settings:', error);
      setMessage({ type: 'error', text: t('system_settings.error.load') });
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      setMessage({ type: '', text: '' });
      await api.put('/api/accounts/system-settings', settings);
      setMessage({ type: 'success', text: t('system_settings.success.save') });
      
      setTimeout(() => setMessage({ type: '', text: '' }), 3000);
    } catch (error) {
      console.error('Error saving settings:', error);
      setMessage({ type: 'error', text: t('system_settings.error.save') });
    } finally {
      setSaving(false);
    }
  };

  const handleChange = (key, value) => {
    setSettings(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const handleArrayChange = (key, value) => {
    setSettings(prev => {
      const currentVal = prev[key] || '';
      const arr = currentVal ? currentVal.split(',') : [];
      if (arr.includes(value)) {
        return { ...prev, [key]: arr.filter(i => i !== value).join(',') };
      } else {
        return { ...prev, [key]: [...arr, value].join(',') };
      }
    });
  };
  const handleUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    try {
      setUploading(true);
      const fd = new FormData();
      fd.append('file', file);
      
      const response = await api.post('/api/catalog/admin/products/upload-image', fd, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      
      handleChange('site.logo_image', response.data);
      setMessage({ type: 'success', text: t('system_settings.success.upload') });
      setTimeout(() => setMessage({ type: '', text: '' }), 3000);
    } catch (error) {
      console.error('Error uploading image:', error);
      setMessage({ type: 'error', text: t('system_settings.error.upload') });
    } finally {
      setUploading(false);
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh' }}>
        <Spinner className="animate-spin" size={32} style={{ color: 'var(--accent)' }} />
      </div>
    );
  }

  return (
    <div className="animate-fade-in" style={{ paddingBottom: '3rem' }}>
      
      {/* Header Section */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '2.5rem', gap: '2rem', flexWrap: 'wrap' }}>
        <div>
          <h1 style={{ 
            fontSize: '2.5rem', 
            fontWeight: 800, 
            marginBottom: '0.25rem', 
            letterSpacing: '-0.02em',
            fontFamily: 'var(--font-heading)'
          }}>
            <span style={{ color: 'var(--accent)' }}>System</span> Settings
          </h1>
          <div style={{ color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.95rem' }}>
            <div style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--accent)', boxShadow: '0 0 10px var(--accent)' }}></div>
            {t('system_settings.subtitle')}
          </div>
        </div>
        
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button 
            onClick={handleSave} 
            disabled={saving}
            className="btn" 
            style={{ 
              background: 'linear-gradient(135deg, var(--accent), var(--accent-purple))',
              color: 'white',
              display: 'flex', 
              alignItems: 'center', 
              gap: '0.5rem',
              boxShadow: '0 8px 20px rgba(0, 242, 255, 0.2)',
              border: 'none',
              opacity: saving ? 0.7 : 1,
              cursor: saving ? 'not-allowed' : 'pointer'
            }}
          >
            {saving ? <Spinner size={18} className="animate-spin" /> : <Save size={18} strokeWidth={2.5} />} 
            {saving ? t('system_settings.saving') : t('system_settings.save')}
          </button>
        </div>
      </div>

      {message.text && (
        <div className="glass-panel" style={{ 
          marginBottom: '2rem', 
          padding: '1rem 1.5rem', 
          background: message.type === 'success' ? 'rgba(0, 255, 128, 0.1)' : 'rgba(255, 50, 50, 0.1)',
          borderLeft: `4px solid ${message.type === 'success' ? '#00ff80' : '#ff3232'}`,
          color: 'white',
          display: 'flex',
          alignItems: 'center'
        }}>
          {message.text}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '2rem' }}>
        
        {/* Logo & Branding Card */}
        <div className="glass-panel" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <h3 style={{ 
            color: 'white', 
            fontSize: '1.25rem', 
            fontWeight: 700, 
            display: 'flex', 
            alignItems: 'center', 
            gap: '0.75rem',
            borderBottom: '1px solid rgba(255,255,255,0.05)',
            paddingBottom: '1rem',
            margin: 0
          }}>
            <Globe size={20} style={{ color: 'var(--accent)' }} /> {t('system_settings.section.branding')}
          </h3>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div>
              <label style={{ display: 'block', color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '0.5rem', fontWeight: 500 }}>
                {t('system_settings.site_name')}
              </label>
              <input
                type="text"
                value={settings['site.name'] || ''}
                onChange={(e) => handleChange('site.name', e.target.value)}
                className="glass-input"
                style={{ width: '100%', padding: '0.75rem 1rem', borderRadius: '0.5rem' }}
                placeholder="KYUBEE"
              />
            </div>

            <div>
              <label style={{ display: 'block', color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '0.5rem', fontWeight: 500 }}>
                {t('system_settings.site_logo')}
              </label>
              <div 
                onClick={() => fileInputRef.current?.click()}
                style={{ 
                  width: '100%', 
                  height: '120px', 
                  border: '2px dashed rgba(255,255,255,0.1)', 
                  borderRadius: '0.75rem', 
                  display: 'flex', 
                  flexDirection: 'column', 
                  alignItems: 'center', 
                  justifyContent: 'center',
                  gap: '0.5rem',
                  cursor: 'pointer',
                  background: 'rgba(255,255,255,0.01)',
                  transition: 'all 0.2s',
                  position: 'relative',
                  overflow: 'hidden'
                }}
                onMouseOver={(e) => e.currentTarget.style.borderColor = 'var(--accent)'}
                onMouseOut={(e) => e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)'}
              >
                {uploading ? (
                  <Spinner className="animate-spin" size={24} style={{ color: 'var(--accent)' }} />
                ) : settings['site.logo_image'] ? (
                  <>
                    <img src={settings['site.logo_image']} alt="Logo Preview" style={{ maxHeight: '80%', maxWidth: '80%', objectFit: 'contain' }} />
                    <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 0, transition: 'opacity 0.2s' }} onMouseOver={(e) => e.currentTarget.style.opacity = 1} onMouseOut={(e) => e.currentTarget.style.opacity = 0}>
                      <span style={{ fontSize: '0.7rem', fontWeight: 700, color: 'white' }}>{t('system_settings.change_image')}</span>
                    </div>
                  </>
                ) : (
                  <>
                    <Upload size={24} style={{ color: 'var(--text-secondary)' }} />
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 600 }}>{t('system_settings.upload_image')}</span>
                  </>
                )}
              </div>
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleUpload} 
                accept="image/*" 
                style={{ display: 'none' }} 
              />
              {settings['site.logo_image'] && (
                <p style={{ fontSize: '0.65rem', color: 'var(--text-secondary)', marginTop: '0.5rem', wordBreak: 'break-all' }}>
                   Link: {settings['site.logo_image']}
                </p>
              )}
            </div>

            <div>
              <label style={{ display: 'block', color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '0.5rem', fontWeight: 500 }}>
                {t('system_settings.footer_logo')}
              </label>
              <input
                type="text"
                value={settings['site.footer_massive_logo'] || ''}
                onChange={(e) => handleChange('site.footer_massive_logo', e.target.value)}
                className="glass-input"
                style={{ width: '100%', padding: '0.75rem 1rem', borderRadius: '0.5rem' }}
                placeholder="KYUBEE"
              />
            </div>
          </div>
        </div>
        
        {/* Social Links Card */}
        <div className="glass-panel" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <h3 style={{ 
            color: 'white', 
            fontSize: '1.25rem', 
            fontWeight: 700, 
            display: 'flex', 
            alignItems: 'center', 
            gap: '0.75rem',
            borderBottom: '1px solid rgba(255,255,255,0.05)',
            paddingBottom: '1rem',
            margin: 0
          }}>
            <LinkIcon size={20} style={{ color: 'var(--accent)' }} /> {t('system_settings.section.social')}
          </h3>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {['facebook', 'instagram', 'youtube', 'tiktok', 'twitter', 'discord'].map((platform) => (
              <div key={platform}>
                <label style={{ display: 'block', color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '0.5rem', textTransform: 'capitalize', fontWeight: 500 }}>
                  {platform}
                </label>
                <input
                  type="text"
                  value={settings[`social.${platform}`] || ''}
                  onChange={(e) => handleChange(`social.${platform}`, e.target.value)}
                  className="glass-input"
                  style={{ width: '100%', padding: '0.75rem 1rem', borderRadius: '0.5rem' }}
                  placeholder={`https://${platform}.com/...`}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Global Store Config Card */}
        <div className="glass-panel" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.5rem', height: 'fit-content' }}>
          <h3 style={{ 
            color: 'white', 
            fontSize: '1.25rem', 
            fontWeight: 700, 
            display: 'flex', 
            alignItems: 'center', 
            gap: '0.75rem',
            borderBottom: '1px solid rgba(255,255,255,0.05)',
            paddingBottom: '1rem',
            margin: 0
          }}>
            <Globe size={20} style={{ color: 'var(--accent)' }} /> {t('system_settings.section.general')}
          </h3>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div>
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '0.5rem', fontWeight: 500 }}>
                <Mail size={14} /> {t('system_settings.support_email')}
              </label>
              <input
                type="email"
                value={settings['store.support_email'] || ''}
                onChange={(e) => handleChange('store.support_email', e.target.value)}
                className="glass-input"
                style={{ width: '100%', padding: '0.75rem 1rem', borderRadius: '0.5rem' }}
                placeholder="support@kyubee.vn"
              />
            </div>
            
            {/* Currency Selectors */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '0.5rem', fontWeight: 500 }}>
                  <DollarSign size={14} /> {t('system_settings.supported_currencies')}
                </label>
                <div className="glass-input" style={{ maxHeight: '180px', overflowY: 'auto', padding: '0.75rem', borderRadius: '0.5rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  {CURRENCIES.map(c => {
                    const isChecked = (settings['store.supported_currencies'] || '').split(',').includes(c.code);
                    return (
                      <label key={c.label} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'white', fontSize: '0.85rem', cursor: 'pointer' }}>
                        <input 
                          type="checkbox" 
                          checked={isChecked} 
                          onChange={() => handleArrayChange('store.supported_currencies', c.code)} 
                          style={{ accentColor: 'var(--accent)', cursor: 'pointer', width: '16px', height: '16px' }}
                        />
                        {c.label}
                      </label>
                    );
                  })}
                </div>
              </div>
              <div>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '0.5rem', fontWeight: 500 }}>
                  <DollarSign size={14} /> {t('system_settings.default_currency')}
                </label>
                <select
                  value={settings['store.default_currency'] || 'VND'}
                  onChange={(e) => handleChange('store.default_currency', e.target.value)}
                  className="glass-input"
                  style={{ width: '100%', padding: '0.75rem 1rem', borderRadius: '0.5rem', appearance: 'none' }}
                >
                  <option value="" disabled style={{ background: '#1a1a24' }}>{t('system_settings.select_placeholder')}</option>
                  {CURRENCIES.filter(c => (settings['store.supported_currencies'] || '').split(',').includes(c.code)).map(c => (
                    <option key={`def-${c.label}`} value={c.code} style={{ background: '#1a1a24' }}>{c.label}</option>
                  ))}
                </select>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.5rem', fontStyle: 'italic' }}>{t('system_settings.currency_hint')}</p>
              </div>
            </div>

            <hr style={{ borderColor: 'rgba(255,255,255,0.05)', margin: '0.5rem 0' }} />

            {/* Language Selectors */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '0.5rem', fontWeight: 500 }}>
                  <Globe size={14} /> {t('system_settings.supported_languages')}
                </label>
                <div className="glass-input" style={{ maxHeight: '180px', overflowY: 'auto', padding: '0.75rem', borderRadius: '0.5rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  {LANGUAGES.map(l => {
                    const isChecked = (settings['store.supported_languages'] || '').split(',').includes(l.code);
                    return (
                      <label key={l.code} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'white', fontSize: '0.85rem', cursor: 'pointer' }}>
                        <input 
                          type="checkbox" 
                          checked={isChecked} 
                          onChange={() => handleArrayChange('store.supported_languages', l.code)} 
                          style={{ accentColor: 'var(--accent)', cursor: 'pointer', width: '16px', height: '16px' }}
                        />
                        {l.label}
                      </label>
                    );
                  })}
                </div>
              </div>
              <div>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '0.5rem', fontWeight: 500 }}>
                  <Globe size={14} /> {t('system_settings.default_language')}
                </label>
                <select
                  value={settings['store.default_language'] || 'VI'}
                  onChange={(e) => handleChange('store.default_language', e.target.value)}
                  className="glass-input"
                  style={{ width: '100%', padding: '0.75rem 1rem', borderRadius: '0.5rem', appearance: 'none' }}
                >
                  <option value="" disabled style={{ background: '#1a1a24' }}>{t('system_settings.select_placeholder')}</option>
                  {LANGUAGES.filter(l => (settings['store.supported_languages'] || '').split(',').includes(l.code)).map(l => (
                    <option key={`def-${l.code}`} value={l.code} style={{ background: '#1a1a24' }}>{l.label}</option>
                  ))}
                </select>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.5rem', fontStyle: 'italic' }}>{t('system_settings.currency_hint')}</p>
              </div>
            </div>

          </div>
        </div>
        
      </div>
    </div>
  );
};

export default SystemSettings;
