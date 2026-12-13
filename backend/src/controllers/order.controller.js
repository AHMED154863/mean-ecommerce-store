import { Cart } from '../models/cart.js';
import { Order, ORDER_STATUSES } from '../models/order.js';
import { HttpError } from '../utils/http-error.js';

function sellingPrice(product) {
  const discount = product.discount ?? 0;
  return Math.round(product.price - (product.price * discount) / 100);
}

export async function create(req, res) {
  const address = {
    address1: String(req.body?.address?.address1 ?? '').trim(),
    address2: String(req.body?.address?.address2 ?? '').trim(),
    city: String(req.body?.address?.city ?? '').trim(),
    pinCode: String(req.body?.address?.pinCode ?? '').trim(),
  };
  if (!address.address1 || !address.city || !address.pinCode) {
    throw new HttpError(400, 'Address, city and pin code are required');
  }

  const cartDocs = await Cart.find({ userId: req.user._id }).populate('productId');
  const usable = cartDocs.filter((doc) => doc.productId);
  if (!usable.length) throw new HttpError(400, 'Your cart is empty');

  // Prices and totals come from the database, never from the browser.
  const items = usable.map((doc) => ({
    productId: doc.productId._id,
    name: doc.productId.name,
    price: sellingPrice(doc.productId),
    image: doc.productId.images?.[0] ?? '',
    quantity: doc.quantity,
  }));
  const totalAmount = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const order = await Order.create({
    userId: req.user._id,
    items,
    address,
    paymentType: 'cash',
    status: 'In Progress',
    totalAmount,
    date: new Date(),
  });

  await Cart.deleteMany({ userId: req.user._id });
  res.status(201).json({ message: 'Order placed', order });
}

export async function myOrders(req, res) {
  const orders = await Order.find({ userId: req.user._id }).sort({ date: -1 });
  res.json(orders);
}

export async function allOrders(_req, res) {
  const orders = await Order.find().populate('userId', 'name email').sort({ date: -1 });
  res.json(orders);
}

export async function updateStatus(req, res) {
  const status = String(req.body?.status ?? '');
  if (!ORDER_STATUSES.includes(status)) {
    throw new HttpError(400, `Status must be one of: ${ORDER_STATUSES.join(', ')}`);
  }
  const order = await Order.findById(req.params.id);
  if (!order) throw new HttpError(404, 'Order not found');
  order.status = status;
  await order.save();
  res.json(order);
}
