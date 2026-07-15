import React, { useState, useEffect } from 'react';
import { 
  Settings as SettingsIcon, 
  Moon, 
  Sun, 
  Bell, 
  Shield, 
  Database, 
  Globe, 
  Zap,
  CheckCircle2,
  AlertTriangle,
  Loader2
} from 'lucide-react';
import useSettingsStore from '../store/settingsStore';

const Settings = () => {
  const { settings, setSetting, fetchSettings, saveSettings, isLoading, toggleTheme, t } = useSettingsStore();
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  const handleToggle = (category, setting) => {
    if (category === 'theme') {
      toggleTheme();
      return;
    }
    
    // For nested settings in the UI, we mapped them to the flat structure in the backend entity
    const apiKey = setting; 
    setSetting(apiKey, !settings[apiKey]);
  };

  const onSave = async () => {
    const ok = await saveSettings();
    if (ok) {
      setSuccess(t('settings.success'));
      setTimeout(() => setSuccess(''), 3000);
    }
  };

  return (
    <div className="animate-fade-in" style={{ maxWidth: '1000px', margin: '0 auto', paddingBottom: '3rem' }}>
      <div style={{ marginBottom: '2.5rem' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: 700, marginBottom: '0.5rem', letterSpacing: '-0.025em' }}>
          {t('settings.title')}
        </h1>
        <p style={{ color: 'var(--text-secondary)' }}>{t('settings.subtitle')}</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
        {/* Appearance & Personalization */}
        <div className="glass-panel" style={{ padding: '2rem' }}>
          <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem', fontSize: '1.25rem' }}>
            <Sun size={24} color="var(--accent)" /> {t('settings.appearance')}
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontWeight: 600 }}>{t('settings.theme')}</div>
                <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>{t('settings.appearance.desc')}</div>
              </div>
              <button 
                onClick={() => handleToggle('theme')}
                style={{ 
                  background: settings.theme === 'dark' ? 'rgba(59, 130, 246, 0.1)' : 'rgba(234, 179, 8, 0.1)',
                  padding: '0.5rem 1rem', borderRadius: '2rem', border: 'none', cursor: 'pointer',
                  display: 'flex', alignItems: 'center', gap: '0.5rem', color: settings.theme === 'dark' ? 'var(--accent)' : '#eab308'
                }}
              >
                {settings.theme === 'dark' ? <Moon size={18} /> : <Sun size={18} />}
                {settings.theme === 'dark' ? t('settings.theme.dark') : t('settings.theme.light')}
              </button>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontWeight: 600 }}>{t('settings.language')}</div>
                <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>{t('settings.language.desc')}</div>
              </div>
              <select 
                className="glass-input" 
                value={settings.language}
                onChange={(e) => setSetting('language', e.target.value)}
                style={{ width: 'auto', padding: '0.5rem 1rem', borderRadius: '0.75rem' }}
              >
                <option value="English">English</option>
                <option value="Tiếng Việt">Tiếng Việt</option>
              </select>
            </div>
          </div>
        </div>

        {/* Notifications */}
        <div className="glass-panel" style={{ padding: '2rem' }}>
          <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem', fontSize: '1.25rem' }}>
            <Bell size={24} color="#f59e0b" /> {t('settings.notifications')}
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {[
              { id: 'emailNotifications', key: 'settings.notifications.email' },
              { id: 'browserNotifications', key: 'settings.notifications.browser' },
              { id: 'orderUpdates', key: 'settings.notifications.orders' },
              { id: 'securityAlerts', key: 'settings.notifications.security' }
            ].map((item) => (
              <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontWeight: 500 }}>{t(item.key)}</span>
                <div onClick={() => setSetting(item.id, !settings[item.id])} style={{ 
                  width: 44, height: 24, borderRadius: 12, background: settings[item.id] ? 'var(--accent)' : 'rgba(255,255,255,0.1)',
                  position: 'relative', cursor: 'pointer', transition: '0.3s'
                }}>
                  <div style={{ 
                    position: 'absolute', top: 2, left: settings[item.id] ? 22 : 2, width: 20, height: 20, 
                    borderRadius: '50%', background: 'white', transition: '0.3s'
                  }}></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* System & API */}
        <div className="glass-panel" style={{ padding: '2rem' }}>
          <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem', fontSize: '1.25rem' }}>
            <Database size={24} color="#10b981" /> {t('settings.system')}
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem', background: 'rgba(239, 68, 68, 0.05)', borderRadius: '1rem', border: '1px solid rgba(239, 68, 68, 0.1)' }}>
              <div>
                <div style={{ fontWeight: 600, color: 'var(--danger)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <AlertTriangle size={16} /> {t('settings.maintenance')}
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{t('settings.maintenance.desc')}</div>
              </div>
              <div onClick={() => setSetting('maintenanceMode', !settings.maintenanceMode)} style={{ 
                width: 44, height: 24, borderRadius: 12, background: settings.maintenanceMode ? 'var(--danger)' : 'rgba(255,255,255,0.1)',
                position: 'relative', cursor: 'pointer', transition: '0.3s'
              }}>
                <div style={{ 
                  position: 'absolute', top: 2, left: settings.maintenanceMode ? 22 : 2, width: 20, height: 20, 
                  borderRadius: '50%', background: 'white', transition: '0.3s'
                }}></div>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontWeight: 600 }}>{t('settings.automatic_backups')}</div>
                <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>{t('settings.backups_desc')}</div>
              </div>
              <div onClick={() => setSetting('automaticBackups', !settings.automaticBackups)} style={{ 
                width: 44, height: 24, borderRadius: 12, background: settings.automaticBackups ? 'var(--accent)' : 'rgba(255,255,255,0.1)',
                position: 'relative', cursor: 'pointer', transition: '0.3s'
              }}>
                <div style={{ 
                  position: 'absolute', top: 2, left: settings.automaticBackups ? 22 : 2, width: 20, height: 20, 
                  borderRadius: '50%', background: 'white', transition: '0.3s'
                }}></div>
              </div>
            </div>
          </div>
        </div>

        {/* Security Summary */}
        <div className="glass-panel" style={{ padding: '2rem' }}>
          <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem', fontSize: '1.25rem' }}>
            <Shield size={24} color="#8b5cf6" /> {t('settings.security')}
          </h3>
          <div style={{ display: 'flex', gap: '1rem', flexDirection: 'column' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1rem', background: 'rgba(139, 92, 246, 0.05)', borderRadius: '1rem' }}>
              <Zap size={32} color="#8b5cf6" />
              <div>
                <div style={{ fontWeight: 600 }}>{t('settings.2fa')}</div>
                <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>{t('settings.2fa_desc')}</div>
              </div>
              <button 
                onClick={() => setSetting('twoFactorAuth', !settings.twoFactorAuth)}
                className="btn" 
                style={{ marginLeft: 'auto', background: settings.twoFactorAuth ? 'rgba(139, 92, 246, 0.2)' : 'rgba(255,255,255,0.05)', color: settings.twoFactorAuth ? '#8b5cf6' : 'white', fontSize: '0.75rem', transition: '0.3s' }}
              >
                {settings.twoFactorAuth ? (t('settings.disable') || 'Disable') : (t('settings.enable') || 'Enable')}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div style={{ marginTop: '3rem', display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: '1.5rem' }}>
        {success && (
          <span className="animate-fade-in" style={{ color: 'var(--success)', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem', fontWeight: 500 }}>
            <CheckCircle2 size={18} /> {success}
          </span>
        )}
        <button 
          onClick={onSave}
          disabled={isLoading}
          className="btn btn-primary" 
          style={{ padding: '0.75rem 2rem', fontWeight: 600, minWidth: '160px' }}
        >
          {isLoading ? <Loader2 className="animate-spin" /> : t('settings.save')}
        </button>
      </div>
    </div>
  );
};

export default Settings;
