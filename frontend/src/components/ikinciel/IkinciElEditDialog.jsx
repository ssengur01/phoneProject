import { useState, useEffect } from 'react';
import ikinciElService from '../../services/ikinciElService';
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
  MenuItem,
  Typography,
  Box,
  Radio,
  RadioGroup,
  FormControlLabel,
  FormControl,
  FormLabel,
  Paper,
} from '@mui/material';

const IkinciElEditDialog = ({ open, onClose, transaction, onSuccess }) => {
  const [formData, setFormData] = useState({
    adSoyad: '',
    telefon: '',
    email: '',
    kimlikNo: '',
    imei: '',
    fiyat: '',
    odemeTipi: 'Nakit',
    takasDurum: 'esit',
    garantiSuresi: '',
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (open && transaction) {
      // Takas durumunu belirle
      let takasDurum = 'esit';
      let displayFiyat = transaction.fiyat?.toString() || '';
      
      if (transaction.takas) {
        if (transaction.fiyat > 0) {
          takasDurum = 'odeme';
          displayFiyat = Math.abs(transaction.fiyat).toString();
        } else if (transaction.fiyat < 0) {
          takasDurum = 'tahsilat';
          displayFiyat = Math.abs(transaction.fiyat).toString();
        } else {
          takasDurum = 'esit';
          displayFiyat = '0';
        }
      }

      setFormData({
        adSoyad: transaction.musteriBilgisi?.adSoyad || '',
        telefon: transaction.musteriBilgisi?.telefon || '',
        email: transaction.musteriBilgisi?.email || '',
        kimlikNo: transaction.musteriBilgisi?.kimlikNo || '',
        imei: transaction.imei || '',
        fiyat: displayFiyat,
        odemeTipi: transaction.odemeTipi || 'Nakit',
        takasDurum: takasDurum,
        garantiSuresi: transaction.garantiSuresi?.toString() || '',
      });
      setErrors({});
      setError(null);
      setSuccess(false);
    }
  }, [open, transaction]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    // Ödeme tipi değiştiğinde takas kontrolü
    if (name === 'odemeTipi') {
      if (value === 'Takas') {
        // Takas seçildiğinde
        setFormData((prev) => ({
          ...prev,
          [name]: value,
          takasDurum: 'esit',
          fiyat: '0',
        }));
      } else {
        // Takas'tan başka bir ödeme tipine geçildiğinde
        setFormData((prev) => ({
          ...prev,
          [name]: value,
          takasDurum: 'esit',
          fiyat: prev.fiyat === '0' ? '' : prev.fiyat,
        }));
      }
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: value,
      }));
    }
    
    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: '',
      }));
    }
  };

  const handleTakasDurumChange = (e) => {
    const durum = e.target.value;
    setFormData((prev) => ({
      ...prev,
      takasDurum: durum,
      fiyat: durum === 'esit' ? '0' : prev.fiyat,
    }));
    if (errors.fiyat) {
      setErrors((prev) => ({
        ...prev,
        fiyat: '',
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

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

    // Takas kontrolü
    if (formData.odemeTipi === 'Takas') {
      if (formData.takasDurum !== 'esit') {
        if (!formData.fiyat || parseFloat(formData.fiyat) <= 0) {
          newErrors.fiyat = 'Fark tutarını giriniz';
        }
      }
    } else {
      if (!formData.fiyat || parseFloat(formData.fiyat) <= 0) {
        newErrors.fiyat = 'Geçerli bir fiyat giriniz';
      }
    }

    if (
      transaction.islemTipi === 'Satım' &&
      formData.garantiSuresi &&
      parseInt(formData.garantiSuresi) < 0
    ) {
      newErrors.garantiSuresi = 'Geçerli bir garanti süresi giriniz';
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

      // Takas durumuna göre fiyatı hesapla
      let finalFiyat = parseFloat(formData.fiyat);
      if (formData.odemeTipi === 'Takas') {
        if (formData.takasDurum === 'esit') {
          finalFiyat = 0;
        } else if (formData.takasDurum === 'tahsilat') {
          finalFiyat = -Math.abs(finalFiyat);
        } else if (formData.takasDurum === 'odeme') {
          finalFiyat = Math.abs(finalFiyat);
        }
      }

      const submitData = {
        imei: formData.imei || null,
        musteriBilgisi: {
          adSoyad: formData.adSoyad,
          telefon: formData.telefon,
          email: formData.email || null,
          kimlikNo: formData.kimlikNo,
        },
        fiyat: finalFiyat,
        odemeTipi: formData.odemeTipi,
        garantiSuresi: formData.garantiSuresi ? parseInt(formData.garantiSuresi) : null,
      };

      await ikinciElService.update(transaction.id, submitData);
      
      setSuccess(true);
      setTimeout(() => {
        onSuccess();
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
      onClose();
    }
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth>
      <DialogTitle>İşlem Düzenle</DialogTitle>
      <form onSubmit={handleSubmit}>
        <DialogContent>
          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}
          {success && (
            <Alert severity="success" sx={{ mb: 2 }}>
              İşlem başarıyla güncellendi!
            </Alert>
          )}

          <Alert severity="info" sx={{ mb: 3 }}>
            İşlem Tipi: <strong>{transaction?.islemTipi}</strong> | Ürün ID:{' '}
            <strong>{transaction?.urunId}</strong>
          </Alert>

          <Grid container spacing={2}>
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
                label="Telefon IMEI"
                name="imei"
                value={formData.imei}
                onChange={handleChange}
                onKeyPress={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                  }
                }}
                error={!!errors.imei}
                helperText={errors.imei || 'Telefon IMEI numarasını girebilirsiniz'}
                disabled={loading}
                slotProps={{
                  htmlInput: { maxLength: 15 },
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
                error={!!errors.odemeTipi}
                helperText={errors.odemeTipi}
                required
                disabled={loading || transaction?.takas}
              >
                <MenuItem value="Nakit">Nakit</MenuItem>
                <MenuItem value="Kredi Kartı">Kredi Kartı</MenuItem>
                <MenuItem value="Banka Transferi">Banka Transferi</MenuItem>
                <MenuItem value="Çek">Çek</MenuItem>
                <MenuItem value="Takas">Takas</MenuItem>
              </TextField>
              {transaction?.takas && (
                <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, display: 'block' }}>
                  Takas işlemlerinde ödeme tipi değiştirilemez
                </Typography>
              )}
            </Grid>

            {formData.odemeTipi !== 'Takas' ? (
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Fiyat"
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
            ) : (
              <Grid item xs={12}>
                <Paper elevation={0} sx={{ p: 2, bgcolor: 'action.hover', border: '1px solid', borderColor: 'divider' }}>
                  <FormControl component="fieldset" fullWidth>
                    <FormLabel component="legend" sx={{ mb: 2, fontWeight: 'bold' }}>
                      Takas Durumu
                    </FormLabel>
                    <RadioGroup
                      value={formData.takasDurum}
                      onChange={handleTakasDurumChange}
                    >
                      <FormControlLabel
                        value="esit"
                        control={<Radio />}
                        label={
                          <Box>
                            <Typography variant="body1" fontWeight="medium">
                              Eşit Değer Takası
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              İki cihaz eşit değerde, para alışverişi yok
                            </Typography>
                          </Box>
                        }
                        disabled={loading}
                      />
                      <FormControlLabel
                        value="odeme"
                        control={<Radio />}
                        label={
                          <Box>
                            <Typography variant="body1" fontWeight="medium">
                              Müşteriye Ödeme Yapıldı
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              Aldığınız cihaz daha değerli, müşteriye fark ödediniz
                            </Typography>
                          </Box>
                        }
                        disabled={loading}
                      />
                      <FormControlLabel
                        value="tahsilat"
                        control={<Radio />}
                        label={
                          <Box>
                            <Typography variant="body1" fontWeight="medium">
                              Müşteriden Tahsilat Yapıldı
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              Verdiğiniz cihaz daha değerli, müşteriden fark tahsil ettiniz
                            </Typography>
                          </Box>
                        }
                        disabled={loading}
                      />
                    </RadioGroup>
                  </FormControl>

                  {formData.takasDurum !== 'esit' && (
                    <Box mt={2}>
                      <TextField
                        fullWidth
                        label="Fark Tutarı"
                        name="fiyat"
                        type="number"
                        value={formData.fiyat}
                        onChange={handleChange}
                        error={!!errors.fiyat}
                        helperText={errors.fiyat || "Sadece tutarı girin, işaret otomatik eklenecek"}
                        required
                        disabled={loading}
                        slotProps={{
                          htmlInput: { min: 0, step: 0.01 },
                        }}
                      />
                    </Box>
                  )}
                </Paper>
              </Grid>
            )}

            {transaction?.islemTipi === 'Satım' && (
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
                  disabled={loading}
                >
                  <MenuItem value="30">30 Gün</MenuItem>
                  <MenuItem value="60">60 Gün</MenuItem>
                  <MenuItem value="90">90 Gün</MenuItem>
                  <MenuItem value="180">180 Gün</MenuItem>
                  <MenuItem value="365">1 Yıl</MenuItem>
                </TextField>
              </Grid>
            )}

            {transaction?.kimlikBelgesiUrl && (
              <Grid item xs={12}>
                <Typography variant="caption" color="text.secondary">
                  Not: Kimlik belgesi değiştirilemez. Mevcut belge korunacaktır.
                </Typography>
              </Grid>
            )}
          </Grid>
        </DialogContent>

        <DialogActions>
          <Button onClick={handleClose} disabled={loading}>
            İptal
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={loading}
            startIcon={loading && <CircularProgress size={20} />}
          >
            Güncelle
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};

export default IkinciElEditDialog;
