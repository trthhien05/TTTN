import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import api from '../utils/api';
import locales from '../locales';

const useSettingsStore = create(
  persist(
    (set, get) => ({
      settings: {
        theme: 'dark',
        emailNotifications: true,
        browserNotifications: true,
        orderUpdates: true,
        securityAlerts: true,
        maintenanceMode: false,
        language: 'English'
      },
      isLoading: false,
      error: null,

      setSetting: (key, value) => {
        set((state) => ({
          settings: { ...state.settings, [key]: value }
        }));
        
        // Immediate side effects
        if (key === 'theme') {
          document.body.setAttribute('data-theme', value);
        }
      },

      fetchSettings: async () => {
        set({ isLoading: true });
        try {
          const response = await api.get('/api/accounts/api/admin/settings');
          const data = response.data;
          set({ settings: { ...get().settings, ...data }, isLoading: false });
          
          if (data.theme) {
            document.body.setAttribute('data-theme', data.theme);
          }
        } catch (err) {
          if (err.response && (err.response.status === 401 || err.response.status === 403)) {
            try {
              const pubRes = await api.get('/api/accounts/api/admin/settings/public');
              set({ settings: { ...get().settings, ...pubRes.data }, isLoading: false });
              if (pubRes.data.theme) {
                document.body.setAttribute('data-theme', pubRes.data.theme);
              }
            } catch (pubErr) {
              set({ isLoading: false });
            }
          } else {
            set({ isLoading: false });
          }
          
          // Fallback to currently persisted theme
          document.body.setAttribute('data-theme', get().settings.theme);
        }
      },

      saveSettings: async () => {
        set({ isLoading: true });
        try {
          await api.put('/api/accounts/api/admin/settings', get().settings);
          set({ isLoading: false });
          return true;
        } catch (err) {
          console.error('Failed to save settings:', err);
          set({ error: 'Failed to save settings', isLoading: false });
          return false;
        }
      },

      toggleTheme: () => {
        const newTheme = get().settings.theme === 'dark' ? 'light' : 'dark';
        get().setSetting('theme', newTheme);
      },

      // Helper function for translations
      t: (key, params = {}) => {
        const state = get();
        const lang = state.settings.language || 'English';
        const translations = locales[lang] || locales['English'];
        let text = translations[key] || key;
        
        Object.keys(params).forEach(param => {
          text = text.replace(new RegExp(`{${param}}`, 'g'), params[param]);
        });
        
        return text;
      }
    }),
    {
      name: 'admin-settings-storage',
      partialize: (state) => ({ settings: state.settings }), // Only persist settings
    }
  )
);

export default useSettingsStore;

