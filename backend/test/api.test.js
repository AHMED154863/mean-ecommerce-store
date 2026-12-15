import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import bcrypt from 'bcryptjs';
import { MongoMemoryServer } from 'mongodb-memory-server';

// The app reads these at request time, so they must exist before it is imported.
process.env.JWT_SECRET = 'test-secret';
process.env.NODE_ENV = 'test';

const mongo = await MongoMemoryServer.create();
process.env.MONGODB_URI = mongo.getUri('mean-store-test');

const { app } = await import('../src/app.js');
const { connectDb } = await import('../src/config/db.js');
const { Category } = await import('../src/models/category.js');
const { Brand } = await import('../src/models/brand.js');
const { Product } = await import('../src/models/product.js');
const { User } = await import('../src/models/user.js');
const { Cart } = await import('../src/models/cart.js');
const { Order } = await import('../src/models/order.js');

let server;
let baseUrl;
let categoryId;
let secondCategoryId;
let brandId;
let customerToken;
let adminToken;

const PRODUCTS = [
  ['AeroPulse Headphones', 'Sony', 'Audio', 249, 15],
  ['Velocity Runner', 'Nike', 'Sneakers', 139, 20],
  ['Meridian Watch', 'Fossil', 'Watches', 189, 10],
  ['Trailmaster Backpack', 'Herschel', 'Bags', 89, 0],
  ['Studio Speaker', 'Sony', 'Audio', 129, 12],
];

async function api(path, { method = 'GET', token, body } = {}) {
  const response = await fetch(`${baseUrl}${path}`, {
    method,
    headers: {
      ...(body ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  const text = await response.text();
  let json;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    json = text;
  }
  return { status: response.status, body: json };
}

before(async () => {
  await connectDb();
  await Promise.all([Cart.deleteMany({}), Order.deleteMany({}), Product.deleteMany({}), User.deleteMany({}), Category.deleteMany({}), Brand.deleteMany({})]);

  const [audio, sneakers] = await Category.create([{ name: 'Audio' }, { name: 'Sneakers' }]);
  categoryId = audio._id;
  secondCategoryId = sneakers._id;
  const brand = await Brand.create({ name: 'Sony' });
  brandId = brand._id;

  await Product.create(
    PRODUCTS.map(([name, , , price, discount], index) => ({
      name,
      shortDescription: `${name} short description`,
      description: `${name} long description for the store.`,
      price,
      discount,
      images: [],
      categoryId: index % 2 === 0 ? categoryId : secondCategoryId,
      brandId,
    })),
  );

  const [customerHash, adminHash] = await Promise.all([bcrypt.hash('Customer@123', 10), bcrypt.hash('Admin@12345', 10)]);
  await User.create([
    { name: 'Test Customer', email: 'customer@test.dev', password: customerHash },
    { name: 'Test Admin', email: 'admin@test.dev', password: adminHash, isAdmin: true },
  ]);

  server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;

  const customer = await api('/api/login', { method: 'POST', body: { email: 'customer@test.dev', password: 'Customer@123' } });
  customerToken = customer.body.token;
  const admin = await api('/api/login', { method: 'POST', body: { email: 'admin@test.dev', password: 'Admin@12345' } });
  adminToken = admin.body.token;
});

after(async () => {
  server?.close();
  const mongoose = (await import('mongoose')).default;
  await mongoose.disconnect();
  await mongo.stop();
});

describe('health', () => {
  it('reports ok', async () => {
    const { status, body } = await api('/api/health');
    assert.equal(status, 200);
    assert.equal(body.status, 'ok');
  });
});

describe('product listing', () => {
  it('paginates', async () => {
    const { status, body } = await api('/api/product?page=1&pageSize=2');
    assert.equal(status, 200);
    assert.equal(body.items.length, 2);
    assert.equal(body.total, 5);
    assert.equal(body.totalPages, 3);
    assert.equal(body.page, 1);
  });

  it('returns the last page with the remainder', async () => {
    const { body } = await api('/api/product?page=3&pageSize=2');
    assert.equal(body.items.length, 1);
  });

  it('filters by category', async () => {
    const { body } = await api(`/api/product?categoryId=${categoryId}`);
    assert.equal(body.total, 3);
    assert.ok(body.items.every((item) => item.categoryId === String(categoryId)));
  });

  it('searches name and description', async () => {
    const { body } = await api('/api/product?search=speaker');
    assert.equal(body.total, 1);
    assert.equal(body.items[0].name, 'Studio Speaker');
  });

  it('sorts by price', async () => {
    const { body } = await api('/api/product?sortBy=price&sortOrder=asc&pageSize=10');
    const prices = body.items.map((item) => item.price);
    assert.deepEqual(prices, [...prices].sort((a, b) => a - b));
  });

  it('ignores an invalid category id instead of failing', async () => {
    const { status, body } = await api('/api/product?categoryId=not-an-id');
    assert.equal(status, 200);
    assert.equal(body.total, 5);
  });

  it('serves featured and new products', async () => {
    const featured = await api('/api/product/featured');
    const newest = await api('/api/product/new');
    assert.equal(featured.status, 200);
    assert.equal(newest.status, 200);
    assert.ok(Array.isArray(featured.body));
  });
});

describe('auth', () => {
  it('registers a new account and returns a token', async () => {
    const { status, body } = await api('/api/register', {
      method: 'POST',
      body: { name: 'New Person', email: 'new@test.dev', password: 'Secret123' },
    });
    assert.equal(status, 201);
    assert.ok(body.token);
    assert.equal(body.user.email, 'new@test.dev');
    assert.equal(body.user.isAdmin, false);
    assert.equal(body.user.password, undefined);
  });

  it('rejects a duplicate email', async () => {
    const { status } = await api('/api/register', {
      method: 'POST',
      body: { name: 'New Person', email: 'new@test.dev', password: 'Secret123' },
    });
    assert.equal(status, 409);
  });

  it('rejects a short password', async () => {
    const { status } = await api('/api/register', {
      method: 'POST',
      body: { name: 'Short', email: 'short@test.dev', password: '123' },
    });
    assert.equal(status, 400);
  });

  it('rejects a wrong password', async () => {
    const { status } = await api('/api/login', {
      method: 'POST',
      body: { email: 'customer@test.dev', password: 'nope' },
    });
    assert.equal(status, 401);
  });

  it('rejects a request without a token', async () => {
    const { status } = await api('/api/customer/cart');
    assert.equal(status, 401);
  });

  it('rejects an older token once the account signs out everywhere', async () => {
    const reg = await api('/api/register', {
      method: 'POST',
      body: { name: 'Stale Session', email: 'stale@test.dev', password: 'Secret123' },
    });
    const token = reg.body.token;
    assert.equal((await api('/api/me', { token })).status, 200);

    await User.updateOne({ email: 'stale@test.dev' }, { $inc: { tokenVersion: 1 } });

    const { status } = await api('/api/me', { token });
    assert.equal(status, 401);
  });
});

describe('cart', () => {
  it('adds, updates and totals items', async () => {
    const products = (await api('/api/product?pageSize=2')).body.items;
    const [first, second] = products;

    await api(`/api/customer/cart/${first._id}`, { method: 'POST', token: customerToken, body: { quantity: 2 } });
    await api(`/api/customer/cart/${second._id}`, { method: 'POST', token: customerToken, body: { quantity: 1 } });

    let cart = (await api('/api/customer/cart', { token: customerToken })).body;
    assert.equal(cart.items.length, 2);
    const firstLine = cart.items.find((item) => item.product._id === first._id);
    assert.equal(firstLine.quantity, 2);

    // setting an exact quantity replaces the line, it does not add to it
    await api(`/api/customer/cart/${first._id}`, { method: 'PUT', token: customerToken, body: { quantity: 3 } });
    cart = (await api('/api/customer/cart', { token: customerToken })).body;
    assert.equal(cart.items.find((item) => item.product._id === first._id).quantity, 3);

    const expected = cart.items.reduce((sum, item) => sum + item.lineTotal, 0);
    assert.equal(cart.totalAmount, expected);

    // removing to zero drops the line
    await api(`/api/customer/cart/${second._id}`, { method: 'PUT', token: customerToken, body: { quantity: 0 } });
    cart = (await api('/api/customer/cart', { token: customerToken })).body;
    assert.equal(cart.items.length, 1);
  });

  it('keeps carts separate per user', async () => {
    const otherCart = (await api('/api/customer/cart', { token: adminToken })).body;
    assert.equal(otherCart.items.length, 0);
  });
});

describe('orders', () => {
  it('creates an order from the cart and ignores client-side totals', async () => {
    const cart = (await api('/api/customer/cart', { token: customerToken })).body;
    assert.ok(cart.items.length > 0);

    const { status, body } = await api('/api/customer/order', {
      method: 'POST',
      token: customerToken,
      body: {
        address: { address1: '12 Test Street', city: 'Cairo', pinCode: '11765' },
        totalAmount: 1, // a client must never be able to set the price
      },
    });

    assert.equal(status, 201);
    assert.equal(body.order.totalAmount, cart.totalAmount);
    assert.equal(body.order.status, 'In Progress');
    assert.equal(body.order.items[0].price, cart.items[0].lineTotal / cart.items[0].quantity);

    const after = (await api('/api/customer/cart', { token: customerToken })).body;
    assert.equal(after.items.length, 0, 'cart is cleared once the order is placed');
  });

  it('refuses an order with an empty cart', async () => {
    const { status } = await api('/api/customer/order', {
      method: 'POST',
      token: customerToken,
      body: { address: { address1: '1 Empty Road', city: 'Cairo', pinCode: '11765' } },
    });
    assert.equal(status, 400);
  });

  it('requires an address', async () => {
    const { status } = await api('/api/customer/order', { method: 'POST', token: customerToken, body: { address: {} } });
    assert.equal(status, 400);
  });

  it('shows the order in the customer history', async () => {
    const { body } = await api('/api/customer/order', { token: customerToken });
    assert.equal(body.length, 1);
    assert.equal(body[0].address.city, 'Cairo');
  });
});

describe('admin rules', () => {
  it('blocks a customer from admin routes', async () => {
    const { status } = await api('/api/admin/order', { token: customerToken });
    assert.equal(status, 403);
  });

  it('blocks a customer from creating products', async () => {
    const { status } = await api('/api/product', {
      method: 'POST',
      token: customerToken,
      body: { name: 'Sneaky', price: 10, categoryId, brandId },
    });
    assert.equal(status, 403);
  });

  it('lets an admin change an order status', async () => {
    const orders = (await api('/api/admin/order', { token: adminToken })).body;
    assert.equal(orders.length, 1);
    const { status, body } = await api(`/api/admin/order/${orders[0]._id}`, {
      method: 'PATCH',
      token: adminToken,
      body: { status: 'Shipped' },
    });
    assert.equal(status, 200);
    assert.equal(body.status, 'Shipped');
  });

  it('rejects an unknown order status', async () => {
    const orders = (await api('/api/admin/order', { token: adminToken })).body;
    const { status } = await api(`/api/admin/order/${orders[0]._id}`, {
      method: 'PATCH',
      token: adminToken,
      body: { status: 'Teleported' },
    });
    assert.equal(status, 400);
  });

  it('validates a new product', async () => {
    const { status } = await api('/api/product', {
      method: 'POST',
      token: adminToken,
      body: { name: 'No price', categoryId, brandId },
    });
    assert.equal(status, 400);
  });
});
