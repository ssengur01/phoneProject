import { useState } from 'react';
import {
  Box,
  Button,
  Typography,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';
import { Add as AddIcon } from '@mui/icons-material';
import SifirIslemList from '../components/sifirislem/SifirIslemList';
import SifirIslemForm from '../components/sifirislem/SifirIslemForm';
import sifirIslemService from '../services/sifirIslemService';

const SifirIslem = () => {
  const [formOpen, setFormOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedTransaction, setSelectedTransaction] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const handleOpenForm = () => {
    setSelectedTransaction(null);
    setFormOpen(true);
  };

  const handleCloseForm = () => {
    setFormOpen(false);
    setSelectedTransaction(null);
  };

  const handleEdit = (transaction) => {
    setSelectedTransaction(transaction);
    setFormOpen(true);
  };

  const handleSubmit = async (formData) => {
    try {
      if (selectedTransaction) {
        await sifirIslemService.update(selectedTransaction.id, formData);
      } else {
        await sifirIslemService.create(formData);
      }
      handleCloseForm();
      setRefreshTrigger((prev) => prev + 1);
    } catch (error) {
      console.error('İşlem kaydedilirken hata:', error);
      alert(error.response?.data?.message || 'İşlem kaydedilirken hata oluştu');
    }
  };

  const handleDeleteClick = (id) => {
    setDeleteId(id);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    try {
      await sifirIslemService.delete(deleteId);
      setDeleteDialogOpen(false);
      setDeleteId(null);
      setRefreshTrigger((prev) => prev + 1);
    } catch (error) {
      console.error('İşlem silinirken hata:', error);
      alert(error.response?.data?.message || 'İşlem silinirken hata oluştu');
    }
  };

  const handleDeleteCancel = () => {
    setDeleteDialogOpen(false);
    setDeleteId(null);
  };

  return (
    <Box p={3}>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4" fontWeight="bold">
          Sıfır İşlemler
        </Typography>
        <Button
          variant="contained"
          color="primary"
          startIcon={<AddIcon />}
          onClick={handleOpenForm}
        >
          Yeni Alım Kaydı
        </Button>
      </Box>

      <SifirIslemList
        onEdit={handleEdit}
        onDelete={handleDeleteClick}
        refreshTrigger={refreshTrigger}
      />

      {/* Form Dialog */}
      <SifirIslemForm
        open={formOpen}
        onClose={handleCloseForm}
        onSubmit={handleSubmit}
        initialData={selectedTransaction}
      />

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onClose={handleDeleteCancel}>
        <DialogTitle>Kaydı Sil</DialogTitle>
        <DialogContent>
          Bu alım kaydını silmek istediğinizden emin misiniz? Bu işlem geri alınamaz.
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

export default SifirIslem;
