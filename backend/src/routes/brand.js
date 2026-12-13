import { Router } from 'express';
import { create, getById, list, remove, update } from '../controllers/brand.controller.js';
import { isAdmin, verifyToken } from '../middleware/auth.js';

export const brandRouter = Router();

brandRouter.get('/', list);
brandRouter.get('/:id', getById);
brandRouter.post('/', verifyToken, isAdmin, create);
brandRouter.put('/:id', verifyToken, isAdmin, update);
brandRouter.delete('/:id', verifyToken, isAdmin, remove);
