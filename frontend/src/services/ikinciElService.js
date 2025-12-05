import api from './api';

const ikinciElService = {
  /**
   * Get all second-hand transactions
   * @returns {Promise} Response with transaction list
   */
  getAll: async () => {
    const response = await api.get('/ikinciel');
    return response.data;
  },

  /**
   * Get transaction by ID
   * @param {string} id - Transaction ID
   * @returns {Promise} Response with transaction
   */
  getById: async (id) => {
    const response = await api.get(`/ikinciel/${id}`);
    return response.data;
  },

  /**
   * Get transactions by İşlemTipi (type)
   * @param {string} tip - Transaction type (Alım/Satım)
   * @returns {Promise} Response with filtered transaction list
   */
  getByTip: async (tip) => {
    const response = await api.get(`/ikinciel/tip/${tip}`);
    return response.data;
  },

  /**
   * Create purchase transaction (Alım)
   * @param {Object} data - Purchase data
   * @returns {Promise} Response with created transaction
   */
  createPurchase: async (data) => {
    const response = await api.post('/ikinciel/alim', data);
    return response.data;
  },

  /**
   * Create sale transaction (Satım)
   * @param {Object} data - Sale data
   * @returns {Promise} Response with created transaction
   */
  createSale: async (data) => {
    const response = await api.post('/ikinciel/satis', data);
    return response.data;
  },

  /**
   * Get warranty information for a transaction
   * @param {string} id - Transaction ID
   * @returns {Promise} Response with warranty info
   */
  getWarranty: async (id) => {
    const response = await api.get(`/ikinciel/${id}/garanti`);
    return response.data;
  },

  /**
   * Update transaction
   * @param {string} id - Transaction ID
   * @param {Object} data - Updated transaction data
   * @returns {Promise} Response
   */
  update: async (id, data) => {
    const response = await api.put(`/ikinciel/${id}`, data);
    return response.data;
  },

  /**
   * Delete transaction
   * @param {string} id - Transaction ID
   * @returns {Promise} Response
   */
  delete: async (id) => {
    const response = await api.delete(`/ikinciel/${id}`);
    return response.data;
  },
};

export default ikinciElService;
