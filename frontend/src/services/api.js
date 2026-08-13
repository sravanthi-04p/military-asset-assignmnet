// services/api.js
import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api'
});

// Attach the JWT to every outgoing request.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('mams_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// On a 401/403, clear the stored session so the app falls back to the login screen.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && (error.response.status === 401 || error.response.status === 403)) {
      // Only clear session on auth failures against protected endpoints,
      // not on ordinary permission checks the UI already anticipates.
      if (error.response.status === 401) {
        localStorage.removeItem('mams_token');
        localStorage.removeItem('mams_user');
      }
    }
    return Promise.reject(error);
  }
);

export default api;
