import { useState } from 'react';
import {
  Box,
  Paper,
  Typography,
  TextField,
  Button,
  Grid,
  Card,
  CardContent,
  Chip,
  Alert,
  CircularProgress,
  Divider,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from '@mui/material';
import { Search as SearchIcon, Inventory, Build, SwapHoriz, ShoppingCart } from '@mui/icons-material';
import imeiSorgulamaService from '../services/imeiSorgulamaService';
import { useAuth } from '../contexts/AuthContext';

const ImeiSorgulama = () => {
  const { user } = useAuth();
  const isSuperAdmin = user?.rol === 'SuperAdmin';
  
  const [imei, setImei] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [results, setResults] = useState(null);

  const handleSearch = async () => {
    if (!imei.trim()) {
      setError('Lütfen bir IMEI numarası giriniz');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const data = await imeiSorgulamaService.searchImei(imei.trim());
      setResults(data);
    } catch (err) {
      if (err.response?.status === 403) {
        setError('Bu özellik sadece Premium ve Enterprise aboneliklerde kullanılabilir');
      } else if (err.response?.status === 404) {
        setError('IMEI numarası bulunamadı');
        setResults(null);
      } else {
        setError(err.response?.data?.message || 'IMEI sorgulanırken hata oluştu');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  const formatCurrency = (value) => {
    return value?.toLocaleString('tr-TR', {
      style: 'currency',
      currency: 'TRY',
    });
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('tr-TR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <Box>
      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography variant="h5" component="h1" gutterBottom>
          IMEI Sorgulama
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
          Tüm modüllerdeki IMEI kayıtlarını arayın (Premium/Enterprise özelliği)
        </Typography>

        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={8}>
            <TextField
              fullWidth
              label="IMEI Numarası"
              value={imei}
              onChange={(e) => setImei(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="IMEI numarasını giriniz"
              disabled={loading}
            />
          </Grid>
          <Grid item xs={12} md={4}>
            <Button
              fullWidth
              variant="contained"
              size="large"
              startIcon={loading ? <CircularProgress size={20} /> : <SearchIcon />}
              onClick={handleSearch}
              disabled={loading}
            >
              Sorgula
            </Button>
          </Grid>
        </Grid>

        {error && (
          <Alert severity="error" sx={{ mt: 2 }}>
            {error}
          </Alert>
        )}
      </Paper>

      {results && (
        <Box>
          {/* ÇALINTI TELEFON UYARISI */}
          {results.calintiTelefon && (
            <Alert 
              severity="error" 
              sx={{ 
                mb: 3, 
                fontSize: '1.1rem',
                fontWeight: 'bold',
                '& .MuiAlert-icon': {
                  fontSize: '2rem'
                }
              }}
            >
              <Typography variant="h6" sx={{ mb: 1 }}>
                ⚠️ DİKKAT: BU CİHAZ ÇALINTI OLARAK BİLDİRİLMİŞTİR!
              </Typography>
              <Typography variant="body1">
                <strong>IMEI:</strong> {results.calintiTelefon.imei}
              </Typography>
              <Typography variant="body1">
                <strong>Marka/Model:</strong> {results.calintiTelefon.marka} {results.calintiTelefon.model}
              </Typography>
              <Typography variant="body1">
                <strong>Bildiren Şirket:</strong> {results.calintiTelefon.sirketAdi}
              </Typography>
              <Typography variant="body1">
                <strong>Bildirim Tarihi:</strong> {formatDate(results.calintiTelefon.bildirimTarihi)}
              </Typography>
            </Alert>
          )}

          <Paper sx={{ p: 3, mb: 3 }}>
            <Typography variant="h6" gutterBottom>
              Sonuçlar: {results.imei}
            </Typography>
            <Chip
              label={`Toplam ${results.toplamKayit} kayıt bulundu`}
              color="primary"
              sx={{ mb: 2 }}
            />
          </Paper>

          {/* Envanter Sonuçları */}
          {results.envanter && results.envanter.length > 0 && (
            <Card sx={{ mb: 3 }}>
              <CardContent>
                <Box display="flex" alignItems="center" mb={2}>
                  <Inventory color="primary" sx={{ mr: 1 }} />
                  <Typography variant="h6">
                    Envanter ({results.envanter.length})
                  </Typography>
                </Box>
                <Divider sx={{ mb: 2 }} />
                <TableContainer>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        {isSuperAdmin && <TableCell>Şirket</TableCell>}
                        <TableCell>Marka</TableCell>
                        <TableCell>Model</TableCell>
                        <TableCell align="right">Stok</TableCell>
                        <TableCell align="right">Alış Fiyatı</TableCell>
                        <TableCell align="right">Satış Fiyatı</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {results.envanter.map((item) => (
                        <TableRow key={item.id}>
                          {isSuperAdmin && <TableCell><Chip label={item.sirketAdi} size="small" color="primary" variant="outlined" /></TableCell>}
                          <TableCell>{item.marka}</TableCell>
                          <TableCell>{item.model}</TableCell>
                          <TableCell align="right">{item.stokAdedi}</TableCell>
                          <TableCell align="right">{formatCurrency(item.alisFiyati)}</TableCell>
                          <TableCell align="right">{formatCurrency(item.satisFiyati)}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              </CardContent>
            </Card>
          )}

          {/* Servis Kayıtları */}
          {results.servisKayitlari && results.servisKayitlari.length > 0 && (
            <Card sx={{ mb: 3 }}>
              <CardContent>
                <Box display="flex" alignItems="center" mb={2}>
                  <Build color="warning" sx={{ mr: 1 }} />
                  <Typography variant="h6">
                    Servis Kayıtları ({results.servisKayitlari.length})
                  </Typography>
                </Box>
                <Divider sx={{ mb: 2 }} />
                <TableContainer>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        {isSuperAdmin && <TableCell>Şirket</TableCell>}
                        <TableCell>Müşteri</TableCell>
                        <TableCell>Telefon</TableCell>
                        <TableCell>Arıza</TableCell>
                        <TableCell>Durum</TableCell>
                        <TableCell>Tarih</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {results.servisKayitlari.map((item) => (
                        <TableRow key={item.id}>
                          {isSuperAdmin && <TableCell><Chip label={item.sirketAdi} size="small" color="warning" variant="outlined" /></TableCell>}
                          <TableCell>{item.musteriAdi}</TableCell>
                          <TableCell>{item.telefon}</TableCell>
                          <TableCell>{item.ariza}</TableCell>
                          <TableCell>
                            <Chip label={item.durum} size="small" />
                          </TableCell>
                          <TableCell>{formatDate(item.kayitTarihi)}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              </CardContent>
            </Card>
          )}

          {/* İkinci El İşlemler */}
          {results.ikinciElIslemler && results.ikinciElIslemler.length > 0 && (
            <Card sx={{ mb: 3 }}>
              <CardContent>
                <Box display="flex" alignItems="center" mb={2}>
                  <SwapHoriz color="success" sx={{ mr: 1 }} />
                  <Typography variant="h6">
                    İkinci El İşlemler ({results.ikinciElIslemler.length})
                  </Typography>
                </Box>
                <Divider sx={{ mb: 2 }} />
                <TableContainer>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        {isSuperAdmin && <TableCell>Şirket</TableCell>}
                        <TableCell>İşlem Tipi</TableCell>
                        <TableCell>Müşteri</TableCell>
                        <TableCell>Telefon</TableCell>
                        <TableCell align="right">Fiyat</TableCell>
                        <TableCell>Tarih</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {results.ikinciElIslemler.map((item) => (
                        <TableRow key={item.id}>
                          {isSuperAdmin && <TableCell><Chip label={item.sirketAdi} size="small" color="success" variant="outlined" /></TableCell>}
                          <TableCell>
                            <Chip
                              label={item.islemTipi}
                              color={item.islemTipi === 'Alım' ? 'warning' : 'success'}
                              size="small"
                            />
                          </TableCell>
                          <TableCell>{item.musteriAdi}</TableCell>
                          <TableCell>{item.telefon}</TableCell>
                          <TableCell align="right">{formatCurrency(item.fiyat)}</TableCell>
                          <TableCell>{formatDate(item.islemTarihi)}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              </CardContent>
            </Card>
          )}

          {/* Sıfır İşlemler */}
          {results.sifirIslemler && results.sifirIslemler.length > 0 && (
            <Card sx={{ mb: 3 }}>
              <CardContent>
                <Box display="flex" alignItems="center" mb={2}>
                  <ShoppingCart color="info" sx={{ mr: 1 }} />
                  <Typography variant="h6">
                    Sıfır İşlemler ({results.sifirIslemler.length})
                  </Typography>
                </Box>
                <Divider sx={{ mb: 2 }} />
                <TableContainer>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        {isSuperAdmin && <TableCell>Şirket</TableCell>}
                        <TableCell>İşlem Tipi</TableCell>
                        <TableCell>Müşteri</TableCell>
                        <TableCell>Telefon</TableCell>
                        <TableCell align="right">Fiyat</TableCell>
                        <TableCell>Tarih</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {results.sifirIslemler.map((item) => (
                        <TableRow key={item.id}>
                          {isSuperAdmin && <TableCell><Chip label={item.sirketAdi} size="small" color="info" variant="outlined" /></TableCell>}
                          <TableCell>
                            <Chip label={item.islemTipi} size="small" />
                          </TableCell>
                          <TableCell>{item.musteriAdi}</TableCell>
                          <TableCell>{item.telefon}</TableCell>
                          <TableCell align="right">{formatCurrency(item.fiyat)}</TableCell>
                          <TableCell>{formatDate(item.islemTarihi)}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              </CardContent>
            </Card>
          )}
        </Box>
      )}
    </Box>
  );
};

export default ImeiSorgulama;
