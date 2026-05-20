import api from './api';

export const analyticsService = {
  async getTransparencyData() {
    const response = await api.get('/analytics/transparency');
    if (response.data.success) return response.data.data;
    throw new Error(response.data.message || 'Failed to fetch transparency data');
  },

  async getUserStats() {
    const response = await api.get('/analytics/user-stats');
    if (response.data.success) return response.data.data;
    throw new Error(response.data.message || 'Failed to fetch user stats');
  },
};



