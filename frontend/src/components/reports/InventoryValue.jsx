import { useState, useEffect } from 'react';
import {
  Paper,
  Typography,
  Box,
  Grid,
  CircularProgress,
  Alert,
  Divider
} from '@mui/material';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import reportService from '../../services/reportService';

const COLORS = ['#2196f3', '#4caf50'];

const InventoryValue = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [inventoryData, setInventoryData] = useState(null);

  useEffect(() => {
    const fetchInventoryData = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await reportService.getInventoryValue();
        setInventoryData(data);
      } catch (err) {
        console.error('Error fetching inventory value:', err);
        setError('Envanter değeri yüklenirken bir hata oluştu');
      } finally {
        setLoading(false);
      }
    };

    fetchInventoryData();
  }, []);

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('tr-TR', {
      style: 'currency',
      currency: 'TRY'
    }).format(value);
  };

  if (loading) {
    return (
      <Paper sx={{ p: 3, textAlign: 'center' }}>
        <CircularProgress />
      </Paper>
    );
  }

  if (error) {
    return (
      <Paper sx={{ p: 3 }}>
        <Alert severity="error">{error}</Alert>
      </Paper>
    );
  }

  const pieData = [
    { name: 'Sıfır', value: inventoryData?.sıfırValue || 0 },
    { name: '2. El', value: inventoryData?.ikinciElValue || 0 }
  ];

  return (
    <Paper sx={{ p: 3 }}>
      <Typography variant="h6" gutterBottom>
        Envanter Değeri
      </Typography>

      {/* Total Value Card */}
      <Box
        sx={{
          p: 3,
          mb: 3,
          bgcolor: 'primary.main',
          color: 'white',
          borderRadius: 2,
          textAlign: 'center'
        }}
      >
        <Typography variant="body2" sx={{ opacity: 0.9 }}>
          Toplam Envanter Değeri
        </Typography>
        <Typography variant="h4" sx={{ fontWeight: 'bold', my: 1 }}>
          {formatCurrency(inventoryData?.totalInventoryValue || 0)}
        </Typography>
        <Typography variant="body2" sx={{ opacity: 0.9 }}>
          {inventoryData?.totalItems || 0} adet ürün
        </Typography>
      </Box>

      {/* Breakdown by Durum */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6}>
          <Box sx={{ p: 2, bgcolor: '#e3f2fd', borderRadius: 1 }}>
            <Typography variant="body2" color="text.secondary" gutterBottom>
              Sıfır Ürünler
            </Typography>
            <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
              {formatCurrency(inventoryData?.sıfırValue || 0)}
            </Typography>
            <Divider sx={{ my: 1 }} />
            <Typography variant="body2" color="text.secondary">
              {inventoryData?.sıfırCount || 0} adet
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {inventoryData?.totalInventoryValue > 0
                ? `${((inventoryData?.sıfırValue / inventoryData?.totalInventoryValue) * 100).toFixed(1)}% toplam değer`
                : '0% toplam değer'}
            </Typography>
          </Box>
        </Grid>
        <Grid item xs={12} sm={6}>
          <Box sx={{ p: 2, bgcolor: '#e8f5e9', borderRadius: 1 }}>
            <Typography variant="body2" color="text.secondary" gutterBottom>
              2. El Ürünler
            </Typography>
            <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
              {formatCurrency(inventoryData?.ikinciElValue || 0)}
            </Typography>
            <Divider sx={{ my: 1 }} />
            <Typography variant="body2" color="text.secondary">
              {inventoryData?.ikinciElCount || 0} adet
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {inventoryData?.totalInventoryValue > 0
                ? `${((inventoryData?.ikinciElValue / inventoryData?.totalInventoryValue) * 100).toFixed(1)}% toplam değer`
                : '0% toplam değer'}
            </Typography>
          </Box>
        </Grid>
      </Grid>

      {/* Pie Chart */}
      <Box sx={{ width: '100%', height: 300 }}>
        <ResponsiveContainer>
          <PieChart>
            <Pie
              data={pieData}
              cx="50%"
              cy="50%"
              labelLine={false}
              label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
              outerRadius={80}
              fill="#8884d8"
              dataKey="value"
            >
              {pieData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip formatter={(value) => formatCurrency(value)} />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </Box>
    </Paper>
  );
};

export default InventoryValue;
