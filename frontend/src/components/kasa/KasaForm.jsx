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
} from '@mui/material';
import '../../styles/FormDialog.css';

const KasaForm = ({ open, onClose, onSubmit, initialData }) => {
  const [formData, setFormData] = useState({
    islemTipi: 'Gelir',
    kategori: 'Satış',
    tutar: '',
    aciklama: '',
    odemeTipi: 'Nakit',
    referans: '',
    tarih: new Date().toISOString().split('T')[0],
  });

  useEffect(() => {
    if (initialData) {
      setFormData({
        ...initialData,
        tarih: initialData.tarih ? new Date(initialData.tarih).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
      });
    }
  }, [initialData]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  const gelirKategoriler = ['Satış', 'Servis Geliri', 'Diğer Gelir'];
  const giderKategoriler = ['Alım', 'Kira', 'Maaş', 'Fatura', 'Diğer Gider'];

  const kategoriler = formData.islemTipi === 'Gelir' ? gelirKategoriler : giderKategoriler;

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth className="form-dialog-container">
      <form onSubmit={handleSubmit}>
        <DialogTitle className="form-dialog-title">{initialData ? 'İşlem Düzenle' : 'Yeni İşlem'}</DialogTitle>
        <DialogContent className="form-dialog-content">
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12} sm={6}>
              <TextField
                select
                fullWidth
                label="İşlem Tipi"
                name="islemTipi"
                value={formData.islemTipi}
                onChange={handleChange}
                required
              >
                <MenuItem value="Gelir">Gelir</MenuItem>
                <MenuItem value="Gider">Gider</MenuItem>
              </TextField>
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                select
                fullWidth
                label="Kategori"
                name="kategori"
                value={formData.kategori}
                onChange={handleChange}
                required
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
                label="Tutar"
                name="tutar"
                type="number"
                value={formData.tutar}
                onChange={handleChange}
                required
                inputProps={{ min: 0, step: 0.01 }}
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                select
                fullWidth
                label="Ödeme Tipi"
                name="odemeTipi"
                value={formData.odemeTipi}
                onChange={handleChange}
                required
              >
                <MenuItem value="Nakit">Nakit</MenuItem>
                <MenuItem value="Kredi Kartı">Kredi Kartı</MenuItem>
                <MenuItem value="Banka Transferi">Banka Transferi</MenuItem>
                <MenuItem value="Çek">Çek</MenuItem>
              </TextField>
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Açıklama"
                name="aciklama"
                value={formData.aciklama}
                onChange={handleChange}
                required
                multiline
                rows={2}
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Referans"
                name="referans"
                value={formData.referans}
                onChange={handleChange}
                placeholder="Fatura No, Fiş No vb."
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Tarih"
                name="tarih"
                type="date"
                value={formData.tarih}
                onChange={handleChange}
                required
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions className="form-dialog-actions">
          <Button onClick={onClose} variant="outlined">İptal</Button>
          <Button type="submit" variant="contained" color="primary">
            {initialData ? 'Güncelle' : 'Kaydet'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};

export default KasaForm;
