import api from './api';

const superAdminService = {
  /**
   * Get all tenants
   */
  getAllTenants: async () => {
    const response = await api.get('/SuperAdmin/tenants');
    return response.data;
  },

  /**
   * Get tenant by ID
   */
  getTenantById: async (id) => {
    const response = await api.get(`/SuperAdmin/tenants/${id}`);
    return response.data;
  },

  /**
   * Create new tenant
   */
  createTenant: async (data) => {
    const response = await api.post('/SuperAdmin/tenants', data);
    return response.data;
  },

  /**
   * Update tenant
   */
  updateTenant: async (id, data) => {
    const response = await api.put(`/SuperAdmin/tenants/${id}`, data);
    return response.data;
  },

  /**
   * Update tenant status (activate/deactivate)
   */
  updateTenantStatus: async (id, aktifMi) => {
    const response = await api.patch(`/SuperAdmin/tenants/${id}/status`, { aktifMi });
    return response.data;
  },

  /**
   * Extend tenant subscription
   */
  extendSubscription: async (id, months) => {
    const response = await api.post(`/SuperAdmin/tenants/${id}/extend`, { months });
    return response.data;
  },

  /**
   * Get dashboard statistics
   */
  getDashboardStats: async () => {
    const response = await api.get('/SuperAdmin/dashboard/stats');
    return response.data;
  },

  /**
   * Get all users for a specific tenant
   */
  getTenantUsers: async (tenantId) => {
    const response = await api.get(`/SuperAdmin/tenants/${tenantId}/users`);
    return response.data;
  },

  /**
   * Update user email and/or password
   */
  updateUser: async (userId, data) => {
    const response = await api.patch(`/SuperAdmin/users/${userId}`, data);
    return response.data;
  },

  /**
   * Delete user
   */
  deleteUser: async (userId) => {
    const response = await api.delete(`/SuperAdmin/users/${userId}`);
    return response.data;
  },

  /**
   * Delete tenant and all associated users
   */
  deleteTenant: async (tenantId) => {
    const response = await api.delete(`/SuperAdmin/tenants/${tenantId}`);
    return response.data;
  },
};

export default superAdminService;
