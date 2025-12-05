import { useState, useEffect } from 'react';
import {
  Paper,
  Typography,
  Box,
  TextField,
  Grid,
  CircularProgress,
  Alert
} from '@mui/material';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';
import reportService from '../../services/reportService';

const RevenueChart = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [revenueData, setRevenueData] = useState(null);
  const [startDate, setStartDate] = useState(() => {
    const date = new Date();
    date.setMonth(date.getMonth() - 12);
    return date.toISOString().split('T')[0];
  });
  const [endDate, setEndDate] = useState(() => {
    return new Date().toISOString().split('T')[0];
  });

  const fetchRevenueData = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await reportService.getRevenueReport(startDate, endDate);
      setRevenueData(data);
    } catch (err) {
      console.error('Error fetching revenue data:', err);
      setError('Gelir raporu yüklenirken bir hata oluştu');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRevenueData();
  }, [startDate, endDate]);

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

  return (
    <Paper sx={{ p: 3 }}>
      <Typography variant="h6" gutterBottom>
        Gelir Raporu
      </Typography>

      {/* Date Range Picker */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6}>
          <TextField
            label="Başlangıç Tarihi"
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            fullWidth
            InputLabelProps={{ shrink: true }}
          />
        </Grid>
        <Grid item xs={12} sm={6}>
          <TextField
            label="Bitiş Tarihi"
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            fullWidth
            InputLabelProps={{ shrink: true }}
          />
        </Grid>
      </Grid>

      {/* Summary Cards */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={4}>
          <Box sx={{ p: 2, bgcolor: '#e3f2fd', borderRadius: 1 }}>
            <Typography variant="body2" color="text.secondary">
              Toplam Alım
            </Typography>
            <Typography variant="h6">
              {formatCurrency(revenueData?.totalPurchaseRevenue || 0)}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {revenueData?.totalPurchases || 0} işlem
            </Typography>
          </Box>
        </Grid>
        <Grid item xs={12} sm={4}>
          <Box sx={{ p: 2, bgcolor: '#e8f5e9', borderRadius: 1 }}>
            <Typography variant="body2" color="text.secondary">
              Toplam Satış
            </Typography>
            <Typography variant="h6">
              {formatCurrency(revenueData?.totalSaleRevenue || 0)}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {revenueData?.totalSales || 0} işlem
            </Typography>
          </Box>
        </Grid>
        <Grid item xs={12} sm={4}>
          <Box sx={{ p: 2, bgcolor: '#fff3e0', borderRadius: 1 }}>
            <Typography variant="body2" color="text.secondary">
              Net Gelir
            </Typography>
            <Typography variant="h6">
              {formatCurrency(revenueData?.netRevenue || 0)}
            </Typography>
          </Box>
        </Grid>
      </Grid>

      {/* Line Chart */}
      <Box sx={{ width: '100%', height: 400 }}>
        <ResponsiveContainer>
          <LineChart
            data={revenueData?.monthlyBreakdown || []}
            margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
          >
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis
              dataKey="monthName"
              label={{ value: 'Ay', position: 'insideBottom', offset: -5 }}
            />
            <YAxis
              label={{ value: 'Tutar (TRY)', angle: -90, position: 'insideLeft' }}
            />
            <Tooltip
              formatter={(value) => formatCurrency(value)}
              labelStyle={{ color: '#000' }}
            />
            <Legend />
            <Line
              type="monotone"
              dataKey="purchaseRevenue"
              stroke="#2196f3"
              name="Alım"
              strokeWidth={2}
            />
            <Line
              type="monotone"
              dataKey="saleRevenue"
              stroke="#4caf50"
              name="Satış"
              strokeWidth={2}
            />
            <Line
              type="monotone"
              dataKey="netRevenue"
              stroke="#ff9800"
              name="Net Gelir"
              strokeWidth={2}
              strokeDasharray="5 5"
            />
          </LineChart>
        </ResponsiveContainer>
      </Box>
    </Paper>
  );
};

export default RevenueChart;
