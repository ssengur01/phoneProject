import api from './api';

const kasaService = {
  /**
   * Get all kasa transactions
   */
  getAll: async () => {
    const response = await api.get('/kasa');
    return response.data;
  },

  /**
   * Get kasa summary
   */
  getOzet: async () => {
    const response = await api.get('/kasa/ozet');
    return response.data;
  },

  /**
   * Get transactions by date range
   */
  getByDateRange: async (baslangic, bitis) => {
    const response = await api.get('/kasa/tarih-araligi', {
      params: { baslangic, bitis },
    });
    return response.data;
  },

  /**
   * Get transaction by ID
   */
  getById: async (id) => {
    const response = await api.get(`/kasa/${id}`);
    return response.data;
  },

  /**
   * Create new transaction
   */
  create: async (data) => {
    const response = await api.post('/kasa', data);
    return response.data;
  },

  /**
   * Update transaction
   */
  update: async (id, data) => {
    const response = await api.put(`/kasa/${id}`, data);
    return response.data;
  },

  /**
   * Delete transaction
   */
  delete: async (id) => {
    const response = await api.delete(`/kasa/${id}`);
    return response.data;
  },
};

export default kasaService;
