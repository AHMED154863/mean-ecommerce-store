import mongoose from 'mongoose';
import { Cart } from '../models/cart.js';
import { Product } from '../models/product.js';
import { HttpError } from '../utils/http-error.js';

function sellingPrice(product) {
  const discount = product.discount ?? 0;
  return Math.round(product.price - (product.price * discount) / 100);
}

export function toCartItem(doc) {
  const product = doc.productId;
  return {
    product,
    quantity: doc.quantity,
    lineTotal: sellingPrice(product) * doc.quantity,
  };
}

export async function getCart(req, res) {
  const docs = await Cart.find({ userId: req.user._id }).populate('productId').sort({ createdAt: 1 });
  // A product can be deleted while it sits in a cart; drop those rows instead of crashing.
  const orphans = docs.filter((doc) => !doc.productId);
  if (orphans.length) await Cart.deleteMany({ _id: { $in: orphans.map((doc) => doc._id) } });

  const items = docs.filter((doc) => doc.productId).map(toCartItem);
  res.json({ items, totalAmount: items.reduce((sum, item) => sum + item.lineTotal, 0) });
}

async function requireProduct(id) {
  if (!mongoose.isValidObjectId(id)) throw new HttpError(404, 'Product not found');
  const product = await Product.findById(id);
  if (!product) throw new HttpError(404, 'Product not found');
  return product;
}

export async function addItem(req, res) {
  await requireProduct(req.params.productId);
  const delta = Number(req.body?.quantity ?? 1);
  if (!Number.isFinite(delta) || delta === 0) throw new HttpError(400, 'Quantity must be a number');

  const existing = await Cart.findOne({ userId: req.user._id, productId: req.params.productId });
  const nextQuantity = (existing?.quantity ?? 0) + delta;

  if (nextQuantity <= 0) {
    if (existing) await Cart.deleteOne({ _id: existing._id });
    return res.json({ message: 'Removed from cart' });
  }
  if (nextQuantity > 99) throw new HttpError(400, 'Maximum quantity is 99');

  if (existing) {
    existing.quantity = nextQuantity;
    await existing.save();
  } else {
    await Cart.create({ userId: req.user._id, productId: req.params.productId, quantity: nextQuantity });
  }
  res.json({ message: 'Cart updated' });
}

export async function setItem(req, res) {
  await requireProduct(req.params.productId);
  const quantity = Number(req.body?.quantity);
  if (!Number.isFinite(quantity) || quantity < 0) throw new HttpError(400, 'Quantity must be zero or more');

  if (quantity === 0) {
    await Cart.deleteOne({ userId: req.user._id, productId: req.params.productId });
    return res.json({ message: 'Removed from cart' });
  }
  if (quantity > 99) throw new HttpError(400, 'Maximum quantity is 99');

  const existing = await Cart.findOne({ userId: req.user._id, productId: req.params.productId });
  if (existing) {
    existing.quantity = quantity;
    await existing.save();
  } else {
    await Cart.create({ userId: req.user._id, productId: req.params.productId, quantity });
  }
  res.json({ message: 'Cart updated' });
}

export async function removeItem(req, res) {
  await Cart.deleteOne({ userId: req.user._id, productId: req.params.productId });
  res.json({ message: 'Removed from cart' });
}

export async function clear(req, res) {
  await Cart.deleteMany({ userId: req.user._id });
  res.json({ message: 'Cart cleared' });
}
