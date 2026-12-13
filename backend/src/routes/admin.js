import { Router } from 'express';
import { allOrders, updateStatus } from '../controllers/order.controller.js';
import { isAdmin, verifyToken } from '../middleware/auth.js';

export const adminRouter = Router();

adminRouter.use(verifyToken, isAdmin);

adminRouter.get('/order', allOrders);
adminRouter.patch('/order/:id', updateStatus);
adminRouter.post('/order/:id', updateStatus);
