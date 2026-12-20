const jwt = require('jsonwebtoken');
const { ApiError, asyncHandler } = require('./errorHandler');
const User = require('../models/User');

const requireAuth = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) throw new ApiError(401, 'Authentication required');

  const secret = process.env.JWT_SECRET;
  if (!secret) throw new ApiError(500, 'Server auth is not configured (missing JWT_SECRET)');

  try {
    const payload = jwt.verify(token, secret);
    const user = await User.findById(payload.sub).select('_id name email plan createdAt');
    if (!user) throw new ApiError(401, 'Invalid or expired session');
    req.user = user;
    next();
  } catch (err) {
    if (err instanceof ApiError) throw err;
    throw new ApiError(401, 'Invalid or expired session');
  }
});

module.exports = { requireAuth };
