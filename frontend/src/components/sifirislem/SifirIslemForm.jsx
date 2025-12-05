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
  Box,
  Typography,
  IconButton,
} from '@mui/material';
import { CloudUpload as UploadIcon, Delete as DeleteIcon } from '@mui/icons-material';
import '../../styles/FormDialog.css';

const SifirIslemForm = ({ open, onClose, onSubmit, initialData }) => {
  const [formData, setFormData] = useState({
    urunTipi: 'Telefon',
    marka: '',
    model: '',
    imei: '',
    tedarikci: '',
    alisFiyati: '',
    satisFiyati: '',
    adet: '1',
    faturaNo: '',
    odemeTipi: 'Nakit',
    aciklama: '',
    alisTarihi: new Date().toISOString().split('T')[0],
    durum: 'Stokta',
  });

  const [selectedFile, setSelectedFile] = useState(null);
  const [existingFile, setExistingFile] = useState(null);
  const [imeiList, setImeiList] = useState(['']);
  const [imeiErrors, setImeiErrors] = useState([]);

  useEffect(() => {
    if (initialData) {
      setFormData({
        urunTipi: initialData.urunTipi || 'Telefon',
        marka: initialData.marka || '',
        model: initialData.model || '',
        imei: initialData.imei || '',
        tedarikci: initialData.tedarikci || '',
        alisFiyati: initialData.alisFiyati || '',
        satisFiyati: initialData.satisFiyati || '',
        adet: initialData.adet || '1',
        faturaNo: initialData.faturaNo || '',
        odemeTipi: initialData.odemeTipi || 'Nakit',
        aciklama: initialData.aciklama || '',
        alisTarihi: initialData.alisTarihi
          ? new Date(initialData.alisTarihi).toISOString().split('T')[0]
          : new Date().toISOString().split('T')[0],
        durum: initialData.durum || 'Stokta',
      });
      setExistingFile(initialData.faturaDosyasi);
      // Initialize IMEI list from existing data
      if (initialData.imei) {
        const imeis = initialData.imei.split(',').map(i => i.trim());
        setImeiList(imeis.length > 0 ? imeis : ['']);
        setImeiErrors(Array(imeis.length).fill([]));
      }
    } else {
      // Reset for new entry
      setImeiList(['']);
      setImeiErrors([[]]);
    }
  }, [initialData, open]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    // When adet changes, adjust IMEI list
    if (name === 'adet') {
      const count = parseInt(value) || 1;
      const currentImeis = [...imeiList];
      const currentErrors = [...imeiErrors];
      
      if (count > currentImeis.length) {
        // Add empty IMEI fields
        setImeiList([...currentImeis, ...Array(count - currentImeis.length).fill('')]);
        setImeiErrors([...currentErrors, ...Array(count - currentErrors.length).fill([])]);
      } else if (count < currentImeis.length) {
        // Remove extra IMEI fields
        setImeiList(currentImeis.slice(0, count));
        setImeiErrors(currentErrors.slice(0, count));
      }
    }
  };

  const validateImei = (imei, index) => {
    const errors = [];
    
    // Check if IMEI is exactly 15 digits
    if (imei.trim() !== '') {
      if (!/^\d{15}$/.test(imei.trim())) {
        errors.push('IMEI 15 rakamdan oluşmalıdır');
      }
      
      // Check for duplicates
      const duplicateIndex = imeiList.findIndex((item, i) => 
        i !== index && item.trim() === imei.trim() && imei.trim() !== ''
      );
      if (duplicateIndex !== -1) {
        errors.push(`Bu IMEI zaten IMEI ${duplicateIndex + 1}'de kullanılıyor`);
      }
    }
    
    return errors;
  };

  const handleImeiChange = (index, value) => {
    const newImeiList = [...imeiList];
    newImeiList[index] = value;
    setImeiList(newImeiList);
    
    // Validate and update errors
    const newErrors = [...imeiErrors];
    newErrors[index] = validateImei(value, index);
    setImeiErrors(newErrors);
    
    // Also revalidate other IMEIs for duplicate check
    newImeiList.forEach((imei, i) => {
      if (i !== index && imei.trim() !== '') {
        newErrors[i] = validateImei(imei, i);
      }
    });
    setImeiErrors(newErrors);
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validate file type
      const allowedTypes = ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png'];
      if (!allowedTypes.includes(file.type)) {
        alert('Sadece PDF, JPG, JPEG ve PNG dosyaları yüklenebilir');
        return;
      }
      // Validate file size (5MB)
      if (file.size > 5 * 1024 * 1024) {
        alert('Dosya boyutu en fazla 5MB olabilir');
        return;
      }
      setSelectedFile(file);
    }
  };

  const handleRemoveFile = () => {
    setSelectedFile(null);
    setExistingFile(null);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    // Validate IMEI entries
    const adet = parseInt(formData.adet) || 1;
    const filledImeis = imeiList.filter(imei => imei.trim() !== '');
    
    if (filledImeis.length !== adet) {
      alert(`Lütfen ${adet} adet IMEI numarası girin`);
      return;
    }

    // Check for IMEI validation errors
    const hasErrors = imeiErrors.some(errors => errors && errors.length > 0);
    if (hasErrors) {
      alert('Lütfen IMEI hatalarını düzeltin');
      return;
    }

    // Validate all IMEIs are 15 digits
    for (let i = 0; i < filledImeis.length; i++) {
      if (!/^\d{15}$/.test(filledImeis[i].trim())) {
        alert(`IMEI ${i + 1}: IMEI numarası tam olarak 15 rakamdan oluşmalıdır`);
        return;
      }
    }

    // Check for duplicate IMEIs
    const uniqueImeis = new Set(filledImeis.map(imei => imei.trim()));
    if (uniqueImeis.size !== filledImeis.length) {
      alert('Aynı IMEI numarası birden fazla kez kullanılamaz');
      return;
    }

    const submitFormData = new FormData();
    Object.keys(formData).forEach((key) => {
      if (key !== 'imei') {
        submitFormData.append(key, formData[key]);
      }
    });

    // Join IMEI list with comma
    submitFormData.append('imei', imeiList.join(', '));

    if (selectedFile) {
      submitFormData.append('faturaDosyasi', selectedFile);
    }

    onSubmit(submitFormData);
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth className="form-dialog-container">
      <form onSubmit={handleSubmit}>
        <DialogTitle className="form-dialog-title">{initialData ? 'Alım Kaydı Düzenle' : 'Yeni Alım Kaydı'}</DialogTitle>
        <DialogContent className="form-dialog-content">
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12} sm={6}>
              <TextField
                select
                fullWidth
                label="Ürün Tipi"
                name="urunTipi"
                value={formData.urunTipi}
                onChange={handleChange}
                required
              >
                <MenuItem value="Telefon">Telefon</MenuItem>
                <MenuItem value="Tablet">Tablet</MenuItem>
                <MenuItem value="Akıllı Saat">Akıllı Saat</MenuItem>
                <MenuItem value="Aksesuar">Aksesuar</MenuItem>
              </TextField>
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Marka"
                name="marka"
                value={formData.marka}
                onChange={handleChange}
                required
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Model"
                name="model"
                value={formData.model}
                onChange={handleChange}
                required
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Adet"
                name="adet"
                type="number"
                value={formData.adet}
                onChange={handleChange}
                required
                inputProps={{ min: 1 }}
              />
            </Grid>

            {/* IMEI inputs - one for each adet */}
            <Grid item xs={12}>
              <Typography variant="subtitle2" gutterBottom sx={{ mt: 1 }}>
                IMEI Numaraları (Her ürün için 15 haneli IMEI girin)
              </Typography>
              <Grid container spacing={2}>
                {imeiList.map((imei, index) => (
                  <Grid item xs={12} sm={6} key={index}>
                    <TextField
                      fullWidth
                      label={`IMEI ${index + 1}`}
                      value={imei}
                      onChange={(e) => handleImeiChange(index, e.target.value)}
                      onKeyPress={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                        }
                      }}
                      required
                      placeholder="15 haneli IMEI numarası"
                      error={imeiErrors[index] && imeiErrors[index].length > 0}
                      helperText={imeiErrors[index] && imeiErrors[index].length > 0 ? imeiErrors[index].join(', ') : '15 rakam'}
                      inputProps={{ 
                        maxLength: 15,
                        pattern: '[0-9]*'
                      }}
                    />
                  </Grid>
                ))}
              </Grid>
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Tedarikçi"
                name="tedarikci"
                value={formData.tedarikci}
                onChange={handleChange}
                required
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Alış Fiyatı"
                name="alisFiyati"
                type="number"
                value={formData.alisFiyati}
                onChange={handleChange}
                required
                inputProps={{ min: 0, step: 0.01 }}
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Satış Fiyatı"
                name="satisFiyati"
                type="number"
                value={formData.satisFiyati}
                onChange={handleChange}
                required
                inputProps={{ min: 0, step: 0.01 }}
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Fatura No"
                name="faturaNo"
                value={formData.faturaNo}
                onChange={handleChange}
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

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Alış Tarihi"
                name="alisTarihi"
                type="date"
                value={formData.alisTarihi}
                onChange={handleChange}
                required
                InputLabelProps={{ shrink: true }}
              />
            </Grid>

            {initialData && (
              <Grid item xs={12} sm={6}>
                <TextField
                  select
                  fullWidth
                  label="Durum"
                  name="durum"
                  value={formData.durum}
                  onChange={handleChange}
                  required
                >
                  <MenuItem value="Stokta">Stokta</MenuItem>
                  <MenuItem value="Satıldı">Satıldı</MenuItem>
                </TextField>
              </Grid>
            )}

            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Açıklama"
                name="aciklama"
                value={formData.aciklama}
                onChange={handleChange}
                multiline
                rows={2}
              />
            </Grid>

            <Grid item xs={12}>
              <Box>
                <Typography variant="subtitle2" gutterBottom>
                  Fatura Yükle (PDF, JPG, PNG - Max 5MB)
                </Typography>
                <Box display="flex" alignItems="center" gap={2}>
                  <Button
                    variant="outlined"
                    component="label"
                    startIcon={<UploadIcon />}
                  >
                    Dosya Seç
                    <input
                      type="file"
                      hidden
                      accept=".pdf,.jpg,.jpeg,.png"
                      onChange={handleFileChange}
                    />
                  </Button>
                  {(selectedFile || existingFile) && (
                    <Box display="flex" alignItems="center" gap={1}>
                      <Typography variant="body2">
                        {selectedFile ? selectedFile.name : 'Mevcut fatura'}
                      </Typography>
                      <IconButton size="small" color="error" onClick={handleRemoveFile}>
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </Box>
                  )}
                </Box>
              </Box>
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

export default SifirIslemForm;
