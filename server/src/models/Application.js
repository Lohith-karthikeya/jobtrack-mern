const mongoose = require('mongoose');

const ALLOWED_STATUSES = ['Wishlist', 'Applied', 'Interview', 'Offer', 'Rejected'];
const ALLOWED_JOB_TYPES = ['Full-time', 'Part-time', 'Internship', 'Contract', 'Remote'];

const applicationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    company: {
      type: String,
      required: [true, 'Company name is required'],
      trim: true,
      minlength: [2, 'Company name must be at least 2 characters'],
      maxlength: [100, 'Company name must be at most 100 characters'],
    },
    role: {
      type: String,
      required: [true, 'Role is required'],
      trim: true,
      minlength: [2, 'Role must be at least 2 characters'],
      maxlength: [100, 'Role must be at most 100 characters'],
    },
    location: {
      type: String,
      trim: true,
      maxlength: [100, 'Location must be at most 100 characters'],
      default: '',
    },
    jobType: {
      type: String,
      enum: {
        values: ALLOWED_JOB_TYPES,
        message: 'Job type must be one of: {VALUES}',
      },
      default: 'Full-time',
    },
    status: {
      type: String,
      enum: {
        values: ALLOWED_STATUSES,
        message: 'Status must be one of: {VALUES}',
      },
      default: 'Applied',
      index: true,
    },
    appliedDate: {
      type: Date,
      default: Date.now,
    },
    nextFollowUp: {
      type: Date,
      default: null,
    },
    link: {
      type: String,
      trim: true,
      validate: {
        validator: function (v) {
          if (!v) return true;
          return /^https?:\/\/.+/i.test(v);
        },
        message: 'Link must be a valid URL starting with http:// or https://',
      },
      default: '',
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [1000, 'Notes must be at most 1000 characters'],
      default: '',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Application', applicationSchema);
module.exports.ALLOWED_STATUSES = ALLOWED_STATUSES;
module.exports.ALLOWED_JOB_TYPES = ALLOWED_JOB_TYPES;
