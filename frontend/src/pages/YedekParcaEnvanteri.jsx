import { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Snackbar,
  Alert,
} from '@mui/material';
import { Add as AddIcon } from '@mui/icons-material';
import YedekParcaOzet from '../components/yedekparca/YedekParcaOzet';
import YedekParcaList from '../components/yedekparca/YedekParcaList';
import YedekParcaForm from '../components/yedekparca/YedekParcaForm';
import yedekParcaService from '../services/yedekParcaService';
import './YedekParcaEnvanteri.css';

const YedekParcaEnvanteri = () => {
  const [parcalar, setParcalar] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleteItemId, setDeleteItemId] = useState(null);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success',
  });

  useEffect(() => {
    fetchParcalar();
  }, []);

  const fetchParcalar = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await yedekParcaService.getAll();
      setParcalar(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Yedek parçalar yüklenirken hata oluştu');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenForm = () => {
    setEditItem(null);
    setFormOpen(true);
  };

  const handleCloseForm = () => {
    setFormOpen(false);
    setEditItem(null);
  };

  const handleEdit = (item) => {
    setEditItem(item);
    setFormOpen(true);
  };

  const handleDeleteClick = (id) => {
    setDeleteItemId(id);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    try {
      await yedekParcaService.delete(deleteItemId);
      setSnackbar({
        open: true,
        message: 'Yedek parça başarıyla silindi',
        severity: 'success',
      });
      fetchParcalar();
    } catch (error) {
      setSnackbar({
        open: true,
        message: error.response?.data?.message || 'Silme işlemi başarısız',
        severity: 'error',
      });
    } finally {
      setDeleteDialogOpen(false);
      setDeleteItemId(null);
    }
  };

  const handleDeleteCancel = () => {
    setDeleteDialogOpen(false);
    setDeleteItemId(null);
  };

  const handleFormSuccess = () => {
    fetchParcalar();
    setSnackbar({
      open: true,
      message: editItem ? 'Yedek parça başarıyla güncellendi' : 'Yedek parça başarıyla eklendi',
      severity: 'success',
    });
  };

  const handleCloseSnackbar = () => {
    setSnackbar((prev) => ({ ...prev, open: false }));
  };

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4" component="h1">
          Yedek Parça Envanteri
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={handleOpenForm}
        >
          Yeni Parça Ekle
        </Button>
      </Box>

      <YedekParcaOzet parcalar={parcalar} loading={loading} error={error} />

      <YedekParcaList
        parcalar={parcalar}
        loading={loading}
        error={error}
        onEdit={handleEdit}
        onDelete={handleDeleteClick}
      />

      <YedekParcaForm
        open={formOpen}
        onClose={handleCloseForm}
        onSuccess={handleFormSuccess}
        editItem={editItem}
      />

      <Dialog open={deleteDialogOpen} onClose={handleDeleteCancel}>
        <DialogTitle>Yedek Parça Sil</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Bu yedek parçayı silmek istediğinizden emin misiniz? Bu işlem geri alınamaz.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleDeleteCancel}>İptal</Button>
          <Button onClick={handleDeleteConfirm} color="error" variant="contained">
            Sil
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert
          onClose={handleCloseSnackbar}
          severity={snackbar.severity}
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default YedekParcaEnvanteri;
