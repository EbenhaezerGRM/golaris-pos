import { Schema, model, models } from 'mongoose';

const ProductSchema = new Schema({
  name: { type: String, required: true },
  price: { type: Number, required: true, default: 0 },
  stock: { type: Number, required: true, default: 0 },
  sku: { type: String, unique: true },
  imageUrl: { type: String },
  ownerId: { type: Schema.Types.ObjectId, ref: 'User', required: true } 
}, { timestamps: true });

export default models.Product || model('Product', ProductSchema);