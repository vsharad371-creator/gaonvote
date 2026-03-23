import axios from 'axios';

const API = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
  timeout: 10000,
});

// Auto-attach JWT token
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('gaonvote_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle auth errors
API.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('gaonvote_token');
      localStorage.removeItem('gaonvote_user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export default API;
