import api from './api';

const personelService = {
  /**
   * Get all personnel
   */
  getAll: async () => {
    const response = await api.get('/personel');
    return response.data;
  },

  /**
   * Get personnel by ID
   */
  getById: async (id) => {
    const response = await api.get(`/personel/${id}`);
    return response.data;
  },

  /**
   * Create new personnel
   */
  create: async (data) => {
    const response = await api.post('/personel', data);
    return response.data;
  },

  /**
   * Update personnel
   */
  update: async (id, data) => {
    const response = await api.put(`/personel/${id}`, data);
    return response.data;
  },

  /**
   * Delete personnel
   */
  delete: async (id) => {
    const response = await api.delete(`/personel/${id}`);
    return response.data;
  },
};

export default personelService;
