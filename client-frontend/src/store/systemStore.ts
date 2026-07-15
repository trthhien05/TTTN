import { create } from 'zustand';
import { getSystemSettings } from '../lib/api';

interface SystemState {
  settings: Record<string, string>;
  loading: boolean;
  userLanguage: string | null;
  userCurrency: string | null;
  userCountryLabel: string | null;
  fetchSettings: () => Promise<void>;
  getSetting: (key: string, defaultValue?: string) => string;
  setUserLanguage: (code: string) => void;
  setUserCurrency: (code: string, label?: string) => void;
}

export const useSystemStore = create<SystemState>((set, get) => ({
  settings: {},
  loading: false,
  userLanguage: null,
  userCurrency: null,
  userCountryLabel: null,

  fetchSettings: async () => {
    set({ loading: true });
    try {
      const data = await getSystemSettings();
      
      const savedLang = typeof window !== 'undefined' ? localStorage.getItem('kyubee_lang') : null;
      const savedCurr = typeof window !== 'undefined' ? localStorage.getItem('kyubee_curr') : null;
      const savedCountry = typeof window !== 'undefined' ? localStorage.getItem('kyubee_country') : null;
      
      set({ 
        settings: data, 
        loading: false,
        userLanguage: savedLang || data['store.default_language'] || 'VI',
        userCurrency: savedCurr || data['store.default_currency'] || 'VND',
        userCountryLabel: savedCountry || data['store.default_country_label'] || null
      });
    } catch (error) {
      console.error('Failed to fetch system settings:', error);
      set({ loading: false });
    }
  },

  setUserLanguage: (code: string) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('kyubee_lang', code);
    }
    set({ userLanguage: code });
  },

  setUserCurrency: (code: string, label?: string) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('kyubee_curr', code);
      if (label) {
        localStorage.setItem('kyubee_country', label);
      }
    }
    set({ userCurrency: code, ...(label && { userCountryLabel: label }) });
  },

  getSetting: (key: string, defaultValue: string = '') => {
    const { settings } = get();
    return settings[key] || defaultValue;
  }
}));
