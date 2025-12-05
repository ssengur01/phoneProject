import { useState } from 'react';
import {
  Card,
  CardContent,
  CardActions,
  Typography,
  Chip,
  Box,
  Button,
  Menu,
  MenuItem,
  IconButton,
} from '@mui/material';
import {
  MoreVert as MoreVertIcon,
  Person as PersonIcon,
  Phone as PhoneIcon,
  Build as BuildIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
} from '@mui/icons-material';
import servisService from '../../services/servisService';
import ServisDetail from './ServisDetail';

const ServisCard = ({ record, onStatusUpdate, onEdit, onDelete }) => {
  const [anchorEl, setAnchorEl] = useState(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [updating, setUpdating] = useState(false);

  // Get notification preference from localStorage
  const getNotificationPreference = () => {
    const savedPreference = localStorage.getItem(`servis_notification_${record.id}`);
    return savedPreference !== null ? savedPreference === 'true' : true;
  };

  const statusColors = {
    'Giriş': 'info',
    'Tespit': 'warning',
    'Onay': 'secondary',
    'Tamam': 'success',
    'İade': 'error',
  };

  const statusTransitions = {
    'Giriş': ['Tespit'],
    'Tespit': ['Onay', 'İade'],
    'Onay': ['Tamam', 'İade'],
    'Tamam': [],
    'İade': [],
  };

  const handleMenuOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleStatusChange = async (newStatus) => {
    try {
      setUpdating(true);
      const notificationEnabled = getNotificationPreference();
      await servisService.updateStatus(record.id, newStatus, notificationEnabled);
      handleMenuClose();
      if (onStatusUpdate) {
        onStatusUpdate();
      }
    } catch (err) {
      console.error('Durum güncellenirken hata:', err);
      alert(err.response?.data?.message || 'Durum güncellenirken hata oluştu');
    } finally {
      setUpdating(false);
    }
  };

  const handleDetailOpen = () => {
    setDetailOpen(true);
  };

  const handleDetailClose = () => {
    setDetailOpen(false);
  };

  const availableTransitions = statusTransitions[record.durum] || [];

  return (
    <>
      <Card 
        sx={{ 
          position: 'relative',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          borderRadius: 2,
          transition: 'all 0.3s ease',
          '&:hover': {
            boxShadow: 6,
            transform: 'translateY(-4px)',
          }
        }}
        elevation={2}
      >
        <CardContent sx={{ flexGrow: 1, pb: 1 }}>
          <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={2}>
            <Chip
              label={record.durum}
              color={statusColors[record.durum] || 'default'}
              size="medium"
              sx={{ fontWeight: 600 }}
            />
            {availableTransitions.length > 0 && (
              <IconButton
                size="small"
                onClick={handleMenuOpen}
                disabled={updating}
                sx={{ mt: -0.5 }}
              >
                <MoreVertIcon />
              </IconButton>
            )}
          </Box>

          <Box display="flex" alignItems="center" gap={1.5} mb={2}>
            <PersonIcon fontSize="medium" color="primary" />
            <Typography variant="h6" fontWeight="600">
              {record.musteriBilgisi?.adSoyad || 'Müşteri bilgisi yok'}
            </Typography>
          </Box>

          <Box display="flex" alignItems="center" gap={1.5} mb={1.5}>
            <PhoneIcon fontSize="small" color="action" />
            <Typography variant="body2" color="text.secondary">
              {record.musteriBilgisi?.telefon || '-'}
            </Typography>
          </Box>

          <Box display="flex" alignItems="center" gap={1.5} mb={2}>
            <BuildIcon fontSize="small" color="action" />
            <Typography variant="body2" color="text.secondary">
              IMEI: {record.cihazImei || '-'}
            </Typography>
          </Box>

          <Box 
            sx={{ 
              backgroundColor: '#f5f5f5', 
              p: 2, 
              borderRadius: 1.5,
              mb: 2
            }}
          >
            <Typography variant="caption" color="text.secondary" display="block" mb={0.5}>
              Arıza Açıklaması
            </Typography>
            <Typography variant="body2" fontWeight="500">
              {record.arizaAciklamasi || '-'}
            </Typography>
          </Box>

          {(record.islemPersoneli || record.ucretTeklifi) && (
            <Box display="flex" flexDirection="column" gap={1}>
              {record.islemPersoneli && (
                <Box display="flex" justifyContent="space-between">
                  <Typography variant="caption" color="text.secondary">
                    Teknisyen:
                  </Typography>
                  <Typography variant="body2" fontWeight="500">
                    {record.islemPersoneli}
                  </Typography>
                </Box>
              )}

              {record.ucretTeklifi && (
                <Box display="flex" justifyContent="space-between">
                  <Typography variant="caption" color="text.secondary">
                    Ücret Teklifi:
                  </Typography>
                  <Typography variant="body2" fontWeight="600" color="primary">
                    {record.ucretTeklifi.toLocaleString('tr-TR', {
                      style: 'currency',
                      currency: 'TRY',
                    })}
                  </Typography>
                </Box>
              )}
            </Box>
          )}
        </CardContent>

        <CardActions sx={{ pt: 0, pb: 2, px: 2, display: 'flex', gap: 1, flexDirection: 'column' }}>
          <Button 
            size="medium" 
            onClick={handleDetailOpen}
            fullWidth
            variant="outlined"
          >
            Detayları Gör
          </Button>
          <Box display="flex" gap={1} width="100%">
            <Button 
              size="small" 
              onClick={() => onEdit && onEdit(record)}
              fullWidth
              variant="outlined"
              color="primary"
              startIcon={<EditIcon />}
            >
              Düzenle
            </Button>
            <Button 
              size="small" 
              onClick={() => onDelete && onDelete(record.id)}
              fullWidth
              variant="outlined"
              color="error"
              startIcon={<DeleteIcon />}
            >
              Sil
            </Button>
          </Box>
        </CardActions>
      </Card>

      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
      >
        {availableTransitions.map((status) => (
          <MenuItem
            key={status}
            onClick={() => handleStatusChange(status)}
            disabled={updating}
          >
            {status} olarak işaretle
          </MenuItem>
        ))}
      </Menu>

      <ServisDetail
        open={detailOpen}
        onClose={handleDetailClose}
        servisId={record.id}
        onUpdate={onStatusUpdate}
      />
    </>
  );
};

export default ServisCard;
