import { useState } from 'react';
import { Box, Button, Typography, Dialog, DialogTitle, DialogContent, DialogActions } from '@mui/material';
import { Add as AddIcon } from '@mui/icons-material';
import KasaOzet from '../components/kasa/KasaOzet';
import KasaList from '../components/kasa/KasaList';
import KasaForm from '../components/kasa/KasaForm';
import kasaService from '../services/kasaService';

const Kasa = () => {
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
        await kasaService.update(selectedTransaction.id, formData);
      } else {
        await kasaService.create(formData);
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
      await kasaService.delete(deleteId);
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
          Kasa Yönetimi
        </Typography>
        <Button
          variant="contained"
          color="primary"
          startIcon={<AddIcon />}
          onClick={handleOpenForm}
        >
          Yeni İşlem
        </Button>
      </Box>

      {/* Summary Section */}
      <Box mb={4}>
        <KasaOzet refreshTrigger={refreshTrigger} />
      </Box>

      {/* Transactions List */}
      <Typography variant="h5" mb={2}>
        İşlem Geçmişi
      </Typography>
      <KasaList
        onEdit={handleEdit}
        onDelete={handleDeleteClick}
        refreshTrigger={refreshTrigger}
      />

      {/* Form Dialog */}
      <KasaForm
        open={formOpen}
        onClose={handleCloseForm}
        onSubmit={handleSubmit}
        initialData={selectedTransaction}
      />

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onClose={handleDeleteCancel}>
        <DialogTitle>İşlemi Sil</DialogTitle>
        <DialogContent>
          Bu işlemi silmek istediğinizden emin misiniz? Bu işlem geri alınamaz.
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

export default Kasa;
