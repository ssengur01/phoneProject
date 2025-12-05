import { useState, useEffect } from 'react';
import { Box, Paper, Typography, IconButton, Collapse, Alert, Divider } from '@mui/material';
import { Close as CloseIcon, Warning as WarningIcon, Phone as PhoneIcon } from '@mui/icons-material';
import tenantService from '../../services/tenantService';

const SubscriptionWarning = () => {
  const [tenant, setTenant] = useState(null);
  const [daysRemaining, setDaysRemaining] = useState(null);
  const [showWarning, setShowWarning] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    fetchTenantData();
  }, []);

  const fetchTenantData = async () => {
    try {
      const data = await tenantService.getCurrentTenant();
      setTenant(data);

      // SuperAdmin doesn't need subscription warnings
      if (data.id === 'superadmin' || data.abonelikTipi === 'Unlimited') {
        return;
      }

      if (data.bitisTarihi) {
        const endDate = new Date(data.bitisTarihi);
        const today = new Date();
        
        // Reset time to midnight for accurate day calculation
        endDate.setHours(0, 0, 0, 0);
        today.setHours(0, 0, 0, 0);
        
        const diffTime = endDate - today;
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        setDaysRemaining(diffDays);

        // Show warning if 10 days or less remaining OR already expired
        if (diffDays <= 10) {
          setShowWarning(true);
        }
      }
    } catch (err) {
      console.error('Tenant bilgileri yüklenirken hata:', err);
    }
  };

  const handleDismiss = () => {
    setDismissed(true);
  };

  if (!showWarning || dismissed || !tenant || daysRemaining === null) {
    return null;
  }

  const getWarningColor = () => {
    if (daysRemaining < 0) return 'error'; // Expired
    if (daysRemaining === 0) return 'error'; // Expires today
    if (daysRemaining <= 3) return 'error';
    if (daysRemaining <= 7) return 'warning';
    return 'info';
  };

  const getWarningMessage = () => {
    if (daysRemaining < 0) {
      const expiredDays = Math.abs(daysRemaining);
      return `Aboneliğiniz ${expiredDays} gün önce sona erdi!`;
    }
    if (daysRemaining === 0) {
      return 'Aboneliğiniz bugün sona eriyor!';
    }
    if (daysRemaining === 1) {
      return 'Aboneliğiniz yarın sona eriyor!';
    }
    return `Aboneliğinizin bitmesine ${daysRemaining} gün kaldı!`;
  };

  return (
    <Collapse in={!dismissed}>
      <Box
        sx={{
          position: 'fixed',
          bottom: 20,
          right: 20,
          zIndex: 1300,
          maxWidth: 400,
        }}
      >
        <Paper
          elevation={6}
          sx={{
            p: 2,
            backgroundColor: getWarningColor() === 'error' ? '#ffebee' : 
                           getWarningColor() === 'warning' ? '#fff3e0' : '#e3f2fd',
            border: `2px solid ${
              getWarningColor() === 'error' ? '#f44336' :
              getWarningColor() === 'warning' ? '#ff9800' : '#2196f3'
            }`,
          }}
        >
          <Box display="flex" alignItems="flex-start" gap={1}>
            <WarningIcon
              sx={{
                color: getWarningColor() === 'error' ? '#f44336' :
                       getWarningColor() === 'warning' ? '#ff9800' : '#2196f3',
                mt: 0.5,
              }}
            />
            <Box flex={1}>
              <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
                Abonelik Uyarısı
              </Typography>
              <Typography variant="body2" gutterBottom>
                {getWarningMessage()}
              </Typography>
              <Typography variant="caption" color="text.secondary" display="block" gutterBottom>
                Aboneliğinizi yenilemek için lütfen destek ekibi ile iletişime geçin:
              </Typography>
              
              <Divider sx={{ my: 1 }} />
              
              <Box sx={{ mt: 1 }}>
                <Box display="flex" alignItems="center" gap={0.5} mb={0.5}>
                  <PhoneIcon sx={{ fontSize: 14, color: 'text.secondary' }} />
                  <Typography variant="caption" fontWeight="bold">
                    Murat Yakar
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    - 0555 653 96 07
                  </Typography>
                </Box>
                <Box display="flex" alignItems="center" gap={0.5}>
                  <PhoneIcon sx={{ fontSize: 14, color: 'text.secondary' }} />
                  <Typography variant="caption" fontWeight="bold">
                    Şevval Şengür
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    - 0543 581 86 68
                  </Typography>
                </Box>
              </Box>
            </Box>
            <IconButton size="small" onClick={handleDismiss}>
              <CloseIcon fontSize="small" />
            </IconButton>
          </Box>
        </Paper>
      </Box>
    </Collapse>
  );
};

export default SubscriptionWarning;
