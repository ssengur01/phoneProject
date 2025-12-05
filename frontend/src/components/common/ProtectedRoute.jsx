import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

/**
 * Protected Route wrapper component
 * Redirects to login if user is not authenticated
 * Redirects to unauthorized page if user doesn't have permission for the route
 * 
 * @param {Object} props - Component props
 * @param {React.ReactNode} props.children - Child components to render if authorized
 * @param {string} props.requiredModule - Optional module identifier required to access this route
 */
const ProtectedRoute = ({ children, requiredModule }) => {
  const { isAuthenticated, canAccess, hasPermission, user } = useAuth();
  const location = useLocation();

  // Check if user is authenticated
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Wait for user to be loaded before checking permissions
  if (!user) {
    return <div>Loading...</div>;
  }

  // If a specific module is required, check permission
  if (requiredModule) {
    if (!hasPermission(requiredModule)) {
      return <Navigate to="/unauthorized" replace />;
    }
  } else {
    // If no specific module is provided, check route-based access
    // This allows checking permission based on the current path
    if (!canAccess(location.pathname)) {
      return <Navigate to="/unauthorized" replace />;
    }
  }

  return children;
};

export default ProtectedRoute;
