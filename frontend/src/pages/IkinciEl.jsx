import { useState } from 'react';
import { Box, Typography, Button, Paper } from '@mui/material';
import { Add as AddIcon, ShoppingCart, Sell } from '@mui/icons-material';
import IkinciElList from '../components/ikinciel/IkinciElList';
import AlimForm from '../components/ikinciel/AlimForm';
import SatisForm from '../components/ikinciel/SatisForm';

const IkinciEl = () => {
  const [alimFormOpen, setAlimFormOpen] = useState(false);
  const [satisFormOpen, setSatisFormOpen] = useState(false);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const handleAlimSuccess = () => {
    setRefreshTrigger((prev) => prev + 1);
  };

  const handleSatisSuccess = () => {
    setRefreshTrigger((prev) => prev + 1);
  };

  return (
    <Box>
      <Paper sx={{ p: 3, mb: 3 }}>
        <Box
          display="flex"
          justifyContent="space-between"
          alignItems="center"
          flexWrap="wrap"
          gap={2}
        >
          <Typography variant="h5" component="h1">
            İkinci El İşlemler
          </Typography>
          <Box display="flex" gap={2}>
            <Button
              variant="contained"
              color="warning"
              startIcon={<ShoppingCart />}
              onClick={() => setAlimFormOpen(true)}
            >
              Alım Kaydı
            </Button>
            <Button
              variant="contained"
              color="success"
              startIcon={<Sell />}
              onClick={() => setSatisFormOpen(true)}
            >
              Satış Kaydı
            </Button>
          </Box>
        </Box>
      </Paper>

      <Paper sx={{ p: 3 }}>
        <IkinciElList refreshTrigger={refreshTrigger} />
      </Paper>

      <AlimForm
        open={alimFormOpen}
        onClose={() => setAlimFormOpen(false)}
        onSuccess={handleAlimSuccess}
      />

      <SatisForm
        open={satisFormOpen}
        onClose={() => setSatisFormOpen(false)}
        onSuccess={handleSatisSuccess}
      />
    </Box>
  );
};

export default IkinciEl;
