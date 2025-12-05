/**
 * Permission Configuration for MTYS Role-Based Access Control
 * 
 * This file defines the modules available in the system and the permissions
 * for each role (Admin, Personel, Teknisyen).
 */

// Module definitions - represents all available modules in the system
export const MODULES = {
  SUPER_ADMIN: 'superadmin',
  DASHBOARD: 'dashboard',
  ENVANTER: 'envanter',
  IKINCI_EL: 'ikinciel',
  SERVIS: 'servis',
  SIFIR_ISLEM: 'sifirislem',
  KASA: 'kasa',
  RAPORLAR: 'raporlar',
  AYARLAR: 'ayarlar',
  YEDEK_PARCA: 'yedekparca'
};

// Role-based permissions mapping
// Each role has an array of modules they can access
export const ROLE_PERMISSIONS = {
  SuperAdmin: [
    MODULES.SUPER_ADMIN,
    MODULES.DASHBOARD
  ],
  Admin: [
    MODULES.DASHBOARD,
    MODULES.ENVANTER,
    MODULES.IKINCI_EL,
    MODULES.SERVIS,
    MODULES.SIFIR_ISLEM,
    MODULES.KASA,
    MODULES.RAPORLAR,
    MODULES.AYARLAR,
    MODULES.YEDEK_PARCA
  ],
  Personel: [
    MODULES.DASHBOARD,
    MODULES.ENVANTER,
    MODULES.IKINCI_EL,
    MODULES.SIFIR_ISLEM,
    MODULES.YEDEK_PARCA
  ],
  Teknisyen: [
    MODULES.DASHBOARD,
    MODULES.SERVIS,
    MODULES.YEDEK_PARCA
  ]
};

// Route to module mapping - maps URL paths to module identifiers
export const ROUTE_MODULE_MAP = {
  '/': MODULES.DASHBOARD,
  '/superadmin': MODULES.SUPER_ADMIN,
  '/dashboard': MODULES.DASHBOARD,
  '/envanter': MODULES.ENVANTER,
  '/ikinciel': MODULES.IKINCI_EL,
  '/servis': MODULES.SERVIS,
  '/sifirislem': MODULES.SIFIR_ISLEM,
  '/kasa': MODULES.KASA,
  '/reports': MODULES.RAPORLAR,
  '/raporlar': MODULES.RAPORLAR,
  '/ayarlar': MODULES.AYARLAR,
  '/settings': MODULES.AYARLAR,
  '/yedekparca': MODULES.YEDEK_PARCA,
  '/imei-sorgulama': MODULES.DASHBOARD,
  '/calinti-telefon': MODULES.DASHBOARD
};

// Available roles in the system
export const ROLES = {
  SUPER_ADMIN: 'SuperAdmin',
  ADMIN: 'Admin',
  PERSONEL: 'Personel',
  TEKNISYEN: 'Teknisyen'
};

/**
 * Helper Functions for Permission Checking
 */

/**
 * Check if a role has permission to access a specific module
 * @param {string} role - User role (Admin, Personel, Teknisyen)
 * @param {string} module - Module identifier from MODULES
 * @returns {boolean} - True if role has permission, false otherwise
 */
export const hasPermission = (role, module) => {
  if (!role || !module) {
    return false;
  }

  const permissions = ROLE_PERMISSIONS[role];
  if (!permissions) {
    return false;
  }

  return permissions.includes(module);
};

/**
 * Check if a role can access a specific route
 * @param {string} role - User role (Admin, Personel, Teknisyen)
 * @param {string} path - Route path (e.g., '/envanter', '/kasa')
 * @returns {boolean} - True if role can access the route, false otherwise
 */
export const canAccessRoute = (role, path) => {
  if (!role || !path) {
    return false;
  }

  // Normalize path - remove trailing slash and query parameters
  const normalizedPath = path.split('?')[0].replace(/\/$/, '') || '/';

  // Get the module for this route
  const module = ROUTE_MODULE_MAP[normalizedPath];
  
  if (!module) {
    // If route is not mapped, deny access by default
    return false;
  }

  return hasPermission(role, module);
};

/**
 * Get all modules that a role has access to
 * @param {string} role - User role (Admin, Personel, Teknisyen)
 * @returns {Array<string>} - Array of module identifiers the role can access
 */
export const getAvailableModules = (role) => {
  if (!role) {
    return [];
  }

  const permissions = ROLE_PERMISSIONS[role];
  return permissions || [];
};

/**
 * Get all routes that a role has access to
 * @param {string} role - User role (Admin, Personel, Teknisyen)
 * @returns {Array<string>} - Array of route paths the role can access
 */
export const getAvailableRoutes = (role) => {
  const availableModules = getAvailableModules(role);
  
  return Object.entries(ROUTE_MODULE_MAP)
    .filter(([_, module]) => availableModules.includes(module))
    .map(([route, _]) => route);
};

/**
 * Check if a role is valid
 * @param {string} role - Role to validate
 * @returns {boolean} - True if role is valid, false otherwise
 */
export const isValidRole = (role) => {
  return Object.values(ROLES).includes(role);
};
