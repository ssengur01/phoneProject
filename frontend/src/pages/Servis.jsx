import { useState } from 'react';
import { Box, Typography, Button, Paper, Dialog, DialogTitle, DialogContent, DialogActions } from '@mui/material';
import { Add as AddIcon, Refresh as RefreshIcon } from '@mui/icons-material';
import ServisTabs from '../components/servis/ServisTabs';
import ServisKaydiForm from '../components/servis/ServisKaydiForm';
import servisService from '../services/servisService';

const Servis = () => {
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [formOpen, setFormOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const handleRefresh = () => {
    setRefreshTrigger((prev) => prev + 1);
  };

  const handleOpenForm = () => {
    setEditingRecord(null);
    setFormOpen(true);
  };

  const handleCloseForm = () => {
    setFormOpen(false);
    setEditingRecord(null);
  };

  const handleFormSuccess = () => {
    setRefreshTrigger((prev) => prev + 1);
    handleCloseForm();
  };

  const handleEdit = (record) => {
    setEditingRecord(record);
    setFormOpen(true);
  };

  const handleDeleteClick = (id) => {
    setDeletingId(id);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    try {
      await servisService.delete(deletingId);
      setDeleteDialogOpen(false);
      setDeletingId(null);
      setRefreshTrigger((prev) => prev + 1);
    } catch (error) {
      console.error('Servis kaydı silinirken hata:', error);
      alert(error.response?.data?.message || 'Servis kaydı silinirken hata oluştu');
    }
  };

  const handleDeleteCancel = () => {
    setDeleteDialogOpen(false);
    setDeletingId(null);
  };

  return (
    <Box p={3}>
      <Box
        display="flex"
        justifyContent="space-between"
        alignItems="center"
        flexWrap="wrap"
        gap={2}
        mb={4}
      >
        <Typography variant="h4" component="h1" fontWeight="bold">
          Servis Takip
        </Typography>
        <Box display="flex" gap={2}>
          <Button
            variant="outlined"
            startIcon={<RefreshIcon />}
            onClick={handleRefresh}
          >
            Yenile
          </Button>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={handleOpenForm}
          >
            Yeni Servis Kaydı
          </Button>
        </Box>
      </Box>

      <Paper sx={{ p: 3, borderRadius: 2 }} elevation={2}>
        <ServisTabs 
          refreshTrigger={refreshTrigger} 
          onEdit={handleEdit}
          onDelete={handleDeleteClick}
        />
      </Paper>

      <ServisKaydiForm
        open={formOpen}
        onClose={handleCloseForm}
        onSuccess={handleFormSuccess}
        initialData={editingRecord}
      />

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onClose={handleDeleteCancel}>
        <DialogTitle>Servis Kaydını Sil</DialogTitle>
        <DialogContent>
          Bu servis kaydını silmek istediğinizden emin misiniz? Bu işlem geri alınamaz.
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

export default Servis;
