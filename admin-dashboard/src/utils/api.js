import axios from 'axios';

const api = axios.create({
  baseURL: '/', // Use root for Unified Entry Point (paths in code already start with /api)
  withCredentials: true,
});

// With withCredentials: true, the browser handles cookies automatically.
// We don't need a manual token interceptor.

// Interceptor for common errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // If unauthorized, redirect to login unless already on login page
      const isLoginPage = window.location.pathname === '/login';
      const isLoginRequest = error.config && error.config.url.includes('/login');
      
      const isSettingsRequest = error.config && error.config.url.includes('/settings');
      
      if (!isLoginPage && !isLoginRequest && !isSettingsRequest) {
        // Just redirect to login, cookies are handled by browser/server
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;
