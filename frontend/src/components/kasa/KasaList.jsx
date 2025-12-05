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
} from '@mui/material';
import { Edit as EditIcon, Delete as DeleteIcon } from '@mui/icons-material';
import kasaService from '../../services/kasaService';

const KasaList = ({ onEdit, onDelete, refreshTrigger }) => {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [islemTipiFilter, setIslemTipiFilter] = useState('');
  const [kategoriFilter, setKategoriFilter] = useState('');
  const [odemeTipiFilter, setOdemeTipiFilter] = useState('');
  const [dateFilter, setDateFilter] = useState('');

  useEffect(() => {
    fetchTransactions();
  }, [refreshTrigger]);

  const fetchTransactions = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await kasaService.getAll();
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
    if (islemTipiFilter && item.islemTipi !== islemTipiFilter) return false;
    if (kategoriFilter && item.kategori !== kategoriFilter) return false;
    if (odemeTipiFilter && item.odemeTipi !== odemeTipiFilter) return false;
    
    // Date filter - exact date match
    if (dateFilter) {
      const itemDate = new Date(item.tarih);
      const filterDate = new Date(dateFilter);
      
      // Compare only year, month, and day
      if (
        itemDate.getFullYear() !== filterDate.getFullYear() ||
        itemDate.getMonth() !== filterDate.getMonth() ||
        itemDate.getDate() !== filterDate.getDate()
      ) {
        return false;
      }
    }
    
    return true;
  });

  // Paginate
  const paginatedTransactions = filteredTransactions.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage
  );

  const getIslemTipiColor = (islemTipi) => {
    return islemTipi === 'Gelir' ? 'success' : 'error';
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
      <Box display="flex" gap={2} mb={3} flexWrap="wrap">
        <TextField
          select
          label="İşlem Tipi"
          value={islemTipiFilter}
          onChange={(e) => {
            setIslemTipiFilter(e.target.value);
            setPage(0);
          }}
          sx={{ minWidth: 150 }}
          size="small"
        >
          <MenuItem value="">Tümü</MenuItem>
          <MenuItem value="Gelir">Gelir</MenuItem>
          <MenuItem value="Gider">Gider</MenuItem>
        </TextField>

        <TextField
          select
          label="Kategori"
          value={kategoriFilter}
          onChange={(e) => {
            setKategoriFilter(e.target.value);
            setPage(0);
          }}
          sx={{ minWidth: 150 }}
          size="small"
        >
          <MenuItem value="">Tümü</MenuItem>
          <MenuItem value="Satış">Satış</MenuItem>
          <MenuItem value="Alım">Alım</MenuItem>
          <MenuItem value="Servis Geliri">Servis Geliri</MenuItem>
          <MenuItem value="Kira">Kira</MenuItem>
          <MenuItem value="Maaş">Maaş</MenuItem>
          <MenuItem value="Fatura">Fatura</MenuItem>
          <MenuItem value="Diğer Gelir">Diğer Gelir</MenuItem>
          <MenuItem value="Diğer Gider">Diğer Gider</MenuItem>
        </TextField>

        <TextField
          select
          label="Ödeme Tipi"
          value={odemeTipiFilter}
          onChange={(e) => {
            setOdemeTipiFilter(e.target.value);
            setPage(0);
          }}
          sx={{ minWidth: 150 }}
          size="small"
        >
          <MenuItem value="">Tümü</MenuItem>
          <MenuItem value="Nakit">Nakit</MenuItem>
          <MenuItem value="Kredi Kartı">Kredi Kartı</MenuItem>
          <MenuItem value="Banka Transferi">Banka Transferi</MenuItem>
          <MenuItem value="Çek">Çek</MenuItem>
        </TextField>

        <TextField
          label="Tarih"
          type="date"
          value={dateFilter}
          onChange={(e) => {
            setDateFilter(e.target.value);
            setPage(0);
          }}
          sx={{ minWidth: 180 }}
          size="small"
          InputLabelProps={{ shrink: true }}
          placeholder="Tarihe göre filtrele"
        />
      </Box>

      {/* Table */}
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Tarih</TableCell>
              <TableCell>İşlem Tipi</TableCell>
              <TableCell>Kategori</TableCell>
              <TableCell>Açıklama</TableCell>
              <TableCell>Ödeme Tipi</TableCell>
              <TableCell align="right">Tutar</TableCell>
              <TableCell>Referans</TableCell>
              <TableCell align="center">İşlemler</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {paginatedTransactions.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} align="center">
                  İşlem kaydı bulunamadı
                </TableCell>
              </TableRow>
            ) : (
              paginatedTransactions.map((item) => (
                <TableRow key={item.id} hover>
                  <TableCell>
                    {new Date(item.tarih).toLocaleDateString('tr-TR')}
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={item.islemTipi}
                      color={getIslemTipiColor(item.islemTipi)}
                      size="small"
                    />
                  </TableCell>
                  <TableCell>{item.kategori}</TableCell>
                  <TableCell>{item.aciklama}</TableCell>
                  <TableCell>{item.odemeTipi}</TableCell>
                  <TableCell align="right">
                    {item.tutar?.toLocaleString('tr-TR', {
                      style: 'currency',
                      currency: 'TRY',
                    })}
                  </TableCell>
                  <TableCell>{item.referans || '-'}</TableCell>
                  <TableCell align="center">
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
    </Box>
  );
};

export default KasaList;
