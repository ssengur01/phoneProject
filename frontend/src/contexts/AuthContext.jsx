import { createContext, useContext, useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { setCredentials, logout as logoutAction } from '../store/authSlice';
import authService from '../services/authService';
import { hasPermission as checkPermission, canAccessRoute as checkRouteAccess, getAvailableModules } from '../config/permissions';

// Create the Auth Context
const AuthContext = createContext(null);

/**
 * AuthProvider Component
 * Provides authentication state and role-based permission functions
 */
export const AuthProvider = ({ children }) => {
  const dispatch = useDispatch();
  const { user: reduxUser, tenant, token, isAuthenticated } = useSelector((state) => state.auth);
  
  // Local state for user with role information
  const [user, setUser] = useState(null);

  // Initialize user state from Redux or localStorage
  useEffect(() => {
    if (reduxUser) {
      setUser(reduxUser);
    } else {
      // Try to get user from localStorage
      const storedUser = authService.getCurrentUser();
      if (storedUser) {
        setUser(storedUser);
      } else {
        setUser(null);
      }
    }
  }, [reduxUser]);

  /**
   * Login function with role support
   * @param {string} email - User email
   * @param {string} password - User password
   * @param {string} role - Selected role
   * @returns {Promise} Login response
   */
  const login = async (email, password, role) => {
    const response = await authService.login(email, password, role);
    
    // Update Redux store
    dispatch(setCredentials({
      user: response.user,
      tenant: response.tenant,
      token: response.token
    }));
    
    // Update local state
    setUser(response.user);
    
    return response;
  };

  /**
   * Logout function
   */
  const logout = () => {
    dispatch(logoutAction());
    setUser(null);
  };

  /**
   * Check if user has permission to access a module
   * @param {string} module - Module identifier
   * @returns {boolean} True if user has permission
   */
  const hasPermission = (module) => {
    if (!user || !user.rol) {
      return false;
    }
    return checkPermission(user.rol, module);
  };

  /**
   * Check if user can access a specific route
   * @param {string} route - Route path
   * @returns {boolean} True if user can access the route
   */
  const canAccess = (route) => {
    if (!user || !user.rol) {
      return false;
    }
    return checkRouteAccess(user.rol, route);
  };

  /**
   * Get all modules available to the current user
   * @returns {Array<string>} Array of module identifiers
   */
  const getAvailableModulesForUser = () => {
    if (!user || !user.rol) {
      return [];
    }
    return getAvailableModules(user.rol);
  };

  /**
   * Get current user role
   * @returns {string|null} User role or null
   */
  const getUserRole = () => {
    return user?.rol || null;
  };

  const value = {
    // User and authentication state
    user,
    tenant,
    token,
    isAuthenticated,
    
    // Authentication functions
    login,
    logout,
    
    // Permission functions
    hasPermission,
    canAccess,
    getAvailableModules: getAvailableModulesForUser,
    getUserRole,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

/**
 * Custom hook to use the Auth Context
 * @returns {Object} Auth context value
 */
export const useAuth = () => {
  const context = useContext(AuthContext);
  
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  
  return context;
};

export default AuthContext;
