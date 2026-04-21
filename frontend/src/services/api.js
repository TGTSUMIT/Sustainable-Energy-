/**
 * services/api.js
 * Axios client + all API call functions
 */

import axios from 'axios';

const BASE_URL = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 30000,
  headers: { 'Content-Type': 'application/json' },
});

// Attach JWT token on every request if present
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Global error normalizer
api.interceptors.response.use(
  (res) => res,
  (err) => {
    const message =
      err.response?.data?.error ||
      err.response?.data?.message ||
      err.message ||
      'Something went wrong';
    return Promise.reject(new Error(message));
  }
);

// ── Recommendation ────────────────────────────────────────────────
export const getRecommendation = (payload) =>
  api.post('/recommend', payload).then((r) => r.data);

// ── History ───────────────────────────────────────────────────────
export const getHistory = (page = 1, limit = 10) =>
  api.get('/history', { params: { page, limit } }).then((r) => r.data);

export const getMyHistory = () =>
  api.get('/history/mine').then((r) => r.data);

export const getQueryById = (id) =>
  api.get(`/history/${id}`).then((r) => r.data);

export const deleteQuery = (id) =>
  api.delete(`/history/${id}`).then((r) => r.data);

// ── Auth ──────────────────────────────────────────────────────────
export const register = (payload) =>
  api.post('/auth/register', payload).then((r) => r.data);

export const login = (payload) =>
  api.post('/auth/login', payload).then((r) => r.data);

export const getMe = () =>
  api.get('/auth/me').then((r) => r.data);

// ── Health ────────────────────────────────────────────────────────
export const healthCheck = () =>
  api.get('/health').then((r) => r.data);

export default api;
