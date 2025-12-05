import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Grid,
  Typography,
  Divider,
  Box,
  Chip,
  IconButton,
  Alert,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  CircularProgress,
} from '@mui/material';
import { Close as CloseIcon } from '@mui/icons-material';
import envanterService from '../../services/envanterService';

const EnvanterDetailDialog = ({ open, onClose, item }) => {
  const [relatedItems, setRelatedItems] = useState([]);
  const [loadingRelated, setLoadingRelated] = useState(false);

  useEffect(() => {
    if (open && item) {
      fetchRelatedItems();
    }
  }, [open, item]);

  const fetchRelatedItems = async () => {
    try {
      setLoadingRelated(true);
      const allItems = await envanterService.getAll();
      
      // Aynı marka, model ve ürün tipi olan tüm ürünleri bul
      const related = allItems.filter(
        (i) =>
          i.marka === item.marka &&
          i.model === item.model &&
          (i.urunTipi || 'Telefon') === (item.urunTipi || 'Telefon')
      );
      
      setRelatedItems(related);
    } catch (err) {
      console.error('İlgili ürünler yüklenirken hata:', err);
      setRelatedItems([]);
    } finally {
      setLoadingRelated(false);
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
    });
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>
        <Box display="flex" justifyContent="space-between" alignItems="center">
          <Typography variant="h6">Ürün Detayları</Typography>
          <IconButton onClick={onClose} size="small">
            <CloseIcon />
          </IconButton>
        </Box>
      </DialogTitle>
      <DialogContent dividers>
        <Grid container spacing={3}>
          {/* Ürün Bilgileri */}
          <Grid item xs={12}>
            <Typography variant="subtitle2" color="primary" gutterBottom>
              Ürün Bilgileri
            </Typography>
            <Divider sx={{ mb: 2 }} />
          </Grid>

          <Grid item xs={12} sm={6}>
            <Typography variant="caption" color="text.secondary">
              Ürün Tipi
            </Typography>
            <Typography variant="body2" mt={0.5}>
              {item.urunTipi || 'Telefon'}
            </Typography>
          </Grid>

          <Grid item xs={12} sm={6}>
            <Typography variant="caption" color="text.secondary">
              Marka
            </Typography>
            <Typography variant="body2" mt={0.5}>
              {item.marka}
            </Typography>
          </Grid>

          <Grid item xs={12} sm={6}>
            <Typography variant="caption" color="text.secondary">
              Model
            </Typography>
            <Typography variant="body2" mt={0.5}>
              {item.model}
            </Typography>
          </Grid>

          <Grid item xs={12} sm={6}>
            <Typography variant="caption" color="text.secondary">
              IMEI
            </Typography>
            <Typography variant="body2" mt={0.5} fontWeight="bold">
              {item.imei}
            </Typography>
          </Grid>

          <Grid item xs={12} sm={6}>
            <Typography variant="caption" color="text.secondary">
              Durum
            </Typography>
            <Box mt={0.5}>
              <Chip
                label={item.durum}
                color={item.durum === 'Sıfır' ? 'success' : 'info'}
                size="small"
              />
            </Box>
          </Grid>

          <Grid item xs={12} sm={6}>
            <Typography variant="caption" color="text.secondary">
              Kategori
            </Typography>
            <Box mt={0.5}>
              <Chip
                label={item.kategori}
                color={item.kategori === 'Alım' ? 'warning' : 'primary'}
                size="small"
              />
            </Box>
          </Grid>

          {/* Fiyat Bilgileri */}
          <Grid item xs={12}>
            <Typography variant="subtitle2" color="primary" gutterBottom sx={{ mt: 2 }}>
              Fiyat Bilgileri
            </Typography>
            <Divider sx={{ mb: 2 }} />
          </Grid>

          <Grid item xs={12} sm={6}>
            <Typography variant="caption" color="text.secondary">
              Alış Fiyatı
            </Typography>
            <Typography variant="body2" mt={0.5} fontWeight="bold" color="error">
              {formatCurrency(item.alisFiyati)}
            </Typography>
          </Grid>

          <Grid item xs={12} sm={6}>
            <Typography variant="caption" color="text.secondary">
              Satış Fiyatı
            </Typography>
            <Typography variant="body2" mt={0.5} fontWeight="bold" color="success.main">
              {formatCurrency(item.satisFiyati)}
            </Typography>
          </Grid>

          <Grid item xs={12} sm={6}>
            <Typography variant="caption" color="text.secondary">
              Kar Marjı
            </Typography>
            <Typography variant="body2" mt={0.5} fontWeight="bold">
              {formatCurrency(item.satisFiyati - item.alisFiyati)}
            </Typography>
          </Grid>

          <Grid item xs={12} sm={6}>
            <Typography variant="caption" color="text.secondary">
              Kar Oranı
            </Typography>
            <Typography variant="body2" mt={0.5} fontWeight="bold">
              %{(((item.satisFiyati - item.alisFiyati) / item.alisFiyati) * 100).toFixed(2)}
            </Typography>
          </Grid>

          {/* Stok Bilgileri */}
          <Grid item xs={12}>
            <Typography variant="subtitle2" color="primary" gutterBottom sx={{ mt: 2 }}>
              Stok Bilgileri
            </Typography>
            <Divider sx={{ mb: 2 }} />
          </Grid>

          <Grid item xs={12} sm={6}>
            <Typography variant="caption" color="text.secondary">
              Stok Adedi
            </Typography>
            <Typography variant="body2" mt={0.5} fontWeight="bold">
              {item.stokAdedi} adet
            </Typography>
          </Grid>

          <Grid item xs={12} sm={6}>
            <Typography variant="caption" color="text.secondary">
              Oluşturma Tarihi
            </Typography>
            <Typography variant="body2" mt={0.5}>
              {formatDate(item.olusturmaTarihi)}
            </Typography>
          </Grid>

          {/* Aynı Üründen Diğer Stoklar */}
          {relatedItems.length > 1 && (
            <>
              <Grid item xs={12}>
                <Typography variant="subtitle2" color="primary" gutterBottom sx={{ mt: 2 }}>
                  Aynı Üründen Diğer Stoklar ({relatedItems.length} adet)
                </Typography>
                <Divider sx={{ mb: 2 }} />
              </Grid>

              <Grid item xs={12}>
                {loadingRelated ? (
                  <Box display="flex" justifyContent="center" p={2}>
                    <CircularProgress size={30} />
                  </Box>
                ) : (
                  <TableContainer component={Paper} variant="outlined">
                    <Table size="small">
                      <TableHead>
                        <TableRow>
                          <TableCell>IMEI</TableCell>
                          <TableCell>Durum</TableCell>
                          <TableCell>Kategori</TableCell>
                          <TableCell align="right">Alış Fiyatı</TableCell>
                          <TableCell align="right">Satış Fiyatı</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {relatedItems.map((relatedItem) => (
                          <TableRow
                            key={relatedItem.id}
                            sx={{
                              bgcolor: relatedItem.id === item.id ? 'action.selected' : 'inherit',
                            }}
                          >
                            <TableCell>
                              <Typography
                                variant="body2"
                                fontWeight={relatedItem.id === item.id ? 'bold' : 'normal'}
                              >
                                {relatedItem.imei}
                                {relatedItem.id === item.id && ' (Mevcut)'}
                              </Typography>
                            </TableCell>
                            <TableCell>
                              <Chip
                                label={relatedItem.durum}
                                color={relatedItem.durum === 'Sıfır' ? 'success' : 'info'}
                                size="small"
                              />
                            </TableCell>
                            <TableCell>
                              <Chip
                                label={relatedItem.kategori}
                                color={relatedItem.kategori === 'Alım' ? 'warning' : 'primary'}
                                size="small"
                              />
                            </TableCell>
                            <TableCell align="right">
                              {formatCurrency(relatedItem.alisFiyati)}
                            </TableCell>
                            <TableCell align="right">
                              {formatCurrency(relatedItem.satisFiyati)}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableContainer>
                )}
              </Grid>
            </>
          )}

          {/* Stok Uyarısı */}
          {item.stokAdedi > 1 && (
            <Grid item xs={12}>
              <Alert severity="warning" sx={{ mt: 2 }}>
                <Typography variant="body2" fontWeight="bold" gutterBottom>
                  ⚠️ Stok Uyarısı
                </Typography>
                <Typography variant="body2">
                  Bu kayıtta {item.stokAdedi} adet stok görünüyor. Ancak her fiziksel ürünün kendine özgü bir IMEI numarası olmalıdır.
                </Typography>
                <Typography variant="body2" sx={{ mt: 1 }}>
                  <strong>Önerilen:</strong> Her ürünü ayrı ayrı ekleyin ve her birine farklı IMEI numarası verin. 
                  Bu şekilde her ürünü ayrı ayrı takip edebilir, satış ve servis işlemlerinde doğru ürünü seçebilirsiniz.
                </Typography>
              </Alert>
            </Grid>
          )}

          {/* Toplam Değer */}
          <Grid item xs={12}>
            <Box
              sx={{
                mt: 2,
                p: 2,
                bgcolor: 'primary.light',
                borderRadius: 1,
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <Typography variant="body1" fontWeight="bold" color="primary.contrastText">
                Toplam Stok Değeri (Alış)
              </Typography>
              <Typography variant="h6" fontWeight="bold" color="primary.contrastText">
                {formatCurrency(item.alisFiyati * item.stokAdedi)}
              </Typography>
            </Box>
          </Grid>
        </Grid>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Kapat</Button>
      </DialogActions>
    </Dialog>
  );
};

export default EnvanterDetailDialog;
