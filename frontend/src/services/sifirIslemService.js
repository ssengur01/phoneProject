import api from './api';

const sifirIslemService = {
  /**
   * Get all sifir islem transactions
   */
  getAll: async () => {
    const response = await api.get('/sifirislem');
    return response.data;
  },

  /**
   * Get transaction by ID
   */
  getById: async (id) => {
    const response = await api.get(`/sifirislem/${id}`);
    return response.data;
  },

  /**
   * Get transaction by IMEI
   */
  getByIMEI: async (imei) => {
    const response = await api.get(`/sifirislem/imei/${imei}`);
    return response.data;
  },

  /**
   * Create new transaction with file upload
   */
  create: async (formData) => {
    const response = await api.post('/sifirislem', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  /**
   * Update transaction with optional file upload
   */
  update: async (id, formData) => {
    const response = await api.put(`/sifirislem/${id}`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  /**
   * Delete transaction
   */
  delete: async (id) => {
    const response = await api.delete(`/sifirislem/${id}`);
    return response.data;
  },
};

export default sifirIslemService;
