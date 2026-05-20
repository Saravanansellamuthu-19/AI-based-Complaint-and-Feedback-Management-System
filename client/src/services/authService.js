import api from './api';

export const authService = {
  setToken(token) {
    if (token) api.defaults.headers.common.Authorization = `Bearer ${token}`;
    else delete api.defaults.headers.common.Authorization;
  },

  async login(email, password) {
    const response = await api.post('/auth/login', { email, password });
    if (response.data.success) {
      this.setToken(response.data.data.token);
      return response.data.data;
    }
    throw new Error(response.data.message || 'Login failed');
  },

  async register(userData) {
    const response = await api.post('/auth/register', userData);
    if (response.data.success) {
      this.setToken(response.data.data.token);
      return response.data.data;
    }
    throw new Error(response.data.message || 'Registration failed');
  },

  async getCurrentUser() {
    const response = await api.get('/auth/me');
    if (response.data.success) return response.data.data.user;
    throw new Error(response.data.message || 'Failed to get user');
  },
};

const token = localStorage.getItem('token');
if (token) authService.setToken(token);



