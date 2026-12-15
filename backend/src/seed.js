import bcrypt from 'bcryptjs';
import { randomBytes } from 'node:crypto';
import mongoose from 'mongoose';
import { pathToFileURL } from 'node:url';
import { connectDb, disconnectDb } from './config/db.js';
import { User } from './models/user.js';
import { Category } from './models/category.js';
import { Brand } from './models/brand.js';
import { Product } from './models/product.js';
import { Cart } from './models/cart.js';
import { Wishlist } from './models/wishlist.js';
import { Order } from './models/order.js';

// Never ship a fixed demo password: take it from the environment or make one up
// and print it once, so a seeded store never comes back with a known password.
const randomPassword = () => randomBytes(18).toString('base64url');

const img = (id) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1000&q=80`;

const IMAGES = {
  headphones: img('photo-1505740420928-5e560c06d30e'),
  speaker: img('photo-1608043152269-423dbba4e7e1'),
  sneakerRed: img('photo-1542291026-7eec264c27ff'),
  sneakerWhite: img('photo-1600185365483-26d7a4cc7519'),
  sneakerPair: img('photo-1595950653106-6c9ebd614d3a'),
  watch: img('photo-1523275335684-37898b6baf30'),
  phone: img('photo-1511707171634-5f897ff02aa9'),
  backpack: img('photo-1553062407-98eeb64c6a62'),
  tote: img('photo-1548036328-c9fa89d128fa'),
  sunglasses: img('photo-1572635196237-14b3f281503f'),
  tee: img('photo-1521572163474-6864f9cf17ab'),
  jacket: img('photo-1551028719-00167b16eac5'),
  keyboard: img('photo-1587829741301-dc798b83add3'),
  mouse: img('photo-1527864550417-7fd91fc51a46'),
  monitor: img('photo-1527443224154-c4a3942d3acf'),
  camera: img('photo-1516035069371-29a1b244cc32'),
  perfume: img('photo-1541643600914-78b084683601'),
  laptop: img('photo-1496181133206-80ce9b88a853'),
};

const CATEGORIES = ['Audio', 'Sneakers', 'Watches', 'Bags', 'Eyewear', 'Apparel', 'Accessories', 'Cameras', 'Fragrance'];
const BRANDS = ['Sony', 'Nike', 'Adidas', 'Apple', 'Fossil', 'Herschel', 'Ray-Ban', 'Canon', 'Dior'];

const PRODUCTS = [
  ['AeroPulse Over-Ear Headphones', 'Sony', 'Audio', 249, 15, true, true,
    'Active noise cancelling, 40 hours of playback, and memory-foam cups that stay comfortable on long flights.',
    'AeroPulse pairs 40mm drivers with adaptive noise cancelling that reads the room and adjusts 200 times a second. Battery lasts 40 hours with ANC on, and ten minutes of charging buys five hours of listening.',
    [IMAGES.headphones, IMAGES.speaker]],
  ['Studio Wireless Speaker', 'Sony', 'Audio', 129, 12, false, true,
    'Room-filling sound from a speaker that fits on a shelf.',
    'Two passive radiators push low end well past what the cabinet size suggests. Bluetooth 5.3, USB-C charging, and 18 hours of playback.',
    [IMAGES.speaker, IMAGES.headphones]],
  ['Velocity Runner Sneakers', 'Nike', 'Sneakers', 139, 20, true, false,
    'A daily trainer with a responsive foam midsole and a breathable knit upper.',
    'Built for 5K to half marathon. The foam midsole returns energy on every stride, and the knit upper keeps the fit close without pressure points.',
    [IMAGES.sneakerRed, IMAGES.sneakerWhite, IMAGES.sneakerPair]],
  ['Court Classic Low-Top', 'Adidas', 'Sneakers', 119, 0, false, true,
    'A leather low-top that goes with everything.',
    'Full-grain leather upper, stitched cupsole, and a padded collar. The kind of shoe that looks better after a season of wear.',
    [IMAGES.sneakerWhite, IMAGES.sneakerPair]],
  ['Meridian Chronograph Watch', 'Fossil', 'Watches', 189, 10, true, false,
    'A 42mm chronograph with a brushed steel case and a sapphire crystal.',
    'Three-hand chronograph movement, 50m water resistance, and a quick-release leather strap so you can swap it without tools.',
    [IMAGES.watch]],
  ['Series 9 Smart Watch', 'Apple', 'Watches', 399, 0, true, true,
    'Health tracking, notifications and contactless payment on your wrist.',
    'Always-on display, heart-rate and blood-oxygen sensors, sleep tracking, and a full day of battery. Works with iOS and Android for the basics.',
    [IMAGES.watch, IMAGES.phone]],
  ['Trailmaster 24L Backpack', 'Herschel', 'Bags', 89, 0, false, true,
    'A 24 litre daypack with a padded laptop sleeve and water-resistant shell.',
    'Fits a 16 inch laptop, has a fleece-lined pocket for glasses, and a ventilated back panel for long walks.',
    [IMAGES.backpack]],
  ['Metropolitan Leather Tote', 'Herschel', 'Bags', 159, 25, true, false,
    'Full-grain leather tote with a magnetic closure and interior zip pocket.',
    'Holds a 14 inch laptop plus a notebook. The leather softens with use and takes on a patina instead of wearing out.',
    [IMAGES.tote, IMAGES.backpack]],
  ['Aviator Polarized Sunglasses', 'Ray-Ban', 'Eyewear', 179, 0, true, false,
    'Classic aviator shape with polarized lenses and a metal frame.',
    'Polarized lenses cut glare from water and roads. Lightweight metal frame with adjustable nose pads.',
    [IMAGES.sunglasses]],
  ['Essential Cotton Tee', 'Nike', 'Apparel', 29, 0, false, true,
    'A heavyweight organic cotton tee with a relaxed fit.',
    '240gsm organic cotton, ribbed collar that keeps its shape, and a boxy cut that works on its own or under a jacket.',
    [IMAGES.tee]],
  ['Field Bomber Jacket', 'Adidas', 'Apparel', 149, 30, false, true,
    'A water-repellent bomber with a quilted lining.',
    'Ripstop shell with a DWR finish, ribbed cuffs, and two zip pockets. Packs down small enough for a bag.',
    [IMAGES.jacket, IMAGES.tee]],
  ['Pro Mechanical Keyboard', 'Apple', 'Accessories', 129, 0, false, false,
    'A hot-swappable 75% mechanical keyboard with per-key backlight.',
    'Gasket-mounted plate, pre-lubed linear switches, and both Bluetooth and USB-C. Swap switches without soldering.',
    [IMAGES.keyboard]],
  ['Precision Wireless Mouse', 'Apple', 'Accessories', 79, 10, false, false,
    'A lightweight wireless mouse with a 26K sensor and silent switches.',
    'Connects over 2.4GHz or Bluetooth to two devices at once. 70 hours per charge, USB-C.',
    [IMAGES.mouse, IMAGES.keyboard]],
  ['Studio Display 27"', 'Apple', 'Accessories', 599, 0, true, false,
    'A 27 inch 4K display with 99% DCI-P3 coverage and a built-in stand.',
    'Single-cable USB-C connection that also charges a laptop at 90W. Height-adjustable stand.',
    [IMAGES.monitor, IMAGES.laptop]],
  ['Compact Mirrorless Camera', 'Canon', 'Cameras', 899, 5, true, false,
    'A 24MP mirrorless body with 4K video and in-body stabilisation.',
    'Ships with an 18-45mm kit lens. Flip-out screen, dual pixel autofocus, and five stops of stabilisation.',
    [IMAGES.camera]],
  ['Amber Noir Eau de Parfum', 'Dior', 'Fragrance', 145, 0, false, true,
    'Amber, cedar and a little smoke. 50ml.',
    'Top notes of bergamot and pink pepper, a heart of amber and iris, and a base of cedar and vanilla. Long lasting without being heavy.',
    [IMAGES.perfume]],
];

export async function seed() {
  await connectDb();
  console.log('Connected. Clearing collections...');
  await Promise.all([
    User.deleteMany({}),
    Category.deleteMany({}),
    Brand.deleteMany({}),
    Product.deleteMany({}),
    Cart.deleteMany({}),
    Wishlist.deleteMany({}),
    Order.deleteMany({}),
  ]);

  const categories = await Category.insertMany(CATEGORIES.map((name) => ({ name })));
  const brands = await Brand.insertMany(BRANDS.map((name) => ({ name })));
  const categoryId = Object.fromEntries(categories.map((c) => [c.name, c._id]));
  const brandId = Object.fromEntries(brands.map((b) => [b.name, b._id]));

  const products = await Product.insertMany(
    PRODUCTS.map(([name, brand, category, price, discount, isFeatured, newProduct, shortDescription, description, images]) => ({
      name,
      brandId: brandId[brand],
      categoryId: categoryId[category],
      price,
      discount,
      isFeatured,
      newProduct,
      shortDescription,
      description,
      images,
    })),
  );

  const adminPassword = process.env.SEED_ADMIN_PASSWORD || randomPassword();
  const customerPassword = process.env.SEED_CUSTOMER_PASSWORD || randomPassword();
  const [adminHash, customerHash] = await Promise.all([
    bcrypt.hash(adminPassword, 10),
    bcrypt.hash(customerPassword, 10),
  ]);

  const [admin, customer] = await User.create([
    { name: 'Admin User', email: 'admin@nova.store', password: adminHash, isAdmin: true },
    { name: 'Sara Hassan', email: 'sara@example.com', password: customerHash, isAdmin: false },
  ]);

  const byName = Object.fromEntries(products.map((p) => [p.name, p]));
  const snapshot = (name, quantity) => {
    const product = byName[name];
    return {
      productId: product._id,
      name: product.name,
      price: Math.round(product.price - (product.price * (product.discount ?? 0)) / 100),
      image: product.images[0],
      quantity,
    };
  };

  await Order.create([
    {
      userId: customer._id,
      items: [snapshot('AeroPulse Over-Ear Headphones', 1), snapshot('Essential Cotton Tee', 2)],
      address: { address1: '14 Nile Street', address2: 'Apt 3', city: 'Cairo', pinCode: '11765' },
      paymentType: 'cash',
      status: 'Delivered',
      totalAmount: Math.round(249 - (249 * 15) / 100) + 29 * 2,
      date: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000),
    },
    {
      userId: customer._id,
      items: [snapshot('Velocity Runner Sneakers', 1)],
      address: { address1: '14 Nile Street', address2: 'Apt 3', city: 'Cairo', pinCode: '11765' },
      paymentType: 'cash',
      status: 'In Progress',
      totalAmount: Math.round(139 - (139 * 20) / 100),
      date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
    },
  ]);

  console.log(`Seeded: ${categories.length} categories, ${brands.length} brands, ${products.length} products, 2 orders.`);
  console.log(`Admin login:    admin@nova.store / ${adminPassword}`);
  console.log(`Customer login: sara@example.com / ${customerPassword}`);
  console.log('Those passwords are generated per seed. Set SEED_ADMIN_PASSWORD / SEED_CUSTOMER_PASSWORD to pick your own.');
  console.log(`Admin id: ${admin._id}`);
}

const invokedDirectly =
  process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;

if (invokedDirectly) {
  seed()
    .then(() => disconnectDb())
    .catch(async (error) => {
      console.error(error);
      await mongoose.disconnect();
      process.exit(1);
    });
}
