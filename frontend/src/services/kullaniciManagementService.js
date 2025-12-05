import api from './api';

const kullaniciManagementService = {
  /**
   * Get all users
   */
  getAll: async () => {
    const response = await api.get('/kullanicimanagement');
    return response.data;
  },

  /**
   * Get user by ID
   */
  getById: async (id) => {
    const response = await api.get(`/kullanicimanagement/${id}`);
    return response.data;
  },

  /**
   * Create new user
   */
  create: async (data) => {
    const response = await api.post('/kullanicimanagement', data);
    return response.data;
  },

  /**
   * Update user
   */
  update: async (id, data) => {
    const response = await api.put(`/kullanicimanagement/${id}`, data);
    return response.data;
  },

  /**
   * Delete user
   */
  delete: async (id) => {
    const response = await api.delete(`/kullanicimanagement/${id}`);
    return response.data;
  },
};

export default kullaniciManagementService;
