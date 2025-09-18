import { Schema, model, models } from 'mongoose';

const TransactionSchema = new Schema({
  items: [
    {
      productId: { type: Schema.Types.ObjectId, ref: 'Product' },
      name: String,
      price: Number,
      quantity: Number,
    }
  ],
  totalAmount: { type: Number, required: true },
  paymentMethod: { type: String, required: true, enum: ['cash', 'card'] }, // Sekarang wajib diisi
  paymentDetails: {
    cashReceived: { type: Number },
    change: { type: Number },
    bankName: { type: String },
    cardNumberLast4: { type: String }, // Hanya simpan 4 digit terakhir
  },
  cashierId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  ownerId: { type: Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true });

export default models.Transaction || model('Transaction', TransactionSchema);