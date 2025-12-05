import { useState, useEffect } from 'react';
import { Box, Tabs, Tab, Badge, CircularProgress, Alert, TextField, InputAdornment } from '@mui/material';
import { Search as SearchIcon } from '@mui/icons-material';
import servisService from '../../services/servisService';
import ServisCard from './ServisCard';

const ServisTabs = ({ refreshTrigger, onEdit, onDelete }) => {
  const [activeTab, setActiveTab] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [serviceRecords, setServiceRecords] = useState({
    'Giriş': [],
    'Tespit': [],
    'Onay': [],
    'Tamam': [],
    'İade': [],
  });
  const [searchQuery, setSearchQuery] = useState('');

  const tabs = [
    { label: 'Giriş', value: 'Giriş' },
    { label: 'Tespit', value: 'Tespit' },
    { label: 'Onay Bekliyor', value: 'Onay' },
    { label: 'Tamamlandı', value: 'Tamam' },
    { label: 'İade', value: 'İade' },
  ];

  useEffect(() => {
    fetchAllServiceRecords();
  }, [refreshTrigger]);

  const fetchAllServiceRecords = async () => {
    try {
      setLoading(true);
      setError(null);

      // Fetch service records for all statuses
      const promises = tabs.map((tab) =>
        servisService.getByDurum(tab.value).catch(() => [])
      );

      const results = await Promise.all(promises);

      const newServiceRecords = {};
      tabs.forEach((tab, index) => {
        newServiceRecords[tab.value] = results[index];
      });

      setServiceRecords(newServiceRecords);
    } catch (err) {
      setError(err.response?.data?.message || 'Servis kayıtları yüklenirken hata oluştu');
    } finally {
      setLoading(false);
    }
  };

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  const handleStatusUpdate = async () => {
    // Refresh data after status update
    await fetchAllServiceRecords();
  };

  const currentTabValue = tabs[activeTab].value;
  const allCurrentRecords = serviceRecords[currentTabValue] || [];
  
  // Filter records by customer name search
  const currentRecords = allCurrentRecords.filter((record) => {
    if (!searchQuery.trim()) return true;
    
    const query = searchQuery.toLowerCase().trim();
    const customerName = (record.musteriBilgisi?.adSoyad || '').toLowerCase();
    
    return customerName.includes(query);
  });

  return (
    <Box>
      <Tabs
        value={activeTab}
        onChange={handleTabChange}
        variant="scrollable"
        scrollButtons="auto"
        sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}
      >
        {tabs.map((tab, index) => (
          <Tab
            key={tab.value}
            label={
              <Badge
                badgeContent={serviceRecords[tab.value]?.length || 0}
                color="primary"
                sx={{ '& .MuiBadge-badge': { right: -12, top: 2 } }}
              >
                {tab.label}
              </Badge>
            }
          />
        ))}
      </Tabs>

      {/* Search Box */}
      <Box sx={{ mb: 3 }}>
        <TextField
          fullWidth
          size="small"
          placeholder="Müşteri adı veya soyadı ile ara..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon />
              </InputAdornment>
            ),
          }}
          sx={{ maxWidth: 400 }}
        />
      </Box>

      {loading && (
        <Box display="flex" justifyContent="center" py={4}>
          <CircularProgress />
        </Box>
      )}

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {!loading && !error && (
        <Box>
          {currentRecords.length === 0 ? (
            <Alert severity="info" sx={{ borderRadius: 2 }}>
              {searchQuery.trim() 
                ? 'Arama kriterlerine uygun servis kaydı bulunamadı.' 
                : 'Bu durumda servis kaydı bulunmamaktadır.'}
            </Alert>
          ) : (
            <Box 
              display="grid" 
              gridTemplateColumns={{ xs: '1fr', md: 'repeat(2, 1fr)', lg: 'repeat(3, 1fr)' }}
              gap={3}
            >
              {currentRecords.map((record) => (
                <ServisCard
                  key={record.id}
                  record={record}
                  onStatusUpdate={handleStatusUpdate}
                  onEdit={onEdit}
                  onDelete={onDelete}
                />
              ))}
            </Box>
          )}
        </Box>
      )}
    </Box>
  );
};

export default ServisTabs;
