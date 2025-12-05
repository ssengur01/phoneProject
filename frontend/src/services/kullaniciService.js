import api from './api';

const kullaniciService = {
  /**
   * Get all users for current tenant
   */
  getAll: async () => {
    const response = await api.get('/KullaniciManagement');
    return response.data;
  },

  /**
   * Get users by role
   */
  getByRole: async (role) => {
    const response = await api.get('/KullaniciManagement');
    const users = response.data;
    return users.filter(user => user.rol === role);
  },
};

export default kullaniciService;
