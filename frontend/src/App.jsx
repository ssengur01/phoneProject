import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import Layout from './components/common/Layout';
import ProtectedRoute from './components/common/ProtectedRoute';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Envanter from './pages/Envanter';
import IkinciEl from './pages/IkinciEl';
import Servis from './pages/Servis';
import Kasa from './pages/Kasa';
import SifirIslem from './pages/SifirIslem';
import Reports from './pages/Reports';
import Settings from './pages/Settings';
import YedekParcaEnvanteri from './pages/YedekParcaEnvanteri';
import ImeiSorgulama from './pages/ImeiSorgulama';
import SuperAdminDashboard from './pages/SuperAdminDashboard';
import Unauthorized from './pages/Unauthorized';
import { MODULES } from './config/permissions';
import './App.css';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
        {/* Public routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/unauthorized" element={<Unauthorized />} />

        {/* Protected routes with role-based access control */}
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="/dashboard" replace />} />
          
          {/* Dashboard - All roles can access */}
          <Route 
            path="dashboard" 
            element={
              <ProtectedRoute requiredModule={MODULES.DASHBOARD}>
                <Dashboard />
              </ProtectedRoute>
            } 
          />
          
          {/* Envanter - Admin and Personel only */}
          <Route 
            path="envanter" 
            element={
              <ProtectedRoute requiredModule={MODULES.ENVANTER}>
                <Envanter />
              </ProtectedRoute>
            } 
          />
          
          {/* İkinci El - Admin and Personel only */}
          <Route 
            path="ikinciel" 
            element={
              <ProtectedRoute requiredModule={MODULES.IKINCI_EL}>
                <IkinciEl />
              </ProtectedRoute>
            } 
          />
          
          {/* Servis - Admin and Teknisyen only */}
          <Route 
            path="servis" 
            element={
              <ProtectedRoute requiredModule={MODULES.SERVIS}>
                <Servis />
              </ProtectedRoute>
            } 
          />
          
          {/* Kasa - Admin only */}
          <Route 
            path="kasa" 
            element={
              <ProtectedRoute requiredModule={MODULES.KASA}>
                <Kasa />
              </ProtectedRoute>
            } 
          />
          
          {/* Sıfır İşlem - Admin and Personel only */}
          <Route 
            path="sifirislem" 
            element={
              <ProtectedRoute requiredModule={MODULES.SIFIR_ISLEM}>
                <SifirIslem />
              </ProtectedRoute>
            } 
          />
          
          {/* Yedek Parça Envanteri - Admin and Personel only */}
          <Route 
            path="yedekparca" 
            element={
              <ProtectedRoute requiredModule={MODULES.YEDEK_PARCA}>
                <YedekParcaEnvanteri />
              </ProtectedRoute>
            } 
          />
          
          {/* IMEI Sorgulama - Admin and Personel only (Premium/Enterprise) */}
          <Route 
            path="imei-sorgulama" 
            element={
              <ProtectedRoute requiredModule={MODULES.DASHBOARD}>
                <ImeiSorgulama />
              </ProtectedRoute>
            } 
          />
          
          {/* Super Admin Dashboard - SuperAdmin only */}
          <Route 
            path="superadmin" 
            element={
              <ProtectedRoute requiredModule={MODULES.SUPER_ADMIN}>
                <SuperAdminDashboard />
              </ProtectedRoute>
            } 
          />
          
          {/* Reports - Admin only */}
          <Route 
            path="reports" 
            element={
              <ProtectedRoute requiredModule={MODULES.RAPORLAR}>
                <Reports />
              </ProtectedRoute>
            } 
          />
          
          {/* Settings/Ayarlar - Admin only */}
          <Route 
            path="settings" 
            element={
              <ProtectedRoute requiredModule={MODULES.AYARLAR}>
                <Settings />
              </ProtectedRoute>
            } 
          />
        </Route>
      </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
