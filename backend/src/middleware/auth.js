import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import { User } from '../models/user.js';
import { HttpError } from '../utils/http-error.js';

function readToken(req) {
  const header = req.headers.authorization || '';
  if (header.toLowerCase().startsWith('bearer ')) return header.slice(7).trim();
  return header.trim();
}

export async function verifyToken(req, _res, next) {
  const token = readToken(req);
  if (!token) throw new HttpError(401, 'Access denied');

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    throw new HttpError(401, 'Invalid or expired token');
  }

  // A token is only good while the account still has the version it was issued
  // with. Changing a password bumps the version, which signs out older tokens.
  if (!mongoose.Types.ObjectId.isValid(payload?._id)) {
    throw new HttpError(401, 'Invalid or expired token');
  }
  const account = await User.findById(payload._id).select('tokenVersion').lean();
  if (!account || (payload.tv ?? 0) !== (account.tokenVersion ?? 0)) {
    throw new HttpError(401, 'Session ended, sign in again');
  }

  req.user = payload;
  next();
}

export function isAdmin(req, _res, next) {
  if (req.user?.isAdmin) return next();
  throw new HttpError(403, 'Admin access only');
}
