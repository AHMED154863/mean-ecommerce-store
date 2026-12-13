import mongoose from 'mongoose';

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    shortDescription: { type: String, default: '' },
    description: { type: String, default: '' },
    price: { type: Number, required: true, min: 0 },
    discount: { type: Number, default: 0, min: 0, max: 90 },
    images: { type: [String], default: [] },
    isFeatured: { type: Boolean, default: false },
    newProduct: { type: Boolean, default: false },
    categoryId: { type: mongoose.Schema.Types.ObjectId, ref: 'categories', required: true },
    brandId: { type: mongoose.Schema.Types.ObjectId, ref: 'brands', required: true },
  },
  { timestamps: true },
);

productSchema.virtual('sellingPrice').get(function sellingPrice() {
  const discount = this.discount ?? 0;
  return Math.round(this.price - (this.price * discount) / 100);
});

export const Product = mongoose.model('products', productSchema);
