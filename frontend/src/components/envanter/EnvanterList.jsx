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
  IconButton,
  Chip,
  CircularProgress,
  Alert,
} from '@mui/material';
import { Edit as EditIcon, Delete as DeleteIcon, Visibility as VisibilityIcon } from '@mui/icons-material';
import envanterService from '../../services/envanterService';
import EnvanterDetailDialog from './EnvanterDetailDialog';

const EnvanterList = ({ onEdit, onDelete, refreshTrigger }) => {
  const [inventory, setInventory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [durumFilter, setDurumFilter] = useState('');
  const [kategoriFilter, setKategoriFilter] = useState('');
  const [detailDialogOpen, setDetailDialogOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [urunTipiFilter, setUrunTipiFilter] = useState('');
  const [markaSearch, setMarkaSearch] = useState('');
  const [modelSearch, setModelSearch] = useState('');

  useEffect(() => {
    fetchInventory();
  }, [refreshTrigger]);

  const fetchInventory = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await envanterService.getAll();
      setInventory(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Envanter yüklenirken hata oluştu');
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

  const handleDurumFilterChange = (event) => {
    setDurumFilter(event.target.value);
    setPage(0);
  };

  const handleKategoriFilterChange = (event) => {
    setKategoriFilter(event.target.value);
    setPage(0);
  };

  const handleUrunTipiFilterChange = (event) => {
    setUrunTipiFilter(event.target.value);
    setPage(0);
  };

  // Apply filters
  const filteredInventory = inventory.filter((item) => {
    if (durumFilter && item.durum !== durumFilter) return false;
    if (kategoriFilter && item.kategori !== kategoriFilter) return false;
    if (urunTipiFilter && item.urunTipi !== urunTipiFilter) return false;
    if (markaSearch && !item.marka?.toLowerCase().includes(markaSearch.toLowerCase())) return false;
    if (modelSearch && !item.model?.toLowerCase().includes(modelSearch.toLowerCase())) return false;
    return true;
  });

  // Paginate
  const paginatedInventory = filteredInventory.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage
  );

  const getDurumColor = (durum) => {
    return durum === 'Sıfır' ? 'success' : 'info';
  };

  const getKategoriColor = (kategori) => {
    return kategori === 'Alım' ? 'warning' : 'primary';
  };

  const handleViewDetails = (item) => {
    setSelectedItem(item);
    setDetailDialogOpen(true);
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
          label="Durum"
          value={durumFilter}
          onChange={handleDurumFilterChange}
          sx={{ minWidth: 200 }}
          size="small"
        >
          <MenuItem value="">Tümü</MenuItem>
          <MenuItem value="Sıfır">Sıfır</MenuItem>
          <MenuItem value="2. El">2. El</MenuItem>
        </TextField>

        <TextField
          select
          label="Kategori"
          value={kategoriFilter}
          onChange={handleKategoriFilterChange}
          sx={{ minWidth: 200 }}
          size="small"
        >
          <MenuItem value="">Tümü</MenuItem>
          <MenuItem value="Alım">Alım</MenuItem>
          <MenuItem value="Satım Stok">Satım Stok</MenuItem>
        </TextField>

        <TextField
          select
          label="Ürün Tipi"
          value={urunTipiFilter}
          onChange={handleUrunTipiFilterChange}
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

        <TextField
          label="Model Ara"
          value={modelSearch}
          onChange={(e) => {
            setModelSearch(e.target.value);
            setPage(0);
          }}
          sx={{ minWidth: 200 }}
          size="small"
          placeholder="Model adı yazın..."
        />
      </Box>

      {/* Table */}
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>IMEI</TableCell>
              <TableCell>Ürün Tipi</TableCell>
              <TableCell>Marka</TableCell>
              <TableCell>Model</TableCell>
              <TableCell>Durum</TableCell>
              <TableCell>Kategori</TableCell>
              <TableCell align="right">Alış Fiyatı</TableCell>
              <TableCell align="right">Satış Fiyatı</TableCell>
              <TableCell align="right">Stok</TableCell>
              <TableCell align="center">İşlemler</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {paginatedInventory.length === 0 ? (
              <TableRow>
                <TableCell colSpan={10} align="center">
                  <Typography variant="body2" color="text.secondary">
                    Envanter kaydı bulunamadı
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              paginatedInventory.map((item) => (
                <TableRow key={item.id} hover>
                  <TableCell>{item.imei}</TableCell>
                  <TableCell>{item.urunTipi || 'Telefon'}</TableCell>
                  <TableCell>{item.marka}</TableCell>
                  <TableCell>{item.model}</TableCell>
                  <TableCell>
                    <Chip
                      label={item.durum}
                      color={getDurumColor(item.durum)}
                      size="small"
                    />
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={item.kategori}
                      color={getKategoriColor(item.kategori)}
                      size="small"
                    />
                  </TableCell>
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
                  <TableCell align="right">{item.stokAdedi}</TableCell>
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
          count={filteredInventory.length}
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
      {selectedItem && (
        <EnvanterDetailDialog
          open={detailDialogOpen}
          onClose={() => setDetailDialogOpen(false)}
          item={selectedItem}
        />
      )}
    </Box>
  );
};

export default EnvanterList;
