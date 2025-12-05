import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Box,
  Divider,
  Chip,
  CircularProgress,
  Alert,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Switch,
  FormControlLabel,
} from '@mui/material';
import {
  CheckCircle as CheckCircleIcon,
  Add as AddIcon,
} from '@mui/icons-material';
import servisService from '../../services/servisService';
import IslemForm from './IslemForm';

const ServisDetail = ({ open, onClose, servisId, onUpdate, notificationEnabled: initialNotificationEnabled = true }) => {
  const [servisData, setServisData] = useState(null);
  const [operations, setOperations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [approving, setApproving] = useState(false);
  const [islemFormOpen, setIslemFormOpen] = useState(false);
  const [notificationEnabled, setNotificationEnabled] = useState(initialNotificationEnabled);

  useEffect(() => {
    if (open && servisId) {
      fetchServisDetail();
      fetchOperations();
      // Load notification preference from localStorage
      const savedPreference = localStorage.getItem(`servis_notification_${servisId}`);
      if (savedPreference !== null) {
        setNotificationEnabled(savedPreference === 'true');
      }
    }
  }, [open, servisId]);

  const handleNotificationToggle = (event) => {
    const newValue = event.target.checked;
    setNotificationEnabled(newValue);
    // Save preference to localStorage
    localStorage.setItem(`servis_notification_${servisId}`, newValue.toString());
  };

  const fetchServisDetail = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await servisService.getById(servisId);
      setServisData(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Servis detayları yüklenirken hata oluştu');
    } finally {
      setLoading(false);
    }
  };

  const fetchOperations = async () => {
    try {
      const data = await servisService.getOperations(servisId);
      setOperations(data);
    } catch (err) {
      console.error('İşlemler yüklenirken hata:', err);
    }
  };

  const handleApprove = async () => {
    try {
      setApproving(true);
      await servisService.approve(servisId);
      await fetchServisDetail();
      if (onUpdate) {
        onUpdate();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Onaylama sırasında hata oluştu');
    } finally {
      setApproving(false);
    }
  };

  const handleIslemSuccess = () => {
    fetchOperations();
    if (onUpdate) {
      onUpdate();
    }
  };

  const handleClose = () => {
    setServisData(null);
    setOperations([]);
    setError(null);
    onClose();
  };

  const calculateTotalCost = () => {
    return operations.reduce((total, op) => total + (op.maliyet || 0), 0);
  };

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleDateString('tr-TR');
  };

  const formatDateTime = (dateString) => {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleString('tr-TR');
  };

  const statusColors = {
    'Giriş': 'info',
    'Tespit': 'warning',
    'Onay': 'secondary',
    'Tamam': 'success',
    'İade': 'error',
  };

  return (
    <>
      <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth>
        <DialogTitle>Servis Detayları</DialogTitle>
        <DialogContent>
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

          {!loading && !error && servisData && (
            <Box>
              {/* Service Status */}
              <Box mb={3}>
                <Chip
                  label={servisData.durum}
                  color={statusColors[servisData.durum] || 'default'}
                  sx={{ mb: 2 }}
                />
                {servisData.onaylandiMi && (
                  <Chip
                    icon={<CheckCircleIcon />}
                    label="Onaylandı"
                    color="success"
                    sx={{ ml: 1, mb: 2 }}
                  />
                )}
              </Box>

              {/* Customer Information */}
              <Typography variant="h6" gutterBottom>
                Müşteri Bilgileri
              </Typography>
              <Box mb={2}>
                <Typography variant="body2">
                  <strong>Ad Soyad:</strong> {servisData.musteriBilgisi?.adSoyad || '-'}
                </Typography>
                <Typography variant="body2">
                  <strong>Telefon:</strong> {servisData.musteriBilgisi?.telefon || '-'}
                </Typography>
                <Typography variant="body2">
                  <strong>E-posta:</strong> {servisData.musteriBilgisi?.email || '-'}
                </Typography>
                <Typography variant="body2">
                  <strong>Kimlik No:</strong> {servisData.musteriBilgisi?.kimlikNo || '-'}
                </Typography>
              </Box>

              <Divider sx={{ my: 2 }} />

              {/* Device Information */}
              <Typography variant="h6" gutterBottom>
                Cihaz Bilgileri
              </Typography>
              <Box mb={2}>
                <Typography variant="body2">
                  <strong>IMEI:</strong> {servisData.cihazImei || '-'}
                </Typography>
                <Typography variant="body2">
                  <strong>Arıza Açıklaması:</strong> {servisData.arizaAciklamasi || '-'}
                </Typography>
                <Typography variant="body2">
                  <strong>Kayıt Tarihi:</strong> {formatDate(servisData.kayitTarihi)}
                </Typography>
                {servisData.tamamlanmaTarihi && (
                  <Typography variant="body2">
                    <strong>Tamamlanma Tarihi:</strong> {formatDate(servisData.tamamlanmaTarihi)}
                  </Typography>
                )}
              </Box>

              <Divider sx={{ my: 2 }} />

              {/* Service Information */}
              <Typography variant="h6" gutterBottom>
                Servis Bilgileri
              </Typography>
              <Box mb={2}>
                {servisData.islemPersoneli && (
                  <Typography variant="body2">
                    <strong>Teknisyen:</strong> {servisData.islemPersoneli}
                  </Typography>
                )}
                {servisData.ucretTeklifi && (
                  <Typography variant="body2">
                    <strong>Ücret Teklifi:</strong> {servisData.ucretTeklifi.toFixed(2)} ₺
                  </Typography>
                )}
              </Box>

              <Divider sx={{ my: 2 }} />

              {/* Operations List */}
              <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                <Typography variant="h6">
                  Servis İşlemleri
                </Typography>
                <Button
                  variant="outlined"
                  size="small"
                  startIcon={<AddIcon />}
                  onClick={() => setIslemFormOpen(true)}
                >
                  İşlem Ekle
                </Button>
              </Box>

              {operations.length === 0 ? (
                <Alert severity="info">Henüz işlem kaydı bulunmamaktadır.</Alert>
              ) : (
                <TableContainer component={Paper} variant="outlined">
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>Tarih</TableCell>
                        <TableCell>İşlem Tipi</TableCell>
                        <TableCell>Açıklama</TableCell>
                        <TableCell>Yedek Parça</TableCell>
                        <TableCell align="right">Maliyet</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {operations.map((operation) => (
                        <TableRow key={operation.id}>
                          <TableCell>{formatDateTime(operation.islemTarihi)}</TableCell>
                          <TableCell>{operation.islemTipi}</TableCell>
                          <TableCell>{operation.aciklama}</TableCell>
                          <TableCell>{operation.kullanilanYedekParca || '-'}</TableCell>
                          <TableCell align="right">
                            {operation.maliyet?.toFixed(2)} ₺
                          </TableCell>
                        </TableRow>
                      ))}
                      <TableRow>
                        <TableCell colSpan={4} align="right">
                          <strong>Toplam Maliyet:</strong>
                        </TableCell>
                        <TableCell align="right">
                          <strong>{calculateTotalCost().toFixed(2)} ₺</strong>
                        </TableCell>
                      </TableRow>
                    </TableBody>
                  </Table>
                </TableContainer>
              )}

              <Divider sx={{ my: 2 }} />

              {/* Notification Toggle */}
              <Box>
                <FormControlLabel
                  control={
                    <Switch
                      checked={notificationEnabled}
                      onChange={handleNotificationToggle}
                    />
                  }
                  label="Müşteriye durum güncellemelerini bildir"
                />
                <Typography variant="caption" display="block" color="text.secondary">
                  Servis durumu değiştiğinde müşteriye SMS/E-posta gönderilir
                </Typography>
              </Box>

              {/* Approval Section */}
              {!servisData.onaylandiMi && servisData.durum === 'Onay' && (
                <Box mt={3}>
                  <Alert severity="warning" sx={{ mb: 2 }}>
                    Bu servis kaydı henüz onaylanmamıştır. Onaylamak için aşağıdaki butona tıklayın.
                  </Alert>
                  <Button
                    variant="contained"
                    color="success"
                    startIcon={<CheckCircleIcon />}
                    onClick={handleApprove}
                    disabled={approving}
                    fullWidth
                  >
                    {approving ? 'Onaylanıyor...' : 'Servisi Onayla'}
                  </Button>
                </Box>
              )}
            </Box>
          )}
        </DialogContent>

        <DialogActions>
          <Button onClick={handleClose}>Kapat</Button>
        </DialogActions>
      </Dialog>

      <IslemForm
        open={islemFormOpen}
        onClose={() => setIslemFormOpen(false)}
        onSuccess={handleIslemSuccess}
        servisKayitId={servisId}
      />
    </>
  );
};

export default ServisDetail;
