import api from './api';

export const adminService = {
  async getDashboard() {
    const response = await api.get('/admin/dashboard');
    if (response.data.success) return response.data.data;
    throw new Error(response.data.message || 'Failed to fetch dashboard');
  },
};



