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
  Typography,
  Chip,
  CircularProgress,
  Alert,
  IconButton,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
} from '@mui/material';
import { Visibility as VisibilityIcon, Edit as EditIcon, Delete as DeleteIcon } from '@mui/icons-material';
import ikinciElService from '../../services/ikinciElService';
import IkinciElDetailDialog from './IkinciElDetailDialog';
import IkinciElEditDialog from './IkinciElEditDialog';

const IkinciElList = ({ refreshTrigger }) => {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [tipFilter, setTipFilter] = useState('');
  const [detailDialogOpen, setDetailDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedTransaction, setSelectedTransaction] = useState(null);
  const [deleteId, setDeleteId] = useState(null);

  useEffect(() => {
    fetchTransactions();
  }, [refreshTrigger]);

  const fetchTransactions = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await ikinciElService.getAll();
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

  const handleTipFilterChange = (event) => {
    setTipFilter(event.target.value);
    setPage(0);
  };

  // Calculate remaining warranty days
  const calculateRemainingWarrantyDays = (transaction) => {
    if (transaction.islemTipi !== 'Satım' || !transaction.garantiSuresi) {
      return null;
    }

    const transactionDate = new Date(transaction.islemTarihi);
    const warrantyEndDate = new Date(transactionDate);
    warrantyEndDate.setDate(warrantyEndDate.getDate() + transaction.garantiSuresi);
    
    const today = new Date();
    const remainingDays = Math.ceil((warrantyEndDate - today) / (1000 * 60 * 60 * 24));
    
    return remainingDays > 0 ? remainingDays : 0;
  };

  // Apply filters
  const filteredTransactions = transactions.filter((item) => {
    if (tipFilter && item.islemTipi !== tipFilter) return false;
    return true;
  });

  // Paginate
  const paginatedTransactions = filteredTransactions.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage
  );

  const getTipColor = (tip) => {
    return tip === 'Alım' ? 'warning' : 'success';
  };

  const getWarrantyColor = (days) => {
    if (days === null) return 'default';
    if (days === 0) return 'error';
    if (days <= 30) return 'warning';
    return 'success';
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('tr-TR');
  };

  const handleViewDetails = (transaction) => {
    setSelectedTransaction(transaction);
    setDetailDialogOpen(true);
  };

  const handleEdit = (transaction) => {
    setSelectedTransaction(transaction);
    setEditDialogOpen(true);
  };

  const handleEditSuccess = () => {
    fetchTransactions();
  };

  const handleDeleteClick = (id) => {
    setDeleteId(id);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    try {
      await ikinciElService.delete(deleteId);
      setDeleteDialogOpen(false);
      setDeleteId(null);
      fetchTransactions();
    } catch (error) {
      console.error('İşlem silinirken hata:', error);
      alert(error.response?.data?.message || 'İşlem silinirken hata oluştu');
    }
  };

  const handleDeleteCancel = () => {
    setDeleteDialogOpen(false);
    setDeleteId(null);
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
          label="İşlem Tipi"
          value={tipFilter}
          onChange={handleTipFilterChange}
          sx={{ minWidth: 200 }}
          size="small"
        >
          <MenuItem value="">Tümü</MenuItem>
          <MenuItem value="Alım">Alım</MenuItem>
          <MenuItem value="Satım">Satım</MenuItem>
        </TextField>
      </Box>

      {/* Table */}
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>İşlem Tipi</TableCell>
              <TableCell>Ürün ID</TableCell>
              <TableCell>Telefon IMEI</TableCell>
              <TableCell align="right">Fiyat</TableCell>
              <TableCell>Ödeme Tipi</TableCell>
              <TableCell>Garanti</TableCell>
              <TableCell align="center">İşlemler</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {paginatedTransactions.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} align="center">
                  <Typography variant="body2" color="text.secondary">
                    İşlem kaydı bulunamadı
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              paginatedTransactions.map((item) => {
                const remainingDays = calculateRemainingWarrantyDays(item);
                return (
                  <TableRow key={item.id} hover>
                    <TableCell>
                      <Chip
                        label={item.islemTipi}
                        color={getTipColor(item.islemTipi)}
                        size="small"
                      />
                    </TableCell>
                    <TableCell>{item.urunId}</TableCell>
                    <TableCell>{item.imei || '-'}</TableCell>
                    <TableCell align="right">
                      {item.fiyat?.toLocaleString('tr-TR', {
                        style: 'currency',
                        currency: 'TRY',
                      })}
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={item.odemeTipi || 'Belirtilmemiş'}
                        size="small"
                        variant="outlined"
                        color={item.odemeTipi === 'Takas' ? 'warning' : item.odemeTipi ? 'primary' : 'default'}
                      />
                      {item.takas && (
                        <Typography variant="caption" display="block" color="text.secondary" sx={{ mt: 0.5 }}>
                          {item.fiyat > 0 ? '+ Ödeme' : item.fiyat < 0 ? '- Tahsilat' : 'Eşit'}
                        </Typography>
                      )}
                    </TableCell>
                    <TableCell>
                      {item.islemTipi === 'Satım' && item.garantiSuresi ? (
                        <Chip
                          label={
                            remainingDays > 0
                              ? `${remainingDays} gün kaldı`
                              : 'Süresi doldu'
                          }
                          color={getWarrantyColor(remainingDays)}
                          size="small"
                        />
                      ) : (
                        '-'
                      )}
                    </TableCell>
                    <TableCell align="center">
                      <Tooltip title="Görüntüle">
                        <IconButton
                          size="small"
                          color="primary"
                          onClick={() => handleViewDetails(item)}
                        >
                          <VisibilityIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Düzenle">
                        <IconButton
                          size="small"
                          color="secondary"
                          onClick={() => handleEdit(item)}
                        >
                          <EditIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Sil">
                        <IconButton
                          size="small"
                          color="error"
                          onClick={() => handleDeleteClick(item.id)}
                        >
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                );
              })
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

      {/* Detail Dialog */}
      {selectedTransaction && (
        <IkinciElDetailDialog
          open={detailDialogOpen}
          onClose={() => setDetailDialogOpen(false)}
          transaction={selectedTransaction}
          onDocumentUploaded={fetchTransactions}
        />
      )}

      {/* Edit Dialog */}
      {selectedTransaction && (
        <IkinciElEditDialog
          open={editDialogOpen}
          onClose={() => setEditDialogOpen(false)}
          transaction={selectedTransaction}
          onSuccess={handleEditSuccess}
        />
      )}

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onClose={handleDeleteCancel}>
        <DialogTitle>İşlemi Sil</DialogTitle>
        <DialogContent>
          Bu ikinci el işlemini silmek istediğinizden emin misiniz? Bu işlem geri alınamaz.
        </DialogContent>
        <DialogActions>
          <Button onClick={handleDeleteCancel}>İptal</Button>
          <Button onClick={handleDeleteConfirm} color="error" variant="contained">
            Sil
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default IkinciElList;
