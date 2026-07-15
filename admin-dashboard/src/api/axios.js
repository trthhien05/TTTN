import axios from 'axios';

const api = axios.create({
  baseURL: '/api', // Proxied via Nginx to Gateway
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor for 401 errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // Clear store if needed, but the guard will handle redirect
      // For immediate redirect:
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;
