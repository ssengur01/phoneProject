const express = require('express');
const router = express.Router();
const Kasa = require('../models/Kasa');
const auth = require('../middleware/auth');

// Get all kasa transactions
router.get('/', auth, async (req, res) => {
  try {
    const transactions = await Kasa.find()
      .sort({ tarih: -1 })
      .populate('createdBy', 'username');
    res.json(transactions);
  } catch (error) {
    res.status(500).json({ message: 'Kasa işlemleri yüklenirken hata oluştu', error: error.message });
  }
});

// Get kasa summary
router.get('/ozet', auth, async (req, res) => {
  try {
    const gelirler = await Kasa.aggregate([
      { $match: { islemTipi: 'Gelir' } },
      { $group: { _id: null, toplam: { $sum: '$tutar' } } },
    ]);

    const giderler = await Kasa.aggregate([
      { $match: { islemTipi: 'Gider' } },
      { $group: { _id: null, toplam: { $sum: '$tutar' } } },
    ]);

    const toplamGelir = gelirler.length > 0 ? gelirler[0].toplam : 0;
    const toplamGider = giderler.length > 0 ? giderler[0].toplam : 0;
    const bakiye = toplamGelir - toplamGider;

    res.json({
      toplamGelir,
      toplamGider,
      bakiye,
    });
  } catch (error) {
    res.status(500).json({ message: 'Kasa özeti yüklenirken hata oluştu', error: error.message });
  }
});

// Get transactions by date range
router.get('/tarih-araligi', auth, async (req, res) => {
  try {
    const { baslangic, bitis } = req.query;
    
    const query = {};
    if (baslangic && bitis) {
      query.tarih = {
        $gte: new Date(baslangic),
        $lte: new Date(bitis),
      };
    }

    const transactions = await Kasa.find(query)
      .sort({ tarih: -1 })
      .populate('createdBy', 'username');
    
    res.json(transactions);
  } catch (error) {
    res.status(500).json({ message: 'İşlemler yüklenirken hata oluştu', error: error.message });
  }
});

// Get transaction by ID
router.get('/:id', auth, async (req, res) => {
  try {
    const transaction = await Kasa.findById(req.params.id).populate('createdBy', 'username');
    if (!transaction) {
      return res.status(404).json({ message: 'İşlem bulunamadı' });
    }
    res.json(transaction);
  } catch (error) {
    res.status(500).json({ message: 'İşlem yüklenirken hata oluştu', error: error.message });
  }
});

// Create new transaction
router.post('/', auth, async (req, res) => {
  try {
    const transaction = new Kasa({
      ...req.body,
      createdBy: req.user.userId,
    });
    await transaction.save();
    res.status(201).json(transaction);
  } catch (error) {
    res.status(400).json({ message: 'İşlem oluşturulurken hata oluştu', error: error.message });
  }
});

// Update transaction
router.put('/:id', auth, async (req, res) => {
  try {
    const transaction = await Kasa.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!transaction) {
      return res.status(404).json({ message: 'İşlem bulunamadı' });
    }
    res.json(transaction);
  } catch (error) {
    res.status(400).json({ message: 'İşlem güncellenirken hata oluştu', error: error.message });
  }
});

// Delete transaction
router.delete('/:id', auth, async (req, res) => {
  try {
    const transaction = await Kasa.findByIdAndDelete(req.params.id);
    if (!transaction) {
      return res.status(404).json({ message: 'İşlem bulunamadı' });
    }
    res.json({ message: 'İşlem başarıyla silindi' });
  } catch (error) {
    res.status(500).json({ message: 'İşlem silinirken hata oluştu', error: error.message });
  }
});

module.exports = router;
