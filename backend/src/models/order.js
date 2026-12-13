import mongoose from 'mongoose';

export const ORDER_STATUSES = ['In Progress', 'Dispatched', 'Shipped', 'Delivered'];

// Items keep a snapshot of the product at purchase time, so later price or name
// changes never rewrite an order that was already placed.
const orderItemSchema = new mongoose.Schema(
  {
    productId: { type: mongoose.Schema.Types.ObjectId, ref: 'products', required: true },
    name: { type: String, required: true },
    price: { type: Number, required: true },
    image: { type: String, default: '' },
    quantity: { type: Number, required: true, min: 1 },
  },
  { _id: false },
);

const addressSchema = new mongoose.Schema(
  {
    address1: { type: String, required: true },
    address2: { type: String, default: '' },
    city: { type: String, required: true },
    pinCode: { type: String, required: true },
  },
  { _id: false },
);

const orderSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'users', required: true },
    items: { type: [orderItemSchema], required: true },
    address: { type: addressSchema, required: true },
    paymentType: { type: String, enum: ['cash'], default: 'cash' },
    status: { type: String, enum: ORDER_STATUSES, default: 'In Progress' },
    totalAmount: { type: Number, required: true, min: 0 },
    date: { type: Date, default: Date.now },
  },
  { timestamps: true },
);

export const Order = mongoose.model('orders', orderSchema);
