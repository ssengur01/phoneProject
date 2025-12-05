import api from './api';

const authService = {
  /**
   * Login user with email, password, and role
   * @param {string} email - User email
   * @param {string} password - User password
   * @param {string} role - User role (Admin, Personel, Teknisyen)
   * @returns {Promise} Response with token, user, and tenant data
   */
  login: async (email, password, role) => {
    const requestBody = { email, password };
    
    // Add role to request if provided
    if (role) {
      requestBody.role = role;
    }
    
    const response = await api.post('/auth/login', requestBody);
    
    if (response.data.token) {
      // Store token and user data in localStorage
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.user));
      localStorage.setItem('tenant', JSON.stringify(response.data.tenant));
    }
    
    return response.data;
  },

  /**
   * Register new user
   * @param {Object} userData - User registration data
   * @returns {Promise} Response with token, user, and tenant data
   */
  register: async (userData) => {
    const response = await api.post('/auth/register', userData);
    
    if (response.data.token) {
      // Store token and user data in localStorage
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.user));
      localStorage.setItem('tenant', JSON.stringify(response.data.tenant));
    }
    
    return response.data;
  },

  /**
   * Logout user
   */
  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('tenant');
  },

  /**
   * Get current user from localStorage
   * @returns {Object|null} User object or null
   */
  getCurrentUser: () => {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  },

  /**
   * Get current tenant from localStorage
   * @returns {Object|null} Tenant object or null
   */
  getCurrentTenant: () => {
    const tenantStr = localStorage.getItem('tenant');
    return tenantStr ? JSON.parse(tenantStr) : null;
  },

  /**
   * Get JWT token from localStorage
   * @returns {string|null} Token or null
   */
  getToken: () => {
    return localStorage.getItem('token');
  },

  /**
   * Check if user is authenticated
   * @returns {boolean} True if token exists
   */
  isAuthenticated: () => {
    return !!localStorage.getItem('token');
  },
};

export default authService;
