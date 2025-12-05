import { useEffect, useState, useMemo } from 'react';
import { useAuth } from '../contexts/AuthContext';
import authService from '../services/authService';
import envanterService from '../services/envanterService';
import ikinciElService from '../services/ikinciElService';
import servisService from '../services/servisService';
import GoalsCard from '../components/dashboard/GoalsCard';
import './Dashboard.css';

/**
 * Dashboard page component
 */
const Dashboard = () => {
  const { user, getUserRole } = useAuth();
  const tenant = authService.getCurrentTenant();
  const userRole = getUserRole();
  const [currentTime, setCurrentTime] = useState(new Date());

  // If SuperAdmin, show a simple welcome message
  if (userRole === 'SuperAdmin') {
    return (
      <div className="dashboard-container">
        <div className="dashboard-header">
          <div className="welcome-section">
            <h1 className="dashboard-title">
              Hoş Geldiniz, {user?.ad} {user?.soyad}
            </h1>
            <p className="dashboard-subtitle">Super Admin Panel</p>
          </div>
        </div>
        <div className="info-section">
          <div className="info-card">
            <h3>🔐 Super Admin Dashboard</h3>
            <p>Super Admin paneline erişmek için yan menüden "Super Admin" seçeneğini kullanabilirsiniz.</p>
            <ul>
              <li>Kullanıcı Rolü: <strong>{user?.rol || 'N/A'}</strong></li>
              <li>Email: <strong>{user?.email || 'N/A'}</strong></li>
              <li>Durum: <strong className="status-active">Aktif</strong></li>
            </ul>
          </div>
        </div>
      </div>
    );
  }
  
  // All available stats
  const allStats = [
    { id: 'envanter', label: 'Toplam Envanter', value: '0', icon: '📦', color: '#1976d2', loading: true, roles: ['Admin', 'Personel'] },
    { id: 'ikinciel', label: 'İkinci El İşlemler', value: '0', icon: '🔄', color: '#388e3c', loading: true, roles: ['Admin', 'Personel'] },
    { id: 'servis', label: 'Aktif Servisler', value: '0', icon: '🔧', color: '#f57c00', loading: true, roles: ['Admin', 'Teknisyen'] },
    { id: 'satislar', label: 'Bugünkü Satışlar', value: '0', icon: '💰', color: '#7b1fa2', loading: true, roles: ['Admin', 'Personel'] },
  ];
  
  // Filter stats based on user role using useMemo
  const initialStats = useMemo(() => {
    if (!userRole) return allStats;
    return allStats.filter(stat => stat.roles.includes(userRole));
  }, [userRole]);
  
  const [stats, setStats] = useState(initialStats);

  // Update stats when userRole changes
  useEffect(() => {
    if (!userRole) {
      setStats(allStats);
    } else {
      setStats(allStats.filter(stat => stat.roles.includes(userRole)));
    }
  }, [userRole]);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  const fetchDashboardStats = async () => {
    try {
      // Get current filtered stats based on user role
      const currentStats = userRole 
        ? allStats.filter(stat => stat.roles.includes(userRole))
        : allStats;
        
      const needsEnvanter = currentStats.some(s => s.id === 'envanter' || s.id === 'ikinciel' || s.id === 'satislar');
      const needsIkinciEl = currentStats.some(s => s.id === 'ikinciel' || s.id === 'satislar');
      const needsServis = currentStats.some(s => s.id === 'servis');

      // Fetch only the data needed for the user's role
      const promises = [];
      if (needsEnvanter) promises.push(envanterService.getAll().catch(() => []));
      else promises.push(Promise.resolve([]));
      
      if (needsIkinciEl) promises.push(ikinciElService.getAll().catch(() => []));
      else promises.push(Promise.resolve([]));
      
      if (needsServis) promises.push(servisService.getAll().catch(() => []));
      else promises.push(Promise.resolve([]));

      const [envanterData, ikinciElData, servisData] = await Promise.all(promises);

      // Calculate stats
      const totalEnvanter = envanterData.reduce((sum, item) => sum + (item.stokAdedi || 0), 0);
      const totalIkinciEl = ikinciElData.length;
      const activeServis = servisData.filter(
        (s) => s.durum !== 'Tamam' && s.durum !== 'İade'
      ).length;

      // Count today's sales
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const todaySales = ikinciElData.filter((item) => {
        if (item.islemTipi !== 'Satım') return false;
        const itemDate = new Date(item.islemTarihi);
        itemDate.setHours(0, 0, 0, 0);
        return itemDate.getTime() === today.getTime();
      }).length;

      // Update stats with calculated values
      const updatedStats = currentStats.map(stat => {
        let value = '0';
        if (stat.id === 'envanter') value = totalEnvanter.toString();
        else if (stat.id === 'ikinciel') value = totalIkinciEl.toString();
        else if (stat.id === 'servis') value = activeServis.toString();
        else if (stat.id === 'satislar') value = todaySales.toString();
        
        return { ...stat, value, loading: false };
      });

      setStats(updatedStats);
    } catch (error) {
      console.error('Dashboard stats fetch error:', error);
      // Keep showing 0 values on error
      setStats((prev) => prev.map((stat) => ({ ...stat, loading: false })));
    }
  };

  const formatDate = (date) => {
    return date.toLocaleDateString('tr-TR', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const formatTime = (date) => {
    return date.toLocaleTimeString('tr-TR', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  };

  // All available quick actions
  const allQuickActions = [
    { label: 'Yeni Ürün Ekle', icon: '➕', path: '/envanter', color: '#1976d2', roles: ['Admin', 'Personel'] },
    { label: 'İkinci El İşlem', icon: '🔄', path: '/ikinciel', color: '#388e3c', roles: ['Admin', 'Personel'] },
    { label: 'Servis Kaydı', icon: '🔧', path: '/servis', color: '#f57c00', roles: ['Admin', 'Teknisyen'] },
    { label: 'Rapor Görüntüle', icon: '📊', path: '/reports', color: '#7b1fa2', roles: ['Admin'] },
  ];
  
  // Filter quick actions based on user role
  const quickActions = userRole 
    ? allQuickActions.filter(action => action.roles.includes(userRole))
    : allQuickActions;

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <div className="welcome-section">
          <h1 className="dashboard-title">
            Hoş Geldiniz, {user?.ad} {user?.soyad}
          </h1>
          <p className="dashboard-subtitle">{tenant?.firmaAdı}</p>
        </div>
        <div className="datetime-section">
          <div className="date-display">{formatDate(currentTime)}</div>
          <div className="time-display">{formatTime(currentTime)}</div>
        </div>
      </div>

      <div className="stats-grid">
        {stats.map((stat, index) => (
          <div key={index} className="stat-card" style={{ borderTopColor: stat.color }}>
            <div className="stat-icon" style={{ backgroundColor: `${stat.color}15` }}>
              <span style={{ color: stat.color }}>{stat.icon}</span>
            </div>
            <div className="stat-content">
              <div className="stat-value">
                {stat.loading ? (
                  <span className="loading-dots">...</span>
                ) : (
                  stat.value
                )}
              </div>
              <div className="stat-label">{stat.label}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="quick-actions-section">
        <h2 className="section-title">Hızlı İşlemler</h2>
        <div className="quick-actions-grid">
          {quickActions.map((action, index) => (
            <a
              key={index}
              href={action.path}
              className="quick-action-card"
              style={{ borderLeftColor: action.color }}
            >
              <div className="action-icon" style={{ backgroundColor: `${action.color}15` }}>
                <span style={{ color: action.color }}>{action.icon}</span>
              </div>
              <div className="action-label">{action.label}</div>
            </a>
          ))}
        </div>
      </div>

      <div className="info-section">
        <div className="info-card">
          <h3>📌 Sistem Bilgileri</h3>
          <ul>
            <li>Abonelik Tipi: <strong>{tenant?.abonelikTipi || 'N/A'}</strong></li>
            <li>Kullanıcı Rolü: <strong>{user?.rol || 'N/A'}</strong></li>
            <li>Durum: <strong className="status-active">Aktif</strong></li>
          </ul>
        </div>
        <GoalsCard />
      </div>
    </div>
  );
};

export default Dashboard;
