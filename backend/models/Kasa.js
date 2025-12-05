const mongoose = require('mongoose');

const kasaSchema = new mongoose.Schema(
  {
    islemTipi: {
      type: String,
      required: [true, 'İşlem tipi zorunludur'],
      enum: ['Gelir', 'Gider'],
    },
    kategori: {
      type: String,
      required: [true, 'Kategori zorunludur'],
      enum: [
        'Satış',
        'Alım',
        'Servis Geliri',
        'Kira',
        'Maaş',
        'Fatura',
        'Diğer Gelir',
        'Diğer Gider',
      ],
    },
    tutar: {
      type: Number,
      required: [true, 'Tutar zorunludur'],
      min: [0, 'Tutar negatif olamaz'],
    },
    aciklama: {
      type: String,
      required: [true, 'Açıklama zorunludur'],
      trim: true,
    },
    odemeTipi: {
      type: String,
      required: [true, 'Ödeme tipi zorunludur'],
      enum: ['Nakit', 'Kredi Kartı', 'Banka Transferi', 'Çek'],
    },
    referans: {
      type: String,
      trim: true,
    },
    tarih: {
      type: Date,
      default: Date.now,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  {
    timestamps: true,
  }
);

// Index for faster queries
kasaSchema.index({ tarih: -1 });
kasaSchema.index({ islemTipi: 1 });
kasaSchema.index({ kategori: 1 });

module.exports = mongoose.model('Kasa', kasaSchema);
