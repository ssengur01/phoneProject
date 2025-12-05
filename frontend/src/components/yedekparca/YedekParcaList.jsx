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
import { Edit as EditIcon, Delete as DeleteIcon } from '@mui/icons-material';
import './YedekParcaList.css';

const YedekParcaList = ({ parcalar, loading, error, onEdit, onDelete }) => {
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [kategoriFilter, setKategoriFilter] = useState('');
  const [markaFilter, setMarkaFilter] = useState('');
  const [searchText, setSearchText] = useState('');

  const kategoriler = [
    'Ekran',
    'Batarya',
    'Kamera',
    'Şarj Soketi',
    'Hoparlör',
    'Mikrofon',
    'Tuş Takımı',
    'Kasa',
    'Diğer',
  ];

  // Reset page when filters change
  useEffect(() => {
    setPage(0);
  }, [kategoriFilter, markaFilter, searchText]);

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleKategoriFilterChange = (event) => {
    setKategoriFilter(event.target.value);
  };

  const handleMarkaFilterChange = (event) => {
    setMarkaFilter(event.target.value);
  };

  const handleSearchChange = (event) => {
    setSearchText(event.target.value);
  };

  // Apply filters
  const filteredParcalar = parcalar.filter((parca) => {
    if (kategoriFilter && parca.kategori !== kategoriFilter) return false;
    if (markaFilter && parca.uyumluMarka !== markaFilter) return false;
    if (searchText) {
      const search = searchText.toLowerCase();
      const matchesParcaAdi = parca.parcaAdi?.toLowerCase().includes(search);
      const matchesModel = parca.uyumluModel?.toLowerCase().includes(search);
      if (!matchesParcaAdi && !matchesModel) return false;
    }
    return true;
  });

  // Paginate
  const paginatedParcalar = filteredParcalar.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage
  );

  // Get unique brands from parcalar for filter dropdown
  const uniqueMarkalar = [...new Set(parcalar.map((p) => p.uyumluMarka))].sort();

  // Get stock status color based on stock level
  const getStokDurumu = (stokAdedi) => {
    if (stokAdedi <= 5) {
      return {
        label: 'Kritik',
        color: '#f44336',
        bgColor: '#ffebee',
      };
    } else if (stokAdedi <= 10) {
      return {
        label: 'Düşük',
        color: '#ff9800',
        bgColor: '#fff3e0',
      };
    } else {
      return {
        label: 'Normal',
        color: '#4caf50',
        bgColor: '#e8f5e9',
      };
    }
  };

  const formatCurrency = (value) => {
    return value?.toLocaleString('tr-TR', {
      style: 'currency',
      currency: 'TRY',
    });
  };

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('tr-TR');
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
          label="Kategori"
          value={kategoriFilter}
          onChange={handleKategoriFilterChange}
          sx={{ minWidth: 200 }}
          size="small"
        >
          <MenuItem value="">Tümü</MenuItem>
          {kategoriler.map((kat) => (
            <MenuItem key={kat} value={kat}>
              {kat}
            </MenuItem>
          ))}
        </TextField>

        <TextField
          select
          label="Marka"
          value={markaFilter}
          onChange={handleMarkaFilterChange}
          sx={{ minWidth: 200 }}
          size="small"
        >
          <MenuItem value="">Tümü</MenuItem>
          {uniqueMarkalar.map((marka) => (
            <MenuItem key={marka} value={marka}>
              {marka}
            </MenuItem>
          ))}
        </TextField>

        <TextField
          label="Ara"
          value={searchText}
          onChange={handleSearchChange}
          sx={{ minWidth: 250 }}
          size="small"
          placeholder="Parça adı veya model ara..."
        />
      </Box>

      {/* Table */}
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Parça Adı</TableCell>
              <TableCell>Kategori</TableCell>
              <TableCell>Uyumlu Marka</TableCell>
              <TableCell>Uyumlu Model</TableCell>
              <TableCell>Firma Adı</TableCell>
              <TableCell>Tedarik Tarihi</TableCell>
              <TableCell align="right">Stok</TableCell>
              <TableCell align="right">Birim Fiyat</TableCell>
              <TableCell align="center">Durum</TableCell>
              <TableCell align="center">İşlemler</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {paginatedParcalar.length === 0 ? (
              <TableRow>
                <TableCell colSpan={10} align="center">
                  <Typography variant="body2" color="text.secondary">
                    {filteredParcalar.length === 0 && parcalar.length > 0
                      ? 'Filtreye uygun parça bulunamadı'
                      : 'Henüz yedek parça kaydı bulunmuyor'}
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              paginatedParcalar.map((parca) => {
                const stokDurumu = getStokDurumu(parca.stokAdedi);
                return (
                  <TableRow key={parca.id} hover>
                    <TableCell>
                      <Typography variant="body2" fontWeight="medium">
                        {parca.parcaAdi}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip label={parca.kategori} size="small" variant="outlined" />
                    </TableCell>
                    <TableCell>{parca.uyumluMarka}</TableCell>
                    <TableCell>{parca.uyumluModel}</TableCell>
                    <TableCell>
                      <Typography variant="body2" color="text.secondary">
                        {parca.firmaAdi || '-'}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" color="text.secondary">
                        {formatDate(parca.tedarikTarihi)}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Typography
                        variant="body2"
                        fontWeight="bold"
                        sx={{ color: stokDurumu.color }}
                      >
                        {parca.stokAdedi}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">{formatCurrency(parca.birimFiyat)}</TableCell>
                    <TableCell align="center">
                      <Chip
                        label={stokDurumu.label}
                        size="small"
                        sx={{
                          backgroundColor: stokDurumu.bgColor,
                          color: stokDurumu.color,
                          fontWeight: 'bold',
                        }}
                      />
                    </TableCell>
                    <TableCell align="center">
                      <IconButton
                        size="small"
                        color="primary"
                        onClick={() => onEdit(parca)}
                        title="Düzenle"
                      >
                        <EditIcon fontSize="small" />
                      </IconButton>
                      <IconButton
                        size="small"
                        color="error"
                        onClick={() => onDelete(parca.id)}
                        title="Sil"
                      >
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
        <TablePagination
          component="div"
          count={filteredParcalar.length}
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

export default YedekParcaList;
