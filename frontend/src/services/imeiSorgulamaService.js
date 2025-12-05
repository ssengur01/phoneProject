import api from './api';

const imeiSorgulamaService = {
  searchImei: async (imei) => {
    const response = await api.get(`/imei-sorgulama/search/${imei}`);
    return response.data;
  },

  listAllImeis: async (page = 1, pageSize = 50) => {
    const response = await api.get('/imei-sorgulama/list', {
      params: { page, pageSize },
    });
    return response.data;
  },
};

export default imeiSorgulamaService;
