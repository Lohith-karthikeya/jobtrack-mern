const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { ApiError, asyncHandler } = require('../middleware/errorHandler');

const signToken = (userId) => {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new ApiError(500, 'Server auth is not configured (missing JWT_SECRET)');
  return jwt.sign({ sub: userId }, secret, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });
};

const register = asyncHandler(async (req, res) => {
  const name = String(req.body.name || '').trim();
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');

  if (!name || !email || !password) throw new ApiError(400, 'Name, email, and password are required');
  if (password.length < 8) throw new ApiError(400, 'Password must be at least 8 characters');

  const exists = await User.findOne({ email });
  if (exists) throw new ApiError(409, 'An account with this email already exists');

  const user = await User.create({ name, email, password });
  const token = signToken(user._id.toString());
  res.status(201).json({ success: true, message: 'Account created', data: { user: user.toSafeJSON(), token } });
});

const login = asyncHandler(async (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');
  if (!email || !password) throw new ApiError(400, 'Email and password are required');

  const user = await User.findOne({ email }).select('+password');
  if (!user) throw new ApiError(401, 'Invalid email or password');

  const ok = await user.comparePassword(password);
  if (!ok) throw new ApiError(401, 'Invalid email or password');

  const token = signToken(user._id.toString());
  res.json({ success: true, message: 'Logged in', data: { user: user.toSafeJSON(), token } });
});

const me = asyncHandler(async (req, res) => {
  res.json({ success: true, data: { user: req.user.toSafeJSON() } });
});

module.exports = { register, login, me };
