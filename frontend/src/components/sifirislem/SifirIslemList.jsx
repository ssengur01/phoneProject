import { useState, useEffect } from 'react';
import {
  Box,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  TextField,
  MenuItem,
  IconButton,
  Chip,
  CircularProgress,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Grid,
  Typography,
  Divider,
} from '@mui/material';
import {
  Edit as EditIcon,
  Delete as DeleteIcon,
  AttachFile as FileIcon,
  Visibility as VisibilityIcon,
} from '@mui/icons-material';
import sifirIslemService from '../../services/sifirIslemService';

const SifirIslemList = ({ onEdit, onDelete, refreshTrigger }) => {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [urunTipiFilter, setUrunTipiFilter] = useState('');
  const [durumFilter, setDurumFilter] = useState('');
  const [markaSearch, setMarkaSearch] = useState('');
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);

  useEffect(() => {
    fetchTransactions();
  }, [refreshTrigger]);

  const fetchTransactions = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await sifirIslemService.getAll();
      setTransactions(data);
    } catch (err) {
      setError(err.response?.data?.message || 'İşlemler yüklenirken hata oluştu');
    } finally {
      setLoading(false);
    }
  };

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  // Apply filters
  const filteredTransactions = transactions.filter((item) => {
    if (urunTipiFilter && item.urunTipi !== urunTipiFilter) return false;
    if (durumFilter && item.durum !== durumFilter) return false;
    if (markaSearch && !item.marka?.toLowerCase().includes(markaSearch.toLowerCase()))
      return false;
    return true;
  });

  // Paginate
  const paginatedTransactions = filteredTransactions.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage
  );

  const getDurumColor = (durum) => {
    return durum === 'Stokta' ? 'success' : 'default';
  };

  const handleViewInvoice = (filePath) => {
    if (filePath) {
      window.open(`${import.meta.env.VITE_API_URL}/uploads/${filePath}`, '_blank');
    }
  };

  const handleViewDetails = (item) => {
    setSelectedItem(item);
    setViewDialogOpen(true);
  };

  const handleCloseViewDialog = () => {
    setViewDialogOpen(false);
    setSelectedItem(null);
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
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
    <Box>
      {/* Filters */}
      <Box display="flex" gap={2} mb={3}>
        <TextField
          select
          label="Ürün Tipi"
          value={urunTipiFilter}
          onChange={(e) => {
            setUrunTipiFilter(e.target.value);
            setPage(0);
          }}
          sx={{ minWidth: 200 }}
          size="small"
        >
          <MenuItem value="">Tümü</MenuItem>
          <MenuItem value="Telefon">Telefon</MenuItem>
          <MenuItem value="Tablet">Tablet</MenuItem>
          <MenuItem value="Akıllı Saat">Akıllı Saat</MenuItem>
          <MenuItem value="Aksesuar">Aksesuar</MenuItem>
        </TextField>

        <TextField
          select
          label="Durum"
          value={durumFilter}
          onChange={(e) => {
            setDurumFilter(e.target.value);
            setPage(0);
          }}
          sx={{ minWidth: 200 }}
          size="small"
        >
          <MenuItem value="">Tümü</MenuItem>
          <MenuItem value="Stokta">Stokta</MenuItem>
          <MenuItem value="Satıldı">Satıldı</MenuItem>
        </TextField>

        <TextField
          label="Marka Ara"
          value={markaSearch}
          onChange={(e) => {
            setMarkaSearch(e.target.value);
            setPage(0);
          }}
          sx={{ minWidth: 200 }}
          size="small"
          placeholder="Marka adı yazın..."
        />
      </Box>

      {/* Table */}
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Tarih</TableCell>
              <TableCell>Ürün Tipi</TableCell>
              <TableCell>Marka</TableCell>
              <TableCell>Model</TableCell>
              <TableCell>IMEI</TableCell>
              <TableCell>Tedarikçi</TableCell>
              <TableCell align="right">Alış Fiyatı</TableCell>
              <TableCell align="right">Satış Fiyatı</TableCell>
              <TableCell align="center">Adet</TableCell>
              <TableCell>Durum</TableCell>
              <TableCell align="center">Fatura</TableCell>
              <TableCell align="center">İşlemler</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {paginatedTransactions.length === 0 ? (
              <TableRow>
                <TableCell colSpan={12} align="center">
                  İşlem kaydı bulunamadı
                </TableCell>
              </TableRow>
            ) : (
              paginatedTransactions.map((item) => (
                <TableRow key={item.id} hover>
                  <TableCell>
                    {new Date(item.alisTarihi).toLocaleDateString('tr-TR')}
                  </TableCell>
                  <TableCell>{item.urunTipi}</TableCell>
                  <TableCell>{item.marka}</TableCell>
                  <TableCell>{item.model}</TableCell>
                  <TableCell>{item.imei}</TableCell>
                  <TableCell>{item.tedarikci}</TableCell>
                  <TableCell align="right">
                    {item.alisFiyati?.toLocaleString('tr-TR', {
                      style: 'currency',
                      currency: 'TRY',
                    })}
                  </TableCell>
                  <TableCell align="right">
                    {item.satisFiyati?.toLocaleString('tr-TR', {
                      style: 'currency',
                      currency: 'TRY',
                    })}
                  </TableCell>
                  <TableCell align="center">{item.adet}</TableCell>
                  <TableCell>
                    <Chip
                      label={item.durum}
                      color={getDurumColor(item.durum)}
                      size="small"
                    />
                  </TableCell>
                  <TableCell align="center">
                    {item.faturaDosyasi ? (
                      <IconButton
                        size="small"
                        color="primary"
                        onClick={() => handleViewInvoice(item.faturaDosyasi)}
                        title="Faturayı Görüntüle"
                      >
                        <FileIcon fontSize="small" />
                      </IconButton>
                    ) : (
                      '-'
                    )}
                  </TableCell>
                  <TableCell align="center">
                    <IconButton
                      size="small"
                      color="info"
                      onClick={() => handleViewDetails(item)}
                      title="Görüntüle"
                    >
                      <VisibilityIcon fontSize="small" />
                    </IconButton>
                    <IconButton
                      size="small"
                      color="primary"
                      onClick={() => onEdit(item)}
                      title="Düzenle"
                    >
                      <EditIcon fontSize="small" />
                    </IconButton>
                    <IconButton
                      size="small"
                      color="error"
                      onClick={() => onDelete(item.id)}
                      title="Sil"
                    >
                      <DeleteIcon fontSize="small" />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
        <TablePagination
          component="div"
          count={filteredTransactions.length}
          page={page}
          onPageChange={handleChangePage}
          rowsPerPage={rowsPerPage}
          onRowsPerPageChange={handleChangeRowsPerPage}
          rowsPerPageOptions={[5, 10, 25, 50]}
          labelRowsPerPage="Sayfa başına satır:"
          labelDisplayedRows={({ from, to, count }) =>
            `${from}-${to} / ${count !== -1 ? count : `${to}'den fazla`}`
          }
        />
      </TableContainer>

      {/* View Details Dialog */}
      <Dialog open={viewDialogOpen} onClose={handleCloseViewDialog} maxWidth="md" fullWidth>
        <DialogTitle>Alım Kaydı Detayları</DialogTitle>
        <DialogContent>
          {selectedItem && (
            <Box sx={{ mt: 2 }}>
              <Grid container spacing={3}>
                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle2" color="text.secondary">
                    Ürün Tipi
                  </Typography>
                  <Typography variant="body1" fontWeight="medium">
                    {selectedItem.urunTipi}
                  </Typography>
                </Grid>

                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle2" color="text.secondary">
                    Marka
                  </Typography>
                  <Typography variant="body1" fontWeight="medium">
                    {selectedItem.marka}
                  </Typography>
                </Grid>

                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle2" color="text.secondary">
                    Model
                  </Typography>
                  <Typography variant="body1" fontWeight="medium">
                    {selectedItem.model}
                  </Typography>
                </Grid>

                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle2" color="text.secondary">
                    Adet
                  </Typography>
                  <Typography variant="body1" fontWeight="medium">
                    {selectedItem.adet}
                  </Typography>
                </Grid>

                <Grid item xs={12}>
                  <Divider sx={{ my: 1 }} />
                  <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                    IMEI Numaraları
                  </Typography>
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                    {selectedItem.imei?.split(',').map((imei, index) => (
                      <Chip
                        key={index}
                        label={imei.trim()}
                        variant="outlined"
                        color="primary"
                        size="small"
                      />
                    ))}
                  </Box>
                </Grid>

                <Grid item xs={12}>
                  <Divider sx={{ my: 1 }} />
                </Grid>

                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle2" color="text.secondary">
                    Tedarikçi
                  </Typography>
                  <Typography variant="body1" fontWeight="medium">
                    {selectedItem.tedarikci}
                  </Typography>
                </Grid>

                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle2" color="text.secondary">
                    Alış Tarihi
                  </Typography>
                  <Typography variant="body1" fontWeight="medium">
                    {new Date(selectedItem.alisTarihi).toLocaleDateString('tr-TR')}
                  </Typography>
                </Grid>

                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle2" color="text.secondary">
                    Alış Fiyatı
                  </Typography>
                  <Typography variant="body1" fontWeight="medium" color="error.main">
                    {selectedItem.alisFiyati?.toLocaleString('tr-TR', {
                      style: 'currency',
                      currency: 'TRY',
                    })}
                  </Typography>
                </Grid>

                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle2" color="text.secondary">
                    Satış Fiyatı
                  </Typography>
                  <Typography variant="body1" fontWeight="medium" color="success.main">
                    {selectedItem.satisFiyati?.toLocaleString('tr-TR', {
                      style: 'currency',
                      currency: 'TRY',
                    })}
                  </Typography>
                </Grid>

                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle2" color="text.secondary">
                    Fatura No
                  </Typography>
                  <Typography variant="body1" fontWeight="medium">
                    {selectedItem.faturaNo || '-'}
                  </Typography>
                </Grid>

                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle2" color="text.secondary">
                    Ödeme Tipi
                  </Typography>
                  <Typography variant="body1" fontWeight="medium">
                    {selectedItem.odemeTipi}
                  </Typography>
                </Grid>

                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle2" color="text.secondary">
                    Durum
                  </Typography>
                  <Chip
                    label={selectedItem.durum}
                    color={getDurumColor(selectedItem.durum)}
                    size="small"
                  />
                </Grid>

                {selectedItem.aciklama && (
                  <Grid item xs={12}>
                    <Divider sx={{ my: 1 }} />
                    <Typography variant="subtitle2" color="text.secondary">
                      Açıklama
                    </Typography>
                    <Typography variant="body1">
                      {selectedItem.aciklama}
                    </Typography>
                  </Grid>
                )}

                {selectedItem.faturaDosyasi && (
                  <Grid item xs={12}>
                    <Divider sx={{ my: 1 }} />
                    <Button
                      variant="outlined"
                      startIcon={<FileIcon />}
                      onClick={() => handleViewInvoice(selectedItem.faturaDosyasi)}
                    >
                      Faturayı Görüntüle
                    </Button>
                  </Grid>
                )}
              </Grid>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseViewDialog}>Kapat</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default SifirIslemList;
