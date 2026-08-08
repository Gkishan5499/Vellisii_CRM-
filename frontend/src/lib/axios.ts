import axios from 'axios';

// Central axios instance — all requests automatically carry the JWT
const axiosInstance = axios.create({
  baseURL: '/api',
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// ─── Request Interceptor ─────────────────────────────────────────────────────
// Injects Authorization: Bearer <token> on every outbound request
axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ─── Response Interceptor ────────────────────────────────────────────────────
// On 401: clear local session and force re-login
axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      const userRaw = localStorage.getItem('user');
      let role = '';
      if (userRaw) {
        try { role = JSON.parse(userRaw)?.role || ''; } catch (e) {}
      }

      // Token expired or invalid — clear session
      localStorage.removeItem('token');
      localStorage.removeItem('user');

      // Hard redirect to common /login route
      if (!window.location.pathname.startsWith('/login')) {
        window.location.href = '/login';
      }
    }
    // Bubble up a clean error message
    const message =
      error.response?.data?.message ||
      error.message ||
      'An unexpected error occurred.';
    return Promise.reject(new Error(message));
  }
);

export default axiosInstance;
