import api from './api';

const servisService = {
  /**
   * Get all service records
   * @returns {Promise} Response with service record list
   */
  getAll: async () => {
    const response = await api.get('/servis');
    return response.data;
  },

  /**
   * Get service records by status (Durum)
   * @param {string} durum - Service status (Giriş/Tespit/Onay/Tamam/İade)
   * @returns {Promise} Response with filtered service record list
   */
  getByDurum: async (durum) => {
    const response = await api.get(`/servis/durum/${durum}`);
    return response.data;
  },

  /**
   * Get service record by ID
   * @param {string} id - Service record ID
   * @returns {Promise} Response with service record
   */
  getById: async (id) => {
    const response = await api.get(`/servis/${id}`);
    return response.data;
  },

  /**
   * Create new service record
   * @param {Object} data - Service record data
   * @returns {Promise} Response with created service record
   */
  create: async (data) => {
    const response = await api.post('/servis', data);
    return response.data;
  },

  /**
   * Update service status
   * @param {string} id - Service record ID
   * @param {string} newDurum - New status value
   * @param {boolean} sendNotification - Whether to send notification to customer
   * @returns {Promise} Response with updated service record
   */
  updateStatus: async (id, newDurum, sendNotification = true) => {
    const response = await api.put(`/servis/${id}/durum`, { 
      newDurum: newDurum,
      sendNotification: sendNotification 
    });
    return response.data;
  },

  /**
   * Approve service record
   * @param {string} id - Service record ID
   * @returns {Promise} Response with approved service record
   */
  approve: async (id) => {
    const response = await api.put(`/servis/${id}/onayla`);
    return response.data;
  },

  /**
   * Get all operations for a service record
   * @param {string} servisKayitId - Service record ID
   * @returns {Promise} Response with operations list
   */
  getOperations: async (servisKayitId) => {
    const response = await api.get(`/servis/${servisKayitId}/islemler`);
    return response.data;
  },

  /**
   * Add new operation to a service record
   * @param {string} servisKayitId - Service record ID
   * @param {Object} data - Operation data
   * @returns {Promise} Response with created operation
   */
  addOperation: async (servisKayitId, data) => {
    const response = await api.post(`/servis/${servisKayitId}/islemler`, data);
    return response.data;
  },

  /**
   * Update service record
   * @param {string} id - Service record ID
   * @param {Object} data - Updated service record data
   * @returns {Promise} Response with updated service record
   */
  update: async (id, data) => {
    const response = await api.put(`/servis/${id}`, data);
    return response.data;
  },

  /**
   * Delete service record
   * @param {string} id - Service record ID
   * @returns {Promise} Response
   */
  delete: async (id) => {
    const response = await api.delete(`/servis/${id}`);
    return response.data;
  },
};

export default servisService;
