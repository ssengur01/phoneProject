import api from './api';

const tenantService = {
  /**
   * Get current tenant information
   * @returns {Promise} Response with tenant data
   */
  getCurrentTenant: async () => {
    const response = await api.get('/tenants/current');
    return response.data;
  },

  /**
   * Update current tenant information (Admin only)
   * @param {Object} tenantData - Updated tenant data
   * @returns {Promise} Response with updated tenant data
   */
  updateCurrentTenant: async (tenantData) => {
    const response = await api.put('/tenants/current', tenantData);
    
    // Update tenant in localStorage
    if (response.data) {
      localStorage.setItem('tenant', JSON.stringify(response.data));
    }
    
    return response.data;
  },
};

export default tenantService;
