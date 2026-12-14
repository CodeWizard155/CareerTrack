import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';
import asyncHandler from '../utils/asyncHandler.js';
import ErrorResponse from '../utils/errorResponse.js';

const EMAIL_RE = /^\S+@\S+\.\S+$/;
const TOKEN_TTL_DAYS = 7;

const cookieOptions = () => ({
  httpOnly: true,
  sameSite: 'lax',
  secure: process.env.NODE_ENV === 'production',
  maxAge: TOKEN_TTL_DAYS * 24 * 60 * 60 * 1000,
  path: '/',
});

const publicUser = (user) => ({ id: user._id, name: user.name, email: user.email });

const sendToken = (res, status, user) => {
  const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: `${TOKEN_TTL_DAYS}d` });
  res.cookie('token', token, cookieOptions());
  res.status(status).json({ success: true, data: publicUser(user) });
};

// POST /api/auth/register
export const register = asyncHandler(async (req, res) => {
  const name = typeof req.body.name === 'string' ? req.body.name.trim() : '';
  const email = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const password = typeof req.body.password === 'string' ? req.body.password : '';

  if (!name) throw new ErrorResponse('Name is required', 400);
  if (name.length > 100) throw new ErrorResponse('Name must be at most 100 characters', 400);
  if (!EMAIL_RE.test(email)) throw new ErrorResponse('A valid email is required', 400);
  if (password.length < 6) throw new ErrorResponse('Password must be at least 6 characters', 400);

  if (await User.exists({ email })) {
    throw new ErrorResponse('An account with this email already exists', 409);
  }

  const user = await User.create({ name, email, password });
  sendToken(res, 201, user);
});

// POST /api/auth/login
export const login = asyncHandler(async (req, res) => {
  const email = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const password = typeof req.body.password === 'string' ? req.body.password : '';

  if (!email || !password) throw new ErrorResponse('Email and password are required', 400);

  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    throw new ErrorResponse('Invalid email or password', 401);
  }

  sendToken(res, 200, user);
});

// POST /api/auth/logout
export const logout = (req, res) => {
  const { maxAge, ...opts } = cookieOptions();
  res.clearCookie('token', opts);
  res.status(200).json({ success: true, message: 'Logged out' });
};

// GET /api/auth/me
export const me = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id);
  if (!user) throw new ErrorResponse('User no longer exists', 401);
  res.status(200).json({ success: true, data: publicUser(user) });
});
