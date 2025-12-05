import { useState } from 'react';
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
  CircularProgress,
  Alert,
} from '@mui/material';
import { Close as CloseIcon, Download as DownloadIcon, Upload as UploadIcon } from '@mui/icons-material';

const IkinciElDetailDialog = ({ open, onClose, transaction, onDocumentUploaded }) => {
  const [uploadingFile, setUploadingFile] = useState(false);
  const [uploadError, setUploadError] = useState(null);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('tr-TR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatCurrency = (value) => {
    return value?.toLocaleString('tr-TR', {
      style: 'currency',
      currency: 'TRY',
    });
  };

  const calculateRemainingWarrantyDays = () => {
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

  const handleViewDocument = () => {
    if (transaction.kimlikBelgesiUrl) {
      window.open(`http://localhost:5247${transaction.kimlikBelgesiUrl}`, '_blank');
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'application/pdf'];
    if (!allowedTypes.includes(file.type)) {
      setUploadError('Sadece JPG, PNG ve PDF dosyaları yüklenebilir');
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      setUploadError('Dosya boyutu 5MB\'dan küçük olmalıdır');
      return;
    }

    setUploadError(null);
    setUploadSuccess(false);

    try {
      setUploadingFile(true);
      const formDataUpload = new FormData();
      formDataUpload.append('file', file);

      // Upload file
      const uploadResponse = await fetch('/api/upload/kimlik', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
        body: formDataUpload,
      });

      if (!uploadResponse.ok) {
        throw new Error('Dosya yüklenemedi');
      }

      const uploadData = await uploadResponse.json();

      // Update transaction with document URL
      const updateResponse = await fetch(`/api/ikinciel/${transaction.id}/kimlik-belgesi`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify({ kimlikBelgesiUrl: uploadData.url }),
      });

      if (!updateResponse.ok) {
        throw new Error('Belge kaydedilemedi');
      }

      setUploadSuccess(true);
      
      // Notify parent component
      if (onDocumentUploaded) {
        onDocumentUploaded();
      }

      // Refresh after 1 second
      setTimeout(() => {
        window.location.reload();
      }, 1000);
    } catch (err) {
      setUploadError('Kimlik belgesi yüklenirken hata oluştu');
      console.error('Upload error:', err);
    } finally {
      setUploadingFile(false);
    }
  };

  const remainingDays = calculateRemainingWarrantyDays();

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>
        <Box display="flex" justifyContent="space-between" alignItems="center">
          <Typography variant="h6">İşlem Detayları</Typography>
          <IconButton onClick={onClose} size="small">
            <CloseIcon />
          </IconButton>
        </Box>
      </DialogTitle>
      <DialogContent dividers>
        <Grid container spacing={3}>
          {/* İşlem Bilgileri */}
          <Grid item xs={12}>
            <Typography variant="subtitle2" color="primary" gutterBottom>
              İşlem Bilgileri
            </Typography>
            <Divider sx={{ mb: 2 }} />
          </Grid>

          <Grid item xs={12} sm={6}>
            <Typography variant="caption" color="text.secondary">
              İşlem Tipi
            </Typography>
            <Box mt={0.5}>
              <Chip
                label={transaction.islemTipi}
                color={transaction.islemTipi === 'Alım' ? 'warning' : 'success'}
                size="small"
              />
            </Box>
          </Grid>

          <Grid item xs={12} sm={6}>
            <Typography variant="caption" color="text.secondary">
              İşlem Tarihi
            </Typography>
            <Typography variant="body2" mt={0.5}>
              {formatDate(transaction.islemTarihi)}
            </Typography>
          </Grid>

          <Grid item xs={12} sm={6}>
            <Typography variant="caption" color="text.secondary">
              Ürün ID
            </Typography>
            <Typography variant="body2" mt={0.5}>
              {transaction.urunId}
            </Typography>
          </Grid>

          <Grid item xs={12} sm={6}>
            <Typography variant="caption" color="text.secondary">
              Telefon IMEI
            </Typography>
            <Typography variant="body2" mt={0.5}>
              {transaction.imei || '-'}
            </Typography>
          </Grid>

          <Grid item xs={12} sm={6}>
            <Typography variant="caption" color="text.secondary">
              Fiyat
            </Typography>
            <Typography variant="body2" mt={0.5} fontWeight="bold">
              {formatCurrency(transaction.fiyat)}
            </Typography>
          </Grid>

          <Grid item xs={12} sm={6}>
            <Typography variant="caption" color="text.secondary">
              Ödeme Tipi
            </Typography>
            <Box mt={0.5}>
              <Chip
                label={transaction.odemeTipi || 'Belirtilmemiş'}
                color={transaction.odemeTipi === 'Takas' ? 'warning' : transaction.odemeTipi ? 'primary' : 'default'}
                size="small"
                variant="outlined"
              />
            </Box>
          </Grid>

          {transaction.takas && (
            <Grid item xs={12} sm={6}>
              <Typography variant="caption" color="text.secondary">
                Takas Durumu
              </Typography>
              <Box mt={0.5}>
                <Chip
                  label={
                    transaction.fiyat > 0
                      ? `Müşteriye ${transaction.fiyat.toLocaleString('tr-TR', { style: 'currency', currency: 'TRY' })} ödendi`
                      : transaction.fiyat < 0
                      ? `Müşteriden ${Math.abs(transaction.fiyat).toLocaleString('tr-TR', { style: 'currency', currency: 'TRY' })} tahsil edildi`
                      : 'Eşit değer takası'
                  }
                  color="info"
                  size="small"
                />
              </Box>
            </Grid>
          )}

          {/* Müşteri Bilgileri */}
          <Grid item xs={12}>
            <Typography variant="subtitle2" color="primary" gutterBottom sx={{ mt: 2 }}>
              Müşteri Bilgileri
            </Typography>
            <Divider sx={{ mb: 2 }} />
          </Grid>

          <Grid item xs={12} sm={6}>
            <Typography variant="caption" color="text.secondary">
              Ad Soyad
            </Typography>
            <Typography variant="body2" mt={0.5}>
              {transaction.musteriBilgisi?.adSoyad || '-'}
            </Typography>
          </Grid>

          <Grid item xs={12} sm={6}>
            <Typography variant="caption" color="text.secondary">
              Telefon
            </Typography>
            <Typography variant="body2" mt={0.5}>
              {transaction.musteriBilgisi?.telefon || '-'}
            </Typography>
          </Grid>

          <Grid item xs={12} sm={6}>
            <Typography variant="caption" color="text.secondary">
              E-posta
            </Typography>
            <Typography variant="body2" mt={0.5}>
              {transaction.musteriBilgisi?.email || '-'}
            </Typography>
          </Grid>

          <Grid item xs={12} sm={6}>
            <Typography variant="caption" color="text.secondary">
              Kimlik No
            </Typography>
            <Typography variant="body2" mt={0.5}>
              {transaction.musteriBilgisi?.kimlikNo || '-'}
            </Typography>
          </Grid>

          {/* Garanti Bilgisi (Sadece Satış için) */}
          {transaction.islemTipi === 'Satım' && transaction.garantiSuresi && (
            <>
              <Grid item xs={12}>
                <Typography variant="subtitle2" color="primary" gutterBottom sx={{ mt: 2 }}>
                  Garanti Bilgileri
                </Typography>
                <Divider sx={{ mb: 2 }} />
              </Grid>

              <Grid item xs={12} sm={6}>
                <Typography variant="caption" color="text.secondary">
                  Garanti Süresi
                </Typography>
                <Typography variant="body2" mt={0.5}>
                  {transaction.garantiSuresi} gün
                </Typography>
              </Grid>

              <Grid item xs={12} sm={6}>
                <Typography variant="caption" color="text.secondary">
                  Kalan Süre
                </Typography>
                <Box mt={0.5}>
                  <Chip
                    label={
                      remainingDays > 0
                        ? `${remainingDays} gün kaldı`
                        : 'Süresi doldu'
                    }
                    color={
                      remainingDays === 0
                        ? 'error'
                        : remainingDays <= 30
                        ? 'warning'
                        : 'success'
                    }
                    size="small"
                  />
                </Box>
              </Grid>
            </>
          )}

          {/* Kimlik Belgesi */}
          <Grid item xs={12}>
            <Typography variant="subtitle2" color="primary" gutterBottom sx={{ mt: 2 }}>
              Belgeler
            </Typography>
            <Divider sx={{ mb: 2 }} />
          </Grid>

          {uploadError && (
            <Grid item xs={12}>
              <Alert severity="error" onClose={() => setUploadError(null)}>
                {uploadError}
              </Alert>
            </Grid>
          )}

          {uploadSuccess && (
            <Grid item xs={12}>
              <Alert severity="success">
                Kimlik belgesi başarıyla yüklendi!
              </Alert>
            </Grid>
          )}

          <Grid item xs={12}>
            {transaction.kimlikBelgesiUrl ? (
              <Button
                variant="outlined"
                startIcon={<DownloadIcon />}
                onClick={handleViewDocument}
                fullWidth
              >
                Kimlik Belgesini Görüntüle
              </Button>
            ) : (
              <Button
                variant="outlined"
                component="label"
                fullWidth
                disabled={uploadingFile}
                startIcon={uploadingFile ? <CircularProgress size={20} /> : <UploadIcon />}
              >
                {uploadingFile ? 'Yükleniyor...' : 'Kimlik Belgesi Yükle'}
                <input
                  type="file"
                  hidden
                  accept=".jpg,.jpeg,.png,.pdf"
                  onChange={handleFileUpload}
                  disabled={uploadingFile}
                />
              </Button>
            )}
            <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
              JPG, PNG veya PDF - Maksimum 5MB
            </Typography>
          </Grid>
        </Grid>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Kapat</Button>
      </DialogActions>
    </Dialog>
  );
};

export default IkinciElDetailDialog;
