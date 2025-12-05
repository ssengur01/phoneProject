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
  MenuItem,
  Autocomplete,
} from '@mui/material';
import servisService from '../../services/servisService';
import yedekParcaService from '../../services/yedekParcaService';
import '../../styles/FormDialog.css';

const IslemForm = ({ open, onClose, onSuccess, servisKayitId }) => {
  const [formData, setFormData] = useState({
    islemTarihi: new Date().toISOString().split('T')[0],
    aciklama: '',
    islemTipi: 'Test',
    kullanilanYedekParca: '',
    yedekParcaId: '',
    yedekParcaAdet: 1,
    maliyet: '',
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [yedekParcalar, setYedekParcalar] = useState([]);
  const [selectedYedekParca, setSelectedYedekParca] = useState(null);
  const [loadingParcalar, setLoadingParcalar] = useState(false);

  useEffect(() => {
    if (open) {
      resetForm();
      loadYedekParcalar();
    }
  }, [open]);

  const loadYedekParcalar = async () => {
    try {
      setLoadingParcalar(true);
      const data = await yedekParcaService.getStokta();
      setYedekParcalar(data);
    } catch (err) {
      console.error('Yedek parçalar yüklenirken hata:', err);
    } finally {
      setLoadingParcalar(false);
    }
  };

  const resetForm = () => {
    setFormData({
      islemTarihi: new Date().toISOString().split('T')[0],
      aciklama: '',
      islemTipi: 'Test',
      kullanilanYedekParca: '',
      yedekParcaId: '',
      yedekParcaAdet: 1,
      maliyet: '',
    });
    setSelectedYedekParca(null);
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

  const handleYedekParcaChange = (_event, newValue) => {
    setSelectedYedekParca(newValue);
    
    if (newValue) {
      // Auto-fill part information
      setFormData((prev) => ({
        ...prev,
        yedekParcaId: newValue.id,
        kullanilanYedekParca: `${newValue.parcaAdi} (${newValue.uyumluMarka} ${newValue.uyumluModel})`,
        maliyet: (newValue.birimFiyat * (prev.yedekParcaAdet || 1)).toFixed(2),
      }));
    } else {
      // Clear part information
      setFormData((prev) => ({
        ...prev,
        yedekParcaId: '',
        kullanilanYedekParca: '',
        yedekParcaAdet: 1,
        maliyet: '',
      }));
    }
    
    // Clear error
    if (errors.yedekParcaId) {
      setErrors((prev) => ({
        ...prev,
        yedekParcaId: '',
      }));
    }
  };

  const handleAdetChange = (e) => {
    const adet = parseInt(e.target.value) || 1;
    setFormData((prev) => {
      const newFormData = {
        ...prev,
        yedekParcaAdet: adet,
      };
      
      // Recalculate cost if a part is selected
      if (selectedYedekParca) {
        newFormData.maliyet = (selectedYedekParca.birimFiyat * adet).toFixed(2);
      }
      
      return newFormData;
    });
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.islemTarihi) {
      newErrors.islemTarihi = 'İşlem tarihi gereklidir';
    }

    if (!formData.aciklama.trim()) {
      newErrors.aciklama = 'Açıklama gereklidir';
    }

    if (!formData.islemTipi) {
      newErrors.islemTipi = 'İşlem tipi gereklidir';
    }

    if (!formData.maliyet || parseFloat(formData.maliyet) < 0) {
      newErrors.maliyet = 'Geçerli bir maliyet giriniz';
    }

    // Yedek parça validation
    if (formData.islemTipi === 'Parça Değişimi' && !formData.yedekParcaId) {
      newErrors.yedekParcaId = 'Parça değişimi için yedek parça seçimi gereklidir';
    }

    if (formData.yedekParcaId && (!formData.yedekParcaAdet || formData.yedekParcaAdet < 1)) {
      newErrors.yedekParcaAdet = 'Geçerli bir adet giriniz';
    }

    // Check stock availability
    if (selectedYedekParca && formData.yedekParcaAdet > selectedYedekParca.stokAdedi) {
      newErrors.yedekParcaAdet = `Stok yetersiz! Mevcut: ${selectedYedekParca.stokAdedi} adet`;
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
        islemTarihi: new Date(formData.islemTarihi).toISOString(),
        aciklama: formData.aciklama.trim(),
        islemTipi: formData.islemTipi,
        maliyet: parseFloat(formData.maliyet),
      };

      // Include spare part if selected
      if (formData.yedekParcaId) {
        submitData.yedekParcaId = formData.yedekParcaId;
        submitData.kullanilanYedekParca = formData.kullanilanYedekParca.trim();
      }

      await servisService.addOperation(servisKayitId, submitData);
      setSuccess(true);
      setTimeout(() => {
        onSuccess();
        resetForm();
        onClose();
      }, 1000);
    } catch (err) {
      setError(err.response?.data?.message || 'İşlem eklenirken hata oluştu');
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

  const showSparePartField = formData.islemTipi === 'Parça Değişimi';

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth className="form-dialog-container">
      <DialogTitle className="form-dialog-title">Servis İşlemi Ekle</DialogTitle>
      <form onSubmit={handleSubmit}>
        <DialogContent className="form-dialog-content">
          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}
          {success && (
            <Alert severity="success" sx={{ mb: 2 }}>
              İşlem başarıyla eklendi!
            </Alert>
          )}

          <Grid container spacing={2}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="İşlem Tarihi"
                name="islemTarihi"
                type="date"
                value={formData.islemTarihi}
                onChange={handleChange}
                error={!!errors.islemTarihi}
                helperText={errors.islemTarihi}
                required
                disabled={loading}
                slotProps={{
                  inputLabel: { shrink: true },
                }}
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                select
                label="İşlem Tipi"
                name="islemTipi"
                value={formData.islemTipi}
                onChange={handleChange}
                error={!!errors.islemTipi}
                helperText={errors.islemTipi}
                required
                disabled={loading}
              >
                <MenuItem value="Parça Değişimi">Parça Değişimi</MenuItem>
                <MenuItem value="Yazılım">Yazılım</MenuItem>
                <MenuItem value="Test">Test</MenuItem>
              </TextField>
            </Grid>

            <Grid item xs={12}>
              <Autocomplete
                fullWidth
                options={yedekParcalar}
                getOptionLabel={(option) => 
                  `${option.parcaAdi} - ${option.uyumluMarka} ${option.uyumluModel} (Stok: ${option.stokAdedi})`
                }
                value={selectedYedekParca}
                onChange={handleYedekParcaChange}
                loading={loadingParcalar}
                disabled={loading}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="Yedek Parça Seçimi"
                    error={!!errors.yedekParcaId}
                    helperText={errors.yedekParcaId || "Envanterdeki parçalardan seçim yapın"}
                    required={showSparePartField}
                    slotProps={{
                      input: {
                        ...params.InputProps,
                        endAdornment: (
                          <>
                            {loadingParcalar ? <CircularProgress color="inherit" size={20} /> : null}
                            {params.InputProps.endAdornment}
                          </>
                        ),
                      },
                    }}
                  />
                )}
                noOptionsText="Stokta yedek parça bulunamadı"
              />
            </Grid>

            {selectedYedekParca && (
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Adet"
                  name="yedekParcaAdet"
                  type="number"
                  value={formData.yedekParcaAdet}
                  onChange={handleAdetChange}
                  error={!!errors.yedekParcaAdet}
                  helperText={errors.yedekParcaAdet || `Mevcut stok: ${selectedYedekParca.stokAdedi}`}
                  required
                  disabled={loading}
                  slotProps={{
                    htmlInput: { min: 1, max: selectedYedekParca.stokAdedi, step: 1 },
                  }}
                />
              </Grid>
            )}

            {selectedYedekParca && (
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Birim Fiyat (₺)"
                  value={selectedYedekParca.birimFiyat.toFixed(2)}
                  disabled
                  slotProps={{
                    inputLabel: { shrink: true },
                  }}
                />
              </Grid>
            )}

            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Açıklama"
                name="aciklama"
                value={formData.aciklama}
                onChange={handleChange}
                error={!!errors.aciklama}
                helperText={errors.aciklama}
                required
                disabled={loading}
                multiline
                rows={3}
                placeholder="İşlem detaylarını giriniz"
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Maliyet (₺)"
                name="maliyet"
                type="number"
                value={formData.maliyet}
                onChange={handleChange}
                error={!!errors.maliyet}
                helperText={
                  errors.maliyet || 
                  (selectedYedekParca 
                    ? `Otomatik hesaplandı: ${formData.yedekParcaAdet} x ${selectedYedekParca.birimFiyat.toFixed(2)} ₺` 
                    : 'İşlem maliyetini giriniz')
                }
                required
                disabled={loading || !!selectedYedekParca}
                slotProps={{
                  htmlInput: { min: 0, step: 0.01 },
                  inputLabel: { shrink: true },
                }}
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
            Ekle
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};

export default IslemForm;
