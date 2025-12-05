import { useMemo } from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { MODULES } from '../../config/permissions';
import './Sidebar.css';

/**
 * Sidebar component with role-based navigation menu
 */
const Sidebar = () => {
  const { user, tenant, hasPermission } = useAuth();

  // All available menu items with their required module permissions
  const allMenuItems = [
    { path: '/superadmin', label: '🔧 Super Admin Panel', icon: '👑', module: MODULES.SUPER_ADMIN },
    { path: '/dashboard', label: 'Ana Sayfa', icon: '🏠', module: MODULES.DASHBOARD },
    { path: '/envanter', label: 'Envanter', icon: '📦', module: MODULES.ENVANTER },
    { path: '/imei-sorgulama', label: 'IMEI Sorgulama', icon: '🔍', module: MODULES.DASHBOARD, requiresPremium: true, excludeRoles: ['Teknisyen'] },
    { path: '/sifirislem', label: 'Sıfır İşlemler', icon: '📱', module: MODULES.SIFIR_ISLEM },
    { path: '/ikinciel', label: 'İkinci El', icon: '🔄', module: MODULES.IKINCI_EL },
    { path: '/servis', label: 'Servis', icon: '🔧', module: MODULES.SERVIS },
    { path: '/yedekparca', label: 'Yedek Parça Envanteri', icon: '🔩', module: MODULES.YEDEK_PARCA },
    { path: '/kasa', label: 'Kasa', icon: '💰', module: MODULES.KASA },
    { path: '/reports', label: 'Raporlar', icon: '📊', module: MODULES.RAPORLAR },
    { path: '/settings', label: 'Ayarlar', icon: '⚙️', module: MODULES.AYARLAR },
  ];

  // Filter menu items based on user's role permissions and subscription
  // useMemo ensures this recalculates when user role or tenant changes
  const menuItems = useMemo(() => {
    if (!user || !user.rol) {
      return [];
    }
    
    return allMenuItems.filter(item => {
      // Check role permission
      if (!hasPermission(item.module)) {
        return false;
      }
      
      // Check if role is excluded from this menu item
      if (item.excludeRoles && item.excludeRoles.includes(user.rol)) {
        return false;
      }
      
      // Check subscription for premium features (SuperAdmin bypass)
      if (item.requiresPremium && user.rol !== 'SuperAdmin') {
        const abonelikTipi = tenant?.abonelikTipi || '';
        // Hide if subscription is "Temel" or "Basic"
        if (abonelikTipi.toLowerCase() === 'temel' || abonelikTipi.toLowerCase() === 'basic') {
          return false;
        }
      }
      
      return true;
    });
  }, [user?.rol, tenant?.abonelikTipi]); // Depend on role and subscription type

  // Get role badge color based on user role
  const getRoleBadgeColor = (role) => {
    switch (role) {
      case 'SuperAdmin':
        return '#9333ea'; // Purple
      case 'Admin':
        return '#ef4444'; // Red
      case 'Personel':
        return '#3b82f6'; // Blue
      case 'Teknisyen':
        return '#22c55e'; // Green
      default:
        return '#6b7280'; // Gray
    }
  };

  return (
    <aside className="sidebar">
      {/* User info section with role badge */}
      {user && (
        <div className="sidebar-user-info">
          <div className="user-details">
            <span className="user-name">{user.ad} {user.soyad}</span>
            <span 
              className="role-badge" 
              style={{ backgroundColor: getRoleBadgeColor(user.rol) }}
            >
              {user.rol}
            </span>
          </div>
        </div>
      )}

      <nav className="sidebar-nav">
        <ul className="menu-list">
          {menuItems.map((item) => (
            <li key={item.path}>
              <NavLink
                to={item.path}
                className={({ isActive }) =>
                  isActive ? 'menu-item active' : 'menu-item'
                }
              >
                <span className="menu-icon">{item.icon}</span>
                <span className="menu-label">{item.label}</span>
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  );
};

export default Sidebar;
