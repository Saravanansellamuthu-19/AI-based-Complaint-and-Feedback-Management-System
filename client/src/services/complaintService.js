import api from './api';

export const complaintService = {
  async createComplaint(complaintData) {
    const response = await api.post('/complaints', complaintData);
    if (response.data.success) return response.data.data;
    throw new Error(response.data.message || 'Failed to create complaint');
  },

  async getComplaints(filters = {}) {
    const response = await api.get('/complaints', { params: filters });
    if (response.data.success) return response.data.data;
    throw new Error(response.data.message || 'Failed to fetch complaints');
  },

  async getComplaint(id) {
    const response = await api.get(`/complaints/${id}`);
    if (response.data.success) return response.data.data.complaint;
    throw new Error(response.data.message || 'Failed to fetch complaint');
  },

  async updateStatus(id, status, note) {
    const response = await api.put(`/complaints/${id}/status`, { status, note });
    if (response.data.success) return response.data.data;
    throw new Error(response.data.message || 'Failed to update status');
  },

  async markAsFalse(id) {
    const response = await api.put(`/complaints/${id}/mark-false`);
    if (response.data.success) return response.data.data;
    throw new Error(response.data.message || 'Failed to mark as false');
  },

  async setStatus(id, status, note) {
    const response = await api.put(`/complaints/${id}/status`, { status, note });
    if (response.data.success) return response.data.data;
    throw new Error(response.data.message || 'Failed to update status');
  },

  // ✅ Requested: admin delete
  async deleteComplaint(id) {
    const response = await api.delete(`/complaints/${id}`);
    if (response.data.success) return response.data;
    throw new Error(response.data.message || 'Failed to delete complaint');
  },
};


