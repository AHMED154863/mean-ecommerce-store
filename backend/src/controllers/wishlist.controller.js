import mongoose from 'mongoose';
import { Wishlist } from '../models/wishlist.js';
import { Product } from '../models/product.js';
import { HttpError } from '../utils/http-error.js';

export async function getWishlist(req, res) {
  const docs = await Wishlist.find({ userId: req.user._id }).populate('productId').sort({ createdAt: -1 });
  const orphans = docs.filter((doc) => !doc.productId);
  if (orphans.length) await Wishlist.deleteMany({ _id: { $in: orphans.map((doc) => doc._id) } });
  res.json(docs.filter((doc) => doc.productId).map((doc) => doc.productId));
}

export async function add(req, res) {
  if (!mongoose.isValidObjectId(req.params.productId)) throw new HttpError(404, 'Product not found');
  const product = await Product.findById(req.params.productId);
  if (!product) throw new HttpError(404, 'Product not found');

  await Wishlist.updateOne(
    { userId: req.user._id, productId: product._id },
    { $setOnInsert: { userId: req.user._id, productId: product._id } },
    { upsert: true },
  );
  res.json({ message: 'Added to wishlist' });
}

export async function remove(req, res) {
  await Wishlist.deleteOne({ userId: req.user._id, productId: req.params.productId });
  res.json({ message: 'Removed from wishlist' });
}
