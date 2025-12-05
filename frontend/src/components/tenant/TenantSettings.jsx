import { useState, useEffect } from 'react';
import {
  Box,
  Paper,
  Typography,
  TextField,
  Button,
  Grid,
  Alert,
  CircularProgress,
  Chip,
} from '@mui/material';
import { Save as SaveIcon } from '@mui/icons-material';
import tenantService from '../../services/tenantService';
import authService from '../../services/authService';

const TenantSettings = () => {
  const [tenant, setTenant] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  
  const currentUser = authService.getCurrentUser();
  const isAdmin = currentUser?.rol === 'Admin';

  const [formData, setFormData] = useState({
    firmaAdi: '',
    faturaAdresi: '',
    vergiNo: '',
  });

  useEffect(() => {
    fetchTenantData();
  }, []);

  const fetchTenantData = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await tenantService.getCurrentTenant();
      setTenant(data);
      setFormData({
        firmaAdi: data.firmaAdi || '',
        faturaAdresi: data.faturaAdresi || '',
        vergiNo: data.vergiNo || '',
      });
    } catch (err) {
      setError(err.response?.data?.message || 'Tenant bilgileri yüklenirken hata oluştu');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!isAdmin) {
      setError('Bu işlem için yetkiniz yok');
      return;
    }

    try {
      setSaving(true);
      setError(null);
      setSuccess(false);
      
      const updatedTenant = await tenantService.updateCurrentTenant(formData);
      setTenant(updatedTenant);
      setSuccess(true);
      setIsEditing(false);
      
      // Clear success message after 3 seconds
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Güncelleme sırasında hata oluştu');
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setFormData({
      firmaAdi: tenant.firmaAdi || '',
      faturaAdresi: tenant.faturaAdresi || '',
      vergiNo: tenant.vergiNo || '',
    });
    setIsEditing(false);
    setError(null);
  };

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    const date = new Date(dateString);
    // UTC tarihini kullanarak gün/ay/yıl formatında göster
    const day = String(date.getUTCDate()).padStart(2, '0');
    const month = String(date.getUTCMonth() + 1).padStart(2, '0');
    const year = date.getUTCFullYear();
    return `${day}.${month}.${year}`;
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  if (!tenant) {
    return (
      <Alert severity="error">
        Tenant bilgileri yüklenemedi
      </Alert>
    );
  }

  return (
    <Box>
      <Paper sx={{ p: 3 }}>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
          <Typography variant="h5" component="h2">
            İşletme Ayarları
          </Typography>
          <Box display="flex" gap={1} alignItems="center">
            <Chip
              label={tenant.aktifMi ? 'Aktif' : 'Pasif'}
              color={tenant.aktifMi ? 'success' : 'error'}
              size="small"
            />
            <Chip
              label={tenant.abonelikTipi || 'Basic'}
              color="primary"
              size="small"
            />
          </Box>
        </Box>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
            {error}
          </Alert>
        )}

        {success && (
          <Alert severity="success" sx={{ mb: 2 }} onClose={() => setSuccess(false)}>
            Bilgiler başarıyla güncellendi
          </Alert>
        )}

        <form onSubmit={handleSubmit}>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Firma Adı"
                name="firmaAdi"
                value={formData.firmaAdi}
                onChange={handleInputChange}
                disabled={!isAdmin || !isEditing}
                required
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Vergi No"
                name="vergiNo"
                value={formData.vergiNo}
                onChange={handleInputChange}
                disabled={!isAdmin || !isEditing}
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Fatura Adresi"
                name="faturaAdresi"
                value={formData.faturaAdresi}
                onChange={handleInputChange}
                disabled={!isAdmin || !isEditing}
                multiline
                rows={3}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Abonelik Tipi"
                value={tenant.abonelikTipi || 'Basic'}
                disabled
                helperText="Abonelik tipini değiştirmek için destek ile iletişime geçin"
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Abonelik Başlangıç Tarihi"
                value={formatDate(tenant.baslangicTarihi)}
                disabled
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Abonelik Bitiş Tarihi"
                value={formatDate(tenant.bitisTarihi)}
                disabled
                helperText="Abonelik yenilemek için destek ile iletişime geçin"
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Durum"
                value={tenant.aktifMi ? 'Aktif' : 'Pasif'}
                disabled
                helperText="Hesap durumunu değiştirmek için destek ile iletişime geçin"
              />
            </Grid>

            {isAdmin && (
              <Grid item xs={12}>
                <Box display="flex" gap={2} justifyContent="flex-end">
                  {!isEditing ? (
                    <Button
                      variant="contained"
                      onClick={() => setIsEditing(true)}
                    >
                      Düzenle
                    </Button>
                  ) : (
                    <>
                      <Button
                        variant="outlined"
                        onClick={handleCancel}
                        disabled={saving}
                      >
                        İptal
                      </Button>
                      <Button
                        type="submit"
                        variant="contained"
                        startIcon={saving ? <CircularProgress size={20} /> : <SaveIcon />}
                        disabled={saving}
                      >
                        {saving ? 'Kaydediliyor...' : 'Kaydet'}
                      </Button>
                    </>
                  )}
                </Box>
              </Grid>
            )}

            {!isAdmin && (
              <Grid item xs={12}>
                <Alert severity="info">
                  Bu bilgileri görüntüleme yetkiniz var, ancak değişiklik yapmak için Admin yetkisi gereklidir.
                </Alert>
              </Grid>
            )}
          </Grid>
        </form>
      </Paper>
    </Box>
  );
};

export default TenantSettings;
