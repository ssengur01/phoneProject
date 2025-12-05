import { useEffect, useState } from 'react';
import { Box, Paper, Typography, Grid, CircularProgress, Alert } from '@mui/material';
import {
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon,
  AccountBalance as AccountBalanceIcon,
  CreditCard as CreditCardIcon,
  AccountBalanceWallet as WalletIcon,
  Receipt as ReceiptIcon,
} from '@mui/icons-material';
import kasaService from '../../services/kasaService';

const KasaOzet = ({ refreshTrigger }) => {
  const [ozet, setOzet] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchOzet();
  }, [refreshTrigger]);

  const fetchOzet = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await kasaService.getOzet();
      setOzet(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Özet yüklenirken hata oluştu');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" p={3}>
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

  const formatCurrency = (value) => {
    return value?.toLocaleString('tr-TR', {
      style: 'currency',
      currency: 'TRY',
    });
  };

  const summaryCards = [
    {
      title: 'Toplam Gelir',
      value: ozet?.toplamGelir || 0,
      icon: <TrendingUpIcon sx={{ fontSize: 40 }} />,
      color: '#4caf50',
      bgColor: '#e8f5e9',
    },
    {
      title: 'Toplam Gider',
      value: ozet?.toplamGider || 0,
      icon: <TrendingDownIcon sx={{ fontSize: 40 }} />,
      color: '#f44336',
      bgColor: '#ffebee',
    },
    {
      title: 'Genel Bakiye',
      value: ozet?.bakiye || 0,
      icon: <AccountBalanceIcon sx={{ fontSize: 40 }} />,
      color: ozet?.bakiye >= 0 ? '#2196f3' : '#f44336',
      bgColor: ozet?.bakiye >= 0 ? '#e3f2fd' : '#ffebee',
    },
  ];

  const paymentTypeCards = [
    {
      title: 'Nakit',
      value: ozet?.nakitBakiye || 0,
      icon: <WalletIcon sx={{ fontSize: 32 }} />,
      color: '#ff9800',
    },
    {
      title: 'Kredi Kartı',
      value: ozet?.krediKartiBakiye || 0,
      icon: <CreditCardIcon sx={{ fontSize: 32 }} />,
      color: '#9c27b0',
    },
    {
      title: 'Banka Transferi',
      value: ozet?.bankaTransferiBakiye || 0,
      icon: <AccountBalanceIcon sx={{ fontSize: 32 }} />,
      color: '#3f51b5',
    },
    {
      title: 'Çek',
      value: ozet?.cekBakiye || 0,
      icon: <ReceiptIcon sx={{ fontSize: 32 }} />,
      color: '#009688',
    },
  ];

  return (
    <Box>
      {/* Main Summary Cards */}
      <Grid container spacing={3} mb={3}>
        {summaryCards.map((card, index) => (
          <Grid item xs={12} md={4} key={index}>
            <Paper
              sx={{
                p: 3,
                display: 'flex',
                alignItems: 'center',
                gap: 2,
                backgroundColor: card.bgColor,
              }}
            >
              <Box sx={{ color: card.color }}>{card.icon}</Box>
              <Box flex={1}>
                <Typography variant="body2" color="text.secondary">
                  {card.title}
                </Typography>
                <Typography variant="h5" fontWeight="bold" color={card.color}>
                  {formatCurrency(card.value)}
                </Typography>
              </Box>
            </Paper>
          </Grid>
        ))}
      </Grid>

      {/* Payment Type Breakdown */}
      <Typography variant="h6" mb={2}>
        Ödeme Tiplerine Göre Bakiye
      </Typography>
      <Grid container spacing={2}>
        {paymentTypeCards.map((card, index) => (
          <Grid item xs={12} sm={6} md={3} key={index}>
            <Paper
              sx={{
                p: 2,
                display: 'flex',
                alignItems: 'center',
                gap: 2,
              }}
            >
              <Box sx={{ color: card.color }}>{card.icon}</Box>
              <Box>
                <Typography variant="body2" color="text.secondary">
                  {card.title}
                </Typography>
                <Typography variant="h6" fontWeight="bold">
                  {formatCurrency(card.value)}
                </Typography>
              </Box>
            </Paper>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
};

export default KasaOzet;
