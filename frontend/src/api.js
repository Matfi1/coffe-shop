import axios from 'axios';
import { authService } from './auth';

const API = axios.create({ baseURL: import.meta.env.VITE_API_URL || 'http://localhost:4000' });

// attach access token
API.interceptors.request.use(async (config) => {
  const token = authService.getAccessToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
}, (err) => Promise.reject(err));

// optional: handle 401 to try refresh once
API.interceptors.response.use(r => r, async (error) => {
  const original = error.config;
  if (error.response && error.response.status === 401 && !original._retry) {
    original._retry = true;
    try {
      await authService.refresh(); // attempt refresh
      original.headers.Authorization = `Bearer ${authService.getAccessToken()}`;
      return API(original);
    } catch (e) {
      authService.logout();
      return Promise.reject(e);
    }
  }
  return Promise.reject(error);
});

export default API;

// wrappers
export const register = (payload) => API.post('/api/auth/register', payload).then(r => r.data);
export const login = (payload) => API.post('/api/auth/login', payload).then(r => r.data);
export const refresh = (refreshToken) => API.post('/api/auth/refresh', { refreshToken }).then(r => r.data);
export const logout = (refreshToken) => API.post('/api/auth/logout', { refreshToken }).then(r => r.data);

export const fetchMenu = () => API.get('/api/menu').then(r => r.data);
export const createOrder = (payload) => API.post('/api/orders', payload).then(r => r.data);

// admin
export const fetchAllMenu = () => API.get('/api/menu/all').then(r => r.data);
export const createMenuItem = (formData) => API.post('/api/menu', formData, { headers: { 'Content-Type': 'multipart/form-data' }}).then(r => r.data);
export const updateMenuItem = (id, formData) => API.put(`/api/menu/${id}`, formData, { headers: { 'Content-Type': 'multipart/form-data' }}).then(r => r.data);
export const deleteMenuItem = (id) => API.delete(`/api/menu/${id}`).then(r => r.data);
export const fetchOrders = () => API.get('/api/orders').then(r => r.data);
