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
  Autocomplete,
  MenuItem,
  Typography,
} from '@mui/material';
import ikinciElService from '../../services/ikinciElService';
import envanterService from '../../services/envanterService';
import '../../styles/FormDialog.css';

const SatisForm = ({ open, onClose, onSuccess }) => {
  const [formData, setFormData] = useState({
    urunId: '',
    imei: '',
    adSoyad: '',
    telefon: '',
    email: '',
    kimlikNo: '',
    fiyat: '',
    odemeTipi: 'Nakit',
    garantiSuresi: '90',
    kimlikBelgesiUrl: '',
  });
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploadingFile, setUploadingFile] = useState(false);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [inventoryItems, setInventoryItems] = useState([]);
  const [loadingInventory, setLoadingInventory] = useState(false);

  useEffect(() => {
    if (open) {
      fetchInventory();
      resetForm();
    }
  }, [open]);

  const fetchInventory = async () => {
    try {
      setLoadingInventory(true);
      const data = await envanterService.getAll();
      setInventoryItems(data);
    } catch (err) {
      console.error('Envanter yüklenirken hata:', err);
    } finally {
      setLoadingInventory(false);
    }
  };

  const resetForm = () => {
    setFormData({
      urunId: '',
      imei: '',
      adSoyad: '',
      telefon: '',
      email: '',
      kimlikNo: '',
      fiyat: '',
      odemeTipi: 'Nakit',
      garantiSuresi: '90',
      kimlikBelgesiUrl: '',
    });
    setSelectedFile(null);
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

  const handleInventoryChange = (event, newValue) => {
    setFormData((prev) => ({
      ...prev,
      urunId: newValue?.id || '',
      imei: newValue?.imei || '',
    }));
    if (errors.urunId) {
      setErrors((prev) => ({
        ...prev,
        urunId: '',
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.urunId) {
      newErrors.urunId = 'Ürün seçimi gereklidir';
    }

    if (!formData.adSoyad.trim()) {
      newErrors.adSoyad = 'Müşteri adı soyadı gereklidir';
    }

    if (!formData.telefon.trim()) {
      newErrors.telefon = 'Telefon numarası gereklidir';
    } else if (formData.telefon.length < 10) {
      newErrors.telefon = 'Geçerli bir telefon numarası giriniz';
    }

    if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Geçerli bir e-posta adresi giriniz';
    }

    if (!formData.kimlikNo.trim()) {
      newErrors.kimlikNo = 'Kimlik numarası gereklidir';
    } else if (formData.kimlikNo.length !== 11) {
      newErrors.kimlikNo = 'Kimlik numarası 11 haneli olmalıdır';
    }

    if (!formData.fiyat || parseFloat(formData.fiyat) <= 0) {
      newErrors.fiyat = 'Geçerli bir fiyat giriniz';
    }

    if (!formData.garantiSuresi || parseInt(formData.garantiSuresi) < 0) {
      newErrors.garantiSuresi = 'Geçerli bir garanti süresi giriniz';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'application/pdf'];
    if (!allowedTypes.includes(file.type)) {
      setError('Sadece JPG, PNG ve PDF dosyaları yüklenebilir');
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      setError('Dosya boyutu 5MB\'dan küçük olmalıdır');
      return;
    }

    setSelectedFile(file);
    setError(null);

    // Upload file immediately
    try {
      setUploadingFile(true);
      const formDataUpload = new FormData();
      formDataUpload.append('file', file);

      const response = await fetch('/api/upload/kimlik', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
        body: formDataUpload,
      });

      if (!response.ok) {
        throw new Error('Dosya yüklenemedi');
      }

      const data = await response.json();
      setFormData((prev) => ({
        ...prev,
        kimlikBelgesiUrl: data.url,
      }));
    } catch (err) {
      setError('Kimlik belgesi yüklenirken hata oluştu');
      setSelectedFile(null);
    } finally {
      setUploadingFile(false);
    }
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
        urunId: formData.urunId,
        imei: formData.imei || undefined,
        musteriBilgisi: {
          adSoyad: formData.adSoyad.trim(),
          telefon: formData.telefon.trim(),
          email: formData.email.trim() || undefined,
          kimlikNo: formData.kimlikNo.trim(),
        },
        fiyat: parseFloat(formData.fiyat),
        odemeTipi: formData.odemeTipi,
        garantiSuresi: parseInt(formData.garantiSuresi),
        kimlikBelgesiUrl: formData.kimlikBelgesiUrl || undefined,
      };

      await ikinciElService.createSale(submitData);
      setSuccess(true);
      setTimeout(() => {
        onSuccess();
        resetForm();
        onClose();
      }, 1000);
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

  const selectedInventory = inventoryItems.find((item) => item.id === formData.urunId);

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth className="form-dialog-container">
      <DialogTitle className="form-dialog-title">İkinci El Satış Kaydı</DialogTitle>
      <form onSubmit={handleSubmit}>
        <DialogContent className="form-dialog-content">
          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}
          {success && (
            <Alert severity="success" sx={{ mb: 2 }}>
              Satış kaydı başarıyla oluşturuldu!
            </Alert>
          )}

          <Grid container spacing={2}>
            <Grid item xs={12}>
              <Autocomplete
                options={inventoryItems}
                getOptionLabel={(option) =>
                  `${option.marka} ${option.model} - IMEI: ${option.imei}`
                }
                value={selectedInventory || null}
                onChange={handleInventoryChange}
                loading={loadingInventory}
                disabled={loading}
                ListboxProps={{
                  style: { maxHeight: '400px' }
                }}
                renderOption={(props, option) => (
                  <li {...props} style={{ padding: '12px 16px' }}>
                    <div style={{ width: '100%' }}>
                      <div style={{ fontWeight: 500, fontSize: '14px' }}>
                        {option.marka} {option.model}
                      </div>
                      <div style={{ fontSize: '12px', color: '#666', marginTop: '4px' }}>
                        IMEI: {option.imei} | Stok: {option.stokAdedi} | Fiyat: {option.satisFiyati?.toLocaleString('tr-TR', { style: 'currency', currency: 'TRY' })}
                      </div>
                    </div>
                  </li>
                )}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="Ürün Seçimi"
                    required
                    error={!!errors.urunId}
                    helperText={errors.urunId}
                    slotProps={{
                      input: {
                        ...params.InputProps,
                        endAdornment: (
                          <>
                            {loadingInventory ? <CircularProgress size={20} /> : null}
                            {params.InputProps.endAdornment}
                          </>
                        ),
                      },
                    }}
                  />
                )}
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Telefon IMEI"
                name="imei"
                value={formData.imei}
                onChange={handleChange}
                onKeyPress={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                  }
                }}
                disabled={loading}
                helperText="Ürün seçildiğinde otomatik doldurulur"
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Müşteri Ad Soyad"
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
                slotProps={{
                  htmlInput: { maxLength: 11 },
                }}
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="E-posta"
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
                slotProps={{
                  htmlInput: { maxLength: 11 },
                }}
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Satış Fiyatı"
                name="fiyat"
                type="number"
                value={formData.fiyat}
                onChange={handleChange}
                error={!!errors.fiyat}
                helperText={errors.fiyat}
                required
                disabled={loading}
                slotProps={{
                  htmlInput: { min: 0, step: 0.01 },
                }}
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                select
                label="Ödeme Tipi"
                name="odemeTipi"
                value={formData.odemeTipi}
                onChange={handleChange}
                required
                disabled={loading}
              >
                <MenuItem value="Nakit">Nakit</MenuItem>
                <MenuItem value="Kredi Kartı">Kredi Kartı</MenuItem>
                <MenuItem value="Banka Transferi">Banka Transferi</MenuItem>
                <MenuItem value="Çek">Çek</MenuItem>
              </TextField>
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                select
                label="Garanti Süresi (Gün)"
                name="garantiSuresi"
                value={formData.garantiSuresi}
                onChange={handleChange}
                error={!!errors.garantiSuresi}
                helperText={errors.garantiSuresi}
                required
                disabled={loading}
              >
                <MenuItem value="30">30 Gün</MenuItem>
                <MenuItem value="60">60 Gün</MenuItem>
                <MenuItem value="90">90 Gün</MenuItem>
                <MenuItem value="180">180 Gün</MenuItem>
                <MenuItem value="365">1 Yıl</MenuItem>
              </TextField>
            </Grid>

            <Grid item xs={12}>
              <Button
                variant="outlined"
                component="label"
                fullWidth
                disabled={loading || uploadingFile}
                sx={{ py: 1.5 }}
              >
                {uploadingFile ? (
                  <>
                    <CircularProgress size={20} sx={{ mr: 1 }} />
                    Yükleniyor...
                  </>
                ) : selectedFile ? (
                  `✓ ${selectedFile.name}`
                ) : (
                  'Kimlik Belgesi Yükle (Opsiyonel)'
                )}
                <input
                  type="file"
                  hidden
                  accept=".jpg,.jpeg,.png,.pdf"
                  onChange={handleFileChange}
                />
              </Button>
              {selectedFile && (
                <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, display: 'block' }}>
                  JPG, PNG veya PDF - Maksimum 5MB
                </Typography>
              )}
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
            Kaydet
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};

export default SatisForm;
