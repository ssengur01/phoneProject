import { useNavigate } from 'react-router-dom';
import authService from '../../services/authService';
import './Navbar.css';

/**
 * Navbar component with user info and logout
 */
const Navbar = () => {
  const navigate = useNavigate();
  const user = authService.getCurrentUser();
  const tenant = authService.getCurrentTenant();

  const handleLogout = () => {
    authService.logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <h2>MTYS</h2>
      </div>
      <div className="navbar-content">
        <div className="navbar-info">
          <span className="tenant-name">{tenant?.firmaAdı || 'Firma'}</span>
          <span className="user-name">
            {user?.ad} {user?.soyad}
          </span>
          <span className="user-role">{user?.rol}</span>
        </div>
        <button className="logout-btn" onClick={handleLogout}>
          Çıkış
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
