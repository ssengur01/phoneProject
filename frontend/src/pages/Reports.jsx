import { useState } from 'react';
import { Container, Grid, Typography, Box, Button, CircularProgress, Snackbar, Alert } from '@mui/material';
import { Assessment as AssessmentIcon, Download as DownloadIcon } from '@mui/icons-material';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import RevenueChart from '../components/reports/RevenueChart';
import InventoryValue from '../components/reports/InventoryValue';
import TopRepairs from '../components/reports/TopRepairs';
import reportService from '../services/reportService';

const Reports = () => {
  const [exporting, setExporting] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  const formatCurrency = (value) => {
    const formatted = new Intl.NumberFormat('tr-TR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(value);
    return `${formatted} TL`;
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('tr-TR');
  };

  const toAscii = (text) => {
    const map = {
      'ç': 'c', 'Ç': 'C',
      'ğ': 'g', 'Ğ': 'G',
      'ı': 'i', 'İ': 'I',
      'ö': 'o', 'Ö': 'O',
      'ş': 's', 'Ş': 'S',
      'ü': 'u', 'Ü': 'U'
    };
    return text.replace(/[çÇğĞıİöÖşŞüÜ]/g, letter => map[letter] || letter);
  };

  const handleExport = async () => {
    try {
      setExporting(true);

      // Fetch all report data
      const [revenueData, inventoryData, repairsData] = await Promise.all([
        reportService.getRevenueReport(),
        reportService.getInventoryValue(),
        reportService.getTopRepairs(10)
      ]);

      // Create PDF
      const doc = new jsPDF();
      const pageWidth = doc.internal.pageSize.getWidth();
      let yPosition = 20;

      // Title
      doc.setFontSize(20);
      doc.setFont('helvetica', 'bold');
      doc.text(toAscii('Raporlar'), pageWidth / 2, yPosition, { align: 'center' });
      
      yPosition += 10;
      doc.setFontSize(10);
      doc.setFont('helvetica', 'normal');
      doc.text(toAscii(`Rapor Tarihi: ${formatDate(new Date())}`), pageWidth / 2, yPosition, { align: 'center' });
      
      yPosition += 15;

      // 1. Revenue Report
      doc.setFontSize(14);
      doc.setFont('helvetica', 'bold');
      doc.text(toAscii('Gelir Raporu'), 14, yPosition);
      yPosition += 8;

      doc.setFontSize(10);
      doc.setFont('helvetica', 'normal');
      doc.text(toAscii(`Tarih Araligi: ${formatDate(revenueData.startDate)} - ${formatDate(revenueData.endDate)}`), 14, yPosition);
      yPosition += 6;
      doc.text(toAscii(`Toplam Alis: ${formatCurrency(revenueData.totalPurchaseRevenue)} (${revenueData.totalPurchases} islem)`), 14, yPosition);
      yPosition += 6;
      doc.text(toAscii(`Toplam Satis: ${formatCurrency(revenueData.totalSaleRevenue)} (${revenueData.totalSales} islem)`), 14, yPosition);
      yPosition += 6;
      doc.text(toAscii(`Net Gelir: ${formatCurrency(revenueData.netRevenue)}`), 14, yPosition);
      yPosition += 10;

      // Monthly breakdown table
      if (revenueData.monthlyBreakdown && revenueData.monthlyBreakdown.length > 0) {
        autoTable(doc, {
          startY: yPosition,
          head: [[toAscii('Ay'), toAscii('Alis'), toAscii('Satis'), toAscii('Net Gelir')]],
          body: revenueData.monthlyBreakdown.map(month => [
            toAscii(month.monthName),
            formatCurrency(month.purchaseRevenue),
            formatCurrency(month.saleRevenue),
            formatCurrency(month.netRevenue)
          ]),
          theme: 'striped',
          headStyles: { 
            fillColor: [63, 81, 181],
            fontSize: 10,
            fontStyle: 'bold',
            halign: 'center'
          },
          styles: { 
            font: 'helvetica', 
            fontSize: 10,
            cellPadding: 3
          },
          columnStyles: {
            0: { halign: 'left' },
            1: { halign: 'right' },
            2: { halign: 'right' },
            3: { halign: 'right' }
          }
        });
        yPosition = doc.lastAutoTable.finalY + 15;
      }

      // 2. Inventory Value Report
      if (yPosition > 200) {
        doc.addPage();
        yPosition = 20;
      }

      doc.setFontSize(14);
      doc.setFont('helvetica', 'bold');
      doc.text(toAscii('Envanter Degeri'), 14, yPosition);
      yPosition += 8;

      doc.setFontSize(10);
      doc.setFont('helvetica', 'normal');
      doc.text(toAscii(`Toplam Envanter Degeri: ${formatCurrency(inventoryData.totalInventoryValue)}`), 14, yPosition);
      yPosition += 6;
      doc.text(toAscii(`Toplam Urun Sayisi: ${inventoryData.totalItems}`), 14, yPosition);
      yPosition += 6;
      doc.text(toAscii(`Ortalama Deger: ${formatCurrency(inventoryData.averageValue)}`), 14, yPosition);
      yPosition += 10;

      // Inventory breakdown table
      autoTable(doc, {
        startY: yPosition,
        head: [[toAscii('Durum'), toAscii('Adet'), toAscii('Toplam Deger')]],
        body: [
          [toAscii('Sifir'), inventoryData.sıfırCount.toString(), formatCurrency(inventoryData.sıfırValue)],
          [toAscii('2. El'), inventoryData.ikinciElCount.toString(), formatCurrency(inventoryData.ikinciElValue)]
        ],
        theme: 'striped',
        headStyles: { 
          fillColor: [63, 81, 181],
          fontSize: 10,
          fontStyle: 'bold',
          halign: 'center'
        },
        styles: { 
          font: 'helvetica', 
          fontSize: 10,
          cellPadding: 3
        },
        columnStyles: {
          0: { halign: 'left' },
          1: { halign: 'center' },
          2: { halign: 'right' }
        }
      });
      yPosition = doc.lastAutoTable.finalY + 15;

      // 3. Top Repairs Report
      if (yPosition > 200) {
        doc.addPage();
        yPosition = 20;
      }

      doc.setFontSize(14);
      doc.setFont('helvetica', 'bold');
      doc.text(toAscii('En Cok Tamir Edilen Cihazlar'), 14, yPosition);
      yPosition += 8;

      if (repairsData.topDevices && repairsData.topDevices.length > 0) {
        autoTable(doc, {
          startY: yPosition,
          head: [[toAscii('Sira'), toAscii('Marka'), toAscii('Model'), toAscii('Tamir Sayisi'), toAscii('Ort. Maliyet'), toAscii('Top. Maliyet')]],
          body: repairsData.topDevices.map((device, index) => [
            (index + 1).toString(),
            toAscii(device.marka),
            toAscii(device.model),
            device.repairCount.toString(),
            formatCurrency(device.averageRepairCost),
            formatCurrency(device.totalRepairCost)
          ]),
          theme: 'striped',
          headStyles: { 
            fillColor: [63, 81, 181],
            fontSize: 10,
            fontStyle: 'bold',
            halign: 'center'
          },
          styles: { 
            font: 'helvetica', 
            fontSize: 10,
            cellPadding: 3
          },
          columnStyles: {
            0: { halign: 'center', cellWidth: 15 },
            1: { halign: 'left', cellWidth: 30 },
            2: { halign: 'left', cellWidth: 40 },
            3: { halign: 'center', cellWidth: 25 },
            4: { halign: 'right', cellWidth: 30 },
            5: { halign: 'right', cellWidth: 30 }
          }
        });
        yPosition = doc.lastAutoTable.finalY + 10;
      }

      doc.setFontSize(10);
      doc.setFont('helvetica', 'normal');
      doc.text(toAscii(`Toplam Servis Kaydi: ${repairsData.totalServices}`), 14, yPosition);

      // Save PDF
      const fileName = `Raporlar_${new Date().toISOString().split('T')[0]}.pdf`;
      doc.save(fileName);

      // Show success message
      setSnackbar({
        open: true,
        message: `PDF başarıyla indirildi: ${fileName}. İndirilenler klasörünüzü kontrol edin.`,
        severity: 'success'
      });

    } catch (error) {
      console.error('PDF export error:', error);
      setSnackbar({
        open: true,
        message: 'Rapor dışa aktarılırken bir hata oluştu. Lütfen tekrar deneyin.',
        severity: 'error'
      });
    } finally {
      setExporting(false);
    }
  };

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  return (
    <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
      {/* Header */}
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          mb: 3
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <AssessmentIcon sx={{ fontSize: 40, mr: 2, color: 'primary.main' }} />
          <Typography variant="h4" component="h1">
            Raporlar
          </Typography>
        </Box>
        <Button
          variant="outlined"
          startIcon={exporting ? <CircularProgress size={20} /> : <DownloadIcon />}
          onClick={handleExport}
          disabled={exporting}
        >
          {exporting ? 'Dışa Aktarılıyor...' : 'Raporları Dışa Aktar (PDF)'}
        </Button>
      </Box>

      {/* Reports Grid - 2 on top, 1 centered below */}
      <Grid container spacing={4}>
        {/* Top Row - 2 reports side by side */}
        <Grid item xs={12} md={6}>
          <RevenueChart />
        </Grid>

        <Grid item xs={12} md={6}>
          <InventoryValue />
        </Grid>

        {/* Bottom Row - 1 report centered with top margin */}
        <Grid item xs={12} md={8} sx={{ mx: 'auto', mt: 2 }}>
          <TopRepairs />
        </Grid>
      </Grid>
      
      {/* Extra bottom padding to ensure last table is visible */}
      <Box sx={{ pb: 4 }} />

      {/* Success/Error Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert onClose={handleCloseSnackbar} severity={snackbar.severity} sx={{ width: '100%' }}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Container>
  );
};

export default Reports;
