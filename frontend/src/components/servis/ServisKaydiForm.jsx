import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Grid,
  Alert,
  CircularProgress,
  Typography,
  MenuItem,
} from '@mui/material';
import servisService from '../../services/servisService';
import kullaniciService from '../../services/kullaniciService';
import '../../styles/FormDialog.css';

const ServisKaydiForm = ({ open, onClose, onSuccess, initialData }) => {
  const [formData, setFormData] = useState({
    // Müşteri Bilgileri
    adSoyad: '',
    telefon: '',
    email: '',
    kimlikNo: '',
    // Cihaz Bilgileri
    telefonMarka: '',
    cihazImei: '',
    arizaAciklamasi: '',
    // Servis Bilgileri
    islemPersoneli: '',
    ucretTeklifi: '',
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [teknisyenler, setTeknisyenler] = useState([]);
  const [loadingTeknisyenler, setLoadingTeknisyenler] = useState(false);

  useEffect(() => {
    if (open) {
      fetchTeknisyenler();
      if (initialData) {
        // Load existing data for editing
        setFormData({
          adSoyad: initialData.musteriBilgisi?.adSoyad || '',
          telefon: initialData.musteriBilgisi?.telefon || '',
          email: initialData.musteriBilgisi?.email || '',
          kimlikNo: initialData.musteriBilgisi?.kimlikNo || '',
          telefonMarka: initialData.telefonMarka || '',
          cihazImei: initialData.cihazImei || '',
          arizaAciklamasi: initialData.arizaAciklamasi || '',
          islemPersoneli: initialData.islemPersoneli || '',
          ucretTeklifi: initialData.ucretTeklifi || '',
        });
      } else {
        resetForm();
      }
    }
  }, [open, initialData]);

  const fetchTeknisyenler = async () => {
    try {
      setLoadingTeknisyenler(true);
      const users = await kullaniciService.getByRole('Teknisyen');
      setTeknisyenler(users);
    } catch (err) {
      console.error('Teknisyenler yüklenirken hata:', err);
    } finally {
      setLoadingTeknisyenler(false);
    }
  };

  const resetForm = () => {
    setFormData({
      adSoyad: '',
      telefon: '',
      email: '',
      kimlikNo: '',
      telefonMarka: '',
      cihazImei: '',
      arizaAciklamasi: '',
      islemPersoneli: '',
      ucretTeklifi: '',
    });
    setErrors({});
    setError(null);
    setSuccess(false);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    // Clear error for this field
    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: '',
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    // Müşteri Bilgileri
    if (!formData.adSoyad.trim()) {
      newErrors.adSoyad = 'Ad Soyad gereklidir';
    }

    if (!formData.telefon.trim()) {
      newErrors.telefon = 'Telefon gereklidir';
    } else if (!/^05\d{9}$/.test(formData.telefon.replace(/\s/g, ''))) {
      newErrors.telefon = 'Geçerli bir telefon numarası giriniz (05XXXXXXXXX)';
    }

    if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Geçerli bir e-posta adresi giriniz';
    }

    if (!formData.kimlikNo.trim()) {
      newErrors.kimlikNo = 'Kimlik No gereklidir';
    } else if (!/^\d{11}$/.test(formData.kimlikNo)) {
      newErrors.kimlikNo = 'Kimlik No 11 haneli olmalıdır';
    }

    // Cihaz Bilgileri
    if (!formData.cihazImei.trim()) {
      newErrors.cihazImei = 'IMEI gereklidir';
    } else if (formData.cihazImei.length < 15) {
      newErrors.cihazImei = 'IMEI en az 15 karakter olmalıdır';
    }

    if (!formData.arizaAciklamasi.trim()) {
      newErrors.arizaAciklamasi = 'Arıza açıklaması gereklidir';
    }

    // Ücret Teklifi opsiyonel ama girilmişse geçerli olmalı
    if (formData.ucretTeklifi && parseFloat(formData.ucretTeklifi) < 0) {
      newErrors.ucretTeklifi = 'Geçerli bir ücret giriniz';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const submitData = {
        musteriBilgisi: {
          adSoyad: formData.adSoyad.trim(),
          telefon: formData.telefon.trim(),
          email: formData.email.trim() || null,
          kimlikNo: formData.kimlikNo.trim(),
        },
        telefonMarka: formData.telefonMarka.trim() || null,
        cihazImei: formData.cihazImei.trim(),
        arizaAciklamasi: formData.arizaAciklamasi.trim(),
        islemPersoneli: formData.islemPersoneli.trim() || null,
        ucretTeklifi: formData.ucretTeklifi ? parseFloat(formData.ucretTeklifi) : null,
      };

      if (initialData) {
        // Update existing record
        await servisService.update(initialData.id, submitData);
      } else {
        // Create new record
        await servisService.create(submitData);
      }
      setSuccess(true);
      setTimeout(() => {
        onSuccess();
        resetForm();
        onClose();
      }, 1000);
    } catch (err) {
      setError(err.response?.data?.message || 'Servis kaydı oluşturulurken hata oluştu');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    if (!loading) {
      resetForm();
      onClose();
    }
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth className="form-dialog-container">
      <DialogTitle className="form-dialog-title">{initialData ? 'Servis Kaydını Düzenle' : 'Yeni Servis Kaydı Oluştur'}</DialogTitle>
      <form onSubmit={handleSubmit}>
        <DialogContent className="form-dialog-content">
          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}
          {success && (
            <Alert severity="success" sx={{ mb: 2 }}>
              {initialData ? 'Servis kaydı başarıyla güncellendi!' : 'Servis kaydı başarıyla oluşturuldu!'}
            </Alert>
          )}

          {/* Müşteri Bilgileri */}
          <Typography variant="h6" gutterBottom sx={{ mt: 2 }}>
            Müşteri Bilgileri
          </Typography>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Ad Soyad"
                name="adSoyad"
                value={formData.adSoyad}
                onChange={handleChange}
                error={!!errors.adSoyad}
                helperText={errors.adSoyad}
                required
                disabled={loading}
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Telefon"
                name="telefon"
                value={formData.telefon}
                onChange={handleChange}
                error={!!errors.telefon}
                helperText={errors.telefon}
                required
                disabled={loading}
                placeholder="05XXXXXXXXX"
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="E-posta (Opsiyonel)"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                error={!!errors.email}
                helperText={errors.email}
                disabled={loading}
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Kimlik No"
                name="kimlikNo"
                value={formData.kimlikNo}
                onChange={handleChange}
                error={!!errors.kimlikNo}
                helperText={errors.kimlikNo}
                required
                disabled={loading}
                inputProps={{ maxLength: 11 }}
              />
            </Grid>
          </Grid>

          {/* Cihaz Bilgileri */}
          <Typography variant="h6" gutterBottom sx={{ mt: 3 }}>
            Cihaz Bilgileri
          </Typography>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Telefon Marka"
                name="telefonMarka"
                value={formData.telefonMarka}
                onChange={handleChange}
                error={!!errors.telefonMarka}
                helperText={errors.telefonMarka}
                disabled={loading}
                placeholder="Örn: Apple, Samsung, Xiaomi"
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="IMEI"
                name="cihazImei"
                value={formData.cihazImei}
                onChange={handleChange}
                onKeyPress={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                  }
                }}
                error={!!errors.cihazImei}
                helperText={errors.cihazImei}
                required
                disabled={loading}
                inputProps={{ maxLength: 15 }}
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Arıza Açıklaması"
                name="arizaAciklamasi"
                value={formData.arizaAciklamasi}
                onChange={handleChange}
                error={!!errors.arizaAciklamasi}
                helperText={errors.arizaAciklamasi}
                required
                disabled={loading}
                multiline
                rows={3}
                placeholder="Cihazın arızasını detaylı olarak açıklayınız"
              />
            </Grid>
          </Grid>

          {/* Servis Bilgileri */}
          <Typography variant="h6" gutterBottom sx={{ mt: 3 }}>
            Servis Bilgileri (Opsiyonel)
          </Typography>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                select
                label="İşlem Personeli (Teknisyen)"
                name="islemPersoneli"
                value={formData.islemPersoneli}
                onChange={handleChange}
                error={!!errors.islemPersoneli}
                helperText={errors.islemPersoneli || 'Görevi atanacak teknisyeni seçin'}
                disabled={loading || loadingTeknisyenler}
              >
                <MenuItem value="">
                  <em>Seçiniz</em>
                </MenuItem>
                {teknisyenler.map((teknisyen) => (
                  <MenuItem key={teknisyen.id} value={`${teknisyen.ad} ${teknisyen.soyad}`}>
                    {teknisyen.ad} {teknisyen.soyad}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Ücret Teklifi (₺)"
                name="ucretTeklifi"
                type="number"
                value={formData.ucretTeklifi}
                onChange={handleChange}
                error={!!errors.ucretTeklifi}
                helperText={errors.ucretTeklifi}
                disabled={loading}
                inputProps={{ min: 0, step: 0.01 }}
              />
            </Grid>
          </Grid>
        </DialogContent>

        <DialogActions className="form-dialog-actions">
          <Button onClick={handleClose} disabled={loading} variant="outlined">
            İptal
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={loading}
            startIcon={loading && <CircularProgress size={20} />}
          >
            {initialData ? 'Güncelle' : 'Oluştur'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};

export default ServisKaydiForm;
