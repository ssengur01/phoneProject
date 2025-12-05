import api from './api';

const envanterService = {
  /**
   * Get all inventory items
   * @returns {Promise} Response with inventory list
   */
  getAll: async () => {
    const response = await api.get('/envanter');
    return response.data;
  },

  /**
   * Get inventory item by ID
   * @param {string} id - Inventory item ID
   * @returns {Promise} Response with inventory item
   */
  getById: async (id) => {
    const response = await api.get(`/envanter/${id}`);
    return response.data;
  },

  /**
   * Get inventory items by Durum (condition)
   * @param {string} durum - Condition (Sıfır/2. El)
   * @returns {Promise} Response with filtered inventory list
   */
  getByDurum: async (durum) => {
    const response = await api.get(`/envanter/durum/${durum}`);
    return response.data;
  },

  /**
   * Get inventory items by Kategori
   * @param {string} kategori - Category (Alım/Satım Stok)
   * @returns {Promise} Response with filtered inventory list
   */
  getByKategori: async (kategori) => {
    const response = await api.get(`/envanter/kategori/${kategori}`);
    return response.data;
  },

  /**
   * Get inventory item by IMEI
   * @param {string} imei - Device IMEI
   * @returns {Promise} Response with inventory item
   */
  getByIMEI: async (imei) => {
    const response = await api.get(`/envanter/imei/${imei}`);
    return response.data;
  },

  /**
   * Create new inventory item
   * @param {Object} data - Inventory item data
   * @returns {Promise} Response with created inventory item
   */
  create: async (data) => {
    const response = await api.post('/envanter', data);
    return response.data;
  },

  /**
   * Update inventory item
   * @param {string} id - Inventory item ID
   * @param {Object} data - Updated inventory item data
   * @returns {Promise} Response with updated inventory item
   */
  update: async (id, data) => {
    const response = await api.put(`/envanter/${id}`, data);
    return response.data;
  },

  /**
   * Delete inventory item
   * @param {string} id - Inventory item ID
   * @returns {Promise} Response confirming deletion
   */
  delete: async (id) => {
    const response = await api.delete(`/envanter/${id}`);
    return response.data;
  },
};

export default envanterService;
