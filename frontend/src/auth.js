import API, { refresh as apiRefresh } from './api.js';

const ACCESS_KEY = 'coffee_access';
const REFRESH_KEY = 'coffee_refresh';
const USER_KEY = 'coffee_user';

export const authService = {
  getAccessToken() { return localStorage.getItem(ACCESS_KEY); },
  getRefreshToken() { return localStorage.getItem(REFRESH_KEY); },
  getUser() { return JSON.parse(localStorage.getItem(USER_KEY) || 'null'); },

  saveAuth({ accessToken, refreshToken, user }) {
    localStorage.setItem(ACCESS_KEY, accessToken);
    localStorage.setItem(REFRESH_KEY, refreshToken);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  },

  async refresh() {
    const rt = this.getRefreshToken();
    if (!rt) throw new Error('No refresh token');
    const res = await fetch((import.meta.env.VITE_API_URL || 'http://localhost:4000') + '/api/auth/refresh', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken: rt })
    });
    if (!res.ok) throw new Error('Refresh failed');
    const data = await res.json();
    localStorage.setItem(ACCESS_KEY, data.accessToken);
    return data.accessToken;
  },

  logout() {
    const rt = this.getRefreshToken();
    if (rt) {
      fetch((import.meta.env.VITE_API_URL || 'http://localhost:4000') + '/api/auth/logout', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ refreshToken: rt })
      }).catch(()=>{});
    }
    localStorage.removeItem(ACCESS_KEY);
    localStorage.removeItem(REFRESH_KEY);
    localStorage.removeItem(USER_KEY);
    window.location.reload();
  }
};
