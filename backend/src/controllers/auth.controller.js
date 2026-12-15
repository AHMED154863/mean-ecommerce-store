import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User } from '../models/user.js';
import { HttpError } from '../utils/http-error.js';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function publicUser(user) {
  return { _id: user._id, name: user.name, email: user.email, isAdmin: user.isAdmin };
}

function signToken(user) {
  const payload = { ...publicUser(user), tv: user.tokenVersion ?? 0 };
  return jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '7d' });
}

export async function register(req, res) {
  const name = String(req.body?.name ?? '').trim();
  const email = String(req.body?.email ?? '').trim().toLowerCase();
  const password = String(req.body?.password ?? '');

  if (!name || !email || !password) {
    throw new HttpError(400, 'Name, email and password are required');
  }
  if (!EMAIL_RE.test(email)) throw new HttpError(400, 'Enter a valid email address');
  if (password.length < 6) throw new HttpError(400, 'Password must be at least 6 characters');

  const exists = await User.findOne({ email });
  if (exists) throw new HttpError(409, 'An account with this email already exists');

  const hashed = await bcrypt.hash(password, 10);
  const user = await User.create({ name, email, password: hashed });

  res.status(201).json({ message: 'Account created', token: signToken(user), user: publicUser(user) });
}

export async function login(req, res) {
  const email = String(req.body?.email ?? '').trim().toLowerCase();
  const password = String(req.body?.password ?? '');
  if (!email || !password) throw new HttpError(400, 'Email and password are required');

  const user = await User.findOne({ email }).select('+password');
  const match = user ? await bcrypt.compare(password, user.password) : false;
  if (!match) throw new HttpError(401, 'Email or password is incorrect');

  res.json({ token: signToken(user), user: publicUser(user) });
}

export async function me(req, res) {
  const user = await User.findById(req.user._id);
  if (!user) throw new HttpError(401, 'Account no longer exists');
  res.json(publicUser(user));
}
