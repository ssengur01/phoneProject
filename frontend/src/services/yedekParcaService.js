import api from './api';

const yedekParcaService = {
  /**
   * Get all spare parts
   * @returns {Promise} Response with spare parts list
   */
  getAll: async () => {
    const response = await api.get('/YedekParca');
    return response.data;
  },

  /**
   * Get spare part by ID
   * @param {string} id - Spare part ID
   * @returns {Promise} Response with spare part
   */
  getById: async (id) => {
    const response = await api.get(`/YedekParca/${id}`);
    return response.data;
  },

  /**
   * Get spare parts in stock (stok > 0)
   * @returns {Promise} Response with in-stock spare parts list
   */
  getStokta: async () => {
    const response = await api.get('/YedekParca/stokta');
    return response.data;
  },

  /**
   * Create new spare part
   * @param {Object} data - Spare part data
   * @param {string} data.parcaAdi - Part name
   * @param {string} data.kategori - Category (Ekran, Batarya, Kamera, etc.)
   * @param {string} data.uyumluMarka - Compatible brand
   * @param {string} data.uyumluModel - Compatible model
   * @param {number} data.stokAdedi - Stock quantity
   * @param {number} data.birimFiyat - Unit price
   * @param {string} [data.aciklama] - Description (optional)
   * @returns {Promise} Response with created spare part
   */
  create: async (data) => {
    const response = await api.post('/YedekParca', data);
    return response.data;
  },

  /**
   * Update spare part
   * @param {string} id - Spare part ID
   * @param {Object} data - Updated spare part data
   * @returns {Promise} Response with updated spare part
   */
  update: async (id, data) => {
    const response = await api.put(`/YedekParca/${id}`, data);
    return response.data;
  },

  /**
   * Delete spare part
   * @param {string} id - Spare part ID
   * @returns {Promise} Response confirming deletion
   */
  delete: async (id) => {
    const response = await api.delete(`/YedekParca/${id}`);
    return response.data;
  },

  /**
   * Update spare part stock
   * @param {string} id - Spare part ID
   * @param {number} miktar - Amount to add (positive) or subtract (negative)
   * @returns {Promise} Response with updated spare part
   */
  updateStok: async (id, miktar) => {
    const response = await api.put(`/YedekParca/${id}/stok`, { miktar });
    return response.data;
  },
};

export default yedekParcaService;
