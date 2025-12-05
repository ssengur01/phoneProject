import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  MenuItem,
  Grid,
  Alert,
  CircularProgress,
} from '@mui/material';
import yedekParcaService from '../../services/yedekParcaService';
import '../../styles/FormDialog.css';

const YedekParcaForm = ({ open, onClose, onSuccess, editItem }) => {
  const [formData, setFormData] = useState({
    parcaAdi: '',
    kategori: 'Ekran',
    uyumluMarka: '',
    uyumluModel: '',
    stokAdedi: '',
    birimFiyat: '',
    firmaAdi: '',
    tedarikTarihi: '',
    aciklama: '',
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  const kategoriler = [
    'Ekran',
    'Batarya',
    'Kamera',
    'Şarj Soketi',
    'Hoparlör',
    'Mikrofon',
    'Tuş Takımı',
    'Kasa',
    'Diğer',
  ];

  useEffect(() => {
    if (editItem) {
      const tedarikTarihiFormatted = editItem.tedarikTarihi 
        ? new Date(editItem.tedarikTarihi).toISOString().split('T')[0]
        : '';
      setFormData({
        parcaAdi: editItem.parcaAdi || '',
        kategori: editItem.kategori || 'Ekran',
        uyumluMarka: editItem.uyumluMarka || '',
        uyumluModel: editItem.uyumluModel || '',
        stokAdedi: editItem.stokAdedi?.toString() || '',
        birimFiyat: editItem.birimFiyat?.toString() || '',
        firmaAdi: editItem.firmaAdi || '',
        tedarikTarihi: tedarikTarihiFormatted,
        aciklama: editItem.aciklama || '',
      });
    } else {
      resetForm();
    }
  }, [editItem, open]);

  const resetForm = () => {
    setFormData({
      parcaAdi: '',
      kategori: 'Ekran',
      uyumluMarka: '',
      uyumluModel: '',
      stokAdedi: '',
      birimFiyat: '',
      firmaAdi: '',
      tedarikTarihi: '',
      aciklama: '',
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

    if (!formData.parcaAdi.trim()) {
      newErrors.parcaAdi = 'Parça adı gereklidir';
    } else if (formData.parcaAdi.trim().length < 3) {
      newErrors.parcaAdi = 'Parça adı en az 3 karakter olmalıdır';
    }

    if (!formData.uyumluMarka.trim()) {
      newErrors.uyumluMarka = 'Uyumlu marka gereklidir';
    }

    if (!formData.uyumluModel.trim()) {
      newErrors.uyumluModel = 'Uyumlu model gereklidir';
    }

    if (!formData.stokAdedi || parseInt(formData.stokAdedi) < 0) {
      newErrors.stokAdedi = 'Stok adedi 0 veya daha büyük olmalıdır';
    }

    if (!formData.birimFiyat || parseFloat(formData.birimFiyat) <= 0) {
      newErrors.birimFiyat = 'Birim fiyat 0\'dan büyük olmalıdır';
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
        parcaAdi: formData.parcaAdi.trim(),
        kategori: formData.kategori,
        uyumluMarka: formData.uyumluMarka.trim(),
        uyumluModel: formData.uyumluModel.trim(),
        stokAdedi: parseInt(formData.stokAdedi),
        birimFiyat: parseFloat(formData.birimFiyat),
        firmaAdi: formData.firmaAdi.trim() || null,
        tedarikTarihi: formData.tedarikTarihi || null,
        aciklama: formData.aciklama.trim(),
      };

      if (editItem) {
        await yedekParcaService.update(editItem.id, submitData);
        setSuccess(true);
        setTimeout(() => {
          onSuccess();
          onClose();
        }, 1000);
      } else {
        await yedekParcaService.create(submitData);
        setSuccess(true);
        setTimeout(() => {
          onSuccess();
          resetForm();
          onClose();
        }, 1000);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'İşlem sırasında hata oluştu');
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
      <DialogTitle className="form-dialog-title">
        {editItem ? 'Yedek Parça Düzenle' : 'Yeni Yedek Parça Ekle'}
      </DialogTitle>
      <form onSubmit={handleSubmit}>
        <DialogContent className="form-dialog-content">
          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}
          {success && (
            <Alert severity="success" sx={{ mb: 2 }}>
              {editItem ? 'Yedek parça başarıyla güncellendi!' : 'Yedek parça başarıyla eklendi!'}
            </Alert>
          )}

          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Parça Adı"
                name="parcaAdi"
                value={formData.parcaAdi}
                onChange={handleChange}
                error={!!errors.parcaAdi}
                helperText={errors.parcaAdi}
                required
                disabled={loading}
                placeholder="Örn: iPhone 12 Pro Ekran"
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                select
                label="Kategori"
                name="kategori"
                value={formData.kategori}
                onChange={handleChange}
                required
                disabled={loading}
              >
                {kategoriler.map((kat) => (
                  <MenuItem key={kat} value={kat}>
                    {kat}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Uyumlu Marka"
                name="uyumluMarka"
                value={formData.uyumluMarka}
                onChange={handleChange}
                error={!!errors.uyumluMarka}
                helperText={errors.uyumluMarka}
                required
                disabled={loading}
                placeholder="Örn: Apple, Samsung"
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Uyumlu Model"
                name="uyumluModel"
                value={formData.uyumluModel}
                onChange={handleChange}
                error={!!errors.uyumluModel}
                helperText={errors.uyumluModel}
                required
                disabled={loading}
                placeholder="Örn: iPhone 12 Pro, Galaxy S21"
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Stok Adedi"
                name="stokAdedi"
                type="number"
                value={formData.stokAdedi}
                onChange={handleChange}
                error={!!errors.stokAdedi}
                helperText={errors.stokAdedi}
                required
                disabled={loading}
                inputProps={{ min: 0, step: 1 }}
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Birim Fiyat (₺)"
                name="birimFiyat"
                type="number"
                value={formData.birimFiyat}
                onChange={handleChange}
                error={!!errors.birimFiyat}
                helperText={errors.birimFiyat}
                required
                disabled={loading}
                inputProps={{ min: 0, step: 0.01 }}
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Firma Adı"
                name="firmaAdi"
                value={formData.firmaAdi}
                onChange={handleChange}
                error={!!errors.firmaAdi}
                helperText={errors.firmaAdi || 'Tedarikçi firma adı (opsiyonel)'}
                disabled={loading}
                placeholder="Örn: ABC Elektronik"
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                type="date"
                label="Tedarik Tarihi"
                name="tedarikTarihi"
                value={formData.tedarikTarihi}
                onChange={handleChange}
                error={!!errors.tedarikTarihi}
                helperText={errors.tedarikTarihi || 'Parçanın tedarik edildiği tarih (opsiyonel)'}
                disabled={loading}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Açıklama"
                name="aciklama"
                value={formData.aciklama}
                onChange={handleChange}
                disabled={loading}
                multiline
                rows={3}
                placeholder="Parça hakkında ek bilgiler (opsiyonel)"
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
            {editItem ? 'Güncelle' : 'Ekle'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};

export default YedekParcaForm;
