import { useState, useEffect } from 'react';
import {
  Paper,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  CircularProgress,
  Alert,
  Box,
  Chip
} from '@mui/material';
import { Build as BuildIcon } from '@mui/icons-material';
import reportService from '../../services/reportService';

const TopRepairs = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [repairsData, setRepairsData] = useState(null);

  useEffect(() => {
    const fetchRepairsData = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await reportService.getTopRepairs(10);
        setRepairsData(data);
      } catch (err) {
        console.error('Error fetching top repairs:', err);
        setError('En çok tamir edilen cihazlar yüklenirken bir hata oluştu');
      } finally {
        setLoading(false);
      }
    };

    fetchRepairsData();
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

  const topDevices = repairsData?.topDevices || [];

  return (
    <Paper sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
        <BuildIcon sx={{ mr: 1, color: 'primary.main' }} />
        <Typography variant="h6">
          En Çok Tamir Edilen Cihazlar
        </Typography>
      </Box>

      {topDevices.length === 0 ? (
        <Alert severity="info">Henüz tamir kaydı bulunmamaktadır.</Alert>
      ) : (
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell sx={{ fontWeight: 'bold' }}>Sıra</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Marka</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Model</TableCell>
                <TableCell align="center" sx={{ fontWeight: 'bold' }}>
                  Tamir Sayısı
                </TableCell>
                <TableCell align="right" sx={{ fontWeight: 'bold' }}>
                  Ortalama Maliyet
                </TableCell>
                <TableCell align="right" sx={{ fontWeight: 'bold' }}>
                  Toplam Maliyet
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {topDevices.map((device, index) => (
                <TableRow
                  key={index}
                  sx={{
                    '&:hover': { bgcolor: 'action.hover' },
                    bgcolor: index < 3 ? 'action.selected' : 'inherit'
                  }}
                >
                  <TableCell>
                    {index < 3 ? (
                      <Chip
                        label={index + 1}
                        size="small"
                        color={index === 0 ? 'error' : index === 1 ? 'warning' : 'success'}
                      />
                    ) : (
                      <Typography variant="body2">{index + 1}</Typography>
                    )}
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" sx={{ fontWeight: 'medium' }}>
                      {device.marka}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">{device.model}</Typography>
                  </TableCell>
                  <TableCell align="center">
                    <Chip
                      label={device.repairCount}
                      size="small"
                      color="primary"
                      variant="outlined"
                    />
                  </TableCell>
                  <TableCell align="right">
                    <Typography variant="body2">
                      {formatCurrency(device.averageRepairCost)}
                    </Typography>
                  </TableCell>
                  <TableCell align="right">
                    <Typography variant="body2" sx={{ fontWeight: 'medium' }}>
                      {formatCurrency(device.totalRepairCost)}
                    </Typography>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {topDevices.length > 0 && (
        <Box sx={{ mt: 2, p: 2, bgcolor: 'grey.100', borderRadius: 1 }}>
          <Typography variant="caption" color="text.secondary">
            * İlk 3 sıradaki cihazlar vurgulanmıştır. Toplam {topDevices.length} cihaz
            gösterilmektedir.
          </Typography>
        </Box>
      )}
    </Paper>
  );
};

export default TopRepairs;
