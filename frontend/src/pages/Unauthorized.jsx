import { useNavigate } from 'react-router-dom';
import { Box, Container, Typography, Button, Paper } from '@mui/material';
import { Lock as LockIcon } from '@mui/icons-material';
import authService from '../services/authService';

/**
 * Unauthorized Access Page
 * Displayed when a user tries to access a page they don't have permission for
 */
const Unauthorized = () => {
  const navigate = useNavigate();
  const user = authService.getCurrentUser();

  const handleGoHome = () => {
    navigate('/dashboard');
  };

  return (
    <Container maxWidth="sm">
      <Box
        sx={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Paper
          elevation={3}
          sx={{
            p: 4,
            textAlign: 'center',
            borderRadius: 2,
          }}
        >
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'center',
              mb: 3,
            }}
          >
            <LockIcon
              sx={{
                fontSize: 80,
                color: 'error.main',
              }}
            />
          </Box>

          <Typography variant="h4" gutterBottom fontWeight="bold">
            Erişim Engellendi
          </Typography>

          <Typography variant="h6" color="text.secondary" gutterBottom>
            Bu sayfaya erişim yetkiniz yok
          </Typography>

          <Typography variant="body1" color="text.secondary" sx={{ mt: 2, mb: 3 }}>
            {user?.rol ? (
              <>
                Mevcut rolünüz: <strong>{user.rol}</strong>
                <br />
                Bu sayfaya erişmek için gerekli yetkiye sahip değilsiniz.
              </>
            ) : (
              'Bu sayfaya erişmek için gerekli yetkiye sahip değilsiniz.'
            )}
          </Typography>

          <Button
            variant="contained"
            color="primary"
            size="large"
            onClick={handleGoHome}
            sx={{ mt: 2 }}
          >
            Ana Sayfaya Dön
          </Button>
        </Paper>
      </Box>
    </Container>
  );
};

export default Unauthorized;
