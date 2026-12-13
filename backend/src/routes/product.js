import { Router } from 'express';
import { create, featured, getById, list, newest, remove, update } from '../controllers/product.controller.js';
import { isAdmin, verifyToken } from '../middleware/auth.js';

export const productRouter = Router();

// Catalogue reads are public so the storefront works without an account.
productRouter.get('/featured', featured);
productRouter.get('/new', newest);
productRouter.get('/', list);
productRouter.get('/:id', getById);

productRouter.post('/', verifyToken, isAdmin, create);
productRouter.put('/:id', verifyToken, isAdmin, update);
productRouter.delete('/:id', verifyToken, isAdmin, remove);
