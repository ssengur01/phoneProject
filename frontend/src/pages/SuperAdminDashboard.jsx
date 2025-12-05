import { useState, useEffect } from 'react';
import {
  Box,
  Paper,
  Typography,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  IconButton,
  Chip,
  CircularProgress,
  Alert,
  Grid,
  Card,
  CardContent,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  InputAdornment,
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Block as BlockIcon,
  CheckCircle as CheckCircleIcon,
  AccessTime as AccessTimeIcon,
  Business as BusinessIcon,
  TrendingUp as TrendingUpIcon,
  Warning as WarningIcon,
  People as PeopleIcon,
  Visibility as VisibilityIcon,
  VisibilityOff as VisibilityOffIcon,
  Delete as DeleteIcon,
} from '@mui/icons-material';
import superAdminService from '../services/superAdminService';
import '../styles/FormDialog.css';

const SuperAdminDashboard = () => {
  const [tenants, setTenants] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [formOpen, setFormOpen] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [selectedTenant, setSelectedTenant] = useState(null);
  const [formData, setFormData] = useState({
    firmaAdi: '',
    abonelikTipi: 'Basic',
    faturaAdresi: '',
    vergiNo: '',
    abonelikSuresiAy: 12,
    bitisTarihi: '', // Initialize bitisTarihi to prevent uncontrolled input warning
    aktifMi: true,
    // Admin user fields
    adminAd: '',
    adminSoyad: '',
    adminEmail: '',
    adminSifre: '',
  });
  
  // Users dialog state
  const [usersDialogOpen, setUsersDialogOpen] = useState(false);
  const [selectedTenantUsers, setSelectedTenantUsers] = useState([]);
  const [selectedTenantName, setSelectedTenantName] = useState('');
  const [selectedTenantId, setSelectedTenantId] = useState('');
  const [loadingUsers, setLoadingUsers] = useState(false);
  
  // User edit state
  const [editUserDialogOpen, setEditUserDialogOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [userFormData, setUserFormData] = useState({
    email: '',
    sifre: '',
  });
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [tenantsData, statsData] = await Promise.all([
        superAdminService.getAllTenants(),
        superAdminService.getDashboardStats(),
      ]);
      setTenants(tenantsData);
      setStats(statsData);
    } catch (err) {
      setError(err.response?.data?.message || 'Veriler yüklenirken hata oluştu');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenForm = (tenant = null) => {
    if (tenant) {
      setEditMode(true);
      setSelectedTenant(tenant);
      // Format date for input field (YYYY-MM-DD)
      const bitisTarihiFormatted = tenant.bitisTarihi 
        ? new Date(tenant.bitisTarihi).toISOString().split('T')[0]
        : '';
      setFormData({
        firmaAdi: tenant.firmaAdi,
        abonelikTipi: tenant.abonelikTipi || 'Basic',
        faturaAdresi: tenant.faturaAdresi || '',
        vergiNo: tenant.vergiNo || '',
        bitisTarihi: bitisTarihiFormatted,
        aktifMi: tenant.aktifMi,
      });
    } else {
      setEditMode(false);
      setSelectedTenant(null);
      setFormData({
        firmaAdi: '',
        abonelikTipi: 'Basic',
        faturaAdresi: '',
        vergiNo: '',
        abonelikSuresiAy: 12,
        bitisTarihi: '',
        aktifMi: true,
        adminAd: '',
        adminSoyad: '',
        adminEmail: '',
        adminSifre: '',
      });
    }
    setFormOpen(true);
  };

  const handleCloseForm = () => {
    setFormOpen(false);
    setEditMode(false);
    setSelectedTenant(null);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    // Handle boolean values for aktifMi field
    const finalValue = name === 'aktifMi' ? value === 'true' || value === true : value;
    setFormData((prev) => ({
      ...prev,
      [name]: finalValue,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editMode) {
        await superAdminService.updateTenant(selectedTenant.id, formData);
      } else {
        await superAdminService.createTenant(formData);
      }
      handleCloseForm();
      fetchData();
    } catch (error) {
      alert(error.response?.data?.message || 'İşlem başarısız');
    }
  };

  const handleToggleStatus = async (id, currentStatus) => {
    if (window.confirm(`Tenant'ı ${currentStatus ? 'pasif' : 'aktif'} yapmak istediğinizden emin misiniz?`)) {
      try {
        await superAdminService.updateTenantStatus(id, !currentStatus);
        fetchData();
      } catch (error) {
        alert(error.response?.data?.message || 'Durum güncellenemedi');
      }
    }
  };

  const handleExtendSubscription = async (id) => {
    const months = prompt('Kaç ay uzatmak istiyorsunuz?', '3');
    if (months && !isNaN(months) && parseInt(months) > 0) {
      try {
        await superAdminService.extendSubscription(id, parseInt(months));
        fetchData();
      } catch (error) {
        alert(error.response?.data?.message || 'Abonelik uzatılamadı');
      }
    }
  };

  const handleViewUsers = async (tenant) => {
    setSelectedTenantName(tenant.firmaAdi);
    setSelectedTenantId(tenant.id);
    setUsersDialogOpen(true);
    setLoadingUsers(true);
    try {
      const users = await superAdminService.getTenantUsers(tenant.id);
      setSelectedTenantUsers(users);
    } catch (error) {
      alert(error.response?.data?.message || 'Kullanıcılar yüklenemedi');
      setSelectedTenantUsers([]);
    } finally {
      setLoadingUsers(false);
    }
  };

  const handleCloseUsersDialog = () => {
    setUsersDialogOpen(false);
    setSelectedTenantUsers([]);
    setSelectedTenantName('');
    setSelectedTenantId('');
  };

  const getRoleBadgeColor = (rol) => {
    switch (rol) {
      case 'Admin':
        return 'error';
      case 'Personel':
        return 'primary';
      case 'Teknisyen':
        return 'success';
      default:
        return 'default';
    }
  };

  const getRoleStats = () => {
    const stats = {
      Admin: 0,
      Personel: 0,
      Teknisyen: 0,
    };
    selectedTenantUsers.forEach((user) => {
      if (stats.hasOwnProperty(user.rol)) {
        stats[user.rol]++;
      }
    });
    return stats;
  };

  const handleOpenUserEdit = (user) => {
    setSelectedUser(user);
    setUserFormData({
      email: user.email,
      sifre: '',
    });
    setEditUserDialogOpen(true);
    setShowPassword(false);
  };

  const handleCloseUserEdit = () => {
    setEditUserDialogOpen(false);
    setSelectedUser(null);
    setUserFormData({ email: '', sifre: '' });
    setShowPassword(false);
  };

  const handleUserFormChange = (e) => {
    setUserFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleUserFormSubmit = async (e) => {
    e.preventDefault();
    try {
      const updateData = {};
      if (userFormData.email !== selectedUser.email) {
        updateData.email = userFormData.email;
      }
      if (userFormData.sifre) {
        updateData.sifre = userFormData.sifre;
      }

      if (Object.keys(updateData).length === 0) {
        alert('Hiçbir değişiklik yapılmadı');
        return;
      }

      await superAdminService.updateUser(selectedUser.id, updateData);
      handleCloseUserEdit();
      // Refresh users list
      const users = await superAdminService.getTenantUsers(selectedTenantId);
      setSelectedTenantUsers(users);
      alert('Kullanıcı başarıyla güncellendi');
    } catch (error) {
      alert(error.response?.data?.message || 'Kullanıcı güncellenemedi');
    }
  };

  const handleDeleteUser = async (user) => {
    if (window.confirm(`${user.ad} ${user.soyad} kullanıcısını silmek istediğinizden emin misiniz?\n\nBu işlem geri alınamaz!`)) {
      try {
        await superAdminService.deleteUser(user.id);
        // Refresh users list
        const users = await superAdminService.getTenantUsers(selectedTenantId);
        setSelectedTenantUsers(users);
        alert('Kullanıcı başarıyla silindi');
      } catch (error) {
        alert(error.response?.data?.message || 'Kullanıcı silinemedi');
      }
    }
  };

  const handleDeleteTenant = async (tenant) => {
    if (window.confirm(`${tenant.firmaAdi} şirketini ve tüm kullanıcılarını silmek istediğinizden emin misiniz?\n\n⚠️ UYARI: Bu işlem geri alınamaz!\n- Tüm kullanıcılar silinecek\n- Tüm veriler kaybolacak`)) {
      try {
        await superAdminService.deleteTenant(tenant.id);
        // Refresh tenant list
        fetchData();
        alert('Tenant başarıyla silindi');
      } catch (error) {
        alert(error.response?.data?.message || 'Tenant silinemedi');
      }
    }
  };

  const getStatusColor = (kalanGun, aktifMi) => {
    if (!aktifMi) return 'error';
    if (kalanGun < 0) return 'error';
    if (kalanGun <= 7) return 'error';
    if (kalanGun <= 30) return 'warning';
    return 'success';
  };

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('tr-TR');
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="80vh">
        <CircularProgress size={60} />
      </Box>
    );
  }

  return (
    <Box p={4}>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={4}>
        <Typography variant="h4" fontWeight="bold">
          🔧 Super Admin Panel
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => handleOpenForm()}
          size="large"
        >
          Yeni Tenant Ekle
        </Button>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {/* Statistics Cards */}
      {stats && (
        <Grid container spacing={3} mb={4}>
          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
              <CardContent>
                <Box display="flex" alignItems="center" justifyContent="space-between">
                  <Box>
                    <Typography variant="h4" color="white" fontWeight="bold">
                      {stats.toplamTenant}
                    </Typography>
                    <Typography variant="body2" color="rgba(255,255,255,0.9)">
                      Toplam Tenant
                    </Typography>
                  </Box>
                  <BusinessIcon sx={{ fontSize: 48, color: 'rgba(255,255,255,0.3)' }} />
                </Box>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)' }}>
              <CardContent>
                <Box display="flex" alignItems="center" justifyContent="space-between">
                  <Box>
                    <Typography variant="h4" color="white" fontWeight="bold">
                      {stats.aktifTenant}
                    </Typography>
                    <Typography variant="body2" color="rgba(255,255,255,0.9)">
                      Aktif Tenant
                    </Typography>
                  </Box>
                  <CheckCircleIcon sx={{ fontSize: 48, color: 'rgba(255,255,255,0.3)' }} />
                </Box>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ background: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)' }}>
              <CardContent>
                <Box display="flex" alignItems="center" justifyContent="space-between">
                  <Box>
                    <Typography variant="h4" color="white" fontWeight="bold">
                      {stats.suresiDolmakUzereTenant}
                    </Typography>
                    <Typography variant="body2" color="rgba(255,255,255,0.9)">
                      Süresi Dolmak Üzere
                    </Typography>
                  </Box>
                  <WarningIcon sx={{ fontSize: 48, color: 'rgba(255,255,255,0.3)' }} />
                </Box>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)' }}>
              <CardContent>
                <Box display="flex" alignItems="center" justifyContent="space-between">
                  <Box>
                    <Typography variant="h4" color="white" fontWeight="bold">
                      {stats.suresiDolanTenant}
                    </Typography>
                    <Typography variant="body2" color="rgba(255,255,255,0.9)">
                      Süresi Dolan
                    </Typography>
                  </Box>
                  <AccessTimeIcon sx={{ fontSize: 48, color: 'rgba(255,255,255,0.3)' }} />
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}

      {/* Tenants Table */}
      <Paper sx={{ borderRadius: 2, overflow: 'hidden' }}>
        <TableContainer>
          <Table>
            <TableHead sx={{ backgroundColor: '#f5f5f5' }}>
              <TableRow>
                <TableCell><strong>Firma Adı</strong></TableCell>
                <TableCell><strong>Abonelik Tipi</strong></TableCell>
                <TableCell><strong>Başlangıç</strong></TableCell>
                <TableCell><strong>Bitiş</strong></TableCell>
                <TableCell align="center"><strong>Kalan Gün</strong></TableCell>
                <TableCell align="center"><strong>Durum</strong></TableCell>
                <TableCell align="center"><strong>İşlemler</strong></TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {tenants.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} align="center">
                    <Typography variant="body2" color="text.secondary" py={3}>
                      Henüz tenant kaydı bulunmuyor
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                tenants
                  .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                  .map((tenant) => (
                    <TableRow key={tenant.id} hover>
                      <TableCell>
                        <Typography variant="body2" fontWeight="medium">
                          {tenant.firmaAdi}
                        </Typography>
                        {tenant.vergiNo && (
                          <Typography variant="caption" color="text.secondary">
                            VKN: {tenant.vergiNo}
                          </Typography>
                        )}
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={tenant.abonelikTipi || 'Basic'}
                          size="small"
                          color="primary"
                          variant="outlined"
                        />
                      </TableCell>
                      <TableCell>{formatDate(tenant.baslangicTarihi)}</TableCell>
                      <TableCell>{formatDate(tenant.bitisTarihi)}</TableCell>
                      <TableCell align="center">
                        <Chip
                          label={`${tenant.kalanGun} gün`}
                          size="small"
                          color={getStatusColor(tenant.kalanGun, tenant.aktifMi)}
                          sx={{ fontWeight: 'bold' }}
                        />
                      </TableCell>
                      <TableCell align="center">
                        <Chip
                          label={tenant.aktifMi ? 'Aktif' : 'Pasif'}
                          size="small"
                          color={tenant.aktifMi ? 'success' : 'error'}
                        />
                      </TableCell>
                      <TableCell align="center">
                        <IconButton
                          size="small"
                          color="info"
                          onClick={() => handleViewUsers(tenant)}
                          title="Kullanıcıları Görüntüle"
                        >
                          <PeopleIcon fontSize="small" />
                        </IconButton>
                        <IconButton
                          size="small"
                          color="primary"
                          onClick={() => handleOpenForm(tenant)}
                          title="Düzenle"
                        >
                          <EditIcon fontSize="small" />
                        </IconButton>
                        <IconButton
                          size="small"
                          color={tenant.aktifMi ? 'error' : 'success'}
                          onClick={() => handleToggleStatus(tenant.id, tenant.aktifMi)}
                          title={tenant.aktifMi ? 'Pasif Yap' : 'Aktif Yap'}
                        >
                          {tenant.aktifMi ? <BlockIcon fontSize="small" /> : <CheckCircleIcon fontSize="small" />}
                        </IconButton>
                        <IconButton
                          size="small"
                          color="warning"
                          onClick={() => handleExtendSubscription(tenant.id)}
                          title="Abonelik Uzat"
                        >
                          <AccessTimeIcon fontSize="small" />
                        </IconButton>
                        <IconButton
                          size="small"
                          color="error"
                          onClick={() => handleDeleteTenant(tenant)}
                          title="Tenant'ı Sil"
                        >
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
        <TablePagination
          component="div"
          count={tenants.length}
          page={page}
          onPageChange={(e, newPage) => setPage(newPage)}
          rowsPerPage={rowsPerPage}
          onRowsPerPageChange={(e) => {
            setRowsPerPage(parseInt(e.target.value, 10));
            setPage(0);
          }}
          rowsPerPageOptions={[5, 10, 25, 50]}
          labelRowsPerPage="Sayfa başına:"
          labelDisplayedRows={({ from, to, count }) => `${from}-${to} / ${count}`}
        />
      </Paper>

      {/* Users Dialog */}
      <Dialog open={usersDialogOpen} onClose={handleCloseUsersDialog} maxWidth="md" fullWidth>
        <DialogTitle>
          <Box display="flex" alignItems="center" gap={1}>
            <PeopleIcon color="primary" />
            <Typography variant="h6" fontWeight="bold">
              {selectedTenantName} - Kullanıcılar
            </Typography>
          </Box>
        </DialogTitle>
        <DialogContent>
          {loadingUsers ? (
            <Box display="flex" justifyContent="center" py={4}>
              <CircularProgress />
            </Box>
          ) : (
            <>
              {/* User Statistics */}
              <Box mb={3} mt={2}>
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={4}>
                    <Paper sx={{ p: 2, textAlign: 'center', backgroundColor: '#ffebee' }}>
                      <Typography variant="h4" fontWeight="bold" color="error">
                        {getRoleStats().Admin}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Admin
                      </Typography>
                    </Paper>
                  </Grid>
                  <Grid item xs={12} sm={4}>
                    <Paper sx={{ p: 2, textAlign: 'center', backgroundColor: '#e3f2fd' }}>
                      <Typography variant="h4" fontWeight="bold" color="primary">
                        {getRoleStats().Personel}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Personel
                      </Typography>
                    </Paper>
                  </Grid>
                  <Grid item xs={12} sm={4}>
                    <Paper sx={{ p: 2, textAlign: 'center', backgroundColor: '#e8f5e9' }}>
                      <Typography variant="h4" fontWeight="bold" color="success">
                        {getRoleStats().Teknisyen}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Teknisyen
                      </Typography>
                    </Paper>
                  </Grid>
                </Grid>
              </Box>

              {/* Users Table */}
              {selectedTenantUsers.length === 0 ? (
                <Alert severity="info">Bu tenant için henüz kullanıcı bulunmuyor</Alert>
              ) : (
                <TableContainer component={Paper} variant="outlined">
                  <Table size="small">
                    <TableHead sx={{ backgroundColor: '#f5f5f5' }}>
                      <TableRow>
                        <TableCell><strong>Ad Soyad</strong></TableCell>
                        <TableCell><strong>E-posta</strong></TableCell>
                        <TableCell align="center"><strong>Rol</strong></TableCell>
                        <TableCell><strong>Oluşturma Tarihi</strong></TableCell>
                        <TableCell align="center"><strong>İşlemler</strong></TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {selectedTenantUsers.map((user) => (
                        <TableRow key={user.id} hover>
                          <TableCell>
                            <Typography variant="body2" fontWeight="medium">
                              {user.ad} {user.soyad}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Typography variant="body2" color="text.secondary">
                              {user.email}
                            </Typography>
                          </TableCell>
                          <TableCell align="center">
                            <Chip
                              label={user.rol}
                              size="small"
                              color={getRoleBadgeColor(user.rol)}
                            />
                          </TableCell>
                          <TableCell>
                            <Typography variant="caption" color="text.secondary">
                              {new Date(user.olusturmaTarihi).toLocaleDateString('tr-TR')}
                            </Typography>
                          </TableCell>
                          <TableCell align="center">
                            <IconButton
                              size="small"
                              color="primary"
                              onClick={() => handleOpenUserEdit(user)}
                              title="Düzenle"
                            >
                              <EditIcon fontSize="small" />
                            </IconButton>
                            <IconButton
                              size="small"
                              color="error"
                              onClick={() => handleDeleteUser(user)}
                              title="Sil"
                            >
                              <DeleteIcon fontSize="small" />
                            </IconButton>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              )}
            </>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseUsersDialog} variant="outlined">
            Kapat
          </Button>
        </DialogActions>
      </Dialog>

      {/* User Edit Dialog */}
      <Dialog open={editUserDialogOpen} onClose={handleCloseUserEdit} maxWidth="sm" fullWidth>
        <form onSubmit={handleUserFormSubmit}>
          <DialogTitle>
            <Box display="flex" alignItems="center" gap={1}>
              <EditIcon color="primary" />
              <Typography variant="h6" fontWeight="bold">
                Kullanıcı Düzenle
              </Typography>
            </Box>
          </DialogTitle>
          <DialogContent>
            {selectedUser && (
              <Box mt={2}>
                <Alert severity="info" sx={{ mb: 3 }}>
                  <Typography variant="body2" fontWeight="bold">
                    {selectedUser.ad} {selectedUser.soyad} ({selectedUser.rol})
                  </Typography>
                </Alert>
                
                <Grid container spacing={2}>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      type="email"
                      label="E-posta"
                      name="email"
                      value={userFormData.email || ''}
                      onChange={handleUserFormChange}
                      required
                      helperText="Kullanıcının giriş yapacağı e-posta adresi"
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      type={showPassword ? 'text' : 'password'}
                      label="Yeni Şifre"
                      name="sifre"
                      value={userFormData.sifre || ''}
                      onChange={handleUserFormChange}
                      helperText="Boş bırakırsanız şifre değişmez (minimum 6 karakter)"
                      InputProps={{
                        endAdornment: (
                          <IconButton
                            onClick={() => setShowPassword(!showPassword)}
                            edge="end"
                            title={showPassword ? 'Şifreyi Gizle' : 'Şifreyi Göster'}
                          >
                            {showPassword ? <VisibilityOffIcon /> : <VisibilityIcon />}
                          </IconButton>
                        ),
                      }}
                    />
                  </Grid>
                </Grid>
              </Box>
            )}
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseUserEdit} variant="outlined">
              İptal
            </Button>
            <Button type="submit" variant="contained">
              Güncelle
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* Form Dialog */}
      <Dialog open={formOpen} onClose={handleCloseForm} maxWidth="md" fullWidth className="form-dialog-container">
        <form onSubmit={handleSubmit}>
          <DialogTitle className="form-dialog-title">
            {editMode ? 'Tenant Düzenle' : 'Yeni Tenant Ekle'}
          </DialogTitle>
          <DialogContent className="form-dialog-content">
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Firma Adı"
                  name="firmaAdi"
                  value={formData.firmaAdi}
                  onChange={handleChange}
                  required
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  select
                  fullWidth
                  label="Abonelik Tipi"
                  name="abonelikTipi"
                  value={formData.abonelikTipi}
                  onChange={handleChange}
                  required
                >
                  <MenuItem value="Basic">Basic</MenuItem>
                  <MenuItem value="Premium">Premium</MenuItem>
                  <MenuItem value="Enterprise">Enterprise</MenuItem>
                </TextField>
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Vergi No"
                  name="vergiNo"
                  value={formData.vergiNo || ''}
                  onChange={handleChange}
                />
              </Grid>
              {!editMode && (
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    type="number"
                    label="Abonelik Süresi (Ay)"
                    name="abonelikSuresiAy"
                    value={formData.abonelikSuresiAy}
                    onChange={handleChange}
                    required
                    inputProps={{ min: 1, max: 36 }}
                  />
                </Grid>
              )}
              
              {/* Edit mode fields */}
              {editMode && (
                <>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      type="date"
                      label="Abonelik Bitiş Tarihi"
                      name="bitisTarihi"
                      value={formData.bitisTarihi || ''}
                      onChange={handleChange}
                      InputLabelProps={{ shrink: true }}
                      helperText="Abonelik bitiş tarihini değiştirebilirsiniz"
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      select
                      fullWidth
                      label="Durum"
                      name="aktifMi"
                      value={formData.aktifMi}
                      onChange={handleChange}
                      required
                    >
                      <MenuItem value={true}>Aktif</MenuItem>
                      <MenuItem value={false}>Pasif</MenuItem>
                    </TextField>
                  </Grid>
                </>
              )}

              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Fatura Adresi"
                  name="faturaAdresi"
                  value={formData.faturaAdresi || ''}
                  onChange={handleChange}
                  multiline
                  rows={3}
                />
              </Grid>

              {/* Admin User Section - Only for new tenants */}
              {!editMode && (
                <>
                  <Grid item xs={12}>
                    <Typography variant="subtitle1" fontWeight="bold" color="primary" mt={2} mb={1}>
                      👤 Admin Kullanıcı Bilgileri
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Bu bilgilerle müşteriniz sisteme giriş yapabilecek
                    </Typography>
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Admin Adı"
                      name="adminAd"
                      value={formData.adminAd || ''}
                      onChange={handleChange}
                      required
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Admin Soyadı"
                      name="adminSoyad"
                      value={formData.adminSoyad || ''}
                      onChange={handleChange}
                      required
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      type="email"
                      label="Admin E-posta"
                      name="adminEmail"
                      value={formData.adminEmail || ''}
                      onChange={handleChange}
                      required
                      helperText="Müşteri bu email ile giriş yapacak"
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      type="password"
                      label="Admin Şifresi"
                      name="adminSifre"
                      value={formData.adminSifre || ''}
                      onChange={handleChange}
                      required
                      helperText="Minimum 6 karakter"
                      inputProps={{ minLength: 6 }}
                    />
                  </Grid>
                </>
              )}
            </Grid>
          </DialogContent>
          <DialogActions className="form-dialog-actions">
            <Button onClick={handleCloseForm} variant="outlined">
              İptal
            </Button>
            <Button type="submit" variant="contained">
              {editMode ? 'Güncelle' : 'Oluştur'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  );
};

export default SuperAdminDashboard;
