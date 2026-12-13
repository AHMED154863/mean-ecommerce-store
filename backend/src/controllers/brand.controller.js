import { Brand } from '../models/brand.js';
import { Product } from '../models/product.js';
import { HttpError } from '../utils/http-error.js';

export async function list(_req, res) {
  const brands = await Brand.find().sort({ name: 1 });
  res.json(brands);
}

export async function getById(req, res) {
  const brand = await Brand.findById(req.params.id);
  if (!brand) throw new HttpError(404, 'Brand not found');
  res.json(brand);
}

export async function create(req, res) {
  const name = String(req.body?.name ?? '').trim();
  if (!name) throw new HttpError(400, 'Name is required');
  const brand = await Brand.create({ name });
  res.status(201).json(brand);
}

export async function update(req, res) {
  const name = String(req.body?.name ?? '').trim();
  if (!name) throw new HttpError(400, 'Name is required');
  const brand = await Brand.findById(req.params.id);
  if (!brand) throw new HttpError(404, 'Brand not found');
  brand.name = name;
  await brand.save();
  res.json(brand);
}

export async function remove(req, res) {
  const inUse = await Product.countDocuments({ brandId: req.params.id });
  if (inUse) throw new HttpError(409, `This brand still has ${inUse} product(s). Move or delete them first.`);
  const deleted = await Brand.findByIdAndDelete(req.params.id);
  if (!deleted) throw new HttpError(404, 'Brand not found');
  res.json({ message: 'Brand deleted' });
}
