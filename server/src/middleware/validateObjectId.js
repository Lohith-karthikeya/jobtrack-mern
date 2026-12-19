const mongoose = require('mongoose');
const { ApiError } = require('./errorHandler');

const validateObjectId = (req, res, next) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return next(new ApiError(400, 'Invalid application ID'));
  }
  next();
};

module.exports = { validateObjectId };
