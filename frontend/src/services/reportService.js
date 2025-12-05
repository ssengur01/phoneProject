import api from './api';

const reportService = {
  // Get revenue report with optional date range
  getRevenueReport: async (startDate = null, endDate = null) => {
    const params = {};
    if (startDate) params.start = startDate;
    if (endDate) params.end = endDate;
    
    const response = await api.get('/reports/revenue', { params });
    return response.data;
  },

  // Get inventory value report
  getInventoryValue: async () => {
    const response = await api.get('/reports/inventory-value');
    return response.data;
  },

  // Get top repairs report
  getTopRepairs: async (limit = 10) => {
    const response = await api.get('/reports/top-repairs', {
      params: { limit }
    });
    return response.data;
  }
};

export default reportService;
