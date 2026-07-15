import { create } from 'zustand';
import api from '../utils/api';

const useAuthStore = create((set) => ({
  admin: null,
  isAuthenticated: false,
  isLoading: true,

  setAdmin: (adminData) => set({ 
    admin: adminData, 
    isAuthenticated: true, 
    isLoading: false 
  }),

  clearAdmin: () => set({ 
    admin: null, 
    isAuthenticated: false, 
    isLoading: false 
  }),

  logout: async () => {
    try {
      await api.post('/api/accounts/api/admin/logout');
    } catch (err) {
      console.error('Logout error:', err);
    } finally {
      set({ admin: null, isAuthenticated: false, isLoading: false });
    }
  },

  checkAuth: async () => {
    set({ isLoading: true });
    try {
      const response = await api.get('/api/accounts/api/admin/me');
      set({ 
        admin: response.data, 
        isAuthenticated: true, 
        isLoading: false 
      });
      return true;
    } catch (err) {
      set({ 
        admin: null, 
        isAuthenticated: false, 
        isLoading: false 
      });
      return false;
    }
  }
}));

export default useAuthStore;
