import { Box, Typography, Paper, Tabs, Tab } from '@mui/material';
import { useState } from 'react';
import TenantSettings from '../components/tenant/TenantSettings';
import KullaniciYonetimi from '../components/settings/KullaniciYonetimi';
import PersonelYonetimi from '../components/settings/PersonelYonetimi';

const Settings = () => {
  const [activeTab, setActiveTab] = useState(0);

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  return (
    <Box p={3}>
      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography variant="h4" fontWeight="bold" gutterBottom>
          Ayarlar
        </Typography>
        <Tabs value={activeTab} onChange={handleTabChange}>
          <Tab label="Şirket Bilgileri" />
          <Tab label="Kullanıcı Yönetimi" />
          <Tab label="Personel Yönetimi" />
        </Tabs>
      </Paper>

      {activeTab === 0 && <TenantSettings />}
      {activeTab === 1 && <KullaniciYonetimi />}
      {activeTab === 2 && <PersonelYonetimi />}
    </Box>
  );
};

export default Settings;
