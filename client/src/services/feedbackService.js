import api from './api';

export const feedbackService = {
  async createFeedback(feedbackData) {
    const response = await api.post('/feedback', feedbackData);
    if (response.data.success) return response.data.data;
    throw new Error(response.data.message || 'Failed to create feedback');
  },

  async getFeedback(filters = {}) {
    const response = await api.get('/feedback', { params: filters });
    if (response.data.success) return response.data.data;
    throw new Error(response.data.message || 'Failed to fetch feedback');
  },
};



