import { useState, useEffect } from 'react';
import {
  Box,
  Paper,
  Typography,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  Grid,
  Chip,
  CircularProgress,
  Alert,
} from '@mui/material';
import { Add as AddIcon, Edit as EditIcon, Delete as DeleteIcon } from '@mui/icons-material';
import personelService from '../../services/personelService';
import '../../styles/FormDialog.css';

const PersonelYonetimi = () => {
  const [personnel, setPersonnel] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedPersonel, setSelectedPersonel] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [formData, setFormData] = useState({
    ad: '',
    soyad: '',
    email: '',
    telefon: '',
    pozisyon: '',
    departman: '',
    maas: '',
    iseBaslamaTarihi: new Date().toISOString().split('T')[0],
    durum: 'Aktif',
    adres: '',
    tcKimlikNo: '',
    notlar: '',
  });

  useEffect(() => {
    fetchPersonnel();
  }, []);

  const fetchPersonnel = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await personelService.getAll();
      setPersonnel(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Personel listesi yüklenirken hata oluştu');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenForm = (personel = null) => {
    if (personel) {
      setSelectedPersonel(personel);
      setFormData({
        ad: personel.ad,
        soyad: personel.soyad,
        email: personel.email,
        telefon: personel.telefon,
        pozisyon: personel.pozisyon,
        departman: personel.departman || '',
        maas: personel.maas || '',
        iseBaslamaTarihi: personel.iseBaslamaTarihi
          ? new Date(personel.iseBaslamaTarihi).toISOString().split('T')[0]
          : new Date().toISOString().split('T')[0],
        durum: personel.durum,
        adres: personel.adres || '',
        tcKimlikNo: personel.tcKimlikNo || '',
        notlar: personel.notlar || '',
      });
    } else {
      setSelectedPersonel(null);
      setFormData({
        ad: '',
        soyad: '',
        email: '',
        telefon: '',
        pozisyon: '',
        departman: '',
        maas: '',
        iseBaslamaTarihi: new Date().toISOString().split('T')[0],
        durum: 'Aktif',
        adres: '',
        tcKimlikNo: '',
        notlar: '',
      });
    }
    setFormOpen(true);
  };

  const handleCloseForm = () => {
    setFormOpen(false);
    setSelectedPersonel(null);
  };

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (selectedPersonel) {
        await personelService.update(selectedPersonel.id, formData);
      } else {
        await personelService.create(formData);
      }
      handleCloseForm();
      fetchPersonnel();
    } catch (error) {
      console.error('Personel kaydedilirken hata:', error);
      alert(error.response?.data?.message || 'Personel kaydedilirken hata oluştu');
    }
  };

  const handleDeleteClick = (id) => {
    setDeleteId(id);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    try {
      await personelService.delete(deleteId);
      setDeleteDialogOpen(false);
      setDeleteId(null);
      fetchPersonnel();
    } catch (error) {
      console.error('Personel silinirken hata:', error);
      alert(error.response?.data?.message || 'Personel silinirken hata oluştu');
    }
  };

  const getDurumColor = (durum) => {
    switch (durum) {
      case 'Aktif':
        return 'success';
      case 'Pasif':
        return 'error';
      case 'İzinli':
        return 'warning';
      default:
        return 'default';
    }
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" p={3}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Box p={3}>
        <Alert severity="error">{error}</Alert>
      </Box>
    );
  }

  return (
    <Paper sx={{ p: 3 }}>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h6">Personel Yönetimi</Typography>
        <Button
          variant="contained"
          color="primary"
          startIcon={<AddIcon />}
          onClick={() => handleOpenForm()}
        >
          Yeni Personel
        </Button>
      </Box>

      <TableContainer>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Ad Soyad</TableCell>
              <TableCell>Email</TableCell>
              <TableCell>Telefon</TableCell>
              <TableCell>Pozisyon</TableCell>
              <TableCell>Departman</TableCell>
              <TableCell>Durum</TableCell>
              <TableCell align="center">İşlemler</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {personnel.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} align="center">
                  Personel bulunamadı
                </TableCell>
              </TableRow>
            ) : (
              personnel.map((personel) => (
                <TableRow key={personel.id} hover>
                  <TableCell>{`${personel.ad} ${personel.soyad}`}</TableCell>
                  <TableCell>{personel.email}</TableCell>
                  <TableCell>{personel.telefon}</TableCell>
                  <TableCell>{personel.pozisyon}</TableCell>
                  <TableCell>{personel.departman || '-'}</TableCell>
                  <TableCell>
                    <Chip
                      label={personel.durum}
                      color={getDurumColor(personel.durum)}
                      size="small"
                    />
                  </TableCell>
                  <TableCell align="center">
                    <IconButton
                      size="small"
                      color="primary"
                      onClick={() => handleOpenForm(personel)}
                    >
                      <EditIcon fontSize="small" />
                    </IconButton>
                    <IconButton
                      size="small"
                      color="error"
                      onClick={() => handleDeleteClick(personel.id)}
                    >
                      <DeleteIcon fontSize="small" />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Form Dialog */}
      <Dialog open={formOpen} onClose={handleCloseForm} maxWidth="md" fullWidth className="form-dialog-container">
        <form onSubmit={handleSubmit}>
          <DialogTitle className="form-dialog-title">
            {selectedPersonel ? 'Personel Düzenle' : 'Yeni Personel'}
          </DialogTitle>
          <DialogContent className="form-dialog-content">
            <Grid container spacing={2} sx={{ mt: 1 }}>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Ad"
                  name="ad"
                  value={formData.ad}
                  onChange={handleChange}
                  required
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Soyad"
                  name="soyad"
                  value={formData.soyad}
                  onChange={handleChange}
                  required
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Telefon"
                  name="telefon"
                  value={formData.telefon}
                  onChange={handleChange}
                  required
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Pozisyon"
                  name="pozisyon"
                  value={formData.pozisyon}
                  onChange={handleChange}
                  required
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Departman"
                  name="departman"
                  value={formData.departman}
                  onChange={handleChange}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Maaş"
                  name="maas"
                  type="number"
                  value={formData.maas}
                  onChange={handleChange}
                  inputProps={{ min: 0, step: 0.01 }}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="İşe Başlama Tarihi"
                  name="iseBaslamaTarihi"
                  type="date"
                  value={formData.iseBaslamaTarihi}
                  onChange={handleChange}
                  required
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>
              {selectedPersonel && (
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
                    <MenuItem value="Aktif">Aktif</MenuItem>
                    <MenuItem value="Pasif">Pasif</MenuItem>
                    <MenuItem value="İzinli">İzinli</MenuItem>
                  </TextField>
                </Grid>
              )}
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="TC Kimlik No"
                  name="tcKimlikNo"
                  value={formData.tcKimlikNo}
                  onChange={handleChange}
                  inputProps={{ maxLength: 11 }}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Adres"
                  name="adres"
                  value={formData.adres}
                  onChange={handleChange}
                  multiline
                  rows={2}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Notlar"
                  name="notlar"
                  value={formData.notlar}
                  onChange={handleChange}
                  multiline
                  rows={2}
                />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions className="form-dialog-actions">
            <Button onClick={handleCloseForm} variant="outlined">İptal</Button>
            <Button type="submit" variant="contained" color="primary">
              {selectedPersonel ? 'Güncelle' : 'Kaydet'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* Delete Dialog */}
      <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)}>
        <DialogTitle>Personeli Sil</DialogTitle>
        <DialogContent>
          Bu personeli silmek istediğinizden emin misiniz?
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)}>İptal</Button>
          <Button onClick={handleDeleteConfirm} color="error" variant="contained">
            Sil
          </Button>
        </DialogActions>
      </Dialog>
    </Paper>
  );
};

export default PersonelYonetimi;
