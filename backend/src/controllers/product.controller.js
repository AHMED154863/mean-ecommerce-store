import mongoose from 'mongoose';
import { Product } from '../models/product.js';
import { Cart } from '../models/cart.js';
import { Wishlist } from '../models/wishlist.js';
import { HttpError } from '../utils/http-error.js';

const SORTABLE = new Set(['price', 'name', 'createdAt', 'discount']);

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export async function list(req, res) {
  const { search, categoryId, brandId, sortBy, sortOrder, page, pageSize } = req.query;
  const filter = {};

  if (search && String(search).trim()) {
    const rx = new RegExp(escapeRegex(String(search).trim()), 'i');
    filter.$or = [{ name: rx }, { shortDescription: rx }, { description: rx }];
  }
  if (categoryId && mongoose.isValidObjectId(categoryId)) filter.categoryId = categoryId;
  if (brandId && mongoose.isValidObjectId(brandId)) filter.brandId = brandId;

  const field = SORTABLE.has(String(sortBy)) ? String(sortBy) : 'createdAt';
  const direction = String(sortOrder) === 'asc' ? 1 : -1;
  const currentPage = Math.max(1, Number(page) || 1);
  const size = Math.min(48, Math.max(1, Number(pageSize) || 9));

  const [items, total] = await Promise.all([
    Product.find(filter)
      .sort({ [field]: direction })
      .skip((currentPage - 1) * size)
      .limit(size),
    Product.countDocuments(filter),
  ]);

  res.json({
    items,
    total,
    page: currentPage,
    pageSize: size,
    totalPages: Math.max(1, Math.ceil(total / size)),
  });
}

export async function featured(_req, res) {
  res.json(await Product.find({ isFeatured: true }).sort({ createdAt: -1 }).limit(12));
}

export async function newest(_req, res) {
  res.json(await Product.find({ newProduct: true }).sort({ createdAt: -1 }).limit(12));
}

export async function getById(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) throw new HttpError(404, 'Product not found');
  const product = await Product.findById(req.params.id);
  if (!product) throw new HttpError(404, 'Product not found');
  res.json(product);
}

function pickProductFields(body) {
  const images = Array.isArray(body?.images)
    ? body.images.map((url) => String(url).trim()).filter(Boolean)
    : [];
  return {
    name: String(body?.name ?? '').trim(),
    shortDescription: String(body?.shortDescription ?? '').trim(),
    description: String(body?.description ?? '').trim(),
    price: Number(body?.price),
    discount: Number(body?.discount ?? 0),
    images,
    isFeatured: Boolean(body?.isFeatured),
    newProduct: Boolean(body?.newProduct),
    categoryId: body?.categoryId,
    brandId: body?.brandId,
  };
}

function validate(product) {
  if (!product.name) throw new HttpError(400, 'Product name is required');
  if (!Number.isFinite(product.price) || product.price < 0) throw new HttpError(400, 'Price must be a positive number');
  if (!Number.isFinite(product.discount) || product.discount < 0 || product.discount > 90) {
    throw new HttpError(400, 'Discount must be between 0 and 90');
  }
  if (!mongoose.isValidObjectId(product.categoryId)) throw new HttpError(400, 'Choose a category');
  if (!mongoose.isValidObjectId(product.brandId)) throw new HttpError(400, 'Choose a brand');
}

export async function create(req, res) {
  const data = pickProductFields(req.body);
  validate(data);
  const product = await Product.create(data);
  res.status(201).json(product);
}

export async function update(req, res) {
  const data = pickProductFields(req.body);
  validate(data);
  const product = await Product.findById(req.params.id);
  if (!product) throw new HttpError(404, 'Product not found');
  Object.assign(product, data);
  await product.save();
  res.json(product);
}

export async function remove(req, res) {
  const product = await Product.findByIdAndDelete(req.params.id);
  if (!product) throw new HttpError(404, 'Product not found');
  await Promise.all([
    Cart.deleteMany({ productId: product._id }),
    Wishlist.deleteMany({ productId: product._id }),
  ]);
  res.json({ message: 'Product deleted' });
}
