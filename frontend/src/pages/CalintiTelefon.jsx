import { useState, useEffect } from 'react';
import {
  Box,
  Paper,
  Typography,
  TextField,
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
  Grid,
  Alert,
  Chip,
  CircularProgress,
  Tooltip,
} from '@mui/material';
import { Add as AddIcon, Delete as DeleteIcon, Search as SearchIcon, Lock as LockIcon } from '@mui/icons-material';
import { useAuth } from '../contexts/AuthContext';

const CalintiTelefon = () => {
  const { tenant } = useAuth();
  const [kayitlar, setKayitlar] = useState([]);
  const [loading, setLoading] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [sorgulamaImei, setSorgulamaImei] = useState('');
  const [sorgulamaSonuc, setSorgulamaSonuc] = useState(null);
  const [formData, setFormData] = useState({
    imei: '',
    marka: '',
    model: '',
    firmaAdi: '',
  });

  useEffect(() => {
    fetchKayitlar();
  }, []);

  const fetchKayitlar = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/calinti-telefon', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });
      if (response.ok) {
        const data = await response.json();
        setKayitlar(data);
      }
    } catch (error) {
      console.error('Kayıtlar yüklenirken hata:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSorgula = async () => {
    if (!sorgulamaImei.trim()) {
      alert('Lütfen IMEI numarası giriniz');
      return;
    }

    try {
      const response = await fetch(`/api/calinti-telefon/sorgula/${sorgulamaImei}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setSorgulamaSonuc(data);
      } else if (response.status === 404) {
        setSorgulamaSonuc({ bulunamadi: true });
      }
    } catch (error) {
      console.error('Sorgulama hatası:', error);
      alert('Sorgulama sırasında hata oluştu');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const response = await fetch('/api/calinti-telefon', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        alert('Çalıntı telefon kaydı eklendi');
        setFormOpen(false);
        setFormData({ imei: '', marka: '', model: '', firmaAdi: '' });
        fetchKayitlar();
      } else {
        const error = await response.json();
        alert(error.message || 'Kayıt eklenirken hata oluştu');
      }
    } catch (error) {
      console.error('Kayıt hatası:', error);
      alert('Kayıt eklenirken hata oluştu');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Bu kaydı silmek istediğinizden emin misiniz?')) {
      return;
    }

    try {
      const response = await fetch(`/api/calinti-telefon/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });

      if (response.ok) {
        alert('Kayıt silindi');
        fetchKayitlar();
      }
    } catch (error) {
      console.error('Silme hatası:', error);
      alert('Kayıt silinirken hata oluştu');
    }
  };

  return (
    <Box>
      {/* Sorgulama Bölümü */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography variant="h5" gutterBottom>
          Çalıntı Telefon Sorgulama
        </Typography>
        <Alert severity="info" sx={{ mb: 2 }}>
          Bu sorgulama <strong>TÜM ŞİRKETLERİN</strong> çalıntı telefon kayıtlarında arama yapar.
        </Alert>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={8}>
            <TextField
              fullWidth
              label="IMEI Numarası"
              value={sorgulamaImei}
              onChange={(e) => setSorgulamaImei(e.target.value)}
              onKeyPress={(e) => {
                if (e.key === 'Enter') {
                  handleSorgula();
                }
              }}
            />
          </Grid>
          <Grid item xs={12} md={4}>
            <Button
              fullWidth
              variant="contained"
              size="large"
              startIcon={<SearchIcon />}
              onClick={handleSorgula}
            >
              Sorgula
            </Button>
          </Grid>
        </Grid>

        {sorgulamaSonuc && (
          <Box mt={3}>
            {sorgulamaSonuc.bulunamadi ? (
              <Alert severity="success">
                Bu IMEI numarası çalıntı kayıtlarında bulunamadı. Telefon temiz görünüyor.
              </Alert>
            ) : (
              <Alert severity="error" sx={{ '& .MuiAlert-message': { width: '100%' } }}>
                <Typography variant="h6" gutterBottom>
                  ⚠️ DİKKAT: BU TELEFON ÇALINTI OLARAK BİLDİRİLMİŞ!
                </Typography>
                <Grid container spacing={2} sx={{ mt: 1 }}>
                  <Grid item xs={6}>
                    <Typography variant="body2" color="text.secondary">IMEI:</Typography>
                    <Typography variant="body1" fontWeight="bold">{sorgulamaSonuc.imei}</Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="body2" color="text.secondary">Marka:</Typography>
                    <Typography variant="body1" fontWeight="bold">{sorgulamaSonuc.marka}</Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="body2" color="text.secondary">Model:</Typography>
                    <Typography variant="body1" fontWeight="bold">{sorgulamaSonuc.model}</Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="body2" color="text.secondary">Firma:</Typography>
                    <Typography variant="body1" fontWeight="bold">{sorgulamaSonuc.firmaAdi}</Typography>
                  </Grid>
                  <Grid item xs={12}>
                    <Typography variant="body2" color="text.secondary">Bildirim Tarihi:</Typography>
                    <Typography variant="body1">
                      {new Date(sorgulamaSonuc.bildirimTarihi).toLocaleDateString('tr-TR')}
                    </Typography>
                  </Grid>
                </Grid>
              </Alert>
            )}
          </Box>
        )}
      </Paper>

      {/* Kayıt Listesi */}
      <Paper sx={{ p: 3 }}>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
          <Typography variant="h5">
            Çalıntı Telefon Kayıtları
          </Typography>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => setFormOpen(true)}
          >
            Yeni Kayıt
          </Button>
        </Box>
        <Alert severity="warning" sx={{ mb: 3 }}>
          Aşağıdaki liste <strong>TÜM ŞİRKETLERİN</strong> çalıntı telefon kayıtlarını gösterir.
        </Alert>

        {loading ? (
          <Box display="flex" justifyContent="center" p={3}>
            <CircularProgress />
          </Box>
        ) : (
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>IMEI</TableCell>
                  <TableCell>Marka</TableCell>
                  <TableCell>Model</TableCell>
                  <TableCell>Firma Adı</TableCell>
                  <TableCell>Bildirim Tarihi</TableCell>
                  <TableCell align="center">İşlemler</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {kayitlar.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} align="center">
                      Henüz kayıt bulunmuyor
                    </TableCell>
                  </TableRow>
                ) : (
                  kayitlar.map((kayit) => (
                    <TableRow key={kayit.id}>
                      <TableCell>
                        <Chip label={kayit.imei} color="error" size="small" />
                      </TableCell>
                      <TableCell>{kayit.marka}</TableCell>
                      <TableCell>{kayit.model}</TableCell>
                      <TableCell>{kayit.firmaAdi}</TableCell>
                      <TableCell>
                        {new Date(kayit.bildirimTarihi).toLocaleDateString('tr-TR')}
                      </TableCell>
                      <TableCell align="center">
                        {kayit.firmaAdi === tenant?.firmaAdi ? (
                          <Tooltip title="Kaydı sil">
                            <IconButton
                              size="small"
                              color="error"
                              onClick={() => handleDelete(kayit.id)}
                            >
                              <DeleteIcon />
                            </IconButton>
                          </Tooltip>
                        ) : (
                          <Tooltip title="Sadece kendi şirketinizin kayıtlarını silebilirsiniz">
                            <span>
                              <IconButton size="small" disabled>
                                <LockIcon />
                              </IconButton>
                            </span>
                          </Tooltip>
                        )}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Paper>

      {/* Form Dialog */}
      <Dialog open={formOpen} onClose={() => setFormOpen(false)} maxWidth="sm" fullWidth>
        <form onSubmit={handleSubmit}>
          <DialogTitle>Yeni Çalıntı Telefon Kaydı</DialogTitle>
          <DialogContent>
            <Grid container spacing={2} sx={{ mt: 1 }}>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="IMEI Numarası"
                  value={formData.imei}
                  onChange={(e) => setFormData({ ...formData, imei: e.target.value })}
                  required
                  inputProps={{ maxLength: 15 }}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Marka"
                  value={formData.marka}
                  onChange={(e) => setFormData({ ...formData, marka: e.target.value })}
                  required
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Model"
                  value={formData.model}
                  onChange={(e) => setFormData({ ...formData, model: e.target.value })}
                  required
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Firma Adı"
                  value={formData.firmaAdi}
                  onChange={(e) => setFormData({ ...formData, firmaAdi: e.target.value })}
                  required
                />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setFormOpen(false)}>İptal</Button>
            <Button type="submit" variant="contained">Kaydet</Button>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  );
};

export default CalintiTelefon;
