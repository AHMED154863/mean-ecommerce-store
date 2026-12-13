import jwt from 'jsonwebtoken';
import { HttpError } from '../utils/http-error.js';

function readToken(req) {
  const header = req.headers.authorization || '';
  if (header.toLowerCase().startsWith('bearer ')) return header.slice(7).trim();
  return header.trim();
}

export function verifyToken(req, _res, next) {
  const token = readToken(req);
  if (!token) throw new HttpError(401, 'Access denied');

  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    throw new HttpError(401, 'Invalid or expired token');
  }
  next();
}

export function isAdmin(req, _res, next) {
  if (req.user?.isAdmin) return next();
  throw new HttpError(403, 'Admin access only');
}
