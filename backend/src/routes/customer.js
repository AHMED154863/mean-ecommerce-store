import { Router } from 'express';
import { addItem, clear, getCart, removeItem, setItem } from '../controllers/cart.controller.js';
import { add, getWishlist, remove } from '../controllers/wishlist.controller.js';
import { create, myOrders } from '../controllers/order.controller.js';
import { verifyToken } from '../middleware/auth.js';

export const customerRouter = Router();

customerRouter.use(verifyToken);

customerRouter.get('/cart', getCart);
customerRouter.post('/cart/:productId', addItem);
customerRouter.put('/cart/:productId', setItem);
customerRouter.delete('/cart/:productId', removeItem);
customerRouter.delete('/cart', clear);

customerRouter.get('/wishlist', getWishlist);
customerRouter.post('/wishlist/:productId', add);
customerRouter.delete('/wishlist/:productId', remove);

customerRouter.get('/order', myOrders);
customerRouter.post('/order', create);
