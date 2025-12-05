import { useEffect, useState } from 'react';
import { Box, Paper, Typography, Grid, CircularProgress, Alert } from '@mui/material';
import {
  Inventory as InventoryIcon,
  AttachMoney as MoneyIcon,
  Warning as WarningIcon,
  ErrorOutline as ErrorIcon,
} from '@mui/icons-material';
import './YedekParcaOzet.css';

const YedekParcaOzet = ({ parcalar, loading, error }) => {
  const [ozet, setOzet] = useState({
    toplamParcaSayisi: 0,
    toplamStokDegeri: 0,
    kritikStokSayisi: 0,
    dusukStokSayisi: 0,
  });

  useEffect(() => {
    if (parcalar && parcalar.length > 0) {
      calculateOzet();
    }
  }, [parcalar]);

  const calculateOzet = () => {
    const toplamParcaSayisi = parcalar.length;
    const toplamStokDegeri = parcalar.reduce(
      (sum, parca) => sum + (parca.stokAdedi * parca.birimFiyat),
      0
    );
    const kritikStokSayisi = parcalar.filter(p => p.stokAdedi <= 5).length;
    const dusukStokSayisi = parcalar.filter(p => p.stokAdedi > 5 && p.stokAdedi <= 10).length;

    setOzet({
      toplamParcaSayisi,
      toplamStokDegeri,
      kritikStokSayisi,
      dusukStokSayisi,
    });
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
      title: 'Toplam Parça Sayısı',
      value: ozet.toplamParcaSayisi,
      icon: <InventoryIcon sx={{ fontSize: 40 }} />,
      color: '#2196f3',
      bgColor: '#e3f2fd',
      format: (val) => val.toString(),
    },
    {
      title: 'Toplam Stok Değeri',
      value: ozet.toplamStokDegeri,
      icon: <MoneyIcon sx={{ fontSize: 40 }} />,
      color: '#4caf50',
      bgColor: '#e8f5e9',
      format: formatCurrency,
    },
    {
      title: 'Kritik Stok (≤5)',
      value: ozet.kritikStokSayisi,
      icon: <ErrorIcon sx={{ fontSize: 40 }} />,
      color: '#f44336',
      bgColor: '#ffebee',
      format: (val) => val.toString(),
    },
    {
      title: 'Düşük Stok (6-10)',
      value: ozet.dusukStokSayisi,
      icon: <WarningIcon sx={{ fontSize: 40 }} />,
      color: '#ff9800',
      bgColor: '#fff3e0',
      format: (val) => val.toString(),
    },
  ];

  return (
    <Box mb={3}>
      <Grid container spacing={3}>
        {summaryCards.map((card, index) => (
          <Grid item xs={12} sm={6} md={3} key={index}>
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
                  {card.format(card.value)}
                </Typography>
              </Box>
            </Paper>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
};

export default YedekParcaOzet;
