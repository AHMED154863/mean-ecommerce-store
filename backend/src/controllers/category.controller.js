import { Category } from '../models/category.js';
import { Product } from '../models/product.js';
import { HttpError } from '../utils/http-error.js';

export async function list(_req, res) {
  const categories = await Category.find().sort({ name: 1 });
  res.json(categories);
}

export async function getById(req, res) {
  const category = await Category.findById(req.params.id);
  if (!category) throw new HttpError(404, 'Category not found');
  res.json(category);
}

export async function create(req, res) {
  const name = String(req.body?.name ?? '').trim();
  if (!name) throw new HttpError(400, 'Name is required');
  const category = await Category.create({ name });
  res.status(201).json(category);
}

export async function update(req, res) {
  const name = String(req.body?.name ?? '').trim();
  if (!name) throw new HttpError(400, 'Name is required');
  const category = await Category.findById(req.params.id);
  if (!category) throw new HttpError(404, 'Category not found');
  category.name = name;
  await category.save();
  res.json(category);
}

export async function remove(req, res) {
  const inUse = await Product.countDocuments({ categoryId: req.params.id });
  if (inUse) throw new HttpError(409, `This category still has ${inUse} product(s). Move or delete them first.`);
  const deleted = await Category.findByIdAndDelete(req.params.id);
  if (!deleted) throw new HttpError(404, 'Category not found');
  res.json({ message: 'Category deleted' });
}
