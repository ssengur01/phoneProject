import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import Sidebar from './Sidebar';
import SubscriptionWarning from './SubscriptionWarning';
import './Layout.css';

/**
 * Main layout component with navbar and sidebar
 */
const Layout = () => {
  return (
    <div className="layout">
      <Navbar />
      <div className="layout-body">
        <Sidebar />
        <main className="main-content">
          <Outlet />
        </main>
      </div>
      <SubscriptionWarning />
    </div>
  );
};

export default Layout;
