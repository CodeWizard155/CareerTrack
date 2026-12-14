import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';

const AUTH_SECRET = process.env.JWT_SECRET;

function authenticateToken(req, res, next) {
  const token = req.header('Authorization')?.split(' ')[1] ??
    req.cookies['token'];

  if (!token) {
    return res.status(401).json({ success: false, message: 'No token provided' });
  }

  try {
    const decoded = jwt.verify(token, AUTH_SECRET) as { id: string; role?: string };
    // Attach user info to request
    req.user = decoded;
    return next();
  } catch (err) {
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired token',
    });
  }
}

export default authenticateToken;