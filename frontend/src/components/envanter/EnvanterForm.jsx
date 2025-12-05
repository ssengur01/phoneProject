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
  Typography,
} from '@mui/material';
import envanterService from '../../services/envanterService';
import '../../styles/FormDialog.css';

const EnvanterForm = ({ open, onClose, onSuccess, editItem }) => {
  const [formData, setFormData] = useState({
    marka: '',
    model: '',
    imei: '',
    durum: 'Sıfır',
    kategori: 'Alım',
    urunTipi: 'Telefon',
    alisFiyati: '',
    satisFiyati: '',
    stokAdedi: '1',
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (editItem) {
      setFormData({
        marka: editItem.marka || '',
        model: editItem.model || '',
        imei: editItem.imei || '',
        durum: editItem.durum || 'Sıfır',
        kategori: editItem.kategori || 'Alım',
        urunTipi: editItem.urunTipi || 'Telefon',
        alisFiyati: editItem.alisFiyati?.toString() || '',
        satisFiyati: editItem.satisFiyati?.toString() || '',
        stokAdedi: editItem.stokAdedi?.toString() || '1',
      });
    } else {
      resetForm();
    }
  }, [editItem, open]);

  const resetForm = () => {
    setFormData({
      marka: '',
      model: '',
      imei: '',
      durum: 'Sıfır',
      kategori: 'Alım',
      urunTipi: 'Telefon',
      alisFiyati: '',
      satisFiyati: '',
      stokAdedi: '1',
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

    if (!formData.marka.trim()) {
      newErrors.marka = 'Marka gereklidir';
    }

    if (!formData.model.trim()) {
      newErrors.model = 'Model gereklidir';
    }

    if (!formData.imei.trim()) {
      newErrors.imei = 'IMEI gereklidir';
    } else if (formData.imei.length < 15) {
      newErrors.imei = 'IMEI en az 15 karakter olmalıdır';
    }

    if (!formData.alisFiyati || parseFloat(formData.alisFiyati) <= 0) {
      newErrors.alisFiyati = 'Geçerli bir alış fiyatı giriniz';
    }

    if (!formData.satisFiyati || parseFloat(formData.satisFiyati) <= 0) {
      newErrors.satisFiyati = 'Geçerli bir satış fiyatı giriniz';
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
        marka: formData.marka.trim(),
        model: formData.model.trim(),
        imei: formData.imei.trim(),
        durum: formData.durum,
        kategori: formData.kategori,
        urunTipi: formData.urunTipi,
        alisFiyati: parseFloat(formData.alisFiyati),
        satisFiyati: parseFloat(formData.satisFiyati),
        stokAdedi: 1, // Her ürün için stok adedi her zaman 1
      };

      if (editItem) {
        await envanterService.update(editItem.id, submitData);
        setSuccess(true);
        setTimeout(() => {
          onSuccess();
          onClose();
        }, 1000);
      } else {
        await envanterService.create(submitData);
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
        {editItem ? 'Envanter Düzenle' : 'Yeni Envanter Ekle'}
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
              {editItem ? 'Envanter başarıyla güncellendi!' : 'Envanter başarıyla eklendi!'}
            </Alert>
          )}

          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Marka"
                name="marka"
                value={formData.marka}
                onChange={handleChange}
                error={!!errors.marka}
                helperText={errors.marka}
                required
                disabled={loading}
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Model"
                name="model"
                value={formData.model}
                onChange={handleChange}
                error={!!errors.model}
                helperText={errors.model}
                required
                disabled={loading}
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                label="IMEI"
                name="imei"
                value={formData.imei}
                onChange={handleChange}
                onKeyPress={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                  }
                }}
                error={!!errors.imei}
                helperText={errors.imei}
                required
                disabled={loading || !!editItem}
                inputProps={{ maxLength: 15 }}
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                select
                label="Durum"
                name="durum"
                value={formData.durum}
                onChange={handleChange}
                required
                disabled={loading}
              >
                <MenuItem value="Sıfır">Sıfır</MenuItem>
                <MenuItem value="2. El">2. El</MenuItem>
              </TextField>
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
                <MenuItem value="Alım">Alım</MenuItem>
                <MenuItem value="Satım Stok">Satım Stok</MenuItem>
              </TextField>
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                select
                label="Ürün Tipi"
                name="urunTipi"
                value={formData.urunTipi}
                onChange={handleChange}
                required
                disabled={loading}
              >
                <MenuItem value="Telefon">Telefon</MenuItem>
                <MenuItem value="Tablet">Tablet</MenuItem>
                <MenuItem value="Akıllı Saat">Akıllı Saat</MenuItem>
                <MenuItem value="Aksesuar">Aksesuar</MenuItem>
              </TextField>
            </Grid>

            <Grid item xs={12} sm={4}>
              <TextField
                fullWidth
                label="Alış Fiyatı"
                name="alisFiyati"
                type="number"
                value={formData.alisFiyati}
                onChange={handleChange}
                error={!!errors.alisFiyati}
                helperText={errors.alisFiyati}
                required
                disabled={loading}
                inputProps={{ min: 0, step: 0.01 }}
              />
            </Grid>

            <Grid item xs={12} sm={4}>
              <TextField
                fullWidth
                label="Satış Fiyatı"
                name="satisFiyati"
                type="number"
                value={formData.satisFiyati}
                onChange={handleChange}
                error={!!errors.satisFiyati}
                helperText={errors.satisFiyati}
                required
                disabled={loading}
                inputProps={{ min: 0, step: 0.01 }}
              />
            </Grid>

          </Grid>

          <Alert severity="info" sx={{ mt: 2 }}>
            <Typography variant="body2">
              ℹ️ Her ürün için stok adedi otomatik olarak 1'dir. Aynı üründen birden fazla varsa, 
              her biri için ayrı kayıt oluşturun ve farklı IMEI numarası girin.
            </Typography>
          </Alert>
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

export default EnvanterForm;
