import { Router } from 'express';
import { create, getById, list, remove, update } from '../controllers/category.controller.js';
import { isAdmin, verifyToken } from '../middleware/auth.js';

export const categoryRouter = Router();

categoryRouter.get('/', list);
categoryRouter.get('/:id', getById);
categoryRouter.post('/', verifyToken, isAdmin, create);
categoryRouter.put('/:id', verifyToken, isAdmin, update);
categoryRouter.delete('/:id', verifyToken, isAdmin, remove);
